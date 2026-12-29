#include <bits/stdc++.h>

using namespace std;

int main(){

    int number;
    cin >> number;

    int reversednumber = 0;

    while( number > 0 ){
        int lastdigit = number % 10;
        reversednumber = 10 * reversednumber + lastdigit;
        number = number / 10;
    }

    cout << "reversed number :" << reversednumber << " ";

    return 0;
}
