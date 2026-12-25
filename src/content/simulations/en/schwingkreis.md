## What is it about?

An **LC circuit** consists of a capacitor (capacitance $C$) and a coil (inductance $L$). If you charge the capacitor and then connect it to the coil, an oscillation starts:

1. The capacitor discharges through the coil. The current only grows slowly because the coil slows it down (self-induction).
2. When the capacitor is empty, the largest current flows. Now all the energy is in the **magnetic field of the coil**.
3. The coil keeps the current going and charges the capacitor the other way round.
4. Then everything runs backwards – and so on.

The energy swings between the **electric field** of the capacitor and the **magnetic field** of the coil:

$$
E_\text{el} = \frac{Q^2}{2C} \qquad E_\text{mag} = \frac{1}{2} L I^2 \qquad E_\text{el} + E_\text{mag} = \text{constant}
$$

The period is given by **Thomson's formula**:

$$
T = 2\pi \sqrt{L \cdot C} \qquad f = \frac{1}{2\pi\sqrt{L \cdot C}}
$$

A larger capacitance or a larger inductance makes the oscillation slower. Four times the capacitance means twice the period.

### Damping: three cases

Every real circuit has a resistance $R$. There energy turns into **heat** and the oscillation dies away. The decay constant is $\delta = \frac{R}{2L}$, the **critical resistance** $R_c = 2\sqrt{L/C}$.

| Case | Condition | Behaviour |
|---|---|---|
| underdamped | $R < R_c$ | oscillates with shrinking amplitude, $T_d = \frac{2\pi}{\sqrt{1/(LC) - \delta^2}}$ |
| critically damped | $R = R_c$ | returns fastest without overshoot |
| overdamped | $R > R_c$ | discharges without oscillating, and **more slowly** the larger $R$ is |

In the simulation $R$ within 0.1 % of $R_c$ counts as critical. The view **Damping** also shows how long it takes until the charge stays below 5 %. This time is shortest a little below $R_c$, because a small overshoot is allowed there. The steps in the curve appear when one more swing slips below the 5 % limit.

### Comparison with the spring pendulum

LC circuit and spring pendulum obey the same equation.

| LC circuit | Spring pendulum |
|---|---|
| charge $q$ | displacement $s$ |
| current $I$ | velocity $v$ |
| inductance $L$ | mass $m$ (inertia) |
| $1/C$ | spring constant $D$ |
| resistance $R$ | friction |
| energy in the electric field | elastic energy |
| energy in the magnetic field | kinetic energy |

More about the mechanical side: [spring pendulum](../../oscillations-and-waves/spring-pendulum/).

### Self-induction

