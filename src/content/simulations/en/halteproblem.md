---
description: "Limits of computability: run programs, the Collatz sequence, the halting problem contradiction with the diagonal table, fool checkers, classify problems and practise."
---

## What is it about?

A program runs and runs. Should you wait a little longer, or is it stuck in a loop forever? It would be nice to have a **checker** that answers for any program in advance: “this one halts” or “this one runs forever”. This question is the **halting problem**.

The answer is one of the most surprising in computer science: **no such checker can exist.** This is not a matter of technology or time, it can be proven. Alan Turing showed it in 1936.

## Views

- **Does it halt?** Predict whether a short program halts, runs forever or nobody knows, then run it step by step.
- **Collatz sequence:** a tiny rule we still do not fully understand.
- **The contradiction:** the proof with the program `strange` and the diagonal table.
- **Fool the checker:** four simple checkers against a list of programs.
- **Classify:** which problems can a computer solve?
- **Practice:** 12 kinds of tasks at two levels.

## Conventions

- Programs are written in a Python-like teaching language and we assume **unlimited memory**: numbers may grow without bound. A real computer with finite memory has only finitely many states, so in principle you could simply wait for a repetition (impossibly long in practice). The halting problem is a statement about computing with unlimited memory.
- A **step** is a finished assignment or output, a tested condition or a new pass of a `for` loop.
- The **step limit** ends the simulation, not the program. “Not halted after 200 steps” does not mean “runs forever”.

## Try it

### Does it halt?

[Counting down](?mode=halt&pg=countdown) halts after a few steps. With [x = 3 − x](?mode=halt&pg=swap&k=20) the same state comes back: a program without input that is in the same state twice repeats forever. That is a **proof**.

In [Ever larger](?mode=halt&pg=grow&k=200) no state ever repeats, yet it runs forever. Here you need reasoning: x starts at 1 and only grows, so `x > 0` stays true. A property that always holds is an **invariant**.

[Euler’s prime formula](?mode=halt&pg=euler&k=200) looks endless and still halts: only at n = 40 is n² + n + 41 not prime. Raise the [step limit to 5000](?mode=halt&pg=euler&lim=5000) and go to the end.

For the [search for an odd perfect number](?mode=halt&pg=odd) nobody knows whether it ever halts. Nobody **knowing** is different from no procedure being **able to exist**.

### The Collatz sequence

Rule: halve an even number, triple an odd number and add 1, stop at 1.

- Start 7: 7 → 22 → 11 → 34 → 17 → 52 → 26 → 13 → 40 → 20 → 10 → 5 → 16 → 8 → 4 → 2 → 1
- [Start 27](?mode=collatz&cn=27) needs 111 operations and climbs to 9,232.
- [Start 97](?mode=collatz&cn=97&lg=1) needs 118 operations.

Very many start numbers have been checked, but it is **not proven** that all of them reach 1. So it is open whether the program `while n != 1` always halts. Be careful: Collatz is an open question about **one** program, it is **not** a proof that the halting problem is undecidable.

### The contradiction

Assume `halts(p, x)` exists: in finite time it always answers correctly, True or False, whether program p halts on input x. Then you can build:

```python
def strange(p):
    if halts(p, p):
        while True:
            pass
    else:
        return
```

What happens in `strange(strange)`?

- If `halts(strange, strange)` returns **True** (“halts”), strange enters the endless loop: it does **not** halt.
- If it returns **False** (“runs forever”), strange returns at once: it **halts**.

Both answers are wrong, yet halts must answer. So halts does not exist. [Walk through it](?mode=widerspruch&tl=beweis)

In the [diagonal table](?mode=widerspruch&tl=tabelle&sz=4&dg=1011010011010010) the programs are the rows and their program texts the inputs (columns). At position i, strange does the opposite of program Pi. So its row cannot equal any row of the table, however you fill it. All programs can be listed one after another (programs are finite texts), but strange fits nowhere in the list. So halts cannot exist.

