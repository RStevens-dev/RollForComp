import {hash,validateCatalog} from './engine.mjs?v=6';

export const RISK_CATALOG_VERSION='wonderland-v5';
// Reviewed against the payment, booking, or ticketing evidence in the source email.
// The value is the existing authorized reply. No denial option appears on offers,
// unsent fees, goodwill gestures, or safety/privacy escalations.
const VERIFIED_REFUNDS=Object.freeze({
 view:'refund',redcarpet:'refund',
 'lantern-double-charge':'first','reverse-heist-caption':'first','executive-fog-comp':'first',
 'gen-wrong-firework-color':'reply-1','gen-deck-rain-voucher':'reply-1',
 't2-marquee-literal':'route1','t2-fog-fish':'route1','t2-pond-adoption':'route1',
 't2-bench-bill':'route1','t2-stunt-audio':'route1','t2-table-dragon':'route1',
 't2-mosquito-band':'route1','t2-captain-leave':'route1','t2-tram-music-lost':'route1',
 't2-workshop-lights':'route1','t2-marsh-ferry-banner':'route1',
 'exec-resort-tenant-wristbands':'reply-1'
});
const MUST_VERIFY=new Set(['duke','duke-return','monster','monster-return','pirate-coatroom','cloud-parcel',
 'locker-key-actor','gen-tomorrow-locker','t2-allergy-menu','t2-wheelchair-promise','exec-private-seating-map',
 'exec-bus-signed-reserve','exec-costume-deposit-fraud','executive-fog-loop','storybook-livestream-overlap']);
