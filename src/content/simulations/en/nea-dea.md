---
description: "Nondeterministic automata: follow all paths at once, turn an NFA into a DFA with the powerset construction, compare state counts, ε-transitions, your own automata, exercises."
---

## What is it about?

Imagine a **hedge maze**. At every fork you can take only one path. A whole group, however, can **split up** and search all paths at once. If **one** person finds the exit, it counts as found.

This is how a **nondeterministic finite automaton (NFA)** works. In a deterministic automaton (**DFA**) exactly one arrow leaves every state for every symbol. In an NFA there may be

- **several** arrows,
- **exactly one** or
- **none at all**.

So while reading a word, an NFA can be in **several states at the same time**.

**The most important rule:** an NFA **accepts** a word if **at least one path** reads the whole word and ends in an accepting state. Other paths may fail.

An NFA **does not roll dice**. “Nondeterministic” does not mean “random”: the same word always gets the same answer.

## The description as a tuple

An NFA is described by five things: $(Q, \Sigma, \delta, q_0, F)$.

| Part | Meaning | For “ends with ab” |
| --- | --- | --- |
| $Q$ | set of states | {q0, q1, q2} |
| $\Sigma$ | input alphabet | {a, b} |
| $\delta$ | transition function: state and symbol → **set** of states | $\delta(q0, a) = \{q0, q1\}$ |
| $q_0$ | start state | q0 |
| $F$ | set of accepting states | {q2} |

The difference to a DFA lies in $\delta$ only: its value is a set. It may be empty.

## Running it: all paths at once

In the view [Ends with ab](?mode=lauf&bm=ab&w=aab&k=3) the NFA reads the word `aab`. The active states are, one after the other,

$$\{q0\} \to \{q0, q1\} \to \{q0, q1\} \to \{q0, q2\}$$

At the end q2 is included, so `aab` is accepted.

The **tree of all paths** shows the same in detail. Every level belongs to one symbol. A branch that does not continue is a **dead end**.

Under [Guess yourself](?mode=lauf&bm=ab&w=aab&gs=1&gp=0000) you see a path that always stays in q0. It does not reach the goal. Still, `aab` belongs to the language: another path leads to q2.

## From NFA to DFA: the powerset construction

Can an NFA do more than a DFA? No. The **powerset construction** (subset construction) builds, for every NFA, a DFA for the same language.

The idea: the DFA remembers **which set** of NFA states is active. Every reachable set becomes a state of the DFA.

1. **Start:** the set with the start state (with ε-arrows, together with everything reachable through them).
2. **Fill a cell:** from every state of the set follow all arrows with the symbol. The targets together form the new set.
3. **New?** If the set is unknown so far, add a new row.
4. **Done** when no cell is empty any more.
5. **Accepting states** are all sets that contain at least one accepting state of the NFA.

For “ends with ab” this gives the table:

| DFA | Set | a | b |
| --- | --- | --- | --- |
| A (start) | {q0} | {q0, q1} | {q0} |
| B | {q0, q1} | {q0, q1} | {q0, q2} |
| C (accepting) | {q0, q2} | {q0, q1} | {q0} |

Step through it in the view [Powerset](?mode=menge&bm=ab&k=3).

### The empty set

Sometimes no active state has a matching arrow. Then the **empty set** ∅ appears. It is an ordinary state of the DFA: a **trap state**. From ∅ every symbol leads back to ∅, and ∅ is never accepting. See [first and last a](?mode=menge&bm=rand&k=2).

## How many states does the DFA need?

An NFA with $n$ states has $2^n$ subsets. The constructed DFA cannot have more states. Often it has far fewer:

| Language | NFA | constructed DFA | smallest DFA |
| --- | --- | --- | --- |
| ends with ab | 3 | 3 | 3 |
| contains aba | 4 | 6 | 4 |
| two equal symbols in a row | 4 | 5 | 4 |
| 3rd symbol from the end is a | 4 | 8 | 8 |
| 4th symbol from the end is a | 5 | 16 | 16 |

