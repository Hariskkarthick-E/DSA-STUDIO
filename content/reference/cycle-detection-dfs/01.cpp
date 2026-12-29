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
