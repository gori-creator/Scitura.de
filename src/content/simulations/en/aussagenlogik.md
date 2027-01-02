---
description: "Propositional logic: and, or, not in everyday life, truth tables, conditions in programs, rewriting with De Morgan, normal form and Karnaugh maps with tasks."
---

## What is it about?

“If it rains **or** the sun is scorching, I take the umbrella.” Sentences like this are built from **statements**. A statement is a sentence that is either **true** or **false**. “It is raining.” is a statement, “Close the window!” is not.

With **and**, **or** and **not** simple statements become compound ones. Whether they are true depends only on the truth values of the parts, not on the topic. So all cases can be listed in a **truth table**. A computer program decides in exactly this way whether to run an `if` block.

## Views

- **Connectives:** switch two everyday statements, without a single symbol.
- **Truth table:** enter your own expression, with helper columns, also to fill in yourself.
- **Conditions in programs:** evaluate `if` and `while` step by step.
- **Rewriting:** check laws such as De Morgan, compare two expressions, simplify step by step.
- **Normal form and K-map:** read off the disjunctive normal form and make blocks in a Karnaugh map (extension).
- **Practice:** 12 kinds of tasks on two levels.

## The connectives

| Connective | Symbol | true if … |
| --- | --- | --- |
| A and B | $A \land B$ | both are true |
| A or B | $A \lor B$ | at least one is true |
| either A or B | $A \oplus B$ | exactly one is true |
| not A | $\lnot A$ | A is false |
| if A, then B | $A \to B$ | not at the same time A true and B false |

Instead of “true” and “false” one also writes 1 and 0.

## Try it

### Everyday life

For the [door with two locks](?mode=verkn&sc=tuer&op=und&a=1&b=0) one open lock is not enough: that is **and**. For the [umbrella](?mode=verkn&sc=regen&op=oder&a=1&b=1) one reason is enough: that is **or**.

**Or does not mean “either-or”.** If both reasons for the umbrella are true, the statement stays true. A menu saying [“ice cream or cake”](?mode=verkn&sc=menu&op=xoder&a=1&b=1), however, means only one of them.

**If, then.** The rule [“if it is dark, the lamp must be on”](?mode=verkn&sc=licht&op=wenn&a=0&b=1&sym=1) is broken only when it is dark and the lamp is off. A lamp burning by day is fine. The converse “if the lamp is on, it is dark” would be false here.

### Truth tables

With $n$ variables the table has $2^n$ rows: 2 variables give 4 rows, 4 variables give 16. Larger expressions are split into [helper columns](?mode=tafel&ex=A%20and%20%28B%20or%20not%20C%29): first $\lnot C$, then $B \lor \lnot C$, finally the whole. Try it with [empty cells](?mode=tafel&ex=not%20%28A%20and%20B%29%20or%20C&sm=1).

You can type symbols (¬ ∧ ∨ ⊕ →) or words (`not`, `and`, `or`, `xor`). Without brackets: **not** before **and** before **either-or** before **or** before **if-then**.

### Conditions in programs

```python
if age >= 12 and height >= 140:
    print("please get on")
else:
    print("sorry")
```

First the [comparisons give truth values](?mode=bed&cs=bahn&vv=13%2C135), then they are combined. Precedence is `not` before `and` before `or`: [`sunny or free and not rain`](?mode=bed&cs=rang&vv=1%2C0%2C1) is read as `sunny or (free and (not rain))`. Python still works from left to right: if `sunny` is true, the result is already fixed.

**Short-circuit evaluation:** if the result is fixed after the left part, the right one is not evaluated. So [`n != 0 and total // n > 4`](?mode=bed&cs=kurz&vv=0%2C20) is safe even for `n = 0`. Swap the parts and the program stops with a division by zero.

**The trap `x > 3 or 5`:** it sounds like “x is greater than 3 or equal to 5” but means `(x > 3) or 5`. The number 5 counts as true, so the [condition always holds](?mode=bed&cs=oder5&vv=2). Correct is `x > 3 or x == 5`.

### Rewriting

Two expressions are **equivalent** if their tables agree. The most important laws:

- **De Morgan:** $\lnot(A \land B) = \lnot A \lor \lnot B$ and $\lnot(A \lor B) = \lnot A \land \lnot B$ ([see](?mode=umform&um=regel&rl=dmAnd))
- **Double negation:** $\lnot\lnot A = A$
- **Factoring:** $(A \land B) \lor (A \land C) = A \land (B \lor C)$ ([see](?mode=umform&um=regel&rl=factor))
- **Contrapositive:** $A \to B = \lnot B \to \lnot A$ ([see](?mode=umform&um=regel&rl=contra))

