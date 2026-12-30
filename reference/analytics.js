import {localDay,goalValue,goalKey} from './activity.js';
import {reviewPlan} from './history.js';
import {clockText} from './practice.js';

const outcomes=new Set(['accepted','wrong','compile_error','runtime_error','timed_out','output_limit']);
const percent=(a,b)=>b?Math.round(100*a/b)+'%':'—';
function median(values){
 if(!values.length)return null;
 const sorted=values.slice().sort((a,b)=>a-b),mid=Math.floor(sorted.length/2);
 return sorted.length%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2;
}
export function analytics(rows,entries,span=30,goal=2,now=Date.now()){
 const today=localDay(now),first=today-span+1,width=span===90?10:span===30?5:1;
 const bank=new Map(entries.map(e=>[e.id,e]));
 const valid=rows.filter(r=>bank.has(r.id)&&r.mode==='suite'&&outcomes.has(r.status)&&r.at<=now)
  .sort((a,b)=>b.at-a.at);
 const latest=new Map(),times=[],solvedToday=new Set(),topics=new Map();
 const trend=Array.from({length:span/width},(_,i)=>({day:first+i*width,total:0,passed:0,times:[]}));
 let total=0,passed=0;
 for(const entry of entries){
  if(!topics.has(entry.topic))topics.set(entry.topic,{name:entry.topic,size:0,solved:0,missed:[],newItems:[]});
  topics.get(entry.topic).size++;
 }
 for(const row of valid){
  if(!latest.has(row.id))latest.set(row.id,row);
  const day=localDay(row.at);
  if(day<first)continue;
  const bucket=trend[Math.floor((day-first)/width)];
  total++;bucket.total++;
  if(row.status==='accepted'){
   passed++;bucket.passed++;
   if(day===today)solvedToday.add(row.id);
   if(Number.isFinite(row.solveMs)&&row.solveMs>=0){
    times.push(row.solveMs);bucket.times.push(row.solveMs);
   }
  }
 }
 for(const e of entries){
  const topic=topics.get(e.topic),last=latest.get(e.id);
  if(!last)topic.newItems.push(e);
  else if(last.status==='accepted')topic.solved++;
  else topic.missed.push(e);
 }
 const ranked=[...topics.values()].sort((a,b)=>b.missed.length-a.missed.length||a.name.localeCompare(b.name));
 // Follow the latest version judged for each problem and avoid duplicate targets.
 const retry=[],due=[];
 for(const item of reviewPlan(valid,now)){
  if(!item.ready||latest.get(item.id).variant!==item.variant)continue;
  const entry=bank.get(item.id);
  if(item.level<0)retry.push({entry,reason:'Retry'});
  else due.push({entry,reason:'Review due'});
 }
 const remaining=Math.max(0,goalValue(goal)-solvedToday.size);
 const fresh=ranked.flatMap(t=>t.newItems.map(entry=>({entry,reason:'New'})));
 const targets=[...retry,...due,...fresh].filter(x=>!solvedToday.has(x.entry.id)).slice(0,remaining);
 return {total,passed,trend,width,median:median(times),timed:times.length,topics:ranked,targets,
  today:solvedToday.size,remaining,solved:ranked.reduce((n,t)=>n+t.solved,0)};
}

