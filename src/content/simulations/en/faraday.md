---
description: Faraday's laws interactive – copper coulometer with balance and stopwatch, measuring the Faraday constant, mass and gas volume from the charge, cells in series, electroplating and the energy needed for aluminium and hydrogen.
---

## What is it about?

In an electrolysis, the more charge flows through the cell, the more substance forms. Michael Faraday measured this relationship carefully around 1833. Today it is used to work out how long an electroplating line needs for a nickel layer, how much electricity an aluminium smelter uses or how much hydrogen an electrolyser delivers.

The **charge** is the product of current and time:

$$
Q = I \cdot t \qquad (1\,\text{C} = 1\,\text{A} \cdot 1\,\text{s})
$$

Every electron carries the elementary charge $e = 1.602 \cdot 10^{-19}\,\text{C}$. One mole of electrons therefore carries the **Faraday constant**

$$
F = N_A \cdot e = 6.022 \cdot 10^{23}\,\text{mol}^{-1} \cdot 1.602 \cdot 10^{-19}\,\text{C} \approx 96\,485\,\tfrac{\text{C}}{\text{mol}}
$$

This turns a charge into an amount of electrons: $n(\text{e}^-) = Q / F$.

### Faraday's first law

At the cathode of a copper coulometer, $\text{Cu}^{2+} + 2\,\text{e}^- \rightarrow \text{Cu}$ takes place. Every copper atom needs **two** electrons. In general, the number of electrons per formula unit is called $z$ (charge number):

$$
n = \frac{Q}{z \cdot F} = \frac{I \cdot t}{z \cdot F}, \qquad m = n \cdot M, \qquad V = n \cdot V_m
$$

The amount deposited (and so the mass or gas volume) is **proportional to the charge**. Only the product $I \cdot t$ matters: twice the current for half the time gives the same mass.

**Example:** $0.50\,\text{A}$ flows through copper sulfate solution for $20\,\text{min}$.

- $Q = 0.50\,\text{A} \cdot 1200\,\text{s} = 600\,\text{C}$
- $n(\text{e}^-) = 600\,\text{C} / 96\,485\,\tfrac{\text{C}}{\text{mol}} = 6.22\,\text{mmol}$
- $n(\text{Cu}) = 6.22\,\text{mmol} / 2 = 3.11\,\text{mmol}$
- $m(\text{Cu}) = 3.11\,\text{mmol} \cdot 63.55\,\tfrac{\text{g}}{\text{mol}} = 0.198\,\text{g}$

That is not much, but it is easy to measure with a balance that reads to the milligram.

### Measuring the Faraday constant

In a **copper coulometer**, two copper plates dip into copper sulfate solution. You weigh the cathode first, let a known current flow for a timed period, rinse and dry the cathode and weigh it again. From the increase in mass $\Delta m$:

$$
F = \frac{Q}{n(\text{e}^-)} = \frac{I \cdot t \cdot M}{z \cdot \Delta m}
$$

Because $F = N_A \cdot e$, the same measurement also gives the **Avogadro constant**: $N_A = F / e$. With a beaker, a power supply and a balance you can find the order of magnitude $6 \cdot 10^{23}$.

### Gas coulometer

In water electrolysis, hydrogen forms at the cathode and oxygen at the anode:

- Cathode: $2\,\text{H}^+ + 2\,\text{e}^- \rightarrow \text{H}_2$ (in neutral solution: $2\,\text{H}_2\text{O} + 2\,\text{e}^- \rightarrow \text{H}_2 + 2\,\text{OH}^-$)
- Anode: $2\,\text{H}_2\text{O} \rightarrow \text{O}_2 + 4\,\text{H}^+ + 4\,\text{e}^-$

One hydrogen molecule needs two electrons, one oxygen molecule four. So the same charge gives twice as much hydrogen as oxygen. The volume follows from the molar volume, about $V_m = 24.1\,\text{L/mol}$ at 20 °C and 1013 hPa: 600 C give 74.8 mL of hydrogen and 37.4 mL of oxygen.

### Advanced: Faraday's second law

If several electrolysis cells are connected **in series**, the same charge flows through all of them. The amounts deposited are then in the ratio $1/z$:

| 1000 C | Silver (z = 1) | Copper (z = 2) | Nickel (z = 2) | Gold (z = 3) |
| --- | --- | --- | --- | --- |
| Amount n | 10.36 mmol | 5.18 mmol | 5.18 mmol | 3.45 mmol |
| Mass m | 1.118 g | 0.329 g | 0.304 g | 0.681 g |
| n · z | 10.36 mmol | 10.36 mmol | 10.36 mmol | 10.36 mmol |

The product $n \cdot z$ is the same everywhere, because it is the amount of electrons. The masses are in the ratio $M/z$ (the "equivalent mass"). Gold gives more mass than copper even though it needs three electrons per atom, because a gold atom is more than three times as heavy.

### Advanced: current efficiency

Not all of the charge always goes into the desired product. During nickel and zinc plating, some hydrogen also forms at the cathode. The **current efficiency** $\eta$ is the share of the charge that forms the desired product:

$$
\eta = \frac{m_\text{measured}}{m_\text{calculated}}, \qquad m = \eta \cdot \frac{I \cdot t \cdot M}{z \cdot F}
$$

### Advanced: electroplating

A layer of thickness $d$ on an area $A$ needs the mass $m = \rho \cdot A \cdot d$. Example nickel ($\rho = 8.91\,\text{g/cm}^3$), 10 µm on 50 cm²: $m = 8.91\,\tfrac{\text{g}}{\text{cm}^3} \cdot 50\,\text{cm}^2 \cdot 0.0010\,\text{cm} = 0.445\,\text{g}$. At 1 A and 95 % current efficiency this takes

$$
t = \frac{m \cdot z \cdot F}{M \cdot \eta \cdot I} = \frac{0.445\,\text{g} \cdot 2 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}}}{58.69\,\tfrac{\text{g}}{\text{mol}} \cdot 0.95 \cdot 1\,\text{A}} \approx 1540\,\text{s} \approx 26\,\text{min}
$$

### Advanced: energy demand

The electrical energy is $W = U \cdot Q$. Per kilogram of product:

$$
\frac{W}{m} = \frac{U \cdot z \cdot F}{M \cdot \eta}
$$

For aluminium (z = 3, cell voltage about 4.2 V, current efficiency about 92 %) this gives roughly **13.6 kWh per kilogram**. That is why aluminium smelters are built where electricity is cheap, and why recycling saves so much: remelting needs only a small fraction of this. Hydrogen from water electrolysis (1.9 V) needs about 50 kWh/kg; its higher heating value is 39.4 kWh, so just under 80 % is stored. Only part of the cell voltage is needed for the reaction itself (1.23 V for water). The rest becomes heat: overpotential at the electrodes and the resistance of the electrolyte.

## How to use it

- **View:** Coulometer, First law, Second law, Calculating and Industry. Second law and Industry are meant for the advanced level.
- **Coulometer:** set current and time, **Play** (the current flows in time-lapse, the stopwatch runs), then **Weigh cathode**. The result goes into the table; from two runs on, the mean of F appears. Play starts the next run with the weighed cathode. The lens shows how every Cu²⁺ ion takes up two electrons.
- **Measurement errors:** the current varies by up to 1 %, rinsing and drying lose up to 1.5 mg or leave some water behind, and the balance rounds to the milligram. Switched off, the calculation is exact apart from the rounding.
- **First law:** **Record value** or **Record a series** straight away; the best-fit line goes through the origin. Switch between copper (mass) and the gas coulometer (volumes of hydrogen and oxygen).
- **Second law:** choose cells in series; with **Predict first** you tap the cell in which the largest mass forms before you see it.
- **Calculating:** find the mass or volume, the time or the current. The chain at the top shows the route, the panel below the working with units. The advanced level adds current efficiency and electroplating.
- **Industry:** tap or choose a process; the cell voltage and current efficiency can be changed.
- **Numbers** hides the results so you can work them out first.

## Model limits

- The current is constant (power supply with current limit). The voltage only decides whether and how much current flows, not the amount per coulomb.
- Gases are treated as ideal gases at 20 °C and 1013 hPa. Water vapour above the solution and dissolved gas are neglected; in a real experiment the oxygen volume in particular is a little smaller at first.
- The measurement errors in the coulometer are a simple model, not a full error analysis.
- Cell voltages, current efficiencies and minimum voltages in Industry are **guide values** (typical ranges), not data of particular plants. In copper refining the minimum voltage is zero, because the same reaction runs in opposite directions at anode and cathode.
- Aluminium is produced by fused-salt electrolysis at about 960 °C; the picture in the simulation only illustrates the calculation, not the plant.

