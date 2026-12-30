const key='studio-notebook-v1';
const kinds=['Logic mistake','Failed approach','Edge case','Lesson learned','Note'];
export function validateNote(row){
 if(!row||typeof row.id!=='string'||typeof row.problem!=='string'||!Number.isInteger(row.variant)||row.variant<0||
    !kinds.includes(row.kind)||typeof row.resolved!=='boolean'||!Number.isFinite(row.at)||
    ['body','lesson','input','expected','actual'].some(k=>typeof row[k]!=='string')||typeof row.example!=='boolean')
  throw Error('Invalid notebook entry.');
 if(!row.body.trim()&&!row.lesson.trim())throw Error('Write a note or lesson before saving.');
 return row;
}

export function notebookStore(storage){
 let rows=[],original=null,warning='';
 try{
  storage??=localStorage;original=storage.getItem(key);
  if(original!==null)rows=JSON.parse(original).map(validateNote);
 }catch{warning='Cannot read your notebook. Saving is disabled to protect the original data.'}
 function commit(next){
  if(warning)throw Error(warning);
  if(storage.getItem(key)!==original)throw Error('Notebook changed in another window. Reopen it before saving.');
  const text=JSON.stringify(next);
  try{storage.setItem(key,text)}catch{throw Error('Unable to save. Check local storage space.')}
  original=text;rows=next;
 }
 return {
  get rows(){return rows},warning,
  save(value){
   const row=validateNote({...value,at:Date.now()});
   commit([row,...rows.filter(item=>item.id!==row.id)]);
  },
  remove(id){commit(rows.filter(item=>item.id!==id))}
 };
}

export function failedExample(results,cases){
 const failure=results.find(r=>!r.pass&&['completed','runtime_error','timed_out','output_limit'].includes(r.result.status));
 if(!failure)return null;
 const {index,expected,result}=failure;
 return {example:true,input:cases[index].input,expected,actual:result.stdout||'',
  kind:'Edge case',body:result.status==='completed'?'Wrong answer':result.status.replaceAll('_',' ')};
}

export function filterNotes(rows,bank,search,status,kind){
 const query=search.trim().toLowerCase();
 return rows.filter(r=>{
  const e=bank.get(r.problem);
  return e&&(!kind||r.kind===kind)&&(!status||r.resolved===(status==='resolved'))&&
   [e.title,e.topic,r.kind,r.body,r.lesson,r.input,r.expected,r.actual].some(value=>value.toLowerCase().includes(query));
 });
}

