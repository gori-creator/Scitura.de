---
description: "Frequency analysis: count letters, pairs and words, break Caesar and substitution ciphers, limits for short texts, homophones, practice tasks."
---

## What is it about?

Someone shows you an encrypted message and you do not know the key. Often you can still find out what it says. The trick: in every language some letters occur far more often than others. If each letter is just replaced by another one, this distribution stays. It is hidden in the ciphertext under different names.

Counting and comparing this distribution is called **frequency analysis**. It is a tool of **cryptanalysis**, the art of breaking ciphers without the key.

| Term | Meaning |
|---|---|
| **Ciphertext** | the encrypted message |
| **Caesar** | every letter is shifted by the same number |
| **Substitution** | every letter is replaced by exactly one other (monoalphabetic) |
| **Bigram** | a pair of two neighbouring letters |
| **Homophones** | several cipher symbols for the same letter |

Attacks are shown on learning examples only. The protection is clear: real secrets are not protected with classical methods but with modern, checked encryption.

## Counting frequencies

In the view “Count frequencies” every letter has a bar with its share in the text. The short red marks show the usual values of the language. They are **approximate**; other text collections give slightly different numbers. In English E is about 13 %, T about 9 % and A about 8 %. In German E is about 17 % and N about 10 %. Umlauts are replaced before counting.

[Load example: count a text](?mode=zaehlen&tx=1)

You can also count pairs and words. Common English pairs are TH, HE and IN; common words are THE, OF and AND. [Most frequent pairs](?mode=zaehlen&u=p&tx=6) · [Most frequent words](?mode=zaehlen&u=w&tx=5)

If you compare a text with the table of the wrong language, the **distance** grows. The distance is chi-square: for every letter (counted − expected)² ÷ expected, then add everything. The smaller it is, the more the text looks like the language. [Compared with the wrong language](?mode=zaehlen&sp=de&tx=2&vg=1)

## Breaking Caesar without trying

With Caesar all bars are only shifted. Move them with “−1” and “+1” until they match the red marks. Below you see the distance for all 26 shifts. The smallest bar shows the most likely key. [Caesar: shift until it fits](?mode=caesar&rn=1&k=0)

So you need not try all keys. A shortcut: the most frequent cipher letter is probably E. If J leads, the key is 9 − 4 = 5.

## Breaking a substitution

A general substitution has 26! different keys, about 4 · 10²⁶. Nobody tries them all, and yet the method is weak. Proceed like this:

1. Tap the most frequent cipher letter and then E.
2. Look for short words. A frequent three-letter word is often THE or AND.
3. Check whether sensible syllables appear elsewhere.
4. If something does not fit, undo or swap.

The mapping always stays unique: if you enter a plain letter that is already used, the two cipher letters swap. [Break a substitution](?mode=tausch&sn=1) · [The first three letters are already there](?mode=tausch&sn=1&m=auto3)

## Limits of the method

Frequencies are statements about many letters. With short texts chance decides. In the view “Limits” the simulation takes 200 excerpts from the same text and checks how often E alone is the most frequent letter. A tie counts as a miss. [Short text](?mode=grenzen&gs=en&n=20&sd=3) · [Long text](?mode=grenzen&gs=en&n=320&sd=3)

Unusual texts mislead as well. There are even long texts without any E. [Text without E](?mode=grenzen&gs=ohne&n=160&sd=1)

## Countermeasures

To make counting harder you can flatten the distribution. With **homophones** a frequent letter gets many numbers, rare letters only one; 100 numbers from 00 to 99 are shared out according to the frequencies. Each number then appears about equally often. [Homophones](?mode=gegen&gm=homo&tx=1)

Without spaces the short words disappear. That helps a little, but the bars stay the same. [Without spaces](?mode=gegen&gm=leer&tx=4)

Neither gives real security. Pairs of symbols still give something away. The Vigenère cipher, where the shift changes from place to place, is stronger. It can be broken too.

## Try it

- Count a text with “Play” and watch when E takes the lead.
- Sort by frequency and compare the first six letters with the usual values.
- Break the Caesar riddle first with E and then with the distance. Do you get the same key?
- Break the substitution. Which two letters do you know first?
- Find in “Limits” the smallest length with a hit rate above 90 %.

## Tasks

**1.** In the ciphertext P is by far the most frequent letter. You suppose Caesar and P = E. What is the key?

<details><summary>Show solution</summary>

P is number 15, E is number 4. The key is 15 − 4 = 11.

</details>

**2.** A text has 200 letters and E appears 26 times. What percentage is that? Does it fit English?

<details><summary>Show solution</summary>

26 ÷ 200 = 13 %. It fits the usual value of E well.

</details>

**3.** Expected are X 4 times and Y 5 times. Counted are X 8 times and Y 10 times. Compute the distance.

<details><summary>Show solution</summary>

(8 − 4)² ÷ 4 + (10 − 5)² ÷ 5 = 4 + 5 = 9.

</details>

**4.** Break the riddle. [Load the task](?mode=caesar&rn=3&k=0&_hide=1) Which key was used?

<details><summary>Show solution</summary>

Key 2.

</details>

**5.** Why are 26! keys not enough to make a substitution secure?

<details><summary>Show solution</summary>

The frequencies stay. You do not try keys; you work out the letters from counting, pairs and short words.

</details>

**6.** Name two cases in which “most frequent letter = E” fails.

<details><summary>Show solution</summary>

For example very short texts, or unusual wording such as a text without E. With another language and another table the rule can fit worse.

</details>

**7.** Solve the practice tasks, the six basic ones first. [Start practice](?mode=ueben&qn=1)

## Ideas for lessons

- **Unplugged:** each group tallies half a newspaper column and collects the results on the board. The more text, the closer to the usual values.
- **Contest:** two groups encrypt short messages with a substitution. The shorter message is harder to break.
- **Discussion:** why is a secret method alone not security? What does Kerckhoffs’s principle say?
- **For teachers, misconceptions:** “the most frequent letter is always E” (view Limits), “26! keys, so it is secure” and “you must try all keys” (views Caesar and Substitution), “the analysis works on every text” and “all languages have the same frequencies” (views Limits and Count).
- **Limits of the model:** the tables are approximate. Modern methods such as AES cannot be attacked like this. Texts you enter stay in the browser but are readable in a shared link.
