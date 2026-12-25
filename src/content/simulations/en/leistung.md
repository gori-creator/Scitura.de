## What is it about?

Two children go up the same stairs: one strolls, the other runs. At the top, both have done **the same amount of work** – but the faster one has delivered **more power**.

### Work done lifting

Climbing stairs means lifting your whole body weight by the height $h$. This requires the **work**:

$$W = m \cdot g \cdot h \qquad (g \approx 9.81\,\tfrac{\text{N}}{\text{kg}})$$

The unit is the **joule**: $1\,\text{J} = 1\,\text{N} \cdot 1\,\text{m}$. The work does not depend on how fast you go.

### Power

**Power** tells you how fast work is done:

$$P = \frac{W}{t}$$

Its unit is the **watt**: $1\,\text{W} = 1\,\tfrac{\text{J}}{\text{s}}$. Running twice as fast means twice the power.

Power used to be given in **horsepower**: $1\,\text{hp} \approx 736\,\text{W}$ (metric) – roughly what a strong working horse can deliver for a long time. Fit people running up stairs can reach about as much or more for a few seconds; over hours a person delivers only about 100 W (guide values).

### Measuring your own power

1. Count the steps of a staircase and measure the height of one step (usually about 17 cm). The height is $h = \text{steps} \cdot \text{step height}$.
2. Have someone time you running up.
3. Enter mass, height and time into the simulation.

The bar chart compares you with devices and machines. Because the values are so different, the axis grows in **steps of ten**: each mark means ten times as much.

### Same work, different power

A crane lifting 500 kg by 12 m always does the same work: about 59 kJ. A 5 kW motor needs almost 12 s for it, a 10 kW motor only half. From $W = F \cdot s$ and $P = \frac{W}{t}$ it also follows that $P = F \cdot v$: with the same power the crane lifts a heavy load more slowly than a light one.

### In the work–time graph

If you plot the work done against time, climbing stairs at a steady pace gives a straight line. Its **slope** is $\frac{W}{t}$, i.e. the power. The steeper line belongs to the more powerful person – even if they did less work in total.

### Energy and power at home

The energy a device uses is $E = P \cdot t$. Electricity is billed in **kilowatt hours**: $1\,\text{kWh} = 1000\,\text{W} \cdot 3600\,\text{s} = 3.6\,\text{MJ}$. An evening of TV (100 W, 3 hours) needs 0.3 kWh. That is over 1000 kJ – as much work as climbing a floor about 670 times.

### Hydropower

In a hydroelectric plant the water flow $Q$ falls down the head $h$ every second. The power is $P = \eta \cdot \rho \cdot Q \cdot g \cdot h$ with efficiency $\eta \approx 0.85$. River plants have a lot of water and little height, mountain reservoirs little water and a great height.

### Cycling: P = F · v

When cycling you push against three forces: the **downhill force** on a slope, **rolling resistance** and **air resistance**, which grows with the square of the speed. The power needed is $P = F \cdot v$. A fit person can sustain about 150 to 250 W, an e-bike assists up to 25 km/h with at most 250 W of continuous power. Because the air force grows with $v^2$, the power against air resistance grows with $v^3$: riding twice as fast needs eight times that power.

### Efficiency

No device turns all the energy it takes in into the desired form. The **efficiency** $\eta = \frac{P_\text{useful}}{P_\text{in}}$ is the share put to use. An incandescent bulb turns only about 5 % of its power into light, an LED around 40 %, an electric motor as much as 90 %. The rest becomes heat. It does not vanish, but it is hardly usable any more: the energy is **degraded**.

### Chains of efficiencies

With several stages in a row, the efficiencies **multiply**:

$$\eta_\text{total} = \eta_1 \cdot \eta_2 \cdot \eta_3$$

From a coal power plant (about 40 %) via the grid (about 95 %) to an incandescent bulb (about 5 %) only about 1.9 % is left as light, with an LED (about 40 %) about 15 %.

### Keeping work, energy and power apart

