#include <bits/stdc++.h>

using namespace std;

int main() {
    // input of the string 
    // for single word
    string str;
    cin >> str;

    // for a line sentence 
    string str;
    getline(cin, str);

    vector<string> words;
    string word;

    stringstream ss(str);

    while (ss >> word){
        words.push_back(word);
    }

    for( string e : words ){
        cout << e << " ";
    }

    return 0;
}
