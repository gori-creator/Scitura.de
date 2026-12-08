---
description: Polymerization interactive – ethene, propene, vinyl chloride and styrene become plastics; chain segment, degree of polymerization, mechanism with fishhook arrows, chain growth as a particle picture and styrene turning solid in a water bath.
---

## What is it about?

Films, yoghurt pots, drain pipes and non-stick pans are made of **polymers**: huge chain molecules built from thousands of identical units. The units are called **monomers**. Many monomers have a **C=C double bond**; in **polymerization** this double bond opens and the monomers join to form a long chain:

$$
n\,\text{CH}_2{=}\text{CH}_2 \;\rightarrow\; \left[\,\text{–CH}_2\text{–CH}_2\text{–}\,\right]_n
$$

Each C=C double bond becomes a C–C single bond within the unit, plus a new C–C bond to the next unit. The polymer has **no double bonds** left, and **nothing is split off**: the mass of the polymer equals the mass of the monomers converted.

### Monomers and their plastics

| Monomer | Polymer | Abbreviation | Use |
|---|---|---|---|
| ethene, CH₂=CH₂ | polyethene | PE | films, bags, bottles |
| propene, CH₂=CH–CH₃ | polypropene | PP | lids, crates, fibres |
| vinyl chloride, CH₂=CHCl | polyvinyl chloride | PVC | pipes, window frames |
| styrene, CH₂=CH–C₆H₅ | polystyrene | PS | cups, foam |
| tetrafluoroethene, CF₂=CF₂ | polytetrafluoroethene | PTFE | non-stick coating, sealing tape |
| methyl methacrylate | polymethyl methacrylate | PMMA | acrylic glass |

The **chain segment** is drawn from a few units with open ends; the **repeat unit** is written in square brackets with the index $n$. Conversely, you find the monomer by cutting out two carbon atoms of the main chain and drawing a double bond between them.

### Degree of polymerization

The **degree of polymerization** $n$ says how many monomers a chain contains on average:

$$
n = \frac{M(\text{polymer})}{M(\text{monomer})}
\qquad\text{e.g. PE: } n = \frac{28\,000\,\tfrac{\text{g}}{\text{mol}}}{28.05\,\tfrac{\text{g}}{\text{mol}}} \approx 998
$$

The end groups (initiator fragments) do not matter for such long chains. Since the chains differ in length, $M$ and $n$ are always **averages**.

### Why the reaction releases heat

Mean bond enthalpies give an estimate. Per monomer one C=C bond is broken and two C–C bonds are formed:

$$
\Delta_r H \approx 612\,\tfrac{\text{kJ}}{\text{mol}} - 2 \cdot 348\,\tfrac{\text{kJ}}{\text{mol}} = -84\,\tfrac{\text{kJ}}{\text{mol}}
$$

Measured values are about −93 kJ/mol for ethene and −73 kJ/mol for styrene. Polymerization is **exothermic**; in industry the heat must be removed, otherwise the reaction runs away.

### Mechanism of free-radical polymerization

An **initiator** starts the reaction, e.g. dibenzoyl peroxide (simplified R–O–O–R). On warming it splits **homolytically**: each oxygen atom keeps one electron of the O–O bond. Two **radicals** with an unpaired electron form. Fishhook arrows show where **single** electrons move.

1. **Initiation:** R–O–O–R → 2 R–O• ; the radical attacks the double bond of a monomer: R–O• + CH₂=CH₂ → R–O–CH₂–CH₂•
2. **Propagation:** the chain end stays a radical and adds one monomer after another: R–(CH₂–CH₂)ₖ• + CH₂=CH₂ → R–(CH₂–CH₂)ₖ₊₁•
3. **Termination:** two radicals react with each other. In **recombination** two chain ends join to one molecule. In **disproportionation** one chain end takes an H atom from the other; two molecules form, one of them with a C=C double bond at its end.

The initiator is **not a catalyst**: it is used up, and its fragments sit on the chains as **end groups**.

### Chain length: a random distribution

Each chain grows until its radical end meets another radical. This happens at random, so a broad **distribution** of chain lengths results. With **more initiator** there are more radicals at the same time; they meet more often and the chains stop earlier. The reaction gets faster, the chains get **shorter**.

### Kinetics (advanced)

In the steady state, radicals form as fast as they disappear by termination. This gives

