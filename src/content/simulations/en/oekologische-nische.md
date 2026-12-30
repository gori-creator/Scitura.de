---
description: Environmental factors and the ecological niche to try out. Tolerance curve, temperature gradient trough, competition, grasses and trees, water birds on a lake, body temperature and practice tasks.
---

## What is it about?

Every living thing needs certain conditions. **Environmental factors** act on it.

- **Abiotic factors** belong to the non-living environment: temperature, light, water, salt content, pH.
- **Biotic factors** come from living things: food, predators, competitors, parasites, diseases.

### The tolerance curve

The curve shows how active a species is at one factor, here the water temperature.

| Term | Meaning |
|---|---|
| Minimum | below it the species cannot live |
| Optimum | here it is most active in the model |
| Maximum | above it the species cannot live |
| Preferred range | the animals prefer to stay here |
| Pessimum | close to minimum or maximum: living is possible, reproducing usually not |

In the model **pessimum** means less than 20 % activity.

| Fish (typical values) | Minimum | Optimum | Maximum | Preferred range |
|---|---|---|---|---|
| Brown trout | 0 °C | 13 °C | 25 °C | about 9 to 17 °C |
| Carp | 2 °C | 24 °C | 36 °C | about 18 to 28 °C |

### The temperature gradient trough

One end of a metal trough is cold and the other warm (5 to 45 °C). 40 insects are spread out. After a while most of them gather in their preferred range: **house crickets** at about 28 to 34 °C, **firebugs** at about 24 to 30 °C. The total always stays 40.

### Competition

Two species that need the same thing **compete**. They do not have to fight. Paramecia simply use up the food.

- **Competitive exclusion:** *P. aurelia* displaces *P. caudatum*, because both eat the same bacteria.
- **Competition avoidance:** *P. caudatum* and *P. bursaria* both remain. *P. bursaria* mainly eats yeast at the bottom, *P. caudatum* bacteria in the open water.

Experiments of this kind with paramecia became known through G. F. Gause. The model uses the **Lotka-Volterra equations** (advanced):

$$\frac{dN_1}{dt} = r_1 N_1 \cdot \frac{K_1 - N_1 - \alpha_{12} N_2}{K_1}$$

Here $N$ is the amount, $r$ the growth rate, $K$ the capacity and $\alpha_{12}$ the inhibition by the second species.

### Physiological and ecological potential

The **physiological potential** shows what a species can bear **alone**. The **ecological potential** shows where it occurs **with competition**.

- **Grasses** (water table experiment from Hohenheim): alone, false oat-grass, upright brome and meadow foxtail all grow best 20 to 40 cm above the water table. Together, foxtail wins on wet ground, false oat-grass at about 50 cm and brome on dry ground (over 100 cm). The curves are schematic.
- **Trees** (scheme after Ellenberg, much simplified): the beech wins on average soils. Alone, the Scots pine grows almost anywhere, but with competition only on very dry, or wet and acidic, soil. The black alder wins on wet soil that is not very acidic. The pedunculate oak holds on at drier and wetter margins with acidic soil.

### The ecological niche

The **ecological niche** is the sum of all demands of a species on its environment. It is **not a place**. Water birds with different niches live on the same lake:

| Bird | Food | Foraging depth (typical) |
|---|---|---|
| Grey heron | fish, frogs | up to about 0.5 m (wades) |
| Mallard | plants, small animals | up to about 0.4 m (dabbles) |
| Mute swan | water plants | up to about 0.9 m |
| Tufted duck | mussels | about 1 to 5 m (dives) |
| Great crested grebe | small fish | about 1 to 6 m (dives) |

The differences were not planned. They arose through **selection** on existing differences.

### Warm-blooded and cold-blooded

The house mouse is **warm-blooded**: its body stays at about 37 °C. In the cold it needs more energy. The sand lizard is **cold-blooded**: without basking, its body is as warm as its surroundings.

## How to use it

- **Tolerance curve:** choose a fish and drag the point on the curve. Compare with “Both fish”.
- **Temperature trough:** choose an insect and watch.
- **Paramecia:** choose a culture. The line in the chart shows the day.
- **Grasses in the bed:** compare “alone” and “together”, drag the line in the bed.
- **Trees in the forest:** tap a tree. Pale means “grows alone”, strong means “wins”.
- **Niches at the lake:** tap birds and compare food and foraging depth.
- **Body temperature:** drag the point in the chart.
- **Practice:** tasks on two levels.

## Limits of the model

