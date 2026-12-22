---
description: "Logic gates and combinational circuits: AND, OR, NOT, XOR, NAND, NOR and XNOR with symbol, truth table and switch circuit. Build circuits, go from table to formula, De Morgan, normal form, Karnaugh map, everything from NAND, practice tasks."
---

## What is it about?

A computer works with only two values: **0** and **1**. Such a value is called a **signal**. In a circuit, 1 usually means “voltage present” and 0 means “almost no voltage”. You can also think of “switch on” and “switch off”, or “true” and “false”.

A **logic gate** is a small building block. It receives one or more signals at its **inputs** and gives one signal at its **output**. Connecting many gates gives a **combinational circuit**. Such a circuit remembers nothing: the output depends only on what is at the inputs right now.

The simulation has five views:

- **One gate:** tap the switches A and B. You see lamp, symbol, truth table, a switch circuit and an everyday example.
- **Build a circuit:** your own circuits from parts and wires, free or with a task. Formula and table appear by themselves.
- **From table to circuit:** you decide when the lamp should be on. The simulation shows formula, Karnaugh map and circuit.
- **Everything from NAND:** rebuild other gates using NAND gates only.
- **Practice:** 12 kinds of tasks on two levels.

## The basic gates

A **truth table** lists all possible inputs and shows the output X for each.

| A | B | AND | OR | XOR | NAND | NOR | XNOR |
|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 | 1 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 | 0 | 0 |
| 1 | 0 | 0 | 1 | 1 | 1 | 0 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 | 1 |

**NOT** has only one input: 0 becomes 1 and 1 becomes 0.

| Gate | Rule | Formula | Symbol (IEC) | Everyday example |
|---|---|---|---|---|
| AND | 1 only if both are 1 | A ∧ B | `&` | press with two buttons |
| OR | 1 if at least one is 1 | A ∨ B | `≥1` | bell with two buttons |
| NOT | the opposite | ¬A | `1` with circle | light in the fridge |
| XOR | 1 if exactly one is 1 | A ⊕ B | `=1` | staircase light with two switches |
| NAND | opposite of AND | ¬(A ∧ B) | `&` with circle | warning lamp in a car |
| NOR | opposite of OR | ¬(A ∨ B) | `≥1` with circle | green lamp if two parking bays are free |
| XNOR | 1 if both are equal | ¬(A ⊕ B) | `=1` with circle | comparing two bits |

The **symbols** are rectangles following the standard IEC 60617. A small circle at the output means “inverted”. You can switch to the American shapes.

In books you also see other notations: A · B for AND, A + B for OR, a bar over A for NOT A.

## OR and XOR: do not mix them up

In everyday language “or” often means “either one or the other”. Logic is different:

- **OR** is also 1 when **both** inputs are 1.
- **XOR** (exclusive or, “either – or”) is then **0**.

Only the last row of the table differs. Set both switches to 1 and change between OR and XOR.

## Switches in series and in parallel

You can also build the gates with switches and a lamp. Here 1 means: the switch is pressed.

- A **normally open switch** closes the circuit when pressed.
- A **normally closed switch** interrupts it when pressed.
- **In series** (one after the other) means: both must conduct. Two normally open switches in series give **AND**.
- **In parallel** (side by side) means: one path is enough. Two normally open switches in parallel give **OR**.
- One normally closed switch alone gives **NOT**.
- Two normally closed switches in parallel give **NAND**, in series **NOR**.

In real chips **transistors** (tiny electronic switches) do the switching. The logic stays the same.

## Truth table and number of rows

Every input can have two values. With n inputs there are therefore **2ⁿ** rows.

| Inputs n | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Rows 2ⁿ | 2 | 4 | 8 | 16 | 32 |

Every new input **doubles** the number of rows. Write the rows like counting in binary: 000, 001, 010, 011, 100, 101, 110, 111. Input A is on the left.

## Reading circuits and formulas

