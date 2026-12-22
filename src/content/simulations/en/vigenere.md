---
description: "Vigenère cipher with a keyword, the Vigenère square, letter frequencies compared with Caesar, the Kasiski test, column analysis, the index of coincidence and practice tasks."
---

## What is it about?

With Caesar every letter is shifted by the **same** number. So the key can be found by trying all keys or by looking at letter frequencies. The idea of the **Vigenère cipher** is: shift every letter by a **different** number. A **keyword**, written again and again above the text, says which number.

| Term | Meaning | Example |
|---|---|---|
| **plaintext** | the readable message | ATTACK AT DAWN |
| **keyword** | the secret word | LEMON |
| **ciphertext** | the encrypted message | LXFOPV EF RNHR |
| **polyalphabetic** | several cipher alphabets take turns | one per key letter |

| Key | L | E | M | O | N | L | E | M | O | N | L | E |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Plaintext | A | T | T | A | C | K | A | T | D | A | W | N |
| Ciphertext | L | X | F | O | P | V | E | F | R | N | H | R |

[Load this example](?mode=text&kw=LEMON&t=ATTACK%20AT%20DAWN)

## Rules of this simulation

- Letters get numbers: **A = 0**, B = 1, … Z = 25.
- **Encrypt:** (number of the plaintext letter + number of the key letter) mod 26.
- **Decrypt:** (number of the cipher letter − number of the key letter) mod 26.
- **Spaces and punctuation use no key letter.** Digits stay as they are.
- German umlauts are written out first (Ä → AE, Ö → OE, Ü → UE, ß → SS); other accents are dropped.
- The keyword has at most 12 letters.

Example: E is number 4, Z is number 25. 4 + 25 = 29, 29 − 26 = 3, which is D.

## The Vigenère square

The square has 26 rows, each a Caesar alphabet. To encrypt, take the row of the key letter and the column of the plaintext letter. To decrypt, find the cipher letter in the key row and read the column header. [Row Z, column E](?mode=quadrat&sb=Z&bu=E) · [Read backwards](?mode=quadrat&sb=M&bu=H&di=ent)

## Alberti’s disc

Around 1467 Leon Battista Alberti described a rotating disc whose position is changed while encrypting. His disc had a mixed alphabet; the simulation shows the simple version.

## History

A method with a repeated keyword was described by **Giovan Battista Bellaso in 1553**. It was later attributed to **Blaise de Vigenère**, who published a different, stronger variant in 1586. It was long called the “indecipherable cipher”. **Charles Babbage** solved Vigenère texts around 1854 but did not publish his method. **Friedrich Kasiski** described the test that bears his name in 1863. In the 1920s **William Friedman** introduced the index of coincidence.

## Why frequencies do not help at once

With Caesar the letter E always becomes the same letter; the bars only move. With Vigenère E becomes different letters in different places, so the bars get flatter. [One letter](?mode=haeufig&kw=D&tx=1), [three letters](?mode=haeufig&kw=ROT&tx=1), [seven letters](?mode=haeufig&kw=ZITRONE&tx=4). And equal cipher letters need not stand for equal plaintext letters: [see the marking](?mode=text&kw=BAU&t=A%20SMALL%20MOUSE%20IN%20THE%20HOUSE&hi=1).

## The Kasiski test

If the same sequence occurs twice in the plaintext and both times starts at the same place of the keyword, the same sequence appears in the ciphertext. Then the **distance** is a multiple of the key length.

1. [Find repeats](?mode=kasiski&tx=1&ks=1) of at least three letters.
2. [Measure distances](?mode=kasiski&tx=2&ks=2) from start to start.
3. [Count divisors](?mode=kasiski&tx=4&ks=3): which number divides many distances?
4. [Split into columns](?mode=kasiski&tx=1&ks=4): every k-th letter belongs to the same key letter.
5. [Break each column like Caesar](?mode=kasiski&tx=3&ks=5).

Some repeats are **chance**, so the greatest common divisor of all distances is often 1. The simulation counts, for each length k, the share of distances divisible by k; by chance it would be about 1/k. The length that exceeds this the most wins (long sequences count more). This is a rule of this simulation, not a fixed law. The largest distance is not the key length.

The test fails for short texts or very long keys: [text too short](?mode=kasiski&src=eigen&ot=Tonight%20at%20eight%20at%20the%20tower&kw=LEMON&ks=1).

## Going deeper: index of coincidence

It is the probability that two letters drawn at random from a text are equal:

$$I = \frac{\sum n_i (n_i - 1)}{N (N - 1)}$$

