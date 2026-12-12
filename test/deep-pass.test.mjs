import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateCatalog,newRun,updateDraft,decodeSave,allowed,resolve,review,replyFor,finished,deal} from '../docs/engine.mjs';
const packFor=async version=>validateCatalog(JSON.parse(await readFile(new URL('../docs/catalog/'+version+'.json',import.meta.url),'utf8')));
const v1=await packFor('wonderland-v1'),v2=await packFor('wonderland-v2');
const by=(p,id)=>p.cases.find(c=>c.id===id);
test('existing v1 saves retain the original catalog, gate and selected draft',()=>{
 const r=newRun(v1,'test-save','training'),draft=updateDraft(r,'shuttle',{choice:'hold',records:['trip','meal']});
 const saved=JSON.stringify({schema:1,screen:'run',run:draft,selected:'shuttle',folder:'inbox',pane:'mail'});
 assert.deepEqual(decodeSave(saved,v1).run,draft);
 assert.throws(()=>decodeSave(saved,v2),/original/);
 assert.equal(resolve(v1,draft,'shuttle',{testFace:10}).entries[0].status,'Resolved');
});
test('discovered evidence can change the reply and the changed sentence is filed verbatim',()=>{
 const c=by(v2,'shuttle'),o=c.choices.find(o=>o.clueDraft);
 assert.ok(o?.draft);
 const r=newRun(v2,'clue','training');
 const before={choice:o.id,records:[]},after={choice:o.id,records:[...new Set([...(o.requires??[]),o.clueDraft.record])]};
 assert.notEqual(replyFor(c,o,before),replyFor(c,o,after));
 assert.equal(resolve(v2,updateDraft(r,c.id,after),c.id,{testFace:20}).entries[0].reply,replyFor(c,o,after));
});
test('two animatronic decisions create different later mail and preserve the exact reply',()=>{
 const c=by(v2,'animatronic-transfer'),base=newRun(v2,'animatronic');
 assert.ok(base.queue.some(q=>q.id===c.id));
 const r=c.choices.filter(o=>/deny|approve/i.test(o.id+' '+o.label)).map(o=>resolve(v2,updateDraft(base,c.id,{choice:o.id,records:(o.requires??[])}),c.id,{testFace:20}));
 assert.equal(r.length,2);assert.ok(r.every(x=>x.pending.length>0));
 assert.notEqual(r[0].pending[0].id,r[1].pending[0].id);
 for(const run of r){
  assert.equal(run.pending[0].prior.reply,run.entries[0].reply);
  assert.equal(run.pending[0].after-run.clock,2);
 }
});
test('optional staff mail never uses one of the active case slots or writes history',()=>{
 assert.ok(v2.bulletins.length>=2);
 const r=newRun(v2,'staff');
 assert.equal(r.queue.length,3);assert.equal(r.entries.length,0);
 for(const b of v2.bulletins)assert.ok(!r.queue.some(q=>q.id===b.id)&&!r.pool.includes(b.id));
});
test('v2 case simulation keeps queues playable, carries case history, and scores actual decisions',()=>{
 const seen=new Set();
 for(let i=0;i<60;i++){
  let r=newRun(v2,'balance-'+i,'full',i%2?{clock:0,pending:[]}:null);
  while(!finished(r)){
   assert.ok(r.queue.length,'no empty queue before end');
   const c=by(v2,r.queue.at(-1).id);
   const o=c.choices.find(o=>allowed(updateDraft(r,c.id,{records:o.requires??[]}),c,o).ok);
   assert.ok(o,'each offered case needs at least one reachable option: '+c.id);
   r=resolve(v2,updateDraft(r,c.id,{choice:o.id,records:o.requires??[]}),c.id,{testFace:12});
   seen.add(c.id);
  }
  assert.equal(r.entries.length,10);
  assert.ok(review(r).reason);
 }
 assert.ok(seen.size>=18);
});
