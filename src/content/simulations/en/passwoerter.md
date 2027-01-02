---
description: "Secure passwords: character set to the power of length, time to try out, dictionary attack, passphrases, password manager, two-factor login, practice tasks."
---

## What is it about?

A password protects an account like a lock protects a door. Whoever wants to get in has to **guess** or **try out**, or gets the password another way: by theft at a service or through a fake page. This simulation shows what makes a password strong and which habits protect you.

**Important: you never type one of your own passwords into this simulation.** All examples are invented and fixed. **Never** test real passwords on any website, not even on a “password checker”. You do not know what happens to your input: it may be stored, read or passed on. Strength can be judged without typing anything: by length, randomness and origin.

| Term | Meaning |
|---|---|
| **character set** | the characters to choose from, e.g. 26 lower-case letters |
| **length** | how many characters the password has |
| **brute force** | trying all possibilities one after another |
| **dictionary attack** | trying known passwords, words and patterns first |
| **passphrase** | several randomly chosen words in a row |
| **password manager** | program that stores a separate password for every account |
| **second factor** | an additional proof besides the password |
| **phishing** | a fake page or message that grabs your login data |

## How many possibilities are there?

A combination lock with 4 wheels and the digits 0 to 9 has $10 \cdot 10 \cdot 10 \cdot 10 = 10^4 = 10{,}000$ settings. In general, for a **randomly** chosen password:

$$\text{possibilities} = \text{character set}^{\,\text{length}}$$

| Characters | Set | Length 4 | Length 8 |
|---|---|---|---|
| digits | 10 | 10,000 | 100 million |
| lower-case letters | 26 | 456,976 | 210 billion |
| plus capitals | 52 | 7.3 million | 53 trillion |
| plus digits | 62 | 15 million | 220 trillion |
| plus symbols | 94 | 78 million | 6.1 quadrillion |

[Number lock against letter lock](?mode=moeglich&zs=z&n=4&zs2=k&n2=4)

**One more character or more kinds?** Every extra character multiplies the possibilities by the whole set. So length almost always beats decoration: 12 random lower-case letters have about 16 times as many possibilities as 8 characters from all 94. [Short and complicated against long](?mode=moeglich&zs=alle&n=8&zs2=k&n2=12)

**Wrong idea: twice as long means twice as safe.** From 6 to 12 lower-case letters, 309 million possibilities become about 95 quadrillion: 309 million **times** as many. [Twice as long](?mode=moeglich&zs=k&n=6&zs2=k&n2=12)

## How long does trying out take?

**On average** the password is found after **half** of all possibilities have been tried. The time is

$$t = \frac{\text{possibilities} \div 2}{\text{tries per second}}$$

How fast an attacker can try is an **assumption** and depends on the situation:

| Situation | assumed tries |
|---|---|
| login page that locks after mistakes | 10 per hour |
| login page without brake | 10 per second |
| stolen database, slow hash method | 10,000 per second |
| stolen database, fast hash method | 10 billion per second |

A login page can slow attackers down. But if the database has been stolen, the attacker tries on their own computers without any lock. There the passwords are, at best, stored as **hash values** with a **salt**, a random ingredient per account. The simulation “Hash values and digital signatures” shows how this works.

[Login page with lock](?mode=dauer&zs=z&n=6&r=sperre) or [stolen database](?mode=dauer&zs=alle&n=8&r=schnell) or [16 lower-case letters](?mode=dauer&zs=k&n=16&r=schnell)

## The dictionary attack

People rarely choose at random. Attackers use this and try in a **clever order**:

1. a **list of common passwords**,
2. **word plus number** or symbol (Sommer2025, Schatz!),
3. **replaced letters** (a → @, o → 0, e → 3),
4. only then **all character strings**.

| Example | attempt |
|---|---|
| 123456 | 1 |
| Sommer2025 | about 500 |
| P@ssw0rt | about 9,000 |
| kx7q (random but short) | about 9 million |
| r8#Lq2vW (random, 8 characters) | about 1.2 quadrillion |

The words are German (“Sommer” means summer, “Passwort” means password). The numbers only hold for the small lists of this learning model. Real attackers have much larger lists and more rules; the order stays the same. [P@ssw0rt under attack](?mode=woerter&bsp=e5&r=seite&st=4)

