import {remaining} from "./problem-cases.js";
// Only fixed adapters supply C++ scaffolding. Case data always travels over stdin.
const scalar='int n; if(!(cin>>n)) return 2;';
const pair='int a,b; if(!(cin>>a>>b)) return 2;';
const vector=scalar+' if(n<0 || n>100000) return 2; vector<int> v(n); for(auto& x:v) if(!(cin>>x)) return 2;';
const list='count followed by the integers';
const printVector='for(size_t i=0;i<answer.size();++i){if(i) cout<<" "; cout<<answer[i];}';
function profile(call,read,format,tests,body='cout << '+call+';'){
 return {call,format,body:read+'\n'+body,cases:tests.map(([input,expected])=>({input:String(input),expected:String(expected)}))};
}
function program(format,tests){
 return {...profile('Full program', '',format,tests,''),program:true};
}
const sortTests=[['5 4 -3 0 4 1','-3 0 1 4 4'],['1 5','5'],['4 4 3 2 1','1 2 3 4'],['4 -2 0 0 5','-2 0 0 5']];
function sorting(name){
 const call=name+'(v)';
 return profile(call,vector+' if(!n) return 2;',list+' (nonempty, omit the local .h include)',sortTests,'auto answer='+call+'; '+printVector);
}
// Sort rows, preserving both the elements within each row and duplicate rows.
function rows(call,tests,limit,prepare=''){
 return profile(call,vector+' if(n>'+limit+') return 2; vector<vector<int>> rows; vector<int> path; '+prepare,
  list+' (at most '+limit+'). Results are sorted lexicographically, one bracketed row per line',tests,
  call+`; sort(rows.begin(),rows.end());
  for(auto& answer:rows){ cout<<"["; ${printVector} cout<<"]"<<endl; }`);
}
const grid='int m,n; if(!(cin>>m>>n)||m<1||n<1||m>1000||n>1000) return 2; vector<vector<int>> grid(m,vector<int>(n)); for(auto& row:grid) for(auto& x:row) if(!(cin>>x)||(x!=0&&x!=1)) return 2;';
const edgeFormat='vertex count, edge count, then zero-based endpoint pairs';
const graphHeader=`
#include <list>
#include <queue>
struct Graph {
 int v;
 list<int>* l;
 explicit Graph(int n):v(n),l(new list<int>[n]){}
 ~Graph(){delete[] l;}
};`;
function graph(call,directed,tests,body,description=''){
 const read=`int n,m; if(!(cin>>n>>m)||n<1||n>10000||m<0||m>100000)return 2;
 Graph dataGraph(n); Graph* g=&dataGraph;
 vector<pair<int,int>> edges;
 for(int i=0;i<m;i++){
  int a,b; if(!(cin>>a>>b)||a<0||b<0||a>=n||b>=n)return 2;
  edges.emplace_back(a,b); g->l[a].push_back(b);
  ${directed?'':'g->l[b].push_back(a);'}
 }`;
 return {...profile(call,read,edgeFormat+' ('+(directed?'directed':'undirected')+'). Graph with v and list<int>* l is supplied. '+description,tests,body),header:graphHeader};
}
const cycles=[['1 0',0],['4 3 0 1 1 2 1 3',0],['3 3 0 1 1 2 2 0',1],['5 3 2 3 3 4 4 2',1]];
const dags=[['1 0','VALID'],['4 4 0 1 0 2 1 3 2 3','VALID'],['5 2 3 1 2 4','VALID'],['4 3 3 2 2 1 1 0','VALID']];
const validateOrder=`
 vector<int> pos(n,-1);
 bool valid=order.size()==size_t(n);
 for(int i=0;valid&&i<n;i++){
  int x=order[i]; if(x<0||x>=n||pos[x]!=-1)valid=false;
  else pos[x]=i;
 }
 for(auto e:edges)if(pos[e.first]>=pos[e.second])valid=false;
 cout<<(valid?"VALID":"INVALID");`;
const dagNote='Use acyclic inputs. Expected VALID for any correct topological order.';
const levelOrder='level-order values with N for missing children, starting with an integer root';
const treeRead=`int value; if(!(cin>>value)) return 2;
 TreeNode* root=new TreeNode(value); queue<TreeNode*> pending; pending.push(root);
 while(!pending.empty()){
  auto node=pending.front(); pending.pop();
  for(auto slot:{&node->left,&node->right}){
   string token; if(!(cin>>token)) break;
   if(token=="N")continue;
   int x; istringstream parse(token); char extra;
   if(!(parse>>x)||parse>>extra)return 2;
   *slot=new TreeNode(x);pending.push(*slot);
  }
 }`;
