/*
=========================================================
            CODING REFERENCE SHEET (C++)
=========================================================

---------------------- EASY ----------------------

01. Even or Odd
// Input: n
// if(n % 2 == 0) -> Even
// else -> Odd

--------------------------------------------------

02. Sum of Digits
// while(n > 0)
// {
//     sum += n % 10;
//     n /= 10;
// }

--------------------------------------------------

03. Palindrome Check
// temp = n
// reverse = 0
// while(temp > 0)
// {
//     reverse = reverse * 10 + temp % 10;
//     temp /= 10;
// }
// reverse == n

--------------------------------------------------

04. Factorial
// fact = 1
// for(i = 1; i <= n; i++)
//     fact *= i;

--------------------------------------------------

05. Vowels & Consonants
// ch = tolower(ch)
// a,e,i,o,u -> Vowel
// else -> Consonant

--------------------------------------------------

06. Multiplication Table
// for(i = 1; i <= 10; i++)
//     cout << n << " x " << i << " = " << n*i;

--------------------------------------------------

07. Swap Two Numbers

// Method 1
// swap(a,b);

// Method 2
// temp = a;
// a = b;
// b = temp;

--------------------------------------------------

08. Even Numbers 1..N

// for(i = 2; i <= n; i += 2)
//     cout << i;

--------------------------------------------------

09. Leap Year

// if((year % 400 == 0) ||
//   (year % 4 == 0 && year % 100 != 0))

--------------------------------------------------

10. Handshake Problem

// answer = n * (n - 1) / 2;

--------------------------------------------------

11. Fibonacci Series

// a = 0
// b = 1
// next = a + b

--------------------------------------------------

12. Prime Number

// if(n < 2) Not Prime
// for(i = 2; i*i <= n; i++)
//     if(n%i==0)

--------------------------------------------------

13. Reverse Words

// stringstream
// vector<string>
// reverse(vector.begin(), vector.end())

--------------------------------------------------

14. Remove Duplicates

// sort()
// unique()
// erase()

OR

// unordered_set

--------------------------------------------------

49. 12 to 24 Hour Format

// Parse HH:MMAM/PM
// Handle:
// 12AM -> 00
// 12PM -> 12
// PM -> +12

--------------------------------------------------

52. Largest of Two Numbers

// max(a,b)

==================================================
                MEDIUM
==================================================

15. Reverse Each Word

// stringstream
// reverse(eachWord.begin(), eachWord.end())

--------------------------------------------------

16. GCD & LCM

// gcd = __gcd(a,b)
// lcm = (a*b)/gcd

--------------------------------------------------

17. Pyramid Pattern

// Outer loop -> rows
// Inner loop -> spaces
// Inner loop -> stars

--------------------------------------------------

18. Missing Number

// Sum Formula
// n*(n+1)/2

OR

// XOR Method

--------------------------------------------------

19. Row and Column Sum

// Nested loops

--------------------------------------------------

20. Left Rotate String

// rotate(str.begin(),
//        str.begin()+k,
//        str.end());

--------------------------------------------------

21. Armstrong Number

// Extract digits
// power(digit,count)
// compare

--------------------------------------------------

22. Second Largest

// largest
// secondLargest

--------------------------------------------------

23. Character Frequency

// unordered_map<char,int>

--------------------------------------------------

24. Digital Root

// while(n >= 10)
//     sum digits

OR

// Formula
// 1 + (n-1)%9

--------------------------------------------------

25. Number Triangle

// Nested loops

--------------------------------------------------

26. Anagram Strings

// sort both strings
// compare

OR

// frequency array

--------------------------------------------------

27. Prime Factorization

// for(i=2;i*i<=n;i++)
// while(n%i==0)

--------------------------------------------------

28. Matrix Transpose

// swap(matrix[i][j],matrix[j][i])

--------------------------------------------------

29. Move Zeros to End

// Two Pointer

--------------------------------------------------

30. Odd Occurring Element

// XOR all elements

--------------------------------------------------

31. Array Rotation

// reverse()
// reverse()
// reverse()

--------------------------------------------------

32. Number Pattern

// Nested loops

--------------------------------------------------

33. Two Sum

// unordered_map

--------------------------------------------------

34. Roman Numeral

// HashMap
// Traverse

--------------------------------------------------

50. Nth Best Selling Product

// sort descending

OR

// priority_queue

--------------------------------------------------

51. Rank Transform of Array

// copy
// sort
// map value -> rank

--------------------------------------------------

53. Postfix Evaluation

// stack<int>
// operators

==================================================
                    HARD
==================================================

35. Count Sundays

// Calendar Logic

--------------------------------------------------

36. Longest Unique Substring

// Sliding Window
// unordered_map

--------------------------------------------------

37. Balanced Brackets

// stack<char>

--------------------------------------------------

38. Spiral Matrix Print

// top bottom left right

--------------------------------------------------

39. Caesar Cipher

// (c-'a'+k)%26

--------------------------------------------------

40. Run-Length Encoding

// Count consecutive chars

--------------------------------------------------

41. First Non-Repeating Character

// frequency
// second traversal

--------------------------------------------------

42. Sort 0s 1s 2s

// Dutch National Flag

--------------------------------------------------

43. Longest Common Prefix

// sort strings
// compare first & last

--------------------------------------------------

44. Subarray with Given Sum

// Prefix Sum + HashMap

OR

// Sliding Window (positive only)

--------------------------------------------------

45. Stack Using Queues

// Two queues

OR

// One queue

--------------------------------------------------

46. Word Frequency Count

// unordered_map<string,int>

--------------------------------------------------

47. Next Greater Element

// Monotonic Stack

--------------------------------------------------

48. Decode the String

// stack<char>

OR

// stack<string>
// stack<int>

==================================================
                STL QUICK REFERENCE
==================================================

// sort(v.begin(), v.end());
// reverse(v.begin(), v.end());
// rotate(begin, middle, end);
// max(a,b)
// min(a,b)
// swap(a,b)
// __gcd(a,b)
// accumulate(v.begin(),v.end(),0)
// unique()
// erase()
// find()
// binary_search()
// lower_bound()
// upper_bound()

==================================================
           COMMON DATA STRUCTURES
==================================================

// vector
// stack
// queue
// deque
// priority_queue
// unordered_map
// unordered_set
// map
// set

==================================================
