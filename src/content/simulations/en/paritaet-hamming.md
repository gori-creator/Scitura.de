---
description: "Try out parity bits, two-dimensional parity and the Hamming code: flip bits, detect errors, repair them and compare methods on a noisy line."
---

## When a bit flips on the way

Computers store everything as **bits**. A bit is a 0 or a 1. When a device sends bits along a cable or by radio, a disturbance can change them. Then the receiver reads a 1 instead of a 0. We say the bit has **flipped**.

The receiver does not know the correct message. How can it still tell that something is wrong? The sender adds **check bits**. They are calculated from the data. Some methods only **detect** errors. Others also **repair** them.

Here you only need counting and the words **even** and **odd**. Even numbers are 0, 2, 4, 6 and so on. Odd numbers are 1, 3, 5, 7 and so on. You can read more about bits and characters under [character encoding](../character-encoding/). A related idea is behind [check digits](../check-digits/).

[Parity bit](?mode=bit&pd=1000111) · [Two-dimensional parity](?mode=feld&fn=5) · [Hamming code](?mode=hamming&hd=1011) · [Compare on a channel](?mode=kanal&km=ohne&kp=5&ks=1) · [Practice](?mode=ueben&qn=1)

## The five views

- **Parity bit:** Enter a word under “Data (7 bits)”. Under “Number of ones should be” choose **even** or **odd**. The top row shows what is sent. The bottom row shows what arrives. Tap bits there to flip them. “Flip a random bit” disturbs one bit, “Remove errors” puts everything right again.
- **Two-dimensional parity:** Set the size with “Rows and columns of data”. Under “Tapping” choose “flips a bit on the way” or “changes the sent picture”. “Repair” flips back the bit that the receiver thinks is wrong.
- **Hamming code:** Enter four bits under “Data (4 bits)”. Flip bits in the word or in the three circles. “Eighth bit: parity over all” adds one more check bit.
- **Compare on a channel:** Choose a “Method” and the strength of “Noise: share of bits that flip”. You see 100 blocks. “Send again” starts a new run.
- **Practice:** Twelve kinds of task on two levels. Tap an answer or enter it under “Your answer”, then “Check”. “Next task” moves on.

## The parity bit

The sender takes 7 data bits and appends a **parity bit** on the right. With **even parity** the number of ones is then even.

Example: the letter G is stored as the number 71, in bits **1000111**. It has 4 ones. That is already even, so the check bit is **0**. What is sent is 10001110. [Send the letter G](?mode=bit&pd=1000111&pk=gerade)

The receiver counts the ones again.

- **One bit flipped:** The number of ones becomes odd. The error is noticed. [One bit flipped](?mode=bit&pd=1000111&pk=gerade&pe=c)
- **Two bits flipped:** The number is even again. The error goes unnoticed. [Two bits flipped](?mode=bit&pd=1000111&pk=gerade&pe=cf)

Every flipped bit switches between even and odd. So a parity bit notices **1, 3, 5 or 7** flipped bits. With **2, 4, 6 or 8** it notices nothing. Nor does it say **which** bit is wrong. The receiver can only ask for the message again.

With **odd parity** the number of ones should be odd. Otherwise everything works the same.

## Two-dimensional parity

Now we arrange the data bits in a square. Every row gets a check bit on the right. Every column gets one at the bottom. In the bottom right corner there is a corner bit for the check row and the check column. Here the parity is always even. [Look at the picture](?mode=feld&fn=5)

If **one** bit flips, exactly one row and exactly one column no longer match. The wrong bit is where they cross. The receiver flips it back. [Heart with one error](?mode=feld&fn=6&fe=q)

More errors are harder:

- **Two bits** are noticed but not repaired. Several places are possible.
- **Three bits** in an L shape fool the receiver. It finds a fourth place and flips a correct bit. [The repair does harm](?mode=feld&fn=5&fe=hjt)
- **Four bits** at the corners of a rectangle go unnoticed. Then exactly two bits flip in every affected row and column. [Four errors nobody notices](?mode=feld&fn=5&fe=hjtv)

