// Only fixed adapters supply C++ scaffolding. Case data always travels over stdin.
const scalar='int n; if(!(cin>>n)) return 2;';
const pair='int a,b; if(!(cin>>a>>b)) return 2;';
const vector=scalar+' if(n<0 || n>100000) return 2; vector<int> v(n); for(auto& x:v) if(!(cin>>x)) return 2;';
const list='count followed by the integers';
const printVector='for(size_t i=0;i<answer.size();++i){if(i) cout<<" "; cout<<answer[i];}';
function profile(call,read,format,tests,body='cout << '+call+';'){
 return {call,format,body:read+'\n'+body,cases:tests.map(([input,expected])=>({input:String(input),expected:String(expected)}))};
}
export const profiles=new Map(Object.entries({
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
 button.id='judge';button.textContent='Judge method';
 document.querySelector('#run').after(button);
 const panel=document.createElement('details');
 panel.className='workspace-settings';
 const summary=document.createElement('summary');
 summary.textContent=profile.call+' · '+profile.cases.length+' judge cases';
 const note=document.createElement('p');
 note.textContent='Write the function or class without main(). Input uses '+profile.format+'. Vector output uses spaces. Judge runs the examples below. You can include My test cases too.';
 const samples=document.createElement('pre');
 samples.textContent=profile.cases.map(c=>c.input+'  →  '+c.expected).join('\n');
 const label=document.createElement('label'),include=document.createElement('input');
 include.type='checkbox';label.append(include,' Include My test cases');
 panel.append(summary,note,samples,label);
 document.querySelector('.run-toolbar').after(panel);
 button.onclick=()=>start([...profile.cases,...(include.checked?getCustom():[])],profile);
}
