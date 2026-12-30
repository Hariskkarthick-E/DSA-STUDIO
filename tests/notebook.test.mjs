import test from 'node:test';
import assert from 'node:assert/strict';
import {notebookStore,filterNotes,failedExample} from '../reference/notebook.js';

function memory(){
 let data=null;
 return {getItem(){return data},setItem(k,v){data=v}};
}
const sample={id:'1',problem:'gcd',variant:0,kind:'Edge case',example:true,input:'0 9',expected:'9',actual:'0',body:'Zero input',lesson:'Handle a zero argument',resolved:false};
const bank=new Map([['gcd',{title:'GCD',topic:'Math'}]]);
test('note edits, resolution and deletion survive reloading',()=>{
 const db=memory(),store=notebookStore(db);
 store.save(sample);store.save({...sample,resolved:true,lesson:'Revisit the base case'});
 const fresh=notebookStore(db);
 assert.equal(fresh.rows.length,1);
 assert.equal(fresh.rows[0].lesson,'Revisit the base case');
 assert.equal(fresh.rows[0].resolved,true);
 fresh.remove('1');assert.deepEqual(notebookStore(db).rows,[]);
});
test('filters by problem, category, state, topic and text',()=>{
 const rows=[sample,{...sample,id:'2',kind:'Note',resolved:true},{...sample,problem:'archived'}];
 assert.deepEqual(filterNotes(rows,bank,'ZEro','open','Edge case'),[sample]);
 assert.equal(filterNotes(rows,bank,'math','resolved','').length,1);
 assert.equal(filterNotes(rows,bank,'0 9','','').length,2);
});
test('preserves stored data on malformed, conflicting or failed writes',()=>{
 const db=memory(),first=notebookStore(db),other=notebookStore(db);
 assert.throws(()=>first.save({...sample,body:' ',lesson:''}));
 first.save(sample);assert.throws(()=>other.save(sample),/another window/);
 db.setItem('','broken');assert.throws(()=>notebookStore(db).save(sample));
 assert.equal(db.getItem(),'broken');
 const full=notebookStore({getItem:()=>null,setItem(){throw Error()}});
 assert.throws(()=>full.save(sample));assert.deepEqual(full.rows,[]);
});
test('captures the first failed case exactly and ignores compile errors and cancellation',()=>{
 const cases=[{input:'x'},{input:' 0 9\n'}];
 const failed={pass:false,index:1,expected:'9 ',result:{status:'completed',stdout:'0\n'}};
 const row=failedExample([{pass:true},failed],cases);
 assert.equal(row.input,' 0 9\n');assert.equal(row.expected,'9 ');assert.equal(row.actual,'0\n');
 for(const status of ['compile_error','cancelled','compiler_missing'])assert.equal(failedExample([{...failed,result:{status}}],cases),null);
});
