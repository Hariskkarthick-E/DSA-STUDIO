#include <bits/stdc++.h>

using namespace std;

class ListNode{
public:
    int val;
    ListNode* next;
    ListNode(int val){
        this->val = val;
        next = nullptr;
    }
};

/* Method functions by the way  */
namespace LinkedList{
        ListNode* insertinput( ListNode* head, int val ){
        ListNode* node = new ListNode(val);
        if(head == nullptr) return node;

        ListNode* tail = head;

        while(tail->next != nullptr){
            tail = tail->next;
        }

        tail->next = node;
        tail = tail->next;
        return head;
    }

    void printNodes(ListNode* head){
        if(head == nullptr) cout << " ";
        ListNode* tail = head;

        while( tail != nullptr ){
            cout<<tail->val<< " ";
            tail = tail->next;
        }
    }
}

int main() {
    // input 
    int x;
    cin >> x;
    
    ListNode* head = new ListNode(x);

    while(cin >> x){
        head = LinkedList::insertinput(head, x);
    }
    
    LinkedList::printNodes(head);

    return 0;
}
