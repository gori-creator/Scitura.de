---
description: "Turing machine: tape, head and rule table step by step, example machines from binary plus 1 to aⁿbⁿcⁿ, build and check your own machines, busy beaver and step limit, exercises."
---

## What is it about?

What can be **computed**? To ask this precisely, we need a precise idea of what computing is. In 1936 Alan Turing described a very simple machine for this. It has four parts:

- A **tape** of cells, unbounded in both directions. Every cell holds one symbol. An empty cell is shown as **□** (blank).
- A **read-write head** that is always on exactly one cell.
- A **state** from a finite set, for example q0, q1, q2.
- A **rule table** (transition function): for a state and the symbol read it says what to write, where the head moves and which state comes next.

A step is always the same: **read, write, move, change state**. The machine can do nothing else. A Turing machine is **not a device** you can buy but a **model of computation**. Nobody can build an unbounded tape.

## Reading the rule table

Each row belongs to a state, each column to a symbol read. The entry `0 L q1` means: write 0, move left (L), continue in q1. **R** means right, **N** means stay.

| Binary plus 1 | □ | 0 | 1 |
|---|---|---|---|
| q0 (run right) | □ L q1 | 0 R q0 | 1 R q0 |
| q1 (carry) | 1 N q2 | 1 N q2 | 0 L q1 |
| q2 (end) | – | – | – |

The machine first runs to the right end of the number. Then it turns every 1 from the right into 0 until it meets a 0 or a blank, and writes a 1 there. 1011 (eleven) becomes 1100 (twelve). [Watch](?mode=lauf&m=inc&w=1011)

## Conventions on this page

- The head starts on the first symbol of the input, the machine in state q0.
- **If there is no rule, the machine halts.** The table shows “–”.
- It **accepts** if it halts in a **final state** (marked * in the table). Otherwise it does not accept.
- Every applied rule is counted, including the step into the halting state.
- The simulation stops at a **step limit** and reports “stopped after N steps”. This is a limit of the simulation and says nothing about whether the machine would halt later.

Other books fix some details differently, for example without direction N, with a dedicated halting state or with a tape that is unbounded only to the right. All these variants can compute the same things.

## The example machines

| Machine | Idea |
|---|---|
| Binary plus 1 | run to the end, carry to the left |
| Flip the bits | one pass, swap every symbol |
| Even number of ones | the state remembers even or odd |
| Unary addition | turn the plus into a 1, erase one 1 at the end |
| Double the ones | mark each 1 and append a Y |
| Copy a word | remember a letter in the state and carry it to the end |
| aⁿbⁿ | cross off one a and one b alternately |
| aⁿbⁿcⁿ | cross off one a, b and c each |
| Palindrome | compare and erase the first and last letter |
| Pendulum | swings without end for some inputs |

Two ideas come up again and again: **setting marks** (X, Y, Z) to know what has been done, and **remembering in the state** what has just been read.

### More than a finite automaton

A finite automaton only reads and has nothing but its state as memory, so it cannot recognise aⁿbⁿ. A pushdown automaton also has a stack and manages aⁿbⁿ, but not aⁿbⁿcⁿ. The Turing machine may **move back and forth on the tape and overwrite**. So it recognises aⁿbⁿcⁿ too. [Watch](?mode=verstehen&m=abc&w=aabbcc)

## States and steps

**States** say how big the table is. **Steps** say how long the run takes. These are different things:

- [Doubling with 6 or 9 states](?mode=vergleich&pr=double&cn=6): the larger machine remembers a second 1 and needs far fewer steps (63 instead of 99 for six ones).
- [Even number with 2 or 4 states](?mode=vergleich&pr=even&cn=6): both need exactly the same number of steps.

When doubling, the step count grows roughly quadratically with the input length because the head travels all the way there and back for every 1.

## Busy beaver

In 1962 Tibor Radó asked: a machine with n working states (plus a halting state H) and the symbols □ and 1 starts on a blank tape. It has to **halt**. How many steps can it take at most, and how many ones can it leave at most?

| Working states | most steps S | most ones Σ |
|---|---|---|
| 2 | 6 | 4 |
| 3 | 21 | 6 |
| 4 | 107 | 13 |
| 5 | 47,176,870 | 4098 |

With 3 states **two different** machines hold the records. The value for 5 states was only proved completely in 2024. For 6 states it is unknown and unimaginably large.

The functions S and Σ grow faster than any computable function. So there is **no program** that works out the right value for every n.

## Halting or not?

