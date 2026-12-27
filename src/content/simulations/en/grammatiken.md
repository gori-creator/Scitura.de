---
description: "Formal languages and grammars: derive words step by step, parse trees and ambiguity, syntax diagrams and EBNF, regular grammars and finite automata, regular expressions, the Chomsky hierarchy, practice tasks."
---

## What is it about?

With word cards you can build sentences: first an article, then a noun, then a verb. “The fox runs” is well formed, “Runs fox the” is not. A **grammar** is a small set of building rules that produces all well-formed words or sentences, and only those.

Computer science studies **formal languages**. The most important terms:

| Term | Meaning | Example |
|---|---|---|
| **alphabet** (terminal symbols) | the symbols of the finished words | a, b |
| **word** | a finite sequence of symbols | aabb |
| **empty word ε** | the word without symbols | ε |
| **language** | a set of words, possibly infinite | {ε, ab, aabb, …} |
| **nonterminal** | a placeholder that still has to be replaced | S |
| **rule** (production) | “replace the left side by the right side” | S → aSb |
| **start symbol** | every derivation starts with it | S |

A grammar consists of the nonterminals **N**, the terminals **T**, the rules **P** and the start symbol **S**. A vertical bar separates alternatives: S → aSb | ε are two rules.

The language of a grammar is the set of **all** words that can be derived from the start symbol and consist of terminals only.

## Deriving

This is how aaabbb arises with the grammar S → aSb | ε:

S ⇒ aSb ⇒ aaSbb ⇒ aaaSbbb ⇒ aaabbb

Every double arrow ⇒ is **one derivation step**: one occurrence of a left side is replaced. In the view “Derive” you first tap a symbol and then a rule that fits. If you have gone astray, the simulation tells you: the target word can no longer arise from your sentential form.

Three things are often misunderstood:

- **A grammar does not generate just one word.** S → aSb | ε generates ε, ab, aabb, aaabbb and so on, infinitely many.
- **A rule may be used as often as you like.** S → aSb is written once and applied three times for aaabbb. This is how a few rules generate infinitely many words.
- **You choose the rule.** The grammar prescribes no order. It says what is allowed.

Grammars in the view: aⁿbⁿ, matching brackets, palindromes, a\*b\*, identifiers, arithmetic terms (unambiguous and ambiguous), a small sentence grammar, aⁿbⁿcⁿ and your **own grammar**. Your own grammar is stored in the link, so you can pass it on. Notation: separate rules with semicolons, for example `S>aS|aSb|a`. Capital letters are nonterminals.

## Parse tree

The **parse tree** (also called derivation tree) shows where every symbol came from. The start symbol is at the top; below every replaced nonterminal are the symbols of the right side of the rule. The **leaves**, read from left to right, give the word.

The order of the replacements cannot be seen in the tree. Two derivations that only differ in order have the same tree.

### Ambiguity

The grammar E → E+E | E\*E | (E) | a generates a+a\*a in **two** ways:

- a+(a\*a): multiply first, then add. For a = 2 this gives **6**.
- (a+a)\*a: add first, then multiply. For a = 2 this gives **8**.

Same word, two trees, two results: the grammar is **ambiguous**. A compiler could not decide what is meant. The grammar with three levels solves the problem, because every word has only one tree:

E → E+T | T, T → T\*F | F, F → (E) | a

“Multiplication before addition” is built into the shape of the rules: a product (T) sits deeper in the tree than a sum (E).

## Syntax diagrams and EBNF

A **syntax diagram** (railroad diagram) works like a track plan. You enter on the left and leave on the right. Every box or round field on the way reads one symbol. At a switch you choose a path, at a loop you may go back.

**EBNF** (extended Backus–Naur form) writes the same thing as text:

| EBNF | Meaning | In the diagram |
|---|---|---|
| `A B` | first A, then B | in a row |
| `A \| B` | A or B | switch |
| `[A]` | A or nothing | bypass |
| `{A}` | A any number of times, also never | loop with bypass |

