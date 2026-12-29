import test from 'node:test';
import assert from 'node:assert/strict';
import {checkCases,normalizeOutput} from '../reference/cases.js';

test('stdout comparison preserves spaces and extra blank lines',()=>{
  assert.equal(normalizeOutput('7\r\n'),'7');
  assert.equal(normalizeOutput('7\n\n'),'7\n');
  assert.equal(normalizeOutput(' 7 '),' 7 ');
});
const cases=[{input:'3 4',expected:'7'},{input:'0 7',expected:'8'}];
test('sequential cases use their own expected answer',async()=>{
  const inputs=[];
  const rows=await checkCases(cases,async input=>{
    inputs.push(input);
    return {status:'completed',stdout:'7\r\n'};
  },()=>false,()=>{});
  assert.deepEqual(inputs,['3 4','0 7']);
  assert.deepEqual(rows.map(r=>r.pass),[true,false]);
});
test('compile errors and cancellation end batch without false passes',async()=>{
  for(const status of ['compile_error','cancelled','compiler_missing']){
    const rows=await checkCases(cases,async()=>({status,stdout:'7'}),()=>false,()=>{});
    assert.equal(rows.length,1);
    assert.equal(rows[0].pass,false);
  }
});
test('stop between jobs prevents launching the next case',async()=>{
  let stop=false;
  const rows=await checkCases(cases,async()=>({status:'completed',stdout:'7'}),()=>stop,()=>{stop=true});
  assert.equal(rows.length,1);
});