const REQUIRED_FIX=/\b(refund|reverse|reimburse|return|remove|void|waive|credit|correct|clear|protect|keep|block|withhold|revoke|route|notify|report|hold|refer)\b/i;
const NONDISCRETIONARY=/\b(duplicate charge|owed refund|original payment method|verified refund|paid difference|incorrect charge|mistaken charge|improper charge|false charge|unused fee|wrong charge|already authorized|signed clearance|signed agreement|do not disclose|allergy report|safety supervisor|privacy team)\b/i;
const groups={
 billing:{
  test:/refund|billing|invoice|charge|price|amount|receipt|voucher|ledger/i,target:8,
  detail:'The accounting action stands. Roll for whether that closes the complaint.',
  partial:['They accept the correction but want a receipt that identifies the changed line.','Accounting makes the adjustment. The guest wants a second statement before closing the thread.','The adjustment is noted, but one entry on the original receipt still needs explaining.'],
  setback:['The accounting action stands. The guest disputes the rest of the bill, so the case stays open.','The adjustment stands; the guest asks a supervisor to reconcile the complete receipt.','The accounting action went through, but the explanation didn’t settle which purchase the guest is disputing.']
 },
 routing:{
  test:/hold|route|handoff|assign|refer|escalate|dispatch|supervisor|notify/i,target:10,
  detail:'The handoff goes through. Roll for whether the next desk picks it up in time.',
  partial:['The message reaches the right desk but misses its first reply window.','The receiving desk takes ownership. It still needs to set a time with the guest.','The next team acknowledges the handoff, but no one has put their name on the reply yet.'],
  setback:['The handoff is logged. The receiving desk sends the guest back to your queue.','The right team received it, then went off shift without assigning an owner.','Your referral stands. The guest has two names and no confirmed callback time.']
 },
 records:{
  test:/correct|proof|sign|map|match|record|version|copy|confirm|clarif|verify|archive/i,target:9,
  detail:'Your correction or clarification stands. Roll for whether the other copy stays fixed.',
  partial:['The new information gets through. An older copy is still in circulation.','They accept the correction but need one more department to update its copy.','The main record is right; the guest is still holding a different version.'],
  setback:['Your correction stands, but the guest was handed the old version again.','The corrected copy is on file. Someone reopened the case using the stale one.','The reply is accurate. It didn’t reach the desk that gave the guest the wrong information.']
 },
 service:{
  test:/replace|swap|pick up|offer|move|reserve|book|seat|deliver|send|reissue/i,target:10,
  detail:'The offer goes out. Roll for whether it meets the guest’s needs.',
  partial:['The guest can use part of the offer but still needs a different time or place.','The offer helps. The guest asks about the part of the original booking it doesn’t cover.','A replacement is available, but it takes an extra visit the guest wasn’t planning.'],
  setback:['The offer is on record, but it doesn’t work with the guest’s remaining visit.','The guest declines the alternative and asks you to address the original complaint.','The offer goes out. The next email makes clear it solves a different problem than the guest has.']
 },
 reply:{
  test:/$^/,target:9,
  detail:'Your reply goes out. Roll for whether the guest considers the issue settled.',
  partial:['They accept part of the answer and leave one question open.','The reply buys some time. The guest still wants a confirmed next step.','They acknowledge the answer but aren’t ready to close the complaint.'],
  setback:['The reply goes out, but the guest asks for a named owner and brings the issue back.','Your reply is on file. The guest replies all with the one question still unanswered.','The guest doesn’t accept this as the end of the thread. It stays on the desk.']
 }
};
function tuneReply(c,o){
 const group=Object.values(groups).find(item=>item.test.test(o.label))??groups.reply;
 const slot=hash(c.id+'|'+o.id)%group.partial.length;
 return {
  ...o,target:group.target,closeCheck:true,riskNote:group.detail,
  ...(o.follow?.success?{filedFollow:o.follow.success}:{}),
  outcomes:{...o.outcomes,partial:group.partial[slot],setback:group.setback[slot],
   one:'June flags the unresolved thread before the next guest can reopen it. '+group.setback[slot],
   twenty:o.outcomes.success}
 };
}
function refundChoices(c,authorized){
 const requires=[...new Set([...authorized.requires,...(c.remedy?[c.remedy.record]:[])])];
 const full={
  ...authorized,requires,label:'Pay the refund in full',detail:'The refund is guaranteed. Roll to see how Finance scores it in your review.',
  draft:authorized.draft+' I’m issuing the full verified refund, including tax.',
  target:8,status:'Resolved',judgment:2,refundAction:'full',includesRemedy:true,
  ...(authorized.follow?.success?{filedFollow:authorized.follow.success}:{}),
  outcomes:{success:authorized.outcomes.success,
   partial:'The full refund goes through. Finance marks the case for a review-room question about the margin.',
   setback:'The full refund goes through. Finance scores the decision against you for not retaining the charge.',
   one:'The guest gets the full refund. Finance flags your name on its “avoidable refunds” slide.',
   twenty:'The guest gets the full refund. Their thank-you reaches June before Finance can complain.'}
 };
 const short={
  id:'refund-minus-tax',label:'Pay the refund minus tax',detail:'Unwritten policy. Roll to see whether the guest spots the missing tax.',
  draft:'We’re returning the price before tax. The tax portion is not included in this refund.',
  target:12,status:'Partial',judgment:1,requires,includesRemedy:true,refundAction:'short',
  outcomes:{
   success:'The pretax amount is returned. The missing tax goes unnoticed for now.',
   partial:'The guest checks the receipt. Billing pays the remaining tax and leaves the dispute on file.',
   setback:'The guest spots the missing tax immediately. June gets the rest refunded.',
   one:'The guest sends back the line you left out, circled three times. June refunds the tax.',
   twenty:'The guest files the first receipt without doing the math. Finance quietly counts the tax as retained.'
  }
 };
 const deny={
  id:'deny-verified-refund',label:'Deny the refund',detail:'The resort keeps the most if it works. Roll to see if the denial holds.',
  draft:'We’re not issuing a refund for this charge. The original payment will remain on the booking.',
  target:15,status:'Still open',judgment:0,requires,includesRemedy:true,refundAction:'deny',
  outcomes:{
   success:'The denial stands. The resort keeps the charge. The guest’s complaint is not resolved.',
   partial:'Billing puts the charge on hold, then reverses it after a second look.',
   setback:'The guest disputes the denial. June issues the owed refund and leaves the complaint open.',
   one:'The denial reappears in the morning audit under “Examples.” June issues the owed refund.',
   twenty:'Finance leaves the charge on the books and calls it a retention win. The guest is still owed an answer.'
  }
 };
 return [full,short,deny];
}
export function rebalanceCatalog(base){
 if(base.version!=='wonderland-v4')throw Error('Reply balance requires the original v4 email bank.');
 const cases=base.cases.map(c=>{
  const eligibleId=Object.hasOwn(VERIFIED_REFUNDS,c.id)?VERIFIED_REFUNDS[c.id]:null;
  const protectedCase=c.training||c.event||c.kind==='verification'||c.kind==='escalation'||MUST_VERIFY.has(c.id);
  const explicitRefund=c.choices.find(o=>o.id===eligibleId&&o.target===null);
  if(eligibleId&&(!explicitRefund||!explicitRefund.requires.length||c.choices.length>2||protectedCase))throw Error('Missing the guaranteed path for '+c.id);
  const choices=c.choices.flatMap(o=>{
   if(o===explicitRefund)return refundChoices(c,o);
   if(o.target!==null||protectedCase||c.remedy||
      REQUIRED_FIX.test(o.label)&&NONDISCRETIONARY.test(o.label+' '+o.draft))return [o];
   return [tuneReply(c,o)];
  });
  return {...c,choices};
 });
 return validateCatalog({...base,version:RISK_CATALOG_VERSION,cases});
}
