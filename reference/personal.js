const key='personal-problems-v1';
export const levels=['Easy','Medium','Hard'];
function field(value,label,required=false){
 if(typeof value!=='string'||(required&&!value.trim()))throw Error('Enter '+label+'.');
 return value;
}
export function personalEntry(raw){
 if(typeof raw?.id!=='string'||!/^personal-[a-z0-9-]+$/.test(raw.id)||!levels.includes(raw.difficulty))throw Error('Invalid problem ID or difficulty.');
 if(!Array.isArray(raw.blocks)||!raw.blocks.length||!Array.isArray(raw.cases))throw Error('Each problem needs at least one approach and a test list.');
 const blocks=raw.blocks.map(b=>({
  name:field(b.name,'an approach name',true).trim(),language:'C++',
  code:field(b.code,'your C++ code',true),time:field(b.time,'time complexity'),
  space:field(b.space,'space complexity'),notes:field(b.notes,'notes')
 }));
 if(new Set(blocks.map(b=>b.name.toLowerCase())).size!==blocks.length)throw Error('Give each approach a different name.');
 const cases=raw.cases.map(c=>({input:field(c.input,'input'),expected:field(c.expected,'expected output')}));
 return {id:raw.id,personal:true,archived:raw.archived===true,kind:'problem',
  title:field(raw.title,'a title',true).trim(),topic:field(raw.topic,'a topic',true).trim(),
  statement:field(raw.statement,'a problem statement',true).trim(),difficulty:raw.difficulty,blocks,cases};
}
export function parseBackup(text){
 const data=JSON.parse(text);
 if(data?.version!==1||!Array.isArray(data.problems))throw Error('Choose a version 1 DSA Studio backup.');
 const entries=data.problems.map(personalEntry);
 if(new Set(entries.map(e=>e.id)).size!==entries.length)throw Error('Duplicate problem IDs in backup.');
 return entries;
}
export function personalStore(storage){
 let original=null,entries=[],warning='';
 try{storage??=localStorage;original=storage.getItem(key);if(original!==null)entries=parseBackup(original)}
 catch{warning='Cannot read the personal collection. Saving is disabled to protect the original data.'}
 function commit(next){
  if(warning)throw Error(warning);
  if(storage.getItem(key)!==original)throw Error('The collection changed in another window. Reload before saving.');
  const text=JSON.stringify({version:1,problems:next});
  try{storage.setItem(key,text)}catch{throw Error('Could not save on this device. Check local storage space.')}
  original=text;entries=next;
 }
 return {get entries(){return entries},warning,
  backup:()=>original||JSON.stringify({version:1,problems:[]}),
  save(raw){
   const entry=personalEntry(raw);
   const previous=entries.find(e=>e.id===entry.id);
   if(previous&&entry.blocks.length<previous.blocks.length)throw Error('Keep existing approaches to preserve draft links.');
   commit(previous?entries.map(e=>e===previous?entry:e):[...entries,entry]);
   return entry;
  },
  restore(text){
   const ids=new Set(entries.map(e=>e.id));
   const additions=parseBackup(text).filter(e=>!ids.has(e.id));
   if(additions.length)commit([...entries,...additions]);
   return additions.length;
  }
 };
}
export function registerPersonal(entries,profiles){
 for(const e of entries){
  profiles.delete(e.id);
  if(!e.archived&&e.cases.length)profiles.set(e.id,{program:true,call:'Full program',format:'the examples in Test cases',cases:e.cases,personal:true});
 }
 return entries.filter(e=>!e.archived);
}

