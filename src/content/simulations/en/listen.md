---
description: "Understanding arrays and linked lists: index from 0, loops, Linear Search, inserting and deleting, rehooking pointers, memory and effort, with tasks."
---

## Lockers or treasure hunt?

A school has lockers in a long row. Each one has a number. You know number 17? Then you go straight there. A treasure hunt is different. Each note only says where the next one lies. You find the fifth note only after the first four.

This is how two ways of storing many values differ: the **array** is like the lockers, and the **linked list** is like the treasure hunt. The programs in the simulation are written in a language similar to Python.

## The array and its index

An array has places that lie one after the other without gaps. Each place has a number, the **index**. The first index is **0**. With n values the last index is **n − 1**.

| Index | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Value | 31 | 18 | 42 | 9 | 27 | 14 |

This array is called `f` and has n = 6 values. `f[0]` is 31. `f[2]` is 42. The last place is `f[5]` with the value 14. Careful: some structure charts count from 1. Here and in Python the index starts at 0.

### Reading and writing

**Reading** fetches a value and the array stays the same: after `x = f[2]`, x is 42. **Writing** replaces a value and the old one is gone: after `f[2] = 50`, index 2 holds 50. Both take a single step, however long the array is. Give the computer the index and it finds the place at once.

There is no `f[6]` here. The program stops with an error message.

[Read a value](?mode=feld&fp=lesen&fe=31+18+42+9+27+14&fi=2) · [Write a value](?mode=feld&fp=schreiben&fe=31+18+42+9+27+14&fi=2&fw=50) · [Index too large](?mode=feld&fp=lesen&fe=31+18+42+9+27+14&fi=6)

## Walking through the array

With a loop you visit every value one after the other. `len(f)` is the number of values. `range(len(f))` counts 0, 1, … up to n − 1. A **table of variables** (trace table) shows the value of each variable after each step. Work it out yourself first.

### Sum

```
f = [4, 7, 1, 5]
s = 0
for i in range(len(f)):
    s = s + f[i]
print(s)
```

| i | f[i] | s afterwards |
|---|---|---|
| (before the loop) | – | 0 |
| 0 | 4 | 4 |
| 1 | 7 | 11 |
| 2 | 1 | 12 |
| 3 | 5 | 17 |

Output: **17**.

[The sum step by step](?mode=feld&fp=summe&fe=4+7+1+5) · [The first addition](?mode=feld&fp=summe&fe=4+7+1+5&fs=3)

### Minimum

The program keeps in `m` the smallest value it has seen so far. It starts with the first value.

```
f = [31, 18, 42, 9, 27, 14]
m = f[0]
for i in range(1, len(f)):
    if f[i] < m:
        m = f[i]
print(m)
```

| i | f[i] | f[i] < m? | m afterwards |
|---|---|---|---|
| (start) | 31 | – | 31 |
| 1 | 18 | yes | 18 |
| 2 | 42 | no | 18 |
| 3 | 9 | yes | 9 |
| 4 | 27 | no | 9 |
| 5 | 14 | no | 9 |

Output: **9**. There are 5 comparisons, in general **n − 1**. Why `range(1, len(f))`? `m` already holds `f[0]`. You do not have to compare it with itself.

[The minimum step by step](?mode=feld&fp=minimum&fe=31+18+42+9+27+14)

### Linear Search

**Linear Search** looks for a value by comparing one value after the other. The array does not have to be sorted for this.

```
f = [31, 18, 42, 9, 27, 14]
x = 9
p = -1
for i in range(len(f)):
    if f[i] == x:
        p = i
        break
print(p)
```

| i | f[i] | f[i] == x? | p afterwards |
|---|---|---|---|
| (before the loop) | – | – | −1 |
| 0 | 31 | no | −1 |
| 1 | 18 | no | −1 |
| 2 | 42 | no | −1 |
| 3 | 9 | yes | 3 |

`break` ends the loop. Output: **3**. This is the **index**, not the value. If x does not occur, p stays −1.

With n values at most n comparisons are needed. More on searching: [Searching in lists](../linear-binary-search/).

[Linear Search: the 9](?mode=feld&fp=suche&fe=31+18+42+9+27+14&fw=9) · [Value not there](?mode=feld&fp=suche&fe=31+18+42+9+27+14&fw=50)

## Inserting and deleting in an array

An array has no gaps. So when you insert or delete, you have to **shift** values. Each copy to the neighbouring place counts as **one shift**. In the simulation the array has 10 places, n of them in use.

