// A debug session owns an immutable snapshot of the editor and stdin.
// Only the numeric gutter and these fixed controls send debugger requests.
export function openDebugger(api,request,highlight){
 const dialog=document.createElement('dialog');
 dialog.className='notebook debug-window';dialog.setAttribute('aria-labelledby','debug-title');
 dialog.innerHTML=`<div class="history-heading"><h2 id="debug-title">Debug draft</h2><button class="dismiss">Close</button></div>
 <p class="debug-hint">Click line numbers to toggle breakpoints. Start stops at main(). Only debug trusted, complete C++ programs. The editor and input stay unchanged.</p>
 <div class="debug-controls"><button class="run-primary" data-debug="start">Start</button>
 <button data-debug="continue">Continue</button><button data-debug="next">Step over</button>
 <button data-debug="step">Step into</button><button data-debug="finish">Step out</button>
 <button class="halt">■ Stop</button></div>
 <p role="status"></p>
 <div class="debug-grid"><section><div class="history-heading"><strong>main.cpp</strong><button class="clear-points">Clear breakpoints</button></div>
 <div class="debug-source" tabindex="0" aria-label="Draft with breakpoint controls"></div>
 <p class="point-summary"></p></section>
 <section class="inspect"><h3>Arguments and locals</h3><pre class="locals"></pre>
 <h3>Call stack</h3><pre class="stack"></pre>
 <h3>Program output</h3><pre class="streams"></pre>
 <details><summary>Debugger messages and resolved breakpoints</summary><pre class="messages"></pre></details>
 <details><summary>Standard input</summary><pre class="stdin"></pre></details></section></div>`;
 const $=s=>dialog.querySelector(s),source=$('.debug-source'),status=$('[role=status]');
 const points=new Set(),actions=Array.from(dialog.querySelectorAll('[data-debug]'));
 let busy=false,paused=false,stopping=false,closing=false,active=null,previous=null;
 const usable=api&&request.code.trim();
 $('.stdin').textContent=request.input||'(empty)';
 function showPoints(){
  $('.point-summary').textContent=points.size?'Requested lines · '+lines().join(', '):'No breakpoints selected';
  $('.clear-points').disabled=busy||!points.size;
 }
 const lines=()=>Array.from(points).sort((a,b)=>a-b);
 const rows=request.code.replace(/\r\n/g,'\n').replace(/\n$/,'').split('\n').map((line,i)=>{
  const row=document.createElement('div'),button=document.createElement('button'),code=document.createElement('code');
  const n=i+1;
  button.textContent=String(n);button.setAttribute('aria-label','Breakpoint line '+n);
  button.setAttribute('aria-pressed','false');
  button.onclick=()=>{
   if(busy||stopping)return;
   if(points.has(n))points.delete(n);
   else if(points.size===64){status.textContent='Up to 64 breakpoints per draft.';return}
   else points.add(n);
   button.setAttribute('aria-pressed',String(points.has(n)));showPoints();
  };
  code.innerHTML=highlight(line)||' ';row.append(button,code);source.append(row);return row;
 });
 $('.clear-points').onclick=()=>{
  points.clear();source.querySelectorAll('[aria-pressed=true]').forEach(el=>el.setAttribute('aria-pressed','false'));showPoints();
 };
 function controls(){
  for(const b of actions)b.disabled=!usable||busy||stopping||(b.dataset.debug==='start'?paused:!paused);
  $('.halt').disabled=stopping||(!busy&&!paused);showPoints();
 }
 function clearFrame(){
  active?.classList.remove('pc');active=null;previous=null;
  for(const selector of ['.locals','.stack','.streams','.messages'])$(selector).textContent='—';
 }
 function render(frame){
  active?.classList.remove('pc');active=rows[frame.line-1];
  if(active){
   active.classList.add('pc');
   source.scrollTop=active.offsetTop-(source.clientHeight-active.offsetHeight)/2;
  }
  const locals=$('.locals');
  locals.replaceChildren();
  for(const line of (frame.variables||'No variables in this frame').split('\n')){
   const item=document.createElement('span');item.textContent=line+'\n';
   if(previous&&!previous.has(line))item.className='delta';
   locals.append(item);
  }
  previous=new Set(frame.variables.split('\n'));
  $('.stack').textContent=frame.stack||'No active frames';
  $('.streams').textContent=[frame.stdout,frame.stderr?'Stderr\n'+frame.stderr:''].filter(Boolean).join('\n')||
    (paused?'No output yet. Buffered output may appear on exit.':'No output');
  $('.messages').textContent=[frame.message,frame.breakpoints].filter(Boolean).join('\n')||'—';
  status.textContent=paused?(active?'Paused before line '+frame.line:'Paused outside main.cpp · step out to return'):'Session ended';
  if(/signal |error|failed|cannot|not permitted|warning:/i.test(frame.message)||!paused)$('.inspect details').open=true;
 }
 async function send(action){
  if(busy||stopping)return;
  busy=true;controls();
  if(action==='start')clearFrame();
  status.textContent=action==='start'?'Compiling with debug symbols…':'Running until the next stop…';
  try{
   const frame=action==='start'?await api.invoke('debug_start',{...request,lines:lines()}):
    await api.invoke('debug_step',{action,lines:lines()});
   paused=frame.paused;
   if(!stopping)render(frame);
  }catch(error){
   paused=false;clearFrame();
   status.textContent='Debugger stopped';$('.messages').textContent=String(error);
   $('.inspect details').open=true;
  }finally{
   busy=false;
   if(stopping)await finishStop();
   controls();
  }
 }
 async function finishStop(){
  if(paused)await api.invoke('stop_run').catch(()=>false);
  paused=false;stopping=false;clearFrame();status.textContent='Stopped';controls();
  if(closing)dialog.close();
 }
 async function stop(){
  if(stopping)return;
  stopping=true;controls();status.textContent='Stopping…';
  if(busy){await api.invoke('stop_run').catch(()=>false);return}
  await finishStop();
 }
 function close(){
  closing=true;
  if(busy||paused||stopping)stop();else dialog.close();
 }
 actions.forEach(b=>b.onclick=()=>send(b.dataset.debug));
 $('.halt').onclick=stop;$('.dismiss').onclick=close;
 dialog.oncancel=e=>{e.preventDefault();close()};dialog.onclose=()=>dialog.remove();
 status.textContent=!api?'Open the desktop app to debug with GDB.':!usable?'Type a complete C++ program first.':
  request.standard+' · '+request.timeoutMs/1000+' s per step · Breakpoint changes apply on the next action.';
 clearFrame();controls();document.body.append(dialog);dialog.showModal();
}
