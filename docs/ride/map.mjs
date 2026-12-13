import {CLOSE,GATE,LOST,SNACK,locations,dayKey,validDay,daily,from,pathTo,parkOpen,readyAt,apply,restore} from './engine.mjs?v=1';
const $=s=>document.querySelector(s);
const date=dayKey(), requested=new URLSearchParams(location.search).get('day');
const p=daily(validDay(requested)?requested:date), key='onelastride.v1.'+p.day;
let stored=null;
try{stored=JSON.parse(localStorage.getItem(key)??'null');}catch{}
let {state:s,history}=restore(p,stored), askReset=false, showShare=false;
const shortTime=t=>{const m=20*60+15+t;return `${Math.floor(m/60)%12||12}:${String(m%60).padStart(2,'0')}`;};
const time=t=>shortTime(t)+' PM';
const label=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(p.day+'T00:00:00Z'));
$('#day').dateTime=p.day;$('#day').textContent=label;
$('#today').hidden=p.day===date;
const icons={
 coaster:'<path d="M2 15q3-13 6-7 2 8 6 1 4-9 8 5M4 18h16M7 9v9m8-6v6m4-8v8"/>',
 rocket:'<path d="M8 15c0-5 3-9 10-12 0 7-3 11-8 13zM8 11l-4 2 1 3 4-1m4 0-1 4 4-1 1-5m-9 5-3 3"/><circle cx="14" cy="9" r="1.2"/>',
 bridge:'<path d="M2 16h20M5 16V8m14 8V8M2 12q10-8 20 0m-14 4v-5m8 5v-5"/>',
 castle:'<path d="M4 20V8h4v4h8V8h4v12zm6 0v-4a2 2 0 0 1 4 0v4m-3-8V4h5l-2 2 2 2h-5"/>',
 bag:'<rect x="5" y="8" width="14" height="12" rx="2"/><path d="M9 8V5h6v3m-6 3v6m6-6v6"/>',
 churro:'<path d="m7 19-3-3L16 4a2.2 2.2 0 0 1 3 3L7 19zm1-5 3 3m0-6 3 3m0-6 3 3M2 7l1-1m3-2 1-1m13 13 1-1"/>',
 gate:'<path d="M4 20V8m16 12V8M4 10a8 8 0 0 1 16 0M7 20v-7m5 7v-8m5 8v-7M4 15h16"/>'
};
const icon=id=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${icons[id]}</svg>`;
const visited=(a,b)=>s.route.some((n,i)=>i>0&&((n===a&&s.route[i-1]===b)||(n===b&&s.route[i-1]===a)));
function line(e){
 const a=locations[e.a],b=locations[e.b],x=(a.x+b.x)/2,y=(a.y+b.y)/2;
 const detail=e.closed?'×':String(e.mins);
 const hot=!s.done&&!e.closed&&(e.a===s.at||e.b===s.at);
 return `<g class="edge ${e.closed?'closed':visited(e.a,e.b)?'visited':hot?'next':''}"><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>
  <circle cx="${x}" cy="${y}" r="15"/><text x="${x}" y="${y}" dy=".34em" text-anchor="middle">${detail}</text></g>`;
}
function renderMap(){
 $('#lines').innerHTML=p.edges.map(line).join('');
 const hops=new Map(from(p,s.at).map(e=>[e.to,e.mins]));
 $('#pins').innerHTML=Object.entries(locations).map(([id,a])=>{
  const here=id===s.at,walk=hops.get(id),ok=walk!==undefined&&!s.done;
  const detail=a.kind==='ride'?(parkOpen(s)?p.wait[id]+'m line':'Line closed'):
   a.kind==='lost'?(s.bag?'Bag found':s.t>=p.pickupCutoff?'Desk closed':'Till '+shortTime(p.pickupCutoff)):
   a.kind==='snack'?(s.snack?'Snack secured':s.t>=CLOSE?'Closed':'Till 9:00'):null;
  return `<button type="button" style="--x:${a.x/7}%;--y:${a.y/4.7}%" class="pin ${a.kind} ${here?'here':''} ${ok?'reachable':''}" ${ok?'':'disabled'} data-type="walk" data-to="${id}" ${here?'aria-current="location"':''}
    aria-label="${a.name}${here?', you are here':ok?', walk '+walk+' minutes':''}${detail?', '+detail:''}">${icon(a.icon)}<span>${a.short}${detail?`<small>${detail}</small>`:''}</span></button>`;
 }).join('');
}
const minute=n=>n===1?'1 minute':n+' minutes';
const aim=(done,word,bonus=false)=>`<li class="${done?'done':''}"><i aria-hidden="true">${done?'✓':bonus?'✦':'•'}</i><span>${word}</span><small>${done?'DONE':bonus?'OPTIONAL':'TO DO'}</small></li>`;
const action=(type,title,detail)=>`<button type="button" class="action" data-type="${type}"><strong>${title}</strong><small>${detail}</small></button>`;
const controls=(undo=true)=>`<div class="tools">${undo?`<button type="button" data-ui="undo" ${history.length?'':'disabled'}>↶ Undo</button>`:''}<button type="button" data-ui="reset">Try again</button></div>`;
function render(){
 renderMap();
 const left=CLOSE-s.t,at=locations[s.at],close=s.t>=CLOSE, ready=readyAt(p,s);
 const valid=s.rides.length>0&&s.bag;
 const log=s.log.slice(-6);
 let html=`<div class="ticker"><div><span class="kicker">${close?'PARK CLOSED':'UNTIL PARK CLOSES'}</span><strong>${close?'After hours':left+' min'}</strong></div><div class="clock"><strong>${time(s.t)}</strong><span>LAST PICKUP · ${time(p.pickupCutoff)}</span></div></div>`;
 if(s.done){
  let sub=s.rides.length?`Joined the ${locations[s.rides[0].id].name} queue with ${minute(CLOSE-s.rides[0].joined)} to spare.`:'No coaster this time.';
  sub+=s.bag?' The bag made it out with you.':' The bag is staying at the park.';
  html+=`<div class="stop"><p class="kicker">EXIT RECEIPT · ${label.toUpperCase()}</p><h2 id="at-title" tabindex="-1">${valid?s.snack?'A perfect park night.':'One last ride, indeed.':'See you on the next route.'}</h2><p>${sub}</p></div>
  <ul class="goals">${aim(s.rides.length,'One last coaster')}${aim(s.bag,'Get the bag back')}${aim(s.snack,'Get a churro',true)}</ul>
  <button type="button" class="action" data-ui="share"><strong>Copy today’s result</strong><small>Share without revealing the route</small></button>
  <button type="button" class="leave route-download" data-ui="card">Save route card</button>
  ${showShare?'<textarea id="share" aria-label="Copyable puzzle result" readonly></textarea>':''}${controls()}`;
 }else{
  if(history.length===0)html+=`<p class="starter">Ride a coaster and get your bag back. A churro is a bonus. Tap a connected stop to start walking.</p>`;
  html+=`<div class="notice"><strong>${p.notice.headline}</strong> ${p.notice.detail}</div>
   <ul class="goals">${aim(s.rides.length,'One last coaster')}${aim(s.bag,'Get the bag back')}${aim(s.snack,'Get a churro',true)}</ul>
   <div class="stop"><p class="kicker">YOU ARE HERE</p><h2 id="at-title" tabindex="-1">${at.name}</h2>`;
  if(at.kind==='ride'){
   if(close)html+='<p>The entrance is closed. Guests who joined before 9:00 PM still get to ride.</p>';
   else html+=`<p>No wait is too long to join before 9:00 PM. You’ll be off the ride at <strong>${time(s.t+p.wait[s.at]+3)}</strong>.</p>`+
    action('ride','Join the line',minute(p.wait[s.at])+' wait + 3-minute ride');
  }else if(s.at===LOST){
   if(s.bag)html+='<p>Your bag is already with you.</p>';
   else if(s.t+3>p.pickupCutoff)html+=`<p>The crew leaves at ${time(p.pickupCutoff)}. There isn’t time to finish a pickup.</p>`;
   else if(ready===null)html+=close?'<p>The bag is still at a ride. Search crews stopped taking requests at park close.</p>':
    `<p>Your bag is still at <strong>${locations[p.bagRide].name}</strong>. Send someone before closing; pick it up once it comes back.</p>`+action('search','Send a search crew','1 minute here · ${p.sweep} minutes for the search');
   else if(ready>s.t)html+=`<p>Your bag is due at <strong>${time(ready)}</strong>. ${ready+3>p.pickupCutoff?'That’s too late to finish a pickup tonight.':'Wait here or come back before the desk leaves.'}</p>`+
     (ready+3<=p.pickupCutoff?action('wait','Wait for the crew',minute(ready-s.t)):'');
   else html+=`<p>Your bag is here. Finish the pickup by ${time(p.pickupCutoff)}.</p>`+action('bag','Pick up the bag','3 minutes');
  }else if(s.at===SNACK){
   if(s.snack)html+='<p>Churro secured. No need to queue twice.</p>';
   else if(close||s.t+p.snackTime>CLOSE)html+='<p>The cart can’t serve you before 9:00 PM.</p>';
   else html+=action('snack','Get a churro',minute(p.snackTime));
  }else if(s.at===GATE){
   if(!history.length)html+=`<p>${p.bagRide?'Your bag was last seen at '+locations[p.bagRide].name+'. Ask Lost &amp; Found to send a crew before 9:00 PM.':'Lost &amp; Found already has your bag.'}</p>`;
   else html+='<p>Ready to leave? You can also take another walk if you still have something to do.</p>';
  }else html+='<p>Choose an adjoining stop on the map. The numbers are walking times.</p>';
  html+='</div>';
  const go=pathTo(p,s.at,GATE).mins;
  if(history.length)html+=`<div class="lower"><button type="button" class="leave" data-type="exit">${go?'Head for the exit · '+go+'m':'Leave the park'}</button>${controls()}</div>`;
 }
 if(askReset)html+=`<div class="reset-confirm"><span>Start this day over?</span><button type="button" data-ui="reset-yes">Start over</button><button type="button" data-ui="cancel">Keep route</button></div>`;
 if(log.length)html+=`<details class="log"><summary>Recent stops</summary><ol>${log.map(e=>`<li><time>${shortTime(e.t)}</time> ${e.text}</li>`).join('')}</ol></details>`;
 $('#desk').innerHTML=html;
 if(showShare)$('#share').value=shareText();
}
function shareText(){
 const result=`${s.rides.length?'🎢':'◻'}${s.bag?' 👜':' ◻'}${s.snack?' 🥨':' ◻'}`;
 const specifics=s.rides.length?`In line with ${minute(CLOSE-s.rides[0].joined)} to spare.`:'Didn’t make the ride.';
 const url=new URL('./',location.href);url.searchParams.set('day',p.day);
 return `One Last Ride · ${p.day}\n${result}  ${specifics} ${s.snack?'Got the churro.':'No churro.'}\n${url.href}`;
}

function saveCard(){
 const names=s.route, metric=s.rides.length?`${minute(CLOSE-s.rides[0].joined)} to spare at the ride entrance`:'No coaster this time';
 const checkpoints=new Set(names), path=names.map(id=>locations[id].x+','+locations[id].y).join(' ');
 const card=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 644" width="700" height="644">
 <rect width="700" height="644" fill="#f6ecd0"/><rect width="700" height="74" fill="#193c33"/>
 <text x="32" y="49" font-family="Georgia,serif" font-size="37" fill="#fff1d1">One Last Ride</text>
 <text x="668" y="46" text-anchor="end" font-family="monospace" font-size="18" fill="#f7d6a3">${p.day}</text>
 <g transform="translate(35 72) scale(.9)">
 <path d="M275 43q130-66 165 34t-27 156-127-9-4-44-7-137z" fill="#c1d4c4"/>
 ${p.edges.map(e=>`<line x1="${locations[e.a].x}" y1="${locations[e.a].y}" x2="${locations[e.b].x}" y2="${locations[e.b].y}" stroke="${e.closed?'#a06e5c':'#b5a27b'}" stroke-width="4" ${e.closed?'stroke-dasharray="5 8"':''}/>`).join('')}
 <polyline points="${path}" fill="none" stroke="#a34633" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
 ${Object.entries(locations).map(([id,a])=>`<circle cx="${a.x}" cy="${a.y}" r="11" fill="${checkpoints.has(id)?'#245849':'#e5d6aa'}" stroke="#fff8e4" stroke-width="3"/>
 <text x="${a.x}" y="${a.y+30}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="18" font-weight="700" paint-order="stroke" stroke="#f6ecd0" stroke-width="5" fill="#244539">${a.name.replace('&','&amp;')}</text>`).join('')}
 </g>
 <text x="32" y="514" fill="#193a30" font-family="Georgia,serif" font-size="28">${metric}</text>
 <text x="32" y="550" fill="#425b4b" font-family="monospace" font-size="17">${s.bag?'Bag found':'No bag'}  /  ${s.snack?'Churro secured':'No churro'}  /  Out at ${time(s.t)}</text>
 <path d="M32 581h636" stroke="#b6a775" stroke-dasharray="4 5"/>
 <text x="32" y="612" fill="#425b4b" font-family="monospace" font-size="16">WONDERLAND WORLD / EVERAFTER KINGDOM</text></svg>`;
 const resource=URL.createObjectURL(new Blob([card],{type:'image/svg+xml'})), a=document.createElement('a');
 a.href=resource;a.download=`one-last-ride-${p.day}.svg`;a.click();
 setTimeout(()=>URL.revokeObjectURL(resource),1000);
}

const save=()=>{try{localStorage.setItem(key,JSON.stringify(history));}catch{}};
function redraw(focus){
 save();render();
 if(focus)$(focus)?.focus({preventScroll:true});
}
function perform(action){
 const next=apply(p,s,action);if(next===s)return;
 s=next;history.push(action);askReset=showShare=false;redraw('#at-title');
 $('#announcement').textContent=s.log.at(-1).text+'. It is '+time(s.t)+'.';
 if(action.type==='walk'&&locations[s.at].kind!=='path'&&matchMedia('(max-width:740px)').matches){
  const current=$('#at-title');
  if(current.getBoundingClientRect().top>innerHeight-120)current.scrollIntoView({block:'center'});
 }
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const d=b.dataset;
 if(d.type){
  if(d.type==='exit'&&(!s.bag||!s.rides.length)&&!confirm('Leave without completing both goals? You can try this day again.'))return;
  perform(d.type==='walk'?{type:d.type,to:d.to}:{type:d.type});return;
 }
 switch(d.ui){
 case 'undo':{
  const h=restore(p,history.slice(0,-1));s=h.state;history=h.history;askReset=showShare=false;redraw('#at-title');break;
 }
 case 'reset': askReset=true;render();$('[data-ui="reset-yes"]').focus();break;
 case 'cancel': askReset=false;render();$('[data-ui="reset"]').focus();break;
 case 'reset-yes': {
  const h=restore(p,[]);s=h.state;history=h.history;askReset=showShare=false;redraw('#at-title');break;
 }
 case 'card': saveCard();break;
 case 'share':
  try{await navigator.clipboard.writeText(shareText());b.querySelector('strong').textContent='Copied';$('#announcement').textContent='Result copied.';}
  catch{showShare=true;render();$('#share').focus();$('#share').select();}
  break;
 }
});
render();
