---
description: Understand and protect biodiversity. Counting species on sample plots, Shannon index, species-area curve, linked habitats, introduced and invasive species, planning conservation and tasks.
---

## What is it about?

**Biological diversity** (biodiversity) has three levels:

| Level | Example |
|---|---|
| Diversity of **genes** | shells of banded snails have different bands |
| Diversity of **species** | 45 species of flowering plants live in a meadow |
| Diversity of **ecosystems** | a valley has a bog, a forest and a stream |

Many species are at risk. In 2019 the Intergovernmental Platform on Biodiversity (IPBES) estimated that about one million of around eight million animal and plant species are threatened with extinction. The main causes are the use of land and sea, direct exploitation (such as hunting and fishing), climate change, pollution and invasive species.

### Counting species

Nobody can count every plant and animal in a meadow. People examine **sample plots** and scale up:

$$\text{number} \approx \frac{\text{animals counted}}{\text{squares examined}} \cdot \text{all squares}$$

With each further square you first find many new species, then fewer and fewer. Rare species are easily missed.

### Diversity is more than the number of species

Two meadows with six species each can differ in diversity. In one all species are equally common, in the other almost all animals belong to one species. The **Shannon index** takes both into account:

$$H = -\sum p_i \cdot \ln p_i$$

Here $p_i$ is the share of species $i$. If all species are equally common, $H = \ln(\text{number of species})$. The **evenness** is $H$ divided by this maximum.

### Area and links

Larger areas have more species: $S = c \cdot A^z$. With $z = 0.25$ about 84 % of the species remain on half the area and about 56 % on a tenth. Very small remnants lose species especially fast.

The **position** counts as well. In a single pond frogs can vanish in a bad year. If there is a way from other ponds, it is colonised again. That is why habitats are linked by hedges, ditches, tunnels and green bridges (**habitat corridors**).

### Introduced species

Species brought to a new area by people after 1492 are called **neobiota** (plants: neophytes, animals: neozoa). Most do not last or do no harm. If a species threatens others it is called **invasive**. The European Union keeps a list of such species. The raccoon and Himalayan balsam are on it.

## How to use it

- **Counting species:** tap squares or examine a random one. Change the area and compare.
- **Comparing diversity:** change the number of species and their distribution with the sliders.
- **How much space do species need?** Drag in the graph.
- **Linking habitats:** tap +, then “Run 40 years”. Each run is a different piece of chance.
- **Introduced species:** tap a species at the top.
- **Planning conservation:** choose measures with at most 6 points.
- **Practice:** 14 kinds of tasks on two levels.

## Limits of the model

- All numbers on the areas are **model values**. A real meadow has many more species, mainly small ones. The animals are strongly enlarged.
- The species-area curve is an average. The value of $z$ depends on the region and the group of species, 0.2 to 0.35 are common. Which species vanishes first is only shown as an example.
- For the ponds, extinction and colonisation are freely chosen probabilities. In reality they depend on weather, diseases and the state of the ponds.
- The “tens rule” for introduced species is disputed. Among vertebrates clearly more succeed.
- In the planning view points are not real costs, and every species really needs more than one or two things.

## Try it out

1. Examine all squares of the flower meadow one by one. When does the last species turn up? [Load example](?mode=zaehlen&ort=wiese&f=5)
2. Compare meadow, lawn and wheat field with the same four squares. [Load example](?mode=zaehlen&ort=rasen&f=05af)
3. Let one species dominate more and more. [Load example](?mode=vielfalt&ar=6&dom=0)
4. Build links until the frogs have a good chance. [Load example](?mode=netz&lauf=1)
5. Help as many species as possible with 6 points. [Load example](?mode=plan)

## Tasks

### Task 1: Scaling up

There are 3 dandelion plants on 4 of 16 squares. About how many are there on the whole area? Why is the number not exact?

<details>
<summary>Show solution</summary>

$3 : 4 \cdot 16 = 12$. Dandelions do not grow equally densely everywhere. Another four squares give another estimate.

</details>

### Task 2: Same number of species

Two meadows have six species each. In meadow A all are equally common, in meadow B one species dominates strongly. Which one is more diverse? [Load task](?mode=vielfalt&ar=6&dom=90&_hide=1)

<details>
<summary>Show solution</summary>

Meadow A. Its Shannon index is larger because the animals are spread more evenly over the species.

</details>

### Task 3: Half the forest

A forest with 100 species loses half its area. Do 50 species remain? [Load task](?mode=flaeche&fl=50&_hide=1)

<details>
<summary>Show solution</summary>

No, in the model about 84 species remain: $100 \cdot 0.5^{0.25} \approx 84$. That is still a loss of 16 species, and it may only become visible years later.

</details>

### Task 4: Why link habitats?

Explain why a tunnel under the road can help although it does not create a single new pond. [Load task](?mode=netz&vb=01&lauf=1&_hide=1)

<details>
<summary>Show solution</summary>

Any pond can become empty in a bad year. With a link, frogs move in from an occupied pond. In this way many small populations secure each other.

</details>

### Task 5: Introduced or invasive?

Classify potato, pineappleweed and Himalayan balsam: only cultivated, established or invasive? [Load task](?mode=neu&art=kamille&_hide=1)

<details>
<summary>Show solution</summary>

Potato: only cultivated. Pineappleweed: established, no known harm. Himalayan balsam: invasive, it takes the light from other plants.

</details>

### Task 6: The best plan

Find a selection with 6 points that helps most species. Which species are left out, and is that all right? [Load task](?mode=plan&_hide=1)

<details>
<summary>Show solution</summary>

Flower strip, old trees, stone pile and late mowing help 10 of 15 species in the model. Without a pond, however, common frog and white stork are missing, without a hedge blackbird, garden spider and peacock butterfly. Whether only the number of species counts or rare species come first is a question of values. Give reasons for your decision.

</details>

### Task 7: Calculating the index (advanced)

A meadow has 20 grasshoppers, 10 bees and 10 snails. Calculate the Shannon index and the evenness.

<details>
<summary>Show solution</summary>

Shares: 0.5, 0.25 and 0.25. $H = -(0.5 \cdot \ln 0.5 + 2 \cdot 0.25 \cdot \ln 0.25) \approx 0.35 + 0.69 = 1.04$. The maximum is $\ln 3 \approx 1.10$, so the evenness is about 0.95.

</details>

## Ideas for lessons

- **Counting on the school grounds:** put a frame of 50 cm × 50 cm down at random several times. Compare the lawn with the edge of a meadow. Do not pull anything out, only watch the animals.
- **Experiencing chance:** every group starts the ponds with the same links but a different run. Collect the results on the board and compare them with the chance shown.
- **Weighing up:** in the planning view groups take different points of view, for example farming, conservation and recreation. Note facts and values separately.
- **Typical misconceptions:**
  - “Biodiversity means many animals.” – It is about different species, not the number of animals.
  - “Half the area, half the species.” – The curve is bent.
  - “All foreign species are harmful.” – Only a small share becomes invasive.
  - “Conservation only happens in nature reserves.” – Hedges, gardens and path edges count too.
- **Further topics:** [Food web and energy flow](../food-web-energy-flow/), [Environmental factors and ecological niche](../ecological-niche/).
