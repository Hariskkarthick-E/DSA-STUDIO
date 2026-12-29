import {test} from "node:test";
import assert from "node:assert/strict";
import {formatRunResult} from "../reference/runner-ui.js";

test("formatter includes actual stdout, stderr, diagnostics and measured times without a judging verdict",()=>{
 const text=formatRunResult({status:"completed",message:"Execution completed.",compiler:"g++",compileMs:803,runMs:11,exitCode:0,compileStderr:"warning",stdout:"7\n",stderr:"debug"});
 for(const expected of ["Completed","Compile: 803 ms","Run: 11 ms","Exit code: 0","warning","Stdout:\n7","Stderr:\ndebug"])assert.ok(text.includes(expected),expected);
 assert.ok(!text.includes("Accepted"));
});
test("formatter distinguishes compile errors, runtime errors, cancellation and limits",()=>{
 for(const [status,label] of Object.entries({compile_error:"Compilation error",runtime_error:"Runtime error",timed_out:"Time limit exceeded",output_limit:"Output limit exceeded",cancelled:"Cancelled",compiler_missing:"Compiler not found"})){
  assert.ok(formatRunResult({status,message:"test"}).startsWith(label));
 }
});
