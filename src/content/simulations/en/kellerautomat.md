---
description: "Pushdown automaton: stack, bottom symbol and rules step by step, brackets, aⁿbⁿ and mirrored words, why a finite automaton is not enough, build and test your own rules, exercises."
---

## What is it about?

Is the expression `((a+b)·(c−d))` bracketed correctly? To check it you have to remember how many brackets are still open. This number can be arbitrarily large. A **finite automaton** has only finitely many states, so it gets an additional memory: a **stack**.

A stack works like a pile of plates. You can only

- **put** something on top,
- **take** the top item away,
- and see only the **top symbol**.

Whatever lies below becomes visible only when everything above has gone. At the start the **bottom symbol #** lies at the very bottom. If # is on top, the machine knows that the stack is otherwise empty.

## Reading a rule

A rule is written as `δ(q1, b, A) = (q2, ε)`. It means: in state q1, with b as the next input symbol and A on top of the stack, the machine changes to q2 and replaces the A by nothing (ε). So it takes the A away.

| Right-hand side | Effect on the stack (A was on top) |
|---|---|
| (p, AA) | put down one more A |
| (p, BA) | put a B on top of the A |
| (p, A) | stack unchanged |
| (p, ε) | take the A away |

The stack word is written with the **top symbol on the left**. If ε stands in place of the input symbol, it is an **ε move**: nothing is read.

## The structure as a seven-tuple

