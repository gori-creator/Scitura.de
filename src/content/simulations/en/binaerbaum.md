---
description: "Understanding binary search trees: search, insert, delete, preorder, inorder, postorder, height and comparison with sorted array and list, with tasks."
---

## Higher or lower?

A friend thinks of a number between 1 and 100. You ask: “Is it 50?” The answer is “higher” or “lower”. With each answer a large part of the numbers drops out. You do not have to guess them one by one.

A **binary search tree** stores values so that exactly this kind of asking is possible. Each value sits at a fork. To the left you go to smaller values, to the right to larger ones. So you find something without looking at everything.

## The technical terms

A tree consists of **nodes**. Each node carries a value. Lines connect the nodes.

```
            50
          /    \
        30      70
       /  \    /  \
     20    40 60   80
          /
        35
```

- The **root** is the node at the top. Here it is 50.
- A **child** is a node directly below. 30 is the left child of 50, 70 is the right one.
- The node above is called the **parent**. Each node except the root has exactly one.
- A **leaf** is a node without children. The leaves here are 20, 35, 60 and 80.
- A **subtree** is a node together with everything that hangs below it. The left subtree of 50 contains 30, 20, 40 and 35.
- A **level** is one row in the picture. The root is on level 1.
- The **height** is the number of levels. This tree has height 4.

A single node has height 1. The empty tree has height 0. Some books count the **edges** (connecting lines) on the longest way instead. Then the height is always 1 smaller. This tree would have height 3 there. The simulation counts the levels.

**Binary** means: each node has at most two children, a left one and a right one.

[Watch the tree grow](?mode=einfuegen&en=1) · [Whole tree](?mode=einfuegen&en=8)

## The search tree property

A binary tree becomes a **search tree** only through one rule:

- In the **whole left subtree** of a node there are only **smaller** values.
- In the **whole right subtree** there are only **larger** values.

This holds at **every** node. It is not enough to check only the two children. Look at this tree:

```
          50
        /    \
      30      70
     /  \
   20    60
```

Each child fits its parent: 20 is smaller than 30, 60 is larger than 30. Still it is **not** a search tree. 60 is in the left subtree of 50 and is larger than 50. Whoever searches for 60 goes right from 50 and never finds it.

In this search tree each value appears at most **once**. A duplicate value is not inserted.

## Searching

You start at the root. At each node exactly one decision is made:

1. Is the wanted value equal? Then **found**.
2. Is it smaller? Then you go **left**.
3. Is it larger? Then you go **right**.
4. Is there no node there? Then the value is **not there**.

### Searching for 35

| Step | node looked at | comparison | decision | nodes still possible |
|---|---|---|---|---|
| start | – | – | – | 8 |
| 1 | 50 | 35 < 50 | left | 4 |
| 2 | 30 | 35 > 30 | right | 2 |
| 3 | 40 | 35 < 40 | left | 1 |
| 4 | 35 | 35 == 35 | found | 1 |

Four nodes are enough. **Linear Search** compares the list 50, 30, 70, 20, 40, 60, 80, 35 from front to back. There 35 is at the very end. That would be 8 comparisons. More in [Linear and binary search](../linear-binary-search/).

### A value that is missing

Search for 65. You look at 50, 70 and 60. From 60 you would have to go right, but there is nothing. So 65 is not in the tree. You looked at only **3 nodes**. Linear Search would have to check all 8 values.

If 65 were in the tree, it would be exactly at this empty place. That is why the empty end is enough as proof.

[Search for 35 yourself](?mode=suchen&sx=35) · [The way to 35 finished](?mode=suchen&sx=35&ss=4) · [Search for 65](?mode=suchen&sx=65) · [Search for 20](?mode=suchen&sx=20) · [Another number series](?mode=suchen&bv=45+20+70+10+30+60+80+25+35&sx=25)

### The program

This is how the program appears in the simulation. `k` is a node. `k.value` is its value, `k.left` and `k.right` are its children. `None` means: no node.

```
def search(k, x):
    while k != None:
        if x == k.value:
            return True
        if x < k.value:
            k = k.left
        else:
            k = k.right
    return False
```

To run it yourself, store the tree in three lists. `W` holds the values. `L` and `R` hold the numbers of the children. `-1` means: no child. The root has number 0. For example, the root 50 has the children with numbers 1 (30) and 5 (70).

