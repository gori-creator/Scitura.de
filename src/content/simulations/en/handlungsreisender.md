---
description: "The travelling salesman problem and the knapsack problem: brute force, Nearest Neighbour, improving and Greedy, with a growth table, programs and tasks."
---

## The delivery round

A parcel van starts at the depot. It has to serve several customers and end up at the depot again. In which order do you drive so that the distance is as short as possible?

With three customers you can try everything in your head. With twenty you cannot, not even with a computer. That is what this is about.

[Look for a round trip yourself](?mode=tour) · [Try all round trips](?mode=alle&kn=5) · [Always to the nearest city](?mode=nachbar) · [Pack a backpack](?mode=rucksack)

## The technical terms

The **travelling salesman problem** says: visit **every city exactly once**, come **back to the start** and make the distance **as short as possible**.

- A **round trip** is an order of all cities including the way back to the beginning.
- An **optimisation problem** does not ask for just any solution but for the **best** one.
- A **feasible solution** obeys all rules. Here this is every round trip that visits every city exactly once.
- The **optimum** is a best feasible solution, here a shortest round trip.

The distances are **straight lines**, rounded to whole kilometres. One square of the map stands for 10 km. Cities and maps are made up. The round trip starts at **A**. There and back counts as **the same** round trip.

### Do not mix these up

Cities and roads form a [graph](../graphs/). Three questions look alike but are different:

| Question | Method |
|---|---|
| What is the shortest way from A to B? | [Dijkstra](../dijkstra/) |
| Which edges connect all places most cheaply (**minimum spanning tree**)? | for example Prim |
| Which round trip through all places is the shortest? | for example Brute Force |

Dijkstra does not have to visit all places. A spanning tree may branch and is not a loop. That is why neither method solves this problem.

## Building a round trip

In the view “Round trip” you tap the cities one after the other. After the last one it goes back to A.

On map 1 with 5 cities the round trip A–D–B–C–E–A has **321 km**. Two roads cross. The round trip A–B–D–C–E–A has only **309 km**.

[With a crossing](?mode=tour&kn=5&tw=DBCE) · [Without a crossing](?mode=tour&kn=5&tw=BDCE) · [Draw the shortest](?mode=tour&kn=5&tw=BDCE&tb=1) · [Seven cities](?mode=tour&kn=7)

## Brute Force: try them all

The simplest idea is called **Brute Force**: you work out **every** round trip and keep the shortest. On map 1 with 5 cities there are exactly **12**:

| No. | Round trip | Length |
|---|---|---|
| 1 | A–B–C–D–E–A | 402 km |
| 2 | A–B–C–E–D–A | 372 km |
| 3 | A–B–D–C–E–A | **309 km** |
| 4 | A–B–D–E–C–A | 320 km |
| 5 | A–B–E–C–D–A | 351 km |
| 6 | A–B–E–D–C–A | 392 km |
| 7 | A–C–B–D–E–A | 362 km |
| 8 | A–C–B–E–D–A | 404 km |
| 9 | A–C–D–B–E–A | 341 km |
| 10 | A–C–E–B–D–A | 311 km |
| 11 | A–D–B–C–E–A | 321 km |
| 12 | A–D–C–B–E–A | 393 km |

No. 3 is the optimum with **309 km**. The longest round trip has 404 km.

[Nothing checked yet](?mode=alle&kn=5&as=0) · [First round trip](?mode=alle&kn=5&as=1) · [After three](?mode=alle&kn=5&as=3) · [All twelve](?mode=alle&kn=5&as=12)

### Why (n − 1)! ÷ 2?

The **factorial** of a number is the product of all numbers from 1 up to it. You write an exclamation mark: 4! = 4 · 3 · 2 · 1 = 24.

1. The start A is fixed. For the second city there are n − 1 choices.
2. For the third city there are n − 2, then n − 3 and so on. Together these are (n − 1)! orders.
3. Every round trip appears **twice** this way, once forwards and once backwards. So you divide by 2.

For n = 5: 4! ÷ 2 = 24 ÷ 2 = **12**. The formula holds from 3 cities on. For n = 7 it is 6! ÷ 2 = **360**, for n = 8 it is **2520**.

