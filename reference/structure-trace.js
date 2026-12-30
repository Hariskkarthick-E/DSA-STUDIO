// Line probes are tied to these exact saved C++ blocks. Identity uses node
// indices rather than values, so duplicate list and tree values stay distinct.
export const structures={
 'linked-list-input-2':{kind:'list',hash:'92c2bcb6e6bf90fc5480d5c4325d13b49030b4e7441d1f363715defbcc4669af',
 sample:'10 20 30 40',help:'Enter 1–12 integer values without a size prefix.'},
 'dfs-in-post-pre-order-traversal':{kind:'tree',hash:'deb9cc35c67a77d3fe4aa705513f0cba0e037149837e8c898d6afbe2b6fdb411',
 sample:'4 2 6 1 3 5 7',help:'Enter up to 15 nodes in level order. Use N for a missing child.'},
 'graph-traversal-dfs-bfs':{kind:'graph',hash:'ad596b6754802cf41792482d749bd4cd9b8a4be4af781dba74739a50f3aa3ef5',
 sample:'6 5 0 1 0 2 1 3 2 4 3 4',help:'Enter vertex count, edge count, then undirected pairs. Use 1–12 vertices numbered from 0 and up to 24 distinct edges.'}
};
export function structureInput(kind,raw){
 const parts=raw.trim().split(/[\s,]+/);
 const integer=s=>/^[+-]?\d+$/.test(s)&&Math.abs(Number(s))<=9999;
 if(kind==='tree'){
  let slots=1,nodes=0;
  for(const token of parts){
   if(!slots--)throw Error('A node has no remaining parent slot.');
   if(token.toUpperCase()==='N')continue;
   if(!integer(token))throw Error('Use integers from −9999 to 9999 or N.');
   slots+=2;nodes++;
  }
  if(!nodes||nodes>15)throw Error('Use an integer root and at most 15 nodes.');
  return parts.map(s=>s.toUpperCase()).join(' ');
 }
 if(!parts.every(integer))throw Error('Use integers from −9999 to 9999.');
 const values=parts.map(Number);
 if(kind==='list'){
  if(values.length>12)throw Error('Use up to 12 nodes.');
  return values.join(' ');
 }
 const [n,m,...edges]=values;
 if(n<1||n>12||m<0||m>24||edges.length!==2*m)throw Error('Use 1–12 vertices and exactly the specified number of edge pairs (0–24).');
 const seen=new Set();
 for(let i=0;i<edges.length;i+=2){
  const a=edges[i],b=edges[i+1],key=Math.min(a,b)+':'+Math.max(a,b);
  if(a<0||b<0||a>=n||b>=n||a===b||seen.has(key))throw Error('Use distinct edges between different vertices in the range 0 to '+(n-1)+'.');
  seen.add(key);
 }
 return values.join(' ');
}

export function instrumentStructure(kind,code){
 const lines=code.split(/\r?\n/);
 const after=(n,s)=>{lines[n-1]+='\n'+s};
 const prefix=`#include <iostream>
#include <map>
#include <vector>
#include <string>
using namespace std;
map<const void*,int> ids;
int idx(const void* p){return p?ids.at(p):-1;}
void emit(int line,int node,int a=-1,int b=-1){cout<<line<<" "<<node<<" "<<a<<" "<<b<<"\\n";}
`;
 // Only suppress demonstration print statements in the temporary trace copy.
 if(kind==='list'){
  lines.splice(42);
  after(21,'ids[node]=i;emit(21,i,node->value);');
  for(const n of [24,25,27,28])after(n,'emit('+n+',i,idx(head),idx(tail));');
  lines[30]='emit(31,idx(head),idx(head),idx(tail));return head;';
  lines.push('int main(){vector<int> v;int x;while(cin>>x)v.push_back(x);linkedlist_input(v);}');
 }else if(kind==='tree'){
  after(60,'ids[root]=0;emit(60,0,root->value);');
  for(const [n,side] of [[74,'left'],[80,'right']]){
   after(n,`ids.emplace(curr->${side},int(ids.size()));emit(${n},idx(curr->${side}),curr->${side}->value,idx(curr));`);
  }
  for(const n of [23,31,40])lines[n-1]='emit('+n+',idx(root));';
  after(25,'emit(25,idx(root),sum,count);');
  for(const n of [88,90,92])lines[n-1]='';
  lines[93]='emit(94,0,sum,count);';
 }else{
  lines.splice(69);
  after(42,'emit(42,src);');
  lines[46]='emit(47,node);';
  after(51,'emit(51,e,node);');
  lines[54]='emit(55,src);';
  lines[60]='emit(61,src);';
  after(66,'emit(67,src);');
  lines.push(`int main(){int v,m;cin>>v>>m;Graph g(v);emit(73,v);
  for(int i=0;i<m;i++){int a,b;cin>>a>>b;g.edge(a,b);emit(18,a,b);}
  g.helper(v);emit(80,0);}`);
 }
 return prefix+lines.join('\n');
}
export function structureFrames(kind,text){
 const values=[],edges=[],stack=[],queue=[],orders={};
 let head=-1,tail=-1,phase='',sum=0,count=0;
 const frames=text.trim().split(/\r?\n/).map(row=>{
  const fields=row.split(' ').map(Number);
  if(fields.length!==4||!fields.every(Number.isInteger))throw Error('Invalid trace event.');
  const [line,node,a,b]=fields;
  let action,active=node;
  const visit=name=>{phase=name;(orders[name]??=[]).push(node)};
  if(kind==='list'){
   if(line===21)values.push(a);
   else {head=a;tail=b}
   if(line===27)edges.push([tail,node]);
   action=({21:'Allocate node',24:'Set head',25:'Set tail',27:'Link tail → next',28:'Advance tail',31:'Return head'})[line];
  }else if(kind==='tree'){
   if([60,74,80].includes(line)){
    values.push(a);if(b>=0)edges.push([b,node,line===74?'L':'R']);
    action=line===60?'Create root':line===74?'Attach left child':'Attach right child';
   }else if(line===25||line===94){
    sum=a;count=b;action=line===25?'Update sum and count':'Traversals complete';
    if(line===94)active=-1;
   }else{
    visit(({23:'Inorder',31:'Preorder',40:'Postorder'})[line]);action=phase+' · visit '+values[node];
   }
  }else{
   switch(line){
    case 73: for(let i=0;i<node;i++)values.push(i);active=-1;action='Create vertices';break;
    case 18: edges.push([node,a]);action='Connect '+node+' and '+a;break;
    case 61: visit('DFS');stack.push(node);action='DFS · visit '+node;break;
    case 67: stack.pop();action='DFS · return from '+node;break;
    case 42: case 51: phase='BFS';queue.push(node);action='BFS · enqueue '+node;break;
    case 47: queue.shift();visit('BFS');action='BFS · visit '+node;break;
    case 55: action='BFS · component complete';active=-1;break;
    case 80: action='Traversals complete';active=-1;break;
   }
  }
  if(!action)throw Error('Unrecognized trace step.');
  const vars=kind==='tree'?{sum,count}:{};
  return {line,action,active,values:[...values],edges:[...edges],stack:[...stack],queue:[...queue],phase,head,tail,vars,
   orders:Object.fromEntries(Object.entries(orders).map(([name,ids])=>[name,[...ids]]))};
 });
 if(frames.at(-1).line!==({list:31,tree:94,graph:80})[kind])throw Error('Incomplete structure trace.');
 return frames;
}