```
W = [50, 30, 20, 40, 35, 70, 60, 80]
L = [1, 2, -1, 4, -1, 6, -1, -1]
R = [5, 3, -1, -1, -1, 7, -1, -1]

def search(k, x):
    n = 0
    while k != -1:
        n = n + 1
        if x == W[k]:
            return n
        if x < W[k]:
            k = L[k]
        else:
            k = R[k]
    return -n

print(search(0, 35))
print(search(0, 65))
```

Output: **4** and **-3**. The positive number means: found after 4 nodes. The negative one means: not there, after 3 nodes.

## Inserting

Inserting is a **search that ends at a free place**. The new node goes there. It is always a **leaf**. The old nodes stay where they are.

The values 50, 30, 70, 20, 40, 60, 80, 35 are inserted one after another:

| Value | 50 | 30 | 70 | 20 | 40 | 60 | 80 | 35 |
|---|---|---|---|---|---|---|---|---|
| goes | root | left below 50 | right below 50 | left below 30 | right below 30 | left below 70 | right below 70 | left below 40 |

[Insert yourself](?mode=einfuegen&en=1) · [Just before 35](?mode=einfuegen&en=7) · [Insert in sorted order](?mode=einfuegen&bv=10+20+30+40+50&en=1) · [Sorted, finished](?mode=einfuegen&bv=10+20+30+40+50&en=5)

### The program

```
def insert(k, x):
    if k == None:
        return Node(x)
    if x < k.value:
        k.left = insert(k.left, x)
    elif x > k.value:
        k.right = insert(k.right, x)
    return k
```

The function calls itself. It returns the node that stands at this place. A value that is already there changes nothing. More about such calls in [Recursion](../../algorithms-programming/recursion/).

With the three lists you build the same tree yourself:

```
W = []
L = []
R = []

def new(x):
    W.append(x)
    L.append(-1)
    R.append(-1)
    return len(W) - 1

def insert(k, x):
    if k == -1:
        return new(x)
    if x < W[k]:
        L[k] = insert(L[k], x)
    elif x > W[k]:
        R[k] = insert(R[k], x)
    return k

def height(k):
    if k == -1:
        return 0
    return 1 + max(height(L[k]), height(R[k]))

w = -1
for x in [50, 30, 70, 20, 40, 60, 80, 35]:
    w = insert(w, x)
print(len(W))
print(height(w))
```

Output: **8** and **4**. Try another order and see how the height changes.

## Deleting: three cases

A node is to be removed. The tree must still be a search tree afterwards. It depends on how many **children** it has.

| Case | Example | What happens |
|---|---|---|
| **no child** (leaf) | delete 20 | just remove the node |
| **one child** | delete 40 (child 35) | the child moves up into the place |
| **two children** | delete 30 or 50 | a substitute value takes the place |

### Case 1 and case 2

20 is a leaf. You take it away. 40 has only the child 35. 35 moves up. It is then right below 30. That fits, because it is larger than 30.

[Delete 20](?mode=loeschen&lx=20) · [Without 20](?mode=loeschen&ld=20) · [Delete 40](?mode=loeschen&lx=40) · [Without 40](?mode=loeschen&ld=40)

### Case 3: two children

The root 50 has two children. You must not just pull one of them up. You need a **substitute** that keeps everything on the left smaller and everything on the right larger. Only two values fit:

- the **largest value in the left subtree** (here 40) or
- the **smallest value in the right subtree** (here 60).

Both are right. The substitute itself has at most one child. So it is easy to remove it from its old place.

| Substitute | Preorder afterwards | Height |
|---|---|---|
| 40 | 40, 30, 20, 35, 70, 60, 80 | 3 |
| 60 | 60, 30, 20, 40, 35, 70, 80 | 4 |

Both trees are valid search trees. They only look different. The inorder output is the same in both cases: 20, 30, 35, 40, 60, 70, 80. You do **not have to rebuild** the tree.

[Delete the root](?mode=loeschen&lx=50) · [Case found, choose a substitute](?mode=loeschen&lx=50&lf=1) · [Replaced with 40](?mode=loeschen&ld=50%3A40) · [Replaced with 60](?mode=loeschen&ld=50%3A60)

