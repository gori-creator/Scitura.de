---
description: "Understanding graphs: nodes and edges, adjacency matrix and adjacency list, breadth-first search, depth-first search, minimum spanning tree, Euler and Hamiltonian paths, with tasks."
---

## Who knows whom?

In a class some people are friends, others are not. You draw a dot for each person. Between two friends you draw a line. Now you see at a glance who has many friends and who is alone.

Such a picture of dots and lines is a **graph**. A network of streets, the stations of an underground, web pages with links or cables between computers can be described in the same way. A graph only records **what is connected to what**. It leaves out colours, distances on paper and the shape of the lines.

[Friendships](?mode=modell&mk=freunde) · [Who follows whom?](?mode=modell&mk=folgen&me=AB+BA+CB+DC+DE+FA) · [Roads](?mode=modell&mk=strassen&me=AB4+AF7+BC3+BF2+CD6+EF3)

## The technical terms

- A **node** is a point: a person, a crossing, a web page.
- An **edge** is a connection between two nodes.
- **Neighbours** are two nodes joined by an edge.
- The **degree** of a node is the number of edges at it.
- A **path** leads along edges from node to node. Its **length** is the number of edges.
- A **cycle** is a path that ends at its start again and uses no edge and no node in between twice.
- A graph is **connected** if you can reach every node from every other node.
- A **tree** is a connected graph without a cycle. With n nodes it has exactly **n − 1 edges**.

The example “friendship” has these edges: A–B, A–C, B–C, C–D and D–E. F has none.

| Node | A | B | C | D | E | F |
|---|---|---|---|---|---|---|
| Degree | 2 | 2 | 3 | 2 | 1 | 0 |

A, B and C form a cycle. F has degree 0. That is why the graph is **not connected**: no path leads to F.

### The sum of the degrees

Add up all degrees: 2 + 2 + 3 + 2 + 1 + 0 = 10. There are 5 edges. That is no accident. Each edge has **two ends** and is therefore counted twice:

**Sum of all degrees = 2 · number of edges**

With m edges the sum is 2 · m. It follows that there is always an **even** number of nodes with an odd degree.

[Join F with E](?mode=modell&mk=freunde&me=AB+AC+BC+CD+DE+EF) · [Delete all edges](?mode=modell&mk=freunde&me=) · [A tree with 5 edges](?mode=modell&mk=freunde&me=AB+AC+BD+CE+CF)

## Directed and weighted

Not every relation works in both directions. If A **follows** person B, B does not have to follow back. Then the edge is an **arrow**. Such a graph is called **directed**, otherwise **undirected**.

With arrows there are two degrees. The **out-degree** counts the arrows leaving the node. The **in-degree** counts the arrows arriving. In the example “follows” the arrows are A → B, B → A, C → B, D → C, D → E and F → A. D has out-degree 2 and in-degree 0.

Sometimes each edge carries a number, for example the length in kilometres or the cost of a cable. The graph is then **weighted**, the number is the **weight**.

In the example “roads”, A–F is 7 km long. The detour A–B–F is 4 + 2 = 6 km. It uses two edges instead of one and is shorter all the same. So **fewest edges** and **shortest distance** are not the same thing.

[Arrows: “follows”](?mode=modell&mk=folgen&me=AB+BA+CB+DC+DE+FA) · [B also follows C](?mode=modell&mk=folgen&me=AB+BA+CB+BC+DC+DE+FA) · [Road map](?mode=modell&mk=strassen&me=AB4+AF7+BC3+BF2+CD6+EF3) · [New road, 2 km](?mode=modell&mk=strassen&mg=2&me=AB4+AF7+BC3+BF2+CD6+EF3)

## Matrix and list

A computer cannot read a drawing. It needs numbers. There are two common ways to store a graph.

### Adjacency matrix

“Adjacent” means next to each other. The **adjacency matrix** is a table with one row and one column per node. In row X and column Y there is a **1** if the edge exists, otherwise a **0**. **Row = start, column = target.** In weighted graphs the cell holds the weight, a dash means no edge.

In a program this is an **array** of arrays (a list of lists). Graph “no. 1” of the view “Matrix and list” looks like this:

| | A | B | C | D | E |
|---|---|---|---|---|---|
| A | 0 | 1 | 1 | 1 | 1 |
| B | 1 | 0 | 1 | 0 | 1 |
| C | 1 | 1 | 0 | 1 | 0 |
| D | 1 | 0 | 1 | 0 | 0 |
| E | 1 | 1 | 0 | 0 | 0 |

If the graph is undirected, the matrix is **mirrored** along the diagonal. If it is directed, it need not be.

### Adjacency list

The **adjacency list** only records the neighbours of each node:

```
A: B, C, D, E
B: A, C, E
C: A, B, D
D: A, C
E: A, B
```

In an undirected graph each edge appears **twice**, once at each end.

[Fill in the matrix](?mode=matrix&mr=matrix&mz=1) · [Filled in](?mode=matrix&mr=matrix&mz=1&mf=AB+AC+AD+AE+BA+BC+BE+CA+CB+CD+DA+DC+EA+EB) · [With arrows](?mode=matrix&md=1&mz=1) · [Draw the graph from the matrix](?mode=matrix&mr=graph&mz=2) · [One more graph](?mode=matrix&mr=graph&mz=3)

### Memory needed

The matrix has a cell for **every pair**, that is n · n cells. The list only needs the real neighbours, 2 · m entries in an undirected graph.

| Nodes n | Edges m | Matrix (n · n) | List (2 · m) |
|---|---|---|---|
| 5 | 7 | 25 | 14 |
| 1000 | 3000 | 1 000 000 | 6000 |

Real networks usually have many nodes but only a few neighbours per node. Then the list is far more economical. The matrix pays off when almost all pairs are connected. It also answers at once whether the edge X–Y exists: one look at one cell is enough. With the list you have to go through the neighbours of X.

```
M = [[0, 1, 1, 1, 1], [1, 0, 1, 0, 1], [1, 1, 0, 1, 0], [1, 0, 1, 0, 0], [1, 1, 0, 0, 0]]
s = 0
for i in range(5):
    for j in range(i):
        s = s + M[i][j]
print(s)
```

Output: **7**. The program only adds the cells below the diagonal. There each edge appears exactly once. The nodes have the numbers 0 to 4: A = 0, B = 1 and so on.

## The network for searching

The next sections use a network with 8 nodes and 13 edges: A–B, A–C, A–D, B–D, B–E, C–D, C–F, D–E, D–F, D–G, E–G, F–G, G–H.

```
neighbours = [[1, 2, 3], [0, 3, 4], [0, 3, 5], [0, 1, 2, 4, 5, 6], [1, 3, 6], [2, 3, 6], [3, 4, 5, 7], [6]]
degrees = []
total = 0
for row in neighbours:
    degrees.append(len(row))
    total = total + len(row)
print(degrees)
print(total)
print(total // 2)
```

Output: **[3, 3, 3, 6, 3, 3, 4, 1]**, then **26** and **13**. The number 26 is the sum of the degrees, 13 is the number of edges.

A **search** visits all nodes that can be reached from the start. Each node is **discovered** exactly once. If several neighbours are possible, this page goes **alphabetically**. So each solution is unique.

## Breadth-first search

**Breadth-first search** (BFS) works with a **queue**: what goes in first comes out first. More about this in [Stack and queue](../stack-queue/).

1. Put the start into the queue.
2. Look at the node at the **front**. If it still has an undiscovered neighbour, discover it and put it at the **back**.
3. Otherwise remove the front node.
4. Repeat until the queue is empty.

From A come B, C and D first, that is all nodes at distance 1. Then follow E, F and G at distance 2. Last comes H at distance 3. The order is **A, B, C, D, E, F, G, H**.

**Why does breadth-first search find paths with the fewest edges?** The queue holds the nodes sorted by distance. Only when all nodes at distance 1 are done do those at distance 2 have their turn. So a node at distance k cannot be missed and then be discovered later along a longer path. If you note from where each node was discovered, you get the path: **A–D–G–H** with 3 edges.

