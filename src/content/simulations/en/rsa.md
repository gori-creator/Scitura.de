---
description: "RSA with a small example: making keys with the extended Euclidean algorithm, encrypting and decrypting, fast exponentiation, signing, attacking, practice tasks."
---

## What is it about?

Alice wants to send Bob a secret number. Eve reads everything that travels. With a **symmetric** method Alice and Bob would first have to exchange the same secret key. **RSA** is an **asymmetric** method and does without that exchange.

Bob makes a **key pair**:

- The **public key** (n, e) may be known to anyone.
- The **private key** d stays with him.

Whatever is encrypted with the public key can be decrypted with the private one. Here you see the calculation behind it, step by step, with tiny numbers.

**Important:** This is a learning model. With small numbers and without padding RSA is **not secure**. Real programs use numbers with hundreds of digits and fixed, well-tested procedures.

| Symbol | Meaning | public or secret? |
|---|---|---|
| **p, q** | two different primes | secret |
| **n = p · q** | the modulus | public |
| **φ(n) = (p − 1) · (q − 1)** | how many numbers below n are coprime to n | secret |
| **e** | public exponent, coprime to φ(n) | public |
| **d** | private exponent with e · d ≡ 1 (mod φ(n)) | secret |
| **m** | the message as a number, with 0 ≤ m < n | secret |
| **c** | the secret number | Eve may see it |

## Making keys

- **Step 1:** Choose two different primes, for example p = 11 and q = 13.
- **Step 2:** n = 11 · 13 = **143**.
- **Step 3:** φ(n) = 10 · 12 = **120**.
- **Step 4:** Choose e with 1 < e < 120 that is coprime to 120, for example **e = 7**.
- **Step 5:** Find d with e · d ≡ 1 (mod 120). Here **d = 103**, since 7 · 103 = 721 = 6 · 120 + 1.

The last step is done by the **extended Euclidean algorithm**. Every row of the table holds a remainder r and a number t with t · e ≡ r (mod φ(n)). As soon as the remainder is 1, t is the d we are looking for. If t is negative, add φ(n).

The textbook example p = 61, q = 53, e = 17 shows this well: the row with remainder 1 has t = −367, so d = −367 + 3120 = **2753**.

[Keys for p = 11, q = 13](?mode=schluessel&p=11&q=13&e=7&st=1) or [the textbook example](?mode=schluessel&p=61&q=53&e=17)

**If the choice does not work**, the simulation names the cause:

- p or q is not a prime.
- p and q are equal. Then n is a square number and the formula for φ(n) is wrong.
- e is not coprime to φ(n). Then there is no suitable d.

[e = 5 with φ(n) = 120](?mode=schluessel&p=11&q=13&e=5)

## Encrypting and decrypting

Alice only knows the public key (143, 7). The message is m = 9.

- Encrypt: c = mᵉ mod n = 9⁷ mod 143 = **48**.
- Decrypt: m = cᵈ mod n = 48¹⁰³ mod 143 = **9**.

“mod n” means: keep only the remainder after dividing by n.

[Alice sends Bob the number 9](?mode=verschluesseln&wy=zahl&p=11&q=13&e=7&m=9&st=1)

The message has to be **smaller than n**. Otherwise only the remainder comes back and the number is lost. [What happens with m = 200?](?mode=verschluesseln&wy=zahl&m=200)

### Text letter by letter?

The simulation can encrypt a short word letter by letter (A = 1 to Z = 26). This is **for illustration only**. Never encrypt like this: equal letters give equal secret numbers, and frequency analysis would be easy. [Encrypt ANNA](?mode=verschluesseln&wy=text&tx=ANNA)

## Fast exponentiation

48¹⁰³ looks like a lot of work. But you do not have to multiply 102 times. Write the exponent in binary: 103 = 1100111₂. Then go digit by digit:

- For every further digit, **square**.
- If the digit is 1, also **multiply by the base**.
- After every operation keep the remainder after dividing by n.

For 103 these are 6 squares and 4 multiplications, **10 operations instead of 102**. The intermediate results stay small.

[Follow exponent 103](?mode=potenz&m=48&ex=d&st=1) or [exponent 9999](?mode=potenz&p=61&q=53&e=17&m=65&ex=frei&x=9999)

## Signing

The keys can also be used the other way round. Alice computes s = mᵈ mod n with **her private** key. Anyone can use Alice’s **public** key to check whether sᵉ mod n = m. If it does, the signature comes from someone who has the private key, and the number has not been changed.

A signature does **not** make the message secret. Real systems do not sign the message itself but its **hash value**, with a fixed padding scheme. More in “Hash values and digital signatures”.

[Alice signs, Bob checks](?mode=signieren&m=42&an=keiner&st=1) · [Eve changes the message](?mode=signieren&m=42&an=text) · [Eve “signs” with e](?mode=signieren&m=2&an=e)

With the tiny numbers here a forgery may fit by chance. With real keys this practically never happens.

## The attack

Eve knows n and e. If she could factorise n into p and q, she could work out φ(n) and therefore d just like Bob. In the simulation she tries one divisor after the other.

| n | digits | tries |
|---|---|---|
| 143 | 3 | 6 |
| 10,403 | 5 | 51 |
| 1,022,117 | 7 | 505 |
| 100,160,063 | 9 | 5004 |

