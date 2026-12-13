const reply=(id,label,draft,target,evidenceImpact,success,partial,setback,extra={})=>({
 id,label,draft,target,evidenceImpact,judgment:2,status:'Resolved',outcomes:{success,partial,setback},...extra
});
const c=(id,land,sender,subject,body,choices,extra={})=>({
 id:'career-'+id,rank:0,park:'everafter',land,sender,subject,body,records:[],choices,story:true,...extra
});
const returnMail=(onWin,onMiss=onWin)=>({
 follow:{success:'career-'+onWin,twenty:'career-'+onWin,partial:'career-'+onMiss,one:'career-'+onMiss,setback:'career-'+onMiss}
});

export const openingCases=[
 c('rain-call','Crown Square','June Alvarez · Guest Relations','It’s raining in the parade route',
  'The outdoor parade is off. Paid viewing refunds go through either way. The ballroom is dry but fits only half the crowd. The covered shuttle loop can take everyone, but the driver says there is nowhere to put a float.',
  [
   reply('ballroom','Put the royal procession in the ballroom',
    'Refund the paid viewing. Use a short indoor set with two seatings. Tell the families exactly when their group goes in.',10,3,
    'Both seatings run and the royal band plays quietly enough to stay indoors. The queen does a balcony wave from a table for eight.',
    'The first seating works. Every family in the second thinks the first was their dress rehearsal.',
    'Banquets left one door marked WEDDING, so half the audience is congratulating the queen on a marriage she just learned about.',
    returnMail('ballroom-loop','ballroom-loop')),
   reply('shuttle','Turn the shuttle loop into a parade',
    'Refund the paid viewing. Keep the shuttle service running as scheduled and put waving cast on the covered stops. No floats, and no guest has to get off.',13,2,
    'The driver gives the queue a royal horn tap. Fans start asking which garage is the finale.',
    'The performers look great. Shuttle dispatch is still calling it Routes C, D, and Other.',
    'A driver reads “parade loop” as an extra lap. Garage C guests go past their own car twice before the queen realizes what happened.',
    {...returnMail('shuttle-loop','shuttle-loop'),uncheckedTarget:11}),
   reply('cancel','Call it off cleanly and give the bands the night off',
    'Refund paid viewing, cancel the parade, and direct families to indoor shows already running. No surprise replacement.',8,2,
    'Guests get a straight answer and their refunds. The royal band gets ten minutes to sit down for the first time all week.',
    'The cancel notice lands, but the app shows a trumpet next to “No performance.” Guests take it as a clue.',
    'The app sees “no surprise replacement” and promotes it as a surprise event. The crowd is waiting for forty-five minutes of silence.',
    returnMail('cancel-loop','cancel-loop'))
  ]),
 c('sock-desk','Bramblecourt','Ellis Fen · Dining','Do our emergency socks come in left?',
  'We opened the rainy-day sock box. It contains 54 right socks. Families can take a mismatched pair from gift shop stock, or we can sell the whole situation as a limited edition and hand out a free drink.',
  [
   reply('mismatch','Offer mismatched pairs, deliberately',
    'Bring over the spare stock and offer a dry pair free. Make the signs say MISMATCHED ON PURPOSE before someone calls this a defect.',9,3,
    'A kid chooses purple and yellow, then everyone wants purple and yellow. We run out of one left foot first.',
    'Families get dry socks. Ellis has to explain that the striped ones do not unlock anything.',
    'The sign is flipped around to ON PURPOSE MISMATCHED and somehow starts a line anyway.'),
   reply('limited','Call it the Right Sock Collection',
    'Give guests their choice of a free drink or a pair from the Right Sock Collection. Tell them both socks are identical before they take them.',12,2,
    'The drink line clears and a collector asks whether there will be a Left Sock Drop.',
    'The drinks work. The last person in line asks why there isn’t a loyalty punch for each foot.',
    'Marketing puts “two rights make a dry” on a sandwich board. It has to go through legal before it can come down.',{uncheckedTarget:10})
  ]),
 c('fog','Lantern Marsh','Tess Pike · Ride Ops','Please stop thanking us for the rain effect',
  'Guests are thanking us for the “exclusive mist.” It’s rain blowing under the canopy. The dock is dry farther back, and the actual mist machine isn’t even on.',
  [
   reply('honest','Move the queue and tell guests what the weather is',
    'Move everyone back under cover. Tell them it’s ordinary rain and the ride itself has not added a mist scene.',9,3,
    'The whole queue moves a few feet back. One guest asks for a photo with “ordinary rain.”',
    'Everybody gets dry except the person taking a souvenir video of the weather.',
    'The host says “we don’t control this rain” directly into the show mic. The speakers make it sound like a confession.'),
   reply('credit','Give Weather a guest-star credit',
    'Move the line back first. Put “Today’s guest star: Florida” on the wait board, with no promise of mist on the ride.',11,3,
    'The line dries out and guests chant “Florida” as if a band is about to take the stage.',
    'The sign says Florida; Marketing wants to know if Florida has cleared its likeness.',
    'A guest writes “I preferred the understudy” and rates weather three stars.')
  ]),
 c('ballroom-loop','Crown Square','Maribel Voss · Parade','Banquets says the queen has to toast somebody',
  'The parade put royalty in a ballroom. Banquets has given the queen a microphone and the wedding planner has given her a name card. One room is still waiting for its parade. Nobody has checked whether the two rooms are expecting the same bride.',
  [
   reply('toast','Toast the weather, then finish the parade',
    'Tell both rooms the queen is toasting the rain. Keep the wedding name off the mic and bring the band to the second seating.',10,3,
    'Both rooms cheer for the weather. One wedding guest later tells us it was the best speech of the evening.',
    'The toast works but the wedding photographer starts taking official photos of the rain.',
    'The second room hears “to the rain” as “to Lorraine.” Applause spreads to a woman who is just trying to find her coat.'),
   reply('guest','Ask the bride if she wants a royal cameo',
    'Finish the second parade seating first. Ask the bride privately if she wants a thirty-second royal cameo, and do not send the queen unless she says yes.',12,3,
    'The bride says yes, gets one royal wave, and immediately returns the queen to Guest Relations.',
    'The cameo fits. The planner now wants the queen’s vendor meal selection.',
    'The bride says no. The queen has already signed the guest book as “Monarch, plus one.”')
  ],{callback:true}),
 c('shuttle-loop','Crown Square','Milo Bell · Shuttle Dispatch','My regular bus now has an encore',
  'Someone applauded at Garage C. The driver took that as a request for another loop. The travelers want their cars, the fans want one last wave, and the route is still a working shuttle.',
  [
   reply('end','End the show at the stop that is actually named Garage C',
    'Announce Garage C as the final stop for viewing. Stop on schedule and let the cast give one wave only after the bus parks.',9,4,
    'The crowd gets its wave and the riders get their cars. Dispatch puts THE END under Garage C on a sheet of printer paper.',
    'The cast nails the goodbye. Two fans board the return anyway and request director’s commentary.',
    'The sound system repeats “Please exit left” over a triumphant trumpet. Guests wildly applaud a functioning door.'),
   reply('cast','Give the performers a last wave without touching the bus schedule',
    'Keep the route schedule. Have the cast wave from the covered stop to the on-foot crowd after the driver is clear.',11,3,
    'The shuttle leaves on time and the crowd waves back to a dry group of performers.',
    'The bus leaves on time, but a guest uploads the wave under “Finale: Public Transportation.”',
    'A performer gives a flawless bow to the wrong shuttle. Its driver gives him a very official thumbs-up.')
  ],{callback:true}),
 c('cancel-loop','Crown Square','Vi Palmer · Publicity','Did we cancel the silence or not?',
  'Guests are waiting for “No Surprise Replacement.” The name is autocorrected in the app as if it were a show. We can remove the listing or briefly use the gathering to point people toward dry places.',
  [
   reply('delete','Delete the event that does not exist',
    'Remove the app card and tell the host to give the indoor show times. The empty listing is not an event.',8,4,
    'The card is gone. Guests leave the square without ever finding out what they had hoped to see.',
    'The listing disappears. A fan starts a preservation group for the lost show.',
    'Deleting the card triggers a “sold out” notice. Twenty guests are now proud of having been there at all.'),
   reply('host','Turn it into a 30-second goodbye to the rain',
    'Have a host thank guests, give the real indoor show times, and end in thirty seconds. No listing, no new show promise.',11,3,
    'The host thanks guests and lets them go. Everyone remarks that it ran exactly as long as promised.',
    'It lasts thirty seconds. The photo team wants a separate curtain call for the umbrella.',
    'A host tries to improvise a farewell poem. Someone asks whether the original cancellation was eligible for a refund.')
  ],{callback:true}),
 c('next-ballroom','Crown Square','Lydia Avery · Banquets','Could the queen officiate tomorrow?',
  'My aunt heard your indoor parade plan and told her book club our wedding came with a queen. We don’t need a legally binding monarch. We need a graceful way to tell my aunt what she actually booked.',
  [
   reply('aunt','Give the aunt a royal letter, not a royal officiant',
    'We can send a note on the castle’s stationery. The wedding booking did not include a royal officiant, and nobody needs to cancel their real one.',9,4,
    'The aunt frames the castle letter. The officiant keeps the booking and receives one polite curtsy.',
    'Lydia gets the letter. Her aunt now wants envelope stationery for the whole book club.',
    'The aunt files the letter with the wedding program as “a gracious abdication.”'),
   reply('hello','Offer a castle greeting before the wedding, not at the altar',
    'We can check a short public greeting with the show host. We are not offering an officiant or a ceremony appearance.',12,3,
    'The greeting works. Lydia’s aunt introduces the queen to the real officiant as a colleague.',
    'The greeting works, but the aunt asks for the queen’s actual RSVP.',
    'The host bumps the greeting. The wedding program now says “royal correspondence pending.”')
  ],{callback:true}),
 c('next-shuttle','Crown Square','Daria Bell · Guest Relations','One parade ticket to Garage C, please',
  'Yesterday you put the parade on a shuttle loop. A guest saw the video and wants to buy a ticket for the 10:15 garage premiere. It is a normal shuttle at 10:15.',
  [
   reply('sign','Sell them no ticket and give them the real show time',
    'There’s no garage parade ticket. The shuttle is free. Today’s scheduled parade is on the park route; here is the time and entrance.',9,4,
    'The guest takes the free shuttle and finds the parade. They still review the bus as “an understated pre-show.”',
    'The guest gets there, then asks where to upgrade to a windshield seat.',
    'The ticket desk prints a zero-dollar garage admission. The guest asks for front-row parking.'),
   reply('pilot','Give Garage C one honest goodbye wave',
    'The shuttle remains regular transport. Ask the host if they can give a single goodbye wave at the covered stop, with no show or ticket promise.',12,3,
    'The host gives one wave. The guest says it was charming precisely because it did not cost anything.',
    'The host waves. Someone asks whether that was a matinee.',
    'The host waves at a shuttle marked Out of Service. It immediately becomes the one guests want.')
  ],{callback:true}),
 c('next-cancel','Crown Square','Mina Orrell · Photo Desk','Can I order the portrait of nothing happening?',
  'Yesterday’s cancellation went into the app as a show. A family posed under the empty stage arch and calls it their best photo. They want a print, not another cancelled parade.',
  [
   reply('print','Make the print, not a new attraction',
    'Send the arch photo as a portrait. Leave the cancelled parade off the caption. It doesn’t need a fictional show to be a good picture.',9,4,
    'The family hangs the print. Their caption at home is “We finally got five minutes to ourselves.”',
    'The picture is good. The printer automatically names it Untitled Performance.',
    'The shop hangs the sample under NOT AN ATTRACTION. It receives the most inquiries of anything in the shop.'),
   reply('credit','Credit the family as the entire cast',
    'Print the photo with “Starring: your family.” No park show or advertising claim on the credit.',12,3,
    'The family buys a second copy for its executive producer, Grandma.',
    'Grandma approves the picture but requests top billing.',
    'The kiosk sees “starring” and tries to send the photo to the resort’s casting director.')
  ],{callback:true}),
 c('next-none','Crown Square','June Alvarez · Guest Relations','The parade nobody claimed',
  'The rain thread went home without a decision. Nobody is in trouble for the weather. But we do need ten words before the app promotes “Awaiting Reply” as a ticketed event.',
  [
   reply('plain','Post the real schedule',
    'Today’s parade runs only if conditions allow. Use the posted schedule, not yesterday’s placeholder, and don’t sell any special admission.',9,3,
    'The app has a real schedule again. “Awaiting Reply” is quietly removed from the gift shop’s coming attractions.',
    'The app is fixed; one brochure still promises Mystery Follow-Up.',
    'The feed marks it Closing Night. Publicity removes the dates before anyone prints a commemorative pin.'),
   reply('join','Send one clean note to both parks',
    'Ask both parks to publish the same current schedule. Offer no new show or extra tickets in the meantime.',11,3,
    'The parks send the same update. It’s the first time this week they’ve agreed on what day it is.',
    'The schedules agree. The app still calls the parks “see other park.”',
    'Both parks reprint the note as different time zones. June fixes it before lunch.')
  ]),
 c('corporate','Crown Square','Mona Kaye · Publicity','Can we declare the rain an invited performer?',
  'Yesterday’s footage is getting attention. Legal says we can tell the truth in public. Marketing would prefer the phrase “surprise guest,” and our meteorologist has already turned off notifications.',
  [
   reply('humor','Thank Florida for its uncredited cameo',
    'Say weather changed the schedule and refunds stood. End with a joke about Florida, not a claim that the park planned the rain.',9,4,
    'Guests quote the Florida joke instead of fighting the refund policy. Marketing asks if Florida can come back next weekend.',
    'The joke lands. Legal requests “not contracted” in the alt text.',
    'Someone clips the last line. The local paper writes “Florida denies appearance fee.”'),
   reply('play','Post the best crowd reaction, without rewriting the forecast',
    'Use the clip of people laughing after the weather update, with permission. Make clear it was a weather delay, not a booked show.',12,3,
    'The clip gets shared as a genuine good moment. Nobody sells the rain again.',
    'The clip works but a fan posts a rain-effect tutorial.',
    'Video calls the file “Surprise Guest.” Tomorrow’s email starts “What time does the guest come on?”')
  ]),
 c('receipt','Bramblecourt','Pia Cruz · Guest Relations','Why does my refund say “weather returned”?',
  'The family’s paid-viewing refund already went through. The receipt printer made a new line called WEATHER RETURNED. The family says they defeated the rain and wants something they can put on the fridge.',
  [
   reply('correct','Send a plain receipt and certify nothing about the weather',
    'Your refund is complete. Here’s a clear receipt for the viewing charge; the weather is not a line item.',8,3,
    'They print the clear receipt. The original still goes on the fridge as evidence of victory.',
    'Billing corrects the receipt. Grandma asks for a duplicate of the wrong one.',
    'The new printer line says WEATHER RESTOCKED. Billing abandons labels and uses a plain PDF.'),
   reply('fridge','Send the real receipt and a silly weather certificate',
    'Here is your real receipt. Enclosed is a separate, unofficial certificate declaring your family Dry in Spirit.',11,3,
    'The family puts the certificate on the fridge and replies with one word: ACCURATE.',
    'The certificate is a hit. The family asks whether Dry in Spirit qualifies for preferred seating.',
    'The marketing office files the certificate as a new benefit. June crosses off every box except “keepsake.”')
  ])
];