[Start](?mode=suche&sa=breite&sg=netz) · [Neighbours of A discovered](?mode=suche&sa=breite&sg=netz&ss=3) · [H is discovered](?mode=suche&sa=breite&sg=netz&ss=13) · [Done](?mode=suche&sa=breite&sg=netz&ss=15) · [Start at H](?mode=suche&sa=breite&sg=netz&sv=H) · [Two separate parts](?mode=suche&sa=breite&sg=teile&ss=9)

In the last example the graph falls into two parts. From A you only reach A, B, C, D and E. F, G and H stay undiscovered. This is how a search checks whether a graph is connected.

## Depth-first search

**Depth-first search** (DFS) works with a **stack**: what goes in last comes out first.

1. Put the start on the stack.
2. Look at the node on **top**. If it still has an undiscovered neighbour, discover it and put it **on top**.
3. Otherwise remove the top node. With this you go **one step back**.
4. Repeat until the stack is empty.

So the top node stays until it has no free neighbour left. That is why the stack always shows the **path from the start to the current node**. When there is no way on, the search turns around. This turning around is called **backtracking**.

From A the search goes A, B, D, C, F, G, E. E is a **dead end**: all its neighbours are already discovered. The search goes back to G and discovers H. The order is **A, B, D, C, F, G, E, H**.

[At the dead end E](?mode=suche&sa=tiefe&sg=netz&ss=6) · [E removed](?mode=suche&sa=tiefe&sg=netz&ss=7) · [Path to H](?mode=suche&sa=tiefe&sg=netz&ss=8) · [Depth-first search done](?mode=suche&sa=tiefe&sg=netz&ss=15)

### Comparison on the network

| | Breadth-first | Depth-first |
|---|---|---|
| Memory | queue | stack |
| Order from A | A B C D E F G H | A B D C F G E H |
| Path to H | 3 edges: A–D–G–H | 6 edges: A–B–D–C–F–G–H |

Depth-first search goes on as long as it can. It does not check whether a shorter path exists. Sometimes it still finds a short path, but **there is no guarantee**. If you need the path with the fewest edges, use breadth-first search.

A **maze** shows the strength of depth-first search. It walks into a corridor and turns back when it ends, just like you with a thread in your hand.

[Maze, depth-first](?mode=suche&sa=tiefe&sg=labyrinth) · [First dead end](?mode=suche&sa=tiefe&sg=labyrinth&ss=4) · [Maze, breadth-first](?mode=suche&sa=breite&sg=labyrinth)

### The two lines

Both searches run with the **same program**. Only two lines differ:

| | Breadth-first | Depth-first |
|---|---|---|
| look at a node | `k = todo[0]` | `k = todo[-1]` |
| remove a node | `todo.pop(0)` | `todo.pop()` |

`todo[0]` is the front element, `todo[-1]` the last one. `pop(0)` removes at the front, `pop()` at the back.

This is breadth-first search. The list `neighbours` holds for each node the numbers of its neighbours (A = 0, …, H = 7). `dist` records the distance from the start.

```
neighbours = [[1, 2, 3], [0, 3, 4], [0, 3, 5], [0, 1, 2, 4, 5, 6], [1, 3, 6], [2, 3, 6], [3, 4, 5, 7], [6]]
start = 0
found = [True, False, False, False, False, False, False, False]
dist = [0, 0, 0, 0, 0, 0, 0, 0]
def next_free(k):
    for x in neighbours[k]:
        if not found[x]:
            return x
    return -1

order = [start]
todo = [start]
while len(todo) > 0:
    k = todo[0]
    new = next_free(k)
    if new == -1:
        todo.pop(0)
    else:
        found[new] = True
        todo.append(new)
        order.append(new)
        dist[new] = dist[k] + 1
print(order)
print(dist[7])
```

Output: **[0, 1, 2, 3, 4, 5, 6, 7]** and **3**. Replace the two lines by `k = todo[-1]` and `todo.pop()`. Then the output is **[0, 1, 3, 2, 5, 6, 4, 7]** and **6**.

Depth-first search often also arises from a function that calls itself. Then the call stack does the work of the stack. More about this in [Recursion](../../algorithms-programming/recursion/).

### How long does a search take?