English is about $0.066$, German about $0.076$, perfectly even letters $1/26 \approx 0.038$. With the right number of columns every column is a Caesar text and the value goes up again.

## Weak keys

AAAA shifts by 0; ABABAB works like AB; short words give few alphabets. A key that is as long as the message, random and used only once (one-time pad) cannot be broken, but it is inconvenient.

**Privacy:** your own text and keyword are **readable in a shared link**. Do not enter private data.

## How to use the simulation

- **Encrypt:** enter a keyword and a text, then follow it with “Next letter” or press play. “Mark equal cipher letters” shows the trap with equal letters.
- **Vigenère square:** tap a field or choose row and column with the arrows. On a phone only the detail around the crossing is shown.
- **Frequencies:** tap a letter below the bars and try “Longer key”.
- **Kasiski test:** go through the five steps. You can choose the length and the shift of a column yourself.
- **Practice:** 12 kinds of tasks on two levels.

## Try it out

1. [Textbook example](?mode=text&kw=LEMON&t=ATTACK%20AT%20DAWN): which key letter belongs to the second A?
2. [Back to plaintext](?mode=text&kw=LEMON&t=LXFOPV%20EF%20RNHR&di=ent): decrypt yourself and compare.
3. [Square](?mode=quadrat&sb=K&bu=S): what is at the crossing?
4. [Frequencies with ROT](?mode=haeufig&kw=ROT&tx=1&bu=N): how many letters does N become?
5. [Wrong length](?mode=kasiski&tx=3&ks=4&kn=5): how can you tell that 5 is wrong?
6. [Your own text](?mode=kasiski&src=eigen&kw=GARDEN&ks=1): write at least 200 letters and find out whether the test works.

## Unplugged: Vigenère on paper

**Material:** squared paper and a pencil. Each group writes one row of the square. Pairs choose a keyword and encrypt two sentences. Another pair looks for repeats and measures the distances with a ruler. Compare: from which text length does it work?

## Tasks

**1.** Encrypt HUND with the keyword AB. [Check](?mode=text&kw=AB&t=HUND&_hide=1)

<details><summary>Solution</summary>

H→H, U→V, N→N, D→E: **HVNE**.

</details>

**2.** Read the cipher letter for key letter M and plaintext letter H. [Check](?mode=quadrat&sb=M&bu=H&_hide=1)

<details><summary>Solution</summary>

12 + 7 = 19, that is **T**.

</details>

**3.** Encrypt BANANE with the keyword ABC. What happens to the two N? [Check](?mode=text&kw=ABC&t=BANANE&hi=1&_hide=1)

<details><summary>Solution</summary>

**BBPAOG**: the two N become P and O.

</details>

**4.** How many alphabets act with the keyword CODECODE? [Check](?mode=text&kw=CODECODE&t=HELLO&_hide=1)

<details><summary>Solution</summary>

**4**, because it is CODE twice.

</details>

**5.** The key has 5 letters. In which column is letter number 23? [Show columns](?mode=kasiski&tx=2&ks=4&_hide=1)

<details><summary>Solution</summary>

(23 − 1) mod 5 = 2, plus 1: **column 3**.

</details>

**6.** In one column R is the most frequent letter. Which key letter is likely? [Check in the square](?mode=quadrat&sb=N&bu=E&_hide=1)

<details><summary>Solution</summary>

If R stands for E, the shift is 17 − 4 = 13, key letter **N**.

</details>

**7.** “A 6-letter keyword is always better than a 5-letter one.” Judge. [Counterexample](?mode=haeufig&kw=ABABAB&tx=3&_hide=1)

<details><summary>Solution</summary>

No: ABABAB works like AB with only two alphabets.

</details>

## For teachers

| Phase | Content | Material |
|---|---|---|
| Start | Why is Caesar weak? | “Frequencies” |
| Work 1 | Encrypt with keyword and square | “Encrypt”, “Vigenère square”, tasks 1 to 4 |
| Work 2 | Repeats and distances | Kasiski steps 1 to 3 |
| Deeper | Columns and index of coincidence | steps 4 and 5, tasks 5 and 6 |
| Wrap-up | Judge the method | task 7, “Practice” |

**Typical misconceptions:** equal cipher letters mean equal plaintext letters (no); Vigenère is unbreakable (no); the largest distance is the key length (no); every repeat counts (no, some are chance); AAAA encrypts (no, A shifts by 0); six letters are always better than five (no, ABABAB works like AB).

Use it after Caesar and frequency analysis. The Kasiski test shows systematic work: guess, check, reject. The sample texts were written for this simulation and repeat words on purpose so the test is clear. Column analysis assumes plaintext in English or German.
