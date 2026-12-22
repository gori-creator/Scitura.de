---
description: "Artificial neuron and perceptron: set inputs, weights and threshold, dividing line, the learning rule step by step, XOR, activation functions, tasks."
---

## Will you take the umbrella?

In the morning you look out of the window. Is it raining? Are there dark clouds? Are you going by car? Three answers become one decision: take the umbrella or not.

An **artificial neuron** does something like this with numbers. Each answer is an **input**: 1 means yes, 0 means no. Each input counts differently. The neuron adds everything up and compares the result with a limit. [Look at the umbrella neuron](?mode=neuron&sz=schirm&in=100&w1=1&w2=1&w3=-2&ws=1)

This is how to read the picture: the inputs are on the left, the weights are on the connections, the circle shows sum and threshold, the output is on the right.

[Set all three inputs to 1](?mode=neuron&sz=schirm&in=111&w1=1&w2=1&w3=-2&ws=1)

## Inputs, weights, threshold

- A **weight** w says how strongly an input counts.
- The **sum** is w₁ · x₁ + w₂ · x₂ + w₃ · x₃. Here x₁, x₂ and x₃ are the inputs.
- The **threshold** S is the limit.
- The **output** is 1 if the sum is at least as large as S (sum ≥ S). Otherwise it is 0.

For the umbrella w₁ = 1, w₂ = 1, w₃ = −2 and S = 1. With rain the sum is 1. It reaches S, so you take the umbrella. With rain and a car the sum is 1 − 2 = −1. The umbrella stays at home. A **negative weight** holds back.

[Rain and car](?mode=neuron&sz=schirm&in=101&w1=1&w2=1&w3=-2&ws=1)

The view “One neuron” has four examples. All stories are made up.

| Example | Output 1 means | Inputs |
|---|---|---|
| Hall light | light on | dark, movement, switch set to “off” |
| Umbrella | take the umbrella | rain, clouds, car |
| Vote | the trip takes place | three people |
| Door alarm | alarm | system armed, door open, window open |

## Set a neuron yourself

Three inputs give eight cases. A neuron only fits when all eight are correct. Change the weights and the threshold and watch the table. Tap a case to see its calculation.

- [Set up the umbrella starting from zero](?mode=neuron&sz=schirm&in=100&w1=0&w2=0&w3=0&ws=1)
- [Examine the vote](?mode=neuron&sz=stimmen&in=110&w1=1&w2=1&w3=1&ws=2)

Predict first: you only raise S. Will the output be 1 more often or less often? Try it.

## The dividing line

With two inputs every example can be drawn as a point: x₁ to the right, x₂ upwards. Points with target 1 and target 0 look different. The **target** is the wanted output.

All points for which the sum is exactly S form a straight line. This is the **dividing line**. On one side the neuron outputs 1, on the other 0. The arrow points to the side with 1. Wrong points are circled.

- The weights **rotate** the line.
- The threshold **shifts** it.

[Watering a plant: a suitable line](?mode=gerade&sg=pflanze&g1=-1&g2=1&gs=0.2) · [Two outliers among the tomatoes](?mode=gerade&sg=ausreisser&g1=0&g2=1&gs=0.5)

Point sets such as AND or OR have only four points. For AND only the point (1 | 1) should give 1. For OR there are three such points. The values for “Tomatoes” and “Watering a plant” lie between 0 and 1 and are made up.

## The learning rule: the neuron is set from examples

So far you chose the values yourself. A method can do this too. It is called the **Perceptron Learning Rule**. A neuron with this rule is called a **perceptron**.

The examples come one after another. For each one the neuron calculates the output and compares it with the target.

- **Error** = target − output. It is −1, 0 or 1.
- New weight = old weight + rate · error · input.
- New threshold = old threshold − rate · error.

If the output is correct, the error is 0. Then everything stays the same. The **learning rate** sets the size of a step. One pass through all examples is called a **round** or **epoch**. The method stops after a round without mistakes, at the latest after 20 rounds.

An example from AND with rate 0.5: the values are w₁ = w₂ = 0 and S = 0.5. The point (1 | 1) should give 1. The sum is 0, the output 0, the error 1. Afterwards w₁ = w₂ = 0.5 and S = 0.

