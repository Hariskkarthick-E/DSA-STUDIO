#include <bits/stdc++.h>

using namespace std;

int main() {
    int number ;
    cin >> number;
    int i = 0;
    int decimel =0;
    while( number > 0){
        int n = number % 10;
        decimel = decimel + (n * pow(2, i));
        number = number / 10;
        i++;
    }

    cout << decimel;

    return 0;
}
