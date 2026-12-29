# DSA Studio test cases

Open **All problems → Judge ready → Practise typing**. Choose **Test cases** above the editor to copy raw input or expected output, run one case, or edit a personal copy.

The quotes below show the boundaries of each string. Spaces matter, and `\n` represents a line break. Leave out the quotes when entering data. The judge ignores one final newline. Each method includes a temporary wrapper, while programs require main().

## Kadane’s Algorithm · kadanes-algorithm

**Full program**

count followed by the integers. Print the maximum contiguous sum, allowing an empty subarray

The saved loop starts at zero. Add input and print maxsum.

| Input | Expected output |
| --- | --- |
| `"8 -2 -3 4 -1 -2 1 5 -3"` | `"7"` |
| `"3 -4 -2 -5"` | `"0"` |
| `"1 9"` | `"9"` |
| `"0"` | `"0"` |

## Prefix sum - subarray sum equal to K · prefix-sum-subarray-sum-equal-to-k

**Full program**

count followed by the integers and target k

| Input | Expected output |
| --- | --- |
| `"3 1 1 1 2"` | `"2"` |
| `"3 1 -1 0 0"` | `"3"` |
| `"4 0 0 0 0 0"` | `"10"` |
| `"2 3 7 6"` | `"0"` |

## Simpler Optimised Prefix Sum to target K · simpler-optimised-prefix-sum-to-target-k

**Method** · `Solution().subarraySum(v,k)`

count followed by the integers and target k

| Input | Expected output |
| --- | --- |
| `"3 1 1 1 2"` | `"2"` |
| `"3 1 -1 0 0"` | `"3"` |
| `"4 0 0 0 0 0"` | `"10"` |
| `"2 3 7 6"` | `"0"` |

## Cart-items Total · cart-items-total

**Full program**

price count, id and integer price pairs, then cart count and id quantity pairs

| Input | Expected output |
| --- | --- |
| `"2 A 10 B 5 2 A 2 B 3"` | `"Cart Total: 35"` |
| `"1 X 7 2 X 1 X 3"` | `"Cart Total: 28"` |
| `"1 A 5 0"` | `"Cart Total: 0"` |

## Djikstra Algorithm · djikstra-algorithm

**Method** · `dijkstra(g,source)`

vertex count, edge count, then zero-based u v weight triples then source. Directed Graph with v and weighted l is supplied. Nonnegative weights

| Input | Expected output |
| --- | --- |
| `"1 0 0"` | `"\nShortest Distance\n0 -> 0"` |
| `"3 3 0 1 5 0 2 1 2 1 2 0"` | `"\nShortest Distance\n0 -> 0\n1 -> 3\n2 -> 1"` |
| `"3 1 1 2 0 1"` | `"\nShortest Distance\n0 -> 2147483647\n1 -> 0\n2 -> 0"` |

## BellamFord Algorithm · bellamford-algorithm

**Method** · `bellmanFord(g,source)`

vertex count, edge count, then zero-based u v weight triples then source. Directed Graph with v and weighted l is supplied. No negative cycles

| Input | Expected output |
| --- | --- |
| `"1 0 0"` | `"\nShortest Distance\n0 -> 0"` |
| `"3 3 0 1 5 0 2 1 2 1 2 0"` | `"\nShortest Distance\n0 -> 0\n1 -> 3\n2 -> 1"` |
| `"3 1 1 2 0 1"` | `"\nShortest Distance\n0 -> 2147483647\n1 -> 0\n2 -> 0"` |
| `"3 3 0 1 6 0 2 8 1 2 -3 0"` | `"\nShortest Distance\n0 -> 0\n1 -> 6\n2 -> 3"` |

## Prim’s Algorithm · prims-algorithm

**Method** · `primMST(g)`

vertex count, edge count, then zero-based u v weight triples (connected, undirected). Weighted Graph supplied

Check the priority_queue template brackets.

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"0"` |
| `"3 3 0 1 4 1 2 2 0 2 1"` | `"3"` |
| `"4 4 0 1 3 1 2 -2 2 3 4 0 3 9"` | `"5"` |

## Kruskal’s Algorithm · kruskals-algorithm

**Full program**

vertex count, edge count, then zero-based u v weight triples for a connected undirected graph

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"Enter Vertices and Edges : \nEdges in MST:\n\nMinimum Cost = 0"` |
| `"3 3 0 1 4 1 2 2 0 2 1"` | `"Enter Vertices and Edges : Enter Edge 1 (u v wt): Enter Edge 2 (u v wt): Enter Edge 3 (u v wt): \nEdges in MST:\n0 - 2 : 1\n1 - 2 : 2\n\nMinimum Cost = 3"` |
| `"4 4 0 1 3 1 2 -2 2 3 4 0 3 9"` | `"Enter Vertices and Edges : Enter Edge 1 (u v wt): Enter Edge 2 (u v wt): Enter Edge 3 (u v wt): Enter Edge 4 (u v wt): \nEdges in MST:\n1 - 2 : -2\n0 - 1 : 3\n2 - 3 : 4\n\nMinimum Cost = 5"` |

