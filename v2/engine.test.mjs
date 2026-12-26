import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newGame,act,removeHero,view,bot,canAdd} from './engine.mjs';
import {C,decks,registerDeck} from './public/cards.mjs';
// Fixtures exist only in this test process; they are not published decks.
assert.equal(Object.keys(decks).length,0);
assert.throws(()=>newGame(['A','B'],[]),/Aucun deck/);
registerDeck({id:'fixture',name:'Test only',heroes:{hero:{name:'Hero',copies:7},hero_alt:{name:'Other hero'}},equipment:{item:{name:'Item',author:'hero',copies:8}},actions:{hit:{name:'Hit',book:'item',damage:50,copies:12},heal:{name:'Heal',book:'item',heal:30,copies:12},remove:{name:'Remove',book:'item',removeHero:true,copies:3},more:{name:'More',book:'item',draw:2,copies:5}}});
const game=()=>newGame(['A','B'],['fixture']);
test('initial state has 1000 player HP, no hero HP and separate piles',()=>{let g=game();for(const p of g.players){assert.equal(p.hp,1000);assert.equal(p.heroes.length,1);assert.equal(p.heroes[0].hp,undefined);assert.equal(p.hand.length,4)}assert.equal(g.rights,1);assert.ok(g.draw.every(c=>c.kind!==C.CHAR));assert.ok(g.heroPile.every(c=>c.kind===C.CHAR));});
test('recruit one per turn, no recruitment with more heroes and max three',()=>{const g=game();act(g,0,{type:'add'});assert.equal(g.players[0].heroes.length,2);assert.throws(()=>act(g,0,{type:'add'}));act(g,0,{type:'end'});act(g,1,{type:'end'});assert.equal(g.rights,2);assert.equal(canAdd(g,0),false);act(g,0,{type:'end'});act(g,1,{type:'add'});act(g,1,{type:'end'});act(g,0,{type:'add'});assert.equal(g.players[0].heroes.length,3);});
test('sacrifice drops all attached cards, recycles hero, no score',()=>{const g=game();act(g,0,{type:'add'});const p=g.players[0],h=p.heroes[0];h.equipment.push({id:'item',uid:'eq-test',stored:[{kind:C.SK,id:'hit',uid:'sk-test'}]});act(g,0,{type:'sacrifice',hero:h.uid});assert.ok(g.heroPile.some(c=>c.uid===h.uid));assert.ok(g.discard.some(c=>c.uid==='eq-test'));assert.ok(g.discard.some(c=>c.uid==='sk-test'));assert.equal(g.players[1].kills,0);});
test('voluntary last-hero reroll uses the turn recruitment',()=>{const g=game();act(g,0,{type:'sacrifice',hero:g.players[0].heroes[0].uid});assert.equal(g.players[0].heroes.length,1);assert.equal(g.added,true);assert.throws(()=>act(g,0,{type:'add'}));assert.throws(()=>act(g,0,{type:'sacrifice',hero:g.players[0].heroes[0].uid}));assert.equal(g.players[1].kills,0);});
test('forced replacement and three opponent eliminations win',()=>{const g=game();for(let j=0;j<3;j++){removeHero(g,1,g.players[1].heroes[0].uid,{attacker:0});assert.equal(g.players[1].heroes.length,1)}assert.equal(g.players[0].kills,3);assert.equal(g.winner,0);});
test('ordinary attack reduces player HP but does not kill a hero',()=>{const g=game(),p=g.players[0],o=g.players[1];p.hand=[{uid:'attack',kind:C.SK,id:'hit'}];o.hand=[];act(g,0,{type:'play',actor:p.heroes[0].uid,card:'attack'});assert.equal(o.hp,950);assert.equal(o.heroes.length,1);assert.equal(p.kills,0);});
test('skill can explicitly remove hero and award elimination',()=>{const g=game(),p=g.players[0],o=g.players[1];p.hand=[{uid:'rm',kind:C.SK,id:'remove'}];o.hand=[];act(g,0,{type:'play',actor:p.heroes[0].uid,card:'rm',target:o.heroes[0].uid});assert.equal(p.kills,1);assert.equal(o.hp,1000);assert.equal(o.heroes.length,1)});
test('zero player HP wins',()=>{const g=game(),p=g.players[0],o=g.players[1];p.hand=[{uid:'attack',kind:C.SK,id:'hit'}];o.hp=40;o.hand=[];act(g,0,{type:'play',actor:p.heroes[0].uid,card:'attack'});assert.equal(o.hp,0);assert.equal(g.winner,0)});
test('draw beyond 10 during turn; end blocked until <=10',()=>{const g=game(),p=g.players[0];p.hand=Array.from({length:10},(_,i)=>({uid:'h'+i,kind:C.SK,id:'hit'}));act(g,0,{type:'draw'});assert.equal(p.hand.length,11);assert.throws(()=>act(g,0,{type:'end'}),/Défaussez/);assert.equal(g.turn,0);act(g,0,{type:'discard',card:'h0'});act(g,0,{type:'end'});assert.equal(p.hand.length,10);assert.equal(g.turn,1)});
test('retrieval and draw effects do not discard overflow',()=>{const g=game(),p=g.players[0],h=p.heroes[0];p.hand=Array.from({length:10},(_,i)=>({uid:'h'+i,kind:C.SK,id:'hit'}));h.equipment.push({id:'item',uid:'item1',stored:[{uid:'stored',kind:C.SK,id:'more'}]});act(g,0,{type:'retrieve',hero:h.uid,equipment:'item1',card:'stored'});assert.equal(p.hand.length,11);act(g,0,{type:'play',actor:h.uid,card:'stored'});assert.equal(p.hand.length,12);assert.throws(()=>act(g,0,{type:'end'}));});
test('empty draw pile reshuffles discard',()=>{const g=game(),p=g.players[0];g.discard=[{uid:'recycle',kind:C.SK,id:'hit'}];g.draw=[];act(g,0,{type:'draw'});assert.equal(p.hand.at(-1).uid,'recycle');assert.equal(g.discard.length,0);assert.equal(g.rights,0)});
test('private view has no opposing hand or draw contents',()=>{const g=game();const v=view(g,0);assert.equal(v.players[1].hand.length,0);assert.equal(v.players[1].handCount,4);assert.equal(v.draw,undefined);assert.equal(v.heroPile,undefined)});
test('mix 2–3 registered decks, no 1 when catalog expanded',()=>{registerDeck({id:'fixture2',name:'Test only 2',heroes:{hero2:{name:'Hero 2'}},equipment:{book2:{name:'Book 2',author:'hero2'}},actions:{hit2:{name:'Hit 2',book:'book2',damage:50,copies:2}}});registerDeck({id:'fixture3',name:'Test only 3',heroes:{hero3:{name:'Hero 3'}},equipment:{book3:{name:'Book 3',author:'hero3'}},actions:{hit3:{name:'Hit 3',book:'book3',damage:50,copies:2}}});try{assert.throws(()=>game());const g=newGame(['A','B'],['fixture','fixture2','fixture3']);assert.equal(g.deckIds.length,3);assert.equal(g.heroPile.length,8)}finally{delete decks.fixture2;delete decks.fixture3}});
test('bot executes legal turn and discards excess before end',()=>{const g=game();act(g,0,{type:'end'});g.players[1].hand.push(...Array.from({length:12},(_,i)=>({uid:'b'+i,kind:C.SK,id:'heal'})));bot(g,1);assert.ok(g.turn===0||g.pending||g.winner!==null);if(g.turn===0)assert.ok(g.players[1].hand.length<=10)});
test('skill deck identity is enforced, with only explicit exceptions',()=>{
 registerDeck({id:'foreign',name:'Other fixture',heroes:{foreign_hero:{name:'Foreign hero',copies:2}},equipment:{foreign_book:{name:'Foreign book',author:'foreign_hero'}},actions:{foreign_hit:{name:'Foreign hit',book:'foreign_book',damage:50,copies:2},foreign_exception:{name:'Foreign exception',book:'foreign_book',damage:30,allowedHeroDecks:['fixture']}}});
 try{
  const g=newGame(['A','B'],['fixture','foreign']),p=g.players[0],o=g.players[1];
  p.heroes[0].id='hero';p.hand=[{uid:'foreign1',kind:C.SK,id:'foreign_hit'},{uid:'foreign2',kind:C.SK,id:'foreign_exception'}];o.hand=[];
  assert.throws(()=>act(g,0,{type:'play',actor:p.heroes[0].uid,card:'foreign1'}),/deck/);
  assert.equal(p.hand.length,2);
  act(g,0,{type:'play',actor:p.heroes[0].uid,card:'foreign2'});assert.equal(o.hp,970);
  p.heroes[0].id='foreign_hero';act(g,0,{type:'play',actor:p.heroes[0].uid,card:'foreign1'});assert.equal(o.hp,920);
 }finally{delete decks.foreign}
});