### Inserting: from the back

Insert 49 at index p = 2. The array has n = 6 values: 88, 94, 24, 51, 60, 66.

```
i = n
while i > p:
    f[i] = f[i - 1]
    i = i - 1
f[p] = w
n = n + 1
```

The last value moves first. This way every value lands on a place whose content has already been passed on.

| Step | Array (places 0 to 6) |
|---|---|
| start | 88, 94, 24, 51, 60, 66, free |
| index 5 to 6 | 88, 94, 24, 51, 60, 66, 66 |
| index 4 to 5 | 88, 94, 24, 51, 60, 60, 66 |
| index 3 to 4 | 88, 94, 24, 51, 51, 60, 66 |
| index 2 to 3 | 88, 94, 24, 24, 51, 60, 66 |
| write 49 | 88, 94, 49, 24, 51, 60, 66 |

That makes 4 shifts. In general it is **n − p**: 6 − 2 = 4. **What happens from the front?** If you copy index 2 to 3 first, you overwrite the 51. Then it is nowhere any more.

[Predict and shift yourself](?mode=schieben&so=ein&sn=6&sp=2) · [After the first move](?mode=schieben&so=ein&sn=6&sp=2&sm=5) · [Wrong direction](?mode=schieben&so=ein&sn=6&sp=2&sm=2) · [Insertion finished](?mode=schieben&so=ein&sn=6&sp=2&sm=5432w)

### Deleting: from the front

Now delete the value at index p = 2 (the 24). This time the values **behind** p move to the left.

```
i = p
while i < n - 1:
    f[i] = f[i + 1]
    i = i + 1
n = n - 1
```

The first value behind the gap moves first. 88, 94, 24, 51, 60, 66 becomes 88, 94, 51, 60, 66. These are **n − 1 − p** = 6 − 1 − 2 = 3 shifts. The last place still holds an old 66. It does not count any more, because n is now 5.

[Delete yourself](?mode=schieben&so=aus&sn=6&sp=2) · [Deletion finished](?mode=schieben&so=aus&sn=6&sp=2&sm=345)

## The linked list

A linked list consists of **nodes**. Each node has two parts: a **value** and a **pointer** to the next node.

The pointer `start` leads to the first node. The last node points to `None`. This means: the list ends here.

```
start → [12] → [29] → [10] → [18] → None
```

Here the list is **singly linked**: each pointer only leads forward. A node has no index. To find the value with index 2 you go two pointers from `start`.

## Rehooking pointers

To insert or delete you change pointers. No value is shifted. The helper pointer `v` points to the node before the place.

### Inserting behind v

The list is 12, 29, 10, 18. `v` points to 29. The new node `new` has the value 49.

```
new.next = v.next    # first: secure the rest
v.next = new         # then: rehook
```

Result: 12, 29, 49, 10, 18. Two pointers have been changed. **Wrong order:** if you write `v.next = new` first, no pointer leads to the 10 any more. The values 10 and 18 are lost. If you then add `new.next = v.next`, `new` points to itself. The pointers run in a circle.

[Insert a node behind v](?mode=zeiger&zo=mitte&zn=4&zk=1) · [First step correct](?mode=zeiger&zo=mitte&zn=4&zk=1&zm=b) · [Rest lost](?mode=zeiger&zo=mitte&zn=4&zk=1&zm=a) · [In a circle](?mode=zeiger&zo=mitte&zn=4&zk=1&zm=ab)

### The other three cases

| Task | Statements | changed pointers |
|---|---|---|
| insert at the front | `new.next = start`, then `start = new` | 2 |
| delete the node behind v | `v.next = v.next.next` | 1 |
| delete the first node | `start = start.next` | 1 |

A deleted node may still be in memory. But no pointer leads to it any more.

[Insert at the front](?mode=zeiger&zo=vorn&zn=4) · [Delete behind v](?mode=zeiger&zo=weg&zn=4&zk=1) · [Delete the first node](?mode=zeiger&zo=wegvorn&zn=4)

## In memory

Memory consists of cells with **addresses**. In the simulation each cell takes 4 bytes. The addresses are made up.

**Array:** the values lie in one piece. So the computer can calculate the address:

$$ \text{address of } f[i] = \text{start} + i \cdot \text{size} $$

If the array starts at 1000 and each value takes 4 bytes, `f[5]` is at 1000 + 5 · 4 = **1020**. **List:** the nodes lie scattered, wherever there was room. Each node takes 8 bytes: 4 for the value, 4 for the pointer. There is no formula. You read `start` and then follow i pointers.