A 5 × 5 square needs 5 + 5 + 1 = **11** check bits for 25 data bits.

## The Hamming code

The **Hamming code (7,4)** protects 4 data bits with 3 check bits. The 7 positions are counted from the left. The check bits p1, p2 and p4 are at positions **1, 2 and 4**. The data is at **3, 5, 6 and 7**.

Each check bit watches one **check group**. In every group the number of ones should be even.

| Check group | watches the positions |
|---|---|
| 1 | 1, 3, 5, 7 |
| 2 | 2, 3, 6, 7 |
| 4 | 4, 5, 6, 7 |

Example: the data **1011** becomes **0110011**. [Hamming code for 1011](?mode=hamming&hd=1011)

The receiver checks all three groups. It adds up the numbers of the **odd** groups. The result is the number of the wrong position. If position 5 flips, groups 1 and 4 are odd: 1 + 4 = 5. The receiver flips position 5 back. [Position 5 flipped](?mode=hamming&hd=1011&he=e)

This works because every position is in a different selection of groups. A flipped check bit is found in the same way.

With **two** flipped bits the calculation points to a third, correct position. Then the receiver makes things worse. [Two errors fool the code](?mode=hamming&hd=1011&he=ab)

An **eighth bit** over all seven helps. If the groups report an error although all 8 bits together are even, there were two. The receiver asks again. [With the eighth bit](?mode=hamming&hd=1011&he=ab&hx=1)

## The noisy line

On the channel you send 100 **blocks** of 4 data bits. Every bit sent flips with the chosen probability. There are four methods:

| Method | bits for 4 data bits | what the receiver does |
|---|---|---|
| unprotected | 4 | believe everything |
| parity bit | 5 | notice errors and ask again |
| every bit three times | 12 | let the majority decide |
| Hamming code | 7 | repair one error |

At **5%** noise, this many blocks arrive correctly in the long run:

| Method | correct |
|---|---|
| unprotected | 81.5% |
| parity bit | 77.4% |
| every bit three times | 97.1% |
| Hamming code | 95.6% |

The parity bit is below “unprotected”. It sends 5 bits instead of 4, so more can flip. In return only 2.1% of the blocks are wrong **without notice** instead of 18.5%. For another 20.5% the receiver asks for the block again.

[Without protection](?mode=kanal&km=ohne&kp=5&ks=1) · [With the Hamming code](?mode=kanal&km=hamming&kp=5&ks=1) · [Heavy noise](?mode=kanal&km=hamming&kp=25&ks=1)

The 100 blocks are random. So your count can differ from the long-run values.

## Limits and going further

Real disturbances often hit several bits in a row, for example a scratch. Here every bit flips on its own. No bit gets lost and none is added. A block that is asked for again is not sent a second time here, only the report is counted.

### Calculating with 0 and 1

**a mod 2** is the remainder when you divide by 2. It is 0 for even and 1 for odd numbers. The operation **XOR** (symbol ⊕) is “add, then mod 2”: 0 ⊕ 0 = 0, 0 ⊕ 1 = 1, 1 ⊕ 1 = 0. With even parity, the parity bit is the XOR of all data bits. In the Hamming code, for example, p1 = d1 ⊕ d2 ⊕ d4.

### The Hamming distance

The **Hamming distance** of two words is the number of positions in which they differ. Valid words of the Hamming code differ in at least **3** positions. After one error the correct word is 1 position away, every other one at least 2. With the eighth bit the smallest distance is 4. Then one error can be repaired and two can be noticed.

### Longer codes

With r check bits a Hamming code can have **2^r − 1** positions. Three reports of “even” or “odd” give 2 · 2 · 2 = 8 possibilities. One means “all fine”, the other 7 each point to one position. With 4 check bits there are 15 positions, 11 of them for data.

### Check it in Python

The program works with strings of 0 and 1. `^=` is XOR. It combines the numbers of all positions that hold a 1. What is left is exactly the error position.

