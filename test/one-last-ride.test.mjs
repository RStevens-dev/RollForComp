import test from 'node:test';
import assert from 'node:assert/strict';
import {CLOSE,daily,validDay,dayKey,from,pathTo,start,apply,restore} from '../docs/ride/engine.mjs';

const p=daily('2026-12-13');
const at=(where,t,extras={})=>({...start(),at:where,t,...extras});
const act=(s,type)=>apply(p,s,{type});
test('ride line takes anyone before closing, regardless of wait, and closes on the minute',()=>{
 const day={...p,wait:{...p.wait,east:60}};
 const before=at('east',44), hit=apply(day,before,{type:'ride'});
 assert.deepEqual(hit.rides,[{id:'east',joined:44,finished:107}]);
 assert.equal(apply(day,at('east',45),{type:'ride'}).rides.length,0);
 assert.equal(apply(day,at('east',46),{type:'ride'}).rides.length,0);
 assert.ok(apply(day,hit,{type:'exit'}).done);
});
test('a churro must be served no later than park close',()=>{
 assert.equal(act(at('snack',CLOSE-p.snackTime),'snack').snack,true);
 assert.equal(act(at('snack',CLOSE-p.snackTime+1),'snack').snack,false);
 assert.equal(act(at('snack',CLOSE),'snack').snack,false);
});
test('search sends before park close only; pickups respect the hard desk cutoff',()=>{
 const day={...p,bagRide:'east',sweep:7,pickupCutoff:56};
 const applyAt=(s,type)=>apply(day,s,{type});
 const before=at('lost',44), searched=applyAt(before,'search');
 assert.equal(searched.t,45);
 assert.equal(searched.ready,52);
 assert.equal(applyAt(at('lost',45),'search').ready,null);
 assert.equal(applyAt(at('lost',48),'bag').bag,false);
 const waited=applyAt(searched,'wait');
 assert.equal(waited.t,52);
 assert.equal(applyAt(waited,'bag').bag,true);
 assert.equal(applyAt(at('lost',53,{ready:50}),'bag').t,56);
 assert.equal(applyAt(at('lost',54,{ready:50}),'bag').bag,false);
 assert.equal(applyAt(at('lost',56,{ready:50}),'bag').bag,false);
 assert.equal(applyAt(at('lost',49,{ready:54}),'wait').t,49);
 assert.equal(apply({...day,bagRide:null},at('lost',49),{type:'bag'}).bag,true);
});
test('closing leaves walking and exit available, while the scheduled path stays blocked',()=>{
 const closed=p.edges.find(e=>e.closed);
 const before=at(closed.a,46), blocked=apply(p,before,{type:'walk',to:closed.b});
 assert.equal(blocked,before);
 const to=from(p,closed.a)[0].to;
 assert.equal(apply(p,before,{type:'walk',to}).at,to);
 const e=apply(p,before,{type:'exit'});
 assert.equal(e.at,'gate'); assert.equal(e.t,46+pathTo(p,closed.a,'gate').mins);
});
test('date and save are deterministic, and invalid actions cannot grant goals',()=>{
 assert.equal(validDay('2026-02-29'),false);assert.equal(validDay('2028-02-29'),true);
 assert.equal(dayKey(new Date('2026-12-14T00:00:01Z')),'2026-12-14');
 assert.deepEqual(daily(p.day),p);
 const actions=[{type:'walk',to:'square'},{type:'bag'}];
 const r=restore(p,actions);
 assert.equal(r.state.bag,false);assert.equal(r.state.at,'square');
 assert.deepEqual(r.history,actions.slice(0,1));
});

// Search the small map with no backtracking penalty; retain only the quickest
// arrival for each set of obligations and requested-search completion time.
function solve(day){
 let queue=[{state:start(),actions:[]}];const seen=new Map();
 while(queue.length){
  const {state:s,actions}=queue.shift();
  if(s.bag&&s.snack&&s.rides.length)return actions;
  if(s.t>=CLOSE&&(!s.snack||!s.rides.length)||s.t>=day.pickupCutoff&&!s.bag)continue;
  const k=[s.at,s.bag,s.snack,!!s.rides.length,s.ready,s.ready!==null&&s.t>=s.ready].join('|');
  if((seen.get(k)??Infinity)<=s.t)continue;
  seen.set(k,s.t);
  const tries=[...from(day,s.at).map(e=>({type:'walk',to:e.to})),...['search','wait','bag','snack',...(!s.rides.length?['ride']:[])].map(type=>({type}))];
  for(const action of tries){
   const n=apply(day,s,action);
   if(n!==s)queue.push({state:n,actions:[...actions,action]});
  }
 }
 return null;
}
test('all 365 daily layouts allow both goals and the optional churro',()=>{
 for(let i=0;i<365;i++){
  const day=daily(dayKey(new Date(Date.UTC(2026,11,13+i))));
  assert.ok(solve(day),day.day);
 }
});
