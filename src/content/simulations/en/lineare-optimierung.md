## What is it about?

A workshop builds tables ($x$) and chairs ($y$). A table earns $30$ € profit, a chair $20$ €. Boards, working time and storage are limited. How many tables and chairs give the biggest profit? **Linear programming** answers such questions. All stories, quantities and prices in this simulation are made up.

It connects things you know: [linear inequalities](../linear-inequalities/), [linear functions](../../functions/linear-function/) and [systems of equations](../linear-systems-graphically/). Later, with derivatives, you meet [optimisation problems](../../calculus/optimisation-problems/).

### 1. From text to inequality

First decide what $x$ and $y$ stand for. Then turn every sentence into an inequality. “At most” means $\le$, “at least” means $\ge$.

| Sentence | Inequality |
| --- | --- |
| A table needs 2 boards, a chair 1. There are 16 boards. | $2x + y \le 16$ |
| A table takes 1 hour, a chair 2 hours. There are 14 hours. | $x + 2y \le 14$ |
| The store has room for 6 chairs at most. | $y \le 6$ |
| Numbers of items are never negative. | $x \ge 0$, $y \ge 0$ |

What you want to achieve is described by the **objective function**: $z = 30x + 20y$ should be as large as possible.

### 2. Half-planes and feasible polygon

Every inequality describes a **half-plane** bounded by a line. With $\le$ and $\ge$ the boundary line belongs to it. A **test point**, often the origin $(0 \mid 0)$, shows which side is meant. All points satisfying **all** constraints form the **feasible region**, here a polygon.

The **vertices** of the polygon are intersections of two boundary lines. You calculate them like a system of linear equations. Not every intersection of two lines is a vertex: it must satisfy all other constraints too.

### 3. The objective line

For a fixed value of $z$, $30x + 20y = z$ is a line, the **objective line**. All objective lines are parallel. The further you push it in the direction of the arrow, the larger $z$ becomes. Push until it **only just touches** the region: that is where the **optimum** is.

If there is an optimum and the region has at least one vertex, it is attained at **at least one vertex**. If the objective line is parallel to an edge and the optimum lies on that edge, **all** its points are optimal.

### 4. Comparing vertices

You can put every vertex into the objective function:

| Vertex | $(0 \mid 0)$ | $(8 \mid 0)$ | $(6 \mid 4)$ | $(2 \mid 6)$ | $(0 \mid 6)$ |
| --- | --- | --- | --- | --- | --- |
| $z$ | $0$ | $240$ | $260$ | $180$ | $120$ |

The best vertex is $(6 \mid 4)$ with $260$ €. As long as a table earns between $10$ € and $40$ € (chair still $20$ €), this vertex stays the best one. At the limits a whole edge is optimal.

### 5. Whole numbers

Numbers of items must be whole. At the class party the best vertex is $(4.5 \mid 6)$: half a tray of muffins too much. Rounding down to $(4 \mid 6)$ earns $72$ €, rounding up to $(5 \mid 6)$ is forbidden. The best pair of whole numbers is $(3 \mid 8)$ with $75$ €. It is **not even next to** the rounded vertex. So rounding is not enough.

### 6. Special cases and minimum

- If the constraints contradict each other, the region is **empty**.
- If the region is open, $z$ may grow without bound: **no maximum**.
- Open does not automatically mean “no optimum”: a **minimum** may still exist.
- A **redundant** constraint does not change the region.

When mixing one usually looks for the **minimum** cost. The constraints then say “at least …”, and the region is open upwards.

### Limits of the model

Linear programming assumes that everything is proportional: fixed profit per item, no discounts, no set-up times. With more than two variables you can no longer draw it; computers then use methods such as the **simplex method**. The feed mix is made up and not a recommendation for animals.

## Try it out

