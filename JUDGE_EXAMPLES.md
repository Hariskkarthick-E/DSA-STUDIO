# Phase 3C practice tests

Open **All problems → Judge ready**, choose the entry and click **Practise typing**. Paste its C++ block into an empty draft. Expand the cases above the editor to run one example, or use the toolbar judge button to run them all. The app supplies the method wrapper automatically.

Input and output below use JSON quotes to show spaces and line breaks. The in-app copy buttons give you raw text. For graph methods the judge supplies Graph with an integer v and a list<int>* l adjacency list.

## Rotate Circular LL (rotate-circular-ll)

**Judge program**

positive size, names, command count, then CALL or ROTATE k

| Input | Expected output |
| --- | --- |
| `"3 A B C 3 CALL ROTATE 1 CALL"` | `"Called:A C \nCurrent:A"` |
| `"1 X 2 CALL CALL"` | `"Called:X X \nCurrent:X"` |
| `"4 A B C D 1 ROTATE 6"` | `"Called:\nCurrent:C"` |

```cpp
#include <iostream>
#include <vector>

using namespace std;

struct Node {
    char name;
    Node* next;
    Node(char x){
        name = x;
        next = nullptr;
    }
};

void caller(Node*& curr, vector<char>& record){
    record.push_back(curr->name);
    curr = curr->next;
}

void rotation(Node*& curr, int k){
    for(int i = 0; i < k; i++){
        curr = curr->next;
    }
}

int main() {

    //input
    int n;
    cin >> n;
    Node* head = nullptr;
    Node* tail = nullptr;
    vector<char> record;
    //build circular linked list
    for(int i = 0; i < n; i++){
        char input;
        cin >> input;

        Node* newNode = new Node(input);
        if(head == nullptr){
            head = newNode;
            tail = newNode;
        }
        else {
            tail->next = newNode;
            tail = tail->next;
        }
    }
    tail->next = head;

    Node* curr = head;

    int c;
    cin >> c;

    for(int i = 0; i < c; i++){
        string function;
        cin >> function;
        if(function == "CALL"){
            caller(curr, record);
        }else if(function == "ROTATE"){
            int x;
            cin >> x;
            rotation(curr, x);
        }else{
            cout << "Invalid Input function";
        }
    }
    cout << "Called:";
    for(char x : record){
        cout << x << " ";
    }
    cout << endl;

    cout << "Current:" << curr->name;

    return 0;
}
```

## Split circular LL into two circular LL from Mid (split-circular-ll-into-two-circular-ll-from-mid)

**Judge program**

size (at least 2), then values

| Input | Expected output |
| --- | --- |
| `"2 4 8"` | `"First Half:4 \nSecond Half:8 \nBoth Circular: Yes"` |
| `"5 1 2 3 4 5"` | `"First Half:1 2 3 \nSecond Half:4 5 \nBoth Circular: Yes"` |
| `"4 7 7 2 1"` | `"First Half:7 7 \nSecond Half:2 1 \nBoth Circular: Yes"` |

```cpp
#include <iostream>
#include <vector>

using namespace std;

struct Node {
    int a;
    Node* next;
    Node(int x){
        a = x;
        next = nullptr;
    }
};

int main() {
    int x;
    cin >> x;
    // circular linked list creation
    Node* head = nullptr;
    Node* tail = nullptr;
    for(int i = 0; i < x; i++){
        int a;
        cin >> a;

        Node* newNode = new Node(a);
        if(head == nullptr){
            head = newNode;
            tail = newNode;
        }
        else{
            tail->next = newNode;
            tail = tail->next;
        }
        tail->next  = head;
    }
    Node* slow = head;
    Node* fast = head;
    while(fast->next != head && fast->next->next != head){
        slow = slow -> next;
        fast = fast -> next -> next;
    }
    // even handling part
    if(fast->next->next == head)
    {
        fast = fast->next;
    }

    Node* head2 = slow->next;
    slow->next = head;
    fast->next = head2;

    cout << "First Half:";
    Node* tracker1 = head;

    do{
        cout << tracker1->a << " ";
        tracker1 = tracker1->next;
    }
    while(tracker1 != head);
    cout << endl;

    Node* tracker2 = head2;
    cout << "Second Half:";
    do{
        cout << tracker2->a << " ";
        tracker2 = tracker2->next;
    }
    while(tracker2 != head2);
    cout << endl;

    bool circular1 = (slow->next == head);
    bool circular2 = (fast->next == head2);

    if(circular1 && circular2){
        cout << "Both Circular: Yes";
    }else{
        cout << "Both Circular: No";
    }

    return 0;
}
```

