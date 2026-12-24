## What is it about?

A **polyhedron** is a solid bounded only by flat polygons. A **platonic solid** is a particularly regular polyhedron. It meets three conditions **at the same time**:

- It is **convex**: no dents and no hole. The segment between two points of the solid stays inside it.
- All faces are **congruent regular polygons** (for example equal equilateral triangles).
- The **same number** of faces meets at **every vertex**.

There are exactly five such solids:

| Solid | Faces | Vertices | Edges | at every vertex |
| --- | --- | --- | --- | --- |
| Tetrahedron | 4 triangles | 4 | 6 | 3 triangles |
| Cube (hexahedron) | 6 squares | 8 | 12 | 3 squares |
| Octahedron | 8 triangles | 6 | 12 | 4 triangles |
| Dodecahedron | 12 pentagons | 20 | 30 | 3 pentagons |
| Icosahedron | 20 triangles | 12 | 30 | 5 triangles |

### Why no condition may be dropped

- Without “the same number at every vertex”: two tetrahedra glued together form a **double pyramid** of six equilateral triangles. At two vertices 3 faces meet, at three vertices 4. It is not platonic.
- Without “convex”: push one tip of an icosahedron inwards. There are still 20 equilateral triangles and 5 faces at every vertex. Yet the solid is not platonic.

### Why there are at most five

At least three faces must meet at a vertex. Laid flat side by side, a **gap** has to remain so that they can be folded up into a corner. So the **angle sum** at the vertex must be less than $360^\circ$.

| Polygon (interior angle) | possible number | angle sum | solid |
| --- | --- | --- | --- |
| Triangle ($60^\circ$) | 3, 4, 5 | $180^\circ$, $240^\circ$, $300^\circ$ | tetrahedron, octahedron, icosahedron |
| Square ($90^\circ$) | 3 | $270^\circ$ | cube |
| Pentagon ($108^\circ$) | 3 | $324^\circ$ | dodecahedron |
| Hexagon ($120^\circ$) | none | $3 \cdot 120^\circ = 360^\circ$ | – |

So **at most** five are possible. That all five really exist is shown by the solids themselves: they can be built and their vertices can be written down.

## Nets

A **net** consists of all faces of a solid, joined along edges and lying in a plane. When folded, no face may lie twice. Tetrahedron: 2 different nets. Cube and octahedron: 11 each. Dodecahedron and icosahedron: 43,380 each (value from the literature). Two nets count as equal if one can be laid on the other by turning or flipping it.

## Euler’s polyhedron formula

For convex polyhedra with $v$ vertices, $e$ edges and $f$ faces:

$$v - e + f = 2$$

More generally it holds for all polyhedra **without a hole** whose surface could be inflated into a sphere, even with a dent. For the **frame with a hole** you get $16 - 32 + 16 = 0$. Every face must itself be a polygon without a hole.

The classic **football solid** consists of 12 pentagons and 20 hexagons. It has 60 vertices, 90 edges and 32 faces: $60 - 90 + 32 = 2$. It is not platonic but an **archimedean** solid because it has two kinds of faces.

## Dual solids

Join the centres of neighbouring faces and a new solid appears inside, the **dual**. It has as many vertices as the original has faces, and the number of edges stays the same.

- Cube and octahedron are dual to each other.
- Dodecahedron and icosahedron are dual to each other.
- The tetrahedron is its own dual.

The face centres give the dual up to size. Enlarge it until the edges cross at their midpoints, and two tetrahedra for example form a star-shaped solid.

## Measures

With edge length $a$:

| Solid | Surface area | Volume | Dihedral angle |
| --- | --- | --- | --- |
| Tetrahedron | $\sqrt{3}\,a^2 \approx 1.73\,a^2$ | $\frac{\sqrt 2}{12}a^3 \approx 0.118\,a^3$ | $70.53^\circ$ |
| Cube | $6\,a^2$ | $a^3$ | $90.00^\circ$ |
| Octahedron | $2\sqrt{3}\,a^2 \approx 3.46\,a^2$ | $\frac{\sqrt 2}{3}a^3 \approx 0.471\,a^3$ | $109.47^\circ$ |
| Dodecahedron | $3\sqrt{25+10\sqrt5}\,a^2 \approx 20.65\,a^2$ | $\frac{15+7\sqrt5}{4}a^3 \approx 7.663\,a^3$ | $116.57^\circ$ |
| Icosahedron | $5\sqrt3\,a^2 \approx 8.66\,a^2$ | $\frac{5(3+\sqrt5)}{12}a^3 \approx 2.182\,a^3$ | $138.19^\circ$ |

The **circumsphere** passes through all vertices, the **insphere** touches all faces from inside. At equal volume the icosahedron needs the least surface among the five. A sphere needs even less.

## History, nature and technology

The Greek philosopher **Plato** assigned four of these solids to the elements fire, earth, air and water, and the dodecahedron to the universe as a whole. **Euclid** describes all five in his “Elements”.

In nature the shapes occur only **approximately**:

