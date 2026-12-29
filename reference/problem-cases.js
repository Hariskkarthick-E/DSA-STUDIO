// These contracts use the owner's identifiers. Incomplete references have explicit
// practice instructions so that a broken example never defines the expected answer.
export function remaining({profile,program,vector,pair,list,printVector,treeRead,levelOrder,cycles}){
 const practice=(p,hint)=>({...p,hint});
 const weightedHeader=`#include <climits>
#include <queue>
#include <functional>
struct Graph{int v; vector<vector<pair<int,int>>> l; Graph(int n):v(n),l(n){}};`;
 const weightedInput='int n,m; if(!(cin>>n>>m)||n<1||n>10000||m<0||m>100000)return 2;';
 const edges='for(int i=0;i<m;i++){int a,b,w;if(!(cin>>a>>b>>w)||a<0||a>=n||b<0||b>=n)return 2;';
 const weights='vertex count, edge count, then zero-based u v weight triples';
 const mst=[['1 0',0],['3 3 0 1 4 1 2 2 0 2 1',3],['4 4 0 1 3 1 2 -2 2 3 4 0 3 9',5]];
 function shortest(name,negative){
  const cases=[['1 0 0',[0]],['3 3 0 1 5 0 2 1 2 1 2 0',[0,3,1]],['3 1 1 2 0 1',[2147483647,0,0]]];
  if(negative)cases.push(['3 3 0 1 6 0 2 8 1 2 -3 0',[0,6,3]]);
  return {...profile(name+'(g,source)',weightedInput+' Graph data(n); Graph* g=&data; '+edges+'g->l[a].push_back({b,w});} int source;if(!(cin>>source)||source<0||source>=n)return 2;',
  weights+' then source. Directed Graph with v and weighted l is supplied. '+(negative?'No negative cycles':'Nonnegative weights'),
  cases.map(([input,d])=>[input,'\nShortest Distance\n'+d.map((v,i)=>i+' -> '+v).join('\n')]),name+'(g,source);'),header:weightedHeader};
 }
 const graphRead='int n,m;if(!(cin>>n>>m)||n<1||n>10000||m<0||m>100000)return 2; Graph g(n);for(int i=0;i<m;i++){int a,b;if(!(cin>>a>>b)||a<0||b<0||a>=n||b>=n)return 2;g.edge(a,b);}';
 const graphFormat='vertex count, edge count, then undirected zero-based pairs. Include your Graph class';
 const graph=(call,cases,body)=>profile(call,graphRead,graphFormat,cases,body);
 const tree=(call,cases,body)=>({...profile(call,treeRead,levelOrder+' (include TreeNode)',cases,body),header:'#include <queue>\n#include <sstream>\n#include <map>\n#include <climits>'});
 const word='string s;if(!(cin>>s))return 2;';
 const lps=[['a',1],['ab',1],['bbbab',4],['cbbd',2],['racecar',7]];
 const time=[['12:30PM','hours :12\nminutes :30\nAM/PM :PM'],['01:05AM','hours :1\nminutes :5\nAM/PM :AM'],['09:00PM','hours :9\nminutes :0\nAM/PM :PM']];
 const solved='534678912 672195348 198342567 859761423 426853791 713924856 961537284 287419635 345286179';
 const puzzle='53..7.... 6..195... .98....6. 8...6...3 4..8.3..1 7...2...6 .6....28. ...419..5 ....8..79';
 const shifted=solved.replace(/[1-9]/g,d=>String(Number(d)%9+1));
 const printRows='sort(rows.begin(),rows.end());for(auto& answer:rows){cout<<"[";'+printVector+'cout<<"]"<<endl;}if(rows.empty())cout<<"NONE";';
 const digits=practice(profile('numberdigits()','','one positive integer',[[5,'5 '],[104,'1 0 4 '],[2200,'2 2 0 0 ']].map(([n,out])=>[n,'Give the number so we could convert to digits in vector :=\n'+out]),'numberdigits();'),'Practise the numberdigits function only, including the prompt from your answer template.');
 return {
 'boilerplate-code-input':digits,
 'ans-boilerplate-input-code':digits,
 'inorder-input-tree':practice(program(levelOrder+' then print inorder values with single spaces', [['5','5'],['1 2 3','2 1 3'],['4 N 6 5','4 5 6']]),'Add inorder output after your input loop.'),
 'graph-input-version':profile('graph_creation(edges,g)',weightedInput+' Graph graphData(n);Graph* g=&graphData;vector<pair<int,int>> edges;for(int i=0;i<m;i++){int a,b;if(!(cin>>a>>b)||a<0||b<0||a>=n||b>=n)return 2;edges.emplace_back(a,b);}','vertex count, edge count and undirected endpoint pairs. Include Graph and graph_creation. Output is vertex degrees',[['1 0','0'],['3 2 0 1 1 2','1 2 1'],['4 2 0 2 1 2','1 1 2 0']],'graph_creation(edges,g);for(int i=0;i<n;i++){if(i)cout<<" ";cout<<g->l[i].size();}'),
 'kadanes-algorithm':practice(program(list+'. Print the maximum contiguous sum, allowing an empty subarray',[['8 -2 -3 4 -1 -2 1 5 -3',7],['3 -4 -2 -5',0],['1 9',9],['0',0]]),'The saved loop starts at zero. Add input and print maxsum.'),
 'cart-items-total':program('price count, id and integer price pairs, then cart count and id quantity pairs',[['2 A 10 B 5 2 A 2 B 3','Cart Total: 35'],['1 X 7 2 X 1 X 3','Cart Total: 28'],['1 A 5 0','Cart Total: 0']]),
 'djikstra-algorithm':shortest('dijkstra',false),
 'bellamford-algorithm':shortest('bellmanFord',true),
 'prims-algorithm':practice({...profile('primMST(g)',weightedInput+' Graph data(n); Graph* g=&data; '+edges+'g->l[a].push_back({b,w});g->l[b].push_back({a,w});}',weights+' (connected, undirected). Weighted Graph supplied',mst),header:weightedHeader},'Check the priority_queue template brackets.'),
 'kruskals-algorithm':program(weights+' for a connected undirected graph',mst.map(([input,cost],i)=>[input,'Enter Vertices and Edges : '+Array.from({length:Number(input.split(' ')[1])},(_,j)=>'Enter Edge '+(j+1)+' (u v wt): ').join('')+'\nEdges in MST:\n'+['','0 - 2 : 1\n1 - 2 : 2\n','1 - 2 : -2\n0 - 1 : 3\n2 - 3 : 4\n'][i]+'\nMinimum Cost = '+cost])),
 'disjoint-set-union-find':practice(profile('Disjoinset.unionbyrank / find',weightedInput+' Disjoinset d(n);for(int i=0;i<m;i++){int a,b;if(!(cin>>a>>b)||a<0||b<0||a>=n||b>=n)return 2;d.unionbyrank(a,b);} int x,y;if(!(cin>>x>>y)||x<0||y<0||x>=n||y>=n)return 2;','n, union count, pairs, then a pair to query (1 if connected)',[['3 0 0 1',0],['4 2 0 1 1 2 0 2',1],['5 2 1 3 0 4 3 4',0],['1 0 0 0',1]],'cout<<(d.find(x)==d.find(y));'),'Check rank initialization and parent assignments in your draft.'),
 'crud-6-operation-in-ll':profile('ListNode insert/delete methods',vector+' ListNode* head=nullptr; for(int x:v)head=insertend(head,x);string op;int x,p;if(!(cin>>op))return 2;',list+' then FRONT x, BACK x, INSERT position x, FIRST, LAST or DELETE position. Positions start at 1',[
 ['0 FRONT 8','8'],['2 1 2 BACK 3','1 2 3'],['3 1 3 4 INSERT 2 2','1 2 3 4'],['1 7 FIRST','EMPTY'],['3 4 5 6 LAST','4 5'],['3 7 8 9 DELETE 2','7 9']],
 `if(op=="FRONT"&&cin>>x)head=insertstart(head,x);
 else if(op=="BACK"&&cin>>x)head=insertend(head,x);
 else if(op=="INSERT"&&cin>>p>>x)head=insertmid(head,x,p);
 else if(op=="FIRST")head=deletestart(head);
 else if(op=="LAST")head=deleteend(head);
 else if(op=="DELETE"&&cin>>p)head=deletemid(head,p);
 else return 2;
 if(!head)cout<<"EMPTY";for(int i=0;head;i++,head=head->next){if(i>n)return 2;if(i)cout<<" ";cout<<head->value;}`),
 'queue-from-two-stacks':program('command count then ENQUEUE x or DEQUEUE',[['1 DEQUEUE','Served :\nPending :0'],['3 ENQUEUE 2 ENQUEUE 4 DEQUEUE','Served :2 \nPending :1'],['6 ENQUEUE 1 ENQUEUE 2 DEQUEUE ENQUEUE 3 DEQUEUE DEQUEUE','Served :1 2 3 \nPending :0']]),
 'max-and-min-k-window':program('size, window size, then values. Spread is global max minus global min',[
 ['3 2 4 1 3','Window Maxima:4 3 \nWindow Minima:1 1 \nMax Spread :3'],['1 1 7','Window Maxima:7 \nWindow Minima:7 \nMax Spread :0'],['4 2 -2 3 0 5','Window Maxima:3 3 5 \nWindow Minima:-2 0 0 \nMax Spread :7']]),
 'boarding-passengers':program('command count then REGULAR id, VIP id, BOARD or QUIT',[
 ['0','Boarded: \nQuit: \nWaiting: '],['4 REGULAR 1 VIP 2 BOARD QUIT','Boarded: 2 \nQuit: 1 \nWaiting: '],['3 REGULAR 4 REGULAR 3 VIP 5','Boarded: \nQuit: \nWaiting: 5 4 3 ']]),
 'height-leaves-internal-count':practice(tree('height, leaves, internalcount',[['1','0 1 0'],['2 1 3','1 2 1'],['4 N 5 N 6','2 1 2']],'cout<<height(root)<<" "<<leaves(root)<<" "<<internalcount(root);'),'Use edge height. Check the extra parenthesis in height.'),
 'tree-terminologies':practice(tree('TreeNode::totalnodes / validbst',[['5','1 1'],['5 2 8 1 3','5 1'],['3 5 2','3 0'],['5 5','2 0']],'cout<<root->totalnodes(root)<<" "<<root->validbst(root,INT_MIN,INT_MAX);'),'Include the constructor, totalnodes and validbst only. Output is node count and strict BST flag.'),
 'top-view':practice(tree('root->topview(root)',[['1','1'],['1 2 3 4 5 6 7','4 2 1 3 7'],['4 N 5 N 6','4 5 6']],'auto answer=root->topview(root);'+printVector),'The null-root branch must return a vector.'),
 'graph-traversal-dfs-bfs':graph('g.helper(n)',[['1 0','0 0 '],['3 2 0 2 0 1','0 2 1 0 2 1 '],['4 3 0 1 0 2 1 3','0 1 3 2 0 1 2 3 ']],'g.helper(n);'),
 'cycle-detection':graph('g.cyclehelper(n)',cycles,'cout<<g.cyclehelper(n);'),
 'connected-components':graph('g.helper(n)',[['1 0','0 \n0 1 '],['2 0','0 \n0 1 \n1 2 '],['3 2 0 1 1 2','0 1 2 \n\n\n0 1 2 1 ']],'g.helper(n);'),
 'disconnected-single-n-vertices':graph('g.helper(n)',[['1 0','0 \n0 \nAdded version of the disconnected ones only :0 '],['2 1 0 1','0 1 \n\n0 1 \nAdded version of the disconnected ones only :'],['3 1 0 1','0 1 \n\n0 1 \n2 \n2 \nAdded version of the disconnected ones only :2 ']],'g.helper(n);'),
 'bubble-sort':practice(profile('bubble_sort(v)',vector,list,[['1 9','9'],['3 3 2 1','1 2 3'],['4 2 -1 2 0','-1 0 2 2']],'auto answer=bubble_sort(v);'+printVector),'Omit the local header, demo main and debug printing. Return the sorted vector.'),
 'arithemetic-modulo':practice(program('integers a b m, positive modulus',[[3,4,5,2,2],[0,7,3,0,1],[7,8,6,2,3]].map(([a,b,m,x,y])=>[a+' '+b+' '+m,'(a * b) mod m = '+x+'\n(a + b) mod m = '+y])),'Wrap the two print statements in main and read a, b, m.'),
 'pascal-row':practice(program('zero-based row number',[[0,'Pascal Row = 1 '],[1,'Pascal Row = 1 1 '],[4,'Pascal Row = 1 4 6 4 1 ']]),'Wrap the loop in main and read n.'),
 'pattern-1-min-cost-climbing-stairs':practice(profile('mincosestaircase().minstair(v)',vector+' if(n<2)return 2;',list+' (at least two costs)',[['2 5 3',3],['3 10 15 20',15],['10 1 100 1 1 1 100 1 1 100 1',6]]),'Keep just one minstair implementation in the class.'),
 'pattern-ii-unique-path':practice(profile('UniquePath().uniquepath(a,b)',pair+' if(a<1||b<1)return 2;','positive rows and columns',[['1 1',1],['3 7',28],['5 1',1],['3 3',6]]),'Keep just one uniquepath implementation in the class.'),
 'pattern-iii-longest-common-subsequence':practice(profile('LCS().lcs(a,b)','string a,b;if(!(cin>>a>>b))return 2;','two words',[['abcde ace',3],['abc def',0],['abba abba',4],['aaa aa',2]]),'Fix the table bounds and base cases before running.'),
 'pattern-iv-longest-palindromic-subsequence':practice(profile('PalindromeSubsequence().palindromesubsequence(s)',word,'one word',lps),'Complete the interval recurrence in your draft.'),
 'pattern-iv-longest-palindromic-subsequence-optimised':practice(profile('LPSoptimised().lpsoptimised(s)',word,'one word',lps),'Check the descending loop condition and row swap before running.'),
 'pattern-iv-palindrome-substring':profile('palindromesubstring().countSubstring(s)',word,'one word, count nonempty palindromic substrings',[['a',1],['abc',3],['aaa',6],['abba',6]]),
 'string-words-to-vector':practice(program('a line of whitespace-separated words',[['hello world','hello world '],['  one   two ','one two '],['single','single ']]),'Use only the getline input path.'),
 'hybrid-string-time-12-30pm':practice(program('HH:MMAM or HH:MMPM',time),'Print the AM/PM token you read into noon.'),
 'input-print-transpose-diagonal':program('rows, columns, then matrix values',[['1 1 7','print\n7 \ntranspose\n7 \ndiagonal\n7 '],['2 2 1 2 3 4','print\n1 2 \n3 4 \ntranspose\n1 3 \n2 4 \ndiagonal\n1 2 3 4 '],['2 3 1 2 3 4 5 6','print\n1 2 3 \n4 5 6 \ntranspose\n1 4 \n2 5 \n3 6 \ndiagonal\n1 3 5 ']]),
 'n-queen':program('board size. Print boards in increasing column search order',[[1,'Q '],[2,''],[3,''],[4,'. Q . . \n. . . Q \nQ . . . \n. . Q . \n. . Q . \nQ . . . \n. . . Q \n. Q . . ']]),
 'sudoku-solver':profile('solvesudoku(board)',`vector<vector<char>> board(9,vector<char>(9)); for(auto& row:board)for(auto& c:row)if(!(cin>>c)||(c!='.'&&(c<'1'||c>'9')))return 2;`,'nine rows with dots for blanks',[[puzzle,solved],[solved.replace('5','.'),solved],[shifted.replaceAll('9','.'),shifted]],'solvesudoku(board);for(int i=0;i<9;i++){if(i)cout<<" ";for(char c:board[i])cout<<c;}'),
 'combination-sum':profile('combisum(v,path,rows,target,0)',vector+' int target;if(!(cin>>target)||target<0||target>100||n>20)return 2;for(int x:v)if(x<=0)return 2; vector<int> path;vector<vector<int>> rows;',list+' (distinct ascending positives), then target. Unique rows or NONE',[['4 2 3 6 7 7','[2 2 3]\n[7]'],['1 2 3','NONE'],['2 2 3 6','[2 2 2]\n[3 3]']],'combisum(v,path,rows,target,0);'+printRows),
 'pallindrome-partition-backtracking':practice(profile('palipart(s,path,rows)',word+' if(s.size()>14)return 2; vector<string> path;vector<vector<string>> rows;','one word, sorted bracketed partitions',[['a','[a]'],['aab','[a a b]\n[aa b]'],['aba','[a b a]\n[aba]']],'palipart(s,path,rows);'+printRows),'Include your isPallindrome(string) helper before palipart.')
 };
}