- All curves are **smoothed models**. Real values vary with age, acclimatisation and origin.
- Only **one factor** changes at a time. In nature many act together.
- Colours and sizes of the tiny animals are not to scale.
- The depth axis at the lake is not evenly spaced.
- The energy need of the mouse is only schematic.
- No animals are harmed in the model. The animals in the trough can move away freely. The simulation is **not a guide** to experiments with animals at home.

## Try it out

1. Drag the brown trout from 13 °C to 23 °C. What does the fish do? [Load example](?mode=kurve&temp=13)
2. Show both fish. Which one tolerates the wider span? [Load example](?mode=kurve&zwei=1)
3. Let the crickets choose. [Load example](?mode=orgel&art=heimchen)
4. Compare the paramecium cultures. [Load example](?mode=konk&mit=aurelia-caudatum)
5. Switch the grasses from “alone” to “together”. [Load example](?mode=gras&zus=0)
6. Which bird searches deepest? [Load example](?mode=see&vogel=haubentaucher)

## Tasks

### Task 1: Read the curve

Read the approximate minimum, optimum and maximum for the brown trout. [Load task](?mode=kurve&tier=forelle&temp=8&_hide=1)

<details>
<summary>Show solution</summary>

Minimum 0 °C, optimum about 13 °C, maximum 25 °C.

</details>

### Task 2: Two fish

Which fish has the wider tolerance range? Calculate the widths. [Load task](?mode=kurve&zwei=1&_hide=1)

<details>
<summary>Show solution</summary>

Brown trout: a span of $25 - 0 = 25$ °C. Carp: a span of $36 - 2 = 34$ °C. The carp has the wider range.

</details>

### Task 3: Temperature trough

Where do the crickets gather? What is this range called? [Load task](?mode=orgel&art=heimchen&z=100&_hide=1)

<details>
<summary>Show solution</summary>

Most sit between about 28 and 34 °C. This is the preferred range.

</details>

### Task 4: Work out the share

In a trough, 30 of 40 animals are in the preferred range. What percentage is that?

<details>
<summary>Show solution</summary>

$30 \div 40 = 0.75$, so 75 %.

</details>

### Task 5: The same food

*P. aurelia* and *P. caudatum* grow in one vessel. Guess first what happens, then check. [Load task](?mode=konk&mit=aurelia-caudatum&_hide=1)

<details>
<summary>Show solution</summary>

*P. caudatum* decreases after a few days and is almost gone at the end. *P. aurelia* copes better with little food. This is competitive exclusion.

</details>

### Task 6: Living together

Why can *P. caudatum* and *P. bursaria* persist together? [Load task](?mode=konk&mit=caudatum-bursaria&_hide=1)

<details>
<summary>Show solution</summary>

They mainly use different food and places: *P. bursaria* yeast at the bottom, *P. caudatum* bacteria in the open water.

</details>

### Task 7: Grasses

Where does each of the three grasses win when they grow together? [Load task](?mode=gras&zus=1&_hide=1)

<details>
<summary>Show solution</summary>

Meadow foxtail on wet ground (under 20 cm), false oat-grass at about 50 cm, upright brome on dry ground (over 100 cm).

</details>

### Task 8: At the lake

What does the tufted duck eat, and how deep does it search? [Load task](?mode=see&vogel=reiherente&_hide=1)

<details>
<summary>Show solution</summary>

Mussels, about 1 to 5 m deep. It dives.

</details>

### Task 9: Cold morning

The air is at 10 °C. What are the body temperatures of a lizard that has not basked and of a mouse? [Load task](?mode=koerper&ut=10&_hide=1)

<details>
<summary>Show solution</summary>

The lizard about 10 °C, the mouse about 37 °C. For this the mouse needs more energy than on a warm day.

</details>

### Task 10: The Scots pine

Where does the Scots pine win against other trees? [Load task](?mode=baum&art2=kiefer&_hide=1)

<details>
<summary>Show solution</summary>

On very dry soils and on wet, acidic soils. Alone it could grow almost anywhere.

</details>

## Teaching ideas

- **Drawing curves:** the class draws a tolerance curve from its own words and marks minimum, optimum and maximum.
- **Describing a niche:** for one bird at the lake, collect food, place and time of searching.
- **Watch without disturbing:** observe water birds from a distance and note how they search.
- **Typical misconceptions:**
  - “The niche is a place.” It describes the demands of a species.
  - “A species always lives at its optimum.” Competition can push it elsewhere.
  - “In the pessimum everything is dead.” The species still lives but usually does not reproduce.
  - “Competition means fighting.” Often only the same food is used up.
  - “Species divide up food on purpose.” The differences arose through selection.
- Related simulations: [Predators and prey](../predators-and-prey/) and [Selection](../../evolution/natural-selection/).