[Look at this step](?mode=lernen&sg=und&lr=0.5&sv=null&st=4) · [The new values](?mode=lernen&sg=und&lr=0.5&sv=null&st=5) · [All the way to the end](?mode=lernen&sg=und&lr=0.5&sv=null&st=999)

| Job (start all 0, rate 0.5) | Mistakes per round | End |
|---|---|---|
| AND | 2, 3, 3, 2, 1, 0 | w₁ = 1, w₂ = 0.5, S = 1.5 |
| OR | 2, 2, 1, 0 | w₁ = 0.5, w₂ = 0.5, S = 0.5 |

The mistakes do not always go down. For AND round 2 has more mistakes than round 1.

## Starting values and learning rate

The starting values are fixed, there is no chance involved. Either “all 0” or a **poor** start with w₁ = −1, w₂ = 0.5 and S = 0.5. For AND with the poor start the duration depends on the learning rate.

| Learning rate | 0.1 | 0.5 | 1 |
|---|---|---|---|
| AND, rounds | 14 | 8 | 7 |
| NAND, rounds | 13 | 6 | 7 |

[NAND with rate 0.5](?mode=lernen&sg=nund&lr=0.5&sv=schief&st=999) · [NAND with rate 1](?mode=lernen&sg=nund&lr=1&sv=schief&st=999)

So a larger learning rate is not always better. When everything starts at zero, the rate only changes the scale: weights and threshold get larger or smaller, the sequence of steps stays the same.

## XOR: when one line is not enough

A stair light with two switches should be on when **exactly one** switch is set to 1. This rule is called **XOR** (either – or). In the diagram equal outputs lie crosswise. No line separates them. A single neuron gets at most 3 of 4 cases right.

[Try it yourself with one line](?mode=gerade&sg=xor&g1=1&g2=1&gs=0.5) · [The learning rule goes round in circles](?mode=lernen&sg=xor&lr=0.5&sv=null&st=999)

More rounds do not help either: starting at 0 with rate 0.5, round 4 begins with the same values as round 3. From then on everything repeats.

**Three neurons** can do it:

1. Neuron A computes OR: weights 1 and 1, S = 0.5.
2. Neuron B computes AND: weights 1 and 1, S = 1.5.
3. The output neuron gets the outputs of A and B: weights 1 and −1, S = 0.5.

That means: “OR but not AND”. [Try the three neurons](?mode=netz&nt=xor&nx=10)

## For advanced learners (upper secondary)

### The equation of the dividing line

On the line w₁ · x₁ + w₂ · x₂ = S. For w₂ ≠ 0 you solve for x₂:

x₂ = S / w₂ − (w₁ / w₂) · x₁

The intercept is S / w₂, the slope −w₁ / w₂. If w₂ = 0, the line is vertical. If both weights are 0, there is no line.

Instead of the threshold people often write the **bias** b = −S. The condition then reads: sum + b ≥ 0. The bias can be treated like one more weight.

### Activation functions

Let z = sum − S. The **activation function** turns z into the output.

| Function | Output | Slope |
|---|---|---|
| Step | 1 for z ≥ 0, otherwise 0 | 0, not defined at the jump |
| Sigmoid | a = 1 / (1 + e^(−z)) | a · (1 − a) |
| ReLU | z for z > 0, otherwise 0 | 1 for z > 0, 0 for z < 0 |

[Step function](?mode=kurve&ak=step&z=0) · [Sigmoid at z = 0](?mode=kurve&ak=sigmoid&z=0) · [ReLU](?mode=kurve&ak=relu&z=2)

At z = 0 the sigmoid function gives 0.5. There it has its largest slope, namely 0.25.

### Why the slope matters

Large networks learn with **gradient descent**. A weight is changed a little in the direction in which the error gets smaller. This direction is read from the slope. The step function has slope 0 almost everywhere. A small change usually has no effect there at all. Sigmoid and ReLU give a usable direction, ReLU only for z > 0 though.

### Convergence theorem and history

For the perceptron there is the **convergence theorem**: if the data are linearly separable, the learning rule finds a separating line after finitely many changes. If they are not separable, the theorem does not apply. Which line results depends on the start, the rate and the order.

Frank Rosenblatt introduced the perceptron in 1957/58. Marvin Minsky and Seymour Papert described the limits of the single perceptron in 1969.

## How to use the simulation