Example: `Identifier = Letter {Letter | Digit | "_"} .` So an identifier starts with a letter, followed by any number of letters, digits or underscores. `max_wert` is valid, `2x` is not.

In the view you check a word symbol by symbol: identifier, decimal number (written with a decimal comma, as used in many countries), a plate-like pattern and a time of day. If you get stuck, you see where it cannot continue.

## Regular grammars and finite automata

A grammar is **right-regular** if every rule has the form A → aB, A → a or A → ε. Such grammars correspond exactly to finite automata:

| Grammar | Automaton |
|---|---|
| nonterminal A | state A |
| start symbol S | start state |
| rule A → aB | arrow from A to B labelled a |
| rule A → ε | A is an accepting state |
| rule A → a | arrow from A into an extra accepting state |

Tap a rule or an arrow: its counterpart lights up. If there is only one arrow for each state and symbol, the automaton is deterministic.

## Regular expressions

A **regular expression** describes a language in one line:

| Symbol | Meaning | Example |
|---|---|---|
| `ab` | one after the other | exactly ab |
| `a\|b` | or | a or b |
| `a*` | any number of times, also never | ε, a, aa, … |
| `a+` | at least once | a, aa, … |
| `a?` | at most once | ε, a |
| `( )` | group | `(ab)*`: ε, ab, abab, … |
| `[a-z]` | one symbol of the class | a lower-case letter |
| `.` | any symbol | |

The simulation reads the word without ever jumping back: after each symbol it remembers **all** places in the expression where it could be. This is how a nondeterministic automaton works. Notations in programming languages often have more symbols and some extensions that go beyond regular languages. Only the ones listed above exist here.

**Regular expressions cannot do everything.** There is no expression for “first a’s, then equally many b’s”. `a*b*` also matches aab. `(ab)*` matches abab. A regular expression, like a finite automaton, cannot count arbitrarily far. Choose the goal aⁿbⁿ in the view: for each of your attempts the simulation shows a counterexample.

## The Chomsky hierarchy

Noam Chomsky divided grammars into four types according to the shape of their rules:

| Type | Name | Shape of the rules | Recognising machine |
|---|---|---|---|
| 0 | unrestricted | anything (at least one nonterminal on the left) | Turing machine |
| 1 | context-sensitive | right side never shorter than left side (exception S → ε) | linear bounded Turing machine |
| 2 | context-free | exactly one nonterminal on the left | pushdown automaton |
| 3 | regular | right-regular (or left-regular) | finite automaton |

Every type 3 is also type 2 and so on, but not the other way round. For type 1 the usual convention is: S → ε is allowed if S does not occur on any right side. For types 2 and 3 many books allow ε rules for every nonterminal; this does not change the class of languages.

**The type of the grammar is not the type of the language.** The type of a language is the highest type for which there is **some** grammar. For a\*b\* there is the grammar S → AB, A → aA | ε, B → bB | ε. It is of type 2. Still, a\*b\* is a regular language, because there is also a grammar of type 3 and a finite automaton.

| Language | Narrowest type | Why |
|---|---|---|
| a\*b\* | 3 | Only the order matters. |
| even number of a’s | 3 | Two states are enough. |
| aⁿbⁿ | 2 | Counting with a stack. |
| matching brackets | 2 | Push every bracket. |
| palindromes | 2 | Stack: push, then compare backwards. |
| aⁿbⁿcⁿ (n ≥ 1) | 1 | One stack is not enough for three equal numbers. |
| ww (a word twice) | 1 | A stack returns the symbols in reverse order. |
| halting problem | 0 | There is a grammar, but no procedure that always terminates. |

## Try it out

