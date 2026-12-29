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

