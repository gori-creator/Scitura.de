---
description: "Pack text with Huffman: count characters, build a code tree, read bits without separators, compare with a fixed length and meet LZW."
---

## Short codes for frequent characters

A computer stores every character as a sequence of bits. A **bit** is a 0 or a 1. Often every character gets the same number of bits. That is simple, but wasteful: some characters occur very often, others almost never.

The idea: **frequent characters get short codes, rare characters get long codes.** This is exactly what Huffman coding does. Morse code follows the idea too: the frequent E is just a dot.

For the text ABRAKADABRA a fixed code length needs 33 bits. With Huffman it is 23 bits, and nothing is lost. Writing data more briefly is called **compressing** or **packing**.

[Text as bits: ASCII and Unicode](../character-encoding/) shows how characters become bits. You meet another packing method under [Compression with run-length encoding](../run-length-encoding/). [Binary search trees](../../data-structures-algorithms/binary-search-trees/) work with trees as well.

[Build the tree yourself](?mode=baum&tx=ABRAKADABRA) · [Read bits](?mode=code&tx=ABRAKADABRA&cc=huffman&ce=0&cs=0) · [Comparison](?mode=vergleich&vp=halb&v1=16&v2=8&v3=4&v4=2&v5=1&v6=1) · [LZW](?mode=lzw&lx=BLABLABLABLABLA&ls=0) · [Practice](?mode=ueben&qn=1)

## The five views

- **Build the tree:** Enter your “Text (A to Z)”. Tap two trees one after the other to join them. “Next step” does one step, “All steps” finishes the tree, “Start again” begins anew.
- **Encode and decode:** Under “Code” choose **Huffman**, **fixed length** or **too short**. “Next bit” reads one bit. With “This bit flips (0: none)” you can build in an error.
- **Comparison:** Choose a “Distribution” or set “Count A” to “Count F” yourself. You see codes and bits per character.
- **LZW:** A second method. “Next step” outputs a number and lets the dictionary grow.
- **Practice:** Twelve kinds of task on two levels. Tap an answer or enter it under “Your answer”, then “Check”. “Next task” moves on.

A text may have at most 24 characters and 12 different characters. Spaces count and are shown as ␣.

## Building the tree

A **tree** consists of nodes connected by branches. At the very top is the **root**. A node without branches going down is called a **leaf**. Here every leaf carries a character and its count.

This is how it works:

1. Count how often every character occurs. At the start every character is a small tree of its own. Sort them from small to large.
2. Join the **two trees with the smallest numbers**. The one further in front goes to the left. The new node gets the sum.
3. Put the new tree back in its place, behind trees of the same size.
4. Repeat until only one tree is left.

In ABRAKADABRA we have A = 5, B = 2, R = 2, D = 1, K = 1. The new nodes are 2, 4, 6 and 11.

**Reading off the codes:** Go from the root to the leaf. Left means **0**, right means **1**.

| Character | Count | Code | Bits altogether |
|---|---|---|---|
| A | 5 | 0 | 5 |
| B | 2 | 110 | 6 |
| R | 2 | 111 | 6 |
| D | 1 | 100 | 3 |
| K | 1 | 101 | 3 |

Altogether that is **23 bits**. A **fixed length** gives every character the same number of bits. With 5 characters that is 3 bits, because 2 bits only give 4 patterns. That makes 11 · 3 = 33 bits. [The finished tree](?mode=baum&tx=ABRAKADABRA&bm=*)

**Calculation trick:** Add the numbers in all new nodes: 2 + 4 + 6 + 11 = 23. That is exactly the number of bits.

The **average code length** tells you how many bits a character needs on average: 23 : 11 is about **2.09 bits**.

**Ties:** If several trees have the same number, you may choose. In ABRAKADABRA you can, after the first step, also join B with the node made of D and K. Then the codes are A = 0, R = 10, B = 110, D = 1110, K = 1111. The codes look different and even have different lengths, but it is **23 bits** again. [The other tree](?mode=baum&tx=ABRAKADABRA&bm=23154607)

Huffman does not always save much. For MISSISSIPPI it is 21 instead of 22 bits, for ABCDABCD nothing at all. [MISSISSIPPI](?mode=baum&tx=MISSISSIPPI&bm=*) · [ABCDABCD](?mode=baum&tx=ABCDABCD&bm=*)

