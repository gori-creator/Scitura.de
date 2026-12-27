---
description: "Understanding stacks (LIFO) and queues (FIFO): push, pop, enqueue, dequeue, shunting, bracket checking, undo, print jobs, array, ring and list, with tasks."
---

## A pile of plates or a queue at the checkout?

In the school kitchen the plates are piled up. You take the top one. It was put there last. At the checkout it is different. Whoever came first is served first.

This is how two ways of keeping values and handing them out again differ. The **stack** hands out the newest value first. The **queue** hands out the oldest one first. Both are lists with strict rules: you may only add and remove at certain places. The programs in the simulation are written in a language similar to Python.

## LIFO and FIFO

**LIFO** means *last in, first out*. That is the stack. **FIFO** means *first in, first out*. That is the queue.

| | Stack | Queue |
|---|---|---|
| rule | LIFO | FIFO |
| put in | at the top, `push(x)` | at the back, `enqueue(x)` |
| take out | at the top, `pop()` | at the front, `dequeue()` |
| only look | `top()` | `front()` |
| order when emptied | reversed | the same as when filled |

If you put in 1, 2 and 3, the stack returns **3, 2, 1**. The queue returns **1, 2, 3**.

In the simulation the top value of the stack is drawn **at the top**. The front value of the queue is drawn **on the left**.

[The same values in both](?mode=grund&gm=hhh) · [One pop](?mode=grund&gm=hhhs) · [Empty both](?mode=grund&gm=hhhsssqqq)

## The operations

Each structure has three important operations.

- **push(x)** puts x on top of the stack.
- **pop()** removes the top value and returns it.
- **top()** shows the top value. It stays where it is.
- **enqueue(x)** puts x at the back of the queue.
- **dequeue()** removes the front value and returns it.
- **front()** shows the front value. It stays where it is.

On an empty structure `pop`, `top`, `dequeue` and `front` are errors. So you often check first whether it is empty.

You can build both with a list. For the stack `append` is `push`, `pop()` is `pop` and `s[-1]` is `top`.

```
s = []
s.append(3)
s.append(8)
s.append(5)
print(s[-1])
x = s.pop()
print(x)
print(s)
```

Output: **5**, then **5**, then **[3, 8]**.

For the queue `append` is `enqueue`, `pop(0)` is `dequeue` and `q[0]` is `front`.

```
q = []
q.append(3)
q.append(8)
q.append(5)
print(q[0])
x = q.pop(0)
print(x)
print(q)
```

Output: **3**, then **3**, then **[8, 5]**.

You cannot reach the values in the middle of a stack or queue. A list would allow it, but if you use it as a stack or a queue you keep to the rule.

## Reversing a word

If you put everything on a stack and then take everything off, the order is reversed.

```
s = []
for z in 'DRAWER':
    s.append(z)
r = ''
while len(s) > 0:
    r = r + s.pop()
print(r)
```

Output: **REWARD**. But this is only a special case. If you take something out in between, other orders arise.

## Shunting: what can a stack do?

Imagine a goods station. Wagons 1, 2, 3, … arrive in this order. They may go into a **siding** that is open at one end only and works like a stack. The last one in has to come out first. At any time you may drive the next wagon in (**push**) or drive the front wagon of the siding out (**pop**).

### A goal that works

The wagons are to drive out in the order **2, 4, 3, 1**. The moves are: in, in, out, in, in, out, out, out.

| Move | Siding (bottom → top) | driven out |
|---|---|---|
| push 1 | 1 | – |
| push 2 | 1, 2 | – |
| pop | 1 | 2 |
| push 3 | 1, 3 | 2 |
| push 4 | 1, 3, 4 | 2 |
| pop | 1, 3 | 2, 4 |
| pop | 1 | 2, 4, 3 |
| pop | – | 2, 4, 3, 1 |

Each wagon drives in exactly once and out exactly once. With 4 wagons that makes 8 moves.

