---
description: "Operate an abacus, Napier’s bones, a stepped drum and a relay adder yourself. With tasks on two levels."
---

## How do you calculate without a calculator?

Long before there were pocket calculators, people got help with calculating. First with pebbles and beads. Later with rods, gear wheels and switches. Here you operate four machines yourself.

You need these four terms:

- **Place:** ones, tens, hundreds. Each place counts ten times as much as the one before.
- **Carry:** if a place gets too large, 1 goes to the next one.
- **Multiplying:** 34 · 3 means 34 + 34 + 34.
- **Binary number:** a number made only of 0 and 1. The places have the values 1, 2, 4 and 8.

An example of a carry: 8 + 7 = 15. The 5 stays, the 1 moves on to the tens.

[Abacus](?mode=abakus&aa=358&ab=467&at=0) · [Napier’s bones](?mode=staebchen&nm=425&nf=6) · [Stepped drum](?mode=walze&wd=34&wv=0) · [Relay adder](?mode=relais&ra=6&rb=7&rp=1) · [Timeline](?mode=zeit&zt=rechentafel) · [Practice](?mode=ueben&qn=1)

## The six views

- **Abacus:** Tap beads. Or let it add place by place.
- **Napier’s bones:** Set a number and choose the factor. Add along the diagonals.
- **Stepped drum:** Set a number, turn the crank and shift the carriage.
- **Relay adder:** Switch two binary numbers. Follow the path of the current.
- **Timeline:** Twelve milestones from the counting board to the microprocessor.
- **Practice:** Twelve kinds of task on two levels. Tap an answer or enter a number under “Your answer”, then “Check”.

## The abacus

The abacus has six rods. Each rod is one place. There is one **five bead** above and there are four **one beads** below. The Japanese soroban is built this way too.

Only the beads touching the **bar** in the middle count. So one rod can show 9 at most (5 + 4).

This is how you read the number 2706:

| Place | five bead | one beads | digit |
|---|---|---|---|
| Thousands | 0 | 2 | 2 |
| Hundreds | 1 | 2 | 7 |
| Tens | 0 | 0 | 0 |
| Ones | 1 | 1 | 6 |

For this, 7 beads touch the bar.

**Adding with carry:** For 358 + 467 you calculate from the right, as in written addition. Practised people often start on the left.

| Step | Calculation | on the abacus |
|---|---|---|
| Ones | 8 + 7 = 15, the 5 stays, 1 moves on | 365 |
| Tens | 6 + 6 = 12, the 2 stays, 1 moves on | 425 |
| Hundreds | 4 + 4 = 8, no carry | 825 |

The abacus does not calculate by itself. It only keeps the number. You move every bead, also for the carry.

[Read 2706](?mode=abakus&aa=2706&ab=0&at=0) · [358 + 467](?mode=abakus&aa=358&ab=467&at=0) · [999 + 1](?mode=abakus&aa=999&ab=1&at=0)

## Napier’s bones

Each rod shows one digit with its times table. In every field the **tens are at the top left** and the **ones at the bottom right**. John Napier described such rods in 1617.

For 425 · 6 you place the rods 4, 2 and 5 side by side. In row 6 you read the fields 24, 12 and 30. Now you add along the **diagonals**, from the right:

| Diagonal | numbers in it | digit of the result |
|---|---|---|
| 1 (far right) | 0 | 0 |
| 2 | 3 + 2 | 5 |
| 3 | 1 + 4 | 5 |
| 4 | 2 | 2 |

The result is **2550**. One diagonal holds only digits with the same place value. So the diagonals also sort the carry: if a sum is 10 or more, 1 goes into the next diagonal.

A two-digit factor needs two rows. For 425 · 36 these are row 6 and row 3. Row 3 belongs to the tens and moves one place to the left:

425 · 36 = 2550 + 12750 = **15300**

[425 · 6](?mode=staebchen&nm=425&nf=6) · [425 · 36](?mode=staebchen&nm=425&nf=36)

## The stepped drum

A **stepped drum** has nine teeth, each a little shorter than the one before. A gear wheel can be moved along the drum. If it is at the digit 3, it meets exactly 3 teeth with every turn. The simulation shows the drum unrolled, that is, flat.

This is how you operate the machine:

1. **Set:** choose a number up to 999.
2. **Crank:** every turn adds the number set to the **result**. The **counter** counts along.
3. **Shift the carriage:** if the carriage moves one place on, every turn counts ten times as much.

Example 34 · 12: turn twice. Then move the carriage to the tens and turn once. The result shows **408**, the counter 12. You only need 1 + 2 = **3 turns** instead of 12.

So multiplying here is repeated adding. The machine does not need to know the times tables.

**Turning backwards** subtracts. 29 is 30 − 1. So for 47 · 29 you turn three times at the tens (1410) and once backwards at the ones (−47). This gives **1363** with 4 instead of 11 turns. Turn forwards first, because the machine cannot count below 0.

This is a simplified model and not a copy of any particular machine. You see the carry between the wheels only in the result.

