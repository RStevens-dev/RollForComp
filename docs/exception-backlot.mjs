const boulevard='Premiere Boulevard', coast='Creature Coast', harbor='Stunt Harbor', midnight='The Midnight Lot', future='Tomorrow on Film';
const r=(id,label,draft,target,evidenceImpact,success,partial,setback,extra={})=>({
 id,label,draft,target,evidenceImpact,judgment:2,status:'Resolved',outcomes:{success,partial,setback},...extra
});
const follow=(id)=>({follow:{success:id,twenty:id,partial:id,setback:id,one:id}});
const m=(id,rank,land,sender,subject,body,referral,choices,extra={})=>({
 id:'desk-'+id,rank,park:'backlot',land,sender,subject,body,...(referral?{referral}:{direct:true}),records:[],choices,...extra
});

export const backlot=[
 m('gus-email',0,harbor,'Gus · Scenic Assets','Please stop calling me a non-speaking role',
 'I have been waving for six hours. Publicity told the public I was thanking them. I was trying to point out that my lunch chair is missing. Ada can set it beside the loading mark at 4:40. GUS.',null,[
 r('chair','Get Gus his chair without announcing a show','Ada can bring the chair at 4:40. Keep the loading area closed to guests. There’s no scheduled appearance.',9,4,
 'Ada delivers the chair. Gus stops waving long enough for Publicity to ask if he’s broken.',
 'The chair arrives. Its cushion is still labeled SEATING UPGRADE.',
 'The chair comes with a velvet rope and a sign announcing limited availability. Ada removes the rope before Gus sees it.'),
 r('statement','Let Gus issue a short statement from his chair','Set out the chair backstage. With Ada’s okay, post a short quote from Gus about the waving without announcing an appearance.',12,3,
 'Gus’s first official statement is “I can sit.” It gets more engagement than the parade announcement.',
 'The statement gets posted, but the resort account changes “I can sit” to “Seating may vary.”',
 'Publicity attaches a photo of an empty chair. The audience speculates that Gus has left the resort.',follow('desk-chair-correction'))
 ]),
 m('looping-credit',0,boulevard,'Rita Connell','You’ve credited my daughter as Fountain',
 'Her red-carpet clip has the right picture and the credits just say FOUNTAIN. The video team can render her name tonight. We’re already in the car. Could the replacement at least be something she can show her grandma?',
 'Photo Sales resent the same clip twice. Publicity confirmed FOUNTAIN is the location code.',[
 r('render','Rerender the clip using her actual name','Keep the correct picture and fix the credit tonight. Send a new private link when it is ready.',9,4,
 'Grandma gets the corrected link and replies, “I knew she wasn’t a fountain.”',
 'The new clip is right. Its thumbnail is still a photo of a fountain.',
 'The generator fixes the thumbnail and leaves the credits alone. The family gets another apology, this time without a link.'),
 r('title','Send a title card now, with the corrected clip to follow','Send Grandma an approved title card today, privately. The corrected video is still due tonight.',11,3,
 'The title card makes the family group chat before the car leaves the garage.',
 'The title card works; the print kiosk congratulates the family on their new water feature.',
 'The footage clock slips. Photo Sales resends a title card so large Grandma thinks she won an award.')
 ]),
 m('fog-lunch',0,coast,'Theo Dunn · Creature Café','Who put the fish lunch under Special Effects?',
 'Our outdoor counter moved to the dry porch. The app says the fish sandwich is now “temporarily unavailable due to fog.” The kitchen has fish. The porch has room. We need customers to stop reporting us as a closed attraction.',
 'Dining posted the new counter. The app kept the old location and borrowed an effects alert.',[
 r('sign','Give Dining its own porch sign','Update the dining map and put a sign at the old counter pointing to the porch. Leave the attraction alert alone.',8,4,
 'Lunch service gets a line again. The crew changes the sandwich board to FISH, NO SPECIAL EFFECTS.',
 'The sign works; the app still sends people to a bench with a good view of lunch.',
 'The map update goes live with the arrow pointed at itself. The host walks the first family over personally.'),
 r('host','Ask the Creature host to announce where lunch moved','Keep the attraction announcement separate. Give the host one line about the relocated lunch counter between groups.',11,2,
 'The host announces lunch in their show voice. The Fish Sandwich gets more cheers than the Creature.',
 'Guests find the porch, but a child asks when the sandwich emerges from the water.',
 'The announcement runs after every show for three hours. At closing the crew can recite it in unison.')
 ]),
 m('jacket-scene',1,midnight,'Imani Morrow','The scare actor has my actual jacket',
 'I left my denim jacket in the lobby. The host says the performer’s jacket is identical, but mine has a sunflower pin inside. Wardrobe has both jackets backstage. I’m happy to wait as long as I don’t have to go through the maze again.',
 'Lost Property sent the guest to the maze. Wardrobe found two jackets and stopped the exchange.',[
 r('exit','Verify the pin and do a quiet pickup at the exit','Have Wardrobe verify the pin and give the jacket to the exit host if it matches. Don’t send the guest back inside.',9,4,
 'The jacket comes out with the pin intact. The guest thanks the exit host and waves at the wrong coat on the rack.',
 'Wardrobe finds the pin, but the exit host hasn’t received the pickup note. June confirms the handoff.',
 'The sunflower turns out to be on the other lining. Wardrobe keeps both jackets secure until it can verify the right one.'),
 r('hotel','Arrange pickup at the hotel instead of the maze','Have Wardrobe verify the pin, then try for a named hotel handoff. Keep the jacket in Lost Property if nobody can sign for it.',12,3,
 'The night concierge signs for one jacket, one pin and zero surprise hauntings.',
 'Wardrobe verifies the jacket; the hotel won’t take it after shift change. Lost Property keeps it until morning.',
 'The transfer label says “costume in transit.” The concierge declines the unscheduled ghost and Lost Property holds the jacket.')
 ]),
 m('slate-take',1,harbor,'Cam Ortiz · Show Control','The tour guide promised my kid the next take',
 'We bought the clapperboard add-on. Tours told my daughter she could call “Action!” on a real scene. The unit is recording dialogue until close; it can’t break for visitors. The empty rehearsal set has a camera and a spare slate.',
 'Tours promised a live take. Show Control offered the rehearsal floor instead.',[
 r('refund','Refund the promise and give her the unmarked slate photo','Refund the clapperboard add-on. Offer a complimentary photo with the slate, without calling it a real take.',8,4,
 'They take the refund and the photo. Her caption is “Director, works independently.”',
 'The refund goes through. The photo kiosk still labels the slate as a supporting actor.',
 'The refund goes through. The first photo is of a staff member rehearsing how to hand someone a clapperboard.'),
 r('film','Make her the director of her own rehearsal take','Refund the mis-sold add-on. If the rehearsal floor clears, film a short scene she can call Action on herself. Don’t say it goes in the production.',13,3,
 'She calls Action, tells her dad to walk like he means it, and gets a better take on the second try.',
 'The refund goes through. She calls Action and gets the clip, but the slate is upside down in every frame.',
 'The rehearsal floor never clears. The refund stands, and the host sends a clip of the production assistant demonstrating one very apologetic slate clap.',{...follow('desk-slate-credit'),uncheckedTarget:11}),
 r('quiet','Offer a quiet take without the crew or the crowd','Issue the refund. Ask whether the guest wants a short, no-audience slate recording in the visitor booth instead.',11,3,
 'The booth gives them a clean little clip. She calls Action at a whisper and the family plays it at dinner.',
 'They get the clip. Her dad can be heard saying “Am I cleared for this?” immediately after every clap.',
 'The booth mic misses the word Action. The host offers a retake rather than asking the family to lip-read their souvenir.')
 ]),
 m('countdown-clock',2,future,'Cam Ortiz · Show Control','The countdown and the dinner menu disagree',
 'The launch screening got pushed to 7:50. Dining can hold dessert for fifteen minutes, but not the hot entrées. Guests bought both. We can move the opening clip to the dining room if the projection lead confirms the spare screen.',
 'Dining promised to hold the whole meal. Show Control was never copied.',[
 r('screen','Get both leads to put the countdown on the spare screen','Serve entrées on time. Ask both leads to confirm the spare screen, then tell guests whether the countdown can open in Dining.',12,4,
 'The countdown plays between courses. Everyone starts clapping before the waiter puts down the cake.',
 'The projector runs; the sound stays in the show booth. Someone counts down out loud and the room joins in.',
 'The spare screen is booked. Dinner arrives hot, and Show Control tells guests how to catch the next showing.'),
 r('seat','Lock the later seats and let dinner run','Have Show Control confirm the later seats, keep the original dinner service, and give each table the same walking time.',10,3,
 'Dining and Show Control send the same time. One guest frames the receipt because it’s the first thing that agreed.',
 'The seats are held, but the walking time goes to only half the tables. A lead walks the remaining group over.',
 'The second showing fills before the holds are confirmed. June reaches the affected tables instead of promising a seat that isn’t there.')
 ]),
 m('rehearsal-caption',2,boulevard,'Sami Patel · Captions','The rehearsal captions are taking a bow',
 'The corrected caption track is on the long cut, but the vertical clips say “stand by for applause” over the entire finale. The editing desk can replace the track; only Publicity can swap the clips.',
 'Editing corrected the main film. Publicity shared yesterday’s vertical export again.',[
 r('swap','Get Editing and Publicity to replace the clips together','Ask Editing for the approved tracks and Publicity for one coordinated replacement. Pause the existing clips until both versions match.',10,4,
 'Both versions match. The remaining applause is audible, rather than requested by a text box.',
 'The corrected footage is up. One cached preview still tries to conduct the audience.',
 'A scheduler reposts the rehearsal file. Publicity pulls that post and assigns one owner to the replacement.'),
 r('premiere','Post the verified long cut while short clips wait','Pull the faulty shorts. Share the accessible long cut as a replacement and schedule the shorts only after both teams confirm.',12,3,
 'Guests share the long cut. The caption writer gets thanked by name in the comments.',
 'The premiere works. Publicity files SHORT CLIPS DELAYED as a teaser by mistake.',
 'The link opens a private edit. Publicity corrects the link and leaves the faulty cuts unpublished.')
 ]),
 m('moon-rider',3,future,'Luca Morel · Partnerships','Our sponsor bought the Moon, not a logo on it',
 'The dinner rider promises a handheld Moon cameo, not the warehouse piece or a logo in the show. The sponsor’s agency has already printed a giant branded Moon. Show Control can stage the little prop separately after dinner.',
 'Sales offered a bigger prop before checking the rider. Show Control declined the move.',[
 r('private','Offer a private handheld photo and honor the no-logo show','Keep the live show unbranded. Offer the signed handheld cameo privately and get the sponsor’s acceptance in writing.',10,4,
 'The sponsor gets the small Moon and announces it was “intimate by design.” The giant one goes back on a truck.',
 'The cameo works. The agency asks whether the word “handheld” can be printed much, much larger.',
 'The sponsor turns down the photo. The live show stays clear, and Partnerships takes the disputed extra back to Sales.'),
 r('statement','Put the exact deal on the record with the sponsor','Confirm what the rider promises. Return the separate logo fee if Accounting confirms it was charged.',12,3,
 'The sponsor signs off. The printed Moon becomes an enormous coaster at their office.',
 'They accept the show terms but want the disputed fee handled by a named owner.',
 'The agency forwards a pitch deck as if it were the rider. Partnerships has to explain the difference in one sentence.',follow('desk-moon-memo'))
 ]),
 m('exclusive-rain',3,coast,'Tess Pike · Ride Ops','The sponsor wants exclusive footage of the rain',
 'The coaster is closed. Marketing promised first use of the reopening shot, not the weather or a restart time. There’s a guest update ready to publish and a separate private portrait in an approved public-side spot if Show Control confirms.',
 'Marketing drafted a reopening time. Ride Ops struck it before it went out.',[
 r('update','Publish the closure update and keep the sponsor promise narrow','Send the closure notice now. Confirm the sponsor gets first use of the reopening shot only when it exists; give no restart time.',9,4,
 'Guests know what’s closed. The sponsor keeps its photo agreement. For once, a draft helps everyone wait.',
 'The status is clear. A sponsor aide asks to copyright the phrase “we’ll let you know.”',
 'A draft with the old time resurfaces internally. Publicity pulls it before anyone promises a restart.'),
 r('portrait','Offer a separate portrait without promising a restart','Publish the closure now. If Show Control confirms, offer one private portrait from the approved spot without tying it to reopening time.',12,3,
 'The private portrait works and the guest notice stays plain. The sponsor describes a rain jacket as “venue-appropriate couture.”',
 'The camera crew gets a frame. The sponsor wants the jacket removed from the credits.',
 'The portrait window closes before the crew can make it. Guests get the closure update; the sponsor gets a call, not a fabricated reopening.')
 ]),
 m('chair-correction',0,harbor,'Ada Marsh · Scenic Assets','People want to meet the chair',
 'Publicity posted Gus’s statement and cropped the photo so only the chair is visible. Guests are asking when the chair comes out for autographs. It’s a folding chair with a shift label. Gus wants it back before rehearsal.',
 'Publicity published the earlier statement. Scenic identified the chair as backstage stock.',[
 r('return','Return the chair and correct the post','Send the chair back to Scenic. Clarify there’s no meet, and keep the original guest areas open as usual.',9,4,
 'Gus gets his chair back. A fan thanks us for respecting the chair’s privacy.',
 'The correction sticks. One reseller is still advertising signed seat covers.',
 'The app marks the chair “back soon.” The duty lead removes the listing before anyone puts up a queue.'),
 r('credit','Give the folding chair a photo credit, not an appearance','Return it backstage. Add “chair courtesy of Scenic Assets” to the corrected photo and expressly rule out a meet.',11,3,
 'Scenic gets the only public credit it’s had all month. The chair keeps the next rehearsal to itself.',
 'The credit is there. Someone tags the chair as a member of the cast.',
 'The crop leaves nothing but the folding mechanism. Comments call it the most honest thing we posted today.')
 ],{callback:true}),
 m('slate-credit',1,harbor,'Vi Palmer · Publicity','Our walk-on director was there for the free photo',
 'A slate photo from yesterday reached the campaign preview under “Guest-directed production.” It was not part of the film, and the family didn’t sign a release. Can we give them their own credit without using them in the ad?',
 'Tours filed the photo as a keepsake. Publicity pulled the campaign preview after a parent objected.',[
 r('private','Send the family a private director’s card and leave the ad blank','Keep the family out of the campaign. If they want it, send a private director’s title card as a keepsake.',8,4,
 'The campaign stays blank. The family prints the card and hangs it under a photo of Dad attempting a purposeful walk.',
 'The campaign stays blank and the card reaches the family. Dad asks why he is credited as Background Movement.',
 'The guest campaign stays paused. The card printer puts FIRST ASSISTANT DAD above the actual director’s name, so Publicity makes a new one.'),
 r('staff','Use a staff-only demo and give the family their own credit privately','Don’t use the family’s photo or recording. Record the slate with consenting staff for any ad, and let the family opt into a private credit.',12,3,
 'The new ad shows two staff members and one slate. A comment praises the slate for its restraint.',
 'The private credit is right. The staff demo is usable, once someone changes the name on the slate from TEST to anything else.',
 'The staff demo misses the deadline. The campaign runs without the clip; onlookers ask whether the empty frame is the director’s cut.')
 ],{callback:true}),
 m('moon-memo',3,future,'Luca Morel · Partnerships','We have a press quote from the person who bought the Moon',
 'The sponsor now wants to say they took the Moon home. They held a small prop for one approved photo; the prop never left our staff. Communications needs a sentence before the release goes out.',
 'Partnerships sent the terms in writing. The agency drafted its release from the mockup anyway.',[
 r('quote','Approve a line about the photo, not owning the Moon','They can say they held the Moon prop for a private portrait. Do not say the Moon, or the prop, went home with them.',10,4,
 'The quote goes out clean. Someone asks if the Moon is available for a follow-up interview.',
 'The statement is accurate, but the agency still sends the phrase “lunar custodians” to Legal.',
 'The agency refuses the edit. Communications leaves the Moon entirely out of the release.'),
 r('remove','Publish without a Moon claim','Take the Moon claim out. Thank the sponsor for the private screening before the release deadline.',9,3,
 'The statement goes out on time, and nobody gains custody of a celestial body.',
 'The release is clean. The sponsor’s event thank-you still includes a picture with an ambitious caption.',
 'The scheduler pauses the release instead of publishing the old claim. The sponsor asks who approved the weather next.')
 ],{callback:true})
];
