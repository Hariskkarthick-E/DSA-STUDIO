import {test} from 'node:test';
import assert from 'node:assert/strict';
import {formattingChanges,createAssistance} from '../reference/assistance.js';

test('formatting maps UTF-16 offsets and rejects invalid columns',()=>{
 const doc={line:n=>[{from:0,length:2},{from:3,length:5}][n-1]};
 const edit=(line,character)=>({range:{start:{line,character},end:{line,character}},newText:' '});
 assert.deepEqual(formattingChanges(doc,[edit(1,1),edit(0,2)]),[{from:2,to:2,insert:' '},{from:4,to:4,insert:' '}]);
 assert.throws(()=>formattingChanges(doc,[edit(1,6)]));
});
test('a delayed format response cannot change a newer draft',async()=>{
 const controls={'#std':{value:'C++17',addEventListener(){}},'#format':{},'#smart':{},'#assist-message':{}};
 const field={isConnected:true,closest:()=>({querySelector:key=>controls[key]})};
 let finish;
 const service=createAssistance(field,{invoke:()=>new Promise(resolve=>{finish=resolve})});
 const view={state:{doc:{length:2,lineAt:()=>({number:1,from:0})}},dispatch:()=>assert.fail('stale edit')};
 service.attach(view);
 const pending=controls['#format'].onclick();
 view.state.doc={};finish('[{"newText":"bad"}]');await pending;
 assert.equal(controls['#format'].disabled,false);
 assert.notEqual(controls['#assist-message'].textContent,'Formatting…');
});
