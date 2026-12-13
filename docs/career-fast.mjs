import {validateCatalog, FAST_CAREER_VERSION, FAST_TRAINING_VERSION, INSTINCT_VERSION} from './engine.mjs?v=12';
import {punchups} from './career-punchups.mjs?v=12';
import {openingCases} from './career-opening.mjs?v=12';

const normalize=s=>s.trim().replace(/\s+/g,' ').toLocaleLowerCase();
function inlineFacts(c){
 const body=normalize(c.body),seen=new Set();
 return c.records.map(r=>r.text.trim()).filter(t=>{
  const key=normalize(t);
  if(!key||seen.has(key)||body.includes(key))return false;
  seen.add(key);return true;
 });
}
function fastChoice(c,o,index){
 const {requires,clueDraft,riskNote,...rest}=o;
 // An explicitly dodgy offer may save the day. Compulsory fixes and protected
 // handoffs do not become gambles just because an old reply mentioned verification.
 const opportunistic=index>0&&o.target!==null&&!c.remedy&&!c.event&&!c.training&&!c.kind&&!o.closeCheck&&
  (o.target>=12&&/\b(try|ask|pitch|offer|promise|reserve|arrange|send|move|keep|release|grant|approve|publish|announce|deny)\b/i.test(o.label));
 const gamble=o.refundAction==='short'||o.refundAction==='deny'||opportunistic;
 const rewrite=punchups[c.id+'|'+o.id];
 return {...rest,...(rewrite?{label:rewrite.label,outcomes:{...o.outcomes,partial:rewrite.partial,
  setback:rewrite.setback,one:rewrite.setback}}:{}),draft:clueDraft?.text??o.draft,evidenceReady:!!clueDraft,hadClue:!!requires?.length,
  ...(gamble?{uncheckedTarget:o.target-1}:{})};
}
export function fastCareerCatalog(base,training=false){
 if(base.version!==(training?'wonderland-v3':INSTINCT_VERSION))throw Error('Career update requires its original catalog');
 return validateCatalog({...base,version:training?FAST_TRAINING_VERSION:FAST_CAREER_VERSION,
  cases:[...base.cases.map(c=>({...c,fastFacts:inlineFacts(c),records:[],choices:c.choices.map((o,i)=>fastChoice(c,o,i))})),...(training?[]:openingCases)]});
}