- Table salt and pyrite often grow as cubes, fluorite can be split into octahedra.
- Pyrite also forms crystals with 12 pentagons. These pentagons are **not regular**, so it is not a platonic dodecahedron.
- Many virus shells have the symmetry of an icosahedron but are not perfect icosahedra.
- In the methane molecule CH₄ the four hydrogen atoms sit at the corners of a tetrahedron. The bond angle is about $109.47^\circ$.
- Dice with 4, 6, 8, 12 or 20 faces are fair because all faces are equivalent.

Related: [Nets and surface areas of solids](../nets-of-solids/), [Prism and cylinder](../prism-and-cylinder/), [Pyramid, cone and sphere](../pyramid-cone-sphere/), and in chemistry [Crystals](../../../chemistry/substances-and-particles/crystals/) and [Molecular geometry](../../../chemistry/atoms-and-bonding/molecular-geometry/).

## Try it out

- [Count the edges of the cube](?mode=koerper&so=hexa&mk=k&zn=30): how many are there?
- [Counterexample double pyramid](?mode=koerper&so=doppel): count the triangles at each vertex.
- [Counterexample dent](?mode=koerper&so=delle): which condition is violated?
- [Three hexagons](?mode=fuenf&vp=6&vq=3&fu=0): why is no corner formed?
- [Five triangles to a corner](?mode=fuenf&vp=3&vq=5&fu=100): which solid starts like this?
- [Fold a cube net](?mode=netz&nt=hexa&nr=1&fa=0): predict which faces end up opposite.
- [Dodecahedron net](?mode=netz&nt=dodeka&nr=1&fa=0): two flowers of pentagons.
- [Frame with a hole](?mode=euler&ek=rahmen): what is v − e + f?
- [Football solid](?mode=euler&ek=fussball&zw=k): count the edges.
- [Two tetrahedra](?mode=dual&dk=tetra&dt=100): what does the shape look like?
- [Same volume](?mode=masse&mm=ikosa&a=4&gl=volumen): which solid has the least surface?
- [Methane](?mode=natur&nx=methan): where are the corners of the tetrahedron?

## Tasks

**1. Counting.** How many edges does the dodecahedron have? [Load task](?mode=koerper&so=dodeka&mk=keine&_hide=1)

<details><summary>Show solution</summary>

12 pentagons have $12 \cdot 5 = 60$ sides in total. Each edge belongs to two faces, so there are 30 edges.

</details>

**2. Angle sum.** Three regular pentagons meet at a point. What is the sum of the angles and how large is the gap? [Load task](?mode=fuenf&vp=5&vq=3&fu=0&_hide=1)

<details><summary>Show solution</summary>

One interior angle is $108^\circ$, together $324^\circ$. The gap is $36^\circ$, so a corner can be formed.

</details>

**3. Polyhedron formula.** A solid has 12 vertices and 8 faces. How many edges does it have? Which solid could it be? [Load task](?mode=euler&ek=prisma&en=6&_hide=1)

<details><summary>Show solution</summary>

$e = v + f - 2 = 12 + 8 - 2 = 18$. This fits the prism with a hexagonal base.

</details>

**4. Net.** Can six squares in a row be folded into a cube? [Load task](?mode=netz&nt=hexa&nr=1&fa=0&_hide=1)

<details><summary>Show solution</summary>

No: after four squares the ring of the cube is already closed, so the last two lie twice. Top and bottom stay open.

</details>

**5. Duality.** Which solid do you get when you join the face centres of an icosahedron? [Load task](?mode=dual&dk=ikosa&dt=0&_hide=1)

<details><summary>Show solution</summary>

A dodecahedron: it has as many vertices (20) as the icosahedron has faces.

</details>

**6. Surface area.** Calculate the surface area of an octahedron with $a = 5$ cm. [Load task](?mode=masse&mm=okta&a=5&gl=kante&_hide=1)

<details><summary>Show solution</summary>

$A = 2\sqrt3 \cdot 5^2 \approx 86.6\ \text{cm}^2$.

</details>

**7. Football.** From 12 pentagons and 20 hexagons find the number of vertices (3 faces at each vertex). [Load task](?mode=euler&ek=fussball&_hide=1)

<details><summary>Show solution</summary>

$12 \cdot 5 + 20 \cdot 6 = 180$ face corners. Three meet at each vertex: $180 : 3 = 60$.

</details>

**8. Practice.** The “Practice” view has many more tasks on two levels. [Load task](?mode=ueben&qn=1&_hide=1)

<details><summary>Show solution</summary>

The solution appears in the simulation after checking.

</details>

## Ideas for the classroom

- Build the solids from card or straws and write vertices, edges and faces into a table. Use it to guess the polyhedron formula.
- Let students lay regular paper polygons around a point and fold them up: for which numbers does it work?
- Look for cube nets on squared paper, cut them out and fold them. Who finds all 11?
- Discuss the dented counterexample: why does the definition say “convex”?
- Build the dual of a cube with modelling clay and toothpicks.
- Examine dice with 4 to 20 faces: are they all fair? Why is the 10-sided die not platonic?

## Models and limits

The simulation shows ideal solids from exact coordinates. Real objects differ. For the dodecahedron and icosahedron the “Nets” view shows only a few of the many nets. The simulation only argues that there are at most five platonic solids; it does not prove Euler’s polyhedron formula.