## Disjoint Set - Union find · disjoint-set-union-find

**Method** · `Disjoinset.unionbyrank / find`

n, union count, pairs, then a pair to query (1 if connected)

Check rank initialization and parent assignments in your draft.

| Input | Expected output |
| --- | --- |
| `"3 0 0 1"` | `"0"` |
| `"4 2 0 1 1 2 0 2"` | `"1"` |
| `"5 2 1 3 0 4 3 4"` | `"0"` |
| `"1 0 0 0"` | `"1"` |

## CRUD (6) Operation in LL · crud-6-operation-in-ll

**Method** · `ListNode insert/delete methods`

count followed by the integers then FRONT x, BACK x, INSERT position x, FIRST, LAST or DELETE position. Positions start at 1

Use one-based positions for both insertion and deletion.

| Input | Expected output |
| --- | --- |
| `"0 FRONT 8"` | `"8"` |
| `"2 1 2 BACK 3"` | `"1 2 3"` |
| `"3 1 3 4 INSERT 2 2"` | `"1 2 3 4"` |
| `"1 7 FIRST"` | `"EMPTY"` |
| `"3 4 5 6 LAST"` | `"4 5"` |
| `"3 7 8 9 DELETE 2"` | `"7 9"` |

## Rotate Circular LL · rotate-circular-ll

**Full program**

positive size, names, command count, then CALL or ROTATE k

| Input | Expected output |
| --- | --- |
| `"3 A B C 3 CALL ROTATE 1 CALL"` | `"Called:A C \nCurrent:A"` |
| `"1 X 2 CALL CALL"` | `"Called:X X \nCurrent:X"` |
| `"4 A B C D 1 ROTATE 6"` | `"Called:\nCurrent:C"` |

## Split circular LL into two circular LL from Mid · split-circular-ll-into-two-circular-ll-from-mid

**Full program**

size (at least 2), then values

| Input | Expected output |
| --- | --- |
| `"2 4 8"` | `"First Half:4 \nSecond Half:8 \nBoth Circular: Yes"` |
| `"5 1 2 3 4 5"` | `"First Half:1 2 3 \nSecond Half:4 5 \nBoth Circular: Yes"` |
| `"4 7 7 2 1"` | `"First Half:7 7 \nSecond Half:2 1 \nBoth Circular: Yes"` |

## Linked List Input · linked-list-input

**Full program**

one or more integers until EOF, without a count

| Input | Expected output |
| --- | --- |
| `"7"` | `"7 "` |
| `"1 2 3"` | `"1 2 3 "` |
| `"-2 0 -2 4"` | `"-2 0 -2 4 "` |

## Linked List input · linked-list-input-2

**Method** · `linkedlist_input(v)`

count followed by the integers (include ListNode)

| Input | Expected output |
| --- | --- |
| `"0"` | `"EMPTY"` |
| `"1 42"` | `"42"` |
| `"4 3 1 1 -5"` | `"3 1 1 -5"` |
| `"3 0 2 0"` | `"0 2 0"` |

## Queue from two stacks · queue-from-two-stacks

**Full program**

command count then ENQUEUE x or DEQUEUE

| Input | Expected output |
| --- | --- |
| `"1 DEQUEUE"` | `"Served :\nPending :0"` |
| `"3 ENQUEUE 2 ENQUEUE 4 DEQUEUE"` | `"Served :2 \nPending :1"` |
| `"6 ENQUEUE 1 ENQUEUE 2 DEQUEUE ENQUEUE 3 DEQUEUE DEQUEUE"` | `"Served :1 2 3 \nPending :0"` |

## Max K window Subarray - Deque · max-k-window-subarray-deque

**Full program**

count, window size, then integers

| Input | Expected output |
| --- | --- |
| `"8 3 1 3 -1 -3 5 3 6 7"` | `"3 3 5 5 6 7 "` |
| `"3 1 -1 0 2"` | `"-1 0 2 "` |
| `"3 3 3 3 2"` | `"3 "` |

## Max and Min K window · max-and-min-k-window

**Full program**

size, window size, then values. Spread is global max minus global min

Check the deque indices and expiration condition for minimum values.

| Input | Expected output |
| --- | --- |
| `"3 2 4 1 3"` | `"Window Maxima:4 3 \nWindow Minima:1 1 \nMax Spread :3"` |
| `"1 1 7"` | `"Window Maxima:7 \nWindow Minima:7 \nMax Spread :0"` |
| `"4 2 -2 3 0 5"` | `"Window Maxima:3 3 5 \nWindow Minima:-2 0 0 \nMax Spread :7"` |

