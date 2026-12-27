---
description: "Train a neural network: forward pass, counting weights, gradient descent, trials with hyperparameters, overfitting, backpropagation, tasks."
---

## When do the cookies turn out well?

You bake cookies. If they are in the oven too briefly, they stay soft and raw. If they are in too long, they get hard. If the oven is too cool, it does not work. If it is too hot, they burn. So “more” is not simply better. Only the middle is good.

If you draw baking time and heat in a picture, the good cookies lie in the middle. The spoiled ones lie all around. A single straight line cannot separate them. That is why a single **artificial neuron** is not enough. Several neurons together can do it: they form a **neural network**. All data in the simulation are made up.

[Look at a trained network for the cookies](?mode=vor) · [The border of a network without a hidden layer](?mode=training&ds=kekse&n1=0&ep=300)

## How a network is built

A network consists of layers:

- The **input** has two numbers x₁ and x₂. For the cookies these are baking time and heat, each from 0 to 1.
- The **hidden layer** consists of neurons. It is called “hidden” because from outside you only see input and output. There can also be two such layers.
- The **output** is one neuron. It gives a number between 0 and 1.

Every connection has a **weight** w. Every neuron after the input also has a **bias** b. A neuron calculates:

z = w₁ · a₁ + w₂ · a₂ + … + b

Here a₁, a₂, … are the numbers that go into the neuron. Then an **activation function** turns z into the output. Do you know the threshold S from the single neuron? Then b = −S.

The short notation **2-4-1** means: 2 inputs, 4 hidden neurons, 1 output.

**Counting values:** every neuron has one weight per input and one bias.

| Network | Calculation | Values |
|---|---|---|
| 2-4-1 | 4 · 3 + 1 · 5 | 17 |
| 2-3-1 | 3 · 3 + 1 · 4 | 13 |

[Network 2-4-1](?mode=vor&n1=4) · [Network 2-3-1](?mode=vor&n1=3) · [Two hidden layers: 2-3-2-1](?mode=vor&ds=ufer&n1=3&n2=2&px=0.2&py=0.6&sel=2.0)

## Forward pass: an example

In the **forward pass** the calculation runs from the input to the output. First every input is converted: 4 · x − 2. This way the numbers lie around 0.

The [default view](?mode=vor) shows the network 2-4-1 after 300 epochs of training. The chosen point is (0.65 | 0.4). This gives the inputs 0.6 and −0.4.

**First hidden neuron** (rounded: w₁ = −3.15, w₂ = −4.26, b = −3.87):

z = −3.15 · 0.6 + (−4.26) · (−0.4) − 3.87 ≈ −4.06

The activation here is **tanh**. It gives values between −1 and 1. We get tanh(−4.06) ≈ −0.999. For the hidden neurons you can also choose **ReLU** (negative values become 0) or **sigmoid**. The other three hidden neurons give about 0.267, 0.702 and 0.990.

**Output neuron** (weights −5.17, −2.63, −2.97, 5.46 and b = −4.42):

z = 5.17 − 0.70 − 2.08 + 5.41 − 4.42 ≈ 3.38

The output is always a **sigmoid**: y = 1 / (1 + e^(−z)) ≈ 0.97. From 0.5 on the output counts as 1. Here this means “good”.

[Tap each neuron and check](?mode=vor) · [The same network without training](?mode=vor&vt=start&sel=1.0)

## Training: better step by step

At the beginning weights and bias are **random**. They come from a **start number** from 1 to 6. In the same browser the same settings always give the same result.

During **training** this happens again and again:

1. The network calculates the output for training points.
2. The **error** is measured: how far is the output from the target (0 or 1)?
3. All weights and bias values are changed a little so that the error gets smaller.

The values are changed after every five points (**mini-batch**). One pass through all training points is called an **epoch**. Nobody programs what a single neuron should do. The values arise only from these calculation steps.

There are two kinds of points. The **training points** are used for calculating. The **test points** do not appear in training. They show whether the network also fits new data.

[Cookies: start training](?mode=training&ds=kekse&n1=4&n2=0&lr=1&sd=1&ep=0) · [After 30 epochs](?mode=training&ds=kekse&ep=30) · [River bank: winding border](?mode=training&ds=ufer&n1=4&ep=300)

