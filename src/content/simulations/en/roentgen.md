---
description: X-rays interactive – tube and energy balance, bremsstrahlung spectrum with short-wave limit, lines and Moseley’s law, Bragg reflection, radiography and the Compton effect; with tasks.
---

## What is it about?

In 1895 Wilhelm Conrad Röntgen discovered an invisible radiation that passes through paper, wood and even a hand. Today we know: **X-rays** are electromagnetic radiation with very short wavelengths, roughly between $0.01$ and $10\,\mathrm{nm}$ (10 to 10 000 pm). Their photons carry energies from about $0.1$ to more than $100\,\mathrm{keV}$. They are **ionising** and therefore not harmless. More on protection: [Ionising radiation and radiation protection](../ionising-radiation-protection/).

### The X-ray tube

In an evacuated tube electrons leave a heated **cathode**. The **accelerating voltage** $U$ pulls them to the **anode**. On impact each electron has the energy

$$E = e \cdot U$$

At $40\,\mathrm{kV}$ this is $40\,\mathrm{keV}$. **Heating** decides *how many* electrons arrive (the anode current $I$), the **voltage** *how fast* they are. At high voltages one has to calculate relativistically: at $100\,\mathrm{kV}$ an electron reaches about $0.548\,c$; the classical formula $\tfrac12 m v^2 = eU$ would give $0.626\,c$.

### Where the energy goes

The tube draws the power $P = U \cdot I$. Only a tiny part becomes X-radiation. A rule of thumb for the efficiency is

$$\eta \approx 1.1 \cdot 10^{-9}\,\mathrm{V^{-1}} \cdot Z \cdot U$$

with the atomic number $Z$ of the anode. For tungsten ($Z = 74$) at $100\,\mathrm{kV}$ this is about $0.8\,\%$. The rest becomes heat. That is why anodes are made of refractory metal, rotate or are cooled with copper. (The rule of thumb is an approximation and should be seen as a draft.)

### The bremsstrahlung spectrum

An electron is slowed in the field of the nuclei and emits photons, sometimes with much, sometimes with little energy. A **continuous spectrum** results. A photon can receive at most the whole energy $e \cdot U$. Hence there is a **short-wavelength limit** (Duane–Hunt law):

$$\lambda_\text{min} = \frac{h \cdot c}{e \cdot U} \approx \frac{1239.84\,\mathrm{keV \cdot pm}}{e \cdot U}$$

After Kramers the spectrum against wavelength is $I_\lambda \propto Z \cdot (1/\lambda_\text{min} - 1/\lambda)/\lambda^2$ with its maximum at $1.5 \cdot \lambda_\text{min}$. Plotted against **energy** it is a falling straight line up to $E_\text{max} = e \cdot U$. Real tubes filter out long waves in their window; the model does not show this. From $\lambda_\text{min}$ and $U$ Planck’s constant $h$ can be determined.

### Characteristic radiation

If an electron knocks another one out of the innermost shell (**K shell**) of an anode atom, an electron from a higher shell drops in and emits a photon of fixed energy. This produces the lines $K_\alpha$ (from the L shell) and $K_\beta$ (from the M shell). It only works if $e \cdot U$ exceeds the binding energy of the K shell: about $9\,\mathrm{keV}$ for copper, $20\,\mathrm{keV}$ for molybdenum, $25.5\,\mathrm{keV}$ for silver and $69.5\,\mathrm{keV}$ for tungsten.

### Moseley’s law

Henry Moseley found in 1913 that the frequency of the $K_\alpha$ line grows like $(Z-1)^2$. An approximation is

$$E_{K\alpha} \approx 13.6\,\mathrm{eV} \cdot \left(1 - \tfrac14\right) \cdot (Z-1)^2$$

The $Z - 1$ stands for **screening**: the remaining K electron reduces the effective nuclear charge. The formula is **not exact**. For copper it is only slightly off, for tungsten by about $8\,\%$ (mainly because heavy atoms need a relativistic description). Still, light and medium elements can be recognised reliably by their lines. This is how X-ray fluorescence analysis examines materials without destroying them.

### Bragg reflection

X-rays are scattered by the lattice planes of a crystal. The waves reflected by two neighbouring planes a distance $d$ apart have the **path difference** $2d \cdot \sin\theta$; $\theta$ is the **glancing angle** to the plane, not to the normal. A maximum occurs if

$$2d \cdot \sin\theta = n \cdot \lambda$$

with $n = 1, 2, 3, \dots$ At other angles the waves largely cancel, so a crystal is not an ordinary mirror. In the **rotating crystal method** the crystal is turned by $\theta$ and the counter by $2\theta$, which records the spectrum.

### Radiography

Inside matter the intensity falls according to the **attenuation law**:

$$I = I_0 \cdot e^{-\mu d}$$

The coefficient $\mu$ depends on the material and the energy. The **half-value layer** is $d_{1/2} = \ln 2 / \mu$. Bone (more calcium, higher density) attenuates more than soft tissue and appears bright in an X-ray image. The harder (more energetic) the radiation, the more gets through and the smaller the contrast. Lead attenuates very strongly; just above its K edge at $88\,\mathrm{keV}$ it absorbs more again than just below. In medicine the dose is kept as low as possible and every image needs a reason.

### The Compton effect

When an X-ray photon hits a (nearly) free electron it loses energy and has a longer wavelength afterwards:

$$\Delta\lambda = \lambda' - \lambda = \lambda_C \cdot (1 - \cos\varphi), \qquad \lambda_C = \frac{h}{m_e c} \approx 2.43\,\mathrm{pm}$$