With the **adjacency list** each node is removed once and each edge is looked at from both ends. The effort is **O(n + m)**. With the **matrix** you have to go through the whole row for each node: **O(n²)**.

**O notation** is an **upper bound for the growth**, not an exact number of steps. The short program above starts at the beginning of the neighbour list every time in `next_free`. For the bound O(n + m) you record for each node how far you have already looked. Removing at the front must also be cheap. More about O notation in [Running time and big-O notation](../running-time/).

## Minimum spanning tree

Eight places are to be connected to the power grid. Each possible line has a cost. We want lines that **connect all places** and are **as cheap as possible** in total. A cycle never pays off, because one of its lines would be superfluous. So the solution is a tree. It is called a **minimum spanning tree** and has **n − 1 edges**, 7 for 8 places.

Two well-known methods find it:

- **Kruskal:** Go through the edges from cheap to expensive. Take each one that does **not close a cycle** with the chosen ones. Stop after n − 1 edges.
- **Prim:** Let a tree grow. Start at A. Always take the cheapest edge leading from the tree to a **new** node.

Both are **greedy methods**: they always take what is best at the moment. For the spanning tree this gives the best result. In many other problems greedy does not give the best result.

If all weights are **different**, there is exactly one minimum spanning tree. Then Kruskal and Prim find **the same edges**, only in a different order.

In “network no. 1” this gives:

| Method | order of the chosen edges (weight) |
|---|---|
| Kruskal | F–G (2), B–D (3), D–G (4), G–H (5), D–E (6), C–D (8), A–C (14) |
| Prim | A–C (14), C–D (8), B–D (3), D–G (4), F–G (2), G–H (5), D–E (6) |

The sum is **42** in both cases. All 13 edges together cost 122. Kruskal skips B–E (7) because B and E are already connected through D. So the cheapest edges alone are not enough: no cycle may arise.

[Start Kruskal](?mode=spannbaum&pa=kruskal&pz=1) · [Kruskal after 5 edges](?mode=spannbaum&pa=kruskal&pz=1&ps=5) · [Kruskal done](?mode=spannbaum&pa=kruskal&pz=1&ps=7) · [Start Prim](?mode=spannbaum&pa=prim&pz=1) · [Prim after 3 edges](?mode=spannbaum&pa=prim&pz=1&ps=3) · [Prim done](?mode=spannbaum&pa=prim&pz=1&ps=7) · [Network no. 4](?mode=spannbaum&pz=4)

## Euler path and Hamiltonian path

Can you cross all bridges of a town exactly once in **one** walk? Leonhard Euler answered this question about the **seven bridges** of Königsberg in the 18th century. He drew pieces of land as nodes and bridges as edges.

- An **Euler path** uses each **edge** exactly once. If it ends at the start, it is called an **Euler circuit**.
- A **Hamiltonian path** visits each **node** exactly once. If it ends at the start, it is called a **Hamiltonian cycle**. Edges may be left over.

### The degree rule

When you walk through a node, you need one edge in and one edge out. Only at the start and at the end may the degree be odd. So:

**An Euler path exists exactly if the graph is connected and at most 2 nodes have an odd degree.**

| Odd degrees | Result |
|---|---|
| 0 | Euler circuit, you can start anywhere |
| 2 | Euler path, start and end are these two nodes |
| more than 2 | no Euler path |

(Nodes without any edge do not count; only the edges have to be connected.) The rule only asks about edges.

| Figure | Degrees | Euler path | Hamiltonian path |
|---|---|---|---|
| house of Santa Claus | 3, 3, 4, 4, 2 | yes, from A to B | yes |
| seven bridges | 5, 3, 3, 3 | **no** | yes |
| pinwheel | 6, 2, 2, 2, 2, 2, 2 | yes, Euler circuit | **no** |

In the **house of Santa Claus** you start at one of the two lower corners and end at the other. From A there are 44 different solutions. At the **bridges** all four nodes have an odd degree. That is why the walk is impossible. The double bridges count as two edges. In the **pinwheel** three triangles meet only in A. A Hamiltonian path would have to pass through A twice, which is not allowed.

