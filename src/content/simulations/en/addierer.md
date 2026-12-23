---
description: "Half adder and full adder: adding with XOR, AND and OR, a 4 or 8 bit ripple carry adder with a visible carry, written binary addition, overflow, delay in gate levels and practice tasks."
---

## What is it about?

A computer adds with **logic gates**. A gate only knows 0 and 1. Still, a few gates are enough for a circuit that adds two numbers. You start with one position and chain many such blocks.

The simulation has five views:

- **Half adder:** add two bits. Tap the switches, watch the lamps and the truth table.
- **Full adder:** add three bits (A, B and the carry from the right), as gates or as blocks.
- **Adder:** 4 or 8 full adders in a chain. The carry ripples visibly from right to left.
- **Delay:** a timing diagram. How long until all outputs are correct?
- **Practice:** 12 kinds of tasks on two levels.

## Adding in binary

As in written addition, you work **from right to left**. If a position gets too large, there is a **carry** into the next one. In binary this happens from 2 on:

| Calculation | Result | Carry | Sum bit |
|---|---|---|---|
| 0 + 0 | 0 | 0 | 0 |
| 0 + 1 | 1 | 0 | 1 |
| 1 + 0 | 1 | 0 | 1 |
| 1 + 1 | 10₂ = 2 | 1 | 0 |

**1 + 1 is 10₂, not 11₂.** 11₂ would be the number 3.

## The half adder

The **half adder** has two inputs A and B and two outputs: the **sum s** and the **carry c**.

- s is 1 when **exactly one** input is 1: an **XOR** gate. s = A ⊕ B.
- c is 1 when **both** inputs are 1: an **AND** gate. c = A ∧ B.

Together c and s form the two digit binary number “c s”. Its value is exactly A + B.

**Why not OR?** An OR gate gives 1 for A = B = 1. Together with the carry this would read 11₂ = 3. Switch to “Sum with OR” in the half adder view: only the last row of the table is wrong.

It is called “half” because something is missing: it cannot take a carry from the position to the right.

## The full adder

From the second position on **three bits** have to be added: A, B and the carry-in cᵢ. The **full adder** does this. It consists of two half adders and an OR:

1. First half adder: A + B gives an intermediate sum s₁ and the carry c₁.
2. Second half adder: s₁ + cᵢ gives the sum s and the carry c₂.
3. The carry-out is cₒ = c₁ ∨ c₂.

The partial carries c₁ and c₂ are **never 1 at the same time**, so one OR gate is enough.

| A | B | cᵢ | cₒ | s | Value |
|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 0 | 1 | 1 |
| 0 | 1 | 0 | 0 | 1 | 1 |
| 0 | 1 | 1 | 1 | 0 | 2 |
| 1 | 0 | 0 | 0 | 1 | 1 |
| 1 | 0 | 1 | 1 | 0 | 2 |
| 1 | 1 | 0 | 1 | 0 | 2 |
| 1 | 1 | 1 | 1 | 1 | 3 |

The sum is 1 if an **odd** number of the three bits are 1: s = A ⊕ B ⊕ cᵢ. The carry is 1 if **at least two** bits are 1: cₒ = (A ∧ B) ∨ (cᵢ ∧ (A ⊕ B)). A full adder needs **5 gates**: 2 XOR, 2 AND, 1 OR.

## The ripple carry adder

For numbers with several positions you use one full adder per position. The carry of one position goes into the input of the next. This is the **ripple carry adder** (the carry ripples through like a wave).

**Position 0** has no carry from the right, so a **half adder** (2 gates) is enough there. If you use a full adder with carry 0 anyway, you get the same result. Its carry input then stays free for other things, for example to add 1 more.

**Overflow:** a 4 bit adder only has four sum outputs, so values from 0 to 15. For larger results the last carry c₄ is 1 and must not be lost.

Example: 1111 + 0001 = 1 0000₂ = 16. The four sum bits are 0000 and c₄ = 1.

## Delay: why not everything is finished at once

Every gate needs a short time until its output is correct. **Assumption of the simulation:** every gate takes **1 time unit**, wires take none. Before the start everything is 0.

Position 2 can only calculate correctly once the carry from position 1 has arrived, and position 1 only once the carry from position 0 is there. All positions start at the same time, but they are **not finished at the same time**. On the way the outputs show **wrong intermediate values**.

For 1111 + 0001 (full adders everywhere):

| t | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| Sum s₃ s₂ s₁ s₀ | 0000 | 0000 | 1110 | 1100 | 1100 | 1000 | 1000 | 0000 |

The carries c₁ to c₄ are correct after 2, 4, 6 and 8 units (with a half adder at position 0: 1, 3, 5 and 7).

The **longest possible path** does not depend on the numbers. With a full adder at position 0 it is **2n + 1** units, with a half adder **2n − 1**:

