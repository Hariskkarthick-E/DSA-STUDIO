import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizePreferences,parseDiagnostics} from '../reference/workspace.js';
test('workspace settings have bounded values and reject unsupported choices',()=>{
 assert.deepEqual(normalizePreferences({compiler:'custom',seconds:900,font:2,spacing:99,split:-1,standard:'C++11',live:1}),{compiler:'auto',seconds:15,font:12,spacing:22,split:30,standard:'C++17',live:false});
 assert.equal(normalizePreferences(null).seconds,5);
 assert.equal(normalizePreferences({compiler:'clang',standard:'C++23',live:true}).live,true);
});
test('GCC and Clang diagnostic lines map to the source, without importing header errors',()=>{
 assert.deepEqual(parseDiagnostics('main.cpp:2:5: error: missing;\nC:\\tmp\\main.cpp:3:2: warning: unused\n/usr/include/test.h:3:2: error: header\nmain.cpp:4: note: declared here'),[
  {line:2,column:5,severity:'error',message:'missing;'},
  {line:3,column:2,severity:'warning',message:'unused'},
  {line:4,column:1,severity:'info',message:'declared here'}
 ]);
});
