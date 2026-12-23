## What is it about?

In a **Mach-Zehnder interferometer** a half-silvered mirror (**beam splitter**) divides light into two paths. Two mirrors guide both parts to a second beam splitter where they superpose again. Behind it are the detectors D1 (to the right) and D2 (on top).

The simulation shows the experiment with bright light and with single photons, the question of the path, delayed choice and three applications.

### The rules in brief

The extra optical path of the upper arm is $\Delta = \Delta s + (n-1)\,d$. It gives the phase shift

$$
\Delta\varphi = 2\pi\,\frac{\Delta}{\lambda}
$$

At the two outputs the shares are

$$
I_1 = I_0\cos^2\left(\frac{\Delta\varphi}{2}\right) \qquad I_2 = I_0\sin^2\left(\frac{\Delta\varphi}{2}\right)
$$

Together $I_1 + I_2 = I_0$: interference destroys no energy, it only redistributes it.

### Why a phase jump at the splitter is needed

The simulation uses a lossless symmetric beam splitter. The reflected part gets an extra quarter wave compared with the transmitted part (factor $i$). Without such a difference both outputs could be reinforced for equal paths, creating energy out of nothing.

- Two paths lead to D1, each reflected exactly **once** at a beam splitter. For $\Delta\varphi = 0$ they are in phase.
- To D2 lead one path with **no** and one with **two** reflections at splitters. They differ by $180^\circ$ and cancel.

The two turning mirrors act on both paths alike and can be ignored. Some books write the beam splitter differently (for instance with a sign $-1$). The measurable shares stay the same; only which output is called "D1" may swap.

### With phasors and matrices

Each path contributes a **phasor** of length $\tfrac12$ at an output. Put them head to tail; the squared length of the sum is the share $I/I_0$. At advanced level the same is done with

$$
B = \frac{1}{\sqrt2}\begin{pmatrix}1 & i\\ i & 1\end{pmatrix}, \qquad P = \begin{pmatrix}1 & 0\\ 0 & e^{i\Delta\varphi}\end{pmatrix}
$$

and the final state $B\,P\,B\,(1,0)^{\mathsf T}$.

### Single photons

Send the photons **one at a time**: each causes a click at **exactly one** detector. Half a photon is never detected, and the two detectors never click together. Which one clicks is random. After many photons the frequencies agree with the $\cos^2$ and $\sin^2$ shares measured with bright light. For $\Delta\varphi = 0$ only D1 clicks.

The typical scatter of the share with $N$ photons is about $\sqrt{p(1-p)/N}$.

**Anticoincidence:** the quantity $\alpha = P_{\text{both}} / (P_1\cdot P_2)$ is zero for an ideal single-photon source. For a strongly attenuated laser it is 1, because its photon number fluctuates. Weak laser light is **not** a single-photon source. In 1986 Grangier, Roger and Aspect measured $\alpha = 0.18 \pm 0.06$ with heralded single photons.

### Which path?

A polarisation rotator (half-wave plate) in the upper arm turns the polarisation by $\theta$, marking the light. Visibility of the fringes and distinguishability of the paths are

$$
V = |\cos\theta| \qquad D = \sin\theta \qquad V^2 + D^2 = 1
$$

At $\theta = 90^\circ$ the interference vanishes completely **although nobody measures the polarisation**. It is enough that the information exists in principle. The school version with two crossed polarising filters behaves the same, but additionally transmits only half.

#### The quantum eraser

A polarising filter at $45^\circ$ after the second splitter lets through only photons for which the marking can no longer be read. Among these the fringes reappear. Three points matter:

1. The filter stops part of the photons, exactly half for $\theta = 90^\circ$.
2. A filter at $135^\circ$ shows the opposite pattern.
3. Both subsets together give a flat distribution again. Nothing is changed afterwards.

### Delayed choice

One may insert or remove the second splitter **after** the photon has passed the first one. The results always follow the arrangement present at the time of measurement. Quantum theory gives no different prediction for the time of choice.

These predictions and the measurements are established. How to interpret them ("did the photon have a path before?") is open and answered differently by different interpretations. No effect into the past follows.

### Applications

- **Gas cell:** as gas flows into one of two cells, the optical path grows by $(n-1)\,\ell$. Counting $N$ full periods gives $n - 1 = N\lambda/\ell$. For air at $20\,^\circ\mathrm{C}$ and $1013\,\mathrm{hPa}$, $n - 1 \approx 2.7 \cdot 10^{-4}$.
- **Light modulator:** in fibre networks a voltage shifts the phase in one arm. At the half-wave voltage $U_\pi$ the output goes dark. This writes bits onto a light beam. The simulation uses $U_\pi = 4\,\mathrm{V}$ as an example.
- **Finding an obstacle without touching it:** with an obstacle in one arm the photon is absorbed there in 50 % of cases, and D1 or D2 clicks in 25 % each. A D2 click shows that something is there although this photon did not hit it. The idea is due to Elitzur and Vaidman (1993).

### Model and limits

The simulation assumes ideal lossless components, strictly monochromatic light, perfectly aligned mirrors and detectors that register every photon. In real experiments the visibility is below 1 because the beams do not overlap exactly or the paths exceed the coherence length. Modulator and gas cell are simplified.

**Laser safety:** in real experiments use only class 1 or 2 lasers, never look into the beam or its reflections, take off jewellery and watches, and keep the beam below or above eye level.

