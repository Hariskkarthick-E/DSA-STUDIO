void dijkstra(Graph* g, int source){

    vector<int> distance(g->v, INT_MAX);

    priority_queue<
        pair<int,int>,
        vector<pair<int,int>>,
        greater<pair<int,int>>
    > pq;

    distance[source] = 0;

    pq.push({0, source});

    while(!pq.empty()){

        int node = pq.top().second;
        pq.pop();

        for(auto neighbour : g->l[node]){

            int next = neighbour.first;
            int weight = neighbour.second;

            if(distance[node] + weight < distance[next]){

                distance[next] = distance[node] + weight;

                pq.push({distance[next], next});
            }
        }
    }

    cout << "\nShortest Distance\n";

    for(int i = 0; i < g->v; i++)
        cout << i << " -> " << distance[i] << endl;
}