## Linked List Input (linked-list-input)

**Judge program**

one or more integers until EOF, without a count

| Input | Expected output |
| --- | --- |
| `"7"` | `"7 "` |
| `"1 2 3"` | `"1 2 3 "` |
| `"-2 0 -2 4"` | `"-2 0 -2 4 "` |

```cpp
#include <bits/stdc++.h>

using namespace std;

class ListNode{
public:
    int val;
    ListNode* next;
    ListNode(int val){
        this->val = val;
        next = nullptr;
    }
};

/* Method functions by the way  */
namespace LinkedList{
        ListNode* insertinput( ListNode* head, int val ){
        ListNode* node = new ListNode(val);
        if(head == nullptr) return node;

        ListNode* tail = head;

        while(tail->next != nullptr){
            tail = tail->next;
        }

        tail->next = node;
        tail = tail->next;
        return head;
    }

    void printNodes(ListNode* head){
        if(head == nullptr) cout << " ";
        ListNode* tail = head;

        while( tail != nullptr ){
            cout<<tail->val<< " ";
            tail = tail->next;
        }
    }
}

int main() {
    // input 
    int x;
    cin >> x;
    
    ListNode* head = new ListNode(x);

    while(cin >> x){
        head = LinkedList::insertinput(head, x);
    }
    
    LinkedList::printNodes(head);

    return 0;
}
```

## Linked List input (linked-list-input-2)

**Judge method** · `linkedlist_input(v)`

count followed by the integers (include ListNode)

| Input | Expected output |
| --- | --- |
| `"0"` | `"EMPTY"` |
| `"1 42"` | `"42"` |
| `"4 3 1 1 -5"` | `"3 1 1 -5"` |
| `"3 0 2 0"` | `"0 2 0"` |

```cpp
#include <iostream>
#include <vector>

using namespace std;

class ListNode{
public:
    int value;
    ListNode* next;
    ListNode(int value){
        this->value = value;
        next = nullptr;
    }
};

ListNode* linkedlist_input(vector<int> arr){
    ListNode* head = nullptr;
    ListNode* tail = nullptr;

    for( int i = 0; i < arr.size(); i++ ){
        ListNode* node = new ListNode(arr[i]);

        if(head == nullptr){
            head = node;
            tail = node;
        } else {
            tail->next = node;
            tail = tail->next;
        }
    }
    return head;
}

void linkedlist_print(ListNode* head){
    ListNode* tail = head;
    cout << "You have printed linked list : ";
    while( tail != nullptr ){
        cout << tail->value << " ";
        tail = tail->next;
    }
}
```

## DFS - In, Post, Pre Order Traversal (dfs-in-post-pre-order-traversal)

**Judge program**

level-order values with N for missing children, starting with an integer root

| Input | Expected output |
| --- | --- |
| `"5"` | `"5 \n5 \n5 \nsum : 5 count1"` |
| `"1 2 3"` | `"2 1 3 \n1 2 3 \n2 3 1 \nsum : 6 count3"` |
| `"4 N 6 5"` | `"4 5 6 \n4 6 5 \n5 6 4 \nsum : 15 count3"` |

