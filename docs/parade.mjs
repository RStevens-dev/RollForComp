import {PARADE_VERSION, PARADE_ENCORE_VERSION, validateCatalog} from './engine.mjs?v=11';

const reply=(id,label,draft,target,evidenceImpact,judgment,success,partial,setback,extra={})=>({
 id,label,detail:draft,draft,target,evidenceImpact,judgment,status:'Resolved',outcomes:{success,partial,setback},...extra
});
const backlot='backlot', kingdom='everafter', caseFile=(id,park,land,sender,subject,body,choices,extra={})=>({
 id:'parade-'+id,park,land,sender,subject,body,records:[],choices,...extra
});
const follow=(arrived,missed)=>({follow:{success:'parade-'+arrived,twenty:'parade-'+arrived,partial:'parade-'+missed,setback:'parade-'+missed,one:'parade-'+missed}});
const cases=[
 caseFile('gus',backlot,'Stunt Harbor','Ada Marsh · Props','Can someone tell Gus which parade he’s in?',
  'EverAfter wants our animatronic king for its finale. The gold cord is for show; the actual transfer needs his operator, who can meet the cart at 4:40. Gus is already waving at the freight elevator.',
  [reply('staff','Approve a staffed transfer','Send Gus to the castle only with the Backlot operator. Hold him at the freight elevator until 4:40.',11,4,2,
   'Ada and the operator deliver Gus to his mark. He practices waving with nobody in front of him for the first time all day.','The operator gets Gus through the gate after the rehearsal moves on. He has a stage mark and no cue.','The freight crew clocks off at 4:39. Gus waves at the only thing still moving: the parking shuttle.',follow('castle','curb')),
   reply('cord','Deny transfer due to length of cord','The gold cord is too short for the transfer. Please leave Gus at Backlot.',12,-3,1,
   'Props files your denial. EverAfter starts setting up its human understudy.','The denial gets to Props, but not the freight cart. Gus is last seen heading for an exit with a rope around his ankle.','Someone measures the cord, writes “irrelevant” on your email, and sends Gus out through employee parking.',follow('understudy','curb')),
   reply('wave','Offer a Backlot-only farewell wave','Keep Gus on the Backlot loading mark with his operator. Offer EverAfter a live farewell feed, not a physical transfer.',10,2,2,
   'Backlot puts Gus on the feed. The castle has thirty seconds to figure out how to introduce a king on a television.','The feed works, but the castle booth is still labeling the input Karaoke 2.','A rehearsal close-up of Gus bookmarks itself in the castle control room under “Lost Children.”',follow('screen','curb'))]),
 caseFile('curtain',kingdom,'Crown Square','Cam Ortiz · Show Control','I have a backup throne and eleven seconds',
  'Regal Pretzels wants a photo before curtain. The blue platform is ready now, but its backdrop says PLATINUM PUDDING. The north alcove is sponsor-neutral, if you can move everyone in time.',
  [reply('alcove','Move the photo to the north alcove','Take the sponsor portrait in the north alcove. Use the neutral cloth and don’t delay the curtain.',10,3,2,
   'A decorator pulls the cloth tight just before the shutter. The sponsor calls it tasteful. The decorator calls it a bedsheet.','The sponsor gets a clean portrait after curtain. The printed program still says “live opening photo.”','The alcove portrait is unusable: a rogue Pretzel mascot stands directly behind the sponsor, giving them a second head.'),
   reply('blue','Risk the blue backdrop for a photo before curtain','Proceed with the blue platform photo. Frame tight so the edge of the backdrop stays out of shot.',14,-2,2,
   'Cam catches the opening cue and frames out the old sponsor. The guest gets the only portrait with the curtain still shut.','The crop works digitally; the printed photo keeps one ominous letter P.','The wide shot lands on the resort feed with PLATINUM PUDDING directly over the Pretzel chairman’s head.',{uncheckedTarget:11,expires:true})],{deadline:2,deadlineLabel:'The opening photo window closes'}),
 caseFile('crown',kingdom,'Bramblecourt','Nancy Jarvis','The borrowed crown is on the breakfast bill',
  'Dining charged us $12 to recover my daughter’s crown. It says Cereal Stars on the inside. A manager already approved a full reversal, and our bus leaves in an hour.',
  [reply('full','Reverse the fee in full','I’m reversing the regalia fee to your original card. Your daughter’s crown is hers to keep.',8,3,2,
   'Nancy forwards your note to her daughter, who signs it Queen of Cereal Stars.','The fee is reversed. Nancy wants a receipt that doesn’t call her daughter the “returning debtor.”','The full fee is reversed. Finance puts your name on its morning slide about “unretained royal revenue.”',{refundAction:'full',includesRemedy:true,outcomes:{success:'Nancy forwards your note to her daughter, who signs it Queen of Cereal Stars.',partial:'The fee is reversed. Nancy wants a receipt that doesn’t call her daughter the “returning debtor.”',setback:'The full fee is reversed. Finance puts your name on its morning slide about “unretained royal revenue.”',one:'Your full reversal stands. Finance has decided to classify cardboard as a luxury asset.'}}),
   reply('short','Reverse everything but the tax','I’m reversing the fee before tax. The original tax line will remain.',12,-2,1,
   'The family catches their bus without checking the second line. Finance calls the remaining coins a win.','Nancy circles the tax and Billing reverses it before the bus leaves.','Nancy reads the tax line aloud to the entire bus. Billing reverses it and invites you to the next receipt workshop.',{refundAction:'short',includesRemedy:true,status:'Partial'}),
   reply('deny','Deny the reversal','The regalia fee is staying on the booking.',15,-4,0,
   'Finance keeps the fee for now. The family saves the receipt.','The moderator pulls the fee back during audit. The crown is entered into evidence as a cereal box.','June refunds the fee after the family uploads a copy of the crown’s nutrition information.',{refundAction:'deny',includesRemedy:true,status:'Still open'})]),
 caseFile('drum',backlot,'Premiere Boulevard','Basil Flint · Parade Band','Please do not put the drum on a shuttle seat',
  'Our drum has its own shuttle ticket. A child is standing because apparently the drum outranks him. The Loading 2 cart can take it, and we only need it for the finale.',
  [reply('cart','Release the seat and send the drum by cart','Seat the child. Send the drum from Loading 2 and start the band without it.',9,3,2,
   'The child gets a seat. The drum arrives one beat before its entrance.', 'The kid sits down; the finale gets its first-ever cardboard-box solo.', 'Loading 2 sends the drum to a wedding. The wedding keeps perfect time.'),
   reply('drop','Cut the drum from the performance','Seat the child and drop the drum from the set. Collect it from dispatch after curtain.',8,2,2,
   'The band ends on a snare roll that sounds deliberate enough to get applause.','The drumline leader sends a strongly worded six-count rest.','The conductor still cues the absent drum. Two hundred guests think the gap is a moment of silence.')]),
 caseFile('sign',kingdom,'The Faraway Isles','Deb Romero · Wayfinding','Your sign is sending strollers to the pirate payroll window',
  'The freshly printed arrow sent twelve strollers to Pirate Payroll. The original aqua arrow is correct and the actual stroller lane is clear. Three captains are insisting this is immersive.',
  [reply('swap','Replace the wrong arrow at the first junction','Post the original aqua arrow at the first junction and have a greeter redirect the guests already at Payroll.',9,4,2,
   'All twelve strollers reach the right place. Payroll reports its quietest period in recorded history.','A greeter clears the hallway but one pirate takes the aqua path to clock in.','The new sign points correctly; another department installs the old one directly underneath it.'),
   reply('wait','Wait until after the parade to avoid changing signs twice','Keep the signs as they are for now and send a greeter to explain the route.',12,-2,1,
   'The greeter walks the crowd over before another stroller arrives.','The greeter can see the correct path but cannot convince anyone to go against the arrow.','A toddler clocks in at Payroll. The pirate approves the timesheet for eight hours at “captain.”')]),
 caseFile('hood',backlot,'The Midnight Lot','Marnie Bishop','Your costume hood is in my family photo',
  'A hooded character photobombed our family. Frame 08 is clean if you overlook Grandpa waving at the hood. Otherwise, the crew can squeeze in a 5:15 retake.',
  [reply('frame','Send the clean contact-sheet frame now','I can send frame 08 today. Your grandfather is mid-wave, but nobody is behind you.',8,3,2,
   'The family picks frame 08. Grandpa asks for two copies because he never looks that friendly.', 'They like the frame but ask if the clean portrait can replace their printed package.', 'The album system treats every frame containing a wave as an animated GIF. Grandpa won’t stop.'),
   reply('redo','Ask the crew for a last portrait','I’ll ask the crew for the 5:15 retake and confirm before you walk back.',12,3,2,
   'The crew takes a new photo. The hooded character brings a reflector and stays out of frame.','The photo works, but the hood shows up neatly folded on the empty prop chair.','The crew resets early. The family arrives to find six spare ceremonial hoods and no camera.')]),
 caseFile('caption',backlot,'Creature Coast','Phil Teague · Captions','The subtitle says “applause for the sinkhole”',
  'The caption says “applause for the sinkhole.” The approved line says “ship’s hull,” and the main video and vertical clip have separate caption tracks. Nobody tell Marketing the sinkhole has fans.',
  [reply('both','Correct both caption tracks','Replace the line on the main video and the vertical clip. Use the approved transcript.',10,4,2,
   'The correction is live on both clips. Nobody gets to claim the sinkhole as a cast member.', 'The long clip is fixed; the vertical version still has a cached caption.', 'Marketing republishes the wrong captions with background music labeled “overture for the sinkhole.”'),
   reply('post','Post a clarification without replacing captions','Post a note under both clips saying the line was about the ship’s hull.',11,-2,1,
   'Both posts pin the clarification and the editing team fixes the originals at close.','The note is up, but only people who open comments will see it.','The clarification is clipped without context. The park is now denying a sinkhole nobody had heard of.')]),
 caseFile('ferry',kingdom,'Lantern Marsh','Lena Harrow','The swan won’t move and my dad can’t stand in the heat',
  'The swan ferry stalled, and my dad needs a place to sit in the shade. Dock host Morgan says the bench at the lantern shop is free; Dispatch hasn’t given the cart a time.',
  [reply('seat','Get them to shade and name the dock host','Please take the shaded bench by the lantern shop. Morgan will meet you there and confirm the cart when Dispatch assigns it.',8,4,2,
   'Morgan meets the family at the bench and calls the cart from there. The family is no longer waiting in the sun.','Morgan seats the family. Dispatch still needs to confirm the ride to the gate.','Morgan gets the family to shade. The cart never comes; June calls Dispatch herself and keeps the case open.'),
   reply('cart','Confirm shade and ask Dispatch for a direct pickup','Morgan will get you to shade now. I’ll ask Dispatch to send the cart straight to the lantern shop and confirm the time there.',11,3,2,
   'The cart comes straight to the bench. Morgan meets it at the shop so the family doesn’t have to stand.', 'The family has shade, but the cart is assigned to the wrong end of the dock. Morgan is sorting it out.', 'The family has shade and a host. Dispatch double-booked the cart; June stays on the line until there’s a new plan.')]),
 caseFile('credit',backlot,'Tomorrow on Film','Vi Palmer · Publicity','Can we credit the alternate monarch as a consultant?',
  'The finale is billed by character, not performer, and names printed in the program are final. We can announce the cast at curtain or credit Gus now and hope he shows up.',
  [reply('slip','Print the character name and hand out cast slips','Print the character name. Hand out the actual cast slip once Show Control confirms the opening cue.',10,3,2,
   'Publicity puts the real performer on the cast slip. The spare stack becomes a very regal set of coasters.','The slips are right but they only reach half the entrances.','The slips arrive face down and everyone thinks they are scratch-off tickets.'),
   reply('guess','Print Gus as a royal consultant now','Credit Gus as Royal Consultant. If the live cast changes, post the name at the exit.',13,-3,1,
   'Publicity gets the correct live cast up at the exit before the printer is blamed.','The exit credit is right but the guest whose kid memorized the program remains unconvinced.','Gus’s assistant asks if a consulting credit comes with an invoice. Finance sends you the vendor form.')]),
 caseFile('castle',kingdom,'Crown Square','Ada Marsh · Props','Gus is inside the castle. The balcony already has a king.',
  'Gus made it, but Wardrobe seated the understudy on the balcony throne. The operator can hold Gus on the floor mark, and the booth can announce a visiting royal. Right now both kings are waving and guests are voting.',
  [reply('guest','Name Gus as a visiting royal and keep both marks','Keep the balcony and floor marks. Announce Gus as a visiting royal and let the understudy open.',9,4,2,
   'The announcer says “visiting royalty.” The applause is diplomatic and nobody has to abdicate.', 'The cue goes out correctly, but guests continue to refer to the floor side as the Opposition.', 'Both royals take the cue at once. Guest Relations gets two requests for a recount.'),
   reply('off','Ask the operator to hold Gus out of sight','Hold Gus on his operator’s cue behind the curtain. Leave the understudy on the balcony.',10,2,2,
   'Gus saves his wave for the exit and gets an ovation from the cleaning crew.', 'Gus is held, but one waving hand stays visible under the curtain.', 'Gus bows from behind the curtain; the curtain comes with him.')],{callback:true}),
 caseFile('curb',kingdom,'Crown Square','Avery Bell','A king waved at our shuttle for four loops',
  'A king waved at our shuttle for four loops. The driver says we’re on the right route to Garage C, and the operator can turn Gus away from the loop. My child would still like one photo.',
  [reply('reroute','Give the family directions and turn Gus away from the loop','Stay on through Garage C. I’ll have Gus’s operator close the loading sightline; you can take one photo from the queue before the door closes.',9,4,2,
   'The family gets to the garage on the next pass. Gus gives their shuttle exactly one goodbye wave.','The family gets directions and the operator closes the sightline. Someone still labels the photo Royal Parking Enforcement.','The shuttle driver takes a joking bow and misses the stop. The child asks if a fifth loop makes them royalty.'),
   reply('attraction','Call it an unlisted appearance and leave him there','You saw an unscheduled character appearance. Your shuttle is still running to Garage C.',13,-3,1,
   'The plain directions get them home. Other guests have started asking when he does his next shift.','The family reaches the garage with a photo. Their neighbor then asks what time the parking parade starts.','The resort app briefly lists Parking Gus as a seasonal offering. Ops switches off the listing, not the king.')],{callback:true}),
 caseFile('understudy',kingdom,'Crown Square','Vi Palmer · Publicity','The understudy introduced himself as Gus’s legal guardian',
  'The human substitute introduced himself as Gus’s legal guardian. He did deliver the finale, and the ticket promised the character, not the animatronic. Publicity needs one sentence before guests start asking about custody.',
  [reply('credit','Credit the human performer honestly','The royal character played the full finale tonight. We’re crediting the performer by his own name, not as an animatronic.',9,4,2,
   'Guests learn the performer’s name. The park orders one corrected credit, with no guardianship field.', 'The credit is accurate. A guest insists on forwarding it to Gus “for awareness.”','Publicity corrects the credit and accidentally gives Gus his own signature line.'),
   reply('memo','Play the mistake as an unscheduled gag','That was an unscheduled line from the balcony, not an announcement about Gus’s legal status. The rest of the finale ran as listed.',11,2,2,
   'The explanation holds. The substitute adds “not a lawyer” to his cast bio.','The post clears up the finale but sets off several requests to meet the guardian.','The reply is read at a fan meetup and triggers a debate on robot inheritance.')],{callback:true}),
 caseFile('screen',kingdom,'Crown Square','Pia Cruz · Guest Relations','Gus’s face is still on the castle screen',
  'Gus’s farewell feed worked, but his eyes are still on the castle screen and fans are blocking the exit. Show Control has a closing slide. Can you end the performance without saying the castle has a computer?',
  [reply('signoff','Schedule a last wave and fade to the closing slide','Call Show Control for a final wave and the neutral closing slide. Ask the ushers to clear the exit before the cue.',9,4,2,
   'The feed fades at the last wave. Fans clap for the screen for nearly as long as they did for the parade.', 'The deck clears, but the screen fades with Gus halfway through a wink.', 'Show Control presses fade. The sound system plays the “we are experiencing technical majesty” announcement.'),
   reply('cut','Cut the input and have the ushers reset the exit','Have Show Control cut the input now. Ask the ushers to reopen the exit lane.',10,2,2,
   'The exit opens and a small crowd applauds the blank screen.', 'The screen goes dark but guests wait another minute for an encore.', 'The screen goes to No Signal. Someone enquires whether the German word “HDMI” is a new parade character.')],{callback:true})
];