[Shunt yourself](?mode=rangieren&rt=2+4+3+1) · [Finished](?mode=rangieren&rt=2+4+3+1&rm=eeaeeaaa)

### A goal that does not work: 3, 1, 2

First wagon **3** is to leave. For this 1, 2 and 3 have to go into the siding. Then 3 drives out. Now 1 and 2 are still inside, **2 on top**. But **1** is to leave next. The 2 is in the way. No move changes that.

So **3, 1, 2** is impossible with one stack. Of the 6 orders of three wagons only this one is impossible.

[Try it yourself](?mode=rangieren&rt=3+1+2) · [Dead end](?mode=rangieren&rt=3+1+2&rm=eeea) · [Impossible: the reason](?mode=rangieren&rt=3+1+2&rm=x)

### The general rule

An order is **not** possible if there are three wagons a < b < c that appear in the exit order as **c, a, b**. They do not have to be next to each other. Then a and b are already in the siding when c drives out, b above a. So b would have to leave before a.

If there is no such group of three, it works. With **4 wagons** **14 of 24** orders are possible. With 3 wagons it is 5 of 6, with 5 wagons 42 of 120. So the number of impossible orders grows quickly.

### The program

```
def possible(goal):
    s = []
    n = 1
    for w in goal:
        while len(s) == 0 or s[-1] != w:
            if n > len(goal):
                return False
            s.append(n)
            n = n + 1
        s.pop()
    return True

print(possible([2, 4, 3, 1]))
print(possible([3, 1, 2]))
```

Output: **True** and **False**. The program keeps driving wagons in until the wanted one is on top. If no wagon is left, the goal is impossible.

## Checking brackets

In formulas and programs brackets have to match. A stack remembers the **open** brackets.

1. Opening bracket: put it on the stack (**push**).
2. Closing bracket: it has to match the top one. Then that one is removed (**pop**).
3. Any other character: **go on**.
4. At the end the stack has to be empty.

Allowed are `( )`, `[ ]` and `{ }`.

```
t = '(a + [b · c])'
s = []
ok = True
for z in t:
    if z in '([{':
        s.append(z)
    elif z in ')]}':
        if len(s) == 0:
            ok = False
            break
        p = s.pop() + z
        if p not in ['()', '[]', '{}']:
            ok = False
            break
print(ok and len(s) == 0)
```

Output: **True**. Here is a run for `([a])`:

| Character | Decision | Stack afterwards |
|---|---|---|
| ( | push | ( |
| [ | push | ( [ |
| a | go on | ( [ |
| ] | pop | ( |
| ) | pop | – |
| end | all fine | – |

[Check brackets yourself](?mode=klammern&kt=%28a+%2B+%5Bb+%C2%B7+c%5D%29) · [Two brackets open](?mode=klammern&kt=%28a+%2B+%5Bb+%C2%B7+c%5D%29&ks=8)

### The three kinds of error

| Error | Example | When it shows |
|---|---|---|
| **wrong pair** | `([)]` | at the 3rd character: `)` meets `[` |
| **never opened** | `())` | at the 3rd character: the stack is already empty |
| **never closed** | `(()` | only at the end: one `(` is still in the stack |

Counting is not enough: `([)]` has as many opening as closing brackets of each kind and is still wrong.

[Crossed](?mode=klammern&kt=%28%5B%29%5D&ks=3) · [Never opened](?mode=klammern&kt=%28%29%29&ks=3) · [Never closed](?mode=klammern&kt=%28%28%29&ks=4)

## Undo and redo

A drawing program remembers your steps. For this it needs **two stacks**.

- The **undo stack** holds what you have placed. The last step is on top.
- The **redo stack** holds what you have taken back.

**Undo** takes from the top of the first stack and puts it on the second. **Redo** does the opposite. If you place something **new**, the redo stack is **emptied**. The old steps no longer fit the picture.

```
u = ['A', 'B', 'C']
r = []
r.append(u.pop())
r.append(u.pop())
u.append(r.pop())
print(u)
print(r)
u.append('D')
r = []
print(u)
print(r)
```

Output: **['A', 'B']**, **['C']**, **['A', 'B', 'D']**, **[]**.

In the simulation the steps are shapes: circle, square, triangle, diamond. 6 shapes fit into the picture. The jobs are called “replace the second shape”, “replace the first shape” and “undone too much”.

In the job “replace the second shape”, circle, square, triangle is to become circle, diamond, triangle. You can only reach the square if you remove the triangle first. Then you have to place the triangle again: undo, undo, diamond, triangle. That is **4 clicks**.

[Redo gets emptied](?mode=undo&uo=frei&um=uud) · [Replace the second shape](?mode=undo&uo=tauschen) · [Done in four clicks](?mode=undo&uo=tauschen&um=uudc) · [Undone too much](?mode=undo&uo=zurueck)

## The printer: a queue

Several devices send jobs to one printer. The printer can only print one at a time. The others wait. Here we assume: **one page takes one minute.** A job that has started is printed to the end. A job that arrives in exactly the minute the printer becomes free already counts when the next one is chosen.

**waiting time = start − arrival**

| Job | Arrival (minute) | Pages |
|---|---|---|
| A | 0 | 6 |
| B | 2 | 2 |
| C | 3 | 1 |
| D | 5 | 1 |
| E | 7 | 1 |

With the **queue** the printing order is A, B, C, D, E. With the **stack** the newest waiting job always comes first: A, D, E, C, B.

| | queue | stack |
|---|---|---|
| waiting time A, B, C, D, E | 0, 4, 5, 4, 3 | 0, 7, 5, 1, 0 |
| average waiting time | 3.2 | 2.6 |
| longest waiting time | 5 (C) | 7 (B) |

Look closely: here the stack is even **faster** on average. But job B waits longest. It was the first one waiting and is printed last. If new jobs keep coming, it may wait very long. That is why printers use a queue. It is **fair**: nobody is overtaken.

[Work through the queue](?mode=drucker&dr=schlange&dz=1) · [Queue finished](?mode=drucker&dr=schlange&dz=1&ds=5) · [Stack finished](?mode=drucker&dr=stapel&dz=1&ds=5)

### The program

```
arrival = [0, 2, 3, 5, 7]
pages = [6, 2, 1, 1, 1]
time = 0
total = 0
for i in range(len(arrival)):
    if time < arrival[i]:
        time = arrival[i]
    total = total + time - arrival[i]
    time = time + pages[i]
print(total / len(arrival))
```

Output: **3.2**. The jobs are already sorted by arrival. So the order of the loop is the order of the queue. Real operating systems also know **priorities**. The simulation does not show that.

## Storing them in memory

How do you store a stack and a queue? You take an **array** or a **linked list**. In the simulation the array has 6 places with index 0 to 5. More on both in [Array and linked list](../array-linked-list/).

### Stack in an array

`n` is the number of values. The next free place is index n.

```
f = [0, 0, 0, 0, 0, 0]
n = 0
f[n] = 46
n = n + 1
f[n] = 75
n = n + 1
n = n - 1
x = f[n]
print(x)
print(n)
```

Output: **75** and **1**. A `pop` only makes `n` smaller. The old value stays in the array but no longer counts. Nothing is shifted.

[Stack in an array](?mode=umsetzung&ib=stapelfeld&im=hhh)

### Queue in an array: all move up

If the front value is always at index 0, all the others have to move one place forward after each `dequeue`.

```
f = [46, 75, 11, 30, 0, 0]
n = 4
x = f[0]
for i in range(n - 1):
    f[i] = f[i + 1]
n = n - 1
print(x)
print(f)
```

Output: **46** and **[75, 11, 30, 30, 0, 0]**. Place 3 still holds an old copy. With n values each `dequeue` needs **n − 1 shifts**.

[All move up](?mode=umsetzung&ib=ruecken&im=hhhh&io=take) · [After moving up](?mode=umsetzung&ib=ruecken&im=hhhht&io=take)

### Queue in an array used as a ring

Better: the values stay where they are. Only the **start** moves. The variable `a` is the index of the front value, `n` the number of values. After index 5 it goes on with index 0 again. For this you use the **remainder of a division**, `%`:

- next free place: `(a + n) % 6`
- new start after `dequeue`: `(a + 1) % 6`

```
f = [0, 0, 0, 0, 0, 0]
a = 4
n = 3
p = (a + n) % 6
print(p)
a = (a + 1) % 6
n = n - 1
print(a)
print(n)
```

Output: **1**, then **5**, then **2**. A ring needs **0 shifts**. Such a memory is called a **ring buffer**.

[Ring with room at the start](?mode=umsetzung&ib=ring&im=hhhhhttt) · [Past the end](?mode=umsetzung&ib=ring&im=hhhhhttthh)

### Linked list

In a list each node consists of a value and a pointer. It needs no fixed size. In the simulation 6 nodes are the limit so that everything fits into the picture.

| Structure | put in | take out |
|---|---|---|
| stack | `new.next = start`, `start = new` (at the front) | `x = start.value`, `start = start.next` (at the front) |
| queue | `end.next = new`, `end = new` (at the back) | `x = start.value`, `start = start.next` (at the front) |

The stack sits at the front of the list. Two pointers are enough there. The queue also needs the pointer `end` to the last node. Without it you would have to walk through the whole list to append.

Two special cases: if the queue is **empty**, adding has to make `start` point to the new node, too. If the **last** node is taken out, `end` has to be reset as well.

[Stack as a list](?mode=umsetzung&ib=stapelliste&im=hhh) · [Queue as a list](?mode=umsetzung&ib=schlangeliste&im=hhh)

## Effort: O(1) versus O(n)

| Implementation | put in | take out |
|---|---|---|
| stack in an array | O(1) | O(1) |
| stack as a list (at the front) | O(1) | O(1) |
| queue in an array, all move up | O(1) | O(n) |
| queue as a ring | O(1) | O(1) |
| queue as a list with `start` and `end` | O(1) | O(1) |

**O(1)** means: the effort stays the same even when n grows. **O(n)** means: it grows at most like n. More in [Running time and big-O notation](../running-time/). The ring has one drawback: its size is fixed. Once it is full, nothing else fits in.

## Stacks you already know

If a function calls itself, the computer remembers every call on a **call stack**. Last called, first finished. More in [Recursion](../../algorithms-programming/recursion/). “Back” in a browser also works like a stack. A keyboard sends characters into a queue so that none overtakes another.

## How to use the simulation

Choose one of seven topics under **View** at the top:

- **Stack and queue:** the button “Put … into both” adds a number to both. Then tap the value that comes out first. “New numbers” draws new ones. [Try it](?mode=grund&gm=hh&gz=3)
- **Shunting:** “drive in (push)”, “drive out (pop)” or “impossible”. Under “Goal: your own order” you enter 3 to 6 wagons. “New task” picks another goal, “Play” shows the way. [Try it](?mode=rangieren&rt=3+2+1)
- **Checking brackets:** decide for each character: push, pop, go on or error. Under “Text with brackets” you enter your own text. [Try it](?mode=klammern&kt=%5Bx+%C2%B7+%7By+%2B+%28z%29%7D%5D)
- **Undo:** place shapes and watch both stacks. [Try it](?mode=undo&uo=frei)
- **Printer:** choose the rule queue or stack and tap the next job. “New jobs” gives other data. [Try it](?mode=drucker&dr=schlange&dz=4)
- **Implementation:** choose the kind and then the operation. Tap the right place. [Try it](?mode=umsetzung&ib=stapelfeld&im=hh)
- **Practice:** 12 kinds of tasks on two levels. Tap or enter an answer, then “Check”. [Try it](?mode=ueben&qn=1)

Except in “Undo” and “Practice”, “Back” takes one step back. “Start again” resets the view (not in “Practice”).

## Typical misconceptions

| Idea | What is right | Disproved in |
|---|---|---|
| “You can reach any value in the stack.” | Only the top one can be taken, in a queue only the front one. | [Tapping](?mode=grund&gm=hhhhh) |
| “A stack only ever reverses the order.” | Taking out in between gives other orders, but not all of them. | [Shunting](?mode=rangieren&rt=2+4+3+1) |
| “Counting is enough for brackets.” | `([)]` has equal numbers of each kind and is still wrong. | [Crossed](?mode=klammern&kt=%28%5B%29%5D) |
| “After a new action you can still redo the old ones.” | The redo stack is then empty. | [Undo](?mode=undo&uo=frei&um=uud) |
| “A stack is just as good for a printer.” | With a stack the first one waiting may wait very long. | [Stack printer](?mode=drucker&dr=stapel&dz=1&ds=5) |
| “On `dequeue` all values have to move up.” | In a ring buffer only the start moves. | [Ring](?mode=umsetzung&ib=ring&im=hhhh&io=take) |

## Tasks

Think first. Then open the link and check. If the results are covered, tap “Reveal” under “Results”.

**Basic level**

**1. Predict first.** Four numbers go into a stack and a queue: 46, 75, 11, 30, one after the other. In which order do they come out when both are emptied? [To the numbers](?mode=grund&gm=hhhh&gz=1&_hide=1)

<details><summary>Solution</summary>

Stack: **30, 11, 75, 46**. Queue: **46, 75, 11, 30**.

</details>

**2. Follow the operations.** A stack is empty. Then: `push(4)`, `push(7)`, `pop()`, `push(2)`, `push(9)`, `pop()`, `pop()`. Which values do the three `pop()` return? What is left in the stack? What would be different for a queue with `enqueue` and `dequeue`? [To try it out](?mode=grund&gm=hh&gz=2&_hide=1)

<details><summary>Solution</summary>

Stack: **7, 9, 2**. The **4** remains. The queue returns **4, 7, 2**. The **9** remains.

</details>

**3. Shunting.** Is the exit order 2, 1, 4, 3 possible? If so, give the moves. [To the siding](?mode=rangieren&rt=2+1+4+3&_hide=1)

<details><summary>Solution</summary>

Yes: push, push, pop, pop, push, push, pop, pop. Wagons 2 and 1 come out, then 4 and 3.

</details>

**4. Brackets.** At which character does the check of `((a + b) · [c - d)]` stop? Count from 1 and count the spaces. What kind of error is it? [To the text](?mode=klammern&kt=%28%28a+%2B+b%29+%C2%B7+%5Bc+-+d%29%5D&_hide=1)

<details><summary>Solution</summary>

At the **18th character**, a `)`. On top of the stack is `[`. This is a **wrong pair**.

</details>

**5. Undo.** The picture shows circle, square, triangle. The first shape is to become a diamond, the rest stays. How many clicks are needed at least? [To the job](?mode=undo&uo=erste&_hide=1)

<details><summary>Solution</summary>

**6 clicks:** undo three times, then diamond, square, triangle. The first shape is at the very bottom of the stack. Everything above it has to come off first.

</details>

**6. Waiting time.** Five jobs arrive (minute, pages): A (0, 5), B (1, 2), C (3, 5), D (5, 1), E (6, 3). The printer works as a queue. How long do B and D wait? What is the average waiting time? [To the printer](?mode=drucker&dr=schlange&dz=2&_hide=1)

<details><summary>Solution</summary>

A starts in minute 0, B in 5, C in 7, D in 12, E in 13. B waits 5 − 1 = **4**, D waits 12 − 5 = **7** minutes. Waiting times: 0, 4, 4, 7, 7. Average: 22 : 5 = **4.4** minutes.

</details>

**Advanced level**

**7. Impossible?** Is the exit order 4, 1, 3, 2 possible? Justify it with the rule. [To the siding](?mode=rangieren&rt=4+1+3+2&_hide=1)

<details><summary>Solution</summary>

**No.** Wagons 4, 1 and 3 appear in the order c, a, b. When 4 drives out, 1, 2 and 3 are in the siding, 1 at the bottom. So 1 can only come out after 2 and 3.

</details>

**8. Ring.** A ring with 6 places has the start a = 4 and n = 2 values. At which index does the next value go? Where is the last value? [To the ring](?mode=umsetzung&ib=ring&im=hhhhhtttht&io=put&_hide=1)

<details><summary>Solution</summary>

Next place: (4 + 2) % 6 = **0**. The last value is at (4 + 2 − 1) % 6 = **5**.

</details>

**9. Effort.** A queue is stored in an array, the front value is always at index 0. There are 50 values. Then `dequeue()` runs three times. How many shifts are there in total? How many would there be in a ring? [To the array](?mode=umsetzung&ib=ruecken&im=hhhh&io=take&_hide=1)

<details><summary>Solution</summary>

49 + 48 + 47 = **144** shifts. In a ring **0**, only the start moves.

</details>

**10. Transfer: a queue made of two stacks.** What does the program print? Explain why it works like a queue.

```
inbox = []
outbox = []
inbox.append(1)
inbox.append(2)
inbox.append(3)
while len(inbox) > 0:
    outbox.append(inbox.pop())
print(outbox.pop())
inbox.append(4)
print(outbox.pop())
print(outbox.pop())
while len(inbox) > 0:
    outbox.append(inbox.pop())
print(outbox.pop())
```

<details><summary>Solution</summary>

Output: **1, 2, 3, 4**. Pouring one stack into the other reverses the order. Reversing twice gives the old order again. Values are only poured over when `outbox` is empty.

</details>

**11. Transfer: back and forward.** A browser shows page A. You open B, then C. You go “Back” twice, “Forward” once and then open D. Which page do you see? What does “Forward” do now? [To the model](?mode=undo&uo=frei&_hide=1)

<details><summary>Solution</summary>

You see **D**. The histories are two stacks. “Back”, “Back” leads to A, “Forward” to B. Opening D empties the forward stack. So “Forward” does **nothing**. “Back” leads to B.

</details>

## Unplugged: cards on the table

**Stack and queue:** write numbers on cards. One group piles them up and only ever takes the top one. A second group lines them up and only takes the front one. Compare the orders. **Shunting:** draw a track and a siding on paper. Take four cards with 1 to 4. Find out which of the 24 orders work. Share out the work. **Printer:** play through the jobs with slips of paper that carry arrival and pages.

## Limits of the model

The rule “one page takes one minute” is an assumption. Real printers and operating systems know priorities. Programs often store only the changes for undo, not whole pictures. Python has its own structure for queues (`deque`). With `pop(0)` on an ordinary list all values have to move up. Here the construction itself is shown. The array with 6 places and the list with at most 6 nodes fit into the picture, real memory is far larger.

## For teachers

**Use:** intended for grades 11 to 13. “Stack and queue” and “Shunting” suit an introduction, “Checking brackets” and “Printer” suit applications, “Implementation” suits going deeper. **Sequence:** start with plates and checkout. Then the operations with predictions (tasks 1, 2). After that shunting and brackets (3, 4, 7), undo and printer (5, 6). Finally array, ring and list (8, 9, 10).

**Differentiation:** learners with little prior knowledge play with cards and shunt with 3 wagons. Fast groups justify why there are exactly 14 orders with 4 wagons, or write a function that counts the pourings for a queue with two stacks.

**Notes:** ask for a prediction before each step. The misconceptions in the table are worth a short talk. With the printer, the example where the stack has the smaller average is a good occasion: average and longest waiting time measure different things. Keep the structure (rule LIFO or FIFO) apart from the implementation (array, ring, list).

**Rule to remember:** in a stack the newest comes first. In a queue the oldest comes first.