[360 round trips](?mode=alle&kn=7&as=0) · [360 checked](?mode=alle&kn=7&as=360) · [2520 round trips](?mode=alle&kn=8) · [20,160 round trips](?mode=alle&kn=9)

## How fast the work grows

We assume: a program checks **1 million round trips per second**.

| Cities n | Round trips (n − 1)! ÷ 2 | Time |
|---|---|---|
| 5 | 12 | at once |
| 10 | 181,440 | 0.18 s |
| 15 | 43,589,145,600 | about 12 hours |
| 20 | about 6.1 · 10¹⁶ | about 1900 years |
| 25 | about 3.1 · 10²³ | about 10 billion years |

The number 10¹⁶ is a 1 with 16 zeros.

### Why does a faster computer not help?

If one city is added to n cities, the number of round trips grows to **n times** as many. From 20 to 21 cities that is **20 times** as much. From 21 to 22 cities another factor of 21 follows, together a factor of 420.

A computer that is **1000 times** faster therefore manages only about **two** more cities in the same time. Faster machines move the limit, they do not remove it.

[Growth table](?mode=alle&kn=6) · [Largest map with 9 cities](?mode=alle&kn=9&as=0)

## Heuristic and Greedy

A **heuristic** is a rule that quickly gives a **usable** solution. It does **not** guarantee that it is the best one. That does not make it wrong: it obeys all rules and takes far less time.

A **Greedy** method takes in every step what looks best at that moment. It does not change its choice later. Sometimes this leads to the optimum, sometimes not.

## Nearest Neighbour

**Nearest Neighbour** is a Greedy heuristic:

1. Begin at the start.
2. Go to the **nearest** city that is still missing.
3. Repeat this until all have been visited.
4. Go back to the start.

### Map 1 with 7 cities, start A

| You are in | cities still open (km) | choice |
|---|---|---|
| A | B 32, C 50, D 63, E 64, F 104, G 51 | B |
| B | C 81, D 42, E 85, F 73, G 63 | D |
| D | C 100, E 125, F 64, G 58 | G |
| G | C 54, E 108, F 120 | C |
| C | E 71, F 152 | E |
| E | F 150 | F |

Then it goes from F back to A (104 km). The round trip **A–B–D–G–C–E–F–A** has 32 + 42 + 58 + 54 + 71 + 150 + 104 = **511 km**.

The shortest round trip A–B–F–D–G–C–E–A has **416 km**. With Nearest Neighbour you drive **95 km** more. As a percentage this is 95 ÷ 416 ≈ 0.23, so **23 %**. The reference is always the **optimum**.

Why? At the beginning the short steps pay off. At the end far-away cities are left over, and the way back is long as well.

[At the start](?mode=nachbar) · [Two steps](?mode=nachbar&nw=BD) · [All cities visited](?mode=nachbar&nw=BDGCEF) · [For comparison: the shortest](?mode=tour&tw=BFDGCE&tb=1)

### The start matters

Depending on the start, Nearest Neighbour gives different round trips:

| Start | A | B | C | D | E | F | G |
|---|---|---|---|---|---|---|---|
| Length in km | 511 | 493 | 592 | 500 | 552 | 500 | 464 |

No start reaches 416 km here. You can, however, run the method from every start and keep the best result.

[Start C](?mode=nachbar&ns=C&nw=ABDGEF) · [Start G](?mode=nachbar&ns=G&nw=ABDFEC) · [Start B](?mode=nachbar&ns=B&nw=ACGDFE)

## Improving: reversing a section

You can rework a finished round trip. You take out **two roads** and reverse the section between them. If the new round trip is shorter, you keep it. The method is called **2-opt**.

With straight lines the following holds: if two roads cross, you can replace them with two others that are **shorter together**. In the example with 5 cities you replace A–D and B–C (63 + 81 km) with A–B and D–C (32 + 100 km). You save 12 km.

On map 1 with 7 cities and start A it goes like this:

| Stage | Round trip | Length |
|---|---|---|
| after Nearest Neighbour | A–B–D–G–C–E–F–A | 511 km |
| 1st improvement | A–B–D–F–E–C–G–A | 464 km |
| 2nd improvement | A–B–D–F–G–C–E–A | 447 km |
| 3rd improvement | A–B–F–D–G–C–E–A | 416 km |

Here improving reaches the optimum. The simulation always takes the swap with the largest gain.

[Before](?mode=nachbar&nw=BDGCEF) · [1 improvement](?mode=nachbar&nw=BDGCEF&nv=1) · [2 improvements](?mode=nachbar&nw=BDGCEF&nv=2) · [3 improvements](?mode=nachbar&nw=BDGCEF&nv=3)

### Getting stuck

Improving does **not** guarantee an optimum. On map 1 with 9 cities and start H, Nearest Neighbour gives **594 km**. Two improvements lead to 570 km and then to **525 km**. After that no single swap helps any more. Yet **504 km** is possible.

We say: the method is stuck in a **local optimum**. Small changes do not help, a larger rebuild would.

[Start H](?mode=nachbar&kn=9&ns=H&nw=DBACGIEF) · [Stuck at 525 km](?mode=nachbar&kn=9&ns=H&nw=DBACGIEF&nv=2) · [Shortest with 504 km](?mode=tour&kn=9&tw=BFHDGCEI&tb=1)

## The knapsack problem

You are packing for a trip. The backpack holds at most **10 kg**. Every item has a weight and earns **points** for how useful it is. The points are a personal rating. You want as many points as possible. Every item comes along **completely or not at all**. This is called the **0/1 knapsack problem**.

Luggage no. 1:

| Item | Weight | Points | Points per kg |
|---|---|---|---|
| Tent | 6 kg | 17 | 2.83 |
| Canister | 5 kg | 14 | 2.80 |
| Sleeping bag | 4 kg | 9 | 2.25 |
| Stove | 3 kg | 8 | 2.67 |
| Camera | 2 kg | 7 | 3.50 |
| Book | 1 kg | 1 | 1.00 |

### Three Greedy rules

Each rule goes through the items once in its own order and takes everything that still fits.

| Rule | Order | packed | Weight | Points |
|---|---|---|---|---|
| most points | tent, canister, sleeping bag, stove, camera, book | tent, sleeping bag | 10 kg | 26 |
| lightest first | book, camera, stove, sleeping bag, canister, tent | book, camera, stove, sleeping bag | 10 kg | 25 |
| most points per kg | camera, tent, canister, stove, sleeping bag, book | camera, tent, book | 9 kg | 25 |

The optimum is **canister, stove and camera** with 10 kg and **29 points**. None of the three rules finds it. This does not mean Greedy is always bad. The rules just do not look at the combination.

[Empty](?mode=rucksack) · [Rule “most points”](?mode=rucksack&gr=nutzen&gp=02&gz=1) · [Rule “lightest”](?mode=rucksack&gr=leicht&gp=2345&gz=1) · [Points per kg](?mode=rucksack&gr=quote&gp=045&gz=1) · [Best result](?mode=rucksack&gp=134&gz=1) · [With 12 kg](?mode=rucksack&gk=12)

### Brute Force for the knapsack

Every item is **in** or **not in**. With n items there are therefore **2ⁿ** selections, with 6 items 64. The simulation checks them all and so knows the optimum.

Every further item **doubles** the number of selections. This grows fast, but more slowly than the round trips:

| n | selections 2ⁿ | round trips (n − 1)! ÷ 2 |
|---|---|---|
| 10 | 1024 | 181,440 |
| 20 | 1,048,576 | about 6.1 · 10¹⁶ |

## The programs

These programs are written in the teaching language. The cities have numbers: A = 0, B = 1, C = 2 and so on. Lists (also called **arrays**) start at number **0**.

### Nearest Neighbour for map 1 with 7 cities

`D` is the table of distances. `D[i][k]` is the distance from city i to city k. `path[-1]` is the **last entry** of the list `path`, that is the city you are in right now.

