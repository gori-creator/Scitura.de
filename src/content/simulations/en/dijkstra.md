---
description: "Shortest paths with Dijkstra: the table step by step, tracing the path back, navigation, search in terrain, A* and the limit with negative weights, with tasks."
---

## The shortest way to school

You want to get to school. There are several ways: along the main road, through the park or over the bridge. One way has few turns and is still long. Another has many corners and is short.

A navigation device solves exactly this task, only with very many crossings. The Dutch computer scientist Edsger Dijkstra found a method for it in the 1950s. It is named **Dijkstra** after him and is still one of the most important methods in computer science.

[Fill in the table](?mode=tabelle&tz=1) · [Find the shortest route](?mode=navi&ng=km&nt=H) · [Through the terrain](?mode=gelaende&fo=sumpf&fa=dijkstra)

## The technical terms

A **graph** consists of **nodes** (points) and **edges** (connections). There is more in [Graphs](../graphs/). If every edge carries a number, the graph is called **weighted**. The number is the **weight**: kilometres, minutes or costs.

- A **path** leads along edges from node to node.
- The **length** of a path in a weighted graph is here the **sum of the weights**.
- The **distance** of a node is the smallest sum with which you can reach it from the start.
- The **predecessor** of a node is the node just before it on the best known path.
- A node is **done** when its distance can no longer change. Otherwise it is **open**.
- **∞** (“infinity”) means: no path to this node is known yet.

### Fewest edges or smallest sum?

These are two different questions. In the road network of the view “Navigation” the path A–D–G–H has only **3 edges**, but **32 km**. The path A–B–D–G–H has **4 edges** and only **29 km**.

If only the number of edges counts, **breadth-first search** (**BFS**) is enough. If the weights count, you need a different method.

[Fewest roads](?mode=navi&ng=kanten&nt=H&nw=ADGH) · [Fewer kilometres](?mode=navi&ng=km&nt=H&nw=ABDGH) · [Three edges in kilometres](?mode=navi&ng=km&nt=H&nw=ADGH)

## The Dijkstra algorithm

You keep a **table** with three entries per node: distance, predecessor and “done”.

1. The start gets the distance **0**, all others **∞**. Nobody is done.
2. Among the open nodes choose the one with the **smallest distance**. It is now **done**.
3. Check every open neighbour of this node, here in alphabetical order. Calculate: **distance of the finished node + weight of the edge**.
4. If this sum is **smaller** than the value at the neighbour, enter it and note the finished node as **predecessor**. Otherwise everything stays as it is.
5. Repeat from step 2 until no open node can be reached any more.

Step 4 is also called **relaxing** an edge: a detour is checked and only taken if it pays off. If the sum is equal, the old entry stays.

[Start](?mode=tabelle&tz=1&ts=0) · [A is done](?mode=tabelle&tz=1&ts=1) · [Enter neighbour B](?mode=tabelle&tz=1&ts=2)

## Network no. 1 worked through completely

The network has 8 nodes and 13 edges: A–B 9, A–C 4, A–D 9, B–D 9, B–E 6, C–D 1, C–F 4, D–E 12, D–F 1, D–G 11, E–G 2, F–G 12, G–H 2. The start is A.

Each row shows the table after one node is done and all its neighbours have been checked. The predecessor is in brackets.

