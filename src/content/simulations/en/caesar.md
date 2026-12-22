---
description: "Caesar cipher: cipher disc, encrypting and decrypting, brute force, letter frequencies, any substitution, key space, Kerckhoffs's principle, practice tasks."
---

## What is it about?

You want to send a friend a message. Nobody should be able to read it on the way. So you change the text so that strangers do not understand it. Your friend can turn it back.

Four terms describe this:

| Term | Meaning | Example |
|---|---|---|
| **plaintext** | the readable message | HELLO |
| **ciphertext** | the encrypted message | KHOOR |
| **key** | the secret setting | 3 |
| **method** (cipher) | the rule used for the calculation | shift every letter by 3 places |

With key 3, HELLO becomes the ciphertext KHOOR. Someone who knows the key turns it back into HELLO.

**Encrypting is not encoding.** When you **encode**, you show the same information in another form, for example as Morse code or as numbers in a computer. The rule is public and anyone may use it. Nothing is meant to stay secret. When you **encrypt**, only certain people should be able to read the message. For that you need a secret key.

The Roman writer Suetonius reports that Caesar shifted every letter by **three places** in confidential letters. That is why the method is called the **Caesar Cipher**. The Latin alphabet then had fewer letters than ours. The simulation works with the 26 letters A to Z.

## The cipher disc

A **cipher disc** has two rings. The plaintext alphabet is outside. The ciphertext alphabet is inside. You can turn the inner ring. The key says by how many places it is turned.

- **Encrypt:** find the plaintext letter outside and read inside.
- **Decrypt:** find the cipher letter inside and read outside.

The letter below A shows the key. With key 3 it is D. [Disc with key 3](?mode=scheibe&k=3&bu=E)

After Z it continues with A. With key 5, Y becomes D. [After Z comes A](?mode=scheibe&k=5&bu=Y)

## Calculating with letters

Every letter gets a number. We count from **0**: A = 0, B = 1, C = 2 and so on up to Z = 25.

| A | B | C | D | E | F | G | H | I | J | K | L | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |

| N | O | P | Q | R | S | T | U | V | W | X | Y | Z |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 |

If x is the number of the letter and k is the key, then:

**Encrypt: (x + k) mod 26**

"mod 26" means: only the remainder after dividing by 26 counts. For us: if the sum is 26 or larger, subtract 26.

Example with k = 5: Y has the number 24. 24 + 5 = 29, 29 − 26 = 3. That is D.

## Decrypting

To decrypt, you go back:

**Decrypt: (y − k) mod 26**

y is the number of the cipher letter. If the result is negative, add 26. Example with k = 5: B has the number 1. 1 − 5 = −4, −4 + 26 = 22. That is W.

Decrypting with k is the same as encrypting with 26 − k. So key 3 can also be undone by shifting on by 23. [Decrypt with key 3](?mode=text&di=ent&k=3&t=KHOOR)

## Preparing the text

The method only knows the letters A to Z. So the text is prepared first:

- All letters become capitals.
- **Ä becomes AE, Ö becomes OE, Ü becomes UE, ß becomes SS.** Accents are dropped.
- **Digits** are not encrypted. They stay readable.
- Spaces and punctuation stay.

Example: "Café Straße 38" becomes CAFE STRASSE 38. With k = 4 you get GEJI WXVEWWI 38. Anyone can read the 38. [Accents, ß and digits](?mode=text&k=4&t=Caf%C3%A9%20Stra%C3%9Fe%2038)

**Groups of five.** Word lengths give something away: a word with two letters is often a common little word. So ciphertexts were often written without punctuation in groups of five letters. [Meeting at the river in groups of five](?mode=text&k=3&gr=1) SHALL WE MEET AT THE RIVER? becomes VKDOO ZHPHH WDWWK HULYH U.

Your own text may be at most 60 characters long. Longer texts are cut.

**Privacy:** the text you enter appears **readably in the shared link**, and so does your keyword. So do not enter anything private. Caesar does not protect real secrets.

## Brute force: trying all keys

Eve intercepts a ciphertext. She knows the method but not the key. She simply tries every key until a sensible text appears. This is called **brute force** (trying everything).

How many keys are there? The numbers 0 to 25 are 26 options. But key 0 changes nothing. That leaves **25 useful keys**. The set of all keys is called the **key space**.

25 keys are few. Even by hand it does not take long. In the view "Break it" you try them one by one or show all at once. [Break a riddle by hand](?mode=knacken&rn=1) or [all 25 keys at once](?mode=knacken&rn=2&al=1)

With very short ciphertexts several keys can give a real word. A longer text almost always has only one sensible solution.

