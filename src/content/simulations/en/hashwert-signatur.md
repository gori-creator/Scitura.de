---
description: "Hash values and digital signatures: learning hash function, collisions, checking files, signing, certificates and salted passwords."
---

## What is it about?

How do you notice that a file was changed on the way? How do you show that a message really comes from a certain person? Both rest on **hash values**.

A **hash function** turns data of any length into a short number of **fixed length**, the **hash value**. It works like a **fingerprint** of the text.

| Term | Meaning |
|---|---|
| **hash function** | a calculation rule that turns data into a short value |
| **hash value** | that value, always of the same length |
| **collision** | two different inputs with the same hash value |
| **one-way street** | the input cannot be calculated back from the value |
| **digital signature** | proof of who a message comes from and that it is unchanged |
| **certificate** | a signed statement saying whose public key it is |
| **salt** | random characters added to a password before hashing |

**Learning model.** The hash function here has only 8 to 32 bits and is **not secure**. Real hash functions give for example 256 bits.

## Properties of a hash value

**Same input, same value.** So anyone can check it.

**Small change, completely different value.** Change a single character: on average about half of the bits flip. [One character differs](?mode=hash&hp=vergleich&t1=Hello%20Bob%21&t2=Hello%20Bob%3F&hb=16)

**Always the same length.** One letter and a whole sentence get the same number of bits. [Short and long text](?mode=hash&t1=A&t2=A%20very%20long%20sentence%20with%20many%20words&hb=16)

**One-way street.** A hash value is **not encryption**: no key makes it readable again. Whoever looks for the input has to try. A fitting text need not be the original one. [Backwards?](?mode=hash&hp=rueck&t1=Cake&rv=0)

**How it is calculated.** The learning hash function mixes byte after byte into a number, stirs thoroughly at the end and keeps the top bits. [See the calculation](?mode=hash&hp=weg&t1=Cake&hb=16)

## Collisions

There are infinitely many texts but only 2^k values with k bits. So there **must** be texts with the same value (pigeonhole principle).

A collision turns up much earlier than one expects. After about $1.25 \cdot \sqrt{2^k}$ texts two often share a value. This is like the **birthday problem**: with 23 people, the chance that two share a birthday is more than 50 %. [Collision with 8 bits](?mode=kollision&ar=paar&kb=8&se=1&st=45)

| Bits | Values | Tries until any collision (roughly) |
|---|---|---|
| 8 | 256 | 20 |
| 16 | 65,536 | 321 |
| 24 | 16,777,216 | 5134 |

If a second text must fit **one particular** text, about 2^k tries are needed. [A twin for a letter](?mode=kollision&ar=ziel&kb=12&se=2&st=1)

So an equal hash value only means: **very likely** the same file. Secure hash functions are so long and so designed that nobody can find two fitting inputs.

## Integrity: is the file unchanged?

Alice offers a file and names its hash value. Bob calculates it himself and compares.

- **Transmission error:** the values differ, the error shows. [Damaged file](?mode=integritaet&an=zufall&wo=mit&st=1)
- **Forger, same path:** Mallory swaps file **and** hash. Bob notices nothing. [Forger](?mode=integritaet&an=faelscher&wo=mit&st=5)
- **Hash on its own path:** if the value comes for example from a notice board Mallory cannot change, the forgery shows. [Own path](?mode=integritaet&an=faelscher&wo=getrennt&st=5)

## Digital signature

Alice does not sign the whole text but its hash value.

1. Alice calculates the hash value of the message.
2. She turns it into the signature with her **private** key.
3. Message and signature are sent. **The message stays readable.**
4. Bob hashes the message and opens the signature with Alice’s **public** key.
5. If both numbers are equal, the signature is valid.

[Alice signs, Bob checks](?mode=signatur&sa=keiner&nm=1&st=1)

