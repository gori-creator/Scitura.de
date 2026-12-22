---
description: "Storing with flip-flops: SR flip-flop made of NOR or NAND gates, the forbidden state, D latch and edge-triggered D flip-flop, registers, shift registers, counters and practice tasks."
---

## What is it about?

A circuit of logic gates forgets immediately: when the inputs change, the output changes. A computer has to **remember** values. The trick is **feedback**: the output of one gate goes back to the input of another. The result is a circuit with two stable states, a **flip-flop**. It stores exactly **1 bit**.

Circuits without memory are called **combinational**, circuits with memory **sequential**.

The simulation has six views: **SR flip-flop**, **Forbidden**, **Clock**, **Register**, **Counter** and **Practice** (12 kinds of tasks on two levels).

## The SR flip-flop made of two NOR gates

A **NOR** gate outputs 1 only if both inputs are 0. Two NOR gates are **cross-coupled**: the upper one gets R and the lower output, its output is **Q**; the lower one gets S and Q, its output is **Q̄**.

| S | R | Q | Q̄ | Effect |
|---|---|---|---|---|
| 0 | 0 | old | old | **hold** |
| 1 | 0 | 1 | 0 | **set** |
| 0 | 1 | 0 | 1 | **reset** |
| 1 | 1 | 0 | 0 | **forbidden** |

No input has to stay at 1 for storing: a short pulse on S sets the flip-flop, and Q stays 1. With S = R = 0 the output may be 0 or 1, so **equal inputs do not always give equal outputs**.

## Gate by gate

**Assumption of the simulation:** each gate takes **1 time unit (TU)**, wires take none. Setting from Q = 0: after 1 TU Q̄ drops to 0, after 2 TU Q rises to 1. In between both outputs are equal for a moment.

## The NAND version

With two **NAND** gates the inputs are **active at 0** and are called S̄ and R̄. S̄ = R̄ = 1 holds, S̄ = 0 sets, R̄ = 0 resets, both 0 is forbidden. Both versions do the same job with inverted logic.

## The forbidden state

With S = R = 1 both outputs are 0, so Q̄ is no longer the opposite of Q. When the inputs are released one after another, the one that stays active longer wins. When they are released together, the **faster gate** wins. In the model with two exactly equal gates, Q and Q̄ keep switching together. In reality the circuit may hesitate (**metastability**) and then fall to 0 or 1. The result **cannot be predicted**.

## With a clock: D latch and D flip-flop

A common **clock** C makes many memories update at the same moment. From the data input D one forms S = D ∧ C and R = ¬D ∧ C, so the forbidden state cannot occur.

- The **D latch** is **level-triggered**: while C = 1, Q follows D; while C = 0 it keeps the value.
- The **D flip-flop** is **edge-triggered**: it takes D only at the moment C jumps from 0 to 1 (**rising edge**). The small triangle at the clock input marks this.

So **D is not taken at just any time**. The **clocked SR flip-flop** lets S and R act only while C = 1; the forbidden state is still possible there.

## Registers and shift registers

Several D flip-flops with a common clock form a **register**. With **parallel load** all take their own D at the clock edge. In a **shift register** each takes the output of its neighbour, so all bits move one place per pulse.

**n flip-flops store n bits**, that is **2ⁿ** different values: 4 flip-flops 16 values, 8 flip-flops 256 values. Registers in processors lose their content **without power**. Main memory is usually built differently (a capacitor per bit) but is volatile too. USB sticks use a technique that keeps data without power.

## Counters and frequency dividers

Feeding Q̄ back to D makes Q **toggle** at each rising edge: the circuit **halves the frequency**. Several stages in a row count the pulses in binary; after 16 pulses a 4-bit counter starts at 0 again. A watch crystal oscillates at **32 768 Hz** = 2¹⁵ Hz; after 15 stages exactly **1 Hz** remains.

## Try it

1. [Holds 1](?mode=rs&s=0&r=0&a=1) and [holds 0](?mode=rs&s=0&r=0&a=0): compare inputs and outputs.
2. [Setting](?mode=rs&s=1&r=0&a=0&_hide=1): which gate switches first?
3. [Forbidden, released together](?mode=verb&rel=beide&w=gleich&_hide=1): what do you expect?
4. [Upper gate faster](?mode=verb&rel=beide&w=oben&_hide=1): which value remains?
5. [Latch versus flip-flop](?mode=takt&ff=d&d=0110101101001100&_hide=1): sketch both outputs.
6. [Shift register](?mode=reg&rm=schieben&st=5&si=1&_hide=1): what is stored after one pulse?
7. [Counter](?mode=zahl&k=4&p=13&_hide=1): read the count.
8. [Practice](?mode=ueben&qn=1): 12 kinds of tasks.

## Tasks

**Task 1.** A NOR flip-flop stores Q = 0 and receives (S|R): (1|0), (0|0), (0|1), (0|0), (1|0). What is Q at the end?

<details><summary>Show solution</summary>

Only the last change counts: (1|0) sets, so Q = 1.

</details>

**Task 2.** How many flip-flops does a register need for the numbers 0 to 59?

<details><summary>Show solution</summary>

5 reach only 31, 6 reach 63. You need 6.

</details>

**Task 3.** A clock of 1000 Hz passes through three divider stages. What is the output frequency?

<details><summary>Show solution</summary>

500 Hz, 250 Hz, 125 Hz.

</details>

**Task 4 (advanced).** A 4-bit counter is at 0. What does it show after 40 pulses?

<details><summary>Show solution</summary>

40 = 2 · 16 + 8, so it shows 8 = 1000₂.

</details>

## Common misconceptions

| Misconception | Counterexample |
|---|---|
| “Equal inputs always give equal outputs.” | S = R = 0 with Q = 1 and with Q = 0. |
| “S must stay 1 to store.” | S back to 0, Q stays 1. |
| “D is taken at any time.” | The flip-flop changes Q only at rising edges. |
| “The value survives without power.” | After power-on the content is random. |

## Limits of the model

Real gates differ in speed. A flip-flop needs D to be stable shortly before and after the edge (**setup and hold time**), which is not shown here. The counter shown is **asynchronous**; processors usually clock all stages together.