| Misconception | What is right |
| --- | --- |
| “Power and energy are the same.” | Energy is what is transferred (J, kWh); power is how much **per second** (W). |
| “kWh is a power” or “kW per hour”. | kWh is an energy: power **times** time. |
| “Going slower means doing less work.” | The work $m \cdot g \cdot h$ is the same; only the power is smaller. |
| “More power always means more energy used.” | Time matters too: 2000 W for 3 min equals 100 W for 1 h. |
| “Lost energy is gone.” | It mostly becomes heat; the balance always adds up. |

### Model and limits

- Gravitational field strength $g = 9.81\,\tfrac{\text{N}}{\text{kg}}$ everywhere.
- Stairs and crane: uniform motion; starting, friction and moving your limbs are not calculated. A real motor takes in more power than it puts out.
- Device powers, efficiencies, electricity price (€0.35 per kWh) and the average household demand (400 W) are **guide values**.
- Bicycle: city bike with rolling coefficient 0.006, $c_d \cdot A = 0.5\,\text{m}^2$, air density 1.2 kg/m³, no wind, no drivetrain losses.
- Hydropower: efficiency of turbine and generator about 85 %; pipe friction is included in a simplified way.

### More in Scitura

- [Conservation of energy](../energy-roller-coaster/): where does the potential energy go?
- [Inclined plane](../inclined-plane/) and [law of the lever](../law-of-the-lever/): you save force, not work.
- [Effects of current](../../electricity-and-magnetism/effects-and-dangers-of-current/): what devices do with electrical energy.
- [Energy supply](../../electricity-and-magnetism/energy-supply-power-plants-electricity-mix/) and [solar cell](../../electricity-and-magnetism/solar-cell-characteristic-mpp/): where electricity comes from.
- [Heat engine](../../thermodynamics/heat-engine-heat-pump/): why thermal power plants give off so much waste heat.

## Try it

- [Walking calmly](?m=55&h=6&t=15): How many LED lamps could you power with that?
- [Running up](?m=55&h=6&t=5): Do you beat a horse?
- [Church tower](?m=70&h=20&t=60): How large is the work, how large the power?
- [Tower crane](?mode=heben&lm=1000&lh=20&lp=10000) and [weak motor](?mode=heben&lm=600&lh=15&lp=1000): Press play. What changes, what stays the same?
- [Anna versus Ben](?mode=diagramm&h=6&ma=50&ta=6&mb=80&tb=10): Whose line is steeper?
- [Same work in half the time](?mode=diagramm&h=6&ma=60&ta=10&mb=60&tb=5) and [the same as power against time](?mode=diagramm&gd=pt&h=6&ma=60&ta=10&mb=60&tb=5): What is equal, what is twice as large?
- [TV for 1 h and kettle for 3 min](?mode=energie&dv=tv&dur=60&m=55): Why are the two areas the same size?
- [Chain with bulb](?mode=wirkung&wk=kette&ke=gluehlampe&pin=1000) and [with LED](?mode=wirkung&wk=kette&ke=led&pin=1000): Where does most energy turn into heat?
- [Evening of TV](?mode=energie&dv=tv&dur=180&m=55) and [kettle](?mode=energie&dv=kocher&dur=3&m=55): How many floors would you have to climb for it?
- [River plant](?mode=wasser&q=100&wh=10) and [reservoir](?mode=wasser&q=20&wh=300): How many households can be supplied?
- [Bicycle uphill](?mode=fahrrad&bm=85&bs=8&bv=12) and [fast on the flat](?mode=fahrrad&bm=85&bs=0&bv=35): which force dominates?
- [Incandescent bulb](?mode=wirkung&eff=gluehlampe&pin=60), [LED](?mode=wirkung&eff=led&pin=10) and [electric motor](?mode=wirkung&eff=motor&pin=1000): how much becomes heat?
- [Practice](?mode=ueben&qn=1): Twelve kinds of tasks on two levels with sketches and a score.

## Exercises