test('matching deck grants access even when actor is not the author, but only author may topdeck',()=>{
 const g=game(),p=g.players[0],o=g.players[1],h=p.heroes[0];o.hand=[];h.id='hero_alt';p.hand=[{uid:'s1',kind:C.SK,id:'hit'},{uid:'s2',kind:C.SK,id:'hit'}];
 act(g,0,{type:'play',actor:h.uid,card:'s1',returnToTop:true});assert.equal(g.discard.at(-1).uid,'s1');
 h.id='hero';act(g,0,{type:'play',actor:h.uid,card:'s2',returnToTop:true});assert.equal(g.draw.at(-1).uid,'s2');
});
test('book on opposing board receives skill even from author choosing topdeck',()=>{
 const g=game(),p=g.players[0],o=g.players[1],h=p.heroes[0];h.id='hero';o.hand=[];p.hand=[{uid:'s1',kind:C.SK,id:'hit'}];const b={uid:'b',kind:C.EQ,id:'item',stored:[]};o.heroes[0].equipment.push(b);
 act(g,0,{type:'play',actor:h.uid,card:'s1',returnToTop:true});assert.equal(b.stored[0].uid,'s1');assert.equal(g.discard.length,0);assert.notEqual(g.draw.at(-1).uid,'s1');
});
test('foreign book is equippable and enables its skills, with paid retrieval unless on author',()=>{
 registerDeck({id:'booksfixture',name:'Book fixture',heroes:{reader:{name:'Reader',copies:2}},equipment:{reader_book:{name:'Reader book',author:'reader'}},actions:{reader_hit:{name:'Reader hit',book:'reader_book',damage:40,copies:2,maxUsesPerTurn:2}}});
 try{
 const g=newGame(['A','B'],['fixture','booksfixture']),p=g.players[0],o=g.players[1],h=p.heroes[0];h.id='hero';o.hand=[];p.hand=[{uid:'b',kind:C.EQ,id:'reader_book'},{uid:'s',kind:C.SK,id:'reader_hit'}];
 assert.throws(()=>act(g,0,{type:'play',actor:h.uid,card:'s'}),/deck/);
 act(g,0,{type:'play',actor:h.uid,card:'b'});act(g,0,{type:'play',actor:h.uid,card:'s'});assert.equal(o.hp,960);assert.equal(h.equipment[0].stored[0].uid,'s');
 act(g,0,{type:'retrieve',hero:h.uid,equipment:'b',card:'s'});assert.equal(g.rights,0);
 act(g,0,{type:'play',actor:h.uid,card:'s'});assert.throws(()=>act(g,0,{type:'retrieve',hero:h.uid,equipment:'b',card:'s'}),/pioche/);
 h.id='reader';act(g,0,{type:'retrieve',hero:h.uid,equipment:'b',card:'s'});assert.equal(g.rights,0);assert.equal(p.hand[0].uid,'s');
 }finally{delete decks.booksfixture}
});
test('book belonging to another hero in same deck does not provide free retrieval',()=>{
 const g=game(),p=g.players[0],h=p.heroes[0];h.id='hero_alt';h.equipment.push({id:'item',uid:'b',stored:[{uid:'s',kind:C.SK,id:'hit'}]});
 act(g,0,{type:'retrieve',hero:h.uid,equipment:'b',card:'s'});assert.equal(g.rights,0);
});
test('registration requires every book to have an author and every skill to have a book',()=>{
 assert.throws(()=>registerDeck({id:'invalid',name:'Bad',heroes:{wrong_hero:{name:'Wrong'}},equipment:{wrong_book:{name:'Wrong'}}}),/Auteur/);
 assert.throws(()=>registerDeck({id:'invalid',name:'Bad',heroes:{wrong_hero:{name:'Wrong'}},actions:{wrong_skill:{name:'Wrong'}}}),/Livre/);
});

