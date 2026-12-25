## What is it about?

Heat always flows by itself from the **warmer** to the **colder** body until both are equally warm. There are three ways.

### Temperature, heat and heat flow

These three words mean different things:

- **Temperature** ($\vartheta$ in °C, $T$ in K) tells how vigorously the particles move on average.
- **Heat** $Q$ (in joules) is energy that passes from one body to another because of a temperature difference. A body does not "contain heat", it has internal energy.
- **Heat flow** $P = Q / t$ (in watts) tells how much heat flows each second.

Cold is not a quantity of its own: "cold" never flows in, heat flows out.

### Conduction

Particles at the hot end vibrate strongly and bump their neighbours, so energy travels through the material **without the material moving**. Metals such as copper and aluminium conduct heat very well; wood, glass, polystyrene and above all air conduct it badly – they are **insulators**. The measure is the **thermal conductivity** $\lambda$. When heat flows through a layer of thickness $l$ and area $A$, in steady state

$$
P = \lambda \cdot A \cdot \frac{\Delta T}{l}
$$

### Why does metal feel colder than wood?

If both have been in the same room for a long time they are at **the same temperature**. Our skin does not measure the temperature of the object but how warm it gets itself at the point of contact. Metal carries heat away quickly, wood hardly. A rough measure is the thermal effusivity $b = \sqrt{\lambda \rho c}$; for the first moment approximately

$$
\vartheta_\text{contact} = \frac{b_\text{skin}\,\vartheta_\text{skin} + b\,\vartheta}{b_\text{skin} + b}
$$

In a hot sauna it is the other way round: metal supplies heat quickly and feels hotter. How much heat a material stores is shown in [calorimetry](../../../chemistry/energetics/calorimetry/); the motion of particles in the [particle model of temperature](../particle-model-temperature/).

### Convection

In liquids and gases the material itself moves: heated water expands, becomes lighter and **rises**; cold water sinks at the sides. The flow **carries the heat** with it. Radiators, hair dryers, wind and ocean currents all work this way.

It is not "heat" that rises but **warm water** or **warm air**, because its density is smaller than that around it. Heated from above, the warm water stays on top; without gravity there is no buoyancy. At the coast the land warms faster than the sea during the day: air rises over the land and a **sea breeze** blows below. At night the flow reverses (**land breeze**). On the expansion of water see [thermal expansion and the anomaly](../thermal-expansion-anomaly-of-water/), on gases the [gas laws](../gas-laws/).

### Radiation

Every body emits infrared radiation – the hotter, the **much** more, even through a vacuum. Stefan–Boltzmann law: $P = \varepsilon \cdot \sigma \cdot A \cdot T^4$ with $\sigma \approx 5.67 \cdot 10^{-8}\,\tfrac{\text{W}}{\text{m}^2\text{K}^4}$. Matt black surfaces radiate (and absorb) a lot, emissivity $\varepsilon \approx 1$; shiny metal hardly at all, $\varepsilon \approx 0.05$. That is why a rescue blanket is silver and a vacuum flask is mirrored inside.

The **surroundings** radiate too and the body absorbs some of it. Net, the difference counts, with both temperatures in kelvin:

$$
P_\text{net} = \varepsilon \cdot \sigma \cdot A \cdot (T^4 - T_s^4)
$$

If the body is colder than its surroundings, $P_\text{net}$ is negative: it warms up. Dark surfaces do not radiate less but more. More on kinds of radiation in the [electromagnetic spectrum](../../oscillations-and-waves/electromagnetic-spectrum/), on the Earth in the [greenhouse effect](../greenhouse-effect-radiation-budget/).

### Insulation

The **U-value** says how many watts pass per square metre and kelvin: $P = U \cdot A \cdot \Delta T$. The smaller $U$, the better. A polystyrene layer contains a lot of trapped air and lowers the U-value dramatically.

**Windows** are a house’s weak points. Single glazing has $U \approx 5.8\,\frac{\text{W}}{\text{m}^2 \cdot \text{K}}$, modern triple glazing only about $0.7$: gas between the panes conducts poorly, and a very thin metal coating reflects heat radiation back into the room.

