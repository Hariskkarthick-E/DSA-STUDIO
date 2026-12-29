// Native runner results are real local measurements, never grading verdicts.
const statuses = {
  completed: "Completed",
  compile_error: "Compilation error",
  runtime_error: "Runtime error",
  timed_out: "Time limit exceeded",
  output_limit: "Output limit exceeded",
  cancelled: "Cancelled",
  compiler_missing: "Compiler not found",
  infrastructure_error: "Runner error"
};
export function formatRunResult(result) {
  if (!result || typeof result !== "object") return "Runner returned an invalid result.";
  const lines = [statuses[result.status] || "Unknown runner result", result.message || ""];
  const warnings=String(result.compileStderr||'').split('\n').filter(line=>diagnosticKind(line)==='warning').length;
  if(warnings)lines[0]+=' · '+warnings+(warnings===1?' warning':' warnings');
  if (result.compiler) lines.push("Compiler: " + result.compiler);
  if (result.compileMs != null) lines.push("Compile: " + result.compileMs + " ms");
  if (result.runMs != null) lines.push("Run: " + result.runMs + " ms");
  if (result.exitCode != null) lines.push("Exit code: " + result.exitCode);
  const section = (label, content) => {
    if (content) lines.push("", label + ":", String(content));
  };
  section("Compiler stdout", result.compileStdout);
  section("Compiler diagnostics", result.compileStderr);
  section("Stdout", result.stdout);
  section("Stderr", result.stderr);
  if (result.status === "completed" && !result.stdout && !result.stderr) lines.push("", "(No program output)");
  return lines.filter((line, i) => line !== "" || i > 1).join("\n");
}

// Retain the plain text for copying. Mark only diagnostics, never program stdout.
export function diagnosticKind(line){
 const match=line.match(/(?:^|:\s*)(warning|fatal error|error|note):/i);
 if(!match)return '';
 return match[1].toLowerCase().endsWith('error')?'error':match[1].toLowerCase();
}

export function reportParts(text,syntax=false){
 const parts=[];
 let diagnostics=syntax,program=false;
 for(const line of text.split(/(?<=\n)/)){
  const label=line.trimEnd();
  if(!syntax&&!program&&label==='Compiler diagnostics:')diagnostics=true;
  if(!syntax&&/^(Stdout|Stderr):$/.test(label)){program=true;diagnostics=false}
  if(!syntax&&/^Case \d+ · /.test(label)){program=false;diagnostics=false}
  let kind=diagnostics?diagnosticKind(line):'';
  if(!syntax&&!program&&/^(?:Case \d+ · .*?)?(?:Compilation error|Runtime error|Compiler not found|Time limit exceeded|Output limit exceeded|Runner error|Stop request failed|Wrong answer)\b/i.test(label))kind='error';
  if(!syntax&&label==='Stderr:')kind='error';
  if(!syntax&&!program&&/^Completed · \d+ warnings?$/.test(label)){
   parts.push({kind:'',text:'Completed · '},{kind:'warning',text:line.slice('Completed · '.length)});
   continue;
  }
  const previous=parts.at(-1);
  if(!kind&&previous&&!previous.kind)previous.text+=line;
  else parts.push({kind,text:line});
 }
 return parts;
}

export function renderReport(target,text,syntax=false){
 const fragment=document.createDocumentFragment();
 for(const part of reportParts(text,syntax)){
  if(!part.kind){fragment.append(part.text);continue}
  const span=document.createElement('span');
  span.className='report-'+part.kind;
  span.textContent=part.text;
  fragment.append(span);
 }
 target.replaceChildren(fragment);
 target.scrollTop=0;
}
