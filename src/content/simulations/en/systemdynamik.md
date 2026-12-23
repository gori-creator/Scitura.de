---
description: "Stocks and flows, feedback, time step and growth in a model. With tasks on two levels."
---

## Why does the bathtub not run empty although the plug is out?

The tap is on and the plug has been pulled. Water runs in and water runs out. Still, the level can rise, fall or stay the same. It depends on which is **more**. **System dynamics** deals with such questions. It describes how amounts change over time.

You need four terms. A **stock** is an amount at one point in time, for example litres in the tub. A **flow** is a change per unit of time, for example litres per minute. **Feedback** means that the stock acts back on its own flow. A **model** is a simplified description you can calculate with. The same structure is behind many things: money in an account, rabbits on a meadow, heat in a cup of tea.

[Stock and flow](?mode=bestand&b0=20&zu=8&af=fest&ab=3&n=0) · [Feedback](?mode=rueck&sy=kaninchen&rt=20&rn=0) · [Time step](?mode=schritt&es=tee&dt=5) · [Growth](?mode=wachstum&wm=expo&w0=50&wr=10) · [Build a model](?mode=bauen&bd=wanne&bz=kein&bo=kein) · [Practice](?mode=ueben&qn=1)

## The six views

- **Stock and flow:** a water tank with inflow and outflow, minute by minute.
- **Feedback:** rabbits, tea and a rumour, with and without feedback.
- **Time step:** the computer calculates in steps. Compare with the exact value.
- **Growth:** linear, exponential, limited and logistic.
- **Build a model:** choose the inflow and outflow that fit the measured data.
- **Practice:** twelve kinds of task on two levels. Tap an answer or enter a number under “Your answer”, then “Check”.

## Stock and flow

A stock changes only through inflow and outflow. There is a **balance** for this:

**new stock = old stock + (inflow − outflow) · Δt**

Δt (read “delta t”) is the length of one time step. In the water tank Δt = 1 minute.

An example: the tank holds 20 litres. Every minute 8 l flow in and 3 l flow out.

| Minute | stock before | + inflow | − outflow | stock after |
|---|---|---|---|---|
| 1 | 20 | 8 | 3 | 25 |
| 2 | 25 | 8 | 3 | 30 |
| 3 | 30 | 8 | 3 | 35 |
| 4 | 35 | 8 | 3 | 40 |
| 5 | 40 | 8 | 3 | 45 |

After 5 minutes there are 45 l. You can also calculate: 20 + 5 · (8 − 3) = 45.

**Inflow equal to outflow** does not mean that nothing flows. With 100 l, 12 l/min inflow and 12 l/min outflow, water streams through all the time. Still the level stays at 100 l. This is called a **steady state**.

**Outflow as a share.** The outflow can also depend on the stock, for example 10 % per minute. The fuller the tank, the more runs out. With 20 l and 8 l/min inflow you calculate: 20 + 8 − 2 = 26, then 26 + 8 − 2.6 = 31.4, then 31.4 + 8 − 3.14 = 36.26 litres. The level rises more and more slowly. At 80 l the outflow is 10 % of 80, exactly 8 l/min. There it stops.

The tank holds 200 litres. It cannot get emptier than empty, and above 200 litres it overflows.

[Fill for 5 minutes](?mode=bestand&b0=20&zu=8&af=fest&ab=3&n=5) · [Equal inflow and outflow](?mode=bestand&b0=100&zu=12&af=fest&ab=12&n=5) · [Balance by itself](?mode=bestand&b0=0&zu=15&af=anteil&ab=15&n=30)

## Feedback

There are two kinds of feedback. **Reinforcing (+):** the change makes itself bigger. More rabbits bring more offspring. **Balancing (−):** the change slows itself down. The closer the tea is to room temperature, the less it cools.

“Positive” does **not** mean “good” here, and “negative” does not mean “bad”. Savings can reinforce themselves, but so can debts with interest. The sign only says whether the change is reinforced or slowed down.

The simulation shows three systems. For each you can set the share per step.

| System | flow per step | feedback | start |
|---|---|---|---|
| Rabbits | share of the stock | reinforcing | 100 rabbits |
| Tea | share of the gap to 20 °C | balancing | 90 °C |
| Rumour | share of the stock times the free share | first reinforcing, then balancing | 10 of 500 people |

With 20 % per year, 100 rabbits become 120, 144, 172.8, 207.36. The steps get bigger and bigger. After 20 years there would be about 3834. The comparison curve without feedback, only 20 more every year, reaches 500. The display rounds to whole rabbits, the calculation keeps the decimals.