export const structures={
 'rotate-circular-ll':program('positive size, names, command count, then CALL or ROTATE k',[
 ['3 A B C 3 CALL ROTATE 1 CALL','Called:A C \nCurrent:A'],['1 X 2 CALL CALL','Called:X X \nCurrent:X'],['4 A B C D 1 ROTATE 6','Called:\nCurrent:C']]),
 'split-circular-ll-into-two-circular-ll-from-mid':program('size (at least 2), then values',[
 ['2 4 8','First Half:4 \nSecond Half:8 \nBoth Circular: Yes'],['5 1 2 3 4 5','First Half:1 2 3 \nSecond Half:4 5 \nBoth Circular: Yes'],['4 7 7 2 1','First Half:7 7 \nSecond Half:2 1 \nBoth Circular: Yes']]),
 'linked-list-input':program('one or more integers until EOF, without a count',[
 ['7','7 '],['1 2 3','1 2 3 '],['-2 0 -2 4','-2 0 -2 4 ']]),
 'linked-list-input-2':profile('linkedlist_input(v)',vector,list+' (include ListNode)',[
 ['0','EMPTY'],['1 42','42'],['4 3 1 1 -5','3 1 1 -5'],['3 0 2 0','0 2 0']],
 `auto node=linkedlist_input(v); if(!node) cout<<"EMPTY";
 for(int i=0;node;i++){if(i>=n){cout<<" EXTRA";break;} if(i)cout<<" ";cout<<node->value;node=node->next;}`),
 'dfs-in-post-pre-order-traversal':program(levelOrder,[
 ['5','5 \n5 \n5 \nsum : 5 count1'],['1 2 3','2 1 3 \n1 2 3 \n2 3 1 \nsum : 6 count3'],['4 N 6 5','4 5 6 \n4 6 5 \n5 6 4 \nsum : 15 count3']]),
 'boundary-traversal':{...profile('root->boundarydriver(root)',treeRead,levelOrder+' (include the TreeNode class)',[
 ['9','9'],['1 2 3 4 5 6 7','1 2 4 5 6 7 3'],['1 N 2 N 3','1 3 2'],['8 4 N 2 N 1','8 4 2 1']],
 'auto answer=root->boundarydriver(root); '+printVector),header:'#include <queue>\n#include <sstream>'},
 'tree-input-technique':profile('preorder_print(treecreation(v))',vector,list+' in complete-tree level order (include TreeNode)',[
 ['1 5','5 '],['6 1 2 3 4 5 6','1 2 4 5 3 6 '],['4 8 4 9 2','8 4 2 9 ']],'preorder_print(treecreation(v));'),
 'input-graph-undirected-degree-max-degree-edges-vertex':program(edgeFormat,[
 ['1 0','Vertices: 1\nEdges: 0\nDegrees: 0\nMax Degree: 0'],['4 3 0 1 0 2 0 3','Vertices: 4\nEdges: 3\nDegrees: 3 1 1 1\nMax Degree: 3'],['5 2 1 2 2 3','Vertices: 5\nEdges: 2\nDegrees: 0 1 2 1 0\nMax Degree: 2']]),
 'cycle-detection-dfs':graph('cycliccheck(g,vis,-1,i)',false,cycles,
 'vector<bool> vis(n); bool found=false; for(int i=0;i<n&&!found;i++)if(!vis[i])found=cycliccheck(g,vis,-1,i); cout<<found;'),
 'cycle-detection-bfs':graph('bfs_helper(g)',false,cycles,'bfs_helper(g);'),
 'cycle-detection-directed-dfs':graph('dfshelper(g)',true,[
 ['1 0','no cycle'],['3 3 0 1 1 2 0 2','no cycle'],['3 3 0 1 1 2 2 0','cycle present'],['4 2 1 2 2 1','cycle present']],'dfshelper(g);'),
 'topological-sort-dfs':graph('topologicaldfs(g,vis,i,s)',true,dags,
 'vector<bool> vis(n); stack<int> s; for(int i=0;i<n;i++)if(!vis[i])topologicaldfs(g,vis,i,s); vector<int> order; while(!s.empty()){order.push_back(s.top());s.pop();}'+validateOrder,dagNote),
 'topological-sort-bfs-kahn-algorithm':graph('topologicalsort(g,result)',true,dags,
 'vector<int> result;auto order=topologicalsort(g,result);'+validateOrder,dagNote)
};

