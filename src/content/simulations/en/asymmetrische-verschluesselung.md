---
description: "Asymmetric encryption: key exchange, padlock principle, digital signature, certificates, calculating with small numbers, practice tasks."
---

## What is it about?

Alice wants to send Bob a secret message. Eve can read everything that is on the way. So Alice encrypts the message. For this she needs a **key**.

In the **symmetric** method there is exactly **one shared key**. It encrypts and also decrypts. So Alice and Bob both have to know it. The Caesar cipher is an example. And here is the problem: **How does the key get to Bob without Eve seeing it?**

In the **asymmetric** method every person has a **key pair**: two keys that belong together. What one of them locks, only the other one opens.

| Term | Meaning |
|---|---|
| **symmetric** | the same key encrypts and decrypts |
| **asymmetric** | two different keys, a pair |
| **public key** | anyone may know it |
| **private key** | you keep it to yourself and never pass it on |
| **plaintext** | the readable message |
| **ciphertext** | the encrypted message |
| **digital signature** | proof of who a message comes from and that it is unchanged |
| **check number (hash value)** | a short value calculated from the message |
| **certificate** | a signed statement saying whose public key it is |

## The key exchange

**Over the line.** Alice makes up a key and sends it to Bob. Eve listens in on the line and copies it. Then Alice sends the encrypted message. Eve can open it. The encryption did not help at all. [Key over the line](?mode=austausch&wg=leitung&st=1)

**In person.** Alice hands Bob the key directly. Eve sees nothing of it. Later Eve can only catch the ciphertext. [Hand over the key in person](?mode=austausch&wg=treffen&st=1)

Meeting is secure, but a lot of effort. You would have to meet every website and every person on the internet first. That does not work. This is called the **key exchange problem**.

## How many keys do you need?

In a group everyone should be able to write secretly to everyone else.

**Symmetric**, each pair needs its own key. With n people, each person has n − 1 partners. Each pair is then counted twice:

**n · (n − 1) ÷ 2**

**Asymmetric**, each person has one key pair, that is two keys:

**2 · n**

| People | symmetric | asymmetric |
|---|---|---|
| 2 | 1 | 4 |
| 5 | 10 | 10 |
| 10 | 45 | 20 |
| 20 | 190 | 40 |

In very small groups symmetric needs fewer keys. With **5 people** it is 10 keys both times. After that the symmetric number grows much faster. [5 people: a tie](?mode=anzahl&n=5) or [20 people](?mode=anzahl&n=20)

Also, in the symmetric solution every person has to keep many keys secret. In the asymmetric solution it is only one: their own private key.

## The padlock principle

Imagine Bob hands out **open padlocks**. He keeps the only key that fits them.

1. Bob puts an open padlock out in public. Anyone may take it.
2. Alice puts her message in a box and snaps the padlock shut. She needs no key for this.
3. Now not even Alice can open the box again.
4. Bob opens it with his key.

[The padlock principle step by step](?mode=schloss&sq=ablauf&st=1)

The open padlock stands for the **public** key. Bob's key stands for the **private** key. Nobody had to send a secret key beforehand.

**Who uses whose key?**

| Goal | Who acts | Which key |
|---|---|---|
| encrypt | sender | **public** key of the person who should read it |
| decrypt | recipient | **private** key of the recipient |
| sign | sender | **private** key of the sender |
| check a signature | anyone | **public** key of the sender |

[Try the four keys](?mode=schloss&sq=test&lk=1)

**Limits of the picture.** A real public key is not a padlock but a **number** (more precisely, a pair of numbers). It can be copied as often as you like. And the digital signature does not fit the padlock: you snap a padlock shut without a key. For the signature, the picture of a **seal** or **stamp** fits better: only you have the stamp, but anyone can compare the imprint.

## The digital signature

Sometimes a message is not meant to be secret at all. But Bob wants to be sure that it really comes from Alice and was not changed on the way. This is what the **digital signature** is for.

