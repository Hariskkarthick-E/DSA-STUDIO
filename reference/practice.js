// Derive clues from this problem's own tests and saved implementation.
export function practiceHints(entry,profile){
 const example=profile.cases.reduce((a,b)=>b.input.length<a.input.length?b:a);
 const code=entry.blocks[0].code.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,'');
 const tools=[...new Set(code.match(/\b(?:unordered_map|unordered_set|map|set|queue|deque|stack|priority_queue|vector|swap|sort|max|min|reverse|lower_bound|upper_bound)\b/g)||[])];
 const loop=code.match(/\b(for|while)\s*\([^)]*\)/);
 const clue=code.split('\n').map(s=>s.trim()).find(s=>!s.startsWith('#')&&(/(?:\+=|-=|%=|\.push|\.pop|\bswap\(|\b(?:max|min)\(| % |\[.+\] = )/.test(s)))||loop?.[0];
 return [
  'Trace a small case by hand. What should '+JSON.stringify(example.input)+' produce? The judge expects '+JSON.stringify(example.expected)+'.',
  tools.length?'Your reference uses '+tools.slice(0,4).join(', ')+'. What state does each operation need?':
   loop?'Your solution uses a '+loop[1]+' loop. Decide what changes on each pass.':'Identify the stopping condition and the smallest input you can solve directly.',
  clue?'One clue from your reference — '+clue.slice(0,160):profile.hint||'Work backward from '+profile.call+' and check the output format for '+profile.format+'.'
 ];
}
export function clockText(seconds){
 return Math.floor(seconds/60).toString().padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
}
export function practiceState(minutes,start=Date.now()){
 let end=null,hints=0;
 const deadline=minutes?start+60000*minutes:Infinity;
 return {
  hint(){return hints++},
  finish(reason,at=Date.now()){
   if(!end)end={reason,at,hints};
  },
  status(now=Date.now()){
   const at=end?.at??now;
   const elapsed=clockText(Math.max(0,Math.floor((at-start)/1000)));
   if(end)return end.reason+' · '+elapsed+' · '+end.hints+(end.hints===1?' hint':' hints')+(at>deadline?' · over time':'');
   if(at>=deadline)return 'Time up · keep practising';
   return minutes?clockText(Math.ceil((deadline-at)/1000))+' left':elapsed+' elapsed';
  }
 };
}

export function mountPractice(panel,entry,profile,minutes,reveal){
 const hints=practiceHints(entry,profile),started=Date.now(),state=practiceState(minutes,started);
 let closed=false;
 const box=document.createElement('section');
 box.className='challenge';
 box.innerHTML=`<div class="challenge-bar"><strong role="timer" aria-live="off"></strong>
 <button class="hint">Hint 1 of 3</button><button class="reveal">End &amp; show reference</button></div>
 <p></p><ol></ol>`;
 box.querySelector('p').textContent=(profile.program?'Write a full program with main().':'Implement '+profile.call+' without main().')+' Input uses '+profile.format+'. Verify solution checks all '+profile.cases.length+' built-in cases.';
 panel.prepend(box);
 const timer=box.querySelector('strong'),hint=box.querySelector('.hint');
 const update=()=>{timer.textContent=state.status()};
 const tick=setInterval(update,1000);update();
 function finish(reason,at){closed=true;state.finish(reason,at);clearInterval(tick);update()}
 hint.onclick=()=>{
  const i=state.hint(),li=document.createElement('li');
  li.textContent=hints[i];box.querySelector('ol').append(li);
  hint.disabled=i===2;
  hint.textContent=i===2?'All hints shown':'Hint '+(i+2)+' of 3';
 };
 const show=box.querySelector('.reveal');
 show.onclick=()=>{
  finish('Reference opened');hint.disabled=true;show.disabled=true;reveal();
 };
 return {elapsed(at){return closed?undefined:at-started},accept(at){finish('Verified',at);hint.disabled=true},dispose(){clearInterval(tick)}};
}
