import {CLOSE,dayKey,validDay,previousDay,nodes,night,edgeOpen,hops,queueTime,crest,inWindow,stamp,
 transitions,start,act,restore,captured,medal,exitPath} from './play.mjs?v=1';
const $=s=>document.querySelector(s), put=(s,h)=>$(s).innerHTML=h;
const current=dayKey(), q=new URLSearchParams(location.search);
const day=validDay(q.get('day'))?q.get('day'):current, g=night(day), key='onelastride.v2.'+day;
const bestKey=key+'.best';
const load=(key,or)=>{try{const v=localStorage.getItem(key);return v==null?or:JSON.parse(v)}catch{return or;}};
const save=(key,val)=>{try{localStorage.setItem(key,JSON.stringify(val));}catch{}};
let {s,actions,frames}=restore(g,load(key,[])), best=load(bestKey,null);
if(!best||!Number.isInteger(best.level)||!Number.isInteger(best.t))best=null;
let audioOn=load('onelastride.chime',false)===true,audio=null, cut=null, showShare=false, replay=null, confirming=false;
const tShort=t=>{const m=20*60+15+t;return `${Math.floor(m/60)%12||12}:${String(m%60).padStart(2,'0')}`;};
const mins=n=>n+' minute'+(n===1?'':'s');
const time=t=>tShort(t)+' PM';
const label=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(day+'T00:00:00Z'));
const ref=d=>'./?edition=2&day='+d;
const icon={coaster:'♒',rocket:'✦',bridge:'⌒',bag:'◇',castle:'♜',churro:'╱',gate:'⊂',eye:'◉'};
document.documentElement.dataset.mood=g.show.mood;
$('#day').dateTime=day;$('#day').textContent=label;$('#today').hidden=day===current;
$('#yesterday').href=ref(previousDay(day));
$('#yesterday').textContent=day===current?'Yesterday’s ticket':'Previous ticket';
function checkNewDay(){
 const now=dayKey();
 if(now!==current){$('#today').href=ref(now);$('#today').textContent='New ticket ready →';$('#today').hidden=false;}
}
window.addEventListener('focus',checkNewDay);
function audioLabel(){
 $('#audio').setAttribute('aria-pressed',audioOn);
 $('#audio').textContent='Park chime: '+(audioOn?'on':'off');
}
audioLabel();
function chime(intervals=[0,7,12]){
 if(!audioOn)return;
 try{
  audio??=new (globalThis.AudioContext||globalThis.webkitAudioContext)();
  void audio.resume().catch(()=>{});const now=audio.currentTime;
  for(const [i,n] of intervals.entries()){
   const o=audio.createOscillator(),v=audio.createGain(),t=now+i*.075;
   o.type='sine';o.frequency.value=440*2**(n/12);o.connect(v);v.connect(audio.destination);
   v.gain.setValueAtTime(.045,t);v.gain.exponentialRampToValueAtTime(.001,t+.32);o.start(t);o.stop(t+.33);
  }
 }catch{}
}
const nextChange=t=>transitions(g).find(e=>e.t>t);
function edgeRow(e,v){
 const a=nodes[e.a],b=nodes[e.b],x=(a.x+b.x)/2,y=(a.y+b.y)/2,open=edgeOpen(g,e,v.t);
 const visited=v.route.some((n,i)=>i>0&&(n===e.a&&v.route[i-1]===e.b||n===e.b&&v.route[i-1]===e.a));
 const near=(e.a===v.at||e.b===v.at)&&!v.done;
 return `<g class="edge ${!open?'closed':visited?'visited':near?'next':''} ${e.timed==='bypass'?'bypass':''}">
  <title>${a.name} to ${b.name}: ${!open?(e.closed?'closed all night':e.timed==='bypass'?'opens at '+time(g.switchAt):'reopens at '+time(g.reopen)):mins(e.mins)+(e.timed==='main'&&v.t<g.switchAt?', closes at '+time(g.switchAt):'')}</title>
  <line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/><circle cx="${x}" cy="${y}" r="15"/>
  <text x="${x}" y="${y}" dy=".34em" text-anchor="middle">${open?e.mins:'×'}</text></g>`;
}
function drawMap(v){
 const available=new Map(hops(g,v.at,v.t).map(h=>[h.to,h.mins])), planning=!v.done&&replay===null;
 $('#map').dataset.light=v.t>=CLOSE?'night':v.t>=g.switchAt?'twilight':'day';
 $('#map').dataset.replay=replay!==null?'yes':'no';
 $('#mapclock').textContent=time(v.t)+(replay!==null?' · REPLAY':'');
 const latest=v.steps.at(-1)?.passed??[];
 $('#mapnote').textContent=latest.length?latest.at(-1).text:replay!==null?'The map is read-only in replay.':'Tap a connected stop to walk.';
 put('#lines',g.lines.map(e=>edgeRow(e,v)).join(''));
 put('#pins',Object.entries(nodes).map(([id,n])=>{
  if(id==='lost'&&!g.bagNight)n={...n,short:'Guest Services'};
  const here=v.at===id,dest=planning&&available.has(id);
  const detail=n.kind==='ride'?(v.t<CLOSE?queueTime(g,id,v.t)+'m line':'Closed'):
   id==='look'?'View spot':id==='lost'&&g.bagNight?(v.bag?'Bag found':'Till '+tShort(g.pickupCutoff)):id==='snack'?v.snack?'Churro ✓':v.t<CLOSE?'Till 9:00':'Closed':'';
  return `<button class="pin ${n.kind} ${here?'here':''} ${dest?'reachable':''} ${id===g.show.ride?'featured':''}" style="--x:${n.x/7}%;--y:${n.y/4.7}%" type="button"
   ${dest?'':'disabled'} data-walk="${id}" aria-label="${n.short}${here?', you are here':dest?', walk '+mins(available.get(id)):''}${detail?', '+detail:''}" ${here?'aria-current="location"':''}><b aria-hidden="true">${icon[n.icon]}</b><span>${n.short}${detail?`<small>${detail}</small>`:''}</span></button>`;
 }).join(''));
 const next=nextChange(v.t);
 put('#schedule',`<div class="next-change"><span class="kicker">${next?'NEXT CHANGE · '+tShort(next.t):'AFTER HOURS'}</span><strong>${next?next.text:'Take your time heading out.'}</strong></div>
  <details><summary>Showtimes, paths &amp; queues</summary>
  <ul>${transitions(g).map(e=>`<li class="${e.t<=v.t?'past':''}"><time>${tShort(e.t)}</time> ${e.text}</li>`).join('')}</ul>
  <p>Bramble Run: ${g.queue.west.before}m → ${g.queue.west.after}m. Moonshot: ${g.queue.east.before}m → ${g.queue.east.after}m. Your wait is locked when you join.</p>
  ${g.note?`<p><strong>${g.note.headline}:</strong> ${g.note.detail}</p>`:''}</details>`);
}
function sparks(kind){
 const col={rose:'#ffd583',gold:'#fff0b1',violet:'#e3c5ff',teal:'#b5f5db'}[g.show.mood];
 if(g.show.id==='lantern')return Array.from({length:14},(_,i)=>`<g class="spark lantern" style="--d:${i*.07}s" transform="translate(${65+i*43} ${42+(i*31)%119})"><rect x="-6" y="-9" width="12" height="18" rx="3" fill="${col}"/><path d="M-3 10h6" stroke="#eed3a2"/></g>`).join('');
 if(g.show.id==='lights')return `<g class="spark" fill="${col}">${Array.from({length:11},(_,i)=>`<rect x="${203+i*28}" y="${137+(i%2)*25}" width="13" height="17" rx="5"/>`).join('')}</g>`;
 if(g.show.id==='parade')return `<g class="spark"><path fill="${col}" d="M390 184q34-30 79-40l23-34 23 19 25-4 21 16-27 21-35-4-25 9-22 24z"/><circle cx="536" cy="140" r="3" fill="#2b2136"/></g>`;
 if(kind!=='caught'&&kind!=='ground')return '';
 return [[175,95],[360,65],[508,110]].map(([x,y],i)=>`<g class="spark" transform="translate(${x} ${y})" style="--d:${i*.17}s" fill="none" stroke="${col}" stroke-width="2.5">
 ${Array.from({length:12},(_,k)=>`<path transform="rotate(${k*30})" d="M0-14v-25m0-9v-3"/>`).join('')}</g>`).join('');
}
function drawScene(){
 const el=$('#scene');el.hidden=!cut;$('#pins').inert=Boolean(cut);
 if(!cut){el.innerHTML='';return;}
 const good=cut.status==='caught'||cut.status==='ground';
 const what=cut.status==='ground'?'Lantern Overlook':nodes[cut.id].name;
 const note=good?(cut.status==='ground'?g.show.ground:g.show.clip):
  g.show[cut.status]??'A final lap through the park. Somewhere across the lake, the show goes on.';
 put('#scene',`<div class="scene-box"><svg viewBox="0 0 700 254" aria-hidden="true">
 <path d="M0 0h700v254H0z" fill="#241c35"/><circle cx="586" cy="60" r="31" fill="#f2d9ad"/>
 <path d="M0 210q72-56 181-39l19 16v-42h29v-24h24v24h52v-48h36v48h34v-27h29v27h65v41q92-29 231 28v40H0z" fill="#423957"/>
 ${good?sparks(cut.status):''}
 <path d="M0 236Q120 260 265 206t195 4 240 12" fill="none" stroke="#dbac8b" stroke-width="5"/>
 ${cut.status==='ground'?'':'<g class="train"><path d="M255 201h65l-10 15h-48z" fill="#ec966e"/><circle cx="273" cy="217" r="5" fill="#f9e2ab"/><circle cx="300" cy="217" r="5" fill="#f9e2ab"/><path d="M268 201v-9m36 9v-9" stroke="#f7e3b9" stroke-width="4"/></g>'}
 </svg><div class="scene-caption"><span>${what.toUpperCase()} · ${time(cut.peak)}</span><strong>${note}</strong><button type="button" data-ui="dismiss">Back to map</button></div></div>`);
}
const button=(action,title,sub)=>`<button class="action" type="button" data-type="${action}"><strong>${title}</strong><small>${sub}</small></button>`;
const detail=(o,title)=>`<p class="mini"><strong>${title}</strong> ${o}</p>`;
const spoken=(st,peak)=>st==='caught'?'Inside the show window':st==='early'?'Before the show · '+mins(g.window.start-peak)+' early':
 st==='late'?'After the show · '+mins(peak-g.window.end)+' late':'Not the featured coaster';
