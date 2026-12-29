#include <bits/stdc++.h>

using namespace std;

// number digits
void numberdigits(){
    cout << "Give the number so we could convert to digits in vector :=" << endl;
    int number;
    cin >> number;

    vector<int> digits;

    while(number > 0){
        int n;
        n = number % 10;

        digits.push_back(n);

        number = number / 10;
    }

    reverse(digits.begin(), digits.end());
    
    for( int num : digits ){
        cout << num << " ";
    }
    cout << endl;
}

// string words through loop to vector
void stringtowordloop(){
    string sentence;
    cout << "Give string input for checking up the through loop :=" << endl;
    getline(cin >> ws, sentence);

    vector<string> words;
    string word;
    for( int i = 0; i < sentence.length(); i++){
        if(sentence[i] != ' '){
            word += sentence[i];
        }
        if(sentence[i] == ' '){
            words.push_back(word);
            word.clear();
        }
    }
    if(!word.empty()){
        words.push_back(word);
        word.clear();
    }
    for( string word : words ){
        cout << word << " ";
    }
    cout << endl;
}
// string words to vector through sstream
void stringtowordstream(){
    string sentence;
    cout << "Give string input for checking up the through stream :=" << endl;
    getline(cin >> ws, sentence);

    vector<string> words;
    string word;

    stringstream ss(sentence);
    while(ss >> word){
        words.push_back(word);
    }

    for( string word : words ){
        cout << word << " ";
    }
    cout << endl;
}

// hybrid string : 12:30
void hybridstring(){
    
    int hours;
    char semicolon;
    int minutes;
    string noon;
    cout << "Give the hybrid string like 12:30PM :=" << endl;

    cin >> hours >> semicolon >> minutes >> noon;

    cout << "Hours : " << hours << endl;
    cout << "Minutes : " << minutes << endl;
    cout << "Noon : " << noon << endl;
    
}

// string helper
void stringhelper(){
    cout << "What to perform (1.stream sentence 2. stream loop 3. hybrid string) :";
    int z;
    cin >> z;
    if( z == 1 ){
        stringtowordstream();
    }else if( z == 2 ){
        stringtowordloop();
    }else if( z == 3 ){
        hybridstring();
    }else{
        cout << "you gave wrong input by the way." << endl;
    }
}

// matrix
void matrix(){
    cout << "Give row";
    int m;
    cin >> m;
    cout << "Give column";
    int n;
    cin >> n;
    
    vector<vector<int>> mat(m, vector<int>(n, 0));

    for( int i = 0; i < m; i++ ){
        for( int j = 0; j < n; j++){
            cout << "Element :(" << i << j << "): ";

            int number;
            cin >> number;
            
            mat[i][j] = number;
        }
    }

    //print
    for( int i = 0; i < m; i++ ){
        for( int j = 0; j < n; j++ ){
            cout << mat[i][j] << " ";
        }
        cout << endl;
    }
    cout << endl;
}

// LinkedList
class ListNode{
public:
    int val;
    ListNode* next;
    ListNode(int val){
        this->val = val;
        next = nullptr;
    }
};

void listprint(ListNode* head){
    ListNode* tail = head;
    while( tail != nullptr ){
        cout << tail->val << " ";
        tail = tail->next;
    }
    cout << endl;
}

ListNode* listinput(){
    cout << "give the size of the list :=";
    int n;
    cin >> n;

    ListNode* head = nullptr;
    ListNode* tail = nullptr;

    cout << "Input the elements :=";

    for( int i = 0; i < n; i++ ){
        int x;
        cin >> x;
        ListNode* node = new ListNode(x);

        if(head == nullptr){
            head = node;
            tail = node;
        }else{
            tail->next = node;
            tail = tail->next;
        }
    }
    
    return head;
}

void listnodehelper(){
    ListNode* head = listinput();
    listprint(head);
}

// Tree
class TreeNode{
public:
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int val){
        this->val = val;
        left = nullptr;
        right = nullptr;
    }
};

void treeinorder(TreeNode* root){
    if(root == nullptr) return;
    treeinorder(root->left);
    cout << root->val << " ";
    treeinorder(root->right);
}

TreeNode* treenodeinput(){
    vector<string> a;
    string x;

    cout << "Enter the elements :=";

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
    return root;
}

void treenode(){
    TreeNode* root = treenodeinput();
    treeinorder(root);
}

// graph 
// Graph

class Graph{
public:
    int v;
    list<int>* adj;

    Graph(int v){
        this->v = v;
        adj = new list<int>[v];
    }

    void edge(int a, int b){
        adj[a].push_back(b);
        adj[b].push_back(a);
    }

    void bfs(int src, vector<bool>& vis){

        queue<int> q;

        q.push(src);
        vis[src] = true;

        while(!q.empty()){

            int node = q.front();
            q.pop();

            cout << node << " ";

            for(auto e : adj[node]){

                if(!vis[e]){
                    vis[e] = true;
                    q.push(e);
                }

            }
        }
    }

    void dfs(int src, vector<bool>& vis){

        vis[src] = true;

        cout << src << " ";

        for(auto e : adj[src]){

            if(!vis[e]){
                dfs(e,vis);
            }

        }
    }

    void printGraph(){

        vector<bool> dfsvis(v,false);
        vector<bool> bfsvis(v,false);

        cout << "DFS : ";

        for(int i = 0; i < v; i++){

            if(!dfsvis[i]){
                dfs(i,dfsvis);
            }

        }

        cout << endl;

        cout << "BFS : ";

        for(int i = 0; i < v; i++){

            if(!bfsvis[i]){
                bfs(i,bfsvis);
            }

        }

        cout << endl;
    }

};

Graph graphinput(){

    cout << "Give number of vertices :=";

    int v;
    cin >> v;

    Graph g(v);

    cout << "Give number of edges :=";

    int e;
    cin >> e;

    cout << "Give edges (a b) :=" << endl;

    for(int i = 0; i < e; i++){

        int a,b;
        cin >> a >> b;

        g.edge(a,b);

    }

    return g;
}

void graphhelper(){

    Graph g = graphinput();

    g.printGraph();

}

int main() {

    bool breaker = false;

    while( breaker != true ){
        cout << "what input you want to get?" << endl;
        cout << "1. String--wordvector(loop and sstream) 2. Numberdigits 3.Matrix 2d 4.LinkedList 5.Tree 6.Graph:=";
        int a;
        cin >> a;
        if( a == 1 ){
            // string to vector
            stringhelper();

        }else if( a == 2 ){
            // number digits
            numberdigits();

        }else if( a == 3 ){
            // Matrix
            matrix();

        }else if( a == 4 ){
            // Linked list
            listnodehelper();
        }else if( a == 5 ){
            treenode();
        }else if( a == 6 ){
            graphhelper();
        }else{
            cout << "Invalid option by the way" << endl;
        }
        // loop controller =======================================================
        cout << "Do you want to continue : (0 - stop anything else to continue) :=";
        int x;
        cin >> x;
        if( x == 0 ){
            breaker = true;
        }  
    }

    return 0;
}