```
D = [[0, 32, 50, 63, 64, 104, 51],
     [32, 0, 81, 42, 85, 73, 63],
     [50, 81, 0, 100, 71, 152, 54],
     [63, 42, 100, 0, 125, 64, 58],
     [64, 85, 71, 125, 0, 150, 108],
     [104, 73, 152, 64, 150, 0, 120],
     [51, 63, 54, 58, 108, 120, 0]]
n = 7
start = 0
path = [start]
while len(path) < n:
    d = D[path[-1]]
    best = -1
    for k in range(n):
        if k not in path:
            if best == -1 or d[k] < d[best]:
                best = k
    path.append(best)
print(path)
```

Output:

```
[0, 1, 3, 6, 2, 4, 5]
```

That is A, B, D, G, C, E, F. At the end it still goes back to A.

### Greedy for the backpack

`order` is the order of the rule “most points”. The numbers are: 0 tent, 1 canister, 2 sleeping bag, 3 stove, 4 camera, 5 book.

```
weight = [6, 5, 4, 3, 2, 1]
order = [0, 1, 2, 3, 4, 5]
room = 10
free = room
bag = []
for i in order:
    if weight[i] <= free:
        bag.append(i)
        free = free - weight[i]
print(bag)
```

Output:

```
[0, 2]
```

## How much work is it?

**Big O notation** is an **upper bound on the growth**, not an exact number of steps. More on this in [running time and Big O notation](../running-time/).

- **Nearest Neighbour:** n times the nearest of at most n cities is searched. The cost is **O(n²)**.
- **Brute Force:** the number of round trips grows with (n − 1)!. For large n this grows much faster than n² or even 2ⁿ.

For the travelling salesman problem **no** method is known that quickly and surely gives the optimum for all inputs. Whether one can exist is an open question. There are, however, **better exact methods** than Brute Force. They rule out many round trips without checking them one by one. They too take very long for some inputs. In practice good heuristics are used as well.

## Where is it needed?

- **Parcel services** plan the order of their stops.
- When **drilling circuit boards** the drill visits many points. A short way saves time.
- **Rubbish collection** mainly has to drive along streets. That is a related but different problem: there the edges count, here the places.
- The knapsack problem is behind loading vehicles or sharing out a budget.

## How to use the simulation

Choose one of five topics under **View** at the top.

- **Round trip:** Tap the cities. Drag a city to another place. “Show the shortest” draws the optimum. [Try it](?mode=tour&kk=2)
- **Trying all:** “Play” checks the round trips one after the other. Set the number of cities. [Try it](?mode=alle&kn=6)
- **Nearest Neighbour:** Always tap the nearest city. “Improve” swaps roads. [Try it](?mode=nachbar&kk=3)
- **Backpack:** Tap items. “Pack by the rule” packs by the chosen rule. “Show comparison” reveals the optimum. [Try it](?mode=rucksack&gn=2)
- **Practice:** 12 kinds of tasks on two levels. [Try it](?mode=ueben&qn=1)

“New map” or “New luggage” gives you other examples.

## Typical misconceptions

| Belief | What is right | Disproved in |
|---|---|---|
| “Always going to the nearest city is shortest overall.” | 511 km instead of 416 km. | [Nearest Neighbour](?mode=nachbar&nw=BDGCEF) |
| “Twice as many cities, twice as much work.” | 5 cities: 12 round trips, 10 cities: 181,440. | [Trying all](?mode=alle&kn=5&as=12) |
| “A faster computer solves the problem.” | 1000 times faster gets you only about two more cities. | [9 cities](?mode=alle&kn=9) |
| “A heuristic is simply wrong.” | With 4 cities it often hits the optimum. | [Map 2, start B](?mode=nachbar&kk=2&kn=4&ns=B&nw=DAC) |
| “Improving always leads to the optimum.” | It can get stuck: 525 instead of 504 km. | [Stuck](?mode=nachbar&kn=9&ns=H&nw=DBACGIEF&nv=2) |
| “The best by a rule is the best of all.” | 26, 25 and 25 points, 29 are possible. | [Backpack no. 1](?mode=rucksack&gp=02&gz=1) |
| “Dijkstra solves this too.” | Dijkstra looks for ways between two places, not through all. | [Round trip](?mode=tour) |

