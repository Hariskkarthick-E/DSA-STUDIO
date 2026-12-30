// Use the completed structure for coordinates so existing nodes stay put.
function layout(kind,last){
 const n=last.values.length,points=[];
 if(kind==='list')return {width:n*90,height:118,points:last.values.map((_,i)=>[45+i*90,59])};
 if(kind==='graph'){
  const radius=n===1?0:Math.max(72,n*11),size=2*radius+76;
  for(let i=0;i<n;i++){
   const angle=2*Math.PI*i/n-Math.PI/2;
   points.push([size/2+radius*Math.cos(angle),size/2+radius*Math.sin(angle)]);
  }
  return {width:size,height:size,points};
 }
 const children=last.values.map(()=>({}));
 for(const [from,to,side] of last.edges)children[from][side]=to;
 let rank=0,depth=0;
 function place(i,d){
  if(i===undefined)return;
  place(children[i].L,d+1);
  points[i]=[36+rank++*42,36+d*82];depth=Math.max(depth,d);
  place(children[i].R,d+1);
 }
 place(0,0);
 return {width:72+42*(n-1),height:72+82*depth,points};
}

export function drawStructure(parent,kind,f,last){
 const {width,height,points}=layout(kind,last);
 const panel=document.createElement('div');
 panel.className='node-map';panel.tabIndex=0;parent.append(panel);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.style.width=width+'px';svg.style.height=height+'px';
 svg.setAttribute('role','img');svg.setAttribute('aria-label',f.action+' · '+f.values.length+' nodes');
 panel.append(svg);
 function add(tag,attrs,label){
  const el=document.createElementNS(svg.namespaceURI,tag);
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
  if(label!==undefined)el.textContent=label;
  svg.append(el);
 }
 const label=(x,y,value,color='var(--m)')=>add('text',{x,y,fill:color,'text-anchor':'middle',dy:4},value);
 for(const [from,to,side] of f.edges){
  const [x,y]=points[from],[u,v]=points[to];
  const stroke=to===f.active||from===f.active?'var(--a)':'var(--m)';
  add('line',{x1:x,y1:y,x2:u,y2:v,stroke,'stroke-width':2});
  if(kind==='list')add('polygon',{points:[u-26,y,u-35,y-6,u-35,y+6].join(' '),fill:stroke});
  if(side)label((x+u)/2+(side==='L'?-13:13),(y+v)/2,side);
 }
 const visited=f.orders[f.phase]||[];
 f.values.forEach((value,i)=>{
  const [x,y]=points[i],active=i===f.active;
  const stroke=active?'var(--a)':visited.includes(i)?'var(--k)':'var(--m)';
  add('circle',{cx:x,cy:y,r:25,stroke,'stroke-width':active?3:2,fill:active?'var(--a)':'var(--w)'});
  label(x,y,value,active?'var(--on)':'var(--t)');
  if(kind==='list'){
   if(f.head===i)label(x,18,'head','var(--k)');
   if(f.tail===i)label(x,100,'tail','var(--o)');
  }
  if(f.queue.includes(i))add('circle',{cx:x+18,cy:y-18,r:5,fill:'var(--o)'});
 });
 const focus=points[f.active]||points[0];
 panel.scrollLeft=focus[0]-panel.clientWidth/2;
 panel.scrollTop=focus[1]-panel.clientHeight/2;
 function row(name,text){
  const p=document.createElement('p'),key=document.createElement('b');
  key.textContent=name+'  ';p.append(key,text);parent.append(p);
 }
 if(kind==='list'){
  const pointer=i=>i<0?'null':'#'+i;
  row('Pointers','head → '+pointer(f.head)+' · tail → '+pointer(f.tail)+' (zero-based)');
 }else{
  const sequence=ids=>ids.map(i=>f.values[i]).join(' → ')||'Empty';
  if(kind==='graph'){
   row('DFS stack · top at right',sequence(f.stack));
   row('BFS queue · front at left',sequence(f.queue));
  }
  for(const [name,ids] of Object.entries(f.orders))row(name,sequence(ids));
 }
}