## Next greatest Temperature · next-greatest-temperature

**Method** · `dailyTemperatures(v)`

count followed by the integers

| Input | Expected output |
| --- | --- |
| `"8 73 74 75 71 69 72 76 73"` | `"1 1 4 2 1 1 0 0"` |
| `"3 40 40 30"` | `"0 0 0"` |
| `"1 80"` | `"0"` |

## Boarding Passengers · boarding-passengers

**Full program**

command count then REGULAR id, VIP id, BOARD or QUIT

| Input | Expected output |
| --- | --- |
| `"0"` | `"Boarded: \nQuit: \nWaiting: "` |
| `"4 REGULAR 1 VIP 2 BOARD QUIT"` | `"Boarded: 2 \nQuit: 1 \nWaiting: "` |
| `"3 REGULAR 4 REGULAR 3 VIP 5"` | `"Boarded: \nQuit: \nWaiting: 5 4 3 "` |

## Pallindrome Check · pallindrome-check

**Full program**

one word

| Input | Expected output |
| --- | --- |
| `"level"` | `"Palindrome:1\nMismatched Pairs: 0"` |
| `"abcd"` | `"Palindrome:0\nMismatched Pairs: 2"` |
| `"abca"` | `"Palindrome:0\nMismatched Pairs: 1"` |

## DFS - In, Post, Pre Order Traversal · dfs-in-post-pre-order-traversal

**Full program**

level-order values with N for missing children, starting with an integer root

| Input | Expected output |
| --- | --- |
| `"5"` | `"5 \n5 \n5 \nsum : 5 count1"` |
| `"1 2 3"` | `"2 1 3 \n1 2 3 \n2 3 1 \nsum : 6 count3"` |
| `"4 N 6 5"` | `"4 5 6 \n4 6 5 \n5 6 4 \nsum : 15 count3"` |

## InOrder Input - Tree · inorder-input-tree

**Full program**

level-order values with N for missing children, starting with an integer root then print inorder values with single spaces

Add inorder output after your input loop.

| Input | Expected output |
| --- | --- |
| `"5"` | `"5"` |
| `"1 2 3"` | `"2 1 3"` |
| `"4 N 6 5"` | `"4 5 6"` |

## Height, leaves, internal count · height-leaves-internal-count

**Method** · `height, leaves, internalcount`

level-order values with N for missing children, starting with an integer root (include TreeNode)

Use edge height. Check the extra parenthesis in height.

| Input | Expected output |
| --- | --- |
| `"1"` | `"0 1 0"` |
| `"2 1 3"` | `"1 2 1"` |
| `"4 N 5 N 6"` | `"2 1 2"` |

## Tree Terminologies · tree-terminologies

**Method** · `TreeNode::totalnodes / validbst`

level-order values with N for missing children, starting with an integer root (include TreeNode)

Include the constructor, totalnodes and validbst only. Output is node count and strict BST flag.

| Input | Expected output |
| --- | --- |
| `"5"` | `"1 1"` |
| `"5 2 8 1 3"` | `"5 1"` |
| `"3 5 2"` | `"3 0"` |
| `"5 5"` | `"2 0"` |

## Boundary Traversal · boundary-traversal

**Method** · `root->boundarydriver(root)`

level-order values with N for missing children, starting with an integer root (include the TreeNode class)

| Input | Expected output |
| --- | --- |
| `"9"` | `"9"` |
| `"1 2 3 4 5 6 7"` | `"1 2 4 5 6 7 3"` |
| `"1 N 2 N 3"` | `"1 3 2"` |
| `"8 4 N 2 N 1"` | `"8 4 2 1"` |

## Top View · top-view

**Method** · `root->topview(root)`

level-order values with N for missing children, starting with an integer root (include TreeNode)

The null-root branch must return a vector.

| Input | Expected output |
| --- | --- |
| `"1"` | `"1"` |
| `"1 2 3 4 5 6 7"` | `"4 2 1 3 7"` |
| `"4 N 5 N 6"` | `"4 5 6"` |

## Tree Input Technique · tree-input-technique

**Method** · `preorder_print(treecreation(v))`

count followed by the integers in complete-tree level order (include TreeNode)

| Input | Expected output |
| --- | --- |
| `"1 5"` | `"5 "` |
| `"6 1 2 3 4 5 6"` | `"1 2 4 5 3 6 "` |
| `"4 8 4 9 2"` | `"8 4 2 9 "` |

## Input Graph Undirected - degree, max degree, edges, vertex · input-graph-undirected-degree-max-degree-edges-vertex

**Full program**