[Array in memory](?mode=speicher&mv=feld&mn=7&mi=5) · [List in memory](?mode=speicher&mv=liste&mn=6&mi=3) · [Two nodes followed](?mode=speicher&mv=liste&mn=6&mi=3&mk=2)

## Comparing the effort

The table shows the steps for **n = 100**. A step is: calculating an address, shifting or writing a value, following a pointer (also reading `start`), changing a pointer or comparing a value.

| Task | Array | List |
|---|---|---|
| read the value with index n/2 | 1, O(1) | 51, O(n) |
| insert at the front | 101, O(n) | 2, O(1) |
| insert at n/2, node before it known | 51, O(n) | 2, O(1) |
| insert at n/2, only `start` known | 51, O(n) | 52, O(n) |
| append at the end | 1, O(1) | 101, O(n) |
| delete the first value | 99, O(n) | 1, O(1) |
| search for a value that is not there | 100, O(n) | 100, O(n) |

For searching, only the comparisons are counted here.

**O(1)** means: the effort stays the same even when n grows. **O(n)** means: it grows at most like n. More in [Running time and big-O notation](../running-time/). **Important rule:** with the list, **finding the place** counts too. Inserting is only cheap if you already know the node before it. If you only know `start`, the list is no better than the array here. If the list also remembers its last node, appending is fast as well. This simple list does not do that.

[Reading with n = 100](?mode=vergleich&vj=lesen&vn=100) · [Inserting with a known node](?mode=vergleich&vj=bekannt&vn=100) · [Only start known](?mode=vergleich&vj=stelle&vn=100) · [Appending with n = 1000](?mode=vergleich&vj=hinten&vn=1000)

**Note on Python and Java:** lists in Python and the `ArrayList` in Java are **arrays** inside, not linked lists. So the name “list” does not tell you how the values are stored.

## How to use the simulation

Choose one of six topics under **View** at the top:

- **Walk through an array:** choose a **Program**: read a value, write a value, sum, minimum or Linear Search. Run it with “Next step”, “Back” or “Play”. Under “Your own numbers” you enter 2 to 10 values. “New numbers” draws new ones. [Try it](?mode=feld&fp=minimum&fn=6)
- **Insert into an array:** choose “insert” or “delete”. Predict the number of shifts. Then tap the values. [Try it](?mode=schieben&so=ein&sn=6&sp=1)
- **Rehook pointers:** tap the statements in your own order. “Start again” resets. [Try it](?mode=zeiger&zo=mitte&zn=5&zk=2)
- **In memory:** choose array or linked list and tap the cells. [Try it](?mode=speicher&mv=liste&mn=5&mi=2)
- **Comparison:** choose a row and predict which one needs fewer steps. n is 10, 100 or 1000. [Try it](?mode=vergleich&vj=vorn&vn=1000)
- **Practice:** 12 kinds of tasks on two levels. Tap or enter an answer, then “Check”. [Try it](?mode=ueben&qn=1)

## Typical misconceptions

| Idea | What is right | Disproved in |
|---|---|---|
| “The first element has index 1.” | The first index is 0, the last is n − 1. | [Index too large](?mode=feld&fp=lesen&fn=6&fi=6) |
| “When you insert, the array moves along by itself.” | Each value is shifted one by one. | [Shift yourself](?mode=schieben&so=ein&sn=8&sp=2) |
| “For inserting you shift from front to back.” | From the back, otherwise values are overwritten. | [Wrong direction](?mode=schieben&so=ein&sn=6&sp=1&sm=1) |
| “The order of rehooking does not matter.” | Secure the rest first, then rehook. | [Rest lost](?mode=zeiger&zo=vorn&zn=4&zm=a) |
| “Nodes lie one after the other in memory.” | They lie scattered. Only pointers give the order. | [List in memory](?mode=speicher&mv=liste&mn=7&mi=4) |
| “Linked lists are always faster.” | When reading by index, the array is much faster. | [Comparison](?mode=vergleich&vj=lesen&vn=1000) |

## Tasks

Think first. Then open the link and check. If the results are covered, tap “Reveal” under “Results”.

**Basic level**

**1. Index.** `f = [31, 18, 42, 9, 27, 14]`. What is the value of `f[4]`? Which index belongs to the last value? [To the array](?mode=feld&fp=lesen&fe=31+18+42+9+27+14&fi=4&_hide=1)

<details><summary>Solution</summary>

`f[4]` is **27**. The last index is **5**, because n = 6 and 6 − 1 = 5.