A common mistake is to simply write the negation in front of both parts: [$\lnot(A \land B)$ is **not** $\lnot A \land \lnot B$](?mode=umform&um=regel&rl=wrong). The [converse](?mode=umform&um=regel&rl=converse) is also a different statement from the original.

When you [simplify](?mode=umform&um=schritte&us=not%20%28not%20A%20or%20B%29%20or%20%28A%20and%20B%29), you see every step with the law that was used. Two [expressions of your own](?mode=umform&um=vergleich&l1=A%20or%20%28A%20and%20B%29&l2=A) can be compared directly.

### Normal form and Karnaugh map (extension)

From every table an expression can be read off: for each row with 1 join all variables with **and** (with “not” where there is a 0), then connect these terms with **or**. This is the **disjunctive normal form**. It is correct but often long.

In a **Karnaugh map** neighbouring cells differ in exactly one variable, also across the edge. Blocks of 2, 4, 8 or 16 neighbouring ones remove variables. Look for as few and as large blocks as possible. [Make them yourself](?mode=kv&nv=3&tt=01110111) or see how [the four corners](?mode=kv&nv=4&tt=1010000010100000&lo=1) form the single block $\lnot B \land \lnot D$.

The simulation “Logic gates and switching circuits” shows how to build such expressions from gates.

## Tasks

**1.** A siren sounds if the window or the door is open. The window is shut, the door open. Does it sound? [Load](?mode=verkn&sc=alarm&op=oder&a=0&b=1&_hide=1)

<details><summary>Show solution</summary>

Yes. For “or” one true statement is enough.

</details>

**2.** In how many rows is $A \land (B \lor \lnot C)$ true? [Load](?mode=tafel&ex=A%20and%20%28B%20or%20not%20C%29&_hide=1)

<details><summary>Show solution</summary>

In 3 of 8 rows: $(A,B,C) = (1,0,0)$, $(1,1,0)$ and $(1,1,1)$.

</details>

**3.** `age = 11`, `height = 150`. Does the `if` block of `age >= 12 and height >= 140` run? [Load](?mode=bed&cs=bahn&vv=11%2C150&_hide=1)

<details><summary>Show solution</summary>

No. `11 >= 12` is `False`, so the result is already fixed. The second comparison is not evaluated any more.

</details>

**4.** What is the value of `temp < 19 and not window_open` for `temp = 17` and an open window? [Load](?mode=bed&cs=heizung&vv=17%2C1&_hide=1)

<details><summary>Show solution</summary>

`False`: `17 < 19` is `True`, `not True` is `False`, and `True and False` is `False`.

</details>

**5.** Say it without brackets: “I am not (hungry and tired).”

<details><summary>Show solution</summary>

“I am not hungry **or** I am not tired.” (De Morgan)

</details>

**6.** Simplify $(A \land B) \lor (A \land \lnot B)$. [Check](?mode=umform&um=schritte&us=%28A%20and%20B%29%20or%20%28A%20and%20not%20B%29&_hide=1)

<details><summary>Show solution</summary>

Factoring: $A \land (B \lor \lnot B) = A \land 1 = A$.

</details>

**7.** (Extension) Give the shortest form of the function with the result column 01110111 (A, B, C). [Karnaugh map](?mode=kv&nv=3&tt=01110111&_hide=1)

<details><summary>Show solution</summary>

$B \lor C$: one block of the four cells with $B = 1$ and one of the four cells with $C = 1$.

</details>

## Ideas for lessons

- **Start without symbols:** the class judges sentences like “Everyone with glasses **and** trainers stands up” and repeats this with “or”. Then look at the same cases in the “Connectives” view.
- **Language versus logic:** collect examples where “or” means “either-or” in everyday speech.
- **Predict:** before each step in “Conditions in programs”, guess which part is evaluated next and which not at all.
- **Unplugged:** four learners hold the result cards of a truth table, the others name the values of the variables.
- **Link to technology:** write the alarm system as an expression and build it in “Logic gates and switching circuits”.

## For teachers

Typical misconceptions that can be disproved here:

- “Or always means either-or.”
- “not (A and B) is the same as not A and not B.”
- “From ‘if A, then B’ follows ‘if B, then A’.”
- “`x > 3 or 5` works the way you say it.”
- “A program always evaluates the whole condition.”

Terms such as truth table, connective or operator, and implication or conditional are used differently in different books. The rank of `xor` between `and` and `or` is a choice made in this simulation; if in doubt, use brackets.
