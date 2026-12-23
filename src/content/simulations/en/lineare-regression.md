---
description: "Linear regression: fit a line to points, see squared errors, follow gradient descent, judge predictions and overfitting. With tasks."
---

## What is it about?

An ice cream stand counts every day how many scoops it sells and notes the temperature. How many scoops will it sell tomorrow at 23 °C?

One way: find a **straight line** that fits the points as well as possible and read off the answer. The line is a small **model**: it sums up the data in two numbers.

$$\hat y = m \cdot x + b$$

- $m$ is the **slope**: how much the prediction changes when $x$ grows by 1.
- $b$ is the **intercept**: the value at $x = 0$.
- $\hat y$ (say: y hat) is the predicted value, $y$ the measured one.

When a computer finds the two numbers itself from data, we say it **learns** a model. Linear regression is the simplest example. All data in the simulation are invented.

[Set the line yourself](?mode=fehler&ds=eis&m=3&b=20) · [A sunflower grows](?mode=fehler&ds=blume&m=1&b=20)

## When is a line good?

For every point we measure how far it is **vertically** from the line. This **deviation** is $y - \hat y$. Points above the line have a positive deviation, points below a negative one.

So that positive and negative values do not cancel, each deviation is **squared**. You can draw them as squares. The **mean squared error** (MSE) is the mean of these squares:

$$\text{MSE} = \frac{1}{n} \sum_{i=1}^{n} (y_i - \hat y_i)^2$$

The **best line** has the smallest MSE. Two things surprise many people:

- The best line need not hit **a single point** exactly. A line through three points can be much worse.
- Its error is **not 0**, because the points do not all lie on one line.

[Three hits and still bad](?mode=fehler&ds=eis&m=10&b=-100&best=1) · [The best line](?mode=fehler&ds=eis&m=5.2&b=-21&best=1)

## The direct formula

For a line there is a formula, the **method of least squares**:

$$m = \frac{\sum (x_i - \bar x)(y_i - \bar y)}{\sum (x_i - \bar x)^2}, \qquad b = \bar y - m \cdot \bar x$$

$\bar x$ and $\bar y$ are the means, so the best line passes through $(\bar x\,|\,\bar y)$. Best-fit lines for measurements are covered in the physics simulation “Measurement and uncertainty”, where measuring errors and error bars are the focus. Here it is about **learning**.

## Gradient descent: step by step downhill

Large models have millions of numbers and no formula. The numbers are changed **in small steps** so that the error falls. This is **gradient descent**.

The simulation uses a shifted axis $u = (x - \bar x)/s$ (**centring** and measuring in larger units) and the model $\hat y = c + w \cdot u$. Every pair $(w, c)$ is a line with an error. Plotting all pairs gives a landscape with a valley; the map shows it with **contour lines**.

One step looks like this:

```
g_c = 2 / n * sum(predicted[i] - y[i])
g_w = 2 / n * sum((predicted[i] - y[i]) * u[i])
c = c - rate * g_c
w = w - rate * g_w
```

$g_c$ and $g_w$ say how steeply the error **rises** in each direction. We walk the **opposite** way. The number $\eta$ (eta) is the **learning rate** and sets the step length.

Why centre? Without it, $w$ and $c$ depend strongly on each other: change the slope and you must change the height at once. The valley is then long, narrow and slanted, and descent hardly moves.

[The first steps](?mode=abstieg&ds=eis&lr=0.3&st=2) · [Almost at the bottom](?mode=abstieg&ds=blume&lr=0.6&st=30) · [Without centring](?mode=abstieg&ds=eis&zen=0&lr=0.15&st=30)

## The learning rate

- **Too small:** the direction is right, but it takes very long.
- **Suitable:** few steps to the valley.
- **Too large:** every step overshoots. Beyond a limit the error keeps growing, the descent **runs away**.

For centred data the limit in these examples is $\eta = 1$. In general it depends on the data. Bigger steps are therefore **not** automatically faster.

[Three rates side by side](?mode=rate&ds=eis&r1=0.05&r2=0.6&r3=1.05) · [Bigger is not faster](?mode=rate&ds=rad&r1=0.2&r2=0.55&r3=0.95)

## Predictions and their limits

**Inside** the measured range the line is often a usable estimate. **Outside** it the model knows nothing: at 0 °C the ice cream line predicts a **negative** number of scoops.

An **outlier** is a point far from the others. Because distances are squared, it pulls the line strongly towards itself.

**Correlation is not causation.** On days with many scoops sold, many sunglasses are sold too. Ice cream does not make sunglasses: both depend on warmth.

[Inside the data](?mode=vorhersage&fall=bereich&ds=eis&xv=23) · [Outside](?mode=vorhersage&fall=bereich&ds=eis&xv=0) · [Outlier](?mode=vorhersage&fall=ausreisser&ds=eis&ox=28&oy=40) · [Cause](?mode=vorhersage&fall=ursache&gem=1)

## Curved data and overfitting

Not everything is straight. A **polynomial** of higher degree can fit curves. The higher the degree, the smaller the error on the points used for fitting (**training data**). On **new** points (test data) a too flexible curve gets worse: it has learned the chance noise too. This is **overfitting**.

