---
description: Nucleophilic substitution interactive – SN2 and SN1 in a 3D model, backside attack and carbocation, rate laws, factors deciding the path, Walden inversion and the silver nitrate test.
---

## What is it about?

If bromoethane is warmed with sodium hydroxide solution, ethanol forms. The bromine atom is exchanged for an OH group:

$$\mathrm{C_2H_5Br + OH^- \rightarrow C_2H_5OH + Br^-}$$

One atom or group replaces another – this is a **substitution**. Because the attacking partner is a **nucleophile**, it is called **nucleophilic substitution** (symbol $\mathrm{S_N}$). It turns haloalkanes into alcohols, ethers, nitriles or amines.

### The players

- The **substrate** is the haloalkane R–X. The halogen is more electronegative than carbon, so the C–X bond is polar: the carbon carries a partial positive charge δ+.
- The **nucleophile** (“nucleus-loving”) has a lone pair and attacks the δ+ carbon, e.g. $\mathrm{OH^-}$, $\mathrm{H_2O}$ or $\mathrm{CN^-}$.
- The **leaving group** leaves the molecule with the bonding pair, here the bromide ion $\mathrm{Br^-}$.

There are two limiting cases: in one step (SN2) or in two steps via a carbocation (SN1).

### SN2: everything in one step

**1. Backside attack.** The hydroxide ion approaches the δ+ carbon exactly **opposite** the bromine atom. From the front it would not work: the bromine's lone pairs repel it there.

**2. Transition state.** The new O–C bond forms while the C–Br bond breaks – at the same time. In the transition state the carbon is surrounded by five atoms; the other three lie in one plane. It is an **energy maximum**, not a particle you could isolate. It is written in square brackets with the symbol ‡.

**3. Product.** The bromide ion leaves with the electron pair. The other three atoms flip over to the other side – like an **umbrella in the wind**. This inversion of the spatial arrangement is called **Walden inversion**.

Two particles take part in the single step (bimolecular, the “2” in SN2). So the rate depends on both concentrations:

$$v = k \cdot c(\mathrm{RX}) \cdot c(\mathrm{OH^-})$$

The reaction is **second order**.

### SN1: two steps via a carbocation

With 2-bromo-2-methylpropane (tert-butyl bromide) in water, things go differently:

**1. Heterolysis (slow).** The C–Br bond breaks heterolytically on its own. Both bonding electrons leave with the bromide ion; a **carbocation** remains:

$$\mathrm{C_4H_9Br \rightarrow C_4H_9^+ + Br^-}$$

**2. Attack of the nucleophile (fast).** The carbocation is planar. A water molecule attacks with a lone pair – from above or below, both faces are equally accessible:

$$\mathrm{C_4H_9^+ + H_2O \rightarrow C_4H_9OH_2^+}$$

**3. Deprotonation (fast).** Another water molecule takes a proton:

$$\mathrm{C_4H_9OH_2^+ + H_2O \rightarrow C_4H_9OH + H_3O^+}$$

The slowest step determines the rate. Only the haloalkane appears in it (unimolecular, the “1” in SN1):

$$v = k \cdot c(\mathrm{RX})$$

The reaction is **first order**. More nucleophile does not make it faster – it just waits for the carbocation.

In the simulation every step shows its **balance**: atoms and charges are equal on both sides. On the right, the **energy profile** shows a single maximum for SN2; SN1 has minima for the intermediates (carbocation, oxonium ion), and the first maximum is the highest.

### Rate law from measurements

Whether SN1 or SN2 applies is decided by experiment: the **initial rate** $v_0$ is measured at different concentrations.

| Run | c(RX) | c(OH⁻) | SN2 | SN1 |
|---|---|---|---|---|
| 1 | c | c | $v_0$ | $v_0$ |
| 2 | 2c | c | $2v_0$ | $2v_0$ |
| 3 | c | 2c | $2v_0$ | $v_0$ |

Only run 3 distinguishes the two paths. In SN1 the haloalkane concentration decreases **exponentially**, with a fixed half-life $t_{1/2} = \ln 2 / k$.

### SN1 or SN2? The factors (advanced)

- **Substrate.** In SN2 the nucleophile has to reach the back. Every alkyl group on the carbon blocks the way (**steric hindrance**): methyl > primary > secondary ≫ tertiary. In SN1 a carbocation forms. Alkyl groups push electron density towards the positive carbon (**+I effect**) and stabilise it: tertiary ≫ secondary ≫ primary. So methyl and primary haloalkanes react by SN2, tertiary ones by SN1. For secondary ones the other conditions decide.
- **Leaving group.** Good leaving groups are weak bases that carry the negative charge well. The C–X bond gets weaker from Cl to Br to I. Order: I⁻ > Br⁻ > Cl⁻ (for both paths).
- **Nucleophile.** A strong nucleophile (CN⁻, OH⁻) speeds up SN2. It has no effect on SN1.
- **Solvent.** Protic solvents (water, alcohols) stabilise ions by hydrogen bonds and favour SN1. Aprotic solvents (acetone) leave the nucleophile “naked” and favour SN2.