### Everyday: why does tea stay hot in a vacuum flask?

Hot tea loses heat in all three ways: through the wall of the mug (**conduction**), with warm air and steam above the open surface (**convection** and evaporation) and as **radiation**. The bigger the temperature difference, the faster it cools – first quickly, then more and more slowly (Newton’s law of cooling):

$$
T(t) = T_U + (T_0 - T_U) \cdot e^{-k t}
$$

A **lid** keeps the warm air and steam in; a **double-walled** mug has an insulating layer of air; a **vacuum flask** has a vacuum between its walls (no particles, so no conduction or convection) and **silvered** walls that reflect radiation. What is left is mainly conduction through the neck and stopper.

### Everyday: clothing and wind

At rest the body produces about 100 W of heat, considerably more when walking briskly. It is given off through the skin: by conduction, convection and radiation. Clothing insulates because it holds air between the fibres – like a house wall with insulation. Wind blows away the warm layer of air at the surface, which is why a windy day feels colder than a still one at the same temperature. The simulation ignores sweating and uses P = A · ΔT / (R_clothing + R_air).

**Does a sweater make you warm?** No. It makes no heat, it only slows the heat flow. The same woollen cloth that keeps us warm makes an ice cube melt **more slowly**. The simulation assumes a 20 g cube, a surface that stays the same and dry wool.

### Solar collector

A flat-plate collector on the roof uses all three kinds of heat transfer: a black absorber swallows the sunlight, conduction carries the heat into the water, and a glass pane reduces losses by convection and thermal radiation. The hotter the water compared with the air, the more is lost again – the efficiency drops.

### Limits of the model

All numbers are **approximate**. Thermal conductivities are rounded table values and differ noticeably with grade, alloy or moisture (aluminium alloys conduct worse than pure aluminium). Emissivities depend on the surface. The rod loses no heat sideways. The contact temperature holds only for the first moment and without blood flow. The flow pictures are schematic, not calculated. The tea follows a fixed Newton law and the shares of the three paths are rough estimates. For the collector, heat gained from warmer air is not counted. The wall ignores thermal bridges and moisture.

## Try it

- [Winter walk in the wind](?mode=koerper&kclo=2&kta=-5&kv=6&kakt=gehen) and [T-shirt at 5 °C](?mode=koerper&kclo=0.5&kta=5&kv=0&kakt=ruhe): how much clothing do you need so you do not get cold?
- [Collector in summer](?mode=kollektor&sg=800&stc=50&sta=20&sglas=1&sschw=1) and [no glass, bare sheet metal](?mode=kollektor&sg=800&stc=50&sta=20&sglas=0&sschw=0): what do glass and black paint do?
- [Copper](?mode=leitung&mat=copper) and [wood](?mode=leitung&mat=wood&raffer=10000): how long does it take for the right-hand end to get warm?
- [Pot of water](?mode=stroemung): where does the water rise, where does it sink?
- [Hotplate](?mode=strahlung&tk=500): compare the surfaces.
- [Old wall](?mode=daemmung&di=0) and [insulated](?mode=daemmung&di=16): look at the temperature profile in the wall.
- [Single glazing](?mode=daemmung&bau=fenster&fen=einfach&fa=4&ta=-5) and [triple glazing](?mode=daemmung&bau=fenster&fen=dreifach&fa=4&ta=-5): how many kWh does the window save on a winter day?
- [Bare surface](?mode=strahlung&tk=200&surf=0.05) and [human](?mode=strahlung&tk=34&surf=0.95): how much does our skin radiate?
- [Tea in a mug](?mode=abkuehlen&gef=becher&t0=85&dauer=60): press “Start”. When has the tea cooled to 50 °C?
- [Vacuum flask over 6 hours](?mode=abkuehlen&gef=thermos&t0=85&dauer=360): how warm is the tea still in the afternoon?
- [Five rods in a race](?mode=leitung&vers=alle&th=100&raffer=1000): in which rod does the heat travel fastest?
- [Touching at 20 °C](?mode=leitung&vers=anfassen&rt=20) and [in the sauna](?mode=leitung&vers=anfassen&rt=80): predict first what feels colder or hotter.
- [Heated from the top](?mode=stroemung&sz=topf&ho=oben&heiz=80) and [without gravity](?mode=stroemung&sz=topf&ho=unten&gr=0&heiz=80): why is there no convection?
- [Sea breeze](?mode=stroemung&sz=see&nacht=0) and [land breeze](?mode=stroemung&sz=see&nacht=1): where does the air rise?
- [Cold body in warm surroundings](?mode=strahlung&tk=20&tu=100): what does the net power show?
- [Ice cube in wool](?mode=koerper&kw=eis&wd=1): which cube is gone first?
- [Practice](?mode=ueben&qn=1): twelve kinds of task on two levels.

