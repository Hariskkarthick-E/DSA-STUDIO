import {paths,dimensions,instrumentDP,dpFrames} from './dp.js';
import {recursion,recursionInput,instrumentRecursion,recursionFrames} from './recursion.js';
import {structures,structureInput,instrumentStructure,structureFrames} from './structure-trace.js';
// Probes are bound to specific lines in verified reference blocks. Only the
// native compiler executes algorithms. User inputs are passed through stdin.
const preamble=`#include <iostream>
#include <algorithm>
#include <stack>
#include <vector>
using namespace std;
vector<int> readValues(){
 vector<int> values; int x;
 while(cin>>x) values.push_back(x);
 return values;
}
vector<int> stackValues(stack<int> s){
 vector<int> values;
 while(!s.empty()){values.push_back(s.top());s.pop();}
 reverse(values.begin(),values.end());return values;
}
void snapshot(int line,const vector<int>& values,initializer_list<int> vars,
              const vector<int>& answer={},const vector<int>& indices={}){
 cout<<line;
 for(auto x:values)cout<<" "<<x;
 cout<<"|";for(int x:vars)cout<<" "<<x;
 cout<<"|";for(int x:answer)cout<<" "<<x;
 cout<<"|";for(int x:indices)cout<<" "<<x;
 cout<<"\\n";
}
`;
const step=(line,action,names='',before=false)=>({line,action,names:names?names.split(' '):[],before});
const sortSample='8 5 5 9 2 7';
export const traces=new Map(Object.entries({
 ...structures,
 ...recursion,
 'pattern-ii-unique-path':paths,
 'stair-case-problem-intro':{...recursion['stair-case-problem-intro'],modes:{basic:'Basic recursion',memo:'Memoization'}},
 'kadanes-algorithm':{
  hash:'da079f7efe734b02ebced2e3d655af958f3fd50bb2fa13e3fb3115e715a31dc8',
  sample:'-2 -3 4 -1 -2 1 5 -3',output:'maxsum',
  steps:[step(9,'Start with an empty subarray','currentsum maxsum'),
   step(11,'Add arr[i] to currentsum','i currentsum maxsum'),
   step(12,'Keep the larger sum','i currentsum maxsum'),
   step(13,'Check whether currentsum is negative','i currentsum maxsum',true),
   step(14,'Reset the negative sum to zero','i currentsum maxsum'),
   step(17,'Maximum subarray sum','currentsum maxsum',true)]
 },
 gcd:{
  hash:'bea7dc4ca380594107fb3607b9fcd68b36c51dcbf7d9a82cd175dffef8f331c2',
  sample:'48 18',call:'gcd(v[0],v[1]);',output:'a',
  steps:[step(4,'Check the divisor','a b',true),step(6,'Save the old divisor','a b temp'),step(7,'Take the remainder','a b temp'),step(8,'Move the saved divisor into a','a b temp'),step(11,'Greatest common divisor','a b',true)]
 },
 'insertion-sort':{
  hash:'6b7945f4ae6d62430f0fbcf510d4b379c3ee2776a04c91fb6bb3c386a67cb1da',
  sample:sortSample,call:'insertion_sort(v);',
  steps:[step(15,'Start with the first element in order','',true),step(17,'Hold the value to insert','i j current_value'),step(19,'Shift a larger value right','i j current_value'),step(20,'Move left','i j current_value'),step(22,'Insert the held value at j + 1','i j current_value'),step(24,'Sorted array','',true)]
 },
 'selection-sort':{
  hash:'5ca26d0eec4d8e4817577dfb08a9e3d4a9e8a897ceef7e9ba475eff16c392721',
  sample:sortSample,call:'selection_sort(v);',
  steps:[step(11,'Start selection sort','',true),step(12,'Start with i as the minimum index','i min'),step(16,'Compare arr[j] with arr[min]','i j min',true),step(18,'Record the smaller value’s index','i j min'),step(25,'Swap the minimum into position i','i min'),step(28,'Sorted array','',true)]
 },
 'quick-sort':{
  hash:'98ccc3ce09f6947023731d42bee73cfa10eda25ea3270c217ecf5131c1b95a7e',
  sample:sortSample,call:'quick_sort(v,0,int(v.size())-1);snapshot(30,v,{});',
  steps:[step(24,'Check the active range','left right',true),step(7,'Choose the last value as pivot','left right pivot i'),step(11,'Compare arr[j] with the pivot','left right pivot i j',true),step(13,'Move the smaller value to the left','left right pivot i j'),step(18,'Place the pivot at i + 1','left right pivot i'),step(26,'Partition complete','left right pi'),step(28,'Recurse on the left','left right pi',true),step(29,'Recurse on the right','left right pi',true),step(30,'Sorted array')]
 },
 'next-greatest-temperature':{
  hash:'c11d131ec2ed1207a21e9789e4cd3b83cec813ab4b7593bfd6b2bbe3eb67df07',
  sample:'73 74 75 71 69 72 76 73',call:'dailyTemperatures(v);',stack:true,
  steps:[step(9,'Scan from right to left','',true),step(11,'Check the stack against today’s temperature','i',true),step(12,'Discard a day that is no warmer','i'),step(16,'Record days until a warmer temperature','i'),step(19,'Push today’s index','i'),step(22,'Days until a warmer temperature','',true)]
 }
}));

