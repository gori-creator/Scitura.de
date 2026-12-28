---
description: What does photosynthesis depend on? Count gas bubbles from waterweed, explore the light curve with its compensation point, the effect of CO₂ and temperature, the limiting factor, a greenhouse and tasks.
---

## What is it about?

In **photosynthesis** a plant uses light to make glucose from carbon dioxide and water. Oxygen is produced in the process. The cycle of substances and the equation are shown in the simulation [Cellular respiration and photosynthesis](../../../chemistry/chemical-reaction/respiration-and-photosynthesis/). Here the focus is on **what the rate depends on**: light, CO₂ and temperature.

### Gross, net and respiration

Plants respire **day and night**. In cellular respiration they release CO₂. What you measure on a leaf in the light is therefore the difference:

$$\text{net photosynthesis} = \text{gross photosynthesis} - \text{respiration}$$

The leaf only gains glucose if the net value is greater than zero.

### Light

- **Dark:** only respiration, the leaf releases CO₂.
- **Light compensation point:** uptake and release are equal. Both processes are running, they just balance each other.
- **More light:** at first photosynthesis rises almost evenly.
- **Light saturation:** the curve levels off. More light brings almost nothing, another factor is limiting.

The same tree has different leaves (model values):

| | Sun leaf | Shade leaf |
|---|---|---|
| Structure | thick, often several layers of palisade cells | thin, usually one layer |
| Respiration | 1.5 | 0.3 |
| Compensation point | about 31 | about 6 |
| Maximum value (gross) | 25 | 8 |

In weak light the shade leaf is ahead, in strong light the sun leaf. Respiration and maximum value are given in µmol of CO₂ per m² and second, light in µmol of photons per m² and second. Full midday sun gives about 2000.

### CO₂ and temperature

The air contains about 420 ppm of CO₂, which is 0.042%. In strong light more CO₂ brings clearly more photosynthesis, in weak light hardly any.

Many **enzymes** are involved in photosynthesis. In the cold they work slowly, in the heat they lose their effect. In between lies the **temperature optimum**. In the range shown, respiration keeps getting stronger with warmth. The simulation [Enzymes](../enzymes/) tells you more about this.

### The limiting factor

Photosynthesis is slowed down mainly by the factor that is least favourable. It is called the **limiting factor**. Improving a different one changes little. This is used in greenhouses: first check what is limiting at the moment, then add light, supply CO₂ or heat.

## How to use it

- **Experiment: waterweed:** drag the lamp along the rail, choose “Count for one minute” and measure at several distances. You can also change the colour of the light. Hollow points are example values.
- **Light, CO₂, Temperature:** drag in the graph or use the sliders. The thickness of the arrows shows how much CO₂ the leaf takes up and releases.
- **Enlarge weak light** shows the compensation point more closely.
- **Simple** replaces units with words, good for grades 7 and 8.
- **What is limiting?** and **Greenhouse:** drag the three sliders in the picture.
- **Practice:** twelve types of task on two levels.

## Limits of the model

- The calculation is for a **single leaf** of a common group of plants (C3 plants, for example wheat and tomato) with approximate values. Maize works differently.
- Stomata, water shortage and damage from too much light are not included.
- The temperature curve is simplified. Real plants have different optima depending on species and habitat.
- The **number of bubbles** is only a rough measure of oxygen: bubbles differ in size and also contain other gases. The numbers in the experiment are model values without measurement errors.
- For the light colours the amount of light is set to be the same. A real colour filter also weakens the light.
- Yield and effort in the greenhouse are **points**, not prices.
- Molecules, sun and leaf are not drawn to the same scale, and the colours are model colours.

## Try it out

1. Count the bubbles at 40 cm and at 20 cm. [Load example](?mode=versuch&ab=40&lf=weiss)
2. Find the light at which both arrows are equally thick. [Load example](?mode=licht&I=100&blatt=sonne&gr=1)
3. Compare more CO₂ in strong and in weak light. [Load example](?mode=co2&I=1000&C=420)
4. It is bright but cool. Which factor is limiting? [Load example](?mode=grenz&I=1200&C=420&T=8)
5. Find the largest surplus in the greenhouse. [Load example](?mode=haus&I=200&C=420&T=12)