## Try it

- [Setup with equal paths](?mode=aufbau&ph=0&bt=d1): why is D2 dark?
- [Half a wavelength longer](?mode=wellen&dar=welle&ds=316.5&gd=0&lam=633): where does the light go?
- [A glass plate](?mode=wellen&dar=welle&ds=0&gd=0.633&lam=633) of 0.633 µm with $n = 1.5$
- [1000 single photons at 60°](?mode=photonen&src=one&ph=60&np=1000&sn=1)
- [Weak laser](?mode=photonen&src=weak&mu=0.5&ph=90&np=10000&sn=2): how often do both click?
- [Path marked](?mode=weg&th=90&flt=0&ph=0)
- [Quantum eraser](?mode=weg&th=90&flt=1&be=45&ph=0)
- [Random late choice](?mode=wahl&wm=random&tz=late&ph=0&np=1000&sn=3)

## Exercises

### 1. Shares

The phase shift is $90^\circ$. What do you expect at D1 and D2? Can you predict a single photon? [Load exercise](?mode=aufbau&ph=90&bt=d1&_hide=1)

<details><summary>Show solution</summary>

$I_1 = I_0\cos^2 45^\circ = 0.5\,I_0$ and $I_2 = 0.5\,I_0$. For one photon only the probability of 50 % is known.

</details>

### 2. From the path difference

At $\lambda = 633\,\mathrm{nm}$ the upper path is longer by $\Delta s = 158.25\,\mathrm{nm}$. Find $\Delta\varphi$ and the shares. [Load exercise](?mode=wellen&dar=welle&ds=158.25&gd=0&lam=633&_hide=1)

<details><summary>Show solution</summary>

$\Delta\varphi = 360^\circ\cdot 158.25/633 = 90^\circ$, so 50 % each.

</details>

### 3. Glass plate

A plate with $n = 1.5$ is to swap D1 and D2 ($\lambda = 633\,\mathrm{nm}$). What is the minimum thickness?

<details><summary>Show solution</summary>

$(n-1)\,d = \lambda/2 \Rightarrow d = 633\,\mathrm{nm}$.

</details>

### 4. Does the photon split?

For equal paths only D1 clicks. Why does this not fit the idea that each photon takes one of the paths in advance? [Load exercise](?mode=photonen&src=one&ph=0&np=1000&sn=1&_hide=1)

<details><summary>Show solution</summary>

If each photon took only one path it would reach the second splitter alone and be split 50 : 50. But 100 : 0 is measured. The prediction only arises from both paths together. How to interpret this is open.

</details>

### 5. Partly marked

$\theta = 60^\circ$. Find $V$ and $D$. [Load exercise](?mode=weg&th=60&flt=0&ph=0&_hide=1)

<details><summary>Show solution</summary>

$V = \cos 60^\circ = 0.5$, $D = \sin 60^\circ \approx 0.866$. Check: $0.25 + 0.75 = 1$. For $\Delta\varphi = 0$, 75 % arrive at D1 and 25 % at D2.

</details>

### 6. Eraser

$\theta = 90^\circ$, filter at $45^\circ$, $\Delta\varphi = 0$. What share of all photons clicks at D1, at D2, and what share is stopped? [Load exercise](?mode=weg&th=90&flt=1&be=45&ph=0&_hide=1)

<details><summary>Show solution</summary>

D1: 50 %, D2: 0 %, stopped: 50 %. Among the transmitted photons the visibility is 1 again.

</details>

### 7. Counting fringes

For air $n - 1 = 2.72 \cdot 10^{-4}$. How many periods does one count while a $10\,\mathrm{cm}$ gas cell is filled ($\lambda = 633\,\mathrm{nm}$)? [Open the gas cell](?mode=anwendung&app=gas&pr=1013&cl=10&_hide=1)

<details><summary>Show solution</summary>

$N = (n-1)\,\ell/\lambda = 2.72 \cdot 10^{-4} \cdot 0.1\,\mathrm{m} / 633\,\mathrm{nm} \approx 43$.

</details>

### 8. Obstacle

With the obstacle, another photon is sent after every D1 click. With what probability does the trial end with D2 and not with absorption in the obstacle? [Open the experiment](?mode=anwendung&app=obst&ob=1&np=1000&sn=1&_hide=1)

<details><summary>Show solution</summary>

$P = \dfrac{0.25}{0.25 + 0.5} = \dfrac13$.

</details>

## Ideas for teaching

- **Predict first:** let students estimate the shares at $0^\circ$, $90^\circ$ and $180^\circ$, then check in the "Waves" view.
- **Collect misconceptions:** discuss "the photon splits" and "an observer destroys interference" with the views "Single photons" and "Which path?".
- **World view:** what do reality and causality mean when the result depends on the arrangement? Separate established predictions from interpretations.
- **Compare:** the double slit with single electrons uses the same logic of probability and path information.
- **Technology:** interferometers measure tiny length changes, up to gravitational waves (there in Michelson form).

### More on the topic

Related simulations: [double slit and grating](../../optics/double-slit-grating/), [interference of two circular waves](../../oscillations-and-waves/interference-circular-waves/), [polarisation](../../optics/polarisation-huygens-refraction/) and [photoelectric effect](../photoelectric-effect-retarding-field/).
