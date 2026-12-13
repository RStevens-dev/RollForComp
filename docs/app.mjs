import {SAVE_KEY as CAREER_SAVE_KEY,PARADE_VERSION,PARADE_ENCORE_VERSION,DESK_VERSION,DESK_TRAINING_VERSION,isDesk,deskBrief,FAST_CAREER_VERSION,FAST_TRAINING_VERSION,isFastCareer,careerBrief,isParade,paradeSponsorBeat,OPEN_MAIL_VERSION,OPEN_TRAINING_VERSION,INSTINCT_VERSION,INSTINCT_TRAINING_VERSION,SUPPORT_RANKS,caseRank,careerCatalog,validateCatalog,newRun,finished,endShift,draftFor,choiceFor,replyFor,allowed,updateDraft,resolve,review,outcomeLabel,guestResolved,carryFrom,cursedUnlocked,decodeSave} from './engine.mjs?v=14';
import {MAIL_BANK_VERSION,MAIL_BANK_FILES,mailBankCatalog} from './mail-bank.mjs?v=14';
import {RISK_CATALOG_VERSION,rebalanceCatalog} from './risk-balance.mjs?v=14';
const $=s=>document.querySelector(s), shell=$('.shell'), folders=$('#folders'), inbox=$('#inbox'), message=$('#message'), dialog=$('#lookup'), query=$('#query'), records=$('#records');
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const btn=(text,act,style='secondary')=>'<button class="'+style+'" type="button" data-act="'+act+'">'+text+'</button>';
const paradeMode=new URLSearchParams(location.search).get('shift')==='parade';
const SAVE_KEY=paradeMode?'rollforcomp.parade.v1':CAREER_SAVE_KEY;
const currentCatalog=DESK_VERSION,careerVersion='wonderland-v3',packs=new Map();
const saveCatalog=version=>isParade(version)===paradeMode;
const fetchCatalog=async version=>{
 const response=await fetch('./catalog/'+version+'.json');
 if(!response.ok)throw Error('Couldn’t load the case catalog.');
 const value=await response.json();
 if(value.version!==version)throw Error('Catalog version mismatch.');
 return value;
};
const loadPack=async version=>{
 if(![PARADE_VERSION,PARADE_ENCORE_VERSION,'wonderland-v1','wonderland-v2',careerVersion,MAIL_BANK_VERSION,RISK_CATALOG_VERSION,OPEN_MAIL_VERSION,OPEN_TRAINING_VERSION,INSTINCT_TRAINING_VERSION,INSTINCT_VERSION,FAST_CAREER_VERSION,FAST_TRAINING_VERSION,DESK_TRAINING_VERSION,currentCatalog].includes(version))throw Error('This save needs its original catalog.');
 if(!packs.has(version)){
  const request=(async()=>{
   if(isParade(version)){
    const [base,chapter]=await Promise.all([loadPack(careerVersion),import('./parade.mjs?v=14')]);
    return chapter.paradeCatalog(base,version);
   }
   if(isDesk(version)){
    const training=version===DESK_TRAINING_VERSION;
    const [base,desk,extra]=await Promise.all([
     loadPack(training?FAST_TRAINING_VERSION:FAST_CAREER_VERSION),import('./exception-desk.mjs?v=14'),
     training?[]:Promise.all([import('./exception-backlot.mjs?v=14'),import('./exception-everafter.mjs?v=14')]).then(([b,e])=>[...b.backlot,...e.everafter])
    ]);
    return desk.exceptionDeskCatalog(base,extra,training);
   }
   if(isFastCareer(version)){
    const training=version===FAST_TRAINING_VERSION;
    const [base,fast]=await Promise.all([loadPack(training?careerVersion:INSTINCT_VERSION),import('./career-fast.mjs?v=14')]);
    return fast.fastCareerCatalog(base,training);
   }
   if(version===INSTINCT_VERSION||version===OPEN_MAIL_VERSION)return validateCatalog({...await loadPack(RISK_CATALOG_VERSION),version});
   if(version===INSTINCT_TRAINING_VERSION||version===OPEN_TRAINING_VERSION)return validateCatalog({...await loadPack(careerVersion),version});
   if(version===RISK_CATALOG_VERSION)return rebalanceCatalog(await loadPack(MAIL_BANK_VERSION));
   if(version===MAIL_BANK_VERSION)return mailBankCatalog(...await Promise.all([
    loadPack(careerVersion),
    Promise.all(MAIL_BANK_FILES.map(async name=>{
     const response=await fetch('./catalog/bank-v4/'+name+'.json');
     if(!response.ok)throw Error('Couldn’t load the '+name+' email bank.');
     return response.json();
    })),
    fetch('./catalog/wonderland-events-v4.json').then(response=>{
     if(!response.ok)throw Error('Couldn’t load the shift event email.');
     return response.json();
    })
   ]));
   if(version===careerVersion)return careerCatalog(...await Promise.all([loadPack('wonderland-v2'),fetchCatalog(version)]));
   return validateCatalog(await fetchCatalog(version));
  })();
  packs.set(version,request);
  request.catch(()=>packs.delete(version));
 }
 return packs.get(version);
};
function usePack(value){pack=value;byId=new Map([...value.cases,...(value.bulletins??[])].map(c=>[c.id,c]));}
const seed=()=>[...crypto.getRandomValues(new Uint32Array(2))].map(n=>n.toString(16).padStart(8,'0')).join('');
let state={schema:1,screen:'welcome',run:null,selected:'welcome',folder:'inbox',pane:'mail'},pack,byId,saveBlocked=false,recoveryMessage='',animate=false,lastRaw=null,storageUnavailable=false,foreignSave=false,starting=false;
let sound=false,audio=null,inboxScroll=0,diceFinish='standard';
try{
 sound=localStorage.getItem('rollforcomp.audio')==='on';
 diceFinish=localStorage.getItem(paradeMode?'rollforcomp.parade.dice-finish':'rollforcomp.dice-finish')==='clawback'?'clawback':'standard';
}catch{}
const setNotice=message=>{$('#notice').textContent=message;};
const restore=async()=>{
 let raw;
 try{raw=localStorage.getItem(SAVE_KEY);lastRaw=raw;}catch{storageUnavailable=true;recoveryMessage='This browser won’t save progress. The game still runs until you close or reload this tab.';}
 let version=paradeMode?PARADE_ENCORE_VERSION:careerVersion;
 if(raw)try{version=JSON.parse(raw)?.run?.catalog??version;}catch{}
 try{usePack(await loadPack(version));}
 catch{
  if(!raw||version===currentCatalog){message.innerHTML='<article><h1>Inbox unavailable</h1><p>The case catalog couldn’t load. Reload to try again.</p></article>';return;}
  try{usePack(await loadPack(paradeMode?PARADE_ENCORE_VERSION:careerVersion));}catch{message.innerHTML='<h1>Inbox unavailable</h1>';return;}
 }
 if(raw){
  try{if(!saveCatalog(version))throw Error('Different save slot');state=decodeSave(raw,pack);}
  catch{saveBlocked=true;recoveryMessage='This save could not be opened. It hasn’t been overwritten. You can export it, import another saved game, or start over.';}
 }
 render();if(recoveryMessage)setNotice(recoveryMessage);
 if(!paradeMode&&state.run?.mode==='training')void loadPack(currentCatalog).catch(()=>{});
};
function canWrite(){
 if(foreignSave||saveBlocked)return false;
 if(storageUnavailable)return true;
 try{
  if(localStorage.getItem(SAVE_KEY)===lastRaw)return true;
  foreignSave=true;setNotice('Another tab saved progress. Reload this page before continuing.');render();return false;
 }catch{return true;}
}
function save(){
 if(!canWrite())return;
 try{const raw=JSON.stringify(state);localStorage.setItem(SAVE_KEY,raw);lastRaw=raw;}
 catch{setNotice('Progress could not be saved on this device.');}
}
window.addEventListener('storage',e=>{
 if(e.key!==SAVE_KEY||e.newValue===lastRaw||!pack)return;
 foreignSave=true;setNotice('Another tab saved progress. Reload this page before continuing.');render();
});
function tone(face){
 if(!sound||face===null)return;
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)();
  const out=audio.createGain(),now=audio.currentTime;
  out.gain.setValueAtTime(.08,now);out.gain.exponentialRampToValueAtTime(.001,now+.22);out.connect(audio.destination);
  for(const [i,f] of (face===20?[440,660,880]:face===1?[208,155]:[330,440]).entries()){
   const osc=audio.createOscillator();osc.type='triangle';osc.frequency.value=f;osc.connect(out);osc.start(now+i*.045);osc.stop(now+.19+i*.035);
  }
 }catch{}
}
function focusMessage(){message.querySelector('h1')?.focus({preventScroll:true});if(matchMedia('(max-width:760px)').matches)window.scrollTo(0,0);}
const tag=c=>'<span class="tag '+esc(c.park)+'">'+esc(pack.parks[c.park])+'</span>';
const die=(face,moving=false)=>{
 const cursed=diceFinish==='clawback'&&cursedUnlocked(state.run);
 const [back,rim,top,front,edge,number]=cursed?['#25162f','#a879cb','#5f3567','#48244b','#c9a2dc','#ffe9ac']:
  ['#18365e','#8fbaff','#679ee1','#386da9','#a9c8f6','#fff'];
 return '<svg class="die'+(moving?' flick':'')+'"'+(cursed?' data-finish="clawback"':'')+' viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2 5 13 5 34 24 46 43 34 43 13Z" fill="'+back+'" stroke="'+rim+'"/><path d="M24 2 43 13 33 15 24 8 15 15 5 13Z" fill="'+top+'"/><path d="M24 8 38 34 10 34Z" fill="'+front+'" stroke="'+edge+'"/><path d="M5 13 15 15 10 34 5 34M43 13 33 15 38 34 43 34M10 34 24 46 38 34" fill="none" stroke="'+rim+'"/>'+
 (cursed?'<path d="M11 17l5 4-3 3m24-7-5 4 3 3m-14 13 3 3 3-3" fill="none" stroke="#dfb876" stroke-width="1.2"/>':'')+
 '<text x="24" y="29" fill="'+number+'" text-anchor="middle" font-size="11" font-weight="800">'+(face??'?')+'</text></svg>';
};
const rankTag=c=>caseRank(c)?'<span class="case-rank">'+esc(SUPPORT_RANKS[caseRank(c)])+'</span>':'';
function row(c,selected,extra=''){
 return '<button type="button" class="mail" data-case="'+esc(c.id)+'" '+(selected===c.id?'aria-current="true"':'')+'><span class="mail-from"><span>'+esc(c.sender)+'</span>'+extra+'</span><strong>'+esc(c.subject)+'</strong><span class="case-tags">'+tag(c)+rankTag(c)+'</span></button>';
}
const paradeWelcome={id:'welcome',park:'resort',sender:'June Alvarez',subject:'The Wrong Parade'};
const welcome={id:'welcome',park:'resort',sender:'June Alvarez',subject:'Welcome to The Exception Desk'};
function renderFolders(){
 const r=state.run,openItems=r?review(r).unresolved:[],hasBulletins=!!(pack.bulletins?.length&&r?.mode==='full');
 folders.innerHTML=[['inbox','Inbox',r?(finished(r)?0:r.queue.length):1],['sent','Sent',r?.entries.length??0],...(openItems.length?[['waiting','Waiting on',openItems.length]]:[]),...(hasBulletins?[['bulletins','Staff mail',null]]:[])].map(([id,label,count])=>'<button type="button" class="folder" data-folder="'+id+'" '+(state.folder===id?'aria-current="page"':'')+'>'+label+(count!==null?' <span>'+count+'</span>':'')+'</button>').join('');
 const group=state.folder==='sent'?'Sent':state.folder==='review'?'Performance review':state.folder==='bulletins'?'Staff mail':state.folder==='waiting'?'Waiting on':'Inbox';
 let rows='';
 if(!r)rows=row(paradeMode?paradeWelcome:welcome,state.selected);
 else if(state.folder==='bulletins')rows=(pack.bulletins??[]).map(c=>row(c,state.selected)).join('');
 else if(state.folder==='review')rows='<p class="empty"><strong>June Alvarez</strong><br>Your shift handover</p>';
 else if(state.folder==='waiting')rows=openItems.slice().reverse().map(e=>row(byId.get(e.id),state.selected,'<span>'+esc(outcomeLabel(e))+'</span>')).join('');
 else if(state.folder==='sent')rows=r.entries.slice().reverse().map(e=>row(byId.get(e.id),state.selected,'<span>'+esc(outcomeLabel(e))+'</span>')).join('');
 else if(state.folder==='inbox'&&!finished(r))rows=r.queue.map(q=>{
  const c=byId.get(q.id),left=c.deadline?Math.max(0,q.arrived+c.deadline-r.entries.length):null;
  return row(c,state.selected,q.prior?'<span>Follow-up</span>':left!==null?'<span class="'+(!left?'late':'due')+'">'+(!left?'Window passed':'Due in '+left)+'</span>':'');
 }).join('');
 inbox.innerHTML='<div class="list-head"><h2>'+group+'</h2>'+(r?.dutyFocus&&state.folder==='inbox'?'<span class="duty-focus">'+esc(r.dutyFocus)+'</span>':'')+(r?'<span>'+r.entries.length+' / '+r.limit+' handled</span>':'')+'</div>'+(rows||'<p class="empty">'+(state.folder==='sent'?'No replies filed yet.':state.folder==='inbox'&&r&&finished(r)?r.mode==='training'?'Training complete. Use Start shift in the top bar to clock in.':'Shift complete. Read Performance review or use Start shift in the top bar.':'No messages in this folder.')+'</p>');
}
const back=()=>'<button class="secondary mobile-back" type="button" data-act="back">← Back to list</button>';
function layout(title,meta,body){return '<article>'+(state.folder==='review'?'':back())+meta+'<h1 tabindex="-1">'+esc(title)+'</h1>'+body+'</article>';}
function render(){
 if(!pack)return;
 const r=state.run, fast=paradeMode||isFastCareer(r?.catalog), endedRank=r?.endedEarly?review(r).nextRank:r?.rank??0;
 const desk=!paradeMode&&(!r||isDesk(r.catalog));
 $('#mail-brand').textContent=desk?'Exception Desk':'Guest Relations';
 document.title=paradeMode?'The Wrong Parade · RollForComp':desk?'RollForComp · The Exception Desk':'RollForComp · Wonderland World';
 $('#support-rank').textContent=saveBlocked||foreignSave?'':paradeMode?'Special assignment':SUPPORT_RANKS[endedRank];
 shell.dataset.pane=state.pane==='list'?'list':'mail';
 document.documentElement.toggleAttribute('data-quick-mail',fast);
 $('#search').hidden=fast;
 $('#search').disabled=fast||!state.run||saveBlocked||foreignSave;
 const complete=!!state.run&&finished(state.run)&&!saveBlocked&&!foreignSave, reviewButton=$('#performance-review');
 const reviewLabel=state.run?.mode==='training'?'Training recap':'Performance review';
 const newReview=complete&&!state.reviewSeen&&state.folder!=='review';
 const shiftButton=$('#shift-control'),activeFull=r?.mode==='full'&&!finished(r);
 shiftButton.hidden=saveBlocked||foreignSave||(!complete&&r?.mode==='training');
 shiftButton.disabled=starting;
 shiftButton.textContent=activeFull?'End shift':paradeMode&&complete?'Replay shift':'Start shift';
 shiftButton.toggleAttribute('data-end',activeFull);
 reviewButton.hidden=!complete;
 $('#review-label').textContent=reviewLabel;
 $('#review-badge').hidden=!newReview;
 reviewButton.toggleAttribute('data-ready',newReview);
 if(complete&&state.folder==='review')reviewButton.setAttribute('aria-current','page');
 else reviewButton.removeAttribute('aria-current');
 renderFolders();
 if(foreignSave){message.innerHTML=layout('This game is open in another tab','', '<p>Reload to pick up the latest saved progress.</p><div class="actions">'+btn('Reload the game','reload','primary')+'</div>');return;}
 if(saveBlocked){
  message.innerHTML=layout('Your saved game needs attention','', '<p>'+esc(recoveryMessage)+'</p><div class="actions">'+btn('Export saved data','export')+btn('Import a save','import')+btn('Start over','reset','primary')+'</div>');return;
 }
 if(!state.run&&paradeMode){
  message.innerHTML=layout(paradeWelcome.subject,tag(paradeWelcome),'<div class="from">From: June Alvarez · Guest Relations Lead<br>To: You</div><div class="mailbody"><p><strong>Special assignment · 10 emails</strong></p><p>EverAfter’s finale needs a king. Backlot has one with a freight cart and an operator at lunch. Both parks have already told the sponsor the problem is solved.</p><p>Open any email, pick a reply, and roll. Replies move the clock, and whoever turns up at the parade will be your problem.</p><p>This assignment saves separately. It won’t change your career, rank, or unlocked dice.</p></div><div class="actions">'+btn('Open the parade inbox','training','primary')+'</div>');
  return;
 }
 if(!state.run){
  message.innerHTML=layout(welcome.subject,tag(welcome),'<div class="from">From: June Alvarez · Guest Relations Lead<br>To: You</div><div class="mailbody"><p>We hired you from outside because everyone inside already has a version of what happened. You don’t report to <strong>Backlot Studio</strong> or <strong>EverAfter Kingdom</strong>. You’re authorized to make the call. Please try not to become version four.</p><p>Intake has already taken a swing at almost everything you’ll see. Pick a reply, roll if there’s a promise to keep, and see what comes back.</p><p>First up: Transport sent a family to the wrong park. Dining says breakfast is in twelve minutes.</p><p>June</p></div><div class="actions">'+btn('Open the shuttle complaint','training','primary')+'</div>');return;
 }
 if(state.folder==='bulletins'){
  const c=byId.get(state.selected);
  if(c)message.innerHTML=layout(c.subject,tag(c),'<div class="from">From: '+esc(c.sender)+'<br>To: Staff</div><div class="mailbody"><p>'+esc(c.body)+'</p><p class="muted">Staff mail · No reply needed.</p></div>');
  else message.innerHTML=layout('Staff mail','', '<p class="muted">Notes from around the resort. None are part of your shift queue.</p>');
  return;
 }
 const entry=r.entries.find(e=>e.id===state.selected), c=byId.get(state.selected);
 if(state.folder==='review'||state.screen==='review'&&state.selected==='review'){renderReview(r);return;}
 if(entry&&c){renderCase(c,r,entry);return;}
 if(c&&r.queue.some(q=>q.id===c.id)&&!finished(r)){renderCase(c,r);return;}
 const completeCopy=r.mode==='training'?'Use Start shift in the top bar to clock into your first full shift.':
  'Read June’s handover in Performance review, or use Start shift to clock in again.';
 message.innerHTML=layout(complete?(r.mode==='training'?'Training complete':'Shift complete'):'Choose a message','',
  '<p class="mailbody">'+(complete?completeCopy:'Choose any available email from the inbox.')+'</p>');
}
const priorRoute=c=>'<p class="route-note"><strong>First pass:</strong> '+esc(c.referral)+'</p>';
function renderCase(c,r,e=null){
 const desk=isDesk(r.catalog),quick=isFastCareer(r.catalog),fast=paradeMode||quick;
 const d=draftFor(r,c.id),q=r.queue.find(x=>x.id===c.id),o=choiceFor(c,d.choice),valid=allowed(r,c,o);
 const deadline=q&&c.deadline?Math.max(0,q.arrived+c.deadline-r.entries.length):null;
 const evidenceHtml=fast?'':'<section class="evidence" aria-label="Trusted resort records"><h2>Resort records</h2>'+c.records.map(rec=>'<details data-record="'+esc(rec.id)+'" '+(d.records.includes(rec.id)?'open':'')+'><summary>'+esc(rec.label)+'</summary><p>'+esc(rec.text)+'</p></details>').join('')+'</section>';
 let content='<div class="from">From: '+esc(c.sender)+'<br>To: '+(desk?'The Exception Desk':'Guest Relations')+'</div>'+
  (desk?(c.direct?'<p class="route-note"><strong>Direct to the desk</strong></p>':
    priorRoute(c)):'')+'<div class="mailbody"><p>'+esc(c.body)+'</p>'+
  (quick&&c.fastFacts?.length?'<p class="mail-context">'+c.fastFacts.map(esc).join(' ')+'</p>':'')+(c.blocked?'<p class="blocked">[Blocked by security policy]</p>':'')+'</div>';
 const prior=q?.prior??e?.prior;
 const sponsor=prior?.id==='parade-gus'?paradeSponsorBeat(r):null;
 if(sponsor&&!e)content+='<p class="awaiting"><strong>From Publicity:</strong> '+esc(sponsor.end)+'</p>';
 if(prior)content+='<p class="awaiting"><strong>Earlier reply:</strong> '+esc(prior.reply?'“'+prior.reply+'”':prior.choice)+' · '+esc(prior.subject)+'</p>';
 if(e){
  const award=(e.bonusAwarded?'<p class="bonus-note"><strong>Finance bonus earned.</strong> On an unrelated note, June would like a word.</p>':'')+
   (e.unlockFinish?'<p class="bonus-note"><strong>New dice finish: The Clawback.</strong> Something is scratching inside the box. Equip it in Help and settings.</p>':'');
  const evidenceResult=e.unchecked?
   '<p class="muted">'+(e.uncheckedReward?'June saw the reply land. She’ll take another call from you this shift.':
    (quick||paradeMode&&e.choiceId==='blue')?'June saw the gamble come back. She’s making a note in your file.':'June saw the unchecked reply come back. She’s making a note in your file.')+'</p>':'';
  const roll=e.face===null?(e.status==='Handed off'?'Filed and assigned':'Filed without a roll'):'Rolled '+e.face+(e.assisted?' · June helped':'');
  const guidance=r.mode==='training'&&e.face!==null?(e.face===1?'A natural 1 causes a setback even with help.':e.face===20?'A natural 20 succeeds on its own.':e.assistImpact?'June’s help improved what you were able to deliver.':e.assisted?'June helped, but it didn’t change this outcome.':'The die decided whether the park could deliver your reply.'):'';
  const next=r.queue[0]&&!finished(r)?'<button type="button" class="primary" data-case="'+esc(r.queue[0].id)+'">Open next email</button>':'';
  const filed='<section class="sent-reply" aria-label="Reply sent"><h2>Reply sent</h2><p>'+esc(e.reply??e.choice)+'</p></section>'+evidenceHtml;
  const outcome='<section class="result" data-tier="'+esc(e.tier)+'" aria-labelledby="filed"><div class="result-title">'+(e.face===null?'':die(e.face,animate))+'<div><p class="muted">'+roll+(e.unchecked?(quick||paradeMode&&e.choiceId==='blue'?' · Off script':' · Unchecked'):'')+'</p><h2 id="filed" tabindex="-1">'+esc(outcomeLabel(e))+'</h2></div></div><p>'+esc(e.line)+'</p>'+(e.remedy?'<p><strong>Required remedy:</strong> '+esc(e.remedy)+'</p>':'')+(guidance?'<p class="muted">'+esc(guidance)+'</p>':'')+evidenceResult+award+'</section>';
  const inInbox=state.folder==='inbox';
  const actions=(inInbox?next:'')+(r.mode==='full'?btn('Share this result','share'):'');
  content=inInbox
   ?outcome+(actions?'<div class="actions result-actions">'+actions+'</div>':'')+'<details class="filed-context"><summary>View original email and filed reply</summary>'+content+filed+'</details>'
   :content+filed+outcome+(actions?'<div class="actions">'+actions+'</div>':'');
  animate=false;
 }else{
  const canRoll=!!o&&(o.target!==null||valid.unchecked);
  const preview=o?'<span class="muted">To '+esc(c.sender)+'</span><p>'+esc(replyFor(c,o,d))+'</p>'+
   (o.riskNote?'<p class="muted">'+esc(o.riskNote)+'</p>':'')+
   (o.clueDraft&&d.records.includes(o.clueDraft.record)?'<span class="clue-update">Updated after checking resort records</span>':''):'';
  const composerPreview=!o?'':fast?'<details class="reply-preview compact-draft"><summary>Preview the exact reply</summary>'+preview+'</details>':'<div class="reply-preview">'+preview+'</div>';
  const rollLabel=o?.refundAction==='full'?'Pay refund &amp; roll for review':o?.refundAction==='short'?'Pay minus tax &amp; roll':
   o?.refundAction==='deny'?'Deny refund &amp; roll':o?.closeCheck?'Send reply &amp; roll follow-through':valid.unchecked?(fast?'Roll &amp; send':'Roll &amp; send unchecked'):'Roll d20 &amp; send';
  const evidenceNote=!o?'':valid.expired?'<p class="awaiting">This offer has expired. You can send it, but the resort cannot deliver it.'+(valid.unchecked&&!fast?' The draft is also unchecked.':'')+'</p>':
   valid.unchecked?(fast?'':'<p class="awaiting"><strong>Unchecked reply.</strong> You haven’t read all the records behind this draft.</p>'):'';
  if(deadline!==null)content+='<p class="awaiting">'+(deadline?esc(c.deadlineLabel??'The window closes')+' after '+deadline+(deadline===1?' more reply.':' more replies.'):esc(c.expired??'The time-sensitive options have expired. You can still handle the case.'))+'</p>';
  if(c.kind==='escalation')content+='<p class="awaiting">Escalation required. This case does not use dice.</p>';
  if(c.training&&c.blocked)content+='<p class="muted image-help">The resort blocks image previews. This notice doesn’t tell you whether the claim is true.</p>';
  content+=evidenceHtml+'<section class="composer" aria-labelledby="reply-title"><h2 id="reply-title">Choose your reply</h2><div role="group" aria-labelledby="reply-title">'+c.choices.filter(choice=>!choice.sponsorOnly||sponsor?.live).map(choice=>{
   const a=allowed(r,c,choice),expired=!!a.expired&&!a.ok;
   return '<label class="option"><input type="radio" name="choice" value="'+esc(choice.id)+'" '+(d.choice===choice.id?'checked':'')+' '+(expired?'disabled':'')+'><span><strong>'+esc(choice.label)+'</strong>'+(quick&&a.unchecked?'<small>Off script</small>':'')+(choice.detail&&!fast?'<small>'+esc(choice.detail)+'</small>':'')+(!a.ok?'<em>'+esc(a.reason)+'</em>':'')+'</span></label>';
  }).join('')+'</div>'+composerPreview+evidenceNote+'<div class="actions">'+(canRoll&&!valid.unchecked?'<label class="action-help"><input id="assist" type="checkbox" '+(d.assist&&r.calls>0?'checked':'')+' '+(r.calls<1?'disabled':'')+'> Ask June for help ('+r.calls+' left)</label>'+(d.assist&&r.calls>0&&c.lead?'<p class="lead-tip">June: '+esc(c.lead)+'</p>':''):'<span class="action-help">'+(valid.unchecked?(fast?'You’re making this call without June.':'June cannot help on an unchecked roll.'):o?'No roll required.':'Select a reply to continue.')+'</span>')+'<button type="button" class="primary" data-act="file" '+(!valid.ok?'disabled':'')+'>'+(canRoll?die(null)+rollLabel:'File reply')+'</button></div></section>';
 }
 const warning=r.mode==='full'&&r.strikes?'<div class="warning" role="status"><span class="strikes" aria-hidden="true">'+[0,1,2].map(i=>'<i class="'+(i<r.strikes?'filled':'')+'"></i>').join('')+'</span><strong>Warning '+r.strikes+' of 3.</strong> A natural 20 clears them.</div>':'';
 message.innerHTML=layout(c.subject,warning+'<div class="topline">'+tag(c)+rankTag(c)+'<span class="muted">'+esc(c.land)+(c.training?' · Training':'')+'</span></div>',content);
}
function renderReview(r){
 if(r.mode==='training'){
  message.innerHTML=layout('Training complete',tag(welcome),'<div class="mailbody"><p><strong>June:</strong> '+esc(r.entries[0]?.line??'The shuttle reply is filed.')+'</p><p>That was one complaint. Now you’ll have three in front of you at a time. Pick the one you can help, or the one that can’t wait.</p><p>Reading emails won’t move the clock. Sending replies will.</p><p>Use <strong>Start shift</strong> in the top bar when you’re ready.</p></div>');return;
 }
 const v=review(r),won=v.win,miss=v.miss,quick=isFastCareer(r.catalog),desk=isDesk(r.catalog);
 const open=v.unresolved.at(-1),promoted=v.nextRank>v.rank,demoted=v.nextRank<v.rank;
 const rank=SUPPORT_RANKS[v.rank],nextRank=SUPPORT_RANKS[v.nextRank];
 const commitments=paradeMode?r.entries.filter(e=>['parade-gus','parade-curtain','parade-crown'].includes(e.id)||e.id.startsWith('parade-sponsor-')):[];
 if(quick){
  const quotes=[v.defining??won,miss].filter((e,i,items)=>e?.reply&&items.findIndex(x=>x?.id===e.id)===i);
  commitments.push(...quotes);
 }
 const recap=commitments.length?'<section class="review commitments"><h2>What you put in writing</h2>'+commitments.map(e=>'<div><strong>'+esc(e.subject)+'</strong><blockquote>'+esc(e.reply)+'</blockquote><p>'+esc(e.line)+'</p></div>').join('')+'</section>':'';
 const rankLine=paradeMode?'<p class="muted">Special assignment. Your career and unlocks are unchanged.</p>':promoted?'<p class="promotion"><strong>Promoted to '+nextRank+'.</strong> Your next shift adds '+nextRank+' cases alongside the earlier queues.</p>':
  demoted?'<p class="promotion"><strong>Moved to '+nextRank+'.</strong> You can earn your former rank back on a strong shift.</p>':
  '<p class="muted">Next shift: '+rank+'.'+(v.rank<SUPPORT_RANKS.length-1?' A strong full shift earns '+SUPPORT_RANKS[v.rank+1]+'.':' You can receive cases from every queue.')+'</p>';
 const grade=paradeMode&&v.grade==='Probation passed'?'Parade shift passed':paradeMode&&v.grade==='Probation extended'?'Parade shift needs a follow-up':v.grade;
 message.innerHTML=layout(grade,tag(welcome),'<section class="review"><h2>June’s handover</h2>'+
  '<p>'+esc(v.reason)+'</p>'+rankLine+
  (won?'<p><strong>Good call:</strong> '+esc(won.choice)+' · '+esc(won.subject)+'.</p>':'')+
  (miss?'<p><strong>Next time:</strong> '+esc(miss.reason||'Make a smaller promise you can confirm before sending.')+' <span class="muted">From “'+esc(miss.subject)+'”.</span></p>':'')+
  (open?'<p><strong>Still on the desk:</strong> '+esc(open.subject)+'.</p>':'<p>No guest cases from this shift are still open.</p>')+
  (v.busPhotoMiss?'<p><strong>Last bus:</strong> The family got home and the refund went through. The photo didn’t happen.</p>':'')+
  (v.publicityOpen?'<p><strong>Internal follow-up:</strong> Publicity still has to decide what to do with the empty-lane photo.</p>':'')+
  (quick&&r.careerEpisode===1&&v.defining?'<p>Someone is going to take your parade reply literally tomorrow.</p>':v.pending?(paradeMode?'<p>The parade handoff wasn’t filed before you clocked out.</p>':'<p>A related message is waiting for a later draw.</p>'):'')+'</section>'+recap+
  '<p><strong>'+r.entries.filter(e=>e.id!=='desk-empty-lane'&&guestResolved(e)).length+'</strong> resolved · <strong>'+r.entries.length+' of '+r.limit+'</strong> handled</p>'+
  '<details class="review"><summary>Review breakdown</summary><ul>'+Object.entries(v.sums).map(([k,[n,max]])=>'<li>'+k[0].toUpperCase()+k.slice(1)+': '+(max?n+' / '+max:'Not applicable')+'</li>').join('')+'</ul></details>'+
  (paradeMode?'<p class="muted">Use <strong>Replay shift</strong> to try a different approach, or <a href="./exception-desk.html">return to your career</a>.</p>':'<p class="muted">Use <strong>Start shift</strong> in the top bar to clock in'+(promoted||demoted?' as '+nextRank:'')+'.</p>')+
  (quick&&promoted?'<p class="muted">'+esc(desk?deskBrief(v.nextRank):careerBrief(v.nextRank))+'</p>':'')+
  (won?'<div class="actions"><button type="button" class="secondary" data-act="share" data-entry="'+esc(won.id)+'">Share a shift moment</button></div>':''));
}
function pick(id){
 if(state.run?.queue.some(q=>q.id===id)&&!finished(state.run)){state.folder='inbox';state.screen='run';}
 if(state.pane==='list'&&matchMedia('(max-width:760px)').matches)inboxScroll=window.scrollY;
 state.selected=id;state.pane='mail';save();render();focusMessage();
}
function chooseFolder(id){
 state.folder=id;
 if(id==='review'){
  if(!state.run||!finished(state.run))return;
  state.reviewSeen=true;state.screen='review';state.selected='review';state.pane='mail';
  $('#review-announcement').textContent='';
 }
 else{
  state.screen=state.run?'run':'welcome';
  state.selected=id==='bulletins'?pack.bulletins?.[0]?.id:id==='waiting'?review(state.run).unresolved.at(-1)?.id:id==='sent'?state.run?.entries.at(-1)?.id:state.run?.queue[0]?.id??(state.run?null:'welcome');
  state.pane=state.run&&(id==='inbox'||id==='sent')?'list':'mail';
 }
 save();render();
 if(state.pane==='mail')focusMessage();
 else folders.querySelector('[aria-current]')?.focus();
}
async function start(mode){
 if(starting||!canWrite())return;
 if(paradeMode)mode='full';
 const old=state.run;starting=true;$('#shift-control').disabled=true;
 const rank=old?.mode==='full'?review(old).nextRank:0;
 const carry=old?.mode==='training'?{...carryFrom(old),firstCareer:true}:carryFrom(old);
 try{
  const nextPack=await loadPack(paradeMode?PARADE_ENCORE_VERSION:mode==='training'?DESK_TRAINING_VERSION:currentCatalog);if(!canWrite())return;
  usePack(nextPack);state={schema:1,screen:'run',run:newRun(pack,seed(),mode,carry,rank),selected:null,folder:'inbox',pane:'mail'};
  pick(state.run.queue[0]?.id);
  if(mode==='training')void loadPack(currentCatalog).catch(()=>{});
 }catch(err){setNotice(err.message);}finally{starting=false;$('#shift-control').disabled=false;}
}
function showSearch(){
 if($('#search').disabled)return;
 query.value='';searchRows();dialog.showModal();query.focus();
}
function searchRows(){
 const q=query.value.trim().toLocaleLowerCase(),r=state.run,visible=new Set([...r.queue,...r.entries].map(x=>x.id));records.replaceChildren();
 let total=0;
 for(const c of pack.cases.filter(x=>visible.has(x.id)))for(const rec of c.records){
  if(q&&![c.subject,c.sender,c.land,pack.parks[c.park],rec.label,rec.text,c.id].join(' ').toLocaleLowerCase().includes(q))continue;
  if(++total>25)break;
  const item=document.createElement('button');item.type='button';item.className='search-result secondary';item.dataset.openCase=c.id;item.dataset.recordId=rec.id;item.textContent=rec.label+' · '+c.subject;const snippet=document.createElement('small');snippet.textContent=rec.text.slice(0,115)+(rec.text.length>115?'…':'');item.append(snippet);records.append(item);
 }
 if(!total)records.textContent='No matching resort records in this shift.';
}
$('#help').addEventListener('click',()=>{
 const box=$('#preferences');
 if(!paradeMode) $('.prefs-copy').textContent=isFastCareer(state.run?.catalog)||!state.run?
  (isDesk(state.run?.catalog)||!state.run?'You’re the outside desk. '+deskBrief(state.run?.rank??0)+' ':'')+'Pick any available email. The facts are in the message. Choose a reply, roll when there’s a risk, and see what comes back. Sending moves the clock. A strong full shift unlocks the next rank; ending early drops you a rank.':
  'This shift keeps its original rules. Check records for context, pick a reply, and roll. The faster inbox arrives when you start your next shift.';
 box.showModal();$('#sound').checked=sound;
 $('#finish-control').hidden=!cursedUnlocked(state.run);
 $('#dice-finish').value=diceFinish;
});
$('#close-preferences').addEventListener('click',()=>$('#preferences').close());
$('#sound').addEventListener('change',e=>{sound=e.target.checked;try{localStorage.setItem('rollforcomp.audio',sound?'on':'off');}catch{}if(sound)tone(10);});
$('#dice-finish').addEventListener('change',e=>{
 if(!cursedUnlocked(state.run))return;
 diceFinish=e.target.value==='clawback'?'clawback':'standard';
 try{localStorage.setItem(paradeMode?'rollforcomp.parade.dice-finish':'rollforcomp.dice-finish',diceFinish);}catch{}
 render();
});
$('#import-file').addEventListener('change',async e=>{
 const file=e.target.files?.[0];e.target.value='';if(!file)return;
 try{
  if(file.size>1_000_000)throw Error('This file is too large to be a saved shift.');
  const raw=await file.text(),candidate=JSON.parse(raw);
  const version=candidate.run?.catalog??(paradeMode?PARADE_ENCORE_VERSION:careerVersion);
  if(!saveCatalog(version))throw Error('Import this save from its matching inbox: the career and the parade are separate.');
  const nextPack=await loadPack(version);
  const restored=decodeSave(raw,nextPack);
  if(!confirm('Replace the saved '+(paradeMode?'parade assignment':'career')+' in this browser with the imported file?'))return;
  if(localStorage.getItem(SAVE_KEY)!==lastRaw)throw Error('Another tab saved progress. Reload before importing.');
  localStorage.setItem(SAVE_KEY,raw);lastRaw=raw;usePack(nextPack);state=restored;saveBlocked=false;foreignSave=false;
  if($('#preferences').open)$('#preferences').close();render();focusMessage();setNotice('Saved game imported.');
 }catch(err){setNotice(err.message||'That save could not be imported.');}
});
$('#search').addEventListener('click',showSearch);
$('#close').addEventListener('click',()=>dialog.close());
query.addEventListener('input',searchRows);
records.addEventListener('click',e=>{
 const b=e.target.closest('[data-open-case]');if(!b)return;
 const id=b.dataset.openCase;
 state.folder=state.run.entries.some(x=>x.id===id)?'sent':'inbox';state.screen='run';
 if(state.folder==='inbox'){
  const d=draftFor(state.run,id),rec=b.dataset.recordId;
  state.run=updateDraft(state.run,id,{records:[...new Set([...d.records,rec])]});
 }
 dialog.close();pick(id);
 const detail=message.querySelector('[data-record="'+CSS.escape(b.dataset.recordId)+'"]');if(detail){detail.open=true;detail.querySelector('summary').focus();}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!pack||b.disabled)return;
 const act=b.dataset.act;
 if(act==='reload'){location.reload();return;}
 if(act==='import'){$('#import-file').click();return;}
 if(act==='share'){
  const entry=state.run?.entries.find(e=>e.id===(b.dataset.entry??state.selected));
  if(entry)import('./share-v2.mjs?v=2').then(m=>m.openShare({...entry,status:outcomeLabel(entry).split(' · ')[0]})).catch(()=>setNotice('Sharing could not open. Try again.'));
  return;
 }
 if((b.dataset.folder||b.dataset.case||['training','shift','review','back','file'].includes(act))&&!canWrite())return;
 if(b.dataset.folder){chooseFolder(b.dataset.folder);return;}
 if(b.dataset.case){pick(b.dataset.case);return;}
 switch(b.dataset.act){
 case 'training':start('training');break;
 case 'shift':{
  const r=state.run;
  if(!r){start('training');break;}
  if(finished(r)){start('full');break;}
  if(r.mode!=='full')break;
  const preview=endShift(r),v=review(preview),rank=SUPPORT_RANKS[v.rank];
  const consequence=paradeMode?'Your normal career is unaffected.':v.nextRank<v.rank?'You’ll move from '+rank+' to '+SUPPORT_RANKS[v.nextRank]+'.':'You’ll stay on Probation.';
  if(!confirm('End this shift early? '+consequence+' Your filed replies will be kept for this review.'))break;
  state.run=preview;state.screen='run';state.folder='inbox';state.selected=null;state.pane='mail';
  save();render();focusMessage();
  $('#review-announcement').textContent=consequence+' Performance review ready in the top bar.';
  break;
 }
 case 'review':chooseFolder('review');break;
 case 'back':state.pane='list';save();render();inbox.querySelector('[aria-current]')?.focus({preventScroll:true});window.scrollTo(0,inboxScroll);break;
 case 'file':{
  try{
   const id=state.selected;state.run=resolve(pack,state.run,id);tone(state.run.entries.at(-1).face);
   animate=true;save();render();$('#filed')?.focus();
   if(finished(state.run))$('#review-announcement').textContent=$('#review-label').textContent+' ready in the top bar.';
  }catch(err){$('#notice').textContent=err.message;}
  break;
 }
 case 'export':{
  const raw=localStorage.getItem(SAVE_KEY),link=document.createElement('a');
  if(raw){link.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));link.download='rollforcomp-save.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);}break;
 }
 case 'reset':if(confirm('Replace the old local save with a new career?')){saveBlocked=false;recoveryMessage='';setNotice('');save();render();focusMessage();}break;
 }
});
message.addEventListener('change',e=>{
 if(!state.run||!canWrite())return;
 const id=state.selected;
 if(e.target.name==='choice')state.run=updateDraft(state.run,id,{choice:e.target.value});
 else if(e.target.id==='assist')state.run=updateDraft(state.run,id,{assist:e.target.checked});
 else return;
 const wasAssist=e.target.id==='assist';save();render();
 (wasAssist?$('#assist'):message.querySelector('input[name="choice"]:checked'))?.focus({preventScroll:true});
});
message.addEventListener('toggle',e=>{
 if(!e.target.open||!e.target.dataset.record||!state.run||!canWrite()||state.run.entries.some(x=>x.id===state.selected))return;
 const id=state.selected,d=draftFor(state.run,id),rec=e.target.dataset.record;
 if(d.records.includes(rec))return;
 state.run=updateDraft(state.run,id,{records:[...d.records,rec]});save();render();
 message.querySelector('[data-record="'+CSS.escape(rec)+'"] summary')?.focus({preventScroll:true});
},true);
if(paradeMode){
 document.title='The Wrong Parade · RollForComp';
 document.documentElement.dataset.parade='true';
 $('.prefs-copy').textContent='Pick a reply, roll, and see what happens. Filing moves the clock. The parade saves separately from your regular career.';
 $('#parade-link').href='./';$('#parade-link').textContent='Return to career inbox';
}
restore();