1. A short **check number** (hash value) is calculated from the message.
2. Alice calculates with her **private** key. This gives the signature.
3. Message and signature are sent together.
4. Bob himself calculates the check number of the message he received.
5. Bob opens the signature with Alice's **public** key.
6. If both numbers are equal, the signature is valid.

[Alice signs, Bob checks](?mode=signatur&an=keiner&nm=1&st=1)

If Eve changes the text, the signature no longer fits. She cannot calculate a new one because she does not have Alice's private key. [Eve changes the text](?mode=signatur&an=text&nm=1&st=1) If Eve signs with her own key, the check notices that too. [Eve signs herself](?mode=signatur&an=falsch&nm=2&st=1)

**A signature keeps nothing secret.** Eve can read message and signature. Anyone who wants both encrypts and signs.

**The learning check number is not secure.** In the simulation you add the letter numbers (A = 1, …, Z = 26) and the digits and take the remainder after dividing by 33. There are only 33 possible values, so many texts have the same check number. Even swapped letters do not change it. Real hash values are much longer, and nobody should be able to find two texts with the same value on purpose.

The calculation in the simulation shows the principle with RSA numbers. Real signature methods calculate in a more elaborate way, and there are other methods too.

## Whose key is it?

Alice needs Bob's public key. But how does she know that it really is from Bob?

Eve sits in the line. She stops Bob's key and sends Alice **her own** with the name “Bob” on it. Alice encrypts with it. Eve opens the message, reads it, encrypts it again for Bob and sends it on. Nobody notices anything. This is called a **man-in-the-middle attack** (an attack by someone in the middle). [Eve swaps the key](?mode=echt&zk=ohne&st=1)

The method has not been broken here. Alice simply had the wrong key.

Two things help against this:

- **Certificate:** A certificate authority (CA) that Alice trusts signs: “This key belongs to Bob.” Alice checks this signature with the authority's public key. [Certificate: the attack is noticed](?mode=echt&zk=mit&st=1)
- **Compare fingerprints:** A short check number is calculated from the key. Alice and Bob compare it, for example when they meet or on the phone. If it matches, both have the real key.

## Calculating with small numbers

How can one key lock and only another one open? A method that can do this is called **RSA**, named after Rivest, Shamir and Adleman (developed in 1977, published in 1978). The simulation uses tiny numbers so that you can follow everything.

**The clock.** On a clock with n hours only the remainder after dividing by n counts. This is written **mod n**. Example: 100 mod 33 = 1, because 100 = 3 · 33 + 1.

**An example.** Bob has n = 33 (from the primes 3 and 11). His public key is (n = 33, e = 3), his private one d = 7. Alice wants to send the number m = 4.

**Encrypt: 4³ mod 33**

| Calculation | Remainder |
|---|---|
| 4 · 4 = 16 | 16 |
| 16 · 4 = 64 | 31 |

The cipher number is **31**.

**Decrypt: 31⁷ mod 33**

| Calculation | Remainder |
|---|---|
| 31 · 31 = 961 | 4 |
| 4 · 31 = 124 | 25 |
| 25 · 31 = 775 | 16 |
| 16 · 31 = 496 | 1 |
| 1 · 31 = 31 | 31 |
| 31 · 31 = 961 | 4 |

The message **4** is back. [This calculation step by step](?mode=zahlen&zt=rechnen&pq=33&m=4&wy=ver&st=1)

**Why does d = 7 fit?** From the two primes 3 and 11 you calculate (3 − 1) · (11 − 1) = 2 · 10 = 20. The number d is chosen so that e · d leaves the remainder 1 when divided by 20. Here 3 · 7 = 21, and 21 = 1 · 20 + 1. That the message then really comes back follows from a theorem of number theory.

**The attack.** n is public. Anyone who can factorise n into the two primes can calculate d in the same way as Bob. With 33 = 3 · 11 this is done at once. With larger numbers it takes many more tries. [Attack on n](?mode=zahlen&zt=angriff&gz=10403)

