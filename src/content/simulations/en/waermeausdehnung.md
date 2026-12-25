## What is it about?

Almost all substances **expand when heated** and contract when cooled. In the particle model this is easy to see: warmer particles move more violently and need more space.

### Solids

A rod of length $L_0$ becomes longer by $\Delta L = \alpha \cdot L_0 \cdot \Delta T$. The **expansion coefficient** $\alpha$ depends on the material: aluminium expands about twice as much as steel, the special alloy Invar hardly at all. The changes are tiny – the simulation magnifies them. On long structures they add up: a 100 m steel bridge is several centimetres longer in summer, hence **expansion joints**.

A **bimetallic strip** consists of two bonded strips of different metals. When heated, one expands more and the strip bends – this switches irons, kettles and old thermostats.

### Liquids and gases

Liquids expand more than solids (thermometers). **Gases** expand much more, all by about the same amount: roughly $\frac{1}{273}$ of their volume at 0 °C per kelvin at constant pressure. Extending the line reaches zero volume at **−273 °C**, the **absolute zero**: $V = V_0 \cdot \frac{T}{T_0}$.

### The anomaly of water

Water becomes denser as it cools down to **4 °C**, but lighter below that. Ice is lighter still and floats. In autumn the surface water of a lake cools, sinks, until it is 4 °C everywhere; then colder water stays on top and the lake freezes **from the top**. At the bottom 4 °C water remains – fish survive.

### The thermometer

A liquid thermometer has a small bulb and a very thin tube above it. When the liquid in the bulb expands it can only go into the tube, so a tiny change in volume becomes a long distance: $\Delta h = \frac{\gamma \cdot V \cdot \Delta T}{\pi \cdot r^2}$. Ethanol expands about six times as much as mercury. Water is useless: below 4 °C the column would **rise** again as it cools.

### Everyday: joints, gaps and power lines

A 100 m steel bridge gets $11.7 \cdot 10^{-6}\,\frac{1}{\text{K}} \cdot 100\,\text{m} \cdot 70\,\text{K} \approx 82\,\text{mm}$ longer between winter (−20 °C) and midsummer (50 °C) – the **expansion joint** takes this up. Older tracks have **gaps** between the rails; if a gap closes, the rails push against each other and can buckle. **Power lines** get longer in summer and sag lower.

### Bimetal thermostat

An iron contains a **bimetal**: two strips of metals that expand differently, bonded together. When hot it bends and opens a contact – the heater switches off. As it cools, the contact closes again, so the temperature swings around the set value.

### Hot-air balloon

Air also expands when it is heated: a cubic metre of air at 100 °C is about a quarter lighter than one at 15 °C. The difference from the cooler air outside carries the balloon – around 700 kg with a 2500 m³ envelope. On hot summer days the difference is smaller. This is one reason why balloons prefer to take off early in the morning; above all, the air is calmer then.

### Ice: water is an exception

Almost all substances contract when they solidify, but water expands by about 9 %. That is why full bottles burst in the freezer, water pipes freeze and burst and frost splits rocks. Ice is lighter than water and floats: only just over a tenth of an iceberg sticks out of the sea.

### A hole gets bigger when heated

A plate with a round hole is heated. Some expect the metal to grow inwards and the hole to shrink. It does not: **all lengths in the body grow in the same proportion**, including the rim and the diameter of the hole. The hole expands exactly as if it were filled with the same material. A hole of 80 mm diameter in aluminium becomes $23.1 \cdot 10^{-6}\,\tfrac{1}{\text{K}} \cdot 80\,\text{mm} \cdot 80\,\text{K} \approx 0.15\,\text{mm}$ wider when heated by 80 K. That is why a stuck metal lid comes off a jar more easily under hot water.

### Twice as long, twice as much

$\Delta L$ is proportional to the original length $L_0$. Every metre of a rod grows by the same amount for the same heating. A rod twice as long has twice as many metres and therefore grows twice as much. The **ratio** $\Delta L / L_0 = \alpha \cdot \Delta T$ does not depend on the length.

### Particles, mass and density

The particles themselves do **not get bigger** when heated. They vibrate more strongly and therefore keep a little more distance on average. No particles are added: the **mass stays the same**, the volume grows, so the **density** falls.

### Linear and volume expansion

In a solid every edge grows by the factor $1 + \alpha \cdot \Delta T$. The volume then grows by about $3\alpha \cdot \Delta T$. For liquids and gases one uses the **volume expansion coefficient** $\gamma$:

$$
\Delta V = \gamma \cdot V_0 \cdot \Delta T
$$

If a vessel is filled to the brim, only the excess overflows on heating: the vessel grows too, leaving $\Delta V = (\gamma_\text{liquid} - 3\alpha_\text{vessel}) \cdot V \cdot \Delta T$. For gases the straight line only holds in **kelvin**: from 20 °C to 40 °C the volume does not double, it grows by about 7 %.

### How accurate are the values?

The expansion coefficients are typical values from formula collections (Invar: textbook value) and depend on the exact alloy and temperature. The density of water follows the formula by Tanaka and co-workers (2001) for air-free water at standard pressure. Model calculations: air as an ideal gas at standard pressure, bimetal layers of equal thickness, a schematic temperature profile in the lake and invented heating values for the iron. The maximum temperatures 110, 150 and 200 °C belong to the ironing symbols with one, two and three dots.

