import {randomInt} from 'node:crypto';
import {C,characters,eq,skills,decks,cardName,skillUsable,authorUsesSkill,freeBookDraw,bookOnBoard,skillUsesRemaining} from './public/cards.mjs';
export const RULES={hp:1000,heroes:3,equipment:3,hand:10,kills:3,openingHand:4};
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
const shuffle=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const card=(g,kind,id)=>({uid:String(++g.seq),kind,id});
const log=(g,msg)=>{g.log.push(msg);if(g.log.length>150)g.log.shift()};
const player=(g,i)=>g.players[i], hero=(p,id)=>p.heroes.find(h=>h.uid===id), equipment=(h,id)=>h?.equipment.find(e=>e.uid===id), findCard=(p,id)=>p.hand.find(c=>c.uid===id);
const take=(p,c)=>p.hand.splice(p.hand.indexOf(c),1);
function draw(g,p){if(!g.draw.length&&g.discard.length){g.draw=shuffle(g.discard);g.discard=[];log(g,'La défausse est mélangée.')}if(!g.draw.length)return false;p.hand.push(g.draw.pop());return true}
function roll(g,p){assert(g.heroPile.length,'Aucun personnage disponible.');const c=g.heroPile.pop();p.heroes.push({...c,equipment:[]});log(g,p.name+' recrute '+characters[c.id].name+'.')}
function begin(g){const p=player(g,g.turn);g.rights=p.heroes.length;g.added=false;g.usesThisTurn={};log(g,'Tour de '+p.name+' — '+g.rights+' droits de pioche.')}
export function newGame(names,deckIds){
 assert(Array.isArray(names)&&names.length===2,'Deux joueurs requis.');
 assert(Object.keys(decks).length,'Aucun deck publié. Le premier deck est en préparation.');
 assert(Array.isArray(deckIds)&&new Set(deckIds).size===deckIds.length&&deckIds.length>=1&&deckIds.length<=3&&deckIds.every(id=>Object.hasOwn(decks,id)),'Decks invalides.');
 // Single-deck testing remains possible until the second deck is registered.
 assert(deckIds.length>=2||Object.keys(decks).length===1,'Sélectionnez 2 ou 3 decks.');
 const g={version:3,seq:0,deckIds:[...deckIds],players:names.map(name=>({name,hp:RULES.hp,heroes:[],hand:[],kills:0})),draw:[],heroPile:[],discard:[],excludedHeroes:[],turn:0,round:1,rights:0,added:false,winner:null,reason:null,pending:null,usesThisTurn:{},log:[]};
 for(const id of deckIds){const d=decks[id];for(const k of d.heroes)for(let j=0;j<(characters[k].copies??1);j++)g.heroPile.push(card(g,C.CHAR,k));for(const k of d.equipment)for(let j=0;j<(eq[k].copies??1);j++)g.draw.push(card(g,C.EQ,k));for(const [k,n] of Object.entries(d.skills))for(let j=0;j<n;j++)g.draw.push(card(g,C.SK,k))}
 assert(g.heroPile.length>=2,'Au moins deux personnages sont nécessaires.');
 assert(g.draw.length>=2*RULES.openingHand,'Pas assez de cartes pour les mains initiales.');
 g.draw=shuffle(g.draw);g.heroPile=shuffle(g.heroPile);
 for(const p of g.players){roll(g,p);for(let n=0;n<RULES.openingHand;n++)draw(g,p)}
 begin(g);return g;
}
export function canAdd(g,i){const p=player(g,i),o=player(g,1-i);return !g.added&&p.heroes.length<RULES.heroes&&p.heroes.length<=o.heroes.length&&g.heroPile.length>0}
function dropEquip(g,h,e){h.equipment.splice(h.equipment.indexOf(e),1);g.discard.push({uid:e.uid,kind:C.EQ,id:e.id},...e.stored)}
export function removeHero(g,owner,heroUid,{attacker=null,exclude=false}={}){
 const p=player(g,owner),h=hero(p,heroUid);assert(h,'Personnage absent.');
 assert(!exclude||p.heroes.length>1||g.heroPile.length,'Aucun personnage de remplacement disponible.');
 for(const e of [...h.equipment])dropEquip(g,h,e);p.heroes.splice(p.heroes.indexOf(h),1);
 const c={uid:h.uid,kind:C.CHAR,id:h.id};if(exclude)g.excludedHeroes.push(c);else g.heroPile=shuffle([...g.heroPile,c]);
 if(attacker!==null&&attacker!==owner){player(g,attacker).kills++;log(g,player(g,attacker).name+' élimine '+characters[h.id].name+'.')}else log(g,p.name+' retire '+characters[h.id].name+'.');
 if(!p.heroes.length)roll(g,p);
 checkWin(g);
}
function checkWin(g){if(g.winner!==null)return;for(let i=0;i<2;i++){if(player(g,i).kills>=RULES.kills){g.winner=i;g.reason='3 personnages éliminés';break;}if(player(g,1-i).hp<=0){g.winner=i;g.reason='PV adverses épuisés';break;}}if(g.winner!==null)log(g,player(g,g.winner).name+' remporte la partie !');}
export const usable=skillUsable;
const isDamage=s=>Number.isFinite(s.damage)&&s.damage>0;
const targetFor=(g,i,s,a)=>s.target==='ownHero'?hero(player(g,i),a.target):hero(player(g,1-i),a.target);
function validateTarget(g,i,h,s,a){if(s.removeHero||s.target==='enemyHero'||s.target==='ownHero'){const t=targetFor(g,i,s,a);assert(t,'Choisissez un personnage compatible.');if(s.onlyTarget)assert(t.id===s.onlyTarget,'Cible incompatible.');if(s.removeHero){assert(s.target!=='ownHero','La cible doit être adverse.');assert(!s.excludeHero||player(g,1-i).heroes.length>1||g.heroPile.length,'Aucun personnage de remplacement disponible.')}}}
function reactionMatch(s,attack,actor){return s.reaction==='any'||s.reaction===attack.id||s.reaction===actor.id}
function eligible(g,i,attack,actor){return player(g,1-i).hand.filter(c=>c.kind===C.SK&&skillUsesRemaining(g,c)>0&&reactionMatch(skills[c.id],attack,actor)&&player(g,1-i).heroes.some(h=>usable(h,skills[c.id])))}
function consumeSkillUse(g,c){
 assert(skillUsesRemaining(g,c)>0,'Cette carte a atteint sa limite d’utilisations pour ce tour.');
 g.usesThisTurn??={};g.usesThisTurn[c.uid]=(g.usesThisTurn[c.uid]??0)+1;
}
function finishCard(g,i,c,h,a){
 const s=skills[c.id],dst=bookOnBoard(g,s.book,i);
 if(dst){dst.stored.push(c);log(g,cardName(c)+' rejoint '+eq[dst.id].name+'.')}
 else if(a?.returnToTop===true&&authorUsesSkill(h,s)){g.draw.push(c);log(g,cardName(c)+' retourne au sommet de la pioche.')}
 else g.discard.push(c);
}
// Deck-specific effect handlers will be added explicitly as each new deck is defined.
export function resolveSkill(g,i,c,h,a,cancelled=false){const p=player(g,i),o=player(g,1-i),s=skills[c.id];
 if(!cancelled){
 if(s.heal){p.hp=Math.min(RULES.hp,p.hp+s.heal);log(g,p.name+' récupère '+s.heal+' PV.')}
 if(isDamage(s)){o.hp=Math.max(0,o.hp-s.damage);log(g,p.name+' inflige '+s.damage+' PV à '+o.name+'.')}
 if(s.draw)for(let j=0;j<s.draw;j++)if(!draw(g,p))break;
 if(s.removeHero){const t=targetFor(g,i,s,a);removeHero(g,1-i,t.uid,{attacker:i,exclude:s.excludeHero===true})}
 }
 finishCard(g,i,c,h,a);checkWin(g);log(g,characters[h.id].name+' : '+s.name+(cancelled?' (annulée)':'')+'.');
}
export function act(g,i,a){
 assert(i===0||i===1,'Joueur invalide.');assert(g.winner===null,'Partie terminée.');assert(a&&typeof a.type==='string','Action invalide.');
 const p=player(g,i);
 if(g.pending){assert(i===1-g.pending.i&&a.type==='reaction','Réaction adverse en attente.');const x=g.pending,actor=hero(player(g,x.i),x.actor);let cancelled=false;if(a.card){const r=findCard(p,a.card),h=hero(p,a.actor);assert(r&&eligible(g,x.i,x.card,actor).some(c=>c.uid===r.uid)&&usable(h,skills[r.id]),'Réaction invalide.');consumeSkillUse(g,r);take(p,r);finishCard(g,i,r,h,a);cancelled=true}g.pending=null;resolveSkill(g,x.i,x.card,actor,x.action,cancelled);return;}
 assert(i===g.turn,'Ce n’est pas votre tour.');
 switch(a.type){
 case 'draw':assert(g.rights>0,'Aucun droit de pioche.');assert(draw(g,p),'Pioche vide.');g.rights--;break;
 case 'add':assert(canAdd(g,i),'Recrutement indisponible.');roll(g,p);g.added=true;break;
 case 'sacrifice':{const h=hero(p,a.hero);assert(h,'Personnage absent.');if(p.heroes.length===1){assert(!g.added,'Remplacement déjà effectué ce tour.');g.added=true}removeHero(g,i,h.uid);break;}
 case 'discard':{const c=findCard(p,a.card);assert(c,'Carte absente.');take(p,c);g.discard.push(c);break;}
 case 'removeEq':{const h=hero(p,a.hero),e=equipment(h,a.equipment);assert(e,'Équipement absent.');dropEquip(g,h,e);break;}
 case 'retrieve':{const h=hero(p,a.hero),e=equipment(h,a.equipment);assert(e,'Équipement absent.');const c=e.stored.find(c=>c.uid===a.card);assert(c,'Carte indisponible.');if(!freeBookDraw(h,e)){assert(g.rights>0,'Aucun droit de pioche.');g.rights--}e.stored.splice(e.stored.indexOf(c),1);p.hand.push(c);break;}
 case 'play':{const c=findCard(p,a.card),h=hero(p,a.actor);assert(c&&h,'Carte ou personnage absent.');
 if(c.kind===C.EQ){assert(h.equipment.length<RULES.equipment,'Trois équipements maximum.');take(p,c);h.equipment.push({...c,stored:[]});break;}
 const s=skills[c.id];assert(s&&!s.reaction,'Carte de réaction.');assert(usable(h,s),'Cette compétence requiert un personnage de son deck ou son livre équipé.');validateTarget(g,i,h,s,a);consumeSkillUse(g,c);take(p,c);
 const react=eligible(g,i,c,h);if(react.length)g.pending={i,card:c,actor:h.uid,action:a,deadline:Date.now()+45000};else resolveSkill(g,i,c,h,a);break;}
 case 'end':assert(p.hand.length<=RULES.hand,'Défaussez ou jouez '+(p.hand.length-RULES.hand)+' carte(s) avant de terminer le tour.');g.turn=1-i;if(g.turn===0)g.round++;begin(g);break;
 default:throw Error('Action inconnue.');
 }checkWin(g);
}
export function tick(g,now=Date.now()){if(g.pending&&g.pending.deadline<=now)act(g,1-g.pending.i,{type:'reaction'})}
export function view(g,i){const v=structuredClone(g);v.drawCount=g.draw.length;v.heroCount=g.heroPile.length;v.discardCount=g.discard.length;delete v.draw;delete v.heroPile;delete v.discard;delete v.seq;v.players[1-i].handCount=g.players[1-i].hand.length;v.players[1-i].hand=[];v.canAdd=g.turn===i&&canAdd(g,i);if(g.pending){const x=g.pending;v.pending.eligible=i===1-x.i?eligible(g,x.i,x.card,hero(g.players[x.i],x.actor)).map(c=>c.uid):[];}return v;}
export function bot(g,i){
 for(let step=0;step<80&&g.winner===null;step++){
 if(g.pending){if(g.pending.i===i)return;const x=g.pending,c=eligible(g,x.i,x.card,hero(player(g,x.i),x.actor))[0],h=c&&player(g,i).heroes.find(h=>usable(h,skills[c.id]));act(g,i,{type:'reaction',card:c?.uid,actor:h?.uid});continue}
 if(g.turn!==i)return;const p=player(g,i),o=player(g,1-i);
 if(canAdd(g,i)){act(g,i,{type:'add'});continue}
 let bookChoice=null;
 for(const holder of p.heroes)for(const e of holder.equipment){
  if(bookChoice||(!freeBookDraw(holder,e)&&!g.rights))continue;
  const c=e.stored.find(c=>{const s=skills[c.id];return !!s&&!s.reaction&&skillUsesRemaining(g,c)>0&&p.heroes.some(h=>usable(h,s))&&(isDamage(s)||s.removeHero||s.heal&&p.hp<RULES.hp-50)&&(!(s.removeHero||s.target==='enemyHero'||s.target==='ownHero')||(s.target==='ownHero'?p:o).heroes.some(t=>!s.onlyTarget||s.onlyTarget===t.id))&&!(s.removeHero&&s.excludeHero&&o.heroes.length===1&&!g.heroPile.length)});
  if(c)bookChoice={type:'retrieve',hero:holder.uid,equipment:e.uid,card:c.uid};
 }
 if(bookChoice){act(g,i,bookChoice);continue}
 if(g.rights&&(g.draw.length||g.discard.length)){act(g,i,{type:'draw'});continue}
 let played=false;for(const c of [...p.hand]){const s=skills[c.id];if(c.kind===C.EQ){const h=p.heroes.find(h=>h.equipment.length<RULES.equipment);if(h){act(g,i,{type:'play',card:c.uid,actor:h.uid});played=true;break}}else if(s&&!s.reaction&&skillUsesRemaining(g,c)>0&&(isDamage(s)||s.removeHero||s.heal&&p.hp<RULES.hp-50)){const h=p.heroes.find(h=>usable(h,s));const t=(s.target==='ownHero'?p:o).heroes.find(t=>!s.onlyTarget||s.onlyTarget===t.id);if(h&&t&&!(s.removeHero&&s.excludeHero&&o.heroes.length===1&&!g.heroPile.length)){act(g,i,{type:'play',card:c.uid,actor:h.uid,target:t.uid});played=true;break}}}
 if(played)continue;
 if(p.hand.length>RULES.hand){act(g,i,{type:'discard',card:p.hand[0].uid});continue}
 act(g,i,{type:'end'});return;
 }
}
