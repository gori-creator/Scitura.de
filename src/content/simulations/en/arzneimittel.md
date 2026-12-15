---
description: Pharmaceuticals interactive – from willow bark via salicylic acid to acetylsalicylic acid (ASA) with structural formulae, synthesis, yield, atom economy and the purity test with iron(III) chloride; site of action (blocking an enzyme), uptake in stomach and gut, the path to approval and the concentration-time curve of a model drug with its therapeutic window.
---

## What is it about?

A **medicine** consists of an **active substance** and auxiliary substances that give it a form (tablet, syrup, injection). The active substance is the one that does something in the body. The simulation explains this with a well-known example: **acetylsalicylic acid**, **ASA** for short.

### From willow bark to the tablet

- **Willow bark:** In antiquity people already chewed bark against pain and fever. The active substance is called **salicin**. In the body it turns into **salicylic acid**.
- **Salicylic acid:** It works against pain and inflammation, but tastes very bitter and **irritates the stomach**. So a natural product is not automatically well tolerated.
- **Acetylsalicylic acid (ASA):** It was made in pure form in 1897. The **phenolic OH group** of salicylic acid becomes an **ester group**. ASA is better tolerated, but also has side effects.

In the **structural formula** (skeletal formula, corners are carbon atoms) four groups are marked in colour:

| Group | Colour | in salicylic acid | in ASA |
|---|---|---|---|
| benzene ring | blue | yes | yes |
| carboxy group (–COOH) | red | yes | yes |
| phenolic OH group | orange | yes | no |
| ester group | green | no | yes |

### The synthesis

Salicylic acid reacts with **acetic anhydride** to give ASA and acetic acid. The anhydride is used in excess, a little **phosphoric acid** speeds up the reaction as a **catalyst**, and the mixture stands in a water bath:

$$\mathrm{C_7H_6O_3 + C_4H_6O_3 \rightarrow C_9H_8O_4 + C_2H_4O_2}$$

Both sides have 11 C, 12 H and 6 O atoms: the equation is balanced. On cooling, white ASA crystals separate. The **crude product** still contains salicylic acid if the reaction was not complete (slider “Conversion”).

### The purity test with iron(III) chloride

**Iron(III) chloride solution** turns **violet with free phenolic OH groups**. Salicylic acid has such a group, pure ASA does not (it has become an ester). So:

- **violet** → the product still contains salicylic acid,
- **yellowish** → hardly any salicylic acid, the product is pure.

An **old tablet** can also turn violet: ASA decomposes with moisture into salicylic acid and acetic acid. That is why it smells of vinegar.

$$\mathrm{C_9H_8O_4 + H_2O \rightarrow C_7H_6O_3 + C_2H_4O_2}$$

### Site of action: an enzyme is blocked

From **arachidonic acid** the body makes two messenger substances with the **enzyme cyclooxygenase**: **prostaglandin** (pain, fever, inflammation) and **thromboxane** (platelets stick together). The enzyme has a **pocket** into which arachidonic acid fits like a key in a lock.

ASA transfers an **acetyl group** to the enzyme. It closes the pocket **permanently**. Less prostaglandin and less thromboxane are made. A body cell makes **new enzymes** after some time. **Platelets** cannot: in them the effect on clotting lasts **days**.

ASA reaches the whole body with the blood. It acts wherever the enzyme works, not only at the aching spot.

### Uptake in the body

For an active substance to get into the blood it must pass **membranes**. Mostly **uncharged** particles manage this. ASA is a weak acid with pKₛ = 3.5. Whether an ASA particle is charged depends on the **pH**:

| Place | pH | uncharged particles (of 100) | share |
|---|---|---|---|
| stomach | 1.5 | 99 | 99.0 % |
| small intestine | 6.5 | 0 | 0.10 % |
| blood | 7.4 | 0 | 0.013 % |

In the acidic stomach the acid particles keep their H⁺ and stay uncharged. In the gut and in the blood almost all of them lose their H⁺ and are charged.

### From active substance to medicine

A new active substance goes through many steps: **drug discovery**, **lab and animal tests**, **clinical trials** (phase I: a few healthy people, tolerance; phase II: a few patients, dose; phase III: many patients, comparison) and **approval**. After that monitoring continues. All this takes about **10 to 15 years**. Of about **5000 to 10 000** substances studied, on average **one** becomes a medicine (order of magnitude).