## Exercises

**1. Copper or wood?** A rod 20 cm long, 1 cm² cross-section, joins 100 °C and 20 °C. Heat flow for copper ($\lambda = 390$) and wood ($\lambda = 0.13$)? [Load exercise](?mode=leitung&mat=copper&th=100&_hide=1)

<details><summary>Show solution</summary>

Copper 15.6 W, wood about 0.005 W – 3000 times less.

</details>

**2. Radiation.** A matt black surface ($\varepsilon = 0.95$) at 200 °C – power per m²? And at 500 °C? [Load exercise](?mode=strahlung&tk=200&_hide=1)

<details><summary>Show solution</summary>

About 2.7 kW and 19 kW – seven times as much, because $(773/473)^4 \approx 7.1$. Use kelvin!

</details>

**3. Is insulation worth it?** 10 m² of brick wall (24 cm, $\lambda = 0.8$), 20 °C inside, −5 °C outside. Loss without and with 16 cm polystyrene ($\lambda = 0.035$)? $R_\text{si} = 0.13$, $R_\text{se} = 0.04$. [Load exercise](?mode=daemmung&dw=24&di=0&ta=-5&_hide=1)

<details><summary>Show solution</summary>

Without: $U \approx 2.13$, $P \approx 532\,\text{W}$. With: $U \approx 0.20$, $P \approx 50\,\text{W}$.

</details>

**4. Which kind of transfer?** Match: radiator under the window – sunburn – hot pan handle – vacuum flask with a mirror layer.

<details><summary>Show solution</summary>

Radiator: mainly **convection**. Sunburn: **radiation**. Pan handle: **conduction**. Vacuum flask: the mirror layer stops **radiation**, the vacuum stops **conduction** and **convection**.

</details>

**5. Replacing a window.** A 4 m² single-glazed window ($U = 5.8$) is replaced by triple glazing ($U = 0.7$). Outside −5 °C, inside 20 °C. How many kWh are saved per day? [Load task](?mode=daemmung&bau=fenster&fen=dreifach&fa=4&ta=-5&_hide=1)

<details><summary>Show solution</summary>

Before: $5.8 \cdot 4 \cdot 25\,\text{W} = 580\,\text{W}$, after: $70\,\text{W}$. Saving $510\,\text{W} \cdot 24\,\text{h} \approx 12.2\,\text{kWh}$ per day.

</details>

**6. Cooling tea.** Tea at 85 °C cools in an open mug with $k = 0.024\,\frac{1}{\text{min}}$, room at 20 °C. How warm is it after 30 minutes? [Load task](?mode=abkuehlen&gef=becher&t0=85&dauer=60&_hide=1)

<details><summary>Show solution</summary>

$T = 20\,°\text{C} + 65\,\text{K} \cdot e^{-0.72} \approx 51.6\,°\text{C}$.

</details>

## Ideas for teaching

- **Predict:** before the [touching experiment](?mode=leitung&vers=anfassen&rt=20) let the class vote which cube "is colder", then check with thermometers.
- **Wool and ice:** two ice cubes, one wrapped; write down the class's prediction first.

- Rods of different metals coated with wax, heated at one end.
- A drop of ink in a beaker heated from below shows convection.
- Compute the heating energy saved in a winter and compare with a real heating bill.
- Climate: the Earth loses heat to space only by radiation – this leads on to the greenhouse effect.
- Two identical mugs of hot water, one with a lid: measure every 5 minutes and compare the curves with the simulation.
- Common mistake: cold does not “creep in” – heat always flows from warm to cold.