**1. Stair run.** Lena (50 kg) runs up 6 m of stairs in 6 s. Calculate work and power. [Load exercise](?m=50&h=6&t=6&_hide=1)

<details><summary>Show solution</summary>

$W = 50\,\text{kg} \cdot 9.81\,\tfrac{\text{N}}{\text{kg}} \cdot 6\,\text{m} \approx 2943\,\text{J}$, $P = \dfrac{2943\,\text{J}}{6\,\text{s}} \approx 491\,\text{W}$.

</details>

**2. Same work.** Tom (50 kg) needs 12 s for the same stairs. Compare with Lena. [Load exercise](?m=50&h=6&t=12&_hide=1)

<details><summary>Show solution</summary>

The work is the same (2943 J), the power only half as large (about 245 W).

</details>

**3. Lift.** A lift motor delivers 5 kW. What is the shortest time it needs to raise 4 people with a total mass of 300 kg by 20 m?

<details><summary>Show solution</summary>

$W = 300 \cdot 9.81 \cdot 20\,\text{J} \approx 58\,900\,\text{J}$, $t = \dfrac{W}{P} = \dfrac{58\,900\,\text{J}}{5000\,\text{W}} \approx 12\,\text{s}$ (ignoring friction and the lift car).

</details>

**4. Who is more powerful?** Anna (50 kg) runs up 6 m in 6 s, Ben (80 kg) in 10 s. Who has the greater power? [Load task](?mode=diagramm&h=6&ma=50&ta=6&mb=80&tb=10&_hide=1)

<details><summary>Show solution</summary>

Anna: $P = \dfrac{50 \cdot 9.81 \cdot 6\,\text{J}}{6\,\text{s}} \approx 491\,\text{W}$. Ben: $P = \dfrac{80 \cdot 9.81 \cdot 6\,\text{J}}{10\,\text{s}} \approx 471\,\text{W}$. Anna is slightly ahead although Ben does more work.

</details>

**5. Electricity cost.** A kettle (2000 W) runs for 3 minutes. How much energy in kWh does it need, and what does it cost at €0.35 per kWh? [Load task](?mode=energie&dv=kocher&dur=3&m=55&_hide=1)

<details><summary>Show solution</summary>

$E = 2\,\text{kW} \cdot 0.05\,\text{h} = 0.1\,\text{kWh}$, cost $0.1 \cdot €0.35 \approx €0.04$.

</details>

**6. Comparing lamps.** A 60 W incandescent bulb and a 10 W LED lamp give about the same light. What does each cost for 1000 operating hours a year (€0.35 per kWh)?

<details><summary>Show solution</summary>

Bulb: $E = 0.06\,\text{kW} \cdot 1000\,\text{h} = 60\,\text{kWh}$, so €21. LED: $10\,\text{kWh}$, so €3.50.

</details>

**7. Chain.** Power plant ($\eta = 0.40$), grid ($\eta = 0.95$) and LED ($\eta = 0.40$): how much of the coal's energy becomes light? [Load task](?mode=wirkung&wk=kette&ke=led&pin=1000&_hide=1)

<details><summary>Show solution</summary>

$\eta = 0.40 \cdot 0.95 \cdot 0.40 = 0.152$, a good 15 %.

</details>

**8. Storage power plant.** 20 m³ of water per second fall 300 m, the efficiency is 85 %. What power is produced? [Load task](?mode=wasser&q=20&wh=300&_hide=1)

<details><summary>Show solution</summary>

$P = 0.85 \cdot 1000 \cdot 9.81 \cdot 20 \cdot 300\,\text{W} \approx 50\,\text{MW}$.

</details>

## Ideas for teaching

- **Measuring on the stairs:** Count the steps, time the run, estimate the mass – and compare your own power in the “Stairs” view.
- **Common mistake:** Confusing work and power. The “Lifting” view shows the same work taking different times depending on the power.
- **Saving energy:** The “Energy at home” view makes tangible how much muscle work is in one kilowatt hour.