| done | A | B | C | D | E | F | G | H |
|---|---|---|---|---|---|---|---|---|
| start | 0 | ∞ | ∞ | ∞ | ∞ | ∞ | ∞ | ∞ |
| A | 0 | 9 (A) | 4 (A) | 9 (A) | ∞ | ∞ | ∞ | ∞ |
| C | 0 | 9 (A) | 4 (A) | **5 (C)** | ∞ | 8 (C) | ∞ | ∞ |
| D | 0 | 9 (A) | 4 (A) | 5 (C) | 17 (D) | **6 (D)** | 16 (D) | ∞ |
| F | 0 | 9 (A) | 4 (A) | 5 (C) | 17 (D) | 6 (D) | 16 (D) | ∞ |
| B | 0 | 9 (A) | 4 (A) | 5 (C) | **15 (B)** | 6 (D) | 16 (D) | ∞ |
| E | 0 | 9 (A) | 4 (A) | 5 (C) | 15 (B) | 6 (D) | 16 (D) | ∞ |
| G | 0 | 9 (A) | 4 (A) | 5 (C) | 15 (B) | 6 (D) | 16 (D) | 18 (G) |
| H | 0 | 9 (A) | 4 (A) | 5 (C) | 15 (B) | 6 (D) | 16 (D) | 18 (G) |

Bold marks what has improved. The nodes are finished in the order **A, C, D, F, B, E, G, H**. That takes **21 steps** (choosing and checking together).

[After A](?mode=tabelle&tz=1&ts=4) · [After C](?mode=tabelle&tz=1&ts=7) · [After D](?mode=tabelle&tz=1&ts=12) · [After F](?mode=tabelle&tz=1&ts=14) · [After B](?mode=tabelle&tz=1&ts=16) · [After E](?mode=tabelle&tz=1&ts=18) · [After G](?mode=tabelle&tz=1&ts=20) · [Finished table](?mode=tabelle&tz=1&ts=21)

### A few steps in detail

- **D improves:** Directly A–D costs 9. Via C it is 4 + 1 = **5**. That is smaller, so 5 is entered with predecessor C. [To this step](?mode=tabelle&tz=1&ts=5)
- **F improves:** Via C it is 4 + 4 = 8. Via D it is 5 + 1 = **6**. [To this step](?mode=tabelle&tz=1&ts=10)
- **B stays:** Via D, B would be 5 + 9 = 14. The 9 is better. [To this step](?mode=tabelle&tz=1&ts=8)
- **E improves:** Via D it is 17, via B only 9 + 6 = **15**. [To this step](?mode=tabelle&tz=1&ts=15)

Important: after D it is the turn of **F**, not of E or G. What counts is not the shortest edge from the last node, but the smallest **distance from the start** among all open nodes. After F comes **B** (9), far from the last node.

## Why is the smallest distance final?

Take the open node with the smallest distance, say C with 4. Could there still be a cheaper path to C?

Such a path would at some point have to leave the finished nodes and go to an **open** node. This first open node already has an entry, because its edge from the finished node has been checked. Its entry is at least as large as the distance of C, because C was the smallest. From there to C only further edges are added. If all weights are **0 or greater**, the sum does not get smaller.

So the path is not cheaper. C is **done**. The argument requires that **no weight is negative**. Without this condition it can fail (see below).

Dijkstra is a **greedy method**: it always takes the open node that is best at the moment and never changes this choice. With non-negative weights this leads to the best result. In many other tasks greedy does not lead to the best.

## Reading the path

The table does not store whole paths. For every node it only records the **predecessor**. That is enough: you start at the goal and go backwards until you are at the start.

Goal H: H has predecessor G, G has predecessor D, D has predecessor C, C has predecessor A. Backwards: H ← G ← D ← C ← A. Forwards the path is **A–C–D–G–H**. Its sum is 4 + 1 + 11 + 2 = **18**, exactly the distance in the table.

[Begin at the goal](?mode=weg&bz=1&bg=H) · [G has been found](?mode=weg&bz=1&bg=H&bt=G) · [Path to H complete](?mode=weg&bz=1&bg=H&bt=GDCA) · [Path to E](?mode=weg&bz=1&bg=E&bt=BA)

## The priority queue

The open nodes that have a distance are in the **priority queue**. The smallest value is always in front. In an ordinary [queue](../stack-queue/) whoever came first is served first. Here whoever has the smallest distance comes first. A [stack](../stack-queue/), on the other hand, takes the newest.

