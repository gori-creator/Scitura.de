---
description: From light to nerve signal – a rod cell in the dark and in light, the signal chain from rhodopsin to the ion channel, amplification, receptor potential and dark adaptation. With tasks.
---

## What is it about?
A **rod** is a light receptor cell of the retina. It has an **outer segment** with many membrane discs, an **inner segment** with mitochondria, the cell body with the nucleus and a **synapse**. The visual pigment **rhodopsin** sits in the discs. The structure of the retina and colour vision are shown in the simulation **Eye and vision**, transmission at the synapse in the simulation **Synapse**.

## In the dark and in light
Unlike what you might expect, the cell is not resting in the dark:

| | in the dark | in light |
|---|---|---|
| cGMP | much | little |
| cation channels | open (Na⁺, Ca²⁺ flow in) | closed |
| membrane voltage | about −35 mV (dark −30 to −40 mV) | down to about −60 mV |
| transmitter glutamate | much | little |

Light therefore makes the voltage **more negative** (hyperpolarisation). Some textbooks also give −70 mV. The response is **graded**: the more light, the larger the change, up to a limit. Rods do not fire action potentials.

## The signal chain
1. A photon hits **rhodopsin**.
2. The pigment part retinal changes shape: **metarhodopsin II** forms.
3. It activates many **transducins** (a G protein) one after another.
4. Active transducin switches on **phosphodiesterase**.
5. The enzyme breaks down **cGMP** into GMP.
6. Without cGMP the **channels** close.

Here cGMP is a **second messenger** inside the cell. To be ready again, the chain is switched off and new cGMP is made. Calcium takes part in this too. The simulation does not show these steps.

## Amplification
One rhodopsin activates many transducins, each activated phosphodiesterase breaks down many cGMP. In the model

$$N = p \cdot v_1 \cdot v_2$$

with p photons, v₁ transducins per rhodopsin and v₂ broken-down cGMP per transducin. With 100 × 100 this is 10 000 cGMP per photon. **The numbers are chosen.** In real cells they depend on the species. A rod can respond to a single photon (Rieke and Baylor).

## Voltage and light intensity (model)
$$U = -35\,\mathrm{mV} - 25\,\mathrm{mV} \cdot \frac{I}{I + 30}$$

I is the number of photons per flash. At I = 30 half of the largest possible change is reached. The shape of the trace over time is also a model.

## Into the dark
**Cones** adapt quickly, **rods** more slowly, but they become much more sensitive. That is why the threshold curve has a **kink** (Kohlrausch kink). After about 40 minutes the final value is nearly reached. Where exactly the kink lies depends on the person and the measurement; in the model it is about 8 minutes.

## Other sensory cells
In smell, hearing and touch a stimulus also changes how permeable channels are. In these three examples they open and the voltage rises. Smell works like vision via a G protein; in hearing and touch the channels are pulled open mechanically.

## Controls
- **Light and dark:** switch the light and compare channels, synapse and voltage.
- **Signal chain:** order the cards by dragging, tapping or with the arrows, then watch step by step and let one link fail.
- **Amplification, membrane voltage:** move the sliders, fire flashes, collect points.
- **Into the dark, other sensory cells:** drag the time, mark the kink, guess first for the sensory cells.
- **Practice:** 16 kinds of tasks on two levels.

## Limits of the model
- The shapes are **models**. Sizes and numbers are greatly simplified; in real cells only a small part of the channels is open in the dark.
- Voltage formula, amplification numbers, threshold curves and time course are chosen.
- A “failed link” is a thought experiment.
- Never look into the sun, a laser or other bright light sources.

## Try it
1. Switch the light on and watch the channels and the transmitter. [Load example](?mode=zelle&licht=1)
2. Order the six links of the chain. [Load example](?mode=kette&s=0)
3. Let phosphodiesterase fail and predict the outcome. [Load example](?mode=kette&s=6&aus=pde)
4. Collect points with several flash strengths. [Load example](?mode=span&i=1&pk=1)
5. Go into the dark and find the kink. [Load example](?mode=adapt&t=0.5)
6. Compare hearing with vision. [Load example](?mode=vergl&typ=hoeren)

## Tasks
### Task 1: Dark and light
Predict what channels, transmitter and voltage look like in light. [Load task](?mode=zelle&licht=1&_hide=1)

<details>
<summary>Show solution</summary>

The channels are closed, little glutamate is released, the voltage falls to about −60 mV.

</details>

### Task 2: Order the chain
Put the six links into the correct order. [Load task](?mode=kette&s=0&_hide=1)

<details>
<summary>Show solution</summary>

Rhodopsin, metarhodopsin II, transducin, phosphodiesterase, less cGMP, channels close.

</details>

### Task 3: Amplification
Calculate how many cGMP are broken down per photon in the model if v₁ = 100 and v₂ = 100. [Load task](?mode=verst&p=1&v1=100&v2=100&_hide=1)

<details>
<summary>Show solution</summary>

100 × 100 = 10 000 cGMP.

</details>

### Task 4: Calculate the voltage
Calculate U in the model for I = 30 photons. [Load task](?mode=span&i=30&_hide=1)

<details>
<summary>Show solution</summary>

U = −35 mV − 25 mV × 30/60 = −47.5 mV.

</details>

### Task 5: The kink
Explain why the threshold curve of dark adaptation has a kink. [Load task](?mode=adapt&t=3&_hide=1)

<details>
<summary>Show solution</summary>

At first the cones are more sensitive and set the threshold. The rods adapt more slowly but become more sensitive. From the crossing point they set the threshold.

</details>

### Task 6: Another sense
Do the channels open or close in touch? Give a reason. [Load task](?mode=vergl&typ=tasten&_hide=1)

<details>
<summary>Show solution</summary>

They open: pressure stretches the membrane, stretch-sensitive channels open and cations flow in.

</details>

## Ideas for lessons
- **Experience dark adaptation:** darken the room and note after 1, 5 and 10 minutes what you can make out. Remove trip hazards first and stay seated.
- **Colour in dim light:** name coloured papers in weak light and check later in bright light.
- **No tests on eyes:** do not shine lamps or lasers into eyes and do not use eyesight tests as a diagnosis.
- **Role play of the chain:** groups play the links; one person “fails”.
- **Typical misconceptions:**
  - “In the dark the cell rests.” – Then current flows and transmitter is released.
  - “Rods fire action potentials.” – Their response is graded.
  - “Each photon opens one channel.” – Light closes many channels through a chain.
  - “Lots of carrots give sharp eyes.” – Only a lack of vitamin A harms vision in dim light.
