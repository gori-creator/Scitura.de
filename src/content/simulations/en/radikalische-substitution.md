---
description: Free-radical substitution interactive – initiation, propagation and termination with half-headed arrows, particles in light, energetics from bond enthalpies, selectivity and multiple substitution.
---

## What is it about?

You can mix methane and chlorine in the dark and nothing happens. When light falls on the mixture, the yellow-green colour of the chlorine fades and **chloromethane** and **hydrogen chloride** form:

$$\mathrm{CH_4 + Cl_2 \xrightarrow{h\nu} CH_3Cl + HCl}$$

An H atom of the alkane is replaced by a halogen atom: a **substitution**. It does not happen in one step, though, but as a **chain reaction** involving radicals.

### Radicals

A **radical** is a particle with an **unpaired electron**. It is written with a dot: $\mathrm{Cl\cdot}$, $\mathrm{CH_3\cdot}$. Radicals carry **no charge** – they are not ions. Because they lack one electron to complete a pair, they react very quickly.

Radicals are formed by **homolysis**: a bond is split so that each atom keeps one of the two bonding electrons. In the mechanism this is drawn with **half-headed arrows** ("fishhooks"), one for each electron. In **heterolysis**, by contrast, one atom gets both electrons; ions are formed and a full arrow is drawn.

### The mechanism in three phases

**1. Initiation.** Light splits a chlorine molecule:

$$\mathrm{Cl_2 \xrightarrow{h\nu} 2\,Cl\cdot}\qquad \Delta_r H = +242.6\ \mathrm{kJ/mol}$$

**2. Propagation.** Two steps alternate:

$$\mathrm{Cl\cdot + CH_4 \rightarrow HCl + CH_3\cdot}\qquad \Delta_r H = +7.9\ \mathrm{kJ/mol}$$

$$\mathrm{CH_3\cdot + Cl_2 \rightarrow CH_3Cl + Cl\cdot}\qquad \Delta_r H = -107.6\ \mathrm{kJ/mol}$$

The second step releases a new chlorine radical – it starts the next first step. A single radical from initiation can thus form thousands of product molecules (**chain length** $10^3$ to $10^6$).

Adding the two propagation steps, $\mathrm{Cl\cdot}$ and $\mathrm{CH_3\cdot}$ appear on both sides and cancel. What remains is the overall equation. Radicals are **intermediates**, not products.

**3. Termination.** When two radicals meet, their single electrons form a bond:

$$\mathrm{Cl\cdot + Cl\cdot \rightarrow Cl_2}\qquad \mathrm{CH_3\cdot + CH_3\cdot \rightarrow C_2H_6}\qquad \mathrm{CH_3\cdot + Cl\cdot \rightarrow CH_3Cl}$$

The **ethane** found in the product mixture comes from the second termination.

### Energetics from bond enthalpies

For each step: energy to break bonds minus energy released when bonds form. With the bond dissociation enthalpies (kJ/mol, 298 K):

| Bond | $\mathrm{H_3C{-}H}$ | $\mathrm{Cl{-}Cl}$ | $\mathrm{H{-}Cl}$ | $\mathrm{H_3C{-}Cl}$ | $\mathrm{Br{-}Br}$ | $\mathrm{H{-}Br}$ | $\mathrm{H_3C{-}Br}$ |
|---|---|---|---|---|---|---|---|
| $\Delta H$ | 439.3 | 242.6 | 431.4 | 350.2 | 192.8 | 366.3 | 294.1 |

