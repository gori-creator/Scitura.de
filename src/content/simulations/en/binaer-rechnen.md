---
description: "Arithmetic with binary numbers: written addition with carries, overflow with a fixed bit width, negative numbers in two’s complement, shifting as doubling and halving, written multiplication. With tasks."
---

## What is it about?

A computer works with **0 and 1** only. Still it can add, subtract and multiply. This simulation shows how to do it on paper. How to **convert** numbers into binary is the topic of [Binary numbers and place-value systems](../binary-numbers/). How a **circuit** adds is shown in [Half and full adders](../../computer-engineering/half-and-full-adder/).

The simulation has five views:

- **Addition:** on paper, column by column from the right, with carries and a decimal check.
- **Overflow:** what happens when the room runs out? A number circle with a fixed bit width.
- **Two’s complement:** build negative numbers, subtract, read bit patterns.
- **Shifting and multiplying:** move bits left or right, multiply on paper.
- **Practice:** 12 kinds of tasks on two levels.

## Addition

As in decimal you work **from right to left**. If a column gets too large, there is a **carry**. In binary this happens from 2 on.

| Column | Sum | binary | digit | carry |
|---|---|---|---|---|
| 0 + 0 | 0 | 0 | 0 | 0 |
| 1 + 0 | 1 | 1 | 1 | 0 |
| 1 + 1 | 2 | 10 | 0 | 1 |
| 1 + 1 + 1 | 3 | 11 | 1 | 1 |

There is **no digit 2**: 1 + 1 is 10₂. Try choosing 2 in “Do it yourself” – the simulation explains why it does not work.

Example: 1011 + 0110 = 1 0001₂, because 11 + 6 = 17. The carries out of columns 0 to 3 are 0, 1, 1 and 1.

## Overflow: the room is limited

A memory cell has a **fixed number of bits**. With n bits there are exactly 2ⁿ patterns. So they sit on a **circle**: after the last one comes the first again.

The patterns can be read in two ways:

- **unsigned:** 0 to 2ⁿ − 1 (8 bits: 0 to 255),
- **signed** (two’s complement): −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1 (8 bits: −128 to 127).

Two warning signs are kept apart:

- **Carry:** a 1 leaves the highest column. In **unsigned** arithmetic the result is then wrong.
- **Overflow:** two numbers with the same sign give a result with the other sign. In **signed** arithmetic it is then wrong.

| Sum (4 bits) | Carry | Overflow |
|---|---|---|
| 0001 + 0010 | 0 | 0 |
| 1111 + 1111 (−1 + −1) | 1 | 0 |
| 0111 + 0001 (7 + 1) | 0 | 1 |
| 1000 + 1000 (−8 + −8) | 1 | 1 |

So a carry on the left is **not always** an overflow: −1 + (−1) = −2 is right although there is a carry.

## Two’s complement: negative numbers

The highest column gets a **negative place value**. With 8 bits the values are −128, 64, 32, 16, 8, 4, 2, 1. So 1000 0101 = −128 + 4 + 1 = −123.

**Building the opposite number:**

1. Invert all bits.
2. Add 1.

Example: 5 = 0000 0101, inverted 1111 1010, plus 1: 1111 1011 = −5. Check: 0000 0101 + 1111 1011 = 1 0000 0000. The leading 1 is dropped, 0 remains.

**Flipping only the first bit is not enough:** 1000 0101 is −123, not −5.

**Subtracting is adding:** a − b = a + (−b). Example: 13 − 20 = 13 + (−20) = −7 = 1111 1001.

**Special case:** the smallest number (8 bits: −128) has no opposite. 128 does not fit; inverting and adding 1 gives 1000 0000 again.

## Shifting and multiplying

**Shifting left** by one place **doubles** the number: 13 = 0000 1101 becomes 0001 1010 = 26. If ones drop out on the left, the result is wrong.

**Shifting right** by one place **halves**, the remainder is dropped. There are two kinds:

| Kind | New bit on the left | 1111 1011 (−5) by 1 |
|---|---|---|
| logical | a 0 | 0111 1101 = 125 |
| arithmetic | the sign bit | 1111 1101 = −3 |

The arithmetic shift rounds **down**: −2.5 becomes −3. Many programming languages round towards 0 when dividing, giving −2. In Python `-5 // 2` gives −3 like the shift.

**Multiplication** is adding shifted rows: for every 1 in the second factor the first factor is written down, shifted by that place.

Example: 1011 · 0101 = 1011 + 101100 = 110111₂, so 11 · 5 = 55.

## Hexadecimal as a short form

Long bit sequences are often written in **hexadecimal**: four bits give one digit (0–9, A–F). So 1010 1101 = AD₁₆. The arithmetic itself still uses the bits.

