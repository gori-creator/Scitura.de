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

This is how you write the word above the text:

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

“mod 26” means: only the remainder after dividing by 26 counts.

Example: E is number 4, Z is number 25. 4 + 25 = 29, 29 − 26 = 3, which is D.

And back: D (3) minus Z (25) is −22, −22 + 26 = 4. That is E again.

## The Vigenère square

The square has 26 rows. Every row is a Caesar alphabet: row A reads ABC…, row B reads BCD…, row Z reads ZAB….

- **Encrypt:** row = key letter, column = plaintext letter. The cipher letter is where they cross.
- **Decrypt:** find the cipher letter in the key row and read the column header above it.

[Square: row Z, column E](?mode=quadrat&sb=Z&bu=E) · [Read backwards](?mode=quadrat&sb=M&bu=H&di=ent)

On a phone the simulation only shows the detail around the crossing. Use the arrows to move the row and the column.

## Alberti’s disc

Around 1467 Leon Battista Alberti described a rotating disc whose position is changed while encrypting. His disc had a mixed alphabet. The simulation shows the simple version: for each key letter the disc turns to the matching shift.

## History

A method with a repeated keyword was described by **Giovan Battista Bellaso in 1553**. It was later attributed to **Blaise de Vigenère**, who published a different, stronger variant in 1586. It was long called the “indecipherable cipher”. **Charles Babbage** solved Vigenère texts as early as around 1854 but did not publish his method. In 1863 **Friedrich Kasiski** described in a book the test that now bears his name. In the 1920s **William Friedman** introduced the index of coincidence.

## Why frequencies do not help at once

In plaintext E is the most frequent letter. With Caesar, E always becomes the same letter, so the bars only move. With Vigenère, E becomes different letters in different places. The bars get **flatter**.

- [One letter: like Caesar](?mode=haeufig&kw=D&tx=1)
- [Three letters: E becomes three letters](?mode=haeufig&kw=ROT&tx=1)
- [Seven letters: almost flat](?mode=haeufig&kw=ZITRONE&tx=4)

It works the other way round, too: **equal cipher letters do not stand for equal plaintext letters.** [See the marking](?mode=text&kw=BAU&t=A%20SMALL%20MOUSE%20IN%20THE%20HOUSE&hi=1)

## The Kasiski test

**Idea:** suppose the same sequence occurs twice in the plaintext (for example THE) and both times starts at the same place of the keyword. Then the same sequence also appears twice in the ciphertext, and the **distance** is a multiple of the key length.

1. **Find** sequences of at least three letters that occur more than once. [Find repeats](?mode=kasiski&tx=1&ks=1)
2. **Measure distances** from start to start, in letters. [Distances](?mode=kasiski&tx=2&ks=2)
3. **Count divisors:** which number divides many distances? [Divisors](?mode=kasiski&tx=4&ks=3)
4. **Split into columns:** every k-th letter belongs to the same key letter. [Columns](?mode=kasiski&tx=1&ks=4)
5. **Break each column like Caesar.** [Find the key](?mode=kasiski&tx=3&ks=5)

**Chance plays a part.** Some sequences repeat for no reason, and their distance does not fit. That is why the greatest common divisor of **all** distances is often 1. The simulation scores like this: for each length k it counts which share of the distances is divisible by k. By pure chance this would be about 1/k. The length that exceeds this the most wins. Long sequences count more because they are less likely to be chance. This is a rule of this simulation, not a fixed law.

**The largest distance is not the key length.** It is usually a large multiple of it.

**When does the test fail?** When the text is short or the key is very long. [Text too short](?mode=kasiski&src=eigen&ot=Tonight%20at%20eight%20at%20the%20tower&kw=LEMON&ks=1)

## Going deeper: index of coincidence

The index of coincidence is the probability that two letters drawn at random from a text are equal:

$$I = \frac{\sum n_i (n_i - 1)}{N (N - 1)}$$