[Set 34](?mode=walze&wd=34&wv=0) · [34 · 12 finished](?mode=walze&wd=34&wv=1&wr=408&wz=12) · [Set 47](?mode=walze&wd=47&wv=1)

## The relay adder

A **relay** is a switch moved by an electromagnet. When current flows through the coil, it pulls the switch. So it has only two states: on or at rest. This fits the binary digits 1 and 0.

Our adder has four places: the 1s, 2s, 4s and 8s place. Each place has three relays: for A, for B and for the carry from the right. The current runs on four lanes. Every switched relay lifts it by one lane. At the end the lane shows **how many ones** there were:

| Lane (ones) | sum | carry |
|---|---|---|
| 0 | 0 | 0 |
| 1 | 1 | 0 |
| 2 | 0 | 1 |
| 3 | 1 | 1 |

Example 6 + 7, in binary 0110 + 0111:

| Place | 8s | 4s | 2s | 1s |
|---|---|---|---|---|
| A (6) | 0 | 1 | 1 | 0 |
| B (7) | 0 | 1 | 1 | 1 |
| carry from the right | 1 | 1 | 0 | 0 |
| sum | 1 | 1 | 0 | 1 |

The result is 1101, that is **13**. A carry arises at the 2s place and at the 4s place.

For 15 + 1 the carry travels through all four places. The result is 10000, that is 16.

The circuit is simplified and designed by us to help you understand. It is not a copy of any particular machine.

[6 + 7](?mode=relais&ra=6&rb=7&rp=1) · [15 + 1](?mode=relais&ra=15&rb=1&rp=3) · [5 + 3](?mode=relais&ra=5&rb=3&rp=0)

## The timeline

The timeline shows four kinds of technology: **by hand**, **mechanical**, **electric** and **electronic**.

| Time | Milestone | Kind |
|---|---|---|
| about 300 BC | Counting board and abacus | by hand |
| 1617 | Napier’s bones (Napier) | by hand |
| 1623 | Calculating clock (Schickard) | mechanical |
| from 1642 | Pascaline (Pascal) | mechanical |
| from 1672 | Stepped drum (Leibniz) | mechanical |
| 1820 | Arithmometer (Thomas) | mechanical |
| about 1837 | Analytical Engine (Babbage) | mechanical |
| 1890 | Counting punched cards (Hollerith) | electric |
| 1941 | Z3 with relays (Zuse) | electric |
| 1946 | ENIAC with valves | electronic |
| 1947 | Transistor | electronic |
| 1971 | Microprocessor (Intel 4004) | electronic |

Three steps stand out:

- **Mechanical:** gear wheels pass on the carry by themselves. Schickard’s calculating clock could already do this.
- **Programmable:** Babbage planned a machine with a calculating unit, a store and a program on punched cards. It was never completed. In 1843 Ada Lovelace published a procedure for it.
- **Electronic:** valves and transistors switch without moving parts. The transistor is much smaller than a valve and needs less power.

[Stepped drum](?mode=zeit&zt=staffelwalze) · [Analytical Engine](?mode=zeit&zt=analytisch) · [Z3](?mode=zeit&zt=z3) · [Microprocessor](?mode=zeit&zt=mikroprozessor)

## Limits and going further

**This is a draft.** The years are commonly given values. For developments over several years it says “about” or “from”. The counting board from Salamis only probably dates from about 300 BC. Please check the historical details before using them in class.

The details were compared with material from the Whipple Museum Cambridge, the Smithsonian Institution, the Deutsches Museum (via Google Arts & Culture) and the Computer History Museum.

The machines are models. Their sizes are limited: the abacus has six rods, the stepped drum three setting places and the adder four places.

### For older students: build it in Python

The program adds two numbers like the relay adder: place by place from the right.

```python
def add(a, b):
    carry = 0
    result = ""
    for place in range(4):
        bit_a = a // 2**place % 2
        bit_b = b // 2**place % 2
        total = bit_a + bit_b + carry
        result = str(total % 2) + result
        carry = total // 2
    return str(carry) + result

print(add(6, 7))
print(add(15, 1))
```

```text
01101
10000
```

## Common mistakes

| Mistake | What is right |
|---|---|
| “The abacus calculates by itself.” | It only keeps the number. You move every bead, also for the carry. |
| “Calculating machines multiply directly.” | The stepped drum adds repeatedly and shifts the carriage. |
| “34 · 12 needs twelve turns.” | With the carriage 1 + 2 = 3 are enough. |
| “A relay is already a computer.” | It is only a switch. Only the arrangement counts the ones. |
| “One person invented the computer.” | Many people in several countries contributed steps. |
| “Computers have always been electronic.” | Before them there were mechanical and electric machines. The Z3 calculated with relays. |

## Tasks

Guess first. Then open the link. If the results are hidden, tap “Reveal” under “Results”.

**Basic level**

**1. Reading.** Which number does the abacus show? How many beads touch the bar? [Go to the task](?mode=abakus&aa=4083&ab=0&at=0&_hide=1)

<details><summary>Solution</summary>

**4083**. 4 + 0 + 4 + 3 = **11 beads** touch the bar.

