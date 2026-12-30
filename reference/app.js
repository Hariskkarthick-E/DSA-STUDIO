import {openDebugger} from './debugger.js';
import {openBackup} from './backup.js';
import {openNotebook,failedExample} from './notebook.js';
import {personalStore,registerPersonal,showPersonal} from './personal.js';
import {showAnalytics} from './analytics.js';
import {interviewController} from './interview.js';
import {mountPractice} from './practice.js';
import {traces} from './trace.js';
import {openTrace} from './visualizer.js';
import {historyStore,showHistory,batchOutcome} from './history.js';
import {profiles,wrapDraft,judgeSummary,mountJudge} from './judge.js';
import {mountCases,checkCases} from './cases.js';
import {mountWorkspace, readPreferences} from './workspace.js';
let editor,workspace,applyDiagnostics,pendingDiagnostics=[];
let session=null;
function disposeEditor(){document.getElementById("personal").setAttribute("aria-pressed","false");document.getElementById("analytics").setAttribute("aria-pressed","false");document.getElementById("mock").setAttribute("aria-pressed","false");session?.dispose();session=null;document.getElementById("practice").setAttribute("aria-pressed","false");workspace?.dispose();workspace=null;applyDiagnostics=null;pendingDiagnostics=[];editor?.destroy();editor=null}
import {loadCatalogue} from './catalogue.js';
import {formatRunResult,renderReport} from './runner-ui.js';
const m=document.getElementById('m'),q=document.getElementById('q');
let E;
try { E=await loadCatalogue(new URL('../content/reference/',import.meta.url)); }
catch(error) {
  m.replaceChildren();
  const panel=document.createElement('section');panel.className='p';
  const title=document.createElement('h2');title.textContent='Unable to load your code collection';
  const message=document.createElement('p');message.textContent=String(error.message||error)+' Serve the repository root with a local HTTP server and reload.';
  panel.append(title,message);m.append(panel);throw error;
}
const builtins=E;
const personal=personalStore();
E=[...builtins,...registerPersonal(personal.entries,profiles)];
const log=historyStore([...builtins,...personal.entries]);
const historyButton=document.getElementById('history');
function historyPage(){
 disposeEditor();q.value='';
 for(const id of ['home','all','history'])document.getElementById(id).setAttribute('aria-pressed',id==='history');
 showHistory(m,log,E,(entry,version)=>{
  document.getElementById('all').setAttribute('aria-pressed','true');
  browse(E,'All problems',entry);variant=version;practise({id:'pr'});
 });
}
historyButton.onclick=historyPage;
let done={};try{done=JSON.parse(localStorage.getItem('done'))||{}}catch(e){}
// Native desktop handshake. Browser mode remains fully usable for reading and typing.
const nativeApi=window.__TAURI__?.core;
let nativeStatus=null;
if(nativeApi){try{nativeStatus=await nativeApi.invoke('desktop_status')}catch(error){console.warn('Desktop status unavailable',error)}}
const nativeMessage=()=>nativeStatus?.engineReady
 ? nativeStatus.compilerAvailable
  ? 'Compiler found: '+nativeStatus.compiler+'. Run your own trusted C++ code here. Execution is not sandboxed.'
  : 'Install g++ or clang++, add its bin folder to PATH, and restart SAN DSA Studio. Click Run to recheck.'
 : nativeApi?'Native bridge unavailable. Restart the desktop application.':'Native execution is available in the desktop app only.';
