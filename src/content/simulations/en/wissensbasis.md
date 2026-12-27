---
description: "Knowledge base and reasoning: facts, rules and queries, search tree with backtracking, forward and backward chaining and the limits, with tasks."
---

## What is it about?

A card index says: “Anna is a parent of Ben.” and “Ben is a parent of David.” Nowhere does it say that Anna is a grandparent of David. You can still be sure of it because you know a **rule**.

That is what a **knowledge base** does. It stores

* **facts**, single statements that count as true,
* **rules** that turn statements into new statements,
* and answers **queries**.

Applying rules is called **reasoning** or **inference**. The computer does not need to know what a parent is. It only compares symbols.

[The family with all conclusions](?mode=fakten&sel=11) · [A parrot is identified](?mode=vorwaerts&tier=papagei)

## Notation

| Sentence | logical notation |
| --- | --- |
| Anna is a parent of Ben. | `parent(anna, ben).` |
| A parent of a parent is a grandparent. | `grandparent(X, Z) :- parent(X, Y), parent(Y, Z).` |
| For which X is Ben a parent? | `?- parent(ben, X).` |

* Lower-case words are fixed names, **capital letters** are **variables**.
* `:-` reads as “holds if”. The **head** is on the left, the **sub-goals** (the body) on the right.
* A comma between sub-goals means “and”.
* Two rules with the same head mean “or”.

This notation comes from the logic programming language Prolog. The simulation understands only a small part of it.

## The family

The family is invented. It has seven people, six `parent` facts and four rules:

```
grandparent(X, Z) :- parent(X, Y), parent(Y, Z).
sibling(X, Y)     :- parent(E, X), parent(E, Y), X \= Y.
ancestor(X, Y)    :- parent(X, Y).
ancestor(X, Z)    :- parent(X, Y), ancestor(Y, Z).
```

The last rule uses `ancestor` itself: it is **recursive**. The rule before it is the **base case**, without which the recursion would never end. `X \= Y` means that X and Y are different.

The six facts give 4 statements about grandparents, 4 about siblings and 11 about ancestors.

## Backward chaining: the query

For a query you start at the **goal** and ask what is needed for it.

1. Is there a matching **fact**? Then the goal is proved.
2. Otherwise, is there a **rule** with a matching head? Then its sub-goals are proved one after another.
3. If a sub-goal fails, the search goes back and tries the next option. This is **backtracking**.

The order is fixed: facts from top to bottom, then rules from top to bottom, sub-goals from left to right. This is a **depth-first search**, and it produces the **search tree**.

[Search tree: who are the ancestors of greta?](?mode=anfrage&q=6&st=0)

## Forward chaining: from the facts

You can also start from the facts: every rule is checked. If its conditions are known, its conclusion joins the facts. This repeats **round by round** until nothing new appears.

For the penguin you observe feathers, swimming with its wings and laying eggs.

* Round 1: “feathers” gives `bird`.
* Round 2: `bird` and “paddle wings” give `penguin`, and also `vertebrate`.
* Round 3: `penguin` gives `flightless`.

Every conclusion has an **explanation**: the chain of rules. Reasoning is not guessing.

[Penguin round by round](?mode=vorwaerts&tier=pinguin&rd=0) · [Scramble names](?mode=vorwaerts&tier=pinguin&blind=1)

The rules only tell apart the five animals of this knowledge base. A fox can bark too, and a whale also nurses its young and lives only in water.

## Forward or backward?

| | Forward | Backward |
| --- | --- | --- |
| Start | the facts | the goal |
| Good when | all conclusions are needed | a specific question is asked |
| Drawback | derives things nobody needs | without a goal it must try many options |

The simulation counts how often a rule is **checked**. Forward counts every rule in every round; rules with `\+` only count once nothing else new follows. Backward counts every rule tried for a goal.

[Is it a penguin?](?mode=wege&fr=pin) · [Which animal is it?](?mode=wege&fr=welches&tier=hund)

## Limits

* **Closed world:** what is not in the knowledge base and does not follow counts as **not provable**. The answer “no” does not mean “false in reality”. [The bat](?mode=grenzen&gr=welt)
* **Exceptions:** “All birds fly” is too general. `\+` means “not provable”: `flies(X) :- bird(X), \+ flightless(X).` [The penguin without the exception](?mode=grenzen&gr=ausnahme&ex=0)
* **Order:** it changes the order in which solutions are found. A **left recursion** such as `ancestor(X, Z) :- ancestor(X, Y), parent(Y, Z).` calls itself at once and only stops because of a **depth limit**. [Watch the endless loop](?mode=grenzen&gr=schleife&ro=links&st=0)
* **Wrong rules:** a single one is enough for wrong conclusions. [The flying frog](?mode=grenzen&gr=mehr&add=1)
* **Rule-based or learned:** people write the rules of rule-based systems, and the answers can be explained. Learned models come from example data, see the simulation “Training a neural network”. [Comparison](?mode=grenzen&gr=gelernt)