When the current in a coil changes, its magnetic field changes and a voltage is induced in the coil itself that opposes the change (Lenz's law): $u_\text{ind} = -L \cdot \frac{\Delta I}{\Delta t}$. The unit of inductance is the **henry**, $1\,\text{H} = 1\,\frac{\text{V}\,\text{s}}{\text{A}}$. The simulation shows the voltage **across** the coil with the sign $u_L = +L \cdot \frac{\Delta I}{\Delta t}$: positive while the current rises, negative while it falls.

Two branches sit side by side: a coil with lamp 1 and a resistor with lamp 2, each branch with resistance $R$.

- **Switching on:** $I(t) = I_0 \cdot (1 - e^{-t/\tau})$ with $\tau = \frac{L}{R}$ and $I_0 = U_0/R$. Lamp 1 lights up later than lamp 2.
- **Switching off:** the source is disconnected and the coil current keeps flowing through **both** branches: $I(t) = I_0 \cdot e^{-t/\tau}$ with $\tau = \frac{L}{2R}$. Lamp 2 carries it backwards, and the coil initially has $2 U_0$ across it. Without the second branch a much larger voltage and a spark at the switch appear.

The magnetic field stores the energy $W = \frac{1}{2} L I^2$. The basics are shown in [electromagnetic induction](../../electricity-and-magnetism/electromagnetic-induction/).

### Driving and resonance: how a radio picks a station

In the aerial all stations create tiny alternating voltages at the same time. The circuit only responds strongly near its **natural frequency** $f_0 = \frac{1}{2\pi\sqrt{LC}}$. A variable capacitor changes $C$ and thus $f_0$: a smaller $C$ gives a higher frequency. The **quality factor** $Q = \frac{\sqrt{L/C}}{R}$ says how sharp the selection is; the width of the curve between the points with $I = I_\text{max}/\sqrt{2}$ is $\Delta f = \frac{R}{2\pi L}$. How a driver forces a system is shown in [driven oscillation](../../oscillations-and-waves/driven-oscillation-resonance/), phasor diagrams of the series circuit in [AC circuits](../../electricity-and-magnetism/ac-circuits-phasors/), and where radio waves belong in the [electromagnetic spectrum](../../oscillations-and-waves/electromagnetic-spectrum/).

### Feedback: undamped oscillations

In the **Meissner circuit** the oscillation itself controls an amplifier (transistor) that supplies energy from the battery in step until supply and loss are equal. This is how transmitters, quartz clocks and radio chips produce steady oscillations. The build-up shown in the simulation is a **simplified picture** (not a circuit model).

### Limits of the model

- Capacitor, coil and resistor are ideal: no losses except in $R$, no radiation, no saturation of the iron core.
- $L = 500\,\text{H}$ is a very large, idealised coil so that you can follow the oscillation.
- The lamps are treated as constant resistors; real filament lamps change their resistance as they heat up.
- The stations are invented; the radio is just a series LC circuit.

## Try it

1. Press **Charge and release** and switch to the **Energy** graph. When is all the energy in the coil? [Energy](?bild=energie)
2. Predict what four times the capacitance does. [Thomson graph](?bild=thomson)
3. Compare the three damping cases. Does more resistance always make the discharge faster? [Damping](?mode=daempf&R=1000) · [Strongly overdamped](?mode=daempf&C=200&Lh=100&R=8000)
4. Match with the spring pendulum: which quantity corresponds to the current? [Spring pendulum](?mode=pendel)
5. **Self-induction:** switch on, then off, and watch both lamps. [Switching on](?mode=spule) · [Switching off](?mode=spule&sw=aus&tz=0)
6. **Radio:** set the variable capacitor so that you hear “Classical”. What happens with a large resistance? [Radio](?mode=radio&dc=127&rr=20) · [Poor selectivity](?mode=radio&dc=127&rr=200)
7. **Feedback:** compare the oscillation [without](?mode=rueck&R=400&rk=0) and [with](?mode=rueck&R=400&rk=1) an amplifier.
8. **Practise:** [twelve kinds of tasks](?mode=ueben&qn=1) on two levels.

## Exercises

### Exercise 1: Thomson's formula

An LC circuit consists of a coil with $L = 500\,\text{H}$ (with iron core) and a capacitor with $C = 40\,\mu\text{F}$. Calculate the period and the frequency. [Check](?C=40&Lh=500)

<details>
<summary>Show solution</summary>

$T = 2\pi\sqrt{500\,\text{H} \cdot 40 \cdot 10^{-6}\,\text{F}} = 2\pi\sqrt{0.02\,\text{s}^2} \approx 0.889\,\text{s}$, $f = \frac{1}{T} \approx 1.13\,\text{Hz}$.

</details>

### Exercise 2: Energy in the circuit

The capacitor from exercise 1 is charged to $U_0 = 10\,\text{V}$. How much energy does the circuit contain? What is the largest current?

<details>
<summary>Show solution</summary>

$E = \frac{1}{2} C U_0^2 = \frac{1}{2} \cdot 40 \cdot 10^{-6}\,\text{F} \cdot (10\,\text{V})^2 = 0.002\,\text{J}$. When the capacitor is empty, everything is in the coil: $\frac{1}{2} L I_\text{max}^2 = E$, so $I_\text{max} = \sqrt{\frac{2E}{L}} = \sqrt{\frac{0.004}{500}}\,\text{A} \approx 2.83\,\text{mA}$.

</details>

### Exercise 3: Radio frequency

An LC circuit in a radio has $L = 10\,\text{mH}$ and $C = 1\,\text{nF}$. What is its frequency? Why can you no longer follow it with the naked eye?

<details>
<summary>Show solution</summary>

$f = \frac{1}{2\pi\sqrt{10^{-2} \cdot 10^{-9}}}\,\text{Hz} \approx 50\,\text{kHz}$. The circuit oscillates 50,000 times per second – far too fast to watch. That is why the simulation uses very large values of $L$ and $C$, as in school experiments with an iron-core coil.

</details>

### Exercise 4: Switching on a coil

A coil ($L = 500\,\text{H}$) and a lamp together have the resistance $R = 100\,\Omega$; the voltage is $10\,\text{V}$. After what time has the current reached about 63 % of its final value? What is the final value? [Self-induction](?mode=spule&Lh=500&Rz=100&U0=10)

<details>
<summary>Show solution</summary>

$\tau = \frac{L}{R} = \frac{500\,\text{H}}{100\,\Omega} = 5\,\text{s}$; after $\tau$, $I = I_0(1 - e^{-1}) \approx 0.63 \cdot I_0$. Final value $I_0 = \frac{U}{R} = 0.1\,\text{A}$. The magnetic field then stores $W = \frac{1}{2} \cdot 500 \cdot 0.1^2\,\text{J} = 2.5\,\text{J}$.

</details>

### Exercise 5: Tuning in a station

The coil in the radio has $L = 200\,\mu\text{H}$. Which capacitance is needed for the station at $800\,\text{kHz}$? [Radio](?mode=radio&dc=160&rr=20&_hide=1)

<details>
<summary>Show solution</summary>

$C = \frac{1}{4\pi^2 f^2 L} = \frac{1}{4\pi^2 \cdot (8 \cdot 10^5)^2 \cdot 2 \cdot 10^{-4}}\,\text{F} \approx 198\,\text{pF}$.

</details>

### Exercise 6: damping

A series LC circuit has $L = 400\,\text{H}$, $C = 100\,\mu\text{F}$ and $R = 400\,\Omega$. Calculate the critical resistance and the damped period. [Check](?mode=daempf&Lh=400&C=100&R=400&_hide=1)

<details>
<summary>Show solution</summary>

$R_c = 2\sqrt{L/C} = 4000\,\Omega$, so the circuit oscillates. $\delta = \frac{R}{2L} = 0.5\,\text{s}^{-1}$, $\omega_0^2 = \frac{1}{LC} = 25\,\text{s}^{-2}$, $T_d = \frac{2\pi}{\sqrt{25 - 0.25}}\,\text{s} \approx 1.263\,\text{s}$.

</details>

### Exercise 7: switching off a coil

In the two-branch set-up, $L = 400\,\text{H}$, $R = 100\,\Omega$ per branch and $U_0 = 10\,\text{V}$. The current has reached its final value, then the source is disconnected. Which voltage is across the coil at once, and how large is the current after $2\,\text{s}$? [Check](?mode=spule&sw=aus&Lh=400&Rz=100&U0=10&tz=0.5&_hide=1)

<details>
<summary>Show solution</summary>

$I_0 = \frac{U_0}{R} = 100\,\text{mA}$. When switching off the resistance in the loop is $2R$, so the magnitude of the coil voltage is $2 R I_0 = 20\,\text{V}$. $\tau = \frac{L}{2R} = 2\,\text{s}$, so $I = I_0 \cdot e^{-1} \approx 36.8\,\text{mA}$.

</details>

## Ideas for the classroom

- **Use:** upper secondary (induction and electromagnetic oscillations, often advanced course). Well prepared by the simulations on the capacitor and on induction.
- **Use the analogy:** first review the spring pendulum, then match the quantities in pairs. The view “Compared with a spring pendulum” shows the pairs with their values.
- **Slow motion:** the values are chosen so that the circuit makes about one oscillation per second (as with an iron-core coil in a school experiment). With “Slow motion ¼” or the slider “Instant” the four phases are easy to discuss.
- **Common pitfalls:**
  - “When the capacitor is empty, no current flows.” – That is exactly when the current is largest.
  - “More resistance always makes the oscillation vanish faster.” – In the overdamped case it is the other way round.
  - In an undamped circuit no energy is lost; it only changes place.
  - When switching off, many expect the current to be zero at once. The coil keeps driving it, and the current in the second lamp reverses its direction.
