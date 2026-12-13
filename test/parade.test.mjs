import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {allowed,careerCatalog,decodeSave,finished,newRun,PARADE_VERSION,PARADE_ENCORE_VERSION,paradeSponsorBeat,resolve,review,updateDraft} from '../docs/engine.mjs';
import {paradeCatalog} from '../docs/parade.mjs';

const json=file=>JSON.parse(fs.readFileSync(new URL('../docs/catalog/'+file+'.json',import.meta.url)));
const base=careerCatalog(json('wonderland-v2'),json('wonderland-v3'));
const pack=paradeCatalog(base);
const one=(r,id,choice,{face=18,catalog=pack}={})=>{
 const c=catalog.cases.find(c=>c.id===id);
 const o=c.choices.find(o=>o.id===choice)??c.choices[0];
 r=updateDraft(r,id,{choice:o.id,records:[],assist:false});
 assert.equal(allowed(r,c,o).ok,true);
 return resolve(catalog,r,id,{testFace:face});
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

const encore=paradeCatalog(base,PARADE_ENCORE_VERSION);
const play=(r,id,choice,face=18)=>one(r,id,choice,{face,catalog:encore});
test('both threads return: early sponsor detours change what can happen in the Gus finale',()=>{
 for(const scenario of [
  {gus:'staff',gustier:12,photo:'alcove',roll:16,deal:'keep',sponsor:'clean',final:'castle',hasDeal:true},
  {gus:'cord',gustier:12,photo:'blue',roll:11,deal:'cut',sponsor:'hit',final:'curb',hasDeal:false},
  {gus:'wave',gustier:18,photo:'blue',roll:10,deal:'keep',sponsor:'spill',final:'screen',hasDeal:true}
 ]){
  let r=newRun(encore,'encore');
  r=play(r,'parade-gus',scenario.gus,scenario.gustier);
  r=play(r,'parade-curtain',scenario.photo,scenario.roll);
  let seen=false;
  while(r.entries.length<9){
   const q=r.queue[0];assert.ok(q,'The assignment must not run out of mail');
   if(q.id.startsWith('parade-sponsor-')){
    seen=true;assert.equal(q.id,'parade-sponsor-'+scenario.sponsor);
    assert.ok(r.entries.length>=4&&r.entries.length<8);
    assert.equal(q.prior.reply,r.entries[1].reply);
    r=play(r,q.id,scenario.deal);
   }else r=play(r,q.id);
  }
  assert.ok(seen);
  const finale=r.queue[0];assert.equal(finale.id,'parade-'+scenario.final);
  assert.equal(finale.prior.reply,r.entries[0].reply);
  const c=encore.cases.find(c=>c.id===finale.id);
  assert.equal(paradeSponsorBeat(r).live,scenario.hasDeal);
  assert.equal(allowed(r,c,c.choices.find(o=>o.sponsorOnly)).ok,scenario.hasDeal);
  r=play(r,finale.id,scenario.hasDeal?'pretzel':undefined);
  assert.equal(r.entries.length,10);assert.ok(finished(r));assert.equal(r.pending.length,0);
  assert.match(r.entries.at(-1).line,scenario.hasDeal?/(pretzel|crown)/i:/THANK EVERYONE EQUALLY/);
 }
});
test('delaying the photo until after its deadline still sends one honest follow-up and leaves no missing turn',()=>{
 let r=newRun(encore,'late');
 while(!finished(r)){
  assert.ok(r.queue.length);
  const item=r.queue.find(q=>q.id!=='parade-curtain')??r.queue[0];
  r=play(r,item.id,item.id==='parade-curtain'?'blue':undefined);
 }
 assert.equal(r.entries.length,10);
 assert.equal(r.entries[7].id,'parade-curtain');
 assert.match(r.entries[7].line,/window had already closed/);
 assert.equal(r.entries[8].id,'parade-sponsor-late');
 assert.equal(r.entries[9].prior.id,'parade-gus');
});
test('out-of-order encore play across a range of queues never loses either callback',()=>{
 for(let n=0;n<160;n++){
  let r=newRun(encore,'encore-'+n);
  for(let i=0;!finished(r)&&i<10;i++){
   assert.ok(r.queue.length,'No live shift should have an empty queue');
   const q=r.queue[(n>>i%7)%r.queue.length];
   r=play(r,q.id,q.id==='parade-curtain'&&n%2?'blue':undefined);
  }
  assert.equal(r.entries.length,10);
  assert.equal(r.entries.filter(e=>e.id.startsWith('parade-sponsor-')).length,1);
  assert.equal(r.entries.at(-1).prior.id,'parade-gus');
 }
});
test('v1 parade saves still file the original credits email and reload on their own edition',()=>{
 let r=newRun(pack,'replay-v1');
 while(r.entries.length<6)r=one(r,r.queue[0].id);
 const saved=JSON.stringify({schema:1,screen:'run',run:r});
 r=decodeSave(saved,pack).run;
 assert.throws(()=>decodeSave(saved,encore));
 while(!finished(r))r=one(r,r.queue[0].id);
 assert.ok(r.entries.some(e=>e.id==='parade-credit'));
 assert.ok(!r.entries.some(e=>e.id.startsWith('parade-sponsor-')));
});
