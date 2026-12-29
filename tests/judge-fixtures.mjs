// Test-only drafts for incomplete or incorrect reference entries. Never bundled.
export const fixtures={
 'kadanes-algorithm':'#include <iostream>\nint main(){int n,x,s=0,b=0;std::cin>>n;while(n--){std::cin>>x;s=std::max(0,s+x);b=std::max(b,s);}std::cout<<b;}',
 'prims-algorithm':'int primMST(Graph* g){vector<bool> used(g->v);used[0]=true;int sum=0;for(int k=1;k<g->v;k++){int dest=-1,w=INT_MAX;for(int i=0;i<g->v;i++)if(used[i])for(auto [j,c]:g->l[i])if(!used[j]&&c<w){dest=j;w=c;}if(dest<0)return -1;used[dest]=true;sum+=w;}return sum;}',
 'disjoint-set-union-find':'struct Disjoinset{vector<int> p;Disjoinset(int n):p(n){for(int i=0;i<n;i++)p[i]=i;}int find(int i){return p[i];}void unionbyrank(int a,int b){int old=p[a];for(int& x:p)if(x==old)x=p[b];}};',
 'crud-6-operation-in-ll':`struct ListNode{int value;ListNode* next;};
 ListNode* insertstart(ListNode* h,int x){return new ListNode{x,h};}
 ListNode* insertend(ListNode* h,int x){if(!h)return insertstart(h,x);h->next=insertend(h->next,x);return h;}
 ListNode* insertmid(ListNode* h,int x,int p){if(p==1)return insertstart(h,x);h->next=insertmid(h->next,x,p-1);return h;}
 ListNode* deletestart(ListNode* h){return h?h->next:h;}
 ListNode* deleteend(ListNode* h){if(!h||!h->next)return nullptr;h->next=deleteend(h->next);return h;}
 ListNode* deletemid(ListNode* h,int p){if(p==1)return deletestart(h);h->next=deletemid(h->next,p-1);return h;}`,
 'max-and-min-k-window':`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main(){int n,k;cin>>n>>k;vector<int>a(n);for(auto&x:a)cin>>x;
cout<<"Window Maxima:";for(int i=k;i<=n;i++)cout<<*max_element(a.begin()+i-k,a.begin()+i)<<" ";
cout<<endl<<"Window Minima:";for(int i=k;i<=n;i++)cout<<*min_element(a.begin()+i-k,a.begin()+i)<<" ";
cout<<endl<<"Max Spread :"<<*max_element(a.begin(),a.end())-*min_element(a.begin(),a.end());}`,
 'height-leaves-internal-count':`struct TreeNode{int value;TreeNode *left=nullptr,*right=nullptr;TreeNode(int x):value(x){}};
 int height(TreeNode*r){return r?1+max(height(r->left),height(r->right)):-1;}
 int leaves(TreeNode*r){return !r?0:(!r->left&&!r->right?1:leaves(r->left)+leaves(r->right));}
 int internalcount(TreeNode*r){return r&&(r->left||r->right)?1+internalcount(r->left)+internalcount(r->right):0;}`,
 'tree-terminologies':`struct TreeNode{int value;TreeNode *left=nullptr,*right=nullptr;TreeNode(int x):value(x){}
 int totalnodes(TreeNode*r){return r?1+totalnodes(r->left)+totalnodes(r->right):0;}
 bool validbst(TreeNode*r,int a,int b){return !r||(a<r->value&&r->value<b&&validbst(r->left,a,r->value)&&validbst(r->right,r->value,b));}};`,
 'top-view':`struct TreeNode{int value;TreeNode *left=nullptr,*right=nullptr;TreeNode(int x):value(x){}
 vector<int> topview(TreeNode*r){map<int,int> m;queue<pair<TreeNode*,int>>q;q.push({r,0});while(q.size()){auto [p,d]=q.front();q.pop();if(p){m.emplace(d,p->value);q.push({p->left,d-1});q.push({p->right,d+1});}}vector<int> a;for(auto x:m)a.push_back(x.second);return a;}};`,
 'bubble-sort':'vector<int> bubble_sort(vector<int> a){sort(a.begin(),a.end());return a;}',
 'arithemetic-modulo':'#include <iostream>\nint main(){int a,b,m;std::cin>>a>>b>>m;std::cout<<"(a * b) mod m = "<<a*b%m<<std::endl<<"(a + b) mod m = "<<(a+b)%m;}',
 'pascal-row':'#include <iostream>\nint main(){int n;std::cin>>n;std::cout<<"Pascal Row = ";int a=1;for(int i=0;i<=n;i++){std::cout<<a<<" ";a=a*(n-i)/(i+1);}}',
 'pattern-1-min-cost-climbing-stairs':'struct mincosestaircase{int minstair(vector<int>a){for(int i=2;i<a.size();i++)a[i]+=min(a[i-1],a[i-2]);return min(a.back(),a[a.size()-2]);}};',
 'pattern-ii-unique-path':'struct UniquePath{int uniquepath(int a,int b){return a==1||b==1?1:uniquepath(a-1,b)+uniquepath(a,b-1);}};',
 'pattern-iii-longest-common-subsequence':'struct LCS{int lcs(string a,string b){if(a.empty()||b.empty())return 0;return a[0]==b[0]?1+lcs(a.substr(1),b.substr(1)):max(lcs(a,b.substr(1)),lcs(a.substr(1),b));}};',
 'pattern-iv-palindrome-substring':'struct palindromesubstring{int countSubstring(string s){int c=0;for(int i=0;i<s.size();i++)for(int j=i;j<s.size();j++){auto a=s.substr(i,j-i+1);c+=a==string(a.rbegin(),a.rend());}return c;}};',
 'string-words-to-vector':'#include <iostream>\nint main(){std::string s;while(std::cin>>s)std::cout<<s<<" ";}',
 'hybrid-string-time-12-30pm':'#include <iostream>\nint main(){int h,m;char c;std::string s;std::cin>>h>>c>>m>>s;std::cout<<"hours :"<<h<<std::endl<<"minutes :"<<m<<std::endl<<"AM/PM :"<<s;}',
 'combination-sum':`void combisum(vector<int>&a,vector<int>&p,vector<vector<int>>&r,int t,int i){if(!t){r.push_back(p);return;}for(;i<a.size()&&a[i]<=t;i++){p.push_back(a[i]);combisum(a,p,r,t-a[i],i);p.pop_back();}}`
};
for(const [id,type,method] of [['pattern-iv-longest-palindromic-subsequence','PalindromeSubsequence','palindromesubsequence'],['pattern-iv-longest-palindromic-subsequence-optimised','LPSoptimised','lpsoptimised']]){
 fixtures[id]=`struct ${type}{int ${method}(string s){if(s.size()<2)return s.size();if(s.front()==s.back())return 2+${method}(s.substr(1,s.size()-2));return max(${method}(s.substr(1)),${method}(s.substr(0,s.size()-1)));}};`;
}
fixtures['inorder-input-tree']=`#include <iostream>
#include <queue>
#include <string>
using namespace std;
struct Node{string s;Node*l=nullptr,*r=nullptr;};
bool first=true;
void print(Node*n){if(!n)return;print(n->l);if(!first)cout<<" ";cout<<n->s;first=false;print(n->r);}
int main(){string x;cin>>x;Node root{x};queue<Node*> q;q.push(&root);
while(q.size()){auto n=q.front();q.pop();for(auto p:{&n->l,&n->r})if(cin>>x&&x!="N"){*p=new Node{x};q.push(*p);}}print(&root);}`;
