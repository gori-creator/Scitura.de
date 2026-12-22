---
description: "Finite automata: turnstile, traffic lights and drinks machine, checking words, transition table and state diagram, designing your own automata and checking them for all words, limits of the model, practice tasks."
---

## What is it about?

A **turnstile** at the swimming pool is locked. You insert a coin: now it is unlocked. You walk through: it is locked again. That is all the turnstile has to know.

Three words describe this:

- A **state** is the situation the device is in right now, for example "locked" or "unlocked".
- An **event** is something that happens from outside, for example "coin" or "push".
- A **transition** says which state the device moves to after an event. It can also be the same state.

| State | Event | New state |
|---|---|---|
| locked | coin | unlocked |
| locked | push | locked |
| unlocked | coin | unlocked |
| unlocked | push | locked |

The most important point: **the state is the whole memory.** The turnstile does not know how many coins have come in or who walked through. It only knows "locked" or "unlocked". If there are only finitely many states, the model is called a **finite automaton** (or finite state machine).

## Everyday automata

Many devices can be described like this. In the view "Everyday automaton" you trigger events and see device and diagram change state together.

| Device | States | Events | What the model leaves out |
|---|---|---|---|
| Turnstile | locked, unlocked | coin, push | A second coin is lost: two states cannot count. |
| Lamp with button | off, dim, bright | press | holding the button to dim |
| Pedestrian lights | cars green, cars amber, walk, red-amber | button, time up | more phases, such as a clearing time with red for everyone |
| Door code 1 3 2 | nothing yet, 1 correct, 1 3 correct, open | 1, 2, 3 | a real lock counts failed attempts and blocks |
| Drinks machine (€1.50) | €0, €0.50, €1, paid | 50 ct, €1, take | no change |
| Lift | ground floor, 1st floor, 2nd floor | up, down | doors, travel time, calls from other floors |

**Door code with a wrong try.** The door opens as soon as the **last three** keys were 1, 3, 2. You type 1, 2, 1, 3: after the 1 it is "1 correct". The 2 does not fit, so it is "nothing yet" again. The next 1 and the 3 lead to "1 3 correct". With a 2 the door is open. So the automaton does not remember the whole input, only how far the code already matches.

**Drinks machine.** The state is the amount paid. If you are at €1 and put in another €1, it is "paid". The €0.50 too much is gone. For change you would need an automaton that also **outputs** something.

**Modelling means leaving out.** An automaton shows only what matters for the question. Write down what is missing.

## Checking words

Now the events are called **symbols**. A few terms:

| Term | Meaning | Example |
|---|---|---|
| **alphabet** | the allowed symbols | {a, b} or {0, 1} |
| **word** | a sequence of symbols from the alphabet | abba |
| **empty word ε** | the word without symbols | ε |
| **language** | a set of words | all words that end with a |

An automaton that checks words is called an **acceptor** (also **recogniser**). It has:

- exactly one **start state**, marked with a **start arrow**,
- any number of **accepting states** (also **final states**), drawn as a **double circle**.

This is how it checks a word: it begins in the start state and reads the word **from left to right**, symbol by symbol. Every symbol leads along an arrow to the next state.

The word is **accepted** if an accepting state is reached **after the last symbol**. Being in an accepting state along the way does not count. For the empty word the automaton reads nothing: it is accepted exactly if the start state is an accepting state.

The language of an automaton is the set of all words it accepts.

## The convention on this page: missing arrows

Not every arrow is always drawn. On this page the rule is:

**If an arrow is missing, the automaton goes into an invisible error state. Nothing leads out of it. The word is not accepted.**

The error state is also called **trap state**, **sink state** or **dead state**. It is not an accepting state.

A **complete DFA** (deterministic finite automaton) has **exactly one** transition for **every state and every symbol**. Some textbooks require this. Then the error state has to be drawn: in the view "Design and check" the button **"Add the error state"** does that. For complete automata **the error state counts**. Example "starts with ab": without error state 3 states are enough, a complete one needs 4.

## Table and diagram

The **state diagram** shows circles and arrows. The **transition table** shows the same in rows and columns: row = from which state, column = which symbol, entry = to where. No entry ("–") means: no arrow. If an arrow carries "a, b", these are **two** transitions.

Example "contains ab", with q0 as start state and q2 as accepting state:

| δ | a | b |
|---|---|---|
| → q0 | q1 | q0 |
| q1 | q1 | q2 |
| * q2 | q2 | q2 |

→ marks the start state, * an accepting state. The states remember: q0 "nothing yet", q1 "last was an a", q2 "found ab".

### The formal description