$$
R_p = k_p\,[\text{M}]\,\sqrt{\frac{f\,k_d\,[\text{I}]}{k_t}}
\qquad
\nu = \frac{k_p\,[\text{M}]}{2\,\sqrt{f\,k_d\,k_t\,[\text{I}]}}
$$

with the rate of propagation $R_p$ and the **kinetic chain length** $\nu$ (monomers per initiating radical). Four times the initiator concentration doubles the rate and halves the chain length. With termination by recombination, $\bar P_n = 2\nu$.

**Temperature** acts twice as well: the initiator decomposes much faster ($E_A \approx 127\,\tfrac{\text{kJ}}{\text{mol}}$), propagation only a little faster ($E_A \approx 33\,\tfrac{\text{kJ}}{\text{mol}}$). Warmer therefore means faster, but shorter chains.

### Tacticity (advanced)

With propene, vinyl chloride and styrene every second carbon atom of the chain carries a side group. In the stretched zig-zag chain it can always be on the same side (**isotactic**), alternate regularly (**syndiotactic**) or be placed at random (**atactic**). Isotactic polypropene is partly crystalline and rigid, atactic is soft and sticky. Radical polymerization mostly gives atactic polymer; isotactic PP is made with Ziegler–Natta catalysts.

## How to use

- **Monomer and polymer:** choose the monomer, the molar mass of the polymer and the length of the chain segment. Left: monomer, repeat unit and chain segment; right: plastic sample and a table with degree of polymerization, mass fraction and reaction enthalpy. At the advanced level the tacticity can be shown.
- **Mechanism:** "Next" first shows the fishhook arrows, then the product. Tap the steps on the right. Advanced: termination by recombination or disproportionation.
- **Chain growth:** choose the amount of initiator; "Start" runs the simulation, the "time step" slider jumps to any moment. Right: histogram of the chain lengths with the mean.
- **Experiment:** choose the water bath temperature, the amount of initiator and a comparison B. "Start" runs 8 hours in time-lapse. The steel ball sinks more and more slowly until the sample is solid.
- **Basic** shows fewer numbers; **advanced** shows all calculations. **Practice:** 12 tasks, the first six basic, the others advanced.

## Model limits

- Structural formulas are drawn flat; bond angles and 3D shape are simplified. Benzoyloxy radicals are written as R–O•; in reality some of them lose CO₂.
- The particle picture is a random model with a few hundred particles and fixed probabilities for decomposition, addition and termination; real chains are much longer.
- Kinetics: rounded textbook values for styrene and dibenzoyl peroxide ($k_p$, $k_t$, half-lives 10 h at 73 °C and 1 h at 92 °C, $f = 0.6$). The model uses the steady state of radicals and a decomposing initiator, without heat release and **without the gel effect**: in real bulk polymerization termination slows down at high conversion and the reaction even speeds up.
- The falling-ball test shows the viscosity only qualitatively (a model formula from conversion and chain length).
- Measured reaction enthalpies are rounded literature values.

## Try it

1. Ethene becomes polyethene: where has the double bond gone? [Load example](?mode=monomer&mon=ethen&Mp=28000&seg=4&tak=aus)
2. PVC: what is the mass fraction of chlorine? [Load example](?mode=monomer&mon=vinylchlorid&Mp=62500&seg=4&tak=aus)
3. Mechanism: follow the fishhook arrows during initiation. [Load example](?mode=mech&mon=ethen&st=2&term=rek)
4. Termination with styrene: compare recombination and disproportionation. [Load example](?mode=mech&lvl=vertieft&mon=styrol&st=5&term=disp)
5. Little and a lot of initiator in the particle picture: how do the number and length of the chains change? [Load example](?mode=kette&ini=wenig&kt=400)
6. Experiment: after what time is the styrene solid? [Load example](?mode=versuch&Tv=90&w=1&cmpw=0&vt=8)

## Tasks

### Task 1: From monomer to chain segment

Draw the chain segment of three units of polyvinyl chloride and the repeat unit. What has become of the double bond? [Load task](?mode=monomer&lvl=einfach&mon=vinylchlorid&Mp=62500&seg=3&tak=aus)

<details>
<summary>Show solution</summary>

