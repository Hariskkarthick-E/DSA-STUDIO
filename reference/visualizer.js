import {drawDP} from './dp.js';
import {drawRecursion} from './recursion.js';
import {drawStructure} from './structure-view.js';
import {traces,traceInput,instrument,decodeTrace} from './trace.js';
import {formatRunResult} from './runner-ui.js';

export function openTrace(entry,run,stop,highlight,available){
 const {id,title}=entry,spec=traces.get(id),block=entry.blocks[0];
 const dialog=document.createElement('dialog');
 dialog.className='trace-window';dialog.setAttribute('aria-labelledby','trace-title');
 dialog.innerHTML=`<div class="trace-head"><h2 id="trace-title"></h2><button class="close">Close</button></div>
 <form><label>Reference input<input required autocomplete="off" spellcheck="false" maxlength="300"></label>
 <button type="button" class="sample">Example</button><button class="record">Trace C++</button></form>
 <p class="trace-help"></p><p class="trace-status" role="status"></p>
 <div class="trace-body" hidden>
 <div class="trace-controls"><button class="restart">Restart</button><button class="prev">Back</button><button class="play">Play</button><button class="next">Next</button>
 <select aria-label="Playback speed"><option value="1600">0.5×</option><option value="800" selected>1×</option><option value="400">2×</option><option value="200">4×</option></select>
 <span class="step"></span></div>
 <input class="seek" type="range" min="0" aria-label="Trace step">
 <div class="trace-layout"><div><h2 class="action"></h2><div class="values"></div><div class="vars"></div><div class="extra-data"></div></div>
 <pre class="source" tabindex="0" aria-label="Reference code"></pre></div></div>`;
 const $=s=>dialog.querySelector(s),input=$('form input'),status=$('.trace-status'),record=$('.record'),body=$('.trace-body');
 let timer,frames=[],pos=0,busy=false;
 $('#trace-title').textContent=title+' · Dry run';
 $('.trace-help').textContent=(spec.help||(id==='gcd'?'Enter two nonnegative integers.':'Enter 1–20 values without a size prefix.'))+' Uses the saved reference with tracing added. Your editor draft stays unchanged.';
 const method=document.createElement('select');
 if(spec.modes){
  const label=document.createElement('label');label.textContent='Method';
  for(const [value,title] of Object.entries(spec.modes))method.add(new Option(title,value));
  label.append(method);$('form').prepend(label);
  const help=$('.trace-help'),original=help.textContent;
  method.onchange=()=>{
   reset();
   help.textContent=method.value==='memo'?'Enter 1–9 steps. Only computed results are cached. Base cases return directly.':original;
  };
 }
 input.value=spec.sample;
 if(!available){record.disabled=true;status.textContent='Open the desktop app with a C++ compiler to record a trace.'}
 const lines=block.code.trimEnd().split('\n').map((text,i)=>{
  const span=document.createElement('span');span.dataset.line=i+1;
  span.innerHTML=highlight(text)||' ';$('.source').append(span);return span;
 });
 function pause(){clearInterval(timer);timer=null;$('.play').textContent='Play'}
 function reset(){pause();body.hidden=true;frames=[];if(available)status.textContent=''}
 function cells(parent,label,values,markers=[]){
  const group=document.createElement('div'),heading=document.createElement('p');
  heading.textContent=label;parent.append(heading,group);group.className='trace-cells';
  values.forEach((value,index)=>{
   const cell=document.createElement('div'),tag=document.createElement('small');
   const keys=markers.filter(([,v])=>v===index).map(([k])=>k);
   tag.textContent=id==='gcd'?['a','b'][index]:String(index)+(keys.length?' · '+keys.join(', '):'');
   cell.append(tag,String(value));if(keys.length)cell.className='marked';group.append(cell);
  });
  if(!values.length)group.textContent='Empty';
 }
 function draw(n){
  pos=Math.max(0,Math.min(n,frames.length-1));
  const f=frames[pos],last=pos===frames.length-1;
  $('.seek').value=pos;$('.prev').disabled=pos===0;$('.next').disabled=last;
  $('.step').textContent='Step '+(pos+1)+' / '+frames.length;
  $('.action').textContent='Line '+f.line+' · '+f.action;
  const vars=Object.entries(f.vars);
  const markers=vars.filter(([key])=>['left','right','i','j','min','pi'].includes(key));
  $('.values').replaceChildren();
  if(spec.kind==='dp'||method.value==='memo')drawDP($('.values'),f,method.value);
  else if(spec.kind==='recursion')drawRecursion($('.values'),spec,f,cells);
  else if(spec.kind)drawStructure($('.values'),spec.kind,f,frames.at(-1));
  else cells($('.values'),id==='gcd'?'Operands':'arr',f.values,markers);
  $('.vars').replaceChildren();
  for(const [key,value] of vars){
   const el=document.createElement('span');el.textContent=key+' = '+value;
   if(pos&&frames[pos-1].vars[key]!==value)el.className='changed';
   $('.vars').append(el);
  }
  const extra=$('.extra-data');extra.replaceChildren();
  if(spec.stack){cells(extra,'ans',f.answer);cells(extra,'Stack indices · top at right',f.stack)}
  if(last)pause();
  if(last&&(!spec.kind||spec.kind==='list')){
   const result=document.createElement('strong');
   result.textContent='Result · '+(spec.output?f.vars[spec.output]:(spec.stack?f.answer:f.values).join(' '));extra.append(result);
  }
  const source=$('.source'),current=lines[f.line-1];
  source.querySelector('.current')?.classList.remove('current');current.classList.add('current');
  source.scrollTop=current.offsetTop-source.clientHeight/2+current.offsetHeight/2;
 }
 function play(){
  if(pos===frames.length-1)draw(0);
  $('.play').textContent='Pause';timer=setInterval(()=>draw(pos+1),Number($('.trace-controls select').value));
 }
 input.oninput=reset;
 $('.sample').onclick=()=>{input.value=spec.sample;reset()};
 $('.prev').onclick=()=>{pause();draw(pos-1)};
 $('.next').onclick=()=>{pause();draw(pos+1)};
 $('.restart').onclick=()=>{pause();draw(0)};
 $('.seek').oninput=e=>{pause();draw(Number(e.target.value))};
 $('.play').onclick=()=>timer?pause():play();
 $('.trace-controls select').onchange=()=>{if(timer){pause();play()}};
 function close(){pause();if(busy)stop();dialog.close();dialog.remove()}
 $('.close').onclick=close;dialog.oncancel=e=>{e.preventDefault();close()};
 $('form').onsubmit=async e=>{
  e.preventDefault();
  if(busy){stop();return}
  reset();
  try{
   const args=traceInput(id,input.value),code=instrument(id,block,method.value);
   busy=true;record.textContent='Stop';method.disabled=input.disabled=$('.sample').disabled=true;
   status.textContent='Compiling and recording the reference…';
   const result=await run(code,args);
   if(!dialog.isConnected)return;
   if(result.status!=='completed'){status.textContent=formatRunResult(result);return}
   frames=decodeTrace(id,result.stdout,method.value);
   status.textContent='';body.hidden=false;$('.seek').max=frames.length-1;draw(0);
  }catch(err){status.textContent=String(err.message||err)}
  finally{busy=false;record.textContent='Trace C++';method.disabled=input.disabled=$('.sample').disabled=false}
 };
 document.body.append(dialog);dialog.showModal();
}
