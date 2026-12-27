---
description: Natural selection to try out. Hunt peppered moths as a bird, follow their shares over 40 generations, antibiotic resistance, stabilising, directional and disruptive selection, genetic drift and tasks.
---

## What is it about?

**Natural selection** means that some living things have offspring more often than others because they differ in heritable traits. As a result, the shares of the variants in a **population** change from generation to generation.

Three conditions are part of it:

1. **Variation:** The living things differ.
2. **Inheritance:** The difference is passed on to offspring.
3. **Differences in reproductive success:** One variant survives more often in this environment or has more offspring.

New variants arise through random **mutations**, not when they are needed. Selection only acts on what is already there. No single animal adapts in this process, and selection has no goal.

### The peppered moth

The peppered moth is a night-flying moth with a light and a dark form. The dark colour is caused by a **dominant** allele. In the age of coal fires and factories, many tree trunks in England became sooty, and dark moths became common there. Since the air has become cleaner, light moths are in the majority again. Experiments with released moths showed that birds eat conspicuous moths more often.

### Calculating with alleles

If $p$ is the frequency of the dark allele and $q = 1 - p$ that of the light one, then according to **Hardy-Weinberg** a share $q^2$ of the moths is light and $1 - q^2$ dark. If light moths survive with probability $w_h$ and dark ones with $w_d$, the following applies to the next generation:

$$p' = \frac{w_d \cdot p}{w_d \cdot (1 - q^2) + w_h \cdot q^2}$$

The simulation [Mendel’s laws](../../genetics/mendels-laws/) shows how alleles are inherited.

### Antibiotic and resistance

Among very many bacteria there are sometimes a few that are **resistant** because of a random change, even before they come into contact with the drug. An antibiotic kills the sensitive bacteria. The resistant ones remain and multiply.

### Forms of selection

| Form | at an advantage | Result |
|---|---|---|
| stabilising | medium values | distribution becomes narrower |
| directional | one end | mean shifts |
| disruptive | both ends | two peaks appear |

A well-known example is the ground finches on the Galápagos Islands: after a drought in 1977 there were mainly large, hard seeds. Birds with a deep beak survived more often, and their offspring also had deeper beaks on average.

### Chance: genetic drift

Frequencies also change without any advantage, purely by chance. This is called **genetic drift**. It has a strong effect in small populations and hardly any in large ones.

## How to use it

- **Play the predator:** tap the 15 moths you notice first, then the next generation follows. “Bird hunts for you” does this for you.
- **Generations:** set the survival of both colours with the sliders, drag in the chart or start the sequence. The environment can change halfway through, and then the two values are swapped.
- **Antibiotic:** tap the three phases and compare with and without the drug. The number of resistant cells at the start can be set.
- **Forms of selection:** choose a form and let the generations run.
- **Chance:** choose 10, 50 or 500 animals per island and repeat with “Roll again”.
- **Practice:** twelve types of task on two levels.

## Limits of the model

- Here the moths sit in the open and close together on the trunk. In nature they rest singly and often higher up on branches.
- The survival values are **model values**, not measured values. In the peppered moth, immigration and lifespan also play a part.
- The calculation assumes one gene, separate generations and random mating.
- The bird in the model finds conspicuous moths four times as easily as camouflaged ones. This number has also been chosen.
- In the dish, one drawn cell stands for very many. In reality the share of resistant cells is usually much smaller, and not every sensitive cell dies immediately. Some bacteria also pass resistance on to one another.
- Without the drug, resistant bacteria have neither an advantage nor a disadvantage here.
- For the beaks, the depth is inherited unchanged. In reality it depends on many genes and also on the environment.
- The colours of the bacteria and beetles are model colours.

## Try it out

1. Hunt on the light trunk and then on the dark one. Which colour becomes more common in each case? [Load example](?mode=jagd&stamm=hell)
2. The trunks become light again in generation 20. What happens to the dark moths? [Load example](?mode=verlauf&w=20)
3. Start without the dark allele. Why does the advantage not help the moths? [Load example](?mode=verlauf&p=0)
4. Roll several times with 10 animals per island. On how many islands does one colour disappear? [Load example](?mode=drift&nd=10)

## Tasks

### Task 1: Putting it correctly

Someone says: “The moths turned dark in order to camouflage themselves.” Improve the sentence. [Load task](?mode=jagd&stamm=dunkel&_hide=1)

<details>
<summary>Show solution</summary>

For example: “Dark moths were eaten less often and had more offspring. That is why their share increased.” No moth changes its colour, and there is no intention.

</details>

### Task 2: Prediction

60% of light moths and 100% of dark moths survive. Sketch how the share of dark moths develops. [Load task](?mode=verlauf&_hide=1)

<details>
<summary>Show solution</summary>

The share rises slowly at first, then quickly, then slowly again: about 10% at the start, 42% after 4 generations and 85% after 10. It does not quite reach 100%, because the light allele remains hidden in heterozygous moths.

</details>

### Task 3: Where does the resistance come from?

Compare the dish before and after treatment. Did the drug make the bacteria resistant? [Load task](?mode=bakt&res=4&_hide=1)

<details>
<summary>Show solution</summary>

No. Four cells were already resistant beforehand. The drug kills the sensitive ones, and the resistant ones multiply. Without resistant cells at the start the dish stays empty.

</details>

### Task 4: Which form?

The orange line shows survival. Which form of selection is this, and how does the distribution change? [Load task](?mode=form&f=auf&_hide=1)

<details>
<summary>Show solution</summary>

Disruptive selection: medium beaks survive less well. One peak turns into two.

</details>

### Task 5: Calculating (advanced)

Both alleles have a frequency of 0.5. All dark moths survive, and half of the light ones. How common is the light allele in the next generation? [Load task](?mode=verlauf&p=50&wh=50&wd=100&_hide=1)

<details>
<summary>Show solution</summary>

$p' = \frac{1 \cdot 0.5}{1 \cdot 0.75 + 0.5 \cdot 0.25} = \frac{0.5}{0.875} \approx 0.571$. The light allele then has a frequency of $1 - 0.571 \approx 0.43$.

</details>

### Task 6: Selection or chance? (advanced)

On six islands both colours survive equally well. How can you tell that the changes are random? [Load task](?mode=drift&nd=10&_hide=1)

<details>
<summary>Show solution</summary>

The frequency develops in a different direction on each island. With 500 animals all curves stay close to 50%. An advantage, by contrast, would favour the same colour on all islands.

</details>
