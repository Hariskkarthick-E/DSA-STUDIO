#include <bits/stdc++.h>

using namespace std;

int main() {
    int decimel;
    cin >> decimel;

    string binary;

    while( decimel > 0 ){
        binary += (to_string(decimel % 2));
        decimel = decimel / 2;
    }

    for( int i = binary.length() - 1; i >= 0; i-- ){
        cout << binary[i];
    }

    return 0;
}
