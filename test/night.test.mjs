import assert from 'node:assert/strict';
import test from 'node:test';
import {night,dayKey,previousDay,CLOSE,start,act,hops,edgeOpen,queueTime,crest,stamp,captured,restore,medal,exitPath} from '../docs/night/play.mjs';
const g=night('2026-12-13');
const at=(node,t)=>({...start(),at:node,t});
test('the path swap and later reopening respect the departure minute',()=>{
 const m=g.lines.find(e=>e.timed==='main'),b=g.lines.find(e=>e.timed==='bypass');
 assert.equal(edgeOpen(g,m,g.switchAt-1),true);assert.equal(edgeOpen(g,b,g.switchAt-1),false);
 assert.equal(edgeOpen(g,m,g.switchAt),false);assert.equal(edgeOpen(g,b,g.switchAt),true);
 assert.equal(edgeOpen(g,m,g.reopen),true);
 const moving=act(g,at('square',g.switchAt-1),{type:'walk',to:'bridge'});
 assert.equal(moving.at,'bridge');assert.ok(moving.t>g.switchAt);assert.ok(moving.steps[0].passed.some(e=>e.id==='switch'));
 assert.equal(act(g,at('square',g.switchAt),{type:'walk',to:'bridge'}).at,'square');
 assert.equal(act(g,at('lost',g.switchAt),{type:'walk',to:'bridge'}).at,'bridge');
});
test('ordinary walking and exit remain possible after close from every location',()=>{
 for(const e of g.lines)for(const n of [e.a,e.b])assert.ok(exitPath(g,at(n,66)));
});
test('queue changes, crest timing and entering before closing are independent',()=>{
 assert.notEqual(queueTime(g,'east',g.switchAt-1),queueTime(g,'east',g.switchAt));
 const outcome=act(g,at(g.show.ride,44),{type:'ride'});
 assert.ok(outcome.t>CLOSE);assert.equal(outcome.rides[0].peak,crest(g,g.show.ride,44));
 assert.equal(act(g,at(g.show.ride,45),{type:'ride'}).rides.length,0);
 assert.equal(stamp(g,g.show.ride,g.window.start-1),'early');
 assert.equal(stamp(g,g.show.ride,g.window.start),'caught');
 assert.equal(stamp(g,g.show.ride,g.window.end),'caught');
 assert.equal(stamp(g,g.show.ride,g.window.end+1),'late');
});
test('lookout fallback is not the same result as seeing the show from a coaster',()=>{
 const watch=act(g,at('look',g.window.start),{type:'look'});
 assert.ok(watch.seen);assert.equal(medal(g,watch).level,2);assert.equal(captured(watch),undefined);
});
test('an optional bag still requires an early search and a completed pickup by its cutoff',()=>{
 const world={...g,bagNight:true,bagRide:'east',pickupCutoff:55,sweep:7};
 assert.equal(act(world,at('lost',45),{type:'search'}).ready,null);
 const searched=act(world,at('lost',44),{type:'search'});
 const advertised=act(world,searched,{type:'wait-bag'});
 assert.ok(act(world,advertised,{type:'bag'}).bag);
 assert.equal(act(world,{...advertised,t:53},{type:'bag'}).bag,false);
});
test('undo and restoring history also restore paths and queue phases',()=>{
 let list=[{type:'walk',to:'square'},...Array.from({length:g.switchAt-4},()=>({type:'wait-one'}))];
 const before=restore(g,list.slice(0,2)), later=restore(g,list);
 assert.ok(before.s.t<g.switchAt&&later.s.t>=g.switchAt);
 const m=g.lines.find(e=>e.timed==='main');
 assert.equal(edgeOpen(g,m,before.s.t),true);
 assert.equal(edgeOpen(g,m,later.s.t),false);
 assert.equal(previousDay('2027-01-01'),'2026-12-31');
});
// Finite date-seeded route search, including voluntary waits.
export function solve(world,snack){
 const list=[{s:start(),a:[]}],seen=new Set();
 while(list.length){
  const {s,a}=list.shift();
  if(captured(s)&&(!snack||s.snack))return a;
  if(s.t>=45)continue;
  const k=[s.at,s.t,s.snack,Boolean(captured(s))].join('/');
  if(seen.has(k))continue;seen.add(k);
  const opts=hops(world,s.at,s.t).map(h=>({type:'walk',to:h.to}));
  opts.push({type:'wait-one'},{type:'snack'},{type:'ride'});
  for(const o of opts){
   const n=act(world,s,o);
   if(s===n||o.type==='ride'&&!captured(n))continue;
   list.push({s:n,a:[...a,o]});
  }
 }
 return null;
}
test('a year of daily tickets can hit the featured moment, with room for a clever snack detour',()=>{
 const themes=new Set();
 for(let i=0;i<365;i++){
  const world=night(dayKey(new Date(Date.UTC(2026,11,13+i))));
  themes.add(world.show.id);
  assert.ok(solve(world,true),world.day);
 }
 assert.equal(themes.size,4);
});
