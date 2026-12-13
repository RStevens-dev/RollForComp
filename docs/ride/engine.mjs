export const CLOSE=45, GATE='gate', LOST='lost', SNACK='snack';
export const locations={
 west:{name:'Bramble Run', short:'Bramble Run',kind:'ride',x:147,y:96,icon:'coaster'},
 east:{name:'Moonshot',short:'Moonshot',kind:'ride',x:553,y:96,icon:'rocket'},
 bridge:{name:'Castle Bridge',short:'Castle Bridge',kind:'path',x:350,y:176,icon:'bridge'},
 lost:{name:'Lost & Found',short:'Lost & Found',kind:'lost',x:148,y:281,icon:'bag'},
 square:{name:'Crown Square',short:'Crown Square',kind:'path',x:350,y:306,icon:'castle'},
 snack:{name:'Churro Cart',short:'Churro Cart',kind:'snack',x:554,y:281,icon:'churro'},
 gate:{name:'Main Gate',short:'Main Gate',kind:'gate',x:350,y:418,icon:'gate'}
};
const base=[
 ['gate','square',4],['gate','lost',7],['gate','snack',7],['square','lost',4],['square','snack',4],
 ['square','bridge',4],['bridge','west',4],['bridge','east',4],['lost','west',7],['snack','east',7]
];
const notices=[
 {blocked:5,headline:'Fireworks rehearsal',detail:'The walk from Crown Square to Castle Bridge is roped off.'},
 {blocked:6,headline:'The float won’t fit',detail:'A parade float is blocking the bridge path to Bramble Run.'},
 {blocked:9,headline:'Churro delivery',detail:'Moonshot’s shortcut from the cart is closed for a delivery.'},
 {blocked:3,headline:'A royal photo op',detail:'The path from Lost & Found to Crown Square is closed.'},
 {blocked:2,headline:'The band is clocking out',detail:'The gate shortcut to the Churro Cart is blocked.'},
 {blocked:8,headline:'The hedges are getting a haircut',detail:'The path between Bramble Run and Lost & Found is closed.'},
 {blocked:7,headline:'A moon on a loading cart',detail:'The bridge path to Moonshot is blocked by scenery.'}
];
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return (h^(h>>>16))>>>0;}
export function dayKey(d=new Date()){return d.toISOString().slice(0,10);}
export function validDay(s){
 if(typeof s!=='string'||!/^20\d\d-\d\d-\d\d$/.test(s))return false;
 const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&dayKey(d)===s;
}
export function daily(day){
 if(!validDay(day))throw new RangeError('Invalid puzzle day');
 const pick=(label,n)=>hash('olr-1|'+day+'|'+label)%n;
 const notice=notices[pick('notice',notices.length)];
 const candidate=(attempt)=>{
  const by=(label,n)=>pick(label+'-'+attempt,n);
  const edges=base.map(([a,b,mins],i)=>({a,b,mins:mins+(attempt<32?by('path-'+i,3):0),closed:i===notice.blocked}));
  return {day,notice,edges,wait:{west:8+pick('west',20),east:6+pick('east',24)},
   snackTime:attempt<32?4+by('snack',4):4,pickupCutoff:CLOSE+7+pick('desk-backlog',9),
   bagRide:pick('bag',3)===0?null:pick('bagride',2)?'east':'west',sweep:attempt<32?5+by('crew',5):5};
 };
 // Guarantee at least one all-goals route without baking its solution into
 // the UI. The conservative check assumes you wait at the desk for a sweep.
 for(let attempt=0;attempt<=32;attempt++){
  const c=candidate(attempt);
  const minRide=at=>Math.min(pathTo(c,at,'west').mins,pathTo(c,at,'east').mins);
  const bag=3+(c.bagRide?1+c.sweep:0);
  const detour=pathTo(c,LOST,SNACK).mins+c.snackTime+bag;
  const join=Math.min(pathTo(c,GATE,LOST).mins+minRide(SNACK),pathTo(c,GATE,SNACK).mins+minRide(LOST))+detour;
  if(join<CLOSE)return c;
 }
 throw new Error('No playable daily route');
}
export const from=(p,node)=>p.edges.filter(e=>!e.closed&&(e.a===node||e.b===node)).map(e=>({to:e.a===node?e.b:e.a,mins:e.mins}));
export const start=()=>({at:GATE,t:0,bag:false,snack:false,ready:null,rides:[],done:false,route:[GATE],log:[]});
export const parkOpen=s=>s.t<CLOSE;
export const readyAt=(p,s)=>p.bagRide?s.ready:0;
export function pathTo(p,fromId,to){
 const queue=[{at:fromId,mins:0,route:[fromId]}],visited=new Set();
 while(queue.length){
  queue.sort((a,b)=>a.mins-b.mins);const a=queue.shift();
  if(visited.has(a.at))continue;if(a.at===to)return a;
  visited.add(a.at);
  for(const e of from(p,a.at))if(!visited.has(e.to))queue.push({at:e.to,mins:a.mins+e.mins,route:[...a.route,e.to]});
 }
 return null;
}
const update=(s,fields,message)=>({...s,...fields,log:[...s.log,{t:fields.t??s.t,text:message}]});
export function apply(p,s,action){
 if(s.done||!action||typeof action!=='object')return s;
 switch(action.type){
 case 'walk': {
  const hop=from(p,s.at).find(e=>e.to===action.to);
  return hop?update(s,{at:hop.to,t:s.t+hop.mins,route:[...s.route,hop.to]},'Walked to '+locations[hop.to].name):s;
 }
 case 'ride':{
  if(!parkOpen(s)||locations[s.at].kind!=='ride')return s;
  const leave=s.t+p.wait[s.at]+3;
  return update(s,{t:leave,rides:[...s.rides,{id:s.at,joined:s.t,finished:leave}]},'Rode '+locations[s.at].name);
 }
 case 'snack':
  if(s.at!==SNACK||s.snack||!parkOpen(s)||s.t+p.snackTime>CLOSE)return s;
  return update(s,{t:s.t+p.snackTime,snack:true},'Got the churro');
 case 'search':
  if(s.at!==LOST||!p.bagRide||s.ready!==null||!parkOpen(s))return s;
  return update(s,{t:s.t+1,ready:s.t+1+p.sweep},'Sent a search crew to '+locations[p.bagRide].name);
 case 'wait':{
  const ready=readyAt(p,s);
  if(s.at!==LOST||s.bag||ready===null||s.t>=ready||ready+3>p.pickupCutoff)return s;
  return update(s,{t:ready},'Waited for Lost & Found');
 }
 case 'bag':{
  const ready=readyAt(p,s);
  if(s.at!==LOST||s.bag||ready===null||s.t<ready||s.t+3>p.pickupCutoff)return s;
  return update(s,{t:s.t+3,bag:true},'Picked up the bag');
 }
 case 'exit':{
  const walk=pathTo(p,s.at,GATE);
  if(!walk)return s;
  return update(s,{t:s.t+walk.mins,at:GATE,done:true,route:[...s.route,...walk.route.slice(1)]},'Left through Main Gate');
 }
 default:return s;
 }
}
export function restore(p,values){
 let state=start(); const history=[];
 if(!Array.isArray(values)||values.length>150)return {state,history};
 for(const action of values){const n=apply(p,state,action);if(n===state)break;state=n;history.push(action);}
 return {state,history};
}
