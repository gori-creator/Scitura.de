## What is it about?

Uniformly accelerated motion has ready-made formulas such as $s = \tfrac{1}{2} a t^2$. When the force keeps changing – air drag grows with speed for a skydiver, the force of a spring depends on the position – these formulas no longer work.

The **method of small steps** cuts time into short pieces $\Delta t$ and treats the acceleration as constant within each piece. Row by row this gives an approximation of the motion.

### One time step

1. Find the **force** from the current state.
2. **Acceleration** $a = F : m$.
3. **New position** $x_\text{new} = x + v \cdot \Delta t$ (with the old velocity).
4. **New velocity** $v_\text{new} = v + a \cdot \Delta t$.
5. Start again with the new values.

This is the **Euler method**. A spreadsheet turns it into one row, a program into a loop.

### Falling with air drag

In this model the drag force is $F_L = \tfrac{1}{2}\rho\, c_d A v^2 = k v^2$, so

$$a = g - \frac{k}{m}\, v^2 .$$

The body approaches the **terminal velocity**

$$v_T = \sqrt{\frac{2 m g}{\rho\, c_d A}} = \sqrt{\frac{m g}{k}}$$

and for a fall from rest the exact solution is $v(t) = v_T \tanh(g t / v_T)$.

### Model assumptions

- Air density $\rho = 1.2\,\tfrac{\text{kg}}{\text{m}^3}$, $g = 9.81\,\tfrac{\text{m}}{\text{s}^2}$.
- $c_d$ and $A$ are rounded guide values; in reality they depend on posture, speed, surface and spin.
- Lift from spin and wind are left out in the throw, so a real golf ball flies farther.
- The cooling constant of the tea ($0.2$ per minute) is an assumption.
- Table values are rounded to two decimals, and the next row uses the rounded values, so you can check every row by hand.

## Try it

- [Fall by hand, Δt = 2 s](?mode=idee&im=fall&idt=2&ik=3): work out the next row yourself before pressing “Next step”.
- [The same fall with Δt = 0.2 s](?mode=idee&im=fall&idt=0.2&ik=50)
- [Skydiver at terminal velocity](?mode=fall&fb=springer&ft=100)
- [Twice the mass](?mode=fall&fb=ball&fz=1&ft=100) and [without air](?mode=fall&fb=ball&fv=1&ft=60)
- [Euler and the step size](?mode=fehler&em=euler&edt=1) and [a calculator with only four digits](?mode=fehler&em=euler&edt=0.001&er=1)
- [Four methods on a spring](?mode=verfahren&vm=alle&vdt=0.2&vn=3)
- [Football at different angles](?mode=wurf&wo=ball&wv=25&wa=45)
- [Tea cooling](?mode=programm&pa=kuehl&pd=2&pz=30) and [capacitor discharge](?mode=programm&pa=kond&pd=2&pz=60)

The program in the view “Program” is real Python; you can type it in and run it.

## Tasks

**1. Two steps by hand.** A skydiver (80 kg, $k = 0.3\,\tfrac{\text{kg}}{\text{m}}$) jumps from rest. Do two Euler steps with $\Delta t = 2\,\text{s}$. [Load task](?mode=idee&im=fall&idt=2&ik=0&_hide=1)

<details><summary>Show solution</summary>

Start: $a = 9.81$, $v = 0$, $x = 0$. Step 1: $x = 0$, $v = 19.62\,\tfrac{\text{m}}{\text{s}}$. Then $a \approx 8.37\,\tfrac{\text{m}}{\text{s}^2}$. Step 2: $x = 39.24\,\text{m}$, $v = 36.36\,\tfrac{\text{m}}{\text{s}}$.

</details>

**2. Terminal velocity.** Find $v_T$ for $c_d = 1.0$ and $A = 0.5\,\text{m}^2$. [Load task](?mode=fall&fb=springer&ft=100&_hide=1)

<details><summary>Show solution</summary>

$k = 0.3\,\tfrac{\text{kg}}{\text{m}}$, $v_T = \sqrt{80 \cdot 9.81 : 0.3} \approx 51.1\,\tfrac{\text{m}}{\text{s}}$. At $v_T$ we have $a = 0$, so no step changes anything.

</details>

**3. Error and step size.** Compare the Euler error of $v(5\,\text{s})$ for $\Delta t = 0.5\,\text{s}$ and $0.25\,\text{s}$. [Load task](?mode=fehler&em=euler&edt=0.5&_hide=1)

<details><summary>Show solution</summary>

The exact value is about $38.045\,\tfrac{\text{m}}{\text{s}}$. The error drops from about $0.91$ to about $0.45\,\tfrac{\text{m}}{\text{s}}$ while the number of steps doubles: first order.

</details>

**4. Blowing up.** Why does the spring oscillation grow with the Euler method? [Load task](?mode=verfahren&vm=euler&vdt=0.2&vn=3&_hide=1)

<details><summary>Show solution</summary>

The position is advanced with the old velocity; each step multiplies the energy by $1 + (\omega\Delta t)^2 = 1.16$. Euler-Cromer (velocity first) stays bounded.

</details>

**5. Best angle.** A football is kicked at $25\,\tfrac{\text{m}}{\text{s}}$ from the ground. Which angle carries it farthest? [Load task](?mode=wurf&wo=ball&wv=25&wa=45&wh=0&_hide=1)

<details><summary>Show solution</summary>

Without air exactly $45°$, with air about $41.5°$ in this model; the range falls from about $64\,\text{m}$ to about $40\,\text{m}$.

</details>

**6. Cooling.** Tea at $90\,°\text{C}$ in a $20\,°\text{C}$ room, rate $-0.2\,(T-20)$ per minute. What does one step of $\Delta t = 5\,\text{min}$ give? [Load task](?mode=programm&pa=kuehl&pd=3&pz=0&_hide=1)

<details><summary>Show solution</summary>

$T = 90 - 14 \cdot 5 = 20\,°\text{C}$, already room temperature. Exactly it is $20 + 70 e^{-1} \approx 45.75\,°\text{C}$: the step is far too large.

</details>

## Ideas for lessons

- Build the columns $t$, $v$, $a$ in a spreadsheet and compare with the simulation.
- Drop stacked coffee filters, film them and fit $k$.
- Pair work: one computes with $\Delta t = 2\,\text{s}$, the other with $1\,\text{s}$.

## For teachers: common misconceptions

Smaller steps are not free and not always better; heavy bodies fall faster only with air; at terminal velocity two forces still act; computer results are approximations; 45° is not always the best angle.

## Further links

- [Free fall](../free-fall/)
- [Projectile motion](../projectile-motion/)
- [Direction fields](../../../mathematics/calculus/direction-field-differential-equations/)
- [Spreadsheets](../../../computer-science/databases/spreadsheets-formulas-cell-references/)