## Encoding and decoding

**Encoding** here means: replace every character by its code and put everything together. ABRAKADABRA becomes **01101110101010001101110**. There is no gap in between.

**Decoding** means getting the text back. Start at the root and go left or right bit by bit. At a leaf the character is complete. Then you start again at the root. [Read bit by bit](?mode=code&tx=ABRAKADABRA&cc=huffman&ce=0&cs=0)

This works because the code is **prefix-free**: no code is the beginning of another. This is also called the Fano condition. In the tree the characters sit only at the leaves. So you never pass one character on the way to another.

**Too short** does not work well. With the codes 0, 1, 00, 01 and 10 it is only 15 bits. But 0 is the beginning of 00 and 01. **987 texts** fit this bit sequence. Nobody knows which one was meant. [Codes that are too short](?mode=code&tx=ABRAKADABRA&cc=kurz)

Morse code is not prefix-free either: one dot is E, two dots are I. That is why Morse needs pauses.

**A bit flips:** If the 5th bit of ABRAKADABRA flips, ABABKADABRA is read. Two places are wrong, after that it is right again. [Bit 5 flips](?mode=code&tx=ABRAKADABRA&cc=huffman&ce=5&cs=999) Sometimes the boundaries between the characters shift. With a fixed length the boundaries always stay in place. [The same text with a fixed length](?mode=code&tx=ABRAKADABRA&cc=fest&ce=0&cs=0)

## Comparison

Here you only set how often the characters A to F occur. Bits per character are compared.

| Distribution | Counts | fixed length | Huffman | lower bound |
|---|---|---|---|---|
| always half | 16, 8, 4, 2, 1, 1 | 3 | 1.94 | 1.94 |
| one character very often | 40, 2, 2, 2, 1, 1 | 3 | 1.38 | 1.03 |
| four equally often | 10, 10, 10, 10 | 2 | 2 | 2 |
| nearly equal | 12, 11, 10, 9, 8, 7 | 3 | 2.60 | 2.56 |

The more uneven the counts, the more Huffman pays off. [One character very often](?mode=vergleich&vp=schief&v1=40&v2=2&v3=2&v4=2&v5=1&v6=1) · [Nearly equal](?mode=vergleich&vp=leicht&v1=12&v2=11&v3=10&v4=9&v5=8&v6=7)

The **lower bound** is called **entropy**. It is calculated from the frequencies. If you encode every character on its own, you cannot get below it on average.

**Huffman is optimal** among these codes: no code that replaces every character on its own by bits and stays readable needs fewer. Methods that combine several characters can be shorter. LZW is one of them.

## LZW: the dictionary grows along

LZW is named after Lempel, Ziv and Welch. It gives a number not to single characters but to whole pieces.

1. At the start the dictionary holds only the characters that occur, sorted alphabetically.
2. From the current position, find the **longest piece** that is already in the dictionary. Output its number.
3. Enter this piece plus the next character as a new entry.
4. Continue behind the piece.

BLABLABLABLABLA gives 8 numbers: 2, 3, 1, 4, 6, 5, 7, 7. Every number gets the same number of bits, namely as many as the largest one needs. Here it is 3 bits, **24 bits** altogether instead of 30. [LZW step by step](?mode=lzw&lx=BLABLABLABLABLA&ls=0)

Short texts without repetitions get bigger. ZWEIFACH needs 32 instead of 24 bits. [Pack ZWEIFACH](?mode=lzw&lx=ZWEIFACH&ls=999)

The dictionary does not have to be sent. Whoever unpacks builds it up while reading. Both only need to know the entries from the start.

## Limits and going further

Only the bits for the text are counted. In reality the **tree** or the code table has to be sent as well, otherwise nobody can read the bits. For short texts that costs more than you save. The starting entries of LZW are not counted here either.

**ZIP** and **PNG** use Deflate: first repetitions are searched for, then comes Huffman. **GIF** uses LZW. Real programs start there with many more entries than here.

**A special case in LZW:** While unpacking, a number may arrive whose entry is not finished yet. In ABABABAB this happens with 5. Then the rule is: the entry is the previous piece plus its first character, here AB + A = ABA.

### Check it in Python

The program keeps the trees in a list and sorts it again and again. Every tree is a pair of count and codes. When joining, the left side gets a 0 in front and the right side a 1. A text of only one character would be a special case which the program does not handle.