| Positions n | 4 | 8 | 16 | 32 | 64 |
|---|---|---|---|---|---|
| 2n + 1 | 9 | 17 | 33 | 65 | 129 |

So the time grows **linearly** with the number of positions. Real processors shorten the chain by working out carries in advance (**carry lookahead**). This needs more gates but is faster.

## Try it out

1. [Half adder: 1 + 1](?mode=halb&a=1&b=1&_hide=1): predict what the two lamps show.
2. [Wrong idea with OR](?mode=halb&sg=or&a=1&b=1&_hide=1): which row is wrong?
3. [Full adder: 1 + 1 + 1](?mode=voll&a=1&b=1&c=1&_hide=1): find both outputs.
4. [As blocks](?mode=voll&fv=baustein&a=1&b=0&c=1&_hide=1): which half adders give a carry?
5. [Adder: 5 + 3](?mode=werk&x=5&y=3&_hide=1): add on paper first.
6. [The carry ripples](?mode=werk&x=15&y=1&t=2): press “One time step” until every position has a tick.
7. [Position 0 with a half adder](?mode=werk&x=15&y=1&h0=halb&t=1): compare the times.
8. [8 bit: 200 + 100](?mode=werk&n=8&x=200&y=100&_hide=1): does the sum fit into 8 bits?
9. [Longest path](?mode=zeit&x=15&y=0&c=1&_hide=1): after how many units is everything correct?
10. [8 bit: 255 + 1](?mode=zeit&n=8&x=255&y=1&_hide=1): estimate the time, then let the carry ripple.
11. [Practice](?mode=ueben&qn=1): 12 kinds of tasks.

In the views “Adder” and “Delay” tap the bits to set other numbers.

## Tasks

**Task 1.** Add 0110 and 0111 on paper. Which are the carries c₁ to c₄? [Load](?mode=werk&x=6&y=7&_hide=1)

<details><summary>Show solution</summary>

0110 + 0111 = 1101₂ = 13 (6 + 7). Carries: c₁ = 0 (0 + 1), c₂ = 1 (1 + 1), c₃ = 1 (1 + 1 + 1), c₄ = 0 (0 + 0 + 1). No overflow.

</details>

**Task 2.** A full adder gets A = 1, B = 0 and carry-in 1. What are s and cₒ? [Load](?mode=voll&a=1&b=0&c=1&_hide=1)

<details><summary>Show solution</summary>

1 + 0 + 1 = 2 = 10₂, so s = 0 and cₒ = 1.

</details>

**Task 3.** How many gates has an 8 bit adder with a half adder at position 0?

<details><summary>Show solution</summary>

2 + 7 · 5 = 37 gates. With eight full adders it would be 40.

</details>

**Task 4.** How long is the longest path for 16 bits with full adders?

<details><summary>Show solution</summary>

2 · 16 + 1 = 33 units. With a half adder at position 0 it is 31.

</details>

**Task 5.** With 4 bits, 9 + 8 overflows. What do the four sum bits show, and what does c₄ mean? [Load](?mode=werk&x=9&y=8&_hide=1)

<details><summary>Show solution</summary>

9 + 8 = 17 = 1 0001₂. The sum bits are 0001 and c₄ = 1. c₄ stands for 16: 16 + 1 = 17.

</details>

**Task 6 (advanced).** Why does 5 + 2 take only 2 time units although the chain has four positions? [Load](?mode=werk&x=5&y=2&t=0&_hide=1)

<details><summary>Show solution</summary>

5 = 0101 and 2 = 0010: in no position are both bits 1, so no carry is created. Each sum only needs two XOR gates one after the other. Only carries that are passed on make the delay long.

</details>

## Typical misconceptions

| Misconception | Counterexample in the simulation |
|---|---|
| “1 + 1 = 11₂.” | The half adder with A = B = 1 shows 10₂ = 2. |
| “An OR gate can add.” | “Sum with OR”: 1 + 1 gives 3. |
| “All positions are finished at the same time.” | The higher positions show wrong values first. |
| “The sum always fits into the bits we have.” | 1111 + 0001 gives 0000 with overflow. |
| “The carry is only needed on paper.” | Every full adder has its own input for it. |

## Teaching ideas

- **Role play:** four students are one position each. Each gets two cards (0 or 1) and may only calculate once the right neighbour has passed the carry. A stopwatch shows why the chain costs time.
- **Unplugged:** lay out the truth table of the half adder with cards and only then name the gates.
- **Build:** rebuild the half adder in the logic gate simulation and compare the table.
- **Predict:** before “One time step” guess which positions will change.
- **Think further:** how could you work out the carries of all positions at the same time? This leads to carry lookahead.
- **Next topics:** negative numbers and subtraction (two's complement) and storing bits (flip-flops) are topics of their own.
