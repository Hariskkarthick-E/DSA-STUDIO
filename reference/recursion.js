export const recursion={
 'stair-case-problem-intro':{kind:'recursion',fn:'staircase',limit:9,sample:'5',
  help:'Enter 1–9 steps for basic recursion. Each call returns the number of ways.',
  hash:'bb4467f9865ff30f783b04a9166ed8ba93cfdc016a33f3dd7ff6f9b68f9b8227'},
 'print-all-subsets':{kind:'recursion',fn:'printsubsets',limit:6,sample:'1 2 3',
  help:'Enter 1–6 integers without a size prefix. Each position is included or excluded.',
  hash:'6097e58e09e93e003ac077023457b92d3fac497a771995c9d4f9469b1c020910'},
 'permutations-of-elements':{kind:'recursion',fn:'permutations',limit:4,sample:'1 2 3',
  help:'Enter 1–4 integers without a size prefix. Watch each swap and its reversal.',
  hash:'633bb6856e6e97b343db3a142a6c646e73f0a8697625cf0e9fa48e1d22188ebf'}
};
export function recursionInput(spec,raw){
 const parts=raw.trim().split(/[\s,]+/);
 if(spec.fn==='staircase'){
  if(!/^[1-9]$/.test(raw.trim()))throw Error(spec.help);
 }else if(parts.length>spec.limit||parts.some(x=>!/^[-+]?\d+$/.test(x)||Math.abs(Number(x))>9999)){
  throw Error(spec.help+' Use values from −9999 to 9999.');
 }
 return parts.map(Number).join(' ');
}

// Keep each return expression intact so the compiler chooses the call order.
export function instrumentRecursion({fn},code){
 const lines=code.split(/\r?\n/);
 const after=(n,s)=>{lines[n-1]+='\n'+s};
 if(fn==='staircase'){
  after(12,'cout << 12 << " " << n << endl;');
  for(const n of [13,14,16]){
   lines[n-1]=lines[n-1].replace(/return (.*);/,'return report('+n+',n,$1);');
  }
  return '#include <iostream>\nint report(int line,int n,int value){std::cout<<line<<" "<<n<<" "<<value<<std::endl;return value;}\n'
   +lines.join('\n')+'\nint main(){int n;cin>>n;Staircaseproblem().staircase(n);}';
 }
 const subsets=fn==='printsubsets';
 after(3,`void record(int line,int index,const vector<int>& state,int partner=-1){
  cout<<line<<" "<<index<<" "<<partner;
  for(int value:state)cout<<" "<<value;
  cout<<endl;
 }`);
 if(subsets){
  after(32,'int x;while(cin>>x)arr.push_back(x);record(32,0,arr);');
  for(const n of [5,9,14,17])after(n,'record('+n+',i,ans);');
  after(9,'record(10,i,ans);');
  after(18,'record(20,i,ans);');
 }else{
  after(30,'int x;while(cin>>x)elements.push_back(x);');
  for(const n of [8,10,15,17])after(n,'record('+n+',idx,elements'+(n>=15?',i':'')+');');
  after(10,'record(11,idx,elements);');
  after(18,'record(19,idx,elements);');
 }
 return lines.join('\n');
}

export function recursionFrames({fn},text){
 const stairs=fn==='staircase',subsets=fn==='printsubsets';
 const entry=stairs?12:subsets?5:8;
 const exits=stairs?[13,14,16]:subsets?[10,20]:[11,19];
 const stack=[],results=[],frames=[];
 let input=[],done=false;
 const invalid=()=>{throw Error('Incomplete or invalid recursion trace.')};
 for(const row of text.trim().split(/\r?\n/)){
  const fields=row.split(' ').map(Number);
  if(done||fields.length<2||!fields.every(Number.isInteger))invalid();
  const [line,index,partner,...state]=fields;
  if(subsets&&line===32){input=state;continue}
  const name=fn+'('+index+')';
  let action;
  if(line===entry){
   stack.push({name,index,children:[]});
   action='Call '+name;
  }
  const top=stack.at(-1);
  if(!top||top.index!==index)invalid();
  if(exits.includes(line)){
   stack.pop();
   done=!stack.length;
   if(stairs){
    if(!Number.isInteger(partner))invalid();
    const operands=top.children.sort((a,b)=>b.index-a.index).map(c=>c.value);
    action=(line===16?'':'Base case · ')+name+' returns '+(operands.length?operands.join(' + ')+' = ':'')+partner;
    stack.at(-1)?.children.push({index,value:partner});
   }else action='Return from '+name+' · void';
  }else if(!stairs&&line===(subsets?9:10)){
   results.push(state);
   action='Base case · save ['+state.join(', ')+']';
  }else if(subsets&&(line===14||line===17)){
   action=(line===14?'Include ':'Backtrack · exclude ')+input[index];
  }else if(fn==='permutations'&&(line===15||line===17)){
   action=(line===15?'Swap':'Backtrack · undo swap')+' positions '+index+' and '+partner;
  }else if(line!==entry)invalid();
  frames.push({line,action,done,values:subsets?input:state,path:state,results:results.slice(),
   calls:stack.map(c=>c.name+(c.children.length?' · received '+c.children.map(v=>v.value).join(', '):'')),
   vars:stairs?{n:index,...(line===entry?{}:{returned:partner})}:subsets?{i:index}:{idx:index,...(partner>=0?{i:partner}:{})}});
 }
 if(!done)invalid();
 return frames;
}

export function drawRecursion(parent,{fn},frame,cells){
 const title=document.createElement('p'),stack=document.createElement('div');
 title.textContent='Call stack · '+frame.calls.length+' active · newest first';
 stack.className='trace-cells call-stack';
 parent.append(title,stack);
 if(!frame.calls.length)stack.textContent='Complete';
 frame.calls.slice().reverse().forEach((name,i)=>{
  const el=document.createElement('div');
  el.textContent=name;
  if(i===0)el.className='marked';
  stack.append(el);
 });
 if(fn==='staircase')return;
 const subsets=fn==='printsubsets';
 cells(parent,subsets?'arr':'elements',frame.values,Object.entries(frame.vars));
 if(subsets)cells(parent,'ans · current subset',frame.path);
 const heading=document.createElement('p'),items=document.createElement('div');
 heading.textContent=(subsets?'Subsets':'Permutations')+' saved · '+frame.results.length;
 items.className='trace-cells saved-answers';
 for(const values of frame.results){
  const item=document.createElement('div');
  item.textContent='['+values.join(', ')+']';items.append(item);
 }
 parent.append(heading,items);
 items.scrollTop=items.scrollHeight;
}
