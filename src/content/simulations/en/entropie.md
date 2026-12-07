---
description: "Entropy made visible: spreading particles and energy, counting the ways (S = k · ln W), S(T) of water, standard entropies, entropy of reaction, the second law with system and surroundings, practice tasks."
---

## What is it about?

Many processes run by themselves in one direction only: a perfume spreads through a room, hot tea cools down, table salt dissolves in water. The reverse never happens on its own. Why? Energy alone does not explain it – when a gas spreads out its energy does not change at all, and some processes run by themselves even though they take in heat (a cold pack). The quantity that sets the direction is called **entropy** S.

### Entropy means counting the ways

A state seen from outside (for example “12 of 20 particles are on the left”) can be realised in many ways on the small scale: which 12 particles are they? Each of these ways is called a **microstate**. Their number W for n of N particles on the left is

$$W = \frac{N!}{n! \cdot (N-n)!}$$

All microstates are equally likely. That is why we almost always observe the state with the most ways – for particles in two equal chambers this is the even spread. Ludwig Boltzmann defined entropy as:

$$S = k \cdot \ln W \qquad k = 1.381 \cdot 10^{-23}\ \text{J/K}$$

Example: 4 particles, 2 of them on the left. W = 4! / (2! · 2!) = 6, so S = k · ln 6 = 2.47 · 10⁻²³ J/K. All 4 on the left: W = 1, S = 0.

**Why don’t the particles go back?** They could – nothing forbids it. But the probability that all N particles are on the left at the same time is (½)ᴺ. For 20 particles that is about one in a million; for 1 mol (6 · 10²³ particles) it is so small that it never happens in the lifetime of the universe. For 1 mol of gas spreading into twice the volume, ΔS = R · ln 2 = 5.76 J/(mol·K).

### Spreading energy: why heat flows from hot to cold

Not only particles but also **energy** can be spread in many ways. In the Einstein solid model a body consists of many oscillators (vibrating atoms), each of which can take up whole quanta of energy. For q quanta on N oscillators there are

$$\Omega(N, q) = \frac{(q + N - 1)!}{q! \cdot (N-1)!}$$

ways. If two bodies A and B touch, W = Ω_A · Ω_B. This product is largest when every oscillator in A and B has about the same energy – that is, at the same temperature. If A starts hot and B cold, the quanta wander back and forth at random and the energy spreads into B until the temperatures are equal. Heat flows by itself from the hot to the cold body because the number of ways grows.

Nothing becomes “messier” here: the two bodies look the same before and after. The picture “entropy is disorder” is therefore only a rough rule of thumb. Better: **entropy measures in how many ways particles and energy can be spread.**

### Entropy and temperature

When a substance is warmed it takes up heat, and its particles can spread the energy in more ways. For a small amount of heat ΔS = Q / T; for warming at constant heat capacity C:

$$\Delta S = n \cdot C \cdot \ln\frac{T_2}{T_1}$$

On **melting** and **boiling** the substance takes up heat without getting warmer. The entropy jumps by ΔS = ΔH / T: for water by 22.0 J/(mol·K) at the melting point and by 108.9 J/(mol·K) at the boiling point. The jump on boiling is much larger because a gas has very much more room.

According to the **third law** a perfect crystal at 0 K would have zero entropy. That is why – unlike enthalpy – **absolute** entropies can be given. Ice has a small residual entropy at 0 K (3.4 J/(mol·K)) because the hydrogen bonds in the crystal can point in different ways.

### Standard entropies

The standard entropy S° (25 °C, 1 bar) is found in tables. Rules of thumb:

| Rule | Example (S° in J/(mol·K)) |
|---|---|
| gas ≫ liquid > solid | H₂O(g) 188.8 · H₂O(l) 70.0 · C(s) 5.7 |
| larger molecules have more | CH₄ 186.3 · C₂H₆ 229.2 · C₃H₈ 270.3 |
| hard solids made of light atoms have little | graphite 5.7 · sodium 51.3 |
| more particles count for more than larger particles | 2 NO₂ 480.2 · N₂O₄ 304.4 |
| water of crystallisation raises S° | CuSO₄ 109.2 · CuSO₄ · 5 H₂O 300.4 |

Unlike the enthalpy of formation, S° is **not** zero for elements either. Dissolved ions are referred to H⁺(aq) = 0; small, highly charged ions such as Mg²⁺ therefore have negative values (they hold many water molecules tightly around them).

### Entropy of reaction

$$\Delta_r S^\circ = \sum S^\circ(\text{products}) - \sum S^\circ(\text{reactants})$$