## Preorder, inorder, postorder

Sometimes you want to print **all** nodes. Then you go through the whole tree. The way is always the same: first the left subtree, then the right one. Only the **moment of printing** changes.

| Name | order at each node |
|---|---|
| **Preorder** | node, left subtree, right subtree |
| **Inorder** | left subtree, node, right subtree |
| **Postorder** | left subtree, right subtree, node |

For the example tree:

| Name | Output |
|---|---|
| Preorder | 50, 30, 20, 40, 35, 70, 60, 80 |
| Inorder | 20, 30, 35, 40, 50, 60, 70, 80 |
| Postorder | 20, 35, 40, 30, 60, 80, 70, 50 |

[Preorder](?mode=durchlauf&da=pre) · [Inorder](?mode=durchlauf&da=in) · [Postorder](?mode=durchlauf&da=post) · [Inorder finished](?mode=durchlauf&da=in&ds=8)

### The program

```
def inorder(k):
    if k != None:
        inorder(k.left)
        print(k.value)
        inorder(k.right)
```

In preorder `print` comes before the two calls, in postorder after them.

```
def preorder(k):
    if k != None:
        print(k.value)
        preorder(k.left)
        preorder(k.right)

def postorder(k):
    if k != None:
        postorder(k.left)
        postorder(k.right)
        print(k.value)
```

### What is it good for?

- **Inorder** prints a search tree in **sorted** order. That gives you a dictionary.
- **Preorder** names the node first. If you insert the values in this order into an empty tree, you get **the same tree**. This is how you can store it.
- **Postorder** names a node only after everything below it. You need that when the parts have to be done first. For example when deleting a whole tree.

[Preorder as a building plan](?mode=einfuegen&bv=50+30+20+40+35+70+60+80&en=1)

## A calculation as a tree

A calculation can be drawn as a tree, too. The numbers are leaves. Each operator joins two parts. The tree for (3 + 4) · (9 − 2) is:

```
            ·
          /   \
        +       −
       / \     / \
      3   4   9   2
```

This is **not** a search tree. The values are not ordered by size. The traversals still work.

| Name | Output | Notation |
|---|---|---|
| Preorder | · + 3 4 − 9 2 | prefix |
| Inorder | 3 + 4 · 9 − 2 | usual, but brackets are missing |
| Postorder | 3 4 + 9 2 − · | postfix |

The inorder output loses the brackets. Without them 3 + 4 · 9 − 2 would give 37. The tree means 49, though. Postfix notation needs no brackets. A program can work it out with a stack, see [Stack and queue](../stack-queue/).

[Calculation in postorder](?mode=durchlauf&dt=rechnung&da=post) · [Calculation in preorder](?mode=durchlauf&dt=rechnung&da=pre) · [Inorder without brackets](?mode=durchlauf&dt=rechnung&da=in&ds=7)

## Height and order

The **height** decides how many nodes a search looks at at most. A tree of height 4 needs at most 4 nodes.

How high a tree gets depends on the **order of insertion**. If you insert 1 to 7 in the order 4, 2, 6, 1, 3, 5, 7, you get a flat tree of height 3. If you insert them sorted, 1, 2, 3, 4, 5, 6, 7, you get a **chain** of height 7. Each node has at most one child. We say: the tree has **degenerated**.

A chain does not arise only from sorted values. 7, 1, 6, 2, 5, 3, 4 also gives height 7. It goes down in a zigzag.

There are 1 · 2 · 3 · 4 · 5 · 6 · 7 = **5040** orders of seven values.

**80 of 5040** orders give height 3. 2240 give height 4, 2048 give height 5, 608 give height 6. A chain of height 7 arises with **64 of 5040**. So most are in between.

[Flat tree](?mode=hoehe&fo=4261357) · [Sorted: a chain](?mode=hoehe&fo=1234567) · [Zigzag chain](?mode=hoehe&fo=7162534) · [Build a flat tree yourself](?mode=hoehe&fz=flach) · [Build a chain yourself](?mode=hoehe&fz=kette)

### How many values fit in?

Each level holds twice as many nodes as the one above: 1, 2, 4, 8, … A tree of height h holds at most 2^h − 1 values. With height 10 that is 1023 values. “Balanced” here means: as flat as possible. That is why a **balanced** tree with 1023 values needs at most 10 nodes per search. A chain needs up to 1023.