Sum of the propagation steps with chlorine: $7.9 - 107.6 = -99.7\ \mathrm{kJ/mol}$. From enthalpies of formation (Hess's law) you get $-99.6\ \mathrm{kJ/mol}$ – both routes agree.

**The halogens compared:**

| Halogen | 1st propagation step | Sum | Observation |
|---|---|---|---|
| Fluorine | −131 kJ/mol | −433 kJ/mol | explosive, even in the dark |
| Chlorine | +7.9 kJ/mol | −99.7 kJ/mol | fast in light |
| Bromine | +73.0 kJ/mol | −28.3 kJ/mol | slow, very selective |
| Iodine | +141 kJ/mol | +53 kJ/mol | no reaction |

The **first propagation step** decides the rate: for bromine it costs 73 kJ/mol, and the activation energy is at least that large. Only few collisions succeed.

### Which bond does the light split?

A photon can split a bond only if its energy is sufficient. For one mole of photons $E = h \cdot c \cdot N_A / \lambda$, so the longest wavelength is

$$\lambda_{\max} = \frac{h \cdot c \cdot N_A}{\Delta H} = \frac{0.1196\ \mathrm{J{\cdot}m/mol}}{\Delta H}$$

- $\mathrm{Cl{-}Cl}$: 493 nm (blue light is enough)
- $\mathrm{Br{-}Br}$: 620 nm (even orange light is enough)
- $\mathrm{H_3C{-}H}$: 272 nm (UV-C)

In addition, the substance has to **absorb** the light. Chlorine is yellow-green, bromine red-brown – they absorb visible or near-UV light. Methane is colourless and only absorbs below about 150 nm. So the light splits the **halogen**, not the methane.

### Multiple substitution

The chlorine radical attacks not only methane but also the chloromethane already formed. One after another $\mathrm{CH_2Cl_2}$, $\mathrm{CHCl_3}$ and $\mathrm{CCl_4}$ form. If every H atom is assumed to be replaced equally easily (statistical model), each of the four H atoms is replaced with probability $p$; the shares then follow the binomial distribution, and $4p$ is the amount of chlorine used per methane.

- **Excess methane:** almost only chloromethane.
- **Excess chlorine** and full conversion: tetrachloromethane.

The chloromethanes can be separated by **distillation**: boiling points −24.1 °C ($\mathrm{CH_3Cl}$), 39.6 °C ($\mathrm{CH_2Cl_2}$), 61.2 °C ($\mathrm{CHCl_3}$, chloroform), 76.7 °C ($\mathrm{CCl_4}$).

### Selectivity (advanced level)

Propane has 6 **primary** H atoms (on $\mathrm{CH_3}$ groups) and 2 **secondary** ones (on the middle C atom). If every H were replaced equally often, 75 % 1-chloropropane and 25 % 2-chloropropane would form. In fact more 2-chloropropane forms.

Reason: a secondary radical is more stable than a primary one. The C–H bond at the secondary C is weaker (412.5 instead of 423.0 kJ/mol), at the tertiary C weaker still (403.8 kJ/mol). Relative reactivity per H atom (primary : secondary : tertiary), after Vollhardt/Schore, *Organic Chemistry*, chapter 3:

| Halogen | primary : secondary : tertiary | Temperature |
|---|---|---|
| Fluorine | 1 : 1.2 : 1.4 | 25 °C |
| Chlorine | 1 : 4 : 5 | 25 °C |
| Bromine | 1 : 80 : 1700 | 150 °C |

Other textbooks give slightly different numbers (chlorine 1 : 3.8 to 3.9 : 5 to 5.2; bromine 1 : 82 : 1600).

**Example propane + chlorine:** weights $6 \cdot 1 = 6$ and $2 \cdot 4 = 8$, so 2-chloropropane $8 / 14 = 57.1\ \%$.
**Example propane + bromine:** $6 \cdot 1 = 6$ and $2 \cdot 80 = 160$, so 2-bromopropane $160 / 166 = 96.4\ \%$.

Bromine is **more selective** than chlorine because its first propagation step is endothermic: the transition state is late and resembles the radical (Hammond postulate). Differences in radical stability then take full effect. At higher temperature both halogens become less selective.

## Try it

1. Go through the mechanism step by step. Watch the half-headed arrows: where does each electron go? [Load mechanism](?mode=mech&st=0)
2. Switch on the comparison with heterolysis. How do the arrows and products differ? [Homolysis and heterolysis](?mode=mech&st=0&het=1&lvl=vertieft)
3. Add up the propagation steps. Which particles cancel? [Form the sum](?mode=mech&st=3)
4. Irradiate the mixture and watch the counters. How many chain steps does one light quantum start? [Chain reaction in light](?mode=kette&licht=an&x=Cl)
5. In the dark, methane and chlorine collide all the time. Does anything happen? [In the dark](?mode=kette&licht=aus&x=Cl)
6. Give only a short flash. How long does the reaction continue? [Light flash](?mode=kette&licht=blitz&x=Cl)
7. Irradiate methane only – and then irradiate chlorine first and add methane in the dark. [Methane only](?mode=kette&ex=ch4) · [Chlorine first](?mode=kette&ex=pre)
8. Compare the halogens in the energy diagram. Why does bromine react slowly and iodine not at all? [Bromine](?mode=energie&el=kette&x=Br) · [Iodine](?mode=energie&el=kette&x=I)
9. Set the wavelength of the lamp. From which wavelength on is chlorine split, from which bromine? [Limiting wavelengths](?mode=energie&el=licht&nm=450)
10. Change the amount ratio chlorine : methane and the conversion. When does tetrachloromethane form? [Multiple substitution](?mode=mehrfach&v=1&u=100)
11. Estimate the share of 2-chloropropane before revealing. [Propane + chlorine](?mode=selekt&alk=propane&x=Cl&T=25)
12. Watch the school experiment heptane + bromine in light and under aluminium foil. [Experiment](?mode=versuch&licht=an)

## Tasks

### Task 1: Assign the phases

[Load task](?mode=ueben&qn=1) Assign the steps $\mathrm{Cl_2 \rightarrow 2\,Cl\cdot}$, $\mathrm{CH_3\cdot + Cl_2 \rightarrow CH_3Cl + Cl\cdot}$ and $\mathrm{CH_3\cdot + CH_3\cdot \rightarrow C_2H_6}$ to initiation, propagation and termination.

<details>
<summary>Show solution</summary>

Initiation: a molecule without radicals gives two radicals. Propagation: one radical reacts and a new one forms – the number of radicals stays the same. Termination: two radicals disappear, no radical is left.

</details>

### Task 2: The lamp goes off

[Load task](?mode=ueben&qn=3) What happens if the lamp goes off after a short time? Check your prediction with the [light flash](?mode=kette&licht=blitz).

<details>
<summary>Show solution</summary>

The radicals present continue the chain for a short time. They disappear through termination reactions, and without light no new ones form. The reaction stops.

</details>

### Task 3: Indicator paper

[Load task](?mode=ueben&qn=6) Above the irradiated mixture of heptane and bromine, moist indicator paper turns red. Explain.

<details>
<summary>Show solution</summary>

$\mathrm{C_7H_{16} + Br_2 \rightarrow C_7H_{15}Br + HBr}$. Hydrogen bromide is a gas and dissolves in the water of the paper: $\mathrm{HBr + H_2O \rightarrow H_3O^+ + Br^-}$. The solution is acidic.

</details>

### Task 4: Calculate the propagation steps

[Load task](?mode=ueben&qn=7) Calculate $\Delta_r H$ of both propagation steps for chlorine and the sum.

<details>
<summary>Show solution</summary>

$439.3 - 431.4 = +7.9\ \mathrm{kJ/mol}$; $242.6 - 350.2 = -107.6\ \mathrm{kJ/mol}$; sum $-99.7\ \mathrm{kJ/mol}$.

</details>

### Task 5: Path A or path B?

[Load task](?mode=ueben&qn=13) Could the chlorine atom push out the H atom directly ($\mathrm{Cl\cdot + CH_4 \rightarrow CH_3Cl + H\cdot}$)? Decide with bond enthalpies. [See path B](?mode=mech&st=1&weg=b&lvl=vertieft)

<details>
<summary>Show solution</summary>

Path B: $439.3 - 350.2 = +89.1\ \mathrm{kJ/mol}$, path A only $+7.9\ \mathrm{kJ/mol}$. Path B is much less favourable; in addition, hydrogen would then be found in the mixture.

</details>

### Task 6: Limiting wavelength

[Load task](?mode=ueben&qn=14) Calculate the longest wavelength that can split $\mathrm{Cl_2}$ and explain why methane is not split.

<details>
<summary>Show solution</summary>

$\lambda = 0.1196\ \mathrm{J{\cdot}m/mol} / 242\,600\ \mathrm{J/mol} \approx 493\ \mathrm{nm}$. $\mathrm{H_3C{-}H}$ would need 272 nm. Methane is colourless and does not absorb the lamp light at all.

</details>

### Task 7: Selectivity (advanced level)

[Load task](?mode=ueben&qn=10) Calculate the share of 2-bromo-2-methylpropane in the bromination of 2-methylpropane at 150 °C.

<details>
<summary>Show solution</summary>

9 primary H · 1 = 9, 1 tertiary H · 1700 = 1700. Share $1700 / 1709 = 99.5\ \%$.

</details>

### Task 8: Favouring chloromethane

[Load task](?mode=ueben&qn=11) How do you make mainly chloromethane, how mainly tetrachloromethane?

<details>
<summary>Show solution</summary>

A large excess of methane: Cl· almost only meets $\mathrm{CH_4}$. For $\mathrm{CCl_4}$ excess chlorine (at least 4 : 1) and full conversion. [Comparison](?mode=mehrfach&v=0.25&u=100)

</details>

## Common misconceptions

- **"Each product molecule needs one light quantum."** – One light quantum starts a whole chain. The counters in the "Chain reaction" view show this.
- **"Methane and chlorine swap an H for a Cl when they collide."** – In the dark they collide all the time and nothing happens. The reaction only proceeds via radicals.
- **"Only chloromethane forms."** – Di-, tri- and tetrachloromethane as well as ethane form too.
- **"Radicals are ions."** – Radicals are uncharged; they carry an unpaired electron.
- **"The light supplies the energy for the whole reaction."** – Light is only needed for initiation. The chain is exothermic overall.
- **"All H atoms are replaced equally easily."** – Secondary and tertiary H atoms react more easily, especially with bromine.
- **"The chlorine atom replaces an H atom directly."** – This path costs 89 kJ/mol instead of 8 kJ/mol.
- **"The light splits the methane."** – Methane does not absorb the light, and the C–H bond would need UV light below 272 nm.

## Model limits

- The rate constants in the concentration–time graph and the hit probabilities in the particle box are **model values**. They reproduce the relations correctly (propagation much faster than initiation and termination; F ≫ Cl > Br ≫ I) but are not measured values.
- The particle box is two-dimensional, contains only a few dozen particles and is strongly slowed down. Real chains are much longer.
- Bond enthalpies are table values at 298 K; different tables differ by a few kJ/mol.
- The activation energies in the energy diagram are rounded textbook values; the shape of the curve is schematic.
- Multiple substitution: only the statistical model (every H atom equally reactive). Measured rate constants for $\mathrm{Cl\cdot}$ with $\mathrm{CH_3Cl}$, $\mathrm{CH_2Cl_2}$ etc. differ from it.
- The temperature dependence of selectivity is a model with equal collision factors.

## Safety

Chlorine and bromine are toxic and corrosive; methane is highly flammable, and chlorine–methane mixtures can explode in direct sunlight. The experiment "heptane and bromine in light and in the dark" is a **teacher demonstration in the fume hood** with small amounts of bromine in heptane, following the school's risk assessment. Dichloromethane, trichloromethane and tetrachloromethane are harmful and are not produced at school.

## Ideas for teaching

- **Starter:** real experiment or the "Experiment" view: two tubes with bromine in heptane, one under aluminium foil. The observation (decolourisation, acidic gas) leads to the question of how the reaction proceeds.
- **Development:** mechanism step by step, then the chain reaction with the counters. Learners explain in their own words why one light quantum produces many products.
- **Extension:** energetics with bond enthalpies for all four halogens, then the limiting wavelengths.
- **Advanced level:** selectivity with prediction: estimate first, then reveal. Then explain with radical stability.
- **Common stumbling blocks:** full arrows instead of half-headed arrows; radicals with a charge; the overall equation taken as the mechanism; forgetting multiple substitution.
