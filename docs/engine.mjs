export const SAVE_KEY='rollforcomp.save.v1';
export const RULES=3, SHIFT_LENGTH=10, WINDOW=3;
export const SUPPORT_RANKS=Object.freeze(['Probation','Tier 1','Tier 2','Executive Support']);
const validRank=rank=>Number.isInteger(rank)&&rank>=0&&rank<SUPPORT_RANKS.length;
const rulesFor=version=>version==='wonderland-v1'?1:version==='wonderland-v2'?2:RULES;
export const caseRank=c=>c.rank??0;
export const EARLY_EXIT_EMAIL='early-exit-error';
export const RISK_CATALOG='wonderland-v5';
export const OPEN_MAIL_VERSION='wonderland-v6';
export const OPEN_TRAINING_VERSION='wonderland-training-v6';
export const INSTINCT_VERSION='wonderland-v7';
export const INSTINCT_TRAINING_VERSION='wonderland-training-v7';
export const FAST_CAREER_VERSION='wonderland-v8';
export const FAST_TRAINING_VERSION='wonderland-training-v8';
export const DESK_VERSION='wonderland-desk-v1';
export const DESK_TRAINING_VERSION='wonderland-desk-training-v1';
export const isDesk=version=>version===DESK_VERSION||version===DESK_TRAINING_VERSION;
export const isFastCareer=version=>version===FAST_CAREER_VERSION||version===FAST_TRAINING_VERSION||isDesk(version);
const fullFast=version=>version===FAST_CAREER_VERSION||version===DESK_VERSION;
const careerOpening=[
 ['career-rain-call','career-sock-desk','wet-credits','gen-bench-under-eaves','umbrella-rollcall','career-fog','gen-noisy-teacup','towel-dragon','gen-wet-photo-envelope'],
 ['career-corporate','career-receipt','gen-frog-lectern','gen-pancake-mayor','postcard','gen-pennant-ink','castle-echo','souvenir-migration','soundstage-bread']
];
const deskOpening=[
 careerOpening[0].map(id=>id==='gen-bench-under-eaves'?'desk-last-bus':id),
 careerOpening[1].map(id=>id==='gen-frog-lectern'?'desk-gus-email':id)
];
const openingFor=version=>version===DESK_VERSION?deskOpening:careerOpening;
const careerNames=['The Rain Check','The Morning After'];
const supportBriefs=['One guest, one wonderfully small disaster.','Fix the mess without asking June to write the reply for you.', 'Make two departments agree on what the guest actually gets.','Decide what the whole resort is willing to put in writing.'];
export const careerBrief=rank=>supportBriefs[rank];
const deskAuthority=['Settle one team’s complaint within its existing policy.',
 'Make a small exception and put one team’s promise in writing.',
 'Commit two departments to the same plan.',
 'Speak for the whole resort without promising what it can’t deliver.'];
export const deskBrief=rank=>deskAuthority[rank];
export const PARADE_VERSION='wonderland-parade-v1';
export const PARADE_ENCORE_VERSION='wonderland-parade-v2';
export const isParade=version=>version===PARADE_VERSION||version===PARADE_ENCORE_VERSION;
const paradeIsFinal=id=>['parade-castle','parade-curb','parade-understudy','parade-screen'].includes(id);
export function paradeSponsorBeat(run){
 if(run?.catalog!==PARADE_ENCORE_VERSION)return null;
 const sent=run.entries.find(e=>e.id.startsWith('parade-sponsor-'));
 if(!sent)return null;
 if(sent.status!=='Resolved')return {end:'The sponsor desk is still arguing over the photo. The announcer received two different thank-you cards.',live:false};
 if(sent.choiceId==='keep')return {end:'Regal Pretzels has sent a foam crown and one approved sponsor line. The crown is clearly labeled NOT FOR EATING.',live:true};
 return {end:'Publicity pulled the sponsor name from the finale. The announcer’s cue card just says THANK EVERYONE EQUALLY.',live:false};
}

const paradeOpeners=['gus','curtain','crown','drum','sign','hood','caption','ferry','credit'].map(id=>'parade-'+id);
const hiddenEvidence=version=>version===INSTINCT_VERSION||version===INSTINCT_TRAINING_VERSION||isParade(version)||isFastCareer(version);
const openMail=version=>hiddenEvidence(version)||version===OPEN_MAIL_VERSION||version===OPEN_TRAINING_VERSION;
const tracksIntegrity=version=>version===RISK_CATALOG||version===OPEN_MAIL_VERSION||version===INSTINCT_VERSION||isParade(version)||fullFast(version);
const rotatesOpeners=version=>version==='wonderland-v4'||tracksIntegrity(version);
const validIntegrity=v=>v&&Number.isSafeInteger(v.soul)&&v.soul>=0&&v.soul<=1000000000&&
 Number.isSafeInteger(v.retained)&&v.retained>=0&&v.retained<=v.soul*2;
