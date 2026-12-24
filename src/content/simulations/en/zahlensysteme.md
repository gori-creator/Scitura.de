---
description: "Grouping, place values in bases 2 to 16, conversion step by step and Roman, Egyptian, Babylonian and Maya numerals. With tasks at two levels."
---

## What is it about?

A **number** is an amount, for example as many things as you have fingers on two hands. The **way of writing it** is only how you put it on paper: 10, X, an arch in hieroglyphs or $1010_2$ all mean the same number. In this simulation you learn how different ways of writing are built.

## Grouping

Many things are easier to count if you **group** them. The same number goes into each packet, the same number of packets into a crate, and so on. How many go together is set by the **base**.

With 47 things and base 10 you get 4 packets and 7 singles. With base 2 you always group two: 13 things become 1 big crate (8), 1 crate (4), no packet (2) and 1 single, so $13 = 1101_2$.

In everyday life you find groups of 10 (egg box), of 12 (dozen) or of 60 (minutes in an hour).

## Place value systems

In a place value system the value of a digit depends on its **place**. In base $b$ the places from right to left are

$$b^0 = 1,\quad b^1 = b,\quad b^2,\quad b^3,\ \dots$$

There are the digits $0$ to $b-1$. If ten digits are not enough, letters are used: A = 10, B = 11, C = 12, D = 13, E = 14, F = 15.

The small number below gives the base. Without it, base ten is meant. A number in another base is read **digit by digit**: $101_2$ is read “one-zero-one in base two”, not “one hundred and one”.

The zero matters: in 205 it keeps the tens place free. Without it you would have 25.

For more about base ten see [Place value and rounding](../place-value-rounding/).

## Converting

### From another base into base ten

Multiply each digit by its place value and add:

$$1234_5 = 1 \cdot 125 + 2 \cdot 25 + 3 \cdot 5 + 4 \cdot 1 = 194.$$

Or go digit by digit: “result so far times base, plus the next digit”.

### From base ten into another base

**Division with remainder:** divide by the base again and again and write down the remainders. Read from bottom to top they give the digits.

$$\begin{gathered} 13 : 2 = 6 \text{ remainder } 1 \\ 6 : 2 = 3 \text{ remainder } 0 \\ 3 : 2 = 1 \text{ remainder } 1 \\ 1 : 2 = 0 \text{ remainder } 1 \\ 13 = 1101_2 \end{gathered}$$

**Largest power first:** ask how often the largest power fits into the number and continue with the rest. For 100 in base 8 that is $1 \cdot 64$, then $4 \cdot 8$, then $4 \cdot 1$, so $100 = 144_8$.

Why division with remainder gives the places has to do with divisors and remainders. See also [Prime factorisation and divisibility](../prime-factors-divisibility/).

## Roman numerals

The Roman signs have fixed values:

| I | V | X | L | C | D | M |
|---|---|---|---|---|---|---|
| 1 | 5 | 10 | 50 | 100 | 500 | 1000 |

The values are added. A smaller sign in front of a larger one is subtracted. By today’s usual rule there are only six such pairs: IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900. At most three equal signs stand in a row. This writes the numbers from 1 to 3999. There is no zero.

**Years** on buildings are read in blocks: MDCCCXCIV is $1000 + 800 + 90 + 4 = 1894$.

On **clock faces** you often see IIII instead of IV. Such deviations from the rule also occurred in the past.

## Egyptian numerals

In ancient Egypt there was one sign each for 1, 10, 100, 1000, 10 000 and 100 000, for example a stroke, an arch or a lotus flower. Each sign is written as often as needed and everything is added. This is an **additive system**: the order of the signs does not change the value, and no zero is needed. (There was also a sign for one million; it is not shown here.)

## Babylonian numerals

In Mesopotamia people wrote numbers with wedges in clay tablets about 4000 years ago. There were two signs: a vertical wedge for 1 and a corner wedge for 10. With them the numbers 1 to 59 of one place were written. The places have the values $1,\ 60,\ 3600,\dots$, so the base is **60**.

For a long time there was no sign for an empty place. So 1, 60 and 3600 look the same; which number was meant followed from the context. Much later a gap sign appeared. It only showed an empty place and was not a number zero.

The division into sixty gives us **hours, minutes and seconds** and the **measures of angles**: $2$ h $30$ min $15$ s are $2 \cdot 3600 + 30 \cdot 60 + 15 = 9015$ seconds.

## Maya

The Maya counted in **twenties**. A dot stands for 1, a bar for 5, a shell for an empty place. The places are stacked, the highest at the top. The simulation shows plain counting in twenties. In the Maya calendar, however, the third place was worth $18 \cdot 20 = 360$ instead of 400.

