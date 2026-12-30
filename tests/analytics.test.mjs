import test from 'node:test';
import assert from 'node:assert/strict';
import {analytics} from '../reference/analytics.js';
const now=new Date(2026,11,30,12).getTime();
const entries=['a','b','c','d'].map(id=>({id,topic:id==='c'?'Trees':'Math'}));
function row(id,status,days=0,extra={}){
 return {id,mode:'suite',variant:0,status,at:now-days*86400000,...extra};
}
test('the window excludes non-judged and future rows and preserves lifetime topic progress',()=>{
 const data=analytics([row('a','accepted',7),row('b','wrong',6),row('a','accepted',-1),
  row('c','cancelled'),row('d','compiler_missing'),row('a','infrastructure_error'),row('b','passed',0,{mode:'custom'})],entries,7,2,now);
 assert.equal(data.total,1);assert.equal(data.passed,0);assert.equal(data.solved,1);
 assert.equal(data.trend[0].total,1);assert.equal(data.median,null);
 assert.deepEqual(data.targets.map(x=>x.entry.id),['b','a']);
});
test('multiple submissions affect accuracy but a solve counts once toward the goal',()=>{
 const data=analytics([row('a','accepted',0,{solveMs:120000}),row('a','accepted',0,{solveMs:60000}),
 row('a','wrong',1,{solveMs:180000}),row('c','accepted',2)],entries,30,2,now);
 assert.equal(data.passed,3);assert.equal(data.total,4);assert.equal(data.median,90000);
 assert.equal(data.today,1);assert.equal(data.targets.length,1);
 assert.equal(data.targets[0].entry.id,'c');assert.equal(data.trend.at(-1).total,4);
});
test('latest variant determines mastery and retries precede new material',()=>{
 const data=analytics([row('a','accepted',10),row('a','wrong',2,{variant:1}),row('b','accepted',0)],entries,90,3,now);
 assert.equal(data.solved,1);assert.equal(data.trend.length,9);
 assert.deepEqual(data.targets.map(x=>x.entry.id),['a','d']);
 assert.equal(data.topics[0].missed.length,1);
});
test('empty history gives new targets and no invented timing',()=>{
 const data=analytics([],entries,7,2,now);
 assert.equal(data.total,0);assert.equal(data.targets.length,2);assert.equal(data.timed,0);
});