## Comparison with array and list

The simulation compares four structures:

- a **sorted array** with **Binary Search**,
- an **unsorted linked list**,
- a **balanced search tree**,
- a search tree **degenerated into a chain**.

What is counted is each value looked at, moved or rehooked in the **worst case**. For 1023 values:

| Job | sorted array | list | flat tree | chain |
|---|---|---|---|---|
| search for a value | 10 | 1023 | 10 | 1023 |
| insert a value | 1033 | 1 | 11 | 1024 |
| find the smallest value | 1 | 1023 | 10 | 1023 |
| insert, then search | 1044 | 1025 | 22 | 2048 |

No structure always wins. The list adds at the front at once but searches for a long time. The sorted array searches fast, but values move when you insert. The flat search tree is **fast** at all four jobs. More on array and list in [Array and linked list](../array-linked-list/).

[Searching](?mode=vergleich&vw=suchen&vn=1023) · [Inserting](?mode=vergleich&vw=einfuegen&vn=1023&vg=-l) · [Smallest value](?mode=vergleich&vw=kleinster&vn=1023&vg=--f) · [Insert and search](?mode=vergleich&vw=wechsel&vn=1023&vg=---b) · [A million values](?mode=vergleich&vw=suchen&vn=1048575&vg=b)

### With O notation

Searching: flat tree and sorted array O(log n), list and chain O(n). Inserting: list O(1), flat tree O(log n), array and chain O(n). Finding the smallest value: array O(1), flat tree O(log n), list and chain O(n).

**O notation** gives an **upper bound for the growth**. It is not an exact number of steps. **O(log n)** means: the effort grows at most like the logarithm. If you double n, about one step is added. **O(n)** means: it grows at most like n. More in [Running time and big-O notation](../running-time/).

In a search tree the effort depends on the height. That is why there are trees that balance themselves while inserting and deleting, for example **AVL trees** and **red-black trees**. They are only mentioned here.

## How to use the simulation

Choose one of seven topics under **View** at the top.

- **Searching:** decide at each node with “left”, “found”, “right” or “not there”. Under “Value to search for” you set the number, under “Your own values, inserted in order” the tree. “Play” shows the whole way. [Try it](?mode=suchen&sx=60)
- **Inserting:** tap the free place (+). “New numbers” gives a new tree. [Try it](?mode=einfuegen&bv=62+37+81+24+50&en=2)
- **Deleting:** tap a node, choose the case, with two children tap the substitute. [Try it](?mode=loeschen&bv=62+37+81+24+50+93+44)
- **Traversal:** choose Preorder, Inorder or Postorder under “Order” and search tree or calculation under “Tree”. Tap the nodes in output order. [Try it](?mode=durchlauf&bv=62+37+81+24+50+93+44&da=pre)
- **Height:** tap the values 1 to 7 in your order. Under “Goal” choose free, height 3 or height 7. [Try it](?mode=hoehe&fz=frei)
- **Comparison:** choose “Job” and “Number of values n”. Tap your prediction first. [Try it](?mode=vergleich&vw=wechsel&vn=127)
- **Practice:** 12 kinds of tasks on two levels. Tap an answer or enter it under “Your answer”, then “Check”. “Next task” goes on. [Try it](?mode=ueben&qn=1)

“Back” takes one step back (not in “Comparison” and “Practice”). “Start again” resets the view (not in “Practice”). Your own values: 3 to 10 different whole numbers from 0 to 99.

## Typical misconceptions

| Idea | What is right | Disproved in |
|---|---|---|
| “It is enough to compare each node with its two children.” | The rule holds for the whole subtree. A grandchild can be in the wrong place. | [Is it a search tree?](?mode=ueben&qn=18) |
| “A new value goes between two nodes.” | Each new value becomes a leaf. The old nodes stay. | [Free places](?mode=einfuegen&en=7) |
| “A search tree is always fast.” | Inserted in sorted order it becomes a chain of height n. | [Chain](?mode=hoehe&fo=1234567) |
| “The order of insertion does not matter, the values are the same.” | The same seven values give height 3 or height 7. | [Two heights](?mode=hoehe&fo=4261357) |
| “If you delete the root you have to rebuild the tree.” | A single substitute is enough. | [Replaced](?mode=loeschen&ld=50%3A60) |
| “Preorder, inorder and postorder take different ways.” | The way is the same. Only the moment of printing changes. | [Traversal](?mode=durchlauf&da=post) |