Real keys have an n of 2048 bits or more, which is over 600 digits. No method is known so far that factorises such an n with today's computers in useful time.

**Note: a learning model.** Real RSA pads the message with **randomness** before encrypting. Otherwise equal messages would always give equal cipher numbers, and Eve could guess and compare. Also, with small numbers some messages stay the same when encrypted (0 and 1 always do).

## In practice

Asymmetric calculation is slow. So mostly **hybrid** methods are used: the asymmetric part only agrees on a short shared key and checks authenticity. The data itself is then encrypted symmetrically.

- **Websites:** When you open a page with “https”, the server shows a certificate. Then browser and server agree on keys for the connection.
- **Messengers:** Many use end-to-end encryption and offer to compare security numbers (fingerprints).
- **Software updates:** The maker signs the update. Your device checks the signature before it installs it.

**Quantum computers:** A large enough quantum computer could break RSA and similar methods. So far there are no such computers of the size needed. New methods that are meant to protect against this as well are already being introduced.

## How to use the simulation

In the sequences you move through the steps with “Next step”, “Back”, “Start” and “End”, or you play them.

- **Key exchange:** Choose “over the line” or “in person”. Tap a person to see what they can read.
- **Count the keys:** Change the number of people (2 to 20). Tap a person.
- **Padlock principle:** “Sequence” shows the steps. In “Try it” you choose the key for encrypting at the top and the one for opening below. “Try again” resets the choice.
- **Digital signature:** Choose under “What does Eve do?”: only reads, changes the text or signs herself. There are four messages.
- **Whose key is it?:** Compare the sequence without and with a certificate.
- **Small numbers:** In “Calculate” you choose the primes, the message and whether to encrypt or sign. In “Attack on n” you tap a row.
- **Practice:** 12 kinds of tasks on two levels. Pick an answer or enter a number, then “Check”.

## Try it out

1. [Over the line](?mode=austausch&wg=leitung&st=1): In which step does Eve get the key?
2. [Ten people](?mode=anzahl&n=10&pe=1): How many keys does person 1 have to keep secret in each case?
3. [Try the keys](?mode=schloss&sq=test&lk=1): Which one opens, and who has it?
4. [Encrypt with the private key](?mode=schloss&sq=test&lk=4): Is the message secret?
5. [Eve changes the text](?mode=signatur&an=text&nm=4&st=1): How does Bob notice?
6. [Eve swaps the key](?mode=echt&zk=ohne&st=1): Where could Alice have become suspicious?
7. [Calculate with n = 55](?mode=zahlen&zt=rechnen&pq=55&m=2&wy=ver&st=1): Does the 2 come out again at the end?
8. [Practice: 12 kinds of tasks](?mode=ueben&qn=1): six at basic level, six at advanced level.

## Tasks

Think or calculate first, then check with the simulation.

**Basic level**

**1. Which key?** Bob wants to send Alice a secret message. Which key does he encrypt with? [Check](?mode=schloss&sq=ablauf&st=1&_hide=1)

<details>
<summary>Solution</summary>

With **Alice's public** key. Only Alice has the matching private key. The simulation shows the same sequence the other way round: Alice writes to Bob.

</details>

**2. Counting symmetrically.** 6 people want to write to each other secretly, symmetrically. How many keys does the group need? [Check](?mode=anzahl&n=6&_hide=1)

<details>
<summary>Solution</summary>

Each person has 5 partners, each pair is counted twice: 6 · 5 ÷ 2 = **15** keys.

</details>

**3. Counting asymmetrically.** 12 people use asymmetric encryption. How many keys are there altogether? Compare with symmetric. [Check](?mode=anzahl&n=12&_hide=1)

<details>
<summary>Solution</summary>

Asymmetric: 12 · 2 = **24** keys. Symmetric it would be 12 · 11 ÷ 2 = 66. Asymmetric, each person only has to keep one key secret.

