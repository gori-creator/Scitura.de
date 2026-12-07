---
description: "Solubility product: dissolve a salt in water up to saturation, solid and dynamic equilibrium, solubility from K_sp for salts of type AB, AB₂ and A₂B, common-ion effect, precipitation via the ion product, practice tasks."
---

## What is it about?

If you put a spatula tip of silver chloride into water, nothing seems to dissolve. In fact about 0.19 mg dissolve in 100 mL of water – then the solution is **saturated**. Anything you add beyond that stays at the bottom as a **solid**.

In the saturated solution there is a **dynamic equilibrium**: ions keep leaving the crystal, and just as many attach again.

AgCl(s) ⇌ Ag⁺(aq) + Cl⁻(aq)

The law of mass action applies to this equilibrium. The solid does not appear in the expression because its "concentration" is constant. What remains is the **solubility product**:

$$K_{sp} = c(\text{Ag}^+) \cdot c(\text{Cl}^-) = 1.77 \cdot 10^{-10}\ \text{mol}^2/\text{L}^2 \quad (25\ °\text{C})$$

In German textbooks the solubility product is written K_L ("Löslichkeitsprodukt").

### Dissolving and saturation

In the **Dissolving and saturation** view you add a portion of salt to 100 mL of water. The slider is logarithmic: 1 means 10 mg, 2 means 100 mg. As long as the solution is **unsaturated**, everything dissolves. Beyond saturation only the solid grows; the number of ions in the solution stays the same. Two ions move back and forth between crystal and solution – this shows the dynamic equilibrium.

The bar shows what fraction of the portion has dissolved. The card gives K_sp, the solubility s and the ion concentrations.

### Solubility from K_sp

The **solubility s** is the amount of salt that dissolves in one litre. For the saturated solution you insert the ion concentrations into K_sp:

| Type | Example | Ions | K_sp | Solubility |
|---|---|---|---|---|
| AB | AgCl | c(Ag⁺) = c(Cl⁻) = s | s² | s = √K_sp |
| AB₂ | CaF₂ | c(Ca²⁺) = s, c(F⁻) = 2s | 4s³ | s = ∛(K_sp/4) |
| A₂B | Ag₂CrO₄ | c(Ag⁺) = 2s, c(CrO₄²⁻) = s | 4s³ | s = ∛(K_sp/4) |

**Careful:** the coefficients become exponents. For CaF₂ the expression contains c(F⁻)², and c(F⁻) is twice s.

| Salt | K_sp (25 °C) | s in mol/L | Note |
|---|---|---|---|
| AgCl | 1.77 · 10⁻¹⁰ mol²/L² | 1.33 · 10⁻⁵ | chloride test |
| AgBr | 5.35 · 10⁻¹³ mol²/L² | 7.31 · 10⁻⁷ | pale yellow |
| AgI | 8.52 · 10⁻¹⁷ mol²/L² | 9.23 · 10⁻⁹ | yellow |
| BaSO₄ | 1.08 · 10⁻¹⁰ mol²/L² | 1.04 · 10⁻⁵ | sulfate test |
| CaSO₄ | 4.93 · 10⁻⁵ mol²/L² | 7.02 · 10⁻³ | gypsum |
| CaCO₃ | 3.36 · 10⁻⁹ mol²/L² | 5.80 · 10⁻⁵ | limestone |
| CaF₂ | 3.45 · 10⁻¹¹ mol³/L³ | 2.05 · 10⁻⁴ | fluorite |
| Ca(OH)₂ | 5.02 · 10⁻⁶ mol³/L³ | 1.08 · 10⁻² | limewater |
| Mg(OH)₂ | 5.61 · 10⁻¹² mol³/L³ | 1.12 · 10⁻⁴ | |
| PbI₂ | 9.8 · 10⁻⁹ mol³/L³ | 1.35 · 10⁻³ | "golden rain" |
| PbCl₂ | 1.7 · 10⁻⁵ mol³/L³ | 1.62 · 10⁻² | |
| Ag₂CrO₄ | 1.12 · 10⁻¹² mol³/L³ | 6.54 · 10⁻⁵ | Mohr indicator |

K_sp values may only be compared directly for **salts of the same type**. Ag₂CrO₄ has a smaller K_sp than AgCl but is more soluble.

### Common-ion effect

If you add table salt to a saturated AgCl solution, c(Cl⁻) rises. The ion product becomes larger than K_sp, and by **Le Chatelier's principle** the equilibrium shifts to the left: AgCl precipitates. The solubility falls.

In 0.01 mol/L sodium chloride solution c(Cl⁻) ≈ 0.01 mol/L, so