export function traceInput(id,raw){
 if(traces.get(id)===paths)return dimensions(raw);
 if(recursion[id])return recursionInput(recursion[id],raw);
 if(structures[id])return structureInput(structures[id].kind,raw);
 const parts=raw.trim().split(/[\s,]+/);
 if(!raw.trim()||parts.length>20||parts.some(x=>!/^[-+]?\d+$/.test(x)||Math.abs(Number(x))>1000000))
  throw Error('Enter 1–20 integers between −1,000,000 and 1,000,000.');
 const values=parts.map(Number);
 if(id==='gcd'&&(values.length!==2||values.some(n=>n<0)))throw Error('Enter two nonnegative integers.');
 return values.join(' ');
}
export function instrument(id,block,mode){
 const spec=traces.get(id);
 if(!spec||spec.hash!==block.sha256)throw Error('The reference changed. Its trace needs updating.');
 if(spec.kind==='dp'||(mode==='memo'&&spec.fn==='staircase'))return instrumentDP(block.code,mode);
 if(spec.kind==='recursion')return instrumentRecursion(spec,block.code);
 if(spec.kind)return instrumentStructure(spec.kind,block.code);
 const lines=block.code.replace(/\r\n/g,'\n').split('\n');
 if(id==='kadanes-algorithm')lines[6]='    vector<int> arr=readValues();';
 for(const {line,names,before} of spec.steps){
  if(id==='quick-sort'&&line===30)continue;
  const values=id==='gcd'?'{a,b}':'arr';
  const probe='snapshot('+line+','+values+',{'+names.join(',')+'}'+(spec.stack?',ans,stackValues(st)':'')+');';
  const src=lines[line-1];
  lines[line-1]=before?probe+'\n'+src:src+'\n'+probe;
 }
 const body=lines.join('\n').replace(/^#include "(selection|insertion)-sort.h"/gm,'');
 return preamble+body+(spec.call?'\nint main(){auto v=readValues();'+spec.call+'}\n':'');
}
export function decodeTrace(id,text,mode){
 const spec=traces.get(id);
 if(spec.kind==='dp'||(mode==='memo'&&spec.fn==='staircase'))return dpFrames(text,mode);
 if(spec.kind==='recursion')return recursionFrames(spec,text);
 if(spec.kind)return structureFrames(spec.kind,text);
 const numbers=s=>s.trim()?s.trim().split(/\s+/).map(Number):[];
 const frames=text.trim().split(/\r?\n/).map(row=>{
  const parts=row.split('|').map(numbers);
  const [values,vars,answer,stack]=parts,line=values.shift();
  const probe=spec.steps.find(p=>p.line===line);
  if(parts.length!==4||!probe||vars.length!==probe.names.length||!values.length||!parts.flat().every(Number.isSafeInteger))throw Error('Invalid trace data.');
  return {line,action:probe.action,values,answer,stack,vars:Object.fromEntries(probe.names.map((key,i)=>[key,vars[i]]))};
 });
 if(frames.at(-1).line!==spec.steps.at(-1).line)throw Error('The trace ended early.');
 return frames;
}
