---
description: "Binary numbers and place-value systems: bit lamps with place values, converting decimal, binary and hexadecimal step by step (repeated division, Horner's method, sum of place values), groups of four bits and hex digits, comparing bases 2 to 16, practice tasks on two levels."
---

## What is it about?

A computer only knows two states: current on or current off. The smallest piece of information is therefore the **bit** with the values 0 and 1. Bits can build any number, just as we write any number with ten digits. We count in the **decimal system**, the computer works in the **binary system**. A number in this system is called a **binary number**.

Both systems follow the same idea, the **place-value system**: the value of a digit depends on the position it stands in.

| System | Base | Digits | Place values from the right |
|---|---|---|---|
| Decimal | 10 | 0 to 9 | 1, 10, 100, 1000, … |
| Binary | 2 | 0 and 1 | 1, 2, 4, 8, 16, 32, 64, 128, … |
| Hexadecimal | 16 | 0 to 9 and A to F | 1, 16, 256, 4096, … |

45 contains 4 · 10 + 5 · 1. In the binary system 45 is the same as 32 + 8 + 4 + 1, that is **0010 1101₂**: wherever a lamp is lit, its place value counts.

### Bit, byte and nibble

- A **bit** is one position with 0 or 1.
- A **nibble** is four bits, a **byte** is eight bits.
- With n bits you can represent 2ⁿ different numbers, so with 8 bits there are 256 (from 0 to 255).
- The left bit is the **most significant bit** (MSB), the right bit the **least significant bit** (LSB).

### Hexadecimal

Long rows of bits are hard to read. That is why every **four bits** are combined into one **hex digit**. There are 16 possibilities, so 16 digits are needed: 0 to 9 and then **A = 10, B = 11, C = 12, D = 13, E = 14, F = 15**. These are digits with a numerical value, not letters in the sense of text.

| Hex | A | B | C | D | E | F |
|---|---|---|---|---|---|---|
| Value | 10 | 11 | 12 | 13 | 14 | 15 |
| Bits | 1010 | 1011 | 1100 | 1101 | 1110 | 1111 |

So 0010 1101₂ becomes **2D₁₆**: 0010 is 2, 1101 is 13 and therefore D.

### Notation in the simulation

- Bits appear in **groups of four**, the most significant bit on the left: 0010 1101.
- The **base** is written as a subscript: 1011₂, 2F₁₆, 45₁₀.
- Hex digits are written in capital letters.
- The prefixes `0b` and `0x` only exist in program code, for example `0b0010_1101` and `0x2D`. The simulation shows them in the hex view in a small code box.

### Converting: three methods

**Decimal to binary or hex: repeated division.** Divide the number by the base again and again and write down the remainder. Read the remainders **from bottom to top** to get the digits.

45 : 2 = 22 remainder 1, 22 : 2 = 11 remainder 0, 11 : 2 = 5 remainder 1, 5 : 2 = 2 remainder 1, 2 : 2 = 1 remainder 0, 1 : 2 = 0 remainder 1. From bottom to top: 101101.

**Binary or hex to decimal, method 1: sum of place values.** Multiply every digit by its place value, then add: 101101₂ = 1 · 32 + 0 · 16 + 1 · 8 + 1 · 4 + 0 · 2 + 1 · 1 = 45.

**Method 2: Horner's method.** From left to right: intermediate value times base plus the next digit. For 101101₂: 0 · 2 + 1 = 1, then 1 · 2 + 0 = 2, 2 · 2 + 1 = 5, 5 · 2 + 1 = 11, 11 · 2 + 0 = 22 and 22 · 2 + 1 = 45. This saves writing down the place values.

**Between binary and hexadecimal** no detour is needed: every four bits are one hex digit.

### Limits of the simulation

- It deals with **natural numbers** from 0 to 65,535 (16 bits, unsigned). Negative numbers and fractions are not covered here.
- The lamps are a model: in a computer there are voltages or charges in very many tiny switches.
- **Overflow** is not hidden: for 255 + 1 in 8 bits the simulation reports the overflow and the lamps jump to 0.
- The converter offers the systems 2, 10 and 16. The comparison lets you set any base from 2 to 16.
- You may type hex digits in upper or lower case; they are always displayed in capitals.

