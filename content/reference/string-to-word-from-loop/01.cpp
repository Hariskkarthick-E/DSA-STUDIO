#include <bits/stdc++.h>

using namespace std;

int main() {

    string str;
    getline(cin, str);

    vector<string> words;
    string word;
    for( int i = 0; i < str.length() ; i++){
        
        if(str[i] != ' '){
            word = word + str[i];
        }
        else {
            words.push_back(word);
            word.clear();
        }
    }

    if( !word.empty() ){
        words.push_back(word);
    }

    for( string word : words ){
        cout << "[" << word << "]";
    }

    return 0;
}
