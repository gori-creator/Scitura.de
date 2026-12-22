---
description: "Diffie-Hellman key exchange: paint mixing picture, calculating with remainders, generators, attack by trying out, man in the middle, practice tasks."
---

## What is it about?

Alice and Bob want to talk in encrypted form. For this they need a shared **key**. But the line between them is bugged: **Eve** reads everything. Meeting each other is not possible.

The solution by Whitfield Diffie and Martin Hellman (1976) sounds impossible at first: Alice and Bob exchange numbers openly, and in the end both have the same key. The key itself **never** goes over the line.

| Term | Meaning |
|---|---|
| **prime p** | the modulus used for calculating; public |
| **base g** | a number between 1 and p; public |
| **secret numbers a and b** | one for Alice and one for Bob; stay secret |
| **A and B** | the numbers sent openly |
| **key K** | the shared secret that both calculate themselves |
| **generator** | a g whose powers reach all remainders from 1 to p − 1 |
| **man in the middle** | someone who catches the numbers and puts in their own |

## Mixing paint

Imagine cans of paint. The **common colour** is openly visible, everyone knows it. Alice and Bob each pick a **secret colour**.

1. Each side mixes one part of common colour with one part of its secret colour.
2. Both mixtures are exchanged openly.
3. Each side pours its own secret colour into the other side’s mixture.

In the end both have the recipe **1 part common, 1 part Alice, 1 part Bob**, so the same colour. Eve only knows the common colour and the two mixtures. If she pours the mixtures together she gets **two** parts of common colour: a different colour. [Mix paint](?mode=farben&st=1&fc=orange&fa=pink&fb=blau) or [watch Eve’s try](?mode=farben&st=6&fc=tuerkis&fa=lila&fb=orange)

**Limits of the picture.** Real paint could be examined with measuring instruments. Also, the maths does not mix, it **raises to a power**. The picture only shows the sequence: exchange openly, and the shared thing still appears on each side by itself.

## The calculation with remainders

**a mod p** means the remainder left when a is divided by p. Example: 40 mod 23 = 17.

Alice and Bob openly agree on p = 23 and g = 5. Alice picks a = 6, Bob picks b = 15.

| Step | Alice | Bob |
|---|---|---|
| number to send | A = 5⁶ mod 23 = **8** | B = 5¹⁵ mod 23 = **19** |
| exchange | sends 8, receives 19 | sends 19, receives 8 |
| key | K = 19⁶ mod 23 = **2** | K = 8¹⁵ mod 23 = **2** |

[Calculate step by step](?mode=rechnen&p=23&g=5&a=6&b=15&st=1&pn=A)

**Why are both equal?** Alice calculates (g^b)^a, Bob calculates (g^a)^b. Both are g^(a·b), all modulo p:

$$K = B^a = (g^b)^a = g^{ab} = (g^a)^b = A^b \pmod p$$

**Wrong idea: A · B is the key.** The product is g^(a+b), not g^(a·b). In the example 8 · 19 mod 23 = 14, but the key is 2.

### Fast exponentiation

Multiplying by 5 fifteen times is tedious. The binary form is faster: 15 is 1111. Start with the base and go bit by bit: **square**, and for a 1 additionally **multiply by the base**. Take the remainder right after each calculation.

For 5¹⁵ mod 23 this is 3 squarings and 3 multiplications instead of 14 multiplications. For exponents with 600 digits this makes the difference between possible and impossible. [Look at the side calculation](?mode=rechnen&p=23&g=5&a=6&b=15&st=6&pn=B)

## The clock: powers of g

Imagine a clock with p hours. The powers g, g², g³, … jump on it from number to number. Eventually you land on 1 again. The number of different numbers visited until then is called the **order** of g.

- **g = 5, p = 23:** the order is 22. All numbers from 1 to 22 are reached. 5 is a **generator**. [Watch](?mode=kreis&p=23&g=5&st=99)
- **g = 2, p = 23:** the order is only 11. Half of the numbers stay empty. [Watch](?mode=kreis&p=23&g=2&st=99)

**Not every g is equally good.** If g reaches only a few numbers, Eve has little to try. Real methods choose g so that the set of reached numbers is very large.

**Why is going back hard?** Going from x to g^x mod p is quick. In the other direction, from the number to the exponent, there is no simple formula: the values jump without a visible order. This problem is called the **discrete logarithm**.

## The attack by trying out

Eve knows p, g, A and B. She tries x = 1, 2, 3, … until g^x mod p = A. Then the key is K = B^x mod p.

| p | tries (order of magnitude) |
|---|---|
| 23 | a few |
| 10,007 | thousands |
| 1,000,003 | hundreds of thousands |

The number of tries grows roughly with p. [Attack with p = 23](?mode=angriff&p=23&g=5&a=6&b=15&ap=eigen&st=1) or [with p = 10007](?mode=angriff&ap=10007&st=12)

Real applications use p with at least **2048 bits**, more than 600 digits. There are faster methods than trying out, but for well chosen numbers of this size none is fast enough so far. A large quantum computer could solve the problem (Shor’s method). There is none large enough yet.

## The man in the middle

Diffie-Hellman protects against **listening**, but not against someone who **interferes**. **Mallory** sits on the line. She catches Alice’s number and sends Bob her own. She does the same in the other direction.

Alice now has a key with Mallory, Bob another one with Mallory. Both think they are talking to each other. Mallory opens every message, reads or changes it and encrypts it again for the other side. [Mallory without a check](?mode=mitm&p=23&g=5&a=6&b=15&c=13&d=3&ck=ohne&st=1)

**Remedy: check authenticity.**

