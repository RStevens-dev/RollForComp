import {DESK_VERSION,DESK_TRAINING_VERSION,FAST_CAREER_VERSION,FAST_TRAINING_VERSION,validateCatalog} from './engine.mjs?v=14';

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
// The first department's action tees up the choice; the outcome pays it off.
const guidedEdits={
 'wet-credits':[
  'The booth tried a second copy. The souvenir printer was still pulling names from the effects caption.',
  'The purchased order has the verified names; use them only on that order.',
  {refund:['Ticketing sends the refund, but the kiosk emails a pickup reminder for the print they just returned.','The refund goes through. The receipt lists the payee as SPLASH; Ticketing owes Viv a plain receipt.','The refund goes through. The queue display calls SPLASH to collect it, and three families stand up.']}
 ],
 'umbrella-rollcall':[
  'Dispatch scanned the lost umbrellas with the group tickets. The driver closed boarding when the counter said full.',
  'The lead needs to verify actual seats before anyone boards.',
  {wait:['Dispatch finds seats on the next shuttle. The sign still shows Dennis as a party of one.','The first bus leaves at verified capacity. The second bus is confirmed, but the booking still shows the lost-property count.','The lead stops the boarding call after it pages a mop. The family gets a verified seat on the next departure.']}
 ],
 'gen-noisy-teacup':[
  'Retail authorized a plain replacement. Returns asked for the singing cup’s show-asset tag.',
  'A sound-base model went into a plain porcelain box. Plain cups are in stock; a technician can test the detachable insert.',
  {'reply-1':['The plain cup is ready. Returns still wants a tag number from a product they sold as porcelain.','The plain cup is behind the counter. Returns won’t close the exchange: the singing one is still booked for the 8:15.','Returns pages a stage manager to sign for one teacup. The technician asks if the saucer is coming with it.']}
 ],
 'towel-dragon':[
  'Housekeeping confirmed the dragon was for this room. Its runner picked up the key sleeve from a different job.',
  'Security owns the private pickup. Nobody should share the name on the sleeve.',
  {swap:['Security has the pickup; the guest can leave the sleeve untouched. Housekeeping has separately confirmed the dragon can stay.','The runner goes to the room on the towel order, not the Security pickup. Security calls Dana privately to arrange collection.','Housekeeping wheels up a replacement dragon. Security collects the sleeve privately and leaves both dragons out of the report.']}
 ],
 'gen-wet-photo-envelope':[
  'Hotel Desk offered to reorder the whole package. Photo Desk found the one frame on the paper receipt.',
  'The main shop has fresh sleeves; hotel pickup depends on making the courier cutoff.',
  {'reply-1':['The print is dry and in the right sleeve. The old package order is still sending pickup texts.','Photo Desk reprints the right frame; Hotel Desk sends a second pickup notice for pictures the family already has.','The main shop pulls the correct image. The live reorder prints every other frame before someone finds the cancel button.']}
 ],
 'gen-pancake-mayor':[
  'Dining counted the votes. Kitchen plated the winner with the rest of Table Six’s breakfast.',
  'Table Six won. The host can print a mock certificate; Kitchen can stamp a spare card if it has a tray left.',
  {'reply-1':['The host confirms Table Six won. The printer still has the birthday banner template loaded.','The certificate says TABLE SIX, but the host’s pickup slip says TABLES SIX THROUGH NINE. The candidates have formed a coalition.','The host uses the birthday template. Table Six is now on record as having turned pancake.']}
 ],
 postcard:[
  'The mail room marked the cards “test stock.” Guest Relations still got a stack of replies asking where to pay.',
  'The reverse is a test invoice, and the ledger has no charge. Don’t ask for payment details.',
  {clear:['The guest hears they owe nothing. The mail room still needs to stop the same back from printing tomorrow.','The guest’s account is clear. The mail room’s correction prints on the same invoice back, so Len sends plain text.','Nobody owes a cent. The souvenir shop nearly mails the correction with a payment envelope; Len pulls it from the tray.']}
 ],
 'gen-pennant-ink':[
  'The booth fixed the spelling on the pickup slip. The letterer’s work order still says DENTAL.',
  'There’s one same-color blank. A gold edge takes twenty minutes if the letterer is still on shift.',
  {'reply-1':['DENISE is lettered correctly, but the pickup slip is still clipped to the wrong flag.','The dry pennant says DENISE. The old slip still calls DENTAL over the pickup speaker, and the bus is loading.','The booth reads from the old order and announces “last call for Dental.” Denise waves the corrected flag to claim it.']}
 ],
 'castle-echo':[
  'Audio muted the alcove, but the souvenir kiosk was still listening to the kettle-corn speaker.',
  'The private clip is in the verified order; any replacement must be delivered privately.',
  {quiet:['The relay is isolated. Audio found the right order but hasn’t confirmed the final cut.','Audio owns the private delivery. The first export opens with “extra butter,” so it never leaves the desk.','Audio stops the export when the first name in the file is Kettle Corn. No recording goes back to the public speakers.']}
 ],
 'souvenir-migration':[
  'Retail picked the wind-up display model. The vow coordinator moved it twice before it reached the aisle again.',
  'The coordinator can check stock for the still keepsake; the ceremony booking doesn’t change.',
  {corral:['The display duck is back behind the counter. Retail can’t confirm the still one until the stockroom checks its display bin.','The still duck won’t arrive before the vows. The coordinator clears the aisle and leaves its place card at the gift desk for pickup.','The new basket arrives without a keepsake. The coordinator hands back a place card reading DUCK, NOT ATTENDING.']}
 ],
 'soundstage-bread':[
  'Props sent a runner to retrieve the show loaf. The host’s giveaway sheet still said “hand the child the bread.”',
  'The carved baguette is not food. The stocked blue-ribbon wooden souvenir is separate and optional.',
  {lead:['Props collects the non-edible loaf. The souvenir counter still needs to confirm which ribbon is in stock.','Props gets the loaf back. The runner’s return slip goes out as the guest pickup notice. It tells the family to report to the prop cage.','Props keeps both loaves out of food service. The runner submits a missing-prop form under “one bread, dramatic.”']}
 ]
};

function guidedCase(c){
 const edit=guidedEdits[c.id];
 if(!edit)return c;
 const [referral,fact,replies]=edit;
 return {...c,referral,referralDetail:'authored',fastFacts:[fact],
  choices:c.choices.map(o=>{
   const lines=replies[o.id];
   return lines?{...o,outcomes:{...o.outcomes,partial:lines[0],setback:lines[1],one:lines[2]}}:o;
  })};
}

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
  cases:[...base.cases.map(c=>guidedEdits[c.id]?guidedCase(c):withReferral(c)),...flagship]});
}