</details>

**2. Predict first, then check.** You add 587 + 246 from the right. At how many places is there a carry? [Go to the task](?mode=abakus&aa=587&ab=246&at=0&_hide=1)

<details><summary>Solution</summary>

At **two** places: ones (7 + 6 = 13) and tens (8 + 4 + 1 = 13). The result is 833.

</details>

**3. Napier’s bones.** Calculate 425 · 7. Add along the diagonals from the right. [Go to the task](?mode=staebchen&nm=425&nf=7&_hide=1)

<details><summary>Solution</summary>

Fields 28, 14, 35. Diagonals: 5, then 3 + 4 = 7, then 1 + 8 = 9, then 2. Result **2975**.

</details>

**4. Cranking.** 27 is set. The crank was turned four times, the carriage is at the ones. What does the result show? [Go to the task](?mode=walze&wd=27&wv=0&wr=108&wz=4&_hide=1)

<details><summary>Solution</summary>

27 + 27 + 27 + 27 = **108**.

</details>

**5. Guess first.** How often do you have to crank to calculate 23 · 41 if you shift the carriage? Try it out. [Go to the task](?mode=walze&wd=23&wv=0&_hide=1)

<details><summary>Solution</summary>

**5 turns:** once at the ones, four times at the tens. Without the carriage it would be 41. Result 943.

</details>

**6. Estimate.** About when was the Analytical Engine planned? Think first: which milestones came before it, which after? [Go to the task](?mode=zeit&zt=analytisch&_hide=1)

<details><summary>Solution</summary>

**About 1837.** It comes after the Pascaline (from 1642) and before the Z3 (1941). It was never completed.

</details>

**Advanced level**

**7. Binary numbers.** What sum does the adder give for 1011 + 0110? At how many places is there a carry? [Go to the task](?mode=relais&ra=11&rb=6&rp=0&_hide=1)

<details><summary>Solution</summary>

11 + 6 = **17**, in binary 10001. There is a carry at **three** places: the 2s, 4s and 8s place.

</details>

**8. Two-digit factor.** Calculate 638 · 47 with two rows of the rods. [Go to the task](?mode=staebchen&nm=638&nf=47&_hide=1)

<details><summary>Solution</summary>

Row 7: 4466. Row 4: 2552, one place to the left: 25520. Together 4466 + 25520 = **29986**.

</details>

**9. Clever cranking.** Calculate 47 · 29 with as few turns as possible. Turning backwards is allowed. [Go to the task](?mode=walze&wd=47&wv=0&_hide=1)

<details><summary>Solution</summary>

29 = 30 − 1: three times at the tens, then once backwards at the ones. **4 turns** instead of 11. Result **1363**, counter 29.

</details>

**10. Time and speed.** The Z3 needed about 3 seconds for one multiplication. How long do 100 multiplications in a row take? Then find the Z3 on the timeline and read what it calculated with. [Go to the timeline](?mode=zeit&zt=z3)

<details><summary>Solution</summary>

100 · 3 s = 300 s = **5 minutes**. The Z3 calculated with about 2000 relays and with binary numbers.

</details>

More tasks: [Start basic level](?mode=ueben&qn=1) · [Start advanced level](?mode=ueben&qn=7)

## What is it good for?

Today’s computers work with binary numbers and carries, like our adder. Only transistors switch inside them instead of relays. If you understand the old machines, you understand this idea too. And you see that technology grows in many steps.

More on this: [Binary numbers](../../data-and-encoding/binary-numbers/) · [Half adder and full adder](../half-and-full-adder/) · [Von Neumann computer](../von-neumann-computer-assembly/)

## Unplugged

**Abacus made of coins:** Draw one column for each place. A coin at the top counts 5, each one at the bottom counts 1. Add together and call out every carry.

**Human relays:** Four people are the four places. Each gets two cards with 0 or 1. The right one starts. Whoever has 2 or 3 ones passes a carry card to the left.

**Time line:** Write the twelve milestones on cards. Order them by your guess. Then check with the simulation.

## For teachers

**Use (draft):** Intended for grades 5 to 10. Prior knowledge: written addition and multiplication. Binary numbers are only needed for the relay adder. **Learning goals:** Read and set numbers on the abacus and add with carry. Multiply with Napier’s bones and explain the diagonals. Explain the stepped drum as repeated adding. Read an adder made of relays. Put milestones in order.

**Lesson plan (draft, 45 minutes):** (1) Start (5 min): How do you calculate without a calculator? Collect guesses. (2) Abacus (10 min): tasks 1 and 2. (3) Stepped drum (10 min): tasks 4 and 5. (4) Relay adder (10 min): 6 + 7 together, then task 7. (5) Timeline and talk (10 min): task 6, then discuss the misconceptions. Napier’s bones fit into another lesson or work as homework.

**Differentiation:** With little prior knowledge, abacus and stepped drum are enough. Fast groups work on tasks 7 to 10 or the Python program. **Typical misconceptions:** The abacus calculates by itself. A crank machine knows the times tables. A relay is a computer by itself. One single person invented the computer.
