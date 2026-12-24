## What is it about?

Many quantities depend on **two** inputs. The height of a landscape depends on how far you have walked east and how far north. The volume of a cylinder depends on its radius and height. A **function of two variables** assigns exactly one value $z = f(x, y)$ to each pair $(x \mid y)$.

### The graph is a surface

Plot the value $f(x, y)$ upwards above each point $(x \mid y)$ of the base plane. This gives a **surface in space**.

- $f(x, y) = \tfrac12(x^2 + y^2)$ gives a bowl (**paraboloid**) with its lowest point at the origin.
- $f(x, y) = \tfrac12(x^2 - y^2)$ gives a **saddle**.
- $f(x, y) = ax + by + c$ gives a **plane**.

The axes form a right-handed system: $x$, $y$ and upwards $z$. Sometimes the $z$ axis is compressed so that the surface fits into the picture. The note below the picture says so. Angles then look distorted.

### Contour lines

A **contour line** joins all points $(x \mid y)$ with the same value $f(x, y) = c$. It lies in the $x$-$y$ plane, as on a hiking map.

- If the lines for equal height steps are **close**, the slope is **steep**.
- If they are far apart, it is gentle.
- Contour lines for different values never cross. A point has only one function value.

### Section curves and partial derivatives

If one variable is kept fixed, the surface turns into an ordinary curve. For fixed $y = y_0$ it is $x \mapsto f(x, y_0)$, for fixed $x = x_0$ it is $y \mapsto f(x_0, y)$.

The slope of the first curve is the **partial derivative with respect to $x$**, written $f_x$ or $\tfrac{\partial f}{\partial x}$. Differentiate with respect to $x$ and treat $y$ like a number. Calculate $f_y$ in the same way.

Example: $f(x, y) = x^2 y + 3y$ has $f_x = 2xy$ and $f_y = x^2 + 3$.

The rules are the same as for one variable. You can revise them in the [differentiation workshop](../differentiation-rules-workshop/) and with [graphical differentiation](../derivative-function-graphically/).

### Gradient and directional derivative

The two partial derivatives form the **gradient**:

$$\nabla f(x, y) = \begin{pmatrix} f_x(x, y) \\ f_y(x, y) \end{pmatrix}$$

The gradient is a vector **in the $x$-$y$ plane**. It does not lie on the surface.

- It points in the direction of **steepest ascent**.
- Its length $|\nabla f|$ is that largest slope.
- It is **perpendicular** to the contour line through the point, provided it is not the zero vector.

Walking in the direction of a vector $\vec u$ of length 1, the slope is the [dot product](../../vectors-and-linear-algebra/dot-and-cross-product/) $\nabla f \cdot \vec u$. It is called the **directional derivative**. Across the gradient it is $0$, against the gradient you go downhill most steeply.

### Tangent plane and linear approximation

Close to a point $P$ a smooth surface looks almost like a plane. The **tangent plane** above $(x_0 \mid y_0)$ has the equation

$$L(x, y) = f(x_0, y_0) + f_x(x_0, y_0)\,(x - x_0) + f_y(x_0, y_0)\,(y - y_0).$$

$L(x, y)$ is used as an approximation of $f(x, y)$. Halving the distance to $P$ usually reduces the error to about a quarter. Far from $P$ the approximation can be very poor. Planes in space are also treated in [lines and planes](../../vectors-and-linear-algebra/lines-and-planes-in-space/).

### Maximum, minimum, saddle point

At a maximum or minimum **inside** the region both partial derivatives are zero. This condition is necessary but not sufficient: the point can also be a **saddle point**. To decide, compute from the second derivatives

$$D = f_{xx} \cdot f_{yy} - f_{xy}^2.$$

| Case | Result |
| --- | --- |
| $D > 0$ and $f_{xx} > 0$ | local minimum |
| $D > 0$ and $f_{xx} < 0$ | local maximum |
| $D < 0$ | saddle point |
| $D = 0$ | inconclusive |

For $D = 0$ you have to check differently. $x^4 + y^4$ has a minimum at the origin, whereas $x^3 + y^3$ has no extremum. The simulation shows the **monkey saddle** $\tfrac14(x^3 - 3xy^2)$ with three valleys.

**Local** means largest or smallest in a small neighbourhood. **Global** means on the whole region. On a closed region the largest value can also lie on the **boundary**. The necessary condition does not help there; check the boundary separately.

### Extrema with a constraint

Often only points that satisfy a condition $g(x, y) = c$ are allowed. At school you solve the condition for one variable and substitute. This leaves a function of one variable, as in [optimisation problems](../optimisation-problems/).

Outlook (Lagrange method): at an extremum the contour line of $f$ touches the constraint. The gradients $\nabla f$ and $\nabla g$ are parallel there, provided $\nabla g$ is not the zero vector. Conversely, not every such point is an extremum.

### Applications

- **Hiking map:** height is a function of position. The slope of a path is a directional derivative.
- **Cylinder:** $V(r, h) = \pi r^2 h$. The partial derivatives show how strongly measuring errors matter.
- **Rectangle:** for a fixed perimeter the square has the largest area.
- **Line of best fit:** find $m$ and $b$ that make the sum of squared errors as small as possible. This is a minimum with two variables.

How slopes describe a whole field of directions is shown by the [direction field](../direction-field-differential-equations/).

### Common mistakes