For tea with 20 % per minute: 90, 76, 64.8, 55.8. The steps get smaller and smaller, the tea approaches 20 °C. Without feedback it would lose 14 °C every minute. After 20 minutes that would be −190 °C. That is impossible.

For the rumour with 50 % per day, the increase is largest from day 9 to day 10 (from about 249 to 311 people). After that it gets slower, because fewer and fewer people have not heard it yet.

[Rabbits](?mode=rueck&sy=kaninchen&rt=20&rn=10) · [Tea](?mode=rueck&sy=tee&rt=20&rn=10) · [Rumour](?mode=rueck&sy=geruecht&rt=50&rn=14)

## Time step and the Euler method

A computer cannot let time flow. It calculates in steps. In the **Euler method**, each step uses the flow from the beginning of the step, even though it really changes during the step.

For tea, the temperature drops every minute by 15 % of the gap to 20 °C. With Δt = 5 minutes you calculate like this:

| Step | gap | flow per minute | change in 5 min | temperature after |
|---|---|---|---|---|
| Start | 70 | | | 90 |
| 1 | 70 | 15 % of 70 = 10.5 | −52.5 | 37.5 |
| 2 | 17.5 | 15 % of 17.5 = 2.625 | −13.125 | 24.4 |
| 3 | 4.375 | 15 % of 4.375 ≈ 0.66 | −3.28 | 21.1 |

But the exact value after 5 minutes is about 53.1 °C. The computer is off by about 15.6 °C, because for 5 minutes it pretends the tea is still very hot.

After 30 minutes the exact value is 20.8 °C:

| Δt in minutes | calculated after 30 min | largest error up to then |
|---|---|---|
| 0.5 | 20.7 °C | 1.0 °C |
| 1 | 20.5 °C | 2.1 °C |
| 2 | 20.3 °C | 4.5 °C |
| 5 | 20.0 °C | 15.6 °C |
| 10 | 11.3 °C | 50.6 °C |
| 15 | 129.4 °C | 108.6 °C |

With 10 minutes the tea is colder than the room. With 15 minutes it is hotter than at the start. This does not happen in reality. It is an error of the method. Even if the value at the end happens to fit, the curve in between can be far off.

Smaller steps are more exact but need more calculations. For 60 minutes there are 120 steps with Δt = 0.5, but only 4 with Δt = 15.

In this view you can also choose bacteria. They grow by 5 % per minute. After 30 minutes there are exactly 448. With Δt = 15 minutes the computer only gets 306.

[Δt = 1](?mode=schritt&es=tee&dt=1) · [Δt = 5](?mode=schritt&es=tee&dt=5) · [Δt = 15](?mode=schritt&es=tee&dt=15) · [Bacteria](?mode=schritt&es=bakterien&dt=15)

## Four kinds of growth

The formula of the flow determines the shape of the curve. B is the stock, r the rate, L the limit. Here one step is one year. In linear growth r is a number of pieces, otherwise a share.

| Kind | inflow per year | shape of the curve | example | after 40 years |
|---|---|---|---|---|
| linear | r | straight line | 10 more stamps every year | 450 |
| exponential | r · B | steeper and steeper | savings with compound interest | 2263 |
| limited | r · (L − B) | steep at first, then flatter up to L | a drink warming up in a warm room | 592 |
| logistic | r · B · (1 − B/L) | S-shaped | fish in a pond | 497 |

The last column is for start 50, r = 10 (or 10 %) and L = 600. The start has doubled in year 5 (linear), year 8 (exponential) and year 9 (logistic). In limited growth this already happens in the first year.

In logistic growth the increase is largest in year 26, at a stock of about 306. That is close to half the limit. In the view you see the bars “increase per year” below. You can also double the start, the rate or the limit and compare both curves.

The simulation calculates all four kinds step by step, year by year. The maths simulations [Exponential growth](../../../mathematics/functions/exponential-growth/) and [Growth models](../../../mathematics/functions/growth-models/) show the same models with formulas.

[linear](?mode=wachstum&wm=linear&w0=50&wr=10) · [exponential](?mode=wachstum&wm=expo&w0=50&wr=10) · [limited](?mode=wachstum&wm=beschr&w0=50&wr=10&wk=600) · [logistic](?mode=wachstum&wm=logi&w0=50&wr=10&wk=600)

## Building and judging a model