## Try it

1. [1011 + 0110](?mode=add&x=11&y=6&st=0): press “One step” and predict digit and carry first.
2. [Do it yourself: 1101 + 0111](?mode=add&x=13&y=7&tr=1&st=0): also try the digit 2.
3. [Carry without overflow](?mode=over&n=4&sg=1&p=-1&q=-1&_hide=1): which result is stored?
4. [Overflow without carry](?mode=over&n=8&sg=1&p=127&q=1&_hide=1): why does 127 + 1 become negative?
5. [200 + 100 in a byte](?mode=over&n=8&sg=0&p=200&q=100&_hide=1): guess the stored result.
6. [Opposite of 5](?mode=tc&tv=neg&v=5&ts=0): go step by step.
7. [−128 has no opposite](?mode=tc&tv=neg&v=-128): what do you notice?
8. [13 − 20](?mode=tc&tv=sub&a=13&b=20&ts=0): compute along.
9. [Reading patterns](?mode=tc&tv=wert&bp=133): flip single bits.
10. [−5 shifted right](?mode=shift&sv=rechts&z=251&k=1): switch between logical and arithmetic.
11. [100 shifted left](?mode=shift&sv=links&z=100&k=2&_hide=1): does 400 fit in 8 bits?
12. [1011 · 0101](?mode=shift&sv=mal&mx=11&my=5&ms=0): row by row.
13. [Practice](?mode=ueben&qn=1): 12 kinds of tasks.

## Tasks

**Task 1.** Add 0110 and 0111 on paper. [Load](?mode=add&x=6&y=7&_hide=1)

<details><summary>Show solution</summary>

0110 + 0111 = 1101₂ = 13. Carries arise in columns 1 and 2.

</details>

**Task 2.** An 8-bit unsigned cell computes 173 + 90. What does it hold afterwards? [Load](?mode=over&n=8&sg=0&p=173&q=90&_hide=1)

<details><summary>Show solution</summary>

173 + 90 = 263 = 1 0000 0111₂. The leading 1 (carry) does not fit, 0000 0111 = 7 is stored.

</details>

**Task 3.** Write −20 as 8-bit two’s complement. [Load](?mode=tc&tv=neg&v=20&_hide=1)

<details><summary>Show solution</summary>

20 = 0001 0100, inverted 1110 1011, plus 1: 1110 1100.

</details>

**Task 4.** With 4 bits signed: what is 5 + 4? Carry, overflow? [Load](?mode=over&n=4&sg=1&p=5&q=4&_hide=1)

<details><summary>Show solution</summary>

5 + 4 = 9 is outside −8 to 7. 1001 = −7 is stored. Carry 0, overflow 1.

</details>

**Task 5.** Which number is 1001 0110 in two’s complement? [Load](?mode=tc&tv=wert&bp=150&_hide=1)

<details><summary>Show solution</summary>

−128 + 16 + 4 + 2 = −106. Unsigned it would be 150.

</details>

**Task 6.** Shift 0000 1011 left by 3 places. Which number results? [Load](?mode=shift&sv=links&z=11&k=3&_hide=1)

<details><summary>Show solution</summary>

0101 1000 = 88 = 11 · 8. Only zeros dropped out, the result is right.

</details>

**Task 7 (advanced level).** Why does the two’s complement range have one more negative number than positive ones?

<details><summary>Show solution</summary>

Half of the 2ⁿ patterns start with 1 (negative), half with 0. The patterns with 0 include 0 itself. So there are 2ⁿ⁻¹ − 1 positive but 2ⁿ⁻¹ negative numbers.

</details>

## Common misconceptions

| Misconception | Counterexample in the simulation |
|---|---|
| “1 + 1 = 2, so I write 2.” | “Do it yourself” rejects the digit 2. |
| “A carry on the left is always an overflow.” | −1 + (−1): carry yes, overflow no. |
| “For a negative number you flip only the first bit.” | 1000 0101 is −123, not −5. |
| “The computer is always right.” | 127 + 1 gives −128 with 8 bits. |
| “Shifting right always halves exactly.” | −5 becomes −3, 7 becomes 3. |

## Ideas for lessons

- **Role play:** every person is a column and passes the carry to the left.
- **Unplugged:** lay out the 4-bit number circle with cards and move a counter around it.
- **Predict:** guess whether carry or overflow arises before loading.
- **Programming:** in a language with fixed number types count a byte past 255 and explain the behaviour. Python itself computes with arbitrarily large integers.
- **Next step:** the adder circuit does exactly this.

Note: real computers keep status bits that record carry and overflow. The simulation covers only integers with a fixed width of 4 to 16 bits; fractions and division do not appear.
