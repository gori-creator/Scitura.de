---
description: "Angular momentum and moment of inertia: compare rotation with straight motion, swivel chair, rotational collision, rolling race, gyroscope and comet orbit, with tasks on two levels."
---

**Safety:** Try swivel-chair experiments only with light dumbbells, slowly, on level ground and under supervision. Keep chairs on castors away from stairs and edges.

## What is it about?

Every quantity of straight-line motion has a counterpart for rotation about a fixed axis.

| straight line | rotation |
| --- | --- |
| distance $s$ | angle $\varphi$ (in rad) |
| velocity $v$ | angular velocity $\omega$ |
| acceleration $a$ | angular acceleration $\alpha$ |
| mass $m$ | moment of inertia $J$ |
| force $F = m a$ | torque $M = J \alpha$ |
| momentum $p = m v$ | angular momentum $L = J \omega$ |
| $E_\text{kin} = \frac{1}{2} m v^2$ | $E_\text{rot} = \frac{1}{2} J \omega^2$ |
| work $F s$ | work $M \varphi$ |

One turn is $2\pi$ rad. At $n$ turns per second $\omega = 2\pi n$. A point at distance $r$ from the axis has the speed $v = \omega r$. The forces that keep it on its circle are treated in [circular motion and centripetal force](../circular-motion-centripetal-force/).

[Straight and rotation side by side](?mode=vergleich&m=2&F=4&J=2&M=4&t=2) · [Heavy flywheel, light cart](?mode=vergleich&m=1&F=4&J=8&M=4&t=3)

## Moment of inertia

How hard it is to set a body spinning depends not only on its mass but on **how far the mass is from the axis**. For point masses

$$
J = \sum m_i r_i^2
$$

Twice the distance means four times the moment of inertia. For extended bodies the sum becomes an integral $J = \int r^2 \, dm$.

| body (mass $m$) | axis | $J$ |
| --- | --- | --- |
| hoop, thin tube (radius $R$) | axis of symmetry | $m R^2$ |
| solid cylinder, disc | axis of symmetry | $\frac{1}{2} m R^2$ |
| solid ball | through the centre | $\frac{2}{5} m R^2$ |
| hollow ball (thin shell) | through the centre | $\frac{2}{3} m R^2$ |
| thin rod (length $l$) | across the middle | $\frac{1}{12} m l^2$ |

In the simulation the rod has the length $l = 2R$ so that all bodies share one slider. Then $J = \frac{1}{3} m R^2$.

**Parallel axis theorem:** if the axis lies at distance $d$ parallel to the axis through the centre of mass, then $J = J_S + m d^2$.

[Masses close to the axis](?mode=traegheit&tt=stange&ma=2&ra=0.2&mb=2&rb=0.2) · [Masses far out](?mode=traegheit&tt=stange&ma=2&ra=0.8&mb=2&rb=0.8) · [Disc about its rim](?mode=traegheit&tt=koerper&kb=zylinder&mk=2&rk=0.3&ax=0.3)

## Torque

A force $F$ acting at distance $r$ from the axis at an angle $\beta$ to the connecting line has the torque

$$
M = r F \sin\beta = F h \qquad h = r \sin\beta
$$

$h$ is the **lever arm**, the shortest distance between the axis and the line of action of the force. As a vector $\vec{M} = \vec{r} \times \vec{F}$, pointing along the axis. For balance on a lever see the [law of the lever](../law-of-the-lever/).

[Pull a door at the handle](?mode=traegheit&tt=moment&fk=50&rm=0.8&bw=90) · [Pull at an angle](?mode=traegheit&tt=moment&fk=50&rm=0.8&bw=30)

## Conservation of angular momentum

Without an external torque angular momentum is conserved:

$$
L = J_1 \omega_1 = J_2 \omega_2
$$

On a swivel chair the dumbbells are pulled in. $J$ gets smaller, so $\omega$ gets larger. The rotational energy **grows**:

$$
E_\text{rot} = \frac{L^2}{2J}
$$

To bring the dumbbells in, the arms pull them inwards and the dumbbells move inwards. Force and displacement point the same way: the arms do **work**. In the resting frame there is no centrifugal force; the pull of the arms acts as the centripetal force. When the dumbbells are pulled in slowly, it is practically equal to the force that holds them on their circle. The energy comes from the muscles.

