---
description: "Automata with output: Mealy machines at a drinks machine and pedestrian lights, transition table and state diagram, finding the output word, Moore in comparison, designing your own machines, tasks."
---

## What is it about?

A **drinks machine** should not only know when enough has been paid. It should also **do** something: release a drink and return change. A **machine with output** therefore reacts to every input in two ways:

1. It changes into a **state** (it may also stay in the same one).
2. It **outputs something**.

In a **Mealy machine** the output is attached to the **transition**. Every arrow of the state diagram carries “input / output”:

- `€1 / ε` means: on the input €1 nothing happens outside.
- `€1 / D + R 50 ct` means: on the input €1 there is a drink and 50 ct change.

The symbol **ε** (epsilon) stands for the **empty output**. It is a proper answer of the machine: “I output nothing.”

## The description as a tuple

A Mealy machine is described by six things: $(Z, E, A, \delta, \lambda, z_0)$.

| Part | Meaning | For the parity bit |
| --- | --- | --- |
| $Z$ | set of states | {z0, z1} |
| $E$ | input alphabet | {0, 1} |
| $A$ | output alphabet | {0, 1} |
| $\delta$ | transition function: state and input → next state | $\delta(z0, 1) = z1$ |
| $\lambda$ | output function: state and input → output | $\lambda(z0, 1) = 1$ |
| $z_0$ | start state | z0 |

There are **no accepting states**. The machine neither accepts nor rejects words. It **translates** a sequence of inputs into a sequence of outputs. Here it is always **complete**: every state has exactly one arrow for every input symbol.

## Transition table and state diagram

Both show the same. In the table, row “state” and column “input” contain “next state / output”:

| δ / λ | 0 | 1 |
| --- | --- | --- |
| z0 (even number of ones) | z0 / 0 | z1 / 1 |
| z1 (odd number of ones) | z1 / 1 | z0 / 0 |

In the view [Table and diagram](?mode=tafel&bm=paritaet&w=1101), tap a cell or an arrow: both light up. Reading `1101` symbol by symbol produces the output word `1001`.

## The drinks machine

The state is the **credit**. At €1.50 there are three states: 0 ct, 50 ct and €1. A fourth state “paid” is not needed: as soon as enough has been paid, the machine outputs the drink on the transition and is back at 0 ct.

At any time it must hold that

$$\text{inserted} = \text{drinks} \cdot \text{price} + \text{change} + \text{credit}$$

The card below the diagram shows two things:

- [Different coins, same state](?mode=getraenk&pr=150&ev=aa): the machine cannot tell whether 50 ct and 50 ct or one €1 coin were inserted. **The state is its whole memory.**
- [One state, different outputs](?mode=getraenk&pr=150&ev=bb): arrows with ε, with a drink and with change lead into z0. So the output belongs to the **arrow**, not to the state.

## The traffic lights and the Moore machine

The inputs of the pedestrian lights are **button** and **tick** (one unit of time passes). As a Mealy machine, the arrow shows which lamp switches; if nothing changes, the output is ε.

In a **Moore machine** the output depends only on the **state**: $\lambda(z)$. Every state has its fixed lamp picture. This suits traffic lights very well. In the view “Traffic lights”, switch between [Mealy](?mode=ampel&ae=TZ&mr=0) and [Moore](?mode=ampel&ae=TZ&mr=1).

| | Mealy | Moore |
| --- | --- | --- |
| output is attached to | the transition | the state |
| depends on | state and input | only the state |
| before the first input | no output yet | output of the start state |

## Try it out

1. **Drinks machine:** [€2 for a drink costing €1.50](?mode=getraenk&pr=150&ev=c). How much comes back? [Cancel after two coins](?mode=getraenk&pr=200&ev=abr).
2. **Traffic lights:** [Button and three ticks](?mode=ampel&ae=TZZZ&mr=0). Press the button once more. What is output?
3. **Bit inverter:** [One single state](?mode=tafel&bm=invert&w=10110) is enough.
4. **Every second symbol:** [An output half as long](?mode=tafel&bm=zweite&w=abbaab).
5. **Delay:** [The output lags one step behind](?mode=tafel&bm=schieben&w=1101).
6. **Serial adder:** [Add 3 + 1 bit by bit](?mode=tafel&bm=addierer&w=320). The state is the carry.
7. **Design:** [Build the parity machine yourself](?mode=bauen&zl=paritaet&w=1101). The simulation compares it for **all** input words.
8. **Find the mistake:** [One arrow is wrong](?mode=bauen&zl=doppelt&cb=05b1020c41120jb1121&w=0110). Play the shortest counterexample.

