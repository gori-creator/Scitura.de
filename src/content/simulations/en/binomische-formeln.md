## What is it about?

The three **binomial formulas** are shortcuts for expanding brackets:

$$
\begin{aligned}
(a + b)^2 &= a^2 + 2ab + b^2 \\
(a - b)^2 &= a^2 - 2ab + b^2 \\
(a + b)(a - b) &= a^2 - b^2
\end{aligned}
$$

You can see them as **areas**: a square with side length $a + b$ consists of the square $a^2$, the square $b^2$ and **two** rectangles with area $a \cdot b$. These two rectangles are exactly what is forgotten in the common mistake $(a + b)^2 = a^2 + b^2$.

The formulas hold for all numbers – the areas are only an illustration for positive lengths (with $a > b$ for the 2nd and 3rd formula).

### The multiplication grid

Where do the formulas come from? When you expand, each term of the first bracket is multiplied by each term of the second. The **grid** puts the four products in order. If both brackets are the same, the two mixed cells contain equal terms – hence $2ab$. If they differ only in sign, the mixed cells cancel out.

$$
(x + 4)(x - 4) = x^2 - 4x + 4x - 16 = x^2 - 16
$$

The grid also helps when no binomial formula fits, for example for $(2x + 1)(x + 4) = 2x^2 + 9x + 4$.

### Completing the square

The first and second formulas can also be used **backwards**. For $x^2 + 6x$, only the corner square $3^2 = 9$ is missing to the complete square $(x + 3)^2 = x^2 + 6x + 9$. You add it and subtract it again straight away:

$$
x^2 + 6x + 5 = x^2 + 6x + 9 - 9 + 5 = (x + 3)^2 - 4
$$

This gives the **vertex form** of a parabola, here with the vertex $S(-3, -4)$. In general: $x^2 + px + q = \left(x + \frac{p}{2}\right)^2 - \left(\frac{p}{2}\right)^2 + q$.

### Third power

A cube with edge $a + b$ splits into eight blocks. Blocks come in threes of the same size, because the edge $b$ can point in three directions:

