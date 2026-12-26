// The first new deck will register its definitions here. The catalog is intentionally empty.
export const C=Object.freeze({CHAR:'Personnage',EQ:'Équipement',SK:'Compétence'});
export const characters=Object.create(null),eq=Object.create(null),skills=Object.create(null),decks=Object.create(null);
const idOK=id=>typeof id==='string'&&/^[a-z][a-z0-9_-]*$/.test(id);
export function registerDeck({id,name,heroes={},equipment={},actions={}}){
 if(!idOK(id)||!name||decks[id])throw Error('Identifiant de deck invalide ou dupliqué.');
 const entries=[[heroes,characters],[equipment,eq],[actions,skills]];
 const all=new Set();
 for(const [defs,registry] of entries)for(const [key,d] of Object.entries(defs)){
  if(!idOK(key)||all.has(key)||characters[key]||eq[key]||skills[key]||!d?.name||!Number.isInteger(d.copies??1)||(d.copies??1)<1)throw Error('Carte invalide ou dupliquée : '+key);
  all.add(key);
 }
 for(const [key,b] of Object.entries(equipment))if(!Object.hasOwn(heroes,b.author))throw Error('Auteur du livre manquant : '+key);
 for(const [key,a] of Object.entries(actions)){
  if(!Object.hasOwn(equipment,a.book))throw Error('Livre de la compétence manquant : '+key);
  if(!Number.isInteger(a.maxUsesPerTurn??1)||(a.maxUsesPerTurn??1)<1)throw Error('Limite d’utilisations invalide : '+key);
 }
 for(const [defs,registry] of entries)for(const [key,d] of Object.entries(defs))registry[key]={...d,deck:id};
 decks[id]={name,heroes:Object.keys(heroes),equipment:Object.keys(equipment),skills:Object.fromEntries(Object.entries(actions).map(([k,d])=>[k,d.copies??1]))};
 return decks[id];
}
export const cardData=c=>(c.kind===C.CHAR?characters:c.kind===C.EQ?eq:skills)[c.id];
export const cardName=c=>cardData(c)?.name||c.id;

// Complete this definition before publishing through registerDeck().
export const deckDrafts = {
 augustin: {
  id:'augustin',name:'Le problème sceptique d’Augustin',
  heroes:{saint_augustin:{name:'Saint Augustin',copies:2}},
  equipment:{
   de_trinitate_xv:{name:'De Trinitate — Livre XV',author:'saint_augustin',copies:1},
   contra_academicos_iii:{name:'Contra Academicos — Livre III',author:'saint_augustin',copies:1}
  },
  actions:{}
 }
};

export function skillUsable(h,s){
 const deck=h&&characters[h.id]?.deck;
 return !!deck&&!!s&&(deck===s.deck||h.equipment?.some(e=>e.id===s.book)||s.allowedHeroDecks?.includes(deck)===true);
}
export function authorUsesSkill(h,s){return !!h&&!!s&&eq[s.book]?.author===h.id}
export function freeBookDraw(h,e){return !!h&&!!e&&eq[e.id]?.author===h.id}
export function bookOnBoard(g,book,preferred){
 // A skill must return to a displayed copy. For duplicated books, prefer the user's own copy.
 for(const i of [preferred,1-preferred])for(const h of g.players[i].heroes){const e=h.equipment.find(e=>e.id===book);if(e)return e}
 return null;
}

export function skillUsesRemaining(g,c){
 const limit=skills[c.id]?.maxUsesPerTurn??1,used=g.usesThisTurn?.[c.uid]??0;
 return Math.max(0,limit-used);
}
