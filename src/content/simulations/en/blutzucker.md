---
description: Blood sugar in a control loop to try out. Insulin and glucagon as opponents, a cell with a receptor, a day with meals and exercise, type 1 and type 2 diabetes, hormones compared and tasks.
---

## What is it about?

**Hormones** are chemical messengers. Glands release them into the blood. They reach almost the whole body but act only on cells with a matching **receptor**.

**Blood sugar** is the amount of glucose in the blood. When fasting it is about 70 to 99 mg/dL (3.9 to 5.5 mmol/L). Use 18 mg/dL = 1 mmol/L. At 90 mg/dL only about 4.5 g of glucose are dissolved in 5 L of blood, roughly one and a half sugar cubes.

The brain uses glucose all the time, about 120 g a day, so around 5 g per hour. That is why the body keeps the value within narrow limits.

### The control loop

- **Sensing and controlling:** the pancreas senses blood sugar.
- **Set point:** the range the body keeps.
- **Control variable:** the amount of insulin and glucagon in the blood.
- **Negative feedback:** the response counteracts the deviation.

| State | Hormone | Effect |
|---|---|---|
| Value high (after a meal) | **insulin** from the B cells | muscle and fat take up glucose, the liver builds **glycogen** |
| Value low (no food for a long time) | **glucagon** from the A cells | the liver breaks down glycogen and releases glucose into the blood |

Glucagon is a hormone. Glycogen is the storage substance. The liver stores about 100 g of glycogen, the muscles about 400 g. Muscle glycogen does not reach the blood as glucose.

### At the cell

Insulin binds to the receptor on the outside of a muscle or fat cell. The cell moves vesicles with **glucose transporters** into the membrane. Only then does much glucose flow in. So insulin does not break down sugar itself.

### Disorders

- **Type 1 diabetes:** the immune system destroys the B cells. Insulin is missing.
- **Type 2 diabetes:** insulin is present, at first often even more. The cells respond more weakly. There are several causes, including genetic predisposition.

Two hours after a drink with 75 g of glucose, a value from 200 mg/dL counts as a sign of diabetes, below 140 mg/dL as normal. Only a medical examination can decide.

### Hormone and nerve

Hormones travel with the blood. They act more slowly, broadly and often longer. Nerves conduct within milliseconds to particular cells. The simulation [Synapse](../../neurobiology/synapse/) shows how this works at a synapse.

## Controls

- **Control loop in the body:** choose high, normal or low and follow the arrows.
- **At the cell:** turn insulin and receptor on or off.
- **One day:** drag plates and bike on the timeline. Read off a time in the chart.
- **You are in control:** release insulin or glucagon yourself and keep the value between 70 and 140 mg/dL.
- **Disorders:** compare three curves after the same sugary drink.
- **Hormones at a glance:** look at insulin, glucagon, adrenaline and thyroxine.
- **Practice:** twelve kinds of tasks on two levels.

## Limits of the model

- The curves come from a **simplified model**. The numbers are guide values and differ from person to person.
- Colours and shapes of the particles are models. Sizes and numbers are not to scale.
- Only the most important pathways are shown. Liver, kidneys, muscles and further hormones do more than you see here.
- The game is **a game model, not for real treatment**. There is no dosing and no diagnosis.
- Diabetes is nobody’s fault. The simulation judges neither bodies nor food.
- Anyone with questions about their own health should see a doctor.

## Try it out

1. Which organs act when blood sugar is high? [Load example](?mode=kreis&zustand=hoch)
2. Turn insulin off. What happens to the vesicles? [Load example](?mode=zelle&insulin=0)
3. Look at a day without food. Does the value fall to zero? [Load example](?mode=tag&frueh=0&essen=0&abend=0&sport=0)
4. Move the exercise to just after lunch. [Load example](?mode=tag&sport=13)

## Tasks

### Task 1: Which hormone?

Blood sugar is low. Which hormone is mainly released, and what does the liver do? [Load task](?mode=kreis&zustand=niedrig&_hide=1)

<details>
<summary>Show solution</summary>

The pancreas releases **glucagon**. The liver breaks down glycogen and releases glucose into the blood. The value rises.

</details>

### Task 2: Receptor

Insulin is in the blood but the receptor is missing. What happens at the cell? [Load task](?mode=zelle&rezeptor=0&_hide=1)

<details>
<summary>Show solution</summary>

The cell does not respond. The vesicles with the transporters stay inside and only little glucose gets in. A hormone acts only on cells with a matching receptor.

</details>

### Task 3: Converting

A meter shows 126 mg/dL. How many mmol/L is that? [Load task](?mode=stoerung&typ=ohne&_hide=1)

<details>
<summary>Show solution</summary>

$126 \div 18 = 7$ mmol/L.

</details>

### Task 4: Glucose in the blood

5 L of blood contain 80 mg/dL of glucose. How many grams is that? [Load task](?mode=kreis&zustand=normal&_hide=1)

<details>
<summary>Show solution</summary>

5 L are 50 dL. $50 \cdot 80 = 4000$ mg, so 4 g.

</details>

### Task 5: Disorders

Three people have the same sugary drink: no disorder, untreated type 1 and type 2. What does the curve look like in type 1? Make a guess, give a reason, then reveal it. [Load task](?mode=stoerung&typ=typ1&_hide=1)

<details>
<summary>Show solution</summary>

The type 1 curve already starts raised, rises the most and stays high. Insulin is missing because the immune system has destroyed the B cells.

</details>

### Task 6: Brain (advanced)

The brain uses about 5 g of glucose per hour. The liver holds about 100 g of glycogen. How long would that last on paper if only the brain used glucose? [Load task](?mode=tag&frueh=0&essen=0&abend=0&sport=0&_hide=1)

<details>
<summary>Show solution</summary>

$100 \div 5 = 20$ hours. In reality other cells use glucose too, and the liver makes new glucose from other substances.

</details>

### Task 7: Control loop (advanced)

Why is the regulation of blood sugar called negative feedback? [Load task](?mode=kreis&zustand=hoch&_hide=1)

<details>
<summary>Show solution</summary>

The response counteracts the deviation. If the value is high, insulin lowers it. If it is low, glucagon raises it. So the value returns to the set range.

</details>

## Ideas for lessons

- The class can model the control loop with a heater and thermostat and compare it with blood sugar (the computer science simulation “System dynamics” also shows feedback).
- The game “You are in control” invites a talk about the delay of hormone action.
- Hormone and nerve can be compared in a table.
- For the topic of diabetes, a careful, factual language can be agreed on. Nobody has to talk about their own health.
- Please check the curriculum to see whether the terms receptor and feedback are required in your grade.