–CH₂–CHCl–CH₂–CHCl–CH₂–CHCl–, repeat unit [–CH₂–CHCl–]ₙ. Each C=C double bond has become a single bond, plus a new C–C bond to the neighbouring unit. [Show in simulation](?mode=monomer&lvl=vertieft&mon=vinylchlorid&Mp=62500&seg=3&tak=aus&nums=1)

</details>

### Task 2: Degree of polymerization

A polystyrene yoghurt pot has a mean molar mass of 100,000 g/mol. Calculate the degree of polymerization. [Load task](?mode=monomer&lvl=vertieft&mon=styrol&Mp=100000&seg=3&tak=aus&nums=0)

<details>
<summary>Show solution</summary>

$M(\text{C}_8\text{H}_8) = 104.15\,\tfrac{\text{g}}{\text{mol}}$; $n = 100\,000 / 104.15 \approx 960$. A chain contains about 960 styrene units on average. [Show in simulation](?mode=monomer&lvl=vertieft&mon=styrol&Mp=100000&seg=3&tak=aus&nums=1)

</details>

### Task 3: No by-product

10 g of styrene are polymerized completely. How much polystyrene forms? How is this different from making a polyester? [Load task](?mode=versuch&lvl=einfach&Tv=90&w=1&cmpw=0&vt=8)

<details>
<summary>Show solution</summary>

10 g – polymerization gives no by-product, all atoms of the monomers end up in the polymer. In polycondensation to a polyester one water molecule is split off per link, so the polymer has less mass than the monomers. [Show in simulation](?mode=monomer&mon=styrol&Mp=100000&seg=4&tak=aus)

</details>

### Task 4: Mechanism with fishhook arrows

Write initiation, one propagation step and termination by recombination for ethene with the initiator R–O–O–R. How many fishhook arrows does initiation need? [Load task](?mode=mech&mon=ethen&st=1&term=rek)

<details>
<summary>Show solution</summary>

Decomposition: R–O–O–R → 2 R–O• (two fishhook arrows out of the O–O bond). Initiation: R–O• + CH₂=CH₂ → R–O–CH₂–CH₂• (three fishhook arrows: one electron each from the radical and from the π bond form the new bond, the third moves to the outer C atom). Propagation works the same way. Recombination: two chain ends each give one electron to a new C–C bond. [Show in simulation](?mode=mech&mon=ethen&st=2&term=rek)

</details>

### Task 5: More initiator, longer chains?

A student says: "With more initiator the chains get longer because more are started." Check in the particle picture. [Load task](?mode=kette&ini=wenig&kt=400)

<details>
<summary>Show solution</summary>

Wrong. With little initiator (3 molecules) a few long chains form (about 72 units on average), with a lot of initiator (30 molecules) many short ones (about 15). More radicals mean more terminations. [Show in simulation](?mode=kette&ini=viel&kt=400)

</details>

### Task 6: Reaction enthalpy

Use mean bond enthalpies (C=C: 612 kJ/mol, C–C: 348 kJ/mol) to estimate the heat released when 1 kg of ethene polymerizes. [Load task](?mode=monomer&lvl=vertieft&mon=ethen&Mp=28000&seg=4&tak=aus&nums=0)

<details>
<summary>Show solution</summary>

Per mole: $612 - 2 \cdot 348 = -84\,\tfrac{\text{kJ}}{\text{mol}}$. $n = 1000\,\text{g} / 28.05\,\tfrac{\text{g}}{\text{mol}} = 35.7\,\text{mol}$; $Q \approx 35.7 \cdot 84\,\text{kJ} \approx 3.0\,\text{MJ}$ is released. With the measured value (−93 kJ/mol) it is about 3.3 MJ. [Show in simulation](?mode=monomer&lvl=vertieft&mon=ethen&Mp=28000&seg=4&tak=aus&nums=1)

</details>

### Task 7: Amount of initiator and chain length (advanced)

In the experiment at 80 °C, 1 % and 4 % initiator are compared. By what factor do the initial rate and the mean degree of polymerization change? Read off the conversion after 1 h. [Load task](?mode=versuch&lvl=vertieft&Tv=80&w=1&cmpw=4&vt=1&nums=0)

<details>
<summary>Show solution</summary>

