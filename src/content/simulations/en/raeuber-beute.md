---
description: Predators and prey to try out. Hares and foxes on the meadow, Lotka-Volterra rules, intervention with poison, limited food, lynx and snowshoe hare, field experiment and tasks.
---

## What is it about?

Foxes eat hares. If there are many hares, the foxes raise more young. If there are many foxes, more hares are eaten. In this way **predators** and **prey** influence each other, and both numbers can go up and down regularly.

| State | what happens next |
|---|---|
| plenty of prey | predators increase |
| many predators | prey decreases |
| little prey | predators decrease |
| few predators | prey increases |

### The three Lotka-Volterra rules

1. **Fluctuation:** The numbers of predators and prey go up and down regularly. The predator peak comes after the prey peak.
2. **Means:** The mean values of both species stay the same as long as the conditions do not change. They do not depend on how many animals there are at the start.
3. **Intervention:** If both species are reduced equally, the mean of the prey rises afterwards and that of the predators falls.

Rule 3 plays a part in pest control: a poison that hits aphids and ladybirds can end up benefiting the aphids.

### Calculating with the model

With the number of prey $N$ and the number of predators $P$, the equations are

$$N' = r \cdot N - a \cdot N \cdot P \qquad P' = c \cdot N \cdot P - m \cdot P$$

Here $r$ is the reproduction of the prey, $a$ the hunting success, $m$ the death rate of the predators and $c$ the growth of the predators through eaten prey. At equilibrium nothing changes:

$$N = \frac{m}{c} \qquad P = \frac{r}{a}$$

With $r = 0.5$, $a = 0.02$, $c = 0.005$ and $m = 0.4$ per year, this gives 80 hares and 25 foxes. These values are also the means over one full cycle. The simulation [Dynamical systems, chaos and fractals](../../../mathematics/calculus/dynamical-systems-chaos-fractals/) shows more about the equations.

### Food of the prey

The number of prey animals does not depend only on the predators. Without foxes the hare population only grows until food runs short. The plants are then heavily browsed. In a **food web**, predators also usually have several prey species and prey animals several predators.

### Lynx and snowshoe hare

In Canada the number of snowshoe hares goes up and down about every ten years. The lynx follows with a short delay. This became known through the books of fur traders, which recorded the number of **furs** bought. Furs are only a clue to the number of animals.

A large field experiment showed that lynxes alone do not explain the cycle. Compared with unchanged plots, there were on average about

- 2 times as many hares where fences kept predatory mammals out,
- 3 times as many where there was extra food,
- 11 times as many where both came together.

Source: C. J. Krebs et al., Impact of Food and Predation on the Snowshoe Hare Cycle, Science 269 (1995).

## How to use it

- **Habitat:** start the years and watch the animals. Switch the hedges on and off. With “Roll again” it runs with different random numbers.
- **Curves and rules:** drag the three sliders and tap “Rule 1” or “Rule 2”. In the chart you choose the year by dragging.
- **Intervention:** from year 20 both species also lose equally large shares. Compare the bars before and after.
- **Food is limited:** set how many hares the food is enough for, and remove the foxes.
- **Model and reality:** tap “Furs”, “Experiment” and “Comparison”.
- **Practice:** twelve types of task on two levels.

## Limits of the model

- The model only has two species. Seasons, the age of the animals, diseases and other predators are missing.
- All rates are model values, not measured values for hare and fox. In reality foxes mainly eat mice.
- The curves also calculate with fractions of animals. That is why a species never dies out completely there. In the habitat with individual animals this can happen.
- In the habitat the animals are drawn much larger than life. Their paths are not calculated, only birth, death and capture.
- The curve of lynx and snowshoe hare is drawn in simplified form and contains no measured values.

## Try it out

- [Meadow with hedges](?mode=raum&n0=60&p0=8&ver=ja): When are there most foxes?
- [Meadow without hedges](?mode=raum&n0=60&p0=8&ver=nein): Roll again several times. What happens to the foxes?
- [Prey reproduces faster](?mode=kurven&n0=120&p0=20&r=0.8&j=60): Which mean changes according to rule 2?
- [Poison against both species](?mode=eingriff&n0=100&p0=25&d=0.1): Who benefits?
- [Limited food without foxes](?mode=grenze&n0=20&p0=0&K=400): What does the meadow look like in the end?

## Tasks

### Task 1: Who follows whom?

[Load task](?mode=kurven&n0=120&p0=20&_hide=1)

Sketch the curves of hares and foxes over 40 years. Give reasons for which peak comes first.

<details><summary>Show solution</summary>

The hare peak comes first. As long as there are enough hares, the number of foxes still increases, even when the hares are already becoming fewer. That is why the fox peak follows a few years later.

</details>

### Task 2: Poison in the garden

[Load task](?mode=eingriff&n0=100&p0=25&d=0.1&_hide=1)

Every year a poison kills equally large shares of prey and predators ($d = 0.1$). Calculate the new means with $N = \frac{m + d}{c}$ and $P = \frac{r - d}{a}$.

<details><summary>Show solution</summary>

$N = \frac{0.4 + 0.1}{0.005} = 100$ and $P = \frac{0.5 - 0.1}{0.02} = 20$. Before, they were 80 and 25. On average the prey is more common and the predators are rarer than without poison.

</details>

### Task 3: Food for 400 hares

[Load task](?mode=grenze&n0=120&p0=20&K=400&_hide=1)

The food is enough for 400 hares. Do the numbers keep going up and down? Calculate how many foxes remain in the end: $P = \frac{r}{a} \cdot \left(1 - \frac{N}{K}\right)$ with $N = 80$.

<details><summary>Show solution</summary>

The ups and downs die away. In the end 80 hares and $25 \cdot (1 - 0.2) = 20$ foxes remain. Hares and foxes approach these values.

</details>

### Task 4: The field experiment

[Load task](?mode=daten&_hide=1)

“The number of snowshoe hares only goes up and down because of the lynxes.” Which plots does an experiment need in order to test this claim? Which result would speak against it?

<details><summary>Show solution</summary>

You need unchanged plots, plots without predatory mammals, plots with more food and plots with both. What speaks against the claim is that extra food also has a large effect: about 3 times as many hares. Both together have the strongest effect, about 11 times as many.

</details>

### Task 5: The last fox

[Load task](?mode=raum&n0=60&p0=8&ver=nein&_hide=1)

In the habitat the foxes sometimes die out, in the curves never. Why is that?

<details><summary>Show solution</summary>

In the habitat there are only whole animals. With few foxes, chance decides whether the last one dies before young ones grow up. The curve, by contrast, can fall to fractions of animals and rise again.

</details>