```cpp
#include <queue>
#include <iostream>
#include <vector>

using namespace std;

class TreeNode{
public:

    int value;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int value){
        this->value = value;
        left = nullptr;
        right = nullptr;
    }
};

void inorder(TreeNode* root, int& sum, int& count){
    if(root == nullptr) return;
    inorder(root->left, sum, count);
    cout << root->value << " ";
    count++;
    sum += root->value;
    inorder(root-> right, sum, count);
}

void preorder(TreeNode* root){
    if(root == nullptr) return;
    cout<< root->value << " ";
    preorder(root-> left);
    preorder(root-> right);
}

void postorder(TreeNode* root){
    if(root == nullptr) return;
    postorder(root->left);
    postorder(root->right);
    cout<< root->value << " ";
}

int main() {

    // handle both case
    // 1 N 2
    //  4 2 6 1 3 5 7
    vector<string> a;
    string x;

    while(cin >> x){
        a.push_back(x);
    }

    // check whether the input exist
    if(a.empty()){
        return 0;
    }
    // create root and also make the element to int using stoi
    TreeNode* root = new TreeNode(stoi(a[0]));

    // queue creation
    queue<TreeNode*> q;
    q.push(root);

    // create curr pointer logic
    int i = 1; // as we have used 0 index for the root
    while(!q.empty() && i < a.size()){
        // added current and pointed to front
        TreeNode* curr = q.front();
        q.pop();
        // left node logic
        if(i < a.size() && a[i] != "N"){
            curr->left = new TreeNode(stoi(a[i]));
            q.push(curr->left);
        }
        i++;
        // right node logic
        if(i < a.size() && a[i] != "N"){
            curr->right = new TreeNode(stoi(a[i]));
            q.push(curr->right);
        }
        i++;
    }

    int sum = 0, count = 0;
    inorder(root, sum, count);
    cout << endl;
    preorder(root);
    cout << endl;
    postorder(root);
    cout << endl;

    cout << "sum : " << sum << " " << "count"<<  count << endl;

    return 0;
}

// logic
// 1. Read all tokens into nodes

// 2. Create root using nodes[0]

// 3. Push root into queue

// 4. Start from i = 1

// 5. While queue not empty and i < nodes.size()
//
//      curr = q.front()
//      q.pop()
//
//      use nodes[i] as left child
//      i++
//
//      use nodes[i] as right child
//      i++
```

## Boundary Traversal (boundary-traversal)

**Judge method** · `root->boundarydriver(root)`

level-order values with N for missing children, starting with an integer root (include the TreeNode class)

| Input | Expected output |
| --- | --- |
| `"9"` | `"9"` |
| `"1 2 3 4 5 6 7"` | `"1 2 4 5 6 7 3"` |
| `"1 N 2 N 3"` | `"1 3 2"` |
| `"8 4 N 2 N 1"` | `"8 4 2 1"` |

```cpp
#include <iostream>
#include <vector>
#include <queue>
#include <algorithm>

using namespace std;

class TreeNode{
public:
    int value;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int value){
        this->value = value;
        left = nullptr;
        right = nullptr;
    }

    // boundary driver
    vector<int> boundarydriver(TreeNode* root){
        vector<int> ans;
        if(root== nullptr)  return ans;
        ans.push_back(root->value);
        leftboundary(root, ans);
        leaves(root->left, ans);
        leaves(root->right, ans);
        rightboundary(root, ans);
        return ans;
    }   

    // leaves
    void leaves(TreeNode* root, vector<int>& ans){
        if(root == nullptr) return;

        if(root->left == nullptr && root->right == nullptr){
            ans.push_back(root->value);
        }

        leaves(root->left, ans);
        leaves(root->right, ans);
    }

    // left boundary 
    void leftboundary(TreeNode* root, vector<int>& ans){
        TreeNode* curr = root -> left;
        while(curr){
            if(curr->left || curr->right){
                ans.push_back(curr->value);
            }
            if(curr->left){
                curr = curr->left;
            }
            else{
                curr = curr->right;
            }
        }
    }

    // right boundary
    void rightboundary(TreeNode* root, vector<int>& ans){
        TreeNode* curr = root -> right;
        vector<int> temp;
        while(curr){
            if(curr->left || curr->right){
                temp.push_back(curr->value);
            }
            if(curr->right){
                curr = curr->right;
            }
            else{
                curr = curr->left;
            }
        }
        reverse(temp.begin(), temp.end());
        for(int element : temp){
            ans.push_back(element);
        }
    }
};

#include <iostream>
#include <vector>
using namespace std;
```

## Tree Input Technique (tree-input-technique)

**Judge method** · `preorder_print(treecreation(v))`

count followed by the integers in complete-tree level order (include TreeNode)

| Input | Expected output |
| --- | --- |
| `"1 5"` | `"5 "` |
| `"6 1 2 3 4 5 6"` | `"1 2 4 5 3 6 "` |
| `"4 8 4 9 2"` | `"8 4 2 9 "` |

