---
description: Speciation to try out. What a species is, how a gorge separates beetles, which barriers keep species apart, genetic drift, Darwin's finches, wheat, crows and tasks.
---

## What is it about?

One species can become two new species. This usually happens very slowly, over many generations. There is no goal. Chance differences exist first. **Selection** sorts them and **chance** plays a part.

### What is a species?

The **biological species concept** says: living things that breed with each other and have **fertile** offspring belong to one species.

| Pair | Offspring | Verdict |
|---|---|---|
| Great Dane and dachshund | fertile | one species (domestic dog) |
| horse and donkey | mule, almost always sterile | two species |
| blackbird and song thrush | practically none | two species |
| carrion and hooded crow | fertile hybrids | disputed: species or subspecies |

The horse has $2n = 64$ chromosomes, the donkey $2n = 62$. The mule (donkey father, horse mother) has $32 + 31 = 63$.

**Limits:** the concept does not work for fossils or for living things without sexual reproduction. Some borders are fuzzy.

### Separation in space

If mountains, a sea or a gorge split a species, each group changes on its own. Mutations, selection and genetic drift add up differences. At some point the groups may no longer fit together. This is called **allopatric speciation**.

The simulation uses the model $D = 100 \cdot (1 - e^{-t/2000})$ for the genetic distance, with $t$ in generations. Below 25 the groups mix again, between 25 and 60 there are hybrids with lower fertility, above 60 they stay separate. With gene flow $D$ stays below 5. These are **model values**.

### Barriers between species

| Barrier | Example |
|---|---|
| time | common frog spawns from February or March, pool frog only in May or June |
| habitat | water pipit in mountains, meadow pipit in meadows and bogs |
| behaviour | chiffchaff and willow warbler sing differently |
| mechanical | mating organs do not fit (beetles) |
| sex cells | a sea urchin's egg coat only accepts its own sperm |
| after fertilisation | mule: able to live, but almost always sterile |

The first five act **before** fertilisation, the last one **after** it.

### Founders and chance

If only a few animals reach an island, they carry just a random selection of the genes (**founder effect**). In small groups allele frequencies fluctuate strongly by chance (**genetic drift**). The model (Wright-Fisher) starts with $p = 0.5$ and $2N$ alleles. After one generation the mean deviation is $\sqrt{p \cdot q / (2N)}$, so 0.11 for $N = 10$ and 0.016 for $N = 500$.

### Darwin's finches

About 15 to 18 finch species live on the Galápagos Islands, depending on the classification. They descend from a common ancestor from the mainland that arrived about 1 to 2 million years ago. The ancestor fanned out into species with different beaks (**adaptive radiation**).

### New species without separation: wheat

Species can also arise in the same place (**sympatric**). In wheat this happened through multiplied chromosomes (**polyploidy**).

| Step | Chromosomes |
|---|---|
| einkorn relative (AA) and wild grass (BB) | $2n = 14$ each |
| hybrid AB | 14, sterile |
| after doubling: emmer (AABB) | $2n = 28$ |
| emmer with goat grass (DD): hybrid ABD | 21, sterile |
| after doubling: bread wheat (AABBDD) | $2n = 42$ |

## How to use it

- **Same species?** Choose a pair of animals and tap a guess.
- **Separation:** press play or drag in the chart. Tap the gorge to build a bridge.
- **Isolation:** drag each card to the matching barrier, or tap the card and then the slot.
- **Founders and chance:** choose 10, 50 or 500 animals and press play.
- **Darwin's finches:** tap a finch and compare beak and food.
- **Wheat:** tap the five steps.
- **Carrion and hooded crow:** drag the place from west to east.
- **Practice:** tasks at two levels.

## Limits of the model

- Speciation has no sharp border. Thresholds and times are **model values**.
- The beetles and their colours are made up and not drawn to scale.
- The founder model leaves out selection and mutation.
- The crow hybrid zone is a simplified profile about 80 km wide (guide value 50 to 100 km).
- The island map is schematic. The finch lines only show common descent.
- The chromosomes are drawn simply. The doubling is not shown in detail.

## Try it

1. Build a bridge after 300 generations. What happens? [Load example](?mode=allo&gen=300&kontakt=1)
2. Keep them apart for 4000 generations, then build the bridge. [Load example](?mode=allo&gen=4000&kontakt=1)
3. Switch on gene flow. How large does $D$ get? [Load example](?mode=allo&gen=4000&fluss=1)
4. Compare 10 and 500 founders. [Load example](?mode=drift&n=10&seed=3&dg=100)
5. Follow the way to bread wheat. [Load example](?mode=weizen&schritt=1)

## Tasks

### Task 1: Same species?

Can horse and donkey have fertile offspring together? Explain. [Load task](?mode=art&paar=pferd-esel&_hide=1)

<details>
<summary>Show solution</summary>

No. They do have offspring, the mule, but it is almost always sterile. Horse and donkey are two species.

</details>

### Task 2: Chromosomes

How many chromosomes does a mule have?

<details>
<summary>Show solution</summary>

$64 : 2 + 62 : 2 = 32 + 31 = 63$.

</details>

### Task 3: A bridge after 1200 generations

What happens if a bridge is built after 1200 generations? Calculate $D$ first. [Load task](?mode=allo&gen=1200&_hide=1)

<details>
<summary>Show solution</summary>

$D = 100 \cdot (1 - e^{-0.6}) \approx 45$. This lies between 25 and 60. There are hybrids with lower fertility.

</details>

### Task 4: Sort the barriers

Match all six examples to a barrier. [Load task](?mode=iso&_hide=1)

<details>
<summary>Show solution</summary>

Frogs: time. Pipits: habitat. Chiffchaff and willow warbler: behaviour. Beetles: mechanical. Sea urchin: sex cells. Mule: after fertilisation.

</details>

### Task 5: A founder group

What is the mean deviation $\sqrt{p \cdot q / (2N)}$ after one generation for $N = 50$ and $p = 0.5$?

<details>
<summary>Show solution</summary>

$\sqrt{0.25 / 100} = 0.05$.

</details>

### Task 6: Beak and food

Which food suits the beak of the large ground finch? [Load task](?mode=finken&art=gross&z=100&_hide=1)

<details>
<summary>Show solution</summary>

Large, hard seeds. The very deep, strong beak can crack them.

</details>

### Task 7: Why sterile?

Why is the first hybrid AB sterile, while emmer is fertile? [Load task](?mode=weizen&schritt=1&_hide=1)

<details>
<summary>Show solution</summary>

In AB no chromosome has a partner. They cannot pair in meiosis. After doubling (AABB) every chromosome has a partner.

</details>

### Task 8: Crows

Carrion crows, hooded crows and their fertile hybrids live in the hybrid zone. Are they two species? [Load task](?mode=kraehen&_hide=1)

<details>
<summary>Show solution</summary>

Experts do not agree. Some see two species, others two subspecies. Speciation is slow, so there are in-between stages.

</details>

## Ideas for lessons

- **Card sorting:** write the six barriers on cards and find your own examples.
- **Drift with beads:** draw a few beads from a bag with two colours, refill the bag in that ratio and repeat.
- **Bird song:** tell chiffchaff and willow warbler apart by their song.
- **Typical misconceptions:**
  - "A separation makes new species at once." If the groups meet early, they mix again.
  - "Animals adapt because they need to." Differences exist by chance beforehand.
  - "One species suddenly turns into another." Frequencies shift over many generations.
  - "There are never any hybrids." Mules and crows show otherwise.
  - "New species only arise on islands." In wheat a new species arose through multiplied chromosomes.
