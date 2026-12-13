import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {allowed,carryFrom,careerCatalog,caseRank,decodeSave,endShift,FAST_CAREER_VERSION,
 FAST_TRAINING_VERSION,finished,INSTINCT_VERSION,newRun,resolve,review,updateDraft} from '../docs/engine.mjs';
import {mailBankCatalog,MAIL_BANK_FILES} from '../docs/mail-bank.mjs';
import {rebalanceCatalog} from '../docs/risk-balance.mjs';
import {fastCareerCatalog} from '../docs/career-fast.mjs';
const read=path=>JSON.parse(fs.readFileSync(new URL('../docs/catalog/'+path+'.json',import.meta.url)));
const base=careerCatalog(read('wonderland-v2'),read('wonderland-v3'));
const original={...rebalanceCatalog(mailBankCatalog(base,MAIL_BANK_FILES.map(x=>read('bank-v4/'+x)),read('wonderland-events-v4'))),version:INSTINCT_VERSION};
const pack=fastCareerCatalog(original),training=fastCareerCatalog(base,true);
const byId=new Map(pack.cases.map(c=>[c.id,c]));
const loop=(r,pick)=>{while(!finished(r)){assert.ok(r.queue.length,'live run ran out of emails');r=pick(r);}return r;};
function send(r,id=r.queue[0].id,choice=null,face=18,catalog=pack){
 const c=catalog===pack?byId.get(id):catalog.cases.find(c=>c.id===id);
 return resolve(catalog,updateDraft(r,id,{choice:choice??c.choices[0].id,records:[],assist:false}),id,{testFace:face});
}
test('the fast interview has no record clicks and hands off into The Rain Check',()=>{
 const t=newRun(training,'orientation','training');
 assert.equal(t.catalog,FAST_TRAINING_VERSION);
 const done=send(t,t.queue[0].id,null,15,training);
 assert.ok(finished(done));
 const first=newRun(pack,'start','full',carryFrom(done));
 assert.equal(first.careerEpisode,1);
 assert.equal(first.dutyFocus,'The Rain Check');
 assert.equal(first.queue[0].id,'career-rain-call');
});
test('three different first replies lead to different same-shift mail and different next-day openers',()=>{
 for(const [choice,mid] of [['ballroom','ballroom'],['shuttle','shuttle'],['cancel','cancel']]){
  let r=newRun(pack,'story');
  r=send(r,'career-rain-call',choice,choice==='shuttle'?11:14);
  const exact=r.entries[0].reply;
  r=loop(r,x=>send(x));
  assert.ok(r.entries.find(e=>e.id==='career-'+mid+'-loop'&&e.prior.reply===exact));
  assert.equal(review(r).defining.reply,exact);assert.equal(r.entries.length,10);
  const first=review(r).nextRank;
  assert.equal(first,1);
  let next=newRun(pack,'second','full',carryFrom(r),first);
  assert.equal(next.careerEpisode,2);
  assert.equal(next.rank,1);
  assert.equal(next.queue[0].id,'career-next-'+choice);
  assert.equal(next.queue[0].prior.reply,exact);
  next=loop(next,x=>send(x));assert.equal(next.entries.length,10);
  assert.equal(next.entries.filter(e=>caseRank(byId.get(e.id))===1).length,2);
  assert.equal(newRun(pack,'third','full',carryFrom(next),review(next).nextRank).careerEpisode,undefined);
 }
});
test('out-of-order and early clock-outs retain a coherent next day',()=>{
 let r=newRun(pack,'delayed');
 while(!finished(r))r=send(r,(r.queue.find(q=>q.id!=='career-rain-call')??r.queue[0]).id);
 assert.equal(r.entries[8].id,'career-rain-call');
 assert.equal(r.entries[9].prior.id,'career-rain-call');
 const early=endShift(newRun(pack,'early'));
 const next=newRun(pack,'second','full',carryFrom(early));
 assert.deepEqual(next.queue.map(x=>x.id),['early-exit-error']);
 assert.equal(send(next).queue[0].id,'career-next-none');
});
test('all 350 openings and 132 callbacks retain their replies and all facts without artifact clicks',()=>{
 assert.equal(original.cases.filter(c=>!c.training&&!c.event&&!c.callback).length,350);
 assert.equal(original.cases.filter(c=>c.callback).length,132);
 const sample=newRun(pack,'all-cases','full',{seen:[]},3);
 for(const before of original.cases){
  const after=byId.get(before.id);
  assert.ok(after,before.id);
  assert.equal(after.records.length,0,before.id);
  for(const fact of before.records){
   assert.ok(after.body.toLowerCase().includes(fact.text.trim().toLowerCase())||
    after.fastFacts.some(text=>text.trim()===fact.text.trim()),before.id+': '+fact.id);
  }
  for(const o of before.choices){
   const copy=after.choices.find(x=>x.id===o.id);assert.ok(copy);
   assert.deepEqual(copy.follow,o.follow);
   const isolated={...sample,queue:[{id:after.id,arrived:0}],entries:[],pending:[],pool:[]};
   assert.equal(allowed(isolated,after,copy).ok,true,before.id+': '+o.id);
   assert.equal(allowed(isolated,after,copy).unchecked,copy.uncheckedTarget!==undefined);
   const done=send(isolated,after.id,copy.id,10);
   assert.ok(done.entries[0].reply,after.id);
   assert.equal('evidenceBonus' in done.entries[0],false);
  }
 }
});
test('risk comes from choosing the shortcut, not skipping reading; owed full refunds still pay',()=>{
 const r=newRun(pack,'risk');
 const win=send(r,'career-rain-call','shuttle',11);
 const fail=send(r,'career-rain-call','shuttle',10);
 assert.equal(win.entries[0].status,'Resolved');assert.equal(win.entries[0].uncheckedReward,true);
 assert.equal(fail.strikes,1);assert.match(fail.entries[0].line,/extra lap/);
 assert.equal(send(r,'career-rain-call','ballroom',10).entries[0].unchecked,false);
 const refund={...r,queue:[{id:'view',arrived:0}],pool:[],careerEpisode:undefined};
 const full=send(refund,'view','refund',1);
 assert.equal(full.entries[0].status,'Resolved');
 assert.match(full.entries[0].line,/full refund/i);
});
test('the rest of the career rotates themed mail without skipping ranks or changing prior saves',()=>{
 for(let rank=0;rank<4;rank++)for(let i=0;i<20;i++){
  let r=newRun(pack,'themed-'+i,'full',{seen:[]},rank);
  assert.equal(r.catalog,FAST_CAREER_VERSION);
  assert.ok(r.dutyFocus);
  if(rank>0)assert.deepEqual(r.queue.map(q=>caseRank(byId.get(q.id))===rank),[true,false,true]);
  const saved=decodeSave(JSON.stringify({schema:1,screen:'run',run:r}),pack);
  assert.equal(saved.run.dutyFocus,r.dutyFocus);
  r=loop(r,x=>send(x));
  assert.equal(r.entries.length,10);
  assert.ok(r.entries.every(e=>caseRank(byId.get(e.id))<=rank));
  assert.ok(r.entries.filter(e=>byId.get(e.id).land===r.dutyFocus).length>=4);
 }
 const existing=newRun(original,'saved','full',{seen:[]},2);
 const raw=JSON.stringify({schema:1,screen:'run',run:existing});
 assert.equal(decodeSave(raw,original).run.rank,2);
 assert.throws(()=>decodeSave(raw,pack));
 assert.equal(newRun(pack,'upgraded','full',carryFrom(existing),2).rank,2);
});
