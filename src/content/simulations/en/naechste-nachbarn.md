---
description: "k-nearest neighbours (kNN): calculate distances, let the k nearest examples vote, choose k and the distance measure, change the decision boundary and compare grams with kilograms."
---

## What is it about?

A new piece of fruit is weighed and measured. Is it an apple, an orange or a lemon? The method **k-nearest neighbours** (kNN) looks for the **k** most similar **stored examples** and lets them vote. Every example has **features** (here mass and diameter) and a **label** (the class). Similar means: a small **distance** in feature space.

All values are invented. Nothing is collected and nothing is stored.

## Finding neighbours

1. The new point is measured. Mass and diameter are converted to a scale from 0 to 10 so they can be compared: u = (mass − 50) ÷ 25 and v = (diameter − 4) · 2.
2. A **distance** to every example is calculated. Euclidean: d = √(Δu² + Δv²), like Pythagoras. Manhattan: d = Δu + Δv.
3. The distances are **sorted**.
4. The **k** smallest are marked and vote. The majority wins.

For a **tie** a fixed rule applies here: the class of the nearest neighbour among the equally strong classes wins. If two examples have exactly the same distance, the earlier letter comes first. Other programs use other rules, so the rule has to be stated.

[Calculate step by step](?mode=finden&om=100&od=6&k=3&st=2) · [three neighbours](?mode=finden&om=190&od=8&k=3) · [four neighbours: a tie](?mode=finden&om=190&od=8&k=4) · [seven neighbours](?mode=finden&om=190&od=8&k=7)

For the new point with 190 g and 8.0 cm the nearest neighbour is an orange. With k = 3 there are two apples and one orange, so “apple”. With k = 4 it is 2 to 2 and the nearest neighbour decides: “orange”. With k = 7 there are four oranges and three apples. **The answer depends on k.**

## Choosing k

The coloured area shows what kNN would decide at each spot. Below or beside it you see the share of wrongly classified examples for every k.

| k | training errors (25 examples) | test errors (15 examples) |
| --- | --- | --- |
| 1 | 0 | 3 |
| 3 | 1 | 1 |
| 25 | 15 | 9 |

- **k = 1** follows every outlier. On the stored examples it makes no mistake because every point finds itself. On new data it is different.
- A **very large k** asks almost everyone. With k = 25 all examples vote, so the most frequent class wins everywhere.
- Good values lie in between. **A larger k is not always better.**

[k = 1](?mode=k&k=1) · [k = 5](?mode=k&k=5) · [k = all](?mode=k&k=25)

In real projects k is chosen with separate **validation data**. Whoever picks k by the test error adapts it to the test data; then they are no longer new. The simulation “Training and testing: data makes the AI” says more about training and test data.

## Decision boundary

The line between the regions is the **decision boundary**. It is not stored; it follows from the examples every time. Add points, move them, change their class or delete them. The classes differ by colour, pattern and symbol (circle, triangle, square).

[Change it yourself](?mode=grenze&k=3&wz=mv) · [with k = 1 islands appear](?mode=grenze&k=1&wz=cl)

## Distance and scaling

All points with the same Euclidean distance lie on a **circle**, all with the same Manhattan distance on a **diamond**. Manhattan is named after the street grid: you can only walk along streets.

**Units** matter too. With mass in grams the numbers are large and mass almost alone decides who is near. In kilograms they are tiny and the diameter decides.

| scaling | fruit with 195 g and 6.0 cm (k = 3) |
| --- | --- |
| grams and cm | orange |
| kilograms and cm | lemon |
| normalised 0 to 10 | apple |

[grams](?mode=abstand&om=195&od=6&k=3&sc=g) · [kilograms](?mode=abstand&om=195&od=6&k=3&sc=kg) · [normalised](?mode=abstand&om=195&od=6&k=3&sc=n) · [Manhattan](?mode=abstand&om=150&od=6%2E8&k=5&mt=m)

**Normalising** brings all features to the same range. The range is fixed here (50 to 300 g, 4 to 9 cm). Otherwise new examples would change old distances.

## Effort and everyday use

kNN **learns nothing in advance**. “Training” only stores the examples. To classify, the distance to **every** example has to be calculated: distances = examples · new objects. With 1,000,000 examples and 100 new objects that is 100,000,000 distances. A neural network works the other way round: a lot of calculation during training, afterwards little and independent of the number of examples. Large applications use search methods that do not compute every distance one by one.

[Effort: one million examples](?mode=alltag&al=aufwand&an=1000000&aq=100)

The same idea, simplified, is behind recommendations: find profiles with similar ratings and suggest what they liked.

[Film recommendation](?mode=alltag&al=tipp&rt=524000&kk=3)

## Misconceptions

| Claim | What is true |
| --- | --- |
| A larger k is always better. | A k that is too large overlooks small classes. |
| The nearest point on the screen is always the nearest neighbour. | Only if it is computed that way; scaling matters. |
| kNN trains a model. | It only remembers the examples. |
| The AI knows what a lemon is. | It compares numbers and only knows the stored classes. |
| k is the number of classes. | k is the number of voting neighbours. |

[Check the claims](?mode=irrtum&ir=1)

## Exercises

1. A new point is at (2 | 3), an example at (5 | 7). Calculate the Euclidean and the Manhattan distance.

<details><summary>Show solution</summary>

Δ = 3 and 4. Euclidean: √(9 + 16) = 5. Manhattan: 3 + 4 = 7.

</details>

2. Set 190 g and 8.0 cm and predict the class for k = 1, 3 and 7. [Load the task](?mode=finden&om=190&od=8&k=1&_hide=1)

<details><summary>Show solution</summary>

k = 1: orange. k = 3: apple (2 to 1). k = 7: orange (4 to 3).

</details>

3. Why is the training error always 0 for k = 1, as long as no two examples are at the same spot?

<details><summary>Show solution</summary>

Every example is its own nearest neighbour with distance 0 and votes for its own class.

</details>

4. 40 examples are stored, 6 new fruits arrive. How many distances are calculated?

<details><summary>Show solution</summary>

6 · 40 = 240.

</details>

5. A mass ranges from 50 g to 300 g and is normalised to 0 to 10. Which value does a fruit of 175 g get?

<details><summary>Show solution</summary>

(175 − 50) ÷ 250 · 10 = 5.

</details>

## Ideas for the classroom

- **Unplugged:** put points for mass and diameter on squared paper or on the floor. Place a new card and use a string to find the k nearest. Vote first: what will come out?
- Let two groups evaluate the same data in grams and in kilograms and compare.
- Discussion: what happens if one class has far fewer examples than the others?
- Looking ahead: for recommendations it matters who counts as similar. Whoever only asks similar people sees little new.
