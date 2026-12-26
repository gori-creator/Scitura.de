## What is it about?

A segment is split into two parts, a larger part $a$ (the **major**) and a smaller part $b$ (the **minor**). In the **golden section** the larger part relates to the smaller one **exactly** as the whole segment relates to the larger part:

$$\frac{a}{b} = \frac{a+b}{a} = \varphi$$

The number $\varphi$ (read “phi”) is called the **golden ratio**. It is about $1.618$. The division point then lies at about $61.8\,\%$ of the segment, and the smaller part is about $38.2\,\%$ long.

### Computing φ

Set $b = 1$ and $a = x$. The condition becomes the equation

$$\frac{x}{1} = \frac{x+1}{x} \quad\Longrightarrow\quad x^2 = x + 1 \quad\Longrightarrow\quad x^2 - x - 1 = 0$$

The quadratic formula gives $x = \frac{1 \pm \sqrt{5}}{2}$. Only the positive solution is a length:

$$\varphi = \frac{1 + \sqrt{5}}{2} \approx 1.618034$$

Two special properties follow: $\varphi^2 = \varphi + 1$ (so $\varphi^2 \approx 2.618034$) and $\frac{1}{\varphi} = \varphi - 1 \approx 0.618034$. The number $\varphi$ is **irrational**: it cannot be written as a fraction.

### φ or 1 : φ?

Both numbers appear, so look carefully:

- $\varphi \approx 1.618$ is “larger : smaller” and “whole : larger”.
- $\frac{1}{\varphi} \approx 0.618$ is “larger : whole” and “smaller : larger”.

So the larger part is the whole **times 0.618**, and the whole is the larger part **times 1.618**.

## Construction with compasses and ruler

**Inner division** (the segment $\overline{AB}$ is divided):

1. Draw the segment $\overline{AB}$.
2. Draw the perpendicular at $B$ and mark $\overline{BC} = \tfrac12\,\overline{AB}$.
3. Join $A$ and $C$.
4. The circle about $C$ through $B$ cuts $\overline{AC}$ at $D$.
5. The circle about $A$ through $D$ cuts $\overline{AB}$ at $T$. Then $T$ divides the segment in the golden ratio.

Check with Pythagoras for $\overline{AB} = 1$: $\overline{AC} = \sqrt{1 + \tfrac14} = \tfrac{\sqrt5}{2}$, hence $\overline{AT} = \overline{AD} = \tfrac{\sqrt5}{2} - \tfrac12 = \tfrac{1}{\varphi}$.

**Outer division** (the segment is extended until it is the larger part): find the midpoint $M$ of $\overline{AB}$, mark $\overline{BC} = \overline{AB}$ perpendicular at $B$ and draw the circle about $M$ through $C$. It cuts the extension at $E$. Then $\overline{AE} : \overline{AB} = \varphi$.

## Golden rectangle and spiral

A rectangle with sides in the ratio $\varphi : 1$ is a **golden rectangle**. Cut off the largest possible square and a smaller golden rectangle remains. This goes on forever. For a rectangle with a rational aspect ratio (for example $3 : 2$) nothing is left eventually.

**A4 paper is not a golden rectangle.** Its sides have the ratio $297 : 210 \approx 1.414$, about $\sqrt2$. That has another advantage: halving the sheet gives almost the same shape again.

A quarter circle in each cut-off square gives a spiral. It is only an **approximation**: the true **golden spiral** is a logarithmic spiral that changes by the factor $\varphi$ every quarter turn, that is by $\varphi^4 \approx 6.85$ per full turn. The nautilus shell is also a logarithmic spiral, but grows much more slowly (about 3 per turn, literature value). So it is usually **not** a golden spiral.

## Pentagon and pentagram

In a regular pentagon **diagonal : side = φ**. The diagonals form a star (pentagram). Each diagonal is divided in the golden ratio by the others, and a smaller pentagon appears in the middle. The pentagon’s interior angles are $108^\circ$, the star tips $36^\circ$. A **golden triangle** has angles $36^\circ, 72^\circ, 72^\circ$: leg : base $= \varphi$. Bisecting a base angle gives a smaller golden triangle.

## Fibonacci numbers

The sequence $1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, \dots$ arises by adding the last two numbers. The ratios of successive numbers approach $\varphi$, alternately from below and above: $\tfrac{8}{5} = 1.6$, $\tfrac{13}{8} = 1.625$, $\tfrac{21}{13} \approx 1.6154$, $\tfrac{89}{55} \approx 1.6182$. This also works with other starting numbers, e.g. $1, 3, 4, 7, 11, \dots$ (Lucas numbers). A continued fraction of ones gives exactly these ratios.

$$\varphi = 1 + \cfrac{1}{1 + \cfrac{1}{1 + \cfrac{1}{1 + \dots}}}$$

## Phyllotaxis

Dividing the full angle in the golden ratio gives the **golden angle** $360^\circ \cdot \left(1 - \tfrac{1}{\varphi}\right) \approx 137.5^\circ$. Placing each new leaf or seed this angle further on spreads them very evenly. In many flower heads you see spirals whose number is **often but not always** a Fibonacci number. The model in the simulation is simplified: real plants grow less regularly.

## Myths and measurements

People often claim that the golden ratio is found in temples, paintings and the human body and that it is the “most beautiful” ratio. Much of this is **disputed or unproven**. Measure yourself:

- A bank card has $85.60 : 53.98 \approx 1.586$. That is close to $\varphi$ (about $2\,\%$ off), but not equal.
- A $16 : 9 \approx 1.778$ television differs by about $10\,\%$.
- For the Parthenon the result depends on where you measure. The floor plan and the front up to the cornice are about $9 : 4$ (literature values).
- For the Great Pyramid the ratio slant height : half base is very close to $\varphi$. That this was planned is not proven.

A ratio of “about 1.6” does not prove intention. Measuring errors easily turn 1.55 into 1.65.

## Try it out

- [Golden division](?mode=teilen&sl=10&t=0.618): Drag the point. When are both bars equally long?
- [Halving is not golden](?mode=teilen&sl=10&t=0.5): What are the two ratios in the middle?
- [Derivation](?mode=zahl&hs=1): Go through the six steps.
- [Inner division](?mode=bau&kv=innen&st=1&ab=10): Draw the five steps in your notebook.
- [Golden spiral](?mode=rechteck&rv=gold&de=8&sp=beide): Compare quarter circles and the logarithmic spiral.
- [A4 paper](?mode=rechteck&rv=a4&de=6&sp=keine): What is left after each cut?
- [Star in a star](?mode=fuenfeck&fm=stern&se=8&lv=4): How often does the pattern repeat?
- [Other starting numbers](?mode=fibo&fa=quotient&nn=12&a1=1&a2=3): Does the limit change?
- [Golden angle](?mode=blatt&w=137.5&cnt=200&bl=kerne&ar=1): Change the angle to 137.0° and 138.0°.
- [Beauty experiment](?mode=messen&ob=wahl&rw=0): Choose a rectangle and compare in class.

## Exercises

**1. Compute lengths.** A segment of $20\,\text{cm}$ is divided in the golden ratio. How long are the two parts? [Load the task](?mode=teilen&sl=20&t=0.5&_hide=1)

<details><summary>Show solution</summary>

$a = 20\,\text{cm} : \varphi \approx 12.36\,\text{cm}$, $b = 20\,\text{cm} - a \approx 7.64\,\text{cm}$.

</details>

**2. Check the equation.** Show that $\varphi = \tfrac{1+\sqrt5}{2}$ satisfies $x^2 = x + 1$.

<details><summary>Show solution</summary>

$\varphi^2 = \tfrac{1 + 2\sqrt5 + 5}{4} = \tfrac{6 + 2\sqrt5}{4} = \tfrac{3 + \sqrt5}{2}$ and $\varphi + 1 = \tfrac{1 + \sqrt5}{2} + 1 = \tfrac{3 + \sqrt5}{2}$. Both are equal.

</details>

**3. Construction.** Construct the division point for $\overline{AB} = 8\,\text{cm}$ with the inner construction and compute $\overline{AC}$. [Load the task](?mode=bau&kv=innen&st=3&ab=8&_hide=1)

<details><summary>Show solution</summary>

$\overline{BC} = 4\,\text{cm}$, $\overline{AC} = \sqrt{8^2 + 4^2}\,\text{cm} = \sqrt{80}\,\text{cm} \approx 8.94\,\text{cm}$. The larger part is $\overline{AT} = \overline{AC} - 4\,\text{cm} \approx 4.94\,\text{cm}$.

</details>

**4. Rectangle.** A golden rectangle has a short side of $8\,\text{cm}$. How long is the long side?

<details><summary>Show solution</summary>

$8\,\text{cm} \cdot \varphi \approx 12.94\,\text{cm}$.

</details>

**5. Pentagon.** A regular pentagon has side $6\,\text{cm}$. How long is a diagonal? [Load the task](?mode=fuenfeck&fm=diagonale&se=6&_hide=1)

<details><summary>Show solution</summary>

$d = 6\,\text{cm} \cdot \varphi \approx 9.71\,\text{cm}$.

</details>

**6. Fibonacci.** Compute the next three numbers after $21$ and the ratio of the last two. [Load the task](?mode=fibo&fa=quotient&nn=8&a1=1&a2=1&_hide=1)

<details><summary>Show solution</summary>

$34, 55, 89$ and $\tfrac{89}{55} \approx 1.6182$.

</details>

**7. Measure.** Measure a book, a poster or a window pane and compute “long : short side”. How far is it from $\varphi$? [Open your own measurement](?mode=messen&ob=eigen&l1=30&l2=20&err=1)

<details><summary>Show solution</summary>

There is no fixed answer. Example: $30 : 20 = 1.5$, about $7\,\%$ less than $\varphi$. With a measuring error of $1\,\%$ per length the ratio lies between about $1.47$ and $1.53$.

</details>

**8. Angle.** How large is the golden angle? Why are there only four rays at $90^\circ$? [Load the task](?mode=blatt&w=90&cnt=120&bl=kerne&ar=0&_hide=1)

<details><summary>Show solution</summary>

$360^\circ \cdot (1 - 1 : \varphi) \approx 137.5^\circ$. At $90^\circ = \tfrac14$ of a turn every fourth seed points in the same direction again.

</details>

## For teachers

- **Starting point:** Let students guess which rectangle is “the most beautiful” first, then calculate the ratios.
- **Common misconceptions:** halving is the golden section; A4 is a golden rectangle; the quarter-circle spiral is the golden spiral and is found in the nautilus; great buildings always follow $\varphi$; sunflowers always show Fibonacci numbers.
- **Links:** quadratic equations, Pythagoras, similarity, sequences. The solutions show that $\varphi$ is irrational (compare the continued fraction).
- **Unplugged:** construct in the notebook with compasses and ruler; measure everyday objects and discuss errors.