Here $n_i$ is how often the $i$-th letter occurs and $N$ is the number of all letters. Normal English is about $0.066$ (German about $0.076$), perfectly evenly spread letters give $1/26 \approx 0.038$. If you split the ciphertext into the right number of columns, every column is a Caesar text and the value goes up again to that of the language. Step 4 shows this as a cross-check.

## Weak keys

| Key | Effect |
|---|---|
| AAAA | shifts by 0, the text stays readable |
| ABABAB | works like AB, only two alphabets |
| short word | few alphabets, easy to break |
| word that often occurs in the text | gives hints |

[See AAAA](?mode=text&kw=AAAA&t=THIS%20IS%20NOT%20SECRET) · [See ABABAB](?mode=haeufig&kw=ABABAB&tx=3)

A key that is **as long as the text**, **random** and **used only once** (one-time pad) cannot be broken. But it is inconvenient.

**Privacy:** your own text is **readable in a shared link**, and so is the keyword. Do not enter anything private. Vigenère does not protect real secrets today.

## How to use the simulation

- **Encrypt:** enter a keyword and a text, then follow it with “Next letter” or press play. “Mark equal cipher letters” shows the trap with equal letters.
- **Vigenère square:** tap a field or choose row and column with the arrows.
- **Frequencies:** tap a letter below the bars and try “Longer key”.
- **Kasiski test:** go through the five steps. You can choose the length and the shift yourself.
- **Practice:** 12 kinds of tasks on two levels.

## Try it out

1. [Textbook example](?mode=text&kw=LEMON&t=ATTACK%20AT%20DAWN): which key letter belongs to the second A?
2. [Back to plaintext](?mode=text&kw=LEMON&t=LXFOPV%20EF%20RNHR&di=ent): decrypt it yourself and compare.
3. [Square](?mode=quadrat&sb=K&bu=S): what is at the crossing?
4. [Frequencies with ROT](?mode=haeufig&kw=ROT&tx=1&bu=N): into how many letters is N turned?
5. [Wrong length](?mode=kasiski&tx=3&ks=4&kn=5): how can you tell that 5 is wrong?
6. [Your own text](?mode=kasiski&src=eigen&kw=GARDEN&ks=1): write at least 200 letters and find out whether the test works.

## Tasks

**Basic level**

**1. Encrypt.** Encrypt HOME with the keyword AB. [Check](?mode=text&kw=AB&t=HOME&_hide=1)

<details>
<summary>Solution</summary>

H + A → H, O + B → P, M + A → M, E + B → F. The ciphertext is **HPMF**.

</details>

**2. Decrypt.** The ciphertext KFXV was made with the keyword ROT. [Check](?mode=text&di=ent&kw=ROT&t=KFXV&_hide=1)

<details>
<summary>Solution</summary>

K − R → T, F − O → R, X − T → E, V − R → E. The plaintext is **TREE**.

</details>

**3. Square.** Read the cipher letter for key letter M and plaintext letter H. [Check](?mode=quadrat&sb=M&bu=H&_hide=1)

<details>
<summary>Solution</summary>

M is number 12, H is number 7. 12 + 7 = 19, that is **T**.

</details>

**4. Period.** How many different alphabets act with the keyword CODECODE? [Check](?mode=text&kw=CODECODE&t=HELLO&_hide=1)

<details>
<summary>Solution</summary>

CODECODE is CODE twice. **4** alphabets act, not 8.

</details>

**5. Equal letters.** The text BANANA is encrypted with the key ABC. Give the ciphertext. What happens to the two N? [Check](?mode=text&kw=ABC&t=BANANA&hi=1&_hide=1)

<details>
<summary>Solution</summary>

B→B, A→B, N→P, A→A, N→O, A→C: **BBPAOC**. The two N become P and O: equal plaintext letters are encrypted differently. And the two B stand for B and for A.

</details>

**Higher level**

