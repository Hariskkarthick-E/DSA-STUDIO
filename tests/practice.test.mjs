import test from 'node:test';
import assert from 'node:assert/strict';
import {practiceState,practiceHints} from '../reference/practice.js';
import {profiles} from '../reference/judge.js';

test('a deadline uses wall time and successful submission time excludes judging',()=>{
 const state=practiceState(10,1000);
 assert.equal(state.status(1000),'10:00 left');
 assert.equal(state.status(601000),'Time up · keep practising');
 state.hint();state.finish('Verified',600000);
 assert.equal(state.status(999999),'Verified · 09:59 · 1 hint');
});
test('opening the reference ends a timed attempt, even after time expires',()=>{
 const state=practiceState(10,0);
 state.finish('Reference opened',605000);
 state.finish('Verified',606000);
 assert.equal(state.status(),'Reference opened · 10:05 · 0 hints · over time');
 assert.equal(practiceState(0,0).status(61000),'01:01 elapsed');
});
test('progressive clues use the profile and the supplied reference',()=>{
 const entry={blocks:[{code:'// answer\nwhile(b){\n b = a % b;\n}'}]};
 for(const profile of profiles.values()){
  const hints=practiceHints(entry,profile);
  assert.equal(hints.length,3);
  assert.match(hints[1],/while loop/);
  assert.match(hints[2],/a % b/);
  assert.ok(!hints[0].includes('a % b'));
 }
});
