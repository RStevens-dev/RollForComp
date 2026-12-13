import {effects,acts,baseCues,circuitName,start,cueFor,switchEnding,vent,estimate,fire} from './engine.mjs?v=1';

const query=s=>document.querySelector(s);
const put=(id,html)=>{query(id).innerHTML=html};
const newSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase();
let state=start(newSeed()), lead=null, accent=null, phase='patch', replayIndex=0, epoch=0, ventMsg='';
const effectName=id=>effects[id]?.name??'None';
const floorCopy={clear:'Deck clear',wet:'Wet deck',paper:'Paper on deck'};
const feel={hit:'hit',scuff:'scuff',miss:'miss'};
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;

const stageBase=`<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#252543"/><stop offset="1" stop-color="#784d65"/></linearGradient>
 <linearGradient id="deck" x2="0" y2="1"><stop stop-color="#1b1931"/><stop offset="1" stop-color="#10212c"/></linearGradient>
 <linearGradient id="beam" x2="0" y2="1"><stop stop-color="#ffe3a6" stop-opacity=".72"/><stop offset="1" stop-color="#ffd2a2" stop-opacity=".05"/></linearGradient>
 <linearGradient id="stone" x2="0" y2="1"><stop stop-color="#72749d"/><stop offset="1" stop-color="#373954"/></linearGradient>
 <radialGradient id="moon"><stop stop-color="#fff7bd"/><stop offset="1" stop-color="#ecd1a0"/></radialGradient>
</defs>
<path fill="#171521" d="M0 0h780v420H0z"/><path fill="url(#sky)" d="M39 28h702v305H39z"/>
<circle cx="615" cy="100" r="37" fill="url(#moon)"/><path d="M156 128h4m74-54h3m78 42h4m165-44h6m-34 114h4m213-1h4m-153-47h4m-371-40h4" stroke="#ffeac7" stroke-width="2" opacity=".56"/>
<path fill="#2d2d49" d="M39 264 85 239l40 10 49-56 44 37 57-18 62 35 98-46 57 24 45-11 77 44 80-37 47 9v92H39z"/>
<path fill="url(#stone)" stroke="#a18da2" stroke-width="2" d="M158 305V195h-9v-18h16v10h13v-10h17v10h13v-10h15v18h-8v110m325 0V165h-9v-18h16v10h13v-10h17v10h13v-10h15v18h-8v140M216 305V229h315v76M309 229v-85h-9v-18h16v10h13v-10h17v10h13v-10h16v18h-9v85m14 0v-48h108v48"/>
<path fill="#272945" d="M338 305v-34a42 42 0 0 1 84 0v34zm-151-70h11v-20h-11zm369-16h11v-24h-11zM327 177h12v-18h-12z"/>
<path d="M232 247h69m135 0h81m-285 19h63m152 0h69m-356-12h52m329 18h56" stroke="#9e91ab" stroke-opacity=".38" stroke-width="2"/>
<path fill="#d18e84" d="M334 126V69h3v5l57 11-57 17v24z"/><path fill="#eec09c" d="M558 147V98h3v5l42 9-42 13v22z"/>
<path fill="url(#deck)" d="M38 303h704v103H38z"/><path fill="none" stroke="#8287a0" stroke-opacity=".37" d="M39 304h701m-701 57h701m-701 28h701m-608 18 190-101m-53 101 85-101m58 101v-101m139 101-90-101m228 101L495 306"/>
<path fill="#292035" d="M0 0h780v28H0zM0 0h39v420H0zm741 0h39v420h-39z"/><path fill="#5f3048" d="M0 21h73L39 300 0 320zm780 0h-73l34 279 39 20z"/>
<path d="M28 26 10 302m41-277-26 259m727-258 18 276m-41-277 26 259" stroke="#b07987" stroke-opacity=".55" stroke-width="4"/>
<polygon points="129,29 145,29 358,340 236,340" fill="url(#beam)" opacity=".43"/><polygon points="651,29 635,29 436,340 550,340" fill="url(#beam)" opacity=".36"/>
<ellipse cx="393" cy="339" rx="112" ry="16" fill="#fecba1" opacity=".16"/>
<path d="M7 410q31-36 50 0 31-37 56-4 20-53 48 4 27-46 54-4 34-43 59 2 27-37 53 2 23-29 46-6 18-38 48 6 26-32 48-2 33-41 52 0 27-38 56 0 26-38 54 2 17-51 44-6 25-33 51 6 23-32 52 0v14H0z" fill="#161723"/>
`;
const actors=(step,bow)=>`<g transform="translate(${step===2?561:step===3?435:388} ${step===2?254:334})"><g class="actor ${bow?'bow':''}">
 <ellipse rx="30" ry="7" fill="#1c1730" opacity=".66"/>
 <path d="M-8-65-16-31-27-8q30 6 48-7L10-65z" fill="${step===2?'#673c72':'#aa505d'}" stroke="#f2928c" stroke-width="2"/>
 <path d="M-6-30-10-2m15-28 10 25" stroke="#301f36" stroke-width="9" stroke-linecap="round"/>
 <path d="M-10-3h-9m33-2h8" stroke="#262031" stroke-width="6" stroke-linecap="round"/>
 <path d="M-6-61-25-43m33-18 18 12" stroke="#b66a83" stroke-width="8" stroke-linecap="round"/>
 <path d="M-10-59h21l5 28h-30z" fill="#568e99"/><path d="M-9-39h21" stroke="#e1bb86" stroke-width="4"/>
 <circle cy="-72" r="12" fill="#eeb080"/>
 <path d="M-12-77-14-92l8 4 6-8 6 8 8-4-2 15z" fill="#f4ca79" stroke="#643650" stroke-width="2"/>
 <circle cx="4" cy="-73" r="1.5" fill="#3c293a"/>
 <path d="M3-67h5" stroke="#713d47" stroke-width="1.6" stroke-linecap="round"/>
</g></g>`;
function scene(e,step,playing){
 const actual=e?.actual??[];
 const floor=e?.floor??state.floor;
 const fog=actual.includes('fog')?`<g class="fx fog" fill="#d9d1ed" opacity=".56">${Array.from({length:8},(_,i)=>`<ellipse cx="${95+i*84}" cy="${289+(i%3)*16}" rx="${72+i%2*28}" ry="${18+i%3*6}" style="--delay:${i*.09}s"/>`).join('')}</g>`:'';
 const rain=actual.includes('rain')?`<g class="fx rain" stroke="#a7d7fc" stroke-width="2" opacity=".78">${Array.from({length:34},(_,i)=>`<path d="M${55+(i*79)%661} ${63+(i*37)%244}l-10 23" style="--delay:${i%8*-.08}s"/>`).join('')}</g>`:'';
 const wind=actual.includes('wind')?`<g class="fx wind" fill="none" stroke="#e0f5ea" opacity=".68" stroke-width="3">${Array.from({length:7},(_,i)=>`<path d="M${43+i%3*90} ${149+i*28}q100 -50 238 -13t222 -28" style="--delay:${i*.08}s"/>`).join('')}</g>`:'';
 const colors=['#ffb49d','#ffd981','#9de9cc','#e6abea','#f8809d'];
 const confetti=actual.includes('confetti')?`<g class="fx confetti">${Array.from({length:42},(_,i)=>`<rect x="${83+(i*71)%611}" y="${56+(i*53)%263}" width="${5+i%4}" height="4" rx="1" transform="rotate(${i*23} ${83+(i*71)%611} ${56+(i*53)%263})" fill="${colors[i%colors.length]}" style="--delay:${i%13*-.09}s"/>`).join('')}</g>`:'';
 const deck=floor==='wet'?'<path d="M191 336q63-14 132 2t149 12q-81 18-148 4t-133-18zm288 33q85-10 150 1-58 12-150-1z" fill="#91c3d6" opacity=".45"/>':
 floor==='paper'?`<g>${Array.from({length:18},(_,i)=>`<path d="m${125+i*29} ${346+i%4*9} 9 -1 -3 5z" fill="${colors[i%colors.length]}" opacity=".8"/>`).join('')}</g>`:'';
 const label=e?'Onstage: '+actual.map(effectName).join(' and ')+'. '+floorCopy[floor]+'.':'Courtyard stage with castle backdrop. '+floorCopy[floor]+'.';
 put('#stage',`<svg class="${playing?'playing':''}" viewBox="0 0 780 420" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}">${stageBase}${deck}${actors(step,step===5)}${fog}${rain}${wind}${confetti}</svg>`);
}
function patchRows(slot,selected,disabled){
 return Object.entries(effects).map(([id,e])=>`<button class="jack ${selected===id?'connected':''}" aria-pressed="${selected===id}" type="button" data-patch="${slot}" data-id="${id}" ${id===disabled?'disabled':''}>
   <span class="jack-icon ${id}" aria-hidden="true">${e.icon}</span><strong>${e.name}</strong></button>`).join('');
}
const lamp=(id,heat)=>`<div class="circuit"><span>${circuitName(id)}</span><span class="heat ${heat===4?'hot':''}"><i></i>${heat===4?'Hot':heat?'Warm':'Ready'}</span>
 <button class="bleed" data-vent="${id}" type="button" ${!heat||!state.vents||state.vented?'disabled':''} aria-label="Vent ${circuitName(id)}">Vent</button></div>`;