In network no. 1, after A the nodes C (4), B (9) and D (9) are in the queue. After C it holds D (5), F (8) and B (9).

[Queue after A](?mode=tabelle&tz=1&ts=4) · [Queue after C](?mode=tabelle&tz=1&ts=7)

## The programs

These programs are written in the teaching language. The nodes have numbers: A = 0, B = 1, C = 2 and so on. **999** stands for ∞, that is “not known yet”. **−1** as predecessor means “no predecessor”.

### The whole algorithm for network no. 1

The list `neighbours` is an **array**. For every node it contains pairs of neighbour and weight. The function `nearest` looks for the open node with the smallest distance.

```
neighbours = [[[1, 9], [2, 4], [3, 9]], [[0, 9], [3, 9], [4, 6]], [[0, 4], [3, 1], [5, 4]], [[0, 9], [1, 9], [2, 1], [4, 12], [5, 1], [6, 11]], [[1, 6], [3, 12], [6, 2]], [[2, 4], [3, 1], [6, 12]], [[3, 11], [4, 2], [5, 12], [7, 2]], [[6, 2]]]
n = 8
start = 0
dist = [999, 999, 999, 999, 999, 999, 999, 999]
prev = [-1, -1, -1, -1, -1, -1, -1, -1]
done = [False, False, False, False, False, False, False, False]

def nearest():
    k = -1
    for i in range(n):
        if not done[i] and dist[i] < 999:
            if k == -1 or dist[i] < dist[k]:
                k = i
    return k

dist[start] = 0
k = nearest()
while k != -1:
    done[k] = True
    for pair in neighbours[k]:
        x = pair[0]
        new = dist[k] + pair[1]
        if not done[x] and new < dist[x]:
            dist[x] = new
            prev[x] = k
    k = nearest()
print(dist)
print(prev)
```

Output:

```
[0, 9, 4, 5, 15, 6, 16, 18]
[-1, 0, 0, 2, 1, 3, 3, 6]
```

The first line shows the distances from A to H. The second shows the predecessors: H (number 7) has predecessor 6, that is G.

### Tracing the path back

```
prev = [-1, 0, 0, 2, 1, 3, 3, 6]
start = 0
goal = 7
k = goal
path = [k]
while k != start:
    k = prev[k]
    path.append(k)
print(path)
```

Output: **[7, 6, 3, 2, 0]**. That is the path H, G, D, C, A, in other words backwards.

## How much work is it?

Let n be the number of nodes and m the number of edges. **O notation** is an **upper bound for the growth**, not an exact number of steps. There is more in [Running time and big-O notation](../running-time/).

- **Simple version** (as above): for every choice `nearest` looks at all n nodes. With n choices these are about n · n comparisons. The edges come on top. The effort is **O(n²)**.
- **With a good priority queue** (a **heap**, a tree-like ordered structure) and an **adjacency list**: the effort is **O((n + m) · log n)**.

The difference is large when the graph has many nodes but few edges per node, like a road network. With very many edges the heap pays off less.

## Navigation: what does “short” mean?

The same network gives different answers depending on the weight. Places and roads are invented. Motorways have 120 km/h, country roads 60 km/h and city streets 30 km/h.

| Weight | Best path from A to H | Value |
|---|---|---|
| kilometres | A–B–D–G–H | 29 km |
| minutes | A–C–F–G–H | 28 min |
| minutes with a jam on C–F | A–B–D–G–H | 32 min |
| always 1 | A–D–G–H | 3 roads |

The fastest path is **47 km** long, much longer than the shortest one with 29 km. The 29 km take 32 minutes. So the motorway is faster although it is longer.

In this model a **traffic jam** makes the travel time of a road four times as long. Then Dijkstra calculates again, and the best path may change. With “always 1” only the number of roads counts. For that breadth-first search is enough.

