---
description: "Understand alternating current: generating voltage, peak and rms value, coils and capacitors, phasor diagrams, real and reactive power, transformers and the grid."
---

**Safety:** Never experiment at a mains socket or on mains wiring. Mains voltage can kill. School experiments use low voltage, or this simulation.

## What is it about?

A socket supplies **alternating voltage**. Its value changes all the time and its direction reverses twice per period. The European grid has $f = 50$ periods per second, so one period lasts $T = \frac{1}{f} = 20\,\text{ms}$.

$$
u(t) = \hat{U} \cdot \sin(\omega t) \qquad \omega = 2\pi f
$$

$\hat{U}$ is the **peak value**, the largest instantaneous value.

## Generating alternating voltage

A wire loop with area $A$ and $N$ turns rotating uniformly in a uniform magnetic field $B$ sees a changing magnetic flux. By the law of induction

$$
u(t) = N \cdot B \cdot A \cdot \omega \cdot \sin(\omega t) \qquad \hat{U} = N \cdot B \cdot A \cdot 2\pi f
$$

When the loop lies along the field, the flux changes fastest and the voltage is largest. When it stands across the field, the flux is largest and the voltage is zero. Turning faster raises **both frequency and voltage**. See the simulation on [electromagnetic induction](../electromagnetic-induction/).

The model describes the **no-load** case with a uniform field. A real bicycle dynamo has a rotating magnet and a fixed coil, and its voltage drops when a lamp is connected.

[See the generator](?mode=erzeugen&n=200&b=200&fa=100&fg=50&th=90) · [Model of a bicycle dynamo](?mode=erzeugen&n=400&b=100&fa=10&fg=25&th=60)

## Peak value and rms value

A resistor warms up whichever way the current flows. The instantaneous power is

$$
p(t) = \frac{u(t)^2}{R} \ge 0
$$

It is never negative, although the mean voltage is zero. The **rms value** $U_\text{rms}$ is the direct voltage that produces the same mean heat in the same resistor:

$$
P = \frac{U_\text{rms}^2}{R}
$$

| Waveform | Rms value |
| --- | --- |
| Sine | $U_\text{rms} = \dfrac{\hat{U}}{\sqrt{2}}$ |
| Square (symmetric) | $U_\text{rms} = \hat{U}$ |
| Triangle (symmetric) | $U_\text{rms} = \dfrac{\hat{U}}{\sqrt{3}}$ |

The figure **230 V** is an rms value. The peak is $\hat{U} = \sqrt{2} \cdot 230\,\text{V} \approx 325\,\text{V}$. The formula with $\sqrt{2}$ holds **for sine waves only**.

[Mains voltage](?mode=effektiv&up=325&form=sin&rw=53) · [Square](?mode=effektiv&up=12&form=rect&rw=24) · [Triangle](?mode=effektiv&up=12&form=tri&rw=24)

## Resistor, capacitor, coil

| Component | Resistance value | Current compared with voltage |
| --- | --- | --- |
| Resistor | $R$, independent of $f$ | in phase |
| Capacitor | $X_C = \dfrac{1}{2\pi f C}$ | current leads by 90° |
| Coil | $X_L = 2\pi f L$ | current lags by 90° |

$X_C$ and $X_L$ are called **reactances**. A capacitor does **not block alternating current**: it is charged and discharged again and again, so a current flows in the leads. The higher the frequency, the more charge moves each second. A coil opposes changes through self-induction, more strongly at high frequency. Direct current, however, stops once the capacitor is charged.

[Resistor](?mode=bauteil&bt=R&R=100) · [Capacitor](?mode=bauteil&bt=C&C=50) · [Coil](?mode=bauteil&bt=L&Lm=300)

How a capacitor charges on direct voltage is shown in [charging and discharging a capacitor](../capacitor-charging-discharging/).

## Phasor diagram

A sinusoidal quantity can be drawn as a **phasor** rotating with $\omega$. Its length is the peak or rms value, its height gives the instantaneous value. The angle between two phasors is the **phase shift**.

In a **series circuit** the same current flows everywhere. $U_R$ points along the current, $U_L$ 90° ahead, $U_C$ 90° behind. The voltages add **as phasors**:

$$
U = \sqrt{U_R^2 + (U_L - U_C)^2} \qquad Z = \sqrt{R^2 + (X_L - X_C)^2} \qquad \tan\varphi = \frac{X_L - X_C}{R}
$$