```python
def huffman(text):
    trees = []
    for char in sorted(set(text)):
        trees.append((text.count(char), {char: ""}))
    trees.sort(key=lambda t: t[0])

    bits = 0
    while len(trees) > 1:
        n1, left = trees.pop(0)        # the two smallest
        n2, right = trees.pop(0)
        new = {}
        for c in left:
            new[c] = "0" + left[c]
        for c in right:
            new[c] = "1" + right[c]
        bits += n1 + n2                # calculation trick
        trees.append((n1 + n2, new))
        trees.sort(key=lambda t: t[0])
    return trees[0][1], bits

text = "ABRAKADABRA"
codes, bits = huffman(text)
for char in sorted(codes):
    print(char, codes[char])
print("".join(codes[c] for c in text))
print(bits, "bits")
```

```text
A 0
B 110
D 100
K 101
R 111
01101110101010001101110
23 bits
```

## Common mistakes

| Mistake | What is right |
|---|---|
| “Every character needs the same number of bits.” | Frequent characters may have shorter codes. |
| “Even shorter codes are even better.” | The code must stay unambiguous. |
| “You need gaps between the codes.” | A prefix-free code needs none. |
| “There is only one correct Huffman tree.” | With ties there are several, with the same number of bits. |
| “Huffman always saves.” | With equally frequent characters often little or nothing. |
| Joining the largest numbers first | Always the two smallest. |
| Joining only the leaves | New nodes take their turn too. |
| Forgetting the tree | Without the tree nobody can read the bits. |

## Tasks

Think or calculate first. Then open the link. If the results are covered, tap “Reveal” under “Results”. With ties your codes may look different and still be correct. The number of bits must match, though.

**Basic level**

**1. Predict first.** Which character in ANANAS gets the shortest code? How many bits does the whole word need then? [Go to the task](?mode=baum&tx=ANANAS&_hide=1)

<details><summary>Solution</summary>

**A** gets 1 bit, because it occurs three times. S and N get 2 bits, for example A = 0, S = 10, N = 11. Altogether that is **9 bits** instead of 12.

</details>

**2. Build a tree.** Build the tree for ERDBEERE (German for strawberry). How many bits do you save compared with a fixed length? [Go to the task](?mode=baum&tx=ERDBEERE&_hide=1)

<details><summary>Solution</summary>

The new nodes are 2, 4 and 8, **14 bits** altogether. A fixed length needs 8 · 2 = 16 bits. You save **2 bits**.

</details>

**3. Encode.** Write KAKAO with the codes from the table. How many bits is that? [Go to the task](?mode=code&tx=KAKAO&cc=huffman&_hide=1)

<details><summary>Solution</summary>

With K = 0, O = 10, A = 11 you get **01101110**, that is **8 bits**.

</details>

**4. Predict first.** In the word BANANE the 1st bit flips. What is read? [Go to the task](?mode=code&tx=BANANE&cc=huffman&ce=1&cs=999&_hide=1)

<details><summary>Solution</summary>

**AANANE.** 00 (B) becomes 10 (A). All other characters stay correct.

</details>

**5. Predict first.** Four characters occur equally often. How much does Huffman save compared with a fixed length? [Go to the task](?mode=vergleich&vp=gleich&v1=10&v2=10&v3=10&v4=10&v5=0&v6=0&_hide=1)

<details><summary>Solution</summary>

**Nothing.** Every character gets 2 bits. The fixed length is 2 as well.

</details>

**6. LZW.** Pack BLABLA with LZW. At the start 1 = A, 2 = B, 3 = L. Which numbers do you output? [Go to the task](?mode=lzw&lx=BLABLA&ls=0&_hide=1)

<details><summary>Solution</summary>

**2, 3, 1, 4, 1.** The new dictionary entries are BL = 4, LA = 5, AB = 6 and BLA = 7.

</details>

**Advanced level**

**7. Count the bits.** How many bits does RHABARBERBAR (German for rhubarb bar) need with Huffman? What is the average code length? [Go to the task](?mode=baum&tx=RHABARBERBAR&_hide=1)

<details><summary>Solution</summary>

The new nodes are 2, 5, 7 and 12, **26 bits** altogether instead of 36. On average that is 26 : 12, so about **2.17 bits** per character.

</details>

