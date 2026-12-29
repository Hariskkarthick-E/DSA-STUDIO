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