## Tasks

### Task 1: Charge and electrons

A current of 0.50 A flows through a copper coulometer for 20 minutes. Calculate the charge and the amount of electrons. How many electrons is that? [Load task](?mode=coulometer&I=0.5&tz=20&err=0&_hide=1)

<details>
<summary>Show solution</summary>

$Q = I \cdot t = 0.50\,\text{A} \cdot 1200\,\text{s} = 600\,\text{C}$. $n(\text{e}^-) = Q/F = 600\,\text{C} / 96\,485\,\tfrac{\text{C}}{\text{mol}} = 6.22\,\text{mmol}$. That is $N = n \cdot N_A = 3.75 \cdot 10^{21}$ electrons (or $Q/e$). [Show in the simulation](?mode=coulometer&I=0.5&tz=20&err=0)

</details>

### Task 2: Copper from 600 C

What mass of copper do 600 C deposit? Write down the half-equation at the cathode. [Load task](?mode=rechnen&unk=amount&prod=cu&Ic=0.5&tc=20&_hide=1)

<details>
<summary>Show solution</summary>

$\text{Cu}^{2+} + 2\,\text{e}^- \rightarrow \text{Cu}$, so $z = 2$. $n(\text{Cu}) = 600\,\text{C} / (2 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}}) = 3.11\,\text{mmol}$, $m = 3.11\,\text{mmol} \cdot 63.55\,\tfrac{\text{g}}{\text{mol}} = 0.198\,\text{g}$. [Show in the simulation](?mode=rechnen&unk=amount&prod=cu&Ic=0.5&tc=20)

</details>

### Task 3: Double the current, half the time

Instead of 0.5 A for 20 min, 1.0 A flows for 10 min. What changes about the mass deposited? Explain and check in the series of measurements. [Load task](?mode=coulometer&I=1&tz=10&err=0&_hide=1)

<details>
<summary>Show solution</summary>

Nothing: $Q = 1.0\,\text{A} \cdot 600\,\text{s} = 600\,\text{C}$ as before. The mass only depends on the charge, not on how fast it flows. In the series for the first law, both points at 600 C lie on top of each other. [Show in the simulation](?mode=gesetz1&g1=cu&I=1&tz=10)

</details>

### Task 4: Gas coulometer

Calculate the volumes of hydrogen and oxygen (20 °C, 1013 hPa) from 600 C. Why is only half as much oxygen formed? [Load task](?mode=gesetz1&g1=gas&I=0.5&tz=20&_hide=1)

<details>
<summary>Show solution</summary>

$n(\text{H}_2) = 600\,\text{C} / (2F) = 3.11\,\text{mmol}$, $V = 3.11\,\text{mmol} \cdot 24.06\,\tfrac{\text{L}}{\text{mol}} = 74.8\,\text{mL}$. Oxygen needs four electrons per molecule: $n(\text{O}_2) = 600\,\text{C} / (4F) = 1.55\,\text{mmol}$, $V = 37.4\,\text{mL}$. Same charge, but twice as many electrons per molecule, so half as many molecules. [Show in the simulation](?mode=gesetz1&g1=gas&I=0.5&tz=20)

</details>

### Task 5: How long for 1 g of copper?

How long must a current of 2.0 A flow to deposit 1.00 g of copper? [Load task](?mode=rechnen&unk=time&prod=cu&m=1&Ic=2&_hide=1)

<details>
<summary>Show solution</summary>

$n(\text{Cu}) = 1.00\,\text{g} / 63.55\,\tfrac{\text{g}}{\text{mol}} = 15.7\,\text{mmol}$, $Q = n \cdot z \cdot F = 15.7\,\text{mmol} \cdot 2 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}} = 3037\,\text{C}$, $t = Q/I = 1518\,\text{s} \approx 25\,\text{min}$. [Show in the simulation](?mode=rechnen&unk=time&prod=cu&m=1&Ic=2)

</details>

### Task 6: Faraday constant from a measurement

At 0.50 A for 20 min, the cathode gains 0.197 g. Calculate F and the deviation from the table value. Then do your own runs in the coulometer. [Load task](?mode=coulometer&I=0.5&tz=20&err=1&_hide=1)

<details>
<summary>Show solution</summary>

