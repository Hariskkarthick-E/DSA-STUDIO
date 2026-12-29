import {renderReport} from './runner-ui.js';
// Workspace preferences are local to this device, not part of the reference collection.
export function normalizePreferences(value={}){
 const number=(v,min,max,fallback)=>Number.isFinite(Number(v))&&v!==null&&v!==''?Math.max(min,Math.min(max,Math.round(Number(v)))):fallback;
 return {compiler:['auto','gcc','clang'].includes(value?.compiler)?value.compiler:'auto',
  seconds:number(value?.seconds,1,15,5),font:number(value?.font,12,24,14),
  spacing:number(value?.spacing,13,22,17),split:number(value?.split,30,70,50),
  standard:['C++17','C++20','C++23'].includes(value?.standard)?value.standard:'C++17',
  live:value?.live===true};
}
export function readPreferences(){
 try{return normalizePreferences(JSON.parse(localStorage.getItem('workspace-preferences')||'{}'))}
 catch{return normalizePreferences()}
}
export function parseDiagnostics(raw){
 const rows=[];
 for(const line of String(raw||'').split(/\r?\n/)){
  const match=line.match(/^(?:.*[\\/])?main\.cpp:(\d+):(?:(\d+):)?\s*(fatal error|error|warning|note):\s*(.+)$/);
  if(match)rows.push({line:Number(match[1]),column:Number(match[2]||1),severity:match[3]==='warning'?'warning':match[3]==='note'?'info':'error',message:match[4]});
 }
 return rows;
}
let busy=false;
export function mountWorkspace({root,field,standard,nativeApi,ready,showDiagnostics}){
 const $=id=>root.querySelector('#'+id),button=$('syntax'),status=$('syntax-status'),details=$('diagnostic-output');
 const controls={compiler:$('compiler'),seconds:$('seconds'),font:$('font-size'),spacing:$('line-spacing'),split:$('split'),live:$('live-check'),standard};
 let prefs=readPreferences(),revision=0,timer=null,closed=false;
 for(const [key,control] of Object.entries(controls)){
  if(control.type==='checkbox')control.checked=prefs[key];else control.value=prefs[key];
 }
 function apply(){
  root.style.setProperty('--editor-font',prefs.font+'px');
  root.style.setProperty('--editor-spacing',prefs.spacing/10);
  root.style.setProperty('--reference-width',prefs.split+'%');
  $('font-value').textContent=prefs.font+' px';
  $('spacing-value').textContent=(prefs.spacing/10).toFixed(1);
  $('split-value').textContent=prefs.split+'%';
 }
 function change(){
  const next={};for(const [key,control] of Object.entries(controls))next[key]=control.type==='checkbox'?control.checked:control.value;
  prefs=normalizePreferences(next);apply();
  try{localStorage.setItem('workspace-preferences',JSON.stringify(prefs))}catch{}
  invalidate();
 }
 for(const control of Object.values(controls))control.addEventListener('change',change);
 function invalidate(){
  revision++;clearTimeout(timer);showDiagnostics([]);details.hidden=true;details.textContent='';
  status.textContent=ready?(prefs.live?'Waiting for typing to pause…':'Syntax check not current.'):'Syntax checks require the desktop app.';
  if(prefs.live&&ready&&field.value.trim())timer=setTimeout(()=>check(false),1200);
 }
 async function check(manual){
  clearTimeout(timer);
  if(closed||!ready)return;
  if(!field.value.trim()){status.textContent='Type some C++ code first.';return}
  if(busy){if(!manual)timer=setTimeout(()=>check(false),500);else status.textContent='A syntax check is still running. Try again shortly.';return}
  const ticket=++revision,code=field.value,options={code,standard:prefs.standard,compilerPreference:prefs.compiler};
  busy=true;button.disabled=true;status.textContent='Checking syntax…';
  try{
   const result=await nativeApi.invoke('check_syntax',options);
   if(closed||ticket!==revision)return;
   const raw=[result.compileStderr,result.compileStdout].filter(Boolean).join('\n');
   const rows=parseDiagnostics(raw);showDiagnostics(rows);
   const errors=rows.filter(r=>r.severity==='error').length,warnings=rows.filter(r=>r.severity==='warning').length;
   status.textContent=(result.compiler?result.compiler+' · ':'')+(result.status==='completed'?'Syntax check complete':result.message||result.status)+' · '+errors+' errors, '+warnings+' warnings';
   if(errors||warnings){
    const counts=document.createElement('span');
    counts.className=errors?'report-error':'report-warning';
    const suffix=errors+' errors, '+warnings+' warnings';
    counts.textContent=suffix;
    status.textContent=status.textContent.slice(0,-suffix.length);
    status.append(counts);
   }
   renderReport(details,raw,true);details.hidden=!raw;
  }catch(error){if(!closed&&ticket===revision)status.textContent='Syntax check failed: '+String(error)}
  finally{busy=false;if(!closed)button.disabled=!ready}
 }
 button.disabled=!ready;button.onclick=()=>check(true);
 const focus=$('focus'),panel=$('typing-panel'),output=$('out'),focusOutput=$('focus-output');
 const mirror=()=>{
  focusOutput.replaceChildren(...Array.from(output.childNodes,node=>node.cloneNode(true)));
  focusOutput.scrollTop=0;
 };
 const observer=new MutationObserver(mirror);
 observer.observe(output,{childList:true,characterData:true,subtree:true});
 mirror();
 function setFocus(on){panel.classList.toggle('editor-focus',on);focus.textContent=on?'Exit focus':'Focus editor';focus.setAttribute('aria-pressed',String(on))}
 focus.onclick=()=>setFocus(!panel.classList.contains('editor-focus'));
 const onKey=e=>{if(e.key==='Escape'&&panel.classList.contains('editor-focus')&&!e.defaultPrevented)setFocus(false)};
 document.addEventListener('keydown',onKey);
 field.addEventListener('input',invalidate);
 apply();invalidate();
 return {dispose(){closed=true;clearTimeout(timer);observer.disconnect();field.removeEventListener('input',invalidate);document.removeEventListener('keydown',onKey)},get preferences(){return prefs}};
}
