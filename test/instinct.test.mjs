import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {allowed,careerCatalog,decodeSave,INSTINCT_TRAINING_VERSION,INSTINCT_VERSION,newRun,OPEN_MAIL_VERSION,resolve,updateDraft,validateCatalog} from '../docs/engine.mjs';
import {MAIL_BANK_FILES,mailBankCatalog} from '../docs/mail-bank.mjs';
import {rebalanceCatalog} from '../docs/risk-balance.mjs';
const load=path=>JSON.parse(readFileSync(new URL('../docs/catalog/'+path+'.json',import.meta.url)));
const career=careerCatalog(load('wonderland-v2'),load('wonderland-v3'));
const base=rebalanceCatalog(mailBankCatalog(career,MAIL_BANK_FILES.map(f=>load('bank-v4/'+f)),load('wonderland-events-v4')));
const pack=validateCatalog({...base,version:INSTINCT_VERSION});
const legacy=validateCatalog({...base,version:OPEN_MAIL_VERSION});

function choose(p,id,choice,face,{checked=true,override,assist=false,seed='instinct'}={}){
 const original=p.cases.find(c=>c.id===id);
 const c=override===undefined?original:{...original,choices:original.choices.map(o=>o.id===choice?{...o,evidenceImpact:override}:o)};
 const catalog=c===original?p:{...p,cases:p.cases.map(x=>x.id===id?c:x)};
 const selected=c.choices.find(o=>o.id===choice);
 let run=newRun(catalog,seed,c.training?'training':'full',null,c.rank??0);
 run={...run,queue:[{id,arrived:0}],pool:run.pool.filter(x=>x!==id)};
 run=updateDraft(run,id,{choice,records:checked?c.records.map(x=>x.id):[],assist});
 assert.ok(allowed(run,c,selected).ok);
 return resolve(catalog,run,id,{testFace:face});
}

test('every authored signed magnitude from -4 to +4 affects the ordinary threshold, and no number is saved',()=>{
 const c=pack.cases.find(c=>c.id==='animatronic-transfer'),o=c.choices.find(o=>o.id==='approve-contract');
 for(const impact of [-4,-3,-2,-1,1,2,3,4]){
  const edge=o.target-impact;
  assert.ok(edge>1&&edge<20);
  const hit=choose(pack,c.id,o.id,edge,{override:impact}),miss=choose(pack,c.id,o.id,edge-1,{override:impact});
  assert.equal(hit.entries[0].tier,'success');
  assert.equal(miss.entries[0].tier,'partial');
  assert.ok(!Object.hasOwn(hit.entries[0],'evidenceBonus'));
  assert.ok(!Object.hasOwn(miss.entries[0],'evidenceImpact'));
 }
 const broken=structuredClone(pack);
 broken.cases.find(c=>c.id==='view').choices[0].evidenceImpact=5;
 assert.throws(()=>validateCatalog(broken),/Invalid evidence impact/);
});

test('the Gus contract helps only the reply it supports; the foam cord contradicts a cord denial',()=>{
 const c=pack.cases.find(c=>c.id==='animatronic-transfer');
 const contract=c.choices.find(o=>o.id==='approve-contract'),cord=c.choices.find(o=>o.id==='deny-cord');
 const good=choose(pack,c.id,contract.id,contract.target-4);
 const bad=choose(pack,c.id,cord.id,cord.target);
 assert.equal(good.entries[0].tier,'success');
 assert.equal(bad.entries[0].tier,'setback');
 assert.equal(choose(pack,c.id,cord.id,cord.target+3).entries[0].tier,'success');
});

test('old shifts retain their original modifier while a full refund still pays, whatever the evidence or die',()=>{
 const c=legacy.cases.find(c=>c.id==='animatronic-transfer'),o=c.choices[0];
 assert.equal(choose(legacy,c.id,o.id,o.target-2).entries[0].evidenceBonus,2);
 for(const face of [1,7,20]){
  const run=choose(pack,'view','refund',face);
  assert.equal(run.entries[0].status,'Resolved');
  assert.match(run.entries[0].reply,/full verified refund/i);
  assert.equal(decodeSave(JSON.stringify({schema:1,screen:'run',run}),pack).run.catalog,INSTINCT_VERSION);
 }
});

test('the tutorial shares the hidden rule, and natural 1 or 20 still overrides it',()=>{
 const training=validateCatalog({...career,version:INSTINCT_TRAINING_VERSION});
 const c=training.cases.find(c=>c.training);
 const choice=c.choices.find(o=>o.target!==null).id;
 assert.equal(choose(training,c.id,choice,1,{override:4}).entries[0].tier,'one');
 assert.equal(choose(training,c.id,choice,20,{override:-4}).entries[0].tier,'twenty');
 const unchecked=choose(training,c.id,choice,1,{checked:false});
 assert.equal(unchecked.entries[0].warnings,2);
 assert.equal(unchecked.entries[0].unchecked,true);
});
