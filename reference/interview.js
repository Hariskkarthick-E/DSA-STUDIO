import {clockText} from './practice.js';

// Estimated by implementation complexity. The source catalogue has no ratings.
const easy=new Set(`linked-list-input linked-list-input-2 boilerplate-code-input ans-boilerplate-input-code cart-items-total
tree-terminologies bubble-sort arithemetic-modulo pascal-row string-words-to-vector input-print-transpose-diagonal
selection-sort insertion-sort pallindrome-check binary-to-decimel decimel-to-binary find-divisors number-to-digits
reverse-digits-of-numbers-using-loops string-to-word-from-loop string-to-number-ascii prime-numbers gcd factorial
stair-case-problem-intro tribonacci-sequence-basic`.split(/\s+/));
const hard=new Set(`boundary-traversal top-view djikstra-algorithm bellamford-algorithm prims-algorithm kruskals-algorithm
max-and-min-k-window pattern-iv-longest-palindromic-subsequence-optimised n-queen sudoku-solver
pallindrome-partition-backtracking max-k-window-subarray-deque pattern-iii-edit-distance
pattern-vi-partition-array-of-maximum`.split(/\s+/));
export const difficulty=id=>easy.has(id)?'Easy':hard.has(id)?'Hard':'Medium';
export function pickProblems(ids,level,count,random=Math.random,rating=difficulty){
 const pool=[...new Set(ids)].filter(id=>level==='Mixed'||rating(id)===level);
 if(!Number.isInteger(count)||count<1||count>pool.length)throw Error('Choose fewer rounds or another difficulty.');
 for(let i=0;i<count;i++){
  const j=i+Math.floor(random()*(pool.length-i));
  [pool[i],pool[j]]=[pool[j],pool[i]];
 }
 return pool.slice(0,count);
}
export function createMatch(ids,minutes,now=Date.now()){
 return {minutes,index:0,rounds:ids.map((id,i)=>({id,start:i===0?now:null,attempts:0,best:0,status:'',draft:''}))};
}
const submissions=n=>n+(n===1?' submission':' submissions');
export function deadline(match){
 return match.rounds[match.index].start+match.minutes*60000;
}
export function score(match,attempt,submitted){
 const r=match.rounds[match.index];
 if(!r||attempt.mode!=='suite'||attempt.id!==r.id||r.status||submitted>=deadline(match)||submitted<r.start)return;
 r.attempts++;
 r.best=Math.max(r.best,attempt.passed||0);
 if(attempt.status==='accepted'){
  r.acceptedCode=attempt.code;r.status='Solved';r.elapsed=submitted-r.start;
 }
}
export function advance(match,finish=false,now=Date.now()){
 const r=match.rounds[match.index];
 if(!r)return;
 if(!r.status){
  r.status=now>=deadline(match)?'Time up':r.attempts?'Unsolved':'Skipped';
  r.elapsed=Math.min(match.minutes*60000,Math.max(0,now-r.start));
 }
 match.index=finish?match.rounds.length:match.index+1;
 if(match.rounds[match.index])match.rounds[match.index].start=now;
}