**Wrong idea: “P@ssw0rt is safe because it contains symbols.”** The replacements are known and tried too.

**Wrong idea: “Passwords have to be changed all the time.”** Raising only the number each time (Sommer2025 → Sommer2026) is broken one try later. Today the advice is: **change when there is suspicion**, then at once and to something new. [See Sommer2026](?mode=woerter&bsp=e4&r=seite&st=3)

## Passphrases and mnemonic sentences

Long passwords are hard to remember, a **passphrase** is not: you throw dice to pick words from a list, for example “anchor-cloud-oven-bridge-sail”. With a list of 7776 words (five dice per word):

$$\text{possibilities} = \text{list length}^{\,\text{number of words}} = 7776^5$$

That is about 28 quintillion. It is the **list length to the power of the number of words**, not the other way round. What matters is **chance**: a sentence you made up, a song line or a quote is often on attack lists already. [Throw dice](?mode=saetze&art=wuerfel&w=5&wl=7776&wn=1&st=99)

A **mnemonic sentence** helps to remember a short password: “My dog Rex eats 2 sausages every single morning!” becomes “MdRe2sesm!”. Never use this sentence, it is public here. [See a mnemonic sentence](?mode=saetze&art=merk&sz=1)

## Password manager

Nobody remembers 50 random passwords for 50 accounts. A **password manager** creates and stores them encrypted. You only remember one **master password**, ideally a passphrase made with dice, and switch on a second factor for it. Some browsers and operating systems include a manager. [See the manager](?mode=saetze&art=manager&wn=1)

## One password for everything?

If **one** service is hacked, programs try the stolen pairs of e-mail address and password at many other services. Whoever uses the same one everywhere loses everything. The **e-mail account** is especially critical: new passwords for other accounts can be requested through it.

- [One password for everything, gaming forum hacked](?mode=konten&wv=gleich&dienst=spiele&tf=0&st=4)
- [A separate one for every account](?mode=konten&wv=eigen&dienst=spiele&tf=1&st=4)

**Wrong idea: “One strong password is enough for all accounts.”** Strength does not help if the password was stolen at one service.

**Wrong idea: “Nobody cares about my account.”** Attacks run automatically. An unimportant account is often the door to important ones.

## Two-factor login

A **factor** is a kind of proof:

| Factor | Example |
|---|---|
| **knowledge** | password, PIN |
| **possession** | smartphone with code app, security key, chip card |
| **biometric feature** | fingerprint, face |

Two-factor means **two different kinds**. Two passwords are only one factor. The fingerprint is checked on your own device and unlocks the confirmation there.

| Attack | password only | password and code | password and fingerprint |
|---|---|---|---|
| password stolen | attacker in | stopped | stopped |
| smartphone stolen, password unknown | stopped | stopped | stopped |
| password and unlocked smartphone | attacker in | attacker in | stopped |
| real-time phishing | attacker in | attacker in | attacker in |

**Real-time phishing:** a fake page passes everything you type or confirm on to the real page at once. So always **check the address** and reject requests you did not start yourself.

**Passkeys** replace the password with a key pair on your device. The login is bound to the real address, so the fake does not work. The simulation on asymmetric encryption shows the idea of key pairs.

[Code protects](?mode=faktor&f2=code&an=pw&st=4) or [phishing despite a code](?mode=faktor&f2=code&an=phishing&st=4)

## Try it out

1. [Compare two locks](?mode=moeglich&zs=z&n=4&zs2=k&n2=4): how many number wheels are needed to beat 4 letters?
2. [Time at 10 per second](?mode=dauer&zs=z&n=4&r=seite): estimate first.
3. [Dictionary attack](?mode=woerter&bsp=e6&r=seite&st=1): in which stage does F3ri3n! fall?
4. [Throw dice](?mode=saetze&art=wuerfel&w=4&wl=2000&wn=2&st=1): draw the words one by one.
5. [Accounts with two passwords](?mode=konten&wv=zwei&dienst=laden&tf=0&st=1): which fall too?
6. [Login](?mode=faktor&f2=push&an=beides&st=1): does the attacker get in?
7. [Practice: 12 kinds of tasks](?mode=ueben&qn=1): six on basic, six on advanced level.