An acceptor is a **5-tuple** (Q, Σ, δ, q0, F):

| Symbol | Meaning | In the example |
|---|---|---|
| Q | set of states | {q0, q1, q2} |
| Σ | alphabet (sigma) | {a, b} |
| δ | transition function (delta) | the table above |
| q0 | start state | q0 |
| F | set of accepting states | {q2} |

δ(q1, b) = q2 means: in q1 the symbol b leads to q2. For the word baab we get q0 → q0 → q1 → q1 → q2. At the end it is q2, so baab is in the language.

## Designing automata

A good recipe starts with one question: **what do I have to remember?** The states are the memo notes.

1. Think about which information about what has been read matters.
2. Each answer gets a state. Give it a name in your head.
3. Choose the start state (nothing read yet).
4. Draw an arrow for every state and every symbol: what do I know afterwards?
5. Mark the accepting states: when would the word be right if it ended now?
6. Test with short words, including ε.

The simulation compares your automaton with the language for **all** words, not just samples. If it is wrong, it names a shortest **counterexample**: a word that is treated wrongly.

**Smallest number of states:**

| Language | What has to be remembered | States |
|---|---|---|
| even number of a | even or odd | 2 |
| contains ab | nothing, last was a, found ab | 3 |
| binary number divisible by 3 | remainder 0, 1 or 2 | 3 |

**Binary numbers and remainders.** If you append a digit to a number, n becomes 2 · n + digit. The same holds for the remainder: new remainder = (2 · r + digit) modulo 3. So three states are enough, however long the number is. The empty word counts as the number 0 here.

**Why not fewer?** Two words need different states if there is a continuation for which exactly one of the two extended words belongs to the language. Task 11 shows this.

## Limits of finite automata

Finitely many states **cannot count without limit**. So there is no finite automaton for:

- **aⁿbⁿ:** first some a, then equally many b.
- **Brackets:** every opening bracket needs a closing one later, in the right order. **Palindromes** (the same forwards and backwards) do not work either.
- **as many a as b:** the difference can grow without limit.

Such languages need a model with more memory, for example the **pushdown automaton**: an automaton with a stack. It is only an outlook and not covered here.

**And real computers?** Every computer has only finitely much memory. In principle it therefore has finitely many states, but unimaginably many. For such questions a model with unlimited memory is usually more useful, such as the Turing machine.

## Common misconceptions

| Misconception | Correct is | Disproved in |
|---|---|---|
| "Accepting state means the automaton stops." | It keeps reading as long as there are symbols. | "Check a word": [contains ab, word abab](?mode=wort&wa=ab&w=abab) |
| "Once in an accepting state, the word is accepted." | Only the state after the last symbol counts. | "Check a word": [ends with a, word ab](?mode=wort&wa=enda&w=ab) |
| "There may be only one accepting state." | There may be several. | "Design and check": [at most two a](?mode=bauen&zl=max2), show solution |
| "The start state cannot be an accepting state." | It can: then ε is accepted. | "Check a word": [even number of a, empty word](?mode=wort&wa=gerade&w=) |
| "The automaton remembers the whole word." | It only knows its state. | "Check a word": [binary number 110110110110](?mode=wort&wa=bin3&w=110110110110) with 3 states |
| "More states are better." | For the same language, smaller is clearer. | "Design and check": [correct but too large](?mode=bauen&zl=enda&cb=058010c4112j8010) |

## Limits of the model

- The automata are **deterministic**: for every state and symbol there is at most one arrow. Non-deterministic automata do not occur here.
- They output nothing. Automata with output are a topic of their own.
- Time plays no role. "Time up" is just an event for the traffic lights.
- In the language "decimal number" the symbol **z** stands for any digit.
- The editor allows at most 8 states. Words have at most 12 symbols.

## How to use the simulation

- **Everyday automaton:** choose a device, tap events. The history shows every step.
- **Check a word:** enter or tap a word, guess first, then read symbol by symbol. With "Hide the rule" you guess the language.
- **Table and diagram:** fill in the table for a diagram or draw the arrows for a table.
- **Design and check:** tap a state, tap a symbol, tap the target. The simulation checks all words and shows a counterexample.
- **Practice:** 12 kinds of tasks on two levels.

## Try it out