```python
def check_bit(bits):                   # even parity
    return bits.count("1") % 2

def error_position(word):              # 7 bits, positions 1 to 7
    s = 0
    for position, bit in enumerate(word, 1):
        if bit == "1":
            s ^= position              # ^ is XOR
    return s

def flip(word, position):
    new = "1" if word[position - 1] == "0" else "0"
    return word[:position - 1] + new + word[position:]

print(check_bit("1000111"))
print(error_position("0110011"))
print(error_position(flip("0110011", 5)))
print(error_position(flip(flip("0110011", 1), 2)))
```

```text
0
0
5
3
```

The last line shows: two errors at 1 and 2 lead to the report 3.

## Common mistakes

| Mistake | What is right |
|---|---|
| “The parity bit finds every error.” | An even number of flipped bits goes unnoticed. |
| “The parity bit shows which bit is wrong.” | It only reports that something is wrong. |
| “Two-dimensional parity repairs everything.” | It only repairs a single error reliably. |
| “Check bits cannot flip.” | For the line every bit is the same. |
| “The Hamming code reports two errors.” | Without the eighth bit it then repairs wrongly. |
| Adding up the groups with an even number | Only the odd groups count. |
| “More check bits are always better.” | They cost space and time. |

## Tasks

Think or calculate first. Then open the link. If the results are covered, tap “Reveal” under “Results”. Bits with a dashed frame have flipped on the way.

**Basic level**

**1. Predict first.** The rule is even parity. One bit flips on the way. Is it noticed? Count the ones at the receiver. [Go to the task](?mode=bit&pd=0110101&pk=gerade&pe=d&_hide=1)

<details><summary>Solution</summary>

**Yes.** 01101010 was sent, with 4 ones. 01111010 is received, with **5** ones. That is odd.

</details>

**2. Predict first.** This time two bits flip. Is it noticed? [Go to the task](?mode=bit&pd=1101001&pk=gerade&pe=be&_hide=1)

<details><summary>Solution</summary>

**No.** 10011010 is received, with 4 ones. The number is even again although two bits are wrong.

</details>

**3. Predict first.** Now the parity is odd. Only the check bit flips. Is it noticed? [Go to the task](?mode=bit&pd=1011000&pk=ungerade&pe=h&_hide=1)

<details><summary>Solution</summary>

**Yes.** 10110000 was sent, with 3 ones. 10110001 is received, with 4 ones. The number is no longer odd.

</details>

**4. Rows and columns.** Two bits of a picture have flipped. Which rows and which columns are odd? Can the receiver repair them? [Go to the task](?mode=feld&fn=4&fe=gi&_hide=1)

<details><summary>Solution</summary>

**No row**, but **columns 2 and 4**. Both errors are in the same row and cancel out there. It is noticed but not repaired.

</details>

**5. Check groups.** One bit of the Hamming word has flipped. Which check groups are odd? [Go to the task](?mode=hamming&hd=1001&he=f&_hide=1)

<details><summary>Solution</summary>

0011011 is received. **Group 2 and group 4** are odd. Together 2 + 4 = 6: that is the wrong position.

</details>

**6. Predict first.** At 5% noise: do more or fewer blocks arrive correctly with a parity bit than unprotected? Think, then reveal and compare the bars. [Go to the task](?mode=kanal&km=paritaet&kp=5&ks=1&_hide=1)

<details><summary>Solution</summary>

**Fewer.** In the long run it is 77.4% instead of 81.5%. One more bit is sent, so more can flip. But most errors are noticed.

</details>

**Advanced level**

**7. Three errors.** Which rows and columns are odd? What does “Repair” do then? [Go to the task](?mode=feld&fn=5&fe=hjt&_hide=1)

<details><summary>Solution</summary>

**Row 4** and **column 4** are odd. But the bit there was correct. “Repair” flips it, and then **four** bits are wrong.

</details>

