import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes,scryptSync,timingSafeEqual,createHash} from 'node:crypto';
import {newGame,act,view,bot,tick} from './engine.mjs';
import {decks} from './public/cards.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)), dir=process.env.DATA_DIR||path.join(root,'data'), file=path.join(dir,'state.json');
fs.mkdirSync(dir,{recursive:true,mode:0o700});
let db=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{users:{},sessions:{},rooms:{}};
const save=()=>{fs.writeFileSync(file+'.tmp',JSON.stringify(db),{mode:0o600});fs.renameSync(file+'.tmp',file)};
const hash=t=>createHash('sha256').update(t).digest('hex');
const secure=process.env.COOKIE_SECURE==='1';
const cookie=(t,maxAge=60*60*24*30)=>'hs_session='+t+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+maxAge+(secure?'; Secure':'');
const auth=req=>{const t=req.headers.cookie?.match(/(?:^|; )hs_session=([a-f0-9]+)/)?.[1];const s=t&&db.sessions[hash(t)];return s&&s.expires>Date.now()?s.user:null};
const json=(res,status,data,headers={})=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers});res.end(JSON.stringify(data))};
async function body(req){let s='';for await(const chunk of req){s+=chunk;if(s.length>16384)throw Error('Requête trop grande.')}return JSON.parse(s||'{}')}
const fail=(msg,status=400)=>{const e=Error(msg);e.status=status;throw e}
const ownRoom=(r,u)=>r?.members.includes(u);
const summary=r=>({code:r.code,host:db.users[r.members[0]]?.name,mode:r.mode,public:r.public,count:r.members.length+(r.mode==='bot'?1:0),status:r.state?(r.state.winner===null?'playing':'finished'):'waiting',deckIds:r.deckIds});
const availableRoom=r=>Array.isArray(r.deckIds)&&r.deckIds.length>0&&r.deckIds.every(id=>Object.hasOwn(decks,id))&&(!r.state||r.state.version===3);
const roomFor=u=>Object.values(db.rooms).find(r=>availableRoom(r)&&ownRoom(r,u)&&(!r.state||r.state.winner===null));
const attempts=new Map();
function limit(req,key){const id=req.socket.remoteAddress+'|'+key,now=Date.now(),a=attempts.get(id)||[];const recent=a.filter(t=>now-t<60000);if(recent.length>=12)fail('Trop de tentatives. Réessayez dans une minute.',429);recent.push(now);attempts.set(id,recent);}
function login(res,key){const t=randomBytes(32).toString('hex');db.sessions[hash(t)]={user:key,expires:Date.now()+30*86400000};save();json(res,200,{name:db.users[key].name},{'Set-Cookie':cookie(t)})}
function advance(r){if(!r.state)return false;const before=JSON.stringify(r.state);tick(r.state);if(r.mode==='bot')bot(r.state,1);if(before!==JSON.stringify(r.state)){r.rev++;return true}return false}
function state(r,u){const i=r.members.indexOf(u);return {...summary(r),index:i,rev:r.rev,members:r.members.map(k=>db.users[k].name),game:r.state?view(r.state,i):null}}
const server=http.createServer(async(req,res)=>{
 try{
 const url=new URL(req.url,'http://localhost'),p=url.pathname,m=req.method;
 if(!p.startsWith('/api/')){if(!['GET','HEAD'].includes(m))return json(res,405,{error:'Méthode interdite.'});const files={'/':'index.html','/index.html':'index.html','/client.mjs':'client.mjs','/cards.mjs':'cards.mjs','/avatars.mjs':'avatars.mjs','/style.css':'style.css'};const f=files[p];if(!f)return json(res,404,{error:'Page introuvable.'});const type=f.endsWith('.mjs')?'text/javascript':f.endsWith('.css')?'text/css':'text/html';res.writeHead(200,{'Content-Type':type+'; charset=utf-8','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'"});return res.end(m==='HEAD'?undefined:fs.readFileSync(path.join(root,'public',f)))}
 if(m==='POST'&&req.headers['content-type']?.split(';')[0]!=='application/json')fail('Format JSON requis.',415);
 // Same-origin cookie auth; reject cross-origin unsafe requests.
 if(m==='POST'&&req.headers['sec-fetch-site']==='cross-site')fail('Origine interdite.',403);
 if(m==='POST'&&['/api/register','/api/login'].includes(p)){
 const b=await body(req),name=String(b.name||'').trim(),key=name.toLowerCase(),pass=b.password;
 limit(req,key);if(['__proto__','constructor','prototype'].includes(key)||!/^[\p{L}\p{N}_ -]{3,24}$/u.test(name)||typeof pass!=='string'||pass.length<8||pass.length>128)fail('Nom (3–24 caractères) et mot de passe (8–128 caractères) requis.');
 if(p==='/api/register'){if(Object.hasOwn(db.users,key))fail('Nom déjà utilisé.',409);const salt=randomBytes(16).toString('hex');db.users[key]={name,salt,password:scryptSync(pass,salt,64).toString('hex')};return login(res,key)}
 const u=Object.hasOwn(db.users,key)?db.users[key]:null;const derived=scryptSync(pass,u?.salt||'invalid-user-salt',64);if(!u||!timingSafeEqual(derived,Buffer.from(u.password,'hex')))fail('Identifiants incorrects.',401);return login(res,key)
 }
 const u=auth(req);if(!u)fail('Connectez-vous.',401);
 if(p==='/api/me'&&m==='GET')return json(res,200,{name:db.users[u].name,room:roomFor(u)?.code||null,decks:Object.entries(decks).map(([id,d])=>({id,name:d.name})),rooms:Object.values(db.rooms).filter(r=>availableRoom(r)&&r.public&&!r.state&&r.mode==='duel'&&r.members.length===1).map(summary)});
 if(p==='/api/logout'&&m==='POST'){const t=req.headers.cookie?.match(/hs_session=([a-f0-9]+)/)?.[1];if(t)delete db.sessions[hash(t)];save();return json(res,200,{ok:true},{'Set-Cookie':cookie('',0)})}
 if(p==='/api/create'&&m==='POST'){const b=await body(req);if(roomFor(u))fail('Vous avez déjà une salle active.');const mode=b.mode==='bot'?'bot':'duel',deckIds=b.deckIds;if(!Array.isArray(deckIds))fail('Sélectionnez des decks.');newGame(['A','B'],deckIds);let code;do{code=randomBytes(5).toString('hex').toUpperCase()}while(db.rooms[code]);const r={code,mode,public:mode==='duel'&&b.public===true,members:[u],deckIds,rev:0,state:null};if(mode==='bot')r.state=newGame([db.users[u].name,'Bot'],deckIds);db.rooms[code]=r;save();return json(res,200,state(r,u))}
 if(p==='/api/join'&&m==='POST'){const b=await body(req),r=db.rooms[String(b.code||'').toUpperCase()];if(!r||!availableRoom(r))fail('Salle introuvable.',404);if(ownRoom(r,u))return json(res,200,state(r,u));if(roomFor(u)||r.state||r.mode!=='duel'||r.members.length!==1)fail('Salle indisponible.');r.members.push(u);r.state=newGame(r.members.map(k=>db.users[k].name),r.deckIds);r.rev++;save();return json(res,200,state(r,u))}
 const match=p.match(/^\/api\/room\/([A-F0-9]{10})(?:\/(action|leave))?$/);if(!match)fail('Page introuvable.',404);
 const r=db.rooms[match[1]];if(!ownRoom(r,u))fail('Salle inaccessible.',403);if(!availableRoom(r))fail('Ancienne version du deck : partie archivée.',410);
 if(advance(r))save();
 if(!match[2]&&m==='GET')return json(res,200,state(r,u));
 if(match[2]==='leave'&&m==='POST'){if(r.state&&r.state.winner===null)fail('Une partie en cours ne peut pas être supprimée.');if(!r.state)delete db.rooms[r.code];save();return json(res,200,{ok:true})}
 if(match[2]==='action'&&m==='POST'){const b=await body(req);if(!r.state)fail('En attente d’un adversaire.');if(b.rev!==r.rev)fail('État actualisé. Réessayez.',409);const next=structuredClone(r.state);act(next,r.members.indexOf(u),b.action);r.state=next;r.rev++;advance(r);save();return json(res,200,state(r,u))}
 fail('Méthode interdite.',405);
 }catch(e){if(!res.headersSent)json(res,e.status||400,{error:e.message||'Erreur.'});else res.end()}
});
const PORT=Number(process.env.PORT||3000);server.listen(PORT,process.env.HOST||'0.0.0.0',()=>console.log('Historia Scientiarum v2 : '+PORT));