Example ammonia synthesis N₂ + 3 H₂ → 2 NH₃:
ΔrS° = 2 · 192.8 − (191.6 + 3 · 130.7) = −198.1 J/(mol·K).

The sign can usually be predicted: **if more gas particles form, ΔS > 0; if gas particles disappear, ΔS < 0.** If the number of gas particles stays the same, solids, liquids and solutions decide; then ΔS is usually small.

### The second law: system and surroundings

A process runs by itself if the **total entropy** of system and surroundings increases:

$$\Delta S_\text{total} = \Delta S_\text{system} + \Delta S_\text{surroundings} > 0$$

The surroundings (vessel, air) take up the heat of reaction. At temperature T

$$\Delta S_\text{surroundings} = -\frac{\Delta_r H}{T}$$

An exothermic reaction (ΔH < 0) therefore raises the entropy of the surroundings. This explains three observations:

- **Water freezes below 0 °C** although its entropy falls (−22.0 J/(mol·K)): the heat released raises the entropy of the surroundings by more. At 263 K: +22.8 − 22.0 = +0.8 J/(mol·K).
- **Ammonium nitrate dissolves endothermically** (cold pack): ΔS(surroundings) = −86.2 J/(mol·K), but ΔS(system) = +108.7 J/(mol·K). Together +22.5 → spontaneous.
- **Lime is only burnt above about 1119 K**: at low temperature −ΔH/T weighs more than ΔS(system). The limiting temperature is T = ΔH / ΔS.

| ΔH | ΔS(system) | spontaneous … |
|---|---|---|
| < 0 | > 0 | at any temperature |
| > 0 | < 0 | never |
| < 0 | < 0 | below T = ΔH/ΔS |
| > 0 | > 0 | above T = ΔH/ΔS |

Multiplying ΔS(total) by −T gives the **Gibbs free energy**: ΔG = ΔH − T · ΔS = −T · ΔS(total). So ΔG < 0 means the same as ΔS(total) > 0 – more on this in the simulation on Gibbs free energy.

### Limits of the model

- ΔH and ΔS are taken as independent of temperature. That is why water boils at 370 K instead of 373 K in the model.
- Standard conditions (1 bar, 1 mol/L); in real mixtures S and ΔS change with pressure and concentration.
- The particles in the box do not collide (ideal gas); only “left or right” is counted.
- In the Einstein solid all oscillators are equal and the quanta are the same size. Real solids are more complicated; the result (heat flows to the colder body) stays the same.
- Ice: heat capacity simplified as proportional to T; the residual entropy is a measured value.
- “Spontaneous” says nothing about speed: oxyhydrogen hardly reacts at room temperature without ignition.

## Try it

- [A gas spreads out](?mode=teilchen&n=20&open=1): Watch the number on the left over time. How often are all particles on the left?
- [Four particles](?mode=teilchen&n=4&open=1): Here “all on the left” is quite possible. How often does it happen?
- [Sixty particles](?mode=teilchen&n=60&open=1): How narrow does the distribution get?
- [Partition closed](?mode=teilchen&n=20&open=0): Start again. Then open the partition.
- [Heat flows](?mode=energie&na=20&nb=40&q=60): All quanta start in A. Where do they go, and where does q(A) end up?
- [Small bodies](?mode=energie&na=4&nb=4&q=8): With few oscillators the energy sometimes goes back.
- [Ice, water, steam](?mode=temperatur&tk=298): Move the temperature past 273 K and 373 K.
- [Trouton’s rule](?mode=temperatur&tr=1): Why do water and ethanol lie above the others?
- [Gases have a lot of entropy](?mode=tabelle&grp=state&gs=1): Guess the order, then reveal.
- [Ions in water](?mode=tabelle&grp=ions): Why does Al³⁺ have such a negative standard entropy?
- [Ammonia synthesis](?mode=reaktion&rx=nh3&gs=1): Does the entropy rise or fall?
- [Respiration of glucose](?mode=reaktion&rx=glucose): The same number of gas particles – and yet ΔS > 0.
- [Cold pack](?mode=gesamt&pr=nh4no3&t=298): Endothermic and spontaneous.
- [Water freezes](?mode=gesamt&pr=freeze&t=263): Move the temperature past 273 K.
- [Lime burning](?mode=gesamt&pr=caco3&t=1200): From which temperature does it work?
- [Practice](?mode=ueben&qn=1): Twelve kinds of task, six at basic and six at advanced level.

## Tasks