export const profiles=new Map(Object.entries({
 ...structures,
 ...remaining({profile,program,vector,pair,list,printVector,treeRead,levelOrder,cycles}),
 'selection-sort':sorting('selection_sort'),
 'insertion-sort':sorting('insertion_sort'),
 'merge-sort':profile('merge_sort(v,0,n-1)',vector,list+' (include the merge helper)',sortTests,'merge_sort(v,0,n-1); auto& answer=v; '+printVector),
 'pattern-ii-unique-path-ii':profile('Uniquewithobstacles().unique_path(grid)',grid,'rows, columns, then cells in row order (1 blocks a cell)',[
 ['3 3 0 0 0 0 1 0 0 0 0',2],['1 1 1',0],['2 3 0 0 0 0 0 0',3],['2 2 0 0 0 1',0],['1 1 0',1]]),
 'print-all-subsets':rows('printsubsets(rows,path,v,0)',[['0','[]'],['2 1 2','[]\n[1]\n[1 2]\n[2]'],['2 3 -1','[]\n[-1]\n[3]\n[3 -1]']],10),
 'print-all-subsets-duplicates-version':rows('subset(v,path,rows,0)',[['0','[]'],['2 5 5','[]\n[5]\n[5 5]'],['3 2 1 2','[]\n[1]\n[1 2]\n[1 2 2]\n[2]\n[2 2]']],10,'sort(v.begin(),v.end());'),
 'permutations-of-elements':rows('permutations(v,0,rows)',[['1 7','[7]'],['2 2 1','[1 2]\n[2 1]'],['3 1 2 3','[1 2 3]\n[1 3 2]\n[2 1 3]\n[2 3 1]\n[3 1 2]\n[3 2 1]']],7),
 'rat-in-a-maze':profile('ratmaze(mat,0,0,ans,"",vis)',scalar+' if(n<2||n>4)return 2; vector<vector<int>> mat(n,vector<int>(n)),vis=mat; vector<string> ans; for(auto& row:mat) for(auto& x:row) if(!(cin>>x)||(x!=0&&x!=1))return 2;',
 'size (2–4), then square grid (1 open). Paths are sorted with spaces, or NONE',[
 ['2 1 1 1 1','DR RD'],['2 1 0 0 1','NONE'],['3 1 0 0 1 1 0 0 1 1','DRDR']],
 'ratmaze(mat,0,0,ans,"",vis); sort(ans.begin(),ans.end()); if(ans.empty())cout<<"NONE"; auto& answer=ans; '+printVector),
 'prefix-sum-subarray-sum-equal-to-k':program(list+' and target k',[['3 1 1 1 2',2],['3 1 -1 0 0',3],['4 0 0 0 0 0',10],['2 3 7 6',0]]),
 'max-k-window-subarray-deque':program('count, window size, then integers',[['8 3 1 3 -1 -3 5 3 6 7','3 3 5 5 6 7 '],['3 1 -1 0 2','-1 0 2 '],['3 3 3 3 2','3 ']]),
 'pallindrome-check':program('one word',[['level','Palindrome:1\nMismatched Pairs: 0'],['abcd','Palindrome:0\nMismatched Pairs: 2'],['abca','Palindrome:0\nMismatched Pairs: 1']]),
 'binary-to-decimel':program('binary digits as an integer',[[0,0],[1010,10],[11111,31]]),
 'decimel-to-binary':program('a nonnegative integer',[[0,'0'],[1,'1'],[10,'1010'],[16,'10000']]),
 'find-divisors':program('a positive integer',[[1,'1 '],[12,'1 2 3 4 6 12 '],[25,'1 5 25 ']]),
 'number-to-digits':program('a positive integer',[[7,'7 '],[102,'1 0 2 '],[5000,'5 0 0 0 ']]),
 'reverse-digits-of-numbers-using-loops':program('a nonnegative integer',[[0,'reversed number :0 '],[120,'reversed number :21 '],[1234,'reversed number :4321 ']]),
 'string-to-word-from-loop':program('one line of words',[['hello world','[hello][world]'],['DSA','[DSA]'],['one two three','[one][two][three]']]),
 'string-to-number-ascii':program('decimal digits',[['00042',42],['0',0],['123456',123456]]),
 'hybrid-string-ii-time-12-30pm':program('HH:MMAM or HH:MMPM',[['12:30PM','hours :12\nminutes :30\nAM/PM :PM'],['01:05AM','hours :1\nminutes :5\nAM/PM :AM'],['09:00PM','hours :9\nminutes :0\nAM/PM :PM']]),

 'simpler-optimised-prefix-sum-to-target-k':profile('Solution().subarraySum(v,k)',vector+' int k; if(!(cin>>k)) return 2;',list+' and target k',[
 ['3 1 1 1 2',2],['3 1 -1 0 0',3],['4 0 0 0 0 0',10],['2 3 7 6',0]]),
 'next-greatest-temperature':profile('dailyTemperatures(v)',vector,list,[
 ['8 73 74 75 71 69 72 76 73','1 1 4 2 1 1 0 0'],['3 40 40 30','0 0 0'],['1 80','0']],
 'auto answer=dailyTemperatures(v); '+printVector),
 'quick-sort':profile('quick_sort(v,0,n-1)',vector,list,[
 ['5 4 -3 0 4 1','-3 0 1 4 4'],['1 5','5'],['4 4 3 2 1','1 2 3 4']],
 'quick_sort(v,0,n-1); auto& answer=v; '+printVector),
 'sieve-of-erastothenes':profile('countPrimes(n)',scalar,'n (inclusive)',[[0,0],[2,1],[10,4],[29,10]]),
 'prime-numbers':profile('isPrime(n)',scalar,'n (output 1 or 0)',[[-3,0],[1,0],[2,1],[49,0],[97,1]]),
 'gcd':profile('gcd(a,b)',pair,'a b',[['48 18',6],['0 9',9],['17 13',1],['8 8',8]]),
 'factorial':profile('factorial(n)',scalar,'n from 0 to 20',[[0,1],[1,1],[5,120],[13,6227020800]]),
 'combination-ncr':profile('nCr(a,b)',pair,'n r',[['5 2',10],['6 0',1],['3 5',0],['10 8',45]]),
 'fast-power-base-exp-mod':profile('fastPower(base,exp,mod)','long long base,exp,mod; if(!(cin>>base>>exp>>mod)||mod<=0||exp<0) return 2;','base exponent modulus',[['2 10 1000',24],['3 0 7',1],['10 3 5',0]]),
 'stair-case-problem-intro':profile('Staircaseproblem().stairmemo(n)',scalar,'positive n',[[1,1],[2,2],[5,8],[10,89]]),
 'tribonacci-sequence-basic':profile('Tribonacci().tribonacci(n)',scalar,'nonnegative n',[[0,0],[2,1],[3,2],[5,7]]),
 'pattern-1-house-robbery':profile('HouseRobbery().houserobbery(v)',vector,list,[['0',0],['1 9',9],['5 2 7 9 3 1',12],['4 2 1 1 2',4]]),
 'pattern-iii-edit-distance':profile('editDistance().mineditdist(a,b)','string a,b; if(!(cin>>a>>b)) return 2;','two words',[['horse ros',3],['abc abc',0],['kitten sitting',3]]),
 'pattern-v-longest-increasing-subsequence':profile('lengthofLIS().lengthofLI(v)',vector+' if(!n) return 2;',list+' (nonempty)',[['8 10 9 2 5 3 7 101 18',4],['3 7 7 7',1],['4 1 2 3 4',4]]),
 'pattern-vi-partition-array-of-maximum':profile('DP().knapsack(v)',vector,list+' (equal partition, output 1 or 0)',[['4 1 5 11 5',1],['4 1 2 3 5',0],['3 1 2 5',0]])
}));