[House](?mode=wege&wa=euler&wg=haus) · [One solution](?mode=wege&wa=euler&wg=haus&wp=ABCADCEDB) · [Dead end](?mode=wege&wa=euler&wg=haus&wp=ABDACB) · [Seven bridges](?mode=wege&wa=euler&wg=bruecken) · [Bridges: “impossible”](?mode=wege&wa=euler&wg=bruecken&wp=x) · [Hamiltonian path over the bridges](?mode=wege&wa=hamilton&wg=bruecken&wp=ABDC) · [Pinwheel: Euler circuit](?mode=wege&wa=euler&wg=windrad&wp=ABCADEAFGA) · [Pinwheel: no Hamiltonian path](?mode=wege&wa=hamilton&wg=windrad&wp=x)

The two questions sound alike but are very different. For Euler paths a look at the degrees is enough. For Hamiltonian paths no fast method is known that always works. You often have to try out many possibilities.

## Outlook: shortest paths with weights

Breadth-first search counts edges. If the edges have weights, such as kilometres, you need another method, for example [**Dijkstra's algorithm**](../dijkstra/). It always picks the node with the shortest distance so far. It requires that no weight is negative.

## How to use the simulation

Choose one of six topics at the top under **View**.

- **Modelling:** Choose the “Situation”. Tap two nodes to draw or delete an edge. Matrix and list change with it. For roads you set the “Length of the next road”. [Try it](?mode=modell&mk=strassen&mg=9&me=AB4+AF7+BC3+BF2+CD6+EF3)
- **Matrix and list:** Fill in the matrix for the graph, or draw the graph for the matrix. “New graph” gives another example. [Try it](?mode=matrix&mz=7)
- **Searching:** Choose method, graph and start. Tap the node that is discovered next, or the button for a finished node. “Play” shows the whole run. [Try it](?mode=suche&sa=tiefe&sg=netz&sv=E)
- **Spanning tree:** Choose Kruskal or Prim. Tap the number on the edge that the method takes next. [Try it](?mode=spannbaum&pa=kruskal&pz=5)
- **Euler and Hamilton:** Tap the nodes one after the other, or “impossible”. [Try it](?mode=wege&wa=hamilton&wg=haus)
- **Practice:** 12 kinds of tasks on two levels. Tap or enter an answer, then “Check”. [Try it](?mode=ueben&qn=1)

“Back” takes back one step (not in “Modelling” and “Practice”). “Start again” resets the view (not in “Practice”).

## Common misconceptions

| Idea | What is right | Disproved in |
|---|---|---|
| “The drawing is the graph.” | Only what is connected matters. Matrix and list describe the same graph. | [From the matrix](?mode=matrix&mr=graph&mz=2) |
| “Every relation works in both directions.” | An arrow gives only one entry, a friendship two. | [“follows”](?mode=modell&mk=folgen&me=AB+BA+CB+DC+DE+FA) |
| “Depth-first search also finds the path with the fewest edges.” | It does not guarantee that. To H there are 6 edges instead of 3. | [Depth-first](?mode=suche&sa=tiefe&sg=netz&ss=15) |
| “For the spanning tree you simply take the cheapest edges.” | Edges that close a cycle are skipped. | [Kruskal](?mode=spannbaum&pa=kruskal&pz=1&ps=5) |
| “Prim and Kruskal give different networks.” | With different weights the same tree, in another order. | [Prim](?mode=spannbaum&pa=prim&pz=1&ps=7) |
| “If I cannot find a path, there surely is one.” | Four odd degrees prove that it is impossible. | [Bridges](?mode=wege&wa=euler&wg=bruecken&wp=x) |

## Tasks

Think first. Then open the link and check. If the results are covered, tap “Reveal” under “Results”.

**Basic level**

**1. Predict first.** Breadth-first search from A in the network, neighbours in alphabetical order. In which order are the nodes discovered? How many edges does the path found to H have? [To the network](?mode=suche&sa=breite&sg=netz&_hide=1)

<details><summary>Solution</summary>

Order **A, B, C, D, E, F, G, H**. The path A–D–G–H has **3 edges**.

</details>

**2. Degrees.** Find all degrees in the house of Santa Claus. Check the rule with the sum. Is there an Euler path? Where does it start? [To the house](?mode=wege&wa=euler&wg=haus&_hide=1)

<details><summary>Solution</summary>

The lower corners A and B have degree **3**, the upper ones C and D degree **4**, the top E degree **2**. Sum 16 = 2 · 8 edges. Two degrees are odd: there is an Euler path. It starts at **A or B** and ends at the other corner.

</details>

**3. Matrix.** Fill in the adjacency matrix for the graph shown. How many ones does it contain? [To the matrix](?mode=matrix&mr=matrix&mz=1&_hide=1)

<details><summary>Solution</summary>

Rows A to E: **01111, 10101, 11010, 10100, 11000**. There are **14 ones**, because there are 7 edges.

</details>

**4. Arrows.** The graph is directed. Give the out-degree and the in-degree of each node. Which node does no arrow reach? [To the graph](?mode=matrix&md=1&mz=1&_hide=1)

<details><summary>Solution</summary>

The arrows: A → B, A → E, B → E, C → A, C → B, D → C, E → B, E → C.

Out: A 2, B 1, C 2, D 1, E 2. In: A 1, B 3, C 2, D 0, E 2. No arrow reaches **D**. Both sums are 8, the number of arrows.

</details>

**5. From the matrix.** Draw the graph for the matrix. Is it connected? [To the matrix](?mode=matrix&mr=graph&mz=2&_hide=1)

<details><summary>Solution</summary>

Edges: **A–B, A–D, A–E, B–E, C–D, C–E, D–E**. That is 7 edges. The graph is **connected**. Your drawing may look different.

</details>

**6. Transfer: shaking hands.** Five people greet each other, everyone shakes hands with everyone exactly once. How many handshakes are there? With 7 people, can everyone shake hands with exactly 3 others? [To try it](?mode=modell&mk=freunde&me=&_hide=1)

<details><summary>Solution</summary>

Each person has degree 4. The sum is 5 · 4 = 20, so there are **10 handshakes**. With 7 people of degree 3 the sum would be 21. It is odd, but the sum of degrees is always even. **That is impossible.**

</details>

**7. Bridges.** Why can you not cross each of the seven bridges exactly once? Could you visit each piece of land exactly once? [To the bridges](?mode=wege&wa=euler&wg=bruecken&_hide=1)

<details><summary>Solution</summary>

The degrees are **5, 3, 3, 3**, so four are odd. At most two are allowed. A Hamiltonian path does exist, for example **A, B, D, C**.

</details>

**Advanced level**

**8. Depth-first search.** Run depth-first search from A in the network. Give the order, the stack when E is discovered and the path to H. When does the search go back for the first time? [To the network](?mode=suche&sa=tiefe&sg=netz&_hide=1)

<details><summary>Solution</summary>

Order **A, B, D, C, F, G, E, H**. Stack at E: **A, B, D, C, F, G, E**. It first goes back **from E**, because E has no free neighbours. The path to H is A–B–D–C–F–G–H with **6 edges**.

</details>

**9. Maze.** Search from A with depth-first search. In which order are the nodes discovered? How long is the path to E? Compare with breadth-first search. [To the maze](?mode=suche&sa=tiefe&sg=labyrinth&_hide=1)

<details><summary>Solution</summary>

Order **A, B, C, D, G, H, F, E**. The depth-first path to E is A–B–F–E with **3 edges**. Breadth-first search takes **A–E** directly with 1 edge.

</details>

**10. Kruskal.** Find the minimum spanning tree in network no. 2 with Kruskal. Name the sum and the first skipped edge. [To the network](?mode=spannbaum&pa=kruskal&pz=2&_hide=1)

<details><summary>Solution</summary>

Chosen: **F–G (2), A–D (6), C–D (7), E–G (8), A–B (9), D–G (10), G–H (16)**, sum **58**. The first skipped edge is **D–E (11)**, because D and E are already connected through G.

</details>

**11. Prim.** Find the order of the edges with Prim from A in network no. 3. Why does F–G (11) come before E–G (6)? [To the network](?mode=spannbaum&pa=prim&pz=3&_hide=1)

<details><summary>Solution</summary>

**A–C (3), C–F (9), D–F (2), F–G (11), E–G (6), B–E (4), G–H (14)**, sum **49**. E–G only becomes possible once G or E belongs to the tree. When F–G is chosen, neither E nor G belongs to it. Kruskal takes E–G earlier but gets the same tree.

</details>

**12. Transfer: memory.** A network has 10 000 people. Each has 100 friends. How many cells does the matrix have, how many entries the list? Which form do you choose?

<details><summary>Solution</summary>

Matrix: 10 000 · 10 000 = **100 000 000** cells. Edges: 10 000 · 100 : 2 = 500 000. List: 2 · 500 000 = **1 000 000** entries. The **list** is a hundred times smaller.

</details>

**13. Transfer: without a drawing.** Five places P, Q, R, S, T with possible cables and costs: P–Q 4, P–R 2, Q–R 1, Q–S 7, R–S 8, R–T 9, S–T 3. Find a minimum spanning tree.

<details><summary>Solution</summary>

Kruskal: Q–R (1), P–R (2), S–T (3), P–Q (4) is skipped (cycle), Q–S (7). Four edges are n − 1. Sum **13**. All weights are different, so this is the only such tree.

</details>

**14. Programming.** Write a function that counts from a matrix how many nodes have an odd degree. Decide for the house and the bridges whether there is an Euler path. Both graphs are connected. For comparison: [House](?mode=wege&wa=euler&wg=haus&_hide=1) and [bridges](?mode=wege&wa=euler&wg=bruecken&_hide=1)

<details><summary>Solution</summary>

For the bridges a cell holds the **number of bridges** between two pieces of land. That is why the row is added up, not counted.

```
def odd_nodes(M):
    u = 0
    for row in M:
        g = 0
        for value in row:
            g = g + value
        if g % 2 == 1:
            u = u + 1
    return u

house = [[0, 1, 1, 1, 0], [1, 0, 1, 1, 0], [1, 1, 0, 1, 1], [1, 1, 1, 0, 1], [0, 0, 1, 1, 0]]
bridges = [[0, 2, 2, 1], [2, 0, 0, 1], [2, 0, 0, 1], [1, 1, 1, 0]]
for M in [house, bridges]:
    u = odd_nodes(M)
    if u <= 2:
        print(u, "Euler path")
    else:
        print(u, "no Euler path")
```

Output: **2 Euler path** and **4 no Euler path**.

</details>

## Unplugged: wool threads in the classroom

**Stretch a network:** Eight children are the nodes A to H. Wool threads are the edges. Each child says its degree. Compare the sum with the number of threads.

**Breadth-first search:** Child A passes a card to all neighbours. Then the neighbours pass it on, round by round. The round shows the distance.

**Depth-first search:** A child walks along the threads and unrolls a second string. At a dead end it rolls back.

**Spanning tree:** Cards show costs. Lay down the cheapest cards until all places are connected. Take a card away again if it closes a cycle.

## Limits of the model

The graphs are small. Real social networks or road networks have millions of nodes. The matrix would be far too large for them. The position of the nodes in the drawing means nothing. Shortest paths with weights are not covered here. The alphabetical order is an agreement so that solutions are unique. With another order the search finds other orders that are just as right.

## For teachers

**Use:** Intended for grades 8 to 13. In grade 8, “Modelling” and “Euler and Hamilton” are enough. “Modelling” and “Matrix and list” suit the introduction. “Searching” and “Spanning tree” suit working it out, “Euler and Hamilton” suit argumentation. **Sequence:** First everyday examples (task 6). Then technical terms and ways of storing (2 to 5, 12). After that the searches (1, 8, 9), spanning trees (10, 11, 13) and finally Euler paths (7, 14).

**Differentiation:** Learners with little prior knowledge stretch networks with wool and use the view “Modelling”. Fast groups explain why a tree has n − 1 edges, or program the check whether a graph is connected.

**Notes:** Have students predict before every tap. The table of misconceptions is worth a short discussion. Keep “fewest edges” (breadth-first search) and “shortest distance” (weights) apart. Say clearly that the degree rule for Euler paths also requires the graph to be connected.

**Key sentence:** A queue searches in breadth, a stack in depth. An Euler path needs at most two odd degrees.
