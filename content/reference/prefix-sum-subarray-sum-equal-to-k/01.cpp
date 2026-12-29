#include <bits/stdc++.h>

using namespace std;

int main(){
    vector<int> arr;
    int k;
    int x;
    cin >> x;

    for( int i = 0; i< x; i++){
        int a;
        cin >> a;
        arr.push_back(a);
    }

    cin >> k;

    unordered_map<int, int> mp;

    int prefixsum = 0;
    int count = 0;

    mp[0] = 1;

    for( int i = 0; i < x; i++){
        prefixsum += arr[i];

        if(mp.count(prefixsum - k)){
            count += mp[prefixsum-k];
        }

        mp[prefixsum]++;

    }

    cout << count ;
    return 0;
}

