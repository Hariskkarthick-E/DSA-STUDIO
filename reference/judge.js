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
export const profiles=new Map(Object.entries({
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

export function wrapDraft(profile,draft){
 if(profile.program)return draft;
 return `#include <iostream>
#include <vector>
#include <algorithm>
#include <string>
#include <stack>
#include <unordered_map>
using namespace std;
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
export function mountJudge(profile,start,getCustom){
 if(!profile)return;
 const button=document.createElement('button');
 button.id='judge';button.textContent=profile.program?'Judge program':'Judge method';
 document.querySelector('#run').after(button);
 const panel=document.createElement('details');
 panel.className='workspace-settings';
 const summary=document.createElement('summary');
 summary.textContent=profile.call+' · '+profile.cases.length+' judge cases';
 const note=document.createElement('p');
 note.textContent=(profile.program?'Write the complete program including main().':'Write the function or class and helpers without main().')+' Input uses '+profile.format+'. Output spaces matter. Quotes show the exact text and \\n marks a line break.';
 const samples=document.createElement('pre');
 samples.textContent=profile.cases.map(c=>JSON.stringify(c.input)+'  →  '+JSON.stringify(c.expected)).join('\n');
 const label=document.createElement('label'),include=document.createElement('input');
 include.type='checkbox';label.append(include,' Include My test cases');
 panel.append(summary,note,samples,label);
 document.querySelector('.run-toolbar').after(panel);
 button.onclick=()=>start([...profile.cases,...(include.checked?getCustom():[])],profile);
}
