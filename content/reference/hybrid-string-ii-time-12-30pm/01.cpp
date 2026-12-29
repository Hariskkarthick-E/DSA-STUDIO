#include <bits/stdc++.h>

using namespace std;

int main() {

    string str;
    cin >> str;

    cout << "hours :" << stoi(str.substr(0, 2))<< endl;
    cout << "minutes :" << stoi(str.substr(3, 5)) << endl;
    cout << "AM/PM :" << str.substr(5, 7) << endl;

    return 0;
}
