import test from 'node:test';
import assert from 'node:assert/strict';
import {changes,snapshot,encodeBackup,decodeBackup,restore,validateData} from '../reference/backup.js';
import {createMatch} from '../reference/interview.js';

const catalog=[{id:'gcd',blocks:[{}]}],profiles=new Map([['gcd',{}]]);
const personal={id:'personal-abc',title:'Add',topic:'Math',statement:'Add numbers',difficulty:'Easy',archived:true,
 blocks:[{name:'Sum',code:'int main(){}',notes:'',time:'O(1)',space:'O(1)'}],cases:[{input:'0',expected:'0'}]};
const sample={
 'personal-problems-v1':JSON.stringify({version:1,problems:[personal]}),
 'draft:personal-abc':'code\n ','practice:gcd':'// draft','cases:practice:gcd':JSON.stringify([{input:'0 9',expected:'9\n'}]),
 'studio-notebook-v1':JSON.stringify([{id:'n',problem:'personal-abc',variant:0,at:5,kind:'Note',body:'remember',lesson:'',example:false,input:'',expected:'',actual:'',resolved:false}]),
 'practice-history-v1':JSON.stringify([{id:'gcd',mode:'suite',status:'accepted',variant:0,at:100,solveMs:1234,code:'sample'}]),
 'mock-interview-v1':JSON.stringify(createMatch(['gcd'],10,100)),
 'workspace-preferences':'{"standard":"C++20","live":false}',done:'{"gcd":true}',theme:'rose',syn:'{"p":"match","c":{"tx":"#abcdef"}}',
 'practice-daily-goal-v1':'3','clangd-enabled':'yes'
};
function storage(initial){
 const map=new Map(Object.entries(initial));
 return {get length(){return map.size},key:i=>[...map.keys()][i],getItem:k=>map.get(k)??null,
  setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
}
test('portable backup preserves exact records and replaces only owned keys',async()=>{
 const db=storage({...sample,other:'private'});
 const text=await encodeBackup(snapshot(db),catalog,profiles);
 assert.ok(!text.includes('private'));
 const parsed=await decodeBackup(text,catalog,profiles);
 assert.deepEqual(parsed.data,sample);assert.equal(parsed.stats['Test cases'],2);
 assert.equal(parsed.stats['Archived problems'],1);
 const target=storage({'draft:gcd':'obsolete',other:'keep'});
 restore(target,snapshot(target),parsed.data,catalog,profiles);
 assert.deepEqual(snapshot(target),sample);assert.equal(target.getItem('other'),'keep');
});
test('changed files, unsupported imports and broken references are rejected',async()=>{
 const text=await encodeBackup(sample,catalog,profiles);
 await assert.rejects(decodeBackup(text.replace('rose','oled'),catalog,profiles),/Checksum/);
 await assert.rejects(decodeBackup('{"version":2}',catalog,profiles));
 for(const patch of [{foreign:'x'},{'draft:missing':'x'},{'practice:gcd:5':'x'},{syn:'{"p":"match","c":{"tx":"bad"}}'},{'cases:practice:gcd':'[{}]'},{'workspace-preferences':'{"seconds":99}'},{'mock-interview-v1':'{}'},{'studio-notebook-v1':'[{}]'}]){
  assert.throws(()=>validateData({...sample,...patch},catalog,profiles));
 }
});
test('a stale preview cannot overwrite newer changes',()=>{
 const db=storage({theme:'light'}),preview=snapshot(db);db.setItem('draft:gcd','fresh');
 assert.throws(()=>restore(db,preview,sample,catalog,profiles),/changed/);
 assert.equal(db.getItem('draft:gcd'),'fresh');
});
test('failed write rolls back removed and changed keys',()=>{
 const db=storage({theme:'light','draft:gcd':'current'}),before=snapshot(db),write=db.setItem;
 db.setItem=(k,v)=>{if(k==='syn')throw Error('quota');write(k,v)};
 assert.throws(()=>restore(db,before,sample,catalog,profiles),/Original data restored/);
 assert.deepEqual(snapshot(db),before);
});

test('restore preview detects changed text even when record counts are equal',()=>{
 assert.deepEqual(changes({'draft:gcd':'a',theme:'rose',done:'{}'},{'draft:gcd':'b',theme:'rose',syn:'{}'}),
  {added:1,replaced:1,removed:1});
});