export function showPersonal(root,store,topics,changed,open,locked,edit=null){
 root.innerHTML=`<div class="b v personal"><section class="p"><h2>My problems</h2>
 <button class="create">New problem</button><div class="owned"></div>
 <details><summary>Backup and restore</summary><p>Stored on this device. Copy the JSON to a file, or paste a backup to add missing problems. Existing IDs are skipped. Only run C++ you trust.</p>
 <textarea aria-label="Backup JSON" spellcheck="false"></textarea>
 <button class="export">Export JSON</button> <button class="import">Import JSON</button><p role="status"></p></details></section>
 <section class="p manager"></section></div>`;
 const get=s=>root.querySelector(s),panel=get('.manager');
 let dirty=false;
 const leave=()=>!dirty||confirm('Discard your unsaved changes?');
 const page=get('.personal');
 const guard=e=>{
  if(!page.isConnected){document.removeEventListener('click',guard,true);return}
  if(dirty&&e.target.closest('header button:not(#lt)')){
   if(!leave()){e.stopImmediatePropagation();e.preventDefault()}else dirty=false;
  }
 };
 document.addEventListener('click',guard,true);
 const search=document.getElementById('q');
 search.onbeforeinput=()=>!page.isConnected||leave();
 
 const message=get('.personal [role=status]');
 message.textContent=store.warning;
 get('.export').onclick=()=>{
  const box=get('.personal details textarea');box.value=store.backup();box.focus();box.select();
  message.textContent='Copy the selected JSON and save it in a file.';
 };
 get('.import').onclick=()=>{
  if(!leave())return;
  try{
   const count=store.restore(get('.personal details textarea').value);
   if(count){dirty=false;changed();list();form()}
   message.textContent=count+' added. Existing problems were preserved.';
  }catch(error){message.textContent=error.message}
 };
 function list(){
  const owned=get('.owned');owned.replaceChildren();
  for(const e of store.entries){
   const button=document.createElement('button');button.className='row';
   button.textContent=e.title+' · '+(e.archived?'Archived':e.difficulty);
   button.onclick=()=>{if(leave())form(e)};owned.append(button);
  }
 }
 function form(entry){
  dirty=false;panel.scrollTop=0;
  panel.innerHTML=`<form><div class="history-heading"><h1>${entry?'Edit problem':'New problem'}</h1>
   <div class="manage-actions"></div></div>
   <label>Title<input name="title" required></label>
   <div class="two"><label>Topic<input name="topic" list="topic-options" required></label>
   <datalist id="topic-options"></datalist>
   <label>Difficulty<select name="difficulty"><option>Easy</option><option>Medium</option><option>Hard</option></select></label></div>
   <label>Problem statement and input/output format<textarea name="statement" required rows="4"></textarea></label>
   <h2>My approaches</h2><div class="approaches"></div><button type="button" class="more-code">Add approach</button>
   <h2>Test cases</h2><p>Optional. To enable judging, add a case and use complete C++ programs with main() that read stdin. All approaches share the same tests. Spaces matter.</p>
   <div class="examples"></div><button type="button" class="more-test">Add test case</button>
   <p role="alert"></p><button class="run-primary" type="submit">Save problem</button></form>`;
  const f=panel.querySelector('form'),error=f.querySelector('[role=alert]');
  for(const topic of topics)f.querySelector('datalist').append(new Option(topic,topic));
  if(entry)for(const k of ['title','topic','difficulty','statement'])f.elements[k].value=entry[k];
  function add(group,values,html,removable){
   const box=document.createElement('fieldset');box.innerHTML=html;
   for(const input of box.querySelectorAll('[name]'))input.value=values?.[input.name]??'';
   if(removable){
    const remove=document.createElement('button');remove.type='button';remove.textContent='Remove';
    remove.onclick=()=>{box.remove();dirty=true;f.dataset.dirty="yes"};box.append(remove);
   }
   f.querySelector(group).append(box);return box;
  }
  const approach=b=>add('.approaches',b,`<label>Approach name<input name="name" required placeholder="e.g. Two pointers"></label>
   <label>C++ reference<textarea name="code" required spellcheck="false" rows="10"></textarea></label>
   <div class="two"><label>Time complexity<input name="time" placeholder="O(n)"></label><label>Space complexity<input name="space" placeholder="O(1)"></label></div>
   <label>Notes<textarea name="notes" rows="2"></textarea></label>`,!b&&!!f.querySelector('.approaches fieldset'));
  const example=c=>add('.examples',c,`<div class="two"><label>Input<textarea name="input" rows="3"></textarea></label><label>Expected stdout<textarea name="expected" rows="3"></textarea></label></div>`,true);
  for(const b of entry?.blocks||[null])approach(b);
  for(const c of entry?.cases||[])example(c);
  f.oninput=()=>{dirty=true;f.dataset.dirty='yes'};
  f.querySelector('.more-code').onclick=()=>{dirty=true;f.dataset.dirty="yes";approach().querySelector('input').focus()};
  f.querySelector('.more-test').onclick=()=>{dirty=true;f.dataset.dirty="yes";example().querySelector('textarea').focus()};
  function persist(raw){
   try{
    if(locked(raw.id))throw Error('Finish the current run or interview using this problem before editing it.');
    const saved=store.save(raw);dirty=false;changed();
    if(saved.archived){list();form(saved)}else open(saved);
   }catch(err){error.textContent=err.message;error.scrollIntoView({block:'nearest'})}
  }
  if(entry){
   function action(text,fn){
    const button=document.createElement('button');button.type='button';button.textContent=text;
    button.onclick=()=>{if(leave())fn()};f.querySelector('.manage-actions').append(button);
   }
   if(!entry.archived)action('Open',()=>open(entry));
   action(entry.archived?'Restore':'Archive',()=>persist({...entry,archived:!entry.archived}));
  }
  const read=group=>Array.from(f.querySelectorAll(group+' fieldset'),box=>Object.fromEntries(
   Array.from(box.querySelectorAll('[name]'),input=>[input.name,input.value])));
  f.onsubmit=event=>{
   event.preventDefault();
   const raw={id:entry?.id||'personal-'+crypto.randomUUID(),archived:entry?.archived};
   for(const k of ['title','topic','difficulty','statement'])raw[k]=f.elements[k].value;
   persist({...raw,blocks:read('.approaches'),cases:read('.examples')});
  };
 }
 get('.create').onclick=()=>{if(leave())form()};
 list();form(edit);
}
