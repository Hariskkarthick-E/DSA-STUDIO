import test from 'node:test';
import assert from 'node:assert/strict';
import {pickProblems,difficulty,createMatch,score,advance,deadline} from '../reference/interview.js';
import {profiles} from '../reference/judge.js';

test('draws distinct judge problems within each estimated tier',()=>{
 for(const level of ['Easy','Medium','Hard','Mixed']){
  const ids=pickProblems([...profiles.keys()],level,5,()=>0.99);
  assert.equal(new Set(ids).size,5);
  assert.ok(ids.every(id=>level==='Mixed'||difficulty(id)===level));
 }
 assert.throws(()=>pickProblems(['gcd','gcd'],'Easy',2));
});
const pass={id:'gcd',mode:'suite',passed:4,status:'accepted'};
test('only a full suite submitted before the deadline scores once',()=>{
 const m=createMatch(['gcd','factorial'],10,0);
 for(const mode of ['single','custom','run'])score(m,{...pass,mode},1);
 score(m,pass,600000);
 assert.equal(m.rounds[0].attempts,0);
 score(m,{...pass,status:'wrong',passed:2},100);
 score(m,pass,599999);
 score(m,pass,599999);
 assert.equal(m.rounds[0].attempts,2);
 assert.equal(m.rounds[0].best,4);
 advance(m,false,602000);
 assert.equal(m.rounds[0].elapsed,599999);
 assert.equal(m.rounds[0].status,'Solved');
 assert.equal(deadline(m),1202000);
 score(m,pass,603000);
 assert.equal(m.rounds[1].attempts,0);
 advance(m,false,1202001);
 assert.equal(m.rounds[1].status,'Time up');
 assert.equal(m.rounds[1].elapsed,600000);
});
test('skip and early finish leave future rounds unattempted',()=>{
 const m=createMatch(['gcd','factorial','merge-sort'],10,0);
 advance(m,false,500);
 advance(m,true,1500);
 assert.equal(m.index,3);
 assert.deepEqual(m.rounds.map(r=>r.status),['Skipped','Skipped','']);
});
