---
description: "Fluid flow: narrow pipes, Bernoulli, outflow, wings, air drag and laminar versus turbulent flow to explore, with tasks at two levels."
---

**Safety:** do water experiments only where things may get wet; an adult should drill holes into bottles. Eddies and suction in rivers, weirs and drains are deadly – never swim or play there.

## What is it about?

Water in a garden hose, wind between buildings, air over a wing: fluids flow everywhere. A few rules explain a surprising amount of it.

## Narrow places: what flows in flows out

Water can hardly be compressed. So **the same amount** passes through every cross-section of a pipe each second. Where the pipe is narrower, the water must be faster. You know this from your thumb on a hose: no more water comes out, but it shoots farther.

In formulas this is the **continuity equation**

$$A_1 \cdot v_1 = A_2 \cdot v_2 = Q$$

with cross-section area $A$, speed $v$ and **volume flow** $Q$ (litres per second). Half the area means twice the speed, half the diameter four times.

[Start without formulas](?mode=engstelle&v1=0.5&d=2&eng=25&lv=einfach) · [With numbers](?mode=engstelle&v1=0.8&d=2.5&eng=20&lv=genau)

## Bernoulli: faster means less pressure

For water to speed up into the narrow part, the pressure before it must be higher than inside it. The low pressure goes with the acceleration. Without friction, the water heights in the standpipes satisfy

$$h_1 + \frac{v_1^2}{2g} = h_2 + \frac{v_2^2}{2g}$$

or, with pressures in a horizontal pipe, $p_1 + \tfrac12 \rho v_1^2 = p_2 + \tfrac12 \rho v_2^2$.

The simple equation holds only

- **without friction**,
- **along a streamline**,
- at **constant density**,
- in **steady** flow (nothing changes with time).

With friction, pressure head is lost along the way; the “With friction” switch shows this.

If the pressure in the narrow part falls below air pressure, outside air pushes in through an opening: this is how water jet pumps and sprayers work. Low pressure does not “suck” by itself, the higher outside pressure pushes. If the pressure were to fall below the **vapour pressure** of water, the water would boil into bubbles (**cavitation**). The bubbles collapse again and can damage ship propellers and pumps.

[Three standpipes](?mode=bernoulli&bv=0.5&be=30&h1=80&bs=hoehen) · [Adding heads](?mode=bernoulli&bv=0.8&be=30&h1=100&bs=energie) · [Cavitation](?mode=bernoulli&bv=2.5&be=10&h1=50&bs=hoehen)

## Outflow and range

Water leaves a hole below the surface at the speed (**Torricelli**)

$$v = \sqrt{2 g h},$$

where $h$ is the height of water above the hole – as fast as a drop after falling $h$. The jet then moves like a horizontal throw. With the height $y$ of the hole above the floor, the range without friction is

$$w = 2 \sqrt{h \cdot y}.$$

The jet goes farthest from half the water height, not from the lowest hole. A real jet is slightly slower and contracts. When the tank drains, $h$ falls and the jet weakens. Static water pressure is covered in [Pressure: hydraulics, water and air pressure](../pressure-hydraulics-air-pressure/).

[Three holes](?mode=ausfluss&tp=1&ly=50&dl=10&h3=1) · [Draining tank](?mode=ausfluss&tp=1.2&ly=10&dl=20&st=1&nf=0)

## The wing

A wing meets the air at an angle (**angle of attack** $\alpha$) and is often cambered. It turns the air downwards. By Newton’s laws the air pushes back upwards: the force equals the mass of air turned per second times its downward speed,

$$F_L = \dot m \cdot w.$$

At the same time there is a **pressure distribution** on the wing: low pressure above, (slightly) higher pressure below. Both descriptions are two sides of one process. The lift can be written with the **lift coefficient** $c_L$:

$$F_L = \tfrac12 \rho v^2 A \, c_L$$

with air density $\rho \approx 1.2\,\text{kg/m}^3$ and wing area $A$.

**Wrong explanation:** “the path is longer on top, so the air must arrive at the back together with the lower air”. No such law exists. The calculation shows the upper particles arrive **earlier**. That is why a symmetric profile without camber lifts too, and an aerobatic plane can fly upside down.

At a very large angle of attack the air on the upper side can no longer follow: the flow separates into eddies and the lift collapses (**stall**).