export const cursedUnlocked=run=>tracksIntegrity(run?.catalog)&&(run.integrity?.soul??0)>=6;
export function careerCatalog(base,extension){
 if(base.version!=='wonderland-v2'||extension?.version!=='wonderland-v3'||!Array.isArray(extension.cases)||
    !extension.cases.every(c=>validRank(c.rank)&&c.rank>0&&!c.training))throw Error('Career catalog mismatch');
 return validateCatalog({...base,version:extension.version,cases:[...base.cases,...extension.cases]});
}
export const statuses=['Resolved','Handed off','Pending verification','Partial','Still open'];
export function validateCatalog(pack){
 const fail=msg=>{throw Error(msg)};
 if(pack.schemaVersion!==1||!/^[a-z0-9-]+$/.test(pack.version)||!Array.isArray(pack.cases))fail('Unsupported case catalog');
 const ids=new Map();
 for(const c of pack.cases){
  if(!/^[a-z0-9-]+$/.test(c.id)||ids.has(c.id)||!Object.hasOwn(pack.parks,c.park)||![c.land,c.subject,c.sender,c.body].every(s=>typeof s==='string'&&s.trim()))fail('Invalid case: '+c.id);
  if(!validRank(caseRank(c))||(c.training&&caseRank(c)!==0))fail('Invalid support rank: '+c.id);
  ids.set(c.id,c);
  const rs=new Set(c.records.map(r=>r.id));
  if(rs.size!==c.records.length||!c.records.every(r=>r.id&&r.label&&r.text))fail('Invalid records: '+c.id);
  const opts=new Set();
  if(!c.choices.length||c.choices.length>4)fail('Invalid reply count');
  for(const o of c.choices){
   if(!o.id||opts.has(o.id)||!o.label||!(o.detail||(rotatesOpeners(pack.version)&&o.draft))||!statuses.includes(o.status)||!o.outcomes.success||!(o.requires??[]).every(x=>rs.has(x)))fail('Invalid reply: '+c.id);
   opts.add(o.id);
   if(o.evidenceImpact!==undefined&&(!Number.isInteger(o.evidenceImpact)||!o.evidenceImpact||Math.abs(o.evidenceImpact)>4))fail('Invalid evidence impact: '+c.id);
   if(o.uncheckedTarget!==undefined&&(!isParade(pack.version)&&!isFastCareer(pack.version)||!Number.isInteger(o.uncheckedTarget)||o.uncheckedTarget<2||o.uncheckedTarget>20||o.target===null))fail('Invalid unchecked target: '+c.id);
   if(o.filedFollow&&o.filedFollow!==o.follow?.success)fail('Invalid filed follow-up: '+c.id);
   if(o.clueDraft&&(!rs.has(o.clueDraft.record)||typeof o.clueDraft.text!=='string'||!o.clueDraft.text.trim()))fail('Invalid draft clue: '+c.id);
   if(o.judgment!==undefined&&![0,1,2].includes(o.judgment))fail('Invalid judgment: '+c.id);
   if(o.target!==null&&(!Number.isInteger(o.target)||o.target<2||o.target>20||!o.outcomes.partial||!o.outcomes.setback))fail('Invalid check: '+c.id);
   if((c.kind==='verification'||c.kind==='escalation')&&(o.target!==null||o.status==='Resolved'))fail('Policy case cannot be closed by a roll');
   if(c.remedy&&!isFastCareer(pack.version)&&!(o.requires??[]).includes(c.remedy.record))fail('Entitlement missing evidence gate: '+c.id);
  }
  if(c.deadline&&(!Number.isInteger(c.deadline)||c.deadline<1||c.choices.every(o=>o.expires)))fail('Invalid deadline');
 }
 for(const c of pack.cases)for(const o of c.choices)for(const [tier,id] of Object.entries(o.follow??{})){
  if(!ids.get(id)?.callback||caseRank(ids.get(id))>caseRank(c)||id===c.id||!['success','partial','setback','one','twenty'].includes(tier))fail('Invalid follow-up: '+id);
 }
 const hasLoop=(id,path=new Set())=>{
  if(path.has(id))return true;
  const next=new Set([...path,id]);
  return ids.get(id).choices.some(o=>Object.values(o.follow??{}).some(x=>hasLoop(x,next)));
 };
 for(const id of ids.keys())if(hasLoop(id))fail('Circular follow-up: '+id);
 const bulletins=new Set();
 for(const b of pack.bulletins??[]){
  if(!/^[a-z0-9-]+$/.test(b.id)||ids.has(b.id)||bulletins.has(b.id)||!Object.hasOwn(pack.parks,b.park)||![b.subject,b.sender,b.body].every(v=>typeof v==='string'&&v.trim()))fail('Invalid bulletin');
  bulletins.add(b.id);
 }
 if(pack.cases.filter(c=>c.training).length!==1||pack.cases.filter(c=>!c.training&&!c.callback).length<SHIFT_LENGTH)fail('Missing training or full shift');
 if(rulesFor(pack.version)>=3&&SUPPORT_RANKS.slice(1).some((_,i)=>pack.cases.filter(c=>!c.callback&&caseRank(c)===i+1).length<2))fail('Each promoted rank needs at least two opening cases');
 if(fullFast(pack.version)&&!openingFor(pack.version).flat().every(id=>ids.has(id)&&!ids.get(id).callback))fail('Missing opening career email');
 if(isDesk(pack.version)){
  const flagged=pack.cases.filter(c=>c.id.startsWith('desk-'));
  if(pack.cases.some(c=>c.direct===true?!!c.referral:typeof c.referral!=='string'||!c.referral.trim()))fail('Missing Exception Desk referral');
  if(pack.version===DESK_VERSION&&(flagged.filter(c=>!c.callback).length!==18||flagged.filter(c=>c.callback).length!==6||
   flagged.filter(c=>c.direct).length!==2||pack.cases.some(c=>c.direct&&!c.id.startsWith('desk-'))))fail('Exception Desk bank count mismatch');
 }
 if(pack.version===PARADE_ENCORE_VERSION&&(!ids.get('parade-sponsor-late')?.callback||
  !ids.get('parade-curtain')?.choices.every(o=>['success','partial','setback','one','twenty'].every(tier=>o.follow?.[tier]?.startsWith('parade-sponsor-')))))fail('Missing sponsored parade thread');
 if(isParade(pack.version)&&(!paradeOpeners.filter(id=>pack.version===PARADE_VERSION||id!=='parade-credit').every(id=>ids.has(id)&&!ids.get(id).callback)||
  !ids.get(paradeOpeners[0]).choices.every(o=>['success','partial','setback','one','twenty'].every(tier=>o.follow?.[tier]?.startsWith('parade-')))))fail('Missing scripted parade thread');
 return pack;
}
export function hash(text){
 let h=2166136261;
 for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619);
 h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return (h^(h>>>16))>>>0;
}
export const dieFace=(seed,id)=>1+(hash(seed+'|roll|'+id)%20);
const unit=s=>hash(s)/4294967296;
export const choiceFor=(c,id)=>c.choices.find(o=>o.id===id);
export const draftFor=(run,id)=>run.drafts[id]??{choice:null,records:[],assist:false};
export function replyFor(c,o,d){
 if(!o)return '';
 return o.clueDraft&&d.records.includes(o.clueDraft.record)?o.clueDraft.text:o.draft??o.detail;
}
export function allowed(run,c,o){
 const item=run.queue.find(q=>q.id===c.id);
 if(!item||!o||(run.rules>=3&&caseRank(c)>run.rank))return {ok:false,reason:'This case is not available.'};
 const expired=!!(o.expires&&c.deadline&&run.entries.length>=item.arrived+c.deadline);
 // The parade puts its clues in the email. Only the explicit rush reply
 // uses the unchecked risk rules; there is nothing to open or collect.
 if(isParade(run.catalog)||isFastCareer(run.catalog)){
  if(o.sponsorOnly&&(!paradeIsFinal(c.id)||!paradeSponsorBeat(run)?.live))return {ok:false,reason:'There’s no sponsor placement on the finale.'};
  const offScript=o.uncheckedTarget!==undefined;
  return {ok:true,expired,checked:!offScript,unchecked:offScript,missing:[]};
 }
 const d=draftFor(run,c.id);
 if(openMail(run.catalog)){
  const relevant=o.requires?.length?o.requires:c.records.slice(0,1).map(x=>x.id);
  const missing=relevant.filter(id=>!d.records.includes(id));
  return {ok:true,expired,checked:relevant.length>0&&!missing.length,unchecked:missing.length>0,missing,
   reason:expired?(c.expired??'The window for this offer has passed.'):''};
 }
 if(expired)return {ok:false,expired:true,reason:c.expired??'The window for this reply has passed.'};
 const missing=(o.requires??[]).find(id=>!d.records.includes(id));
 if(missing)return {ok:false,reason:'Check '+c.records.find(r=>r.id===missing).label+' first.'};
 return {ok:true};
}
export function deal(run){
 const next={...run,pending:run.pending.slice(),pool:run.pool.slice(),queue:run.queue.slice()};
 while(!next.queue.some(q=>q.id===EARLY_EXIT_EMAIL)&&next.queue.length<(run.mode==='training'?1:WINDOW)&&next.entries.length+next.queue.length<next.limit){
  const slot=next.entries.length+next.queue.length;
  if(isParade(next.catalog)){
   const final=slot===SHIFT_LENGTH-1;
   // The parade finale is the reply to your transfer email, not a random draw.
   // Keep it covered until the other nine mails have been filed.
   if(final&&next.entries.length!==SHIFT_LENGTH-1)break;
   const encore=next.catalog===PARADE_ENCORE_VERSION;
   let report;
   if(encore){
    const index=next.pending.findIndex(p=>final?p.prior.id==='parade-gus':
     p.prior.id==='parade-curtain'&&(next.entries.length===SHIFT_LENGTH-2||next.entries.length>=4&&p.after<=next.clock));
    if(index!==-1)[report]=next.pending.splice(index,1);
   }else if(final)report=next.pending.shift();
   const id=report?.id??(!final?next.pool.shift():null);
   if(!id)break;
   next.queue.push({id,arrived:next.entries.length,...(report?{prior:report.prior}:{})});
   continue;
  }
  if(next.careerEpisode){
   if(next.pool[0]===EARLY_EXIT_EMAIL){
    next.queue.push({id:next.pool.shift(),arrived:next.entries.length});
    continue;
   }
   if(next.careerEpisode===2&&next.handoff){
    next.queue.push({id:next.handoff.id,arrived:next.entries.length,...(next.handoff.prior?{prior:next.handoff.prior}:{})});
    next.handoff=null;
    continue;
   }
   const index=next.careerEpisode===1?next.pending.findIndex(p=>p.prior?.id==='career-rain-call'&&
    (next.entries.length===SHIFT_LENGTH-1||next.entries.length>=4&&p.after<=next.clock)):
    next.catalog===DESK_VERSION&&next.entries.length>=4&&next.callbacks<1?
     next.pending.findIndex(p=>p.id.startsWith('desk-')&&p.after<=next.clock):-1;
   if(index!==-1){
    const [p]=next.pending.splice(index,1);
    if(next.careerEpisode===2)next.callbacks++;
    next.queue.push({id:p.id,arrived:next.entries.length,prior:p.prior});
    continue;
   }
   const id=next.pool.shift();if(!id)break;
   next.queue.push({id,arrived:next.entries.length});
   continue;
  }
  // A promoted shift opens with two rank-specific emails and one lower-rank email.
  // The normal callback draw resumes as each of those first emails is handled.
  const eligible=next.pool[0]===EARLY_EXIT_EMAIL||(next.rules>=3&&next.rank>0&&slot<WINDOW)?[]:next.pending.filter(p=>p.after<=next.clock);
  const chance=Math.min(.68,.08+.10*next.misses);
  if(eligible.length&&next.callbacks<3&&unit(next.seed+'|draw|'+slot)<chance){
   const pick=eligible[Math.floor(unit(next.seed+'|pick|'+slot)*eligible.length)];
   next.pending=next.pending.filter(p=>p!==pick);
   next.misses=0;next.callbacks++;
   next.queue.push({id:pick.id,arrived:next.entries.length,prior:pick.prior});
  }else{
   if(eligible.length&&next.callbacks<3)next.misses=Math.min(6,next.misses+1);
   const id=next.pool.shift();if(!id)break;
   next.queue.push({id,arrived:next.entries.length});
  }
 }
 return next;
}
export function newRun(pack,seed,mode='full',carry=null,rank=0){
 const rules=rulesFor(pack.version);
 if(isParade(pack.version)){mode='full';carry=null;rank=0;}
 if(rules<3||mode==='training')rank=0;
 if(!validRank(rank))throw Error('Unknown support rank');
 const accessible=pack.cases.filter(c=>caseRank(c)<=rank);
 const cases=accessible.filter(c=>!c.training&&!c.callback&&!c.event&&!c.story);
 const careerEpisode=fullFast(pack.version)&&mode==='full'?
  carry?.careerEpisode===1?2:rank===0&&(!carry||carry.firstCareer)?1:null:null;
 const openers=new Set(cases.map(c=>c.id));
 const seen=rotatesOpeners(pack.version)?[...new Set((carry?.seen??[]).filter(id=>openers.has(id)))]:[];
 const recency=new Map(seen.map((id,i)=>[id,i]));
 let pool=mode==='training'?[accessible.find(c=>c.training).id]:cases.map(c=>c.id).sort((a,b)=>(recency.get(a)??-1)-(recency.get(b)??-1)||hash(seed+'|'+a)-hash(seed+'|'+b)||a.localeCompare(b));
 if(isParade(pack.version))pool=paradeOpeners.filter(id=>pack.version!==PARADE_ENCORE_VERSION||id!=='parade-credit');
 if(!isParade(pack.version)&&!isFastCareer(pack.version)&&mode==='full'&&rules>=2&&(!carry||carry.trainingCall)&&rank===0){
  const lead=['duke','animatronic-transfer','badge'].filter(id=>pool.includes(id));
  pool=[...lead,...pool.filter(id=>!lead.includes(id))];
 }
 if(mode==='full'&&rank>0){
  const ranks=new Map(cases.map(c=>[c.id,caseRank(c)]));
  const same=pool.filter(id=>ranks.get(id)===rank).slice(0,2),lower=pool.find(id=>ranks.get(id)<rank);
  const lead=[same[0],lower,same[1]];
  pool=[...lead,...pool.filter(id=>!lead.includes(id))];
 }
 let dutyFocus=null;
 if(careerEpisode){
  pool=[...openingFor(pack.version)[careerEpisode-1]];
  if(careerEpisode===2&&rank>0){
   const rankMails=rank===1?['parade-quiet-lap','resort-anniversary-pie']:cases.filter(c=>caseRank(c)===rank).slice(0,2).map(c=>c.id);
   pool.splice(pack.version===DESK_VERSION?3:2,2,...rankMails);
  }
  dutyFocus=careerNames[careerEpisode-1];
 }else if(fullFast(pack.version)){
  // Keep unseen mail first and interleave a seeded park/land cluster with the wider resort.
  // Senior shifts cluster around their own rank where eligible and retain the lower desk.
  const byId=new Map(cases.map(c=>[c.id,c]));
  const unfiled=pool.filter(id=>!recency.has(id));
  const seedPool=unfiled.length>=SHIFT_LENGTH?unfiled:pool;
  const groups=new Map();
  for(const id of seedPool){
   const c=byId.get(id),key=c.park+'|'+c.land;
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(id);
  }
  const viable=[...groups].filter(([,ids])=>ids.length>=4&&(!rank||ids.some(id=>caseRank(byId.get(id))===rank)));
  if(viable.length){
   const [,group]=viable[Math.floor(unit(seed+'|duty')*viable.length)];
   dutyFocus=byId.get(group[0]).land;
   const lead=rank?pool.slice(0,3):[];
   const focus=group.filter(id=>!lead.includes(id)).slice(0,4);
   if(focus.length>=2){
    const rest=pool.filter(id=>!focus.includes(id)&&!lead.includes(id));
    pool=[...lead,focus[0],...rest.splice(0,1),focus[1],...rest.splice(0,1),...focus.slice(2),...rest];
   }
  }
 }
 if(mode==='full'&&carry?.exitNotice&&accessible.some(c=>c.id===EARLY_EXIT_EMAIL))pool.unshift(EARLY_EXIT_EMAIL);
 const known=new Set(accessible.filter(c=>c.callback&&(!isFastCareer(pack.version)||!c.story)).map(c=>c.id));
 return deal({rules,catalog:pack.version,...(careerEpisode?{careerEpisode,handoff:careerEpisode===2?(carry?.careerHandoff??{id:'career-next-none'}):null}:{}),...(dutyFocus?{dutyFocus}:{}),...(rules>=3?{rank}:{}),...(rotatesOpeners(pack.version)?{seen}:{}),...(tracksIntegrity(pack.version)?{integrity:validIntegrity(carry?.integrity)?{...carry.integrity}:{soul:0,retained:0}}:{}),seed,mode,limit:mode==='training'?1:SHIFT_LENGTH,pool,queue:[],entries:[],drafts:{},calls:mode==='training'?1:2+(carry?.trainingCall??0),strikes:0,clock:carry?.clock??0,pending:(carry?.pending??[]).filter(x=>known.has(x.id)),misses:carry?.misses??0,callbacks:0});
}
export function carryFrom(run){
 if(run?.mode==='training'){
  const earned=openMail(run.catalog)&&run.entries.some(e=>e.uncheckedReward);
  if(isFastCareer(run.catalog))return {firstCareer:true,trainingCall:earned?1:0};
  if(earned)return {trainingCall:1,firstCareer:true};
  return null;
 }
 if(run?.mode!=='full')return null;
 const filed=new Set(run.entries.filter(e=>!e.prior).map(e=>e.id));
 const decision=run.careerEpisode===1?run.entries.find(e=>e.id==='career-rain-call'):null;
 const careerHandoff=decision?{
  id:'career-next-'+decision.choiceId,
  prior:{id:decision.id,root:decision.id,subject:decision.subject,choice:decision.choice,reply:decision.reply,status:decision.status}
 }:null;
 return {
  ...(run.careerEpisode?{careerEpisode:run.careerEpisode,careerHandoff}:{}),
  clock:run.clock,misses:run.misses,exitNotice:run.endedEarly===true,integrity:run.integrity,
  pending:[...run.pending,...run.queue.filter(q=>q.prior).map(q=>({id:q.id,prior:q.prior,after:run.clock}))],
  seen:[...(run.seen??[]).filter(id=>!filed.has(id)),...filed]
 };
}
export const finished=r=>r.endedEarly===true||r.entries.length===r.limit||r.strikes>=3;
export function endShift(run){
 if(run?.mode!=='full'||finished(run))throw Error('There’s no active full shift to end.');
 return {...run,endedEarly:true};
}
export function updateDraft(run,id,patch){
 if(!run.queue.some(q=>q.id===id)||finished(run))return run;
 return {...run,drafts:{...run.drafts,[id]:{...draftFor(run,id),...patch}}};
}
// These are authored mismatches: the record contradicts the reason given,
// or it supports a different promise more directly. Magnitudes are stable per
// reply, not rolled again or tied to the player's seed.
const evidenceExceptions=new Map([
 ['animatronic-transfer|deny-cord',-3], // The cord is a prop, not the deciding record.
 ['animatronic-transfer|approve-contract',4], // The signed contract supports a staffed move.
 ['shuttle|photo',-1], // A photo can't stand in for the prepaid breakfast.
 ['monster|key',-1], // Ownership is already verified; retrieval doesn't need the tag.
 ['view|tomorrow',-1] // The record supports a refund, not a promise about tomorrow.
]);
function evidenceFit(c,o,d){
 const override=o.evidenceImpact??evidenceExceptions.get(c.id+'|'+o.id);
 if(override!==undefined)return override;
 if(o.refundAction==='deny'||o.judgment===0)return -4;
 if(o.refundAction==='short')return -2;
 if(o.refundAction==='full')return 2;
 if(o.evidenceReady||o.clueDraft&&d.records.includes(o.clueDraft.record))return 4;
 if(!o.hadClue&&!o.requires?.length)return 1;
 return 1+hash(c.id+'|evidence|'+o.id)%4;
}
export function resolve(pack,run,id,{testFace}={}){
 if(finished(run))throw Error('This shift is already filed.');
 const c=pack.cases.find(x=>x.id===id),d=draftFor(run,id),o=c&&choiceFor(c,d.choice);
 const permission=c&&allowed(run,c,o);
 if(!o||!permission?.ok)throw Error(openMail(run.catalog)?'This reply isn’t available in the current case.':'Verify the required record or choose another reply.');
 const unchecked=!!permission.unchecked,expired=!!(openMail(run.catalog)&&permission.expired);
 const checked=!!permission.checked;
 const rolled=o.target!==null||unchecked;
 const target=unchecked?(o.uncheckedTarget??Math.min(20,(o.target??10)+3)):o.target;
 if(testFace!==undefined&&(!Number.isInteger(testFace)||testFace<1||testFace>20))throw Error('Invalid test roll');
 const face=rolled?(testFace??dieFace(run.seed,id)):null,assisted=rolled&&!unchecked&&d.assist&&run.calls>0;
 const evidenceBonus=checked&&rolled&&face!==1&&face!==20?(hiddenEvidence(run.catalog)?evidenceFit(c,o,d):2):0;
 const total=face+evidenceBonus+(assisted?3:0);
 const tier=face===1?'one':expired?'setback':!rolled?'success':face===20?'twenty':total>=target?'success':!unchecked&&total>=target-2?'partial':'setback';
 const normalized=tier==='one'?'setback':tier==='twenty'?'success':tier;
 const uncheckedMiss=unchecked&&normalized!=='success',uncheckedReward=unchecked&&!uncheckedMiss;
 const warnings=uncheckedMiss?(face===1?2:1):face===1?1:0;
 const didRollClear=face===20&&!expired;
 const refund=tracksIntegrity(run.catalog)?o.refundAction:null;
 const safeguarded=o.target===null&&(o.status==='Handed off'||o.status==='Pending verification');
 const status=refund==='full'||!expired&&(normalized==='success'||safeguarded)?(refund==='full'?'Resolved':refund==='deny'?'Still open':o.status):
  normalized==='partial'?'Partial':'Still open';
 const authored=o.outcomes[tier]??o.outcomes[normalized];
 let line=expired?'Your reply was sent, but the window had already closed. The resort couldn’t honor that offer.':
  authored??(uncheckedMiss&&safeguarded?'The reply was sent and routed for verification. The unverified claim wasn’t accepted.':
   uncheckedMiss?'Your reply went out before the records were checked. The guest is still waiting for a workable answer.':o.outcomes.success);
 if(paradeIsFinal(id)&&!o.sponsorOnly){
  const sponsor=paradeSponsorBeat(run);
  if(sponsor)line+=' '+(sponsor.live?'The approved sponsor line went to the announcer. One usher is still trying to work out who gets the foam crown.':sponsor.end);
 }
 const remedy=o.includesRemedy?'':c.remedy?.text??'';
 const reply=replyFor(c,o,d);
 const solo=face+evidenceBonus>=target?'success':face+evidenceBonus>=target-2?'partial':'setback';
 const assistImpact=assisted&&!expired&&face!==1&&face!==20&&solo!==tier;
 const judgment=run.rules===1?(o.id==='verify'?1:2):o.judgment??(rolled&&o.target>=16&&!(o.evidenceReady||o.clueDraft&&d.records.includes(o.clueDraft.record))?1:o.id==='verify'?1:2);
 const e={id,subject:c.subject,choice:o.label,choiceId:o.id,face,tier,status,line,remedy,assisted,assistImpact,reply,
  ...(openMail(run.catalog)?{unchecked,uncheckedReward,warnings,...(hiddenEvidence(run.catalog)?{}:{evidenceBonus})}:{}),
  ...(isFastCareer(run.catalog)?{supportRank:caseRank(c)}:{}),
  reason:expired?'The reply promised something after its deadline.':uncheckedMiss?(isFastCareer(run.catalog)?'The gamble didn’t land. The other desk couldn’t deliver what you sent.':isParade(run.catalog)?'The rush to get the photo before curtain left the sponsor’s concern unresolved.':'The reply went out without checking the records and came back unresolved.'):o.reason??'',
  prior:run.queue.find(q=>q.id===id)?.prior??null,
  score:{resolution:status==='Resolved'?2:status==='Partial'?1:status==='Handed off'||status==='Pending verification'?null:0,promises:rolled?(normalized==='success'?2:normalized==='partial'?1:0):null,judgment:uncheckedMiss||expired?0:judgment}};
 const pending=run.pending.slice(),follow=expired?(run.catalog===PARADE_ENCORE_VERSION&&id==='parade-curtain'?'parade-sponsor-late':null):o.filedFollow??(unchecked&&o.target===null?o.follow?.success:undefined)??o.follow?.[tier]??o.follow?.[normalized];
 const integrity=run.integrity&&refund&&refund!=='full'?{
  soul:Math.min(1000000000,run.integrity.soul+(refund==='deny'?2:1)),
  retained:Math.min(2000000000,run.integrity.retained+(normalized==='success'?(refund==='deny'?4:1):0))
 }:run.integrity;
 if(integrity&&!cursedUnlocked(run)&&cursedUnlocked({...run,integrity}))e.unlockFinish=true;
 if(integrity&&(run.integrity?.retained??0)<8&&integrity.retained>=8)e.bonusAwarded=true;
 if(follow&&!pending.some(x=>x.id===follow)&&!run.queue.some(x=>x.id===follow)&&!run.entries.some(x=>x.id===follow)){
  pending.push({id:follow,after:run.clock+3,prior:{id,root:run.queue.find(q=>q.id===id)?.prior?.root??id,subject:c.subject,choice:o.label,reply,status}});
 }
 const drafts={...run.drafts};delete drafts[id];
 const next={...run,...(integrity?{integrity}:{}),entries:[...run.entries,e],drafts,queue:run.queue.filter(q=>q.id!==id),clock:run.clock+1,pending,calls:run.calls-Number(assisted)+Number(didRollClear||uncheckedReward),strikes:didRollClear?0:Math.min(3,run.strikes+warnings)};
 return finished(next)?next:deal(next);
}
// The last bus never waits. Missing the optional photo triggers the refund
// and a Publicity callback, not an outstanding guest obligation. Derive this
// from the filed choice so resumes need no save migration or score changes.
export function missedBusPhoto(entry){
 return entry?.id==='desk-last-bus'&&entry.choiceId==='king'&&entry.status!=='Resolved'&&
  ['partial','setback','one'].includes(entry.tier);
}
export const guestResolved=entry=>entry.status==='Resolved'||missedBusPhoto(entry);
export const outcomeLabel=entry=>missedBusPhoto(entry)?'Refund complete · Photo recovery missed':
 entry.id==='desk-empty-lane'?(entry.status==='Resolved'?'Publicity follow-up filed':'Publicity still reviewing'):entry.status;