### Dose and time: the curve

After taking it, the **concentration in the blood** rises, reaches a **peak** and falls again because the body breaks the substance down. The **half-life** t½ is the time in which half is gone. The curve has two limits (model values):

- **effective from** 4 mg/L (lower limit),
- **toxic from** 15 mg/L (upper limit).

Between them lies the **therapeutic window** (green). Good dosing means: as long as possible in the window, never above it.

**Note:** The curve belongs to a **model drug** with made-up, round values. The simulation is **not a dosing aid**.

## Numbers and values (advanced level)

Molar masses: salicylic acid C₇H₆O₃ 138.12 g/mol, acetic anhydride C₄H₆O₃ 102.09 g/mol, ASA C₉H₈O₄ 180.16 g/mol, acetic acid C₂H₄O₂ 60.05 g/mol.

- **Amount of substance:** $n = m / M$. From 2.00 g salicylic acid: $n = 2.00\ \text{g} \div 138.12\ \text{g/mol} = 0.01448$ mol.
- **Theoretical mass of ASA:** $0.01448\ \text{mol} \cdot 180.16\ \text{g/mol} = 2.609$ g (at complete conversion).
- **Yield:** mass obtained divided by theoretical mass. If you obtain 2.10 g, the yield is $2.10 \div 2.609 = 80.5\ \%$.
- **Atom economy:** the share of the mass of the starting materials that ends up in the wanted product.

$$\text{AE} = \frac{M(\text{ASA})}{M(\text{Sal}) + M(\text{Anh})} = \frac{180.16}{240.21} = 75.0\ \%$$

AE stands for atom economy, Sal for salicylic acid, Anh for acetic anhydride. The denominator is 138.12 + 102.09 = 240.21.

- **Share of uncharged acid particles** (pKₛ = 3.5):

$$\text{share} = \frac{1}{1 + 10^{\,\mathrm{pH} - \mathrm{p}K_\mathrm{S}}}$$

 Stomach (pH 1.5): $1 / (1 + 10^{-2}) = 0.990$; small intestine (pH 6.5): $1 / (1 + 10^{3}) = 0.0010$.
- **Concentration-time curve** (one-compartment model, first-order uptake, V = 40 L, F = 1, kₐ = 1.5 h⁻¹ fast or 0.4 h⁻¹ retard):

$$c(t) = \frac{F \cdot D}{V} \cdot \frac{k_a}{k_a - k_e} \cdot \left(e^{-k_e t} - e^{-k_a t}\right), \qquad k_e = \frac{\ln 2}{t_{1/2}}$$

 Several tablets add up (superposition).
- **Accumulation factor** for an even interval τ:

$$\frac{1}{1 - e^{-k_e \tau}}$$

 For t½ = 2 h: τ = 4 h → 1.33; τ = 2 h → 2.0.
- **Example values:** 500 mg once: peak 8.05 mg/L after 1.27 h, 3.7 h in the window. 1000 mg once: 16.1 mg/L, above the toxic limit.

## How to use it

- Choose a **view**: From willow tree to tablet, Site of action and uptake, Dose and time, or Practice.
- **From willow tree to tablet:** Tap the three tiles (or “Next”). For ASA you start the reaction. With **“Predict first”** you first tap “violet” or “not violet”, then add iron(III) chloride. Sliders **Mass of salicylic acid** and **Conversion**; under “Sample” you choose the old tablet.
- **Site of action and uptake:** Part “Enzyme”: watch, then **“Give ASA”**; the slider “Hours after the dose” shows how many enzymes work again. Part “Uptake in the body”: tap stomach, small intestine or blood and count the uncharged particles. Part “Path to a medicine”: the steps up to approval.
- **Dose and time:** Sliders for dose, number of tablets, interval, half-life and retard. Predict, then **“Take”**. The dashed line shows one 500 mg tablet for comparison.
- **Level “advanced”** shows molar masses, amounts of substance, atom economy, the formulae and the accumulation factor.

## Safety

