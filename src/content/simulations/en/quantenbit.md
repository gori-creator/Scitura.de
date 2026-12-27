---
description: "Qubits: a qubit as an arrow on a circle, measurement, the gates X, Z and H, two entangled qubits and the limits of quantum computers. With tasks."
---

**Draft:** this material simplifies a lot and has not been checked by a subject expert yet. Please coordinate it with physics lessons before use.

## What is it about?

A **bit** is like a switch: it is 0 or 1. You can look as often as you like and nothing changes.

A **quantum bit** (**qubit**) is different. Before a measurement it is described by **two numbers**, the **amplitudes** a and b:

$$\psi = a\,|0\rangle + b\,|1\rangle \qquad\text{with}\qquad a^2 + b^2 = 1$$

A measurement gives **exactly one** of the results 0 or 1: 0 with probability $a^2$, 1 with $b^2$. Afterwards the qubit is in the measured state.

The two numbers can be pictured as an **arrow on the unit circle**: $|0\rangle$ points right, $|1\rangle$ points up. The arrow at angle $\theta$ has $a = \cos\theta$ and $b = \sin\theta$.

[Arrow at 30°](?mode=bit&w=30) · [Equal chances](?mode=bit&w=45)

### Limits of this picture

This is a **teaching model** with real numbers. In full quantum mechanics the amplitudes are **complex numbers**; a qubit is then drawn as a point on the **Bloch sphere**. The angle in our picture is **not** the angle on the Bloch sphere. States that differ only in the sign of both numbers are physically the same.

## Measuring

- A **single** measurement always gives just 0 or 1. The result is chance.
- Afterwards the state is the measured one. Measuring again at once gives **the same**.
- Probabilities show only when you measure **many identically prepared** qubits. The relative frequency then usually approaches $a^2$ and $b^2$.

[Measure once](?mode=messen&w=45&mk=1&sn=3) · [10,000 measurements at 25%](?mode=messen&w=30&n=10000)

## Gates

Operations on qubits are called **gates**. Each one can be undone. In the picture all three are reflections:

| Gate | Effect on (a, b) | In the picture |
| --- | --- | --- |
| X | (b, a) | reflection in the 45° axis, “NOT” |
| Z | (a, −b) | reflection in the axis of $\vert 0\rangle$ |
| H (Hadamard) | $\left(\tfrac{a+b}{\sqrt2}, \tfrac{a-b}{\sqrt2}\right)$ | reflection in the 22.5° axis |

**Interference:** applying H twice leads back to the start. In the second H amplitudes cancel. Two coin tosses in a row cannot do that.

[H twice](?mode=gatter&gc=HH) · [Z changes no probability](?mode=gatter&gc=HZ) · [H Z H acts like X](?mode=gatter&gc=HZH)

## Two qubits

Two qubits need **four** amplitudes: for 00, 01, 10 and 11. The first bit belongs to Alice, the second to Bob.

H on Alice’s qubit followed by **CNOT** (Bob’s qubit is flipped if Alice’s is 1) gives

$$\tfrac{1}{\sqrt2}\,\bigl(|00\rangle + |11\rangle\bigr)$$

This state is **entangled**: it cannot be made from two separate arrows. You can tell by $ad - bc \neq 0$ (a, b, c, d being the amplitudes of 00, 01, 10, 11). Measuring both always gives equal results. Each one on its own is 1 with 50%, **whatever the other person does**. So **no message** can be sent this way.

[Entanglement](?mode=zwei&zs=HC&zc=1) · [For comparison: without CNOT](?mode=zwei&zs=Hh&zc=1)

## What quantum computers can and cannot do

- Describing $n$ qubits takes $2^n$ amplitudes. But one measurement gives only $n$ bits. So a quantum computer does **not** read off all possibilities.
- Faster methods are known only for **special tasks**. Searching unordered data takes about $\sqrt N$ instead of about $N$ calls with Grover’s method. Factoring large numbers would be far faster on an ideal device.
- **Noise** (heat, radiation, vibrations) corrupts qubits. Error correction needs many extra qubits.
- Today quantum computers **do not replace** ordinary computers.

