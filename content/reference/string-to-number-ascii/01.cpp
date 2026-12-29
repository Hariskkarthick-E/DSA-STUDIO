#include <bits/stdc++.h>

using namespace std;

int main() {
    string str;
    cin >> str;
    int number = 0;

    for( int i = 0; i < str.length() ; i++){
        number = number * 10 + (str[i] - '0');
    }

    cout << number ;
    return 0;
}
