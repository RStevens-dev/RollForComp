import assert from 'node:assert/strict';
import test from 'node:test';
import {start,estimate,fire,faceFor,vent,cueFor,switchEnding} from '../docs/weather/engine.mjs';

test('lead and accent are separate choices; a dropped accent is visible without losing the lead',()=>{
 const s=start('CALL');
 assert.equal(estimate(s,null,'fog'),null);
 assert.equal(estimate(s,'fog','fog'),null);
 assert.equal(estimate(s,'fog',null).label,'Steady');
 const result=fire(s,'fog','wind',6);
 assert.deepEqual(result.history[0].actual,['fog']);
 assert.equal(result.history[0].title,'Accent dropped');
 assert.equal(result.extras,0);
 assert.equal(fire(s,'fog','wind',20).extras,1);
});
test('heat, paired lines, vent budget, and wet paper change later rolls',()=>{
 let s=fire(start('CALL'),'fog','wind',15);
 const solo=estimate(s,'rain',null), duo=estimate(s,'rain','fog');
 assert.equal(duo.target-solo.target,6);
 s=fire(s,'rain','fog',20);
 assert.equal(s.floor,'wet');
 assert.equal(estimate(s,'wind','confetti').floorRisk,2);
 assert.equal(estimate(s,'wind','confetti').target-estimate({...s,floor:'clear'},'wind','confetti').target,2);
 assert.equal(s.heat.water,4);
 const cool=vent(s,'water');
 assert.equal(cool.heat.water,0); assert.equal(cool.vents,1);
 assert.equal(vent(cool,'water'),cool);
 const blown=fire(cool,'wind',null,20);
 assert.equal(blown.floor,'clear');
 assert.equal(blown.vented,false);
});
test('natural 1 swaps the actual stage effect and can change the offered ending',()=>{
 let s=start('CALL');
 for(let i=0;i<3;i++)s=fire(s,'wind',null,20);
 s=fire(s,'fog',null,1);
 assert.deepEqual(s.history.at(-1).actual,['rain']);
 assert.equal(s.floor,'wet');
 assert.equal(fire(s,'wind',null,20),s);
 assert.equal(switchEnding(s,'candle'),s);
 const wet=switchEnding(s,'rain');
 assert.equal(cueFor(fire(wet,'wind',null,20)).title,'The king blesses the rain');
 const normal=switchEnding(s,'script');
 assert.equal(cueFor(fire(normal,'wind',null,20)).title,'A perfectly dry bow');
 const dry=fire(switchEnding({...s,floor:'clear'},'candle'),'wind',null,20);
 assert.equal(cueFor(dry).title,'A finale by candlelight');
});
test('a call sheet keeps the rolls, and all six cues leave replayable stage states',()=>{
 const rounds=(seed)=>{let s=start(seed);while(cueFor(s)){if(s.step===4)s=switchEnding(s,'script');const cue=cueFor(s);s=fire(s,cue.lead,cue.accent);}return s;};
 const first=rounds('STAGE-42');
 assert.deepEqual(rounds('STAGE-42'),first);
 assert.deepEqual(first.history.map(c=>c.face),Array.from({length:6},(_,i)=>faceFor('STAGE-42',i)));
 assert.ok(first.history.every(c=>c.actual.length&&c.floor));
 assert.equal(first.history.length,6);
 assert.equal(fire(first,'wind',null),first);
});