export function openNotebook(entries,{entry,variant=0,blind=false,example,addCase,openProblem}={}){
 const bank=new Map((entry?[entry]:entries).map(e=>[e.id,e]));
 const store=notebookStore();
 const dialog=document.createElement('dialog');
 dialog.className='notebook';dialog.setAttribute('aria-labelledby','notebook-title');
 dialog.innerHTML=`<div class="history-heading"><h2 id="notebook-title"></h2><button class="close-book">Close</button></div>
 <p class="book-status" role="status"></p><div class="book-body"></div>`;
 const get=s=>dialog.querySelector(s),body=get('.book-body'),status=get('.book-status');
 get('h2').textContent=entry?entry.title+' · Notes':'Notes and mistakes';
 function add(parent,tag,text){
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
 }
 function button(parent,text,action){
  const b=add(parent,'button',text);b.type='button';b.onclick=action;return b;
 }
 let dirty=false,query='',state='',category='';
 const leave=()=>!dirty||confirm('Discard this unsaved note?');
 function close(){if(leave()){dialog.close();dialog.remove()}}
 get('.close-book').onclick=close;
 dialog.oncancel=e=>{e.preventDefault();close()};
 function change(fn){
  try{fn();dirty=false;if(blind)close();else list()}
  catch(err){status.textContent=err.message;dialog.scrollTop=0}
 }
 function form(row){
  const data=row||example||{};
  body.innerHTML=`<form>
   <label>Category<select name="kind"></select></label>
   <label>What happened or what to remember<textarea name="body" rows="4"></textarea></label>
   <label>Fix or lesson<textarea name="lesson" rows="3"></textarea></label>
   <label class="check"><input name="example" type="checkbox"> Attach a test case</label>
   <section class="example-fields"><label>Input<textarea name="input" rows="2"></textarea></label>
   <label>Expected stdout<textarea name="expected" rows="2"></textarea></label>
   <label>Actual stdout<textarea name="actual" rows="2"></textarea></label></section>
   <label class="check"><input name="resolved" type="checkbox"> Resolved</label>
   <div class="book-actions"><button class="run-primary" type="submit">Save note</button></div>
  </form>`;
  const f=get('form'),fields=f.elements;
  for(const kind of kinds)fields.kind.add(new Option(kind,kind));
  fields.kind.value=data.kind||'Note';
  for(const name of ['body','lesson','input','expected','actual'])fields[name].value=data[name]||'';
  fields.example.checked=!!data.example;
  fields.resolved.checked=!!data.resolved;
  const update=()=>get('.example-fields').hidden=!fields.example.checked;
  update();fields.example.onchange=update;
  f.oninput=()=>{dirty=true};
  if(!blind)button(get('.book-actions'),'Cancel',()=>{if(leave()){dirty=false;list()}});
  f.onsubmit=e=>{
   e.preventDefault();
   change(()=>{
    const value={id:row?.id||crypto.randomUUID(),problem:row?.problem??entry.id,variant:row?.variant??variant,
     kind:fields.kind.value,body:fields.body.value,lesson:fields.lesson.value,
     example:fields.example.checked,resolved:fields.resolved.checked};
    for(const name of ['input','expected','actual'])value[name]=value.example?fields[name].value:'';
    store.save(value);
    query=state=category='';
   });
  };
  status.textContent=store.warning||(blind?'Earlier notes stay hidden during practice.':'');
  dialog.scrollTop=0;
 }
 function list(){
  body.innerHTML=`<div class="book-actions">
   <input type="search" placeholder="Search notes" aria-label="Search notes">
   <select aria-label="Review status"><option value="">All statuses</option><option value="open">Open</option><option value="resolved">Resolved</option></select>
   <select aria-label="Category"><option value="">All categories</option></select></div><div class="book-list"></div>`;
  const controls=get('.book-actions'),search=get('input'),[filter,type]=controls.querySelectorAll('select');
  for(const kind of kinds)type.add(new Option(kind,kind));
  search.value=query;filter.value=state;type.value=category;
  if(entry)button(controls,'New note',()=>form());
  function draw(){
   query=search.value;state=filter.value;category=type.value;
   const rows=filterNotes(store.rows,bank,query,state,category);
   status.textContent=store.warning||rows.length+' entries · '+rows.filter(r=>!r.resolved).length+' open';
   const results=get('.book-list');results.replaceChildren();
   if(!rows.length)add(results,'p',entry?'Use New note to record an idea or a mistake.':'Open a problem to write a note, or change your filters.');
   for(const row of rows){
    const e=bank.get(row.problem),card=add(results,'article','');
    const version=e.blocks[row.variant]?.name||'Version '+(row.variant+1);
    add(card,'small',e.title+' · '+version+' · '+new Date(row.at).toLocaleDateString());
    add(card,'h3',row.kind+' · '+(row.resolved?'Resolved':'Open'));
    if(row.body)add(card,'p',row.body);
    if(row.lesson)add(card,'p','Lesson · '+row.lesson);
    if(row.example)add(card,'pre','Input\n'+row.input+'\nExpected\n'+row.expected+'\nActual\n'+row.actual);
    const actions=add(card,'div','');actions.className='book-actions';
    if(openProblem)button(actions,'Open problem',()=>{close();openProblem(e,row.variant)});
    if(row.example&&addCase)button(actions,'Add to my tests',()=>{close();addCase({input:row.input,expected:row.expected})});
    button(actions,row.resolved?'Reopen':'Resolve',()=>change(()=>store.save({...row,resolved:!row.resolved})));
    button(actions,'Edit',()=>form(row));
    button(actions,'Delete',()=>{if(confirm('Delete this note permanently?'))change(()=>store.remove(row.id))});
   }
  }
  search.oninput=filter.onchange=type.onchange=draw;draw();dialog.scrollTop=0;
 }
 document.body.append(dialog);
 if(blind||example)form();else list();
 dialog.showModal();
}
