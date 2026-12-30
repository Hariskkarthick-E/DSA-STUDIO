import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {traces,traceInput,instrument,decodeTrace} from '../reference/trace.js';
import {profiles} from '../reference/judge.js';
const entries=JSON.parse(readFileSync('content/reference/catalogue.json')).entries;
test('trace inputs are bounded, raw and separate from source',()=>{
 assert.equal(traceInput('quick-sort','2, -3 4'),'2 -3 4');
 for(const s of ['','0;exit','1000001','2 '.repeat(21)])assert.throws(()=>traceInput('quick-sort',s));
 for(const s of ['1','1 -1','1 2 3'])assert.throws(()=>traceInput('gcd',s));
 assert.throws(()=>decodeTrace('gcd','5|1||'));
 assert.throws(()=>instrument('gcd',{sha256:'changed'}));
});
test('compile and trace all six saved implementations',{skip:process.env.TEST_TRACE!=='1'},()=>{
 const dir=mkdtempSync(join(tmpdir(),'studio-trace-')),bin=join(dir,'trace.exe');
 try{
 for(const [id,spec] of traces){
  const block=entries.find(e=>e.id===id).blocks[0];
  const code=instrument(id,{...block,code:readFileSync('content/reference/'+block.path,'utf8')});
  execFileSync(process.env.CXX||'g++',['-x','c++','-std=c++17','-','-o',bin],{input:code,timeout:30000});
  const run=input=>decodeTrace(id,execFileSync(bin,[],{input:traceInput(id,input),encoding:'utf8',timeout:3000,maxBuffer:262144}));
  for(const c of profiles.get(id).cases){
   const input=id==='gcd'?c.input:c.input.split(' ').slice(1).join(' ');
   if(!input)continue;
   const last=run(input).at(-1);
   assert.equal(spec.output?String(last.vars[spec.output]):(spec.stack?last.answer:last.values).join(' '),c.expected,id);
  }
  if(id==='kadanes-algorithm'){
   assert.equal(run('2 3 4 5 2 5 7 3 4').at(-1).vars.maxsum,35);
   assert.deepEqual(run('-2 3').map(f=>[f.vars.currentsum,f.vars.maxsum]),[[0,0],[-2,0],[-2,0],[-2,0],[0,0],[3,0],[3,3],[3,3],[3,3]]);
  }
  if(id.endsWith('-sort'))run(Array.from({length:20},(_,i)=>1000000-i).join(' '));
 }
 }finally{rmSync(dir,{force:true,recursive:true})}
});
