import {randomInt} from 'node:crypto';
import {C,SYS,characters,eq,skills,decks,cardName,pendingRedesign} from './public/cards.mjs';
export const RULES={hp:1000,heroes:3,equipment:3,hand:10,kills:3,openingHand:4};
export const err=(message)=>{throw new Error(message)};
const assert=(ok,msg)=>{if(!ok)err(msg)};
const shuffle=(list)=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const uid=g=>String(++g.seq);
const card=(g,kind,id)=>({uid:uid(g),kind,id});
const log=(g,msg)=>{g.log.push(msg);if(g.log.length>150)g.log.shift()};
const player=(g,i)=>g.players[i];
const hero=(p,id)=>p.heroes.find(h=>h.uid===id);
const equipment=(h,id)=>h?.equipment.find(e=>e.uid===id);
const findCard=(p,id)=>p.hand.find(c=>c.uid===id);
const take=(p,c)=>p.hand.splice(p.hand.indexOf(c),1);
const toHand=(g,p,c)=>{if(p.hand.length<RULES.hand){p.hand.push(c);return true}g.discard.push(c);log(g,p.name+' : main pleine, '+cardName(c)+' est défaussée.');return false};
const draw=(g,p)=>{if(p.hand.length>=RULES.hand)return false;if(!g.draw.length&&g.discard.length){g.draw=shuffle(g.discard);g.discard=[];log(g,'La défausse est mélangée.')}if(!g.draw.length)return false;toHand(g,p,g.draw.pop());return true};
function roll(g,p){assert(g.heroPile.length,'Aucun personnage disponible.');const c=g.heroPile.pop();p.heroes.push({...c,equipment:[],frozen:0,noDamage:0,permanentAll:false,tempAll:false,tempMed:false,doubleNext:false});log(g,p.name+' recrute '+characters[c.id].name+'.')}
function begin(g){const p=player(g,g.turn);g.rights=p.heroes.length;g.added=false;g.attackSeq=[];g.osiander=false;for(const h of p.heroes){h.tempAll=false;h.tempMed=false}log(g,'Tour de '+p.name+' — '+g.rights+' droits de pioche.')}
export function newGame(names,deckIds=['historia']){
 assert(names.length===2,'Deux joueurs requis.');
 assert(Array.isArray(deckIds)&&new Set(deckIds).size===deckIds.length&&deckIds.length>=1&&deckIds.length<=3&&deckIds.every(id=>Object.hasOwn(decks,id)),'Decks invalides.');
 // One registered deck is permitted for development until two or more are published.
 assert(deckIds.length>=2||Object.keys(decks).length===1,'Sélectionnez 2 ou 3 decks.');
 const g={version:2,seq:0,deckIds:[...deckIds],players:names.map(name=>({name,hp:RULES.hp,heroes:[],hand:[],kills:0})),draw:[],heroPile:[],discard:[],turn:0,round:1,rights:0,added:false,winner:null,reason:null,pending:null,used:[],critique:[],geoLocked:false,forcedTarget:null,attackSeq:[],osiander:false,log:[]};
 for(const id of deckIds){const d=decks[id];for(const k of d.heroes)g.heroPile.push(card(g,C.CHAR,k));for(const k of d.equipment)g.draw.push(card(g,C.EQ,k));for(const [k,n] of Object.entries(d.skills))for(let j=0;j<n;j++)g.draw.push(card(g,C.SK,k))}
 assert(g.heroPile.length>=2,'Au moins deux personnages sont nécessaires.');
 g.draw=shuffle(g.draw);g.heroPile=shuffle(g.heroPile);
 for(const p of g.players){roll(g,p);for(let n=0;n<RULES.openingHand;n++)draw(g,p)}
 begin(g);return g;
}
export function canAdd(g,i){const p=player(g,i),o=player(g,1-i);return !g.added&&p.heroes.length<RULES.heroes&&p.heroes.length<=o.heroes.length&&g.heroPile.length>0}
function dropEquip(g,h,e){h.equipment.splice(h.equipment.indexOf(e),1);g.discard.push({uid:e.uid,kind:C.EQ,id:e.id},...e.stored)}
export function removeHero(g,owner,heroUid,{attacker=null,exclude=false}={}){
 const p=player(g,owner),h=hero(p,heroUid);assert(h,'Personnage absent.');
 for(const e of [...h.equipment])dropEquip(g,h,e);
 p.heroes.splice(p.heroes.indexOf(h),1);
 if(!exclude)g.heroPile=shuffle([...g.heroPile,{uid:h.uid,kind:C.CHAR,id:h.id}]);
 if(g.forcedTarget===h.uid)g.forcedTarget=null;
 if(attacker!==null&&attacker!==owner){player(g,attacker).kills++;log(g,player(g,attacker).name+' élimine '+characters[h.id].name+'.')}else log(g,p.name+' retire '+characters[h.id].name+'.');
 checkWin(g);
 if(!p.heroes.length&&g.heroPile.length)roll(g,p);
}
function checkWin(g){if(g.winner!==null)return;for(let i=0;i<2;i++){if(player(g,i).kills>=RULES.kills){g.winner=i;g.reason='3 personnages éliminés';break;}if(player(g,1-i).hp<=0){g.winner=i;g.reason='PV adverses épuisés';break;}}if(g.winner!==null)log(g,player(g,g.winner).name+' remporte la partie !');}
export function usable(h,s){return !!h&&!h.frozen&&(h.permanentAll||h.tempAll||(h.tempMed&&s.sys.includes(SYS.MED))||s.sys.some(x=>characters[h.id].sys.includes(x)))}
export function freeRetrieve(h,e){const map={hippocrate:['serment','maladie','nature'],galien:['serment','maladie','nature'],ptolemee:['almageste'],copernic:['revolutionibus'],brahe:['uraniborg'],kepler:['astronomia','harmonie','dioptrice'],galilee:['messager','saggiatore','deuxsciences','dialogue'],euclide:['elements'],bacon:['novum'],gilbert:['magnete'],vesale:['fabrica'],paracelse:['bale']};return (map[h.id]||[]).includes(e.id)}
function mark(g,c){g.used.push(c.uid);if(['critiqueP','critiqueC','obstacle'].includes(c.id)&&!g.critique.includes(c.id)){g.critique.push(c.id);if(g.critique.length===3){g.geoLocked=true;g.forcedTarget=null;log(g,'Système géo-héliocentrique activé.')}}}
function finishCard(g,p,c,h){const s=skills[c.id];mark(g,c);
 if(g.osiander&&p===player(g,g.turn)&&c.id!=='osiander'){g.osiander=false;toHand(g,p,c);return;}
 if((h?.id==='galien'&&c.id==='vivisection')||(h?.id==='galilee'&&c.id==='concave')||(h?.id==='brahe'&&['critiqueP','critiqueC','obstacle'].includes(c.id))){g.draw.push(c);return;}
 const keys=s.store?[s.store]:(s.storeAny||[]);let dst;
 for(const key of keys){for(const pl of g.players){for(const ch of pl.heroes){dst=ch.equipment.find(e=>e.id===key);if(dst)break}if(dst)break}if(dst)break}
 if(dst)dst.stored.push(c);else g.discard.push(c)
}
const isDamage=s=>!!(s.damage||s.dynamicDamage||s.scalingHistory||s.randomVolley);
function validateTarget(g,i,h,c,a){const p=player(g,i),o=player(g,1-i),s=skills[c.id],own=hero(p,a.target),enemy=hero(o,a.target);
 if(['utile','phlegme'].includes(c.id))assert(own||enemy,'Choisissez un personnage.');
 if(['bonmedecin','horsacademie'].includes(c.id)){assert(own,'Choisissez un de vos personnages.');if(c.id==='bonmedecin')assert(characters[own.id].sys.includes(SYS.MED),'Personnage médical requis.')}
 if(isDamage(s)||s.removeHero){assert(enemy,'Choisissez un personnage adverse.');if(s.onlyTarget)assert(enemy.id===s.onlyTarget,'Cible incompatible.');if(g.forcedTarget)assert(enemy.uid===g.forcedTarget,'Cible héliocentrique imposée.');if(h.noDamage&&isDamage(s))err('Ce personnage ne peut pas infliger de dégâts.')}
 if(c.id==='mathematique')assert(typeof a.name==='string'&&a.name.trim().length>0,'Nommez une carte.');
}
function reactionMatch(s,attack,actor){return s.reaction==='any'||s.reaction===actor.id||(s.reaction==='inductive'&&attack.id==='inductive')||(s.reaction==='nonMed'&&!skills[attack.id].sys.includes(SYS.MED))}
function eligible(g,i,attack,actor){return player(g,1-i).hand.filter(c=>c.kind===C.SK&&!g.used.includes(c.uid)&&reactionMatch(skills[c.id],attack,actor)&&player(g,1-i).heroes.some(h=>usable(h,skills[c.id])))}
function damage(g,i,c,h,target){const s=skills[c.id],p=player(g,i),o=player(g,1-i);let d=s.damage||0;
 if(s.scalingHistory){c.uses=(c.uses||0)+1;d=10*c.uses}
 if(s.dynamicDamage==='missingHP')d=RULES.hp-p.hp;
 if(s.dynamicDamage==='astroEquip')d=60+20*target.equipment.filter(e=>eq[e.id].sys.includes(SYS.ASTRO)).length;
 if(s.dynamicDamage==='pplEquip')d=target.equipment.some(e=>eq[e.id].sys.includes(SYS.PPL))?110:70;
 if(h.id==='vesale'&&c.id==='dissection'&&target.id==='galien')d*=2;
 if(h.id==='copernic'&&s.copernicAttack&&target.id==='ptolemee')d*=2;
 if(s.randomVolley){d=0;let count=0;do{const picks=Array.from({length:3},()=>o.heroes[randomInt(o.heroes.length)].uid);d+=90;count++;if(o.heroes.length<3||new Set(picks).size===3)break;}while(count<20)}
 if(h.doubleNext){d*=2;h.doubleNext=false}
 o.hp=Math.max(0,o.hp-d);log(g,p.name+' inflige '+d+' PV à '+o.name+'.');
 if(g.forcedTarget)g.forcedTarget=null;
 if(h.id==='copernic'&&!g.geoLocked){g.attackSeq.push({id:c.id,target:target.uid});g.attackSeq=g.attackSeq.slice(-3);if(g.attackSeq.length===3&&['diurne','annuel','declinaison'].every((k,j)=>g.attackSeq[j].id===k)&&g.attackSeq.every(x=>x.target===target.uid))g.forcedTarget=target.uid;}
}
function resolve(g,i,c,h,a,cancelled=false){const p=player(g,i),o=player(g,1-i),s=skills[c.id],own=hero(p,a.target),enemy=hero(o,a.target),target=own||enemy;
 if(!cancelled){
 if(s.heal){p.hp=Math.min(RULES.hp,p.hp+s.heal);log(g,p.name+' récupère '+s.heal+' PV.')}
 else if(c.id==='utile')target.noDamage=1;
 else if(c.id==='phlegme')target.frozen=1;
 else if(c.id==='bonmedecin'){if(own.id==='galien')own.permanentAll=true;else own.tempAll=true}
 else if(c.id==='horsacademie')own.tempMed=true;
 else if(c.id==='microcosme')h.doubleNext=true;
 else if(c.id==='osiander')g.osiander=true;
 else if(['theologie','physique','mathematique'].includes(c.id)){const stolen=c.id==='mathematique'?o.hand.find(k=>cardName(k).toLocaleLowerCase().includes(a.name.trim().toLocaleLowerCase())):o.hand.length?o.hand[randomInt(o.hand.length)]:null;if(stolen){take(o,stolen);toHand(g,p,stolen)}}
 else if(s.removeHero)removeHero(g,1-i,enemy.uid,{attacker:i,exclude:s.excludeHero===true});
 else if(isDamage(s))damage(g,i,c,h,enemy);
 }
 finishCard(g,p,c,h);checkWin(g);log(g,characters[h.id].name+' : '+s.name+(cancelled?' (annulée)':'')+'.');
}
export function act(g,i,a){
 assert(i===0||i===1,'Joueur invalide.');assert(g.winner===null,'Partie terminée.');assert(a&&typeof a.type==='string','Action invalide.');
 const p=player(g,i),o=player(g,1-i);
 if(g.pending){assert(i===1-g.pending.i&&a.type==='reaction','Réaction adverse en attente.');const x=g.pending,actor=hero(player(g,x.i),x.actor);let cancelled=false;if(a.card){const r=findCard(p,a.card),h=hero(p,a.actor);assert(r&&eligible(g,x.i,x.card,actor).some(c=>c.uid===r.uid)&&usable(h,skills[r.id]),'Réaction invalide.');take(p,r);finishCard(g,p,r,h);cancelled=true}g.pending=null;resolve(g,x.i,x.card,actor,x.action,cancelled);return;}
 assert(i===g.turn,'Ce n’est pas votre tour.');
 switch(a.type){
 case 'draw':assert(g.rights>0&&p.hand.length<RULES.hand,'Pioche indisponible.');assert(draw(g,p),'Pioche vide.');g.rights--;break;
 case 'add':assert(canAdd(g,i),'Recrutement indisponible.');roll(g,p);g.added=true;break;
 case 'sacrifice':{const h=hero(p,a.hero);assert(h,'Personnage absent.');if(p.heroes.length===1){assert(!g.added,'Remplacement déjà effectué ce tour.');g.added=true}removeHero(g,i,h.uid);break;}
 case 'discard':{const c=findCard(p,a.card);assert(c,'Carte absente.');take(p,c);g.discard.push(c);break;}
 case 'removeEq':{const h=hero(p,a.hero),e=equipment(h,a.equipment);assert(e,'Équipement absent.');dropEquip(g,h,e);break;}
 case 'retrieve':case 'humeurs':{const h=hero(p,a.hero),e=equipment(h,a.equipment);assert(e,'Équipement absent.');const cs=a.type==='humeurs'?['sang','phlegme','bilejaune','bilenoire'].map(id=>e.stored.find(c=>c.id===id)):[e.stored.find(c=>c.uid===a.card)];assert(cs.every(Boolean)&&(! (a.type==='humeurs')||e.id==='nature'),'Cartes indisponibles.');assert(p.hand.length+cs.length<=RULES.hand,'Main pleine.');if(!freeRetrieve(h,e)){assert(g.rights>0,'Aucun droit de pioche.');g.rights--}for(const c of cs){e.stored.splice(e.stored.indexOf(c),1);p.hand.push(c)}break;}
 case 'fusion':{assert(!g.geoLocked,'Fusion bloquée.');const cs=['epicycle','deferent','excentrique','equant'].map(id=>p.hand.find(c=>c.id===id));assert(cs.every(Boolean),'Les quatre cartes sont nécessaires.');for(const c of cs){take(p,c);g.discard.push(c)}for(const pl of g.players)for(const h of pl.heroes)for(const e of h.equipment)while(e.stored.length&&p.hand.length<RULES.hand)p.hand.push(e.stored.shift());log(g,'Fusion géocentrique.');break;}
 case 'play':{const c=findCard(p,a.card),h=hero(p,a.actor);assert(c&&h,'Carte ou personnage absent.');assert(!g.used.includes(c.uid),'Carte déjà jouée cette manche.');
 if(c.kind===C.EQ){assert(h.equipment.length<RULES.equipment,'Trois équipements maximum.');const group=eq[c.id].exclusiveGroup;if(group)for(const ch of p.heroes)for(const e of [...ch.equipment])if(eq[e.id].exclusiveGroup===group)dropEquip(g,ch,e);take(p,c);h.equipment.push({...c,stored:[]});g.used.push(c.uid);break;}
 const s=skills[c.id];assert(s&&!pendingRedesign.includes(c.id),'Carte à réviser pour les nouvelles règles.');assert(!s.reaction||s.damage,'Carte de réaction.');assert(usable(h,s),'Personnage incompatible ou gelé.');validateTarget(g,i,h,c,a);take(p,c);
 const react=eligible(g,i,c,h);if(react.length){g.pending={i,card:c,actor:h.uid,action:a,deadline:Date.now()+45000};}else resolve(g,i,c,h,a);break;}
 case 'end':for(const h of p.heroes){h.frozen=0;h.noDamage=0;}g.turn=1-i;if(g.turn===0){g.round++;g.used=[]}begin(g);break;
 default:err('Action inconnue.');
 }
 checkWin(g);
}
export function tick(g,now=Date.now()){if(g.pending&&g.pending.deadline<=now)act(g,1-g.pending.i,{type:'reaction'})}
export function view(g,i){const v=structuredClone(g);v.drawCount=g.draw.length;v.heroCount=g.heroPile.length;v.discardCount=g.discard.length;delete v.draw;delete v.heroPile;delete v.discard;delete v.seq;v.players[1-i].handCount=g.players[1-i].hand.length;v.players[1-i].hand=[];v.canAdd=g.turn===i&&canAdd(g,i);if(g.pending){const x=g.pending;v.pending.eligible=i===1-x.i?eligible(g,x.i,x.card,hero(g.players[x.i],x.actor)).map(c=>c.uid):[];}return v;}
export function bot(g,i){
 for(let step=0;step<40&&g.winner===null;step++){
 if(g.pending){if(g.pending.i===i)return;const x=g.pending,c=eligible(g,x.i,x.card,hero(player(g,x.i),x.actor))[0],h=c&&player(g,i).heroes.find(h=>usable(h,skills[c.id]));act(g,i,{type:'reaction',card:c?.uid,actor:h?.uid});continue}
 if(g.turn!==i)return;const p=player(g,i),o=player(g,1-i);if(canAdd(g,i)){act(g,i,{type:'add'});continue}
 if(g.rights&&p.hand.length<RULES.hand&&(g.draw.length||g.discard.length)){act(g,i,{type:'draw'});continue}
 let played=false;for(const c of [...p.hand]){if(g.used.includes(c.uid))continue;const s=skills[c.id];if(c.kind===C.EQ){const h=p.heroes.find(h=>h.equipment.length<RULES.equipment);if(h){act(g,i,{type:'play',card:c.uid,actor:h.uid});played=true;break}}else if(s&&!pendingRedesign.includes(c.id)&&(!s.reaction||s.damage)&&(isDamage(s)||s.removeHero||s.heal&&p.hp<RULES.hp-50)){const h=p.heroes.find(h=>usable(h,s)&&!h.noDamage);const t=o.heroes.find(t=>(!s.onlyTarget||s.onlyTarget===t.id)&&(!g.forcedTarget||g.forcedTarget===t.uid));if(h&&t){act(g,i,{type:'play',card:c.uid,actor:h.uid,target:t.uid});played=true;break}}}
 if(played)continue;
 if(p.hand.length>=RULES.hand){act(g,i,{type:'discard',card:p.hand[0].uid});continue}
 act(g,i,{type:'end'});return;
 }
}
