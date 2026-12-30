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
test('compile and trace array and arithmetic implementations',{skip:process.env.TEST_TRACE!=='1'},()=>{
 const dir=mkdtempSync(join(tmpdir(),'studio-trace-')),bin=join(dir,'trace.exe');
 try{
 for(const [id,spec] of traces){
  if(spec.kind)continue;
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
test('rejects missing parents, invalid edges and oversized lists',()=>{
 for(const [id,raw] of [['dfs-in-post-pre-order-traversal','1 N N 5'],['graph-traversal-dfs-bfs','2 1 0 2'],['graph-traversal-dfs-bfs','3 2 0 1 1 0'],['linked-list-input-2','1 '.repeat(13)]])assert.throws(()=>traceInput(id,raw));
});
test('record actual pointer links and traversals including sparse and disconnected inputs',{skip:process.env.TEST_TRACE!=='1'},()=>{
 const dir=mkdtempSync(join(tmpdir(),'studio-nodes-')),bin=join(dir,'test.exe');
 try{
 for(const [id,spec] of traces){
  if(!['list','tree','graph'].includes(spec.kind))continue;
  const block=entries.find(e=>e.id===id).blocks[0];
  const code=instrument(id,{...block,code:readFileSync('content/reference/'+block.path,'utf8')});
  execFileSync(process.env.CXX||'g++',['-x','c++','-std=c++17','-','-o',bin],{input:code,timeout:30000});
  const run=input=>decodeTrace(id,execFileSync(bin,[],{input:traceInput(id,input),encoding:'utf8',timeout:3000}));
  const frames=run(spec.sample),last=frames.at(-1);
  if(spec.kind==='list'){
   assert.deepEqual(last.edges,[[0,1],[1,2],[2,3]]);
   assert.equal(frames.find(f=>f.line===27).tail,0);
   assert.equal(run('5 5').at(-1).tail,1);
  }else if(spec.kind==='tree'){
   assert.deepEqual(last.orders.Inorder.map(i=>last.values[i]),[1,2,3,4,5,6,7]);
   assert.deepEqual(last.orders.Preorder,[0,1,3,4,2,5,6]);
   assert.deepEqual(last.orders.Postorder,[3,4,1,5,6,2,0]);
   assert.deepEqual(run('4 N 6 5').at(-1).vars,{sum:15,count:3});
   assert.deepEqual(run('1 1 1').at(-1).orders.Inorder,[1,0,2]);
  }else{
   assert.deepEqual(last.orders.DFS,[0,1,3,4,2,5]);
   assert.deepEqual(last.orders.BFS,[0,1,2,3,4,5]);
   assert.deepEqual(last.stack,[]);assert.deepEqual(last.queue,[]);
   assert.deepEqual(run('3 0').at(-1).orders.BFS,[0,1,2]);
  }
 }
 }finally{rmSync(dir,{recursive:true,force:true})}
});

test('bound recursion depth and branching before compiling',()=>{
 for(const [id,s] of Object.entries({'stair-case-problem-intro':['0','10','1 2'],'print-all-subsets':['','1 2 3 4 5 6 7'],'permutations-of-elements':['1 2 3 4 5','x']})){
  for(const input of s)assert.throws(()=>traceInput(id,input));
  assert.throws(()=>decodeTrace(id,''));
 }
});
test('C++ call frames, returns, inclusion and swap restoration',{skip:process.env.TEST_TRACE!=='1'},()=>{
 const dir=mkdtempSync(join(tmpdir(),'studio-recursion-')),bin=join(dir,'test.exe');
 try{
  for(const [id,spec] of traces){
   if(spec.kind!=='recursion')continue;
   const block=entries.find(e=>e.id===id).blocks[0];
   const code=instrument(id,{...block,code:readFileSync('content/reference/'+block.path,'utf8')});
   execFileSync(process.env.CXX||'g++',['-x','c++','-std=c++17','-','-o',bin],{input:code,timeout:30000});
   const run=input=>decodeTrace(id,execFileSync(bin,[],{input:traceInput(id,input),encoding:'utf8',timeout:3000}));
   const frames=run(spec.sample),last=frames.at(-1);
   assert.equal(frames[0].calls.length,1);assert.deepEqual(last.calls,[]);
   assert.throws(()=>decodeTrace(id,frames[0].line+' 1 -1'));
   if(spec.fn==='staircase'){
    assert.equal(last.vars.returned,8);
    assert.equal(run('9').at(-1).vars.returned,55);
    assert.equal(run('1').length,2);
    assert.equal(frames[0].calls[0],'staircase(5)');
    assert.ok(frames.some(f=>f.calls.some(c=>c.includes('received'))));
   }else if(spec.fn==='printsubsets'){
    assert.deepEqual(last.results,[[1,2,3],[1,2],[1,3],[1],[2,3],[2],[3],[]]);
    assert.deepEqual(frames.find(f=>f.line===17).path,[1,2]);
    assert.equal(run('1 2 3 4 5 6').at(-1).results.length,64);
   }else{
    assert.deepEqual(last.results,[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,2,1],[3,1,2]]);
    assert.deepEqual(last.values,[1,2,3]);
    assert.equal(run('1 2 3 4').at(-1).results.length,24);
    assert.deepEqual(run('-1 -1').at(-1).results,[[-1,-1],[-1,-1]]);
   }
  }
 }finally{rmSync(dir,{recursive:true,force:true})}
});

test('DP rejects invalid dimensions and incomplete snapshots',()=>{
 const id='pattern-ii-unique-path';
 for(const raw of ['0 3','1 9','4','1 2 3','2 x'])assert.throws(()=>traceInput(id,raw));
 assert.equal(traceInput(id,'3, 4'),'3 4');
 assert.throws(()=>decodeTrace(id,'24 3 4 0','table'));
 assert.throws(()=>decodeTrace('stair-case-problem-intro','22 5 0','memo'));
});

test('C++ memo hits and 2D and rolling tables preserve earlier frames',{skip:process.env.TEST_TRACE!=='1'},()=>{
 const dir=mkdtempSync(join(tmpdir(),'studio-dp-')),bin=join(dir,'test.exe');
 try{
  for(const mode of ['memo','table','rolling']){
   const id=mode==='memo'?'stair-case-problem-intro':'pattern-ii-unique-path';
   const block=entries.find(e=>e.id===id).blocks[0];
   const code=instrument(id,{...block,code:readFileSync('content/reference/'+block.path,'utf8')},mode);
   execFileSync(process.env.CXX||'g++',['-x','c++','-std=c++17','-','-o',bin],{input:code,timeout:30000});
   const run=input=>decodeTrace(id,execFileSync(bin,[],{input:traceInput(id,input),encoding:'utf8',timeout:3000}),mode);
   if(mode==='memo'){
    const frames=run('5'),last=frames.at(-1);
    assert.deepEqual(frames[0].cache,{});
    assert.deepEqual(last.cache,{3:3,4:5,5:8});
    assert.deepEqual(last.calls,[]);
    assert.equal(last.vars.hits,1);
    assert.equal(frames.find(f=>f.line===24).vars.n,3);
    for(const [i,n] of [1,2,3,5,8,13,21,34,55].entries())assert.equal(run(String(i+1)).at(-1).vars.result,n);
   }else{
    for(const [input,result] of [['1 1',1],['8 1',1],['1 8',1],['8 8',3432],['3 4',10]]){
     const frames=run(input);
     assert.equal(frames.at(-1).vars.result,result);
    }
    const frames=run('3 4');
    assert.equal(frames[0].grid[0][0],mode==='rolling'?1:0);
    assert.deepEqual(frames.at(-1).grid.at(-1),[1,3,6,10]);
    assert.deepEqual(frames.at(-2).reads,mode==='rolling'?[2]:[10,7]);
   }
  }
 }finally{rmSync(dir,{recursive:true,force:true})}
});
