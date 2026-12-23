## What is it about?

Power stations, car engines and steam engines turn heat into work. Heat pumps and refrigerators run the other way round: they use work to move heat from cold to warm. Two laws of thermodynamics are behind all of this. The **first law** says energy is never lost. The **second law** says that not every process which conserves energy is possible.

### The energy flow

A **heat engine** takes the heat $Q_h$ from a hot place (the hot reservoir), delivers part of it as work $W$ and passes the rest $Q_c$ on as **waste heat** to a colder place:

$$
Q_h = W + Q_c, \qquad \eta = \frac{W}{Q_h}
$$

$\eta$ is the **efficiency**. Even the best conceivable engine between the temperatures $T_h$ and $T_c$ only reaches the **Carnot efficiency**

$$
\eta_C = 1 - \frac{T_c}{T_h}
$$

with temperatures **in kelvin** ($T = \vartheta + 273.15$). Using degrees Celsius gives nonsense: for $540\,°\text{C}$ and $30\,°\text{C}$, $1 - 30/540 = 94\,\%$, while the correct value is $1 - 303.15/813.15 = 62.7\,\%$.

### The four-stroke (Otto) engine

| Stroke | Valves | Piston | What happens |
| --- | --- | --- | --- |
| 1 Intake | intake open | down | mixture flows in |
| 2 Compression | both closed | up | gas gets hot, almost without heat exchange (**adiabatic**) |
| 3 Power | both closed | down | ignition, the hot gas pushes the piston |
| 4 Exhaust | exhaust open | up | exhaust gas leaves the cylinder |

The simulation computes the **idealised** cycle: ignition and the opening of the exhaust valve happen with the piston at rest (**isochoric**). For an ideal gas with $\kappa = 1.4$

$$
\eta = 1 - r^{\,1-\kappa}
$$

with the **compression ratio** $r$. For $r = 10$ this is about $60\,\%$. Real engines reach only about $35\,\%$ at their best (rough value): friction, heat losses, ignition takes time, and exchanging the gas costs work.

### The Stirling cycle

In a Stirling engine the gas stays inside and is pushed back and forth between a hot and a cold cylinder: **isothermal** expansion (hot), **isochoric** cooling, isothermal compression (cold), isochoric heating. A **regenerator** stores heat during cooling and returns it during heating. If it works ideally, the cycle reaches the Carnot efficiency. Without it, the hot reservoir has to supply the heating as well. The **Carnot cycle** consists of two isothermal and two **adiabatic** parts and needs much larger volume changes.

### Heat pump and refrigerator

In the cycle a refrigerant evaporates in the **evaporator** and takes in $Q_c$. The **compressor** squeezes it (work $W$), which makes it hot. In the **condenser** it releases $Q_h$, and in the **throttle** the pressure drops and it becomes cold again.

$$
\varepsilon = \frac{Q_h}{W}, \qquad \varepsilon_\text{ideal} = \frac{T_h}{T_h - T_c}
$$

The **coefficient of performance** $\varepsilon$ can exceed 1. That does not contradict energy conservation: $Q_h = Q_c + W$, the extra heat comes from the surroundings. Real devices reach only a share of the ideal, the **quality grade**. For a fridge the heat from inside counts: $\varepsilon_K = Q_c/W$.

### Second law and entropy

Heat flows by itself only from warm to cold. If a large reservoir at temperature $T$ takes in the heat $Q$, its **entropy** changes by

$$
\Delta S = \frac{Q}{T}
$$

For both reservoirs together $\Delta S \ge 0$ always. A **reversible** process has $\Delta S = 0$, an **irreversible** one $\Delta S > 0$, and a process with $\Delta S < 0$ does not happen. That is why no engine can turn all heat into work, and why **waste heat** is not just poor engineering. Friction and temperature jumps create extra entropy, which reduces the work by $T_c \cdot \Delta S$.

### Limits of the model

- Gases are ideal, there is no friction and no dead volume.
- Ignition and valve opening are instant.
- For heat pump and fridge the temperatures of the surroundings are used; the refrigerant temperatures are hidden in the quality grade.
- Values for real machines are rounded **rough values**.
- The primary energy factor is an **assumption** that changes with the electricity mix.

## Try it