[Kilometres](?mode=navi&ng=km&nt=H) · [29 km](?mode=navi&ng=km&nt=H&nw=ABDGH) · [28 minutes](?mode=navi&ng=min&nt=H&nw=ACFGH) · [Jam on C–F](?mode=navi&ng=min&nt=H&nj=CF&nw=ABDGH) · [Jams on C–F and A–B](?mode=navi&ng=min&nt=H&nj=CF+AB) · [Count roads only](?mode=navi&ng=kanten&nt=H&nw=ADGH) · [Goal E](?mode=navi&ng=km&nt=E)

## Terrain: a grid is a graph, too

In the view “Terrain” every cell is a node. Neighbouring cells (up, down, left, right) are joined by edges. You pay when you **enter** a cell: path 1, meadow 3, swamp 6. Walls are blocked.

Three methods search the same terrain:

- **Breadth-first search** only counts steps. Swamp and path are the same to it.
- **Dijkstra** searches by the cost from the start.
- **A*** (read “A star”) adds an **estimate** for the rest to the cost so far. Here it is the number of steps to the goal, counted without obstacles.

| Terrain | Breadth-first | Dijkstra | A* |
|---|---|---|---|
| swamp: examined cells / cost | 36 / 26 | 35 / 11 | 20 / 11 |
| wall: examined cells / cost | 38 / 11 | 38 / 11 | 19 / 11 |
| plain: examined cells / cost | 36 / 7 | 36 / 7 | 8 / 7 |

In the swamp example breadth-first search runs right through the middle. Its path has the fewest steps but is expensive.

**Why does A* still find the best?** Because the estimate is **never too large**. Every step costs at least 1, so the rest costs at least as much as the number of steps. An estimate that is too large could make it miss the best path. A* does **not always** examine far fewer cells. The gain depends on the terrain and on the quality of the estimate.

[Swamp, breadth-first finished](?mode=gelaende&fo=sumpf&fa=breite&fs=99) · [Swamp, Dijkstra finished](?mode=gelaende&fo=sumpf&fa=dijkstra&fs=99) · [Swamp, A* finished](?mode=gelaende&fo=sumpf&fa=astern&fs=99) · [Wall, A*](?mode=gelaende&fo=mauer&fa=astern&fs=99) · [Plain, Dijkstra](?mode=gelaende&fo=ebene&fa=dijkstra&fs=99) · [Plain, A*](?mode=gelaende&fo=ebene&fa=astern&fs=99) · [All meadow](?mode=gelaende&fo=ebene&ff=gggggggggggggggggggggggggggggggggggggggggg&fa=dijkstra&fs=99)

## Limits: negative weights

Sometimes an edge brings something in, for example a voucher. Then its weight is **negative**. In the example there are arrows: A → B 3, A → C 5, B → D 2 and C → B with an adjustable weight.

Dijkstra finishes B with distance 3 before C (5) has its turn. After that it does not change B any more.

| Weight C → B | Detour A–C–B–D | Dijkstra says | Result |
|---|---|---|---|
| −2 | 5 − 2 + 2 = 5 | 5 | right, the detour is only equally expensive |
| −3 | 5 − 3 + 2 = 4 | 5 | wrong, 4 would be possible |
| −4 | 5 − 4 + 2 = 3 | 5 | wrong, 3 would be possible |

So negative edges do **not always** produce a wrong result. But Dijkstra can no longer be sure. That is why it is only used with weights of 0 or greater.

[Weight −2](?mode=grenzen&kw=-2&kg=j) · [Weight −3](?mode=grenzen&kw=-3&kg=n) · [Weight −4](?mode=grenzen&kw=-4&kg=n) · [Without a negative edge](?mode=grenzen&kw=1&kg=j)

### Does a surcharge on every edge help?

The idea: add so much to **every** edge that none is negative any more. With −4 that is 4 on every edge. This does **not** help.

The path A–B–D has 2 edges and becomes 2 · 4 more expensive: 5 + 8 = 13. The path A–C–B–D has 3 edges and becomes 3 · 4 more expensive: 3 + 12 = 15. Now the worse path looks cheaper. A surcharge punishes paths with **many edges** harder and therefore changes the comparison.

