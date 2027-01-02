---
description: "A simplified block cipher as a learning model: XOR, substitution and permutation in rounds, avalanche effect, modes ECB and CBC, key length. With tasks."
---

## What is it about?

You may know ciphers that work letter by letter, such as the Caesar cipher. Modern methods work differently: they take the message in **blocks** of fixed length and combine each block with a **key**. Such a method is called a **block cipher**. It is **symmetric**: the same key is needed to encrypt and to decrypt.

The simulation shows a very small block cipher with 16-bit blocks and a 16-bit key. Two characters fit into one block.

> **Learning model, not secure.** This small cipher is home-made, not a copy of any real standard and not suitable for protecting real data. All 65,536 keys can be tried in a fraction of a second.

[Encrypt “Hi” step by step](?mode=runde&t=4869&k=CDD6&r=4&st=0) · [Decrypt it again](?mode=runde&t=30B9&k=CDD6&r=4&d=dec)

## One round

The block is split into four **groups** of 4 bits. In the simulation they are shown one below the other as a 4 × 4 grid of bits. A round has three steps.

1. **XOR with the round key.** Each bit is combined with the key bit in the same place. Equal bits give 0, different bits 1.
2. **Substitution.** Each group is replaced by another one according to a fixed table.
3. **Permutation.** The bits change places: rows become columns. So each group gets exactly one bit from each group.

After the last round comes a **final XOR** with one more round key. Without it anyone could undo the last round without the key, because table and permutation are public.

| x | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | A | B | C | D | E | F |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| S(x) | 2 | 9 | E | 4 | F | 0 | 3 | A | 5 | C | 8 | 7 | 6 | B | D | 1 |

### An example

The plaintext “Hi” is `0100 1000 0110 1001`, in hexadecimal 4869. The key is CDD6.

| Step | Result |
| --- | --- |
| XOR with K1 = CDD6 | 85BF |
| Substitution | 5071 |
| Permutation | 0A2B |

[See the substitution](?mode=runde&t=4869&k=CDD6&st=2) · [See the permutation](?mode=runde&t=4869&k=CDD6&st=3)

### The round keys

Several round keys are derived from the key K. The learning model uses a very simple **key schedule**: K1 is K itself. For round i, K is rotated left by 5 · (i − 1) places (what drops out on the left comes back on the right) and then XOR-ed with i − 1.

## Decryption

Whoever knows the key does everything **backwards**, in reverse order:

1. undo the final XOR (apply XOR again),
2. then for each round from the last one: permute backwards, substitute backwards, XOR.

XOR undoes itself. For the substitution you look up the value in the bottom row of the table and read the top row. That only works because every value occurs exactly once. The permutation “rows to columns” undoes itself.

## Avalanche effect

Good methods react strongly to small changes: if you change **one bit** of the plaintext or key, on average **half** of the output bits should change.

[Flip one plaintext bit](?mode=lawine&t=4869&k=CDD6&r=4&fl=16) · [Flip one key bit](?mode=lawine&fw=key&fl=7&r=6) · [Only one round](?mode=lawine&r=1&fl=1)

Measured over many pairs, flipping one plaintext bit in the learning model changes:

| Rounds | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- |
| changed bits out of 16 (mean) | 2.6 | 6.6 | 7.8 | 7.9 | 8.0 | 8.0 |

One round is not enough: the change reaches only a few bits. After about four rounds one half is reached. More rounds hardly change this value. The number in a single case varies; the average is meant.

## Confusion and diffusion

In 1949 Claude Shannon described two goals:

- **Confusion**: the relation between key and ciphertext should be tangled. The **substitution** takes care of this.
- **Diffusion**: a change should spread over the whole block. The **permutation** takes care of this.

**Without substitution** the cipher consists of XOR and permutation only. Then it is **linear**: for three blocks a, b, c we have E(a) ⊕ E(b) ⊕ E(c) = E(a ⊕ b ⊕ c). So some outputs can be predicted without knowing the key, although the output looks jumbled.

**Without permutation** each group stays on its own. You would have four tiny ciphers of 4 bits each instead of one with 16 bits.

[Without substitution](?mode=wirrung&v=nosub&r=3&fl=6) · [Without permutation](?mode=wirrung&v=noperm&fl=6)

## Modes of operation: many blocks

A message is usually longer than one block. The **mode of operation** defines how many blocks are encrypted.

- **ECB** (Electronic Codebook): each block is encrypted on its own. Equal plain blocks give equal cipher blocks. In a picture the outlines stay visible.
- **CBC** (Cipher Block Chaining): before encryption each plain block is XOR-ed with the previous cipher block. For the first block a **start value** is used. It need not be secret but should be chosen anew for every message.
- **Counter mode** (CTR): in short, a key stream is made from the start value and the block number and XOR-ed onto the plaintext. A start value must never be used twice with the same key.

[ECB on the padlock](?mode=betrieb&bild=schloss&bm=ecb) · [CBC on the padlock](?mode=betrieb&bild=schloss&bm=cbc) · [Change a house in counter mode](?mode=betrieb&bild=haus&bm=ctr&bk=41)

### Encryption does not protect against changes

If someone flips a bit of the ciphertext on its way, decryption simply yields a different plaintext, without any error message. To detect changes you additionally need an **authenticity check**: a tag computed with a key, a signature, or a method that combines encryption and checking.