### Fool the checker

- **Loop glance:** no loop means it halts, a loop means it runs forever. Counterexample: every program with a loop that still halts.
- **Patience up to k:** [try k = 100](?mode=pruefer&pc=bound&kb=100&gt=11111111111). Programs that halt later fool it.
- **Repeat finder:** if it finds no repeated state it guesses “halts”. With growing numbers that is wrong.
- **Careful checker:** it may say [“don’t know”](?mode=pruefer&pc=careful&kb=100&gt=11111111111). Then it is never wrong, but incomplete.

Every checker that always answers yes or no can be fooled by a suitable `strange`.

### Classify

- **Decidable:** a procedure always gives the right answer, yes or no (for example “Is this number even?”, “Does the program halt within 1000 steps?”).
- **Decidable or computable, but too slow in practice:** a procedure exists but takes astronomically long (trying all round trips, 2⁶⁴ − 1 moves with 64 discs).
- **Semi-decidable:** every yes is found eventually, a no may take forever. The **halting problem** is semi-decidable but **not** decidable.
- **Not even semi-decidable:** for example “Does this program run forever?” or “Do two programs always do the same?”.

[Sort twelve problems](?mode=klassen)

By the **Church–Turing thesis** (a thesis, not a proven theorem) whatever can be computed at all can be computed by a Turing machine. So these limits hold for every programming language and every computer.

## Tasks

1. How many operations does the Collatz sequence from 7 need? [Load task](?mode=collatz&cn=7&_hide=1)
   <details><summary>Show solution</summary>

   16 operations: 7 → 22 → 11 → 34 → 17 → 52 → 26 → 13 → 40 → 20 → 10 → 5 → 16 → 8 → 4 → 2 → 1. The largest value is 52.

   </details>

2. Does `x = 1; while x != 10: x = x + 2` halt? [Load task](?mode=halt&pg=skip&_hide=1)
   <details><summary>Show solution</summary>

   No. x stays odd, so the even number 10 is never reached.

   </details>

3. The program `x = 1; while x != 0: x = x * 2 % 10` runs forever. How can you tell for certain? [Load task](?mode=halt&pg=digits&_hide=1)
   <details><summary>Show solution</summary>

   x takes the values 1, 2, 4, 8, 6, 2, … There are only ten possible values and 2 comes back. From then on everything repeats and 0 never appears.

   </details>

4. From which k on is the checker “patience up to k” right about counting down from 10 in steps of 3? [Load task](?mode=pruefer&pc=bound&kb=10&_hide=1)
   <details><summary>Show solution</summary>

   The program needs 11 steps: `n = 10`, five tested conditions, four subtractions and the output. With k = 10 the checker still says “runs forever” (wrong), from k = 11 it is right. For every fixed k there is a program that takes longer.

   </details>

5. Why does a faster computer not help with the halting problem?
   <details><summary>Show solution</summary>

   It only runs the same steps faster. A non-halting program has infinitely many steps, and the contradiction uses no time at all.

   </details>

6. Is “Does this program halt within 1000 steps?” decidable? [Load task](?mode=klassen&kt=4&_hide=1)
   <details><summary>Show solution</summary>

   Yes. Run at most 1000 steps and you know the answer. The fixed limit is what separates this from the halting problem.

   </details>

## Ideas for teaching

- **Predict:** let the class vote before each run (halts, runs forever, nobody knows). The step limit invites a discussion of what “not halted so far” means.
- Play the contradiction as a game: one group is `halts` and must answer, another is `strange` and does the opposite.
- Unplugged: a table of yes/no cards on the board, flip the diagonal and search for a matching row.
- Address typical misconceptions: “you just have to wait long enough”, “a faster computer will manage it”, “undecidable means nobody knows it for any program”, “it just has not been solved yet”.
- Connections: the Turing machine provides the model, running time analysis the line between “solvable” and “solvable in practice”.
- Please check the exact curriculum link against your own syllabus.