**6. Key length.** The distances between the repeats are 24, 36, 60 and 17. Which length is plausible? [See the divisors in the simulation](?mode=kasiski&tx=3&ks=3&_hide=1)

<details>
<summary>Solution</summary>

24, 36 and 60 have the greatest common divisor **12** and also the divisors 2, 3, 4 and 6. 17 fits none of them: probably chance. Length 12 is possible, but 6 and 4 also divide the three distances. You test the candidates with the columns.

</details>

**7. Column.** The key has 5 letters. In which column is the 23rd letter? [See the columns in the simulation](?mode=kasiski&tx=2&ks=4&_hide=1)

<details>
<summary>Solution</summary>

(23 − 1) mod 5 = 2. Add 1: **column 3**.

</details>

**8. Column analysis.** In one column R is the most frequent letter. Which key letter probably belongs to it? [Try it in the square](?mode=quadrat&sb=A&bu=E)

<details>
<summary>Solution</summary>

If R stands for E, the shift is 17 − 4 = 13. The key letter is **N**. This is an assumption: with short columns it can be wrong.

</details>

**9. Strength.** How many keywords with 5 letters are there? [Practise a similar task](?mode=ueben&qn=12&_hide=1)

<details>
<summary>Solution</summary>

26⁵ = **11,881,376**. Still, the Kasiski test finds the key without trying them all.

</details>

**10. Argue.** Someone says: “A keyword with 6 letters is always better than one with 5.” [Counterexample](?mode=haeufig&kw=ABABAB&tx=3&_hide=1)

<details>
<summary>Solution</summary>

Not always. ABABAB has 6 letters but works like AB with only 2 alphabets. A key of 5 different letters is stronger. What matters is how many alphabets really act.

</details>

## Unplugged: Vigenère on paper

**Material:** squared paper and a pencil.

1. Write the square together: each group writes one row.
2. Pairs choose a keyword and encrypt two sentences.
3. A third pair looks for repeats and measures the distances with a ruler.
4. Compare: from which text length does it work?

## For teachers

**Use:** after Caesar and frequency analysis. The Kasiski test is a good example of systematic work: guess, check, reject.

**Lesson plan:**

| Phase | Content | Material |
|---|---|---|
| Start | Why is Caesar weak? | “Frequencies” |
| Work 1 | Encrypt with keyword and square | “Encrypt”, “Vigenère square”, tasks 1 to 4 |
| Work 2 | Repeats and distances | “Kasiski test”, steps 1 to 3 |
| Deeper | Columns and index of coincidence | steps 4 and 5, tasks 6 to 9 |
| Wrap-up | Judge the method | task 10, “Practice” |

**Typical misconceptions:**

| Misconception | What is right | Disproved in |
|---|---|---|
| “Equal cipher letters mean equal plaintext letters.” | They can come from different letters. | [Marking](?mode=text&kw=BAU&t=A%20SMALL%20MOUSE%20IN%20THE%20HOUSE&hi=1) |
| “Vigenère is unbreakable.” | Kasiski and column analysis find the key. | [Breaking](?mode=kasiski&tx=3&ks=5) |
| “The largest distance is the key length.” | The common divisors count. | [Distances](?mode=kasiski&tx=2&ks=2) |
| “Every repeat counts.” | Some are chance. | [Divisors](?mode=kasiski&tx=4&ks=3) |
| “AAAA encrypts, too.” | A shifts by 0. | [AAAA](?mode=text&kw=AAAA&t=THIS%20IS%20NOT%20SECRET) |
| “6 letters are always better than 5.” | ABABAB works like AB. | [ABABAB](?mode=haeufig&kw=ABABAB&tx=3) |

**Limits:** column analysis assumes plaintext in German or English. The frequency values are averages. The sample texts were written for this simulation and repeat words on purpose so that the test is clear. With arbitrary texts it can be ambiguous.

**Differentiation:** tasks 1 to 5 are basic level, 6 to 10 higher level. Stronger groups make the keyword longer and observe from which point the test fails.
