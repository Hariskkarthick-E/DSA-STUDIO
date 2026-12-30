import {parseBackup} from './personal.js';
import {validateNote} from './notebook.js';
import {normalizePreferences} from './workspace.js';
import {validAttempt} from './history.js';

const fixed=new Set(['personal-problems-v1','studio-notebook-v1','practice-history-v1','mock-interview-v1',
 'practice-daily-goal-v1','theme','syn','done','workspace-preferences','clangd-enabled']);
const dynamic=/^(cases:)?(draft|practice|mock):([a-z0-9-]+)(?::([0-9]+))?$/;
const owns=k=>fixed.has(k)||dynamic.test(k);
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const string=x=>typeof x==='string';
const count=x=>Number.isSafeInteger(x)&&x>=0;
const timestamp=x=>count(x)&&Number.isFinite(new Date(x).getTime());
function check(ok,key){if(!ok)throw Error('Invalid backup data for '+key+'.')}
export function snapshot(storage){
 const keys=[];
 for(let i=0;i<storage.length;i++){
  const k=storage.key(i);
  if(k&&owns(k))keys.push(k);
 }
 return Object.fromEntries(keys.sort().map(k=>[k,storage.getItem(k)]));
}

function validMatch(m,bank,profiles){
 if(!object(m)||![10,20,30,45].includes(m.minutes)||!Array.isArray(m.rounds)||!m.rounds.length||
    m.rounds.length>5||!count(m.index)||m.index>m.rounds.length)return false;
 const ids=new Set();
 return m.rounds.every((r,i)=>{
  if(!object(r)||!string(r.id)||ids.has(r.id)||!string(r.draft)||!count(r.best)||!count(r.attempts)||
     !['','Solved','Skipped','Time up','Unsolved'].includes(r.status))return false;
  ids.add(r.id);
  if(r.start!==null&&!timestamp(r.start)||i===m.index&&r.start===null)return false;
  if(r.elapsed!==undefined&&(!count(r.elapsed)||r.elapsed>m.minutes*60000))return false;
  if(r.acceptedCode!==undefined&&!string(r.acceptedCode))return false;
  const s=r.snapshot;
  if(s!==undefined&&(!object(s)||!string(s.title)||!string(s.topic)||!count(s.total)||!['Easy','Medium','Hard'].includes(s.difficulty)))return false;
  const entry=bank.get(r.id);
  return (entry?.personal?(!entry.archived&&entry.cases.length>0):entry&&profiles.has(r.id))||
   (m.index===m.rounds.length&&!!s);
 });
}