const riskNote=t=>!t?'Choose a lead effect to arm the cue.':
 `${t.onScript?(t.sponsor?'Requested lead + sponsor accent':'Requested lead'):'Off script'} · ${t.label}${t.floorRisk?' · paper sticks to the wet deck':''}`;
function strip(){
 put('#show-strip',acts.map((title,i)=>`<div class="act ${Math.floor(state.step/2)===i?'current':''}"><span class="act-num">0${i+1}</span><strong>${title}</strong><span class="steps">${baseCues.slice(i*2,i*2+2).map((c,j)=>{
  const n=i*2+j,e=state.history[n];return `<i class="${e?feel[e.status]:n===state.step?'active':''}" aria-label="Cue ${n+1}: ${e?e.title:n===state.step?'current':'upcoming'}"></i>`;
 }).join('')}</span></div>`).join(''));
}
function stats(){
 return `<div class="stats"><span>APPLAUSE <b>${state.fans}</b></span><span>SPONSOR CUES <b>${state.extras}</b></span><span>${floorCopy[state.floor].toUpperCase()}</span></div>`;
}
const dieSvg=(face,rolling=false)=>`<svg class="die ${rolling?'rolling':''}" aria-hidden="true" viewBox="0 0 48 48"><path d="m24 2 19 11v22L24 46 5 35V13z" fill="#322b3c" stroke="#ffcd94" stroke-width="2"/><path d="m24 7 14 27H10zm0 0V2m14 32 5 1m-33-1-5 1m5-1 14 12 14-12" stroke="#ffcd94" stroke-width="1.3" fill="none"/><text x="24" y="29" text-anchor="middle" fill="#ffead2" font-size="11" font-weight="800">${face??'20'}</text></svg>`;
function focus(selector){query(selector)?.focus({preventScroll:true});}
function fresh(seed){
 epoch++; state=start(seed); phase='patch'; lead=accent=null; ventMsg=''; render();focus('#cue-title');
}
function render(){
 strip();
 const cue=cueFor(state), last=state.history.at(-1);
 const film=phase==='tape'?state.history[replayIndex]:null;
 const active=film??last;
 scene(active,film?replayIndex:phase==='result'||phase==='done'?state.step-1:state.step,phase==='result'||phase==='tape');
 put('#caption',`<span><i></i> ${film?'REPLAY':active?'LAST EFFECT':'MONITOR READY'}</span><strong>${active?active.actual.map(effectName).join(' + ')+' / '+floorCopy[active.floor]:'Stand by, Effects.'}</strong>`);
 if(phase==='tape'){
  put('#panel',stats()+`<div class="paper"><p class="small">SHOW REPLAY · ${replayIndex+1} / 6</p><h2 id="cue-title" tabindex="-1">${film.cue}</h2><p>${film.note}</p></div>
   <div class="transport"><button type="button" data-act="previous" ${replayIndex===0?'disabled':''}>Previous cue</button><button type="button" data-act="next-replay" ${replayIndex===5?'disabled':''}>Next cue</button></div>
   <button class="go" type="button" data-act="return">Back to the report</button>`);return;
 }
 if(phase==='done'){
  const headline=state.fans>=15?'They think you rehearsed it.':state.fans>=9?'The show stayed on its feet.':'The understudy was weather.';
  const best=state.history.find(e=>e.status==='miss');
  put('#panel',stats()+`<div class="paper"><p class="small">FINAL REPORT · CALL SHEET ${state.seed}</p><h2 id="cue-title" tabindex="-1">${headline}</h2>
   <p>${best?'The incident log will remember '+best.cue.toLowerCase()+'. The audience might remember it as the best part.':'Six cues filed. Facilities reports it may actually be able to reset the deck before tomorrow.'}</p></div>
   <ol class="recap">${state.history.map(e=>`<li><span class="r-${e.status}"></span><span>${e.cue}</span><strong>${e.face}</strong></li>`).join('')}</ol>
   <div class="transport"><button type="button" data-act="replay">Watch cue replay</button><button type="button" data-act="retry">Same rolls, new plan</button></div>
   <button class="go" type="button" data-act="fresh">Run a new show</button>`);return;
 }
 if(phase==='result'){
  put('#panel',stats()+`<div class="paper"><p class="small">CUE ${state.step} FILED</p><h2 id="cue-title" tabindex="-1">${last.cue}</h2></div>
   <div class="result ${last.status}">${dieSvg(last.face)}<div><p class="small">ROLLED ${last.face}</p><h3>${last.title}</h3><p>${last.note}</p></div></div>
   <button class="go" type="button" data-act="advance">${state.step===6?'Close the show':'Patch the next cue'} <span aria-hidden="true">→</span></button>`);return;
 }
 if(state.step===4&&!state.ending){
  const rain=state.floor==='wet';
  put('#panel',stats()+`<div class="paper"><p class="small">INTERMISSION · CALL FROM THE STAGE</p><h2 id="cue-title" tabindex="-1">The king wants a new ending.</h2><p>${rain?'The stage is wet. He says the rain can be the point.':'The floor is workable. The king asks for a quieter bow.'} This changes the final cue.</p></div>
   <div class="branch"><button type="button" data-ending="script">Keep the original finale <small>Confetti + Wind</small></button>
    <button type="button" data-ending="${rain?'rain':'candle'}">${rain?'Make the rain the finale':'Bow by candlelight'} <small>${rain?'Rain':'Fog'} + Confetti</small></button></div>`);return;
 }
 const t=estimate(state,lead,accent), waiting=phase==='rolling';
 put('#panel',stats()+`<div class="paper"><p class="small">CUE ${String(state.step+1).padStart(2,'0')} / 06 <span>· ${cue.voice}</span></p><h2 id="cue-title" tabindex="-1">${cue.title}</h2><p>${cue.note}</p>
  <p class="brief"><strong>${effectName(cue.lead)}</strong> lead <b>+</b> <strong>${effectName(cue.accent)}</strong> optional accent</p></div>
  <fieldset ${waiting?'disabled':''}><legend>Patch the effects</legend>
   <div class="patch"><span id="lead-label">Lead</span><div class="jacks" role="group" aria-labelledby="lead-label">${patchRows('lead',lead,null)}</div></div>
   <div class="patch"><span id="accent-label">Accent</span><div class="jacks" role="group" aria-labelledby="accent-label">${patchRows('accent',accent,lead)}</div></div>
   <p class="hint">Tap an accent again to clear it.</p>
   <div class="circuits">${lamp('water',state.heat.water)}${lamp('air',state.heat.air)}</div>
  </fieldset>
  <div class="status"><span aria-live="polite">${ventMsg?ventMsg+' · ':''}${waiting?'Cue firing…':riskNote(t)}</span><span>${state.vents} vent${state.vents===1?'':'s'} left</span></div>
  <button class="go go-roll" type="button" data-act="roll" ${!lead||waiting?'disabled':''}>${dieSvg(null,waiting)} ${waiting?'Firing cue…':'Roll & fire cue'}</button>`);
}
query('#panel').addEventListener('click',async event=>{
 const button=event.target.closest('button');
 if(!button||button.disabled)return;
 const d=button.dataset;
 if(d.patch&&phase==='patch'){
  if(d.patch==='lead'){lead=d.id;if(accent===lead)accent=null;}
  else accent=accent===d.id?null:d.id;
  ventMsg='';render();focus(`[data-patch="${d.patch}"][data-id="${d.id}"]`);return;
 }
 if(d.vent){
  const changed=vent(state,d.vent);
  if(changed!==state){state=changed;ventMsg=circuitName(d.vent)+' cooled';render();focus('[data-act="roll"]:not(:disabled)');}return;
 }
 if(d.ending){
  state=switchEnding(state,d.ending);render();focus('#cue-title');return;
 }
 if(d.act==='roll'&&phase==='patch'&&lead){
  phase='rolling';ventMsg='';render();
  const current=++epoch;
  if(motion())await delay(430);
  if(current!==epoch)return;
  state=fire(state,lead,accent);phase='result';render();focus('#cue-title');
  const monitor=query('.camera');
  if(matchMedia('(max-width:690px)').matches&&monitor.getBoundingClientRect().bottom<125)monitor.scrollIntoView({block:'start'});
  return;
 }
 if(d.act==='advance'&&phase==='result'){
  phase=cueFor(state)?'patch':'done';lead=accent=null;render();focus('#cue-title');return;
 }
 if(d.act==='retry'||d.act==='fresh'){fresh(d.act==='retry'?state.seed:newSeed());return;}
 if(d.act==='return'){phase='done';render();focus('#cue-title');return;}
 if(d.act==='replay'){
  phase='tape';replayIndex=0;render();focus('#cue-title');return;
 }
 if((d.act==='previous'||d.act==='next-replay')&&phase==='tape'){
  replayIndex=Math.max(0,Math.min(5,replayIndex+(d.act==='previous'?-1:1)));render();
  focus(`[data-act="${d.act}"]:not(:disabled)`);
  if(document.activeElement===document.body)focus('#cue-title');
 }
});
render();
