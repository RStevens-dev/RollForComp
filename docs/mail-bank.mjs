import {EARLY_EXIT_EMAIL,validateCatalog} from './engine.mjs?v=6';

export const MAIL_BANK_VERSION='wonderland-v4';
export const MAIL_BANK_FILES=Object.freeze(['general','tier-2','executive']);
const expected=[150,100,100];
const group=rank=>rank<=1?0:rank-1;

function compileCase(c){
 if(!c.id||!c.subject||!c.body||!c.sender||!(c.records?.length>=1)||!(c.choices?.length>=2)||
    (c.wild!==undefined&&typeof c.wild!=='boolean')||(c.callback!==undefined&&typeof c.callback!=='boolean'))throw Error('Invalid new email: '+c.id);
 const labels=new Set(),drafts=new Set();
 const choices=c.choices.map((o,i)=>{
  if(!o.label?.trim()||!o.draft?.trim()||labels.has(o.label)||drafts.has(o.draft)||!Array.isArray(o.requires)||
     !o.outcomes?.success||Object.values(o.outcomes).some(line=>!line?.trim()))throw Error('Invalid reply in email: '+c.id);
  labels.add(o.label);drafts.add(o.draft);
  if(o.target===null&&Object.keys(o.follow??{}).some(tier=>tier!=='success'))throw Error('This reply does not roll: '+c.id);
  return {id:'reply-'+(i+1),status:'Resolved',judgment:2,...o};
 });
 return {...c,choices};
}

export function bankStats(pack){
 const byId=new Map(pack.cases.map(c=>[c.id,c]));
 const children=new Map(pack.cases.map(c=>[c.id,[...new Set(c.choices.flatMap(o=>Object.values(o.follow??{})))]]));
 const stats={openings:0,byQueue:[0,0,0],wild:0,linked:0,long:0,followUps:0,events:0};
 const reachable=new Set();
 function visit(id){
  if(reachable.has(id))return;
  if(!byId.get(id)?.callback)throw Error('Follow-up is not a callback: '+id);
  reachable.add(id);
  for(const next of children.get(id))visit(next);
 }
 for(const c of pack.cases){
  if(c.training)continue;
  if(c.event){stats.events++;continue;}
  if(c.callback){stats.followUps++;continue;}
  stats.openings++;
  stats.byQueue[group(c.rank??0)]++;
  stats.wild+=Number(c.wild===true);
  const next=children.get(c.id);
  if(next.length)stats.linked++;
  if(next.some(id=>children.get(id)?.length))stats.long++;
  next.forEach(visit);
 }
 if(reachable.size!==stats.followUps)throw Error('At least one follow-up cannot be reached from an opening email');
 return stats;
}

export function mailBankCatalog(base,banks,events){
 if(base.version!=='wonderland-v3'||!Array.isArray(banks)||banks.length!==MAIL_BANK_FILES.length)throw Error('Mail bank version mismatch');
 if(!Array.isArray(events)||events.length!==1||events[0].id!==EARLY_EXIT_EMAIL||
    events[0].event!=='early-exit'||events[0].rank!==0||events[0].choices.some(o=>o.target!==null||o.follow))throw Error('Invalid early-exit email');
 const additions=banks.flatMap((batch,i)=>{
  if(!Array.isArray(batch)||batch.some(c=>!Number.isInteger(c.rank)||c.rank<0||c.rank>3||group(c.rank)!==i||c.training||c.event))throw Error('Wrong rank in '+MAIL_BANK_FILES[i]+' mail bank');
  return batch.map(compileCase);
 });
 const pack=validateCatalog({...base,version:MAIL_BANK_VERSION,cases:[...base.cases,...additions,...events.map(compileCase)]});
 const subjects=pack.cases.map(c=>c.subject.trim().toLocaleLowerCase());
 if(new Set(subjects).size!==subjects.length)throw Error('Duplicate email subjects in the catalog');
 const stats=bankStats(pack);
 if(stats.byQueue.some((n,i)=>n!==expected[i])||stats.wild<Math.ceil(stats.openings*.10)||stats.linked<Math.ceil(stats.openings*.25)||stats.long<15)throw Error('Mail bank is missing planned openings, wild emails or chains: '+JSON.stringify(stats));
 return pack;
}