## Tasks

Think first. Then open the link and check. If results are covered, tap “Reveal” under “Results”.

**Basic level**

**1. Predict first.** Does Nearest Neighbour from A find the shortest round trip on map 3 with 6 cities? Guess before you tap. [To the map](?mode=nachbar&kk=3&kn=6&_hide=1)

<details><summary>Solution</summary>

No. Nearest Neighbour finds **A–E–C–F–B–D–A** with **368 km**. The shortest round trip A–D–F–B–C–E–A has **346 km**. That is about 6 % more.

</details>

**2. Counting.** How many round trips are there through 6 cities? Calculate first, then check on map 2. How long is the shortest? [To the map](?mode=alle&kk=2&kn=6&_hide=1)

<details><summary>Solution</summary>

(6 − 1)! ÷ 2 = 120 ÷ 2 = **60**. The shortest is **A–C–E–B–D–F–A** with **385 km**.

</details>

**3. Length and comparison.** On map 2 with 5 cities, find the length of the round trip A–B–D–C–E–A. By how many per cent is it longer than the shortest? [To the map](?mode=tour&kk=2&kn=5&_hide=1)

<details><summary>Solution</summary>

100 + 64 + 149 + 102 + 54 = **469 km**. The shortest, A–C–E–B–D–A, has **373 km**. The difference is 96 km. 96 ÷ 373 ≈ 0.26, so about **26 %**.

</details>

**4. Nearest Neighbour.** Carry out the method on map 4 with 7 cities from A. Give the order and the length. [To the map](?mode=nachbar&kk=4&_hide=1)

<details><summary>Solution</summary>

**A–G–F–E–C–D–B–A** with 41 + 67 + 58 + 45 + 92 + 60 + 50 = **413 km**.

</details>

**5. Backpack.** Pack luggage no. 3 with 10 kg of room by all three rules. Which of them reach the optimum? [To the luggage](?mode=rucksack&gn=3&gk=10&_hide=1)

<details><summary>Solution</summary>

“Most points” and “points per kg” both pack canister and stove: 10 kg and **29 points**. That is the optimum. “Lightest” gets only **18 points**. So a Greedy rule can succeed too.

</details>

**6. Transfer: without a screen.** Four places P, Q, R, S with distances: P–Q 3, P–R 5, P–S 9, Q–R 4, Q–S 6, R–S 5. How many round trips are there? What does Nearest Neighbour give from P, and what is the optimum?

<details><summary>Solution</summary>

There are **3** round trips: P–Q–R–S–P = 21, P–Q–S–R–P = 19, P–R–Q–S–P = 24. Nearest Neighbour takes Q, then R, then S and arrives at **21**. The optimum is **19**. Nearest Neighbour drives 2 km more, so 2 ÷ 19 ≈ **11 %** too much.

</details>

**7. Transfer: computing time.** A program checks 1 million round trips per second. Roughly how long does it need for 12 cities, and for 13?

<details><summary>Solution</summary>

12 cities: 11! ÷ 2 = 19,958,400, so about **20 seconds**. 13 cities: 12 times as much, so about **4 minutes**.

</details>

**Advanced level**

**8. Two swaps.** Carry out Nearest Neighbour on map 2 with 7 cities from D. Then improve. Which lengths appear, and where do you end up? [To the map](?mode=nachbar&kk=2&ns=D&_hide=1)

<details><summary>Solution</summary>

Nearest Neighbour: D–F–G–E–A–C–B–D, **460 km**. First improvement: **412 km**. Second improvement: **399 km**. Here that is the optimum.

</details>

**9. Can it work?** On map 5 with 8 cities carry out Nearest Neighbour from D and improve as often as possible. Do you reach the optimum? Explain the result. [To the map](?mode=nachbar&kk=5&kn=8&ns=D&_hide=1)

<details><summary>Solution</summary>

No. Nearest Neighbour gives **512 km**, one swap leads to **500 km**. After that no single swap helps any more. **482 km** is possible. The method is stuck in a local optimum.

</details>