- Alice and Bob **compare their numbers** over a way Mallory cannot fake, for example on the phone with a known voice. [Comparing on the phone](?mode=mitm&p=23&g=5&a=6&b=15&c=13&d=3&ck=mit&st=6)
- On the internet the numbers are **digitally signed**. A **certificate** says whose signing key it is. How hash values and signatures work is shown by the simulation `hashwert-signatur` once it is available.

**Also important:** Diffie-Hellman does **not encrypt messages**. It only agrees on the key. Encrypting happens afterwards with a symmetric method.

## Try it out

1. [Mix paint](?mode=farben&st=1&fc=orange&fa=pink&fb=blau): before each step say which cans Eve can see.
2. [Calculation with p = 97](?mode=rechnen&p=97&g=5&a=58&b=73&st=1&pn=A): work out A yourself before you click on.
3. [Clock with p = 7](?mode=kreis&p=7&g=3&st=6): is 3 a generator? And 2?
4. [Clock with p = 23](?mode=kreis&p=23&g=5&st=1): guess after how many jumps 1 appears again.
5. [Attack](?mode=angriff&p=23&g=5&a=6&b=15&ap=eigen&st=1): how many tries does Eve need?
6. [Man in the middle](?mode=mitm&p=23&g=5&a=6&b=15&c=13&d=3&ck=ohne&st=1): who has which key at the end?
7. [Practice: 12 kinds of tasks](?mode=ueben&qn=1): six at basic level, six at higher level.

## Tasks

**Task 1.** p = 13, g = 2. Alice picks a = 5, Bob b = 7. Calculate A, B and the key K from both sides.

<details><summary>Show solution</summary>

A = 2⁵ mod 13 = 32 mod 13 = 6. B = 2⁷ mod 13 = 128 mod 13 = 11. Alice: K = 11⁵ mod 13 = 7. Bob: K = 6⁷ mod 13 = 7. Both have 7.

</details>

[Task 1 in the simulation](?mode=rechnen&p=13&g=2&a=5&b=7&st=6&pn=KA&_hide=1)

**Task 2.** Calculate 5¹⁵ mod 23 by squaring and multiplying. How many operations are needed?

<details><summary>Show solution</summary>

15 = 1111. Start: 5. Square: 2, times 5: 10. Square: 8, times 5: 17. Square: 13, times 5: 19. So 19, with 3 squarings and 3 multiplications.

</details>

[Task 2 in the simulation](?mode=rechnen&p=23&g=5&a=6&b=15&st=6&pn=B&_hide=1)

**Task 3.** What order does 3 have modulo 7, and 2?

<details><summary>Show solution</summary>

3, 2, 6, 4, 5, 1: order 6, so 3 is a generator. 2, 4, 1: order 3, so 2 is not.

</details>

[Task 3 in the simulation](?mode=kreis&p=7&g=2&st=99&_hide=1)

**Task 4.** Eve sees p = 23, g = 5, A = 8. Find a by trying out.

<details><summary>Show solution</summary>

5, 2, 10, 4, 20, 8: 8 appears at the sixth try. So a = 6.

</details>

[Task 4 in the simulation](?mode=angriff&p=23&g=5&a=6&b=15&ap=eigen&st=1&_hide=1)

**Task 5.** Mallory has c = 13 and d = 3 (p = 23, g = 5, a = 6, b = 15). Which keys appear?

<details><summary>Show solution</summary>

Mallory sends Alice 5¹³ mod 23 = 21 and Bob 5³ mod 23 = 10. Alice calculates 21⁶ mod 23 = 18, Bob 10¹⁵ mod 23 = 5. The keys differ; Mallory knows both.

</details>

[Task 5 in the simulation](?mode=mitm&p=23&g=5&a=6&b=15&c=13&d=3&ck=ohne&st=6&_hide=1)

**Task 6.** Give a reason: why does a much larger prime not help against the man in the middle?

<details><summary>Show solution</summary>

Mallory does not have to break anything. She takes part in the calculation as a partner. What is needed is proof of who sent a number, for example a signature.

</details>

**Task 7.** True or false: “Whoever listens to the whole line has the key.”

<details><summary>Show solution</summary>

False. The line carries p, g, A and B. The key only arises with a or b, and these are not sent. With small numbers you can, however, try them all.

</details>

## For teachers

**Plan for a double lesson**

| Phase | Content | View |
|---|---|---|
| Start | problem: bugged line; collect ideas | Mixing paint, steps 1 and 2 |
| Work 1 | exchange with paint, limits of the picture | “Mixing paint” |
| Work 2 | calculating with remainders, fast exponentiation | “Calculation modulo” |
| Deepening | generators and discrete logarithm | “Clock”, “Attack” |
| Application | man in the middle and remedy | “Man in the middle” |
| Consolidation | tasks | “Practice” |

**Typical misconceptions** that the simulation refutes on purpose:

- “The key is sent.” The public column only shows p, g, A and B.
- “Diffie-Hellman encrypts the message.” Only a key is produced.
- “Whoever reads along knows the key.” Eve’s paint try and the missing secret numbers.
- “A times B is the key.” The calculation crosses out A · B.
- “Every g is equally good.” Compare g = 5 and g = 2 on the clock.
- “Diffie-Hellman also protects against active attackers.” Mallory reads and changes.

**Without computers:** three students play Alice, Bob and Eve with water colours or number cards (p = 13). A fourth person then takes the role of Mallory.

**Differentiation:** tasks 1 to 6 of the practice view are basic level, 7 to 12 higher level. The clock and the side calculation help. The links carry the settings and can be handed out directly.

**Limits of the simulation:** all numbers are tiny and can be broken at once (learning model, not secure). Real methods additionally check the numbers, often use elliptic curves and sign the exchange.
