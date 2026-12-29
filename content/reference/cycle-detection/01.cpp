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

    // void helper(int v){
    //     vector<bool> vis(v, false);
    //     vector<bool> visb(v, false);
    //     for(int i = 0; i < v; i++){
    //         // dfs
    //         if(!vis[i]){
    //             dfs(i, vis);
    //         }
    //         // bfs
    //         if(!visb[i]){
    //             bfs(i, visb);
    //         }
    //     }
    // }

    // //bfs print 
    // void bfs(int src, vector<bool>& visb){
    //     queue<int> q;
    //     // root add
    //     q.push(src);
    //     visb[src] = true;

    //     while(!q.empty()){
    //         int node = q.front();
    //         q.pop();
    //         cout<< node << " ";
    //         for(auto e: l[node]){
    //             if(!visb[e]){
    //                 visb[e] = true;
    //                 q.push(e);
    //             }
    //         }
    //     }
    //     cout << endl;
    // }

    // //dfs print  // g -- > inside class l
    // void dfs(int src, vector<bool>& vis){
    //     vis[src] = true;
    //     cout << src << " ";
    //     for(auto e: l[src]){
    //         if(!vis[e]){
    //             dfs(e, vis);
    //         }
    //     }

    //     cout << endl;
    // }

    bool iscycle(int src, int par, vector<bool>& vis){
        vis[src] = true;

        for(auto e : l[src]){
            if(!vis[e]){
                if(iscycle(e, src, vis)){
                    return true;
                }
            }
            else if(e != par){
                return true;
            }
        }
        return false;
    }

    bool cyclehelper(int v){
        vector<bool> vis(v, false);
        for( int i = 0; i < v; i++){
            if(!vis[i]){
                if(iscycle(0, -1, vis)){
                    return true;
                }
            }
        }
        return false;
    }
};

int main() {

    int v = 3;
    Graph g(v);

    g.edge(0,2);
    g.edge(0,1);

    // g.helper(v);
    g.cyclehelper(v);

    return 0;

}