**10. All starts.** On map 3 with 7 cities, does any start give the optimum with Nearest Neighbour? Check in the view. [To the map](?mode=nachbar&kk=3&_hide=1)

<details><summary>Solution</summary>

No. The lengths from A to G are 431, 463, 457, 460, 457, 478 and 474 km. The shortest round trip has **409 km**. The best start is A with about **5 %** extra. Trying all starts helps but guarantees nothing.

</details>

**11. Three rules fail.** Check luggage no. 4 with 10 kg. What does each rule give, and what is possible? [To the luggage](?mode=rucksack&gn=4&gk=10&_hide=1)

<details><summary>Solution</summary>

“Most points”: **19**. “Lightest” and “points per kg”: **21** each. The optimum is **canister, sleeping bag and book** with 10 kg and **23 points**.

</details>

**12. Transfer: many items.** A program checks 1 million selections per second. How long does it need for 30 items? What does a 31st item change?

<details><summary>Solution</summary>

2³⁰ = 1,073,741,824 selections, so about 1074 seconds or roughly **18 minutes**. With 31 items it takes **twice** as long.

</details>

**13. Transfer: cost.** Nearest Neighbour has cost O(n²). What happens roughly when n grows from 1000 to 2000? Is the sentence “It is exactly n² steps” true?

<details><summary>Solution</summary>

The work grows to about **four times** as much, because (2n)² = 4 · n². The sentence is **not** true: O(n²) is an upper bound on the growth, not an exact number.

</details>

**14. Programming.** Write a program that carries out Nearest Neighbour from **every** start and prints the shortest length. Test it with map 4 and 7 cities. To check: [Map 4](?mode=nachbar&kk=4&_hide=1)

<details><summary>Solution</summary>

```
D = [[0, 50, 122, 78, 102, 51, 41],
     [50, 0, 139, 60, 104, 78, 91],
     [122, 139, 0, 92, 45, 71, 132],
     [78, 60, 92, 0, 50, 61, 114],
     [102, 104, 45, 50, 0, 58, 125],
     [51, 78, 71, 61, 58, 0, 67],
     [41, 91, 132, 114, 125, 67, 0]]
n = 7
short = 100000
origin = -1
for start in range(n):
    path = [start]
    total = 0
    while len(path) < n:
        d = D[path[-1]]
        best = -1
        for k in range(n):
            if k not in path:
                if best == -1 or d[k] < d[best]:
                    best = k
        total = total + d[best]
        path.append(best)
    total = total + D[path[-1]][start]
    if total < short:
        short = total
        origin = start
print(origin, short)
```

Output: **2 384**. The best start is C with 384 km, which here is also the optimum.

</details>

## Unplugged: a round trip with string

**Cities in the room:** Mark seven chairs as cities. One group stretches a string following Nearest Neighbour, a second one looks for the shortest round. Then measure both strings.

**Try them all:** For four or five cities write every round trip on a card. Hand out the cards in class. Each group works out its lengths. What happens with six cities?

**Backpack:** Write items with weight and points on small cards. First pack by a rule, then by trying.

## Limits of the model

Real tours follow **roads**. Then driving times, one-way streets and time windows count. Straight lines are a simplification, and the tip about crossings does not surely hold then. The maps have at most 9 cities so that all round trips can be checked. In the knapsack the points are a personal rating. The times are worked examples with an assumed speed, not measurements.

## For teachers

**Use:** Intended for grades 8 to 13. “Round trip” and “Trying all” suit the introduction, “Nearest Neighbour” the main work, “Backpack” the consolidation. **Sequence:** First the students estimate a round trip (task 1). Then they count (2, 7). Next Nearest Neighbour and improving (4, 8, 9, 10). Finally knapsack and cost (5, 11, 12, 13, 14).

**Differentiation:** Students with little prior knowledge work in “Round trip” and with the string. Fast groups justify the formula or program task 14.

**Notes:** Have students predict before every tap. Separate “feasible” and “optimal” clearly. Do not call heuristics “wrong”. Do not claim it has been proved that there is no fast method: none is known.

**Key sentence:** Checking all possibilities is certain but soon too slow. A heuristic is fast but gives no guarantee.
