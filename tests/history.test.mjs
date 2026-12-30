import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compact,batchOutcome,reviewPlan,historyStore} from '../reference/history.js';
const pass={pass:true,result:{status:'completed'}};
const fail={pass:false,result:{status:'completed'}};
const base={id:'gcd',variant:0,mode:'suite',at:1000,status:'accepted'};
test('only an entire successful judge counts as accepted',()=>{
 assert.equal(batchOutcome([pass],1,false,'suite').status,'accepted');
 for(const args of [[[pass],1,false,'custom'],[[pass],1,false,'single'],[[pass],2,false,'suite'],[[pass],1,true,'suite'],[[],0,false,'suite']])assert.notEqual(batchOutcome(...args).status,'accepted');
 assert.equal(batchOutcome([pass,fail],2,false,'suite').status,'wrong');
});
test('revision queue schedules by variant, retries failed suites and ignores other actions',()=>{
 const failed={...base,status:'wrong'};
 const plan=reviewPlan([{...base,mode:'single'},{...base,status:'cancelled'},failed,{...base,variant:1}],2000);
 assert.equal(plan.length,2);assert.equal(plan[0].ready,true);assert.equal(plan[1].ready,false);
 assert.equal(reviewPlan([base,base])[0].level,1);
 assert.equal(reviewPlan([base,failed,base])[0].level,0);
 assert.equal(reviewPlan([{...base,mode:'custom'}]).length,0);
});
test('code size and attempt count are bounded independently',()=>{
 const rows=compact(Array(501).fill({...base,code:'x'.repeat(200001)}));
 assert.equal(rows.length,500);assert.ok(rows[0].code);assert.equal(rows[1].code,undefined);
});
test('storage survives reload and clearing preserves the current draft',()=>{
 const data=new Map([['draft:gcd','active']]);
 globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 try{
 const entries=[{id:'gcd',blocks:[{}]}];
 historyStore(entries).add({...base,code:'old'});
 const store=historyStore(entries);assert.equal(store.rows[0].code,'old');store.clear();
 assert.equal(historyStore(entries).rows.length,0);assert.equal(data.get('draft:gcd'),'active');
 }finally{delete globalThis.localStorage}
});