## Tasks

Think first. Then open the link and check. If the results are covered, tap “Reveal” under “Results”.

**Basic level**

**1. Predict first.** The values 45, 20, 70, 10, 30, 60, 80, 25, 35 are inserted one after another. You search for 65. Which nodes does the search look at? How many comparisons would Linear Search need? [To the tree](?mode=suchen&bv=45+20+70+10+30+60+80+25+35&sx=65&_hide=1)

<details><summary>Solution</summary>

The search looks at **45, 70, 60**, so 3 nodes. There is nothing right below 60: 65 is not there. Linear Search has to look at all **9** values.

</details>

**2. Terms.** The values 62, 37, 81, 24, 50, 93, 44 are inserted one after another. Name the root, all leaves, all nodes with exactly one child and the height. [To the tree](?mode=durchlauf&bv=62+37+81+24+50+93+44&_hide=1)

<details><summary>Solution</summary>

Root **62**. Leaves **24, 44, 93**. **81** (93) and **50** (44) have exactly one child. Height **4** (counted by edges: 3).

</details>

**3. Inserting.** 55 is added to the tree from task 2. Which nodes are looked at? Where does the new node go? [To the tree](?mode=einfuegen&bv=62+37+81+24+50+93+44+55&en=7&_hide=1)

<details><summary>Solution</summary>

The nodes **62, 37, 50** are looked at. 55 is larger than 50. The new node goes **right below 50**.

</details>

**4. Is this a search tree?** Check the tree in the task. Do not look only at the children. [To the task](?mode=ueben&qn=6&_hide=1)

<details><summary>Solution</summary>

**No, 50 is wrong.** It is right below 19, which fits. But it is in the left subtree of the root 46 and is larger than 46.

</details>

**5. Three cases.** Take the tree from task 2. Delete 24, 81 and 37, each time from the original tree. Which case is it? [To the tree](?mode=loeschen&bv=62+37+81+24+50+93+44&lx=24&_hide=1)

<details><summary>Solution</summary>

**24:** no child, just remove it. **81:** one child, 93 moves up into the place. **37:** two children, the substitute is **24** (largest on the left) or **44** (smallest on the right).

</details>

**6. Traversal.** Give the output of preorder and postorder for the tree from task 2. [To the tree](?mode=durchlauf&bv=62+37+81+24+50+93+44&da=post&_hide=1)

<details><summary>Solution</summary>

Preorder: **62, 37, 24, 50, 44, 81, 93**. Postorder: **24, 44, 50, 37, 93, 81, 62**.

</details>

**7. Height.** The values 1 to 7 are inserted in the order 7, 1, 6, 2, 5, 3, 4. What is the height of the tree? Were they inserted in sorted order? [To check](?mode=einfuegen&bv=7+1+6+2+5+3+4&en=1&_hide=1)

<details><summary>Solution</summary>

Height **7**. The order is **not** sorted. Still each node has at most one child: the tree is a chain.

</details>

**Advanced level**

**8. Delete the root.** In the tree from task 1, 45 is to be removed. Which two values can replace it? Write down the preorder output for both trees. [To the tree](?mode=loeschen&bv=45+20+70+10+30+60+80+25+35&lx=45&_hide=1)

<details><summary>Solution</summary>

The substitute is **35** (largest on the left) or **60** (smallest on the right). With 35: **35, 20, 10, 30, 25, 70, 60, 80**. With 60: **60, 20, 10, 30, 25, 35, 70, 80**. Both trees have height 4.

</details>

**9. Calculation.** Draw the tree for (8 − 3) · (2 + 4). Give preorder, postorder and the value. Compare with the tree of the simulation. [To the calculation](?mode=durchlauf&dt=rechnung&da=post&_hide=1)

<details><summary>Solution</summary>

The root is `·`, on the left `−` with 8 and 3, on the right `+` with 2 and 4. Preorder: **· − 8 3 + 2 4**. Postorder: **8 3 − 2 4 + ·**. Value: 5 · 6 = **30**.