export function showAnalytics(root,history,entries,start,span=30){
 let goal=2;
 try{goal=goalValue(localStorage.getItem(goalKey))}catch{}
 root.innerHTML=`<section class="p analytics">
 <div class="history-heading"><h1>Analytics</h1><label>Submission window <select class="period"><option value="7">7 days</option><option value="30">30 days</option><option value="90">90 days</option></select></label></div>
 <div class="history-stats"></div>
 <div class="history-grid">
 <section class="activity-card"><div class="history-heading"><h2>Today’s targets</h2><label>Daily goal <select class="target"></select></label></div>
 <p class="progress-label"></p><div class="plan"></div>
 <p class="history-meta">Aim for one full pass per problem. The daily goal is shared with History, where any practice counts. Targets open untimed Practice.</p></section>
 <section class="activity-card"><h2>Accuracy and solve time</h2><div class="trend"></div>
 <p class="history-meta timing"></p></section></div>
 <section class="topic-focus"><h2>Topic mastery</h2><p class="history-meta">Latest full judge per problem across saved history. Expand a topic to practise missed or untried problems. Topics with more misses appear first.</p><div class="mastery"></div></section>
 <p class="history-meta">Based on up to 500 saved attempts. Accuracy counts accepted full submissions divided by graded full submissions, including retries. Cancelled runs and setup failures are excluded.</p>
 <p role="status"></p></section>`;
 const get=s=>root.querySelector(s);
 function add(parent,tag,text,cls){
  const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;parent.append(el);return el;
 }
 function link(parent,e,reason){
  const button=add(parent,'button','','row');
  add(button,'span',e.title);add(button,'span',reason);button.onclick=()=>start(e);
 }
 const period=get('.period'),target=get('.target');
 period.value=String(span);
 for(let i=1;i<=20;i++)target.add(new Option(String(i),String(i)));
 target.value=String(goal);
 get('[role=status]').textContent=history.warning;
 const date=new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',timeZone:'UTC'});
 function render(){
  const data=analytics(history.rows,entries,Number(period.value),goal);
  for(const cls of ['.history-stats','.trend','.mastery','.plan'])get(cls).replaceChildren();
  for(const [value,label] of [[percent(data.passed,data.total),'Accuracy'],[data.passed+' / '+data.total,'Full submissions passed'],[data.median===null?'—':clockText(Math.round(data.median/1000)),'Median solve time · min:sec'],[data.solved+' / '+entries.length,'Passing now · saved history']]){
   const tile=add(get('.history-stats'),'div','');add(tile,'strong',value);add(tile,'span',label);
  }
  get('.progress-label').textContent=data.today+' / '+goal+' solved'+(data.remaining?'':' · Goal met');
  for(const {entry,reason} of data.targets)link(get('.plan'),entry,reason);
  if(!data.targets.length&&data.remaining)add(get('.plan'),'p','No outstanding reviews or new problems.');
  if(!data.total)add(get('.trend'),'p','Verify a solution to start your accuracy trend.');
  else for(const b of data.trend){
   const row=add(get('.trend'),'div','','trend-row');
   const label=date.format(b.day*86400000);
   add(row,'span',label);
   const bar=add(row,'progress','');bar.max=b.total||1;bar.value=b.passed;
   bar.setAttribute('aria-label',label+' · '+b.passed+' of '+b.total+' passed');
   add(row,'span',b.total?percent(b.passed,b.total)+' ('+b.passed+'/'+b.total+')':'No tests');
   add(row,'span',b.times.length?clockText(Math.round(median(b.times)/1000)):'—');
  }
  get('.timing').textContent='Each row starts a '+data.width+'-day period. Median time uses '+data.timed+(data.timed===1?' timed pass':' timed passes')+' from fresh Practice drafts and mock rounds. Timing ends at submission and includes breaks. Older untimed results are excluded.';
  for(const topic of data.topics){
   const group=add(get('.mastery'),'details','');
   const summary=add(group,'summary',topic.name+' · '+topic.solved+'/'+topic.size+' passing · '+topic.missed.length+' to retry · '+topic.newItems.length+' untried');
   const bar=add(summary,'progress','');bar.max=topic.size;bar.value=topic.solved;bar.setAttribute('aria-label',topic.name+' passing');
   for(const e of topic.missed)link(group,e,'Retry');
   for(const e of topic.newItems)link(group,e,'New');
   if(topic.solved===topic.size)add(group,'p','All latest checks passed.');
  }
 }
 period.onchange=render;
 target.onchange=()=>{
  goal=goalValue(target.value);
  try{localStorage.setItem(goalKey,String(goal))}catch{get('[role=status]').textContent='Goal could not be saved.'}
  render();
 };
 render();
}