**Letter frequency hint.** In English texts E is clearly the most frequent letter, about 13 %. On request the simulation shows a bar for every key: the longer it is, the more the letters look like English. It is a hint, not a proof. [With the frequency hint](?mode=knacken&rn=5&al=1&ht=1)

## Any substitution

In Caesar the cipher alphabet is only shifted. But you can also **swap the letters in any way**. Every plaintext letter gets exactly one cipher letter, and none is used twice. This is called **monoalphabetic substitution** (every letter is always replaced by the same one).

How many substitution tables are there? For A there are 26 choices, for B then 25, for C 24 and so on:

**26 · 25 · 24 · … · 2 · 1 = 26! ≈ 4.03 · 10²⁶**

The exclamation mark means "factorial". The number has 27 digits. [Shuffled alphabet](?mode=tausch&sa=QKVZNBXDRHYCTPMAGWOLJFSUIE)

**With a keyword.** A table of 26 letters is hard to remember. A **keyword** helps: first write the word without repeated letters, then the remaining letters from A to Z. With TIGER you get:

| Plain | A | B | C | D | E | F | G | H | I | J | K | L | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Cipher | T | I | G | E | R | A | B | C | D | F | H | J | K |

| Plain | N | O | P | Q | R | S | T | U | V | W | X | Y | Z |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Cipher | L | M | N | O | P | Q | S | U | V | W | X | Y | Z |

[Alphabet with the keyword TIGER](?mode=tausch&sa=TIGERABCDFHJKLMNOPQSUVWXYZ&kw=TIGER)

**Still insecure.** Trying all 26! tables takes far too long. But Eve does not need to. Substitution does not change the **frequencies**, it only renames the letters. If R is the most frequent letter in a longer ciphertext, R probably stands for E. Then Eve guesses the next frequent letters and short words. This method is called **frequency analysis**.

**Remember:** a large key space is necessary, but not enough.

## Encrypting twice?

If you encrypt first with 5 and then with 8, you get the same as with the **single** key 13. The shifts add up. Eve still has to try only 25 keys. [Encrypt twice: 5 and 8](?mode=sicher&th=doppelt&k=5&bu=A)

A special case is **ROT13**: key 13. Applied twice it is 26 places, so the plaintext is back. The same tool encrypts and decrypts. ROT13 protects nothing. It only hides text that you should not read by accident, for example a solution. [ROT13 on the disc](?mode=scheibe&k=13&bu=H)

## Kerckhoffs's principle

In 1883 the cryptologist Auguste Kerckhoffs stated a rule that still applies today:

**A good method stays secure even if everyone knows it. Only the key has to stay secret.**

Why? Sooner or later a method becomes known. Changing it is hard work. A new key is chosen quickly. Also, only public methods can be checked by many experts.

In the view "How secure?" you see what Eve can do with different knowledge. [Eve knows the method](?mode=sicher&th=kerck&vf=caesar&wi=verfahren)

**Modern methods** are public and checked by many people. They have huge key spaces and change the text so strongly that no frequencies are left over. They are used, for example, when you open websites. The simulation does not explain their calculations. [Compare key spaces](?mode=sicher&th=raum)

## How to use the simulation

- **Cipher disc:** drag the inner disc to change the key. Tap a letter to translate it.
- **Encrypt and decrypt:** enter your own text, choose direction and key, follow it step by step with "Next letter". "Let someone break the ciphertext" takes you to "Break it".
- **Break it:** try keys. For a riddle press "This is the plaintext" when you are sure. You can also enter your own ciphertext.
- **Any substitution:** tap two fields, their cipher letters change places. "Shuffle the alphabet", "Use the keyword" and "Back to Caesar" help.
- **How secure?:** compare key spaces, encrypt twice, "What does Eve know?". The attempts per second are an **assumption** that you can change.
- **Practice:** 12 kinds of tasks on two levels.

## Try it out

1. [Disc with key 3](?mode=scheibe&k=3&bu=E): what does E become? And X?
2. [Encrypt a message](?mode=text&k=3): follow it letter by letter.
3. [Decrypt with key 3](?mode=text&di=ent&k=3&t=YHQL%20YLGL%20YLFL): which famous sentence is it?
4. [Break it: riddle 6](?mode=knacken&rn=6): how many keys do you need?
5. [Your own ciphertext](?mode=knacken&gq=eigen&ct=AOL%20JHA): break it and check with the frequency hint.
6. [Shuffled alphabet](?mode=tausch&sa=QKVZNBXDRHYCTPMAGWOLJFSUIE&t=BANANA): how often does the letter for A occur?
7. [Encrypt twice](?mode=sicher&th=doppelt&k=13&k2=13&bu=A): what do 13 and 13 give?
8. [Practice: 12 kinds of tasks](?mode=ueben&qn=1): six at basic level, six at advanced level.

