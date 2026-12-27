---
description: "Threads and shared data: lost update, lock and monitor, semaphore, deadlock in the resource allocation graph and dining philosophers. With tasks."
---

## What is it about?

Two siblings share a savings account with 100 euros. Both pay in 10 euros at the same time, each at a different machine. In the end there should be 120 euros. Sometimes there are only 110.

A program can work on several sequences of steps at once. Such a sequence is called a **thread**. The threads of a program see the same data. When two of them change the same variable, something can go wrong.

[Two threads book in turns](?mode=wettlauf&fa=zehn&sq=ababab) · [First all of A, then B](?mode=wettlauf&fa=zehn&sq=aaabbb)

How the operating system shares the processor between processes is shown in the simulation “Processes and scheduling”. Here the question is what happens when sequences get in each other’s way.

## One line is three steps

The statement `balance = balance + 10` looks like one step. The computer carries it out in three:

```
old = balance        # read
old = old + 10       # calculate
balance = old        # write
```

Between two steps the other thread can take its turn at any time. If B reads before A has written, B works with the old value. Whoever writes last overwrites the other booking. This is a **lost update**. When the result depends on the chance order, it is called a **race condition**.

### Counting all orders

Each thread keeps its own order, otherwise anything is allowed. With two times three steps there are 6 choose 3 = **20** interleavings. Only **2** of them are right: A A A B B B and B B B A A A. In the other 18 both read before either writes: in 9 cases only A’s booking survives, in 9 cases only B’s.

[Paying in and taking out](?mode=wettlauf&fa=aus&sq=abaabb) · [50 and 30 euros](?mode=wettlauf&fa=ein)

## Critical section, lock and monitor

The part of a program that reads and changes shared data is the **critical section**. At most one thread may be in it at a time: **mutual exclusion**.

A **lock** takes care of this. `lock(S)` takes the lock; if someone already has it, the thread waits. `unlock(S)` gives it back.

```
lock(S)
old = balance
old = old + 10
balance = old
unlock(S)
```

A **monitor** is an object that brings the lock with it: only one thread at a time can be inside its methods. The data are inside and can only be reached through the methods.

```
monitor Account:
    balance = 100
    def book(amount):
        old = balance
        balance = old + amount
```

`monitor` is not a word of the Python language; the notation is only modelled on it. Many languages offer a keyword or objects that lock a method instead.

Not every lock helps:

- **Locking only the writing** is not enough, because reading still happens at the same time.
- **A lock of its own for each** is useless, because nobody waits for the other.
- **Locking too much** is correct but slow: everything runs one after another.

[With a lock](?mode=sperre&fa=zehn&lk=ganz&sp=aaabbb) · [Only while writing](?mode=sperre&lk=schreiben) · [Separate locks](?mode=sperre&lk=eigene) · [Without a lock](?mode=sperre&lk=keine)

## Semaphore

A **semaphore** is a counter with two indivisible operations:

- **P** (also `wait` or `acquire`): if the counter is greater than 0, it goes down by 1. Otherwise the thread waits.
- **V** (also `signal` or `release`): if someone is waiting, that thread is woken. Otherwise the counter goes up by 1.

In this simulation the counter **never becomes negative**; waiting threads stand in a queue and are served in the order of arrival. Some books count the waiting threads as negative values instead. Both notations describe the same thing. Not every library guarantees the order.

### Car park

A car park with 3 spaces has a semaphore `free = 3`. Each car performs `P(free)` when entering and `V(free)` when leaving. If `free = 0` the barrier stays shut.

[Five cars, three spaces](?mode=semaphor&sa=parkhaus&pl=3&ev=kkkkk) · [One leaves](?mode=semaphor&sa=parkhaus&pl=3&ev=kkkkkf) · [Without a semaphore](?mode=semaphor&sa=parkhaus&pl=3&ev=kkkkk&os=0)

### Producer and consumer