### Stereochemistry (advanced)

If the carbon is a stereocentre, the difference shows in the product:

- **SN2:** backside attack and the umbrella flip invert the spatial arrangement. (R)-2-bromobutane gives (S)-butan-2-ol. The letter changes here because OH gets the same priority Br had – that is not always so; what matters is the spatial inversion.
- **SN1:** the planar carbocation is attacked from both faces equally often. Both enantiomers form 1 : 1 – a **racemate**, which does not rotate polarised light.

### Silver nitrate test

Haloalkanes are covalent. With silver nitrate solution they give no precipitate at first. Only when halide ions are released by substitution does silver halide precipitate:

$$\mathrm{Ag^+ + Br^- \rightarrow AgBr \downarrow}$$

AgCl is white, AgBr pale yellow, AgI yellow. In ethanolic solution (ethanol is the nucleophile) the tertiary bromide turns cloudy first; among the primary ones the iodide comes before the bromide and the chloride. A water bath speeds all of them up. The silver ions also help the halide to leave.

## Try it

1. Step through the SN2 reaction. From which side does the hydroxide ion come? [Load SN2](?mode=mech&r=sn2&st=0)
2. Look at the transition state. How many atoms surround the carbon, and why is there no step equation? [Transition state](?mode=mech&r=sn2&st=1)
3. Rotate the model with the slider and play step 3. Which way does the umbrella flip? [Product](?mode=mech&r=sn2&st=2&rot=-30)
4. Follow SN1 at tert-butyl bromide. Which step is the slowest? [Load SN1](?mode=mech&r=sn1&st=0)
5. Compare SN2 and SN1 in the energy profile: where are intermediates? [Carbocation](?mode=mech&r=sn1&st=1)
6. In SN2 double first c(RX), then c(OH⁻). How does v₀ change? [Kinetics SN2](?mode=kinetik&weg=SN2&crx=0.1&cnu=0.2)
7. Do the same for SN1. Why does v₀ stay the same when c(OH⁻) rises? [Kinetics SN1](?mode=kinetik&weg=SN1&crx=0.1&cnu=0.2)
8. Go through the substrates from methyl to tertiary. When does the path switch from SN2 to SN1? [Factors](?mode=einfluss&sub=prim&lg=Br&nu=OH&lm=protic&lvl=vertieft)
9. Take a secondary substrate and change the nucleophile and solvent. [Secondary](?mode=einfluss&sub=sek&lg=Br&nu=H2O&lm=protic&lvl=vertieft)
10. Let the hydroxide ion attack from the front. What happens? [Stereochemistry](?mode=stereo&sw=sn2&seite=vorn&lvl=vertieft)
11. Compare SN2 and SN1 at the polarimeter. [Racemate](?mode=stereo&sw=sn1&lvl=vertieft)
12. Start the silver nitrate test. In which order do the tubes turn cloudy? [Leaving groups](?mode=versuch&reihe=abgang&bad=0&tempo=10)
13. Compare primary, secondary and tertiary in the water bath. [Substrates](?mode=versuch&reihe=substrat&bad=1&tempo=10)

## Tasks

### Task 1: Who is who?

[Load task](?mode=ueben&qn=1) Bromomethane reacts with sodium hydroxide to give methanol. Name the substrate, nucleophile, electrophile and leaving group.

<details>
<summary>Show solution</summary>

The substrate is bromomethane. The hydroxide ion is the nucleophile; it attacks with a lone pair. The electrophile is the δ+ carbon in CH₃Br. The leaving group is the bromide ion.

</details>

### Task 2: One step or two?

[Load task](?mode=ueben&qn=4) How do SN2 and SN1 differ in their course and in the energy profile?

<details>
<summary>Show solution</summary>

SN2 proceeds in one step via a transition state (one maximum, no intermediate). SN1 proceeds in several steps via the carbocation as intermediate (minimum between two maxima). The first maximum, the heterolysis, is the highest.

</details>

### Task 3: Silver nitrate

[Load task](?mode=ueben&qn=5) Why does 2-bromo-2-methylpropane give a precipitate at once, but 1-chlorobutane hardly at all?

<details>
<summary>Show solution</summary>

