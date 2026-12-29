#include <iostream>
#include <vector>
#include <queue>

using namespace std;

class TreeNode{
public:
    int value;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int value){
        this->value = value;
        left = nullptr;
        right = nullptr;
    }
};

TreeNode* treecreation(vector<int> elements){

    if(elements.empty()) return nullptr;

    TreeNode* root = new TreeNode(elements[0]);
    queue<TreeNode*> q;
    q.push(root);
    int i = 1;
    while( !q.empty() ){
        TreeNode* curr = q.front();
        q.pop();
        if( elements.size() > i ){
            TreeNode* newnode = new TreeNode(elements[i]);
            curr->left = newnode;
            q.push(newnode);
            i++;
        }
        if( elements.size() > i ){
            TreeNode* newnode = new TreeNode(elements[i]);
            curr->right = newnode;
            q.push(newnode);
            i++;
        }       
    }

    return root;
}

void preorder_print(TreeNode* root){
    if( root == nullptr ) return;

    cout << root->value << " ";
    preorder_print(root->left);
    preorder_print(root->right);
}

int main() {

    // size given
    int x;
    cout << "Enter the size of the tree elements : ";
    cin >> x;

    vector<int> elements;
    cout << "Enter your tree elements size is "<< x << " : ";
    for( int i = 0; i < x; i++ ){
        int a;
        cin >> a;
        elements.push_back(a);
    }

    // creation of a tree
    TreeNode* root = treecreation(elements);

    // printing tree
    cout << "The elements in the tree are : ";
    preorder_print(root);

    return 0;
}