## Trials with the settings

Some values you choose yourself before training. They are called **hyperparameters**: number of neurons, number of layers, learning rate, activation function, epochs and start number. The **learning rate** sets how large a change step is.

In the view “Trials” only one setting is different at a time. Each network is trained for 200 epochs. The cookies have 40 training and 40 test points.

**Number of hidden neurons** (start number 2, rate 1):

| Neurons | 0 | 1 | 2 | 3 | 4 | 6 |
|---|---|---|---|---|---|---|
| Training correct | 20 | 28 | 36 | 39 | 40 | 40 |
| Test correct | 22 | 22 | 31 | 32 | 34 | 36 |

**Learning rate** (3 neurons, start number 1):

| Rate | 0.01 | 0.1 | 1 | 3 | 10 | 30 |
|---|---|---|---|---|---|---|
| Training correct | 25 | 39 | 40 | 40 | 40 | clearly fewer |
| Test correct | 28 | 34 | 34 | 35 | about 35 | clearly fewer |

[Trial with neurons](?mode=versuch&ds=kekse&hy=n1&hs=2) · [Trial with the learning rate](?mode=versuch&ds=kekse&hy=rate&hs=5)

Steps that are too small hardly get anywhere. Steps that are too large jump over good values. With rate 30 the weights jump far away at the beginning. After that the slope is almost 0 and the error stays high: clearly fewer points are correct. Even tiny rounding differences between two browsers can give other numbers. Example with 4 neurons after 100 epochs: [training gets stuck](?mode=training&ds=kekse&n1=4&lr=30&ep=100).

## Overfitting

Now the data contain mistakes: 4 of 30 training points are **labelled wrongly** on purpose. The 40 test points are correct. Two networks are compared: a small one (2-3-1, 13 values) and a large one (2-8-8-1, 105 values).

| | Training correct | Test correct |
|---|---|---|
| Small, epoch 30 | 23 of 30 | 35 of 40 |
| Large, epoch 30 | 26 of 30 | 36 of 40 |
| Small, epoch 1000 | 26 of 30 | 40 of 40 |
| Large, epoch 1000 | 30 of 30 | 28 of 40 |

In the end the large network makes no mistake in training any more. But it has also copied the wrong points. That is why it is worse on new points. This is called **overfitting**.

The test error of the large network is smallest after epoch 40 (about 0.056). After that it rises, up to about 0.208 at epoch 1000. So you can **stop in time** (**early stopping**).

[Epoch 30](?mode=ueber&ep=30) · [Epoch 1000](?mode=ueber&ep=1000)

## For advanced learners (upper secondary)

The simulation uses the **mean squared error**. For each point you form (y − t)². Here y is the output and t the target. Then you take the average over all points.

### Gradient descent

**Gradient descent** (going down along the slope) changes every weight like this:

new weight = old weight − rate · slope

The **slope** says how the error changes when this one weight is made a little larger. If it is positive, the weight gets smaller. If it is negative, it gets larger.

The view “One weight” keeps all other values fixed. There the error curve has two valleys, a shallower one on the left and a deeper one on the right. Because only one weight changes, much larger rates are needed there than in training. The numbers cannot be compared.

- Start −1, rate 10: the weight stays in the shallower valley. [Look](?mode=gewicht&gw=-1&gl=10&gs=30)
- Start 1, rate 10: it reaches the deeper valley. [Look](?mode=gewicht&gw=1&gl=10&gs=30)
- Start 1, rate 100: it jumps far back and forth. [Look](?mode=gewicht&gw=1&gl=100&gs=10)

So gradient descent does not always find the best solution. In a large network all weights change at the same time.

### Backpropagation

For every step you need the slope for **every** weight and bias. **Backpropagation** (passing the error backwards) calculates them with the **chain rule**, layer by layer from back to front.

For a weight of the output neuron and one point:

slope = 2 · (y − t) · y · (1 − y) · a

Here a is the number that goes in through this weight. The parts belong to three steps: error with respect to output, sigmoid with respect to sum, sum with respect to weight.