- "The gradient points upwards on the surface." Wrong: it lies in the $x$-$y$ plane.
- "$f_x = 0$ and $f_y = 0$, so it is an extremum." Wrong: it can be a saddle point.
- "A minimum in the $x$ and $y$ directions, so it is a minimum." Wrong: for $\tfrac14 x^2 + xy + \tfrac14 y^2$ it goes downhill diagonally.
- "$D = 0$, so there is no extremum." Wrong: the test then says nothing.

## Try it out

- [Saddle point](?mode=flaeche&fn=sattel&x0=0&y0=0): rotate the picture. Where does it go up, where down?
- [Contour lines of the bowl](?mode=hoehen&fn=paraboloid&x0=1&y0=0.5&st=0.5&lk=26): play. How do the circles grow?
- [Two sections](?mode=schnitt&fn=sattel&x0=1&y0=0.5&cut=beide&tan=1): change $y$. Which tangent changes?
- [Steepest ascent](?mode=gradient&fn=huegel&x0=1&y0=1&wi=225): turn the walking direction. When is the slope $0$?
- [Tangent plane](?mode=tangential&fn=huegel&x0=0.5&y0=0.5&dx=0.8&dy=0.4): make the step smaller.
- [Four special points](?mode=extrema&fn=berge&ek=2): tap all four one after another.
- [False minimum](?mode=extrema&fn=schraeg): compare the four sections.
- [Monkey saddle](?mode=extrema&fn=affe): why does the test not help here?
- [Constraint](?mode=neben&nf=produkt&nc=2&nt=0.5): how does the contour line meet the straight line?
- [Line of best fit](?mode=anwendung&ap=ausgleich&am=0.5&ab=1.5): find the smallest sum of errors.
- [Practice](?mode=ueben&qn=1): twelve kinds of tasks at two levels.

## Tasks

**1. Function value.** For $f(x, y) = \tfrac12(x^2 - y^2)$ calculate the value at $(2 \mid 1)$. [Load task](?mode=flaeche&fn=sattel&x0=2&y0=1&_hide=1)

<details><summary>Show solution</summary>

$f(2, 1) = \tfrac12(4 - 1) = 1.5$.

</details>

**2. Partial derivatives.** Find $f_x$ and $f_y$ for $f(x, y) = x^2 y + 3y$.

<details><summary>Show solution</summary>

$f_x = 2xy$, because $y$ is treated like a number. And $f_y = x^2 + 3$.

</details>

**3. Gradient.** For $f(x, y) = \tfrac12(x^2 - y^2)$ find the gradient at $(2 \mid 1)$ and the largest slope. [Load task](?mode=gradient&fn=sattel&x0=2&y0=1&_hide=1)

<details><summary>Show solution</summary>

$\nabla f = (x \mid -y)$, so $(2 \mid -1)$. The largest slope is $\sqrt{2^2 + (-1)^2} = \sqrt5 \approx 2.24$.

</details>

**4. Directional derivative.** What is the slope at the same point in the direction $\vec u = (0.6 \mid 0.8)$?

<details><summary>Show solution</summary>

$\vec u$ has length 1. So $\nabla f \cdot \vec u = 2 \cdot 0.6 + (-1) \cdot 0.8 = 0.4$.

</details>

**5. Tangent plane.** For $f(x, y) = \tfrac12(x^2 + y^2)$ set up the approximation at $(1 \mid 1)$. How large is the error at $(1.2 \mid 0.9)$? [Load task](?mode=tangential&fn=paraboloid&x0=1&y0=1&dx=0.2&dy=-0.1&_hide=1)

<details><summary>Show solution</summary>

$L(x, y) = 1 + (x - 1) + (y - 1)$. So $L(1.2,\, 0.9) = 1.1$. The exact value is $\tfrac12(1.44 + 0.81) = 1.125$. The error is $0.025$.

</details>

**6. Special points.** Find all points with a horizontal tangent plane of $f(x, y) = \tfrac13 x^3 - x + \tfrac13 y^3 - y$ and their type. [Load task](?mode=extrema&fn=berge&_hide=1)

<details><summary>Show solution</summary>

$f_x = x^2 - 1$ and $f_y = y^2 - 1$ vanish for $x = \pm1$ and $y = \pm1$. We have $D = 4xy$ and $f_{xx} = 2x$. $(1 \mid 1)$ is a minimum, $(-1 \mid -1)$ a maximum. $(1 \mid -1)$ and $(-1 \mid 1)$ are saddle points.

</details>

**7. Largest product.** For which numbers with $x + y = 2$ is $x \cdot y$ largest? [Load task](?mode=neben&nf=produkt&nc=2&nt=0.2&_hide=1)

<details><summary>Show solution</summary>

With $y = 2 - x$ we get $x \cdot y = 2x - x^2$. The derivative $2 - 2x$ is zero for $x = 1$. So $x = y = 1$ with product $1$.

</details>

**8. Measuring error.** A can has $r = 3$ cm and $h = 8$ cm. By about how much does the volume grow if the radius is $0.1$ cm larger? [Load task](?mode=anwendung&ap=zylinder&zr=3&zh=8&_hide=1)

<details><summary>Show solution</summary>

$V_r = 2\pi r h = 48\pi \approx 150.8$ cm². So $V$ grows by about $150.8 \cdot 0.1 \approx 15.1$ cm³.

</details>

## For teachers

- **Start:** begin with the hiking map. Contour lines and profiles are familiar from everyday life.
- **Partial derivatives:** look at the section first, then calculate.
- **Misconceptions:** the examples "false minimum" and "monkey saddle" are suited to a discussion before calculating.
- **Differentiation:** the test with $D$ and the constraint with gradients go beyond the basic course.