$$s = c(\text{Ag}^+) = \frac{K_{sp}}{c(\text{Cl}^-)} = \frac{1.77 \cdot 10^{-10}}{0.01} = 1.77 \cdot 10^{-8}\ \text{mol/L}$$

That is 750 times less than in pure water. In the **Common-ion effect** view you see lg s against lg c(added). For very small additions the solubility stays the same (dashed line "in pure water"). For large additions it drops steeply; there the approximation (purple) agrees with the exact calculation (blue). For salts of type AB₂ adding the ion that occurs twice has a stronger effect.

### Precipitation

When two solutions are mixed, you calculate the **ion product Q** with the concentrations **after mixing**:

- **Q < K_sp:** the solution stays clear (unsaturated).
- **Q = K_sp:** just saturated.
- **Q > K_sp:** a precipitate forms until Q = K_sp.

In the **Precipitation** view you set lg c(cation) and lg c(anion). The line is the boundary Q = K_sp. If the point lies above it, salt precipitates. The dashed path shows how both ion concentrations fall in the ratio of the formula until the point reaches the line. The test tube shows the precipitate in the colour of the salt.

### Limits of the simulation

- The calculation uses **concentrations instead of activities**. In solutions with many ions (for example limewater or gypsum) the true solubility is larger.
- **Side reactions** are missing: carbonate and hydroxide ions react with water (protolysis), silver and lead ions form soluble complexes with a large excess of chloride. That is why AgCl dissolves somewhat better again in very concentrated hydrochloric acid.
- All values apply at **25 °C**. Solubility depends on temperature.
- Supersaturated solutions and the rate of precipitation are not shown.
- The particle picture is not to scale: at saturation twelve formula units are always shown, however large s is.

## Try it

- [Dissolve silver chloride](?mode=loesen&salt=AgCl&lm=-1): increase the portion. When does a solid remain?
- [Gypsum](?mode=loesen&salt=CaSO4&lm=1.8): how much gypsum dissolves in 100 mL? Compare with barium sulfate.
- [Limewater](?mode=loesen&salt=Ca%28OH%292&lm=2.3): what is the concentration of OH⁻ ions in limewater?
- [AgCl in salt solution](?mode=fremdion&salt=AgCl&ion=an&lc=-2): by what factor does the solubility fall?
- [CaF₂: add calcium or fluoride?](?mode=fremdion&salt=CaF2&ion=kat&lc=-2): compare with adding fluoride.
- [Chloride test](?mode=faellung&salt=AgCl&la=-3&lb=-4): how much chloride remains in solution after precipitation?
- [Too dilute](?mode=faellung&salt=AgCl&la=-6&lb=-5): why does the solution stay clear?
- [Lead iodide](?mode=faellung&salt=PbI2&la=-2&lb=-1.5): yellow precipitate – how much forms?
- [Practice](?mode=ueben&qn=1): twelve kinds of task at basic and advanced level.

## Tasks

**1. Setting up the solubility product.** Write the equation for dissolving calcium fluoride and the expression for K_sp. [Load task](?mode=loesen&salt=CaF2&lm=1&_hide=1)

<details>
<summary>Solution</summary>

CaF₂(s) ⇌ Ca²⁺(aq) + 2 F⁻(aq). K_sp = c(Ca²⁺) · c(F⁻)² with the unit mol³/L³. The solid does not appear in the expression.

</details>

**2. Calculating solubility.** Calculate the solubility of barium sulfate in mol/L and in mg/L (K_sp = 1.08 · 10⁻¹⁰ mol²/L², M = 233.4 g/mol). [Load task](?mode=loesen&salt=BaSO4&lm=0&_hide=1)

<details>
<summary>Solution</summary>

s = √K_sp = √(1.08 · 10⁻¹⁰) = 1.04 · 10⁻⁵ mol/L. Mass: 1.04 · 10⁻⁵ mol/L · 233.4 g/mol = 2.4 · 10⁻³ g/L = 2.4 mg/L. That is why barium sulfate is safe as an X-ray contrast agent although barium ions are toxic.

</details>

**3. Type AB₂ (advanced).** Calculate the solubility of lead iodide (K_sp = 9.8 · 10⁻⁹ mol³/L³) and the concentration of iodide ions in the saturated solution. [Load task](?mode=loesen&salt=PbI2&lm=2&_hide=1)

<details>
<summary>Solution</summary>

c(Pb²⁺) = s, c(I⁻) = 2s. K_sp = s · (2s)² = 4s³, so s = ∛(9.8 · 10⁻⁹ / 4) = 1.35 · 10⁻³ mol/L and c(I⁻) = 2.7 · 10⁻³ mol/L.