The shift depends only on the scattering angle $\varphi$. Arthur Compton showed in 1923 that photons carry **momentum** $p = h/\lambda$.

## Try it

- [Molybdenum at 40 kV](?mode=roehre&an=mo&U=40&hz=mid): change only the heating, then only the voltage.
- [Tungsten at 100 kV](?mode=roehre&an=w&U=100&hz=high): how much power becomes heat?
- [Spectrum below the threshold](?mode=spektrum&an=mo&U=18&ax=l): raise the voltage. When do the lines appear?
- [Two voltages](?mode=spektrum&an=mo&U=30&u2=45&hz=high): what changes and what stays?
- [Against energy](?mode=spektrum&an=ag&U=50&ax=e): where is the largest energy?
- [Unknown sample](?mode=moseley&pr=1&pn=4&el=26): identify the element.
- [Bragg at the LiF crystal](?mode=bragg&an=mo&U=35&cr=lif&th=10.1): press “Record spectrum” and find the orders.
- [Forearm at 40 keV](?mode=durchleuchten&en=40&dk=8&bo=2): compare with [150 keV](?mode=durchleuchten&en=150&dk=8&bo=2).
- [Compton at 90°](?mode=compton&l0=20&phi=90): when is the shift largest?

## Tasks

### Task 1: cut-off wavelength

A tube runs at $U = 30\,\mathrm{kV}$. Calculate $\lambda_\text{min}$. [Load task](?mode=spektrum&an=mo&U=30&_hide=1)

<details><summary>Show solution</summary>

$\lambda_\text{min} = \dfrac{1239.84\,\mathrm{keV \cdot pm}}{30\,\mathrm{keV}} \approx 41.3\,\mathrm{pm}$.

</details>

### Task 2: Bragg angle

At which glancing angle does the $K_\alpha$ line of molybdenum ($\lambda = 70.9\,\mathrm{pm}$) appear in first order at the LiF crystal ($d = 201.4\,\mathrm{pm}$)? [Load task](?mode=bragg&an=mo&U=35&cr=lif&th=5&_hide=1)

<details><summary>Show solution</summary>

$\sin\theta = \dfrac{70.9}{2 \cdot 201.4} \approx 0.176$, so $\theta \approx 10.1^\circ$.

</details>

### Task 3: Moseley

Estimate the energy of the copper $K_\alpha$ line ($Z = 29$) and compare with the measured $8.048\,\mathrm{keV}$. [Load task](?mode=moseley&el=29&_hide=1)

<details><summary>Show solution</summary>

$13.6\,\mathrm{eV} \cdot \tfrac34 \cdot 28^2 \approx 8.00\,\mathrm{keV}$, about $0.6\,\%$ less than measured.

</details>

### Task 4: attenuation

Soft tissue has about $\mu = 0.217\,\mathrm{cm^{-1}}$ at $60\,\mathrm{keV}$. What fraction passes through $8\,\mathrm{cm}$? [Load task](?mode=durchleuchten&en=60&dk=8&bo=2&_hide=1)

<details><summary>Show solution</summary>

$I/I_0 = e^{-0.217 \cdot 8} = e^{-1.74} \approx 0.176$, about $17.6\,\%$. The half-value layer is $\ln 2 / 0.217 \approx 3.19\,\mathrm{cm}$.

</details>

### Task 5: Compton

A $20\,\mathrm{pm}$ photon is scattered through $90^\circ$. What is the new wavelength and how much energy does the electron get? [Load task](?mode=compton&l0=20&phi=90&_hide=1)

<details><summary>Show solution</summary>

$\lambda' = 20 + 2.43 = 22.43\,\mathrm{pm}$. The photon energy falls from $61.99\,\mathrm{keV}$ to $55.29\,\mathrm{keV}$; the electron receives about $6.71\,\mathrm{keV}$.

</details>

### Task 6: practice

The practice view offers twelve task types on two levels. [Start task 1](?mode=ueben&qn=1) and [start task 7](?mode=ueben&qn=7).

## For teachers

### Safety

X-rays are ionising radiation. X-ray equipment may only be operated by authorised persons following the legal regulations. School X-ray apparatus is type-approved and may only be used by teachers with the required expertise, following the school’s rules. This page is not a guide to building or operating an X-ray tube.

### Common misconceptions

- **“An X-ray tube mainly produces X-rays.”** View X-ray tube: almost all becomes heat.
- **“More heating makes harder radiation.”** View spectrum: $\lambda_\text{min}$ depends only on $U$.
- **“Short wavelength means little energy.”** Switch the axis to energy.
- **“A crystal mirrors at every angle.”** View Bragg, watch the sum wave.
- **“Moseley is exact.”** View Moseley, choose tungsten.
- **“More energy gives a better image.”** View radiography, compare $40$ and $150\,\mathrm{keV}$.

### Model limits

Kramers bremsstrahlung without filtering or self-absorption; line heights and higher Bragg orders are schematic only; attenuation holds for monochromatic radiation, a narrow beam and without scattering; the arm model is strongly simplified; in the Compton effect the electron is free and at rest. The measured values (lines, edges, attenuation coefficients, lattice spacings) are taken from reference tables and should be seen as a draft; use the original tables for accurate work.

### Teaching ideas

- Before opening the tube view, let students guess what percentage of the power becomes radiation.
- Read $\lambda_\text{min}$ at several voltages, plot $U$ against $1/\lambda_\text{min}$ and determine $h$.
- Use the square-root axis of the Moseley plot to test for a straight line.
- Weigh benefits and risks of medical imaging objectively.