const sponsorChoices=(keeping,cutting)=>[
 reply('keep','Give Pretzels one line and a foam crown',
  'You can sponsor one line at the finale. You don’t get naming rights, and nobody has to put anything in their mouth.',11,3,2,...keeping),
 reply('cut','Buy peace with the portrait and cut the sponsor line',
  'We’ll deliver the portrait separately. The finale stays unbranded, including any crowns, kings, and shuttle buses.',9,2,2,...cutting)
];
const sponsorCases=[
 caseFile('sponsor-clean',kingdom,'Crown Square','Mona Kaye · Regal Pretzels','Love the portrait. Can we sponsor the king?',
  'The neutral portrait looks great. Our chairman says the only thing missing is a “clear association between pretzels and hereditary power.” We can get you a foam crown before the finale.',
  sponsorChoices(
   ['Mona accepts one line and sends over a crown with its own little velvet stool.','The crown arrives, but the chairman redlines “one line” to “one verse.” Nothing is signed.','The chairman reads “no naming rights” as a negotiating position and sends a proposed anthem instead.'],
   ['Mona takes the print. Publicity strikes the pretzel copy from the finale.','Mona accepts the portrait. Her assistant keeps trying to sell the stool a speaking part.','The portrait goes out without a caption, and Mona resends your email with the words BRAND EQUITY highlighted.']),{callback:true}),
 caseFile('sponsor-hit',kingdom,'Crown Square','Mona Kaye · Regal Pretzels','The curtain photo is going on the pretzel bag',
  'You got the shot before curtain and kept Pudding out of frame. The chairman now wants everyone in the finale to wave like the person on the bag. It is not remotely clear which person he means.',
  sponsorChoices(
   ['Mona confirms one line and sends an edible-looking crown with a NOT FOR EATING tag.','The chairman approves the line but wants a waiver for a new gesture called the Pretzel Salute. Nothing is signed.','Mona sends eighteen poses instead of an approval. The contact sheet looks like martial arts for bakers.'],
   ['Mona takes exclusive use of the photo. The park keeps its original wave.','The portrait deal is done. The chairs outside the booth somehow acquire the Pretzel Salute instructions.','Mona agrees to leave the finale alone, then adds “in perpetuity” to the rights for any photos of waving.']),{callback:true}),
 caseFile('sponsor-spill',kingdom,'Crown Square','Mona Kaye · Regal Pretzels','Platinum Pudding would like to thank us for the advertising',
  'Their name is over our chairman’s head in the curtain photo. He says he’ll accept one clean sponsor line at the finale or a private reshoot. Please do not call it a “snack merger” again.',
  sponsorChoices(
   ['Mona signs off on one unmistakably pretzel line. Pudding relinquishes its claim to the throne.','Pudding removes its social post, but Pretzels hasn’t approved the correction in time.','Both sponsors send a thank-you card to the same king. The announcer asks if he needs a coin to flip.'],
   ['Mona takes the private reshoot. Publicity strikes both sponsors from the finale.','The reshoot is booked. Pudding declines to stop referring to the original as its “historic acquisition.”','The reshoot gets booked under Platinum Pretzel. Two executives arrive and neither brought the right giant check.']),{callback:true}),
 caseFile('sponsor-late',kingdom,'Crown Square','Mona Kaye · Regal Pretzels','We have a lovely portrait of the closed curtain',
  'We missed the photo window. The photographer says it’s the sharpest curtain they’ve ever seen. Can we get one line in the finale or a replacement photo with an actual person in it?',
  sponsorChoices(
   ['Mona accepts one line and sends a foam crown with louder packaging than the curtain cue.','Mona likes the line, but the chair of Pretzel tells her to “keep the curtain for leverage.”','Their proof reads “This curtain brought to you by Regal Pretzels.” There is still no approved finale line.'],
   ['Mona books the replacement portrait. The curtain is released from its modeling contract.','The replacement is booked for tomorrow. The photographer insists the curtain gets a credit.','Publicity orders the replacement, but the booked subject says CURTAIN, WITH GUEST.']),{callback:true})
];
const sponsorFinal={
 'parade-castle':reply('pretzel','Make Gus a visiting pretzel ambassador',
  'Keep the understudy on the throne. Give Gus the foam crown and announce him as visiting pretzel royalty from the floor.',10,4,2,
  'The balcony king bows to the floor king. Gus’s operator lifts the foam crown, the announcer reads the approved line, and the audience settles the election by eating pretzels.',
  'Gus stays in position and the line goes out. Guests still ask which of the two monarchs is the pretzel franchisee.',
  'The crown is oversized. It goes all the way down over Gus’s eyes. The crowd chants “LET HIM SEE” right over the sponsor line.',{sponsorOnly:true}),
 'parade-curb':reply('pretzel','Close the garage cameo with the approved pretzel line',
  'Point the family to Garage C. The operator can turn Gus away after one last wave. Put the pretzel line on the courtesy photo, not on the shuttle announcements.',10,4,2,
  'The family gets its photo before Garage C. The caption says Regal Pretzels; the child insists the real sponsor is Parking.',
  'The photo goes out with the approved line, but the resort gets three requests to reserve the garage cameo.',
  'Publicity crops the photo so tightly that the souvenir reads “Regal Pretzels presents a hand.”',{sponsorOnly:true}),
 'parade-understudy':reply('pretzel','Credit the performer and retire the crown on cue',
  'Name the understudy in the credit. Let him raise the foam crown once, read the approved pretzel line, and leave guardianship off the page.',10,4,2,
  'The audience applauds the actual actor. He salutes with the crown and announces that no animatronics changed legal guardians today.',
  'The handoff is clear until a front-row guest asks whether Pretzels posted bail for Gus.',
  'The actor reads the prop tag “not for eating” aloud. That, rather than the sponsor line, becomes the line people repeat.',{sponsorOnly:true}),
 'parade-screen':reply('pretzel','Give the farewell feed a sponsored last wave',
  'Clear the exit first. Put the foam crown on the closing slide, read the approved line, and give Gus one last live wave.',10,4,2,
  'Gus waves, the booth fades, and the sponsor crown survives a full three seconds without acquiring a fan club.',
  'The approved line plays and the exit clears. The crown stays on the screen long after the scheduled goodbye.',
  'The booth fades the sponsor slide and leaves Gus’s eyes. Guests start calling the effect Pretzel Vision.',{sponsorOnly:true})
};
const rewrites={
 'parade-drum':{choices:base=>[
   base[0],
   reply('buckets','Keep the child’s seat and turn catering buckets into a drumline',
    'Seat the child. Ask the band to borrow empty catering buckets for the finale. Send the real drum to Loading 2 for pickup.',11,3,2,
    'The bucket finale gets such a big cheer that Food & Bev asks for a music credit.', 'The rhythm lands. A bucket with PICKLE CHIPS on it gets its own standing ovation.',
    'Catering takes the buckets back for a delivery. The last number is performed on two chair backs and a man’s name badge.'),
   {...base[1],label:'Seat the child. Let the finale end with a dramatic pause.'}]},
 'parade-sign':{choices:base=>[
   base[0],
   reply('payroll','Recruit a pirate to personally stamp strollers through',
    'Replace the arrow. Put a pirate greeter at the junction to stamp free viewing passes and show every family the aqua route.',11,3,2,
    'Every guest reaches parade viewing, with a tiny timesheet approved for “adventure.”',
    'The pirate clears the hallway, then briefly stamps a grandparent “overtime.”',
    'Payroll swears the Viewing Pass is a tax document. A captain arrives with a rubber stamp and establishes a new department.'),
   {...base[1],label:'Leave the bad arrow and counter it with one very persuasive greeter'}]},
 'parade-caption':{choices:base=>[
   base[0],
   reply('guestcredit','Fix both captions, then give the sinkhole a cameo credit',
    'Use the approved captions on both clips. Add “The sinkhole appears courtesy of the Land Survey Department” to the bumper only.',12,3,2,
    'Both clips are captioned correctly, and the sinkhole becomes the park’s first geological talent with a credit.',
    'The captions are fixed. Marketing puts the fake credit on a quote graphic as if it won an award.',
    'The joke bumper gets attached to a boring staff training video. Finance asks if the sinkhole can cover a Tuesday shift.'),
   {...base[1],label:'Pin a correction and hope the comments can outlive the error'}]}
};

export function paradeCatalog(base,version=PARADE_VERSION){
 if(version===PARADE_VERSION)return validateCatalog({...base,version,cases:[...base.cases,...cases]});
 if(version!==PARADE_ENCORE_VERSION)throw Error('Unknown parade edition');
 const encore=cases.filter(c=>c.id!=='parade-credit').map(c=>{
  if(c.id==='parade-curtain')return {...c,choices:c.choices.map(o=>({...o,
   ...(o.id==='blue'?follow('sponsor-hit','sponsor-spill'):follow('sponsor-clean','sponsor-clean'))
  }))};
  if(sponsorFinal[c.id])return {...c,choices:[...c.choices,sponsorFinal[c.id]]};
  if(rewrites[c.id])return {...c,choices:rewrites[c.id].choices(c.choices)};
  return c;
 });
 return validateCatalog({...base,version,cases:[...base.cases,...encore,...sponsorCases]});
}