## Tasks

Calculate or guess first, then check with the simulation.

**Basic level**

**1. Encrypt.** Encrypt TREE with key 5. [Check](?mode=text&k=5&t=TREE&_hide=1)

<details>
<summary>Solution</summary>

T → Y, R → W, E → J, E → J. The ciphertext is **YWJJ**. With numbers: T = 19, 19 + 5 = 24 = Y.

</details>

**2. Decrypt.** The ciphertext WGLSSP was made with key 4. What is the plaintext? [Check](?mode=text&di=ent&k=4&t=WGLSSP&_hide=1)

<details>
<summary>Solution</summary>

Move every letter 4 places back: W → S, G → C, L → H, S → O, S → O, P → L. The plaintext is **SCHOOL**.

</details>

**3. Find the key.** The plaintext letter E becomes B. Which key was used? Turn the disc until B is below E: [Check](?mode=scheibe&k=0&bu=E&_hide=1)

<details>
<summary>Solution</summary>

E = 4, B = 1. 1 − 4 = −3. That is negative, so add 26: −3 + 26 = 23. The key is **23**. Test: 4 + 23 = 27, 27 − 26 = 1 = B.

</details>

**4. Prepare a text.** Prepare "Miss Müller is in room 8" and encrypt it with k = 5. What can Eve still read? [Check](?mode=text&k=5&t=Miss%20M%C3%BCller%20is%20in%20room%208&_hide=1)

<details>
<summary>Solution</summary>

Prepared: **MISS MUELLER IS IN ROOM 8**. Ciphertext: **RNXX RZJQQJW NX NS WTTR 8**. The digit 8 stays readable. Eve also sees the word lengths 4, 7, 2, 2, 4 and 1. And the double letters remain: XX for SS, QQ for LL, TT for OO.

</details>

**5. Break it.** An intercepted text was encrypted with Caesar. Try keys until a sentence appears. Give plaintext and key. [Check](?mode=knacken&rn=3&_hide=1)

<details>
<summary>Solution</summary>

The ciphertext is JXU SQJ YI IBUUFYDW ED JXU MQHC HEEV. With key **16** you get **THE CAT IS SLEEPING ON THE WARM ROOF**. The first word JXU helps: a short word at the start is often THE.

</details>

**Advanced level**

**6. Encrypting twice.** HELLO is encrypted first with k = 19, then with k = 12. Which single key gives the same ciphertext? Which second key would have given back the plaintext? [Check](?mode=sicher&th=doppelt&k=19&k2=12&bu=H&_hide=1)

<details>
<summary>Solution</summary>

19 + 12 = 31, 31 − 26 = **5**. HELLO becomes MJQQT, just as with k = 5. The second key **7** leads back to the plaintext, because 19 + 7 = 26.

</details>

**7. ROT13.** Encrypt HELLO WORLD with k = 13 and then once more. Explain which keys allow the same calculation for encrypting and decrypting. [Check](?mode=text&k=13&t=HELLO%20WORLD&_hide=1)

<details>
<summary>Solution</summary>

With k = 13, HELLO WORLD becomes **URYYB JBEYQ**. Applied once more you get HELLO WORLD again. For encrypting twice to give the plaintext, 2 · k must be divisible by 26. Between 0 and 25 this is only true for **k = 0** (changes nothing) and **k = 13**.

</details>

**8. Keyword.** Encrypt TREE with the keyword alphabet for TIGER. [Check](?mode=tausch&sa=TIGERABCDFHJKLMNOPQSUVWXYZ&kw=TIGER&t=TREE&_hide=1)

<details>
<summary>Solution</summary>

Alphabet: TIGERABCDFHJKLMNOPQSUVWXYZ. T → S, R → P, E → R, E → R, so **SPRR**. The double E stays a double letter. Substitution keeps this pattern.

</details>

**9. Key space.** A computer tries 10⁹ keys per second (assumption). How long does it take at most to try all 26! substitution tables? Why is substitution still insecure? [Check](?mode=sicher&th=raum&rt=9&_hide=1)

<details>
<summary>Solution</summary>

26! ≈ 4.03 · 10²⁶. Divided by 10⁹ that is about 4.03 · 10¹⁷ seconds, so roughly **1.3 · 10¹⁰ years** (a year has about 3.16 · 10⁷ seconds). On average half is enough. It is still insecure, because Eve uses the frequencies and does not need to try everything.

</details>

