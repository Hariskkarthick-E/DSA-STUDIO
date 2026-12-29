import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {profiles,wrapDraft,judgeSummary} from '../reference/judge.js';
import {normalizeOutput} from '../reference/cases.js';

const entries=JSON.parse(readFileSync('content/reference/catalogue.json')).entries;
test('method profiles match the catalogue and keep expected answers outside the draft',()=>{
 for(const [id,p] of profiles){
  assert.ok(entries.find(e=>e.id===id),id);
  assert.ok(p.cases.length>=3);
  const source=wrapDraft(p,'// MY CODE');
  assert.ok(source.includes('// MY CODE'));
  assert.equal(source,wrapDraft({...p,cases:[]},'// MY CODE'));
 }
});
test('partial, stopped, failing and empty runs cannot pass',()=>{
 const ok={pass:true,result:{status:'completed'}};
 assert.match(judgeSummary([ok],1,false),/^Accepted/);
 for(const args of [[[ok],2,false],[[ok],1,true],[[],0,false],[[{pass:false,result:{status:'timed_out'}}],1,false]])assert.doesNotMatch(judgeSummary(...args),/^Accepted/);
});
test('reference smoke checks with real C++ compiler',{skip:process.env.TEST_JUDGE!=='1'},()=>{
 const dir=mkdtempSync(join(tmpdir(),'judge-'));
 try{
  const exe=join(dir,'test.exe'),failures=[];
  for(const [id,p] of profiles){
   const block=entries.find(e=>e.id===id).blocks[0];
   let code=readFileSync('content/reference/'+block.path,'utf8');
   // Simulate typing just the methods, omitting demo mains and local headers.
   if(!p.program)code=code.split(/^[ \t]*int main\s*\(/m)[0].replace(/^#include "(selection|insertion)-sort.h"/gm,'');
   execFileSync(process.env.CXX||'g++',['-std=c++17','-x','c++','-','-o',exe],{input:wrapDraft(p,code),timeout:30000});
   for(const c of p.cases){
    const actual=execFileSync(exe,[],{input:c.input,timeout:3000,encoding:'utf8'});
    if(normalizeOutput(actual)!==c.expected)failures.push([id,c.input,actual]);
   }
  }
  // The owner's stored Tribonacci loop advances its variables too early.
  assert.deepEqual(failures,[['decimel-to-binary','0',''],['tribonacci-sequence-basic','3','3'],['tribonacci-sequence-basic','5','17']]);
 }finally{rmSync(dir,{recursive:true,force:true})}
});

test('program mode leaves the full main and includes exactly as typed',()=>{
 const snippet='#include <iostream>\nint main(){ std::cout << 42; }';
 const programs=[...profiles.values()].filter(p=>p.program);
 assert.equal(programs.length,11);
 for(const p of programs)assert.equal(wrapDraft(p,snippet),snippet);
});
test('backtracking preserves duplicate rows while sorting traversal results',()=>{
 const body=wrapDraft(profiles.get('permutations-of-elements'),'// draft');
 assert.match(body,/sort\(rows.begin\(\),rows.end\(\)\)/);
 assert.doesNotMatch(body,/unique\(/);
});
