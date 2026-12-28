---
description: Resting potential and action potential of a nerve cell to try out. Ions, channels and pump, threshold, refractory period, stimulus strength, conduction with and without myelin and tasks.
---

## What is it about?

Nerve cells pass on information as short electrical signals. The long extension that conducts them is called the **axon**. Its membrane separates two solutions with different ions.

### Resting potential

| Ion | outside (mmol/L) | inside (mmol/L) |
|---|---|---|
| K⁺ | 5 | 140 |
| Na⁺ | 145 | 12 |
| Cl⁻ | 110 | 10 |

At rest mainly **K⁺ channels** are open. K⁺ moves out, down its concentration gradient. This leaves an excess of negative charge inside, which pulls K⁺ back. Where the two balance, we find the equilibrium potential for K⁺, about −89 mV. Because a little Na⁺ also leaks in and the membrane lets Cl⁻ through, a **resting potential** of about −70 mV is established: the inside is negative compared with the outside.

In each cycle the **Na⁺-K⁺ pump** moves 3 Na⁺ out and 2 K⁺ in, and it needs ATP to do this. It maintains the concentration differences.

### Action potential

| Phase | Na⁺ channels | K⁺ channels | What happens |
|---|---|---|---|
| Rest | closed | closed | inside negative |
| Stimulus up to threshold | first ones open | closed | voltage becomes less negative |
| Depolarisation | open | open slowly | Na⁺ flows in, inside briefly positive |
| Repolarisation | inactivated | open | K⁺ flows out, inside negative again |
| Hyperpolarisation | recovering | close slowly | briefly more negative than at rest |

These are the **voltage-gated** channels. The K⁺ channels for the resting potential are different ones and stay open.

- **All or nothing:** below the **threshold** almost nothing happens. Above it, the action potential always runs in nearly the same way.
- **Refractory period:** shortly after the action potential the Na⁺ channels are inactivated. At first no stimulus has any effect (absolute), then only a particularly strong one does (relative).
- **Stimulus strength:** a stronger constant stimulus does not make the action potentials higher but **more frequent**.
- In each action potential only a tiny fraction of the ions passes through the membrane. The concentrations stay almost the same.

### Conduction

Without a **myelin sheath** the action potential is built up anew at every point (**continuous**). With myelin this happens only at the **nodes of Ranvier**. In between, the voltage spreads very quickly beneath the insulation. This kind of conduction is called **saltatory**. An action potential does not run backwards, because the region behind it is refractory.

$$v = \frac{s}{t}$$

## How to use it

- **Resting potential:** drag the three sliders in the picture. The dot on the scale shows the voltage.
- **Action potential:** drag along the curve or tap a phase. The channels show the same moment. “Pump is running” lets you stop the pump.
- **Threshold:** drag the stimulus strength in the second graph.
- **Refractory period:** drag the point in the field, to the right for a longer interval, upwards for a stronger second stimulus.
- **Stimulus strength:** set a constant stimulus and read off the frequency.
- **Conduction:** switch myelin on and off, drag the thickness and start the race.
- **Practice:** twelve types of task on two levels.

## Limits of the model

- **The colours of the ions are model colours.** Ions, channels and membrane are not drawn to scale, and the number of ions in the picture only shows a ratio.
- The **Resting potential** view uses the Goldman equation for a mammalian cell at 37 °C and gives −67 mV. The other curves use the model of **Hodgkin and Huxley** (1952). It describes the giant axon of a squid and rests at −65 mV.
- The speed of the channels corresponds to about 16 °C. In human nerve cells an action potential runs faster.
- The stimulus is given as current per membrane area (µA/cm²). A real sensory stimulus is first converted into such a current by the cell.
- The threshold is not a fixed value. It depends on the state of the channels.
- A constant stimulus above 50 µA/cm² cannot be set. In the model the Na⁺ channels then stay inactivated, and the train of action potentials breaks off.
- The pump does not appear in the Hodgkin-Huxley calculation. The fact that the curve stays the same without it applies to single action potentials, not in the long run.
- Simple rules of thumb are used for the conduction speed: with myelin about 6 m/s per micrometre of thickness, without myelin about the square root of the thickness. Both are **guide values**. In reality very thin axons mostly have no myelin.
- The picture of the axon shows the process greatly slowed down, and the excited section is drawn shortened.