The simulation “Training and testing: data makes the AI” shows more about splitting data. A network of many neurons learns by the same principle, see “Training a neural network”.

[Watering and growth](?mode=kurve&kd=giessen&hg=8) · [Braking distance](?mode=kurve&kd=brems&hg=8) · [Training data only](?mode=kurve&kd=strom&hg=8&test=0)

## How to use the simulation

- **Seeing the error:** set slope and intercept, watch the squares, show the best line.
- **Gradient descent:** step by step or with play. Tapping on the map sets the start.
- **Learning rate:** three values side by side.
- **Prediction and limits:** data range, outlier (tap in the chart), cause.
- **Curved data:** choose the degree, also by tapping in the table.
- **Practice:** twelve kinds of tasks on two levels.

## Tasks

**Task 1.** Set a line for the ice cream data with an MSE below 60. [Load task](?mode=fehler&ds=eis&m=3&b=20&_hide=1)

<details><summary>Show solution</summary>

For example $m = 5$ and $b = -17$. The best line is about $y = 5.18x - 20.77$ with an MSE of about $46.1$.

</details>

**Task 2.** For the points $(1|2)$, $(2|3)$, $(3|7)$ find the best line and its MSE.

<details><summary>Show solution</summary>

$\bar x = 2$, $\bar y = 4$. Numerator: $(-1)(-2) + 0 \cdot (-1) + 1 \cdot 3 = 5$. Denominator: $1 + 0 + 1 = 2$. So $m = 2.5$ and $b = 4 - 2.5 \cdot 2 = -1$. The deviations are $0.5$; $-1$; $0.5$, the squares add up to $1.5$, the MSE is $0.5$.

</details>

**Task 3.** Predict where the first step goes if the line is far too low. [Load task](?mode=abstieg&ds=eis&lr=0.3&st=0&_hide=1)

<details><summary>Show solution</summary>

All $\hat y - y$ are negative, so $g_c$ is negative. Since $c - \eta \cdot g_c$, $c$ gets **larger**: the line moves up.

</details>

**Task 4.** A descent starts at $c = 40$ with $g_c = -12$ and $\eta = 0.5$. What is $c$ after one step?

<details><summary>Show solution</summary>

$c = 40 - 0.5 \cdot (-12) = 46$.

</details>

**Task 5.** Which of the three learning rates is too large? [Load task](?mode=rate&ds=eis&r1=1.05&r2=0.05&r3=0.6&_hide=1)

<details><summary>Show solution</summary>

The left (or top) one with $\eta = 1.05$: it is above the limit 1, the error grows. $0.05$ is too small, $0.6$ fits.

</details>

**Task 6.** Use the line to estimate the scoops sold at 35 °C. How much do you trust the value? [Load task](?mode=vorhersage&fall=bereich&ds=eis&xv=35&_hide=1)

<details><summary>Show solution</summary>

The best line gives about $160$ scoops. But 35 °C is outside the data (14 to 29 °C). Nobody knows whether that much ice cream is really sold.

</details>

**Task 7.** A rainy day with 40 scoops at 28 °C is added. Predict how the slope changes. [Load task](?mode=vorhersage&fall=ausreisser&ds=eis&ox=28&oy=40&_hide=1)

<details><summary>Show solution</summary>

The point lies far below on the right. It pushes the right end of the line down: the slope falls from about $5.18$ to $3.36$.

</details>

**Task 8.** A town finds that on days with many parasols sold, much water is used. Explain.

<details><summary>Show solution</summary>

Both depend on hot, sunny weather. The parasols do not cause the water use.

</details>

**Task 9.** Predict which degree predicts new points best. [Load task](?mode=kurve&kd=giessen&hg=8&_hide=1)

<details><summary>Show solution</summary>

Degree 2. The line (degree 1) is too stiff; degree 8 passes through all training points but swings strongly in between.

</details>

**Task 10.** Explain why a training error of 0 does not prove a good model.

<details><summary>Show solution</summary>

A model with enough numbers can learn the training points by heart, noise included. Only new data show whether it predicts well.

</details>

## Limits of the model

- The simulation uses only **one feature** ($x$). Real models often use many.
- Only the **vertical** distance is measured.
- The line says nothing about how **uncertain** a prediction is.
- The MSE reacts strongly to outliers. There are other error measures.

## Ideas for lessons

- Learners first estimate a line on paper with a ruler and then compare the MSE.
- **Unplugged:** a thread on a pin board with pins is the line. Two groups move it and compare the sum of squares.
- Describe descent as a walk in fog: you cannot see the valley but you feel where it goes down.
- Collect your own data, such as distance and time of the way to school, and discuss the limits of predictions.

## For teachers

Typical misconceptions that the simulation visibly refutes: “the best line passes through as many points as possible”, “bigger steps learn faster”, “the error ends at zero”, “the line holds everywhere”, “correlation means causation”, “a more complex curve is always better”. The prediction tasks suit the pattern: estimate first, then reveal. For the advanced course the descent view with the learning rate goes deeper: the limit $2/\lambda_{\max}$ follows from the second derivatives of the error.