$$
(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3
$$

## Try it

1. Press **Split apart** and watch which parts the large square falls into. How many rectangles $a \cdot b$ are there?
2. Choose the second formula. Why do you have to **add** $b^2$ again, even though something is being subtracted? [2nd formula](?formula=2&a=6&b=2)
3. Choose the third formula and let the strip be moved. Which rectangle appears? [3rd formula](?formula=3&a=6&b=2)
4. Change $a$ and $b$ and check the calculation with numbers under **Results**.
5. **Mental arithmetic:** how do you work out $49^2$ or $52 \cdot 48$ without a calculator? The sketch shows the parts. [49²](?mode=mental&mk=sq&n=49) · [72²](?mode=mental&mk=sq&n=72) · [52 · 48](?mode=mental&mk=prod&r=50&dd=2)
6. **Completing the square:** press “Complete”. One strip moves to the top, and only a corner square is missing. How large is it? [x² + 6x + 5](?mode=complete&pc=6&qc=5) · [x² − 4x + 1](?mode=complete&pc=-4&qc=1)
7. **Practice:** which term fits? The wrong answers are typical mistakes – after tapping, you see which one. [Practice](?mode=quiz&q=1)
8. **Grid:** go step by step. For which brackets does the term with $x$ disappear? [(x + 3)²](?mode=cross) · [(2x − 5)²](?mode=cross&k1=2&l1=-5&k2=2&l2=-5) · [(x + 4)(x − 4)](?mode=cross&l1=4&l2=-4) · [(2x + 1)(x + 4)](?mode=cross&k1=2&l1=1&l2=4)
9. **Enlarging a patio:** first estimate how many slabs are missing. Then press “Lay the slabs”. Why are two strips not enough? [6 × 6 becomes 7 × 7](?mode=patio) · [three more rows](?mode=patio&tn=8&tk=3)
10. **Puzzle:** can the pieces be put together to make a square? Change the number of tiles until it fits. [x² + 6x + 9](?mode=tiles) · [x² + 8x + 12](?mode=tiles&pp=8&pq=12) · [x² + 5x + 6](?mode=tiles&pp=5&pq=6)
11. **Cube:** take the cube apart and rotate it. Which blocks are the same size? [(3 + 2)³](?mode=cube)
12. **Exercises:** there are two levels. The sketch matches the numbers. [Basic level](?mode=train&an=1) · [advanced level](?mode=train&nv=2&an=1)

## Exercises

### Exercise 1: Clever mental arithmetic

Use a binomial formula to calculate in your head: $53^2$, $49^2$ and $21 \cdot 19$.

<details>
<summary>Show solution</summary>

- $53^2 = (50 + 3)^2 = 2500 + 300 + 9 = 2809$
- $49^2 = (50 - 1)^2 = 2500 - 100 + 1 = 2401$
- $21 \cdot 19 = (20 + 1)(20 - 1) = 400 - 1 = 399$

</details>

### Exercise 2: Expanding

Expand: $(x + 4)^2$, $(2x - 3)^2$ and $(5 + y)(5 - y)$.

<details>
<summary>Show solution</summary>

- $(x + 4)^2 = x^2 + 8x + 16$
- $(2x - 3)^2 = 4x^2 - 12x + 9$ – careful: $(2x)^2 = 4x^2$ and $2 \cdot 2x \cdot 3 = 12x$.
- $(5 + y)(5 - y) = 25 - y^2$

</details>

### Exercise 3: Find the mistake

Tom calculates $(a + b)^2 = a^2 + b^2$. Check with $a = 5$ and $b = 2$ and use the simulation to explain what Tom forgot.

<details>
<summary>Show solution</summary>

$(5 + 2)^2 = 49$, but $5^2 + 2^2 = 29$. The missing $20 = 2 \cdot 5 \cdot 2$ are the **two rectangles** $a \cdot b$. [Show in the simulation](?formula=1&a=5&b=2)

</details>

### Exercise 4: Backwards – factorising

Write as a product: $x^2 + 10x + 25$, $49 - y^2$ and $9a^2 - 12ab + 4b^2$.

<details>
<summary>Show solution</summary>

- $x^2 + 10x + 25 = (x + 5)^2$
- $49 - y^2 = (7 + y)(7 - y)$
- $9a^2 - 12ab + 4b^2 = (3a - 2b)^2$

</details>

### Exercise 5: Vertex form

Use completing the square to write $f(x) = x^2 + 8x - 3$ in vertex form and give the vertex. [Load exercise](?mode=complete&pc=8&qc=-3&numbers=0&_hide=1)

<details>
<summary>Show solution</summary>

Half of $8$ is $4$, and $4^2 = 16$:

$$
x^2 + 8x - 3 = x^2 + 8x + 16 - 16 - 3 = (x + 4)^2 - 19
$$

Vertex $S(-4, -19)$. [Show in the simulation](?mode=complete&pc=8&qc=-3)

</details>

### Exercise 6: The patio

A square patio grows by one row on each of two sides and stays square. This takes $21$ new slabs. How big was it before?

<details>
<summary>Show solution</summary>

$n \times n$ becomes $(n + 1) \times (n + 1)$. The new slabs are $(n + 1)^2 - n^2 = 2n + 1$. From $2n + 1 = 21$ we get $n = 10$. So there were $10 \times 10 = 100$ slabs before. [Show in the simulation](?mode=patio&tn=10&lg=1)

</details>

### Exercise 7: Square or not?

Which expressions are perfect squares: $x^2 + 10x + 25$, $x^2 + 8x + 12$ and $x^2 + 5x + 6.25$?

<details>
<summary>Show solution</summary>

- $x^2 + 10x + 25 = (x + 5)^2$, since $5^2 = 25$. [Show](?mode=tiles&pp=10&pq=25&jo=1)
- $x^2 + 8x + 12$ is not: it would need $4^2 = 16$, so $4$ are missing. [Show](?mode=tiles&pp=8&pq=12&jo=1)
- $x^2 + 5x + 6.25 = (x + 2.5)^2$. It cannot be laid with whole strips, but the calculation still works.

</details>

### Exercise 8: To the power of three

Work out $11^3$ with the formula for $(a + b)^3$.

<details>
<summary>Show solution</summary>

$11^3 = (10 + 1)^3 = 1000 + 3 \cdot 100 + 3 \cdot 10 + 1 = 1331$

</details>

## Ideas for the classroom

- **Use:** About grade 7/8 (terms with brackets, binomial formulas). The area model works as an introduction and as a justification of why the middle term $2ab$ appears.
- **Animation:** The button below the drawing area splits the figure apart or puts it back together. For the third formula a strip is rotated and moved – a visual justification of $a^2 - b^2$.
- **Mental arithmetic as a starter:** “Who works out $49^2$ faster – with a calculator or in their head?” The view “Mental arithmetic” then shows why the trick works.
- **Practice:** the tasks are numbered; the same number means the same task. Odd numbers ask you to multiply out, even ones to factorise. Every wrong answer stands for a typical mistake, such as a forgotten middle term or a wrong sign.
- **Grid before formula:** students who fill in a few grids first discover the three formulas themselves. Let them change the sliders, compare results and put the rule into words.
- **The patio as a real-life problem:** “6 × 6 should become 7 × 7. How many slabs do we buy?” The common answer 12 leads straight to the corner $b^2$.
- **Numbered exercises:** the same number means the same exercise, also in a shared link. A group can work on numbers 1 to 9, for example, and compare. The advanced level includes completing the square, simplifying and $(a + b)^3$.
- **Common stumbling blocks:**
  - $(a + b)^2 = a^2 + b^2$ ("the square is distributed over the terms").
  - In $(a - b)^2$ the $+b^2$ feels wrong. The simulation shows that $b^2$ is subtracted twice when the two strips are removed.
  - $(2x)^2 = 2x^2$ instead of $4x^2$.
- **Limits of the model:** Areas need positive lengths, and for the 2nd and 3rd formula also $a > b$. If $a \le b$, the simulation shows no area model for these formulas, but the calculation with numbers under **Results** is still correct, e.g. $(3 - 5)^2 = 4 = 9 - 30 + 25$. The formulas also hold for negative numbers – you can let students check this with numerical examples.