## Comparing numerals

In place value systems position counts: the larger the base, the fewer places you need. In return you need more different digits. In Babylon each of these digits was made of up to 14 wedges, so the number of signs is large all the same. Our way of writing numbers comes from India and reached Europe through the Arab world. With the zero all numbers can be written with ten digits.

## Try it out

- [47 grouped in tens](?mode=buendeln&bg=10&bn=47&bs=3): Change the base. What happens to the digits, what to the amount?
- [13 grouped in twos](?mode=buendeln&bg=2&bn=13&bs=3): Play the grouping step by step.
- [11 in base 2](?mode=stellen&sb=2&sn=11): Press play and count on. When is a new place added?
- [255 in base 16](?mode=stellen&sb=16&sn=255): Which number comes next?
- [Convert 13 by dividing](?mode=umrechnen&uw=div&ub=2&un=13): Read the remainders from bottom to top.
- [1994 in Roman numerals](?mode=roemisch&ra=bauen&rn=1994): Where is something subtracted?
- [The clock](?mode=roemisch&ra=uhr&rh=4&rv=1): Compare IIII and IV.
- [Egyptian in jumbled order](?mode=alt&av=aeg&an=1326&es=1): Does the value change?
- [3605 in Babylonian](?mode=alt&av=bab&bz=3605): Switch on the gap sign.
- [2026 in six ways](?mode=vergleich&vn=2026&vb=2): Which needs the most signs?

## Tasks

**1. Grouping.** You have 23 things and always group 5. How many packets, crates and singles do you have? [Load task](?mode=buendeln&bg=5&bn=23&bs=0&_hide=1)

<details><summary>Show solution</summary>

$23 = 4 \cdot 5 + 3$. Since 4 packets do not yet make a crate (5 packets), there are 4 packets and 3 singles: $23 = 43_5$.

</details>

**2. Into base 2.** Write 45 in base 2. [Load task](?mode=stellen&sb=2&sn=45&_hide=1)

<details><summary>Show solution</summary>

$45 = 32 + 8 + 4 + 1 = 101101_2$.

</details>

**3. Division with remainder.** Write 100 in base 8. [Load task](?mode=umrechnen&uw=div&ub=8&un=100&_hide=1)

<details><summary>Show solution</summary>

$100 : 8 = 12$ remainder 4, $12 : 8 = 1$ remainder 4, $1 : 8 = 0$ remainder 1. So $100 = 144_8$.

</details>

**4. Reading.** Which number is $110_3$? [Load task](?mode=ueben&qn=2&_hide=1)

<details><summary>Show solution</summary>

$1 \cdot 9 + 1 \cdot 3 + 0 \cdot 1 = 12$.

</details>

**5. Roman.** Write 1999 in Roman numerals. [Load task](?mode=roemisch&ra=bauen&rn=1999&_hide=1)

<details><summary>Show solution</summary>

MCMXCIX, that is $1000 + 900 + 90 + 9$.

</details>

**6. Egyptian.** How many signs do you need for 2305? [Load task](?mode=alt&av=aeg&an=2305&_hide=1)

<details><summary>Show solution</summary>

2 lotus flowers, 3 ropes and 5 strokes: $2 + 3 + 5 = 10$ signs. No sign is needed for the missing tens.

</details>

**7. Babylonian.** How is 125 written in sixties? [Load task](?mode=alt&av=bab&bz=125&_hide=1)

<details><summary>Show solution</summary>

$125 = 2 \cdot 60 + 5$, so 2 unit wedges on the left and 5 unit wedges on the right.

</details>

**8. Time.** How many seconds are 1 h 12 min 30 s? [Load task](?mode=alt&av=zeit&th=1&tm=12&ts=30&_hide=1)

<details><summary>Show solution</summary>

$1 \cdot 3600 + 12 \cdot 60 + 30 = 4350$ seconds.

</details>

**9. Comparing.** Which way of writing 1988 needs the most signs: Roman, Egyptian, Babylonian or Maya? [Load task](?mode=vergleich&vn=1988&vb=2&_hide=1)

<details><summary>Show solution</summary>

Egyptian with $1 + 9 + 8 + 8 = 26$ signs. Roman (MCMLXXXVIII) needs 11, Babylonian 14, Maya 15.

</details>

**10. Unknown base.** In a system the number 24 is written 30. What is its base? [Load task](?mode=ueben&qn=10&_hide=1)

<details><summary>Show solution</summary>

$3 \cdot b + 0 = 24$, so $b = 8$.

</details>

## Ideas for lessons

- Let pupils group matchsticks or beans, first in tens, then in fives and twos.
- Match cards showing one number in different ways of writing.
- Look for years on buildings in the neighbourhood and read them.
