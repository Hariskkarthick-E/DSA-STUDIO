int primMST(Graph* g){

    vector<bool> inMST(g->v, false);
    priority_queue<pair<int,int>>, vector<pair<int,int>>,greater<pair<int,int>>> pq;
    pq.push({0,0});
    int mstCost = 0;
    while(!pq.empty()){
        int weight = pq.top().first;
        int node = pq.top().second;
        pq.pop();

        if(inMST[node])
            continue;

        inMST[node] = true;
        mstCost += weight;
        for(auto neighbour : g->l[node]){
            int next = neighbour.first;
            int nextWeight = neighbour.second;
            if(!inMST[next]){
                pq.push({nextWeight,next});
            }
        }
    }

    return mstCost;
}
