export const effects = {
 fog: {name:'Fog', icon:'≈', circuit:'water'},
 wind: {name:'Wind', icon:'↝', circuit:'air'},
 rain: {name:'Rain', icon:'⋰', circuit:'water'},
 confetti: {name:'Confetti', icon:'✦', circuit:'air'}
};

export const acts = ['Doors open','The duel','Final bow'];
export const baseCues = [
 {title:'The gate opens', lead:'fog', accent:'wind', voice:'STAGE MANAGER', note:'Let the king appear out of fog. A little wind can peel it back for the big reveal.', mess:'Rain hits the royal entrance. The king makes his debut out of the service stairs.'},
 {title:'A storm in the distance',lead:'rain',accent:'fog',voice:'DIRECTOR',note:'Rain behind the castle. The printed program promises a cloud too. Yes, that means putting both effects on the Wet Line.',mess:'The rain line puts out steam. A bucket disappears into the cloud and gets the loudest applause.'},
 {title:'Villain on the balcony',lead:'wind',accent:'confetti',voice:'COSTUMES',note:'Give the cape a gust. The sponsor also wants a red-paper entrance, as if this man needed encouragement.',mess:'A burst of paper catches on the cape. The villain spends his monologue picking his own name out of the confetti.'},
 {title:'The duel in the courtyard',lead:'fog',accent:'rain',voice:'CHOREOGRAPHER',note:'Hide the stunt swap in fog. A brief rain curtain would sell the duel if the Wet Line can take it.',mess:'Rain comes out instead of fog. Both stunt kings slip out of hiding and wave, which technically answers who won.'},
 {title:'The sky clears',lead:'wind',accent:'fog',voice:'STAGE MANAGER',note:'Clear the stage with wind. Keep a thin strip of fog at the gate if you want a silhouette.',mess:'The Air Line spits paper from an old finale. Last season’s sponsor takes an unscheduled bow.'},
 {title:'A perfectly dry bow',lead:'confetti',accent:'wind',voice:'PUBLICITY',note:'Confetti on the bow, not before. A gust will lift the paper into the lights if Air has anything left.',mess:'The cannon coughs a gust. An empty folding chair slides into the spotlight and gets a standing ovation.'}
];
const wetFinale={title:'The king blesses the rain',lead:'rain',accent:'confetti',voice:'THE KING',note:'Make the storm the finale. Rain on the upstage set and confetti over the bow make our new ending look planned.',mess:'Steam rolls over an old puddle. The king blesses it; the audience is deeply moved on the puddle’s behalf.'};
const dryFinale={title:'A finale by candlelight',lead:'fog',accent:'confetti',voice:'THE KING',note:'We’re done promising clear skies. Put the king in low fog and light the confetti on his last bow.',mess:'The fog cue comes out as rain. The king bows to a puddle. A stagehand moves the candle farther away.'};

function hash(text){
 let h=2166136261;
 for(const c of text){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}
 return (h^(h>>>16))>>>0;
}
export const faceFor=(seed,step)=>1+hash(seed+'|cue|'+step)%20;
export const circuitName=c=>c==='water'?'Wet Line':'Air Line';
export function start(seed){
 return {seed,step:0,history:[],heat:{water:0,air:0},floor:'clear',fans:0,extras:0,vents:2,vented:false,ending:null};
}
export function cueFor(s){
 if(s.step>=baseCues.length)return null;
 return s.step===5&&s.ending==='rain'?wetFinale:s.step===5&&s.ending==='candle'?dryFinale:baseCues[s.step];
}
export function switchEnding(s,ending){
 if(s.step!==4||s.ending||!['script','rain','candle'].includes(ending))return s;
 const alternative=s.floor==='wet'?'rain':'candle';
 return ending==='script'||ending===alternative?{...s,ending}:s;
}
export function vent(s,circuit){
 if(!s.vents||s.vented||!s.heat[circuit]||!cueFor(s))return s;
 return {...s,heat:{...s.heat,[circuit]:0},vents:s.vents-1,vented:true};
}
export function estimate(s,lead,accent){
 const cue=cueFor(s);
 if(!cue||!Object.hasOwn(effects,lead)||accent!=null&&(!Object.hasOwn(effects,accent)||lead===accent))return null;
 const used=[lead,...(accent?[accent]:[])], load={water:0,air:0};
 for(const id of used)load[effects[id].circuit]++;
 const risk=Object.keys(load).reduce((n,line)=>n+(load[line]?s.heat[line]+(load[line]===2?4:0):0),0);
 const floorRisk=s.floor==='wet'&&used.includes('confetti')?2:0;
 const onScript=lead===cue.lead, sponsor=onScript&&accent===cue.accent;
 const target=5+(accent?2:0)+risk+floorRisk;
 return {target,onScript,sponsor,floorRisk,load,risk,label:target>=13?'Strained':target>=9?'Push':'Steady'};
}
export function fire(s,lead,accent,face=faceFor(s.seed,s.step)){
 const cue=cueFor(s), t=estimate(s,lead,accent);
 if(!t||s.step===4&&!s.ending||!Number.isInteger(face)||face<1||face>20)return s;
 const status=face===20||face>=t.target?'hit':face>1&&face>=t.target-2?'scuff':'miss';
 let actual=[lead,...(accent?[accent]:[])], note, title;
 if(status==='miss'){
  const wrong=lead==='rain'?'fog':lead==='fog'?'rain':lead==='wind'?'confetti':'wind';
  actual=[wrong];
  note=lead===cue.lead?cue.mess:({rain:'A steam cloud rolls in where rain was patched.',fog:'The fog cue comes out as rain. The deck crew reaches for the mop.',wind:'The Air Line sneezes a handful of paper instead of wind.',confetti:'The cannon coughs a gust. The paper never leaves the hopper.'})[lead];
  title=face===1?'Cross-patch!':'Wrong effect';
 }else if(status==='scuff'){
  actual=[lead]; title=accent?'Accent dropped':'Late cue';
  note=accent?'The lead goes live. The second effect never gets its call.':'The effect finally lands one beat after the actor moved.';
 }else{
  title=face===20?'Perfect cue':t.onScript?'Cue landed':'Improvised';
  note=t.sponsor?'Both effects hit on the beat. The sponsor saw the second one; the audience saw the first.':
   t.onScript?'The requested effect hit its mark. Nothing extra for the crew to sweep.':
   lead==='wind'?'The gust changes the scene. The audience assumes it was in the script.':'That wasn’t on the call sheet. The cast plays it anyway.';
 }
 let floor=s.floor;
 if(actual.includes('rain'))floor='wet';
 else if(actual.includes('wind'))floor='clear';
 if(actual.includes('confetti'))floor=floor==='wet'?'wet':'paper';
 const heat={...s.heat};
 for(const line of ['water','air'])heat[line]=t.load[line]?Math.min(4,heat[line]+t.load[line]*2):Math.max(0,heat[line]-2);
 const fulfilled=actual[0]===cue.lead&&status!=='miss', extra=t.sponsor&&status==='hit';
 const fans=Math.max(0,s.fans+(fulfilled?(status==='hit'?2:1):status==='hit'?1:0)+(extra?1:0)+(face===20?1:0));
 const e={cue:cue.title,lead,accent,actual,title,note,status,face,floor,onScript:t.onScript,fulfilled,extra};
 return {...s,step:s.step+1,history:[...s.history,e],heat,floor,fans,extras:s.extras+Number(extra),vented:false};
}
