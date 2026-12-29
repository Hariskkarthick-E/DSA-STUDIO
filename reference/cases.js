export function normalizeOutput(text){
  return text.replace(/\r\n/g,'\n').replace(/\n$/,'');
}

// Only the user's expected stdout determines the comparison.
export async function checkCases(cases, invoke, stopped, report){
  const results=[];
  for(const [index,item] of cases.entries()){
    if(stopped())break;
    const result=await invoke(item.input);
    const pass=result.status==='completed' &&
      normalizeOutput(result.stdout)===normalizeOutput(item.expected);
    results.push({index,pass,result,expected:item.expected});
    report(results);
    if(['cancelled','compile_error','compiler_missing','infrastructure_error'].includes(result.status))break;
  }
  return results;
}

export function mountCases(panel,key,start,judge){
  const list=panel.querySelector('.case-list');
  const warning=panel.querySelector('.save-status');
  let items=[];
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(saved))items=saved.filter(x=>typeof x?.input==='string'&&typeof x.expected==='string');
  }catch{warning.textContent='Unable to read saved cases.'}
  function save(){
    try{localStorage.setItem(key,JSON.stringify(items));warning.textContent=''}
    catch{warning.textContent='Storage unavailable. Changes last only while this page stays open.'}
  }
  function draw(){
    list.replaceChildren();
    items.forEach((item,i)=>{
      const row=document.createElement('div');
      row.className='case-row';
      row.innerHTML='<div class="case-heading"><strong>Case '+(i+1)+'</strong><button type="button">Remove</button></div><div class="two"><label>Input<textarea class="io" spellcheck="false"></textarea></label><label>Expected stdout<textarea class="io" spellcheck="false"></textarea></label></div>';
      row.querySelector('button').onclick=()=>{items.splice(i,1);save();draw()};
      row.querySelectorAll('textarea').forEach((box,j)=>{
        const field=j?'expected':'input';
        box.value=item[field];
        box.oninput=()=>{item[field]=box.value;save()};
      });
      list.append(row);
    });
    panel.querySelector('.test-all').disabled=!items.length;
    if(custom)custom.disabled=!items.length;
  }
  const read=()=>items.map(item=>({...item}));
  const custom=judge?document.createElement('button'):null;
  if(custom){
    custom.textContent='Judge my cases';
    custom.onclick=()=>judge(read());
    const run=panel.querySelector('.test-all');
    run.textContent='Run as full program';
    run.before(custom);
  }
  function add(item){
    items.push({...item});
    save();draw();panel.open=true;
    list.lastElementChild.querySelectorAll('textarea')[1].focus();
  }
  panel.querySelector('.add-case').onclick=()=>add({input:document.getElementById('in').value,expected:''});
  panel.querySelector('.test-all').onclick=()=>start(read());
  draw();
  return {read,add};
}
