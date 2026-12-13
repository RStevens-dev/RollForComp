import {DESK_VERSION,DESK_TRAINING_VERSION,FAST_CAREER_VERSION,FAST_TRAINING_VERSION,validateCatalog} from './engine.mjs?v=13';

const roles=[
 [/receipt|payment|refund|charge|ticket|upgrade|wristband/i,'Ticketing'],
 [/bus|shuttle|parking|garage|tram|last run/i,'Transport'],
 [/breakfast|pie|meal|lunch|toast|menu|diet|cake/i,'Dining'],
 [/crown|parade|performer|character|costume|mascot/i,'Entertainment'],
 [/photo|caption|film|video|promo|ad(vert|vertisement)|sponsor/i,'Publicity'],
 [/queue|seat|ride|coaster|boat|locker|platform/i,'Operations']
];
const authored={
 shuttle:'Hotel Dispatch sent the family to Backlot; Dining still expects them at EverAfter.',
 'early-exit-error':'People Ops already clocked Terry out; the form sent itself to Guest Relations.',
 'career-rain-call':'Entertainment canceled the outdoor show; Ticketing already approved the viewing refunds.',
 'career-sock-desk':'Dining opened the emergency stock. The Gift Shop hasn’t had its say.',
 'career-fog':'Ride Ops moved the dock line; guests were thanked for enjoying the “effect.”',
 'career-ballroom-loop':'Banquets got the indoor parade notice and put the queen on the wedding run sheet.',
 'career-shuttle-loop':'Dispatch tried the covered route; a driver thought applause meant one more lap.',
 'career-cancel-loop':'Publicity tried to cancel the app card; the app turned the cancellation into a show.',
 'career-next-ballroom':'Banquets sent the family the regular wedding package. The aunt sent it back.',
 'career-next-shuttle':'Dispatch confirmed 10:15 is a regular shuttle; the guest was also sent yesterday’s video.',
 'career-next-cancel':'Photo Desk tried to attach a show code. There was no show to code.',
 'career-next-none':'The app team left the old parade entry open while it waited for a decision.',
 'career-corporate':'Marketing pitched a surprise performer; Legal sent back the forecast.',
 'career-receipt':'Billing made the refund. The receipt software added the weather as a purchase.',
 'animatronic-transfer':'Props offered a staffed transfer. EverAfter heard “just plug him in.”',
 'storybook-livestream-overlap':'Events reserved the courtyard; Publicity put the same courtyard on the call sheet.'
};
const previousAction=/\b(already|billed|booked|called|canceled|changed|charged|confirmed|emailed|gave|logged|moved|paid|pinned|posted|printed|promised|published|quoted|refunded|replied|sent|sold|switched|told|was (?:put|sent|printed|offered))\b/i;
function withReferral(c){
 if(authored[c.id])return {...c,referral:authored[c.id],referralDetail:'authored'};
 const found=c.fastFacts?.find(f=>f.split(/\s+/).length<=25&&previousAction.test(f));
 // Promote a concise, concrete first-pass fact to the handoff line. Do not
 // repeat it in the body or invent a second promise if source mail is thin.
 if(found)return {...c,referral:found,referralDetail:'record',fastFacts:c.fastFacts.filter(f=>f!==found)};
 // A source check is still a concrete first action. On older mail where no
 // reply is preserved, use the intake finding instead of inventing one.
 const intakeFinding=c.fastFacts?.find(f=>f.split(/\s+/).length<=32);
 if(intakeFinding)return {...c,referral:intakeFinding,referralDetail:'finding',fastFacts:c.fastFacts.filter(f=>f!==intakeFinding)};
 return {...c,referral:how(c),referralDetail:previousAction.test(c.body)?'body':'intake'};
}
const how=(c)=>{
 const label=roles.find(([pattern])=>pattern.test(c.subject))?.[1]??'Guest Relations';
 // Older mail keeps the actual preceding facts in the message. This line
 // identifies the routing history without fabricating a second guest quote.
 if(c.callback)return label+' forwarded the follow-up rather than reopening the first request.';
 return label==='Guest Relations'?'Intake took the first pass and forwarded the unresolved request.':
  label+' took the first pass; Intake sent the unresolved request to you.';
};
export function exceptionDeskCatalog(base,flagship=[],training=false){
 if(base.version!==(training?FAST_TRAINING_VERSION:FAST_CAREER_VERSION))throw Error('The Exception Desk requires the fast-career source');
 if(!training&&flagship.length!==24)throw Error('The Exception Desk is missing flagship mail');
 return validateCatalog({...base,version:training?DESK_TRAINING_VERSION:DESK_VERSION,
  cases:[...base.cases.map(withReferral),...flagship]});
}