- [Steam power station](?mode=fluss&bsp=kraftwerk&th=540&tk=30&eta=40&qh=2500): how close does it get to the limit?
- [Better than Carnot?](?mode=fluss&bsp=eigen&th=327&tk=27&eta=60&qh=1000): read the message.
- [Cooling water from a river](?mode=fluss&bsp=fluss&th=300&tk=25&eta=34&qh=3000&fl=200): how much warmer does it get?
- [Power stroke of the engine](?mode=otto&r=10&os=3.5): follow piston and dot.
- [Stirling without regenerator](?mode=stirling&sh=327&sk=27&vr=2&rg=0&cv=1): compare with Carnot.
- [Heat pump in frost](?mode=pumpe&dev=wp&tq=-15&tv=55&gg=40): what happens to $\varepsilon$?
- [Fridge door open](?mode=pumpe&dev=ks&ti=5&tr=22&gk=30&qk=60&op=1): does it cool the kitchen?
- [Film backwards](?mode=hauptsatz&pr=leitung&ht=227&kt=-23&rv=1): why does this not happen?
- [Heating a house](?mode=heizen&hd=15000&jz=3.5&kw=90&pf=1.8&pg=1.1): change the assumptions.

## Tasks

**1. Limit of a power station.** Steam at $540\,°\text{C}$, cooling at $30\,°\text{C}$. [Load task](?mode=fluss&bsp=kraftwerk&th=540&tk=30&eta=40&_hide=1)

<details><summary>Show solution</summary>

$\eta_C = 1 - \frac{303.15}{813.15} \approx 62.7\,\%$.

</details>

**2. Energy balance.** $1000\,\text{J}$ in, efficiency $30\,\%$. Find $W$ and $Q_c$. [Load task](?mode=fluss&bsp=eigen&th=327&tk=27&eta=30&qh=1000&_hide=1)

<details><summary>Show solution</summary>

$W = 300\,\text{J}$, $Q_c = 700\,\text{J}$.

</details>

**3. Otto engine.** Ideal efficiency at $r = 8$? [Load task](?mode=otto&r=8&_hide=1)

<details><summary>Show solution</summary>

$\eta = 1 - 8^{-0.4} \approx 56.5\,\%$.

</details>

**4. Heat pump in winter.** Flow temperature $35\,°\text{C}$, grade $45\,\%$, outside $5\,°\text{C}$ and $-15\,°\text{C}$. [Load task](?mode=pumpe&dev=wp&tq=5&tv=35&gg=45&qw=8&_hide=1)

<details><summary>Show solution</summary>

$\varepsilon \approx 4.62$ (needs $1.73\,\text{kW}$ for $8\,\text{kW}$) and $\varepsilon \approx 2.77$.

</details>

**5. Entropy.** $1000\,\text{J}$ flow directly from $227\,°\text{C}$ to $-23\,°\text{C}$. [Load task](?mode=hauptsatz&pr=leitung&ht=227&kt=-23&qs=1000&_hide=1)

<details><summary>Show solution</summary>

$\Delta S = \frac{1000}{250.15} - \frac{1000}{500.15} \approx 2.00\,\tfrac{\text{J}}{\text{K}}$. Irreversible.

</details>

**6. Stirling without regenerator.** $600\,\text{K}$ and $300\,\text{K}$, volume ratio 2, $0.01\,\text{mol}$ of air. [Load task](?mode=stirling&sh=327&sk=27&vr=2&rg=0&_hide=1)

<details><summary>Show solution</summary>

$Q = 34.6\,\text{J}$ for expansion, $62.4\,\text{J}$ for heating, $W = 17.3\,\text{J}$, so $\eta \approx 17.8\,\%$ (with an ideal regenerator $50\,\%$).

</details>

**7. Heating.** $15\,000\,\text{kWh}$, boiler $90\,\%$, heat pump performance factor 3.5, factors 1.8 and 1.1. [Load task](?mode=heizen&hd=15000&jz=3.5&kw=90&pf=1.8&pg=1.1&_hide=1)

<details><summary>Show solution</summary>

Gas about $18\,333\,\text{kWh}$, heat pump about $7714\,\text{kWh}$ of primary energy; equal at a performance factor of about $1.47$.

</details>

## Ideas for lessons

- Estimate efficiencies first, then compare them with the Carnot limit.
- Put the Celsius and kelvin calculations side by side and argue why only one can be right.
- Sort cards of the four strokes and match each with a part of the p-V diagram.
- Change the assumptions of the heating comparison and discuss what the result depends on. Costs, grids and house type are not part of the model.

## Read on

- Pressure, volume and temperature of a gas: [Gas laws](../gas-laws/)
- Power stations and electricity mix: [Energy supply](../../electricity-and-magnetism/energy-supply-power-plants-electricity-mix/)
- Work, power and efficiency: [Work and power](../../mechanics/work-and-power-stairs/)