Read a circuit **from left to right**. Calculate a gate only when you know both of its inputs. Give intermediate results their own columns.

Example: X = A ∧ (B ∨ C), the alarm system (A = armed, B = door open, C = window open).

| A | B | C | B ∨ C | X |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 1 | 0 |
| 0 | 1 | 0 | 1 | 0 |
| 0 | 1 | 1 | 1 | 0 |
| 1 | 0 | 0 | 0 | 0 |
| 1 | 0 | 1 | 1 | 1 |
| 1 | 1 | 0 | 1 | 1 |
| 1 | 1 | 1 | 1 | 1 |

The bracket is calculated first. Without brackets the agreement is: NOT first, then AND, then OR.

## Rules of calculation

Two formulas are **equivalent** if they have the same truth table.

| Rule | Formula |
|---|---|
| Swapping | A ∧ B = B ∧ A, A ∨ B = B ∨ A |
| With 0 and 1 | A ∧ 1 = A, A ∧ 0 = 0, A ∨ 0 = A, A ∨ 1 = 1 |
| With itself | A ∧ A = A, A ∨ A = A |
| With the opposite | A ∧ ¬A = 0, A ∨ ¬A = 1 |
| Double negation | ¬¬A = A |
| Factoring out | (A ∧ B) ∨ (A ∧ C) = A ∧ (B ∨ C) |
| De Morgan 1 | ¬(A ∧ B) = ¬A ∨ ¬B |
| De Morgan 2 | ¬(A ∨ B) = ¬A ∧ ¬B |

**De Morgan** means: when you remove the brackets under a NOT, you invert every part and swap AND and OR. The table of ¬(A ∧ B) is 1, 1, 1, 0. The table of ¬A ∧ ¬B is 1, 0, 0, 0. So the two are **not** equal.

## The disjunctive normal form

This is how you find a formula for any table:

1. Find all rows with X = 1.
2. Write an **AND term** for each row: inputs with 1 stay, inputs with 0 are inverted.
3. Join all terms with **OR**.

The result is called the **disjunctive normal form** (disjunctive = joined with OR).

Example **majority of three**: X = 1 if at least two inputs are 1. These are the rows 011, 101, 110 and 111.

X = (¬A ∧ B ∧ C) ∨ (A ∧ ¬B ∧ C) ∨ (A ∧ B ∧ ¬C) ∨ (A ∧ B ∧ C)

As a circuit this needs 3 NOT, 4 AND and 1 OR, so **8 gates**. If X is 1 in no row, X = 0. If X is 1 in every row, X = 1. No gate is needed then.

## Simplifying with the Karnaugh map

The **Karnaugh map** (also called KV diagram) is the table as a grid. Neighbouring cells differ in exactly **one** input. That is why the columns are in the order **00, 01, 11, 10**, not in counting order.

Majority of three:

| A \ BC | 00 | 01 | 11 | 10 |
|---|---|---|---|---|
| 0 | 0 | 0 | 1 | 0 |
| 1 | 0 | 1 | 1 | 1 |

This is how to do it:

1. Group ones into **blocks** of 1, 2, 4, 8 or 16 cells (rectangles).
2. Make the blocks as large as possible and use as few as possible. They may overlap.
3. Every 1 must be in a block, no 0 may be inside.
4. Each block gives one term. Inputs that **change** inside the block drop out.

In the example there are three blocks of two: B ∧ C, A ∧ C and A ∧ B. So:

**X = (A ∧ B) ∨ (A ∧ C) ∨ (B ∧ C)**, only **4 gates** instead of 8.

**The edges are neighbours.** Imagine the map rolled up: the left column touches the right one, the top row touches the bottom one. With 4 inputs even the **four corners** form one block. If only the corners are 1 (rows 0000, 0010, 1000, 1010), then X = ¬B ∧ ¬D.

## Everything from NAND

Every other gate can be built from NAND gates alone. NAND is called **universal**. The same holds for NOR.

