---
description: Radiation protection interactive – distance, shielding and time with a Geiger counter, half-value layer, gray and sievert, your own annual dose, limits and effects; with tasks.
---

## What is it about?

**Ionising radiation** has enough energy to remove electrons from atoms. It can change molecules in cells, including genetic material. Humans have no sense organ for it, so it has to be measured. The simulation shows how to protect yourself, how the effect is described as a **dose** and how large exposures are in daily life.

The decay law, half-life and activity are covered by [Radioactive decay](../../../physics/atomic-nuclear-and-quantum-physics/radioactive-decay/); nuclear structure and decay types by [Radioactivity](../../../chemistry/atoms-and-bonding/radioactivity/).

### The five rules

| Rule | What does it do? |
| --- | --- |
| Keep your **distance** | point source: dose rate falls like $1/r^2$ |
| Use **shielding** | every half-value layer halves the gamma radiation |
| Keep the **time** short | dose = dose rate · time |
| Keep the **activity** low | fewer decays per second, less radiation |
| Avoid **intake** | no eating, drinking or breathing in: inside the body distance and shielding do not help |

$$
\dot H \sim \frac{A}{r^2}, \qquad H = \dot H \cdot t
$$

Example: a place with $20\,\mu\text{Sv/h}$ at $1\,\text{m}$. At $2\,\text{m}$ it is $5\,\mu\text{Sv/h}$, behind two half-value layers $1.25\,\mu\text{Sv/h}$; in $3\,\text{h}$ this adds up to $3.75\,\mu\text{Sv}$.

### Irradiation and contamination

Irradiating something with gamma radiation does **not** make it radioactive: without the source the counter shows only background. Radioactive material **on** an object (**contamination**) keeps radiating until it is removed.

### Inverse-square law and counter

A point-like gamma source radiates evenly in all directions. At twice the distance the radiation spreads over four times the area, so the count rate without background drops to a quarter:

$$
N(r) = N_{10} \cdot \left(\frac{10\,\text{cm}}{r}\right)^2 + N_\text{bg}
$$

Decay is random. With $N$ counts the result typically varies by about $\pm\sqrt{N}$; long measuring times reduce the relative error. Very close to the source the law fails because source and counter are not points any more.

### Shielding

| Radiation | What stops it? |
| --- | --- |
| Alpha (helium nuclei) | a sheet of paper, the dead layer of the skin; a few centimetres of air |
| Beta (electrons) | a few millimetres of aluminium or acrylic; up to a few metres of air |
| Gamma (photons) | only weakened step by step, never zero |

Braking beta particles produces **bremsstrahlung**, more for a high atomic number $Z$. Approximate energy fraction: $3.5\cdot10^{-4}\cdot Z\cdot E_{\max}/\text{MeV}$. So beta is shielded with acrylic first.

Gamma radiation decreases exponentially with the **half-value layer** $d_{1/2}$:

$$
I(d) = I_0 \cdot \left(\tfrac12\right)^{d/d_{1/2}} = I_0\cdot e^{-\mu d}, \qquad d_{1/2} = \frac{\ln 2}{\mu}
$$

Calculated with NIST data for a narrow beam:

| Energy (example) | Lead | Concrete | Water |
| --- | --- | --- | --- |
| 141 keV (Tc-99m) | about 0.3 mm | about 2 cm | about 4.5 cm |
| 662 keV (Cs-137) | about 5.5 mm | about 3.8 cm | about 8.1 cm |
| 1.25 MeV (Co-60) | about 10 mm | about 5.2 cm | about 11 cm |

Real shields often need more because scattered radiation adds behind the wall (build-up factor), so handbooks give partly larger values.

### Three dose quantities

- **Absorbed dose** $D = E/m$, in gray ($1\,\text{Gy} = 1\,\text{J/kg}$).
- **Organ (equivalent) dose** $H = w_R \cdot D$: gamma, X-ray and beta $w_R = 1$, protons $2$, alpha $20$; unit sievert (Sv). Neutrons have energy-dependent values.
- **Effective dose** $E = \sum w_T \cdot H_T$ weights all tissues by sensitivity; the $w_T$ add up to 1.

| $w_T$ | Tissues |
| --- | --- |
| 0.12 each | red bone marrow, colon, lungs, stomach, breast, remaining tissues together |
| 0.08 | gonads |
| 0.04 each | bladder, oesophagus, liver, thyroid |
| 0.01 each | bone surface, brain, salivary glands, skin |

The factors come from the International Commission on Radiological Protection (ICRP 103). Effective dose is a protection quantity for groups, not a prediction for one person. A gray is little energy: even $4\,\text{Gy}$ warm water by only about a thousandth of a degree.

### Radiation in daily life

The average natural exposure in Germany is about **2.1 mSv per year** (rounded values of the Federal Office for Radiation Protection): radon 1.1, cosmic radiation 0.3, ground and rock 0.4, food and drink 0.3 mSv. Medicine and travel add to this (approximate values): a round trip Frankfurt – New York about 0.1 mSv, dental X-ray below 0.01 mSv, chest X-ray about 0.02 mSv, head CT about 2 mSv, chest CT about 5 mSv, abdominal CT about 10 mSv.

Radon collects in basements and ground floors. The reference level for living rooms is $300\,\text{Bq/m}^3$; airing and measuring help. The simulation estimates the radon dose proportionally to the concentration.