**10. Using frequencies.** The ciphertext ZLCLU NYLLU AYLLZ ULHY AOL ZLH comes from an English sentence. Find the key without trying all of them. Can this method also fail? Test it with WEQ LEW E FERERE EX RSSR. [Check](?mode=knacken&gq=eigen&ct=ZLCLU%20NYLLU%20AYLLZ%20ULHY%20AOL%20ZLH&ht=1&_hide=1)

<details>
<summary>Solution</summary>

The most frequent letter is L (9 times). If L stands for E, then k = 11 − 4 = **7**. The plaintext is SEVEN GREEN TREES NEAR THE SEA.

In the second text E is the most frequent (7 times). If it stood for E, k would be 0, and that makes no sense. The right key is k = 4: **SAM HAS A BANANA AT NOON**. Here A is more frequent than E. Short and unusual texts do not fit the statistics.

</details>

**11. Small alphabet.** A language has only the letters A, B, C, D, E. How many substitution tables are there? How many Caesar keys that change something? [For comparison: the table with 26 letters](?mode=tausch&_hide=1)

<details>
<summary>Solution</summary>

Substitution tables: 5 · 4 · 3 · 2 · 1 = 5! = **120**. One of them changes nothing, so 119 change something. Caesar with 5 letters only has the keys 1 to 4, so **4**. Every shift is one of the 120 tables.

</details>

**12. Kerckhoffs.** A group says: "Our method is secure because we keep it secret." Comment on this. [Eve knows only the ciphertext](?mode=sicher&th=kerck&vf=caesar&wi=nichts&_hide=1)

<details>
<summary>Solution</summary>

A secret about the method rarely lasts long. Members leave the group, devices get lost, ciphertexts are studied. Once the method is known, everything has to be invented again. Also, nobody independent has checked it. A public, checked method with a secret key that is easy to change is better.

</details>

## Unplugged: build a disc

**Material:** two cardboard circles (one a little smaller), a paper fastener, pens.

1. Divide both circles into 26 equal pieces. Each piece is about 13.8 degrees wide. A template with marks helps.
2. Write A to Z clockwise on the large circle, and also on the small one.
3. Put the small circle in the middle and join both with the fastener.
4. Turn the small circle until the key letter is below the A of the large one.

**Without crafting:** two paper strips with the alphabet are enough. Write the inner strip twice in a row and slide it.

**Game:** pairs write a short message, encrypt it and swap. A third person is Eve and may try all keys. How long does she need?

## For teachers

**Use:** Caesar is a good start into cryptology. All you need is the alphabet and some addition. The calculation with mod 26 can follow later.

**Link to educational standards (draft, still to be checked):** In general terms the simulation supports applying and analysing algorithms, representing data, arguing about security and judging protective measures when handling data.

**Lesson plan:**

| Phase | Content | Material |
|---|---|---|
| Opening | How do you send a secret message? Clarify terms | Cipher disc, unplugged disc |
| Work 1 | Encrypt and decrypt, numbers | "Encrypt and decrypt", tasks 1 to 4 |
| Work 2 | Attack: brute force | "Break it", task 5 |
| Deepening 1 | Substitution, frequencies | "Any substitution", tasks 8 to 11 |
| Deepening 2 | Security, Kerckhoffs | "How secure?", tasks 6, 7 and 12 |
| Wrap-up | Compare the methods | "Practice" |

**Typical misconceptions:**

| Misconception | What is right | Disproved in |
|---|---|---|
| "A large key space means secure." | Substitution has 26! keys and can still be attacked via frequencies. | [Key spaces](?mode=sicher&th=raum) |
| "Encrypting twice is twice as secure." | Two shifts are one shift again. | [Encrypt twice](?mode=sicher&th=doppelt&k=4&k2=11&bu=A) |
| "A secret method is best." | Only the key has to stay secret. | [What does Eve know?](?mode=sicher&th=kerck&vf=modern&wi=verfahren) |
| "Encoding and encrypting are the same." | Encoding changes the form without any secret. | Section "What is it about?" |
| "Spaces and numbers do not matter." | They give away word lengths and values. | [Digits and words](?mode=text&k=4&t=MEET%20AT%2015) |
| "Key 26 makes it especially secret." | Shifting 26 places changes nothing, like 0. | [Disc with key 0](?mode=scheibe&k=0) |

**Limits of the simulation:** the alphabet has only 26 letters. The frequency values are averages from text collections; short texts differ. The number of attempts per second is an assumption. "Secure" in "How secure?" is simplified: no practical attack is known and the key is random and long enough.

**Differentiation:** tasks 1 to 5 are basic level, 6 to 12 advanced level. Support comes from the disc, the numbers (A = 0) and the step-by-step view. Stronger groups study frequency analysis on their own texts. The links carry the settings and can be handed out directly. Make sure the texts contain no private information.