</details>

**10. Effort.** How many nodes at most does a search look at in a balanced tree with 1,048,575 values? How many in a chain? What is the smallest possible height of a tree with 5000 values? [To the comparison](?mode=vergleich&vw=suchen&vn=1048575&_hide=1)

<details><summary>Solution</summary>

Balanced at most **20**, in the chain **1,048,575**. With 5000 values the height is at least **13**, because 2^12 − 1 = 4095 is not enough, 2^13 − 1 = 8191 is.

</details>

**11. Transfer: tree from the output.** The preorder of a search tree is 40, 22, 15, 31, 28, 55, 70. Draw the tree and give the postorder. [To check](?mode=einfuegen&bv=40+22+15+31+28+55+70&en=1&_hide=1)

<details><summary>Solution</summary>

Insert the values in preorder order. That gives the tree: 40 is the root. On the left 22 with the children 15 and 31, below 31 on the left 28. On the right 55 with the right child 70. Postorder: **15, 28, 31, 22, 70, 55, 40**.

</details>

**12. Transfer: a range.** What does the program print? Why does it not have to look at all nodes?

```
W = [50, 30, 20, 40, 35, 70, 60, 80]
L = [1, 2, -1, 4, -1, 6, -1, -1]
R = [5, 3, -1, -1, -1, 7, -1, -1]
n = [0]

def span(k, a, b):
    if k != -1:
        n[0] = n[0] + 1
        if a < W[k]:
            span(L[k], a, b)
        if a <= W[k] and W[k] <= b:
            print(W[k])
        if W[k] < b:
            span(R[k], a, b)

span(0, 33, 55)
print(n[0])
```

<details><summary>Solution</summary>

Output: **35, 40, 50** and then the number **6**. It is an inorder traversal with shortcuts. If the value of a node is not larger than a, going left is pointless. If it is not smaller than b, going right is pointless. Only 50, 30, 40, 35, 70 and 60 are looked at. 20 and 80 are left out.

</details>

**13. Transfer: sorted data.** A program loads seven member numbers that are already sorted: 1 to 7. It inserts them in this order into a search tree. How many nodes does the search for 7 look at? Name a better order. [To try it](?mode=hoehe&fz=flach&_hide=1)

<details><summary>Solution</summary>

Inserted in sorted order the result is a chain. The search for 7 looks at **7 nodes**. Better is for example **4, 2, 6, 1, 3, 5, 7**: always the middle first, as in Binary Search. Then the search looks at only 3 nodes.

</details>

## Unplugged: slips of paper on the table

**Lay a search tree:** write numbers on slips. Shuffle them. Put the first slip at the top. Each further slip wanders from top to bottom, left if smaller, right if larger. **Deleting:** take a slip away and work out together which one can replace it. **Traversal:** a child walks around the tree with a finger. It names each node on the first, second or third time passing. Compare preorder, inorder and postorder. **Height:** two groups get the same numbers in different orders. Compare the trees.

## Limits of the model

The simulation counts **steps**, not time. In real computers memory accesses cost different amounts. Self-balancing trees are only named. Databases mostly use trees with many children per node (**B-trees**). The values are small numbers and never appear twice. Real search trees often store whole records and order them by a key.

## For teachers

**Use:** intended for grades 11 to 13. “Searching” and “Inserting” suit an introduction. “Deleting” and “Traversal” suit working through the topic. “Height” and “Comparison” suit evaluation. On a projector the start state shows a small tree at once. **Sequence:** start with “higher or lower”. Then terms and rule (tasks 2, 4). After that searching and inserting (1, 3) and deleting (5, 8). Then traversals (6, 9, 11). Finally height and effort (7, 10, 13).

**Differentiation:** learners with little prior knowledge lay trees with slips and use the view “Searching”. Fast groups write a function that counts the leaves, or justify why the largest value in the left subtree has at most a left child.

**Notes:** ask for a prediction before each tap. The misconceptions in the table are worth a short talk. Point out that some books count the height by edges. When deleting with two children both substitutes are right. Keep the structure (search tree property) apart from the method (traversal, search).

**Rule to remember:** smaller on the left, larger on the right, in the whole subtree. The height decides the effort.