const draftNotes={
 'tribonacci-sequence-basic':'Check that the next term uses all three previous values before shifting.',
 'decimel-to-binary':'Handle zero explicitly. Its binary representation is 0.',
 'cycle-detection':'Check that cyclehelper starts each disconnected component from its own vertex.',
 'max-and-min-k-window':'Check the deque indices and expiration condition for minimum values.',
 'crud-6-operation-in-ll':'Use one-based positions for both insertion and deletion.',
 'pattern-iv-palindrome-substring':'Only count substrings whose end is at or after their start.',
 'combination-sum':'Return each combination once. Repeated rows fail the comparison.'
};
for(const [id,hint] of Object.entries(draftNotes))profiles.get(id).hint=hint;

export function wrapDraft(profile,draft){
 if(profile.program)return draft;
 return `#include <iostream>
#include <vector>
#include <algorithm>
#include <string>
#include <stack>
#include <unordered_map>
using namespace std;
${profile.header||''}
#line 1 "draft.cpp"
${draft}
#line 1 "judge.cpp"
int main(){
${profile.body}
string extra;
if(cin>>extra) return 2;
return 0;
}
`;
}

export function judgeSummary(results,total,stopped){
 const passed=results.filter(r=>r.pass).length;
 const failure=results.find(r=>!r.pass)?.result;
 const label=stopped?'Stopped':failure?failure.status==='completed'?'Wrong answer':failure.status.replaceAll('_',' '):
  total>0&&passed===total?'Accepted':'Incomplete';
 return label+' · '+passed+' of '+total+' passed · '+results.length+' checked';
}
export function testDraft(profile,source){
 if(profile.program)return source;
 return source.split(/^[ \t]*int main\s*\(/m)[0].replace(/^#include "(selection|insertion)-sort.h"/gm,'').trimEnd();
}
export function mountJudge(profile,start,custom,source,variant=0,mock=false){
 if(!profile)return;
 const button=document.createElement('button');
 button.id='judge';button.textContent=source===null?'Verify solution':profile.program?'Judge program':'Judge method';
 document.querySelector('#run').after(button);
 const panel=document.createElement('details');
 panel.className='workspace-settings';
 const summary=document.createElement('summary');
 summary.textContent='Test cases ('+profile.cases.length+') · '+profile.call;
 const note=document.createElement('p');
 note.textContent=(profile.program?'Write the complete program including main().':'Write the function or class and helpers without main().')+' Input uses '+profile.format+'. Output spaces matter. Quotes show the exact text and \\n marks a line break.';
 const samples=document.createElement('div');
 function copyButton(title,value){
  const copy=document.createElement('button');
  copy.textContent=title;
  copy.onclick=async()=>{
   try{
    await navigator.clipboard.writeText(value);
    copy.textContent='Copied';
    setTimeout(()=>{copy.textContent=title},1500);
   }catch{
    const box=document.createElement('textarea');
    box.className='io';box.readOnly=true;box.value=value;
    box.setAttribute('aria-label',title);
    copy.after(box);box.focus();box.select();
    copy.textContent='Press Ctrl+C';
    box.onblur=()=>{box.remove();copy.textContent=title};
   }
  };
  return copy;
 }
 if(!profile.personal&&source!==null&&(profile.hint||variant)){
  const hint=document.createElement('p');
  hint.textContent=variant?'Use the input and output contract from version 1. This alternate reference may need adapting.':profile.hint;
  samples.append(hint);
 }
 if(source!==null&&(!variant||profile.personal))samples.append(copyButton(profile.hint?'Copy reference draft':'Copy test code',testDraft(profile,source)));
 for(const [index,item] of profile.cases.entries()){
  const row=document.createElement('div'),example=document.createElement('pre');
  row.className='judge-example';
  example.textContent=JSON.stringify(item.input)+'  →  '+JSON.stringify(item.expected);
  row.append(example,copyButton('Copy input',item.input),copyButton('Copy expected',item.expected));
  const one=document.createElement('button');
  one.textContent='Judge case '+(index+1);
  one.onclick=()=>start([item],{...profile,caseNumber:index+1});
  one.className='judge-single';
  const edit=document.createElement('button');
  edit.className='judge-edit';
  edit.textContent='Edit a copy';
  edit.onclick=()=>custom.add(item);
  row.append(one,edit);samples.append(row);
 }
 const label=document.createElement('label'),include=document.createElement('input');
 include.type='checkbox';label.append(include,' Include My test cases');
 panel.append(summary,note,samples);if(!mock)panel.append(label);
 document.querySelector('.run-toolbar').after(panel);
 button.onclick=()=>start([...profile.cases,...(include.checked?custom.read():[])],profile,'suite');
}
