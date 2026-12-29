void bellmanFord(Graph* g, int source){

    vector<int> distance(g->v, INT_MAX);

    distance[source] = 0;

    for(int i = 1; i <= g->v - 1; i++){

        for(int node = 0; node < g->v; node++){

            for(auto neighbour : g->l[node]){

                int next = neighbour.first;
                int weight = neighbour.second;

                if(distance[node] != INT_MAX &&
                   distance[node] + weight < distance[next]){

                    distance[next] = distance[node] + weight;
                }
            }
        }
    }

    cout << "\nShortest Distance\n";

    for(int i = 0; i < g->v; i++){
        cout << i << " -> " << distance[i] << endl;
    }
}
