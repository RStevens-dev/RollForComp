import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {EARLY_EXIT_EMAIL,allowed,careerCatalog,carryFrom,caseRank,decodeSave,endShift,finished,newRun,resolve,review,updateDraft} from '../docs/engine.mjs';
import {bankStats,MAIL_BANK_FILES,mailBankCatalog} from '../docs/mail-bank.mjs';
const load=path=>JSON.parse(readFileSync(new URL('../docs/catalog/'+path+'.json',import.meta.url)));
const v3=careerCatalog(load('wonderland-v2'),load('wonderland-v3'));
const raw=MAIL_BANK_FILES.map(file=>load('bank-v4/'+file));
const pack=mailBankCatalog(v3,raw,load('wonderland-events-v4'));
const byId=new Map(pack.cases.map(c=>[c.id,c]));
const stateFor=(run,pane='mail')=>({schema:1,screen:'run',run,folder:'inbox',pane,selected:run.queue[0]?.id});
function prepare(run,c,choice){
 return updateDraft(run,c.id,{records:c.records.map(r=>r.id),choice:choice.id});
}
function fileGood(run,id=run.queue[0].id){
 const c=byId.get(id);
 const inspected=updateDraft(run,id,{records:c.records.map(r=>r.id)});
 const o=c.choices.find(o=>allowed(inspected,c,o).ok);
 assert.ok(o,'Available reply for '+id);
 return resolve(pack,prepare(run,c,o),id,{testFace:20});
}

test('the released bank has 350 openers and clears the wild and linked thresholds',()=>{
 const stats=bankStats(pack);
 assert.equal(stats.openings,350);
 assert.deepEqual(stats.byQueue,[150,100,100]);
 assert.ok(stats.wild>=35);
 assert.ok(stats.linked>=88);
 assert.ok(stats.long>=15);
 assert.ok(stats.followUps>=stats.linked);
 assert.equal(pack.cases.length,stats.openings+stats.followUps+stats.events+1);
});

test('every added email has two distinct playable choices and every link can actually queue',()=>{
 const prior={id:'previous-case',root:'root-case',subject:'Earlier email',choice:'Earlier label',reply:'Earlier exact text',status:'Resolved'};
 for(const c of raw.flat().map(c=>byId.get(c.id))){
  const start=newRun(pack,'play-each-'+c.id,'full',null,c.rank);
  const run={...start,queue:[{id:c.id,arrived:0,...(c.callback?{prior}:{})}],pool:[],pending:[]};
  assert.ok(c.choices.length>=2);
  for(const o of c.choices){
   let staged=prepare(run,c,o);
   assert.ok(allowed(staged,c,o).ok,c.id+' / '+o.id);
   const tests=o.target===null?{success:20}:{success:o.target,partial:o.target-1,setback:2,one:1,twenty:20};
   for(const [tier,testFace] of Object.entries(tests)){
    if(tier==='setback'&&testFace>=o.target-2)continue;
    const next=resolve(pack,staged,c.id,{testFace});
    const e=next.entries.at(-1);
    assert.equal(e.reply,o.draft);
    assert.ok(e.line);
    if(c.callback)assert.equal(e.prior.reply,prior.reply);
   }
   for(const [tier,target] of Object.entries(o.follow??{})){
    assert.ok(tests[tier],c.id+' cannot roll outcome '+tier);
    const next=resolve(pack,staged,c.id,{testFace:tests[tier]});
    const item=next.pending.find(p=>p.id===target);
    assert.equal(item?.after,3,c.id+' should schedule '+target);
    assert.equal(item?.prior.reply,o.draft);
    assert.equal(item?.prior.root,c.callback?prior.root:c.id);
   }
  }
 }
});

test('across continuing careers, new openers rotate and rank is never exceeded',()=>{
 for(let rank=0;rank<=3;rank++){
  for(let seed=0;seed<12;seed++){
   let carry=null;
   const filed=new Set();
   for(let shift=0;shift<7;shift++){
    let run=newRun(pack,'career-'+rank+'-'+seed+'-'+shift,'full',carry,rank);
    assert.equal(decodeSave(JSON.stringify(stateFor(run)),pack).run.rank,rank);
    if(rank>0){
     assert.equal(run.queue.filter(q=>caseRank(byId.get(q.id))===rank).length,2);
     assert.equal(run.queue.filter(q=>caseRank(byId.get(q.id))<rank).length,1);
    }
    while(!finished(run)){
     for(const item of [...run.queue,...run.pending])assert.ok(caseRank(byId.get(item.id))<=rank);
     run=fileGood(run);
    }
    assert.equal(run.entries.length,10);
    for(const entry of run.entries.filter(e=>!e.prior)){
     // The smallest rank has over 70 openers; so all seven shifts should find unseen mail.
     assert.ok(!filed.has(entry.id),entry.id+' surfaced before the catalog cycle completed');
     filed.add(entry.id);
    }
    carry=carryFrom(run);
    assert.equal(carry.seen.length,filed.size);
   }
  }
 }
});