The view shows measured data for tub, tea, bacteria, fish or reservoir. The numbers for each kind are fixed. You only decide on the **kind** of flow: **none**, **fixed** (always the same amount) or **share** (a part of the stock). For the outflow there are also **gap** (a part of the gap to a fixed value, such as room temperature) and **crowding** (share · stock² / limit). Share as inflow and crowding as outflow give logistic growth.

This is how you proceed: look at the shape of the data. Think about which flows fit the situation. Try it out and read the **deviation**. It is the mean distance, measured against the range of the data. Up to 4 % the model counts as fitting.

A model can almost fit and still be built wrongly. And a fitting model is **not proven**. It only explains the measured time well. Outside it, it can fail.

[Tub](?mode=bauen&bd=wanne&bz=kein&bo=kein) · [Tea](?mode=bauen&bd=tee&bz=kein&bo=fest) · [Fish](?mode=bauen&bd=fische&bz=anteil&bo=kein)

## Limits of the model

**The measured data are made up.** They are model values with small deviations and do not come from real measurements. **The rumour is strongly simplified:** everyone passes it on equally, nobody forgets it, every person can meet every other, and fractions of people are calculated too. Rabbits and bacteria have no enemies and no deaths here. There is only one stock, real systems often have many. The Euler method is simple, exact programs use better methods.

## For older students: build it in Python

A program only needs one loop. The function `flow` says how much is added per unit of time. An outflow is a negative number.

```python
def simulate(start, flow, dt, steps):
    stock = start
    values = [stock]
    for i in range(steps):
        stock = stock + flow(stock) * dt
        values.append(stock)
    return values

def tea(t):
    return -0.15 * (t - 20)

print(simulate(20, lambda b: 8 - 3, 1, 5))
for dt in [1, 5, 10, 15]:
    end = simulate(90, tea, dt, 30 // dt)[-1]
    print(dt, format(end, ".3f"))
```

Output:

```text
[20, 25, 30, 35, 40, 45]
1 20.534
5 20.017
10 11.250
15 129.375
```

## Common mistakes

| Mistake | What is right |
|---|---|
| “If the inflow drops, the stock drops too.” | As long as more flows in than out, the stock keeps rising. |
| “A constant stock means that nothing flows.” | Inflow equals outflow: something flows, but the level stays. |
| “Positive feedback is good, negative is bad.” | The signs only say reinforcing or balancing. |
| “The computer always calculates exactly.” | With a large time step the tea gets hotter than it was at the start. |
| “Growth always goes on like that.” | With a limit the curve flattens. |

## Tasks

Guess first. Then open the link. If the results are hidden, tap “Reveal” under “Results”.

**Basic level**

**1. Guess first, then reveal.** The tank holds 40 l. Inflow 6 l/min, outflow 4 l/min. How many litres are there after 10 minutes? [Go to the task](?mode=bestand&b0=40&zu=6&af=fest&ab=4&n=10&_hide=1)

<details><summary>Solution</summary>

Every minute 6 − 4 = 2 l are added. 40 + 10 · 2 = **60 l**.

</details>

**2. Guess first, then reveal.** The inflow was 10 l/min and is turned down to 6 l/min. The outflow stays at 4 l/min. Does the level rise or fall in the next 5 minutes? The tank holds 50 l. [Go to the task](?mode=bestand&b0=50&zu=6&af=fest&ab=4&n=5&_hide=1)

<details><summary>Solution</summary>

It keeps **rising**, only more slowly: 6 − 4 = 2 l per minute, so 60 l after 5 minutes.

</details>

**3. Still water?** 100 l in the tank, inflow and outflow 12 l/min each. What does the level show after 5 minutes? Does anything flow? [Go to the task](?mode=bestand&b0=100&zu=12&af=fest&ab=12&n=5&_hide=1)

<details><summary>Solution</summary>

The level stays at **100 l**. Still, 60 l flow through in 5 minutes.

</details>

**4. Rabbits.** 100 rabbits, 20 % increase every year. About how many are there after 5 years? And without feedback? [Go to the task](?mode=rueck&sy=kaninchen&rt=20&rn=5&_hide=1)

<details><summary>Solution</summary>

100 · 1.2⁵ ≈ **249**. Without feedback 20 are added every year, which is only 200.

</details>

**5. Guess first, then reveal.** The tea has 90 °C and drops every minute by 20 % of the gap to 20 °C. How warm is it after 5 minutes? Which feedback is this? [Go to the task](?mode=rueck&sy=tee&rt=20&rn=5&_hide=1)