| Gate | Transformation | NAND gates |
|---|---|---|
| NOT | A NAND A | 1 |
| AND | first A NAND B, then NOT | 2 |
| OR | (¬A) NAND (¬B) | 3 |
| NOR | OR, then NOT | 4 |
| XOR | M = A NAND B, then (A NAND M) NAND (B NAND M) | 4 |
| XNOR | XOR, then NOT | 5 |

In XOR the gate M is used **twice**. We count NAND gates with two inputs.

## Typical misconceptions

| Misconception | Counterexample in the simulation |
|---|---|
| “OR means either one or the other.” | OR with A = B = 1 gives 1. XOR gives 0. |
| “AND is like plus: 1 and 1 gives 2.” | There are only 0 and 1. 1 ∧ 1 = 1. |
| “¬(A ∧ B) is the same as ¬A ∧ ¬B.” | The tables differ. Correct is ¬A ∨ ¬B. |
| “There is exactly one circuit for a table.” | Normal form and simplified form: same table, different number of gates. |
| “NAND and NOR are rare special cases.” | View “Everything from NAND”: one kind of gate builds everything. |
| “Output 0 means broken or not connected.” | 0 is a valid signal. An open input is shown with “?”. |
| “Three inputs have 6 rows.” | There are 2 · 2 · 2 = 8 rows. |

Typical mistakes when calculating: forgetting rows, not using the order 00, 01, 11, 10 in the Karnaugh map, and overlooking neighbours across the edges.

## Try it out

1. [AND: press with two buttons](?mode=gatter&gt=and&a=1&_hide=1): Switch on B. When does the press run?
2. [OR: both switches on](?mode=gatter&gt=or&a=1&b=1&_hide=1): Change to XOR. What is different?
3. [Staircase light](?mode=gatter&gt=xor&a=1&_hide=1): Flip A and B in turn. Does the light change every time?
4. [Warning lamp in a car](?mode=gatter&gt=nand&a=1&b=1&_hide=1): When does the lamp come on?
5. [NOR: two parking bays](?mode=gatter&gt=nor&_hide=1): Predict when the green lamp is on.
6. [Build the bathroom fan](?mode=bauen&zl=lueften&_hide=1): The fan runs if the light is on and the window is closed.
7. [Finished alarm system](?mode=bauen&zl=alarm&cb=i02i07i0com55r78212ae5204&a=1&c=1&_hide=1): Press “Signal step by step”.
8. [Build XOR from basic gates](?mode=bauen&zl=xor&_hide=1): Only AND, OR and NOT are allowed.
9. [De Morgan: NAND without NAND](?mode=bauen&zl=demorgan&_hide=1): Use NOT and OR.
10. [Exactly one of three](?mode=bauen&zl=genau1&_hide=1): Why is A ⊕ B ⊕ C not enough?
11. [Free circuit](?mode=bauen&zl=frei&_hide=1): Build a circuit and read the formula.
12. [Normal form of the majority](?mode=tafel&n=3&f=00010111&vf=dnf&_hide=1): Count the gates.
13. [Simplified majority](?mode=tafel&n=3&f=00010111&vf=kurz&_hide=1): Which blocks do you see?
14. [Four corners, one block](?mode=tafel&n=4&f=1010000010100000&vf=kurz&_hide=1): Tap more cells.
15. [NOT from NAND](?mode=nand&nz=not&_hide=1): Can you do it with one gate?
16. [XOR from four NAND](?mode=nand&nz=xor&_hide=1): Try it yourself, then “Show solution”.
17. [Practice: 12 kinds of tasks](?mode=ueben&qn=1&_hide=1): six kinds on the basic level, six on the advanced level.

## Tasks

**Basic level**

**1. Find the outputs.** A = 1, B = 0. What do AND, OR, XOR, NAND and NOR give? [Check](?mode=gatter&gt=and&a=1&b=0&_hide=1)

<details>
<summary>Solution</summary>

AND **0**, OR **1**, XOR **1**, NAND **1**, NOR **0**.

