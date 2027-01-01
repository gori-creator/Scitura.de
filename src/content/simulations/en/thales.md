## What is it about?

Draw a circle whose **diameter** is exactly the segment $\overline{AB}$ – this is the **Thales circle**. Its centre $M$ is the midpoint of $\overline{AB}$.

> **Thales's theorem:** If point $C$ lies on the Thales circle over $\overline{AB}$ (and $C \neq A, B$), then triangle $ABC$ has a **right angle** at $C$: $\gamma = 90^\circ$.

It does not matter where on the circle $C$ lies – the angle at $C$ is always $90^\circ$.

**Converse:** If triangle $ABC$ has a right angle at $C$, then $C$ lies on the Thales circle over $\overline{AB}$. If $C$ lies inside the circle, $\gamma$ is greater than $90^\circ$; if $C$ lies outside, $\gamma$ is less than $90^\circ$.

### Proof idea

The radius $\overline{MC}$ splits the triangle into two **isosceles triangles**, because $\overline{MA} = \overline{MB} = \overline{MC} = r$.

- In triangle $AMC$ the base angles are equal: both are $\alpha$.
- In triangle $MBC$ the base angles are equal: both are $\beta$.

So the angle at $C$ is made up of $\alpha$ and $\beta$: $\gamma = \alpha + \beta$. The angle sum in triangle $ABC$ gives

$$
\alpha + \beta + (\alpha + \beta) = 180^\circ \quad\Rightarrow\quad \alpha + \beta = 90^\circ \quad\Rightarrow\quad \gamma = 90^\circ.
$$

### When $\overline{AB}$ is not a diameter

Over a shorter chord $\overline{AB}$ the angle at $C$ also stays the same as long as $C$ moves along the same arc. It is always **half as big** as the angle $AMB$ at the centre (inscribed angle theorem). Thales’s theorem is the special case with $180^\circ$ at the centre: $\gamma = 180^\circ \div 2 = 90^\circ$.

## Try it

1. Drag point $C$ around the circle or press **Play**. What happens to the angle at $C$ – and to the angles at $A$ and $B$?
2. What happens when $C$ gets very close to $A$ or $B$? [Load example](?phi=170)
3. Switch on the **proof idea** and look for the equal angles. [Show proof idea](?phi=70&proof=1)
4. Switch on **Move C freely** and move $C$ into the circle or out of it. [C inside](?free=1&cx=0.8&cy=1.4) · [C outside](?free=1&cx=-1.2&cy=3.8)
5. **Proof step by step:** tap “Next” to build the proof in five steps. Drag $C$ in every step – the argument still holds. [Start the proof](?mode=proof&st=1&phi=65)
6. **Tangents to a circle:** from a point $P$ outside there are two tangents. The Thales circle over $[OP]$ gives the points of contact. [Construction](?mode=tangent&st=1)
7. **Construct a right triangle:** given the hypotenuse $c$ and a leg $a$. What happens if $a$ is longer than $c$? [c = 6 cm, a = 4 cm](?mode=construct&st=1&hc=6&ha=4)
8. **Find the centre:** a round wooden disc and a set square – where is the centre? Thales in reverse. [Try it](?mode=centre)
9. **Practice:** is the angle at $C$ acute, right or obtuse? [Start](?mode=quiz&qn=1)
10. **Shooting angle:** from where do you see the goal under the same angle? Let the ball move along the arc. [Shooting angle](?mode=goal) · [Other spots](?mode=goal&go=1) · [Exactly 90°](?mode=goal&bx=1.5&by=2)
11. **Sliding ladder:** along which line does the midpoint of the ladder move? Make a guess first. [Guess](?mode=ladder&_hide=1) · [Solution](?mode=ladder)
12. **Beam from a log:** how wide must the beam be so that as little wood as possible is wasted? [Cut a beam](?mode=beam)
13. **Solving step by step:** work it out yourself first, then compare. [Third angle](?mode=solve&sv=1) · [Length of the tangent](?mode=solve&sv=5) · [Angle over a chord](?mode=solve&sv=7)
14. **Practice: exercises** on two levels with a sketch and a worked solution. [Basic level](?mode=train&an=1) · [Advanced level](?mode=train&nv=2&an=1)

## Exercises

### Exercise 1: Calculating angles

$C$ lies on the Thales circle over $\overline{AB}$ and $\alpha = 35^\circ$. Calculate $\beta$ and the angle $\angle AMC$ at the centre.

<details>
<summary>Show solution</summary>

By Thales's theorem $\gamma = 90^\circ$, so $\beta = 180^\circ - 90^\circ - 35^\circ = 55^\circ$.

Triangle $AMC$ is isosceles with base angles $35^\circ$, so $\angle AMC = 180^\circ - 2 \cdot 35^\circ = 110^\circ$. [Show in the simulation](?phi=70&proof=1)

</details>

### Exercise 2: Constructing a right triangle

Construct a right triangle with hypotenuse $c = \overline{AB} = 6\,\text{cm}$ and leg $a = \overline{BC} = 4\,\text{cm}$. Describe your steps.

<details>
<summary>Show solution</summary>

