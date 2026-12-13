import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {allowed,careerCatalog,decodeSave,finished,newRun,PARADE_VERSION,resolve,review,updateDraft} from '../docs/engine.mjs';
import {paradeCatalog} from '../docs/parade.mjs';

const json=file=>JSON.parse(fs.readFileSync(new URL('../docs/catalog/'+file+'.json',import.meta.url)));
const base=careerCatalog(json('wonderland-v2'),json('wonderland-v3'));
const pack=paradeCatalog(base);
const one=(r,id,choice,{face=18}={})=>{
 const c=pack.cases.find(c=>c.id===id);
 const o=c.choices.find(o=>o.id===choice)??c.choices[0];
 r=updateDraft(r,id,{choice:o.id,records:[],assist:false});
 assert.equal(allowed(r,c,o).ok,true);
 return resolve(pack,r,id,{testFace:face});
};
function through(transfer,face){
 let r=newRun(pack,'same-seed','full',null,3);
 // Player can handle the second item first; the finale is still the tenth email.
 r=one(r,'parade-curtain','alcove');
 r=one(r,'parade-gus',transfer,{face});
 while(r.entries.length<9){
  assert.ok(r.queue.length);
  assert.ok(r.queue.every(q=>!q.prior));
  r=one(r,r.queue[0].id);
 }
 assert.equal(r.queue.length,1);
 assert.equal(r.queue[0].prior.reply,r.entries[1].reply);
 const final=r.queue[0].id;
 r=one(r,final);
 assert.ok(finished(r));assert.equal(r.entries.length,10);
 assert.equal(review(r).nextRank,0);
 assert.deepEqual(decodeSave(JSON.stringify({schema:1,screen:'review',run:r}),pack).run,r);
 return final;
}
test('parade runs exactly ten mail turns and branches from the exact earlier reply',()=>{
 assert.equal(through('staff',12),'parade-castle');
 assert.equal(through('cord',12),'parade-curb');
 assert.equal(through('cord',20),'parade-understudy');
 assert.equal(through('wave',20),'parade-screen');
});
test('all parade emails are self-contained and all replies work without opening records',()=>{
 const cut=pack.cases.filter(c=>!base.cases.some(b=>b.id===c.id));
 assert.equal(cut.length,13);
 assert.ok(cut.every(c=>c.records.length===0&&c.choices.every(o=>!o.requires?.length)));
 const r=newRun(pack,'same-seed');
 const fast=one(r,'parade-curtain','blue',{face:11});
 const safer=one(r,'parade-curtain','alcove',{face:10});
 assert.equal(fast.entries[0].tier,'success');
 assert.match(fast.entries[0].line,/curtain still shut/);
 assert.equal(fast.entries[0].uncheckedReward,true);
 assert.equal(safer.entries[0].tier,'success');
 assert.equal(safer.entries[0].unchecked,false);
 assert.equal('evidenceBonus' in fast.entries[0],false);
 const miss=one(r,'parade-curtain','blue',{face:10});
 assert.equal(miss.strikes,1);
 assert.match(miss.entries[0].line,/PLATINUM PUDDING/);
});
test('missing the photo deadline doesn’t block the reply or deliver it with a natural 20',()=>{
 let r=newRun(pack,'same-seed');
 r=one(r,'parade-gus','staff');
 r=one(r,'parade-crown','full');
 r=one(r,'parade-curtain','blue',{face:20});
 assert.match(r.entries.at(-1).line,/window had already closed/);
 assert.equal(r.entries.at(-1).status,'Still open');
});
test('a parade input starts a standalone run, never advancing or importing a career',()=>{
 const r=newRun(pack,'same-seed','training',{clock:110,calls:9,integrity:{soul:9,retained:12}},3);
 assert.equal(r.catalog,PARADE_VERSION);assert.equal(r.clock,0);assert.equal(r.rank,0);assert.equal(r.mode,'full');
 assert.deepEqual(r.integrity,{soul:0,retained:0});
 const career=newRun(base,'same-seed','full',null,3);
 assert.throws(()=>decodeSave(JSON.stringify({schema:1,screen:'run',run:career}),pack),/original game/);
});