let activeRun=null;
const runReports=new Map();
function renderRunState(){
 const go=document.getElementById('run'),stop=document.getElementById('stop'),out=document.getElementById('out');
 if(!go||!stop||!out||!cur)return;
 const fieldset=document.querySelector('.cases fieldset');
 if(fieldset)fieldset.disabled=!!activeRun;
 const judge=document.getElementById('judge');
 if(judge)judge.disabled=!!activeRun;
 document.querySelectorAll('.judge-single,.judge-edit').forEach(button=>button.disabled=!!activeRun);
 go.disabled=!!activeRun; stop.disabled=!activeRun||activeRun.stopping;
 const key=draftKey();
 renderReport(out,activeRun
  ? activeRun.stopping?'Stopping compilation or execution…':activeRun.key===key?'Compiling and running…':'Another practice run is active. Stop it before starting a new run.'
  : runReports.get(key)||nativeMessage());
}
const topics=()=>[...new Set(E.map(e=>e.topic))].map(n=>({n,l:E.filter(e=>e.topic===n)}));
let T=topics();
const h=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const count=l=>l.filter(e=>done[e.id]).length;
let list=[],cur,label='',variant=0;
const draftKey=()=> (session?.round?'mock:':session?'practice:':'draft:')+cur.id+(variant?':'+variant:'');
const versions=()=>cur.blocks.length>1?'<div class="versions" aria-label="Code versions">'+cur.blocks.map((b,i)=>'<button data-v="'+i+'" aria-pressed="'+(i===variant)+'">Version '+(i+1)+' · '+h(b.name||b.language)+'</button>').join('')+'</div>':'';
const hl=c=>c.split(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b(?:alignas|auto|bool|break|case|catch|char|class|const|constexpr|continue|default|delete|do|double|else|enum|false|float|for|friend|if|inline|int|long|namespace|new|nullptr|operator|private|protected|public|return|short|signed|sizeof|static|struct|switch|template|this|throw|true|try|typedef|typename|union|unsigned|using|virtual|void|while)\b|#\s*\w+|\b\d+\b|\b(?:vector|string|pair|map|set|unordered_map|unordered_set|queue|stack|deque|priority_queue|TreeNode|ListNode|Node|Edge|Graph)\b|\b[A-Za-z_]\w*(?=\s*\())/).map((p,i)=>i%2?`<span class="${/^\/[\/*]/.test(p)?'cm':/^["']/.test(p)?'st':p[0]==='#'?'pp':/^\d/.test(p)?'nu':/^(vector|string|pair|map|set|unordered_map|unordered_set|queue|stack|deque|priority_queue|TreeNode|ListNode|Node|Edge|Graph|int|bool|char|double|float|long|void|auto|short|unsigned|signed)$/.test(p)?'ty':/^(if|for|while|switch|return|sizeof|catch)$/.test(p)||/^(class|public|private|protected|const|else|new|delete|true|false|this|struct|static|break|continue|namespace|using|nullptr|alignas|case|constexpr|default|do|enum|friend|inline|operator|template|throw|try|typedef|typename|union|virtual)$/.test(p)?'kw':'fn'}">${h(p)}</span>`:h(p)).join('');
function home(){
 historyButton.setAttribute("aria-pressed","false");
 disposeEditor();
 let a=-90;const tot=E.length;
 const arcs=T.map((t,i)=>{const s=t.l.length/tot*360,pt=d=>[200+150*Math.cos(d*Math.PI/180),200+150*Math.sin(d*Math.PI/180)].join(' ');const p=`<path tabindex="0" role="button" aria-label="${h(t.n)}" data-t="${i}" style="stroke:${count(t.l)===t.l.length?'var(--k)':i%2?'var(--a2)':'var(--a)'}" d="M${pt(a+1)}A150 150 0 0 1 ${pt(a+s-1)}"><title>${h(t.n)}: ${t.l.length}</title></path>`;a+=s;return p}).join('');
 const big=[['Binary search','O(log n)'],['Kadane','O(n)'],['Merge sort','O(n log n)'],['Quick sort, worst','O(n²)'],['BFS and DFS','O(V+E)'],['Dijkstra, heap','O((V+E) log V)'],['Bellman-Ford','O(VE)'],['Kruskal','O(E log E)'],['Sieve','O(n log log n)'],['LCS','O(mn)']];
 m.innerHTML=`<div class="g v"><section class="p"><h2>Topics</h2>${T.map((t,i)=>`<button class="row" data-t="${i}" style="background:linear-gradient(90deg,color-mix(in srgb,var(--k) 25%,transparent) ${count(t.l)/t.l.length*100}%,transparent 0)"><span>${h(t.n)}</span><span>${count(t.l)}/${t.l.length}</span></button>`).join('')}</section>
 <section class="p"><svg viewBox="0 0 400 400"><g class="spin" aria-hidden="true"><circle cx="200" cy="200" r="185" fill="none" style="stroke:var(--a)" opacity=".35" stroke-width="6" stroke-dasharray="2 10"/><circle cx="200" cy="15" r="7" style="fill:var(--k)"/></g><g class="rev" aria-hidden="true"><circle cx="200" cy="200" r="120" fill="none" style="stroke:var(--a)" opacity=".6" stroke-width="3" stroke-dasharray="90 40 10 40"/><circle cx="320" cy="200" r="5" style="fill:var(--o)"/></g><circle cx="200" cy="200" r="104" style="fill:var(--w);stroke:var(--l)"/><g id="wheel" style="transform-origin:200px 200px">${arcs}</g><g style="fill:var(--t);pointer-events:none" text-anchor="middle"><text id="c1" x="200" y="200" font-size="56" font-weight="800">${count(E)}</text><text id="c2" x="200" y="232" font-size="16" style="fill:var(--m)">of ${tot} revised</text></g></svg>
 <div style="text-align:center;margin-top:12px"><button id="rnd">Quiz me on a random one</button></div></section>
 <section class="p"><h2>Time complexity, at a glance</h2>${big.map(x=>`<div class="row"><span>${x[0]}</span><span>${x[1]}</span></div>`).join('')}</section></div>`;
 wheel();
}
function wheel(){
 const w=document.getElementById('wheel'),svg=w.ownerSVGElement,c1=document.getElementById('c1'),c2=document.getElementById('c2'),base=[c1.textContent,c2.textContent];
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 let a=0,v=0,last=null,moved=0,over=false,down=false;
 const show=e=>{const p=e.target.closest('path');over=!!p;const t=p&&T[p.dataset.t];c1.textContent=t?count(t.l)+'/'+t.l.length:base[0];c2.textContent=t?(t.n.length>22?t.n.slice(0,20)+'…':t.n):base[1]};
 const ang=e=>{const r=svg.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
 svg.style.touchAction='pan-y';
 svg.addEventListener('pointerover',show);svg.addEventListener('focusin',show);svg.addEventListener('focusout',()=>show({target:svg}));
 svg.addEventListener('pointerleave',()=>show({target:svg}));
 svg.onpointerdown=e=>{down=true;last=ang(e);moved=0;v=0};
 svg.onpointermove=e=>{if(!down)return;const n=ang(e),d=((n-last+540)%360)-180;last=n;a+=d;v=d;moved+=Math.abs(d);if(moved>4)svg.setPointerCapture(e.pointerId)};
 svg.onpointerup=svg.onpointercancel=()=>{down=false};
 svg.addEventListener('click',e=>{if(moved>4)e.stopPropagation();moved=0});
 (function tick(){if(!w.isConnected)return;if(!down){if(calm.matches)v=0;else{a+=v+(over?0:.06);v*=.95}}w.style.transform=`rotate(${a}deg)`;requestAnimationFrame(tick)})();
}
const personalButton=document.getElementById('personal');
function manage(entry){
 disposeEditor();q.value='';
 for(const id of ['home','all','history'])document.getElementById(id).setAttribute('aria-pressed','false');
 personalButton.setAttribute('aria-pressed','true');
 showPersonal(m,personal,T.map(t=>t.n),()=>{
  E=[...builtins,...registerPersonal(personal.entries,profiles)];
  T=topics();interview.refresh(E);
 },e=>{variant=0;browse(E.filter(x=>x.personal),'My problems',e)},
 id=>!!activeRun||interview.uses(id),entry);
}
personalButton.onclick=()=>manage();
function problemInfo(){
 if(!cur.personal)return '';
 const b=cur.blocks[variant];
 return `<button id="edit-own">Edit problem</button> <strong>${h(cur.difficulty)}</strong> · ${cur.cases.length} tests
 <p class="own-text">${h(cur.statement)}</p><h2>${h(b.name)}</h2><p>Time ${h(b.time||'—')} · Space ${h(b.space||'—')}</p><p class="own-text">${h(b.notes)}</p>`;
}
function browse(l,name,pick){
 historyButton.setAttribute("aria-pressed","false");
 disposeEditor();
 const next=pick||l[0];if(next!==cur)variant=0;list=l;label=name;cur=next;
 m.innerHTML=`<div class="b v"><section class="p"><h2>${h(name)}</h2>${name==='All problems'?'<div class="versions"><button id="judge-list">Judge ready · '+profiles.size+'</button><button id="all-notes">Notes &amp; mistakes</button><button id="trace-list">Dry runs · '+traces.size+'</button></div>':''}<div class="list">${l.map(e=>`<button class="row" data-e="${h(e.id)}" aria-current="${e===cur}"><span>${h(e.title)}</span><span>${name==='Judge ready'?(profiles.get(e.id)?.program?'Program':'Method')+' ':''}${done[e.id]?'✓':''}</span></button>`).join('')||'No matches. Try a shorter word.'}</div></section>
 <section class="p">${cur?`<h1>${h(cur.title)}</h1><p><span style="color:var(--k)">${h(cur.topic)}</span> <span style="color:var(--m)">${h(cur.kind)}</span></p><p><button id="pr">Practise typing</button> <button id="problem-notes">Notes &amp; mistakes</button> <button id="ok">${done[cur.id]?'Revised ✓ (undo)':'Mark as revised'}</button> <button id="cp">Copy code</button>${traceButton()}</p>${versions()}${problemInfo()}<pre tabindex="0">${hl(ref())}</pre>`:''}</section></div>`;
 const allNotes=document.getElementById('all-notes');
 if(allNotes)allNotes.onclick=()=>openNotebook(E,{openProblem:(e,v)=>{
  cur=e;variant=v;browse(E,'All problems',e);
 }});
 if(cur)document.getElementById('problem-notes').onclick=()=>openNotebook(E,{entry:cur,variant});
 if(cur?.personal)document.getElementById('edit-own').onclick=()=>manage(cur);
 if(pick&&innerWidth<=900)m.firstElementChild.lastElementChild.scrollIntoView();
}
const ref=()=>cur.blocks[variant].code;
const traceButton=()=>traces.has(cur.id)?' <button data-trace>Dry run</button>':'';
async function recordTrace(code,input){
 if(activeRun)throw Error('Wait for the current run to finish.');
 const prefs=workspace?.preferences||readPreferences();
 activeRun={key:draftKey(),stopping:false,batch:false};
 try{
  return await nativeApi.invoke('run_code',{code,input,standard:prefs.standard,compilerPreference:prefs.compiler,timeoutMs:prefs.seconds*1000});
 }finally{activeRun=null;renderRunState()}
}

const mockButton=document.getElementById('mock');
const interview=interviewController(m,E,profiles,entry=>{
 cur=entry;variant=0;practise({id:'interview'});
},()=>!!activeRun,!!nativeStatus?.engineReady&&!!nativeStatus?.compilerAvailable,()=>{disposeEditor();mockButton.setAttribute("aria-pressed","true")});
mockButton.onclick=()=>{
 disposeEditor();q.value='';
 for(const id of ['home','all','history'])document.getElementById(id).setAttribute('aria-pressed','false');
 mockButton.setAttribute('aria-pressed','true');interview.show();
};
const analyticsButton=document.getElementById('analytics');
function analyticsPage(span=30){
 disposeEditor();q.value='';
 for(const id of ['home','all','history'])document.getElementById(id).setAttribute('aria-pressed','false');
 analyticsButton.setAttribute('aria-pressed','true');
 showAnalytics(m,log,E.filter(e=>profiles.has(e.id)),entry=>{
  practiceButton.click();
  document.getElementById('duration').value='0';
  m.querySelector('[data-challenge="'+entry.id+'"]').click();
 },span);
}
analyticsButton.onclick=()=>analyticsPage();
const practiceButton=document.getElementById('practice');
practiceButton.onclick=()=>{
 disposeEditor();q.value='';
 for(const id of ['home','all','history'])document.getElementById(id).setAttribute('aria-pressed','false');
 practiceButton.setAttribute('aria-pressed','true');
 const entries=E.filter(e=>profiles.has(e.id));
 m.innerHTML=`<div class="b v"><section class="p"><h2>Practice · ${entries.length}</h2>
 <label>Time limit <select id="duration"><option value="0">Untimed</option><option value="10">10 min</option><option value="20" selected>20 min</option><option value="30">30 min</option><option value="45">45 min</option></select></label>
 <div class="list">${entries.map(e=>`<button class="row" data-challenge="${h(e.id)}"><span>${h(e.title)}</span><span>${profiles.get(e.id).program?'Program':'Method'}</span></button>`).join('')}</div></section>
 <section class="p"><h1>Solve from memory</h1><p>Choose a time limit and a problem to start. Your practice draft saves separately. Switching problems starts a new clock. You can keep coding after time runs out.</p><p>Use hints one at a time or verify your solution directly against the test cases.</p></section></div>`;
 for(const button of m.querySelectorAll('[data-challenge]'))button.onclick=()=>{
  cur=entries.find(e=>e.id===button.dataset.challenge);variant=0;
  for(const row of m.querySelectorAll('[data-challenge]'))row.setAttribute('aria-current',String(row===button));
  practise({id:'challenge'});
  if(innerWidth<=900)m.firstElementChild.lastElementChild.scrollIntoView();
 };
};
function practise(x){
 const $=i=>document.getElementById(i);
 if(x.id==='rd')return browse(list,label,cur);
 if(x.id==='peek'){const r=$('ref');r.hidden=!r.hidden;x.textContent=r.hidden?'Show reference':'Hide reference';return}
 if(x.id==='cmp')return compare($('ta').value);
 if(x.id==='run')return run();
 if(x.id==='stop')return stopCurrentRun();
 if(x.id==='clr'){if(x.textContent!=='Click again to clear'){x.textContent='Click again to clear';return}try{localStorage.removeItem(draftKey())}catch(e){}}
 disposeEditor();
 const mock=x.id==='interview',challenge=mock||x.id==='challenge';
 const profile=profiles.get(cur.id);
 m.firstElementChild.classList.add('wide');
 m.firstElementChild.lastElementChild.innerHTML=`<h1>${h(cur.title)}</h1>${mock?'':challenge?'<button id="choose-practice">Choose another problem</button>':`<button id="rd">Back to reading</button> <button id="peek">Hide reference</button> <button id="cmp" aria-pressed="true">Check my code</button> <button id="clr">Start over</button>${traceButton()}`}<div class="two practice-split"><div id="ref" hidden></div><div id="typing-panel"><h2>Your code</h2><div class="run-toolbar" role="toolbar" aria-label="C++ execution controls"><button id="run" class="run-primary">▶ Run</button><button id="stop" disabled>■ Stop</button><select id="std" aria-label="C++ standard"><option>C++17</option><option>C++20</option><option>C++23</option></select><span style="color:var(--m)">Ctrl + Enter runs</span><button id="syntax">Check syntax</button><button id="format" disabled title="Shift + Alt + F">Format</button><button id="focus" aria-pressed="false">Focus editor</button></div><details class="workspace-settings"><summary>Workspace settings</summary><div class="workspace-controls"><label>Compiler <select id="compiler"><option value="auto">Auto</option><option value="gcc">GCC (g++)</option><option value="clang">Clang (clang++)</option></select></label><label>Execution limit <select id="seconds">${Array.from({length:15},(_,i)=>`<option value="${i+1}">${i+1} s</option>`).join('')}</select></label><label>Font size <span id="font-value"></span><input id="font-size" type="range" min="12" max="24"></label><label>Line spacing <span id="spacing-value"></span><input id="line-spacing" type="range" min="13" max="22"></label><label>Reference width <span id="split-value"></span><input id="split" type="range" min="30" max="70"></label><label class="live"><input id="live-check" type="checkbox"> Check syntax while typing</label></div></details><div id="assist-bar"><label><input id="smart" type="checkbox" disabled> clangd</label> <span id="assist-message" role="status"></span></div><div class="ed"><pre aria-hidden="true" id="mir"></pre><textarea id="ta" wrap="off" spellcheck="false" autocapitalize="off" aria-label="Type your code. Press Escape, then Tab, to leave."></textarea></div><div id="syntax-status" role="status" class="syntax-status"></div><pre id="diagnostic-output" hidden tabindex="0"></pre><pre id="focus-output" aria-label="Program output" tabindex="0"></pre></div></div><div class="two"><div><h2>Input</h2><textarea id="in" class="io" spellcheck="false" aria-label="Program input"></textarea></div><div><h2>Output</h2><pre class="io" id="out" aria-live="polite">${h(nativeMessage())}</pre></div></div><details class="cases"><summary>My test cases</summary><p>Compare stdout exactly, ignoring Windows line endings and one final newline. Each case recompiles your program.</p><fieldset style="border:0;padding:0;min-width:0"><div class="case-list"></div><div class="case-heading" style="flex-wrap:wrap"><button class="add-case">Add case from input</button><button class="test-all" aria-pressed="true">Run tests</button></div></fieldset><span role="status" class="save-status"></span></details><div id="res" aria-live="polite"></div>`;
 const showReference=()=>{
  $('ref').innerHTML=`<h2>Reference</h2><pre tabindex="0" style="height:60vh">${hl(ref())}</pre>`;
  $('ref').hidden=false;
  if($('editor-notes'))$('editor-notes').textContent='Notes & mistakes';
  $('typing-panel').classList.remove('editor-focus');
  $('focus').textContent='Focus editor';$('focus').setAttribute('aria-pressed','false');
 };
 if(mock){
  session=interview.mount($('typing-panel'));
  mockButton.setAttribute('aria-pressed','true');
  runReports.delete(draftKey());
 }else if(challenge){
  practiceButton.setAttribute('aria-pressed','true');
  $('choose-practice').onclick=()=>{
   const duration=$('duration').value;
   practiceButton.click();
   $('duration').value=duration;
  };
  session=mountPractice($('typing-panel'),cur,profile,Number($('duration').value),showReference);
  runReports.delete(draftKey());
 }else showReference();
 if(cur.personal){
  const prompt=document.createElement('p');prompt.className='own-text';prompt.textContent=cur.statement;
  $('typing-panel').prepend(prompt);
 }
 let v='';if(mock)v=session.round.draft;else try{v=localStorage.getItem(draftKey())||''}catch(e){}
 if(challenge&&!mock&&v.trim())session.resumed=true;
 const t=$('ta'),p=$('mir');let esc=false;
 const paint=()=>{p.innerHTML=hl(t.value)+'\n\n';p.scrollTop=t.scrollTop;p.scrollLeft=t.scrollLeft};
 t.value=v;paint();renderRunState();
 t.oninput=()=>{if(runReports.delete(draftKey()))renderRunState();if(!t.hidden)paint();if(mock)return session.edit(t.value);try{localStorage.setItem(draftKey(),t.value)}catch(e){}};
 const custom=mountCases(document.querySelector('.cases'),'cases:'+draftKey(),items=>run(items),
   profile&&!profile.program?items=>run(items,profile):null);
 if(!mock){
  const debug=document.createElement('button');
  debug.id='debug-draft';debug.textContent='Debug';
  debug.onclick=()=>{
   if(activeRun){$('out').textContent='Stop the current run before starting a debug session.';return}
   const prefs=workspace.preferences;
   openDebugger(nativeStatus?.engineReady?nativeApi:null,{
    code:t.value,input:$('in').value,standard:$('std').value,
    compilerPreference:prefs.compiler,timeoutMs:prefs.seconds*1000
   },hl);
  };
  $('stop').after(debug);
  const notes=document.createElement('button'),failed=document.createElement('button');
  notes.id='editor-notes';notes.textContent=challenge?'Add note':'Notes & mistakes';
  failed.id='failed-note';failed.textContent='Log failed case';failed.hidden=true;
  const notebook=example=>openNotebook(E,{entry:cur,variant,blind:challenge&&$('ref').hidden,example,addCase:custom.add});
  notes.onclick=()=>notebook();
  failed.onclick=()=>notebook(failed.example);
  document.querySelector('.run-toolbar').append(notes,failed);
 }
 if(profile)mountJudge(profile,run,custom,challenge?null:ref(),variant,mock);
 else document.querySelector('.cases summary').textContent='My test cases · standalone programs only';
 renderRunState();
 workspace=mountWorkspace({root:m.firstElementChild.lastElementChild,field:t,standard:$('std'),nativeApi,ready:!!nativeStatus?.engineReady,showDiagnostics:rows=>{pendingDiagnostics=rows;applyDiagnostics?.(rows)}});
 import('./editor.bundle.js').then(({enhance,markDiagnostics})=>{
   if(t.isConnected){editor=enhance(t,run,nativeStatus?.clangdAvailable?nativeApi:null);applyDiagnostics=rows=>queueMicrotask(()=>{if(t.isConnected&&rows===pendingDiagnostics)markDiagnostics(editor,rows)});applyDiagnostics(pendingDiagnostics)}
 }).catch(()=>{if(t.isConnected)document.querySelector('.save-status').textContent='Basic editor active. Build the desktop assets to enable CodeMirror.'});
 t.onscroll=()=>{p.scrollTop=t.scrollTop;p.scrollLeft=t.scrollLeft};
 t.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();return run()}if(e.key==='Escape'){esc=true;return}if((e.key==='Tab'&&!esc&&!e.shiftKey)||e.key==='Enter'){e.preventDefault();let s='    ';if(e.key==='Enter'){const l=t.value.slice(0,t.selectionStart).split('\n').pop();s='\n'+l.match(/^\s*/)[0]+(l.trim().endsWith('{')?'    ':'')}t.setRangeText(s,t.selectionStart,t.selectionEnd,'end');t.oninput()}esc=false};
}
async function run(cases,profile,mode){
 const $=i=>document.getElementById(i);
 const out=$('out'),go=$('run');
 if(!out||!go||activeRun)return;
 if(session?.round&&!session.allowed()){out.textContent='Scoring closed. Advance to continue.';return}
 if(!nativeApi||!nativeStatus?.engineReady){out.textContent=nativeMessage()+' Nothing was compiled or run.';return}
 const draft=$('ta').value,input=$('in').value,standard=$('std').value,key=draftKey();
 const prefs=workspace?.preferences||readPreferences();
 if(!draft.trim()){out.textContent='Type some C++ code first.';return}
 const code=profile?wrapDraft(profile,draft):draft;
 const currentSession=session,submitted=Date.now(),failedNote=$('failed-note');
 if(failedNote)failedNote.hidden=true;
 const attempt={id:cur.id,variant,standard,code:draft,mode:mode||(profile?.caseNumber?'single':cases?'custom':'run'),status:'infrastructure_error'};
 if(mode==='suite'&&currentSession&&!currentSession.resumed){
  const elapsed=currentSession.round?submitted-currentSession.round.start:currentSession.elapsed(submitted);
  if(Number.isFinite(elapsed)&&elapsed>=0)attempt.solveMs=elapsed;
 }
 activeRun={key,stopping:false,batch:!!cases};
 renderRunState();
 try{
  const invoke=input=>nativeApi.invoke('run_code',{code,input,standard,compilerPreference:prefs.compiler,timeoutMs:prefs.seconds*1000});
  if(cases){
   const job=activeRun;
   const results=await checkCases(cases,invoke,()=>job.stopping,rows=>{
    if(out.isConnected)out.textContent=rows.length+' of '+cases.length+' tests finished…';
   });
   Object.assign(attempt,batchOutcome(results,cases.length,job.stopping,attempt.mode));
   if(failedNote?.isConnected&&!job.stopping){
    failedNote.example=failedExample(results,cases);
    failedNote.hidden=!failedNote.example;
   }
   const summary=profile?judgeSummary(results,cases.length,job.stopping):results.filter(r=>r.pass).length+' of '+cases.length+' passed. '+results.length+' executed.';
   const details=results.map(({index,pass,result,expected})=>{
    const title='Case '+(profile?.caseNumber??(index+1))+' · '+(profile?'Input '+JSON.stringify(cases[index].input)+' · ':'');
    if(pass)return title+'Passed';
    if(result.status!=='completed')return title+formatRunResult(result);
    return title+'Wrong answer\nExpected: '+JSON.stringify(expected)+'\nActual: '+JSON.stringify(result.stdout);
   });
   // The same source is compiled for each case. Show its warnings once.
   const warnings=results.find(r=>r.result.status==='completed'&&r.result.compileStderr)?.result.compileStderr;
   if(warnings)details.push('Compiler diagnostics:\n'+warnings);
   const changed=profile&&out.isConnected&&$('ta').value!==draft;
   if(currentSession&&session===currentSession&&!changed&&attempt.status==='accepted')currentSession.accept?.(submitted);
   runReports.set(key,(changed?'Earlier draft · ':'')+[summary,...details].join('\n\n'));
   if(profile&&out.isConnected){out.scrollTop=0;if(!document.querySelector('.editor-focus'))out.scrollIntoView({block:'nearest'})}
  }else{
   const result=await invoke(input);
   attempt.status=result.status;attempt.runMs=result.runMs;
   runReports.set(key,formatRunResult(result));
  }
 }catch(error){runReports.set(key,'Runner error: '+String(error))}
 finally{
  activeRun=null;
  if(currentSession?.round&&attempt.mode==='suite')currentSession.record(attempt,submitted);
  log.add(attempt);
  if(log.warning)runReports.set(key,log.warning+'\n'+runReports.get(key));
  if(m.querySelector('.history-page'))historyPage();else if(m.querySelector('.analytics'))analyticsPage(Number(m.querySelector('.period').value));else renderRunState();
 }
}
async function stopCurrentRun(){
 if(!activeRun||activeRun.stopping||!nativeApi)return;
 const job=activeRun;
 job.stopping=true;renderRunState();
 try{
  const requested=await nativeApi.invoke('stop_run');
  if(!requested&&activeRun===job&&!job.batch){job.stopping=false;renderRunState()}
 }catch(error){
  if(activeRun===job){job.stopping=false;renderRunState();const out=document.getElementById('out');if(out)out.textContent='Stop request failed: '+String(error)}
 }
}
function compare(v){
 const lines=s=>s.split('\n').filter(l=>l.trim()),key=l=>l.replace(/\s+/g,''),a=lines(ref()),b=lines(v);
 if((a.length+1)*(b.length+1)>2000000){document.getElementById('res').textContent='This draft is too large for line-by-line comparison.';return}
 const d=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
 for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)d[i][j]=key(a[i])===key(b[j])?d[i+1][j+1]+1:Math.max(d[i+1][j],d[i][j+1]);
 let i=0,j=0,out=[];
 while(i<a.length||j<b.length){if(i<a.length&&j<b.length&&key(a[i])===key(b[j])){i++;j++}else if(j>=b.length||(i<a.length&&d[i+1][j]>=d[i][j+1]))out.push(`<span class="miss">missing  ${h(a[i++])}</span>`);else out.push(`<span class="extra">extra    ${h(b[j++])}</span>`)}
 document.getElementById('res').innerHTML=`<h2>${d[0][0]} of ${a.length} reference lines match</h2><p>This compares text line by line. It does not compile or run your code.</p>${out.length?`<pre tabindex="0">${out.join('\n')}</pre>`:''}`;
}
function act(ev){
 const x=ev.target.closest('[data-trace],#trace-list,[data-t],[data-e],[data-v],#judge-list,#rnd,#ok,#cp,#home,#all,#lt,#pr,#rd,#peek,#cmp,#clr,#run,#stop,[data-th],[data-sy]');if(!x)return;
 if(['pr','rd','peek','cmp','clr','run','stop'].includes(x.id))return practise(x);
 if(x.id==='trace-list')return browse(E.filter(e=>traces.has(e.id)),'Dry runs');
 if(x.hasAttribute('data-trace'))return openTrace(cur,recordTrace,stopCurrentRun,hl,!!nativeStatus?.engineReady);
 if(x.id==='judge-list')return browse(E.filter(e=>profiles.has(e.id)),'Judge ready');
 if(x.id==='lt'){const p=document.getElementById('themes');p.hidden=!p.hidden;x.setAttribute('aria-expanded',!p.hidden);return}
 if(x.dataset.v!==undefined){variant=Number(x.dataset.v);return browse(list,label,cur)}
 if(x.dataset.th)return theme(x.dataset.th);
 if(x.dataset.sy)return preset(x.dataset.sy);
 if(!x.dataset.e&&x.id!=='ok'&&x.id!=='cp'){const a=x.id==='all'||x.dataset.t||x.id==='rnd';document.getElementById('home').setAttribute('aria-pressed',!a);document.getElementById('all').setAttribute('aria-pressed',!!a)}
 if(x.id==='home'){q.value='';home()}
 else if(x.id==='all')browse(E,'All problems')
 else if(x.dataset.t){const t=T[x.dataset.t];browse(t.l,t.n)}
 else if(x.dataset.e)browse(list,label,E.find(e=>e.id===x.dataset.e));
 else if(x.id==='rnd'){const remaining=E.filter(e=>e.kind==='problem'&&!done[e.id]);const p=remaining.length?remaining:E.filter(e=>e.kind==='problem');const e=p[Math.random()*p.length|0];if(e)browse([e],'Recall the approach, then read',e)}
 else if(x.id==='ok'){done[cur.id]=!done[cur.id];try{localStorage.setItem('done',JSON.stringify(done))}catch(e){}browse(list,label,cur)}
 else if(x.id==='cp')copyCode(x);
}
async function copyCode(button){
 try{await navigator.clipboard.writeText(ref());button.textContent='Copied';}
 catch{const t=document.createElement('textarea');t.value=ref();t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch{}t.remove();button.textContent=ok?'Copied':'Select the code to copy';}
}
document.addEventListener('click',act);
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.tagName==='path'){e.preventDefault();act(e)}});
q.oninput=()=>{const s=q.value.trim().toLowerCase();document.getElementById('home').setAttribute('aria-pressed',!s);document.getElementById('all').setAttribute('aria-pressed',!!s);s?browse(E.filter(e=>(e.title+' '+e.topic+' '+e.kind+' '+(e.statement||'')+' '+(e.difficulty||'')+' '+e.blocks.map(b=>(b.name||'')+' '+b.code).join(' ')).toLowerCase().includes(s)),'Search results'):home()};
const TH=[['purple','Purple','#a99bff'],['light','Light','#eceafa'],['oled','OLED black','#000'],['ocean','Ocean','#66c7f4'],['forest','Forest','#7fd99a'],['rose','Rose','#f59ac2']];
const KEYS=[['tx','Plain text'],['kw','Keywords'],['ty','Types'],['fn','Functions'],['st','Strings'],['nu','Numbers'],['cm','Comments'],['pp','#include'],['bg','Background']];
const SY={match:['Match app theme'],vs:['Dark+','#d4d4d4','#569cd6','#4ec9b0','#dcdcaa','#ce9178','#b5cea8','#6a9955','#c586c0','#1e1e1e'],dracula:['Dracula','#f8f8f2','#ff79c6','#8be9fd','#50fa7b','#f1fa8c','#bd93f9','#8b9bd0','#ff79c6','#282a36'],monokai:['Monokai','#f8f8f2','#f92672','#66d9ef','#a6e22e','#e6db74','#ae81ff','#9a9580','#f92672','#272822'],contrast:['High contrast','#ffffff','#ffd700','#00e5ff','#7cff6b','#ffab70','#ff9cf5','#b0b0b0','#ffd700','#000000']};
let syn={p:'match',c:{}};try{syn=JSON.parse(localStorage.getItem('syn'))||syn}catch(e){}
function paintSyn(){
 const s=document.documentElement.style;KEYS.forEach(([k])=>syn.c[k]?s.setProperty('--s-'+k,syn.c[k]):s.removeProperty('--s-'+k));
 try{localStorage.setItem('syn',JSON.stringify(syn))}catch(e){}
}
function preset(n){syn={p:n,c:{}};SY[n].slice(1).forEach((v,i)=>syn.c[KEYS[i][0]]=v);paintSyn();panel()}
function panel(){
 const css=getComputedStyle(document.documentElement),base={tx:'--t',kw:'--a',ty:'--a',pp:'--a',cm:'--m',bg:'--bg'};
 const val=k=>{let v=syn.c[k]||css.getPropertyValue(base[k]||'--t').trim();return v.length===4?'#'+[...v.slice(1)].map(c=>c+c).join(''):v};
 const n=document.documentElement.dataset.theme,box=document.getElementById('themes');
 box.innerHTML=`<button id="backup-all">Backup &amp; restore</button><h2>App theme</h2><div class="cc">${TH.map(t=>`<button data-th="${t[0]}" aria-pressed="${t[0]===n}"><span class="sw" style="background:${t[2]}"></span>${t[1]}</button>`).join('')}</div><h2>Code theme</h2><div class="cc">${Object.entries(SY).map(([k,v])=>`<button data-sy="${k}" aria-pressed="${syn.p===k}">${v[0]}</button>`).join('')}</div><h2>Your own code colours</h2><div class="cc">${KEYS.map(([k,l])=>`<label><input type="color" data-k="${k}" value="${val(k)}">${l}</label>`).join('')}</div><pre>${hl('#include <vector>\n// preview\nint sum(vector<int>& a) {\n    string s = "total";\n    return a.size() + 42;\n}')}</pre>`;
 box.querySelector('#backup-all').onclick=()=>openBackup(builtins,profiles,()=>activeRun||m.querySelector('.manager form[data-dirty]'));
 box.querySelectorAll('[data-k]').forEach(i=>i.oninput=()=>{syn.c[i.dataset.k]=i.value;syn.p='custom';paintSyn()});
}
function theme(n){
 if(!TH.some(t=>t[0]===n))n='purple';
 const r=document.documentElement;r.dataset.theme=n;r.classList.toggle('light',n==='light');
 panel();
 try{localStorage.setItem('theme',n)}catch(e){}
}
let saved='purple';try{saved=localStorage.getItem('theme')||saved}catch(e){}
theme(saved);
paintSyn();
home();