</details>

**2. Recognise the gate.** The result column for the rows 00, 01, 10, 11 is 1, 0, 0, 0. Which gate is it? [Check](?mode=gatter&gt=nor&_hide=1)

<details>
<summary>Solution</summary>

The output is 1 only if both inputs are 0: **NOR**.

</details>

**3. Everyday life.** The interior lamp of a car should be on if the driver's door or the passenger door is open, also if both are open. Which gate fits? [Check](?mode=gatter&gt=or&_hide=1)

<details>
<summary>Solution</summary>

**OR** (A = driver's door open, B = passenger door open). XOR would be wrong, because with both doors open the light would be off.

</details>

**4. Count rows.** How many rows does the table have with 3 and with 5 inputs? [View with 3 inputs](?mode=tafel&n=3&_hide=1)

<details>
<summary>Solution</summary>

2³ = **8** and 2⁵ = **32** rows.

</details>

**5. Read a circuit.** X = A ∧ (B ∨ C). Find X for A = 1, B = 0, C = 1. How often is X = 1 in the whole table? [Check](?mode=bauen&zl=alarm&cb=i02i07i0com55r78212ae5204&a=1&b=0&c=1&_hide=1)

<details>
<summary>Solution</summary>

B ∨ C = 0 ∨ 1 = 1, then 1 ∧ 1 = **1**. The ones are in the rows 101, 110 and 111: **3 times**.

</details>

**6. Fan.** The fan runs if the light is on (A = 1) and the window is not open (B = 0). Write down the table and the formula. [Check](?mode=bauen&zl=lueften&_hide=1)

<details>
<summary>Solution</summary>

Rows 00, 01, 10, 11: **0, 0, 1, 0**. Formula: **X = A ∧ ¬B**. You need 2 gates: one NOT and one AND.

</details>

**Advanced level**

**7. Make a table.** Make the table of X = ¬(A ∨ B) ∧ C. [Check](?mode=tafel&n=3&f=01000000&vf=kurz&_hide=1)

<details>
<summary>Solution</summary>

¬(A ∨ B) = 1 only for A = B = 0. In addition C must be 1. Result column 000 to 111: **0, 1, 0, 0, 0, 0, 0, 0**. So X = ¬A ∧ ¬B ∧ C.

</details>

**8. Normal form.** Give the disjunctive normal form of XOR. How many gates does it need? [Check](?mode=tafel&n=2&f=0110&vf=dnf&_hide=1)

<details>
<summary>Solution</summary>

Ones in the rows 01 and 10: **X = (¬A ∧ B) ∨ (A ∧ ¬B)**. 2 NOT, 2 AND, 1 OR: **5 gates**. With NAND only, 4 are enough.

</details>

**9. Selector.** The result column for 000 to 111 is 0, 0, 1, 1, 0, 1, 0, 1. Give the normal form and simplify with the Karnaugh map. [Check](?mode=tafel&n=3&f=00110101&vf=kurz&_hide=1)

<details>
<summary>Solution</summary>

Ones in the rows 010, 011, 101, 111. Normal form: (¬A ∧ B ∧ ¬C) ∨ (¬A ∧ B ∧ C) ∨ (A ∧ ¬B ∧ C) ∨ (A ∧ B ∧ C). Simplified: **X = (¬A ∧ B) ∨ (A ∧ C)**. So A selects whether B or C gets through. Gates: 4 instead of 8.

</details>

**10. De Morgan.** Transform ¬(¬A ∨ B) so that no NOT stands in front of brackets. [Check](?mode=tafel&n=2&f=0010&vf=kurz&_hide=1)

<details>
<summary>Solution</summary>

¬(¬A ∨ B) = ¬¬A ∧ ¬B = **A ∧ ¬B**. The table is 0, 0, 1, 0, like the fan.

</details>

**11. Karnaugh map with 4 inputs.** X is 1 in the rows 0011, 0110, 0111, 1011, 1110 and 1111. Simplify. [Check](?mode=tafel&n=4&f=0001001100010011&vf=kurz&_hide=1)

<details>
<summary>Solution</summary>

One block of four C ∧ D (0011, 0111, 1011, 1111) and one block of four B ∧ C (0110, 0111, 1110, 1111). So **X = (B ∧ C) ∨ (C ∧ D)** with 3 gates. The normal form needs 10 gates (3 NOT, 6 AND, 1 OR). Factoring out gives C ∧ (B ∨ D), even only 2 gates.

</details>

**12. XOR from NAND.** Show with a table: with M = A NAND B, (A NAND M) NAND (B NAND M) equals A XOR B. [Check](?mode=nand&nz=xor&_hide=1)

<details>
<summary>Solution</summary>

| A | B | M | P = A NAND M | Q = B NAND M | P NAND Q |
|---|---|---|---|---|---|
| 0 | 0 | 1 | 1 | 1 | 0 |
| 0 | 1 | 1 | 1 | 0 | 1 |
| 1 | 0 | 1 | 0 | 1 | 1 |
| 1 | 1 | 0 | 1 | 1 | 0 |

The last column 0, 1, 1, 0 is **XOR**.

</details>

**13. Majority by hand.** Simplify the normal form of the majority without a Karnaugh map. Hint: you may use the term A ∧ B ∧ C several times. [Check](?mode=tafel&n=3&f=00010111&vf=kurz&_hide=1)

<details>
<summary>Solution</summary>

Combine each of the three other terms with A ∧ B ∧ C. For example: (¬A ∧ B ∧ C) ∨ (A ∧ B ∧ C) = (¬A ∨ A) ∧ B ∧ C = B ∧ C. In the same way you get A ∧ C and A ∧ B. So **X = (A ∧ B) ∨ (A ∧ C) ∨ (B ∧ C)**.

</details>

## Unplugged: without a computer

**Human gates.**

1. Every child is a gate with a label (AND, OR, NOT).
2. The signals are cards with 0 or 1.
3. Two children are the switches, one is the lamp.
4. Pass the cards along and check all four switch settings.
5. Think about it: who has to wait before calculating? That is the order of the gates.

**A small circuit.** With a battery, a small bulb and two push buttons (low voltage only) you can build AND (in series) and OR (in parallel).

## For teachers

**Use:** The simulation fits switching algebra and computer engineering from grade 8. Basic gates, switches and tables suit lower secondary; normal form, Karnaugh map and NAND circuits suit upper secondary.

**Link to educational standards:** In general terms the simulation supports modelling with logical operations, representing them in tables, formulas and circuit diagrams, arguing about equivalence and testing solutions.

**Sequence:**

| Stage | Content | Examples and tasks |
|---|---|---|
| Start | signals, AND, OR, NOT | “Press”, “Bell”, tasks 1 to 3 |
| Circuits | reading tables, building circuits | “Fan”, “Alarm system”, tasks 4 to 6 |
| Algebra | De Morgan, normal form | tasks 7, 8 and 10 |
| Simplifying | Karnaugh map | tasks 9, 11 and 13 |
| Extension | universal gate | “XOR from four NAND”, task 12 |

**Differentiation:** The basic level (tasks 1 to 6) works with tables and small circuits. Fast learners solve tasks 7 to 13 or build “Exactly one of three” and the “Selector” themselves. For support there are “step by step”, the switch circuits and the solution that can be shown.

**Shared links:** View, task, switches, result column and built circuit are stored in the link. This way you can hand out circuits or collect results.

**Limits of the model:** Gates switch **instantly** here. Real gates need a short propagation time; “step by step” only shows the order. 0 and 1 are idealised voltage ranges. There is no **feedback** (a wire back to an earlier gate), so there is no memory either. The switch circuit only explains the logic; in chips transistors do the switching. The editor is limited to 4 switches, 3 lamps and 24 parts. The gate count counts a gate with three or four inputs as one.
