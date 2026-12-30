import {mountActivity} from './activity.js';
const key='practice-history-v1';
const labels={completed:'Completed',accepted:'Accepted',passed:'Passed',wrong:'Wrong answer',compile_error:'Compile error',runtime_error:'Runtime error',timed_out:'Timed out',output_limit:'Output limit',cancelled:'Stopped',compiler_missing:'Compiler missing',infrastructure_error:'Runner error'};
const modes={run:'Run',custom:'My tests',single:'Single case',suite:'Full judge'};
const intervals=[1,3,7,14,30];
const retry=new Set(['wrong','compile_error','runtime_error','timed_out','output_limit']);
export function batchOutcome(results,total,stopped,mode){
 const passed=results.filter(r=>r.pass).length;
 const first=results.find(r=>!r.pass);
 const status=stopped||results.some(r=>r.result.status==='cancelled')?'cancelled':
  first?(first.result.status==='completed'?'wrong':first.result.status):
  total&&passed===total?(mode==='suite'?'accepted':'passed'):'infrastructure_error';
 return {status,passed,total,checked:results.length};
}
export function reviewPlan(rows,now=Date.now()){
 const plan=new Map();
 for(const row of [...rows].reverse()){
  if(row.mode!=='suite'||(!retry.has(row.status)&&row.status!=='accepted'))continue;
  const id=row.id+':'+row.variant;
  const previous=plan.get(id);
  const level=row.status==='accepted'?Math.min(intervals.length-1,(previous?.level??-1)+1):-1;
  const date=new Date(row.at);
  if(level>=0)date.setDate(date.getDate()+intervals[level]);
  plan.set(id,{...row,level,due:date.getTime()});
 }
 return [...plan.values()].sort((a,b)=>a.due-b.due).map(row=>({...row,ready:row.due<=now}));
}
export function compact(rows){
 let left=400000;
 return rows.slice(0,500).map(({code,...row})=>{
  if(typeof code==='string'&&code.length<=left){left-=code.length;return {...row,code}}
  return row;
 });
}
export function validAttempt(r,index){
 return r&&Number.isFinite(r.at)&&Number.isInteger(r.variant)&&index.get(r.id)?.blocks[r.variant]&&Object.hasOwn(labels,r.status)&&Object.hasOwn(modes,r.mode);
}
export function historyStore(entries){
 const index=new Map(entries.map(e=>[e.id,e]));
 let rows=[],warning='';
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'[]');
  rows=compact(saved.filter(r=>validAttempt(r,index)));
 }catch{warning='Saved history could not be loaded.'}
 function save(){
  try{localStorage.setItem(key,JSON.stringify(rows));warning=''}
  catch{warning='History could not be saved. New attempts are available for this session only.'}
 }
 return {get rows(){return rows},get warning(){return warning},
  add(record){rows=compact([{...record,at:Date.now()},...rows]);save()},
  clear(){try{localStorage.removeItem(key);rows=[];warning=''}catch{warning='Unable to clear saved history.'}}};
}

export function showHistory(root,store,entries,resume){
 const index=new Map(entries.map(e=>[e.id,e]));
 const visible=store.rows.filter(r=>index.has(r.id));
 const plans=reviewPlan(visible);
 const due=plans.filter(p=>p.ready);
 const solved=plans.filter(p=>p.status==='accepted');
 const problems=entries.filter(e=>e.kind==='problem');
 const solvedIds=new Set(solved.map(r=>r.id));
 root.innerHTML=`<section class="p history-page">
 <div class="history-heading"><h1>Practice history</h1><button id="clear-log">Clear history</button></div>
 <p class="history-warning" role="status"></p>
 <div id="practice-activity"></div>
 <div class="history-stats"></div>
 <div class="history-grid"><section><h2>Revision queue</h2><div id="reviews"></div>
 <details><summary>Progress by topic</summary><div id="topic-records"></div></details></section>
 <section><div class="history-heading"><h2>Attempts</h2><select aria-label="Filter attempts"><option value="">All attempts</option><option value="suite">Full judge</option><option value="retry">Needs work</option><option value="run">Runs</option><option value="tests">Single and custom tests</option></select></div>
 <div id="attempts"></div></section></div></section>`;
 const get=s=>root.querySelector(s);
 function add(parent,tag,text,cls){
  const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;parent.append(node);return node;
 }
 get('.history-warning').textContent=store.warning;
 const clear=get('#clear-log');
 clear.disabled=!store.rows.length;
 clear.onclick=()=>{
  if(!confirm('Clear practice history, saved submissions and revision dates? Your drafts, cases and Revised marks will stay.'))return;
  store.clear();showHistory(root,store,entries,resume);
 };
 for(const [value,title] of [[visible.length,'Saved attempts'],[problems.filter(e=>solvedIds.has(e.id)).length+' / '+problems.length,'Problems passing full judge'],[due.length,'Ready to revisit']]){
  const stat=add(get('.history-stats'),'div','');add(stat,'strong',value);add(stat,'span',title);
 }
 function link(parent,row,caption){
  const e=index.get(row.id);
  const button=add(parent,'button','', 'row');
  add(button,'span',e.title+(e.blocks.length>1?' · v'+(row.variant+1):''));
  add(button,'span',caption);
  button.onclick=()=>resume(e,row.variant);
 }
 mountActivity(get('#practice-activity'),store.rows,entries,link);
 const reviews=get('#reviews');
 if(!plans.length)add(reviews,'p','Run the full judge on a problem to schedule a review.');
 for(const row of plans)link(reviews,row,row.level<0?'Retry':row.ready?'Due':new Date(row.due).toLocaleDateString());
 add(reviews,'p','A failed full judge goes straight to Retry. Passes schedule reviews after 1, 3, 7, 14 and 30 days.','history-meta');
 for(const topic of new Set(problems.map(e=>e.topic))){
  const group=problems.filter(e=>e.topic===topic),n=group.filter(e=>solvedIds.has(e.id)).length;
  const label=add(get('#topic-records'),'label',topic+' · '+n+'/'+group.length);
  const bar=add(label,'progress','');bar.max=group.length;bar.value=n;
 }
 const select=get('select[aria-label="Filter attempts"]'),list=get('#attempts');
 function draw(){
  const mode=select.value;
  const filtered=visible.filter(r=>!mode||mode===r.mode||mode==='retry'&&retry.has(r.status)||mode==='tests'&&['custom','single'].includes(r.mode));
  list.replaceChildren();
  if(!filtered.length)add(list,'p',store.rows.length?'No matching attempts.':'Run code or judge a solution to save your first attempt.');
  let count=0;
  function more(){
   for(const row of filtered.slice(count,count+25)){
    const item=add(list,'article','');
    link(item,row,labels[row.status]);
    const info=[new Date(row.at).toLocaleString(),modes[row.mode],row.standard];
    if(row.total)info.push(row.passed+'/'+row.total+' passed',row.checked+' checked');
    if(row.runMs!=null)info.push(row.runMs+' ms');
    add(item,'div',info.join(' · '),'history-meta');
    if(row.code){
     const detail=add(item,'details','');add(detail,'summary','View submitted code');
     add(detail,'pre',row.code).tabIndex=0;
    }
   }
   count+=25;
   if(count<filtered.length){const btn=add(list,'button','Show older attempts');btn.onclick=()=>{btn.remove();more()}}
  }
  more();
 }
 select.onchange=draw;draw();
}
