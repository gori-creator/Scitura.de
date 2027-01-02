---
description: Chemical synapse to watch and try out. Transmission in seven steps, cards to put in order, EPSP and IPSP, spatial and temporal summation, sites of action of poisons and medicines and tasks.
---

## What is it about?

At a **synapse** a nerve cell passes its signal on to the next cell, for example to another nerve cell or to a muscle. Between the two lies the **synaptic cleft**. It is only about 20 to 50 nanometres wide. No current jumps across it: the signal is carried over by a chemical messenger, the **transmitter** (neurotransmitter).

The simulation [Nerve cell: resting and action potential](../resting-and-action-potential/) shows how the electrical signal arises in the axon.

### Transmission in seven steps

The example is the synapse between a nerve and a skeletal muscle (**motor end plate**). The transmitter is **acetylcholine**.

1. An action potential reaches the **terminal button**.
2. Ca²⁺ channels open, Ca²⁺ flows in.
3. **Vesicles** fuse with the membrane and release acetylcholine.
4. Acetylcholine diffuses across the cleft.
5. It binds to **receptors** on the outside of the muscle fibre. These receptors are channels as well, and they open.
6. Mainly Na⁺ flows in. An action potential arises in the muscle fibre and the muscle contracts.
7. The enzyme **acetylcholinesterase** splits acetylcholine into acetate and choline. Choline is taken up again.

The signal only travels in one direction, because vesicles are found only in the terminal button and the matching receptors only on the other side.

### Excitatory or inhibitory

| | excitatory | inhibitory |
|---|---|---|
| Channel lets through | mainly Na⁺, inwards | for example Cl⁻, inwards |
| Voltage of the target cell | less negative | even more negative |
| Name | **EPSP** | **IPSP** |

Whether a transmitter excites or inhibits is decided by the **receptor** and its channel, not by the amount of transmitter.

### Summation

A nerve cell in the brain has thousands of synapses. Their EPSPs and IPSPs add up. If the sum reaches the threshold at the **axon hillock**, an action potential arises.

- **Spatial summation:** several synapses are active at the same time.
- **Temporal summation:** one synapse is active several times in quick succession. The next EPSP arrives before the previous one has faded.

### Poisons and medicines

| Substance | Site of action | Effect |
|---|---|---|
| Botulinum toxin | vesicles do not fuse | muscle stays limp |
| Curare | occupies the receptor without opening it | muscle stays limp |
| E 605 | blocks the enzyme, acetylcholine stays in the cleft | muscle cramps |
| Atropine | occupies another type of receptor in the eye, heart and glands | for example a wide pupil |
| Nicotine | opens receptors, mainly on nerve cells | more action potentials |

Some of these substances are used in medicine, for example atropine in eye treatment and botulinum toxin for muscle cramps. Nicotine is addictive.

## How to use it

- **Transmission:** tap a number from 1 to 7 or let the whole process run.
- **Put in order:** tap the cards one after another, then “Check”. Tap again to take a card back.
- **Excitatory or inhibitory:** tap one of the two synapses.
- **Summation:** tap synapses on the cell and drag the interval of the signals. With an interval above 0 ms, one excitatory synapse is active several times.
- **Poisons and medicines:** choose a substance and compare it with “no substance”.
- **Practice:** twelve types of task on two levels.

## Limits of the model

- **Colours and shapes are models.** Particles, channels, vesicles and cleft are not drawn to the same scale, and there are far fewer particles than in reality.
- In reality transmission takes only about a millisecond. Here it runs greatly slowed down, and in reality the muscle does not contract until slightly later.
- The Summation view is a simple model: rest −70 mV, threshold −55 mV, each EPSP +6 mV, each IPSP −5 mV, fading with a time constant of 10 ms. Real EPSPs of single synapses in the brain are much smaller, mostly below 1 mV, and signals become weaker on their way to the axon hillock.
- Not every inhibitory synapse makes the cell more negative. Some inhibit by weakening the effect of excitatory synapses.
- The receptor for atropine is not itself a channel. It acts through further molecules in the cell, which are missing here.
- E 605 is only converted into the active substance inside the body.
- The simulation only shows **where** substances act. It does **not give medical advice**.

## Try it out

1. Watch what happens to the vesicles in the third step. [Load example](?mode=ablauf&s=3)
2. How many excitatory synapses have to be active at the same time? [Load example](?mode=summe&e=2&i=0&dt=0)
3. A single synapse fires four times. Up to which interval does an action potential arise? [Load example](?mode=summe&e=4&i=0&dt=2)
4. Compare curare and botulinum toxin. How can you see the difference in the cleft? [Load example](?mode=gift&g=curare)

## Tasks

### Task 1: Which step?

Which step of transmission can you see? Describe which particles are moving. [Load task](?mode=ablauf&s=2&_hide=1)

<details>
<summary>Show solution</summary>

Step 2: the Ca²⁺ channels are open. Ca²⁺ flows from the cleft into the terminal button.

</details>

### Task 2: Does the current jump?

Someone says: “The electric current jumps across the cleft.” What is wrong with that? [Load task](?mode=ablauf&s=4&_hide=1)

<details>
<summary>Show solution</summary>

In the cleft the transmitter moves by diffusion. The electrical signal is translated into a chemical one. Only in the target cell does an electrical signal arise again.

</details>

### Task 3: Order

Put the seven steps in the right order. [Load task](?mode=ordnen&o=7)

<details>
<summary>Show solution</summary>

Action potential arrives, Ca²⁺ flows in, vesicles fuse, transmitter diffuses, transmitter binds, Na⁺ flows in, transmitter is split.

</details>

### Task 4: Calculating at the axon hillock

Three excitatory synapses and one inhibitory synapse are active at the same time. What voltage results? Does an action potential arise? [Load task](?mode=summe&e=3&i=1&dt=0&_hide=1)

<details>
<summary>Show solution</summary>

$-70 + 3 \cdot 6 - 1 \cdot 5 = -57$ mV. The threshold of −55 mV is not reached, so no action potential arises.

</details>

### Task 5: What does the substance do?

At which step does the substance act, and what happens to the muscle? [Load task](?mode=gift&g=e605&_hide=1)

<details>
<summary>Show solution</summary>

The enzyme in the cleft is blocked (step 7). Acetylcholine stays in the cleft and keeps stimulating the receptors. The muscle cramps.

</details>

### Task 6: Temporal summation (advanced)

A synapse fires at intervals of 2 ms. Calculate the voltage after the second EPSP. After 2 ms about 82 % of the first one is still left. [Load task](?mode=summe&e=2&i=0&dt=2&_hide=1)

<details>
<summary>Show solution</summary>

$-70 + 0.82 \cdot 6 + 6 \approx -59.1$ mV. Only the fourth stimulus reaches the threshold.

</details>

### Task 7: An antidote (advanced)

After an operation, the effect of a substance that acts like curare is to be ended. Why does an inhibitor of acetylcholinesterase help? [Load task](?mode=gift&g=curare&_hide=1)

<details>
<summary>Show solution</summary>

Curare and acetylcholine compete for the same binding site. If acetylcholine is split more slowly, there is more of it in the cleft. It then occupies more receptors again.

</details>
