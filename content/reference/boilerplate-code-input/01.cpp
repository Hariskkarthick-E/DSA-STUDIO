#include <bits/stdc++.h>

using namespace std;

// number digits
void numberdigits(){

}

// string words through loop to vector
void stringtowordloop(){

}

// string words to vector through sstream
void stringtowordstream(){

}

// hybrid string : 12:30
void hybridstring(){

}

// string helper
void stringhelper(){
    cout << "What to perform (1.stream sentence 2. stream loop 3. hybrid string) :";
    int z;
    cin >> z;

    if(z == 1){
        stringtowordstream();

    }else if(z == 2){
        stringtowordloop();

    }else if(z == 3){
        hybridstring();

    }else{
        cout << "you gave wrong input by the way." << endl;
    }
}

// matrix
void matrix(){

}

// linked list
void linkedlist(){

}

// tree
void tree(){

}

// graph
void graph(){

}

int main(){

    bool breaker = false;

    while(breaker != true){

        cout << "what input you want to get?" << endl;
        cout << "1. String--wordvector(hybrid, loop and sstream) 2. Numberdigits 3.Matrix 2d 4.LinkedList 5.Tree 6.Graph :=";

        int a;
        cin >> a;

        if(a == 1){

            stringhelper();

        }else if(a == 2){

            numberdigits();

        }else if(a == 3){

            matrix();

        }else if(a == 4){

            linkedlist();

        }else if(a == 5){

            tree();

        }else if(a == 6){

            graph();

        }else{

            cout << "Invalid option by the way" << endl;
        }

        cout << "Do you want to continue : (0 - stop anything else to continue) :=";

        int x;
        cin >> x;

        if(x == 0){
            breaker = true;
        }
    }

    return 0;
}