1. [Turnstile: coin, then push](?mode=alltag&ea=kreuz): what happens with two coins?
2. [Pedestrian lights](?mode=alltag&ea=ampel&ev=TZ): press the button again. Does anything change?
3. [Door code with a wrong try](?mode=alltag&ea=tuer&ev=1213): which key opens the door now?
4. [Drinks machine](?mode=alltag&ea=trank&ev=ZE): what happens if you put in more money?
5. [Contains ab: word baab](?mode=wort&wa=ab&w=baab): predict every state.
6. [Error state](?mode=wort&wa=anfab&w=bab): why does the later ab not help?
7. [Check an input: decimal number](?mode=wort&wa=komma&w=zz,z): try two commas.
8. [Riddle](?mode=wort&wa=drei&rv=1&w=abaa): which language is this?
9. [Table for a diagram](?mode=tabelle&ri=tab&tn=3) and [diagram for a table](?mode=tabelle&ri=graph&tn=5).
10. [Design: even number of a](?mode=bauen&zl=gerade): how many states do you need?
11. [Free design](?mode=bauen&zl=frei&al=ab): build an automaton and test words.
12. [Practice: 12 kinds of tasks](?mode=ueben&qn=1): six kinds at basic level, six at advanced level.

## Tasks

Always guess first, then check with the simulation.

**Basic level**

**1. Turnstile.** The turnstile is locked. Then this happens: coin, push, push, coin, coin. In which state is it afterwards? [Check](?mode=alltag&ea=kreuz&_hide=1)

<details>
<summary>Solution</summary>

locked → (coin) unlocked → (push) locked → (push) locked → (coin) unlocked → (coin) unlocked. At the end it is **unlocked**. The second coin did nothing.

</details>

**2. Drinks machine.** You pay €1 and then €1. Which state is reached, and what happens to the money? Which sequences of coins get you to "paid" with exactly €1.50? [Check](?mode=alltag&ea=trank&_hide=1)

<details>
<summary>Solution</summary>

After the first euro it is at "€1", after the second at **"paid"**. The €0.50 too much is lost, because the machine gives no change. Exactly €1.50 is: 50 ct and €1, €1 and 50 ct, or 50 ct three times.

</details>

**3. Contains ab.** Which of these words does the automaton accept: baab, bba, aaab, ε? [Check](?mode=wort&wa=ab&w=bba&_hide=1)

<details>
<summary>Solution</summary>

**baab** and **aaab** are accepted: both contain ab. **bba** ends in q1, **ε** stays in q0. Neither is an accepting state.

</details>

**4. Guess first, then check.** The automaton "binary number divisible by 3" reads 1001 and then 1011. First guess whether it accepts the words. Then check symbol by symbol. [Check](?mode=wort&wa=bin3&w=1001&_hide=1)

<details>
<summary>Solution</summary>

1001 is the number 9. The remainders after each symbol are 1, 2, 1, 0. At the end the remainder is 0, so it is **accepted**. 1011 is the number 11, remainders 1, 2, 2, 2. At the end the remainder is 2, so it is **not accepted**.

</details>

**5. Paper task.** Draw the state diagram for this table. The start state is q0, the accepting state is q2. Which of the words aab, abb and abab are accepted? Describe the language. Check your diagram in the [free editor](?mode=bauen&zl=frei&al=ab&_hide=1).

| δ | a | b |
|---|---|---|
| → q0 | q1 | q0 |
| q1 | q1 | q2 |
| * q2 | q1 | q0 |

<details>
<summary>Solution</summary>

aab: q0 → q1 → q1 → q2, **accepted**. abb: q0 → q1 → q2 → q0, **not accepted**. abab: q0 → q1 → q2 → q1 → q2, **accepted**. The language: all words that **end with ab**.

</details>

**Advanced level**

**6. 5-tuple.** Describe the automaton "even number of a" as (Q, Σ, δ, q0, F). [Check](?mode=wort&wa=gerade&w=abab&_hide=1)

<details>
<summary>Solution</summary>

Q = {q0, q1}, Σ = {a, b}, start state q0, F = {q0}. δ(q0, a) = q1, δ(q0, b) = q0, δ(q1, a) = q0, δ(q1, b) = q1. q0 means "even number of a", q1 "odd number of a". abab has two a and is accepted.

</details>

**7. At most two a.** Design an automaton for all words with at most two a. How many states do you need without and with the error state? [Editor](?mode=bauen&zl=max2&_hide=1)

<details>
<summary>Solution</summary>

Memo notes: 0, 1 or 2 a read. All three are **accepting states**. q0 –a→ q1 –a→ q2, each b stays in its state, and at q2 the arrow for a is missing. That is **3 states**. Completed, the error state is added: **4 states**.

</details>

**8. Modelling: password rule.** A password consists of letters and digits. It is valid if it has **at least three characters** and contains **at least one digit**. Use a for "letter" and b for "digit". Design an automaton. What does the model leave out? [Free editor](?mode=bauen&zl=frei&al=ab&_hide=1)