Multiplying two primes is easy; factorising quickly becomes very expensive. There are better methods than trying. For carefully generated keys with **2048 bits** (617 digits), however, none is enough as far as is known today. A large error-corrected **quantum computer** could factorise with Shor’s algorithm; no such machine of the required size exists. That is why new methods meant to resist it are being introduced now.

[Eve factorises your n](?mode=angriff&p=61&q=53&e=17&gz=eigen&st=1) · [a 9-digit n](?mode=angriff&gz=g&st=1)

## Common misconceptions

In the view “Misconceptions” every claim is checked with numbers.

- **“The public key can decrypt as well.”** No. With e instead of d a different number comes out. [Check](?mode=irrtum&ir=1)
- **“It does not matter which p and q you take.”** They have to be different primes, and in real keys large and random. [Check](?mode=irrtum&ir=2)
- **“n has to be kept secret.”** n is part of the public key. [Check](?mode=irrtum&ir=3)
- **“d is the reciprocal 1 ÷ e.”** d is a whole number, the inverse in arithmetic with remainders. [Check](?mode=irrtum&ir=4)
- **“RSA is secure because nobody can multiply such large numbers.”** Multiplying is easy; factorising is hard. [Check](?mode=irrtum&ir=5)
- **“Long messages are encrypted directly with RSA.”** One works in a **hybrid** way: RSA or another asymmetric method takes care of a short key, the actual data are encrypted symmetrically. [Check](?mode=irrtum&ir=6)

## How to use the simulation

- Choose the **view** at the top.
- Change **p, q, e** and **m**. You can also tap a suitable value for e.
- Use **Next step**, **Back** or the play button to go through the calculation.
- **Calculate first, then reveal:** the task links below hide the results.

## Try it out

1. Choose p = 3 and q = 5. Which e are allowed? What do you notice for e = 3?
2. Encrypt m = 0, m = 1 and m = n − 1. What comes out? Why would that help Eve?
3. Compare the number of operations for the exponents 64 and 63.
4. In the view “Signing” change the number m and watch whether Eve succeeds by chance with e.

## Tasks

Calculate first, then check with the simulation. The view [Practice](?mode=ueben&qn=1) has 12 kinds of tasks with changing numbers.

**Basic level**

**1. The first steps.** p = 5 and q = 11. Work out n and φ(n). [Check](?mode=schluessel&p=5&q=11&e=3&_hide=1)

<details>
<summary>Solution</summary>

n = 5 · 11 = **55**, φ(n) = 4 · 10 = **40**.

</details>

**2. Which e?** φ(n) = 40. Which of the numbers 3, 5, 7 and 8 may be chosen as e?

<details>
<summary>Solution</summary>

**3 and 7**, since they are coprime to 40. gcd(5, 40) = 5 and gcd(8, 40) = 8.

</details>

**3. Encrypt.** The public key is n = 55, e = 3. Encrypt m = 4. [Check](?mode=verschluesseln&wy=zahl&p=5&q=11&e=3&m=4&_hide=1)

<details>
<summary>Solution</summary>

4³ = 64 and 64 mod 55 = **9**.

</details>

**4. Whose key?** Bob wants to check whether a signature comes from Alice. Which key does he take?

<details>
<summary>Solution</summary>

Alice’s **public** key.

</details>

**5. Too large.** n = 55. Alice encrypts m = 60. Which number does Bob get? [Check](?mode=verschluesseln&wy=zahl&p=5&q=11&e=3&m=60&_hide=1)

<details>
<summary>Solution</summary>

He gets **5**, the remainder of 60 divided by 55. The message has to be smaller than n.

</details>

**Advanced level**

**6. Private key.** φ(n) = 40 and e = 3. Find d with the extended Euclidean algorithm. [Check](?mode=schluessel&p=5&q=11&e=3&_hide=1)

<details>
<summary>Solution</summary>

40 = 13 · 3 + 1, so 1 = 40 − 13 · 3. Hence t = −13 and d = −13 + 40 = **27**. Check: 3 · 27 = 81 = 2 · 40 + 1.

</details>

**7. Counting operations.** How many operations does “square and multiply” need for a¹³? [Check](?mode=potenz&ex=frei&x=13&_hide=1)

<details>
<summary>Solution</summary>

13 = 1101₂: 3 squares and 2 multiplications, **5** in total instead of 12.

</details>

**8. Factorising.** Eve knows n = 3233. Find p and q. Why does that help her? [Check](?mode=angriff&p=61&q=53&e=17&gz=eigen&st=1&_hide=1)

<details>
<summary>Solution</summary>

3233 = **53 · 61**. Now she knows φ(n) = 3120 and can work out d just like Bob.

</details>

**9. Checking a signature.** Alice’s public key is n = 143, e = 7. The values m = 42 and s = 3 arrive. Is the signature valid? [Check](?mode=signieren&p=11&q=13&e=7&m=42&_hide=1)

<details>
<summary>Solution</summary>

Yes. 3⁷ = 2187 and 2187 mod 143 = 42. That equals m.

</details>

## Ideas for lessons

- **With a calculator:** each group makes a key pair with two small primes, publishes (n, e) on the board and receives secret numbers from other groups.
- **Race:** one group multiplies two three-digit primes, another has to factorise the product. The times show the difference.
- **Discussion:** how does Alice know that the public key really belongs to Bob? Without that check someone can get in between.
- **Prior knowledge:** divisibility, greatest common divisor, arithmetic with remainders and binary numbers.
- **Limit of the model:** why RSA works can be proved with Euler’s theorem. The simulation shows the calculation; it does not replace the proof.