- **The synthesis is for the teacher** or done under supervision: **acetic anhydride** is corrosive and irritates the airways (fume hood, goggles, gloves). **Phosphoric acid** is corrosive. **Iron(III) chloride solution** irritates skin and eyes.
- **Self-made ASA is never taken.**
- **Medicines** are only taken according to the leaflet or a doctor’s instructions. Children and teenagers take ASA for fever only on a doctor’s instructions (risk of Reye’s syndrome).
- The simulation is **not a dosing aid**. The values of the curve are made up.

## Model limits

- The **model drug** is made up. Window limits (4 and 15 mg/L), volume of distribution (40 L) and half-life are round model values.
- The **one-compartment model** treats the body as one well-mixed space. Distribution into tissue, binding to blood proteins and breakdown products are missing.
- ASA itself is broken down in the blood within minutes to salicylic acid, which keeps working. That is why the curve uses a model drug instead of ASA.
- **Uptake:** Uncharged particles pass membranes more easily. In reality most is taken up in the small intestine because of its large surface.
- The **enzyme picture** is a lock-and-key model, not a real structure. The share of blocked enzymes (90 %) and the half-life of renewal (6 h) are model values.
- The conversion of the synthesis is a slider, not a measurement; the violet colour is calculated from the share of salicylic acid in the product.
- The numbers on drug development are orders of magnitude.

## Try it

1. From willow bark to ASA: tap the three tiles. [Load example](?mode=synthese&st=rinde&lvl=einfach&ask=0&rs=0&pt=0&vg=offen)
2. Make ASA from 2.0 g salicylic acid, with all calculation steps. [Load example](?mode=synthese&st=ass&pr=frisch&ms=2&cv=100&lvl=vertieft&ask=0&rs=1&pt=0&vg=offen)
3. Is the product pure? Predict first, then test with iron(III) chloride. [Load example](?mode=synthese&st=ass&pr=frisch&ms=2&cv=80&lvl=einfach&ask=1&rs=1&pt=0&vg=offen)
4. The result of the test at 80 % conversion. [Load example](?mode=synthese&st=ass&pr=frisch&ms=2&cv=80&lvl=einfach&ask=0&rs=1&pt=1&vg=offen)
5. An old tablet smells of vinegar. What does the test show? [Load example](?mode=synthese&st=ass&pr=alt&lvl=einfach&ask=0&rs=0&pt=1&vg=offen)
6. ASA blocks the enzyme. How many enzymes work again after 6 hours? [Load example](?mode=wirkort&tw=enzym&gv=1&hr=6&lvl=einfach&ask=0)
7. Uptake in the stomach: how many of the 100 particles are uncharged? [Load example](?mode=wirkort&tw=aufnahme&si=magen&lvl=vertieft&ask=0)
8. And in the small intestine? [Load example](?mode=wirkort&tw=aufnahme&si=darm&lvl=vertieft&ask=0)
9. From active substance to medicine: how long does the path take? [Load example](?mode=wirkort&tw=weg&lvl=einfach&ask=0)
10. One 500 mg tablet: curve and window. [Load example](?mode=kinetik&ds=500&nt=1&iv=6&hl=2&rt=0&lvl=einfach&ask=0&ex=1&vk=offen)
11. Double dose: predict what happens to the curve. [Load example](?mode=kinetik&ds=1000&nt=1&iv=6&hl=2&rt=0&lvl=einfach&ask=1&ex=0&vk=offen)
12. Taken again too soon: 500 mg every 2 hours. [Load example](?mode=kinetik&ds=500&nt=4&iv=2&hl=2&rt=0&lvl=einfach&ask=1&ex=0&vk=offen)
13. Dosed correctly: 500 mg every 6 hours. [Load example](?mode=kinetik&ds=500&nt=4&iv=6&hl=2&rt=0&lvl=einfach&ask=0&ex=1&vk=offen)
14. Retard tablet: slow release. [Load example](?mode=kinetik&ds=500&nt=4&iv=6&hl=2&rt=1&lvl=einfach&ask=0&ex=1&vk=offen)
15. The kidneys work more slowly, the half-life is 6 hours. [Load example](?mode=kinetik&ds=500&nt=4&iv=6&hl=6&rt=0&lvl=vertieft&ask=0&ex=1&vk=offen)

## Tasks

### Task 1: Functional groups