vertex count, edge count, then zero-based endpoint pairs

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"Vertices: 1\nEdges: 0\nDegrees: 0\nMax Degree: 0"` |
| `"4 3 0 1 0 2 0 3"` | `"Vertices: 4\nEdges: 3\nDegrees: 3 1 1 1\nMax Degree: 3"` |
| `"5 2 1 2 2 3"` | `"Vertices: 5\nEdges: 2\nDegrees: 0 1 2 1 0\nMax Degree: 2"` |

## Graph Traversal - DFS & BFS · graph-traversal-dfs-bfs

**Method** · `g.helper(n)`

vertex count, edge count, then undirected zero-based pairs. Include your Graph class

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"0 0 "` |
| `"3 2 0 2 0 1"` | `"0 2 1 0 2 1 "` |
| `"4 3 0 1 0 2 1 3"` | `"0 1 3 2 0 1 2 3 "` |

## Cycle Detection · cycle-detection

**Method** · `g.cyclehelper(n)`

vertex count, edge count, then undirected zero-based pairs. Include your Graph class

Check that cyclehelper starts each disconnected component from its own vertex.

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"0"` |
| `"4 3 0 1 1 2 1 3"` | `"0"` |
| `"3 3 0 1 1 2 2 0"` | `"1"` |
| `"5 3 2 3 3 4 4 2"` | `"1"` |

## Connected Components · connected-components

**Method** · `g.helper(n)`

vertex count, edge count, then undirected zero-based pairs. Include your Graph class

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"0 \n0 1 "` |
| `"2 0"` | `"0 \n0 1 \n1 2 "` |
| `"3 2 0 1 1 2"` | `"0 1 2 \n\n\n0 1 2 1 "` |

## Disconnected Single n vertices · disconnected-single-n-vertices

**Method** · `g.helper(n)`

vertex count, edge count, then undirected zero-based pairs. Include your Graph class

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"0 \n0 \nAdded version of the disconnected ones only :0 "` |
| `"2 1 0 1"` | `"0 1 \n\n0 1 \nAdded version of the disconnected ones only :"` |
| `"3 1 0 1"` | `"0 1 \n\n0 1 \n2 \n2 \nAdded version of the disconnected ones only :2 "` |

## Graph-Input Version · graph-input-version

**Method** · `graph_creation(edges,g)`

vertex count, edge count and undirected endpoint pairs. Include Graph and graph_creation. Output is vertex degrees

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"0"` |
| `"3 2 0 1 1 2"` | `"1 2 1"` |
| `"4 2 0 2 1 2"` | `"1 1 2 0"` |

## CYCLE DETECTION - DFS · cycle-detection-dfs

**Method** · `cycliccheck(g,vis,-1,i)`

vertex count, edge count, then zero-based endpoint pairs (undirected). Graph with v and list<int>* l is supplied. 

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"0"` |
| `"4 3 0 1 1 2 1 3"` | `"0"` |
| `"3 3 0 1 1 2 2 0"` | `"1"` |
| `"5 3 2 3 3 4 4 2"` | `"1"` |

## Topological Sort - DFS · topological-sort-dfs

**Method** · `topologicaldfs(g,vis,i,s)`

vertex count, edge count, then zero-based endpoint pairs (directed). Graph with v and list<int>* l is supplied. Use acyclic inputs. Expected VALID for any correct topological order.

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"VALID"` |
| `"4 4 0 1 0 2 1 3 2 3"` | `"VALID"` |
| `"5 2 3 1 2 4"` | `"VALID"` |
| `"4 3 3 2 2 1 1 0"` | `"VALID"` |

## Cycle Detection - Directed - DFS · cycle-detection-directed-dfs

**Method** · `dfshelper(g)`

vertex count, edge count, then zero-based endpoint pairs (directed). Graph with v and list<int>* l is supplied. 

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"no cycle"` |
| `"3 3 0 1 1 2 0 2"` | `"no cycle"` |
| `"3 3 0 1 1 2 2 0"` | `"cycle present"` |
| `"4 2 1 2 2 1"` | `"cycle present"` |

## Topological sort - BFS (kahn algorithm) · topological-sort-bfs-kahn-algorithm

**Method** · `topologicalsort(g,result)`

vertex count, edge count, then zero-based endpoint pairs (directed). Graph with v and list<int>* l is supplied. Use acyclic inputs. Expected VALID for any correct topological order.

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"VALID"` |
| `"4 4 0 1 0 2 1 3 2 3"` | `"VALID"` |
| `"5 2 3 1 2 4"` | `"VALID"` |
| `"4 3 3 2 2 1 1 0"` | `"VALID"` |

## CYCLE DETECTION - BFS · cycle-detection-bfs

**Method** · `bfs_helper(g)`

vertex count, edge count, then zero-based endpoint pairs (undirected). Graph with v and list<int>* l is supplied. 

| Input | Expected output |
| --- | --- |
| `"1 0"` | `"0"` |
| `"4 3 0 1 1 2 1 3"` | `"0"` |
| `"3 3 0 1 1 2 2 0"` | `"1"` |
| `"5 3 2 3 3 4 4 2"` | `"1"` |