Choose a topic at the top under **View**: **One neuron** (tap inputs, set weights), **Dividing line** (rotate and shift the line), **Learning rule** (calculate example by example with “Next step”), **Three neurons** (XOR or “both equal”), **Activation** (compare functions) and **Practice** (12 kinds of task at two levels). [To the first task](?mode=ueben&qn=1)

## Tasks

Think first. Then open the link and check. If results are hidden, tap “Reveal” under “Results”.

**Basic level**

**1. Predict first, then check.** w₁ = 2, w₂ = 3, w₃ = −1.5, S = 1. The inputs are 1, 0, 1. What is the sum? What does the neuron output? [To check](?mode=neuron&sz=stimmen&in=101&w1=2&w2=3&w3=-1.5&ws=1&_hide=1)

<details>
<summary>Solution</summary>

2 · 1 + 3 · 0 + (−1.5) · 1 = 0.5. This is smaller than 1, so the **output is 0**.
</details>

**2. Repair the hall light.** The light should go on when it is dark and someone moves. If the switch is set to “off”, it stays off. The setting is w₁ = 1, w₂ = 1, w₃ = 0, S = 2. Which case is wrong? What do you change? [To the simulation](?mode=neuron&sz=licht&in=000&w1=1&w2=1&w3=0&ws=2&_hide=1)

<details>
<summary>Solution</summary>

The case **1 1 1** is wrong: the light goes on despite the switch. The switch needs a negative weight, for example **w₃ = −1**.
</details>

**3. Predict first, then check.** NAND should give 0 only if both inputs are 1. All values are 0. The first example is (0 | 0). What does the neuron output? Does anything change afterwards? [To check](?mode=lernen&sg=nund&lr=0.5&sv=null&st=0&_hide=1)

<details>
<summary>Solution</summary>

The sum is 0 and reaches S = 0, so the output is 1. The target is 1. **Nothing** changes.
</details>

**4. Sort tomatoes.** The neuron only looks at the redness: w₁ = 1, w₂ = 0, S = 0.4. How many tomatoes are on the wrong side? Then find a line without mistakes. [To the simulation](?mode=gerade&sg=tomaten&g1=1&g2=0&gs=0.4&_hide=1)

<details>
<summary>Solution</summary>

**2** unripe tomatoes are wrong: (0.4 | 0.2) and (0.5 | 0.3). For example w₁ = 1, w₂ = 1, S = 1 separates all tomatoes.
</details>

**5. Set it yourself.** Door alarm: the alarm goes off when the system is armed and the door or the window is open. Set the neuron. [To the task](?mode=ueben&qn=24&_hide=1)

<details>
<summary>Solution</summary>

For example **w₁ = 2, w₂ = 1, w₃ = 1, S = 3**. The armed system counts double. On its own, or with only an open door and an open window, S is not reached.
</details>

**6. Predict first, then check.** Network “both equal”: A computes OR, B computes AND. The output neuron has the weights −1 and 1 and S = −0.5. What comes out for the inputs 1 and 0? [To check](?mode=netz&nt=gleich&nx=10&_hide=1)

<details>
<summary>Solution</summary>

A gives 1, B gives 0. Sum: (−1) · 1 + 1 · 0 = −1. This is smaller than −0.5, so **0**.
</details>

**Advanced level**

**7. Apply the learning rule.** AND, rate 0.5. The values are w₁ = 0.5, w₂ = 0.5, S = 0.5. The example (0 | 1) should give 0. Calculate the new values. [To check](?mode=lernen&sg=und&lr=0.5&sv=null&st=8&_hide=1)

<details>
<summary>Solution</summary>

Sum 0.5, output 1, error −1. New: w₁ = 0.5, **w₂ = 0**, **S = 1**. w₁ stays because x₁ = 0.
</details>

**8. Decimals.** Tomatoes, rate 0.5, poor start: w₁ = −1, w₂ = 0.5, S = 0.5. The first tomato (0.8 | 0.6) is ripe (target 1). Calculate the output and the new values. [To check](?mode=lernen&sg=tomaten&lr=0.5&sv=schief&st=0&_hide=1)

<details>
<summary>Solution</summary>

Sum −0.8 + 0.3 = −0.5, output 0, error 1. New: **w₁ = −0.6**, **w₂ = 0.8**, **S = 0**.
</details>

**9. Line equation.** A neuron has w₁ = 1, w₂ = 2, S = 1.4. Find the intercept and the slope of the dividing line. [To check](?mode=gerade&sg=tomaten&g1=1&g2=2&gs=1.4&_hide=1)

