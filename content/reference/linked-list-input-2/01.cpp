#include <iostream>
#include <vector>

using namespace std;

class ListNode{
public:
    int value;
    ListNode* next;
    ListNode(int value){
        this->value = value;
        next = nullptr;
    }
};

ListNode* linkedlist_input(vector<int> arr){
    ListNode* head = nullptr;
    ListNode* tail = nullptr;

    for( int i = 0; i < arr.size(); i++ ){
        ListNode* node = new ListNode(arr[i]);

        if(head == nullptr){
            head = node;
            tail = node;
        } else {
            tail->next = node;
            tail = tail->next;
        }
    }
    return head;
}

void linkedlist_print(ListNode* head){
    ListNode* tail = head;
    cout << "You have printed linked list : ";
    while( tail != nullptr ){
        cout << tail->value << " ";
        tail = tail->next;
    }
}

int main() {

    cout << "enter the size of the linked list :";
    int x;
    cin >> x;

    vector<int> arr;
    cout << "Please enter your elements : " << endl;
    for( int i = 0; i < x; i++ ){
        int a;
        cin >> a;
        arr.push_back(a);
    }

    ListNode* head = linkedlist_input(arr);
    linkedlist_print(head);

    return 0;
}
