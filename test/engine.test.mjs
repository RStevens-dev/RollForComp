import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateCatalog,newRun,deal,finished,dieFace,allowed,resolve,updateDraft,review,decodeSave} from '../docs/engine.mjs';
const pack=validateCatalog(JSON.parse(await readFile(new URL('../docs/catalog/wonderland-v1.json',import.meta.url),'utf8')));
const get=id=>pack.cases.find(c=>c.id===id);
const opt=(id,index=0)=>get(id).choices[index];
const draft=(r,id,o,assist=false)=>updateDraft(r,id,{choice:o.id,records:o.requires??[],assist});
const training=()=>newRun(pack,'training','training');
const isolated=id=>({...newRun(pack,'test'),queue:[{id,arrived:0}],pool:[]});

test('the pilot has ten lands, two parks plus resort mail, and three authored follow-ups',()=>{
 const opening=pack.cases.filter(c=>!c.training&&!c.callback);
 assert.equal(opening.length,10);assert.equal(new Set(opening.map(c=>c.land)).size,10);
 assert.equal(pack.cases.filter(c=>c.callback).length,3);
 assert.ok(opening.some(c=>c.blocked)&&opening.some(c=>!c.blocked&&c.kind==='verification'));
});
test('multiple reply paths require trusted records before sending',()=>{
 const run=training();assert.equal(allowed(run,get('shuttle'),opt('shuttle')).ok,false);
 assert.throws(()=>resolve(pack,updateDraft(run,'shuttle',{choice:'hold'}),'shuttle'),/Verify/);
 assert.equal(allowed(draft(run,'shuttle',opt('shuttle')),get('shuttle'),opt('shuttle')).ok,true);
});
test('all five dice tiers have distinct training outcomes and send only once',()=>{
 const base=draft(training(),'shuttle',opt('shuttle')),faces=[1,4,8,10,20];
 const done=faces.map(testFace=>resolve(pack,base,'shuttle',{testFace}));
 assert.deepEqual(done.map(r=>r.entries[0].tier),['one','setback','partial','success','twenty']);
 assert.equal(new Set(done.map(r=>r.entries[0].line)).size,5);
 assert.throws(()=>resolve(pack,done[0],'shuttle'),/already filed/);
});
test('natural 20 cannot release unverified property or replace a policy escalation',()=>{
 assert.throws(()=>resolve(pack,updateDraft(isolated('duke'),'duke',{choice:'parcel'}),'duke',{testFace:20}),/Verify/);
 for(const [id,index] of [['badge',1],['access',0]]){
  const run=resolve(pack,draft(isolated(id),id,opt(id,index),true),id,{testFace:20});
  assert.equal(run.entries[0].face,null);
  assert.equal(run.entries[0].status,'Handed off');
  assert.equal(run.calls,2);
 }
});
test('an owed refund does not depend on a successful roll',()=>{
 const r=resolve(pack,draft(isolated('view'),'view',opt('view')),'view',{testFace:1});
 assert.match(r.entries[0].remedy,/refunded/);assert.equal(r.entries[0].status,'Still open');
});
test('three actionable emails allow out-of-order play and refill without rerolling',()=>{
 let r=newRun(pack,'independent');
 assert.equal(r.queue.length,3);
 const [,second,third]=r.queue;const o=opt(third.id);r=resolve(pack,draft(r,third.id,o),third.id);
 assert.equal(r.queue.length,3);assert.equal(r.entries[0].id,third.id);
 assert.equal(r.entries[0].face,o.target===null?null:dieFace('independent',third.id));
 assert.ok(r.queue.some(q=>q.id===second.id));
});
test('only filed replies advance a deadline; expired options have a fallback',()=>{
 let r=isolated('duke'),c=get('duke');
 r=draft(r,c.id,c.choices[0]);
 assert.equal(allowed(r,c,c.choices[0]).ok,true);
 r={...r,entries:[{},{}]};assert.match(allowed(r,c,c.choices[0]).reason,/passed/);
 assert.equal(allowed(r,c,c.choices.at(-1)).ok,true);
});
test('June changes an ordinary check; 20 clears warnings and 3 uncleared ones end a shift',()=>{
 const r={...isolated('duke'),strikes:2};
 assert.equal(resolve(pack,draft(r,'duke',opt('duke'),true),'duke',{testFace:7}).entries[0].tier,'success');
 const one=resolve(pack,draft(r,'duke',opt('duke')),'duke',{testFace:1});
 assert.equal(finished(one),true);
 assert.equal(review(one).grade,'Shift ended early');
 const twenty=resolve(pack,draft(r,'duke',opt('duke')),'duke',{testFace:20});
 assert.equal(twenty.strikes,0);assert.equal(twenty.calls,3);
});
test('follow-up cannot draw before two other filed replies and carries the prior decision',()=>{
 const r=resolve(pack,draft(isolated('duke'),'duke',opt('duke')),'duke',{testFace:20});
 assert.equal(r.pending[0].id,'duke-return');
 assert.equal(r.pending[0].after-r.clock,2);
 const pending=r.pending;let arrived;
 for(let i=0;i<100;i++){
  const seed=String(i),base=newRun(pack,seed,'full',{clock:r.clock+2,pending,misses:6});
  arrived=base.queue.find(q=>q.id==='duke-return');
  if(arrived)break;
 }
 assert.equal(arrived?.prior.choice,opt('duke').label);
 const tooSoon=newRun(pack,'0','full',{clock:r.clock,pending,misses:6});
 assert.ok(!tooSoon.queue.some(q=>q.id==='duke-return'));
});
test('an entire pilot can be filed, scored, and round-trip with the same review',()=>{
 let r=newRun(pack,'complete');
 while(!finished(r)){
  const id=r.queue.at(-1).id,c=get(id);
  const o=c.choices.find(o=>!o.expires);
  r=resolve(pack,draft(r,id,o),id,{testFace:16});
 }
 assert.equal(r.entries.length,10);
 const save={schema:1,screen:'review',run:r,selected:'review'};
 assert.deepEqual(review(decodeSave(JSON.stringify(save),pack).run),review(r));
 assert.throws(()=>decodeSave(JSON.stringify(save),{...pack,version:'unknown'}),/original/);
});
test('validation rejects incompatible or dangling catalog content',()=>{
 const clone=structuredClone(pack);
 clone.cases.find(c=>c.id==='duke').choices[0].follow.success='missing';
 assert.throws(()=>validateCatalog(clone),/follow-up/);
});
