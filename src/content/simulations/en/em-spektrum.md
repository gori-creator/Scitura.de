## What is it about?

Radio waves, microwaves, thermal radiation, light, UV, X-rays and gamma rays are **the same kind of wave**: electromagnetic waves. They consist of an electric and a magnetic field that create each other, and they need no medium. In a vacuum they all travel at the **speed of light**

$$
c \approx 3 \cdot 10^8\,\tfrac{\text{m}}{\text{s}} \qquad c = \lambda \cdot f
$$

They differ only in **wavelength** $\lambda$ and therefore **frequency** $f$. The spectrum spans more than 18 powers of ten, which is why the band in the simulation is **logarithmic**: every tick means "ten times larger".

The limits between the regions are **guide values with smooth transitions**. X-rays and gamma rays even overlap: they are told apart mainly by **how they are produced**. X-rays come from the electron shells or from decelerated electrons ([X-rays](../../atomic-nuclear-and-quantum-physics/x-rays-spectrum-compton/)), gamma rays from the atomic nucleus. What our eye sees of all this is shown in [colours and prism](../../optics/colours-prism-colour-mixing/); that light is a transverse wave is shown by [polarisation](../../optics/polarisation-huygens-refraction/).

### Energy and danger

Electromagnetic radiation delivers energy in portions, the **photons**, each with $E = h \cdot f$ ($h \approx 6.63 \cdot 10^{-34}\,\text{J s}$). The shorter the wavelength, the more energy per photon. A handy unit is the electronvolt: $1\,\text{eV} \approx 1.6 \cdot 10^{-19}\,\text{J}$, and $E \approx \dfrac{1240\,\text{eV nm}}{\lambda}$. From about 10 eV a photon can knock electrons out of atoms: the radiation is **ionising**. This limit is not sharp but depends on the material (about 8 to 12 eV, in the far UV-C).

Radiation can also do harm **below** this limit: a UV-B photon carries about 4 eV. That is not enough to ionise but enough to change bonds in DNA molecules, which causes sunburn and skin cancer. Radio waves and microwaves carry more than a hundred thousand times less energy per photon; they act by heating. "Radiation" does not mean "radioactive" either: radioactive substances have unstable atomic nuclei (see [ionising radiation and protection](../../atomic-nuclear-and-quantum-physics/ionising-radiation-protection/)). That light delivers energy in portions is shown by the [photoelectric effect](../../atomic-nuclear-and-quantum-physics/photoelectric-effect-retarding-field/).

### What gets through?

Whether a material is transparent depends on the wavelength. Window glass lets light and radio through but hardly any UV-B or thermal radiation. A closed metal case keeps radio waves out. The atmosphere lets visible light and many radio waves through but not X-rays or gamma rays from space. For X-rays and gamma rays the view "effects" uses the attenuation law $I = I_0 \cdot e^{-\mu d}$; the figures are rounded guide values. How thermal radiation carries energy is shown in [heat transfer](../../thermodynamics/conduction-convection-radiation/).

### How are radio waves made? The Hertzian dipole

An [LC circuit](../lc-circuit/) oscillates but hardly radiates. Pull the capacitor plates apart and stretch the coil into a wire and you get an **open oscillating circuit**: a straight rod, the **Hertzian dipole**. Its electrons oscillate, the ends switch between plus and minus, and the changing field detaches as a wave. A dipole works best when its length is half a wavelength: $l = \frac{\lambda}{2} = \frac{c}{2f}$. A real wire dipole is built slightly shorter, about $0.95 \cdot \frac{\lambda}{2}$ (shortening factor). A rod antenna above a metal surface needs only $\frac{\lambda}{4}$.

Far from the transmitter the electric and magnetic fields are **perpendicular to each other** and to the direction of travel, and they oscillate **in phase**: largest at the same moment, zero at the same moment.

### Modulation

An audio signal is far too slow to be radiated itself. It is imprinted on a fast **carrier**:

- **AM:** the carrier's amplitude follows the audio signal; the receiver extracts the envelope.
- **FM:** the amplitude stays constant, the frequency varies with the signal. Interference mostly affects amplitude, so FM radio sounds cleaner. In return FM needs a larger bandwidth than AM.

In both cases no sound wave is transmitted but an electromagnetic wave. Only the loudspeaker in the receiver turns it back into sound.

### The spectrum in everyday life

Almost every household device uses a part of the spectrum. Radios and phones send radio waves and microwaves, the microwave oven works at 2.45 GHz (λ ≈ 12 cm) – almost the same frequency as Wi-Fi. Its alternating field turns water molecules to and fro and so heats the food; no "resonance of water" is needed, and the waves penetrate only a few centimetres. The remote control flashes in the infrared, a UV lamp checks banknotes, and at the doctor’s X-rays pass through the body. We protect ourselves from UV and X-rays because of the high energy of each single photon; for phones and Wi-Fi only heating matters, and there are limit values for it.

### All waves travel equally fast

