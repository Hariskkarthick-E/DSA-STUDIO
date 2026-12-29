// CodeMirror offsets and clangd's default LSP positions both use UTF-16 units.
export function formattingChanges(doc,edits){
 const offset=pos=>{
  const line=doc.line(pos.line+1);
  if(!Number.isInteger(pos.character)||pos.character<0||pos.character>line.length)throw Error('Invalid formatting position');
  return line.from+pos.character;
 };
 return (edits||[]).map(edit=>({from:offset(edit.range.start),to:offset(edit.range.end),insert:edit.newText})).sort((a,b)=>a.from-b.from);
}

export function createAssistance(field,api,fallback){
 const panel=field.closest('#typing-panel'),get=id=>panel.querySelector('#'+id);
 const smart=get('smart'),format=get('format'),message=get('assist-message'),std=get('std');
 let view,timer,generation=0,formatting=false;
 const enabled=()=>api&&smart.checked;
 function reset(){
  generation++;clearTimeout(timer);
  message.textContent=!api?'Install clangd on PATH and restart the desktop app for C++ assistance.':
   smart.checked?'Ctrl+Space for suggestions · Ctrl+Shift+Space for signatures':'Enable for suggestions and signatures.';
 }
 function current(doc,standard){return field.isConnected&&view.state.doc===doc&&std.value===standard}
 async function request(action,doc,pos,standard){
  const line=doc.lineAt(pos);
  const raw=await api.invoke('editor_assist',{action,code:doc.toString(),line:line.number-1,character:pos-line.from,standard});
  return JSON.parse(raw);
 }
 async function complete(context){
  const word=context.matchBefore(/[a-zA-Z_0-9]+/);
  if(!enabled())return fallback(context);
  if(!word&&!context.explicit&&!context.matchBefore(/(?:\.|->|::)$/))return null;
  const doc=context.state.doc,standard=std.value;
  try{
   const result=await request('complete',doc,context.pos,standard);
   if(context.aborted||!enabled()||!current(doc,standard))return null;
   const items=Array.isArray(result)?result:result?.items||[];
   const options=items.map(item=>({
    label:(item.filterText||item.insertText||item.label).trim(),
    displayLabel:item.label.trim(),detail:item.detail||'',
    apply:item.textEdit?.newText??item.insertText??item.label.trim()
   }));
   return options.length?{from:word?.from??context.pos,options}:fallback(context);
  }catch(error){if(current(doc,standard))message.textContent=String(error);return fallback(context)}
 }
 async function signature(manual){
  if(!enabled())return;
  const ticket=++generation,doc=view.state.doc,pos=view.state.selection.main.head,standard=std.value;
  try{
   const result=await request('signature',doc,pos,standard);
   if(ticket!==generation||!current(doc,standard))return;
   const sig=result?.signatures?.[result.activeSignature??0];
   if(sig)message.textContent=sig.label+' · argument '+((sig.activeParameter??result.activeParameter??0)+1);
   else if(manual)message.textContent='Place the cursor inside a function call.';
   else reset();
  }catch(e){if(ticket===generation)message.textContent=String(e)}
 }
 async function formatDraft(){
  if(!api||formatting)return;
  const doc=view.state.doc,standard=std.value;
  if(!doc.length)return;
  formatting=format.disabled=true;reset();message.textContent='Formatting…';
  try{
   const edits=await request('format',doc,0,standard);
   if(!current(doc,standard)){if(field.isConnected&&message.textContent==="Formatting…")reset();return}
   const changes=formattingChanges(doc,edits);
   if(changes.length)view.dispatch({changes,userEvent:'input.format'});
   message.textContent=changes.length?'Formatted draft · Ctrl+Z to undo':'Already formatted.';
   view.focus();
  }catch(e){if(current(doc,standard))message.textContent=String(e)}
  finally{formatting=false;format.disabled=false}
 }
 return {complete,keys:[
  {key:'Mod-Shift-Space',run:()=>{if(!enabled())return false;clearTimeout(timer);signature(true);return true}},
  {key:'Alt-Shift-f',run:()=>{if(!api)return false;formatDraft();return true}}
 ],attach(editor){
  view=editor;smart.disabled=format.disabled=!api;
  try{smart.checked=!!api&&localStorage.getItem('clangd-enabled')==='yes'}catch{}
  smart.onchange=()=>{try{localStorage.setItem('clangd-enabled',smart.checked?'yes':'no')}catch{}reset()};
  std.addEventListener('change',reset);format.onclick=formatDraft;reset();
 },update(update){
  if(!view||(!update.docChanged&&!update.selectionSet))return;
  if(!update.docChanged&&formatting)return;
  reset();
  if(!enabled()||!update.docChanged||formatting)return;
  const pos=update.state.selection.main.head;
  const before=update.state.sliceDoc(Math.max(0,pos-400),pos);
  if(/\([^()]*$/.test(before)){
   timer=setTimeout(()=>{if(field.isConnected)signature(false)},180);
  }
 }};
}