[Arms stretched out](?mode=pirouette&hm=3&r1=0.9&r2=0.2&n1=0.5&ph=0) · [Arms pulled in](?mode=pirouette&hm=3&r1=0.9&r2=0.2&n1=0.5&ph=100) · [Work of the arms as an area](?mode=pirouette&hm=3&r1=0.9&r2=0.2&n1=0.5&ph=100&gr=force) · [Test the wrong idea](?mode=pirouette&hm=3&r1=0.9&r2=0.2&n1=0.5&ph=100&ff=1)

## Rotational collision

If a disc drops onto a spinning disc and sticks, friction exerts equal and opposite torques. The total angular momentum stays the same and both discs then turn together:

$$
\omega = \frac{J_1 \omega_1 + J_2 \omega_2}{J_1 + J_2}
$$

Part of the rotational energy becomes heat, as in an [inelastic collision](../elastic-and-inelastic-collisions/) in straight-line motion.

Someone running **in a straight line** also has an angular momentum about an axis, namely $L = m v R \sin\beta$. If a child jumps tangentially onto a roundabout at rest, the roundabout therefore starts to turn. The axle of the roundabout exerts a force: momentum is not conserved, but angular momentum about this axis is.

[Disc onto a resting disc](?mode=stoss&st=scheiben&m1=4&d1=0.3&s1=3&m2=4&d2=0.3&s2=0&sp=100) · [Discs spinning in opposite directions](?mode=stoss&st=scheiben&m1=4&d1=0.3&s1=3&m2=2&d2=0.3&s2=-3&sp=100) · [Child jumps onto a roundabout](?mode=stoss&st=karussell&km=150&kr=1.5&nk=0&pm=40&pv=3&bet=90&sp=100)

## Rolling race

When a body rolls down a slope without slipping, the potential energy splits into motion of the centre of mass and rotation:

$$
m g h = \frac{1}{2} m v^2 + \frac{1}{2} J \omega^2 \qquad \omega = \frac{v}{r}
$$

With $k = \frac{J}{m r^2}$ this gives

$$
a = \frac{g \sin\alpha}{1 + k}
$$

Mass and radius cancel. Only **how** the mass is distributed counts. Rolling needs static friction. It is enough as long as $\mu \ge \tan\alpha \cdot \frac{k}{1+k}$. Otherwise the body slides while turning, and part of the energy becomes heat.

[Rolling race at 15°](?mode=rollen&al=15&bm=1&br=5&mu=0.5&bk=kugel&tr=1.2) · [Heavy against light](?mode=rollen&al=15&bm=2&br=5&mu=0.5&bk=kugel&zw=1&tr=1) · [Steep and slippery](?mode=rollen&al=30&mu=0.2&bk=ring&tr=0.8)

## Gyroscope, comet and fly-by

**Precession:** a fast spinning wheel hanging from a rope at one end of its axle does not fall. Its weight still acts. The torque $M = m g r$ ($r$: distance of the centre of mass from the suspension point) changes the angular momentum by $\Delta \vec{L} = \vec{M} \Delta t$ **across** the axle. So the axle swings horizontally with

$$
\Omega = \frac{m g r}{J \omega}
$$

The formula only holds while $\Omega$ is much smaller than $\omega$. Without spin ($\omega = 0$) the wheel simply tips.

