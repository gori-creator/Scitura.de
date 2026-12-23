---
description: "Storing with flip-flops: SR flip-flop made of NOR or NAND gates, the forbidden state, D latch and edge-triggered D flip-flop, registers, shift registers, counters and practice tasks."
---

## What is it about?

A circuit of logic gates forgets immediately: when the inputs change, the output changes. A computer has to **remember** values. The trick is **feedback**: the output of one gate goes back to the input of another. The result is a circuit with two stable states, a **flip-flop**. It stores exactly **1 bit**.

Circuits without memory are called **combinational**, circuits with memory **sequential**.

The simulation has six views:

- **SR flip-flop:** two NOR or NAND gates; tap the inputs and watch gate by gate.
- **Forbidden:** make both inputs active and then release them.
- **Clock:** D latch, D flip-flop and clocked SR flip-flop in a timing diagram.
- **Register:** 4 or 8 D flip-flops, parallel load or shift.
- **Counter:** frequency divider and binary counter.
- **Practice:** 12 kinds of tasks on two levels.

## The SR flip-flop made of two NOR gates

A **NOR** gate outputs 1 only if both inputs are 0. Two NOR gates are **cross-coupled**:

- The upper one gets **R** and the output of the lower one; its output is called **Q**.
- The lower one gets **S** and Q; its output is called **Q̄** (say “Q bar”).

| S | R | Q | Q̄ | Effect |
|---|---|---|---|---|
| 0 | 0 | old | old | **hold** |
| 1 | 0 | 1 | 0 | **set** |
| 0 | 1 | 0 | 1 | **reset** |
| 1 | 1 | 0 | 0 | **forbidden** |

Important: **no** input has to stay at 1 for storing. A short pulse on S sets the flip-flop, and Q stays 1 even when S has long been 0 again.

With S = 0 and R = 0, Q can be 0 or 1. So **equal inputs do not always give equal outputs**. The output depends on what happened before.

## Gate by gate

No gate switches at once. **Assumption of the simulation:** each gate takes **1 time unit (TU)**, wires take none.

If you set S to 1 while Q = 0, this happens:

| t | Q | Q̄ | What happens? |
|---|---|---|---|
| 0 | 0 | 1 | S becomes 1. |
| 1 | 0 | 0 | The lower gate switches Q̄ to 0. |
| 2 | 1 | 0 | The upper gate sees two zeros and switches Q to 1. |

Only then is the new state stable. For a short moment both outputs are equal.

## The NAND version

It works just as well with two **NAND** gates, but here the inputs act at **0** (we say “active at 0”, in short **active low**). That is why they are called **S̄** and **R̄**.

| S̄ | R̄ | Effect |
|---|---|---|
| 1 | 1 | hold |
| 0 | 1 | set |
| 1 | 0 | reset |
| 0 | 0 | forbidden (Q = Q̄ = 1) |

Both versions do the same job with inverted logic.

## The forbidden state

With S = R = 1 (NOR) both outputs are 0, so Q̄ is no longer the opposite of Q. What comes next is worse:

- **Releasing one after the other:** the input that stays active longer wins.
- **Releasing at the same time:** both gates want to switch to 1. The **faster** one wins. In the model with two exactly equal gates, Q and Q̄ keep switching together.
- **In reality** two parts are never exactly equal. But you do not know which one is faster. The circuit may stay undecided for a short time (**metastable**) and then falls to 0 or 1.

So you **cannot predict** what will be stored. That is why this combination is called forbidden.

## With a clock: D latch and D flip-flop

In a computer many memories should take new values **at the same moment**. For this there is a common **clock** signal C. The data input is called **D**. From D one forms S = D ∧ C and R = ¬D ∧ C, so the forbidden state cannot occur.

- The **D latch** is **level-triggered**: while C = 1, Q follows D; while C = 0 it keeps the value.
- The **D flip-flop** is **edge-triggered**: it takes D only at the moment C jumps from 0 to 1 (**rising edge**). In the circuit symbol you can see the edge triggering by the small **triangle** at the clock input. You can build a flip-flop from two latches: the first is open while C = 0, the second while C = 1.

So **D is not taken at just any time**. The timing diagram shows when latch and flip-flop differ.

There is also the **clocked SR flip-flop**: S and R act only while C = 1. Here the forbidden state can still occur.

## Registers and shift registers

Several D flip-flops with a common clock form a **register**.

- **Parallel load:** at the clock edge all of them take their own D at the same time.
- **Shift register:** each flip-flop gets the output of its neighbour. With every pulse all bits move one place. In this way bits that arrive one after another over one wire become a number, and the other way round.

Example (start 0000, serial input 1, 0, 1, 1, shifting left): 0001, 0010, 0101, 1011.

**n flip-flops store n bits**, that is **2ⁿ** different values: 4 flip-flops 16 values (0 to 15), 8 flip-flops 256 values (0 to 255). Eight bits are a **byte**.

Registers and counters in processors and the fast cache are made of circuits like these. The main memory of a computer is usually built differently (one capacitor per bit). Both lose their content **without power**: they are called **volatile**. USB sticks use a different technique that keeps data without power.

## Counters and frequency dividers

If you feed the output Q̄ of a D flip-flop back to D, Q **toggles** at each rising edge. So Q changes half as often as the clock: the circuit **halves the frequency**.

