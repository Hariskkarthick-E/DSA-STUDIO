//quick sort -- choose pivot one function

int partition(vector<int>& arr, int left, int right){
    // last element be pivot
    int pivot = arr[right];
    // let i be left - 1
    int i = left - 1;
    // for j left -> pivot
    for (int j = left; j < right; j++){
        //if j < pivot
        if(arr[j] < pivot){
            i++;
            swap(arr[i], arr[j]);
        }
    }
    // i++ and also swap arr[i] , arr[j]
    //break loop swap now arr[i+1] , arr[right]
    swap(arr[i+1], arr[right]);

    return i + 1;
}

void quick_sort(vector<int>& arr, int left, int right){
    if(left >= right) return;

    int pi = partition(arr, left, right);

    quick_sort(arr, left, pi -1);
    quick_sort(arr, pi + 1, right);
}