1. [Derive aaabbb](?mode=ableiten&gr=anbn). How many steps do you need? Why is there no faster way?
2. [Derive brackets](?mode=ableiten&gr=klammern): produce (()()). How often do you need each of the two rules?
3. [Look at a dead end](?mode=ableiten&gr=anbn&d=0011): ab never becomes aaabbb. Go back and choose differently.
4. [Build sentences](?mode=ableiten&gr=satz): form other sentences. How many different ones does the grammar allow?
5. [Compare two trees](?mode=baum&tv=zwei&ex=a%2Ba%2Aa&va=2): where exactly do the trees differ?
6. [Check an identifier](?mode=diagramm&dg=name&w=max_wert): try `2x` and `_x` as well.
7. [Grammar and automaton](?mode=regulaer&rg=endet-ab&w=baab): which rule belongs to the arrow back to the start?
8. [Is a\*b\* enough for aⁿbⁿ?](?mode=regex&rx=a%2Ab%2A&zl=anbn&w=aab): look for a better expression and study the counterexamples.
9. [Grammar type and language type](?mode=chomsky&cl=astarbstar&gv=2&w=aabbb): switch between the two grammars.
10. [Your own grammar](?mode=ableiten&gr=eigen&eg=S%3EaS%7CaSb%7Ca&z=aaab): first a’s, then fewer b’s. Find a derivation for aaab.

## Tasks

The tasks open in the view “Practice”, where you can check your answer. There are 15 kinds of tasks on two levels, each with changing numbers.

### Basics

1. [Which word can be derived?](?mode=ueben&qn=1&_hide=1)
2. [How many steps does abba need?](?mode=ueben&qn=2&_hide=1)
3. [Apply one rule](?mode=ueben&qn=3&_hide=1)
4. [Enter a word with 4 symbols](?mode=ueben&qn=4&_hide=1)
5. [Which word gets through the syntax diagram?](?mode=ueben&qn=5&_hide=1)

<details>
<summary>Answers</summary>

1. ab, because S ⇒ aSb ⇒ ab.
2. Three steps: S ⇒ aSa ⇒ abSba ⇒ abba. The last step uses S → ε.
3. (T+T)\*F. Only the left matching E is replaced.
4. aabb is the only word with four symbols.
5. AB-C305: one or two capital letters, a hyphen, one or two capital letters, then one to three digits.

</details>

### Going further

6. [What type is the grammar?](?mode=ueben&qn=8&_hide=1)
7. [What type is the language aⁿbⁿcⁿ?](?mode=ueben&qn=9&_hide=1)
8. [How many parse trees?](?mode=ueben&qn=10&_hide=1)
9. [Which grammar matches the automaton?](?mode=ueben&qn=11&_hide=1)
10. [Find a word that a\*b\* does not know](?mode=ueben&qn=13&_hide=1)
11. [What does this tree compute?](?mode=ueben&qn=14&_hide=1)
12. [Refute aⁿbⁿ](?mode=ueben&qn=15&_hide=1)

<details>
<summary>Answers</summary>

6. Type 2: there is always exactly one nonterminal on the left, anything on the right.
7. Type 1. One stack cannot compare a with b and b with c at the same time.
8. Two: (a\*a)+a and a\*(a+a).
9. S → aA | bS | ε; A → aS | bA. Every arrow from A to B with x becomes the rule A → xB, every accepting state the rule A → ε.
10. For example ba. It matches (a|b)\*, but not a\*b\*.
11. With a = 5 the tree computes a+(a\*a) = 30. The other tree would give 50.
12. For example abab. It matches (ab)\*, but does not belong to aⁿbⁿ.

</details>

## For teachers

**Ideas for lessons**

- Start with sentences: the class builds sentences from word cards following the rules and discovers that a grammar is about form, not meaning.
- Show ambiguity first with a sentence (“I saw the man with the telescope”), then with an arithmetic term.
- The counterexamples for aⁿbⁿ make clear why the automaton needs memory. This motivates the pushdown automaton.
- Let students design a grammar of their own, exchange the links and derive words for each other.

**Unplugged**

Each group gets cards with the rules S → aSb and S → ε and slips of paper for the symbols. One person lays out the sentential form, another chooses the rule. Whoever builds aaabbb first wins; then the group draws the parse tree on the board with string.

**Notes**

- The notation ε for the empty word, the signs for alternatives and the form of EBNF differ between books. Compare the notation of the simulation with the one used in class.
- The simulation limits the length and number of steps. These are limits of the display, not of the languages.
- All views can be operated with the keyboard.