[Streamlines](?mode=fluegel&fs=stromlinien&v=40&al=6) · [Pressure](?mode=fluegel&fs=druck&v=40&al=8) · [Deflection](?mode=fluegel&fs=kraft&v=40&al=6) · [Symmetric profile](?mode=fluegel&fs=stromlinien&al=8&sym=1) · [Stall](?mode=fluegel&v=30&al=21)

## Air drag

Moving through air means pushing air aside. For fast bodies

$$F_D = \tfrac12 \rho \, c_W A \, v^2.$$

$A$ is the frontal area, $c_W$ the **drag coefficient**: a flat plate has about 1.2, a streamlined shape only about 0.1. Since power is force times speed, the power against drag grows with $v^3$: twice the speed needs eight times the power. Vehicles also have rolling resistance, which hardly depends on speed.

If a body falls long enough, drag becomes as large as its weight and the speed stays constant (**terminal speed**). The motion itself is in [Free fall](../free-fall/), the energy view in [Conservation of energy](../energy-roller-coaster/), wind turbines in [Energy supply](../../electricity-and-magnetism/energy-supply-power-plants-electricity-mix/).

[Cyclist](?mode=widerstand&wt=fahrt&kp=aufrecht&kv=20) · [Twice as fast](?mode=widerstand&wt=fahrt&kp=auto&kv=60&gp=leistung&dv=1) · [Parachute](?mode=widerstand&wt=fall&mf=90&sa=40) · [Shapes](?mode=widerstand&wt=form&kv=100&fz=0.5)

## Laminar and turbulent

Slow flow in thin pipes is **laminar**: layers slide past each other, fastest in the middle (a parabola, twice the mean speed at the centre). Fast flow in wide pipes becomes **turbulent**: eddies mix everything and the profile is flatter. What matters is the **Reynolds number**

$$Re = \frac{v \cdot d}{\nu}$$

with diameter $d$ and viscosity $\nu$ (water about $1\,\text{mm}^2/\text{s}$). In pipes the transition lies **roughly between 2300 and 4000**. It is a range, not a sharp limit: in very quiet experiments the flow stays laminar far above it. Honey is so viscous that it stays calm even when flowing fast.

[Smooth dye thread](?mode=laminar&fl=wasser&rv=0.1&rd=10) · [Broken thread](?mode=laminar&fl=wasser&rv=0.8&rd=20) · [Honey](?mode=laminar&fl=honig&rv=1&rd=20)

## What the simulation simplifies

- The streamlines around the wing come from a frictionless model (Joukowski profile with Kutta condition). Real wings reach about three quarters of that, which the simulation uses. The stall above 15° is only mimicked.
- The momentum calculation assumes an elliptical lift distribution.
- Losses at the narrowing and widening of the pipe are ignored.
- The values of $c_W$, frontal areas, rolling resistance and viscosities are rounded typical values.

## Try it

1. Make the narrow part half as big. How does the speed there change? [Load](?mode=engstelle&v1=0.5&d=2&eng=50&lv=genau)
2. Predict which column is lowest, then check. [Load](?mode=bernoulli&bv=0.5&be=30&h1=80)
3. Switch on the guess “piling up raises pressure” and compare. [Load](?mode=bernoulli&bv=0.5&be=25&h1=80&vm=1)
4. Where must the hole be for the jet to go farthest? [Load](?mode=ausfluss&tp=1&ly=30&dl=10)
5. Raise the angle of attack until the wing stalls. At what angle does it carry most? [Load](?mode=fluegel&v=40&al=2)
6. Show the power for the car and double the speed. [Load](?mode=widerstand&wt=fahrt&kp=auto&kv=50&gp=leistung&dv=1)
7. Give water and glycerine the same speed. How does the dye thread differ? [Load](?mode=laminar&fl=wasser&rv=0.5&rd=20)

## Tasks

**1. Garden hose.** A hose with 2 cm diameter carries water at 0.5 m/s. Your thumb narrows the opening to 10 % of the area. How fast does the water squirt out, and how long does it take to fill a 10 L bucket? [Load task](?mode=engstelle&v1=0.5&d=2&eng=10&lv=genau&_hide=1)

<details><summary>Show solution</summary>

$v_2 = v_1 \cdot A_1 / A_2 = 0.5\,\text{m/s} \cdot 10 = 5\,\text{m/s}$. The volume flow does not change: $Q = \pi \cdot (1\,\text{cm})^2 \cdot 50\,\text{cm/s} \approx 157\,\text{cm}^3/\text{s}$, so $10\,\text{L} / Q \approx 64\,\text{s}$.

