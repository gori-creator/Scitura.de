---
description: "Learning decision trees: ask questions, build a tree, let it learn, test with new examples, overfitting, Gini and entropy, tasks."
---

## Who am I?

Do you know the game “Who am I?” Someone thinks of an animal. You may only ask questions that are answered with **yes** or **no**.

“Does it have feathers?” – yes: maybe a bird. – no: you ask on, for example “Does it lay eggs?”

Good questions get you there quickly. Bad questions hardly help. If you draw all the questions, you get a **decision tree**. [Look at the finished tree](?mode=hand&bt=a-b)

This is how to read it: you start at the very top and answer each question. **yes** goes left, **no** goes right. At the end there is a **leaf** with the answer.

[Send one animal after another through the tree](?mode=testen)

## Examples, features, label

The computer knows no animals. It gets **examples** as a table.

- A **feature** is a property you can ask about, such as “feathers”.
- The **label** is the correct answer, such as “bird”.
- A **class** is one of the possible answers: mammal, bird or fish.

[The 12 animals to learn from](?mode=daten&da=train) · [The 6 new animals](?mode=daten&da=test)

There are four data sets. The properties of the animals are true. The other data are made up.

| Examples | Question for the tree | Features |
|---|---|---|
| Animals | mammal, bird or fish? | feathers, eggs, water, flying, four legs |
| Way to school | bus or bike? | temperature, rain, wind |
| E-mails | spam or wanted? | known sender, prize, link, hurry |
| Fruit | apple or pear? | width, height |

## Build a tree yourself

A branch is **pure** when only one class is left in it. A mixed branch needs another question. Tap a branch and choose a question.

- [Sort the animals yourself](?mode=hand)
- [Way to school: find a limit for the temperature](?mode=hand&ds=wetter)
- [E-mails: detect spam](?mode=hand&ds=post)

With measurements a question looks like this: “Temperature ≤ 12.5 °C?” With the buttons − and + you change the limit.

## The computer learns the tree

Nobody types in the rules. The method works step by step:

At the start all examples are at the top. Every possible question is tried. The question after which the branches are purest goes into the tree. It goes on in the same way with every mixed branch. A pure branch becomes a leaf.

[Rate the first question](?mode=lernen&st=0) · [The best question is in place](?mode=lernen&st=1) · [The finished tree](?mode=lernen&st=99)

For the animals “feathers?” and “lays eggs?” split equally well. If two questions are equally good, the feature further to the front of the table wins. So “feathers?” is at the top. The no branch continues with “Does it lay eggs?”. Two questions are enough.

Other examples give another tree. [Learning with e-mails](?mode=lernen&ds=post&st=99) · [Learning without birds](?mode=lernen&oh=1&st=99)

## Training and test

A tree may just have remembered the examples. Only a test shows whether it also sorts new ones correctly.

- **Training data:** examples the tree is learned from.
- **Test data:** new examples that were not part of the learning.
- **Accuracy:** correct predictions divided by all predictions.

[Test with new animals](?mode=testen) · [Trial with the training data](?mode=testen&dt=train&st=99)

The animal tree sorts all 12 training animals correctly. Of the 6 new animals only 4 are correct. The accuracy is 4 : 6, about 67%.

| Animal | The tree says | Correct is | Why? |
|---|---|---|---|
| [Platypus](?mode=testen&st=7) | fish | mammal | It lays eggs and has no feathers. |
| [Guppy](?mode=testen&st=13) | mammal | fish | It gives birth to live young. |

The tree only checks the features it asks about. What a fish is does not matter to it.

## The confusion matrix

Accuracy does not tell **which** mistakes happen. The **confusion matrix** shows that. Each row is the correct class, each column the prediction. [The matrix at the end of the test](?mode=testen&st=99)

| correct \ predicted | mammal | bird | fish |
|---|---|---|---|
| mammal | 2 | 0 | 1 |
| bird | 0 | 1 | 0 |
| fish | 1 | 0 | 1 |

The diagonal from top left to bottom right shows the hits.

## Overfitting: when the tree learns by heart

Apples and pears are told apart by width and height: 40 fruits for learning, 40 for testing. The **depth** says how many questions are allowed on one path.

| allowed depth | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| mistakes in training | 20 | 6 | 3 | 3 | 0 | 0 | 0 |
| mistakes in the test | 20 | 8 | 2 | 2 | 6 | 6 | 6 |

[Depth 1: too simple](?mode=tiefe&td=1&pk=beide) · [Depth 2: good](?mode=tiefe&td=2&pk=beide) · [Depth 4: learned by heart](?mode=tiefe&td=4&pk=test)

At depth 4 there is no training mistake left. In the test there are 6 instead of 2. The tree has formed questions for single unusual fruits. This is called **overfitting**. So more questions do not always make the tree better.

## For advanced learners (upper secondary)

### How mixed is a branch?

In a branch each class has a share p. The simulation offers three measures. Each is 0 when the branch is pure.