```cpp
#include <iostream>
#include <vector>
#include <queue>

using namespace std;

class TreeNode{
public:
    int value;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int value){
        this->value = value;
        left = nullptr;
        right = nullptr;
    }
};

TreeNode* treecreation(vector<int> elements){

    if(elements.empty()) return nullptr;

    TreeNode* root = new TreeNode(elements[0]);
    queue<TreeNode*> q;
    q.push(root);
    int i = 1;
    while( !q.empty() ){
        TreeNode* curr = q.front();
        q.pop();
        if( elements.size() > i ){
            TreeNode* newnode = new TreeNode(elements[i]);
            curr->left = newnode;
            q.push(newnode);
            i++;
        }
        if( elements.size() > i ){
            TreeNode* newnode = new TreeNode(elements[i]);
            curr->right = newnode;
            q.push(newnode);
            i++;
        }       
    }

    return root;
}

void preorder_print(TreeNode* root){
    if( root == nullptr ) return;

    cout << root->value << " ";
    preorder_print(root->left);
    preorder_print(root->right);
}
```

## Input Graph Undirected - degree, max degree, edges, vertex (input-graph-undirected-degree-max-degree-edges-vertex)

**Judge program**

vertex count, edge count, then zero-based endpoint pairs

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"Vertices: 1\nEdges: 0\nDegrees: 0\nMax Degree: 0"` |
| `"4 3 0 1 0 2 0 3"` | `"Vertices: 4\nEdges: 3\nDegrees: 3 1 1 1\nMax Degree: 3"` |
| `"5 2 1 2 2 3"` | `"Vertices: 5\nEdges: 2\nDegrees: 0 1 2 1 0\nMax Degree: 2"` |

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    int N, M;
    cin >> N >> M;

    vector<vector<int>> adj(N);

    for (int i = 0; i < M; i++) {
        int u, v;
        cin >> u >> v;

        adj[u].push_back(v);
        adj[v].push_back(u); // undirected graph
    }

    cout << "Vertices: " << N << endl;
    cout << "Edges: " << M << endl;

    cout << "Degrees: ";
    int maxDegree = 0;

    for (int i = 0; i < N; i++) {
        int degree = adj[i].size();
        cout << degree;

        if (i < N - 1)
            cout << " ";

        if (degree > maxDegree)
            maxDegree = degree;
    }

    cout << endl;
    cout << "Max Degree: " << maxDegree << endl;

    return 0;
}
```

## CYCLE DETECTION - DFS (cycle-detection-dfs)

**Judge method** · `cycliccheck(g,vis,-1,i)`

vertex count, edge count, then zero-based endpoint pairs (undirected). Graph with v and list<int>* l is supplied. 

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"0"` |
| `"4 3 0 1 1 2 1 3"` | `"0"` |
| `"3 3 0 1 1 2 2 0"` | `"1"` |
| `"5 3 2 3 3 4 4 2"` | `"1"` |

```cpp
bool cycliccheck(Graph* g, vector<bool>& vis, int parent,  int src){
    vis[src] = true;
    for( int e : g->l[src]){
        if(!vis[e]){
            if(cycliccheck(g, vis, src, e)){
                return true;
            }
        }else if(e != parent){
            return true;
        }
    }
    return false;
}

void cycle(Graph* g){
    vector<bool> vis(g->v, 0);
    bool iscycle = false;
    for( int i= 0; i < g->v; i++){
        if(!vis[i]){
            if(cycliccheck(g, vis, -1, i)){
                iscycle = true;
            }
        }
    }
}
```

## CYCLE DETECTION - BFS (cycle-detection-bfs)

**Judge method** · `bfs_helper(g)`

vertex count, edge count, then zero-based endpoint pairs (undirected). Graph with v and list<int>* l is supplied. 

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"0"` |
| `"4 3 0 1 1 2 1 3"` | `"0"` |
| `"3 3 0 1 1 2 2 0"` | `"1"` |
| `"5 3 2 3 3 4 4 2"` | `"1"` |

```cpp
bool bfscycle(Graph* g, vector<bool>& vis, int src, int parent){
    queue<pair<int, int>> q;
    q.emplace(src, parent);
    vis[src] = true;
    while(!q.empty()){
        int node1 = q.front().first; // src
        int node2 = q.front().second;// parent
        q.pop();
        for( int e : g->l[node1]){
            if(!vis[e]){
                vis[e] = true;
                q.emplace(e, node1);
            }else if(e != node2){
                return true;
            }
        }
    }
    return false;
}

void bfs_helper(Graph* g){
    vector<bool> vis(g->v, false);
    bool iscycle = false;
    for( int i = 0; i < g->v; i++){
        if(!vis[i]){
            if(bfscycle(g, vis, i, -1)){
                iscycle = true;
            }
        }
    }
    if(iscycle){
        cout << "1";
    }else{
        cout << "0";
    }
}
```