| Case | Result | Reason |
|---|---|---|
| message changed | invalid | hash no longer fits |
| signature changed | invalid | opening gives another value |
| wrong public key | invalid | does not belong to the private key |
| signature copied | invalid | belongs to another message |
| forger signs himself | invalid | a different private key |
| “signed” with the public key | invalid | signing needs the private one |
| other text, same hash | **valid** | hash too short: collision |

[Message changed](?mode=signatur&sa=text&nm=1&st=5) · [Public key](?mode=signatur&sa=oeffentlich&nm=2&st=5) · [Same hash value](?mode=signatur&sa=kollision&nm=1&st=5)

The calculation uses the idea of RSA with very small numbers. Real methods pad the hash first and use very large numbers. The simulation on asymmetric encryption shows how to calculate with small numbers.

## Certificates

How does Bob know that the public key really belongs to Alice? A trusted authority signs this in a **certificate**. For websites a **chain** results:

**Root** signs **intermediate**, which signs **website**.

The browser knows the roots it trusts. It checks from bottom to top: name, date, issuer, signature and whether the root is known. [Check the chain](?mode=zertifikat&zf=ok&st=1)

- **Expired:** [example](?mode=zertifikat&zf=abgelaufen&st=4)
- **Wrong name:** [example](?mode=zertifikat&zf=name&st=4)
- **Unknown root:** [example](?mode=zertifikat&zf=wurzel&st=4)
- **Missing link:** [example](?mode=zertifikat&zf=fehlt&st=4)
- **Changed content:** [example](?mode=zertifikat&zf=geaendert&st=4)

**What the padlock says:** the connection is encrypted and the certificate matches the address. It does **not** say the site is honest. A fraudulent site with a similar name can also have a valid certificate. [Similar name](?mode=zertifikat&zf=phishing&st=4)

## Storing passwords

A service should **not** store passwords in plain text. It stores the hash value and compares at login. [Hash only](?mode=passwort&sp=hash&pw=sonne123)

A thief can hash common passwords and compare, though. Equal passwords have equal values. A **salt** per account changes that: equal passwords look different and the work has to be done anew for each account. [With salt](?mode=passwort&sp=salt&pw=sonne123)

Salt does not help against weak passwords. In practice deliberately **slow** methods are used as well. Good passwords are a topic of their own (“Secure passwords”).

## How to use the simulation

- **Hash value:** type texts or press “Change one character”. Parts: compare, calculation, backwards.
- **Collisions:** “Next step”, “10 more texts” or “Play”. The seed gives other trial texts; the search can be repeated.
- **Integrity** and **Signature:** choose a case and go through the steps.
- **Certificate:** choose a fault and check from bottom to top.
- **Passwords:** choose the storage, type a password, tap an account.
- **Practice:** 12 kinds of tasks at two levels. Choose an answer or enter a number, then “Check”.

## Try it

1. [One character differs](?mode=hash&t1=Mark%3A%202&t2=Mark%3A%201&hb=32): how many bits flip?
2. [Find a collision](?mode=kollision&kb=16&se=1&st=1): how many texts do you need?
3. [Forger](?mode=integritaet&an=faelscher&wo=getrennt&st=1): why is he caught this time?
4. [Signature copied](?mode=signatur&sa=kopiert&nm=3&st=1): how does Bob notice?
5. [Wrong key](?mode=signatur&sa=schluessel&nm=4&st=1): what is mixed up?
6. [Certificate](?mode=zertifikat&zf=wurzel&st=1): where does the check fail?
7. [Plain text](?mode=passwort&sp=klar&pw=qwertz): what does a thief see?
8. [Practice](?mode=ueben&qn=1): six basic and six higher-level tasks.

## Tasks

**1.** Two texts differ in one letter. Guess how many of the 16 bits flip, then check. [Check](?mode=hash&t1=Mouse&t2=House&hb=16&_hide=1)

<details>
<summary>Solution</summary>

