#include <iostream>
#include <list>
#include <queue>
#include <vector>

using namespace std;

class Graph{
public:
    int v;
    list<int>* l;
    Graph(int v){
        this->v = v;
        l = new list<int> [v];
    }

    void edge(int a, int b){
        l[a].push_back(b);
        l[b].push_back(a);
    }

    void helper(int v){
        vector<bool> vis(v, false);
        vector<bool> visb(v, false);
        int connectedcomponents = 0;
        for(int i = 0; i < v; i++){
            // dfs
            if(!vis[i]){
                dfs(i, vis);
                connectedcomponents++;
            }
            // bfs
            if(!visb[i]){
                bfs(i, visb);
            }
        }
        cout << connectedcomponents << " ";
    }

    //bfs print 
    void bfs(int src, vector<bool>& visb){
        queue<int> q;
        // root add
        q.push(src);
        visb[src] = true;

        while(!q.empty()){
            int node = q.front();
            q.pop();
            cout<< node << " ";
            for(auto e: l[node]){
                if(!visb[e]){
                    visb[e] = true;
                    q.push(e);
                }
            }
        }
        // cout << endl;
    }

    //dfs print  // g -- > inside class l
    void dfs(int src, vector<bool>& vis){
        vis[src] = true;
        cout << src << " ";
        for(auto e: l[src]){
            if(!vis[e]){
                dfs(e, vis);
            }
        }

        cout << endl;
    }
};

int main() {

    int v = 6;
    // 0 1 2 3 4 5
    Graph g(v);

    g.edge(0,2);
    g.edge(0,1);
    g.edge(4,5);

    g.helper(v);

    return 0;

}