Which functional groups does ASA have, and which does salicylic acid have in addition or instead? [Load task](?mode=synthese&st=ass&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

Both substances have a **benzene ring** and a **carboxy group**. ASA also has an **ester group**. Salicylic acid has a **phenolic OH group** at this place.

</details>

### Task 2: Why change it?

Why was salicylic acid changed chemically into ASA? [Load task](?mode=ueben&qn=2)

<details>
<summary>Show solution</summary>

Salicylic acid works, but tastes very bitter and irritates the stomach. ASA is better tolerated by the stomach. ASA still has side effects.

</details>

### Task 3: Violet

A self-made product turns iron(III) chloride solution violet. What do you know now? [Load task](?mode=synthese&st=ass&pr=frisch&ms=2&cv=80&ask=0&rs=1&pt=1&_hide=1)

<details>
<summary>Show solution</summary>

The product still contains **salicylic acid**. Only it has a free phenolic OH group that turns violet with iron(III) chloride. The product must be purified. Pure ASA stays yellowish.

</details>

### Task 4: Reading the curve

One tablet of 500 mg, half-life 2 h. When is the peak reached? For how long is the concentration in the window (4 to 15 mg/L)? [Load task](?mode=kinetik&ds=500&nt=1&iv=6&hl=2&rt=0&ask=0&ex=1&_hide=1)

<details>
<summary>Show solution</summary>

The peak of about 8.05 mg/L is reached after **1.27 h**. The concentration rises above 4 mg/L after about 0.27 h and falls below it again after about 4.02 h: **3.7 h in the window**. The toxic limit is not reached.

</details>

### Task 5: Half-life

After one half-life half of the active substance is gone. How many percent are left after three half-lives? [Load task](?mode=kinetik&ds=500&nt=1&iv=6&hl=2&rt=0&ask=0&ex=1&_hide=1)

<details>
<summary>Show solution</summary>

$0.5^3 = 0.125$, so **12.5 %**. After 6 h (three half-lives of 2 h each) only an eighth is left. The mathematics behind it is shown in the simulation [Exponential growth and decay](../../../mathematik/funktionen/exponentielles-wachstum/).

</details>

### Task 6: Order

Put in order: approval, clinical trials, drug discovery, lab and animal tests. [Load task](?mode=ueben&qn=6)

<details>
<summary>Show solution</summary>

1. drug discovery, 2. lab and animal tests, 3. clinical trials (phase I to III), 4. approval. After that monitoring continues.

</details>

### Task 7: Theoretical mass (advanced level)

At most how many grams of ASA form from 3.0 g of salicylic acid? [Load task](?mode=synthese&st=ass&pr=frisch&ms=3&cv=100&lvl=vertieft&ask=0&rs=0&_hide=1)

<details>
<summary>Show solution</summary>

$n = 3.0\ \text{g} \div 138.12\ \text{g/mol} = 0.02172$ mol. One ASA forms per salicylic acid: $m = 0.02172\ \text{mol} \cdot 180.16\ \text{g/mol} \approx 3.91$ g.

</details>

### Task 8: Yield (advanced level)

From 2.00 g of salicylic acid you obtain 2.10 g of ASA. What is the yield? [Load task](?mode=synthese&st=ass&pr=frisch&ms=2&cv=100&lvl=vertieft&ask=0&rs=0&_hide=1)

<details>
<summary>Show solution</summary>

Theoretically it is 2.609 g. Yield $= 2.10\ \text{g} \div 2.609\ \text{g} = 0.805 = \mathbf{80.5\ \%}$.

</details>

### Task 9: Atom economy (advanced level)

Calculate the atom economy of the ASA synthesis. What percent of the mass of the starting materials does not end up in the product? [Load task](?mode=synthese&st=ass&lvl=vertieft&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

$180.16 \div 240.21 = 0.750$, so $\mathbf{75.0\ \%}$ (denominator: 138.12 + 102.09). The remaining **25.0 %** is the acetic acid.

</details>

### Task 10: Uncharged share (advanced level)

What percent of the ASA particles are uncharged in the small intestine (pH 6.5, pKₛ = 3.5)? What follows for uptake in the stomach? [Load task](?mode=wirkort&tw=aufnahme&si=darm&lvl=vertieft&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

$1 / (1 + 10^{3}) = 1 / 1001$, which is $\mathbf{0.10\ \%}$. In the stomach (pH 1.5) it is $1 / (1 + 10^{-2}) = 99.0\ \%$. Uncharged particles pass membranes more easily. In the model, uptake is therefore easiest in the stomach.

</details>

### Task 11: Accumulation (advanced level)

A drug has t½ = 2 h and is taken every 2 h. What is the accumulation factor? What does it mean? [Load task](?mode=kinetik&ds=500&nt=4&iv=2&hl=2&rt=0&lvl=vertieft&ask=0&ex=1&_hide=1)

<details>
<summary>Show solution</summary>

$k_e = \ln 2 / 2\ \text{h} = 0.3466\ \text{h}^{-1}$. $e^{-k_e \tau} = e^{-0.693} = 0.5$. Factor $= 1 / (1 - 0.5) = \mathbf{2.0}$. The values rise from dose to dose to about **twice** a single dose (slightly more, because uptake is still going on). With 500 mg the peak after 4 tablets is about 18 mg/L, above the toxic limit.

</details>

### Task 12: Double dose (advanced level)

Why does a double dose not work twice as long? [Load task](?mode=kinetik&ds=1000&nt=1&iv=6&hl=2&rt=0&ask=0&ex=1&_hide=1)

<details>
<summary>Show solution</summary>

Breakdown is **exponential**: after each half-life only half is left. Double the amount therefore needs only **one half-life longer** to fall to the same concentration again. The duration of action (above 4 mg/L) grows from 3.7 h to 5.9 h, but 1.1 h of it lies above the toxic limit: only 4.9 h are in the window. The peak, however, doubles to 16.1 mg/L and lies above the toxic limit.

</details>

## Curriculum links

Pharmaceuticals are an elective topic of the upper school (grades 11 to 13). Depending on the curriculum they include:

- pharmaceutical basics: origin of active substances, structural formula and functional groups, site and mode of action (enzyme inhibition)
- pharmacokinetics: uptake, distribution, breakdown, half-life, dosing and therapeutic window
- drug research: from discovery to approval, clinical trials
- synthesis of an active substance with yield and atom economy, purity test
- medicines based on aromatic compounds

## Ideas for teaching

- **Teacher demonstration:** Make ASA from salicylic acid and acetic anhydride, test for purity with iron(III) chloride. The simulation prepares or evaluates it (mass, yield). Nothing of it is taken.
- **Prediction:** Keep “Predict first” on. The class votes before the test and before taking.
- **Compare curves:** First 500 mg, then 1000 mg, then 500 mg every 2 h, finally 500 mg every 6 h. What changes, what does not?
- **Typical misconceptions:**
  - “A double dose works twice as well and twice as long.” – The peak doubles and passes the toxic limit; the duration of action grows only by about one half-life.
  - “If it does not work yet, I take the next tablet right away.” – With too short an interval the curve rises from dose to dose (accumulation) up to above the toxic limit.
  - “A natural product is always better tolerated.” – Salicylic acid from willow bark irritates the stomach; ASA was made for exactly that reason (but also has side effects).
  - “The active substance travels straight to where it hurts.” – It spreads with the blood through the whole body and works where the enzyme works.
  - “Old tablets are just a little weaker, otherwise the same.” – ASA decomposes with moisture into salicylic acid and acetic acid: vinegar smell, violet iron(III) chloride test.
- **Going further:** esterification as a reaction type (here only the acetylation), aromatic compounds, acid strength and pKₛ, proteins and enzymes, exponential decay in mathematics.

## See also

- [Esterification](../../organische-chemie/veresterung/): equilibrium and mechanism of ester formation; here only the acetylation of salicylic acid.
- [Benzene and resonance](../../organische-chemie/benzol-mesomerie/): the benzene ring in the structural formula.
- [Acid strength](../../saeuren-und-basen/saeurestaerke/): pKₛ and the share of uncharged acid particles.
- [Amino acids and proteins](../aminosaeuren-proteine/): enzymes and the lock-and-key picture.
- [Exponential growth and decay](../../../mathematik/funktionen/exponentielles-wachstum/): the mathematics of half-life.