If you connect several stages in a row (each one clocked by Q̄ of the one before), Q₀, Q₁, Q₂ and Q₃ together show the number of clock pulses in binary. After 16 pulses the counter starts at 0 again.

| Pulses | 0 | 1 | 2 | 3 | 4 | 13 | 15 | 16 |
|---|---|---|---|---|---|---|---|---|
| Q₃Q₂Q₁Q₀ | 0000 | 0001 | 0010 | 0011 | 0100 | 1101 | 1111 | 0000 |

A quartz watch contains a crystal that oscillates at **32,768 Hz** = 2¹⁵ Hz. After 15 divider stages exactly **1 Hz** remains: one pulse per second.

## Try it

1. [Holds 1](?mode=rs&s=0&r=0&a=1) and [holds 0](?mode=rs&s=0&r=0&a=0): compare inputs and outputs.
2. [Setting](?mode=rs&s=1&r=0&a=0&_hide=1): which gate switches first?
3. [NAND version](?mode=rs&g=nand&s=1&r=1&a=1&_hide=1): which input must be 0 to reset?
4. [Forbidden, released together](?mode=verb&rel=beide&w=gleich&_hide=1): what do you expect?
5. [Upper gate faster](?mode=verb&rel=beide&w=oben&_hide=1): which value remains?
6. [S released first](?mode=verb&rel=s&_hide=1): set or reset?
7. [Latch versus flip-flop](?mode=takt&ff=d&d=0110101101001100&_hide=1): sketch both outputs on paper.
8. [Clocked SR](?mode=takt&ff=rs&d=0110000000110000&rp=0000011000110000): when does S have no effect?
9. [Shift register](?mode=reg&rm=schieben&st=5&si=1&_hide=1): what is stored after one pulse?
10. [Counter](?mode=zahl&k=4&p=13&_hide=1): read the count.
11. [Watch crystal](?mode=zahl&k=4&fq=32768&p=8): what is the frequency of Q₃?
12. [Practice](?mode=ueben&qn=1): 12 kinds of tasks.

## Tasks

**Task 1.** A NOR flip-flop stores Q = 0 and receives (S|R): (1|0), (0|0), (0|1), (0|0), (1|0). What is Q at the end?

<details><summary>Show solution</summary>

(1|0) sets, (0|0) holds, (0|1) resets, (0|0) holds, (1|0) sets. So Q = 1: only the last change counts.

</details>

**Task 2.** A NAND flip-flop gets S̄ = 1 and R̄ = 0. What does Q show? [Load](?mode=rs&g=nand&s=1&r=0&a=1&_hide=1)

<details><summary>Show solution</summary>

The 0 at R̄ is active: reset. Q = 0 and Q̄ = 1.

</details>

**Task 3.** How many flip-flops does a register need for the numbers 0 to 59?

<details><summary>Show solution</summary>

5 reach only 31, 6 reach 63. You need 6.

</details>

**Task 4.** A 4-bit shift register contains 0101 and shifts left. 1 and 1 come in one after the other. What does it contain? [Load](?mode=reg&rm=schieben&st=5&si=1&_hide=1)

<details><summary>Show solution</summary>

1011 after the first pulse, 0111 after the second. The leftmost place drops out each time.

</details>

**Task 5 (advanced).** A clock of 1000 Hz passes through three divider stages. What is the output frequency?

<details><summary>Show solution</summary>

Each stage halves: 500 Hz, 250 Hz, 125 Hz.

</details>

**Task 6 (advanced).** Why do registers use edge-triggered flip-flops rather than latches, especially for shifting?

<details><summary>Show solution</summary>

A latch is open while C = 1. In a chain a bit could slip through several stages within one pulse. A flip-flop takes only the value present just before the edge: exactly one place per pulse.

</details>

**Task 7 (advanced).** A 4-bit counter is at 0. What does it show after 40 pulses?

<details><summary>Show solution</summary>

40 = 2 · 16 + 8, so it shows 8 = 1000₂.

</details>

## Common misconceptions

| Misconception | Counterexample |
|---|---|
| “Equal inputs always give equal outputs.” | S = R = 0 with Q = 1 and with Q = 0. |
| “S must stay 1 to store.” | S back to 0, Q stays 1. |
| “D is taken at any time.” | The flip-flop changes Q only at rising edges. |
| “The value survives without power.” | “Power: off”; afterwards the content is random. |
| “After S = R = 1 a definite value is stored again.” | Order of release and gate speed decide. |

## Limits of the model

Real gates differ in speed and need nanoseconds or less. For a flip-flop to take a value safely, D must stay still shortly before and after the edge (**setup and hold time**); the simulation does not show this. If D changes exactly at the edge, it is not certain in reality which value counts. The counter shown is **asynchronous**; in processors all stages are usually switched by the same clock.

## Ideas for the classroom

- **Role play:** two people are the two NOR gates. Each raises a hand only if neither their input nor the other person shows “1”. A third person sets S and R.
- **Experience the forbidden state:** release both at the same time. Who reacts faster?
- **Clap the clock:** at each clap everyone in a row takes over the neighbour's card: a shift register.
- **Unplugged:** count in binary with your fingers and watch how often each finger changes.
- **Compare:** build the circuit in the logic gate simulation and explain why feedback is missing there.