$Z = \frac{U}{I}$ is the **impedance**. A single partial voltage can be **larger than the total voltage**, because $U_L$ and $U_C$ partly cancel.

In a **parallel circuit** all components share the voltage, so the currents add as phasors: $I = \sqrt{I_R^2 + (I_L - I_C)^2}$.

### Resonance

At the frequency

$$
f_0 = \frac{1}{2\pi\sqrt{L C}}
$$

$X_L$ equals $X_C$. In series then $Z = R$ and the current is **largest**; in an ideal parallel circuit the total current is **smallest**. See the [LC circuit](../../oscillations-and-waves/lc-circuit/) and [driven oscillation](../../oscillations-and-waves/driven-oscillation-resonance/).

[Series circuit](?mode=reihe&sw=serie&R=100&Lm=300&C=20&f=90) · [Resonance](?mode=reihe&sw=serie&R=30&Lm=500&C=20&f=50) · [Parallel circuit](?mode=reihe&sw=parallel&R=200&Lm=300&C=20&f=65)

## Real, reactive and apparent power

With a phase shift, $p(t) = u(t) \cdot i(t)$ is negative part of the time: the coil or capacitor returns energy to the source.

$$
P = U I \cos\varphi \qquad Q = U I \sin\varphi \qquad S = U I \qquad S^2 = P^2 + Q^2
$$

| Quantity | Unit | Meaning |
| --- | --- | --- |
| Real power $P$ | W | converted on average |
| Reactive power $Q$ | var | swings between source and device |
| Apparent power $S$ | VA | determines the current in the supply line |

Motors are inductive. A capacitor in parallel supplies the swinging energy on the spot: $P$ stays the same, the supply current falls (**power factor correction**).

[Motor without correction](?mode=leistung&pw=1000&cp=0.7&ck=0) · [with capacitor](?mode=leistung&pw=1000&cp=0.7&ck=61)

## Transformer and grid

Two coils on a common iron core form a **transformer**. For the ideal transformer

$$
\frac{U_2}{U_1} = \frac{N_2}{N_1} \qquad U_1 I_1 = U_2 I_2
$$

It works with **changing** voltages only. Real transformers have losses, which the model leaves out.

To transmit a power $P$ at voltage $U$ the current is $I = \frac{P}{U}$. A line with resistance $R$ heats up:

$$
P_\text{loss} = I^2 R = \left(\frac{P}{U}\right)^2 R
$$

Ten times the voltage means a hundredth of the loss. That is why voltage is stepped up for long distances. The calculation is **strongly simplified**: no three-phase system, no reactive power, one fixed line resistance. See [energy supply](../energy-supply-power-plants-electricity-mix/).

### What moves in the wire?

With alternating current the electrons only **swing** around a rest position. In a copper wire of $1.5\,\text{mm}^2$ carrying $1\,\text{A}$ at 50 Hz the swing is about $0.2\,\mu\text{m}$. The electromagnetic field around the wire carries the energy; electrons do not travel from the power station into the house. The estimate assumes one free electron per copper atom.

[Transformer with load](?mode=netz&tn=trafo&n1=1000&n2=50&la=1&rl=12) · [380 kV](?mode=netz&tn=leitung&pt=10&ut=380000&rv=5) · [20 kV](?mode=netz&tn=leitung&pt=10&ut=20000&rv=5) · [Electrons](?mode=netz&tn=elektronen&ie=1&aq=1.5)

## Try it

1. Turn the generator loop by hand (slider “Instant”). At which angles is the voltage zero?
2. Double the frequency for the capacitor and for the coil. What happens to the current?
3. Find the frequency of largest current in the series circuit and compare it with $f_0$.
4. How much capacitance does the motor need for the smallest supply current?

## Exercises

**1. Mains voltage.** For $U_\text{rms} = 230\,\text{V}$ calculate the peak value and the mean power in a $53\,\Omega$ resistor. [Load the task](?mode=effektiv&up=325&rw=53&_hide=1)

<details><summary>Show solution</summary>

$\hat{U} = \sqrt{2} \cdot 230\,\text{V} \approx 325\,\text{V}$ and $P = \dfrac{(230\,\text{V})^2}{53\,\Omega} \approx 998\,\text{W}$. The simulation uses $\hat{U} = 325\,\text{V}$ and therefore shows 996 W.

