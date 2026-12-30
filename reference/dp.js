export const paths={
 kind:'dp',sample:'3 4',help:'Enter rows and columns, each from 1 to 8. Highlighted cells show the current write and its inputs.',
 hash:'6f915331b7fdf6dc6252242795f3ca86b95a287d8a02c01865b08e97e2547312',
 modes:{table:'2D table',rolling:'Rolling array'}
};
export function dimensions(raw){
 const parts=raw.trim().split(/[\s,]+/);
 if(parts.length!==2||parts.some(v=>!(/^[1-8]$/).test(v)))throw Error(paths.help);
 return parts.join(' ');
}

export function instrumentDP(code,mode){
 const lines=code.split(/\r?\n/);
 const after=(line,event)=>{lines[line-1]+='\n'+event};
 if(mode==='memo'){
  after(22,'cout<<22<<" "<<n<<" "<<0<<endl;');
  after(31,'cout<<31<<" "<<n<<" "<<mp[n]<<endl;');
  for(const line of [24,27,28,32]){
   lines[line-1]=lines[line-1].replace(/return (.*);/,'return report('+line+',n,$1);');
  }
  return '#include <iostream>\nint report(int line,int n,int value){std::cout<<line<<" "<<n<<" "<<value<<std::endl;return value;}\n'
   +lines.join('\n')+'\nint main(){int n;cin>>n;Staircaseproblem().stairmemo(n);}';
 }
 // Both reference methods have the same signature. Keep just the selected
 // definition and preserve original line numbers in the recorded events.
 const rolling=mode==='rolling';
 lines.fill('',rolling?22:9,rolling?40:20);
 const emit=(line,r,c,value)=>'cout<<'+line+'<<" "<<'+r+'<<" "<<'+c+'<<" "<<'+value+'<<endl;';
 if(rolling){
  after(11,emit(11,'m','n','arr[0]'));
  after(15,emit(15,'i','j','arr[j]'));
 }else{
  after(24,emit(24,'m','n','arr[0][0]'));
  after(27,emit(27,'i',0,'arr[i][0]'));
  after(31,emit(31,0,'i','arr[0][i]'));
  after(36,emit(36,'i','j','arr[i][j]'));
 }
 return lines.join('\n')+'\nint main(){int m,n;cin>>m>>n;int answer=UniquePath().uniquepath(m,n);'
  +emit(rolling?19:39,'(m-1)','(n-1)','answer')+'}';
}

function invalid(){throw Error('Invalid or incomplete DP trace.')}
export function dpFrames(text,mode){
 const memo=mode==='memo',rolling=mode==='rolling';
 const frames=[],calls=[],cache={};
 let hits=0,grid=[],rows,cols,done=false;
 for(const row of text.trim().split(/\r?\n/)){
  const fields=row.split(' ').map(Number);
  if(done||fields.length!==(memo?3:4)||!fields.every(Number.isInteger))invalid();
  const [line,i,j,value]=fields;
  if(memo){
   const n=i,result=j;
   if(line===22)calls.push(n);
   if(calls.at(-1)!==n||n<1||n>9)invalid();
   const action=({
    22:'Call stairmemo('+n+')',24:'Cache hit · mp['+n+'] = '+result,
    27:'Base case · return 1',28:'Base case · return 2',
    31:'Store mp['+n+'] = '+result,32:'Return '+result+' from stairmemo('+n+')'
   })[line];
   if(!action)invalid();
   if(line===31)cache[n]=result;
   if(line===24){if(cache[n]!==result)invalid();hits++}
   if(line!==22&&line!==31)calls.pop();
   done=!calls.length;
   frames.push({line,action,cache:{...cache},calls:calls.slice(),vars:{n,hits,...(done?{result}:{})}});
   continue;
  }
  if(!frames.length){
   if(line!==(rolling?11:24)||i<1||i>8||j<1||j>8)invalid();
   rows=i;cols=j;
   grid=Array.from({length:rolling?1:rows},()=>Array(cols).fill(value));
   frames.push({line,action:rolling?'Initialize the first row to 1':'Initialize the table to 0',grid,vars:{rows,cols},reads:[]});
   continue;
  }
  if(i<0||i>=rows||j<0||j>=cols)invalid();
  const r=rolling?0:i,active=r*cols+j,reads=[];
  let action;
  if(line===(rolling?19:39)){
   if(i!==rows-1||j!==cols-1||grid[r][j]!==value)invalid();
   done=true;action='Unique paths · '+value;
  }else{
   if(line===(rolling?15:36)){
    if(!i||!j)invalid();
    reads.push(active-1);
    if(!rolling)reads.push(active-cols);
    action='Above '+grid[rolling?0:i-1][j]+' + left '+grid[r][j-1]+' = '+value;
   }else if(!rolling&&(line===27||line===31))action='Set boundary ['+i+', '+j+'] to 1';
   else invalid();
   grid=grid.map(row=>row.slice());
   grid[r][j]=value;
  }
  frames.push({line,action,grid,active,reads,vars:done?{result:value}:{row:i,column:j}});
 }
 if(!done)invalid();
 return frames;
}

export function drawDP(parent,f,mode){
 const label=document.createElement('p');
 if(mode==='memo'){
  label.textContent='Call stack · '+(f.calls.join(' → ')||'Complete');
  parent.append(label);
  const keys=Object.keys(f.cache);
  const group=document.createElement('div');group.className='trace-cells';
  const heading=document.createElement('p');heading.textContent='Memo cache · mp';
  parent.append(heading,group);
  if(!keys.length)group.textContent='Empty';
  for(const key of keys){
   const item=document.createElement('div');
   item.textContent='mp['+key+'] = '+f.cache[key];
   if(Number(key)===f.vars.n)item.className='marked';
   group.append(item);
  }
  return;
 }
 label.textContent=mode==='rolling'?'Rolling array · the old value supplies the cell above':'2D table · outlined cells supply the sum';
 const grid=document.createElement('div');
 grid.className='dp-grid';grid.style.gridTemplateColumns='repeat('+f.grid[0].length+', minmax(46px,1fr))';
 parent.append(label,grid);
 f.grid.flat().forEach((value,index)=>{
  const item=document.createElement('div');
  item.textContent=value;
  if(index===f.active)item.className='current-write';
  else if(f.reads.includes(index))item.className='dependency';
  grid.append(item);
 });
 const current=grid.querySelector('.current-write');
 if(current)grid.scrollLeft=current.offsetLeft-grid.clientWidth/2;
}