[30 qubits](?mode=kann&kt=amp&nq=30) · [Search among 1,000,000](?mode=kann&kt=such&ne=6) · [Noise](?mode=kann&kt=stoer&sp=1&sm=100) · [What for?](?mode=kann&kt=eignung)

## Try it

1. Set $\theta = 60°$ in the arrow picture. Estimate $a^2$ and $b^2$ before reading them.
2. Measure the same qubit several times. Compare with 100 freshly prepared qubits.
3. Predict what the gates H, H, X do to $|0\rangle$. Check in the gate view.
4. With two qubits build H for Alice and CNOT. Measure 1000 pairs.

[Practise tasks](?mode=ueben&qn=1)

## Tasks

**1.** A qubit is in the state $0.6\,|0\rangle - 0.8\,|1\rangle$. What are the probabilities of 0 and 1?

<details><summary>Show solution</summary>

$0.6^2 = 0.36$ and $(-0.8)^2 = 0.64$, so 36% for 0 and 64% for 1. The minus sign does not matter for the probability.

</details>

**2.** What do the gates H, Z, H in a row do to $|0\rangle$? [Load](?mode=gatter&gw=0&gc=HZH&_hide=1)

<details><summary>Show solution</summary>

H: $(0.707 \mid 0.707)$. Z: $(0.707 \mid -0.707)$. H: $(0 \mid 1)$. The result is $|1\rangle$, just like a single X. [See it in the simulation](?mode=gatter&gc=HZH)

</details>

**3.** After H on $|0\rangle$ a qubit is measured and gives 1. Then H follows again and another measurement. How likely is 0?

<details><summary>Show solution</summary>

After the first measurement the state is $|1\rangle$. H turns it into $(0.707 \mid -0.707)$, so 50% for 0. Without the measurement in between the result would be 0 for certain.

</details>

**4.** Is $\tfrac{1}{\sqrt2}(|00\rangle + |01\rangle)$ entangled?

<details><summary>Show solution</summary>

No. $ad - bc = 0.707 \cdot 0 - 0.707 \cdot 0 = 0$. Alice’s qubit is certainly 0, Bob’s is $(0.707 \mid 0.707)$: a product state.

</details>

**5.** How many amplitudes describe 20 qubits, and how many bits does a measurement give? [Load](?mode=kann&kt=amp&nq=20&_hide=1)

<details><summary>Show solution</summary>

$2^{20} = 1{,}048{,}576$ amplitudes, but only 20 bits.

</details>

**6.** Alice and Bob share the entangled state $\tfrac{1}{\sqrt2}(|00\rangle + |11\rangle)$. Alice applies H to her qubit. With which probability does Bob then measure 1? [Load](?mode=zwei&zs=HCH&zc=1&_hide=1)

<details><summary>Show solution</summary>

Still 50%. Bob’s probability does not depend on what Alice does.

</details>

## Ideas for lessons

- **Typical misconceptions** are taken up in the “Misconceptions” view: “0 and 1 at once”, “just unknown”, “tries everything at once”, “entangled qubits send messages”, “faster at everything”, “measuring changes nothing”. Let the class vote before revealing. [Misconceptions](?mode=irrtum&ir=2)
- **Without a device:** put a cardboard arrow on a circle; perform H as “reflecting in the 22.5° line” with a mirror. Find the probabilities with a ruler, as squares of the side lengths.
- **Links:** polarisation of light and interference at the double slit give physical examples; see the simulations [Polarisation and refraction in the wave model](../../../physics/optics/polarisation-huygens-refraction/) and [Double slit and grating](../../../physics/optics/double-slit-grating/). Classical gates are in [Logic gates and switching circuits](../../computer-engineering/logic-gates-circuits/).
- **Discussion:** why is “faster at special tasks” not the same as “faster”?