<details>
<summary>Solution</summary>

We remember the length (0, 1, 2, 3 or more) and whether a digit has appeared. Without a digit, however, it does not matter whether there are 2 or more characters: with the first digit the password is valid. So 6 states are enough:

| State | means | on a | on b |
|---|---|---|---|
| → q0 | nothing read | q1 | q3 |
| q1 | 1 character, no digit | q2 | q4 |
| q2 | 2 or more, no digit | q2 | q5 |
| q3 | 1 character, with digit | q4 | q4 |
| q4 | 2 characters, with digit | q5 | q5 |
| * q5 | 3 or more, with digit | q5 | q5 |

Only q5 is accepting. Examples: aab and baa are accepted, aaa and ab are not. If you use two states for "2 characters" and "3 or more without a digit", you get 7: also correct, but not the smallest. Left out are, for example, special characters, upper and lower case, a maximum length and common insecure passwords.

</details>

**9. Find the mistake.** This automaton should recognise all words that end with ab. It has a mistake. Find the **shortest** counterexample and repair the automaton. [Faulty automaton](?mode=bauen&zl=frei&al=ab&cb=05b010c4012jb100&_hide=1)

<details>
<summary>Solution</summary>

The shortest counterexample is **abab**. The path is q0 → q1 → q2 → q0 → q0. At the end it is q0, although abab ends with ab. The arrow from q2 with a is wrong: it leads to q0 but has to lead to **q1**, because this a can start a new ab. To check: [with the task "ends with ab"](?mode=bauen&zl=endab&cb=05b010c4012jb100).

</details>

**10. Remember two things.** Design the automaton for "even number of a, odd number of b". How many states are needed? Is abbab in the language? [Free editor](?mode=bauen&zl=frei&al=ab&_hide=1)

<details>
<summary>Solution</summary>

Two properties are remembered: a even or odd, b even or odd. That makes 2 · 2 = **4 states**. The start is "a even, b even", the accepting state is "a even, b odd". Every a switches the first property, every b the second. abbab has 2 a and 3 b, so it is **in the language**.

</details>

**11. Why not fewer?** Explain why an automaton for "ends with ab" needs at least 3 states. [Free editor](?mode=bauen&zl=frei&al=ab&_hide=1)

<details>
<summary>Solution</summary>

Look at the words ε, a and ab. They must end in three different states:

- ε and ab: ab is in the language, ε is not.
- a and ab: ab is in the language, a is not.
- ε and a: append a b to both. ab is in the language, b is not.

If two of these words ended in the same state, the automaton would also treat their extensions the same way. That would be wrong. So you need **at least 3**, and 3 are enough (task 5).

</details>

**12. Limits.** Why is there no finite automaton for aⁿbⁿ?

<details>
<summary>Solution</summary>

Assume an automaton has k states. Read a, aa, aaa and so on up to k + 1 symbols a. Two of these words, say i and j symbols a with i ≠ j, end in the **same state**. Append i symbols b to both. From there the automaton behaves the same, so it ends in the same state both times. But aⁱbⁱ belongs to the language and aʲbⁱ does not. Contradiction: the automaton treats one of them wrongly.

</details>

## Unplugged: without a computer

**The room as an automaton.** Put sheets with the states on the floor and stick arrows of tape with a and b between them. One child is the automaton. The others call out letters. After the last letter everyone checks: is the child on an accepting state (double circle)? Then swap the rule.

**Guess the secret language.** One group invents a rule and draws the automaton. The other group names words and only hears "yes" or "no".

## For teachers

**Use:** The simulation fits state models from grade 5 to 7 (everyday automata) and theoretical computer science in upper secondary (formal languages, acceptors).

**Link to educational standards (draft, still to be checked):** In general terms the simulation supports modelling processes with states, representing them in diagrams and tables, arguing about equivalence and limits, and testing solutions.

**Sequence:**

| Stage | Content | Examples and tasks |
|---|---|---|
| Start | state, event, transition | everyday automata, tasks 1 and 2 |
| Languages | words, accepting states | "Check a word", tasks 3 and 4 |
| Representing | table and diagram, 5-tuple | tasks 5 and 6 |
| Designing | memo notes, finding mistakes | tasks 7 to 10 |
| Extension | minimality, limits | tasks 11 and 12 |

**On the convention:** If the textbook requires complete automata, the button "Add the error state" makes the error state visible.

**Differentiation:** Tasks 1 to 5 are basic level, 6 to 12 advanced. Step-by-step reading, the hint and the solution in "Design and check" provide support. The links carry the settings and can be handed out directly.