M = (Q, Σ, Γ, δ, q0, #, F)

| Part | Meaning |
|---|---|
| Q | finite set of states |
| Σ | input alphabet |
| Γ | stack alphabet (including #) |
| δ | transition function, the rules |
| q0 | start state |
| # | bottom symbol of the stack |
| F | set of final states |

[See the structure for aⁿbⁿ](?mode=aufbau&m=anbn)

**Conventions of this page:**

- The machine is **deterministic**: at most one rule fits each situation (state, input, top symbol).
- It **accepts by final state**: the input has been read completely and a state of F is reached. Some books require an **empty stack** instead.
- If no rule fits while input remains, the machine gets stuck and the word is not accepted.

Nondeterministic pushdown automata can do more (for example recognise palindromes without a middle symbol) and recognise exactly the context-free languages.

## The examples

### Bracket expressions

Every opening bracket is put on the stack, every closing one takes one away. At the end only # may remain.

The stack holds a letter for every open bracket: **A = open round bracket**, and with two kinds of brackets also **B = open square bracket**. In the rules, brackets used as input symbols are put in quotation marks, for example `δ(q1, “(”, A) = (q1, AA)`: another opening bracket is read and a second A is added.

[See (())()](?mode=lauf&m=klammer&w=%28%28%29%29%28%29)

Equal numbers of opening and closing brackets are not enough: [`)(`](?mode=lauf&m=klammer&w=%29%28&k=1) has one of each, but the closing bracket has no partner.

With **two kinds of brackets** the machine also has to remember **which** bracket is open. [See `([)]`](?mode=lauf&m=zwei&w=%28%5B%29%5D&k=2)

### aⁿbⁿ

Each a puts an A down, each b takes one away. If # is on top again at the end, the numbers match. [aaabbb](?mode=lauf&m=anbn&w=aaabbb) is accepted, [aab](?mode=lauf&m=anbn&w=aab) is not, and [abab](?mode=lauf&m=anbn&w=abab) gets stuck.

### Mirrored word w c wᴿ

Before the c the symbols are stacked. After the c they come down in reverse order, which is exactly reading backwards. [abcba](?mode=lauf&m=spiegel&w=abcba)

### As many a as b

Here a and b may be mixed freely. The stack holds the **surplus**: only A or only B. [abbaba](?mode=lauf&m=gleich&w=abbaba)

## Why is a finite automaton not enough?

A finite automaton with k states reads the words ε, a, aa, … up to aᵏ. These are k + 1 words but only k states. By the **pigeonhole principle** two of them, aⁱ and aʲ, end in the same state. From then on the machine treats them alike. Appending bⁱ it would have to accept aⁱbⁱ and reject aʲbⁱ, which it cannot.

- [4 states, counting along](?mode=grenze&gz=dea&zk=4&ds=genau): a² and a³ end in the same state, the word aabb is wrongly rejected.
- [3 states, counting in a circle](?mode=grenze&gz=dea&zk=3&ds=kreis)

More states only move the limit. For **every** k there is a counterexample.

## The pushdown automaton has limits too

The language aⁿbⁿcⁿ needs two comparisons. While comparing a and b the stack is emptied, and the number is forgotten. The simulation shows two attempts and the shortest wrongly handled word of each: [compare a with b](?mode=grenze&gz=keller&tv=ceg&w=aabbc), [compare a with c](?mode=grenze&gz=keller&tv=beg&w=aabbc). Two attempts are not a proof yet; that there is **no** pushdown automaton is shown with the pumping lemma for context-free languages. A **Turing machine** can do aⁿbⁿcⁿ.

## Common misconceptions

| Idea | What is right | Check it |
|---|---|---|
| “The machine can look into the stack.” | It sees only the top symbol. | [Stack with AAA](?mode=lauf&m=anbn&w=aaabbb&k=3) |
| “Equal numbers of brackets are enough.” | The order matters. | [`)(`](?mode=lauf&m=klammer&w=%29%28&k=1) |
| “With enough states a finite automaton can do it.” | There is a counterexample for every k. | [8 states](?mode=grenze&gz=dea&zk=8) |
| “The pushdown automaton can do everything.” | It cannot recognise aⁿbⁿcⁿ. | [aⁿbⁿcⁿ](?mode=grenze&gz=keller&w=aabbcc) |
| “When the input ends, the word is accepted.” | What counts is reaching a final state. | [aab](?mode=lauf&m=anbn&w=aab) |

## How to use the simulation

- **Step by step:** choose an example and a word, press “Step” or play. The next rule is highlighted.
- **Operate it yourself:** you decide for every symbol: put down, take away, nothing or error.
- **Limits:** a finite automaton on aⁿbⁿ and a pushdown automaton on aⁿbⁿcⁿ.
- **Own rules:** click rules together. All short words are checked and the shortest counterexample is named. The link contains your rules.
- **Structure:** the seven items of an example.
- **Practice:** 12 kinds of tasks on two levels.

## Try it

1. [Brackets (()())](?mode=lauf&m=klammer&w=%28%28%29%28%29%29): how high does the stack get?
2. [Two kinds of brackets](?mode=selbst&m=zwei&w=%5B%28%29%28%29%5D): operate the stack yourself.
3. [Operate aⁿbⁿ yourself](?mode=selbst&m=anbn&w=aabb): when do you put down, when do you take away?
4. [Mirrored word aacaa](?mode=lauf&m=spiegel&w=aacaa): why is the c important?
5. [As many a as b: bbaa](?mode=lauf&m=gleich&w=bbaa): what is on the stack now?
6. [Task aⁿb²ⁿ](?mode=eigen&zl=anb2n): how do you get “twice as many”?
7. [Task brackets](?mode=eigen&zl=klammer): three or four rules are enough.

## Exercises

Guess first, then check with the simulation.

**Basic level**

**1. Follow the stack.** What is on the stack of the aⁿbⁿ machine after reading aaab? [Check](?mode=lauf&m=anbn&w=aaabbb&_hide=1)

<details>
<summary>Solution</summary>

After aaa the stack is AAA#, the b takes one A away: **AA#**.

</details>

**2. Accept?** Which words does the bracket machine accept: `()()`, `(()`, `())(`? [Check](?mode=lauf&m=klammer&w=%28%29%29%28&_hide=1)

<details>
<summary>Solution</summary>

Only **()()**. In `(()` one bracket stays open. In `())(` the second closing bracket has no partner.

</details>

**3. Count the moves.** How many moves does the bracket machine make on `(())`? [Check](?mode=lauf&m=klammer&w=%28%28%29%29&_hide=1)

<details>
<summary>Solution</summary>

**5**: four symbols read and one ε move back to the final state q0.

</details>

**4. Mirrored word.** Why is abcab not accepted? [Check](?mode=lauf&m=spiegel&w=abcab&_hide=1)

<details>
<summary>Solution</summary>

After abc there is a B on top. Next comes a. There is no rule for (q1, a, B), so the machine gets stuck.

</details>

**5. Explain a rule.** What does `δ(q1, a, A) = (q1, AA)` do? [Check](?mode=aufbau&m=anbn&_hide=1)

<details>
<summary>Solution</summary>

In state q1 an a is read with A on top. The A is replaced by AA, so **one A is added**. The state stays q1.

</details>

**6. Build it.** Build a machine for the correctly bracketed words. [Editor](?mode=eigen&zl=klammer&_hide=1)

<details>
<summary>Solution</summary>

For example: (q0, “(”, #) → (q1, A#), (q1, “(”, A) → (q1, AA), (q1, “)”, A) → (q1, ε), (q1, ε, #) → (q0, #). The final state is q0.

</details>

**Advanced level**

**7. Find the bug.** These rules should recognise aⁿbⁿ. Find the shortest counterexample and the mistake. [Faulty machine](?mode=eigen&zl=anbn&cb=03~0a%231A%23.1aA1AA.1bA2.2bA2A.2_%233%23&_hide=1)

<details>
<summary>Solution</summary>

The shortest counterexample is **aabb**. The rule (q2, b, A) keeps the A instead of taking it away. It should be (q2, b, A) → (q2, ε).

</details>

**8. Twice as many.** Design rules for aⁿb²ⁿ. [Editor](?mode=eigen&zl=anb2n&_hide=1)

<details>
<summary>Solution</summary>

Put down **two** A per a and take one away per b: (q0, a, #) → (q1, AA#), (q1, a, A) → (q1, AAA), (q1, b, A) → (q2, ε), (q2, b, A) → (q2, ε), (q2, ε, #) → (q3, #). Final states q0 and q3.

</details>

**9. Pigeonhole principle.** A finite automaton has 6 states. How many of the words ε, a, aa, … are needed so that two surely end in the same state? [Check](?mode=grenze&gz=dea&zk=6&_hide=1)

<details>
<summary>Solution</summary>

**7** words, namely ε up to a⁶.

</details>

**10. Count states.** How many states does a complete finite automaton need at least to recognise exactly aⁿbⁿ with n ≤ 3? [Check](?mode=grenze&gz=dea&zk=8&_hide=1)

<details>
<summary>Solution</summary>

**8**: four states to count the a (0 to 3), three for the b still missing and one error state. As n grows, the number grows without limit.

</details>

**11. Limit of the stack.** Explain why a pushdown automaton does not recognise aⁿbⁿcⁿ. [See an attempt](?mode=grenze&gz=keller&w=aabbcc&_hide=1)

<details>
<summary>Solution</summary>

To compare the number of b with the number of a, it takes the stored symbols away. Afterwards it no longer knows how many there were and cannot compare the c. (This is the idea; the proof uses the pumping lemma.)

</details>

**12. Change the acceptance.** A book requires an empty stack instead of a final state. What do you change in the bracket machine? [Machine](?mode=aufbau&m=klammer&_hide=1)

<details>
<summary>Solution</summary>

One adds a rule that also removes the # at the end, such as (q0, ε, #) → (q0, ε). As there already is a rule for (q0, “(”, #), the machine is then no longer deterministic. That is why an **end marker** after the input is commonly used.

</details>

## Unplugged: without a computer

**Cup stack.** One person reads a bracket word symbol by symbol. A second person puts down a cup for every opening bracket and takes one away for every closing one. With two kinds of brackets you need two cup colours.

**Note pile.** Write down a word and put each letter as a note on a pile. Take the notes off again: the word appears backwards.

## For teachers

**Use:** theoretical computer science in upper secondary school, after finite automata and grammars, before the Turing machine.

**Relation to educational standards (draft, still to be checked):** modelling with formal automata, analysing given transition functions, designing and testing own rules, arguing about limits.

**Sequence:**

| Stage | Content | Examples and exercises |
|---|---|---|
| Introduction | stack, brackets | Operate it yourself, exercises 1 and 2 |
| Formalise | rules, tuple | Structure, exercises 3 to 5 |
| Design | own rules | exercises 6 to 8 |
| Limits | finite automaton, aⁿbⁿcⁿ | exercises 9 to 11 |
| Deepen | kinds of acceptance | exercise 12 |

**On conventions:** textbooks differ in the order of the tuple, the name of the bottom symbol (often Z₀ or ⊥) and in the way of accepting. Check the notation of your own book.
