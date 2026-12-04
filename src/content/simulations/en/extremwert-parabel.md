## What is it about?

In an **optimisation problem** you look for the largest (or smallest) value of a quantity. Example: with $40\,\text{m}$ of fence a rectangular enclosure is built against a wall, so the fence forms three sides.

- **What is maximised:** $A = x \cdot y$.
- **What is fixed (constraint):** $2x + y = 40$, so $y = 40 - 2x$.
- **Objective function:** $A(x) = x\,(40 - 2x) = -2x^2 + 40x$ with domain $0 < x < 20$.

Its graph is a parabola opening downwards, so its **vertex** is the highest point. Completing the square gives

$$
A(x) = -2\,(x^2 - 20x + 10^2 - 10^2) = -2\,(x - 10)^2 + 200 .
$$

The vertex $S(10 \mid 200)$ tells us: width $10\,\text{m}$, length $20\,\text{m}$, largest area $200\,\text{m}^2$. The zeros $0$ and $20$ are the ends of the domain, and the vertex lies exactly halfway between them.

The simulation also contains a free-standing enclosure (best shape: a square), a rectangle cut from a triangular board (corner at the midpoint of the hypotenuse), a ticket price with revenue $E(x) = (8 + x)(300 - 20x)$, and a gutter bent from a metal strip.

## Try it

1. Drag the handle of the enclosure or the point on the graph. [Load example](?sit=wall&L=40&x=4)
2. Switch the card to **Table of values**. For which value in the table is the area largest? What do you notice about the values on either side? [Load example](?sit=wall&L=40&x=6&card=table)
3. Click **Find the maximum**: first trial and error, then completing the square.
4. Without a wall the best enclosure is a square. [Load example](?sit=free&L=40&x=4)
5. Rectangle in a triangle: drag the corner on the hypotenuse. Compare the largest rectangle with the area of the triangle. [Load example](?sit=tri&a=80&b=60&xt=16)
6. Ticket price: is a price rise worthwhile? Also try the second example, in which a price cut is better. [Price rise](?sit=price&p=8&n=300&k=20&xp=0) · [Price cut](?sit=price&p=12&n=200&k=25&xp=0)
7. Gutter: compare it with the enclosure against a wall. Why is the calculation the same? [Load example](?sit=gutter&s=30&xg=3)

## Tasks

### Task 1: Enclosure against a wall

With $60\,\text{m}$ of fence an enclosure is built against a wall. Find the largest area. [Load task](?sit=wall&L=60&x=5&sol=0&_hide=1)

<details>
<summary>Show solution</summary>

$A(x) = x\,(60 - 2x) = -2\,(x - 15)^2 + 450$: width $15\,\text{m}$, length $30\,\text{m}$, $A_{\max} = 450\,\text{m}^2$. [Show in the simulation](?sit=wall&L=60&x=15)

</details>

### Task 2: Square or not?

A rectangular flower bed has a perimeter of $28\,\text{m}$. Show by completing the square that a square gives the largest area.

<details>
<summary>Show solution</summary>

$y = 14 - x$, $A(x) = x\,(14 - x) = -(x - 7)^2 + 49$: a square with side $7\,\text{m}$ and $49\,\text{m}^2$. [Show in the simulation](?sit=free&L=28&x=7)

</details>

### Task 3: Rectangle in a triangle

A right-angled triangular board has legs $a = 100\,\text{cm}$ and $b = 40\,\text{cm}$. A rectangle is cut out with one corner on the hypotenuse. How large can it be? [Load task](?sit=tri&a=100&b=40&xt=20&sol=0&_hide=1)

<details>
<summary>Show solution</summary>

Intercept theorem: $h = 40 - 0.4x$. $A(x) = x\,(40 - 0.4x) = -0.4\,(x - 50)^2 + 1000$: $x = 50\,\text{cm}$, $h = 20\,\text{cm}$, $A_{\max} = 1000\,\text{cm}^2$ – half of the triangle ($2000\,\text{cm}^2$). [Show in the simulation](?sit=tri&a=100&b=40&xt=50)

</details>

### Task 4: Admission price

A swimming pool charges €4 and has 600 guests a day. Every €1 more costs 50 guests. Which price gives the largest revenue? [Load task](?sit=price&p=4&n=600&k=50&xp=0&sol=0&_hide=1)

<details>
<summary>Show solution</summary>

$E(x) = (4 + x)(600 - 50x) = -50\,(x - 4)^2 + 3200$: price €8, 400 guests, revenue €3200. [Show in the simulation](?sit=price&p=4&n=600&k=50&xp=4)

</details>

### Task 5: Rain gutter

A gutter is bent from a $24\,\text{cm}$ wide strip. How high should the sides be?

<details>
<summary>Show solution</summary>

$A(x) = x\,(24 - 2x) = -2\,(x - 6)^2 + 72$: sides $6\,\text{cm}$, cross-section $72\,\text{cm}^2$. [Show in the simulation](?sit=gutter&s=24&xg=6)

</details>

### Task 6: Give reasons

Explain without calculating: in each of the tasks the maximum lies exactly in the middle of the domain.

<details>
<summary>Show solution</summary>

In each case the objective function is a product of two linear factors. At the ends of the domain one of the factors becomes zero (side $0$, price $0$ or no visitors). These ends are therefore the two zeros of the parabola. Because of its symmetry, the vertex of a parabola lies exactly halfway between its zeros.

</details>

## Ideas for the classroom

- **Use:** around grade 9, quadratic functions, applications and modelling. No derivatives are needed; the simulation is suitable for an introduction (trying out, table of values) and for practice (working).
- **Structure of a solution:** main condition, constraint, objective function, domain, find the vertex, interpret the result in context. The card on the right shows exactly these steps.
- **Operation:** the value $x$ can be changed with the handle in the scene, the point on the graph and the slider. Values outside the domain are clamped to its boundary. With `sol=0` and **Share → Hide results (for exercises)** the vertex and the working are hidden; “Find the maximum” shows them.
- **Common stumbling blocks:**
  - “The vertex is already the result.” – Usually the question asks for the dimensions (width, length, price) and the largest value with its unit.
  - “The square is always best.” – Only for a fixed perimeter without a wall. Against a wall, the best enclosure is twice as long as it is wide.
  - Sign errors when factoring out a negative factor: $-2x^2 + 40x = -2\,(x^2 - 20x)$, not $-2\,(x^2 + 20x)$.
  - The domain is forgotten. It decides which part of the parabola belongs to the task at all.
- **Model:** for the admission price, the linear drop in the number of visitors is a modelling assumption. The simulation also allows fractional numbers of visitors; in class this can be discussed as a limit of the model.
