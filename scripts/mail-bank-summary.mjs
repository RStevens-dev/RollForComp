import {readFileSync} from 'node:fs';
import {careerCatalog} from '../docs/engine.mjs';
import {bankStats, MAIL_BANK_FILES, mailBankCatalog} from '../docs/mail-bank.mjs';

const load=path=>JSON.parse(readFileSync(new URL('../docs/catalog/'+path+'.json',import.meta.url)));
const legacy=careerCatalog(load('wonderland-v2'),load('wonderland-v3'));
const pack=mailBankCatalog(legacy,MAIL_BANK_FILES.map(file=>load('bank-v4/'+file)),load('wonderland-events-v4'));
const {openings,byQueue,wild,linked,long,followUps}=bankStats(pack);
const pct=n=>(n/openings*100).toFixed(1)+'%';
console.log(openings+' opening tickets ('+byQueue[0]+' General, '+byQueue[1]+' Tier 2, '+byQueue[2]+' Executive Support)');
console.log(wild+' wild openings ('+pct(wild)+')');
console.log(linked+' linked openings ('+pct(linked)+'); '+long+' reach a third email or beyond');
console.log(followUps+' playable follow-ups, plus '+pack.cases.filter(c=>c.event).length+' shift-event email, one training email and '+pack.bulletins.length+' staff bulletins');