- [From text to inequality](?mode=text&sit=werk&p=30&q=20&st=4): Which sentence belongs to which inequality?
- [Half-planes one by one](?mode=halb&sit=werk&p=30&q=20&kn=2&px=3&py=3): Add the third constraint. What disappears?
- [Vertex as intersection](?mode=vieleck&sit=werk&p=30&q=20&ec=3): Check the calculation.
- [Objective line at the optimum](?mode=gerade&sit=werk&p=30&q=20&zl=0.8): Push further. What happens?
- [Parallel to an edge](?mode=gerade&sit=werk&p=20&q=10&zl=0.8): How many best solutions are there?
- [Comparing vertices](?mode=ecken&sit=werk&p=30&q=20&er=9): Change $p$. When does another vertex win?
- [Class party](?mode=ganz&sit=fest&p=9&q=6&gs=2): Why is rounding not enough?
- [Open but with a minimum](?mode=sonder&sf=offenmin): Compare with “No maximum”.
- [Find the mix yourself](?mode=misch&mx=6&my=4): How cheap can you get?
- [Own constraints](?mode=gerade&sit=eigen&a1=3&b1=2&c1=18&a2=1&b2=3&c2=15&p=4&q=5&zl=0.8): Invent a story for them.

## Tasks

### 1. Different profits

A table now earns $40$ € and a chair $10$ €. Which vertex is optimal? [Load task](?mode=ecken&sit=werk&p=40&q=10&_hide=1)

<details><summary>Show solution</summary>

$(8 \mid 0)$ with $z = 40 \cdot 8 = 320$ €. It pays to build only tables.

</details>

### 2. Calculate a vertex

Find the intersection of the lines $2x + y = 16$ and $x + 2y = 14$.

<details><summary>Show solution</summary>

The first equation gives $y = 16 - 2x$. Put into the second: $x + 32 - 4x = 14$, so $x = 6$ and $y = 4$.

</details>

### 3. Test point

Does $(2 \mid 5)$ satisfy all constraints of the workshop?

<details><summary>Show solution</summary>

Yes: $2 \cdot 2 + 5 = 9 \le 16$, $2 + 2 \cdot 5 = 12 \le 14$ and $5 \le 6$.

</details>

### 4. Bakery

A basket of rolls now earns $15$ € and a basket of bread $5$ €. What is special? [Load task](?mode=gerade&sit=back&p=15&q=5&zl=0.4&_hide=1)

<details><summary>Show solution</summary>

The objective line is parallel to the edge $3x + y = 24$. At $(8 \mid 0)$ and $(7 \mid 3)$ we have $z = 120$ €, and the same on the whole segment between them.

</details>

### 5. Cheapest mix

Type A costs $3$ €, type B $2$ € per kg. Which mix is cheapest? [Load task](?mode=misch&mx=6&my=4&_hide=1)

<details><summary>Show solution</summary>

$2$ kg of A and $4$ kg of B cost $3 \cdot 2 + 2 \cdot 4 = 14$ €.

</details>

### 6. Class party

The best vertex is $(4.5 \mid 6)$. Find the best pair of whole numbers. [Load task](?mode=ganz&sit=fest&p=9&q=6&_hide=1)

<details><summary>Show solution</summary>

$(3 \mid 8)$: $4 \cdot 3 + 8 = 20 \le 24$, $4 \cdot 3 + 3 \cdot 8 = 36 \le 36$, $8 \le 10$. Profit $9 \cdot 3 + 6 \cdot 8 = 75$ €.

</details>

## For teachers

**Typical misconceptions** that the simulation visibly disproves:

- “You earn most when you build as many items as possible.” The vertices show: it depends on the profits.
- “The rounded vertex is the best whole-number solution.” The class party disproves this.
- “An open region has no optimum.” When minimising there may be one.
- “There is always exactly one best solution.” With a parallel edge there are infinitely many (with numbers of items often several).

**Unplugged idea:** the class plans a small “workshop” with two products and limited material using cards or counters, first tries out solutions and then draws the polygon on squared paper. The practice view offers twelve task types at two levels with fixed task numbers that can be shared as links.
