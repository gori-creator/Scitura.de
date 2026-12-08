---
description: Condensation polymerization and polyaddition, interactive – PET, polyamide, polylactic acid and polyurethane from monomers with two functional groups, step growth with the Carothers equation, equilibrium with water removal and the nylon rope trick.
---

## What is it about?

Drink bottles made of PET, tights and ropes made of nylon, mattresses made of polyurethane foam: these plastics also consist of long chains. Their building blocks, however, have **no C=C double bond**. Instead, every monomer carries **two functional groups**, for example two carboxyl groups or two hydroxyl groups. Two matching groups react with each other, and because a second group is left on every monomer, the chain can keep growing at both ends.

In a **condensation polymerization** (polycondensation), a small molecule is split off with every linkage, usually **water**:

$$
n\,\text{HOOC–R–COOH} + n\,\text{HO–R'–OH} \;\rightarrow\; \left[\,\text{–CO–R–CO–O–R'–O–}\,\right]_n + 2n\,\text{H}_2\text{O}
$$

In a **polyaddition** nothing is split off; only a hydrogen atom moves from one group to the other.

### Functional groups and linkages

| Group 1 | Group 2 | Linkage | By-product | Example |
|---|---|---|---|---|
| carboxyl group –COOH | hydroxyl group –OH | ester group –CO–O– | water | PET, polylactic acid |
| carboxyl group –COOH | amino group –NH₂ | amide group –CO–NH– | water | polyamide 6,6, polyamide 6 |
| isocyanate group –N=C=O | hydroxyl group –OH | urethane group –NH–CO–O– | none | polyurethane |

The amide group is the same bond as the **peptide bond** in proteins; polyamides are "artificial proteins".

### Monomers and their plastics

| Plastic | Monomers | Repeat unit | Use |
|---|---|---|---|
| PET (polyester) | terephthalic acid + ethane-1,2-diol | –CO–C₆H₄–CO–O–CH₂–CH₂–O– | bottles, fibres |
| Polyamide 6,6 | adipic acid + hexane-1,6-diamine | –CO–(CH₂)₄–CO–NH–(CH₂)₆–NH– | ropes, stockings, gears |
| Polyamide 6 | 6-aminohexanoic acid (from caprolactam) | –NH–(CH₂)₅–CO– | fibres |
| PLA (polylactic acid) | lactic acid | –O–CH(CH₃)–CO– | compostable cups |
| Polyurethane | hexamethylene diisocyanate + butane-1,4-diol | –CO–NH–(CH₂)₆–NH–CO–O–(CH₂)₄–O– | foam, coatings |

Polyamide 6 and PLA are made from **one** monomer that carries both groups (A–B type). For PET, polyamide 6,6 and polyurethane, two different monomers with two identical groups each react (A–A and B–B). The repeat unit then contains one building block of each.

### Mass balance

The atoms of the monomers end up either in the polymer or in the by-product. For PET:

$$
\underbrace{166.13}_{\text{C}_8\text{H}_6\text{O}_4} + \underbrace{62.07}_{\text{C}_2\text{H}_6\text{O}_2} - \underbrace{2 \cdot 18.02}_{2\,\text{H}_2\text{O}} = 192.17\,\tfrac{\text{g}}{\text{mol}} = M(\text{C}_{10}\text{H}_8\text{O}_4)
$$

In a polyaddition the last term is missing: for the polyurethane $168.20 + 90.12 = 258.32\,\tfrac{\text{g}}{\text{mol}}$, so the polymer has exactly the mass of the monomers.

The molar mass of the polymer gives the **number of repeat units**, e.g. for polyamide 6,6 with 20,000 g/mol: $20\,000 / 226.32 \approx 88$. The **degree of polymerization** $\bar X_n$ counts the monomer building blocks; for A–A/B–B polymers it is twice as large (≈ 177).

### Step growth (advanced level)

In addition polymerization each chain grows to thousands of units in a fraction of a second. In condensation polymerization, by contrast, **every molecule can react with every other one**: first dimers, trimers and short pieces form, which gradually join into longer ones. If $p$ is the fraction of functional groups that have already reacted (conversion), then for exactly equal amounts the **Carothers equation** holds:

$$
\bar X_n = \frac{1}{1 - p}
\qquad p = 0.5 \Rightarrow \bar X_n = 2,\quad p = 0.95 \Rightarrow 20,\quad p = 0.99 \Rightarrow 100
$$

For useful plastics ($\bar X_n \gtrsim 100$) the conversion must therefore be above 99 %. If one monomer is in **excess** (amount ratio $r < 1$), in the end all chain ends carry the same group and nothing more can happen:

$$
\bar X_n = \frac{1 + r}{1 + r - 2rp} \quad\xrightarrow{p \to 1}\quad \frac{1 + r}{1 - r}
\qquad r = 0.9 \Rightarrow \bar X_n \le 19
$$

A substance with only **one** functional group has the same effect: it caps a chain end. This is why the monomers have to be very pure and used in an exact 1 : 1 ratio. For polyamide 6,6 this is achieved by first making the salt of acid and amine ("nylon salt").

### Equilibrium: the water must go (advanced level)

Esterification is reversible; water can split the ester bond again. With the equilibrium constant $K \approx 4$, in a closed flask

$$
\frac{p^2}{(1-p)^2} = K \;\Rightarrow\; p = \tfrac{2}{3},\quad \bar X_n = 3
$$

If only the fraction $w$ of the water formed stays in the mixture, $p/(1-p) = \sqrt{K/w}$ and

$$
\bar X_n = 1 + \sqrt{\frac{K}{w}}
\qquad w = 0.01 \Rightarrow \bar X_n = 21,\quad w = 0.0001 \Rightarrow \bar X_n = 201
$$