const clocks=v=>`<div class="ticker"><div><span class="kicker">${v.t>=CLOSE?'PARK CLOSED':'UNTIL PARK CLOSES'}</span><strong>${v.t>=CLOSE?'After hours':CLOSE-v.t+' min'}</strong></div>
 <div class="clock"><strong>${time(v.t)}</strong><span>${g.bagNight?'PICKUP BY '+tShort(g.pickupCutoff):'GATES CLOSE AT 9:00'}</span></div></div>`;
function stop(v){
 const n=nodes[v.at], t=v.t, open=t<CLOSE;
 let html=`<div class="stop"><p class="kicker">YOU ARE HERE</p><h2 id="at-title" tabindex="-1">${v.at==='lost'&&!g.bagNight?'Guest Services':n.name}</h2>`;
 if(n.kind==='ride'){
  html+=open?button('ride','Join the line',`${queueTime(g,v.at,t)}m queue · reach the crest at ${tShort(crest(g,v.at,t))}`)+
   detail(spoken(stamp(g,v.at,crest(g,v.at,t)),crest(g,v.at,t)),v.at===g.show.ride?'If you join now:':'Tonight:'):'<p>The entrance is closed. Anyone already in line still gets to ride.</p>';
 }else if(n.kind==='look'){
  html+=inWindow(g,t)&&!v.seen?button('look','Watch from here','Take in the show from the overlook · 1m'):
   `<p>${v.seen?'You’ve already watched from here.':'The view is good from '+tShort(g.window.start)+' to '+tShort(g.window.end)+'.'}</p>`;
 }else if(n.kind==='snack'){
  html+=v.snack?'<p>Churro secured. Try not to take it on the coaster.</p>':!open||t+g.snackTime>CLOSE?'<p>The cart can’t serve you before park close.</p>':button('snack','Get a churro',mins(g.snackTime));
 }else if(v.at==='lost'&&g.bagNight){
  const ready=g.bagRide?v.ready:0;
  if(v.bag)html+='<p>The bag is with you.</p>';
  else if(t+3>g.pickupCutoff)html+='<p>The crew leaves before a pickup could finish.</p>';
  else if(ready===null)html+=open?button('search','Send a search crew',`1m here · ${g.sweep}m to search ${nodes[g.bagRide].name}`):'<p>No new searches after park close.</p>';
  else if(t<ready)html+=detail(time(ready),'Bag due:')+(ready+3<=g.pickupCutoff?button('wait-bag','Wait for the bag',mins(ready-t)):'');
  else html+=button('bag','Pick up the bag','3 minutes');
 }else{
  html+=`<p>${v.at==='gate'&&!v.steps.length?`Take the map, then see if you can time a ride on ${nodes[g.show.ride].name}.`:'Choose a short walk or let the park clock advance.'}</p>`;
 }
 return html+'</div>';
}
function result(v){
 const m=medal(g,v), r=captured(v);
 return `<div class="ticket"><span class="ticket-stamp" aria-hidden="true">${m.icon}</span><p class="kicker">EXIT TICKET · ${label.toUpperCase()}</p>
  <h2 id="at-title" tabindex="-1">${m.name}</h2><p>${m.tip}</p>
  <p class="mini">${r?'Caught at '+time(r.peak)+'. ':''}${v.snack?'Got the churro.':'No churro.'}${g.bagNight?(v.bag?' Bag found.':' No bag.'):''}</p></div>
 <button class="action" type="button" data-ui="replay"><strong>Replay your evening</strong><small>See the clock and paths the way they changed</small></button>
 <div class="tools"><button type="button" data-ui="share">Copy spoiler-free result</button><button type="button" data-ui="card">Save route postcard</button></div>
 ${showShare?'<textarea id="share" aria-label="Copyable result" readonly></textarea>':''}
 ${best?`<p class="mini personal"><strong>Best on this ticket:</strong> ${best.name} · out at ${tShort(best.t)}</p>`:''}`;
}
function render(){
 const v=replay===null?s:frames[replay];
 put('#feature',`<div><p class="kicker">TONIGHT’S FEATURE</p><h2>${g.show.name}</h2>
 <p>Reach the crest on <strong>${nodes[g.show.ride].name}</strong> from <strong>${tShort(g.window.start)} to ${time(g.window.end)}</strong>.</p></div>
 <div class="timing"><span>LAST SHOW</span><strong>${tShort(g.window.start)}</strong><span>NO REAL-TIME CLOCK</span></div>`);
 drawMap(v);drawScene();
 const moves=hops(g,v.at,v.t);
 const step=v.steps.at(-1);
 const pathLabel=m=>{
  const after=v.t+m.mins;
  return nodes[m.to].short+' · '+m.mins+'m'+(m.to===g.show.ride&&after<CLOSE?' · crest at '+tShort(crest(g,m.to,after)):'');
 };
 const lineup=`<div class="goals-line"><span>${captured(v)?'✦ Caught it':v.seen?'◉ Saw it from below':'○ Show not caught'}</span><span>${v.snack?'✓ Churro':'○ Churro (bonus)'}</span>${g.bagNight?`<span>${v.bag?'✓ Bag':'○ Bag (bonus)'}</span>`:''}</div>`;
 let h=clocks(v)+lineup;
 if(replay!==null){
  h+=`<div class="stop"><p class="kicker">REPLAY · ${replay} / ${actions.length}</p><h2 id="at-title" tabindex="-1">${step?.text??'Started at Main Gate'}</h2>
    ${step?.passed.map(e=>`<p>${tShort(e.t)} · ${e.text}</p>`).join('')??''}</div>
   <div class="tools"><button type="button" data-ui="back" ${replay===0?'disabled':''}>← Previous</button><button type="button" data-ui="next" ${replay===actions.length?'disabled':''}>Next →</button>
   <button type="button" data-ui="replay-scene" ${step?.kind==='ride'||step?.kind==='look'?'':'disabled'}>Watch this moment</button><button type="button" data-ui="exit-replay">Close replay</button></div>`;
 }else if(v.done)h+=result(v);
 else{
  if(step?.passed.length)h+=`<div class="notice shift-note">${step.passed.map(e=>`<p><strong>${tShort(e.t)}</strong> ${e.text}</p>`).join('')}</div>`;
  h+=stop(v);
  if(!v.steps.length&&best)h+=`<p class="mini personal"><strong>Previous best:</strong> ${best.name} · out at ${tShort(best.t)}</p>`;
  h+=`<div class="tools breaks">${v.t<CLOSE?`<button type="button" data-type="wait-one">Wait 1m</button>${nextChange(v.t)?.t<CLOSE?'<button type="button" data-type="wait-event">Wait until next change</button>':''}`:''}</div>
  <details class="walk-list"><summary>Walk from here</summary><div class="tools">${moves.map(m=>`<button type="button" data-walk="${m.to}">${pathLabel(m)}</button>`).join('')}</div></details>`;
  if(v.steps.length)h+=`<button type="button" class="leave" data-type="exit">Head for the exit · ${exitPath(g,v)?.t-v.t}m</button>`;
 }
 if(replay===null&&v.steps.length){
  h+=`<div class="tools run-tools"><button type="button" data-ui="undo" aria-label="Undo last move">↶ Undo</button><button type="button" data-ui="reset">Try another route</button></div>
   ${confirming?'<div class="reset-confirm"><span>Start this ticket over?</span><button type="button" data-ui="confirm">Start over</button><button type="button" data-ui="cancel">Keep route</button></div>':''}
   <details class="log"><summary>Your trail · ${v.steps.length} moves</summary><ol>${v.steps.map(e=>`<li><time>${tShort(e.t)}</time> ${e.text}</li>`).join('')}</ol></details>`;
 }
 put('#desk',h);
 if(showShare&&$('#share'))$('#share').value=share();
}
function remember(){
 save(key,actions);
 if(!s.done)return;
 const m=medal(g,s),bonus=Number(s.snack)+Number(s.bag);
 if(!best||m.level>best.level||m.level===best.level&&(bonus>(best.bonus??0)||bonus===(best.bonus??0)&&s.t<best.t)){
  best={name:m.name,level:m.level,bonus,t:s.t};save(bestKey,best);
 }
}
function share(){
 const u=new URL(ref(day),location.href);
 return `One Last Ride · ${day}\n${medal(g,s).icon} ${medal(g,s).name} ${s.snack?'🥨':''}\n${u.href}`;
}
function postcard(){
 const mark=new Set(s.route),poly=s.route.map(id=>nodes[id].x+','+nodes[id].y).join(' ');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="700" height="620" viewBox="0 0 700 620">
 <rect width="700" height="620" fill="#f4e6c8"/><rect width="700" height="78" fill="#3a2d46"/>
 <text x="28" y="50" font-family="Georgia" font-size="36" fill="#fff0ce">One Last Ride</text>
 <text x="668" y="46" font-family="monospace" font-size="19" fill="#f5d8a8" text-anchor="end">${day}</text>
 <g transform="translate(35 72) scale(.9)">
 ${g.lines.map(e=>`<line x1="${nodes[e.a].x}" y1="${nodes[e.a].y}" x2="${nodes[e.b].x}" y2="${nodes[e.b].y}" stroke="${e.timed?'#9f816d':'#bbab89'}" stroke-width="4" ${e.timed?'stroke-dasharray="4 5"':''}/>`).join('')}
 <polyline points="${poly}" fill="none" stroke="#a44638" stroke-width="8" stroke-linejoin="round"/>
 ${Object.entries(nodes).map(([id,n])=>`<circle cx="${n.x}" cy="${n.y}" r="10" fill="${mark.has(id)?'#3e6b56':'#b7a784'}"/>
 <text x="${n.x}" y="${n.y+30}" font-family="system-ui" font-size="17" text-anchor="middle" fill="#302740" stroke="#f4e6c8" stroke-width="4" paint-order="stroke">${n.short.replace('&','&amp;')}</text>`).join('')}</g>
 <text x="30" y="526" fill="#312339" font-family="Georgia" font-size="29">${medal(g,s).name}</text>
 <text x="30" y="565" fill="#514355" font-family="monospace" font-size="17">${g.show.name} / ${s.snack?'Churro secured':'No churro'}</text></svg>`;
 const href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));const a=document.createElement('a');a.href=href;a.download='one-last-ride-'+day+'.svg';a.click();
 setTimeout(()=>URL.revokeObjectURL(href),1000);
}
const focus=(selector,scroll=false)=>$(selector)?.focus({preventScroll:!scroll});
function rehydrate(list){
 ({s,actions,frames}=restore(g,list));showShare=confirming=false;cut=replay=null;remember();render();focus('#at-title');
}
function doAction(a){
 if(replay!==null||cut)return;
 const next=act(g,s,a);if(next===s)return;
 s=next;actions.push(a);frames.push(s);remember();showShare=confirming=false;
 if(a.type==='ride')cut=s.rides.at(-1);
 if(a.type==='look')cut={status:'ground',peak:s.t-1};
 render();
 const step=s.steps.at(-1);
 $('#notice-live').textContent=step.text+'. '+time(s.t)+'. '+step.passed.map(e=>e.text).join(' ');
 if(cut){chime(cut.status==='caught'||cut.status==='ground'?[0,7,12]:[0,3]);focus('[data-ui="dismiss"]',true);}
 else if(step.passed.length)chime([0,5]);
 if(!cut)focus('#at-title',a.type==='walk'&&nodes[s.at].kind!=='path'&&matchMedia('(max-width:740px)').matches);
}
document.addEventListener('click',async event=>{
 const b=event.target.closest('button');if(!b||b.disabled)return;
 const d=b.dataset;
 if(b.id==='audio'){audioOn=!audioOn;save('onelastride.chime',audioOn);audioLabel();if(audioOn)chime();return;}
 if(d.walk){doAction({type:'walk',to:d.walk});return;}
 if(d.type){doAction({type:d.type});return;}
 switch(d.ui){
  case 'dismiss': cut=null;render();focus('#at-title');break;
  case 'undo': rehydrate(actions.slice(0,-1));break;
  case 'reset': confirming=true;render();focus('[data-ui="confirm"]');break;
  case 'cancel': confirming=false;render();focus('[data-ui="reset"]');break;
  case 'confirm': rehydrate([]);break;
  case 'replay': replay=0;render();focus('#at-title');break;
  case 'exit-replay': replay=null;cut=null;render();focus('[data-ui="replay"]');break;
  case 'back': case 'next':
   replay=Math.min(actions.length,Math.max(0,replay+(d.ui==='next'?1:-1)));cut=null;render();focus(`[data-ui="${d.ui}"]:not(:disabled)`);break;
  case 'replay-scene': cut=frames[replay].steps.at(-1).kind==='look'?{status:'ground',peak:frames[replay].t-1}:frames[replay].rides.at(-1);render();focus('[data-ui="dismiss"]',true);break;
  case 'card': postcard();break;
  case 'share':
   try{await navigator.clipboard.writeText(share());b.textContent='Copied';$('#notice-live').textContent='Result copied.';}
   catch{showShare=true;render();$('#share').focus();$('#share').select();}
   break;
 }
});
render();