$Q = 600\,\text{C}$, $n(\text{Cu}) = 0.197\,\text{g} / 63.55\,\tfrac{\text{g}}{\text{mol}} = 3.10\,\text{mmol}$, $n(\text{e}^-) = 6.20\,\text{mmol}$. $F = 600\,\text{C} / 6.20\,\text{mmol} \approx 96\,770\,\tfrac{\text{C}}{\text{mol}}$, about 0.3 % above the table value. One milligram more or less already changes F by about 0.5 %; that is why several runs and a mean are worthwhile. [Show in the simulation](?mode=coulometer&I=0.5&tz=20&err=1)

</details>

### Task 7: Avogadro constant (advanced)

Use the result of task 6 to find the Avogadro constant. Which quantity do you also need to know? [Load task](?mode=coulometer&lvl=adv&I=0.5&tz=20&err=1&_hide=1)

<details>
<summary>Show solution</summary>

$F = N_A \cdot e$, so $N_A = F / e = 96\,770\,\tfrac{\text{C}}{\text{mol}} / (1.602 \cdot 10^{-19}\,\text{C}) = 6.04 \cdot 10^{23}\,\text{mol}^{-1}$. You need the elementary charge $e$, which comes from a different experiment (Millikan). [Show in the simulation](?mode=coulometer&lvl=adv&I=0.5&tz=20&err=1)

</details>

### Task 8: Cells in series (advanced)

Three cells with silver nitrate, copper sulfate and gold(III) solution are connected in series; 1000 C flow. Calculate the masses deposited and state Faraday's second law. Predict first where the largest mass forms. [Load task](?mode=gesetz2&lvl=adv&set=agcuau&Qs=1000&ask=1&_hide=1)

<details>
<summary>Show solution</summary>

$n(\text{e}^-) = 1000\,\text{C} / F = 10.36\,\text{mmol}$. Silver: $n = 10.36\,\text{mmol}$, $m = 1.118\,\text{g}$. Copper: $n = 5.18\,\text{mmol}$, $m = 0.329\,\text{g}$. Gold: $n = 3.45\,\text{mmol}$, $m = 0.681\,\text{g}$. The same charge deposits amounts in the ratio $1/z$, the masses are in the ratio $M/z$; $n \cdot z$ is the same in every cell. [Show in the simulation](?mode=gesetz2&lvl=adv&set=agcuau&Qs=1000)

</details>

### Task 9: Nickel plating (advanced)

A workpiece with a surface of 50 cm² is to receive a nickel layer 10 µm thick ($\rho = 8.91\,\text{g/cm}^3$). How long does this take at 1.0 A and 95 % current efficiency? [Load task](?mode=rechnen&lvl=adv&prod=ni&gal=1&A=50&d=10&Ic=1&eta=95&_hide=1)

<details>
<summary>Show solution</summary>

$m = \rho \cdot A \cdot d = 8.91\,\tfrac{\text{g}}{\text{cm}^3} \cdot 50\,\text{cm}^2 \cdot 10^{-3}\,\text{cm} = 0.445\,\text{g}$. $Q = m \cdot z \cdot F / (M \cdot \eta) = 0.445 \cdot 2 \cdot 96\,485 / (58.69 \cdot 0.95)\,\text{C} = 1541\,\text{C}$, $t = 1541\,\text{s} \approx 26\,\text{min}$. [Show in the simulation](?mode=rechnen&lvl=adv&prod=ni&gal=1&A=50&d=10&Ic=1&eta=95)

</details>

### Task 10: Current efficiency in zinc plating (advanced)

In the electrolysis of zinc sulfate solution, 2.0 A flow for 30 min. 1.10 g of zinc are weighed. Calculate the current efficiency and explain where the rest of the charge goes. [Load task](?mode=rechnen&lvl=adv&unk=amount&prod=zn&Ic=2&tc=30&eta=100&_hide=1)

<details>
<summary>Show solution</summary>

$Q = 3600\,\text{C}$, calculated $m = 3600\,\text{C} \cdot 65.38\,\tfrac{\text{g}}{\text{mol}} / (2 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}}) = 1.22\,\text{g}$. $\eta = 1.10\,\text{g} / 1.22\,\text{g} \approx 90\,\%$. The rest of the charge forms hydrogen at the cathode ($2\,\text{H}^+ + 2\,\text{e}^- \rightarrow \text{H}_2$). With $\eta = 90\,\%$ the simulation shows 1.10 g. [Show in the simulation](?mode=rechnen&lvl=adv&unk=amount&prod=zn&Ic=2&tc=30&eta=90)