</details>

**4. Who can open it?** A message was encrypted with Alice's public key. Which key opens it, and who can do that? [Check](?mode=schloss&sq=test&lk=3&_hide=1)

<details>
<summary>Solution</summary>

Only **Alice's private** key. So only **Alice** can read the message. Even the person who encrypted it cannot open it again with that public key.

</details>

**5. Key on the way.** Alice encrypts symmetrically and sends the key over the line. Who can read the message in the end? Give reasons. [Check](?mode=austausch&wg=leitung&st=2&_hide=1)

<details>
<summary>Solution</summary>

**Alice, Bob and Eve.** Eve copies the key on the line. With it she later opens the ciphertext too. The key itself should have been sent secretly.

</details>

**6. Signing and checking.** Alice signs a message to Bob. Which key does she sign with, and which one does Bob check with? Does the message stay secret? Think first, then try the keys. [Check](?mode=schloss&sq=test&lk=1&_hide=1)

<details>
<summary>Solution</summary>

Alice signs with **her private** key. Bob checks with **Alice's public** key. The message is **not secret**: anyone who reads along can see it.

</details>

**Advanced level**

**7. Calculate an encryption.** The public key is n = 55, e = 3. Encrypt the number 7. [Check](?mode=zahlen&zt=rechnen&pq=55&m=7&wy=ver&st=1&_hide=1)

<details>
<summary>Solution</summary>

7 · 7 = 49. 49 · 7 = 343, 343 − 6 · 55 = 13. The cipher number is **13**.

</details>

**8. Calculate a decryption.** Bob receives the cipher number 26. His private key is n = 33, d = 7. Calculate 26⁷ mod 33. Check with the public key e = 3. In the simulation the same calculation runs when the number 26 is signed. [Check](?mode=zahlen&zt=rechnen&pq=33&m=26&wy=sig&st=1&_hide=1)

<details>
<summary>Solution</summary>

Keep only remainders: 26 · 26 = 676 → 16; 16 · 26 = 416 → 20; 20 · 26 = 520 → 25; 25 · 26 = 650 → 23; 23 · 26 = 598 → 4; 4 · 26 = 104 → 5. The message is **5**. Check: 5 · 5 = 25, 25 · 5 = 125 → 26. That fits.

</details>

**9. A changed message.** Alice signs “Meet at 3 pm”. Its check number is 30, the signature is 24. Eve turns it into “Meet at 8 pm” and leaves the signature as it is. Alice's public key is n = 33, e = 3. What does Bob calculate, and what follows? [Check](?mode=signatur&an=text&nm=1&st=4&_hide=1)

<details>
<summary>Solution</summary>

The new digit is 5 larger. The sum of letters and digits changes from 96 to 101, and 101 mod 33 = **2**. Opening the signature: 24³ mod 33: 24 · 24 = 576 → 15, 15 · 24 = 360 → **30**. 30 ≠ 2: the signature is **not valid**. Bob knows that something was changed.

</details>

**10. Man in the middle.** Eve stops Bob's public key before it reaches Alice. Describe how she can read the message without anyone noticing. [Check](?mode=echt&zk=ohne&st=2&_hide=1)

<details>
<summary>Solution</summary>

Eve sends Alice her own public key under the name “Bob”. Alice encrypts with it. Eve intercepts the message, opens it with her private key, reads it, encrypts it again with Bob's real public key and sends it on. The method is not broken, only the key was wrong.

</details>

**11. Factorise n.** Bob uses n = 323 and e = 5. Factorise n. Then find d with 0 < d < 288 so that 5 · d leaves the remainder 1 when divided by 288. Why is this not a problem for real keys? [Check](?mode=zahlen&zt=angriff&gz=323&_hide=1)

<details>
<summary>Solution</summary>

