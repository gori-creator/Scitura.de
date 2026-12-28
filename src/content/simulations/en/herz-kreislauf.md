---
description: Heart and blood circulation to look at and try out. Heartbeat with valves, pulmonary and systemic circuit, artery, vein and capillary, pulse and cardiac output, pressure curves and tasks.
---

## What is it about?

The **heart** is a hollow muscle with four chambers: two **atria** and two **ventricles**. It pumps the blood through two circuits, one after the other. Right and left are always meant from the person's point of view. So in the picture the right side of the heart is on the left.

### The path of the blood

- **Pulmonary circuit:** right ventricle → pulmonary artery → lung capillaries → pulmonary veins → left atrium. The blood takes up oxygen and releases carbon dioxide.
- **Systemic circuit:** left ventricle → aorta → arteries → body capillaries → veins → right atrium. The blood releases oxygen and takes up carbon dioxide.

**Arteries** lead away from the heart, **veins** lead towards the heart. This is always true, no matter how much oxygen the blood carries: the pulmonary artery carries oxygen-poor blood.

### One heartbeat

| Phase | Atrioventricular valves | Semilunar valves | What happens |
|---|---|---|---|
| Contraction | shut | shut | pressure rises, volume stays the same |
| Ejection | shut | open | blood flows into the aorta and the pulmonary artery |
| Relaxation | shut | shut | pressure falls, volume stays the same |
| Filling | open | shut | blood flows in from the atria |

Contraction and ejection together are called **systole**, relaxation and filling **diastole**. The valves work as one-way valves: they open and close only because of the pressure difference. The two **heart sounds** occur when the valves shut.

### Blood vessels

- **Artery:** thick, elastic wall with a lot of muscle, high pressure.
- **Vein:** thin wall, wide interior, low pressure. Muscles push the blood on, venous valves stop it from flowing back.
- **Capillary:** wall of just one layer of cells. All capillaries together have a huge cross-sectional area, so the blood flows very slowly there.

### Cardiac output

$$\text{cardiac output} = \text{pulse} \cdot \text{stroke volume}$$

At rest it is about $75 \cdot 70\ \text{mL} = 5.25\ \text{L}$ per minute. During exercise, pulse **and** stroke volume rise. The muscles then get most of the blood, the brain about the same amount as before.

## How to use it

- **Heartbeat:** drag along the timeline, tap a phase or let it run. Rings at the valves show the heart sounds.
- **Two circuits:** drag the blood cell along its path or choose “Next station”.
- **Blood vessels:** choose artery, vein or capillary, also by tapping in the chart.
- **Exercise:** drag the slider from rest to very high. The line in each bar shows the value at rest.
- **Pressure and volume** (advanced): drag in the graphs. The heart next to them shows the same moment.
- **Practice:** twelve types of task on two levels.

## Limits of the model

- **Red and blue are model colours.** Oxygen-poor blood is dark red, oxygen-rich blood is bright red.
- Heart, vessels, blood cells and organs are **not drawn to the same scale**. The course of the large vessels is simplified.
- All numbers are **typical values** for healthy adults. They differ from person to person.
- The pressure curves come from a simplified calculation model of the left side of the heart. Fine details of real measured curves are missing.
- The blood cell in the “Two circuits” view moves at a steady speed. In reality it is fast in the aorta and slow in the capillaries.
- The simulation is **not a medical tool** and gives no advice on health or training.

## Try it out

1. Stop the heartbeat when all valves are shut. How often does this happen in each beat? [Load example](?mode=herz&t=0.03)
2. Follow a blood cell all the way round once. How often does it pass through the heart? [Load example](?mode=kreis&ort=0)
3. Watch the muscle and the venous valves in the leg. [Load example](?mode=gefaess&gf=vene)
4. Increase the exercise level. Which organ gets almost the same amount of blood as at rest? [Load example](?mode=sport&bel=0)
5. In the graph, find the point where ventricular pressure and aortic pressure cross. [Load example](?mode=druck&t=0.06)

## Tasks

### Task 1: Which phase?

Look at the valves and ventricles. Which phase of the heartbeat is this? [Load task](?mode=herz&t=0.18&_hide=1)

<details>
<summary>Show solution</summary>

Ejection. The semilunar valves are open, the atrioventricular valves are shut. Both ventricles pump blood into the arteries at the same time.

</details>

### Task 2: Always oxygen-rich?

Someone says: “Arteries always carry oxygen-rich blood.” Check this at this point. [Load task](?mode=kreis&ort=22&_hide=1)

<details>
<summary>Show solution</summary>

The blood cell is in the pulmonary artery. It leads away from the heart to the lungs, but the blood is oxygen-poor. What decides the name is the direction, not the oxygen.

</details>

### Task 3: Why so slow?

In the capillaries the blood flows only about 0.03 cm per second. Why is this useful? [Load task](?mode=gefaess&gf=kapillare&_hide=1)

<details>
<summary>Show solution</summary>

This leaves time for oxygen and nutrients to pass into the tissue and carbon dioxide into the blood. The blood is slow because all capillaries together have a huge cross-sectional area.

</details>

### Task 4: One day of work

The pulse is 75 per minute on average, the stroke volume 70 mL. How often does the heart beat in one day, and how much blood does the left ventricle pump?

<details>
<summary>Show solution</summary>

$75 \cdot 60 \cdot 24 = 108\,000$ beats. $108\,000 \cdot 0.070\ \text{L} = 7560\ \text{L}$. It is the same blood again and again, because the body contains only about 5 to 6 litres.

</details>

### Task 5: While running

The pulse rises to 150 per minute and the stroke volume to 100 mL. Calculate the cardiac output and compare it with rest. [Load task](?mode=sport&bel=71&_hide=1)

<details>
<summary>Show solution</summary>

$150 \cdot 100\ \text{mL} = 15\ \text{L}$ per minute, almost three times as much as at rest (5.25 L).

</details>

### Task 6: Ejection fraction (advanced)

The filled left ventricle contains 120 mL of blood, after the beat 50 mL are left. What fraction was ejected?

<details>
<summary>Show solution</summary>

$120 - 50 = 70$ mL. $70 \div 120 \approx 58\%$. So the ventricle never empties completely.

</details>

### Task 7: Valve and pressure (advanced)

At 0.39 s the semilunar valve to the aorta is shut, although the pressure in the ventricle is still high. Why? [Load task](?mode=druck&t=0.39&_hide=1)

<details>
<summary>Show solution</summary>

What matters is not the pressure itself but the difference. Ventricular pressure has fallen below aortic pressure, so the blood pushes against the valve from the aorta side and shuts it.

</details>

## Ideas for lessons

- **Measure the pulse:** count the pulse at the wrist at rest and after squats (15 seconds, times four). Taking part is voluntary, values stay private and are not compared or graded.
- **Build a model:** two bottles with valves made of plastic film as ventricle and atrium. Discuss what the model shows and what it does not.
- **Typical misconceptions:**
  - “Arteries always carry oxygen-rich blood.” – The pulmonary artery shows the opposite.
  - “Venous blood is blue.” – It is dark red. Veins look bluish through the skin.
  - “The right and left sides of the heart beat one after the other.” – Both ventricles work at the same time.
  - “The heart sound comes from the muscle.” – It coincides with the shutting of the valves.
  - “During sport the heart only beats faster.” – The stroke volume rises too.
- **Further topics:** if a valve does not shut tightly, some of the blood flows back. This is a good way to explain the job of the valves. For pressure in liquids, the simulation [Pressure](../../../physics/mechanics/pressure-hydraulics-air-pressure/) fits well.