Usually about half, so roughly 8. The simulation shows the exact number after revealing. Small changes give completely different values.

</details>

**2.** A hash value has 16 bits. How many different values are there?

<details>
<summary>Solution</summary>

2^16 = **65,536** values.

</details>

**3.** Why is a hash value not encryption? [Check](?mode=hash&hp=rueck&t1=Banana&rv=0&_hide=1)

<details>
<summary>Solution</summary>

Encryption can be undone with the key. A hash value has no key and is much shorter than the input. One can only try texts.

</details>

**4.** Mallory swaps a file on a download server and changes the hash shown next to it. Does Bob notice? What would have to be different? [Check](?mode=integritaet&an=faelscher&wo=mit&st=2&_hide=1)

<details>
<summary>Solution</summary>

No, because he compares with the forged value. The hash must come on a path Mallory cannot change, or it must be **signed**.

</details>

**5.** Alice signs “Meet at 3 at the gate.” Does the message stay secret? [Check](?mode=signatur&sa=keiner&nm=2&st=3&_hide=1)

<details>
<summary>Solution</summary>

No. The signature proves origin and integrity. To keep it secret one must also encrypt.

</details>

**6.** A browser shows the padlock. State what is certain and what is not. [Check](?mode=zertifikat&zf=phishing&st=4&_hide=1)

<details>
<summary>Solution</summary>

Certain: the connection is encrypted and the certificate matches the address **shown**. Not certain: that the site is honest or that it is the site you meant. Read the address carefully.

</details>

**7.** (higher level) A thief has a list of 1000 accounts and tries 10,000 words. How many hash values are needed without salt and with a separate salt per account? [Check](?mode=passwort&sp=salt&_hide=1)

<details>
<summary>Solution</summary>

Without salt **10,000** (each word once, compared with all accounts). With salt **10,000,000** (1000 · 10,000).

</details>

**8.** (higher level) Why does lengthening the hash from 16 to 256 bits help against collision attacks? [Check](?mode=kollision&kb=16&se=4&st=1&_hide=1)

<details>
<summary>Solution</summary>

The tries needed grow roughly with $\sqrt{2^k}$. Every extra bit enlarges them by the factor $\sqrt{2}$. With 256 bits it would be about $2^{128}$ tries, far more than can be done today.

</details>

## Ideas for lessons

**Unplugged: a fingerprint to calculate.** Everyone picks a short word, adds the letter numbers (A = 1) and takes the remainder when divided by 16. Who first finds a second word with the same value? Swapping letters is enough: this function is very weak. Then: what should a better function do?

**Unplugged: birthdays.** Name birthdays one after another in class until two match. How often does it work before the 23rd person?

**Use:** before signatures, public and private keys should be known (simulation on asymmetric encryption). The parts “Hash value” and “Integrity” need no prior knowledge.

**Link to educational standards (draft, still to be checked):** the simulation supports analysing methods, arguing about security and assessing protective measures.

| Phase | Content | Material |
|---|---|---|
| Opening | How do you check a file? | “Integrity” |
| Work 1 | Properties | “Hash value”, tasks 1 to 3 |
| Work 2 | Collisions | “Collisions”, unplugged |
| Deepening | Signature and certificate | “Signature”, “Certificate”, tasks 4 to 6 |
| Wrap-up | Passwords, practice | “Passwords”, “Practice” |

**Typical misconceptions:**

| Misconception | Correct |
|---|---|
| “A hash value can be turned back.” | It is a one-way street; one can only try. |
| “Small change, small difference.” | About half of the bits flip. |
| “Same hash value means same file.” | Only very likely; collisions exist. |
| “Signing means encrypting.” | The message stays readable. |
| “You can sign with the public key.” | Only the private key can. |
| “The padlock means the site is honest.” | It only means: right address and encrypted. |

**Limits of the simulation:** hash function and keys are tiny and not secure. Revocation lists for certificates, further fields and slow password methods are missing.
