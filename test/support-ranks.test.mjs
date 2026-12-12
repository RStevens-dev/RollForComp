import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {SUPPORT_RANKS,allowed,careerCatalog,caseRank,decodeSave,finished,newRun,resolve,review,updateDraft,validateCatalog} from '../docs/engine.mjs';

const load=version=>JSON.parse(readFileSync(new URL('../docs/catalog/wonderland-v'+version+'.json',import.meta.url)));
const old=validateCatalog(load(2)),delta=load(3),pack=careerCatalog(old,delta);
const byId=new Map(pack.cases.map(c=>[c.id,c]));
const rankOf=id=>caseRank(byId.get(id));
function choose(catalog,r,id=r.queue[0].id,filter=()=>true){
 const c=catalog.cases.find(c=>c.id===id);
 const withRecords=updateDraft(r,id,{records:c.records.map(e=>e.id)});
 const choice=c.choices.find(o=>filter(o)&&allowed(withRecords,c,o).ok);
 assert.ok(choice,'No available reply: '+id);
 return updateDraft(withRecords,id,{choice:choice.id});
}
function fileGood(catalog,run){
 while(!finished(run)){
  const {id}=run.queue[0];
  run=resolve(catalog,choose(catalog,run,id,o=>o.id!=='verify'),id,{testFace:20});
 }
 return run;
}
const saved=r=>JSON.stringify({schema:1,screen:'run',selected:r.queue[0]?.id,folder:'inbox',pane:'mail',run:r});

test('four distinct queues share earlier emails, never later ones, across whole seeded shifts',()=>{
 assert.deepEqual(SUPPORT_RANKS,['Probation','Tier 1','Tier 2','Executive Support']);
 for(let rank=0;rank<SUPPORT_RANKS.length;rank++){
  const seen=new Set();
  for(let n=0;n<25;n++){
   let r=newRun(pack,'case-mix-'+n,'full',null,rank);
   assert.equal(r.rank,rank);
   if(rank){
    assert.equal(r.queue.filter(c=>rankOf(c.id)===rank).length,2);
    assert.equal(r.queue.filter(c=>rankOf(c.id)<rank).length,1);
   }
   while(!finished(r)){
    const id=r.queue[0].id;
    for(const item of [...r.queue,...r.pending])assert.ok(rankOf(item.id)<=rank);
    assert.ok(r.pool.every(id=>rankOf(id)<=rank));
    seen.add(rankOf(id));
    r=resolve(pack,choose(pack,r,id),id,{testFace:20});
   }
   assert.equal(r.entries.length,10);
  }
  assert.deepEqual([...seen].sort(),Array.from({length:rank+1},(_,n)=>n));
 }
});

test('good full shifts award one rank at a time; training, incomplete and failed shifts do not',()=>{
 let rank=0;
 const training=fileGood(pack,newRun(pack,'ranks','training',null,3));
 assert.equal(training.rank,0);
 assert.equal(review(training).nextRank,0);
 for(const expected of [1,2,3,3]){
  let r=newRun(pack,'good-shift','full',null,rank);
  assert.equal(review(r).nextRank,rank);
  r=fileGood(pack,r);
  assert.equal(review(r).nextRank,expected);
  rank=expected;
 }
 let fail=newRun(pack,'bad-shift','full',null,2);
 while(!finished(fail)){
  const id=fail.queue.find(q=>byId.get(q.id).choices.some(o=>o.target!==null&&!o.expires))?.id;
  assert.ok(id);
  fail=resolve(pack,choose(pack,fail,id,o=>o.target!==null&&!o.expires),id,{testFace:1});
 }
 assert.equal(fail.strikes,3);
 assert.equal(review(fail).nextRank,2);
});

test('an eligible callback survives at its rank; a lower shift cannot carry or load it',()=>{
 let exec=newRun(pack,'executive-fog','full',null,3);
 while(!exec.queue.some(q=>q.id==='executive-fog-comp')){
  const id=exec.queue[0].id;
  exec=resolve(pack,choose(pack,exec,id),id,{testFace:20});
  assert.ok(!finished(exec),'Test seed must serve the fog email');
 }
 exec=resolve(pack,choose(pack,exec,'executive-fog-comp',o=>o.target!==null),'executive-fog-comp',{testFace:20});
 const callback=exec.pending.find(p=>p.id==='executive-fog-loop');
 assert.ok(callback);
 const carry={clock:callback.after,pending:[callback],misses:6};
 assert.equal(newRun(pack,'lower','full',carry,2).pending.length,0);
 for(let n=0;n<50;n++){
  const r=newRun(pack,'upper-'+n,'full',carry,3);
  const id=r.queue[0].id;
  const next=resolve(pack,choose(pack,r,id),id,{testFace:20});
  if(!next.queue.some(q=>q.id===callback.id))continue;
  assert.equal(decodeSave(saved(next),pack).run.rank,3);
  assert.throws(()=>decodeSave(saved({...next,rank:2}),pack),/original game or catalog/);
  return;
 }
 assert.fail('eligible Executive Support callback never drawn');
});

test('old saves resume their original version and can promote on their first new shift',()=>{
 const v2=newRun(old,'old-v2');
 assert.equal(decodeSave(saved(v2),old).run.rules,2);
 assert.equal(review(v2).nextRank,0);
 const done=fileGood(old,v2);
 const tier1=newRun(pack,'new','full',null,review(done).nextRank);
 assert.equal(tier1.rank,1);
 assert.equal(decodeSave(saved(tier1),pack).run.rules,3);
});

test('catalog validation rejects upward callbacks and missing rank cases',()=>{
 const invalid=structuredClone(delta);
 invalid.cases[0].choices[0].follow={success:'executive-fog-loop'};
 assert.throws(()=>careerCatalog(old,invalid),/Invalid follow-up/);
 assert.throws(()=>careerCatalog(old,{...delta,cases:delta.cases.filter(c=>c.rank!==2)}),/at least two/);
});