</details>

**2. Pressure difference.** Water flows at 0.5 m/s into a narrow part with a quarter of the area. The first water column is 80 cm high. How high is it above the narrow part? [Load task](?mode=bernoulli&bv=0.5&be=25&h1=80&_hide=1)

<details><summary>Show solution</summary>

$v_2 = 2\,\text{m/s}$. $h_1 - h_2 = (v_2^2 - v_1^2)/(2g) = (4 - 0.25)/19.62\,\text{m} \approx 19.1\,\text{cm}$, so $h_2 \approx 60.9\,\text{cm}$.

</details>

**3. Jet from a bottle.** The water surface is 1 m above the floor, the hole 20 cm above the floor. How fast is the jet and how far does it travel (no friction)? [Load task](?mode=ausfluss&tp=1&ly=20&dl=10&_hide=1)

<details><summary>Show solution</summary>

$h = 0.8\,\text{m}$, $v = \sqrt{2 \cdot 9.81 \cdot 0.8}\,\text{m/s} \approx 3.96\,\text{m/s}$. $w = 2\sqrt{h \cdot y} = 2\sqrt{0.8 \cdot 0.2}\,\text{m} = 0.80\,\text{m}$.

</details>

**4. Small plane.** Wing area 16 m², $c_L \approx 0.9$ (about the value at 6° in the simulation), speed 40 m/s. What mass can the wing carry in level flight? [Load task](?mode=fluegel&fs=kraft&v=40&al=6&_hide=1)

<details><summary>Show solution</summary>

$F_L = \tfrac12 \cdot 1.2 \cdot 40^2 \cdot 16 \cdot 0.9\,\text{N} \approx 13.8\,\text{kN}$, which corresponds to $m = F_L/g \approx 1400\,\text{kg}$.

</details>

**5. Car ride.** A car with $c_W = 0.3$ and $A = 2.2\,\text{m}^2$ drives at 100 km/h. How large are the air drag and the power needed for it? What happens at 200 km/h? [Load task](?mode=widerstand&wt=fahrt&kp=auto&kv=100&_hide=1)

<details><summary>Show solution</summary>

$v \approx 27.8\,\text{m/s}$, $F_D = \tfrac12 \cdot 1.2 \cdot 0.3 \cdot 2.2 \cdot 27.8^2\,\text{N} \approx 306\,\text{N}$, $P = F_D v \approx 8.5\,\text{kW}$. At twice the speed the force is four times as large (about 1220 N) and the power eight times (about 68 kW).

</details>

**6. Parachute.** A person with gear weighs 90 kg, the chute has 40 m² and $c_W = 1.33$. At what speed does the person sink steadily? [Load task](?mode=widerstand&wt=fall&mf=90&sa=40&_hide=1)

<details><summary>Show solution</summary>

$m g = \tfrac12 \rho c_W A v^2 \Rightarrow v = \sqrt{2 \cdot 90 \cdot 9.81 / (1.2 \cdot 1.33 \cdot 40)}\,\text{m/s} \approx 5.3\,\text{m/s}$ (about 19 km/h).

</details>

**7. Laminar or turbulent?** Water flows at 0.8 m/s through a pipe of 2 cm diameter. [Load task](?mode=laminar&fl=wasser&rv=0.8&rd=20&_hide=1)

<details><summary>Show solution</summary>

$Re = 0.8 \cdot 0.02 / 10^{-6} = 16{,}000$ – far above 4000, so turbulent.

</details>

More tasks are in the [Practice](?mode=ueben&qn=1) view.

## For teachers

**Typical misconceptions** that the simulation visibly refutes:

- “The air above and below meets again at the back.” (wing, streamlines and travel times)
- “The water piles up in the narrow part, so the pressure is higher.” (Bernoulli, “guess” switch)
- “The lowest jet goes farthest.” (outflow, three holes)
- “Twice the speed, twice the power.” (air drag)
- “Without a curved upper side there is no lift.” (symmetric profile)
- “Every fast flow is turbulent.” (honey versus water)

**Ideas for the classroom:** garden hose with measuring jug and stopwatch (volume flow); a bottle with three holes on a table with a tape measure; smoke from a blown-out incense stick (supervised only, ventilate); drop paper cones of different mass and compare terminal speeds.

**Order:** for younger classes start “without formulas”, then standpipes and holes. Upper school: adding heads, conditions of Bernoulli’s equation, momentum balance on the wing and Reynolds number.