[4-state beaver, limit 50](?mode=biber&bm=4&k=50&lim=50): the simulation reports “stopped after 50 steps”. With a higher limit you see that the machine [halts by itself](?mode=biber&bm=4&k=107) after 107 steps. A long running time does not mean that a machine runs forever.

Sometimes one can prove that it runs forever. In the [pendulum](?mode=lauf&m=pendel&w=0010&k=8&lim=200) exactly the same configuration (state, head position, tape) comes back. From then on everything repeats. This test does not find every endless loop, though: a head that keeps moving right never repeats its configuration.

Whether there is a method that decides **for every** machine whether it halts is the **halting problem**. Turing proved that there is no such method. It is the topic of a simulation of its own.

## Why it matters: the Church–Turing thesis

The **Church–Turing thesis** says: everything that can be computed by any method can also be computed by a Turing machine. It is a thesis, not a theorem, because “by any method” is not precisely defined. So far no proposed model of computation has turned out to be stronger, including multi-tape machines, register machines and ordinary programming languages.

## Common misconceptions

| Idea | What is right | Check it |
|---|---|---|
| “A Turing machine is a real device.” | It is a model with an unbounded tape. | [The tape goes on](?mode=lauf&m=pendel&w=0000) |
| “More states make it slower.” | The number of states says nothing about steps. | [Compare](?mode=vergleich&pr=double&cn=8) |
| “A long run means it never stops.” | The beaver halts only after 107 steps. | [Beaver 4](?mode=biber&bm=4&k=107) |
| “Stopped at the limit means endless loop.” | The limit belongs to the simulation. | [Limit 50](?mode=biber&bm=4&k=50&lim=50) |
| “It stops at the end of the word.” | It halts only when no rule fits. | [Binary plus 1](?mode=lauf&m=inc&w=111) |

## How to use the simulation

- **Run a machine:** choose an example and a word, go on with “Step” or play. The next rule is highlighted in the table.
- **Understand examples:** tap a state and read its job. The space-time picture shows the whole run, one row per step.
- **Your own machine:** tap a cell of the table and choose symbol, direction and next state. All words up to length 6 are checked. The link contains your machine.
- **Compare:** two solutions of the same task in step.
- **Busy beaver:** record machines or your own on a blank tape.
- **Practice:** 12 kinds of tasks on two levels.

## Try it

1. [Binary plus 1 with 111](?mode=lauf&m=inc&w=111): where does the last carry end up?
2. [Flip the bits](?mode=lauf&m=flip&w=1001): how many steps for n symbols?
3. [Unary addition](?mode=lauf&m=add&w=111%2B11): why is one 1 erased at the end?
4. [Double the ones](?mode=verstehen&m=double&w=111): what are X and Y for?
5. [Copy a word](?mode=lauf&m=copy&w=abb): how does the machine remember the letter?
6. [aⁿbⁿ with aab](?mode=lauf&m=anbn&w=aab): in which state does it get stuck?
7. [Palindrome](?mode=verstehen&m=pal&w=abba): follow how the word gets shorter from both ends.
8. [Pendulum](?mode=lauf&m=pendel&w=0010&lim=200): also try a word without a 1.
9. [Beaver with 3 states](?mode=biber&bm=3t&_hide=1): predict the number of steps.
10. [Own machine: append a 1](?mode=eigen&zl=append&w=111): two rules are enough.

## Exercises

Guess first, then check with the simulation.

**Basic level**

**1. One step.** The machine “binary plus 1” is in q1 and reads 1. What happens? [Check](?mode=lauf&m=inc&w=11&k=3&_hide=1)

<details>
<summary>Solution</summary>

It writes **0**, moves **left** and stays in **q1**. That is the carry.

</details>

**2. Trace.** Run “flip the bits” on 10 by hand. How many steps? [Check](?mode=lauf&m=flip&w=10&_hide=1)

<details>
<summary>Solution</summary>

Step 1: 1 becomes 0, move right. Step 2: 0 becomes 1, move right. Step 3: □ is read, go to q1. After that there is no rule. It takes **3 steps** and the tape holds **01**.

</details>

**3. Accepted?** Which words does the aⁿbⁿ machine accept: ab, aabb, aab, abab, the empty word? [Check](?mode=lauf&m=anbn&w=abab&_hide=1)

<details>
<summary>Solution</summary>

**ab**, **aabb** and the **empty word** (n = 0) are accepted. aab and abab are not: the machine halts in a state that is not final.

</details>