### Continue with other simulations

[Gas laws](../gas-laws/) (pressure, volume and temperature), [Particle model and temperature](../particle-model-temperature/), [Conduction, convection, radiation](../conduction-convection-radiation/) and [Density, floating, buoyancy](../../mechanics/density-floating-buoyancy/).

## Try it

- [Hot-air balloon](?mode=ballon&bvol=2500&bto=15&bti=100&blast=600) and [hot summer day](?mode=ballon&bvol=2500&bto=35&bti=80&blast=600): when does the balloon rise?
- [Full bottle in the freezer](?mode=eis&ifill=95&isalt=1) and [with room](?mode=eis&ifill=80&isalt=0): how much room does the ice need?
- [Aluminium vs steel](?mode=fest&mat=aluminium&t=80), [steel bridge](?mode=fest&mat=steel&L0=100&t=60)
- [Heat a gas](?mode=gas&t=80), [cool a gas](?mode=gas&t=-20)
- [Thermometer at 80 °C](?mode=fluessig&t=80) and [at 2 °C](?mode=fluessig&t=2)
- [Bridge in winter](?mode=alltag&av=bruecke&jt=-20), [in midsummer](?mode=alltag&av=bruecke&jt=50), [rails at 50 °C](?mode=alltag&av=schiene&jt=50), [power line](?mode=alltag&av=leitung&jt=40)
- [Iron](?mode=thermostat&set=200&hy=12): press “Switch on”. Compare with [silk](?mode=thermostat&set=110&hy=12).
- [Rod twice as long](?mode=fest&fv=laenge&mat=copper&L0=10&t=80): compare the increases.
- [Plate with a hole](?mode=fest&fv=loch&mat=aluminium&t=100): does the hole get bigger or smaller?
- [Particles when heated](?mode=fest&fv=teilchen&mat=aluminium&t=100): what grows, what stays the same?
- [1 L of steel, ethanol and air](?mode=fluessig&fl=vergleich&t=80): what expands most?
- [Density of water from 0 to 10 °C](?mode=wasser&wv=dichte&wt=0): at which temperature does 1 kg take up the least space?
- [Practice](?mode=ueben&qn=1): twelve kinds of tasks on two levels.
- [Lake in autumn](?mode=wasser&luft=8), [in winter](?mode=wasser&luft=-6)

## Exercises

**1. Bridge in summer.** A steel bridge is 100 m long at 20 °C ($\alpha = 11.7 \cdot 10^{-6}\,\tfrac{1}{\text{K}}$). How much longer is it at 60 °C? [Load exercise](?mode=fest&mat=steel&L0=100&t=60&_hide=1)

<details><summary>Show solution</summary>

$\Delta L = 11.7 \cdot 10^{-6} \cdot 100 \cdot 40\,\text{m} \approx 4.7\,\text{cm}$.

</details>

**2. Bimetal.** Aluminium on top, steel below, heated. Which way does it bend? [Load exercise](?mode=fest&mat=aluminium&t=80&_hide=1)

<details><summary>Show solution</summary>

Aluminium expands more, so the strip bends **downwards** towards the steel side.

</details>

**3. Gas in a cylinder.** 1 L of air is heated at constant pressure from 20 °C to 80 °C. New volume? [Load exercise](?mode=gas&t=80&_hide=1)

<details><summary>Show solution</summary>

$V = 1\,\text{L} \cdot \frac{353}{293} \approx 1.20\,\text{L}$.

</details>

**4. Fish in winter.** Why doesn't a deep lake freeze to the bottom?

<details><summary>Show solution</summary>

Water at 4 °C is densest and stays at the bottom; colder water stays on top, freezes, and the floating ice insulates the lake.

</details>

**5. Rails in summer.** A 30 m rail has an 11 mm gap at 20 °C. At what temperature does the gap close? ($\alpha = 11.7 \cdot 10^{-6}\,\frac{1}{\text{K}}$) [Load task](?mode=alltag&av=schiene&jt=50&_hide=1)

<details><summary>Show solution</summary>

$\Delta T = \frac{0.011\,\text{m}}{11.7 \cdot 10^{-6}\,\frac{1}{\text{K}} \cdot 30\,\text{m}} \approx 31\,\text{K}$, so at about 51 °C.

</details>

**6. Thermostat.** The iron is set to 150 °C and the switching gap is 12 K. At which temperatures does the heating switch off and on again? [Load exercise](?mode=thermostat&set=150&hy=12&_hide=1)

<details><summary>Show solution</summary>

Off at $150 + 6 = 156\,°\text{C}$, on at $150 - 6 = 144\,°\text{C}$.

</details>

## Ideas for teaching

- **Experiments:** ball-and-ring experiment, bimetal strip over a candle flame, balloon on a bottle in warm water.
- **Everyday life:** why do power lines sag more in summer? Why do full water bottles burst in the freezer?
- **Links:** Gay-Lussac’s law and the Kelvin scale in the simulation “Gas laws”.
- **Common mistake:** in a bimetal not just one metal expands – both do, just by different amounts.