## Designing: how to proceed

1. Think about **what the machine has to remember**. It needs one state for each situation it must tell apart.
2. Add the states. The first one is the start state.
3. Tap a state, then an input symbol, then the target state.
4. Choose the output of the arrow (ε is possible too).
5. Draw all arrows until the machine is complete.

Your machine is stored completely in the link, so you can pass it on.

## Tasks

**Task 1.** A drink costs €1.50. Someone inserts €1 and then €2. What does the machine output each time, and in which state is it?

<details><summary>Show solution</summary>

After €1: output ε, state z2 (credit €1). After €2: a drink and €1.50 change, state z0 (credit 0 ct). Check: €3 = €1.50 + €1.50 + €0.

</details>

[Load task](?mode=getraenk&pr=150&ev=b&_hide=1)

**Task 2.** The parity machine reads `10111`. Find the output word and the last state.

<details><summary>Show solution</summary>

States: z0, z1, z1, z0, z1, z0. Output word: `11010`. The last state is z0: there was an even number of ones.

</details>

[Load task](?mode=tafel&bm=paritaet&w=10111&_hide=1)

**Task 3.** The machine “every second symbol” reads `babab`. What is the output word, and why is it shorter than the input?

<details><summary>Show solution</summary>

Output per step: ε, a, ε, a, ε. The output word is `aa`. The empty output adds nothing to the word.

</details>

[Load task](?mode=tafel&bm=zweite&w=babab&_hide=1)

**Task 4.** Design a machine that outputs 1 exactly when the bit equals the previous one. For the first bit it outputs 0. Why are two states not enough?

<details><summary>Show solution</summary>

It needs “start”, “last was 0” and “last was 1”. In the start state there is no previous bit yet: the output is 0 for both 0 and 1. In “last was 0”, however, the output for 0 is 1, and in “last was 1” it is 1 for 1.

</details>

[Load task](?mode=bauen&zl=doppelt&w=0110)

**Task 5 (advanced).** Use the serial adder to add 5 and 3. Give the bit pairs (lowest bit first), the output and the states. Reserve one position for the last carry.

<details><summary>Show solution</summary>

5 = 0101, 3 = 0011. Pairs from the right: 11, 01, 10, 00. States: z0, z1, z1, z1, z0. Output: 0, 0, 0, 1, that is 1000 = 8 (read from the highest bit).

</details>

[Load task](?mode=tafel&bm=addierer&w=3120&_hide=1)

**Task 6 (advanced).** Can a finite machine with output **multiply** two arbitrarily long binary numbers bit by bit, as it adds them?

<details><summary>Show solution</summary>

No. For adding, a carry of 0 or 1 is enough. For multiplying, arbitrarily many earlier bits would have to be stored. That is impossible with finitely many states.

</details>

## Ideas for teaching

- **Role play:** one person is the machine and holds up a card with its state. The class calls out inputs, the machine answers only with the output. The others write down the states.
- **Explore devices:** ticket machine, parking meter, staircase light with a timer: collect inputs, outputs and states, then set up a table.
- **Predict:** have the output announced before every step.
- **Pair work:** design a machine, share the link, the other group looks for a counterexample.
- **Address typical misconceptions:** “The output belongs to the state.” (Drinks machine, state z0.) “The machine remembers all inputs.” (Two coin sequences, one state.) “Every machine has an accepting state.” (No double circle, the machine runs on.) “Every input has a visible output.” (ε.)

## Limits of the model

- Real drinks machines have several drinks, a limited stock of change and more coins.
- Here the lights accept the button only in the basic state. Real systems have further phases and different lamp sequences.
- A finite automaton cannot count without limit.
