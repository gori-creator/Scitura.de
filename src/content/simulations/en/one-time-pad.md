---
description: "XOR and the one-time pad: combine bits, encrypt messages with a random key, perfect secrecy, forbidden key reuse, bit flipping, exercises."
---

## What is it about?

Two friends want to write to each other without anyone reading along. Beforehand they exchanged a long series of random bits, one copy each. To encrypt, they combine the message with these random bits, bit by bit. The operation is called **XOR**, the “exclusive or”.

| Term | Meaning |
|---|---|
| **Plaintext** | the readable message |
| **Key** | the secret bit string |
| **Ciphertext** | plaintext XOR key |
| **XOR** ($\oplus$) | gives 1 if the two bits differ |

Used correctly, this method, the **one-time pad**, is provably secure: the ciphertext reveals nothing about the content except its length.

## XOR, the “either or”

| A | B | A $\oplus$ B |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

You know this from home: with **two-way switching** two switches control one lamp. The lamp is lit when the switches differ. [Look at two switches](?mode=xor)

**XOR is not addition.** Adding produces a **carry** into the next bit, XOR does not. Every bit is combined on its own. [Compare XOR and addition](?mode=xor&a=01101101&b=01001011&ad=1)

## XOR twice brings the plaintext back

Combine the ciphertext with the same key once more and the plaintext is back:

$$(p \oplus k) \oplus k = p \oplus (k \oplus k) = p \oplus 0 = p$$

Encrypting and decrypting are therefore the same calculation. Example with the letter A (ASCII 65):

| | bits | decimal |
|---|---|---|
| plaintext A | 0100 0001 | 65 |
| key | 0010 0111 | 39 |
| ciphertext | 0110 0110 | 102 |
| with the key once more | 0100 0001 | 65 |

[Load this letter](?mode=xor&a=01000001&b=00100111)

## The one-time pad

Every character of the message is written as 8 bits (ASCII). The key is a random bit string of **the same length**. [Encrypt a message](?mode=pad&di=ver) and then let the [receiver decrypt it](?mode=pad&di=ent).

The simulation produces the key from a seed. This is **practice randomness**: whoever knows the seed knows the key. Real secrets need true randomness, for example from physical processes or careful dice throwing.

### The four conditions

1. **Truly random:** no word, no book text, no computed randomness.
2. **As long as the message:** a short key that repeats is not enough.
3. **Used only once:** afterwards it is destroyed.
4. **Secret:** only sender and receiver know it.

[Tap the conditions](?mode=sicher&th=bed)

### Why is it secure?

An attacker intercepts the ciphertext. For **every** message of the same length there is exactly one key that leads to this ciphertext:

$$k = c \oplus p$$

A computer trying all keys gets all messages of that length: “COME TODAY” as well as “DO NOT GO!”. None becomes more likely. Unlimited computing power does not help either. [Every message fits](?mode=sicher&ca=2)

The Caesar cipher is different: of 25 keys usually only one gives a sensible text. [Compare with Caesar](?mode=sicher&th=caesar)

One thing stays visible: the **length** of the message.

## What can still go wrong?

### Changing instead of reading

Flipping one bit in the ciphertext flips **exactly the same bit** in the plaintext. The attacker does not need the key. If they know how the message is built, they can turn a 1 into a 9. So encryption alone does not protect against changes. You additionally need a check, such as a signature or an authentication code. [Forge an amount](?mode=pad&di=ent&t=EUR+100&sd=12&fl=37)

### Using the key twice

If two messages are encrypted with the same key, the key drops out when you compare them:

$$c_1 \oplus c_2 = (p_1 \oplus k) \oplus (p_2 \oplus k) = p_1 \oplus p_2$$

With pictures you see both motifs at once. [Pictures with the same key](?mode=bild&m1=herz&m2=haus&sk=1) With a new key only randomness remains. [Pictures with a new key](?mode=bild&m1=herz&m2=haus&sk=0)

With texts you guess a word (a **crib**) and slide it over $c_1 \oplus c_2$. Where something readable appears in the other text, you are probably right. [Slide a word](?mode=wieder)

A key that repeats within one message is the same mistake. This is the idea of the Vigenère cipher. [Repeating key](?mode=wieder&art=wdh&au=1&sd=3)

## So why not use it everywhere?

The key has to reach the receiver **safely** beforehand, and it is as large as all messages together. A film of 4 GB needs 4 GB of key. Whoever can deliver that safely could often deliver the message itself. In everyday life we therefore use methods with short keys that, as far as is known today, cannot be broken in practice. [Choose the amount of data](?mode=sicher&th=bed&bd=transport&vl=film)

## Try it out

- [Encrypt the letter A](?mode=xor&a=01000001&b=00100111)
- [Carry when adding](?mode=xor&a=01101101&b=01001011&ad=1)
- [Message at the receiver](?mode=pad&di=ent)
- [All messages fit](?mode=sicher)
- [Pictures with the same key](?mode=bild&sk=1)
- [Two texts, one key](?mode=wieder)
- [Practise tasks](?mode=ueben)

## Tasks

**Task 1.** Calculate $1011 \oplus 0110$.

<details><summary>Show solution</summary>

Bit by bit: 1101.

</details>

**Task 2.** Encrypt the character A (0100 0001) with the key 0010 0111 and decrypt again.

<details><summary>Show solution</summary>

Ciphertext 0110 0110. With the key once more: 0100 0001, so A again. [Load](?mode=xor&a=01000001&b=00100111&_hide=1)

</details>

**Task 3.** The ciphertext is 0101 1010, the key 0001 0011. What is the plaintext?

<details><summary>Show solution</summary>

0101 1010 $\oplus$ 0001 0011 = 0100 1001. That is 73, the letter I.

</details>

**Task 4.** The digit 1 (0011 0001) was encrypted with the one-time pad. Which bit do you have to flip in the ciphertext so that the receiver reads a 9 (0011 1001)?

<details><summary>Show solution</summary>

The bit with value 8 (the fifth from the left). You do not need the key. [Check it](?mode=pad&di=ent&t=EUR+100&sd=12&fl=37&_hide=1)

</details>

**Task 5.** A message has 10 characters. How many keys are possible?

<details><summary>Show solution</summary>

$2^{80}$, that is 1,208,925,819,614,629,174,706,176. There are equally many plaintexts of this length.

</details>

**Task 6.** Why must you not use the key twice? Show the calculation.

<details><summary>Show solution</summary>

$c_1 \oplus c_2 = p_1 \oplus p_2$: the key cancels out. The attacker then knows the combination of both plaintexts and can guess words. [Try it](?mode=wieder&_hide=1)

</details>

## Ideas for lessons

- **Without computers:** two groups throw dice to make a bit key (even number 0, odd 1) and each group copies it twice. They then encrypt a five-letter text with a code table and swap ciphertexts.
- **Detective game:** hand out two ciphertexts with the same key and let students suggest a crib.
- **Comparison:** order Caesar, Vigenère and one-time pad by key length and possible attack. Vigenère is treated in the simulation “Vigenère and the Kasiski test”.
- **Discussion:** “unbreakable” does not mean “forgery-proof” nor “practical”. What would a good solution also have to do?

### Common misconceptions

- “XOR is like adding with a carry.” XOR has no carry.
- “With enough computing power you can break anything.” With the one-time pad calculating does not help, because every plaintext fits.
- “You may well use the key twice.” Then it is no longer a one-time pad.
- “A long key is enough even if it repeats.” Every repetition reveals something.
- “Encrypted means unchanged.” A flipped bit is not noticed.