[With surcharge](?mode=grenzen&kw=-4&kp=1&kg=n) · [Surcharge with −3](?mode=grenzen&kw=-3&kp=1&kg=n)

For negative weights there are other methods, for example the **Bellman-Ford algorithm**. It checks all edges several times and needs more time. It is only mentioned here.

## Difference from the minimum spanning tree

The **minimum spanning tree** connects all nodes as cheaply as possible. One method for it is **Prim** (see [Graphs](../graphs/)). It looks very similar to Dijkstra but asks a different question:

| | Prim | Dijkstra |
|---|---|---|
| What is chosen | the cheapest edge to the tree | the smallest total distance from the start |
| Aim | connect all, small total cost | short paths from one start |

A small example: A–B 3, B–C 3, A–C 4. The spanning tree takes A–B and B–C (together 6). But the shortest path from A to C is the direct edge with 4.

In network no. 1 the edges of Dijkstra's predecessors cost 34 in total. A minimum spanning tree costs only 25. In it, however, the path from A to G is longer: at least 17 instead of 16.

If all places have to appear in **one round trip**, it is the travelling salesman problem. That is the topic of [Optimising](../travelling-salesman/).

## How to use the simulation

Choose one of six topics at the top under **View**.

- **Table:** Tap the open node with the smallest distance. Then decide for each neighbour: enter or keep. “Play” shows the run, “New network” another example. [Try it](?mode=tabelle&tz=5)
- **Reading the path:** Choose the goal and tap the predecessors from there. [Try it](?mode=weg&bz=5&bg=G)
- **Navigation:** Tap the places of your route. Choose kilometres, minutes or “always 1”. With minutes you put traffic jams on the numbers. [Try it](?mode=navi&ng=min&nt=G)
- **Terrain:** Tapping cells changes the ground. Compare the three methods. [Try it](?mode=gelaende&fo=mauer&fa=breite)
- **Limits:** Set the weight and predict whether Dijkstra is right. [Try it](?mode=grenzen&kw=-1)
- **Practice:** 12 task types on two levels. Tap or enter your answer, then “Check”. [Try it](?mode=ueben&qn=1)

“Back” undoes one step (in Table, Reading the path and Navigation). “Start again” resets the view (not in “Practice”).

## Typical misconceptions

| Idea | What is right | Disproved in |
|---|---|---|
| “The path with the fewest edges is the shortest.” | 3 roads are 32 km, 4 roads only 29 km. | [Kilometres](?mode=navi&ng=km&nt=H&nw=ADGH) |
| “The shortest path is also the fastest.” | 47 km take 28 minutes, 29 km take 32 minutes. | [Minutes](?mode=navi&ng=min&nt=H&nw=ABDGH) |
| “The first distance found is valid.” | Entries often still improve before the node is done. | [D gets better](?mode=tabelle&tz=1&ts=6) |
| “You always continue along the shortest next edge.” | The smallest distance from the start is chosen. | [After F comes B](?mode=tabelle&tz=1&ts=14) |
| “Negative edges always make everything wrong.” | With −2 the result is still right. | [Weight −2](?mode=grenzen&kw=-2&kg=j) |
| “Dijkstra always works.” | With −3 the result is wrong. | [Weight −3](?mode=grenzen&kw=-3&kg=n) |
| “A surcharge on every edge does not change the best path.” | Paths with more edges become more expensive by a larger amount. | [Surcharge](?mode=grenzen&kw=-4&kp=1&kg=n) |

## Tasks

Think first. Then open the link and check. If results are covered, tap “Reveal” under “Results”.

**Basic level**

**1. Predict first.** In network no. 1 the direct edge A–D costs 9. Does D also end up with distance 9? [To the network](?mode=tabelle&tz=1&_hide=1)