## Bubble Sort · bubble-sort

**Method** · `bubble_sort(v)`

count followed by the integers

Omit the local header, demo main and debug printing. Return the sorted vector.

| Input | Expected output |
| --- | --- |
| `"1 9"` | `"9"` |
| `"3 3 2 1"` | `"1 2 3"` |
| `"4 2 -1 2 0"` | `"-1 0 2 2"` |

## Selection Sort · selection-sort

**Method** · `selection_sort(v)`

count followed by the integers (nonempty, omit the local .h include)

| Input | Expected output |
| --- | --- |
| `"5 4 -3 0 4 1"` | `"-3 0 1 4 4"` |
| `"1 5"` | `"5"` |
| `"4 4 3 2 1"` | `"1 2 3 4"` |
| `"4 -2 0 0 5"` | `"-2 0 0 5"` |

## Insertion Sort · insertion-sort

**Method** · `insertion_sort(v)`

count followed by the integers (nonempty, omit the local .h include)

| Input | Expected output |
| --- | --- |
| `"5 4 -3 0 4 1"` | `"-3 0 1 4 4"` |
| `"1 5"` | `"5"` |
| `"4 4 3 2 1"` | `"1 2 3 4"` |
| `"4 -2 0 0 5"` | `"-2 0 0 5"` |

## Merge Sort · merge-sort

**Method** · `merge_sort(v,0,n-1)`

count followed by the integers (include the merge helper)

| Input | Expected output |
| --- | --- |
| `"5 4 -3 0 4 1"` | `"-3 0 1 4 4"` |
| `"1 5"` | `"5"` |
| `"4 4 3 2 1"` | `"1 2 3 4"` |
| `"4 -2 0 0 5"` | `"-2 0 0 5"` |

## Quick Sort · quick-sort

**Method** · `quick_sort(v,0,n-1)`

count followed by the integers

| Input | Expected output |
| --- | --- |
| `"5 4 -3 0 4 1"` | `"-3 0 1 4 4"` |
| `"1 5"` | `"5"` |
| `"4 4 3 2 1"` | `"1 2 3 4"` |

## Sieve of Erastothenes · sieve-of-erastothenes

**Method** · `countPrimes(n)`

n (inclusive)

| Input | Expected output |
| --- | --- |
| `"0"` | `"0"` |
| `"2"` | `"1"` |
| `"10"` | `"4"` |
| `"29"` | `"10"` |

## Prime Numbers · prime-numbers

**Method** · `isPrime(n)`

n (output 1 or 0)

| Input | Expected output |
| --- | --- |
| `"-3"` | `"0"` |
| `"1"` | `"0"` |
| `"2"` | `"1"` |
| `"49"` | `"0"` |
| `"97"` | `"1"` |

## GCD · gcd

**Method** · `gcd(a,b)`

a b

| Input | Expected output |
| --- | --- |
| `"48 18"` | `"6"` |
| `"0 9"` | `"9"` |
| `"17 13"` | `"1"` |
| `"8 8"` | `"8"` |

## Arithemetic modulo · arithemetic-modulo

**Full program**

integers a b m, positive modulus

Wrap the two print statements in main and read a, b, m.

| Input | Expected output |
| --- | --- |
| `"3 4 5"` | `"(a * b) mod m = 2\n(a + b) mod m = 2"` |
| `"0 7 3"` | `"(a * b) mod m = 0\n(a + b) mod m = 1"` |
| `"7 8 6"` | `"(a * b) mod m = 2\n(a + b) mod m = 3"` |

## Factorial · factorial

**Method** · `factorial(n)`

n from 0 to 20

| Input | Expected output |
| --- | --- |
| `"0"` | `"1"` |
| `"1"` | `"1"` |
| `"5"` | `"120"` |
| `"13"` | `"6227020800"` |

## Combination (nCr) · combination-ncr

**Method** · `nCr(a,b)`

n r

| Input | Expected output |
| --- | --- |
| `"5 2"` | `"10"` |
| `"6 0"` | `"1"` |
| `"3 5"` | `"0"` |
| `"10 8"` | `"45"` |

## Fast Power(base, exp, mod) · fast-power-base-exp-mod

**Method** · `fastPower(base,exp,mod)`

base exponent modulus

| Input | Expected output |
| --- | --- |
| `"2 10 1000"` | `"24"` |
| `"3 0 7"` | `"1"` |
| `"10 3 5"` | `"0"` |

## Pascal Row · pascal-row

**Full program**

zero-based row number

Wrap the loop in main and read n.

| Input | Expected output |
| --- | --- |
| `"0"` | `"Pascal Row = 1 "` |
| `"1"` | `"Pascal Row = 1 1 "` |
| `"4"` | `"Pascal Row = 1 4 6 4 1 "` |

