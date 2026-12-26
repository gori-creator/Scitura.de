## What is it about?

Electric and magnetic fields exert forces on charged particles. That lets us accelerate, deflect and sort them and even measure their charge. Two rules carry almost everything:

- The **electric field** exerts the force $\vec F = q \vec E$. For positive charges it points along the field (from plus to minus), for negative charges the other way. It can speed particles up or slow them down.
- The **magnetic field** exerts the **Lorentz force** $F = q v B$ on moving charges (here for $\vec v \perp \vec B$). It is always perpendicular to the motion: it steers but does not change the speed.

### Acceleration in a longitudinal field

In an **electron gun** electrons leave a hot cathode and are accelerated towards the anode:

$$
e \cdot U_B = \frac{1}{2} m v^2 \qquad\Rightarrow\qquad v = \sqrt{\frac{2 e U_B}{m}}
$$

At 1000 V electrons move at about $1.9 \cdot 10^7\,\text{m/s}$, roughly 6 % of the speed of light. Four times the voltage only doubles the speed.

**Limit of the calculation:** the formula is non-relativistic. More precisely $\gamma = 1 + \frac{eU_B}{mc^2}$ and $v = c\sqrt{1 - 1/\gamma^2}$. Above about 7 kV the simple formula is more than 1 % too high for electrons; at 511 kV it would even give more than the speed of light, which is impossible.

### Deflection in a transverse field

Between two charged plates a constant transverse force acts. As in a horizontal throw the path is a **parabola**; afterwards the particle flies straight to the screen:

$$
y = \frac{U_y}{4 \, d \, U_B} \cdot x^2
$$

Neither mass nor charge appears: at the same accelerating and deflecting voltage an electron, a proton and an alpha particle are deflected **by the same amount**. Only the sign of the charge sets the direction. (For positive particles the gun has to be reversed.)

### Millikan experiment

A tiny charged oil droplet hovers in a capacitor when the electric force balances its weight: $q \cdot \frac{U}{d} = m \cdot g$. Around 1910 Robert Millikan and his co-workers found that charge always comes in **integer multiples** of the **elementary charge** $e = 1.602 \cdot 10^{-19}\,\text{C}$. The series of droplets in the simulation is model data with small measurement errors; air drag and buoyancy are neglected.

### Cyclotron

In a magnetic field charges move on circles with $r = \frac{m v}{q B}$. In a **cyclotron** protons are accelerated **only in the gap** between the two "dees", by an electric field. The path grows, but every half turn takes the same time, $t = \frac{\pi m}{q B}$. So an alternating voltage with the fixed frequency $f = \frac{qB}{2\pi m}$ is enough.

Limit: very fast particles have a larger relativistic mass and the turns get out of step. For protons at 2 T and 0.5 m radius this is already a few percent. Larger accelerators therefore adjust the frequency or the field.

### Hall effect

Current through a plate in a magnetic field: the carriers are pushed sideways, pile up and create the **Hall voltage** across the current

$$
U_H = \frac{B \cdot I}{n \cdot e \cdot d}
$$

Electrons move against the conventional current, "holes" (positive carriers in p-doped semiconductors) with it. Both are pushed to the **same** side, so the sign of the Hall voltage depends on the kind of carrier. In metals $n$ is huge and the voltage tiny; **Hall probes** are made of semiconductors.

### Mass spectrometer

First a **velocity filter** (Wien filter: crossed electric and magnetic fields) only lets ions with $v = \frac{E}{B_1}$ through. Then they fly on a semicircle with $r = \frac{m \cdot v}{q \cdot B}$ in a magnetic field, heavier ions on a larger one. This separates isotopes. For uranium the masses of U-235 and U-238 differ by only about 1 %, which makes enrichment laborious. Chemistry uses the method to identify substances, see [mass spectrometry](../../../chemistry/atoms-and-bonding/mass-spectrometry/).

### Helical path and aurora

A charged particle flying at an angle to a magnetic field only feels the Lorentz force on the velocity across the field. It circles and keeps moving along the field lines: a **helix**. The Earth's magnetic field guides electrons and protons to the polar regions in this way. The particles originally come from the solar wind and are accelerated in the magnetosphere. When they hit air particles the atmosphere glows: the **aurora**. Field and speed in the simulation are strongly simplified; the Earth's field is much weaker and grows towards the poles.

### Fine-beam tube: the specific charge e/m

In the fine-beam tube electrons are accelerated through $U$ and then move in the field of two Helmholtz coils, perpendicular to the field. The Lorentz force bends their path into a circle, a little gas in the bulb makes it visible. From $e v B = \frac{m v^2}{r}$ and $e U = \frac{1}{2} m v^2$:

$$
\frac{e}{m} = \frac{2U}{B^2 r^2} \approx 1.76 \cdot 10^{11}\,\text{C/kg}
$$

Plotting $r^2$ against $U$ gives a straight line through the origin with slope $\frac{2m}{eB^2}$. More: [Lorentz force and fine-beam tube](../lorentz-force-fine-beam-tube/).

### Oscilloscope

In a cathode-ray tube two pairs of plates deflect the electron beam horizontally and vertically. With a **time base** (sawtooth in x direction) the screen shows how a voltage changes with time. Sine voltages on both pairs give **Lissajous figures**.

## Three common misconceptions

1. **"The magnetic field speeds particles up."** The Lorentz force is perpendicular to the motion and does no work. On the helix the line for $|v|$ stays flat, and in the cyclotron the energy only rises in steps at the gap.
2. **"Faster particles need longer for one turn in a cyclotron."** The path gets longer, but the speed grows in the same proportion. The time per half turn stays the same.
3. **"Heavy particles are deflected less."** At the same accelerating voltage the deflection between the plates does not depend on the mass.

## Try it