Industry therefore works at high temperature under **vacuum** (Le Chatelier's principle). Polyamides have a more favourable equilibrium ($K \approx 300$) and need less strict conditions.

### Nylon rope trick

Instead of adipic acid, the more reactive **adipoyl dichloride** is used. It is dissolved in heptane and floats as the upper layer on an aqueous solution of hexane-1,6-diamine. The two substances only meet at the **interface**; a film of polyamide 6,6 forms there at once. If it is pulled out with tweezers and wound onto a glass rod, the interface becomes free and new nylon grows.

$$
\text{C}_6\text{H}_8\text{Cl}_2\text{O}_2 + \text{C}_6\text{H}_{16}\text{N}_2 \;\rightarrow\; \text{C}_{12}\text{H}_{22}\text{N}_2\text{O}_2 + 2\,\text{HCl}
$$

Here the by-product is **hydrogen chloride**. Sodium hydroxide in the water phase binds it; without sodium hydroxide, HCl reacts with the amine to form an ammonium salt that can no longer be linked. 0.50 g of adipoyl dichloride ($M = 183.03\,\tfrac{\text{g}}{\text{mol}}$, i.e. 2.73 mmol) give at most $2.73\,\text{mmol} \cdot 226.32\,\tfrac{\text{g}}{\text{mol}} \approx 0.62\,\text{g}$ of nylon.

## How to use

- **Building blocks and linkage:** choose a plastic; "Link" shows how the marked groups react: dashed bonds are broken, the new bond is coloured and the water split off appears below the linkage. Below is the repeat unit in square brackets, on the right an object made of the plastic and the mass balance. At the advanced level the molar mass of the polymer can be set.
- **Step growth:** "Start" links 100 A–A monomers and 100 B–B monomers in time-lapse; the "Time step" slider jumps to any moment. On the right are the Carothers curve with the current point and the histogram of molecule sizes. At the advanced level an excess can be set.
- **Equilibrium:** choose polyester or polyamide and set how much of the water formed stays in the flask. The flask, water trap and viscosity of the melt change with it; on the right is the curve of $\bar X_n$ against the remaining water.
- **Experiment:** amount of adipoyl dichloride, sodium hydroxide and pulling on or off; "Start" runs 3 minutes in time-lapse. On the right is the mass of nylon wound up.
- **Basic** shows fewer numbers; **advanced** shows all calculations. **Practice:** 12 tasks, the first six at the basic level, the others at the advanced level.

## Model limits

- All functional groups react equally fast (Flory's assumption), independent of chain length; ring formation and side reactions are missing.
- The particle picture is a random model with 200 monomers; the distribution of molecule sizes only approximates the Flory distribution. The time axis is stretched so that conversion reaches 99 % at the end.
- The equilibrium constants $K = 4$ (polyester) and $K = 300$ (polyamide) are rounded guide values.
- Nylon rope trick: the growth of the thread is a simple model with a time constant of 45 s; the lower yield without sodium hydroxide is simplified as half the yield.
- Structural formulas are drawn flat, the benzene ring as a hexagon with a circle.

## Try it

1. PET: which groups react, and what is split off? [Load example](?mode=bausteine&pol=pet&Mp=25000)
2. Polyurethane: where does the H atom of the OH group go? [Load example](?mode=bausteine&pol=pu&Mp=40000)
3. Step growth: how long are the molecules at 90 % conversion? [Load example](?mode=stufen&r=1&st=100)
4. Excess: how long do the chains get with 10 % too little of one monomer? [Load example](?mode=stufen&lvl=vertieft&r=0.9&st=300&nums=1)
5. Equilibrium: compare the closed flask with high vacuum. [Load example](?mode=gleichgewicht&sys=ester&rw=1)
6. Nylon rope trick with and without sodium hydroxide. [Load example](?mode=versuch&mg=0.5&naoh=1&pull=1&vt=180)

## Tasks

### Task 1: Mass balance of PET

Calculate the molar mass of the repeat unit of PET from the monomers. How much water forms when 1 mol of terephthalic acid reacts completely? [Load task](?mode=bausteine&lvl=vertieft&pol=pet&Mp=25000&nums=0)

<details>
<summary>Show solution</summary>

$166.13 + 62.07 - 2 \cdot 18.02 = 192.17\,\tfrac{\text{g}}{\text{mol}}$. Each terephthalic acid forms two linkages, so 2 mol of water (36.03 g). [Show in the simulation](?mode=bausteine&lvl=vertieft&pol=pet&Mp=25000&nums=1)

</details>

### Task 2: Polyamide or polyester?

Assign: which linkage is found in polyamide 6,6, PLA and polyurethane, and which by-product forms in each case? [Load task](?mode=bausteine&lvl=einfach&pol=pa66&Mp=20000)

<details>
<summary>Show solution</summary>

Polyamide 6,6: amide group –CO–NH–, water. PLA: ester group –CO–O–, water. Polyurethane: urethane group –NH–CO–O–, no by-product (polyaddition). [Show in the simulation](?mode=bausteine&lvl=einfach&pol=pu&Mp=40000)

</details>

### Task 3: Counting repeat units

A polyamide 6,6 thread has an average molar mass of 20,000 g/mol. How many repeat units and how many monomer building blocks does a chain contain on average? [Load task](?mode=bausteine&lvl=vertieft&pol=pa66&Mp=20000&nums=0)

<details>
<summary>Show solution</summary>

$20\,000 / 226.32 \approx 88$ repeat units; each contains one adipic acid and one diamine building block, so about 177 monomer building blocks. [Show in the simulation](?mode=bausteine&lvl=vertieft&pol=pa66&Mp=20000&nums=1)

</details>

### Task 4: Short pieces first

A student says: "In condensation polymerization long chains form at once, just as in addition polymerization." Check in the particle picture at time step 100 and 300. [Load task](?mode=stufen&lvl=einfach&st=100)

<details>
<summary>Show solution</summary>

Wrong. At time step 100 almost 90 % of the groups have reacted, but the molecules consist of only about 10 building blocks on average. Only at the end (99 %) are there two long chains with 200 building blocks together. [Show in the simulation](?mode=stufen&lvl=vertieft&r=1&st=300&nums=1)

</details>

### Task 5: Nylon rope trick

Calculate the maximum mass of nylon from 0.50 g of adipoyl dichloride and how much HCl is released. Why is sodium hydroxide added? [Load task](?mode=versuch&lvl=vertieft&mg=0.5&naoh=1&pull=1&vt=0&nums=0)

<details>
<summary>Show solution</summary>

$n = 0.50\,\text{g} / 183.03\,\tfrac{\text{g}}{\text{mol}} = 2.73\,\text{mmol}$; $m = 2.73\,\text{mmol} \cdot 226.32\,\tfrac{\text{g}}{\text{mol}} \approx 0.62\,\text{g}$; plus 5.46 mmol HCl. Sodium hydroxide neutralizes the HCl; otherwise it forms an ammonium salt with the amine, and less amine is available for the chain. [Show in the simulation](?mode=versuch&lvl=vertieft&mg=0.5&naoh=0&pull=1&vt=180&nums=1)

</details>

### Task 6: Carothers equation (advanced level)

How high must the conversion be to reach $\bar X_n = 200$? What does this mean for the purity of the monomers? [Load task](?mode=stufen&lvl=vertieft&r=1&st=300&nums=0)

<details>
<summary>Show solution</summary>

$p = 1 - 1/\bar X_n = 1 - 1/200 = 0.995$, i.e. 99.5 %. Even 1 % of an impurity with only one functional group, or a small excess, prevents such high values. [Show in the simulation](?mode=stufen&lvl=vertieft&r=1&st=300&nums=1)

</details>

### Task 7: Excess (advanced level)

Calculate $\bar X_n$ at complete conversion for $r = 0.95$ and $r = 0.9$. Compare with the particle picture. [Load task](?mode=stufen&lvl=vertieft&r=0.95&st=300&nums=0)

<details>
<summary>Show solution</summary>

$r = 0.95$: $1.95/0.05 = 39$; $r = 0.9$: $1.9/0.1 = 19$. In the particle picture the conversion at the end is 98.9 %, so the values are lower (about 28 and 16). [Show in the simulation](?mode=stufen&lvl=vertieft&r=0.9&st=300&nums=1)

</details>

### Task 8: Removing water (advanced level)

Calculate $\bar X_n$ for a polyester ($K = 4$) in a closed flask and when only 1 % of the water is left in the flask. How much water may remain at most for $\bar X_n = 100$? [Load task](?mode=gleichgewicht&lvl=vertieft&sys=ester&rw=1&nums=0)

<details>
<summary>Show solution</summary>

Closed: $\sqrt{4} = 2 = p/(1-p)$, $p = 2/3$, $\bar X_n = 3$. With $w = 0.01$: $1 + \sqrt{400} = 21$. For $\bar X_n = 100$: $w = K/99^2 \approx 4 \cdot 10^{-4}$, i.e. at most 0.04 % of the water. [Show in the simulation](?mode=gleichgewicht&lvl=vertieft&sys=ester&rw=0.01&nums=1)

</details>

More tasks with changing numbers: [Practice](?mode=ueben&qn=1)

## Curriculum

In most German states condensation polymerization and polyaddition belong to upper secondary school (plastics, macromolecules, organic chemistry), sometimes already to grade 10. Depending on the curriculum this includes:

- monomers with two functional groups; ester, amide and urethane groups
- condensation polymerization (polyesters, polyamides) and polyaddition (polyurethanes) compared with addition polymerization
- chain segment, repeat unit, reaction equation with by-product
- the nylon rope trick as a school experiment
- (advanced level) step growth, influence of conversion and amount ratio, equilibrium and Le Chatelier's principle

## Ideas for teaching

- **Real experiment and simulation together:** nylon rope trick as a teacher demonstration in the fume hood, with a risk assessment according to the school's current rules (adipoyl dichloride is corrosive, hexane-1,6-diamine corrosive, heptane highly flammable). The simulation adds the interface as a particle picture and the role of sodium hydroxide.
- **Model building:** paper clips with two ends as bifunctional monomers: first many short pieces form, long chains only at the very end. A clip with only one end stops the chain.
- **Prediction:** before starting the particle picture, let students estimate how long the molecules are on average at 90 % conversion.
- **Typical misconceptions:**
  - "Condensation polymerization is the same as addition polymerization." – No double bond, but two functional groups; water is split off.
  - "Long chains form at once." – At 90 % conversion $\bar X_n$ is only 10.
  - "More of one monomer gives longer chains." – An excess limits the chain length.
  - "A substance with only one group does no harm." – It caps a chain end.
  - "Polyaddition also produces water." – Only an H atom moves; the mass balance works without a by-product.
  - "The reaction goes to completion by itself." – In a closed flask the polyester stays at $\bar X_n = 3$.
- **Further topics:** addition polymerization, properties and recycling of plastics, peptide bond in proteins.