## Binary to Decimel · binary-to-decimel

**Full program**

binary digits as an integer

| Input | Expected output |
| --- | --- |
| `"0"` | `"0"` |
| `"1010"` | `"10"` |
| `"11111"` | `"31"` |

## Decimel to Binary · decimel-to-binary

**Full program**

a nonnegative integer

Handle zero explicitly. Its binary representation is 0.

| Input | Expected output |
| --- | --- |
| `"0"` | `"0"` |
| `"1"` | `"1"` |
| `"10"` | `"1010"` |
| `"16"` | `"10000"` |

## Find divisors · find-divisors

**Full program**

a positive integer

| Input | Expected output |
| --- | --- |
| `"1"` | `"1 "` |
| `"12"` | `"1 2 3 4 6 12 "` |
| `"25"` | `"1 5 25 "` |

## Number to Digits · number-to-digits

**Full program**

a positive integer

| Input | Expected output |
| --- | --- |
| `"7"` | `"7 "` |
| `"102"` | `"1 0 2 "` |
| `"5000"` | `"5 0 0 0 "` |

## Reverse digits of numbers using loops · reverse-digits-of-numbers-using-loops

**Full program**

a nonnegative integer

| Input | Expected output |
| --- | --- |
| `"0"` | `"reversed number :0 "` |
| `"120"` | `"reversed number :21 "` |
| `"1234"` | `"reversed number :4321 "` |

## Stair Case Problem - (Intro) · stair-case-problem-intro

**Method** · `Staircaseproblem().stairmemo(n)`

positive n

| Input | Expected output |
| --- | --- |
| `"1"` | `"1"` |
| `"2"` | `"2"` |
| `"5"` | `"8"` |
| `"10"` | `"89"` |

## Tribonacci Sequence - (basic) · tribonacci-sequence-basic

**Method** · `Tribonacci().tribonacci(n)`

nonnegative n

Check that the next term uses all three previous values before shifting.

| Input | Expected output |
| --- | --- |
| `"0"` | `"0"` |
| `"2"` | `"1"` |
| `"3"` | `"2"` |
| `"5"` | `"7"` |

## Pattern 1 - Min cost climbing stairs · pattern-1-min-cost-climbing-stairs

**Method** · `mincosestaircase().minstair(v)`

count followed by the integers (at least two costs)

Keep just one minstair implementation in the class.

| Input | Expected output |
| --- | --- |
| `"2 5 3"` | `"3"` |
| `"3 10 15 20"` | `"15"` |
| `"10 1 100 1 1 1 100 1 1 100 1"` | `"6"` |

## Pattern 1 - House Robbery · pattern-1-house-robbery

**Method** · `HouseRobbery().houserobbery(v)`

count followed by the integers

| Input | Expected output |
| --- | --- |
| `"0"` | `"0"` |
| `"1 9"` | `"9"` |
| `"5 2 7 9 3 1"` | `"12"` |
| `"4 2 1 1 2"` | `"4"` |

## Pattern II - Unique Path · pattern-ii-unique-path

**Method** · `UniquePath().uniquepath(a,b)`

positive rows and columns

Keep just one uniquepath implementation in the class.

| Input | Expected output |
| --- | --- |
| `"1 1"` | `"1"` |
| `"3 7"` | `"28"` |
| `"5 1"` | `"1"` |
| `"3 3"` | `"6"` |

## Pattern II - Unique Path II · pattern-ii-unique-path-ii

**Method** · `Uniquewithobstacles().unique_path(grid)`

rows, columns, then cells in row order (1 blocks a cell)

| Input | Expected output |
| --- | --- |
| `"3 3 0 0 0 0 1 0 0 0 0"` | `"2"` |
| `"1 1 1"` | `"0"` |
| `"2 3 0 0 0 0 0 0"` | `"3"` |
| `"2 2 0 0 0 1"` | `"0"` |
| `"1 1 0"` | `"1"` |

## Pattern III - Longest Common Subsequence · pattern-iii-longest-common-subsequence

**Method** · `LCS().lcs(a,b)`

two words

Fix the table bounds and base cases before running.

| Input | Expected output |
| --- | --- |
| `"abcde ace"` | `"3"` |
| `"abc def"` | `"0"` |
| `"abba abba"` | `"4"` |
| `"aaa aa"` | `"2"` |

## Pattern III - Edit Distance · pattern-iii-edit-distance

**Method** · `editDistance().mineditdist(a,b)`

two words

| Input | Expected output |
| --- | --- |
| `"horse ros"` | `"3"` |
| `"abc abc"` | `"0"` |
| `"kitten sitting"` | `"3"` |

## Pattern IV - Longest Palindromic Subsequence · pattern-iv-longest-palindromic-subsequence

**Method** · `PalindromeSubsequence().palindromesubsequence(s)`