Example: y = 0.8, t = 1, a = 0.5. Then the slope is 2 · (−0.2) · 0.8 · 0.2 · 0.5 = −0.032. The slope is negative, so the weight gets larger.

For the hidden layers the intermediate results of the following layer are used again. This way nothing has to be calculated twice.

**Validation data:** If you choose the settings by the test error, you adapt them to the test data. Then these data are no longer new. In practice separate **validation data** are used for this. The test data stay unused until the end.

## How to use the simulation

Choose a topic at the top under **View**: **Forward pass** (tap a point and a neuron), **Training** (move on with +1, +10 and +100 epochs), **One weight** (go downhill with “Next”), **Trials** (compare networks), **Overfitting** (tap an epoch) and **Practice** (12 kinds of task at two levels). [To the first task](?mode=ueben&qn=1)

## Tasks

Think first. Then open the link and check. If results are hidden, tap “Reveal” under “Results”.

**Basic level**

**1. Count the values.** How many weights and bias values does the network 2-6-1 have? [To check](?mode=vor&n1=6&_hide=1)

<details>
<summary>Solution</summary>

6 · 3 + 1 · 7 = **25**.
</details>

**2. Calculate one neuron.** The point is (0.1 | 0.5). First convert both inputs. Then calculate z for the first hidden neuron. Read the weights and the bias in the picture. [To check](?mode=vor&px=0.1&py=0.5&sel=0.0&_hide=1)

<details>
<summary>Solution</summary>

Inputs: −1.6 and 0. z = −3.15 · (−1.6) + (−4.26) · 0 − 3.87 ≈ **1.17**. tanh(z) ≈ **0.83**.
</details>

**3. Predict first, then check.** Tomatoes are to be sorted by redness and softness. The network has **no** hidden layer. How many of the 40 test points do you think are correct after 30 epochs? [To check](?mode=training&ds=tomaten&n1=0&ep=0&_hide=1)

<details>
<summary>Solution</summary>

**All 40**, and all 40 training points too. For the tomatoes one line is enough. Everything is correct after only 10 epochs.
</details>

**4. Predict first, then check.** A network for the cookies has not been trained yet. How many of the 40 training points does it sort correctly: hardly any, about half or almost all? [To check](?mode=training&ds=kekse&ep=0&_hide=1)

<details>
<summary>Solution</summary>

**21 of 40**, so about half. The starting values are random. After 10 epochs it is 37.
</details>

**5. Build a network.** Build a network with one hidden layer and 21 values in total. [To the task](?mode=ueben&qn=18&_hide=1)

<details>
<summary>Solution</summary>

**2-5-1**: 5 · 3 + 1 · 6 = 21.
</details>

**6. One step downhill.** Read weight, slope and rate. Calculate the new weight. [To check](?mode=gewicht&gw=-5&gl=10&_hide=1)

<details>
<summary>Solution</summary>

−5 − 10 · (−0.041) ≈ **−4.59**. The slope is negative, so the weight gets larger.
</details>

**Advanced level**

**7. Output neuron.** The point is (0.9 | 0.9). Calculate z and y of the output neuron from the numbers in the picture. How is the point classified? [To check](?mode=vor&px=0.9&py=0.9&sel=1.0&_hide=1)

<details>
<summary>Solution</summary>

z = 5.17 − 2.63 + 2.97 − 5.46 − 4.42 ≈ **−4.37**. y = 1 / (1 + e^(4.37)) ≈ **0.012**. This is less than 0.5: **spoiled**.
</details>

**8. Mean squared error.** Two points: output 0.8 with target 0 and output 0.3 with target 1. How large is the error? [To the task](?mode=ueben&qn=9&_hide=1)

<details>
<summary>Solution</summary>

((0.8 − 0)² + (0.3 − 1)²) ÷ 2 = (0.64 + 0.49) ÷ 2 = **0.565**.
</details>

**9. Slope by hand.** An output neuron gives y = 0.6, the target is 0, and a = 1 goes into the weight. Calculate the slope. Then answer the task in the simulation. [To the task](?mode=ueben&qn=23&_hide=1)