## Try it out

1. Which channels are open while the voltage rises? [Load example](?mode=ap&t=1.8)
2. Stop the pump. Does the action potential change? [Load example](?mode=ap&pumpe=0)
3. At what stimulus strength does the first action potential arise? [Load example](?mode=schwelle&reiz=14)
4. How strong does the second stimulus have to be after 3 ms? [Load example](?mode=refrak&ab=3&r2=30)
5. Double a constant stimulus from 10 to 20. Does the frequency double? [Load example](?mode=code&dr=10)
6. How thick would an axon without myelin have to be to conduct as fast as a 1 µm thick one with myelin? [Load example](?mode=leit&d=1)

## Tasks

### Task 1: Which phase?

Look at the channels. Which phase is this, and which ions are flowing? [Load task](?mode=ap&t=2.35&_hide=1)

<details>
<summary>Show solution</summary>

Repolarisation. The Na⁺ channels are inactivated, the K⁺ channels are open. K⁺ flows out, and the inside becomes negative again.

</details>

### Task 2: Twice as strong

A stimulus of 30 µA/cm² triggers an action potential. What changes at 60? [Load task](?mode=schwelle&reiz=60&_hide=1)

<details>
<summary>Show solution</summary>

Almost nothing. The peak only rises from about 35 to 37 mV. Above the threshold the action potential runs in nearly the same way.

</details>

### Task 3: Does the pump keep the action potential going?

Stop the pump and watch the curve. Why does it not change? [Load task](?mode=ap&pumpe=0&t=0.5)

<details>
<summary>Show solution</summary>

The ions flow through the open channels by themselves as long as the concentration differences exist. They hardly change with each action potential. Only after a very large number of action potentials would the pump be missed.

</details>

### Task 4: Second stimulus

The second stimulus follows after 3 ms with 30 µA/cm². Does a second action potential arise? How strong would it have to be? [Load task](?mode=refrak&ab=3&r2=30&_hide=1)

<details>
<summary>Show solution</summary>

No. The axon is in the relative refractory period. About 57 µA/cm² would be needed, almost four times as much as at rest.

</details>

### Task 5: From the foot to the spinal cord

An excitation travels 1 m. How long does it take at 60 m/s and how long at 1 m/s?

<details>
<summary>Show solution</summary>

$1\ \text{m} \div 60\ \text{m/s} \approx 0.017\ \text{s} = 17\ \text{ms}$. At 1 m/s it is 1000 ms, a whole second.

</details>

### Task 6: Equilibrium for K⁺ (advanced)

At 37 °C, $U = 61.5\ \text{mV} \cdot \lg\frac{c_\text{outside}}{c_\text{inside}}$. Calculate the equilibrium potential for K⁺ with 5 and 140 mmol/L. Why is the resting potential less negative? [Load task](?mode=ruhe)

<details>
<summary>Show solution</summary>

$\lg(5 \div 140) \approx -1.447$, so $U \approx -89\ \text{mV}$. At rest a little Na⁺ also leaks in, and Cl⁻ can pass through the membrane too. Both shift the voltage towards less negative values.

</details>

### Task 7: Thickness instead of myelin (advanced)

How thick would an axon without myelin have to be to conduct as fast as a 1 µm thick one with myelin? Use the simulation's rules of thumb: with myelin 6 m/s per micrometre, without myelin the square root of the thickness. [Load task](?mode=leit&d=1)

<details>
<summary>Show solution</summary>

With myelin it is about 6 m/s. Without myelin $\sqrt{d} = 6$ must hold, so $d = 36$ µm. Myelin therefore saves a great deal of space.

</details>

## Sources

- A. L. Hodgkin, A. F. Huxley: A quantitative description of membrane current and its application to conduction and excitation in nerve. The Journal of Physiology 117 (1952), pp. 500–544. The equations and parameters come from this work.
- Concentrations, permeabilities and conduction speeds are usual textbook values and rounded.