$R_p \propto \sqrt{[\text{I}]}$: factor $\sqrt 4 = 2$; $\nu \propto 1/\sqrt{[\text{I}]}$: factor ½. In the model $\bar P_n \approx 676$ at 1 % and $\approx 338$ at 4 %. Conversion after 1 h: about 24 % and 43 %. [Show in simulation](?mode=versuch&lvl=vertieft&Tv=80&w=4&cmpw=1&vt=1&nums=1)

</details>

### Task 8: Kinetic chain length (advanced)

At 90 °C and 1 % initiator, $\nu \approx 243$. Calculate the mean degree of polymerization and the mean molar mass if the chains terminate by recombination. [Load task](?mode=versuch&lvl=vertieft&Tv=90&w=1&cmpw=0&vt=0&nums=0)

<details>
<summary>Show solution</summary>

Recombination joins two chains: $\bar P_n = 2\nu \approx 486$; $\bar M_n \approx 486 \cdot 104.15\,\tfrac{\text{g}}{\text{mol}} \approx 5.1 \cdot 10^4\,\tfrac{\text{g}}{\text{mol}}$. [Show in simulation](?mode=versuch&lvl=vertieft&Tv=90&w=1&cmpw=0&vt=0&nums=1)

</details>

### Task 9: Polymerizing warmer (advanced)

Compare 90 °C and 100 °C at 1 % initiator: conversion after 1 h, highest possible conversion and degree of polymerization. Explain why the conversion at 100 °C stays below 100 %. [Load task](?mode=versuch&lvl=vertieft&Tv=90&w=1&cmpw=0&vt=1&nums=0)

<details>
<summary>Show solution</summary>

90 °C: 45 % after 1 h, at most 92 %, $\bar P_n \approx 486$. 100 °C: 65 % after 1 h, at most 84 %, $\bar P_n \approx 356$. At 100 °C the initiator decomposes so fast (half-life about 0.4 h) that it is used up before all the styrene has reacted ("dead end"). [Show in simulation](?mode=versuch&lvl=vertieft&Tv=100&w=1&cmpw=0&vt=8&nums=1)

</details>

### Task 10: Tacticity (advanced)

Use the chain segment to explain why isotactic polypropene is more rigid than atactic polypropene. [Load task](?mode=monomer&lvl=vertieft&mon=propen&Mp=42000&seg=4&tak=iso)

<details>
<summary>Show solution</summary>

In isotactic PP all CH₃ groups are on one side; the chains are regular and can pack closely (partly crystalline). In atactic PP the CH₃ groups are placed at random, the chains hardly order: a soft, sticky material. [Show in simulation](?mode=monomer&lvl=vertieft&mon=propen&Mp=42000&seg=4&tak=ata)

</details>

More tasks with changing numbers: [Practice](?mode=ueben&qn=1)

## Curriculum

Plastics and how they are made appear in many curricula around year 10 and are deepened in upper secondary (organic chemistry, plastics/macromolecules). Depending on the curriculum this includes:

- monomer, polymer, macromolecule; chain segment and repeat unit
- polymerization as a reaction of monomers with a C=C double bond; examples PE, PP, PVC, PS
- mechanism of free-radical polymerization: initiation, propagation, termination
- degree of polymerization and mean molar mass
- comparison with polycondensation and polyaddition; structure and properties of plastics

## Ideas for teaching

- **Real experiment and simulation together:** polymerization of styrene with dibenzoyl peroxide in a test tube in a water bath, with a falling-ball test – only as a teacher demonstration in a fume cupboard, with a risk assessment following your school's current rules (styrene is harmful, dibenzoyl peroxide is an oxidiser). The simulation shows the same observations without hazardous substances.
- **Model building:** build ethene molecules with a molecular model kit and join them into a chain; the double bond has to be opened.
- **Prediction:** before starting the particle picture, ask whether a lot of initiator gives longer or shorter chains.
- **Common misconceptions:**
  - "The double bonds remain in the polymer." – The chain segment has only single bonds.
  - "The initiator is a catalyst." – It is used up and sits on the chains as an end group.
  - "All chains are equally long." – The histogram shows a broad distribution; $n$ is an average.
  - "More initiator gives longer chains." – The opposite: more terminations, shorter chains.
  - "Polymerization splits off water." – That is polycondensation, not polymerization.
  - "You have to keep heating." – The reaction is exothermic; the water bath only starts the decomposition of the initiator.
- **Further topics:** polycondensation and polyaddition, thermoplastics, thermosets and elastomers, recycling of plastics.