<details>
<summary>Solution</summary>

2 · 0.6 · 0.6 · 0.4 · 1 = **0.288**. The slope is positive, so the weight gets smaller. In the task: backpropagation computes the slope of the error for every weight, from back to front.
</details>

**10. Predict first, then check.** Six networks of the same build learn the pairs of socks. Only the starting weights differ. Do they all end with the same test result? [To check](?mode=versuch&ds=socken&hy=seed&_hide=1)

<details>
<summary>Solution</summary>

**No.** In training it is 39 or 40 of 40, in the test **31 to 36** of 40. The result depends on the start.
</details>

**11. Predict first, then check.** River bank, 3 hidden neurons: which activation gives the best test result here after 200 epochs: tanh, ReLU or sigmoid? [To check](?mode=versuch&ds=ufer&hy=kind&_hide=1)

<details>
<summary>Solution</summary>

**tanh** with 39 of 40 test points. Sigmoid gets 32, ReLU 31. This holds for these data and this start, not in general.
</details>

**12. Stop in time.** Read the table. After which epoch does the network fit new data best? [To the task](?mode=ueben&qn=10&_hide=1)

<details>
<summary>Solution</summary>

After epoch **100**. There the test error is smallest (0.22). After that only the training error keeps falling.
</details>

**13. Predict first, then check.** A weight starts at −3, the rate is 10. In which valley does it end up? Guess first. Then reveal and tap “End”. [To check](?mode=gewicht&gw=-3&gl=10&_hide=1)

<details>
<summary>Solution</summary>

In the **shallower** valley at about −1.5. The error stays at about 0.180. In the deeper valley it would be about 0.026.
</details>

## Unplugged: the human network

Five children form a network 2-2-1: two inputs, two hidden neurons, one output. A card with a weight hangs on every string. Every neuron child has a bias card. The child calculates the sum and passes on 1 if it is at least 0, otherwise 0. Then the group changes one card and checks all test cases again. If the number of mistakes gets smaller, the change is kept. The step with 0 and 1 is simpler than in the simulation. There the transitions are soft so that slopes can be calculated.

## Limits of the model

- The networks here have at most a little over a hundred values. Large networks have millions to billions of weights.
- Pictures and texts need other designs. The basic principle stays: measure the error, change the weights a little.
- All data are made up. A good test result here says nothing about other data.
- Networks take over mistakes and biases from the training data.
- For decisions about people, people have to check data and results.

## For teachers

**Use:** structure, counting values and watching the training work from grade 7. Trials and overfitting suit intermediate classes. Error function, gradient descent, backpropagation and validation data belong to upper secondary.

**Link to educational standards (draft, still to be checked):** the simulation supports describing a learning method, modelling with numbers, examining settings in a planned way, assessing results and thinking about the limits of a model.

**Lesson flow:** cookies and structure (tasks 1, 2, 5), then training (3, 4). Then trials and overfitting (10, 11, 12). Finally gradient descent and backpropagation (6 to 9, 13).

**Misconceptions:**

| Idea | What is right | Disproved in |
|---|---|---|
| “Somebody programs what each neuron should do.” | The starting values are random, the split arises from calculation steps. | [Training from epoch 0](?mode=training&ds=kekse&ep=0) |
| “More neurons are always better.” | In the end the large network is worse in the test than the small one. | [Overfitting](?mode=ueber&ep=1000) |
| “Training longer is always better.” | The test error first falls and then rises again. | [Curves up to epoch 1000](?mode=ueber&ep=1000) |
| “Large steps reach the goal faster.” | With rate 30 the error stays large. | [Rate 30](?mode=training&ds=kekse&n1=4&lr=30&ep=100) |
| “Training always finds the best solution.” | The result depends on the start. | [In the shallower valley](?mode=gewicht&gw=-1&gl=10&gs=30) |

**Differentiation:** groups with little prior knowledge describe the maps and error curves in words and play the human network. Fast groups recalculate a whole network by hand, plan their own trials and derive the slope formula.

**Key sentence:** a neural network consists of layers of neurons. Training changes weights and bias in small steps so that the error falls. Only additional points show whether the network also fits new data.