**8. Codes that are too short.** ABCA is written with A = 0, B = 1, C = 00. How many texts fit the bits? Write them all down. [Go to the task](?mode=code&tx=ABCA&cc=kurz&_hide=1)

<details><summary>Solution</summary>

The bits are 01000. **3 texts** fit: ABCA, ABAC and ABAAA.

</details>

**9. Predict first.** In MISSISSIPPI the 1st bit flips. Is only one character wrong? [Go to the task](?mode=code&tx=MISSISSIPPI&cc=huffman&ce=1&cs=999&_hide=1)

<details><summary>Solution</summary>

**No.** SSSISSISSIPPI is read. The M with 3 bits turns into three S with 1 bit each. After that reading fits again, but everything is shifted by two places. 11 places are wrong.

</details>

**10. Predict first.** One character occurs 40 times, the other five rarely. Does Huffman save more or less than half? [Go to the task](?mode=vergleich&vp=schief&v1=40&v2=2&v3=2&v4=2&v5=1&v6=1&_hide=1)

<details><summary>Solution</summary>

**More than half.** On average it is 1.38 instead of 3 bits, that is 54 % less.

</details>

**11. Average code length.** A occurs 20 times, B, C and D 5 times each. Calculate the average code length by hand. [Go to the task](?mode=vergleich&v1=20&v2=5&v3=5&v4=5&v5=0&v6=0&_hide=1)

<details><summary>Solution</summary>

A gets 1 bit, one character 2 bits and two characters 3 bits: 20 + 10 + 15 + 15 = 60 bits. 60 : 35 is about **1.71 bits** instead of 2.

</details>

**12. Predict first.** Does ABABABAB get smaller or bigger with LZW? At the start 1 = A, 2 = B. [Go to the task](?mode=lzw&lx=ABABABAB&ls=0&_hide=1)

<details><summary>Solution</summary>

**Bigger.** The numbers are 1, 2, 3, 5, 2, 3 bits each, 15 bits altogether. Unpacked it is 8 bits, because 1 bit is enough for two characters. The number 5 is the special case from the further material.

</details>

More tasks with changing numbers: [Start the basic level](?mode=ueben&qn=1) · [Start the advanced level](?mode=ueben&qn=7)

## What is it good for?

Smaller files need less storage and are sent faster. Huffman is one step inside many methods, for example in ZIP, in PNG and usually in JPEG too. It is lossless: after unpacking everything is exactly as before. The idea helps in everyday life as well: what you need often should be quick.

## Unplugged

**Tree on the table:** Choose a short word. Write every character with its count on a slip of paper. Always put the two smallest slips together and write the sum on a new one. Connect them with string until you have a tree. At the end add up all the new slips.

**Secret bit mail:** One group encodes a word with their tree and passes on bits and tree. The other group reads the word. What happens if the tree is missing? What if someone secretly changes one bit?

## For teachers

**Use:** Intended for grades 9 to 13. Building the tree, encoding and the comparison suit grade 9 upwards. Entropy, error propagation and LZW are better suited to upper secondary classes.

**Learning goals:**

1. Count frequencies and build the Huffman tree step by step.
2. Read codes off the tree, encode a text and decode it bit by bit.
3. Explain why a code with words of different lengths must be prefix-free.
4. Calculate the average code length and compare it with a fixed code length.
5. Going further: explain how a dictionary grows along in LZW.

**Lesson plan (draft, 90 minutes):**

1. Opening (10 min): look at Morse code. Why is E so short?
2. Building the tree (25 min): build ABRAKADABRA yourself, tasks 1, 2 and 7.
3. Encoding and decoding (25 min): tasks 3, 4 and 8. Then record the term prefix-free.
4. Comparison (15 min): guess first, then tasks 5, 10 and 11.
5. Wrap-up (15 min): discuss the limits (sending the tree, ZIP, PNG), LZW as further material with task 6.

**Differentiation:** Those with little prior knowledge build trees with four or five characters and use “Next step” to check. Fast groups look for two different correct trees for the same text. They work on tasks 9 and 12 and explain the special case in LZW.

**Typical difficulties:** After the first step, new nodes are not sorted in. Left and right are swapped when reading off codes, or the path is noted from the leaf upwards. With ties a different tree is taken to be wrong. It helps to compare the number of bits instead of the codes. The bits for the tree are forgotten. The average code length is calculated as the mean of the code lengths without the frequencies.