<details>
<summary>Solution</summary>

Intercept 1.4 / 2 = **0.7**. Slope −1 / 2 = **−0.5**.
</details>

**10. Predict first, then check.** Sigmoid at z = 2: is the output closer to 0.5 or to 1? Calculate it and the slope. [To check](?mode=kurve&ak=sigmoid&z=2&_hide=1)

<details>
<summary>Solution</summary>

a = 1 / (1 + e^(−2)) ≈ **0.881**. Slope a · (1 − a) ≈ **0.105**.
</details>

**11. ReLU.** The sum is 1.5 smaller than S. Which output and which slope does ReLU have? What does this mean for gradient descent? [To check](?mode=kurve&ak=relu&z=-1.5&_hide=1)

<details>
<summary>Solution</summary>

Output **0**, slope **0**. At this point the example gives no direction for changing the weights.
</details>

**12. Learning rate.** OR with the poor start: predict whether rate 1 or rate 0.1 needs fewer rounds. Reveal the results. [Rate 0.1](?mode=lernen&sg=oder&lr=0.1&sv=schief&st=0&_hide=1) · [Rate 1](?mode=lernen&sg=oder&lr=1&sv=schief&st=0&_hide=1)

<details>
<summary>Solution</summary>

With 0.1 it takes **11** rounds, with 1 only **4**. Here the larger rate helps. For NAND it is different between 0.5 and 1.
</details>

## Unplugged: the human neuron

Three children are the inputs and show a card with 0 or 1. A note with the weight hangs on each string. One child calculates the sum, another one knows S and raises a hand for output 1. Go through all eight cases. For the learning rule the group changes the notes after every mistake.

## Limits of the model

- An artificial neuron is only **loosely** modelled on nerve cells. Nerve cells work with timed pulses and chemical messengers.
- It calculates with numbers: multiply, add, compare.
- A single neuron separates only with one line (with more inputs with a plane).
- Large networks have very many weights and learn with gradient descent instead of the learning rule above.
- The data are made up and very small. Whether a neuron also sorts new examples correctly is checked with extra test data.
- When decisions concern people, people must check data and results.

## For teachers

**Use:** “One neuron” with the everyday examples works from about year 5. Dividing line, learning rule and three neurons suit lower secondary. Line equation, activation functions and convergence theorem belong in upper secondary.

**Link to educational standards (draft, still to be checked):** The simulation supports modelling with numbers, describing a learning method, testing and judging results, and thinking about the limits of a model.

**Sequence:** The umbrella, then set neurons yourself (tasks 1, 2 and 5). Then the dividing line (4) and the learning rule (3, 7, 8, 12). Then XOR and the network (6). Finally equation and activation (9 to 11).

**Misconceptions:**

| Idea | What is right | Disproved in |
|---|---|---|
| “The neuron thinks about it.” | It multiplies, adds and compares. | [The calculation of the vote](?mode=neuron&sz=stimmen&in=110&w1=1&w2=1&w3=1&ws=2) |
| “More inputs at 1 make output 1 more likely.” | A negative weight holds back. | [Umbrella with car](?mode=neuron&sz=schirm&in=111&w1=1&w2=1&w3=-2&ws=1) |
| “While learning, something changes with every example.” | Without an error everything stays the same. | [Correct output](?mode=lernen&sg=und&lr=0.5&sv=null&st=13) |
| “There are fewer mistakes in every round.” | A learned example can become wrong again. | [Mistakes per round for AND](?mode=lernen&sg=und&lr=0.5&sv=null&st=999) |
| “With enough rounds a neuron learns anything.” | XOR cannot be separated with one line. | [XOR after 20 rounds](?mode=lernen&sg=xor&lr=0.5&sv=null&st=999) |
| “A larger learning rate is always better.” | For NAND rate 1 needs one round more than 0.5. | [Rate 1](?mode=lernen&sg=nund&lr=1&sv=schief&st=999) |

**Differentiation:** Groups with little prior knowledge stay with the everyday examples and play the human neuron. Fast groups look for several suitable settings, apply the learning rule by hand and build their own networks of three neurons on paper.

**Key sentence:** An artificial neuron weights its inputs and compares the sum with a threshold. The values can be learned from examples, as long as a line can separate the groups.