| Measure | Formula | Example 3 : 1 |
|---|---|---|
| Gini value | 1 − (p₁² + p₂² + …) | 1 − (0.75² + 0.25²) = 0.375 |
| Entropy | −(p₁ · log₂ p₁ + p₂ · log₂ p₂ + …) | about 0.811 bit |
| Error share | 1 − largest share | 0.25 |

The values of the two branches are averaged, weighted by their size. The **information gain** is the value before minus this mean. In the narrow sense the term means the gain in entropy.

| Question for all 12 animals | Gini afterwards (before 0.667) | Entropy afterwards (before 1.585) |
|---|---|---|
| Feathers? | 0.333 | 0.667 |
| Lays eggs? | 0.333 | 0.667 |
| Often in the water? | 0.533 | 1.209 |
| Four legs? | 0.533 | 1.268 |
| Flies? | 0.593 | 1.377 |

[With Gini](?mode=lernen&st=1&mx=gini) · [With entropy](?mode=lernen&st=1&mx=entropy) · [The calculation for “eggs?”](?mode=lernen&st=1&fr=1)

### Greedy: only the next step

The method always picks the best **next** question and does not check what becomes possible afterwards. It is called **greedy**. So the tree is not always the smallest one.

A thought experiment: a lamp is on when exactly one of two switches is on. Every question about a single switch leaves both branches half and half. The gain is 0. The method in the simulation then stops, although two questions would separate everything.

### Limits with measurements

With measurements each limit lies halfway between two neighbouring values of the group. The way to school has 10 different temperatures, so 9 possible limits. The limit 12.5 °C lies between 12 °C and 13 °C. [All questions about the way to school](?mode=lernen&ds=wetter&st=1)

- Each question cuts the diagram only horizontally or vertically. A slanted border becomes a staircase. [The areas for the fruit](?mode=tiefe&td=3&pk=train)
- Beyond the measured values the last rule still applies, even at 40 °C.
- A single new example can already move the limit.

### Why counting mistakes is not enough

For the e-mails the no branch keeps 6 spam mails and 2 wanted ones. The leaf makes 2 mistakes there. After any further question there are still 2 mistakes.

- [With the error share](?mode=lernen&ds=post&mx=errors&st=99): it stops after one question, 10 of 12 are correct.
- [With Gini](?mode=lernen&ds=post&mx=gini&st=99): three questions, 12 of 12 are correct.

Gini and entropy also reward a question that only shifts the shares. It then pays off with the next question.

### Validation data

If you choose the depth by the test mistakes, you already use the test data for adjusting. Then the test accuracy is too optimistic. So in practice the data are split into three parts: **training** for learning, **validation** for choosing the depth, **test** only at the very end. The view “Too deep?” has only two parts and shows the idea in a simplified way.

Small test sets vary a lot. With 6 mails a single one changes the accuracy by about 17 percentage points. [A tree with only one question about the prize](?mode=testen&ds=post&bq=eigen&bt=b&st=99) gets 5 of 6 correct here, the learned tree only 4. On the training data it is the other way round.

## How to use the simulation

Choose a topic at the top under **View**: **Data** (read the table), **Build it yourself** (tap a branch, choose a question), **Let it learn** (with “Next step” rate questions and put them in), **Test** (new examples run through the tree), **Too deep?** (change the depth, compare mistakes) and **Practice** (12 kinds of task at two levels). [To the first task](?mode=ueben&qn=1)

## Tasks

Think first. Then open the link and check. If results are hidden, tap “Reveal” under “Results”.

The animal tree: **feathers?** Yes: bird. No: **does it lay eggs?** Yes: fish. No: mammal.

**Basic level**

**1. Features.** Which feature do all birds in the training data have, and no other animal? [To the table](?mode=daten&da=train&_hide=1)

<details>
<summary>Solution</summary>

**Feathers.** All birds lay eggs too, but so do the fish.
</details>

**2. Predict first, then check.** The platypus has no feathers and lays eggs. What does the animal tree predict? Is that correct? [To check](?mode=testen&st=5&_hide=1)

<details>
<summary>Solution</summary>

The tree says **fish**. Correct is mammal.
</details>

**3. Predict first, then check.** The guppy lives in water, has no feathers and lays no eggs. What does the tree say? [To check](?mode=testen&st=11&_hide=1)

<details>
<summary>Solution</summary>

It says **mammal**, correct is fish. This tree does not ask “lives in water”.
</details>

**4. Build it.** Separate the 12 animals with at most 2 questions. [To the simulation](?mode=hand&vs=0&_hide=1)

<details>
<summary>Solution</summary>

For example first “feathers?”, then in the no branch “lays eggs?”. First “eggs?” and then “feathers?” in the yes branch works too.
</details>

**5. Predict first, then check.** Way to school: which question separates bus days and bike days best: temperature ≤ 12.5 °C, rain or wind? [To check](?mode=lernen&ds=wetter&st=1&_hide=1)

<details>
<summary>Solution</summary>

**Temperature ≤ 12.5 °C.** The yes branch has 4 bus days, the no branch 2 bus days and 4 bike days. “Rain?” only separates 3 bus days.
</details>