## Key length

Whoever does not know the key can try all keys. With n bits there are 2 to the power of n keys; on average half of them must be tried. **Every additional bit doubles the effort.**

| Key | Number | mean time at 10⁹ tries per second |
| --- | --- | --- |
| 16 bits | 65,536 | less than 1 millisecond |
| 32 bits | 4,294,967,296 | about 2 seconds |
| 56 bits | about 7.2 · 10¹⁶ | about 417 days |
| 128 bits | about 3.4 · 10³⁸ | about 5.4 · 10²¹ years |

The speed is an **assumption**. Special machines are much faster; that is why a 56-bit key has long been considered too short.

[Compare the times](?mode=laenge&n=56&sp=9) · [Our learning model](?mode=laenge&n=16)

## Real methods

- **AES** (Advanced Encryption Standard, since 2001): blocks of 128 bits, keys of 128, 192 or 256 bits with 10, 12 or 14 rounds. AES is publicly described and has been examined by many experts for years.
- **DES** (Data Encryption Standard, 1977): blocks of 64 bits, a key of 56 bits, 16 rounds. Insecure today, mainly because of the short key.

A real method differs from our learning model in many ways, not only in size. The basic ideas are the same though: rounds, round keys, substitution, spreading.

**Never use a method you invented or programmed yourself for real data**, use examined methods from examined libraries.

## Kerckhoffs’ principle

The security of a method may only depend on the **key** staying secret, not the method. A method can hardly be kept secret for long, and a public one can be examined by many.

[Wrong key, same method](?mode=irrtum&ir=1)

## Common misconceptions

- **“The method has to stay secret.”** Only the key has to be secret.
- **“More rounds make it as much safer as you like.”** At some point the mixing is complete; rounds do not increase the number of keys.
- **“A key twice as long is twice as safe.”** 32 instead of 16 bits means 65,536 times as many keys.
- **“Equal text may look equal.”** Then patterns give themselves away.
- **“A home-made cipher is safe.”** Looking jumbled is not the same as being secure.
- **“Encrypted means unchanged.”** Changes need their own check.

## For teachers

**Unplugged start:** each group gets the substitution table, four cards with 4 bits each and a key. One group encrypts, another decrypts. The permutation becomes visible when copying the grid: the first row goes into the first column, and so on. (Just turning the card grid gives a different order.)

**Possible order:** revise XOR, one round by hand, view “One round”, avalanche effect, without substitution and without permutation, modes of operation, key length.

**Going further (advanced):** students design their own permutation or table on paper and explain which properties it needs. It should become clear that a design is not thereby examined.

## Tasks

**1.** XOR the group `1010` with the key bits `0110`.

<details><summary>Show solution</summary>

`1100`: equal bits give 0, different bits 1.

</details>

**2.** Substitute the hex digits 7 and F with the table.

<details><summary>Show solution</summary>

7 becomes A, F becomes 1.

</details>

**3.** Do the first XOR and substitution for [this block](?mode=runde&t=1234&k=0000&r=1&st=0&_hide=1) by hand. Check with the simulation.

<details><summary>Show solution</summary>

With the key 0000 the first XOR changes nothing: 1234. Substitution: 1 → 9, 2 → E, 3 → 4, 4 → F, so 9E4F.

</details>

**4.** Predict how many bits change with [only one round](?mode=lawine&r=1&fl=1&_hide=1). How many can it be at most?

<details><summary>Show solution</summary>

At most 4: in one round the change stays in one group before the permutation spreads its bits. The final XOR does not alter the differences.

</details>

**5.** Why is a cipher [without substitution](?mode=wirrung&v=nosub&r=3&_hide=1) insecure although the ciphertext looks jumbled?

<details><summary>Show solution</summary>

It is linear. The cipher blocks for a, b and c give the cipher block for a ⊕ b ⊕ c without knowing the key.

</details>

**6.** A picture is encrypted with [ECB](?mode=betrieb&bild=haus&bm=ecb&_hide=1). What do you see in the encrypted picture? Explain.

<details><summary>Show solution</summary>

The outlines stay visible because equal tiles become equal encrypted tiles.

</details>

**7.** How many keys are there with 10 bits? And with 20 bits?

<details><summary>Show solution</summary>

2 to the power of 10 = 1024, 2 to the power of 20 = 1,048,576. That is 1024 times as many.

</details>

**8.** (advanced) With CBC one bit of cipher block C3 is flipped. Which plain blocks are wrong after decryption?

<details><summary>Show solution</summary>

P3 is badly scrambled because D(C3) gets a quite different input. In P4 exactly the bit in the same place flips, because P4 = D(C4) ⊕ C3. All other blocks are correct.

</details>

**9.** (advanced) Why is one more XOR with a round key needed after the last round?

<details><summary>Show solution</summary>

Substitution and permutation do not depend on the key. If they came last, anyone could undo them; those steps would protect nothing.

</details>

**10.** (advanced) A program tests 10⁹ keys per second. Roughly how long does it need for all 40-bit keys?

<details><summary>Show solution</summary>

2 to the power of 40 is about 1.1 · 10¹². Divided by 10⁹ that is about 1100 seconds, roughly 18 minutes.

</details>