</details>

### Task 11: Energy for aluminium (advanced)

An aluminium cell runs at 4.2 V with 92 % current efficiency. How much electrical energy does one kilogram of aluminium need? Compare with recycling. [Load task](?mode=technik&lvl=adv&proc=al&U=4.2&eta=92&_hide=1)

<details>
<summary>Show solution</summary>

$Q = (1000\,\text{g} / 26.98\,\tfrac{\text{g}}{\text{mol}}) \cdot 3 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}} / 0.92 = 1.17 \cdot 10^7\,\text{C}$ (about 3240 Ah). $W = U \cdot Q = 4.2\,\text{V} \cdot 1.17 \cdot 10^7\,\text{C} = 4.9 \cdot 10^7\,\text{J} \approx 13.6\,\text{kWh}$. Remelting scrap aluminium needs only a small fraction of this (the simulation gives about 5 % as a guide value). [Show in the simulation](?mode=technik&lvl=adv&proc=al&U=4.2&eta=92)

</details>

### Task 12: Hydrogen from electricity (advanced)

An electrolyser runs at a cell voltage of 1.9 V (current efficiency 100 %). Calculate the energy per kilogram of hydrogen and the efficiency relative to the higher heating value (39.4 kWh/kg). Why is 1.23 V not enough? [Load task](?mode=technik&lvl=adv&proc=h2&U=1.9&eta=100&_hide=1)

<details>
<summary>Show solution</summary>

$W/m = U \cdot z \cdot F / M = 1.9\,\text{V} \cdot 2 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}} / 2.016\,\tfrac{\text{g}}{\text{mol}} = 182\,\tfrac{\text{kJ}}{\text{g}} \approx 50.5\,\tfrac{\text{kWh}}{\text{kg}}$. Efficiency $39.4 / 50.5 \approx 78\,\%$. 1.23 V is the minimum voltage from the standard potentials. For a useful current to flow you also need overpotential at both electrodes and voltage to overcome the resistance of the electrolyte; this part becomes heat. [Show in the simulation](?mode=technik&lvl=adv&proc=h2&U=1.9&eta=100)

</details>

## Curriculum links

Faraday's laws are part of electrochemistry in upper secondary school in many curricula, usually after electrolysis and often at the advanced level. Depending on the curriculum this includes:

- the link between charge, current and time; the Faraday constant as the charge of one mole of electrons
- calculating the mass and gas volume of the products of an electrolysis
- quantitative electrolysis as a student experiment (copper coulometer or splitting water)
- at the advanced level: Faraday's second law, current efficiency, electroplating, the energy demand of industrial processes and hydrogen as an energy store

## Ideas for teaching

- **Real experiment and simulation together:** the copper coulometer works well as a student experiment (copper plates, copper sulfate solution with a little sulfuric acid, 0.3 to 0.5 A, 20 to 30 min). The simulation prepares the evaluation and shows how much a single milligram shifts the result.
- **Safety:** eye protection. Copper sulfate is harmful and dangerous to the environment, silver nitrate corrosive and dangerous to the environment, sulfuric acid corrosive. Only small amounts of oxyhydrogen. Power supply with current limit, low voltage. Risk assessment according to the school's current rules.
- **Pool the results:** each group measures with a different current and time; all values go into the chart for the first law. All points lie on one straight line through the origin.
- **Use prediction:** in the second law, let everyone decide with "Predict first" whether silver, copper or gold gives the largest mass.
- **Common misconceptions:**
  - "More current means more substance – no matter how long." – What counts is the charge $I \cdot t$.
  - "A higher voltage deposits more." – The voltage only changes the current; for the same charge the mass stays the same.
  - "The same charge deposits the same masses." – The masses are in the ratio $M/z$.
  - "One mole of electrons deposits one mole of metal." – Only for $z = 1$, for example silver.
  - "Splitting water gives as much hydrogen as oxygen." – The ratio is 2 : 1.
  - "All of the charge goes into the product." – Side reactions lower the current efficiency.
  - "F is an arbitrary number." – $F = N_A \cdot e$; your own measurement gives $N_A$.
- **Further:** charging batteries (charge in Ah), the fuel cell as the reverse of water electrolysis, the energy balance of hydrogen as a store.