**6. Accuracy.** A fruit tree of depth 2 makes 2 mistakes on 40 new fruits. What is its accuracy? [To check](?mode=testen&ds=obst&mt=2&st=999&_hide=1)

<details>
<summary>Solution</summary>

38 of 40 are correct, so **95%**.
</details>

**Advanced level**

**7. Confusion matrix.** The animal tree is checked with the 6 test animals. Fill in the matrix. Which mix-ups are there? [To check](?mode=testen&st=99&_hide=1)

<details>
<summary>Solution</summary>

Mammal as fish: 1 (platypus). Fish as mammal: 1 (guppy). The other 4 animals are on the diagonal.
</details>

**8. Gini.** For the e-mails “Is the sender known?” gives 4 wanted mails in the yes branch, and 6 spam and 2 wanted mails in the no branch. Before there were 6 and 6. Calculate the gain. [To check](?mode=lernen&ds=post&st=1&_hide=1)

<details>
<summary>Solution</summary>

Before 0.5. Yes branch 0. No branch 1 − 0.75² − 0.25² = 0.375. Mean: 8/12 · 0.375 = 0.25. **Gain 0.25.**
</details>

**9. Entropy.** Calculate the information gain of “feathers?” for the 12 animals. [To check](?mode=lernen&mx=entropy&st=1&_hide=1)

<details>
<summary>Solution</summary>

Before log₂ 3 ≈ 1.585 bit. Yes branch (4 birds): 0. No branch (4 mammals, 4 fish): 1 bit. Mean: 8/12 · 1 ≈ 0.667. **Gain ≈ 0.918 bit.**
</details>

**10. Predict first, then check.** All birds are missing during learning. What can the tree say at most about the blackbird? [To check](?mode=testen&oh=1&st=2&_hide=1)

<details>
<summary>Solution</summary>

Only mammal or fish, **never bird**. Here it asks “does it lay eggs?” and says **fish**.
</details>

**11. Counting mistakes.** E-mails, measure “error share”: the no branch holds 6 spam and 2 wanted mails. Check “Does it promise a prize?”: yes 4 spam, no 2 spam and 2 wanted. Does the number of mistakes fall? [To check](?mode=lernen&ds=post&mx=errors&st=3&_hide=1)

<details>
<summary>Solution</summary>

**No.** Before 2 mistakes, afterwards 0 + 2 = 2. The error share sees no advantage, Gini does (0.375 becomes 0.25).
</details>

**12. Overfitting.** At which depth does the fruit tree make the fewest test mistakes? What happens at depth 4? [To check](?mode=tiefe&td=1&pk=beide&_hide=1)

<details>
<summary>Solution</summary>

**Depth 2** (2 mistakes, depth 3 as well but with more questions). At depth 4 there are 0 mistakes in training and 6 in the test.
</details>

## Unplugged: sorting cards

Write every animal with its features on a card. Put all cards on one pile. A group chooses a question and splits the pile into “yes” and “no”. Mixed piles are split further. String and notes show the tree on the floor. Finally add new cards nobody has seen. Count the hits.

## Limits of the model

- A tree finds **relationships** in the data, not **causes**. “Bus when it is cold” does not say why.
- One-sided data give one-sided rules. If decisions were unfair in the past, the tree takes this over.
- The data sets are tiny. Real methods learn from far more examples and features.
- Often many trees are used at once and vote together.
- When decisions concern people, people must check data and results.

## For teachers

**Use:** “Data” and “Build it yourself” with the animals work from about year 5. “Let it learn”, “Test” and “Too deep?” suit lower secondary. Gini, entropy and validation belong in upper secondary.

**Link to educational standards (draft, still to be checked):** The simulation supports modelling with data, describing a learning method, testing and judging results, and thinking about consequences.

**Sequence:** The game “Who am I?”, then build yourself (tasks 1 to 4). Then let it learn and test (5 to 7). Then overfitting (12) and finally the measures (8 to 11).

**Misconceptions:**

| Idea | What is right | Disproved in |
|---|---|---|
| “Someone typed in the rules.” | They come from the examples. | [Learning without birds](?mode=lernen&oh=1&st=99) |
| “No training mistakes means perfect.” | Only the test shows what happens with new examples. | [Depth 4](?mode=tiefe&td=4&pk=test) |
| “More questions are always better.” | Depth 2 beats depth 6 in the test. | [Depth 6](?mode=tiefe&td=6&pk=beide) |
| “The tree knows what a fish is.” | It only checks features. | [Guppy](?mode=testen&st=13) |
| “It can recognise every class.” | What is missing while learning is never predicted. | [Without birds](?mode=testen&oh=1&st=99) |
| “The computer always finds the best tree.” | It only picks the best next step and may stop too early. | [E-mails with the error share](?mode=lernen&ds=post&mx=errors&st=99) |

**Differentiation:** Groups with little prior knowledge build with the split visible and stay with the animals. Fast groups compare the three measures, look for their own trees and invent examples where “greedy” fails.

**Key sentence:** A decision tree is learned from examples. Whether it is any good is shown by data it did not see while learning.