export function review(run){
 const sums={resolution:[0,0],promises:[0,0],judgment:[0,0]};
 for(const e of run.entries)for(const k of Object.keys(sums))if(e.score[k]!==null){sums[k][0]+=e.score[k];sums[k][1]+=2;}
 const [earned,max]=Object.values(sums).reduce(([a,b],[x,y])=>[a+x,b+y],[0,0]),ratio=max?earned/max:0;
 const rank=run.rules>=3?run.rank:0;
 const passed=ratio>=.75&&sums.judgment[0]>=.75*sums.judgment[1];
 const grade=run.endedEarly?'Clocked out early':run.strikes>=3?'Shift ended early':passed?(rank?'Strong shift':'Probation passed'):ratio>=.55?(rank?'Keep practicing':'Probation extended'):'More shadowing needed';
 const nextRank=isParade(run.catalog)?rank:run.endedEarly?Math.max(0,rank-1):run.mode==='full'&&finished(run)&&run.strikes<3&&passed?Math.min(rank+1,SUPPORT_RANKS.length-1):rank;
 const latest=new Map();for(const e of run.entries)latest.set(e.prior?.root??e.prior?.id??e.id,e);
 const unresolved=[...latest.values()].filter(e=>e.id!=='desk-empty-lane'&&!guestResolved(e));
 const busPhotoMiss=run.entries.some(missedBusPhoto);
 const publicityOpen=[...latest.values()].some(e=>e.id==='desk-empty-lane'&&e.status!=='Resolved')||
  run.pending.some(q=>q.id==='desk-empty-lane')||run.queue.some(q=>q.id==='desk-empty-lane');
 const defining=run.entries.find(e=>e.id==='career-rain-call')??run.entries.find(e=>e.id.startsWith('career-next-'));
 const rankWin=isFastCareer(run.catalog)&&run.rank>0?run.entries.find(e=>e.supportRank===run.rank&&e.status==='Resolved'&&e.score.judgment===2):null;
 const win=(defining?.status==='Resolved'&&defining.score.judgment===2?defining:null)??rankWin??run.entries.find(e=>e.status==='Resolved'&&e.score.judgment===2)??run.entries.find(e=>e.status==='Handed off'&&e.score.judgment===2);
 const miss=run.entries.find(e=>e.score.judgment===0)??run.entries.find(e=>e.score.judgment===1)??run.entries.find(e=>e.score.promises===0);
 const [judged,judgmentMax]=sums.judgment;
 const reason=run.endedEarly?'You ended the shift before the inbox was clear.':run.strikes>=3?'Three uncleared warnings ended the shift.':passed?'You kept enough guest commitments and made sound judgment calls.':
  judgmentMax&&judged/judgmentMax<.75?'Judgment held this review back. Make fewer promises until you know which department can deliver them.':
  'Too many plans ended without a confirmed next step. Try a reply the resort can deliver before the guest leaves.';
 return {grade,rank,nextRank,sums,unresolved,win,miss,reason,defining,busPhotoMiss,publicityOpen,pending:run.pending.length+(run.strikes>=3||run.endedEarly?run.queue.filter(q=>q.prior).length:0)};
}
export function decodeSave(raw,pack){
 const s=JSON.parse(raw);
 if(s?.schema!==1||!['welcome','run','review'].includes(s.screen))throw Error('Unrecognized save');
 if(s.screen==='welcome'&&s.run===null)return s;
 const r=s.run,rules=rulesFor(pack.version);
 const rank=rules>=3?r?.rank:0;
 const ids=new Set(pack.cases.filter(c=>caseRank(c)<=rank&&(!isParade(pack.version)||c.id.startsWith('parade-'))).map(c=>c.id));
 if(!r||!validRank(rank)||(r.mode==='training'&&rank!==0)||r.rules!==rules||r.catalog!==pack.version||!['training','full'].includes(r.mode)||typeof r.seed!=='string'||
  r.limit!==(r.mode==='training'?1:SHIFT_LENGTH)||!Array.isArray(r.entries)||r.entries.length>r.limit||
  !r.entries.every(e=>ids.has(e.id)&&typeof e.line==='string'&&typeof e.choice==='string'&&typeof e.subject==='string'&&e.score&&
   ['resolution','promises','judgment'].every(k=>[null,0,1,2].includes(e.score[k]))&&[null,...Array.from({length:20},(_,i)=>i+1)].includes(e.face)&&statuses.includes(e.status))||!Array.isArray(r.queue)||r.queue.length>WINDOW||
  !r.queue.every(q=>ids.has(q.id))||!Array.isArray(r.pool)||!r.pool.every(id=>ids.has(id))||
  !Array.isArray(r.pending)||!r.pending.every(q=>ids.has(q.id)&&Number.isInteger(q.after))||!r.drafts||typeof r.drafts!=='object'||Array.isArray(r.drafts)||!Object.entries(r.drafts).every(([id,d])=>ids.has(id)&&d&&Array.isArray(d.records)&&d.records.every(x=>typeof x==='string'))||!Number.isInteger(r.clock)||!Number.isInteger(r.calls)||!Number.isInteger(r.strikes)||
  (r.careerEpisode!==undefined&&(!fullFast(pack.version)||![1,2].includes(r.careerEpisode)))||
  (r.handoff!=null&&(r.careerEpisode!==2||!['career-next-none','career-next-ballroom','career-next-shuttle','career-next-cancel'].includes(r.handoff.id)))||
  (r.endedEarly!==undefined&&(typeof r.endedEarly!=='boolean'||(r.endedEarly&&(r.mode!=='full'||r.entries.length>=r.limit||r.strikes>=3))))||
  (tracksIntegrity(r.catalog)&&!validIntegrity(r.integrity))||
  (rotatesOpeners(r.catalog)&&(!Array.isArray(r.seen)||new Set(r.seen).size!==r.seen.length||!r.seen.every(id=>ids.has(id))))||
  (s.screen==='review'&&!finished(r))||r.entries.length+r.queue.length>r.limit||new Set([...r.entries,...r.queue].map(x=>x.id)).size!==r.entries.length+r.queue.length)throw Error('Save needs its original game or catalog version');
 return s;
}