One thread produces packets, a second one collects them. Between them lies a **buffer** with a limited number of places. Two semaphores control it:

```
producer:            consumer:
    P(free)              P(used)
    put(packet)          take()
    V(used)              V(free)
```

The producer waits when the buffer is full, the consumer when it is empty. The `V` of one wakes the other. With several producers or consumers, putting and taking also need a lock.

[Full buffer](?mode=semaphor&sa=puffer&pl=3&ev=pppp) · [The consumer waits](?mode=semaphor&sa=puffer&ev=c) · [Without semaphores](?mode=semaphor&sa=puffer&pl=2&ev=ppp&os=0)

## Deadlock

Thread A has the printer and needs the scanner. Thread B has the scanner and needs the printer. Both wait for ever: a **deadlock**.

The **resource allocation graph** shows it: an arrow from a resource to a thread means “held by”, a dashed arrow from a thread to a resource “waits for”. If a **cycle** forms, nothing goes on (for resources that exist only once).

Four conditions must all hold:

1. **Mutual exclusion**: only one can use a resource.
2. **Hold and wait**: whoever has something waits for more.
3. **No preemption**: nobody takes something away from a thread.
4. **Circular wait**: the waiting threads form a cycle.

Remove one and there is no deadlock. Two remedies: **the same order** (everyone takes D first, then S) prevents the cycle. **All at once** prevents hold and wait.

[The deadlock](?mode=verklemmung&va=graph&hl=keine&ds=ab) · [Same order](?mode=verklemmung&va=graph&hl=ordnung&ds=ab) · [All at once](?mode=verklemmung&va=graph&hl=alles&ds=a)

### Dining philosophers

Five philosophers sit around a table with one fork between each two plates. Each needs both to eat. If everyone takes the left one at the same time, all wait for the right one. Remedy: everyone first takes the fork with the smaller number. Then one of them reaches in the other order and the cycle cannot form.

[Everyone holds one fork](?mode=verklemmung&va=tisch&pn=5&ph=12345) · [With a fork order](?mode=verklemmung&va=tisch&pn=5&fo=1&ph=1234)

## Concurrent, parallel and locked

- **Concurrent**: several sequences are under way at the same time. On one core they take turns.
- **Parallel**: they really compute at the same moment, on several cores.

Concurrent threads on a single core need protection too, because a switch can happen in the middle of a change.

In the view “Comparison” the threads share 24 time units of work. Each thread costs 2 units of set-up. Part of the work lies in the critical section. So more threads are not always faster, and with 100% locked all work one after another. If a share s of the work lies in the critical section, the time cannot fall below this share of the time of a single thread, even with any number of cores (Amdahl’s law).

[Many threads](?mode=vergleich&th=8&co=4&sh=25) · [Everything locked](?mode=vergleich&th=4&co=4&sh=100) · [Lock left out](?mode=vergleich&th=4&co=4&sh=50&ns=1)

## How to use the simulation

- **Step A / Step B** runs the next instruction of a thread; tapping a thread card works too. **Play** completes the order.
- The signs `▶` (next), `‖` (waiting) and `✓` (done) stand before the program lines.
- **Practice:** twelve kinds of task on two levels.

## Tasks

**1.** Load [the race](?mode=wettlauf&fa=zehn&_hide=1). Which order makes a booking disappear? Write it down and check.

<details><summary>Show the solution</summary>

For example A B A B A B: both read 100, both write 110. Every order in which both read before either writes loses a booking.

</details>

**2.** Start 100, A pays in 50, B takes out 30. Which three final values can occur?

<details><summary>Show the solution</summary>

120 (correct), 150 (B is lost) and 70 (A is lost).

</details>

**3.** Thread A has 2 steps, thread B has 2 steps. How many interleavings are there?

<details><summary>Show the solution</summary>

4 choose 2 = 6: AABB, ABAB, ABBA, BAAB, BABA, BBAA.

</details>

**4.** Load [the lock only while writing](?mode=sperre&lk=schreiben&_hide=1). Explain whether it is enough.

