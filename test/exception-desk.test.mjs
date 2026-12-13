import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {allowed,careerCatalog,carryFrom,caseRank,decodeSave,DESK_VERSION,DESK_TRAINING_VERSION,
 deskBrief,finished,guestResolved,outcomeLabel,INSTINCT_VERSION,newRun,resolve,review,updateDraft} from '../docs/engine.mjs';
import {mailBankCatalog,MAIL_BANK_FILES} from '../docs/mail-bank.mjs';
import {rebalanceCatalog} from '../docs/risk-balance.mjs';
import {fastCareerCatalog} from '../docs/career-fast.mjs';
import {exceptionDeskCatalog} from '../docs/exception-desk.mjs';
import {backlot} from '../docs/exception-backlot.mjs';
import {everafter} from '../docs/exception-everafter.mjs';
const read=n=>JSON.parse(fs.readFileSync(new URL('../docs/catalog/'+n+'.json',import.meta.url)));
const base=careerCatalog(read('wonderland-v2'),read('wonderland-v3'));
const old=fastCareerCatalog({...rebalanceCatalog(mailBankCatalog(base,MAIL_BANK_FILES.map(f=>read('bank-v4/'+f)),read('wonderland-events-v4'))),version:INSTINCT_VERSION});
const originals=[...backlot,...everafter];
const pack=exceptionDeskCatalog(old,originals);
const training=exceptionDeskCatalog(fastCareerCatalog(base,true),[],true);
const byId=new Map(pack.cases.map(c=>[c.id,c]));
const wordCount=text=>text.match(/\S+/g)?.length??0;
function send(r,id=r.queue[0].id,option=null,face=18,catalog=pack){
 const c=catalog===pack?byId.get(id):catalog.cases.find(c=>c.id===id);
 return resolve(catalog,updateDraft(r,id,{choice:option??c.choices[0].id,records:[]}),id,{testFace:face});
}

test('18 new opening emails and six reachable replies, balanced across the two parks',()=>{
 for(const cases of [backlot,everafter]){
  assert.equal(cases.filter(c=>!c.callback).length,9);
  assert.equal(cases.filter(c=>c.callback).length,3);
  assert.equal(cases.filter(c=>c.direct).length,1);
 }
 const targets=new Set(originals.flatMap(c=>c.choices.flatMap(o=>Object.values(o.follow??{}))));
 for(const c of originals){
  assert.ok(c.records.length===0);
  assert.ok(c.direct||wordCount(c.referral)>3&&wordCount(c.referral)<=22,c.id+': referral');
  assert.ok(wordCount(c.body)>=17&&wordCount(c.body)<=65,c.id+': mail body');
  assert.ok(c.choices.length>=2&&c.choices.length<=3,c.id+': option count');
  if(c.callback)assert.ok(targets.has(c.id),c.id+': orphaned callback');
  for(const o of c.choices){
   assert.ok(o.draft&&o.outcomes.success);
   for(const id of Object.values(o.follow??{}))assert.ok(caseRank(byId.get(id))<=caseRank(c));
  }
 }
 assert.equal(pack.cases.filter(c=>c.direct).length,2);
 assert.ok(pack.cases.every(c=>c.direct||c.referral));
});
const revisedIds=['wet-credits','umbrella-rollcall','gen-noisy-teacup','towel-dragon','gen-wet-photo-envelope',
 'gen-pancake-mayor','postcard','gen-pennant-ink','castle-echo','souvenir-migration','soundstage-bread'];
const withoutCopy=({outcomes,...choice})=>choice;
test('guided-shift copy rewrites eleven real handoffs without changing choice mechanics',()=>{
 const rewritten=[];
 for(const c of old.cases){
  const next=byId.get(c.id);
  assert.ok(next&&!next.direct&&next.referral);
  assert.equal(next.body,c.body);
  assert.equal(next.records.length,0);
  assert.deepEqual(next.choices.map(withoutCopy),c.choices.map(withoutCopy),c.id);
  if(revisedIds.includes(c.id)){
   assert.equal(next.referralDetail,'authored');
   assert.equal(next.fastFacts.length,1);
   assert.notEqual(next.referral,c.fastFacts[0]);
   let changed=false;
   next.choices.forEach((o,i)=>{
    const before=c.choices[i].outcomes;
    if(o.outcomes===before)return;
    changed=true;
    for(const tier of ['partial','setback','one'])assert.notEqual(o.outcomes[tier],before[tier],c.id+': '+tier);
    assert.equal(o.outcomes.success,before.success);
    assert.equal(o.outcomes.twenty,before.twenty);
   });
   assert.ok(changed,c.id);
   rewritten.push(c.id);
  }else{
   assert.deepEqual(next.choices,c.choices);
   for(const fact of c.fastFacts??[])assert.ok(next.fastFacts.includes(fact)||next.referral===fact,c.id);
  }
 }
 assert.deepEqual(rewritten.sort(),[...revisedIds].sort());
});