**Expert systems** use knowledge bases to apply specialist knowledge, for example when looking for faults in devices. The simulation gives no diagnoses.

## Try it out

1. In [the family](?mode=fakten) switch off the fact `parent(anna, ben)`. Which statements disappear? Does a new one appear?
2. Tap `ancestor(anna, greta)` and read the explanation. Does the rule work backwards?
3. Walk through [the query](?mode=anfrage&q=5&st=0). Where does the search have to turn back?
4. Take one feature away from the [frog](?mode=vorwaerts&tier=frosch). What still follows?
5. Compare the [rule orders](?mode=grenzen&gr=schleife&ro=gut). Does the set of solutions change, or only their order?

## Tasks

**1.** Write in logical notation: “Clara is a parent of Felix.”

<details><summary>Show solution</summary>

`parent(clara, felix).`

</details>

**2.** Is `sibling(ben, clara)` provable? Give a reason.

<details><summary>Show solution</summary>

Yes. With `E = anna`, `parent(anna, ben)` and `parent(anna, clara)` are facts, and ben and clara are different. [Look](?mode=fakten&sel=5)

</details>

**3.** How many solutions does `?- grandparent(anna, X).` have? Name them.

<details><summary>Show solution</summary>

Three: david and emma (via ben) and felix (via clara). [Search tree](?mode=anfrage&q=3&_hide=1)

</details>

**4.** In which order does the search find the solutions of `?- ancestor(anna, X).` with the base case first?

<details><summary>Show solution</summary>

ben, clara, david, emma, greta, felix. The base case gives ben and clara first, then the recursion goes down into ben, only afterwards into clara. [Look](?mode=anfrage&q=7)

</details>

**5.** How often is a rule tried until `?- ancestor(anna, greta).` is proved backwards (rules 3 and 4)?

<details><summary>Show solution</summary>

Seven times: rules 3 and 4 for anna, for ben and for david, and only rule 3 for emma, which succeeds. [Comparison](?mode=wege&fr=vor&_hide=1)

</details>

**6.** For the parrot, feathers, hooked beak, the special toe position and “lays eggs” are known. What follows in which round?

<details><summary>Show solution</summary>

Round 1: `bird`. Round 2: `parrot` and `vertebrate`. After that, when all other rules are done: `flies`, because flightlessness is not provable. [Check](?mode=vorwaerts&tier=papagei&_hide=1)

</details>

**7.** The query `?- parent(david, greta).` answers “no”. What do you now know about reality?

<details><summary>Show solution</summary>

Nothing certain. The knowledge base cannot prove the statement. Only if all facts have been entered completely may “no” be read as “false”. [Example](?mode=grenzen&gr=welt&gx=3&_hide=1)

</details>

**8.** Explain why `ancestor(X, Z) :- ancestor(X, Y), parent(Y, Z).` as the first rule causes trouble.

<details><summary>Show solution</summary>

The first sub-goal is again an `ancestor` goal with new variables. The rule is applied again at once without using any fact, and so on for ever. Only a depth limit stops the search. Better: first `parent`, then the recursion.

</details>

**9 (advanced).** The knowledge base gets the rule `bird(X) :- lays_eggs(X).` What does it conclude about the frog? What do you learn?

<details><summary>Show solution</summary>

`bird`, and therefore `flies`. `amphibian` and `frog` remain. The rule is wrong: “birds lay eggs” does not imply “whatever lays eggs is a bird”. Extra rules do not make a system smarter by themselves. [Look](?mode=grenzen&gr=mehr&add=1&_hide=1)

</details>

## Unplugged: playing with cards

Write each fact on a card and each rule on a sheet. One group plays “forward” and adds new cards until no rule gives anything new. A second group plays “backward”: it gets a question and may only look at cards to check them. Count how often each group looked at a rule.

## Limits of the model

* The animal rules only tell apart the five animals of this example. They are not enough in nature: whales also nurse their young and live only in water.
* There are only positive facts. “Not” always means “not provable”.
* No lists, no arithmetic, no probabilities.
* Forward chaining evaluates rules with `\+` only when the other rules give nothing new.
* Real Prolog systems often report an error instead of “no” for unknown predicates and have no adjustable depth limit like the one shown here.

## Ideas for the classroom

* The class predicts which statements disappear before a fact is switched off.
* Design a knowledge base of your own, for example about transport connections or a logic puzzle, and trace queries by hand.
* Discussion: when is an explainable system more important than one that classifies more cases?

## For teachers

The simulation addresses typical misconceptions:

* “The computer knows what an animal is.” Scrambled names give the same conclusions.
* “No means false.” Closed world with the bat.
* “The order of rules does not matter.” Different solution order and endless loop.
* “A rule works backwards too.” `ancestor` follows from `parent`, not the other way round.
* “More rules always make it smarter.” One wrong rule is enough.
* “Reasoning is guessing.” Every statement has a chain of reasons.

Name the differences to Prolog if you go on to program.