export function interviewController(root,entries,profiles,open,busy,ready,dispose){
 const bank=new Map(entries.filter(e=>profiles.has(e.id)).map(e=>[e.id,e]));
 const rating=id=>bank.get(id)?.difficulty||difficulty(id);
 function refresh(all){
  bank.clear();
  for(const e of all)if(profiles.has(e.id))bank.set(e.id,e);
 }
 const key='mock-interview-v1';
 let match=null,warning='';
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved&&Array.isArray(saved.rounds)&&saved.rounds.length&&saved.rounds.every(r=>bank.has(r.id)||(saved.index===saved.rounds.length&&r.snapshot))&&
    Number.isInteger(saved.index)&&saved.index>=0&&saved.index<=saved.rounds.length)match=saved;
 }catch{}
 function save(){
  try{localStorage.setItem(key,JSON.stringify(match))}
  catch{warning='Storage unavailable. Keep this window open to retain the interview.'}
 }
 function setup(){
  root.innerHTML=`<section class="p mock"><h1>Mock interview</h1>
  <p>Draw distinct problems from your collection. Each round starts with a blank editor. No hints or reference code.</p>
  <form class="challenge-bar">
   <label>Estimated difficulty <select name="level"><option>Mixed</option><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
   <label>Rounds <select name="count"><option>1</option><option>2</option><option selected>3</option><option>4</option><option>5</option></select></label>
   <label>Minutes per round <select name="minutes"><option>10</option><option selected>20</option><option>30</option><option>45</option></select></label>
   <button class="run-primary">Start interview</button>
  </form><p role="status"></p>
  <p>Submit with Verify solution before time runs out. Only passing the full suite earns a point. You can retry or skip. The next clock starts when you advance.</p>
  <p>Leaving the editor keeps the clock running. The latest interview and its drafts stay on this device until you start another.</p></section>`;
  const form=root.querySelector('form'),msg=root.querySelector('[role=status]');
  const {level,count,minutes}=form.elements;
  function update(){
   const size=[...bank.keys()].filter(id=>level.value==='Mixed'||rating(id)===level.value).length;
   msg.textContent=ready?size+' available · '+Number(count.value)*Number(minutes.value)+' minutes maximum':'Open the desktop app with a C++ compiler to start.';
   form.querySelector('button').disabled=!ready||size<Number(count.value);
  }
  form.onchange=update;update();
  form.onsubmit=e=>{
   e.preventDefault();
   if(!ready||busy()){msg.textContent='Wait for the current run to finish.';return}
   if(match&&!confirm('Replace your previous interview report and drafts? Judge history will stay.'))return;
   match=createMatch(pickProblems([...bank.keys()],level.value,Number(count.value),Math.random,rating),Number(minutes.value));
   for(const r of match.rounds){
    const e=bank.get(r.id);
    if(e.personal)r.snapshot={title:e.title,topic:e.topic,difficulty:e.difficulty,total:profiles.get(r.id).cases.length};
   }
   save();show();
  };
 }
 function report(){
  const solved=match.rounds.filter(r=>r.status==='Solved').length;
  const elapsed=match.rounds.reduce((sum,r)=>sum+(r.elapsed||0),0);
  const tries=match.rounds.reduce((sum,r)=>sum+r.attempts,0);
  root.innerHTML=`<section class="p mock"><h1>Interview report</h1>
   <h2>${solved} / ${match.rounds.length} solved · ${clockText(Math.floor(elapsed/1000))} used · ${submissions(tries)}</h2>
   <div class="mock-results"></div><p></p><button>New interview</button></section>`;
  const results=root.querySelector('.mock-results'),topics=new Set();
  for(const r of match.rounds){
   const entry=r.snapshot||bank.get(r.id),row=document.createElement('details');
   const title=document.createElement('summary'),code=document.createElement('pre');
   title.textContent=[entry.title,entry.difficulty||rating(r.id),r.status||'Not attempted',clockText(Math.floor((r.elapsed||0)/1000)),submissions(r.attempts),'Best '+r.best+'/'+(entry.total??profiles.get(r.id).cases.length)+' cases'].join(' · ');
   code.textContent=r.acceptedCode||r.draft||'No draft';
   row.append(title,code);results.append(row);
   if(r.status!=='Solved')topics.add(entry.topic);
  }
  root.querySelector('p').textContent=(topics.size?'Review '+[...topics].join(', '):'Every round passed the full suite.')+' '+warning;
  root.querySelector('button').onclick=setup;
 }
 function show(){
  if(!match)return setup();
  const r=match.rounds[match.index];
  if(!r)return report();
  root.innerHTML='<div class="b v"><section></section><section class="p"></section></div>';
  open(bank.get(r.id));
 }
 function mount(panel){
  const r=match.rounds[match.index],profile=profiles.get(r.id);
  const box=document.createElement('section');
  box.className='challenge';
  box.innerHTML=`<div class="challenge-bar"><strong role="timer" aria-live="off"></strong>
   <button class="advance"></button><button class="finish">End interview</button></div><p></p><small></small>`;
  box.querySelector('p').textContent=(profile.program?'Write a full program including main().':'Implement '+profile.call+' without main().')+' Input uses '+profile.format+'. Use Verify solution to submit.';
  panel.prepend(box);
  const next=box.querySelector('.advance'),finish=box.querySelector('.finish');
  const allowed=()=>!r.status&&Date.now()<deadline(match);
  function update(){
   if(!box.isConnected)return;
   const left=Math.max(0,Math.ceil((deadline(match)-Date.now())/1000));
   box.querySelector('strong').textContent='Round '+(match.index+1)+' / '+match.rounds.length+' · '+rating(r.id)+' · '+(r.status||(left?clockText(left)+' left':'Time up'));
   next.textContent=allowed()?'Skip round':match.index+1===match.rounds.length?'View report':'Next round';
   finish.hidden=match.index+1===match.rounds.length&&!allowed();
   next.disabled=finish.disabled=busy();
   box.querySelector('small').textContent=submissions(r.attempts)+' · '+(allowed()?'Submit before the deadline.':'Scoring closed. ')+warning;
  }
  function move(end){
   if(busy())return;
   if(end&&!confirm('Finish the interview now? Remaining rounds will be marked not attempted.'))return;
   if(!end&&allowed()&&!confirm('Skip this round? You cannot return to it.'))return;
   advance(match,end);save();dispose();show();
  }
  next.onclick=()=>move(false);finish.onclick=()=>move(true);
  const timer=setInterval(update,500);update();
  return {round:r,allowed,edit(value){r.draft=value;save()},record(attempt,at){score(match,attempt,at);save();update()},dispose(){clearInterval(timer)}};
 }
 return {show,mount,refresh,uses:id=>match&&match.index<match.rounds.length&&match.rounds.some(r=>r.id===id)};
}