## Tasks

**Task 1.** How many possibilities does a lock with 3 number wheels have?

<details><summary>Show solution</summary>

10 · 10 · 10 = 1000.

</details>

[Task 1 in the simulation](?mode=moeglich&zs=z&n=3&zs2=z&n2=4&_hide=1)

**Task 2.** Which has more possibilities: 8 characters out of 94 or 12 lower-case letters?

<details><summary>Show solution</summary>

94⁸ ≈ 6.1 · 10¹⁵, 26¹² ≈ 9.5 · 10¹⁶. The 12 lower-case letters have about 16 times as many.

</details>

[Task 2 in the simulation](?mode=moeglich&zs=alle&n=8&zs2=k&n2=12&_hide=1)

**Task 3.** A 4-digit PIN is tried out at 10 tries per second. How long does it take on average?

<details><summary>Show solution</summary>

10,000 ÷ 2 = 5000 tries, divided by 10 is 500 seconds, a good 8 minutes.

</details>

[Task 3 in the simulation](?mode=dauer&zs=z&n=4&r=seite&_hide=1)

**Task 4.** Why is “Sommer2026” after “Sommer2025” not a good choice?

<details><summary>Show solution</summary>

The rule “word plus year” tries both right after each other.

</details>

[Task 4 in the simulation](?mode=woerter&bsp=e4&r=seite&st=1&_hide=1)

**Task 5.** Five words from a list of 7776 words: write the number of possibilities as a power.

<details><summary>Show solution</summary>

7776⁵. Not 5⁷⁷⁷⁶.

</details>

[Task 5 in the simulation](?mode=saetze&art=wuerfel&w=5&wl=7776&wn=3&st=99&_hide=1)

**Task 6.** Two passwords (one for e-mail and learning platform, one for the rest), no second factor, the online shop is hacked. Which accounts fall?

<details><summary>Show solution</summary>

Online shop, gaming forum, chat and photo album (all with the same password). E-mail and learning platform stay safe.

</details>

[Task 6 in the simulation](?mode=konten&wv=zwei&dienst=laden&tf=0&st=1&_hide=1)

**Task 7.** True or false: “With two-factor login nothing can happen to me.”

<details><summary>Show solution</summary>

False. Real-time phishing, or a stolen unlocked device together with a known password, can be enough.

</details>

[Task 7 in the simulation](?mode=faktor&f2=code&an=phishing&st=1&_hide=1)

## For teachers

**Plan for a double lesson**

| Phase | Content | View |
|---|---|---|
| Start | Bicycle combination lock: how long would a thief need? | “Number of possibilities” |
| Work 1 | Set to the power of length, short against long | “Number of possibilities”, “Time to attack” |
| Work 2 | Clever order of an attack | “Dictionary attack” |
| Application | Habits: passphrase, manager, a separate password per account | “Passphrases”, “Reusing” |
| Deepening | Second factor and its limits | “Two-factor login” |
| Wrap-up | Tasks | “Practice” |

**Typical misconceptions** the simulation addresses:

- “P@ssw0rt is safe because it contains symbols.”
- “Short and complicated beats long.”
- “Twice as long means twice as safe.”
- “Passwords have to be changed all the time.”
- “One strong password is enough for all accounts.”
- “Nobody cares about my account.”

**Data protection in class:** let nobody say a real password aloud, write it down or type it into a program. Use only the invented examples. A made-up practice password should not be reused anywhere either.

**Without computers:** each group gets a combination lock or digit cards and measures how many settings it manages in a minute, then estimates the time for the whole lock. With two dice and a word list, passphrases are created.

**Differentiation:** practice tasks 1 to 6 are basic level, 7 to 12 advanced. For younger pupils the number lock, the dictionary attack and the rule “a separate password for every account” are enough.

**Limits of the simulation:** the lists are small, the computing speeds are assumptions, accounts and rules are simplified. Real services have further protection, real attackers further ways. The simulation contains no instructions or tools for attacking accounts.
