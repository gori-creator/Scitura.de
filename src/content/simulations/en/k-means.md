---
description: "k-means: place centres, assign points and move the centres. Start values, choosing k, limits and colour reduction of a picture, with tasks."
---

## What is it about?

A heap of buttons lies on the table. You are to sort them into three bowls. Nobody tells you which button belongs in which bowl. You put together the buttons that are **alike**: the small ones with the small ones, the large ones with the large ones.

A computer can do this too if every thing gets **numbers**, for example width and height. Then every thing is a point on a map. Similar things lie close together.

**k-means** is a method that splits such points into **k groups**. You choose the number k. The points carry **no labels**: this is called **unsupervised learning**. All data in the simulation are made up.

[Sort the fruit](?mode=schritt&ds=obst&k=3&st=0) · [Find bus stops for houses](?mode=schritt&ds=stadt&k=4&sn=2)

## The method

1. **Place centres.** Every group gets a centre. At the start it may lie on a random data point.
2. **Assign.** Every point goes to the **nearest** centre.
3. **Move.** Every centre moves to the **middle** of its points: the new x value is the mean of all x values, the new y value the mean of all y values.
4. **Repeat** until no point changes its group when assigning.

The name comes from the “mean”, the average.

In a Python-like notation:

```
centres = start_centres(k)
repeat:
    for p in points:
        label[p] = nearest(centres, p)
    if no label changed:
        stop
    for c in centres:
        if c has points:
            c = mean(points of c)
```

[Step 1: assign for the first time](?st=1) · [Step 2: move the centres](?st=2) · [To the end](?st=7)

## Distance and error sum

How close is a point to a centre? We calculate with the **square of the distance**:

distance² = (x − x_centre)² + (y − y_centre)²

Example: point (1 | 6), centre (9 | 4). distance² = 8² + 2² = 68. No square root is needed, because the smaller square also means closer.

The **error sum** adds up the squares of all points to their own centre. It says how tight the groups are.

**It never rises.** When assigning, a point only changes if another centre is closer. When moving, the mean is exactly the place where the sum of squares of a group is smallest. Since there are only finitely many groupings, the method **ends**.

### Three conventions

- **Equal distance:** the point stays in its group; the first time the smaller number wins.
- **Empty group:** if a centre has no points there is no mean. It stays where it is. Some programs place it anew instead.
- **End:** no point changes.

[See an empty group](?mode=schritt&art=orte&sn=2&st=3&sel=3)

## Start values: not always the same result

k-means finds a result that cannot be improved by assigning and moving. It need not be the best one. This is called a **local minimum**.

So you run the method **several times** with other centres and take the result with the **smallest error sum**.

[Six starts for the town map](?mode=start&ds=stadt&k=4) · [Buttons with three groups](?mode=start&ds=knoepfe&k=3) · [Fruit with four groups](?mode=start&ds=obst&k=4)

## How large should k be?

The more groups there are, the smaller the error sum. If every point has its own group it is 0. That is not useful: nothing is summarised.

We draw the best error sum against k. If the curve first falls steeply and then only a little, there is a good k at the bend. This is the **elbow method**. It is a rule of thumb: often there is no clear bend.

For “Choosing k” ten starts are calculated for every k. One additional start builds on the result for k − 1.

[Town map: bend at k = 4](?mode=wahl&ds=stadt&wk=4) · [Every point alone](?mode=wahl&ds=obst&wk=22) · [Random points: no bend](?mode=wahl&ds=gleich&wk=3)

## Limits of k-means

k-means divides the plane with **straight borders** around the centres. It suits roundish groups of similar size with space between them. Difficult are:

- **rings** inside one another,
- **long strips** side by side,
- groups of **very different size**,
- **outliers**, because large distances count squared,
- features with **different units**: with grams (100 to 200) and sweetness points (0 to 10) almost only the mass decides the groups. If each axis is rescaled to 0 to 1, both count equally.

And: k-means **always** returns k groups, even for pure chance.

[Two rings](?mode=grenzen&g=ringe) · [One outlier](?mode=grenzen&g=ausreisser) · [Grams against sweetness](?mode=grenzen&g=einheiten) · [After rescaling](?mode=grenzen&g=einheiten&nm=1) · [Pure chance](?mode=grenzen&g=zufall)

## Application: reducing the colours of a picture

A picture consists of pixels. Each pixel has three numbers: red, green and blue. So each pixel is a point in **colour space**. k-means combines similar colours into k groups. Each pixel gets the colour of its centre.

Then a **palette** with k colours is stored and, for each pixel, only the **number** of the colour.

Example: 24 · 18 = 432 pixels.

- Before: 432 · 24 bits = 10,368 bits = 1296 B.
- With k = 4: 432 · 2 bits = 864 bits, plus the palette 4 · 24 bits = 96 bits, together 960 bits = 120 B.

The calculation leaves out file headers and compression.