**4. Table size.** A machine has 4 states and uses □, a, b and X. How many cells does its table have? [Free design](?mode=eigen&zl=frei&_hide=1)

<details>
<summary>Solution</summary>

4 rows and 4 columns, so **16 cells**. The blank has its own column. Empty cells mean halt.

</details>

**5. Build it.** Build a machine that appends a 1 to a row of ones. [Editor](?mode=eigen&zl=append&w=111&_hide=1)

<details>
<summary>Solution</summary>

q0 reading 1: write 1, R, q0. q0 reading □: write 1, N, q1. q1 is a final state without rules.

</details>

**6. Build it.** Build a machine that accepts exactly the words with an even number of ones. [Editor](?mode=eigen&zl=even&w=111&_hide=1)

<details>
<summary>Solution</summary>

Two states: q0 reading 1: 1, R, q1. q1 reading 1: 1, R, q0. Only **q0** is final. There is no rule for □, so the machine halts.

</details>

**Advanced level**

**7. Explain the idea.** Explain what the states of the palindrome machine do. [Check](?mode=verstehen&m=pal&w=aba&_hide=1)

<details>
<summary>Solution</summary>

q0 erases the first letter and remembers it: to q1 for a, to q3 for b. q1 and q3 run to the right end. q2 and q4 check that the same letter is there and erase it. q5 runs back. If the tape is empty or one letter remains, q6 accepts.

</details>

**8. Step count.** How many steps does “even number” need for n ones, how many does “flip the bits” need for n symbols? [Check](?mode=lauf&m=even&w=111&_hide=1)

<details>
<summary>Solution</summary>

“Even number”: **n** steps. “Flip the bits”: **n + 1** steps because of the final step into q1. Both grow linearly.

</details>

**9. Doubling.** Why does doubling twice the input take far more than twice the steps? [Check](?mode=vergleich&pr=double&cn=4&_hide=1)

<details>
<summary>Solution</summary>

For each of the n ones the head runs to the end and back. The distance is also roughly proportional to n. Together the step count grows **quadratically**.

</details>

**10. Find the bug.** This machine should flip bits but does not. Find the shortest counterexample and repair it. [Faulty machine](?mode=eigen&zl=flip&tm=2.01.1.-2R02R0---&w=1010&_hide=1)

<details>
<summary>Solution</summary>

The shortest counterexample is **1**. In q0 reading 1 it writes 1 again. Correct is **0 R q0**.

</details>

**11. Design.** Build the machine for binary plus 1 yourself without looking. [Editor](?mode=eigen&zl=inc&w=1011&_hide=1)

<details>
<summary>Solution</summary>

Three states as in the table above: q0 runs right and turns left into q1 at □. q1 turns 1 into 0 and keeps going left. At 0 or □ it writes a 1 and moves to the final state q2.

</details>

**12. Reading the limit.** A machine was stopped after 5000 steps. A classmate says: “It has an endless loop.” What do you answer? [Example](?mode=biber&bm=4&k=50&lim=50&_hide=1)

<details>
<summary>Solution</summary>

That does not follow. All we know is that it has not halted up to then. The 5-state beaver halts only after more than 47 million steps. A statement needs an argument about the rules, for example a repeating configuration.

</details>

## Unplugged: without a computer

**Cup tape.** Put a row of paper cups as the tape; a slip of paper in a cup is the symbol. One person is the head, a second holds the state card, a third reads the rule from the table. Carry out “binary plus 1”.

**Beaver contest.** Each group designs a machine with two working states and runs it on squared paper, one row per step. Who gets the most ones and still halts?

## For teachers

**Use:** theoretical computer science in upper secondary school, after finite automata and possibly pushdown automata, as preparation for computability and the halting problem.

**Curriculum link (draft, still to be checked):** modelling computations with a formal model, analysing given transition functions, designing and testing machines, arguing about limits.

**Order:**

| Stage | Content | Examples and exercises |
|---|---|---|
| Start | structure, one step | binary plus 1, exercises 1 and 2 |
| Understand | ideas of machines | examples, exercises 3 and 7 |
| Design | own tables | exercises 4 to 6, 10, 11 |
| Cost | counting steps | comparison, exercises 8 and 9 |
| Limits | busy beaver, halting | exercise 12 |

**On the convention:** if your textbook requires a dedicated halting or final state without rules, that matches the example machines. The tuple notation differs from book to book.

**Differentiation:** exercises 1 to 6 are basic level, 7 to 12 advanced level. All links carry the settings and can be handed out directly.