test('a recycled physical skill cannot be used twice in one turn; next turn resets its limit',()=>{
 const g=game(),p=g.players[0],o=g.players[1],h=p.heroes[0];h.id='hero';p.hand=[{uid:'a',kind:C.SK,id:'hit'},{uid:'b',kind:C.SK,id:'hit'}];o.hand=[];h.equipment.push({id:'item',uid:'book',stored:[]});
 act(g,0,{type:'play',actor:h.uid,card:'a'});act(g,0,{type:'retrieve',hero:h.uid,equipment:'book',card:'a'});assert.equal(g.rights,1);
 assert.throws(()=>act(g,0,{type:'play',actor:h.uid,card:'a'}),/limite/);
 act(g,0,{type:'play',actor:h.uid,card:'b'});assert.equal(o.hp,900);
 act(g,0,{type:'end'});act(g,1,{type:'end'});act(g,0,{type:'play',actor:h.uid,card:'a'});assert.equal(o.hp,850);
});
test('explicit multi-use limit applies to a single physical skill',()=>{
 registerDeck({id:'multi',name:'Multi',heroes:{multihero:{name:'Multihero',copies:2}},equipment:{multibook:{name:'Multibook',author:'multihero'}},actions:{multiattack:{name:'Multi',book:'multibook',damage:10,maxUsesPerTurn:2,copies:2}}});
 try{
 const g=newGame(['A','B'],['fixture','multi']),p=g.players[0],o=g.players[1],h=p.heroes[0];h.id='multihero';o.hand=[];h.equipment.push({uid:'mb',id:'multibook',stored:[]});p.hand=[{uid:'m',kind:C.SK,id:'multiattack'}];
 for(let i=0;i<2;i++){act(g,0,{type:'play',actor:h.uid,card:'m'});act(g,0,{type:'retrieve',hero:h.uid,equipment:'mb',card:'m'})}
 assert.equal(o.hp,980);assert.throws(()=>act(g,0,{type:'play',actor:h.uid,card:'m'}),/limite/);assert.equal(g.rights,1);
 }finally{delete decks.multi}
});
test('cancelled skills and reactions each consume their physical-card use',()=>{
 registerDeck({id:'counterfixture',name:'Counter fixture',heroes:{counterhero:{name:'Counter hero',copies:2}},equipment:{counterbook:{name:'Counter book',author:'counterhero'}},actions:{counterattack:{name:'Attack',book:'counterbook',damage:10,copies:2},counter:{name:'Counter',book:'counterbook',reaction:'any',copies:2}}});
 try{
 const g=newGame(['A','B'],['fixture','counterfixture']),p=g.players[0],o=g.players[1],h=p.heroes[0],oh=o.heroes[0];h.id='counterhero';oh.id='counterhero';p.hand=[{uid:'attack-c',kind:C.SK,id:'counterattack'}];o.hand=[{uid:'react-c',kind:C.SK,id:'counter'}];h.equipment.push({id:'counterbook',uid:'cb',stored:[]});
 act(g,0,{type:'play',actor:h.uid,card:'attack-c'});assert.ok(g.pending);
 act(g,1,{type:'reaction',actor:oh.uid,card:'react-c'});assert.equal(o.hp,1000);assert.equal(g.usesThisTurn['attack-c'],1);assert.equal(g.usesThisTurn['react-c'],1);
 act(g,0,{type:'retrieve',hero:h.uid,equipment:'cb',card:'attack-c'});assert.throws(()=>act(g,0,{type:'play',actor:h.uid,card:'attack-c'}),/limite/);
 }finally{delete decks.counterfixture}
});