</details>

**4. K_sp from measurements.** 1 L of saturated calcium fluoride solution contains 2.05 · 10⁻⁴ mol of dissolved calcium fluoride. Calculate K_sp.

<details>
<summary>Solution</summary>

c(Ca²⁺) = 2.05 · 10⁻⁴ mol/L, c(F⁻) = 4.10 · 10⁻⁴ mol/L. K_sp = 2.05 · 10⁻⁴ · (4.10 · 10⁻⁴)² = 3.45 · 10⁻¹¹ mol³/L³.

</details>

**5. Common-ion effect.** What is the solubility of silver chloride in a sodium chloride solution with c(Cl⁻) = 0.01 mol/L? By what factor is it smaller than in pure water? [Load task](?mode=fremdion&salt=AgCl&ion=an&lc=-2&_hide=1)

<details>
<summary>Solution</summary>

s = K_sp / c(Cl⁻) = 1.77 · 10⁻¹⁰ / 0.01 = 1.77 · 10⁻⁸ mol/L. In pure water: 1.33 · 10⁻⁵ mol/L. Factor ≈ 750. The approximation c(Cl⁻) ≈ 0.01 mol/L is allowed because very little AgCl dissolves.

</details>

**6. Does a precipitate form?** 50 mL of silver nitrate solution (c = 2 · 10⁻⁵ mol/L) are mixed with 50 mL of sodium chloride solution (c = 2 · 10⁻⁵ mol/L). Does a precipitate form? [Load task](?mode=faellung&salt=AgCl&la=-5&lb=-5&_hide=1)

<details>
<summary>Solution</summary>

After mixing the concentrations are halved: c(Ag⁺) = c(Cl⁻) = 1 · 10⁻⁵ mol/L. Q = 1 · 10⁻¹⁰ mol²/L² < K_sp = 1.77 · 10⁻¹⁰ mol²/L². No precipitate forms.

</details>

**7. Detection limit (advanced).** Silver nitrate is added to a sample so that c(Ag⁺) = 10⁻³ mol/L. From what chloride concentration does a precipitate form? [Load task](?mode=faellung&salt=AgCl&la=-3&lb=-7&_hide=1)

<details>
<summary>Solution</summary>

Boundary Q = K_sp: c(Cl⁻) = K_sp / c(Ag⁺) = 1.77 · 10⁻¹⁰ / 10⁻³ = 1.77 · 10⁻⁷ mol/L. Above that the solution turns cloudy (in practice the cloudiness only becomes visible at somewhat higher concentrations).

</details>

**8. Mohr precipitation titration (advanced).** In the Mohr method for chloride, the sample is titrated with silver nitrate and potassium chromate serves as indicator. Explain why AgCl precipitates first and red-brown Ag₂CrO₄ only when almost all chloride has been precipitated.

<details>
<summary>Solution</summary>

AgCl only needs c(Ag⁺) > K_sp(AgCl)/c(Cl⁻), i.e. 1.8 · 10⁻⁹ mol/L at c(Cl⁻) = 0.1 mol/L. Ag₂CrO₄ needs c(Ag⁺) > √(K_sp(Ag₂CrO₄)/c(CrO₄²⁻)), i.e. 1.5 · 10⁻⁵ mol/L at c(CrO₄²⁻) = 0.005 mol/L. This silver concentration is only reached when c(Cl⁻) has fallen to about 1.2 · 10⁻⁵ mol/L – then the titration is practically complete, and the red-brown colour shows the end point.

</details>

## Ideas for teaching

- **Introduction:** dissolve gypsum and table salt in 100 mL of water each. With gypsum a solid soon remains. Then increase the portion in the simulation until the solution is saturated.
- **Tests for ions:** chloride with silver nitrate, sulfate with barium chloride, carbon dioxide with limewater – every such test is a precipitation with Q > K_sp.
- **Common-ion effect in the lab:** add concentrated hydrochloric acid to a saturated sodium chloride solution: table salt precipitates. Reproduce the calculation for AgCl in the simulation.
- **Golden rain:** recrystallise lead iodide from hot solution (fume cupboard only, lead salts are toxic) – temperature dependence of solubility.
- **Everyday life and environment:** scale and stalactites (CaCO₃), tooth enamel and fluoride, water softening, barium sulfate as X-ray contrast agent, kidney stones (calcium oxalate).
- **Next:** chemical equilibrium, Le Chatelier's principle, acid–base titration and conductometric titration (precipitation titration).