The tertiary bromide quickly forms a stable carbocation (SN1); the bromide ion is released and precipitates as AgBr. 1-chlorobutane is primary (no stable cation), and chloride is a poor leaving group (strong C–Cl bond).

</details>

### Task 4: Initial rate (advanced)

[Load task](?mode=ueben&qn=7) SN2 with $k = 0.05$ L/(mol·s), $c(\mathrm{RX}) = 0.10$ mol/L and $c(\mathrm{OH^-}) = 0.20$ mol/L. Calculate $v_0$.

<details>
<summary>Show solution</summary>

$v_0 = k \cdot c(\mathrm{RX}) \cdot c(\mathrm{OH^-}) = 0.05 \cdot 0.10 \cdot 0.20 = 1.0 \cdot 10^{-3}$ mol/(L·s).

</details>

### Task 5: Determine the order (advanced)

[Load task](?mode=ueben&qn=8) When c(OH⁻) is doubled, $v_0$ stays the same. When c(RX) is doubled, $v_0$ doubles. Which mechanism is it?

<details>
<summary>Show solution</summary>

$v = k \cdot c(\mathrm{RX})$, first order: SN1. The nucleophile reacts only after the slow step.

</details>

### Task 6: Half-life (advanced)

[Load task](?mode=ueben&qn=12) An SN1 reaction has $k = 0.02$ 1/s. Calculate the half-life.

<details>
<summary>Show solution</summary>

$t_{1/2} = \ln 2 / k = 0.693 / 0.02 \approx 34.7$ s – independent of the initial concentration.

</details>

### Task 7: Walden inversion (advanced)

[Load task](?mode=ueben&qn=10) (R)-2-bromobutane reacts with OH⁻ by SN2. Which product forms? What would form by SN1?

<details>
<summary>Show solution</summary>

SN2 gives (S)-butan-2-ol: the OH sits opposite the former Br position, the other groups flip over. SN1 gives a racemate of (R)- and (S)-butan-2-ol via the planar carbocation.

</details>

### Task 8: Leaving group (advanced)

[Load task](?mode=ueben&qn=13) Why does iodobutane react faster than chlorobutane?

<details>
<summary>Show solution</summary>

The C–I bond (≈ 238 kJ/mol) is much weaker than the C–Cl bond (≈ 338 kJ/mol). The large iodide ion carries the negative charge well; it is a very weak base and therefore a good leaving group.

</details>

## Common misconceptions

- **“The nucleophile attacks where the bromine sits.”** – In SN2 it attacks exactly opposite (backside attack); from the front the bromine's electron pairs repel it.
- **“The transition state is an intermediate.”** – It is an energy maximum and exists only for an instant. Intermediates (the carbocation in SN1) are minima.
- **“Whatever reacts appears in the rate law.”** – In SN1, OH⁻ is consumed but does not appear in the law: it reacts only after the slow step.
- **“Tertiary haloalkanes react more slowly because they are bigger.”** – That is only true for SN2. By SN1 they react fastest.
- **“Silver nitrate detects the haloalkane.”** – It only detects released halide ions; the haloalkane itself precipitates nothing.
- **“In SN2, R always becomes S.”** – The spatial arrangement is inverted. Whether the letter changes depends on the priorities.

## Limits of the model

- SN1 and SN2 are limiting cases. Many reactions, especially at secondary carbons, proceed by a mixture.
- The rate constants in the kinetics view (k(SN2) = 0.05 L/(mol·s), k(SN1) = 0.02 1/s) and the times in the silver nitrate test are model values in the correct order, not measured values.
- The relative rates in “Factors” are orders of magnitude from textbook tables, shown on a log scale; the SN1/SN2 share is a model.
- With strong bases **elimination** competes (alkenes form), especially for tertiary haloalkanes and when hot. The simulation does not show it.
- SN1 often gives a small excess of the inverted product (ion pair); the simulation shows the ideal racemate.
- The heights in the energy profile are estimates. The 3D model shows the molecules without solvent.

## Safety

Haloalkanes are harmful, some are suspected carcinogens: fume hood only, with goggles and gloves. Silver nitrate is corrosive and stains the skin dark. Ethanol is highly flammable – water bath only, no open flame. For the real experiment the school's risk assessment applies.

## Ideas for teaching

- **Umbrella model:** let an umbrella flip in the wind, then compare the SN2 product with the reactant in the simulation.
- **Kinetics as research question:** look at the series of runs first, determine the order and derive the mechanism – not the other way round.
- **Prediction game:** in “Factors”, first guess whether SN1 or SN2 wins, then set the conditions and check.
- **Connections:** compare with electrophilic addition (carbocation as a shared intermediate) and with elimination as the competing reaction.