<details><summary>Show the solution</summary>

No. Both can read and calculate without being locked. Then each writes its own outdated result; the second write overwrites the first.

</details>

**5.** A car park has 2 spaces. Four cars arrive one after another, then one leaves. What does the semaphore show, how many wait?

<details><summary>Show the solution</summary>

The value stays 0, because the space goes straight to the first waiting car. 1 car is still waiting. [Try it](?mode=semaphor&sa=parkhaus&pl=2&ev=kkkkf&_hide=1).

</details>

**6.** A buffer has 2 places, the producer puts three times. What happens the third time?

<details><summary>Show the solution</summary>

`free` is 0, so the producer waits at `P(free)`. Only when the consumer takes something and performs `V(free)` does it go on. [Try it](?mode=semaphor&sa=puffer&pl=2&ev=ppp&_hide=1).

</details>

**7.** Draw the resource graph for [this state](?mode=verklemmung&va=graph&hl=keine&ds=ab&_hide=1). Which edges form the cycle?

<details><summary>Show the solution</summary>

A has D, B has S. A waits for S, B waits for D. Cycle: A → S → B → D → A.

</details>

**8.** Which condition does “same order” remove? Which does “both locks at once” remove?

<details><summary>Show the solution</summary>

Same order: circular wait. Both at once: hold and wait.

</details>

**9.** (advanced) Why can nothing happen in a deadlock, even after a long time?

<details><summary>Show the solution</summary>

Each thread in the cycle waits for a lock that only another waiting thread can release. Nobody can take a step; the state has no successor.

</details>

**10.** (advanced) A program needs 100 s, 20 s of it in the critical section, the rest is spread over 4 cores. How long does it take at least?

<details><summary>Show the solution</summary>

20 + 80 ÷ 4 = 40 s. With any number of cores at least 20 s.

</details>

**11.** (advanced) Why is `if free > 0: free = free - 1` no substitute for P?

<details><summary>Show the solution</summary>

Checking and decreasing are separate steps. Two threads can both see `free > 0` before either decreases it: a race again. P has to be indivisible.

</details>

**12.** (advanced) Six philosophers: how many can eat at the same time at most? How many may take forks at the same time so that there is never a deadlock?

<details><summary>Show the solution</summary>

At most 3 eat at once (6 forks, 2 each). If at most 5 may take forks, one fork is always left for someone who needs the second one.

</details>

## Unplugged: the account on paper

Two students are threads. The balance is written on a card in the middle. Each reads it, calculates on a slip of their own and writes the new value on the card. A third person calls who may take the next step. Then add a “talking stone”: only whoever holds it may touch the card.

## Limits of the model

- Each step shown is indivisible. Real processors interleave more finely and may reorder memory accesses.
- Two threads for the account and the resources; the timing leaves out the cost of waiting.
- The semaphore queue is strictly first come, first served. Not every library guarantees that.
- The simulation does not run real threads; it calculates the sequences.

## Ideas for lessons

- Predict final values before looking and collect all possibilities.
- Ask: why does a test often miss the error? What if the account held real money?
- Have the graph drawn on the board before the simulation shows it.
- Look for everyday examples: a narrow bridge, a junction, a shared key.

## For teachers

**Misconceptions** taken up by the view “Misconceptions”: one line of a program is one step; passed tests prove correctness; more threads are always faster; a lock while writing is enough; deadlocks resolve themselves; a semaphore and a lock are the same.

[Claim: one step](?mode=irrtum&ir=1) · [Claim: testing](?mode=irrtum&ir=2) · [Claim: more threads](?mode=irrtum&ir=3) · [Claim: only writing](?mode=irrtum&ir=4) · [Claim: resolves itself](?mode=irrtum&ir=5) · [Claim: semaphore equals lock](?mode=irrtum&ir=6)

For the basic level the race, lock or monitor and deadlock are enough; semaphore and comparison go further.
