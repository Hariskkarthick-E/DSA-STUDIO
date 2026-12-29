#include <bits/stdc++.h>

using namespace std;

int main() {
    // matrix input 
    int m, n;
    cin >> m >> n;
    vector<vector<int>> mat(m, vector<int>(n, 0));
    for( int i = 0; i < m; i++){
        for( int j = 0; j < n; j++){
            int x;
            cin >> x;
            mat[i][j] = x;
        }
    }
    cout << "print" << endl;
    // matrix print
    for( int i = 0; i < m; i++){
        for( int j = 0; j < n; j++){
            cout << mat[i][j] << " ";
        }
        cout << endl;
    }
    cout << "transpose" << endl;
    // transpose
    for( int j = 0; j< n; j++){
        for(int i = 0; i < m; i++){
            cout << mat[i][j] << " ";
        }
        cout << endl;
    }

    // diagonal 
    cout << "diagonal" << endl;
    for( int i = 0; i < m; i++){
        for ( int j = 0; j < n; j++){
            if((j == i) || (j == n - 1 - i)){
                cout << mat[i][j] << " ";
            }
        }
    }
    cout << endl;

    return 0;
}