323 = **17 · 19**. So (17 − 1) · (19 − 1) = 16 · 18 = 288. Since 5 · 173 = 865 = 3 · 288 + 1, we have **d = 173**. Real n have more than 600 digits. No useful factorising method for today's computers is known so far for them.

</details>

**12. Certificate.** Eve again sends Alice her own key as “Bob”, but Alice checks certificates. Why is the attack noticed? Whom does Alice have to trust for this? [Check](?mode=echt&zk=mit&st=2&_hide=1)

<details>
<summary>Solution</summary>

A valid certificate for “Bob” needs the signature of the certificate authority. Eve has none and cannot forge it, because she does not have the authority's private key. Alice has to trust the **authority** and already have its real public key. If the authority checks badly or is attacked, the certificate does not help.

</details>

## Unplugged: padlocks and a box

**Material:** a lockable box or bag, several padlocks with keys, slips of paper.

1. Everyone who wants to receive messages puts their **open** padlock in the middle and keeps the key.
2. Whoever writes puts the slip in the box and snaps the recipient's padlock shut.
3. The box travels through the class. One person plays Eve and may look at it, but not break it open.
4. The recipient opens it with their key.

**Without padlocks:** Envelopes work too. An envelope with the recipient's name stands for “locked with their padlock”, and only they may open it. This is a rule of the game, not real security.

**Extra, man in the middle:** Eve secretly swaps a padlock for her own with someone else's name tag. How could the class prevent this?

## For teachers

**Use:** The simulation fits after a unit on the Caesar cipher or another symmetric method. The padlock principle and the signature need no mathematics. The calculation with small numbers requires remainders and suits older classes better.

**Link to educational standards (draft, still to be checked):** In general terms the simulation supports analysing and assessing methods, modelling processes, arguing about security and judging protective measures when dealing with data.

**Lesson plan:**

| Phase | Content | Material |
|---|---|---|
| Introduction | How does the key get to Bob? | “Key exchange”, task 5 |
| Work phase 1 | Counting keys | “Count the keys”, tasks 2 and 3 |
| Work phase 2 | Padlock principle | “Padlock principle”, unplugged, tasks 1 and 4 |
| Deepening 1 | Signature, authenticity | “Digital signature”, “Whose key is it?”, tasks 6, 9, 10, 12 |
| Deepening 2 | Calculating, attack | “Small numbers”, tasks 7, 8, 11 |
| Consolidation | Review | “Practice” |

**Typical misconceptions:**

| Misconception | What is right | Disproved in |
|---|---|---|
| “You encrypt with your own public key.” | You take the public key of the person who should read it. | [Padlock principle](?mode=schloss&sq=ablauf&st=3) |
| “The public key has to stay secret.” | Everyone may know it. Only the private one stays secret. | [Open padlock for everyone](?mode=schloss&sq=ablauf&st=2) |
| “The public key can also open it again.” | Only its private partner opens. | [The same key does not fit](?mode=schloss&sq=test&lk=1&ok=1) |
| “A signature makes the message secret.” | It shows origin and that nothing was changed; the message stays readable. | [Signature](?mode=signatur&an=keiner&nm=1&st=4) |
| “Asymmetric is always better.” | It is slower and needs more keys in very small groups. In practice both are combined. | [Three people](?mode=anzahl&n=3) |
| “A public key proves who it comes from.” | It carries no proof. You need a certificate or a fingerprint. | [Eve swaps the key](?mode=echt&zk=ohne&st=3) |

**Limits of the simulation:** The numbers are tiny and only meant for understanding. Random padding is missing, the check number is simplified, and real signature and key agreement methods are more elaborate. Certificate chains, revocation lists and checking errors do not appear. The tries when factorising count simple trial division only; real attackers use better methods.

**Differentiation:** Tasks 1 to 6 are basic level, 7 to 12 advanced level. Support comes from the padlock picture, the table “Who uses whose key?” and the sequence of steps. Stronger groups study the man-in-the-middle attack or calculate with n = 85. The links carry the settings and can be handed out directly.