</details>

**2. Capacitor and frequency.** A capacitor of $C = 50\,\mu\text{F}$ is on 12 V, 50 Hz. Find $X_C$ and $I$. What changes at 100 Hz? [Load the task](?mode=bauteil&bt=C&C=50&u=12&f=50&_hide=1)

<details><summary>Show solution</summary>

$X_C = \dfrac{1}{2\pi \cdot 50\,\text{Hz} \cdot 50 \cdot 10^{-6}\,\text{F}} \approx 63.7\,\Omega$, $I \approx 188\,\text{mA}$. At 100 Hz $X_C$ halves and the current doubles.

</details>

**3. Series circuit.** $R = 100\,\Omega$, $L = 0.3\,\text{H}$ and $C = 20\,\mu\text{F}$ are in series on 12 V, 90 Hz. Find $Z$, $\varphi$ and $I$. [Load the task](?mode=reihe&R=100&Lm=300&C=20&u=12&f=90&_hide=1)

<details><summary>Show solution</summary>

$X_L \approx 169.6\,\Omega$, $X_C \approx 88.4\,\Omega$, $Z = \sqrt{100^2 + 81.2^2}\,\Omega \approx 129\,\Omega$. $\tan\varphi = \dfrac{81.2}{100}$, so $\varphi \approx 39.1°$ and $I = \dfrac{12\,\text{V}}{129\,\Omega} \approx 93\,\text{mA}$.

</details>

**4. Resonance.** A series resonant circuit has $L = 0.5\,\text{H}$, $C = 20\,\mu\text{F}$ and $R = 30\,\Omega$ on 12 V. Find $f_0$, the current at resonance and the voltage across the coil. [Load the task](?mode=reihe&R=30&Lm=500&C=20&u=12&f=50&_hide=1)

<details><summary>Show solution</summary>

$f_0 \approx 50.3\,\text{Hz}$, $I = \dfrac{12\,\text{V}}{30\,\Omega} = 0.4\,\text{A}$ and $U_L = 2\pi f_0 L \cdot I \approx 63\,\text{V}$, more than five times the applied voltage.

</details>

**5. Correction.** A motor on 230 V, 50 Hz draws a real power of 1 kW at $\cos\varphi = 0.7$. Find $S$, the current and the capacitance for complete correction. [Load the task](?mode=leistung&pw=1000&cp=0.7&ck=0&_hide=1)

<details><summary>Show solution</summary>

$S = \dfrac{P}{\cos\varphi} \approx 1.43\,\text{kVA}$, $I = \dfrac{S}{U} \approx 6.21\,\text{A}$, $Q = P\tan\varphi \approx 1.02\,\text{kvar}$ and $C = \dfrac{Q}{U^2 \cdot 2\pi f} \approx 61\,\mu\text{F}$.

</details>

**6. Line losses.** 10 MW are sent over a line of 5 Ω. Compare the losses at 20 kV and 380 kV. [Load the task](?mode=netz&tn=leitung&pt=10&ut=20000&rv=5&_hide=1)

<details><summary>Show solution</summary>

At 20 kV 500 A flow and the loss is $500^2 \cdot 5\,\text{W} = 1.25\,\text{MW}$ (12.5 %). At 380 kV about 26.3 A flow and the loss is about 3.5 kW (0.035 %).

</details>

## Common misconceptions

- **“230 V is the highest value.”** The voltage reaches about 325 V.
- **“Everything averages to zero, so there is no power.”** The power $u^2/R$ is never negative.
- **“Partial voltages simply add.”** Only if they are in phase. Otherwise add them as phasors.
- **“A capacitor blocks alternating current.”** It blocks direct current; alternating current flows in the leads.
- **“Electrons flow from the power station into the house.”** They only swing; the field carries the energy.

## Ideas for teaching

- Let students guess the curves first, then uncover them.
- Rotate the phasors in slow motion and compare their height with the line graph.
- Have students state the wrong sum of partial voltages and compare it with the total.
- Share numbered tasks from “Practice” so that everyone solves the same one.

## Limits of the model

All components are ideal: coils without wire resistance, capacitors and transformers without losses. The source gives a pure sine voltage. Grid and line are shown as single-phase circuits; real grids use three-phase current. Time runs in slow motion.