<details><summary>Solution</summary>

The gap is 70 · 0.8⁵ ≈ 22.9. The tea has about **42.9 °C**. The feedback is balancing.

</details>

**Advanced level**

**6. Two Euler steps.** Tea at 90 °C, room 20 °C, 15 % per minute, Δt = 5 minutes. Calculate two steps by hand. Compare with the exact value after 10 minutes (35.6 °C). [Go to the task](?mode=schritt&es=tee&dt=5&_hide=1)

<details><summary>Solution</summary>

Step 1: 90 − 0.15 · 70 · 5 = **37.5 °C**. Step 2: 37.5 − 0.15 · 17.5 · 5 ≈ **24.4 °C**. The exact value would be 35.6 °C.

</details>

**7. Guess first, then reveal.** What happens with Δt = 15 minutes after 30 minutes? [Go to the task](?mode=schritt&es=tee&dt=15&_hide=1)

<details><summary>Solution</summary>

The first step: 90 − 0.15 · 70 · 15 = −67.5 °C. The second: −67.5 + 0.15 · 87.5 · 15 = 129.375. After 30 minutes the computer gets **129.4 °C** instead of 20.8 °C.

</details>

**8. Balance.** Inflow 9 l/min, every minute 15 % of the stock flows out. At how many litres does the level stay the same? [Go to the task](?mode=bestand&b0=0&zu=9&af=anteil&ab=15&n=30&_hide=1)

<details><summary>Solution</summary>

Outflow = inflow: 15 % of B is 9 l, so B = 9 ÷ 0.15 = **60 l**. After 30 minutes the level is already almost there (about 59.5 l).

</details>

**9. Model for tea.** Which inflow and which outflow fit the data? Give reasons using the shape of the curve. [Go to the task](?mode=bauen&bd=tee&bz=kein&bo=kein&_hide=1)

<details><summary>Solution</summary>

**No inflow, outflow by gap** to 20 °C. The deviation is about 0.6 %. A fixed outflow would give a straight line and is off by about 13 %.

</details>

**10. Limit or rate?** Logistic growth with start 20, rate 25 % and limit 600. What changes after 40 years if the limit is doubled? And if the rate is doubled instead? [Limit doubled](?mode=wachstum&wm=logi&w0=20&wr=25&wk=600&wv=grenze&_hide=1) · [Rate doubled](?mode=wachstum&wm=logi&w0=20&wr=25&wk=600&wv=rate&_hide=1)

<details><summary>Solution</summary>

Limit doubled: about **1198** instead of 600. The limit sets the goal. Rate doubled: after 40 years almost **600** in both cases, but the curve gets there earlier.

</details>

More tasks: [Start basic level](?mode=ueben&qn=1) · [Start advanced level](?mode=ueben&qn=7)

## What is it good for?

Stocks and flows help you think through many processes: water in reservoirs, money in accounts, animals in a habitat or heat in a building. If you recognise a feedback, you can predict whether something builds up or reaches a goal. And you learn to check results from computers: does the time step fit, does the model fit?

## Unplugged

**Cups and water:** A cup with marks is the stock. One person pours in 3 spoons per round, another takes out 1 spoon. Write down the level after each round. Change the rule to “take out half” and compare.

**Coins and tea:** 80 coins are the gap to room temperature. In every round half of them are removed: 80, 40, 20, 10, 5. Draw the curve. Why does it never go below zero?

**A rumour in class:** One person knows a secret word. In every round each person who knows it may tell one more person. Count and draw. When does it get slower?

## For teachers

**Use (draft):** Intended for grades 9 to 13. Prior knowledge: percentages and reading charts. **Learning goals:** Tell stock and flow apart. Recognise reinforcing and balancing feedback. Explain the Euler method and give reasons for errors caused by large steps. Recognise kinds of growth from the formula of the flow. Fit a model to data and judge it.

**Lesson plan (draft, 45 minutes):** (1) Start (5 min): the tub and guesses. (2) Balance (10 min): tasks 1 to 3. (3) Feedback (10 min): rabbits and tea, then tasks 4 and 5. (4) Time step (10 min): task 7 and a talk about errors. (5) Build a model (10 min): task 9. Growth fits into another lesson.

**Differentiation:** With little prior knowledge, the water tank and feedback are enough. Fast groups work on tasks 6 to 10 or the Python program. **Typical misconceptions:** If the inflow drops, the stock drops. A constant stock means no flow. Positive feedback is good. The computer always calculates exactly. Growth always continues.