### Limits

| Who | Limit (German Radiation Protection Act) |
| --- | --- |
| public, additional from facilities and practices | 1 mSv per year |
| occupationally exposed | 20 mSv per year |
| working life | 400 mSv |

Natural radiation and medical examinations do **not** count. A limit is not a line between harmless and ill; it keeps the risk small.

### Effects

- **Deterministic damage** only occurs above a **threshold** and grows with the dose. Approximate values for short whole-body exposure: first blood count changes from about 500 mSv, radiation sickness from about 1 Sv, around 4 Sv often fatal without treatment.
- **Stochastic damage** (cancer, hereditary effects): the **probability** grows with dose, not the severity. Radiation protection cautiously assumes **no threshold** (linear model, about 5 % per sievert for the public). Below about 100 mSv an increase cannot be shown reliably.

For comparison: without any extra dose about 4 to 5 in 10 people develop cancer during their life. Model numbers apply to groups and do not predict who will fall ill.

## Try it

- [Twice the distance](?mode=regeln&r=2)
- [All rules together](?mode=regeln&r=3&n=3&t=0.5&fa=50)
- [Material taken into the body](?mode=regeln&in=1)
- [Irradiated or contaminated](?mode=regeln&th=probe&qu=0&wa=0)
- [Distance series](?mode=abstand&c0=400&d=20&tm=60)
- [Guess 1/r](?mode=abstand&c0=400&d=20&tm=60&vm=1)
- [Weak source](?mode=abstand&c0=40&d=40&tm=1&nb=0)
- [Alpha and paper](?mode=abschirmung&ray=alpha&pa=1&ad=1)
- [Beta in aluminium](?mode=abschirmung&ray=beta&bm=aluminium&bd=2)
- [Beta on lead](?mode=abschirmung&ray=beta&bm=lead&bd=1)
- [Gamma and lead](?mode=abschirmung&ray=gamma&gm=lead&gd=22)
- [Alpha in the lungs](?mode=dosis&ra=alpha&org=lung&dm=1&ms=1.2)
- [Year with a flight and a CT](?mode=alltag&fl=1&zn=2&xr=1&ct=chest)
- [Much radon](?mode=alltag&rn=400&fl=0&zn=0)
- [Compare the same dose](?mode=alltag&vg=1)
- [Severe accident](?mode=wirkung&ed=4000)

## Tasks

### Task 1: Distance

At $10\,\text{cm}$ you count 480 per second (without background). How many at $40\,\text{cm}$? [Load task](?mode=abstand&d=40&vm=0&_hide=1)

<details>
<summary>Show solution</summary>

Four times the distance, so $1/16$: $480 : 16 = 30$ counts per second.

</details>

### Task 2: Lead

The half-value layer of lead for Cs-137 radiation is about $5.5\,\text{mm}$. What percentage gets through $22\,\text{mm}$? [Load task](?mode=abschirmung&ray=gamma&gm=lead&gd=22&_hide=1)

<details>
<summary>Show solution</summary>

$22 : 5.5 = 4$ half-value layers, so $(1/2)^4 = 6.25\,\%$ (narrow beam).

</details>

### Task 3: Alpha in the lungs

The lungs receive $1\,\text{mGy}$ of alpha radiation. What are organ dose and contribution to effective dose? [Load task](?mode=dosis&ra=alpha&org=lung&dm=1&ms=1.2&_hide=1)

<details>
<summary>Show solution</summary>

$H = 20 \cdot 1\,\text{mGy} = 20\,\text{mSv}$, $E = 0.12 \cdot 20\,\text{mSv} = 2.4\,\text{mSv}$.

</details>

### Task 4: Annual balance

Natural radiation, one round trip to New York, one chest CT: how many mSv? [Load task](?mode=alltag&rn=50&fl=1&zn=0&xr=0&ct=chest&_hide=1)

<details>
<summary>Show solution</summary>

$2.1 + 0.1 + 5 = 7.2\,\text{mSv}$. The limit of $1\,\text{mSv}$ does not apply to this.

</details>

### Task 5: Practice

The practice mode has twelve types of task on two levels. [Practice](?mode=ueben&qn=1)

## For teachers

### Safety

Only teachers with the required expert knowledge may carry out experiments with radioactive sources at schools; current regulations and school rules apply. This page is neither a guide to handling sources nor medical advice.

### Typical misconceptions

- **“Irradiated things become radioactive.”** Rules view, “irradiated or contaminated”.
- **“Lead stops everything.”** Gamma never reaches zero; lead produces more bremsstrahlung with beta.
- **“Twice the distance halves the radiation.”** Show the 1/r guess in the distance view.
- **“Artificial radiation is more dangerous than natural.”** Equal effective doses are equal.
- **“Below the limit harmless, above it immediately ill.”** See the effects view.

### Limits of the model

Point source, no scattering (narrow beam), schematic beta curve (only the range is documented), rules of thumb for alpha and bremsstrahlung, rounded approximate values for medicine, flights and radon, linear model as an assumption.

### Ideas for lessons

- Let students evaluate the distance series and compare $1/r^2$ with $1/r$.
- Estimate your own annual dose and talk about radon and airing.
- Vote on the misconceptions first, then show the matching view.
