#include <bits/stdc++.h>

using namespace std;

class Graph{
public:
    int v;
    list<int>* l;
    Graph( int v ){
        this->v = v;
        l = new list<int> [v];
    }
};

void graph_creation(vector<pair<int, int>>& edges, Graph* g){
    for(auto edge : edges){
        int u = edge.first;
        int v = edge.second;

        g->l[u].push_back(v);
        g->l[v].push_back(u);
    }
}

void print_graph(Graph* g){
    cout << "\nAdjacency List:\n";

    for(int i = 0; i < g->v; i++){
        cout << i << " -> ";

        for(auto vertex : g->l[i]){
            cout << vertex << " ";
        }

        cout << endl;
    }
}

int main() {

    // vector input
    // using pairs hope that works
    vector<pair<int, int>> edges;
    int e, v;
    cout << "How many vertices and edges are you going to have inside graph ( v e ): ";
    cin >> v >> e;

    for(int i = 0; i < e; i++){
        cout << "enter edge" << i + 1 << endl;
        int u, v;
        cin >> u >> v;
        edges.emplace_back(u, v);
    }

    Graph* g = new Graph(v);

    graph_creation(edges, g);

    print_graph(g);
    return 0;
}
