import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {allowed,careerCatalog,carryFrom,cursedUnlocked,decodeSave,endShift,newRun,resolve,review,updateDraft} from '../docs/engine.mjs';
import {bankStats,MAIL_BANK_FILES,mailBankCatalog} from '../docs/mail-bank.mjs';
import {rebalanceCatalog} from '../docs/risk-balance.mjs';

const load=path=>JSON.parse(readFileSync(new URL('../docs/catalog/'+path+'.json',import.meta.url)));
const v3=careerCatalog(load('wonderland-v2'),load('wonderland-v3'));
const v4=mailBankCatalog(v3,MAIL_BANK_FILES.map(f=>load('bank-v4/'+f)),load('wonderland-events-v4'));
const v5=rebalanceCatalog(v4);
const caseBy=id=>v5.cases.find(c=>c.id===id);
function setup(id,carry=null){
 const c=caseBy(id),r=newRun(v5,'refund-fixture','full',carry,c.rank??0);
 return {...r,queue:[{id,arrived:0}],pool:r.pool.filter(x=>x!==id)};
}
function act(r,id,action,face){
 const c=caseBy(id),o=c.choices.find(o=>o.refundAction===action);
 const prepared=updateDraft(r,id,{choice:o.id,records:c.records.map(rec=>rec.id)});
 return resolve(v5,prepared,id,{testFace:face});
}
const encode=r=>JSON.stringify({schema:1,screen:'run',folder:'inbox',selected:r.queue[0]?.id,pane:'mail',run:r});

test('higher risk is the rule, verification and HR are exceptions, and the v4 catalog is unchanged',()=>{
 const choices=p=>p.cases.filter(c=>!c.event&&!c.training).flatMap(c=>c.choices);
 assert.equal(choices(v4).filter(o=>o.target!==null).length,263);
 assert.ok(choices(v5).filter(o=>o.target!==null).length/choices(v5).length>.95);
 assert.deepEqual(bankStats(v4),bankStats(v5));
 for(const id of ['badge','t2-allergy-menu','exec-private-seating-map','early-exit-error']){
  const before=v4.cases.find(c=>c.id===id);
  assert.deepEqual(caseBy(id).choices,before.choices);
 }
 const old=newRun(v4,'v4-save');
 assert.equal(decodeSave(encode(old),v4).run.integrity,undefined);
 assert.equal(newRun(v5,'v5-next','full',carryFrom(old)).integrity.soul,0);
});
test('all three refund rolls require the same reviewed evidence',()=>{
 const eligible=v5.cases.filter(c=>c.choices.some(o=>o.refundAction));
 assert.equal(eligible.length,19);
 for(const c of eligible){
  const r=setup(c.id);
  const paths=c.choices.filter(o=>o.refundAction);
  assert.deepEqual(paths.map(o=>o.refundAction),['full','short','deny']);
  for(const o of paths){
   assert.equal(allowed(r,c,o).ok,false);
   assert.ok(allowed(updateDraft(r,c.id,{records:o.requires}),c,o).ok);
  }
 }
});
test('the full verified refund goes through even on a natural one; the review scores the roll',()=>{
 let low=act(setup('view'),'view','full',1),high=act(setup('view'),'view','full',20);
 assert.equal(low.entries[0].status,'Resolved');
 assert.match(low.entries[0].line,/full refund/i);
 assert.match(low.entries[0].reply,/full verified refund, including tax/i);
 assert.equal(low.entries[0].remedy,'');
 assert.equal(low.entries[0].score.judgment,2);
 assert.ok(review(low).sums.promises[0]<review(high).sums.promises[0]);
 assert.deepEqual(low.integrity,{soul:0,retained:0});
});
test('tax and denial track attempted shortcuts separately from retained money',()=>{
 const low=act(setup('view'),'view','short',1),high=act(setup('view'),'view','short',20);
 assert.deepEqual(low.integrity,{soul:1,retained:0});
 assert.deepEqual(high.integrity,{soul:1,retained:1});
 assert.match(low.entries[0].line,/refunds the tax/i);
 const bad=act(setup('view'),'view','deny',2),good=act(setup('view'),'view','deny',20);
 assert.match(bad.entries[0].line,/issues the owed refund/i);
 assert.deepEqual(bad.integrity,{soul:2,retained:0});
 assert.deepEqual(good.integrity,{soul:2,retained:4});
 assert.equal(good.entries[0].status,'Still open');
 assert.equal(good.entries[0].score.judgment,0);
});
test('the hidden milestones survive saves and shifts without changing odds',()=>{
 let r=setup('view');
 for(let i=0;i<3;i++){
  if(i)r=setup('view',carryFrom(endShift(r)));
  r=act(r,'view','deny',20);
  assert.equal(r.entries[0].face,20);
  assert.equal(cursedUnlocked(r),i===2);
  assert.equal(!!r.entries[0].bonusAwarded,i===1);
  assert.equal(!!r.entries[0].unlockFinish,i===2);
  r=decodeSave(encode(r),v5).run;
 }
 assert.deepEqual(r.integrity,{soul:6,retained:12});
 let next=setup('view',carryFrom(endShift(r)));
 next=act(next,'view','full',8);
 assert.equal(cursedUnlocked(next),true);
 assert.equal(next.entries[0].face,8);
 assert.equal(next.entries[0].unlockFinish,undefined);
 assert.throws(()=>decodeSave(encode({...next,integrity:{soul:0,retained:12}}),v5),/original game or catalog/);
});
test('a rolled follow-through keeps an authored follow-up linked to the action',()=>{
 const c=v5.cases.find(c=>c.choices.some(o=>o.closeCheck&&o.filedFollow)),o=c.choices.find(o=>o.closeCheck&&o.filedFollow);
 const due=resolve(v5,updateDraft(setup(c.id),c.id,{choice:o.id,records:o.requires}),c.id,{testFace:1});
 assert.equal(due.entries[0].status,'Still open');
 assert.equal(due.pending.find(e=>e.id===o.filedFollow).prior.reply,o.draft);
});