## Try it out

- [45 with eight lamps](?mode=lampen&w=8&n=45): Which lamps are lit and which place values stand below them? Does the sum below the lamps match?
- [All lamps on](?mode=lampen&w=8&n=255): This is the largest number with 8 bits. Press “+ 1” and watch what happens.
- [Only the left bit](?mode=lampen&w=8&n=128): Which lamp has the largest place value, the left or the right one?
- [16 bits](?mode=lampen&w=16&n=1000): Two bytes side by side. How many lamps are lit?
- [45 to binary](?mode=umrechnen&from=10&to=2&v=45): Step through the repeated division forwards and backwards or play it.
- [255 to hexadecimal](?mode=umrechnen&from=10&to=16&v=255): Only two divisions, but both remainders are 15. Which digit is that?
- [Horner's method](?mode=umrechnen&from=2&to=10&v=101101&meth=horner): From left to right always “times 2 plus next digit”.
- [Place values for 2D₁₆](?mode=umrechnen&from=16&to=10&v=2D&meth=stellen): The digit D has the value 13.
- [Binary to hex without a detour](?mode=umrechnen&from=2&to=16&v=10101111): Two groups of four, two digits.
- [2D₁₆ in groups of four](?mode=hex&w=8&n=45): Tap bits and watch the hex digits.
- [CAFE₁₆ with 16 bits](?mode=hex&w=16&n=51966): Four hex digits, four groups of four.
- [“10” is not always ten](?mode=basen&n=2&b=2): In base 2 “10” means the number two.
- [45 in all bases](?mode=basen&n=45&b=16): The larger the base, the fewer digits the number needs.
- [Practice, basic level](?mode=ueben&lv=1&qn=1) and [practice, advanced level](?mode=ueben&lv=2&qn=1): Tasks with feedback and working.

## Tasks

**1. Reading lamps.** The lamps show a number. Which one is it? [Load task](?mode=lampen&w=8&n=77&_hide=1)

<details>
<summary>Solution</summary>

The lamps with the place values 64, 8, 4 and 1 are lit: 64 + 8 + 4 + 1 = 77. In binary: 0100 1101₂.

</details>

**2. Binary to decimal.** Convert 1011 0110₂ to a decimal number.

<details>
<summary>Solution</summary>

Set place values: 128, 32, 16, 4 and 2. Sum: 128 + 32 + 16 + 4 + 2 = 182.

</details>

**3. Decimal to binary.** Write 77 as a binary number. [Load task](?mode=umrechnen&from=10&to=2&v=77&_hide=1)

<details>
<summary>Solution</summary>

77 : 2 = 38 remainder 1; 38 : 2 = 19 remainder 0; 19 : 2 = 9 remainder 1; 9 : 2 = 4 remainder 1; 4 : 2 = 2 remainder 0; 2 : 2 = 1 remainder 0; 1 : 2 = 0 remainder 1. From bottom to top: 1001101, in groups of four 0100 1101₂.

</details>

**4. Reading hexadecimal.** The bits of a number are given. Write the number in hexadecimal. [Load task](?mode=hex&w=8&n=178&_hide=1)

<details>
<summary>Solution</summary>

The groups of four are 1011 and 0010. 1011₂ = 8 + 2 + 1 = 11 = B, 0010₂ = 2. So B2₁₆. In decimal: 11 · 16 + 2 = 178.

</details>

**5. How many numbers?** How many different numbers can be represented with 10 bits, and which is the largest?

<details>
<summary>Solution</summary>

Every bit doubles the possibilities: 2¹⁰ = 1024 numbers, from 0 to 1023. The largest number has ten ones: 2¹⁰ − 1 = 1023.

</details>

**6. The number “10”.** Which number does “10” mean in base 2, base 8 and hexadecimal? [See example](?mode=basen&n=8&b=8)

<details>
<summary>Solution</summary>

“10” always means one group of the size of the base and no ones. In base 2, 10₂ = 2, in base 8, 10₈ = 8, and in hexadecimal 10₁₆ = 16. It is spoken “one – zero”, not “ten”.

</details>

**7. Overflow.** Eight lamps show 255. You add 1. What do the lamps show, and why? [Load lamps](?mode=lampen&w=8&n=255)

<details>
<summary>Solution</summary>

255 + 1 = 256 needs nine positions (1 0000 0000₂). There are only eight lamps, so the ninth position is lost and the lamps show 0. This is called overflow.

</details>

**8. Decimal to hexadecimal (advanced level).** Write 200 in hexadecimal and then as a binary number. [Load task](?mode=umrechnen&from=10&to=16&v=200&_hide=1)

<details>
<summary>Solution</summary>

200 : 16 = 12 remainder 8; 12 : 16 = 0 remainder 12 (digit C). From bottom to top: C8₁₆. Every hex digit is four bits: C = 1100, 8 = 1000. So 1100 1000₂.

</details>

**9. Another system (advanced level).** Write 45 in the base-5 system. [See example](?mode=basen&n=45&b=5&_hide=1)

<details>
<summary>Solution</summary>

45 : 5 = 9 remainder 0; 9 : 5 = 1 remainder 4; 1 : 5 = 0 remainder 1. From bottom to top: 140₅. Check: 1 · 25 + 4 · 5 + 0 · 1 = 45.

</details>

**10. Horner's method (advanced level).** Calculate 1101 0111₂ with Horner's method. [Load task](?mode=umrechnen&from=2&to=10&v=11010111&meth=horner&_hide=1)

<details>
<summary>Solution</summary>

Intermediate values: 1, 3, 6, 13, 26, 53, 107, 215. So 1101 0111₂ = 215.

</details>

**11. Shifting (advanced level).** In 8 bits there is 0001 0110₂ = 22. Shift all bits one place to the left. Which number results, and what has changed? [Load lamps](?mode=lampen&w=8&n=22)

<details>
<summary>Solution</summary>

After shifting there is 0010 1100₂ = 44. Every bit now has twice the place value, so the number was multiplied by 2. Shifting right halves it, and the right bit falls out.

</details>

**12. How many bits?** How many bits do you need at least to represent the number 1000?

<details>
<summary>Solution</summary>

2⁹ = 512 is smaller than 1000 and 2¹⁰ = 1024 is larger. With 9 bits you only reach 511, so you need 10 bits.

</details>

## Ideas for teaching

### Typical misconceptions

- **“More digits always mean a larger number.”** That is only true within the same system: 1111₂ has four digits and is 15, FF₁₆ has two digits and is 255. The comparison of bases shows that the same number needs fewer digits in larger bases.
- **“10₂ is ten.”** The string “10” always means “one group of the base and no ones”. In base 2 that is two. It helps to say “one – zero”, not “ten”.
- **“The hex digit A is a letter, not a number.”** A to F are digits with the values 10 to 15. The hex view shows the sum for every group, for example 8 + 2 = 10 = A.
- **“The left bit is the smallest.”** It is the largest: the place value grows towards the left. The lamps show the place value under every lamp.
- **“You read the remainders from top to bottom.”** With repeated division you read from bottom to top. The practice tasks point this out if the digits are in reverse order.
- **“Binary is encryption.”** Binary numbers are a representation, not a secret code. Anyone who knows the rule converts back and forth at any time.

### Notes on terms

- **Binary number** and **dual number** (the term used in some German textbooks) mean the same thing.
- The simulation says **position** for where a digit stands and **place value** for the power of the base at that position.
- A **byte** has eight bits. How to state data amounts in kB and KiB is a separate topic.

### Suggestions

- **Unplugged (cards):** Five cards with 1, 2, 4, 8 and 16 dots lie side by side (largest on the left). A card with the dots facing up means 1, turned over it means 0. One person lays out a number up to 31; the class reads it and lays out another. Who manages 21, who 31? Then: how many cards would you need for 100?
- **With fingers:** Ten fingers are ten bits. How far can you count with them (up to 1023)?
- **Predictions:** First estimate (“How many lamps are lit for 100?”), then check in the lamps view.
- **Working together:** In pairs; one person solves with repeated division on paper, the other watches the convert view and gives feedback on every step.
- **From the computer to everyday life:** Where do we meet hex numbers? Colour codes in graphics programs and addresses of devices in a network are examples.
- **Going further:** Characters as numbers (ASCII and Unicode), colours as numbers, amounts of data and negative numbers in two's complement.