**Central force:** a force that always points to the same point has no torque about it. The angular momentum $m r v \sin\theta$ stays the same, and the connecting line sweeps equal areas in equal times. At the ends of the major axis $\theta = 90°$, so $r_P v_P = r_A v_A$. See [planetary orbits and Kepler's laws](../planetary-orbits-keplers-laws/).

**Straight path:** a body with no forces acting has the angular momentum $L = m v b$ about a point $O$, where $b$ is the distance of the path from $O$. It is constant although nothing rotates.

[Wheel on a rope](?mode=kreisel&kt=felge&wm=2&wr=0.3&wd=0.15&wn=5) · [Wheel without spin](?mode=kreisel&kt=felge&wn=0) · [Comet](?mode=kreisel&kt=planet&pa=2&pe=0.6&pp=0) · [Fly-by](?mode=kreisel&kt=vorbei&vm=2&vv=3&vb=1.5&vx=-2)

## Try it out

- [Swivel chair](?mode=pirouette&hm=3&r1=0.9&r2=0.2&n1=0.5&ph=0): predict how many times faster the chair will turn, then press play.
- [Compare bodies](?mode=traegheit&tt=koerper&kb=ring&mk=2&rk=0.3&ax=0): which body has the largest $J$ for the same mass and radius?
- [Rolling race](?mode=rollen&al=15&tr=0): guess the order before you press play.
- [Practice](?mode=ueben&qn=1): twelve task types on two levels with ever new numbers.

## Tasks

**1. Rod with masses.** A rod (mass 1 kg, length 2 m, axis in the middle) carries two masses of 2 kg each at 0.8 m. Find $J$ and the angular acceleration for $M = 2\,\text{N·m}$. [Load task](?mode=traegheit&tt=stange&ma=2&ra=0.8&mb=2&rb=0.8&ms=1&md=2&_hide=1)

<details><summary>Show solution</summary>

Rod: $\frac{1}{12} \cdot 1 \cdot 2^2 = 0.33\,\text{kg·m²}$. Each mass: $2 \cdot 0.8^2 = 1.28\,\text{kg·m²}$. Together $J \approx 2.89\,\text{kg·m²}$, so $\alpha = \frac{M}{J} \approx 0.69\,\text{rad/s²}$.

</details>

**2. Door.** A door is pulled with 50 N at 0.8 m from the hinges, at 30° to the door surface. It has 20 kg and is 0.9 m wide ($J = \frac{1}{3} m b^2$). Find the torque and the angular acceleration. [Load task](?mode=traegheit&tt=moment&fk=50&rm=0.8&bw=30&_hide=1)

<details><summary>Show solution</summary>

$M = 0.8 \cdot 50 \cdot \sin 30° = 20\,\text{N·m}$. $J = \frac{1}{3} \cdot 20 \cdot 0.9^2 = 5.4\,\text{kg·m²}$, so $\alpha \approx 3.7\,\text{rad/s²}$.

</details>

**3. Swivel chair.** Person with chair: $1.5\,\text{kg·m²}$, 3 kg in each hand. The dumbbells are pulled from 0.9 m to 0.2 m, starting at 0.5 turns per second. How fast does the chair turn afterwards, and how much work do the arms do? [Load task](?mode=pirouette&hm=3&r1=0.9&r2=0.2&n1=0.5&ph=100&_hide=1)

<details><summary>Show solution</summary>

$J_1 = 1.5 + 2 \cdot 3 \cdot 0.9^2 = 6.36\,\text{kg·m²}$, $J_2 = 1.74\,\text{kg·m²}$. $n_2 = 0.5 \cdot \frac{6.36}{1.74} \approx 1.83$ turns per second. $E_1 \approx 31.4\,\text{J}$, $E_2 \approx 114.7\,\text{J}$, the arms do about 83.3 J of work.

</details>

**4. Two discs.** A disc (4 kg, radius 0.3 m) turns 3 times per second. An identical disc at rest drops onto it and sticks. Find the common angular velocity and the heat. [Load task](?mode=stoss&st=scheiben&m1=4&d1=0.3&s1=3&m2=4&d2=0.3&s2=0&sp=100&_hide=1)

<details><summary>Show solution</summary>

$J = \frac{1}{2} \cdot 4 \cdot 0.3^2 = 0.18\,\text{kg·m²}$ per disc. $\omega = \frac{\omega_1}{2} = 3\pi \approx 9.42\,\text{rad/s}$. Before $E = \frac{1}{2} \cdot 0.18 \cdot (6\pi)^2 \approx 32.0\,\text{J}$, afterwards half of it. Heat: about 16.0 J.

</details>

**5. Roundabout.** A child (40 kg) runs tangentially at 3 m/s towards a roundabout at rest (disc, 150 kg, radius 1.5 m) and jumps onto the rim. How fast does the roundabout turn afterwards? [Load task](?mode=stoss&st=karussell&km=150&kr=1.5&nk=0&pm=40&pv=3&bet=90&sp=100&_hide=1)

<details><summary>Show solution</summary>

$J_K = \frac{1}{2} \cdot 150 \cdot 1.5^2 \approx 169\,\text{kg·m²}$, child at the rim $J = 40 \cdot 1.5^2 = 90\,\text{kg·m²}$. $L = 40 \cdot 3 \cdot 1.5 = 180\,\text{kg·m²/s}$. $\omega = \frac{180}{258.75} \approx 0.70\,\text{rad/s}$.

</details>

**6. Rolling race.** A solid ball, a solid cylinder and a hoop roll down a 2 m ramp inclined at 15°. In which order do they arrive, and how long does the ball take? [Load task](?mode=rollen&al=15&mu=0.5&bk=kugel&tr=0&_hide=1)

<details><summary>Show solution</summary>

Ball, cylinder, hoop. Ball: $a = \frac{9.81 \cdot \sin 15°}{1 + 0.4} \approx 1.81\,\text{m/s²}$, $t = \sqrt{\frac{2 \cdot 2}{1.81}} \approx 1.49\,\text{s}$. Cylinder about 1.54 s, hoop about 1.78 s.

</details>

**7. Wheel on a rope.** A rim (2 kg, radius 0.3 m, all mass at the rim) spins 5 times per second and hangs 0.15 m from its centre of mass. How long does one round of precession take? [Load task](?mode=kreisel&kt=felge&wm=2&wr=0.3&wd=0.15&wn=5&_hide=1)

<details><summary>Show solution</summary>

$J = 2 \cdot 0.3^2 = 0.18\,\text{kg·m²}$, $L = 0.18 \cdot 2\pi \cdot 5 \approx 5.65\,\text{kg·m²/s}$, $M = 2 \cdot 9.81 \cdot 0.15 \approx 2.94\,\text{N·m}$. $\Omega = \frac{M}{L} \approx 0.52\,\text{rad/s}$, one round takes about 12.1 s.

</details>

**8. Comet.** A comet orbits the Sun on an ellipse with semi-major axis 2 AU and eccentricity 0.6. At perihelion its speed is about 42.1 km/s. How fast is it at aphelion? [Load task](?mode=kreisel&kt=planet&pa=2&pe=0.6&pp=0&_hide=1)

<details><summary>Show solution</summary>

$r_P = 2 \cdot (1 - 0.6) = 0.8$ AU, $r_A = 3.2$ AU. $v_A = v_P \cdot \frac{r_P}{r_A} \approx 42.1 \cdot 0.25 = 10.5\,\text{km/s}$.

</details>

## Common misconceptions

- **"In a pirouette the energy stays the same."** Angular momentum stays the same. The energy grows by the work of the arms.
- **"Heavy balls roll faster."** Mass and radius cancel; only the distribution of mass counts.
- **"Only the mass matters for the moment of inertia."** The distance from the axis enters squared.
- **"Without rotation there is no angular momentum."** A straight path also has an angular momentum about a point beside it.
- **"The centrifugal force does the work."** In the resting frame the arms pull inwards and do the work themselves.
- **"The gyroscope does not fall because no force acts."** Weight and rope force act. The torque turns the angular momentum instead of tipping it.

## Ideas for lessons

- **Swivel chair:** let the class estimate the rotation rate first, then pull the dumbbells in.
- **Rolling race:** start a full and an empty can, or two rolls of the same radius, at the same time.
- **Gyroscope:** hang a bicycle wheel with its axle from a rope, only under guidance and protected from the spokes.
- **Wrong idea:** switch on the wrong assumption in the swivel chair view and have students explain why the curve cannot be right.
- **Practice:** share tasks by number so that everyone gets the same values.

## Limits of the model

- Axes are fixed and frictionless; there is no air resistance.
- On the swivel chair body and chair count as a fixed $J = 1.5\,\text{kg·m²}$, the dumbbells as point masses, and the arms have no mass.
- The rolling bodies are ideal (thin shells, homogeneous bodies). Rolling friction is neglected, and $\mu$ is the same for sticking and sliding.
- Precession is the simple approximation without nutation.
- The comet moves in the two-body model around a Sun at rest.