// Interpret references against the bundled catalogue plus the archived and
// active personal entries in this file, never the current personal collection.
export function validateData(data,builtins,profiles){
 check(object(data)&&Object.keys(data).length>0,'workspace');
 for(const [k,v] of Object.entries(data))check(owns(k)&&string(v),k);
 const bank=new Map(builtins.map(e=>[e.id,e]));
 const personal=data['personal-problems-v1']===undefined?[]:parseBackup(data['personal-problems-v1']);
 for(const e of personal){check(!bank.has(e.id),'personal ID');bank.set(e.id,e)}
 const exists=(id,v=0)=>count(v)&&!!bank.get(id)?.blocks[v];
 const stats={'Personal problems':personal.length,'Archived problems':personal.filter(e=>e.archived).length,
  'C++ approaches':personal.reduce((n,e)=>n+e.blocks.length,0),'Saved drafts':0,
  'Test cases':personal.reduce((n,e)=>n+e.cases.length,0),'Notes and mistakes':0,'History attempts':0,
  'Interview rounds':0,'Revised problems':0,'Settings groups':0};
 for(const [k,value] of Object.entries(data)){
  const match=k.match(dynamic);
  if(match){
   check(exists(match[3],Number(match[4]||0)),k);
   if(!match[1]){stats['Saved drafts']++;continue}
   const cases=JSON.parse(value);
   check(Array.isArray(cases)&&cases.every(c=>string(c?.input)&&string(c.expected)),k);
   stats['Test cases']+=cases.length;continue;
  }
  if(k==='personal-problems-v1')continue;
  if(k==='theme')check(['purple','light','oled','ocean','forest','rose'].includes(value),k);
  else if(k==='clangd-enabled')check(['yes','no'].includes(value),k);
  else if(k==='practice-daily-goal-v1')check(/^(?:[1-9]|1[0-9]|20)$/.test(value),k);
  else{
   const v=JSON.parse(value);
   if(k==='studio-notebook-v1'){
    check(Array.isArray(v)&&v.every(r=>validateNote(r)&&timestamp(r.at)&&exists(r.problem,r.variant))&&new Set(v.map(r=>r.id)).size===v.length,k);
    stats['Notes and mistakes']=v.length;continue;
   }
   if(k==='practice-history-v1'){
    check(Array.isArray(v)&&v.length<=500&&v.every(r=>validAttempt(r,bank)&&timestamp(r.at)&&
     (r.code===undefined||string(r.code))&&['passed','total','checked','solveMs','runMs'].every(f=>r[f]==null||count(r[f]))),k);
    stats['History attempts']=v.length;continue;
   }
   if(k==='mock-interview-v1'){
    check(validMatch(v,bank,profiles),k);
    stats['Interview rounds']=v.rounds.length;continue;
   }
   if(k==='done'){
    check(object(v)&&Object.entries(v).every(([id,flag])=>bank.has(id)&&typeof flag==='boolean'),k);
    stats['Revised problems']=Object.values(v).filter(Boolean).length;continue;
   }
   if(k==='syn')check(object(v)&&['match','vs','dracula','monokai','contrast'].includes(v.p)&&object(v.c)&&
    Object.entries(v.c).every(([key,color])=>['tx','kw','ty','fn','st','nu','cm','pp','bg'].includes(key)&&string(color)&&/^#[0-9a-f]{6}$/i.test(color)),k);
   if(k==='workspace-preferences'){
    const normalized=normalizePreferences(v);
    check(object(v)&&Object.keys(v).every(key=>Object.hasOwn(normalized,key)&&normalized[key]===v[key]),k);
   }
  }
  stats['Settings groups']++;
 }
 return stats;
}

async function digest(payload){
 const bytes=new TextEncoder().encode(JSON.stringify(payload));
 const hash=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
}
export async function encodeBackup(data,builtins,profiles){
 validateData(data,builtins,profiles);
 const payload={format:'DSA-STUDIO',version:1,created:new Date().toISOString(),data};
 return JSON.stringify({...payload,checksum:await digest(payload)},null,2);
}
export async function decodeBackup(text,builtins,profiles){
 const {format,version,created,data,checksum}=JSON.parse(text);
 if(format!=='DSA-STUDIO'||version!==1||!string(created)||!Number.isFinite(Date.parse(created)))
  throw Error('Choose a complete DSA Studio version 1 backup.');
 if(checksum!==await digest({format,version,created,data}))throw Error('Checksum mismatch. The file may have changed or been damaged.');
 return {created,data,stats:validateData(data,builtins,profiles)};
}

export function changes(before,after){
 const keys=Object.keys(after);
 return {
  added:keys.filter(k=>!Object.hasOwn(before,k)).length,
  replaced:keys.filter(k=>Object.hasOwn(before,k)&&before[k]!==after[k]).length,
  removed:Object.keys(before).filter(k=>!Object.hasOwn(after,k)).length
 };
}
function replace(storage,old,next){
 // Free shrinking or removed records first so a nearly full store can restore.
 for(const k of Object.keys(old))if(!Object.hasOwn(next,k)||next[k].length<old[k].length)storage.removeItem(k);
 for(const [k,v] of Object.entries(next))if(storage.getItem(k)!==v)storage.setItem(k,v);
}
export function restore(storage,before,next,builtins,profiles){
 validateData(next,builtins,profiles);
 const current=snapshot(storage);
 if(JSON.stringify(current)!==JSON.stringify(before))throw Error('Local data changed. Select the file again for a fresh preview.');
 try{replace(storage,current,next)}
 catch{
  try{replace(storage,snapshot(storage),current)}
  catch{throw Error('Restore and rollback failed. Keep the backup file and check local storage.')}
  throw Error('Restore failed. Original data restored. Check available storage.');
 }
}

async function download(text){
 const name='DSA-Studio-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';
 const blob=new Blob([text],{type:'application/json'});
 if(window.showSaveFilePicker){
  try{
   const handle=await window.showSaveFilePicker({suggestedName:name,types:[{description:'DSA Studio backup',accept:{'application/json':['.json']}}]});
   const file=await handle.createWritable();await file.write(blob);await file.close();
   return 'Backup saved.';
  }catch(error){
   if(error.name==='AbortError')return 'Save cancelled.';
   if(!['SecurityError','NotSupportedError'].includes(error.name))throw error;
  }
 }
 const link=document.createElement('a');
 link.href=URL.createObjectURL(blob);link.download=name;
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
 return 'Download requested. Check your downloads folder before restoring.';
}
export function openBackup(builtins,profiles,busy){
 const dialog=document.createElement('dialog');
 dialog.className='notebook backup';dialog.setAttribute('aria-labelledby','backup-heading');
 dialog.innerHTML=`<div class="history-heading"><h2 id="backup-heading">Backup & restore</h2><button class="close-backup">Close</button></div>
 <p>One JSON file holds your saved problems, drafts, cases, notes, history, latest interview and preferences. It includes your code in plain text. Keep it private.</p>
 <button class="export-all run-primary">Save backup file</button>
 <h3>Restore from file</h3><input type="file" accept=".json,application/json" aria-label="Choose backup file">
 <p role="status"></p><section class="preview" hidden>
 <h3></h3><p class="impact"></p><table><thead><tr><th>Data</th><th>Now</th><th>After restore</th></tr></thead><tbody></tbody></table>
 <p>Restore replaces all saved DSA Studio data on this device, including items missing from the file. Export your current data first if you want to keep it. Only restore trusted files.</p>
 <label class="check"><input type="checkbox"> I understand this replaces my saved data.</label>
 <button class="restore-all" disabled>Replace data and reload</button></section>`;
 const get=s=>dialog.querySelector(s),status=get('[role=status]'),preview=get('.preview'),file=get('[type=file]');
 const consent=get('[type=checkbox]'),apply=get('.restore-all'),save=get('.export-all');
 let selected,before;
 const fail=error=>{status.textContent=error instanceof SyntaxError?'Invalid JSON. Check the file and try again.':error.message};
 function idle(){if(busy())throw Error('Finish the active run or save the open problem form before continuing.')}
 save.onclick=async()=>{
  try{
   idle();save.disabled=true;
   const text=await encodeBackup(snapshot(localStorage),builtins,profiles);
   status.textContent=await download(text);
  }catch(error){fail(error)}finally{save.disabled=false}
 };
 file.onchange=async()=>{
  const source=file.files[0];preview.hidden=true;consent.checked=false;apply.disabled=true;selected=null;
  if(!source)return;
  try{
   idle();file.disabled=true;status.textContent='Checking file…';
   const parsed=await decodeBackup(await source.text(),builtins,profiles);
   before=snapshot(localStorage);
   let stats;
   try{stats=validateData(before,builtins,profiles)}catch{stats=null}
   const delta=changes(before,parsed.data);
   get('.impact').textContent='Local storage records · '+delta.added+' added · '+delta.replaced+' replaced · '+delta.removed+' removed';
   get('tbody').replaceChildren();
   for(const [key,value] of Object.entries(parsed.stats)){
    const row=get('tbody').insertRow();
    for(const text of [key,stats?.[key]??'—',value])row.insertCell().textContent=text;
   }
   get('.preview h3').textContent='Backup from '+new Date(parsed.created).toLocaleString();
   status.textContent=stats?'Checksum and contents verified.':'Backup verified. Some local data could not be read.';
   selected=parsed;preview.hidden=false;
  }catch(error){fail(error)}finally{file.disabled=false;file.value=''}
 };
 consent.onchange=()=>{apply.disabled=!consent.checked};
 apply.onclick=()=>{
  if(!selected||!consent.checked)return;
  try{
   idle();restore(localStorage,before,selected.data,builtins,profiles);
   apply.disabled=true;location.reload();
  }catch(error){fail(error);preview.hidden=true;selected=null}
 };
 get('.close-backup').onclick=()=>dialog.close();
 dialog.onclose=()=>dialog.remove();document.body.append(dialog);dialog.showModal();
}