one word

Complete the interval recurrence in your draft.

| Input | Expected output |
| --- | --- |
| `"a"` | `"1"` |
| `"ab"` | `"1"` |
| `"bbbab"` | `"4"` |
| `"cbbd"` | `"2"` |
| `"racecar"` | `"7"` |

## Pattern IV - Longest Palindromic Subsequence (optimised) · pattern-iv-longest-palindromic-subsequence-optimised

**Method** · `LPSoptimised().lpsoptimised(s)`

one word

Check the descending loop condition and row swap before running.

| Input | Expected output |
| --- | --- |
| `"a"` | `"1"` |
| `"ab"` | `"1"` |
| `"bbbab"` | `"4"` |
| `"cbbd"` | `"2"` |
| `"racecar"` | `"7"` |

## Pattern V  - Longest Increasing Subsequence · pattern-v-longest-increasing-subsequence

**Method** · `lengthofLIS().lengthofLI(v)`

count followed by the integers (nonempty)

| Input | Expected output |
| --- | --- |
| `"8 10 9 2 5 3 7 101 18"` | `"4"` |
| `"3 7 7 7"` | `"1"` |
| `"4 1 2 3 4"` | `"4"` |

## Pattern VI - Partition array of maximum · pattern-vi-partition-array-of-maximum

**Method** · `DP().knapsack(v)`

count followed by the integers (equal partition, output 1 or 0)

| Input | Expected output |
| --- | --- |
| `"4 1 5 11 5"` | `"1"` |
| `"4 1 2 3 5"` | `"0"` |
| `"3 1 2 5"` | `"0"` |

## Pattern IV - Palindrome Substring · pattern-iv-palindrome-substring

**Method** · `palindromesubstring().countSubstring(s)`

one word, count nonempty palindromic substrings

Only count substrings whose end is at or after their start.

| Input | Expected output |
| --- | --- |
| `"a"` | `"1"` |
| `"abc"` | `"3"` |
| `"aaa"` | `"6"` |
| `"abba"` | `"6"` |

## string-words-to-vector · string-words-to-vector

**Full program**

a line of whitespace-separated words

Use only the getline input path.

| Input | Expected output |
| --- | --- |
| `"hello world"` | `"hello world "` |
| `"  one   two "` | `"one two "` |
| `"single"` | `"single "` |

## string-to-word-from-loop · string-to-word-from-loop

**Full program**

one line of words

| Input | Expected output |
| --- | --- |
| `"hello world"` | `"[hello][world]"` |
| `"DSA"` | `"[DSA]"` |
| `"one two three"` | `"[one][two][three]"` |

## String to Number (ASCII) · string-to-number-ascii

**Full program**

decimal digits

| Input | Expected output |
| --- | --- |
| `"00042"` | `"42"` |
| `"0"` | `"0"` |
| `"123456"` | `"123456"` |

## Hybrid String - time 12:30PM · hybrid-string-time-12-30pm

**Full program**

HH:MMAM or HH:MMPM

Print the AM/PM token you read into noon.

| Input | Expected output |
| --- | --- |
| `"12:30PM"` | `"hours :12\nminutes :30\nAM/PM :PM"` |
| `"01:05AM"` | `"hours :1\nminutes :5\nAM/PM :AM"` |
| `"09:00PM"` | `"hours :9\nminutes :0\nAM/PM :PM"` |

## Hybrid String II - time 12:30PM · hybrid-string-ii-time-12-30pm

**Full program**

HH:MMAM or HH:MMPM

| Input | Expected output |
| --- | --- |
| `"12:30PM"` | `"hours :12\nminutes :30\nAM/PM :PM"` |
| `"01:05AM"` | `"hours :1\nminutes :5\nAM/PM :AM"` |
| `"09:00PM"` | `"hours :9\nminutes :0\nAM/PM :PM"` |

## Input , print , transpose , diagonal · input-print-transpose-diagonal

**Full program**

rows, columns, then matrix values

| Input | Expected output |
| --- | --- |
| `"1 1 7"` | `"print\n7 \ntranspose\n7 \ndiagonal\n7 "` |
| `"2 2 1 2 3 4"` | `"print\n1 2 \n3 4 \ntranspose\n1 3 \n2 4 \ndiagonal\n1 2 3 4 "` |
| `"2 3 1 2 3 4 5 6"` | `"print\n1 2 3 \n4 5 6 \ntranspose\n1 4 \n2 5 \n3 6 \ndiagonal\n1 3 5 "` |

## Print all Subsets · print-all-subsets

**Method** · `printsubsets(rows,path,v,0)`

count followed by the integers (at most 10). Results are sorted lexicographically, one bracketed row per line

| Input | Expected output |
| --- | --- |
| `"0"` | `"[]"` |
| `"2 1 2"` | `"[]\n[1]\n[1 2]\n[2]"` |
| `"2 3 -1"` | `"[]\n[-1]\n[3]\n[3 -1]"` |

