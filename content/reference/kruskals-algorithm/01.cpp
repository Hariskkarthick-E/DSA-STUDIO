#include <bits/stdc++.h>
using namespace std;

class Edge{
public:
    int u, v, wt;

    Edge(int u, int v, int wt){
        this->u = u;
        this->v = v;
        this->wt = wt;
    }
};

// Comparator for sorting edges by weight
bool compare(Edge a, Edge b){
    return a.wt < b.wt;
}

class Graph{
public:
    int v;
    vector<Edge> edges;

    Graph(int v){
        this->v = v;
    }
};

void graph_creation(vector<Edge>& input, Graph* g){

    for(auto edge : input){
        g->edges.push_back(edge);
    }
}

// Find with Path Compression
int find(vector<int>& parent, int x){

    if(parent[x] == x)
        return x;

    return parent[x] = find(parent, parent[x]);
}

// Union by Rank
void Union(vector<int>& parent, vector<int>& rank, int a, int b){

    int pa = find(parent, a);
    int pb = find(parent, b);

    if(pa == pb)
        return;

    if(rank[pa] > rank[pb]){

        parent[pb] = pa;

    }
    else if(rank[pb] > rank[pa]){

        parent[pa] = pb;

    }
    else{

        parent[pb] = pa;
        rank[pa]++;
    }
}

void kruskal(Graph* g){

    sort(g->edges.begin(), g->edges.end(), compare);

    vector<int> parent(g->v);
    vector<int> rank(g->v,0);

    for(int i = 0; i < g->v; i++){
        parent[i] = i;
    }

    int mstCost = 0;
    int count = 0;

    cout << "\nEdges in MST:\n";

    for(auto edge : g->edges){

        if(count == g->v - 1)
            break;

        int u = edge.u;
        int v = edge.v;
        int wt = edge.wt;

        if(find(parent,u) != find(parent,v)){

            Union(parent,rank,u,v);

            mstCost += wt;
            count++;

            cout << u << " - " << v << " : " << wt << endl;
        }
    }

    cout << "\nMinimum Cost = " << mstCost << endl;
}

int main(){

    int v,e;

    cout << "Enter Vertices and Edges : ";
    cin >> v >> e;

    vector<Edge> input;

    for(int i = 0; i < e; i++){

        int u,v1,wt;

        cout << "Enter Edge " << i+1 << " (u v wt): ";
        cin >> u >> v1 >> wt;

        input.push_back(Edge(u,v1,wt));
    }

    Graph* g = new Graph(v);

    graph_creation(input,g);

    kruskal(g);

    return 0;
}
