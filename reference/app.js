const root = new URL("../content/reference/", import.meta.url);
const $ = id => document.getElementById(id);
const ui = Object.fromEntries(["theme","search","topic","kind","count","clear","entries","entry-title","entry-topic","entry-kind","copy","raw","variants","status","code","language","lines"].map(id => [id,$(id)]));
let entries = [], active = null, variant = 0, currentCode = "", request = 0;
const kindLabel = {problem:"Practice problem",template:"Template",note:"Note"};
const normal = s => s.normalize("NFKD").toLowerCase();
function text(node,value){ node.textContent=value; }
function button(label, handler, selected){
  const b=document.createElement("button"); b.type="button"; text(b,label); b.setAttribute("aria-pressed",String(selected)); b.addEventListener("click",handler); return b;
}
function filtered(){
  const query=normal(ui.search.value.trim());
  return entries.filter(e=>(!ui.topic.value||e.topic===ui.topic.value)&&(!ui.kind.value||e.kind===ui.kind.value)&&normal(e.title+" "+e.topic+" "+kindLabel[e.kind]).includes(query));
}
function renderList(){
  const visible=filtered(); ui.entries.replaceChildren();
  text(ui.count,visible.length+" of "+entries.length+" entries");
  for(const entry of visible){
    const li=document.createElement("li"), b=button(entry.title,()=>selectEntry(entry),entry.id===active?.id);
    const meta=document.createElement("span"); meta.className="meta"; text(meta,entry.topic+" · "+kindLabel[entry.kind]); b.append(meta); li.append(b); ui.entries.append(li);
  }
  if(!visible.length){
    const li=document.createElement("li"); li.className="empty";text(li,"No matching entries. Try another search or filter.");ui.entries.append(li); clearDetail();return;
  }
  if(!active||!visible.some(e=>e.id===active.id)) selectEntry(visible[0]);
}
function clearDetail(){
  request++;active=null;currentCode="";text(ui["entry-title"],"No matching implementation");text(ui["entry-topic"],"");text(ui["entry-kind"],"");ui.variants.replaceChildren();text(ui.code,"");text(ui.status,"Change your filters to view code.");ui.copy.disabled=true;ui.raw.hidden=true;text(ui.lines,"");text(ui.language,"");
}
function selectEntry(entry){
  active=entry;variant=0;renderList();renderVariants();loadCode();
}
function renderVariants(){
  ui.variants.replaceChildren();
  if(active.blocks.length>1) active.blocks.forEach((block,i)=>ui.variants.append(button("Version "+(i+1)+" · "+block.language,()=>{variant=i;renderVariants();loadCode()},i===variant)));
}
async function loadCode(){
  const seq=++request, selected=active, block=selected.blocks[variant];
  currentCode="";ui.copy.disabled=true;ui.raw.hidden=true;text(ui.code,"");text(ui.lines,"");text(ui.language,"");
  text(ui["entry-title"],selected.title);text(ui["entry-topic"],selected.topic);text(ui["entry-kind"],kindLabel[selected.kind]);text(ui.status,"Loading code…");
  try{
    const url=new URL(block.path,root);
    if(!url.href.startsWith(root.href)) throw new Error("Invalid code path");
    const response=await fetch(url);if(!response.ok)throw new Error("Code file unavailable");
    const code=await response.text();if(seq!==request)return;
    currentCode=code;text(ui.code,code);text(ui.language,block.language+" · Original reference");text(ui.lines,code.replace(/\n$/,"").split("\n").length+" lines");text(ui.status,"");
    ui.copy.disabled=false;ui.raw.href=url.href;ui.raw.hidden=false;
  }catch(e){if(seq===request)text(ui.status,"Could not load this code. Run the reference through a local web server or GitHub Pages.");}
}
async function copyCode(){
  if(!currentCode)return;
  try{await navigator.clipboard.writeText(currentCode);text(ui.status,"Copied original code.");}
  catch{const t=document.createElement("textarea");t.value=currentCode;t.style.position="fixed";t.style.opacity="0";document.body.append(t);t.select();let ok=false;try{ok=document.execCommand("copy")}catch{}t.remove();text(ui.status,ok?"Copied original code.":"Copy unavailable. Select the code manually or open View raw.");}
}
function theme(light){
  document.documentElement.classList.toggle("light",light);text(ui.theme,light?"Dark mode":"Light mode");ui.theme.setAttribute("aria-label",light?"Switch to dark appearance":"Switch to light appearance");try{localStorage.setItem("dsa-reference-theme",light?"light":"dark")}catch{}
}
ui.theme.addEventListener("click",()=>theme(!document.documentElement.classList.contains("light")));
try{theme(localStorage.getItem("dsa-reference-theme")==="light")}catch{theme(false)}
ui.copy.addEventListener("click",copyCode);
for(const id of ["search","topic","kind"])ui[id].addEventListener(id==="search"?"input":"change",renderList);
ui.clear.addEventListener("click",()=>{ui.search.value="";ui.topic.value="";ui.kind.value="";renderList()});
async function init(){
  try{
    const res=await fetch(new URL("catalogue.json",root));if(!res.ok)throw new Error("Catalogue unavailable");
    entries=(await res.json()).entries;
    for(const topic of [...new Set(entries.map(e=>e.topic))].sort()){
      const option=document.createElement("option");option.value=topic;text(option,topic);ui.topic.append(option);
    }
    renderList();
  }catch(e){text(ui.count,"Unable to load catalogue");text(ui.status,"Open this page using a local web server, not a file:// URL.");}
}
init();
