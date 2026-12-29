#include <vector>
#include <bits/stdc++.h>
#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

int main() {
    int number;
    cin >> number;

    vector<int> digits;

    while( number > 0) {
        int n = number % 10;
        digits.push_back(n);
        number = number / 10;
    }

    reverse(digits.begin() , digits.end());

    for( int digit : digits ){
        cout << digit << " ";
    }

    return 0;
}