In a vacuum all electromagnetic waves travel at the **speed of light** $c \approx 300\,000\,\text{km/s}$. The travel time is $t = \frac{s}{c}$: a radio signal takes 1.3 s to the Moon, sunlight a good 8 minutes to the Earth. GPS uses exactly this: the phone measures how long the signals from several satellites were on their way and works out its position.

### Common misconceptions

- **"Radio waves are sound."** No: they are electromagnetic waves and also travel through a vacuum.
- **"Gamma rays are faster than radio."** No: in a vacuum all travel at $c$.
- **"All radiation is radioactive."** No: only unstable atomic nuclei make a substance radioactive.
- **"The wave needs air or an ether."** No: the E and B fields create each other.
- **"A phone ionises."** No: what counts is the energy of one photon, not the number of photons.
- **"Glass lets everything through."** No: UV-B and thermal radiation are largely held back.

## Try it

- [Green light](?lg=-6.3): wavelength about 500 nm. Read off frequency, photon energy and the size comparison.
- [FM radio](?lg=0.5), [Wi-Fi](?lg=-0.9), [X-ray](?lg=-10)
- [Hertzian dipole](?mode=dipol&fMHz=100): when is the current largest, when the charges at the ends?
- [AM with interference](?mode=mod&art=am&st=0.8) and [FM with interference](?mode=mod&art=fm&st=0.8): what does the receiver hear?
- [Microwave oven](?mode=alltag&ger=mikro), [remote control](?mode=alltag&ger=fernbed) and [X-ray](?mode=alltag&ger=roentgen): which radiation is ionising?
- [Radio to the Moon](?mode=laufzeit&ziel=mond), [light from the Sun](?mode=laufzeit&ziel=sonne) and [radio to Mars](?mode=laufzeit&ziel=mars): press play.
- [UV-B behind window glass](?mode=wirkung&str=uv&hind=glas), [X-rays through the body](?mode=wirkung&str=xray&hind=koerper) and [gamma behind lead](?mode=wirkung&str=gamma&hind=blei): what gets through?
- [Practice](?mode=ueben&qn=1): twelve kinds of tasks on two levels with a score.

## Tasks

**1. Frequency from wavelength.** An FM station transmits with $\lambda \approx 3\,\text{m}$. Find the frequency. [Load exercise](?lg=0.5&_hide=1)

<details><summary>Show solution</summary>

$f = \frac{c}{\lambda} = \frac{3 \cdot 10^8\,\text{m/s}}{3\,\text{m}} = 100\,\text{MHz}$.

</details>

**2. Microwave oven.** A microwave oven works at $2.45\,\text{GHz}$. What is the wavelength?

<details><summary>Show solution</summary>

$\lambda = \frac{c}{f} \approx 0.12\,\text{m} = 12\,\text{cm}$ – microwaves, almost the same frequency as Wi-Fi.

</details>

**3. Photon energy.** Compare a green photon ($500\,\text{nm}$) with an X-ray photon ($0.1\,\text{nm}$). Which is ionising? [Load exercise](?lg=-10&_hide=1)

<details><summary>Show solution</summary>

Green: about $2.5\,\text{eV}$. X-ray: 5000 times shorter wavelength, so about $12\,400\,\text{eV}$. Only the X-ray photon is ionising.

</details>

**4. Antenna length.** How long is a $\lambda/2$ dipole for $100\,\text{MHz}$? And for $433\,\text{MHz}$? [Load exercise](?mode=dipol&fMHz=100&_hide=1)

<details><summary>Show solution</summary>

$1.5\,\text{m}$ and about $35\,\text{cm}$.

</details>

**5. Travel time.** How long does a radio signal take to a GPS satellite at an altitude of 20 200 km? [Load task](?mode=laufzeit&ziel=gps&_hide=1)

<details><summary>Show solution</summary>

$t = \dfrac{2.02 \cdot 10^7\,\text{m}}{3 \cdot 10^8\,\text{m/s}} \approx 0.067\,\text{s}$. An error of just a millionth of a second already means a 300 m error in the position.

</details>

**6. Sunburn by the window.** Behind a closed window pane you hardly get sunburnt although it is bright. Explain. [Load task](?mode=wirkung&str=uv&hind=glas&_hide=1)

<details><summary>Show solution</summary>

Window glass lets visible light through but holds back almost all UV-B. Part of the longer-wave UV-A still gets through.

</details>

## Ideas for the classroom

- **Starting point:** let learners pin everyday objects (radio, mobile phone, remote control, lamp, sun cream, X-ray image) to the band.
- **Comparing sizes:** the comparison in the spectrum view makes the powers of ten tangible – from a football pitch to an atomic nucleus.
- **Links:** the dipole is an opened-up LC circuit (see the simulation “LC circuit and self-induction”). The photon energy leads to the photoelectric effect.
- **Discussion:** why is UV light dangerous but mobile phone radiation hardly at all? (Energy per photon rather than total power.)