1. Draw $\overline{AB}$ with length $6\,\text{cm}$ and construct its midpoint $M$.
2. Draw the Thales circle around $M$ with radius $3\,\text{cm}$.
3. Draw a circle around $B$ with radius $4\,\text{cm}$. An intersection with the Thales circle is $C$.

By Thales's theorem the triangle has a right angle at $C$. There are two intersections (above and below $\overline{AB}$) – the two triangles are mirror images and therefore congruent.

</details>

### Exercise 3: Inside or outside?

Use **Move C freely**: how big is $\gamma$ when $C$ lies inside the circle, and how big when $C$ lies outside? State the converse of Thales's theorem.

<details>
<summary>Show solution</summary>

Inside the circle $\gamma > 90^\circ$ (obtuse angle), outside $\gamma < 90^\circ$ (acute angle). Only on the circle is $\gamma = 90^\circ$.

Converse: *If the angle at $C$ is a right angle, then $C$ lies on the circle with diameter $\overline{AB}$.* [Show C inside](?free=1&cx=0.8&cy=1.4)

</details>

### Exercise 4: Tangents to a circle (challenge)

You are given a circle $k$ with centre $M$ and a point $P$ outside the circle. Construct the two tangents from $P$ to the circle. Hint: a tangent is perpendicular to the radius at the point of contact.

<details>
<summary>Show solution</summary>

For a point of contact $B$ we have $\angle MBP = 90^\circ$. By the converse of Thales's theorem, $B$ lies on the Thales circle over $\overline{MP}$.

Construction: find the midpoint of $\overline{MP}$ and draw the Thales circle over $\overline{MP}$ – its intersections with $k$ are the points of contact $B_1$ and $B_2$. The lines $PB_1$ and $PB_2$ are the tangents.

</details>

### Exercise 5: Ladder against a wall

A ladder $4\,\text{m}$ long leans against a wall and slowly slides down. Show that its midpoint $M$ is always $2\,\text{m}$ from the corner $E$ between wall and floor. [Load exercise](?mode=ladder&_hide=1)

<details>
<summary>Show solution</summary>

Wall and floor form a right angle at $E$. By the converse of Thales’s theorem, $E$ lies on the circle that has the ladder as its diameter. This circle has centre $M$ and radius $4 \div 2 = 2\,\text{m}$. So $\overline{ME} = 2\,\text{m}$, however the ladder stands. The midpoint moves along a quarter circle around $E$. [Show in the simulation](?mode=ladder&lf=2.5)

</details>

### Exercise 6: Cutting a beam

A beam $40\,\text{cm}$ wide is cut from a round log with a diameter of $50\,\text{cm}$. Its four edges lie exactly on the rim. How tall is it? [Load exercise](?mode=beam&_hide=1)

<details>
<summary>Show solution</summary>

The corners of the cross-section are right angles, so the diagonal is a diameter: $40^2 + h^2 = 50^2$. This gives $h^2 = 2500 - 1600 = 900$ and $h = 30\,\text{cm}$. [Show in the simulation](?mode=beam)

</details>

### Exercise 7: Same shooting angle

A ball lies $7\,\text{m}$ from the goal line and $3\,\text{m}$ beside the middle of the goal. The goal is $5\,\text{m}$ wide. From which other spots is the shooting angle just as big? [Load exercise](?mode=goal&bx=3&by=7&_hide=1)

<details>
<summary>Show solution</summary>

From all spots on the arc through the two posts and the ball, as long as they are on the pitch. There the angle is about $34.1^\circ$ everywhere. [Show in the simulation](?mode=goal&bx=3&by=7&go=1)

</details>

## Ideas for the classroom

- **Use:** Discovery lesson in about grade 7/8 (congruence and special triangles, which also covers the tangent construction from Exercise 4). Students state the conjecture themselves before you show the proof idea.
- **Animation:** With **Play**, $C$ moves steadily around the circle. This is a good way to stress that $\gamma$ stays the same while $\alpha$ and $\beta$ change.
- **Common stumbling blocks:**
  - “The right angle is at $M$.” – The right angle is always opposite the diameter, i.e. at $C$.
  - Theorem and converse are not distinguished. The **Move C freely** mode lets students experience the converse.
  - When $C$ lies below $\overline{AB}$, the angle is not recognised – the theorem holds there too.
- **Build the ladder:** a ruler with its midpoint marked slides down the corner of a cardboard box. Mark several positions of the midpoint on paper, then compare with the quarter circle.
- **Task mode:** **Share → Hide results** hides the angle size (also in the picture) and the proof idea, so students can conjecture first and check afterwards. In class you can switch the angle size in the picture on and off with **Show the angle size in the picture**.
- **Note on moving freely:** $C$ moves in steps of $0.1$. “On the Thales circle” and $\gamma = 90^\circ$ only appear when $C$ lies exactly on the circle, e.g. at $C(0|3)$, $C(1.8|2.4)$ or $C(2.4|1.8)$. Just next to it, $\gamma$ is slightly larger or smaller than $90^\circ$, e.g. $C(0.3|3)$: $\gamma \approx 89.7^\circ$.
