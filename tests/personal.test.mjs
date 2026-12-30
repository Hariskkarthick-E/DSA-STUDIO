import test from 'node:test';
import assert from 'node:assert/strict';
import {personalEntry,personalStore,parseBackup,registerPersonal} from '../reference/personal.js';
import {pickProblems} from '../reference/interview.js';
const problem={id:'personal-123',title:'Sum',topic:'Arrays',statement:'Add the values',difficulty:'Hard',
 blocks:[{name:'Scan',time:'O(n)',space:'O(1)',notes:'',code:'int main(){}\n'}],cases:[{input:'1 2\n',expected:'3  '}]};
function memory(){
 let value=null;
 return {setItem(k,v){value=v},getItem(){return value}};
}
test('approaches, complexity and exact cases survive backup, reload and non-destructive import',()=>{
 const db=memory(),store=personalStore(db);
 const first=store.save(problem),backup=store.backup();
 store.save({...first,title:'Edited',blocks:[...first.blocks,{...first.blocks[0],name:'Recursive'}]});
 assert.equal(store.restore(backup),0);
 const saved=personalStore(db).entries[0];
 assert.equal(saved.title,'Edited');assert.equal(saved.blocks.length,2);
 assert.equal(saved.cases[0].expected,'3  ');assert.equal(saved.blocks[1].code,'int main(){}\n');
 assert.throws(()=>store.save(first));
 const other=personalStore(memory());assert.equal(other.restore(backup),1);
 assert.deepEqual(other.entries,[first]);
});
test('rejects invalid and colliding records before writing',()=>{
 assert.throws(()=>personalEntry({...problem,id:'gcd'}));
 assert.throws(()=>personalEntry({...problem,blocks:[]}));
 assert.throws(()=>personalEntry({...problem,blocks:[problem.blocks[0],problem.blocks[0]]}));
 assert.throws(()=>parseBackup(JSON.stringify({version:1,problems:[problem,problem]})));
 const db=memory(),a=personalStore(db),b=personalStore(db);
 a.save(problem);assert.throws(()=>b.save(problem),/another window/);
 db.setItem('','broken');assert.throws(()=>personalStore(db).save(problem));
});
test('personal programs join judging only with tests and while active',()=>{
 const profiles=new Map([['gcd',{}]]);
 registerPersonal([{...problem,cases:[]}],profiles);assert.equal(profiles.size,1);
 registerPersonal([problem],profiles);assert.equal(profiles.get(problem.id).program,true);
 assert.deepEqual(pickProblems([problem.id],'Hard',1,()=>0,()=>problem.difficulty),[problem.id]);
 assert.deepEqual(registerPersonal([{...problem,archived:true}],profiles),[]);
 assert.deepEqual([...profiles.keys()],['gcd']);
});
