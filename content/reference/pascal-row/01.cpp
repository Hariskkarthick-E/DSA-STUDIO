    cout << "Pascal Row = ";

    long long current = 1;

    for(int k = 0; k <= n; k++)
    {
        cout << current << " ";

        current = current * (n - k) / (k + 1);
    }

    cout << endl;