**8. Predict first.** Four bits have flipped. Is it noticed? [Go to the task](?mode=feld&fn=5&fe=hjtv&_hide=1)

<details><summary>Solution</summary>

**No.** The four bits are at the corners of a rectangle. In every row and column zero or two bits flip.

</details>

**9. Two errors in the Hamming code.** Two bits have flipped. Which position does the calculation point to? Which data does the receiver read? [Go to the task](?mode=hamming&hd=0110&he=ce&_hide=1)

<details><summary>Solution</summary>

1110010 is received. Groups 2 and 4 are odd, so position **6**. The receiver flips it back and reads **1000**. The data sent was 0110.

</details>

**10. Predict first.** Now there is an eighth bit and two bits flip. What does the receiver do? [Go to the task](?mode=hamming&hd=1101&hx=1&he=bg&_hide=1)

<details><summary>Solution</summary>

It **asks again**. Groups 1 and 4 are odd, but all 8 bits together have 4 ones, which is even. So there must be two errors.

</details>

**11. Calculate.** The line flips every bit with a probability of 10%. What is the probability that an unprotected block of 4 bits arrives correctly? [Go to the task](?mode=kanal&km=ohne&kp=10&ks=1&_hide=1)

<details><summary>Solution</summary>

Each bit stays correct with 0.9. All four: 0.9 · 0.9 · 0.9 · 0.9 = 0.6561, so about **65.6%**.

</details>

**12. Predict first.** Three bits have flipped, at positions 1, 2 and 3. Is it noticed? [Go to the task](?mode=hamming&hd=0101&he=abc&_hide=1)

<details><summary>Solution</summary>

**No.** 0100101 becomes 1010101. All three groups are even again. That is another valid word, and the receiver reads 1101 instead of 0101.

</details>

More tasks with changing numbers: [Start basic level](?mode=ueben&qn=1) · [Start advanced level](?mode=ueben&qn=7)

## What is it good for?

Data is sent by radio, along cables and stored. A bit can flip anywhere. Memory in servers often uses 8 check bits for 64 data bits. With them it repairs a single error. CDs and QR codes use other, stronger codes. So they often stay readable with scratches or stains. If you can quickly ask again, detecting errors is sometimes enough. A space probe is very far away, so repairing is valuable there.

## Unplugged

**Card trick:** One person lays out 5 × 5 cards, each showing a dark or a light side. You add cards on the right and at the bottom until every row and column has an even number of dark cards. Now someone secretly turns one card over. You find it from the row and the column. Then try two and four cards.

**Three circles:** Draw three circles that overlap. Put a coin in each of the seven areas: heads for 1, tails for 0. One person turns a coin over. Who can find it using only the circles?

## For teachers

**Use:** Intended for years 7 to 13. Parity bits and two-dimensional parity suit year 7 upwards. The Hamming code, XOR, distance and the channel comparison are better for older groups.

**Learning goals:**

1. Work out a parity bit and explain why it only notices an odd number of flipped bits.
2. Use two-dimensional parity to find and flip back a single flipped bit.
3. Explain the Hamming code (7,4): the odd check groups give the wrong position.
4. Weigh up how many extra bits are worth how much protection.

**Lesson plan (draft, 90 minutes):**

1. Start (10 min): perform the card trick.
2. Parity bit (20 min): view “Parity bit”, tasks 1 to 3.
3. Two-dimensional parity (20 min): explain the trick, tasks 4, 7 and 8.
4. Hamming code (25 min): guess first, then tasks 5, 9 and 10.
5. Channel and wrap-up (15 min): task 6, then compare the four methods.

**Differentiation:** Those with little prior knowledge stay with the parity bit and two-dimensional parity (tasks 1 to 4 and 6 to 8). Fast groups explain why the numbers of the odd groups give the position, and recalculate the probabilities on the channel.

**Typical difficulties:** Check bits are forgotten when counting. In the Hamming code, position numbers and data bits get mixed up. Many expect every method to give at least a warning when there are more errors. The counted run is treated as if it were the long-run probability.
