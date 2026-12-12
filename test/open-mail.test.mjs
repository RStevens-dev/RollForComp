import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {allowed,careerCatalog,carryFrom,cursedUnlocked,decodeSave,finished,newRun,resolve,updateDraft,validateCatalog,OPEN_MAIL_VERSION,OPEN_TRAINING_VERSION} from '../docs/engine.mjs';
import {MAIL_BANK_FILES,mailBankCatalog} from '../docs/mail-bank.mjs';
import {rebalanceCatalog} from '../docs/risk-balance.mjs';
const load=p=>JSON.parse(readFileSync(new URL('../docs/catalog/'+p+'.json',import.meta.url)));
const career=careerCatalog(load('wonderland-v2'),load('wonderland-v3'));
const v5=rebalanceCatalog(mailBankCatalog(career,MAIL_BANK_FILES.map(f=>load('bank-v4/'+f)),load('wonderland-events-v4')));
const pack=validateCatalog({...v5,version:OPEN_MAIL_VERSION});
const training=validateCatalog({...career,version:OPEN_TRAINING_VERSION});
const setup=(id,choice,check=false,extra={},p=pack)=>{
 const c=p.cases.find(c=>c.id===id),o=typeof choice==='number'?c.choices[choice]:c.choices.find(o=>o.id===choice);
 assert.ok(o);
 let r=newRun(p,'evidence-fixture',c.training?'training':'full',null,c.rank??0);
 r={...r,queue:[{id,arrived:0}],pool:r.pool.filter(x=>x!==id),...extra};
 r=updateDraft(r,id,{choice:o.id,records:check?c.records.map(x=>x.id):[]});
 return {r,c,o};
};

test('every authored reply can be sent without records in v6',()=>{
 for(const c of pack.cases)for(const o of c.choices){
  const a=allowed({catalog:OPEN_MAIL_VERSION,rules:3,rank:c.rank??0,queue:[{id:c.id,arrived:0}],entries:[],drafts:{}},c,o);
  assert.equal(a.ok,true,c.id+' / '+o.id);
  assert.equal(a.unchecked,true,c.id+' / '+o.id);
 }
 const old=setup('view','refund',false,{},v5);
 assert.equal(allowed(old.r,old.c,old.o).ok,false);
});
test('checking boosts a normal roll; the same face unchecked misses harder',()=>{
 const checked=setup('animatronic-transfer',0,true);
 const blind=setup('animatronic-transfer',0);
 const face=blind.o.target-2;
 const good=resolve(pack,checked.r,checked.c.id,{testFace:face});
 const bad=resolve(pack,blind.r,blind.c.id,{testFace:face});
 assert.equal(good.entries[0].tier,'success');
 assert.equal(good.entries[0].evidenceBonus,2);
 assert.equal(bad.entries[0].tier,'setback');
 assert.equal(bad.entries[0].warnings,1);
 assert.equal(bad.entries[0].score.judgment,0);
 assert.equal(bad.strikes,1);
});
test('the unchecked gamble pays one June call on success, but never uses an existing assist',()=>{
 const {r,c,o}=setup('animatronic-transfer',0);
 const draft=updateDraft(r,c.id,{assist:true});
 const next=resolve(pack,draft,c.id,{testFace:Math.min(20,o.target+3)});
 assert.equal(next.entries[0].uncheckedReward,true);
 assert.equal(next.entries[0].assisted,false);
 assert.equal(next.calls,r.calls+1);
 const twenty=resolve(pack,{...draft,strikes:2},c.id,{testFace:20});
 assert.equal(twenty.calls,r.calls+1);
 assert.equal(twenty.strikes,0);
});
test('checked natural 1 counts once; unchecked natural 1 counts twice and can end the shift',()=>{
 const checked=setup('animatronic-transfer',0,true,{strikes:1});
 const blind=setup('animatronic-transfer',0,false,{strikes:1});
 const good=resolve(pack,checked.r,checked.c.id,{testFace:1});
 const bad=resolve(pack,blind.r,blind.c.id,{testFace:1});
 assert.equal(good.entries[0].evidenceBonus,0);
 assert.equal(good.strikes,2);
 assert.equal(finished(good),false);
 assert.equal(bad.strikes,3);
 assert.equal(bad.entries[0].warnings,2);
 assert.equal(finished(bad),true);
});
test('expired promises still send but even a 20 cannot make them happen',()=>{
 const first=pack.cases.find(c=>c.deadline&&c.choices.some(o=>o.expires));
 const choice=first.choices.find(o=>o.expires);
 const {r,c,o}=setup(first.id,choice.id,true);
 const item={...r,queue:[{id:c.id,arrived:-c.deadline}]};
 assert.equal(allowed(item,c,o).ok,true);
 assert.equal(allowed(item,c,o).expired,true);
 const newRun=resolve(pack,item,c.id,{testFace:20});
 assert.equal(newRun.entries[0].tier,'setback');
 assert.equal(newRun.entries[0].status,'Still open');
 assert.match(newRun.entries[0].line,/window had already closed/);
 assert.equal(newRun.entries[0].score.judgment,0);
});
test('staff never release unverified property, and an unchecked full refund still pays in full',()=>{
 const badge=setup('badge',0);
 const sent=resolve(pack,badge.r,badge.c.id,{testFace:20});
 assert.notEqual(sent.entries[0].status,'Resolved');
 assert.match(sent.entries[0].line,/hold|verif|log|desk|handoff/i);
 const full=setup('view','refund',false,{integrity:{soul:6,retained:8}});
 const paid=resolve(pack,full.r,full.c.id,{testFace:1});
 assert.equal(paid.entries[0].status,'Resolved');
 assert.match(paid.entries[0].line,/full refund/i);
 assert.ok(cursedUnlocked(paid));
 assert.deepEqual(decodeSave(JSON.stringify({schema:1,screen:'run',run:paid}),pack).run.integrity,{soul:6,retained:8});
});
test('the lightweight tutorial permits unchecked send and banks its earned call',()=>{
 const c=training.cases.find(c=>c.training);
 const prepared=setup(c.id,0,false,{},training);
 const done=resolve(training,prepared.r,c.id,{testFace:20});
 assert.equal(done.entries[0].uncheckedReward,true);
 const full=newRun(pack,'new-career','full',carryFrom(done));
 assert.equal(full.calls,3);
 assert.equal(full.queue[0].id,'duke');
});