<details><summary>Solution</summary>

No. D has distance **5**, because A–C–D costs 4 + 1. The direct edge is not the shortest path.

</details>

**2. Fill in the table.** Run Dijkstra from A in network no. 2. Give all distances and the order in which the nodes are finished. [To the network](?mode=tabelle&tz=2&_hide=1)

<details><summary>Solution</summary>

Distances: A 0, B 10, C 6, D 8, E 13, F 9, G 12, H 18. Order: **A, C, D, F, B, G, E, H**.

</details>

**3. Read the path.** In network no. 3, determine the shortest path from A to H using the predecessors. Check the sum by adding up the edges. [To goal H](?mode=weg&bz=3&bg=H&_hide=1)

<details><summary>Solution</summary>

Backwards: H ← G ← F ← D ← A. The path is **A–D–F–G–H** with 7 + 3 + 6 + 6 = **22**.

</details>

**4. Kilometres.** Find the shortest path from A to H in the road network. Compare it with the path with the fewest roads. [To the network](?mode=navi&ng=km&nt=H&_hide=1)

<details><summary>Solution</summary>

Shortest path: **A–B–D–G–H** with **29 km**. The fewest roads has A–D–G–H with 3 roads, but 32 km.

</details>

**5. Travel time and jam.** Which path to H is the fastest? What changes if there is a jam on C–F? [Without jam](?mode=navi&ng=min&nt=H&_hide=1) · [With jam](?mode=navi&ng=min&nt=H&nj=CF&_hide=1)

<details><summary>Solution</summary>

Without jam: **A–C–F–G–H** with **28 min**. With jam: **A–B–D–G–H** with **32 min**. The old path would then take 55 minutes.

</details>

**6. Transfer: without a screen.** Places P, Q, R, S, T with roads: P–Q 4, P–R 2, R–Q 1, Q–S 5, R–S 8, S–T 3, Q–T 10. Determine all distances from P and the shortest path to T.

<details><summary>Solution</summary>

Order P, R, Q, S, T. Distances: P 0, R 2, Q 3, S 8, T 11. Path: **P–R–Q–S–T**. It is shorter than P–R–Q–T (13) although it has one edge more.

</details>

**7. Swamp.** Estimate first: what does the path found by breadth-first search cost, and what does Dijkstra's? [Breadth-first](?mode=gelaende&fo=sumpf&fa=breite&_hide=1) · [Dijkstra](?mode=gelaende&fo=sumpf&fa=dijkstra&_hide=1)

<details><summary>Solution</summary>

Breadth-first search: cost **26**, it walks through the swamp in 7 steps. Dijkstra: cost **11**, it takes a detour with 11 steps.

</details>

**Advanced level**

**8. Improvements.** Run Dijkstra in network no. 4. Which entries still get better after their first entry? Give old and new value. [To the network](?mode=tabelle&tz=4&_hide=1)

<details><summary>Solution</summary>

Three entries: **D from 12 to 7** (via C), **F from 12 to 9** (via D), **E from 19 to 16** (via B).

</details>

**9. Surcharge.** With C → B = −4, no edge is negative any more if you add 4 to all. Does Dijkstra then find the right path? Give reasons. [To the question](?mode=grenzen&kw=-4&kp=1&_hide=1)

<details><summary>Solution</summary>

**No.** A–B–D becomes 5 + 2 · 4 = 13, A–C–B–D becomes 3 + 3 · 4 = 15. Dijkstra takes A–B–D (5), the right one would be A–C–B–D (3). The surcharge hits the path with more edges harder.

</details>

**10. A* on the plain.** Why does A* examine far fewer cells than Dijkstra on the open plain? Why does it still find the best path? [Dijkstra](?mode=gelaende&fo=ebene&fa=dijkstra&_hide=1) · [A*](?mode=gelaende&fo=ebene&fa=astern&_hide=1)

<details><summary>Solution</summary>