## Tasks

### Task 1: Twice the distance

A lamp is moved from 20 cm away to 40 cm away. How much light still arrives? Does the number of bubbles fall by the same amount? [Load task](?mode=versuch&ab=20&lf=weiss&_hide=1)

<details>
<summary>Show solution</summary>

Only a quarter of the light arrives, because the light decreases with the square of the distance. In the model the number of bubbles falls from 43 to 18 per minute, so not to a quarter: at 20 cm the waterweed was already almost saturated with light.

</details>

### Task 2: Do plants respire during the day?

Someone says: “Plants only respire at night.” Check this with the leaf in strong light. [Load task](?mode=licht&I=1500&blatt=sonne&_hide=1)

<details>
<summary>Show solution</summary>

The arrow for CO₂ release is there even in strong light. Respiration continues, the much stronger photosynthesis just hides it.

</details>

### Task 3: Two leaves

At 50 µmol/(m²·s) of light: which leaf has the greater net uptake of CO₂? And at 1000? [Load task](?mode=licht&I=50&blatt=schatten&gr=1&_hide=1)

<details>
<summary>Show solution</summary>

At 50 the shade leaf (1.8 against 0.9), at 1000 the sun leaf (20.1 against 7.7). The shade leaf respires less and manages with little light, but its maximum value is small.

</details>

### Task 4: More CO₂ in a dim room

In a dim room (50 µmol/(m²·s)) the CO₂ content is raised from 420 to 1000 ppm. Does the plant now grow much faster? [Load task](?mode=co2&I=50&C=420&_hide=1)

<details>
<summary>Show solution</summary>

No. In the model net photosynthesis hardly changes (0.88 to 0.91). Light is limiting.

</details>

### Task 5: A hot summer day

At 1000 µmol/(m²·s) the temperature rises from 25 °C to 40 °C. What happens to gross photosynthesis, respiration and net photosynthesis? [Load task](?mode=temp&I=1000&T=40&_hide=1)

<details>
<summary>Show solution</summary>

Gross photosynthesis falls sharply, respiration rises. In the model the net value is only 1.6 instead of 20.1 µmol/(m²·s).

</details>

### Task 6: What is limiting?

Light 1800 µmol/(m²·s), 420 ppm CO₂, 25 °C: which factor is limiting? [Load task](?mode=grenz&I=1800&C=420&T=25&_hide=1)

<details>
<summary>Show solution</summary>

CO₂. There is plenty of light and the temperature is close to the optimum. 100 ppm more CO₂ brings more than additional light.

</details>

### Task 7: Calculating the compensation point (advanced)

For the sun leaf $P = 25 \cdot (1 - e^{-0.05 \cdot I / 25})$, and respiration is 1.5. At what light level is net photosynthesis zero?

<details>
<summary>Show solution</summary>

$25 \cdot (1 - e^{-0.002 \cdot I}) = 1.5$ gives $e^{-0.002 \cdot I} = 0.94$, so $I = -\ln(0.94) \div 0.002 \approx 31$ µmol/(m²·s).

</details>

## Ideas for lessons

- **Real experiment and simulation together:** place waterweed, with its freshly cut stem pointing upwards, in water with a little sodium hydrogencarbonate and put the lamp at different distances. A glass of water between lamp and plant keeps the heat away. Wait a few minutes before each count.
- **Controlling variables:** discuss why only one factor is changed at a time, and where the lamp changes two factors at once in the real experiment (light and temperature).
- **Which plant?** Nuttall's waterweed (*Elodea nuttallii*) has been on the EU list of invasive species since 2017 and must not be kept or passed on there. Use a different water plant, for example from an aquarium shop. Put leftovers in the bin, not into a pond or stream.
- **Typical misconceptions:**
  - “Plants only respire at night.” – The arrow for release is always there.
  - “More light always helps.” – The curve levels off.
  - “Nothing happens at the compensation point.” – Both arrows are equally thick, not zero.
  - “Plants grow out of soil.” – The carbon comes from the CO₂ in the air, the soil supplies water and minerals.
- **Further topics:** layers of a forest, greenhouses and energy use, C4 plants.