</details>

**2. Sum.** `f = [3, 8, 2, 6]`. Fill in the table of variables for s. What is printed? [To the program](?mode=feld&fp=summe&fe=3+8+2+6&_hide=1)

<details><summary>Solution</summary>

s takes the values 0, 3, 11, 13, 19 in turn. Output: **19**.

</details>

**3. Inserting.** An array has 8 values. A new value goes to index 3. How many values are shifted? Which one first? [To the array](?mode=schieben&so=ein&sn=8&sp=3&_hide=1)

<details><summary>Solution</summary>

8 − 3 = **5** values. The last one first, at index 7.

</details>

**4. Deleting.** An array has 9 values. The value at index 4 is deleted. How many values move up? [To the array](?mode=schieben&so=aus&sn=9&sp=4&_hide=1)

<details><summary>Solution</summary>

9 − 1 − 4 = **4** values.

</details>

**5. Address.** The simulation shows an array with 8 values. Read off the start address. At which address is `f[6]`? [To the memory](?mode=speicher&mv=feld&mn=8&mi=6&ms=1&_hide=1)

<details><summary>Solution</summary>

Start 1148. 1148 + 6 · 4 = **1172**.

</details>

**Advanced level**

**6. Linear Search.** `f = [12, 40, 7, 25, 7]`, `x = 7`. What does the program print? How many comparisons are there? What changes without `break`? [To the program](?mode=feld&fp=suche&fe=12+40+7+25+7&fw=7&_hide=1)

<details><summary>Solution</summary>

Output **2** after **3** comparisons. Without `break` the loop goes on. Then p is later set to **4**, and there are 5 comparisons.

</details>

**7. Inserting at the front.** Which two statements do you need to put `new` at the front? In which order? What happens with the reverse order? [To the list](?mode=zeiger&zo=vorn&zn=4&_hide=1)

<details><summary>Solution</summary>

First `new.next = start`, then `start = new`. The other way round, `start` points to `new`, and `new.next = start` then points to `new` itself. The old list is lost.

</details>

**8. Deleting with a mistake.** `v` points to the second node of the list 12, 29, 10, 18. Someone writes `v.next = None` to delete the 10. What is in the list afterwards? What is the right way? [To the list](?mode=zeiger&zo=weg&zn=4&zk=1&_hide=1)

<details><summary>Solution</summary>

Only **12, 29**. The 18 is lost too. The right statement is `v.next = v.next.next`.

</details>

**9. Effort.** n = 1000. You want to insert at n/2 and only know `start`. How many steps do array and list need? Why does the fast rehooking not help here? [To the comparison](?mode=vergleich&vj=stelle&vn=1000&_hide=1)

<details><summary>Solution</summary>

Array: 500 shifts and 1 write, so **501**. List: read `start`, follow 499 pointers and change 2 pointers, so **502**. Finding the place grows with n.

</details>

## Unplugged: chairs and hands

**Array:** put five chairs in a row and number them 0 to 4. Four people sit on 0 to 3. A fifth wants chair 1. Who has to get up and move first? Count the moves. **List:** spread the people around the room. Each holds a card with a value and points at the next one with an arm. One person is `start`. Insert someone without the others moving. Try the wrong order as well.

## Limits of the model

Real memory addresses are larger, and pointers usually take 8 bytes. The sizes of 4 and 8 bytes are assumptions here, and the addresses are made up. Doubly linked lists and a pointer to the last element are only mentioned. Real computers have a fast cache that favours arrays even more. The comparison counts basic steps, not time.

## For teachers

**Use:** intended for grades 8 to 13. “Walk through an array” and “Insert into an array” suit an introduction, “Rehook pointers” and “Comparison” suit going deeper. **Sequence:** start with lockers and treasure hunt. Then index and loops with tables of variables (tasks 1, 2). After that shifting (3, 4) and pointers (7, 8). Finally memory and effort (5, 9).

**Differentiation:** learners with little prior knowledge work with reading, sum and minimum. They lay out cards in a row. Fast groups justify the formulas n − p and n − 1 − p or write their own programs, for example the index of the minimum.

**Notes:** ask for a prediction before each step, such as the number of shifts or the output. The misconceptions in the table are worth a short talk. Provoke the mistakes on purpose, for example the wrong order of pointers. Keep the general idea of a list apart from the list type in Python or Java. Otherwise “list” is taken to mean “linked”.

**Rule to remember:** in an array you calculate the address. In a list you follow pointers.