A* prefers cells that are also closer to the goal: **8** instead of **36** cells. The estimate (steps to the goal) is never too large because every step costs at least 1. So the path with cost **7** really is the best.

</details>

**11. Transfer: negative arrow.** Arrows: S → U 2, S → V 6, V → U −5, U → T 1. What does Dijkstra from S compute for T? What is right?

<details><summary>Solution</summary>

Dijkstra finishes U with 2 and T with 3 before V has its turn. It says **3**. The right answer is S–V–U–T with 6 − 5 + 1 = **2**.

</details>

**12. Transfer: effort.** A network has n = 1024 nodes and m = 3072 edges. Estimate the effort of both versions. Use n² and (n + m) · log₂ n.

<details><summary>Solution</summary>

n² = 1024 · 1024 = **1,048,576**. (1024 + 3072) · 10 = **40,960**. These are growth quantities, not exact numbers of steps. Here the version with a heap is about 25 times more economical.

</details>

**13. Transfer: spanning tree or shortest path?** Four houses W, X, Y, Z with cables: W–X 2, X–Y 2, Y–Z 2, W–Z 5. Which edges does the minimum spanning tree take? How long is the shortest path from W to Z?

<details><summary>Solution</summary>

Spanning tree: **W–X, X–Y, Y–Z** with 6 in total. Shortest path W–Z: the direct edge with **5**, because via X and Y it is 6. So the spanning tree does not always give shortest paths.

</details>

**14. Programming.** Write a function that uses the list of predecessors to give the path from the start **forwards**. Test it with network no. 1 and the goals E and H. To check: [Path to E](?mode=weg&bz=1&bg=E&_hide=1)

<details><summary>Solution</summary>

First you collect the path backwards, then you read the list from the end.

```
def path_to(goal):
    back = [goal]
    k = goal
    while prev[k] != -1:
        k = prev[k]
        back.append(k)
    forward = []
    for i in range(len(back)):
        forward.append(back[len(back) - 1 - i])
    return forward

prev = [-1, 0, 0, 2, 1, 3, 3, 6]
print(path_to(4))
print(path_to(7))
```

Output: **[0, 1, 4]** and **[0, 2, 3, 6, 7]**, that is A–B–E and A–C–D–G–H.

</details>

## Unplugged: Dijkstra with string and cards

**Nodes with string:** Eight children are the places. Between two places lies a string with a number. Each child holds a sign with its distance (at the start “∞”). The class calls the child with the smallest open number. It sits down and is done. Its neighbours calculate again and only wipe out the old number if the new one is smaller.

**Cards:** Write every place on a card with distance and predecessor. The open cards are sorted by distance. That is the priority queue.

**Terrain:** Lay out a grid with slips for meadow and swamp. Walk once with the fewest steps and once with the smallest cost.

## Limits of the model

Real navigation systems calculate with millions of crossings. They use shortcuts such as A* and prepared data. Travel times depend on traffic, traffic lights and weather. Here they are fixed. Dijkstra finds shortest paths from **one** start. For negative weights there are other methods.

## For teachers

**Use:** Intended for grades 9 to 13. “Navigation” and “Terrain” work well as an introduction. “Table” and “Reading the path” suit the main phase. “Limits” is good for arguing and giving reasons. **Sequence:** First the everyday question and fewest edges versus smallest sum (tasks 4, 5). Then the table (1, 2, 3, 6, 8). Then terrain and A* (7, 10), and finally limits and comparisons (9, 11 to 14).

**Differentiation:** Learners with little prior knowledge lay out networks with string and work in “Navigation”. Fast groups justify why the smallest distance is final or program a version that stops at the goal.

**Notes:** Have pupils predict before every tap. Keep “fewest edges” and “smallest sum” clearly apart. Say that the argument needs non-negative weights. The table of misconceptions is suitable for a short discussion.

**Key sentence:** Always take the open node with the smallest distance. Without negative weights it is done.