## Print all subsets - Duplicates version · print-all-subsets-duplicates-version

**Method** · `subset(v,path,rows,0)`

count followed by the integers (at most 10). Results are sorted lexicographically, one bracketed row per line

| Input | Expected output |
| --- | --- |
| `"0"` | `"[]"` |
| `"2 5 5"` | `"[]\n[5]\n[5 5]"` |
| `"3 2 1 2"` | `"[]\n[1]\n[1 2]\n[1 2 2]\n[2]\n[2 2]"` |

## Permutations of Elements · permutations-of-elements

**Method** · `permutations(v,0,rows)`

count followed by the integers (at most 7). Results are sorted lexicographically, one bracketed row per line

| Input | Expected output |
| --- | --- |
| `"1 7"` | `"[7]"` |
| `"2 2 1"` | `"[1 2]\n[2 1]"` |
| `"3 1 2 3"` | `"[1 2 3]\n[1 3 2]\n[2 1 3]\n[2 3 1]\n[3 1 2]\n[3 2 1]"` |

## N-Queen · n-queen

**Full program**

board size. Print boards in increasing column search order

| Input | Expected output |
| --- | --- |
| `"1"` | `"Q "` |
| `"2"` | `""` |
| `"3"` | `""` |
| `"4"` | `". Q . . \n. . . Q \nQ . . . \n. . Q . \n. . Q . \nQ . . . \n. . . Q \n. Q . . "` |

## Sudoku Solver · sudoku-solver

**Method** · `solvesudoku(board)`

nine rows with dots for blanks

| Input | Expected output |
| --- | --- |
| `"53..7.... 6..195... .98....6. 8...6...3 4..8.3..1 7...2...6 .6....28. ...419..5 ....8..79"` | `"534678912 672195348 198342567 859761423 426853791 713924856 961537284 287419635 345286179"` |
| `".34678912 672195348 198342567 859761423 426853791 713924856 961537284 287419635 345286179"` | `"534678912 672195348 198342567 859761423 426853791 713924856 961537284 287419635 345286179"` |
| `"64578.123 78321645. 21.453678 .61872534 537.64812 824135.67 1726483.5 3.8521746 4563.7281"` | `"645789123 783216459 219453678 961872534 537964812 824135967 172648395 398521746 456397281"` |

## Rat in a Maze · rat-in-a-maze

**Method** · `ratmaze(mat,0,0,ans,"",vis)`

size (2–4), then square grid (1 open). Paths are sorted with spaces, or NONE

| Input | Expected output |
| --- | --- |
| `"2 1 1 1 1"` | `"DR RD"` |
| `"2 1 0 0 1"` | `"NONE"` |
| `"3 1 0 0 1 1 0 0 1 1"` | `"DRDR"` |

## Combination Sum · combination-sum

**Method** · `combisum(v,path,rows,target,0)`

count followed by the integers (distinct ascending positives), then target. Unique rows or NONE

Return each combination once. Repeated rows fail the comparison.

| Input | Expected output |
| --- | --- |
| `"4 2 3 6 7 7"` | `"[2 2 3]\n[7]"` |
| `"1 2 3"` | `"NONE"` |
| `"2 2 3 6"` | `"[2 2 2]\n[3 3]"` |

## Pallindrome Partition - Backtracking · pallindrome-partition-backtracking

**Method** · `palipart(s,path,rows)`

one word, sorted bracketed partitions

Include your isPallindrome(string) helper before palipart.

| Input | Expected output |
| --- | --- |
| `"a"` | `"[a]"` |
| `"aab"` | `"[a a b]\n[aa b]"` |
| `"aba"` | `"[a b a]\n[aba]"` |

## BOILERPLATE CODE (INPUT) · boilerplate-code-input

**Method** · `numberdigits()`

one positive integer

Practise the numberdigits function only, including the prompt from your answer template.

| Input | Expected output |
| --- | --- |
| `"5"` | `"Give the number so we could convert to digits in vector :=\n5 "` |
| `"104"` | `"Give the number so we could convert to digits in vector :=\n1 0 4 "` |
| `"2200"` | `"Give the number so we could convert to digits in vector :=\n2 2 0 0 "` |

## ANS (BOILERPLATE INPUT CODE) · ans-boilerplate-input-code

**Method** · `numberdigits()`

one positive integer

Practise the numberdigits function only, including the prompt from your answer template.

| Input | Expected output |
| --- | --- |
| `"5"` | `"Give the number so we could convert to digits in vector :=\n5 "` |
| `"104"` | `"Give the number so we could convert to digits in vector :=\n1 0 4 "` |
| `"2200"` | `"Give the number so we could convert to digits in vector :=\n2 2 0 0 "` |
