// Local calendar days, independent of daylight-saving changes.
const dayMs=86400000;
export const goalKey='practice-daily-goal-v1';
const excluded=new Set(['cancelled','compiler_missing','infrastructure_error']);
export function localDay(at){
 const d=new Date(at);
 return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/dayMs;
}
export function goalValue(value){
 const n=Number(value);
 return Number.isInteger(n)&&n>=1&&n<=20?n:2;
}
export function activity(rows,entries,now=Date.now()){
 const today=localDay(now);
 const problems=new Map(entries.filter(e=>e.kind==='problem').map(e=>[e.id,e]));
 const days=new Map(),latest=new Map();
 for(const row of rows){
  if(!problems.has(row.id)||excluded.has(row.status)||row.at>now)continue;
  const day=localDay(row.at);
  if(!Number.isFinite(day))continue;
  if(!days.has(day))days.set(day,new Map());
  const group=days.get(day);
  if(!group.has(row.id)||group.get(row.id).at<row.at)group.set(row.id,row);
  if(row.mode==='suite'&&day>=today-29&&(!latest.has(row.id)||latest.get(row.id).at<row.at))latest.set(row.id,row);
 }
 let current=0,best=0;
 for(let d=days.has(today)?today:today-1;days.has(d);d--)current++;
 for(const day of days.keys()){
  if(days.has(day-1))continue;
  let end=day;
  while(days.has(end+1))end++;
  best=Math.max(best,end-day+1);
 }
 const topics=new Map();
 for(const row of latest.values()){
  const topic=problems.get(row.id).topic;
  if(!topics.has(topic))topics.set(topic,{topic,total:0,missed:[]});
  const bucket=topics.get(topic);bucket.total++;
  if(row.status!=='accepted')bucket.missed.push(row);
 }
 const weak=[...topics.values()].filter(t=>t.missed.length).sort((a,b)=>
  b.missed.length/b.total-a.missed.length/a.total||b.missed.length-a.missed.length||a.topic.localeCompare(b.topic));
 return {days,today,current,best,weak,judged:latest.size};
}

export function mountActivity(root,rows,entries,link,now=Date.now()){
 const {days,today,current,best,weak,judged}=activity(rows,entries,now);
 const count=days.get(today)?.size||0;
 root.innerHTML=`<div class="activity-grid">
 <section class="activity-card"><div class="history-heading"><h2>Today’s practice</h2>
 <label>Daily goal <select aria-label="Daily goal in problems"></select></label></div>
 <strong class="goal-count" role="status"></strong><progress aria-label="Daily progress"></progress>
 <div class="streaks"><div><strong>${current} ${current===1?"day":"days"}</strong>Current streak</div><div><strong>${best} ${best===1?"day":"days"}</strong>Best streak</div></div>
 <p class="history-meta">Streaks count consecutive practice days. Each problem counts once per day, including unsuccessful attempts.</p>
 <div class="goal-warning" role="status"></div></section>
 <section class="activity-card"><div class="history-heading"><h2>Activity</h2><span class="history-meta">Last 91 days</span></div>
 <div class="activity-calendar"></div>
 <div class="heat-key history-meta">Problems per day <i data-level="0"></i>0 <i data-level="1"></i>1 <i data-level="2"></i>2 <i data-level="3"></i>3+</div>
 <div class="day-detail"></div></section></div>
 <section class="topic-focus"><div class="history-heading"><h2>Topics to revisit</h2><span class="history-meta">Latest full judge per problem · 30 days</span></div></section>`;
 const get=s=>root.querySelector(s);
 const goal=get('select');
 for(let i=1;i<=20;i++)goal.add(new Option(String(i),String(i)));
 let stored;
 try{stored=localStorage.getItem(goalKey)}catch{}
 goal.value=String(goalValue(stored));
 function refresh(){
  const target=goalValue(goal.value);
  get('.goal-count').textContent=count+' / '+target+' problems'+(count>=target?' · Goal met':'');
  get('progress').max=target;get('progress').value=count;
 }
 goal.onchange=()=>{
  refresh();
  try{localStorage.setItem(goalKey,goal.value);get('.goal-warning').textContent=''}
  catch{get('.goal-warning').textContent='Goal could not be saved on this device.'}
 };
 refresh();
 const calendar=get('.activity-calendar'),detail=get('.day-detail');
 const format=new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
 const first=today-90,offset=(new Date(first*dayMs).getUTCDay()+6)%7;
 calendar.style.setProperty('--weeks',Math.ceil((91+offset)/7));
 for(const [i,name] of ['Mon','','Wed','','Fri','','Sun'].entries()){
  const label=document.createElement('span');label.textContent=name;
  label.style.gridArea=(i+1)+' / 1';calendar.append(label);
 }
 function selectDay(button,d){
  calendar.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
  button.setAttribute('aria-pressed','true');
  detail.replaceChildren();
  const heading=document.createElement('p');heading.className='history-meta';heading.textContent=button.title;detail.append(heading);
  for(const row of days.get(d)?.values()||[])link(detail,row,'Practise');
 }
 for(let d=first;d<=today;d++){
  const n=days.get(d)?.size||0,b=document.createElement('button'),i=d-first+offset;
  b.style.gridArea=(i%7+1)+' / '+(2+Math.floor(i/7));
  b.dataset.level=Math.min(n,3);
  b.title=format.format(d*dayMs)+' · '+n+(n===1?' problem':' problems');
  b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed','false');
  b.onclick=()=>selectDay(b,d);
  calendar.append(b);
  if(d===today)selectDay(b,d);
 }
 const focus=get('.topic-focus');
 if(!weak.length){
  const p=document.createElement('p');p.className='history-meta';
  p.textContent=judged?'All recently judged problems passed their latest full check.':'Run a full judge to get topic recommendations.';
  focus.append(p);
 }
 for(const {topic,total,missed} of weak){
  const group=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent=topic+' · '+missed.length+' of '+total+' need practice';
  group.append(summary);
  for(const row of missed)link(group,row,'Retry');
  focus.append(group);
 }
}