**1. Counting the ways.** Six gas particles spread over two chambers of equal size. Calculate W for 3 particles on the left and for 6 particles on the left. Which distribution is more likely, and by what factor? [Load task](?mode=teilchen&n=6&open=1&_hide=1)

<details><summary>Show solution</summary>

W(3 left) = 6! / (3! · 3!) = 20, W(6 left) = 1. The even spread is 20 times as likely. There are 2⁶ = 64 microstates in total, so p(all left) = 1/64 ≈ 1.6 %.

</details>

**2. Estimating the sign.** Give the sign of ΔrS° for each reaction and explain: (a) CaCO₃(s) → CaO(s) + CO₂(g), (b) 2 SO₂(g) + O₂(g) → 2 SO₃(g), (c) H₂O(l) → H₂O(g). [Load task](?mode=reaktion&rx=so3&gs=1&_hide=1)

<details><summary>Show solution</summary>

(a) positive, a gas forms from a solid (+160.2 J/(mol·K)). (b) negative, 3 gas particles become 2 (−188.0). (c) positive, a liquid becomes a gas (+118.8).

</details>

**3. Calculating the entropy of reaction.** Calculate ΔrS° for N₂O₄(g) → 2 NO₂(g) with S°(N₂O₄) = 304.4 and S°(NO₂) = 240.1 J/(mol·K).

<details><summary>Show solution</summary>

$\Delta_r S^\circ = 2 \cdot 240.1 - 304.4 = +175.8\ \text{J/(mol·K)}$

</details>

**4. Cold pack.** When ammonium nitrate dissolves, ΔrH = +25.7 kJ/mol and ΔrS = +108.7 J/(mol·K). Use the second law to show that the process is spontaneous at 25 °C. [Load task](?mode=gesamt&pr=nh4no3&t=298&_hide=1)

<details><summary>Show solution</summary>

ΔS(surroundings) = −25 700 J/mol / 298.15 K = −86.2 J/(mol·K). ΔS(total) = 108.7 − 86.2 = +22.5 J/(mol·K) > 0, so spontaneous. The solution cools because the heat comes from the solution itself.

</details>

**5. Limiting temperature (advanced).** Lime burning: ΔrH = +179.2 kJ/mol, ΔrS = +160.2 J/(mol·K). Above which temperature is the reaction spontaneous? [Load task](?mode=gesamt&pr=caco3&t=800&_hide=1)

<details><summary>Show solution</summary>

T = ΔH / ΔS = 179 200 / 160.2 = 1119 K (846 °C). Above it ΔS(total) > 0. Lime kilns run at about 900–1000 °C.

</details>

**6. Freezing (advanced).** Water: ΔH(freezing) = −6.01 kJ/mol, ΔS = −22.0 J/(mol·K). Calculate ΔS(total) at −10 °C and at +10 °C and interpret.

<details><summary>Show solution</summary>

263.15 K: −22.0 + 6010/263.15 = −22.0 + 22.8 = +0.8 J/(mol·K) → water freezes. 283.15 K: −22.0 + 21.2 = −0.8 J/(mol·K) → ice melts. At 273 K ΔS(total) = 0; ice and water are in equilibrium.

</details>

**7. Boltzmann (advanced).** A gas of N particles expands to twice the volume. Show that W grows by a factor 2ᴺ and calculate ΔS for 1 mol.

<details><summary>Show solution</summary>

Each particle has twice as many places, so W₂ = 2ᴺ · W₁. ΔS = k · ln(2ᴺ) = N · k · ln 2. For 1 mol: N · k = N_A · k = R, so ΔS = R · ln 2 = 5.76 J/(mol·K).

</details>

## Ideas for teaching

- **Starter:** A drop of ink in water or an opened perfume. Why does it never go back, although the energy stays the same?
- **Coins instead of calculation:** Every student tosses four coins (heads = left). The class collects the frequencies and compares them with the view “Spreading particles” (N = 4).
- **Guess before showing:** In the views “Standard entropies” and “Entropy of reaction”, switch on “Guess first”.
- **Real experiment cold pack:** Dissolve ammonium nitrate or ammonium chloride in water and measure the temperature (safety goggles). Then explain it with “System and surroundings”.
- **Common misconceptions:** “entropy is disorder”, “exothermic reactions always run, endothermic ones never”, “entropy can never fall”, “elements have S° = 0”, “a gas spreads because its particles repel each other”.
- **Links:** Enthalpy of reaction and Hess’s law, Gibbs free energy (ΔG = ΔH − TΔS), chemical equilibrium (ΔG° = −RT ln K), thermodynamics in physics (heat engines).