Two things stand out. First, the constructed DFA is **not always the smallest**. Second, there are languages where the DFA really becomes huge.

**Why?** For “the n-th symbol from the end is a” the DFA never knows when the word ends. It has to remember the last $n$ symbols, and there are $2^n$ possibilities. The NFA simply “guesses” which a is the right one and needs only $n + 1$ states. Compare [the third from the end](?mode=vergleich&bm=hinten&n=3&w=abbaa&k=5).

## ε-transitions (going further)

An **ε-arrow** may be used **without reading a symbol**. The **ε-closure** of a state contains the state itself and everything reachable through ε-arrows only. After every symbol you take the ε-closure of the set you reached.

This makes it easy to combine two automata: a new start state leads into both with ε. That is how [an even number of a or an even number of b](?mode=menge&bm=oder&k=2) is built.

## Try it

1. Open [Contains aba](?mode=lauf&bm=aba&w=babab&k=5). How many states are active at the same time at most?
2. Open [the two search dogs](?mode=lauf&bm=paar&w=abba&k=0) and step forward symbol by symbol. When does the first path reach the goal?
3. In the [powerset view](?mode=menge&bm=paar&sm=1&k=0) switch on “find the target sets yourself” and fill the table on your own.
4. Under [Own NFA](?mode=eigen&cb=34130440000&w=abba&k=4) build an automaton whose DFA has at least 6 states.
5. Practise with the [tasks](?mode=ueben&qn=1). There are 12 kinds of tasks on two levels.

## Exercises

**1.** [The NFA “ends with ab”](?mode=lauf&bm=ab&w=abab&_hide=1) reads `abab`. Give the active set after every symbol.

<details>
<summary>Solution</summary>

{q0}, {q0, q1}, {q0, q2}, {q0, q1}, {q0, q2}. At the end q2 is included: the word is accepted.

</details>

**2.** [Carry out the powerset construction](?mode=menge&bm=rand&_hide=1) (words that start with a and end with a). Which states does the DFA have?

<details>
<summary>Solution</summary>

A = {q0}, B = {q1, q2}, C = ∅ and D = {q1}. Only B is accepting. C is a trap state: if the word starts with b, nothing can save it.

</details>

**3.** [First a, then b](?mode=lauf&bm=folge&w=ba&_hide=1): which sets are active for the word `ba`?

<details>
<summary>Solution</summary>

First {q0, q1} (ε-closure of the start), after b {q1}, after a ∅. The word is not accepted.

</details>

**4.** [The second to last symbol is a](?mode=menge&bm=hinten&n=2&_hide=1): how many states does the DFA have, and what does it remember?

<details>
<summary>Solution</summary>

4 states: {q0}, {q0, q1}, {q0, q1, q2} and {q0, q2}. They stand for the last two symbols bb, ba, aa and ab (at the beginning of the word a missing symbol counts like b).

</details>

**5.** Someone says: “My path through the NFA ended in a dead end, so the word is not in the language.” What do you answer?

<details>
<summary>Solution</summary>

A failed path proves nothing. The word is rejected only if **all** paths fail or end outside the accepting states.

</details>

**6.** An NFA has 5 states. How many states can the constructed DFA have at most? Does it have to have that many?

<details>
<summary>Solution</summary>

At most $2^5 = 32$. It does not have to: only reachable sets count.

</details>

## Ideas for the classroom

- **Living automaton:** every state is a chair. Whoever sits is active. For every symbol all stand up and take the target chairs. This makes “active at the same time” tangible.
- **Design first, then convert:** groups design an NFA for “contains bab” and compare it with their DFA for the same language.
- **Test a guess:** before opening, let students estimate how many states the DFA will get.
- **Discussion:** why is “being allowed to guess” convenient for design, although no machine really guesses?

## Limits of the model

“At the same time” is a way of speaking. An NFA is a mathematical model, not a machine that copies itself. A computer tracks the active sets one step after the other, just like the powerset construction. The simulation allows at most 5 NFA states, the symbols a and b and words of up to 8 symbols.
