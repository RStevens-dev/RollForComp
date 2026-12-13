import {daily as original,locations as classic,validDay,dayKey,CLOSE} from '../ride/engine.mjs?v=1';
export {validDay,dayKey,CLOSE};
export const nodes={...classic,look:{name:'Lantern Overlook',short:'Overlook',kind:'look',x:350,y:66,icon:'eye'}};
export const nights=[
 {id:'fireworks',name:'Fireworks from Moonshot', ride:'east', mood:'rose', verb:'catch the fireworks', clip:'The first shell breaks at eye level.', ground:'The lake catches every burst before the smoke does.', early:'One hill too early. The sky was still quiet.', late:'You caught the smoke. The finale happened without you.'},
 {id:'lantern',name:'The lantern launch',ride:'west',mood:'teal',verb:'see the lanterns lift',clip:'The lanterns leave the lake just as you crest the hill.',ground:'The first lantern floats past the railing like a tiny boat.',early:'The launch crew was still lighting the first lantern.',late:'The last lantern was already a pinprick over the park.'},
 {id:'lights',name:'The castle comes alive',ride:'east',mood:'violet',verb:'catch the castle lighting',clip:'The whole castle lights up beneath the train.',ground:'Lights climb the turrets one window at a time.',early:'The castle was still dark except for a janitor’s window.',late:'The lights were already on. You missed the switch.'},
 {id:'parade',name:'The dragon takes a bow',ride:'west',mood:'gold',verb:'see the dragon’s bow',clip:'The parade dragon bows exactly as your car clears the trees.',ground:'The dragon gives the bridge a little wave on its way out.',early:'Only the drum major had made the turn.',late:'The dragon was already halfway into its garage.'}
];
const dayNumber=d=>Math.floor(Date.parse(d+'T00:00:00Z')/864e5);
const pick=(s,n)=>{let h=0x811c9dc5;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,0x01000193);}return ((h^(h>>>16))>>>0)%n;};
export const previousDay=d=>dayKey(new Date((dayNumber(d)-1)*864e5));
export function night(day){
 const base=original(day), r=n=>pick(day+'|'+n,11), idx=day==='2026-12-13'?0:pick(day+'|show',4), show=nights[idx];
 const switchAt=23+r('reroute')%5, reopen=switchAt+8+r('open')%5;
 const starts=30+r('starts')%8;
 const window={start:starts,end:starts+5};
 const lines=base.edges.map((e,i)=>({...e,id:e.a+'-'+e.b,closed:e.closed&&i!==5&&i!==6&&i!==7,
  ...(i===5?{timed:'main'}:{})}));
 lines.push({a:'lost',b:'bridge',mins:3+r('shortcut')%2,id:'marsh-bypass',timed:'bypass'},
  {a:'bridge',b:'look',mins:3,id:'bridge-look'},{a:'west',b:'look',mins:6,id:'west-look'});
 const queue={west:{before:7+r('b1')%5,after:12+r('b2')%5},east:{before:12+r('a1')%6,after:6+r('a2')%5}};
 const game={...base,show,lines,queue,switchAt,reopen,window,bagNight:idx===3,
  note:base.notice.blocked===5||base.notice.blocked===6||base.notice.blocked===7?null:base.notice};
 // If tonight's closures and changing lines make the seeded window
 // impossible with a snack, move the show to the nearest reachable crest.
 const positions=[{at:'gate',t:0,snack:false}], known=new Set(), peaks=new Set();
 for(let i=0;i<positions.length;i++){
  const n=positions[i], key=n.at+'|'+n.t+'|'+n.snack;
  if(n.t>=CLOSE||known.has(key))continue;
  known.add(key);
  if(n.at===show.ride&&n.snack)peaks.add(crest(game,n.at,n.t));
  if(n.at==='snack'&&!n.snack&&n.t+base.snackTime<=CLOSE)positions.push({at:n.at,t:n.t+base.snackTime,snack:true});
  for(const e of hops(game,n.at,n.t))positions.push({at:e.to,t:n.t+e.mins,snack:n.snack});
  positions.push({...n,t:n.t+1});
 }
 if(![...peaks].some(t=>inWindow(game,t))){
  const nearest=[...peaks].sort((a,b)=>Math.abs(a-starts-2)-Math.abs(b-starts-2)||a-b)[0];
  if(nearest!==undefined){game.window={start:nearest-2,end:nearest+3};}
 }
 return game;
}
export function edgeOpen(g,e,t){
 return !e.closed&&(e.timed==='main'?t<g.switchAt||t>=g.reopen:e.timed==='bypass'?t>=g.switchAt:true);
}
export const hops=(g,at,t)=>g.lines.filter(e=>edgeOpen(g,e,t)&&(e.a===at||e.b===at)).map(e=>({edge:e,to:e.a===at?e.b:e.a,mins:e.mins}));
export const queueTime=(g,id,t)=>g.queue[id]?.[t<g.switchAt?'before':'after'];
export const crest=(g,id,t)=>t+queueTime(g,id,t)+1;
export const inWindow=(g,t)=>t>=g.window.start&&t<=g.window.end;
export const stamp=(g,id,t)=>id!==g.show.ride?'elsewhere':t<g.window.start?'early':t>g.window.end?'late':'caught';
export const transitions=g=>[
 {t:g.switchAt,id:'switch',text:'Castle Bridge closes. Lantern Marsh bypass opens. Ride waits change.'},
 {t:g.window.start,id:'show',text:g.show.name+' begins.'},
 {t:g.reopen,id:'open',text:'Castle Bridge reopens.'},
 {t:g.window.end+1,id:'end',text:'The show ends.'},
 {t:CLOSE,id:'close',text:'Ride entrances and the Churro Cart close.'},
 ...(g.bagNight?[{t:g.pickupCutoff,id:'desk',text:'Lost & Found closes.'}]:[])
].sort((a,b)=>a.t-b.t);
export function start(){return {at:'gate',t:0,snack:false,bag:false,ready:null,rides:[],seen:false,done:false,steps:[],route:['gate']};}
export function exitPath(g,s){
 const q=[{at:s.at,t:s.t,route:[s.at]}],visited=new Set();
 while(q.length){
  q.sort((a,b)=>a.t-b.t);const n=q.shift();
  if(visited.has(n.at))continue;if(n.at==='gate')return n;visited.add(n.at);
  for(const e of hops(g,n.at,n.t))q.push({at:e.to,t:n.t+e.mins,route:[...n.route,e.to]});
 }
 return null;
}
const add=(g,s,fields,text,kind)=>{
 const passed=transitions(g).filter(a=>a.t>s.t&&a.t<=fields.t);
 return {...s,...fields,steps:[...s.steps,{from:s.t,t:fields.t,text,kind,passed}]};
};
export function act(g,s,a){
 if(!a||s.done)return s;
 const open=s.t<CLOSE, at=s.at, t=s.t;
 if(a.type==='walk'){
  const h=hops(g,at,t).find(e=>e.to===a.to);if(!h)return s;
  const closes=!edgeOpen(g,h.edge,t+h.mins);
  return add(g,s,{at:h.to,t:t+h.mins,route:[...s.route,h.to]},'Walked to '+nodes[h.to].name+(closes?' before the path shut behind you':''),'walk');
 }
 if(a.type==='ride'&&open&&nodes[at].kind==='ride'){
  const q=queueTime(g,at,t), peak=crest(g,at,t), entry={id:at,joined:t,peak,status:stamp(g,at,peak)};
  return add(g,s,{t:t+q+3,rides:[...s.rides,entry]},'Rode '+nodes[at].name,'ride');
 }
 if(a.type==='look'&&at==='look'&&!s.seen&&inWindow(g,t))
  return add(g,s,{t:t+1,seen:true},'Watched from Lantern Overlook','look');
 if(a.type==='snack'&&open&&at==='snack'&&!s.snack&&t+g.snackTime<=CLOSE)
  return add(g,s,{t:t+g.snackTime,snack:true},'Picked up a churro','snack');
 if(a.type==='wait-one'&&open)return add(g,s,{t:t+1},'Took a minute','wait');
 if(a.type==='wait-event'&&open){
  const event=transitions(g).find(e=>e.t>t&&e.t<CLOSE);
  if(event)return add(g,s,{t:event.t},'Waited until the next change','wait');
 }
 if(g.bagNight&&at==='lost'&&!s.bag){
  const ready=g.bagRide?s.ready:0;
  if(a.type==='search'&&open&&ready===null)return add(g,s,{t:t+1,ready:t+1+g.sweep},'Sent a search crew','search');
  if(a.type==='wait-bag'&&ready!==null&&ready>t&&ready+3<=g.pickupCutoff)
   return add(g,s,{t:ready},'Waited for the crew','wait');
  if(a.type==='bag'&&ready!==null&&t>=ready&&t+3<=g.pickupCutoff)
   return add(g,s,{t:t+3,bag:true},'Picked up the bag','bag');
 }
 if(a.type==='exit'){
  const path=exitPath(g,s);if(!path)return s;
  return add(g,s,{t:path.t,at:'gate',done:true,route:[...s.route,...path.route.slice(1)]},'Left through Main Gate','exit');
 }
 return s;
}
export function restore(g,list){
 let s=start();const actions=[], frames=[s];
 if(Array.isArray(list))for(const a of list.slice(0,180)){
  const n=act(g,s,a);if(n===s)break;actions.push(a);frames.push(n);s=n;
 }
 return {s,actions,frames};
}
export const captured=s=>s.rides.find(r=>r.status==='caught');
export function medal(g,s){
 const hit=captured(s);
 if(hit)return {name:s.snack?'The whole evening':'Caught it from the coaster',icon:'✦',level:3,tip:g.show.clip};
 if(s.seen)return {name:'Front-row view, ground level',icon:'◉',level:2,tip:g.show.ground};
 const sight=s.rides.find(r=>r.id===g.show.ride);
 if(sight)return {name:sight.status==='late'?'A little late':'One hill too early',icon:'◒',level:1,tip:g.show[sight.status]};
 return {name:s.rides.length?'Still got a ride':'See you at the gate',icon:'○',level:s.rides.length?1:0,tip:'The park always saves one more story for tomorrow.'};
}