[House with 4 colours](?mode=farben&bild=haus&fk=4) · [Fruit bowl with 2 colours](?mode=farben&bild=obst&fk=2) · [Fruit bowl with 16 colours](?mode=farben&bild=obst&fk=16)

## Do not confuse with k-nearest neighbours

Both names start with k, but the methods differ:

| | k-means | k-nearest neighbours |
| --- | --- | --- |
| Labelled examples | none | needed |
| Task | form groups | put a new item into a known class |
| Meaning of k | number of groups | number of neighbours asked |

## How to use the simulation

- **Step by step:** with the buttons or “Play”. Tap on the map to place the selected centre yourself. Without a mouse, type the centres as `x|y` into “Own centres”.
- Groups are shown by **symbol and colour**: circle, square, triangle, diamond, cross, star. A large symbol with a cross in the middle is a centre.
- **Practice:** twelve kinds of task on two levels.

## Tasks

**1.** Load [the fruit example](?mode=schritt&ds=obst&k=3&st=0&_hide=1). Predict where the three centres will move. Then reveal and compare.

<details><summary>Show solution</summary>

Each centre moves to the middle of the points closest to it. At the end the centres lie in the three clouds; the error sum is about 21.9.

</details>

**2.** Assigning: centre A is at (2 | 2), centre B at (8 | 8). Which one does the point (4 | 5) join?

<details><summary>Show solution</summary>

distance² to A: 2² + 3² = 13. distance² to B: 4² + 3² = 25. The point joins A.

</details>

**3.** A group consists of (1 | 2), (3 | 2) and (5 | 8). Where does its centre move?

<details><summary>Show solution</summary>

x = (1 + 3 + 5) : 3 = 3, y = (2 + 2 + 8) : 3 = 4. New centre (3 | 4).

</details>

**4.** Compare [six starts on the town map](?mode=start&ds=stadt&k=4&_hide=1). Why should you start more than once?

<details><summary>Show solution</summary>

Some starts stop in a local minimum with a high error sum, for example when two centres begin in the same settlement. After revealing, take the result with the smallest sum.

</details>

**5.** Find the fitting k for [the houses](?mode=wahl&ds=stadt&wk=1&_hide=1). Give reasons using the curve.

<details><summary>Show solution</summary>

k = 4: from 1 to 4 the error sum falls steeply, after that only a little.

</details>

**6.** A class finds a smaller error sum with k = 10 than with k = 3. Is k = 10 therefore better?

<details><summary>Show solution</summary>

No. The error sum always falls as k grows. It says nothing about whether the extra groups make sense.

</details>

**7.** Why does k-means fail on [two rings](?mode=grenzen&g=ringe&_hide=1)?

<details><summary>Show solution</summary>

Both rings have the same middle. Centres divide the plane with straight borders; one ring cannot be separated from the other that way.

</details>

**8.** A picture has 100 · 50 pixels and is to have only 8 colours. How many bits does it need with the palette? How many before?

<details><summary>Show solution</summary>

8 colours need 3 bits per number: 5000 · 3 = 15,000 bits, plus 8 · 24 = 192 bits, together 15,192 bits. Before: 5000 · 24 = 120,000 bits.

</details>

**9.** (higher) Explain why the method always ends.

<details><summary>Show solution</summary>

The error sum never rises, and there are only finitely many ways to split the points into k groups. Since a point stays in its group on a tie, no grouping can repeat in a circle.

</details>

**10.** (higher) A school wants to use k-means to find places for three bike stands. The points are the entrances. Name two things the method does not know.

<details><summary>Show solution</summary>

For example: walls and paths (it calculates straight-line distance), how many people use which entrance, whether there is room at the calculated place.

</details>

## Unplugged: sorting on paper

Put tokens or buttons on squared paper and add three coins as centres. One group assigns (measuring with a thread), a second moves the coins to the middle (by eye or with the means). Sort objects, **not people**.

## Limits of the model

- The maps show only **two features**. Real data often have many.
- The start centres are simply drawn. Widely used programs choose them more cleverly (for example far apart).
- There are other quality measures besides the elbow method.

## Ideas for lessons

- Let learners write down a prediction before every step.
- Let them interpret groups: what could “group 1” and “group 2” be for the fruit? How can you tell this is only a guess?
- A question for society: what happens when people are put into groups by data and decisions depend on it? Groups depend on features, units, k and start.

## For teachers

**Misconceptions** addressed in the “Misconceptions” view: k-means recognises meanings; the result is always the same; more groups are better; k-means and k-nearest neighbours are the same; start centres must be data points; groups that are found really exist.

[Misconception: meaning](?mode=irrtum&ir=1) · [Misconception: always the same](?mode=irrtum&ir=2) · [Misconception: more is better](?mode=irrtum&ir=3) · [Misconception: like k-nearest neighbours](?mode=irrtum&ir=4) · [Misconception: start on points](?mode=irrtum&ir=5) · [Misconception: found means real](?mode=irrtum&ir=6)

The basic tasks need no square roots or symbols. For upper secondary the error sum, the reason for termination and colour space are suitable.