- [Electron gun](?mode=laengs&Ua=1000) and [5 kV](?mode=laengs&Ua=5000): from which voltage on do the two curves part visibly?
- [Deflection](?mode=quer&Ua=1000&Ud=100&teil=e): switch to the [proton](?mode=quer&Ua=1000&Ud=100&teil=p). Double $U_y$, then $U_B$.
- [Millikan](?mode=millikan&n=3): find the hover voltage.
- [Cyclotron](?mode=zyklotron&B=1&Uz=20&um=10): read the energy staircase.
- [Hall effect](?mode=hall&stoff=hl&tr=n&B=0.5&I=1): switch to [holes](?mode=hall&stoff=hl&tr=p&B=0.5&I=1) and to [copper](?mode=hall&stoff=cu&B=1&I=5).
- [Chlorine isotopes](?mode=spektro&probe=chlor&B2=0.5&ef=20) and [uranium](?mode=spektro&probe=uran&B2=1.5&ef=20): how far apart are the hits?
- [Helix](?mode=spirale&al=60&B=1&teil=e): change the angle from 0° to 90°.
- [Fine-beam tube](?mode=faden&uf=200&ih=1.5): change voltage and coil current. Does e/m stay the same?
- [Oscilloscope](?mode=oszi&osaw=1&fr=2&ay=0.8) and [Lissajous eight](?mode=oszi&osaw=0&fr=2&ph=0&ay=1): press start.
- [Practice](?mode=ueben&qn=1): twelve kinds of tasks on two levels, with a score.

## Tasks

**1. Speed of electrons.** How fast is an electron after 1000 V ($m_e = 9.11 \cdot 10^{-31}\,\text{kg}$)? [Load task](?mode=laengs&Ua=1000&_hide=1)

<details><summary>Show solution</summary>

$v = \sqrt{\frac{2 \cdot 1.602 \cdot 10^{-19} \cdot 1000}{9.11 \cdot 10^{-31}}}\,\tfrac{\text{m}}{\text{s}} \approx 1.9 \cdot 10^7\,\tfrac{\text{m}}{\text{s}}$, about 6 % of the speed of light.

</details>

**2. Deflection.** Plates 5 cm long, 2 cm apart, $U_B = 1000\,\text{V}$, $U_y = 100\,\text{V}$. How far is the beam deflected at the end of the plates? [Load task](?mode=quer&Ua=1000&Ud=100&teil=e&_hide=1)

<details><summary>Show solution</summary>

$y = \frac{100 \cdot 0.05^2}{4 \cdot 0.02 \cdot 1000}\,\text{m} \approx 3.1\,\text{mm}$. On the screen, 15 cm behind the plates, it is $y \cdot (1 + 2 \cdot 15/5) \approx 22\,\text{mm}$.

</details>

**3. Millikan.** A droplet with $m = 1.88 \cdot 10^{-15}\,\text{kg}$ hovers at 192 V between plates 5 mm apart. How many elementary charges does it carry? [Load task](?mode=millikan&n=3&_hide=1)

<details><summary>Show solution</summary>

$q = \frac{m g d}{U} = \frac{1.88 \cdot 10^{-15} \cdot 9.81 \cdot 0.005}{192}\,\text{C} \approx 4.8 \cdot 10^{-19}\,\text{C} \approx 3e$.

</details>

**4. Hall probe.** Why is the Hall voltage in copper much smaller than in a semiconductor? [Load task](?mode=hall&stoff=cu&_hide=1)

<details><summary>Show solution</summary>

Copper has about $8.5 \cdot 10^{28}$ free electrons per m³, the semiconductor in the model only $10^{22}$. At the same current the few carriers in the semiconductor have to move much faster, so the Lorentz force and $U_H$ are correspondingly larger.

</details>

**5. Separating isotopes.** Singly charged chlorine-35 and chlorine-37 ions enter a field of $B = 0.5\,\text{T}$ at $v = 10^5\,\text{m/s}$. How far apart are their hits? [Load task](?mode=spektro&probe=chlor&B2=0.5&ef=20&_hide=1)

<details><summary>Show solution</summary>

$r = \frac{m v}{e B}$ with $m = A \cdot 1.66 \cdot 10^{-27}\,\text{kg}$: $r_{35} \approx 7.25\,\text{cm}$, $r_{37} \approx 7.67\,\text{cm}$. The hits are at $2r$, so about $0.83\,\text{cm}$ apart.

</details>

**6. Cyclotron.** Protons circle at $B = 1\,\text{T}$. At which frequency must the alternating voltage operate, and how does it change as the protons get faster? [Load task](?mode=zyklotron&B=1&Uz=20&um=10&_hide=1)

<details><summary>Show solution</summary>

$f = \frac{e B}{2\pi m_p} \approx 15\,\text{MHz}$. As long as the speed is small compared with the speed of light it does not change.

</details>

## Ideas for the classroom

- **Predict before switching:** the class guesses whether the proton is deflected more or less than the electron, then checks it in the view "Deflection in a transverse field".
- **Experiment:** watch the electron beam in a fine-beam tube or deflection tube; use a Hall probe to measure the [magnetic field of a coil](../magnetic-field-wire-coil/).
- **Data:** in the view "Fine-beam tube" evaluate $r^2$ against $U$ and get $e/m$ from the slope.
- **Connections:** plate capacitor and field in [capacitor](../capacitor-charging-discharging/) and [field lines](../field-lines-point-charges/), wave nature of electrons in [electron diffraction](../../atomic-nuclear-and-quantum-physics/electron-diffraction-graphite/), particles and accelerators in the [Standard Model](../../atomic-nuclear-and-quantum-physics/standard-model-quarks-pair-production/).
- **History:** Millikan's measurement of the elementary charge and the discussion about his data.
