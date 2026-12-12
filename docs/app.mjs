import {SAVE_KEY,validateCatalog,newRun,finished,draftFor,choiceFor,allowed,updateDraft,resolve,review,decodeSave} from './engine.mjs?v=1';
const $=s=>document.querySelector(s), shell=$('.shell'), folders=$('#folders'), inbox=$('#inbox'), message=$('#message'), dialog=$('#lookup'), query=$('#query'), records=$('#records');
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const btn=(text,act,style='secondary')=>'<button class="'+style+'" type="button" data-act="'+act+'">'+text+'</button>';
const seed=()=>[...crypto.getRandomValues(new Uint32Array(2))].map(n=>n.toString(16).padStart(8,'0')).join('');
let state={schema:1,screen:'welcome',run:null,selected:'welcome',folder:'inbox',pane:'mail'},pack,byId,saveBlocked=false,recoveryMessage='',animate=false;
const restore=async()=>{
 try{
  const r=await fetch('./catalog/wonderland-v1.json');
  if(!r.ok)throw Error();
  pack=validateCatalog(await r.json());byId=new Map(pack.cases.map(c=>[c.id,c]));
 }catch{message.innerHTML='<article><h1>Inbox unavailable</h1><p>The case catalog couldn’t load. Reload to try again.</p></article>';return;}
 try{const raw=localStorage.getItem(SAVE_KEY);if(raw){
  try{state=decodeSave(raw,pack);}catch{saveBlocked=true;recoveryMessage='This browser has a save RollForComp can’t read. It hasn’t been overwritten. You can export it or start a new career.';}
 }}catch{recoveryMessage='This browser won’t save progress. The game still runs until you close or reload this tab.';}
 render();
};
function save(){
 if(saveBlocked)return;
 try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));}
 catch{$('#notice').textContent='Progress could not be saved on this device.';}
}
function focusMessage(){message.querySelector('h1')?.focus({preventScroll:true});if(matchMedia('(max-width:760px)').matches)window.scrollTo(0,0);}
const tag=c=>'<span class="tag '+esc(c.park)+'">'+esc(pack.parks[c.park])+'</span>';
const die=(face,moving=false)=>'<svg class="die'+(moving?' flick':'')+'" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2 5 13 5 34 24 46 43 34 43 13Z" fill="#18365e" stroke="#8fbaff"/><path d="M24 2 43 13 33 15 24 8 15 15 5 13Z" fill="#679ee1"/><path d="M24 8 38 34 10 34Z" fill="#386da9" stroke="#a9c8f6"/><path d="M5 13 15 15 10 34 5 34M43 13 33 15 38 34 43 34M10 34 24 46 38 34" fill="none" stroke="#8fbaff"/><text x="24" y="29" fill="white" text-anchor="middle" font-size="11" font-weight="800">'+(face??'?')+'</text></svg>';
function row(c,selected,extra=''){
 return '<button type="button" class="mail" data-case="'+esc(c.id)+'" '+(selected===c.id?'aria-current="true"':'')+'><span class="mail-from"><span>'+esc(c.sender)+'</span>'+extra+'</span><strong>'+esc(c.subject)+'</strong>'+tag(c)+'</button>';
}
const welcome={id:'welcome',park:'resort',sender:'June Alvarez',subject:'Welcome aboard. The shuttle isn’t.'};
function renderFolders(){
 const r=state.run;
 folders.innerHTML=[['inbox','Inbox',r?(finished(r)?0:r.queue.length):1],['sent','Sent',r?.entries.length??0],['review','Shift review',null]].map(([id,label,count])=>'<button type="button" class="folder" data-folder="'+id+'" '+(state.folder===id?'aria-current="page"':'')+' '+(id==='review'&&(!r||!finished(r))?'disabled':'')+'>'+label+(count!==null?' <span>'+count+'</span>':'')+'</button>').join('');
 const group=state.folder==='sent'?'Sent':state.folder==='review'?'Shift review':'Inbox';
 let rows='';
 if(!r)rows=row(welcome,state.selected);
 else if(state.folder==='sent')rows=r.entries.slice().reverse().map(e=>row(byId.get(e.id),state.selected,'<span>'+esc(e.status)+'</span>')).join('');
 else if(state.folder==='inbox'&&!finished(r))rows=r.queue.map(q=>{
  const c=byId.get(q.id),left=c.deadline?Math.max(0,q.arrived+c.deadline-r.entries.length):null;
  return row(c,state.selected,q.prior?'<span>Follow-up</span>':left!==null?'<span>'+(!left?'Window passed':'Due in '+left)+'</span>':'');
 }).join('');
 inbox.innerHTML='<div class="list-head"><h2>'+group+'</h2>'+(r?'<span>'+r.entries.length+' / '+r.limit+' handled</span>':'')+'</div>'+(rows||'<p class="empty">'+(state.folder==='sent'?'No replies filed yet.':'No messages in this folder.')+'</p>');
}
const back=()=>'<button class="secondary mobile-back" type="button" data-act="back">← Back to inbox</button>';
function layout(title,meta,body){return '<article>'+back()+meta+'<h1 tabindex="-1">'+esc(title)+'</h1>'+body+'</article>';}
function render(){
 if(!pack)return;
 shell.dataset.pane=state.pane==='list'?'list':'mail';
 $('#search').disabled=!state.run||saveBlocked;
 renderFolders();
 if(saveBlocked){
  message.innerHTML=layout('Your saved game needs attention','', '<p>'+esc(recoveryMessage)+'</p><div class="actions">'+btn('Export saved data','export')+btn('Start over','reset','primary')+'</div>');return;
 }
 if(!state.run){
  message.innerHTML=layout(welcome.subject,tag(welcome),'<div class="from">From: June Alvarez · Guest Relations Lead<br>To: You</div><div class="mailbody"><p>Welcome to Wonderland World. <strong>EverAfter Kingdom</strong> is the castle park. Guests book months ahead for one perfect moment. <strong>Backlot Studio</strong> is the movie park. Guests buy upgrades so they can squeeze everything into one day. We answer for both.</p><p>Open a complaint and check what we promised. Choose a reply. If it needs a roll, the d20 decides whether the plan works. It doesn’t decide whether we owe a refund or need to escalate a serious complaint.</p><p>You’ll see <strong>[Blocked by security policy]</strong> where somebody included an image. That’s normal. It doesn’t tell you whether the claim is real. Check our records.</p><p>First up: our replacement shuttle dropped a family at the wrong park. There’s a princess waiting on breakfast.</p><p>June</p></div><div class="actions">'+btn('Open the shuttle complaint','training','primary')+'</div>');return;
 }
 const r=state.run, entry=r.entries.find(e=>e.id===state.selected), c=byId.get(state.selected);
 if(state.folder==='review'||state.screen==='review'&&state.selected==='review'){renderReview(r);return;}
 if(entry&&c){renderCase(c,r,entry);return;}
 if(c&&r.queue.some(q=>q.id===c.id)&&!finished(r)){renderCase(c,r);return;}
 message.innerHTML=layout(finished(r)?'The shift is filed':'Choose a message','', '<p class="mailbody">'+(finished(r)?'Read June’s handover or revisit a reply in Sent.':'Choose any available email from the inbox.')+'</p>'+(finished(r)?btn('Open shift review','review','primary'):''));
}
function renderCase(c,r,e=null){
 const d=draftFor(r,c.id),q=r.queue.find(x=>x.id===c.id),o=choiceFor(c,d.choice),valid=allowed(r,c,o);
 const deadline=q&&c.deadline?Math.max(0,q.arrived+c.deadline-r.entries.length):null;
 const evidenceHtml='<section class="evidence" aria-label="Trusted resort records"><h2>Resort records</h2>'+c.records.map(rec=>'<details data-record="'+esc(rec.id)+'" '+(d.records.includes(rec.id)?'open':'')+'><summary>'+esc(rec.label)+'</summary><p>'+esc(rec.text)+'</p></details>').join('')+'</section>';
 let content='<div class="from">From: '+esc(c.sender)+'<br>To: Guest Relations</div><div class="mailbody"><p>'+esc(c.body)+'</p>'+(c.blocked?'<p class="blocked">[Blocked by security policy]</p>':'')+'</div>';
 const prior=q?.prior??e?.prior;
 if(prior)content+='<p class="awaiting"><strong>Earlier reply:</strong> '+esc(prior.choice)+' · '+esc(prior.subject)+'</p>';
 if(e){
  const roll=e.face===null?'Filed without a roll':'Rolled '+e.face+(e.assisted?' · June helped':'');
  content+=evidenceHtml+'<section class="result" aria-labelledby="filed"><div class="result-title">'+(e.face===null?'':die(e.face,animate))+'<div><p class="muted">'+roll+'</p><h2 id="filed" tabindex="-1">'+esc(e.status)+'</h2></div></div><p>'+esc(e.line)+'</p>'+(e.remedy?'<p><strong>Required remedy:</strong> '+esc(e.remedy)+'</p>':'')+'<p class="muted">Your reply: '+esc(e.choice)+'</p></section><div class="actions">'+(finished(r)?btn(r.mode==='training'?'Read June’s reply':'Read performance review','review','primary'):btn('Back to the queue','queue','primary'))+'</div>';
  animate=false;
 }else{
  if(deadline!==null)content+='<p class="awaiting">'+(deadline?'Some options expire after '+deadline+(deadline===1?' more reply.':' more replies.'):'The time-sensitive options have expired. You can still handle the case.')+'</p>';
  if(c.kind==='escalation')content+='<p class="awaiting">Escalation required. This case does not use dice.</p>';
  content+=evidenceHtml+'<section class="composer" aria-labelledby="reply-title"><h2 id="reply-title">Choose your reply</h2><div role="group" aria-labelledby="reply-title">'+c.choices.map(choice=>{
   const a=allowed(r,c,choice),expired=!a.ok&&a.reason.startsWith('The window');
   return '<label class="option"><input type="radio" name="choice" value="'+esc(choice.id)+'" '+(d.choice===choice.id?'checked':'')+' '+(expired?'disabled':'')+'><span><strong>'+esc(choice.label)+'</strong><small>'+esc(choice.detail)+'</small>'+(!a.ok?'<em>'+esc(a.reason)+'</em>':'')+'</span></label>';
  }).join('')+'</div><div class="actions">'+(o&&o.target!==null?'<label class="action-help"><input id="assist" type="checkbox" '+(d.assist&&r.calls>0?'checked':'')+' '+(r.calls<1?'disabled':'')+'> Ask June for help ('+r.calls+' left)</label>':'<span class="action-help">'+(o?'No roll required.':'Select a reply to continue.')+'</span>')+'<button type="button" class="primary" data-act="file" '+(!valid.ok?'disabled':'')+'>'+(o?.target!==null?die(null)+'Roll d20 &amp; send':'File reply')+'</button></div></section>';
 }
 const warning=r.mode==='full'&&r.strikes?'<p class="warning"><strong>Probation warning:</strong> '+r.strikes+' of 3. A natural 20 clears your warnings.</p>':'';
 message.innerHTML=layout(c.subject,warning+'<div class="topline">'+tag(c)+'<span class="muted">'+esc(c.land)+(c.training?' · Training':'')+'</span></div>',content);
}
function renderReview(r){
 if(r.mode==='training'){
  message.innerHTML=layout('Training complete',tag(welcome),'<div class="mailbody"><p><strong>June:</strong> That was one complaint. Now you’ll have three in front of you at a time. Pick the one you can help, or the one that can’t wait.</p><p>Reading emails and checking records won’t move the clock. Filing replies will.</p></div><div class="actions">'+btn('Clock into a full shift','next','primary')+'</div>');return;
 }
 const v=review(r);
 message.innerHTML=layout(v.grade,tag(welcome),'<section class="review"><h2>June’s handover</h2>'+
  (v.win?'<p>Good call on “'+esc(v.win.subject)+'”: '+esc(v.win.choice)+'.</p>':'<p>Next shift, check the staff record before making a promise.</p>')+
  (v.unresolved.length?'<p>Still on the desk: “'+esc(v.unresolved.at(-1).subject)+'”.</p>':'<p>Nothing from this shift is still open.</p>')+
  (v.pending?'<p>At least one related message is waiting to come back.</p>':'')+'</section>'+
  '<p><strong>'+r.entries.filter(e=>e.status==='Resolved').length+'</strong> resolved · <strong>'+r.entries.length+' of '+r.limit+'</strong> handled</p>'+
  '<details class="review"><summary>Review breakdown</summary><ul>'+Object.entries(v.sums).map(([k,[n,max]])=>'<li>'+k[0].toUpperCase()+k.slice(1)+': '+(max?n+' / '+max:'Not applicable')+'</li>').join('')+'</ul></details>'+
  '<div class="actions">'+btn('Clock into the next shift','next','primary')+'</div>');
}
function pick(id){
 state.selected=id;state.pane='mail';save();render();focusMessage();
}
function chooseFolder(id){
 state.folder=id;
 if(id==='review'){state.screen='review';state.selected='review';state.pane='mail';}
 else{
  state.screen=state.run?'run':'welcome';
  state.selected=id==='sent'?state.run?.entries.at(-1)?.id:state.run?.queue[0]?.id??(state.run?null:'welcome');
  state.pane=id==='inbox'&&state.run?'list':'mail';
 }
 save();render();if(state.pane==='mail')focusMessage();
}
function start(mode){
 const old=state.run,carry=old?.mode==='full'?{clock:old.clock,misses:old.misses,pending:[...old.pending,...old.queue.filter(q=>q.prior).map(q=>({id:q.id,prior:q.prior,after:old.clock}))]}:null;
 state={schema:1,screen:'run',run:newRun(pack,seed(),mode,carry),selected:null,folder:'inbox',pane:'mail'};
 pick(state.run.queue[0]?.id);
}
function showSearch(){
 if($('#search').disabled)return;
 query.value='';searchRows();dialog.showModal();query.focus();
}
function searchRows(){
 const q=query.value.trim().toLocaleLowerCase(),r=state.run,visible=new Set([...r.queue,...r.entries].map(x=>x.id));records.replaceChildren();
 let total=0;
 for(const c of pack.cases.filter(x=>visible.has(x.id)))for(const rec of c.records){
  if(q&&![c.subject,c.sender,c.land,pack.parks[c.park],rec.label,c.id].join(' ').toLocaleLowerCase().includes(q))continue;
  if(++total>25)break;
  const item=document.createElement('button');item.type='button';item.className='search-result secondary';item.dataset.openCase=c.id;item.dataset.recordId=rec.id;item.textContent=rec.label+' · '+c.subject;records.append(item);
 }
 if(!total)records.textContent='No matching resort records in this shift.';
}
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
 if(b.dataset.folder){chooseFolder(b.dataset.folder);return;}
 if(b.dataset.case){pick(b.dataset.case);return;}
 switch(b.dataset.act){
 case 'training':start('training');break;
 case 'next':start('full');break;
 case 'review':chooseFolder('review');break;
 case 'queue':chooseFolder('inbox');break;
 case 'back':state.pane='list';save();render();inbox.querySelector('[aria-current]')?.focus();break;
 case 'file':{
  try{
   const id=state.selected;state.run=resolve(pack,state.run,id);state.folder='sent';animate=true;save();render();$('#filed')?.focus();
  }catch(err){$('#notice').textContent=err.message;}
  break;
 }
 case 'export':{
  const raw=localStorage.getItem(SAVE_KEY),link=document.createElement('a');
  if(raw){link.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));link.download='rollforcomp-save.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);}break;
 }
 case 'reset':if(confirm('Replace the old local save with a new career?')){saveBlocked=false;recoveryMessage='';save();render();focusMessage();}break;
 }
});
message.addEventListener('change',e=>{
 if(!state.run)return;
 const id=state.selected;
 if(e.target.name==='choice')state.run=updateDraft(state.run,id,{choice:e.target.value});
 else if(e.target.id==='assist')state.run=updateDraft(state.run,id,{assist:e.target.checked});
 else return;
 const wasAssist=e.target.id==='assist';save();render();
 (wasAssist?$('#assist'):message.querySelector('input[name="choice"]:checked'))?.focus({preventScroll:true});
});
message.addEventListener('toggle',e=>{
 if(!e.target.open||!e.target.dataset.record||!state.run||state.run.entries.some(x=>x.id===state.selected))return;
 const id=state.selected,d=draftFor(state.run,id),rec=e.target.dataset.record;
 if(d.records.includes(rec))return;
 state.run=updateDraft(state.run,id,{records:[...d.records,rec]});save();render();
 message.querySelector('[data-record="'+CSS.escape(rec)+'"] summary')?.focus({preventScroll:true});
},true);
restore().then(()=>{if(recoveryMessage)$('#notice').textContent=recoveryMessage;});