test('v3 in-progress saves still decode while the following shift can use the expanded bank',()=>{
 const legacy=newRun(v3,'v3-save','full',null,2);
 const restored=decodeSave(JSON.stringify(stateFor(legacy)),v3).run;
 assert.equal(restored.catalog,'wonderland-v3');
 let wrapped=restored;
 while(!finished(wrapped))wrapped=fileGood(wrapped);
 const newer=newRun(pack,'v4-next','full',carryFrom(wrapped),2);
 assert.equal(newer.catalog,'wonderland-v4');
 assert.equal(newer.rank,2);
 assert.ok(newer.seen.includes(wrapped.entries[0].id));
 assert.ok(!newer.queue.some(q=>newer.seen.includes(q.id)));
});

test('a real three-email case quotes the right earlier reply and continues across shifts',()=>{
 const successLink=c=>c.choices.find(o=>o.follow?.success);
 const root=raw.flat().map(c=>byId.get(c.id)).find(c=>{
  const next=successLink(c)?.follow.success;
  return !c.callback&&next&&successLink(byId.get(next));
 });
 assert.ok(root);
 const first=successLink(root),second=byId.get(first.follow.success);
 const secondReply=successLink(second),third=byId.get(secondReply.follow.success);
 const succeed=(r,c,o)=>resolve(pack,prepare(r,c,o),c.id,{testFace:o.target??20});
 let before;
 for(let n=0;n<20;n++){
  let r=newRun(pack,'last-file-'+n,'full',null,root.rank);
  while(r.entries.length<9)r=fileGood(r);
  if(!r.entries.some(e=>e.id===root.id)){before=r;break;}
 }
 assert.ok(before);
 before={...before,queue:[{id:root.id,arrived:9}]};
 const dayOne=succeed(before,root,first);
 assert.equal(dayOne.entries.length,10);
 assert.equal(dayOne.pending.find(p=>p.id===second.id).after,dayOne.clock+2);
 const carried=carryFrom(dayOne);
 for(let n=0;n<150;n++){
  let run=newRun(pack,'next-shift-'+n,'full',carried,root.rank),sawSecond=false;
  assert.ok(!run.queue.some(c=>c.id===second.id||c.id===third.id));
  while(!finished(run)){
   const item=run.queue[0];
   if(item.id===third.id){
    assert.ok(sawSecond);
    assert.equal(item.prior.reply,secondReply.draft);
    assert.equal(item.prior.root,root.id);
    return;
   }
   if(item.id===second.id){
    assert.ok(run.entries.length>=2);
    assert.equal(item.prior.reply,first.draft);
    run=succeed(run,second,secondReply);
    sawSecond=true;
   }else run=fileGood(run);
  }
 }
 assert.fail('Third email did not appear across seeded follow-up draws');
});

test('voluntary early exit persists, drops a rank and delivers one priority error email',()=>{
 for(const rank of [0,1,2,3]){
  let active=newRun(pack,'manual-exit-'+rank,'full',null,rank);
  active=fileGood(active);
  const early=endShift(active);
  assert.equal(finished(early),true);
  assert.equal(early.entries.length,1);
  assert.equal(review(early).grade,'Clocked out early');
  assert.equal(review(early).nextRank,Math.max(0,rank-1));
  const saved=decodeSave(JSON.stringify(stateFor(early)),pack).run;
  assert.equal(saved.endedEarly,true);
  const resumed=newRun(pack,'after-manual-exit-'+rank,'full',carryFrom(saved),review(early).nextRank);
  assert.deepEqual(resumed.queue.map(q=>q.id),[EARLY_EXIT_EMAIL]);
  assert.ok(!resumed.pool.includes(EARLY_EXIT_EMAIL));
  const backToWork=fileGood(resumed);
  assert.equal(backToWork.entries[0].id,EARLY_EXIT_EMAIL);
  assert.equal(backToWork.entries[0].face,null);
  assert.equal(backToWork.queue.length,3);
  assert.ok(backToWork.queue.every(q=>caseRank(byId.get(q.id))<=backToWork.rank));
  const normal=newRun(pack,'no-event','full',carryFrom(backToWork),backToWork.rank);
  assert.ok(![...normal.pool,...normal.queue.map(q=>q.id)].includes(EARLY_EXIT_EMAIL));
 }
 assert.throws(()=>endShift(newRun(pack,'training','training')),/no active/i);
 const legacy=newRun(v3,'manual-legacy','full',null,2);
 const closed=endShift(legacy);
 assert.equal(decodeSave(JSON.stringify(stateFor(closed)),v3).run.endedEarly,true);
 assert.equal(newRun(pack,'after-legacy','full',carryFrom(closed),review(closed).nextRank).queue[0].id,EARLY_EXIT_EMAIL);
});