## Cycle Detection - Directed - DFS (cycle-detection-directed-dfs)

**Judge method** · `dfshelper(g)`

vertex count, edge count, then zero-based endpoint pairs (directed). Graph with v and list<int>* l is supplied. 

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"no cycle"` |
| `"3 3 0 1 1 2 0 2"` | `"no cycle"` |
| `"3 3 0 1 1 2 2 0"` | `"cycle present"` |
| `"4 2 1 2 2 1"` | `"cycle present"` |

```cpp
// cycle in directed mostly only in dfs
/*
    Algorithm 
    ---------
    1. add a parameter of vector for recursion path 
    2. traditional dfs algo used here 
    3. same as cycle detection in undirected graph but with that we are going to use condition recpath[v] true then return true

*/
bool dfs(Graph* g, vector<bool>& vis, int src, vector<bool>& recPath){
    vis[src] = true;
    recPath[src] = true;
    for( int e : g->l[src]){
        if(!vis[e]){
            if(dfs(g, vis, e, recPath)){
                return true;
            }
        }else if(recPath[e]){
            return true;
        }
    }
    recPath[src] = false;
    return false;
}

void dfshelper(Graph* g){
    vector<bool> vis(g->v, false);
    vector<bool> recPath(g->v, false);
    bool iscycle = false;

    for( int i = 0; i < g->v; i++){
        if(!vis[i]){
            if(dfs(g, vis, i, recPath)){
                iscycle = true;
            }
        }
    }

    if(iscycle){
        cout << "cycle present";
    }else{
        cout << "no cycle";
    }
}
```

## Topological Sort - DFS (topological-sort-dfs)

**Judge method** · `topologicaldfs(g,vis,i,s)`

vertex count, edge count, then zero-based endpoint pairs (directed). Graph with v and list<int>* l is supplied. Use acyclic inputs. Expected VALID for any correct topological order.

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"VALID"` |
| `"4 4 0 1 0 2 1 3 2 3"` | `"VALID"` |
| `"5 2 3 1 2 4"` | `"VALID"` |
| `"4 3 3 2 2 1 1 0"` | `"VALID"` |

```cpp
// topological dfs
void topologicaldfs(Graph* g, vector<bool>& vis, int src, stack<int>& s){
    vis[src] = true;
    for( int e : g->l[src] ){
        if(!vis[e]){
            topologicaldfs(g, vis, e, s);
        }
    }
    s.push(src);
}

void dfshelper(Graph* g){
    vector<bool> vis(g->v, false);
    stack<int> s;
    for( int i = 0 ; i < g->v; i++){
        if(!vis[i]){
            topologicaldfs(g, vis, i, s);
        }
    }
    cout << "Topological sorted is : ";
    while(!s.empty()){
        cout << s.top() << " ";
        s.pop();
    }
}
```

## Topological sort - BFS (kahn algorithm) (topological-sort-bfs-kahn-algorithm)

**Judge method** · `topologicalsort(g,result)`

vertex count, edge count, then zero-based endpoint pairs (directed). Graph with v and list<int>* l is supplied. Use acyclic inputs. Expected VALID for any correct topological order.

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"VALID"` |
| `"4 4 0 1 0 2 1 3 2 3"` | `"VALID"` |
| `"5 2 3 1 2 4"` | `"VALID"` |
| `"4 3 3 2 2 1 1 0"` | `"VALID"` |

```cpp
vector<int> topologicalsort(Graph* g, vector<int>& result){
    //bfs logic
    vector<int> indegree(g->v, 0);
    // calculate indegree
    for( int i = 0; i < g->v; i++){
        for( int e: g->l[i]){
            indegree[e]++;
        }
    }
    // intialise queue with indegree 0
    queue<int> q;
    for( int i = 0; i< indegree.size(); i++){
        if(indegree[i] == 0){
            q.push(i); // push vertex not the indegree value
        }
    }
    // bfs logic
    while(!q.empty()){
        int node = q.front();
        q.pop();
        result.push_back(node);
        for( int v : g->l[node]){
            indegree[v]--;
            if(indegree[v] == 0){
                q.push(v); // push vertex not the indegree value
            }
        }
    }
    return result;
}
```