test('each new option plays without evidence, resolves both natural faces, and retains its follow-through',()=>{
 for(const c of originals)for(const o of c.choices){
  for(const face of [1,10,20]){
   const r={...newRun(pack,'case-audit','full',{seen:[]},caseRank(c)),queue:[{id:c.id,arrived:0}],pool:[],pending:[]};
   const next=send(r,c.id,o.id,face);
   const e=next.entries[0];
   assert.ok(e.reply.length&&e.line.length,c.id+': '+o.id);
   assert.equal('evidenceBonus' in e,false);
   if(o.target===null)assert.equal(e.face,null,c.id+': '+o.id);
   if(o.refundAction==='full')assert.equal(e.status,'Resolved',c.id+': '+o.id);
   const follow=o.filedFollow??o.follow?.[e.tier]??o.follow?.[e.tier==='one'?'setback':e.tier==='twenty'?'success':e.tier];
   if(follow)assert.equal(next.pending[0]?.id,follow,c.id+': lost callback');
  }
 }
});
test('new desk career preserves two linked shifts with flagship threads, rank progression, and old editions',()=>{
 const t=newRun(training,'welcome','training');
 assert.equal(t.catalog,DESK_TRAINING_VERSION);
 let r=newRun(pack,'shift-one','full',carryFrom(send(t,t.queue[0].id,null,16,training)));
 assert.equal(r.catalog,DESK_VERSION);
 while(!finished(r)){
  assert.ok(r.queue.length);
  r=send(r);
 }
 assert.ok(r.entries.some(e=>e.id==='desk-last-bus'));
 assert.ok(r.entries.some(e=>e.prior?.id==='career-rain-call'));
 const rank=review(r).nextRank;
 assert.equal(rank,1);
 let next=newRun(pack,'shift-two','full',carryFrom(r),rank);
 assert.equal(next.queue[0].id,'career-next-ballroom');
 assert.equal(next.queue[0].prior.reply,r.entries[0].reply);
 while(!finished(next))next=send(next);
 assert.ok(next.entries.some(e=>e.id==='desk-gus-email'));
 assert.equal(next.entries.length,10);
 assert.equal(new Set([0,1,2,3].map(deskBrief)).size,4);
 const pinned=newRun(old,'old','full',{seen:[]},2);
 const raw=JSON.stringify({schema:1,screen:'run',run:pinned});
 assert.equal(decodeSave(raw,old).run.rank,2);
 assert.throws(()=>decodeSave(raw,pack));
 assert.equal(newRun(pack,'next','full',carryFrom(pinned),2).rank,2);
});

test('last bus scores the optional gamble separately from the completed guest remedy',()=>{
 for(const id of ['refund','king','hotel'])for(const face of [1,10,20]){
  const r=send(newRun(pack,'bus-audit'),'career-rain-call','ballroom',20);
  const next=send(r,'desk-last-bus',id,face);
  const e=next.entries.at(-1),v=review(next);
  const missed=id==='king'&&face!==20;
  assert.ok(guestResolved(e));
  assert.equal(v.unresolved.some(item=>item.id===e.id),false);
  assert.equal(v.busPhotoMiss,missed);
  assert.equal(v.publicityOpen,missed);
  assert.equal(e.score.resolution,missed?0:2);
  assert.equal(e.score.promises,face===20||face===10&&id!=='king'?2:0);
  assert.equal(e.status,missed?'Still open':'Resolved');
  if(missed){
   assert.match(outcomeLabel(e),/^Refund complete · Photo recovery missed$/);
   assert.equal(next.pending.at(-1).id,'desk-empty-lane');
   assert.equal(e.warnings,face===1?2:1);
  }else assert.equal(outcomeLabel(e),'Resolved');
  assert.deepEqual(decodeSave(JSON.stringify({schema:1,screen:'run',run:next}),pack).run.entries.at(-1),e);
 }
 const run=newRun(pack,'publicity-audit');
 const result=send({...run,queue:[{id:'desk-empty-lane',arrived:0,prior:{root:'desk-last-bus'}}],pool:[]},'desk-empty-lane','archive',1);
 const e=result.entries[0];
 assert.equal(outcomeLabel(e),'Publicity still reviewing');
 assert.equal(review(result).publicityOpen,true);
 assert.ok(!review(result).unresolved.length);
});
