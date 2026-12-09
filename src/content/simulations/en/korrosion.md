---
description: Corrosion interactive – rust experiment with six test tubes in time-lapse, water drop as a local cell with particles and ferroxyl indicator, acid corrosion, contact corrosion of two metals, protection methods over 30 years and the sacrificial anode by Faraday.
---

## What is it about?

A bicycle left outside all winter, an old fence, the underside of a car: over time iron and steel turn brown and crumbly. This process is called **rusting**, or more generally **corrosion**. Rusting is not weathering like that of a stone, but a **redox reaction**: iron is oxidised and oxygen is reduced.

### What does iron need to rust?

The classic **rust experiment** shows it: iron nails are put into different test tubes and left there for one or two weeks.

- In dry air (above calcium chloride, which binds water) the nail does not rust.
- In boiled water under a layer of oil (almost without oxygen) it hardly rusts.
- In tap water with air it rusts, most strongly just below the water surface.
- In salt water it rusts faster.
- Wrapped in copper wire it rusts even faster.
- Wrapped in magnesium ribbon it stays bright; the magnesium dissolves instead.

So iron only rusts when **water and oxygen are present together**. Salt speeds up rusting, and so does a more noble metal; a less noble metal protects.

### Oxygen corrosion in a water drop

A water drop on an iron sheet is a small galvanic cell, a **local cell**. Little oxygen reaches the centre of the drop. There, iron atoms go into solution as ions (**anode, oxidation**):

$$
\text{Fe} \rightarrow \text{Fe}^{2+} + 2\,\text{e}^-
$$

The electrons move **through the metal** to the edge of the drop. There the water is thin and oxygen from the air reaches it easily (**cathode, reduction**):

$$
\text{O}_2 + 2\,\text{H}_2\text{O} + 4\,\text{e}^- \rightarrow 4\,\text{OH}^-
$$

Fe²⁺ ions move from the centre outwards, OH⁻ ions from the edge inwards. Where they meet, greenish iron(II) hydroxide precipitates: $\text{Fe}^{2+} + 2\,\text{OH}^- \rightarrow \text{Fe(OH)}_2$. More oxygen oxidises it to brown rust, simplified as FeO(OH): $4\,\text{Fe(OH)}_2 + \text{O}_2 \rightarrow 4\,\text{FeO(OH)} + 2\,\text{H}_2\text{O}$. Overall:

$$
4\,\text{Fe} + 3\,\text{O}_2 + 2\,\text{H}_2\text{O} \rightarrow 4\,\text{FeO(OH)}
$$

The rust therefore forms as a **ring** between the centre and the edge, not where the iron dissolves. Corrosion carries on underneath, because rust is porous and flakes off. It does not protect the iron.

Calculated with standard potentials (Fe²⁺/Fe: −0.45 V; O₂/OH⁻: +0.40 V), the voltage of this local cell is 0.85 V. The **ferroxyl indicator** makes both places visible: Fe²⁺ turns it deep blue, OH⁻ turns the phenolphthalein it contains pink.

### Acid corrosion

In acidic solution the H⁺ ions take up the electrons instead of oxygen, and hydrogen forms:

$$
\text{Fe} + 2\,\text{H}^+ \rightarrow \text{Fe}^{2+} + \text{H}_2
$$

With standard values the voltage is 0 V − (−0.45 V) = 0.45 V. Gas bubbles appear on the iron. This **acid corrosion** occurs, for example, with acid rain or in pipes carrying acidic water.

### Contact corrosion

When two different metals touch in an electrolyte, they also form a galvanic cell. The **less noble** metal (smaller standard potential) becomes the anode and dissolves; oxygen is reduced at the **more noble** one. Iron with copper: the voltage is 0.34 V − (−0.45 V) = 0.79 V, and iron dissolves. Iron with zinc: the voltage is 0.31 V; now zinc dissolves and the iron is protected.

### Corrosion protection

- **Coating** (paint, plastic, oil): keeps water and oxygen away as long as the layer is intact.
- **Galvanising:** zinc is less noble than iron. If the layer is damaged, zinc dissolves instead of iron (cathodic protection). Zinc itself forms a thin surface layer and corrodes slowly.
- **Tin plating** (tinplate of food cans): tin is more noble than iron. As long as the layer is intact it protects. At a scratch, iron becomes the anode and rusts faster than without any tin.
- **Sacrificial anode:** a block of zinc, aluminium or magnesium is connected to the steel and dissolves in its place. It has to be replaced regularly.
- **Impressed current:** a power supply pushes electrons into the steel; it becomes the cathode. An auxiliary anode in the water or soil forms the positive pole.
- **Passivation:** aluminium and stainless steel (with chromium) form a dense oxide layer only a few nanometres thick, which repairs itself when damaged.

### Faraday: how fast and how much?

A corrosion current means a loss of mass. For a current density $j$ the yearly loss in thickness is

$$
s = \frac{j \cdot t \cdot M}{z \cdot F \cdot \rho}
$$

For iron at 1 µA/cm² this is $10^{-6}\,\text{A/cm}^2 \cdot 3.156 \cdot 10^7\,\text{s} \cdot 55.85\,\text{g/mol} / (2 \cdot 96\,485\,\text{C/mol} \cdot 7.87\,\text{g/cm}^3)$, i.e. 11.6 µm per year. At 10 µA/cm² it is 116 µm per year. At 1 µA/cm², zinc loses 15.0 µm, magnesium 22.9 µm and aluminium 10.9 µm per year.

For a sacrificial anode it works the other way round: a coated ship hull of 500 m² needs about 20 mA/m² (**typical value**), i.e. 10 A. In one year that is $10\,\text{A} \cdot 8766\,\text{h} = 87\,660\,\text{Ah}$. Zinc delivers 820 Ah per kilogram in theory and about 780 Ah/kg in practice. So you need about 112 kg of zinc per year.

## Try it

1. [Rust experiment](?mode=versuch&d=0&tube=tap) – Play: in which tubes does rust form, in which not?
2. [Tap water](?mode=versuch&d=7&tube=tap) – Where on the nail is the rust strongest? Why there?
3. [Copper and magnesium](?mode=versuch&d=14&tube=copper) – Compare tube 5 and tube 6. What does the second metal do?
4. [Water drop](?mode=tropfen&drop=neutral&ind=1) – Play: where does iron dissolve, where does OH⁻ form, and where the rust?
5. [Oxidation numbers](?mode=tropfen&drop=neutral&ox=1) – What is the oxidation number of iron in the metal, in Fe²⁺ and in rust?
6. [Salt water](?mode=tropfen&drop=salt) – Do Na⁺ and Cl⁻ react? Why is it faster anyway?
7. [Acid](?mode=tropfen&drop=acid) – Which gas rises? Where do the electrons for it come from?
8. [Iron and copper](?mode=kontakt&m1=fe&m2=cu) – Which metal becomes the anode? Read off the voltage and current.
9. [Same metals](?mode=kontakt&m1=zn&m2=zn) – Why does the ammeter show nothing?
10. [Galvanised or tin-plated](?mode=schutz&prot=zinc&site=coast&yr=10) – Switch between galvanised and tin-plated. Where does the steel rust?
11. [Sacrificial anode](?mode=schutz&prot=anode&site=seawater&yr=0) – Play: when is the zinc block used up, and what happens then?
12. [Calculating the anode](?mode=anode&lvl=adv&obj=ship&area=500&coat=1&am=zn&yrs=1) – How does the mass change without a coating or with magnesium?

## How to use it

- **View:** Experiment (test tubes in time-lapse), Drop (section through a water drop on iron with particles), Contact (two metals in salt water with an ammeter), Protection (steel sheet over 30 years) and Sacrificial anode (calculation by Faraday).
- **Level “Advanced”:** iron wool in an inverted test tube, voltage in the drop with the Nernst equation, charge and mass in contact corrosion, the calculation of the sacrificial anode and the loss of different metals.
- **Experiment:** “Play” runs two weeks; the time can also be set. Tap a tube to see what is in it, what you observe and why. The table sums up the conditions.
- **Drop:** choose water, salt water or acid, and switch the ferroxyl indicator on or off. The card highlights the step that is currently happening.
- **Contact:** choose the metals on the left and right, or tap a metal in the series. The series is ordered by standard potential, noble at the top.
- **Protection:** choose the method and the environment (coastal air or seawater). Drag the point in the chart or press “Play” for the time-lapse. The other methods are shown in grey for comparison.
- **Sacrificial anode:** set the structure, area, coating, anode metal and protection period; tapping a bar chooses the metal.
- **Display:** label anode and cathode, oxidation numbers, numbers. For tasks, values can be hidden.

## Model limits

- The rates in the rust experiment are **model assumptions**. The order of the tubes matches the real experiment, the times do not exactly.
- The loss rates of steel and zinc on the coast and in seawater and the protective current densities are **typical values** from common ranges. Real values depend strongly on temperature, salt content, flow and surface.
- In the model, paint lasts a fixed number of years; scratches act as simple factors on the loss (**model assumption**). Rust creeping under the paint is not calculated separately.
- Voltages are calculated with standard potentials; at the advanced level the oxygen potential depends on pH. Overpotentials and surface layers are missing. The current in contact corrosion follows from a fixed resistance of 100 Ω (**model assumption**).
- Rust is calculated as FeO(OH). Real rust is a mixture of iron oxides and hydroxides with varying water content.
- The particles in the drop are greatly enlarged. The ratios are correct, distances and speeds are not.

## Tasks

### Task 1: Evaluating the rust experiment (basic level)

Play two weeks and compare tubes 1 to 4. Which conditions does iron need to rust? [Load task](?mode=versuch&d=0&tube=dry&_hide=1)

<details>
<summary>Show solution</summary>

In dry air (tube 1) no rust forms: oxygen is there, water is missing. In boiled water under oil (tube 2) hardly any rust forms: water is there, oxygen is almost completely missing. In tap water with air (tube 3) the nail rusts. So iron needs water and oxygen at the same time. In salt water (tube 4) it happens faster. [Show in the simulation](?mode=versuch&d=14&tube=boiled)

</details>

### Task 2: Half equations (basic level)

Write the half equations for the water drop on iron. Where does oxidation take place, where reduction? [Load task](?mode=tropfen&drop=neutral&roles=0&_hide=1)

<details>
<summary>Show solution</summary>

Oxidation in the centre (anode): $\text{Fe} \rightarrow \text{Fe}^{2+} + 2\,\text{e}^-$; the oxidation number of iron rises from 0 to +II. Reduction at the edge (cathode): $\text{O}_2 + 2\,\text{H}_2\text{O} + 4\,\text{e}^- \rightarrow 4\,\text{OH}^-$; the oxidation number of oxygen falls from 0 to −II. The oxidation happens twice so that the same number of electrons is given off and taken up. [Show in the simulation](?mode=tropfen&drop=neutral&roles=1&ox=1)

</details>

### Task 3: Road salt (basic level)

Cars rust particularly badly in winter when there is salt on the roads. Explain this with the experiment and the drop. [Load task](?mode=versuch&d=14&tube=salt&_hide=1)

<details>
<summary>Show solution</summary>

In salt water the nail rusts more than in tap water. Na⁺ and Cl⁻ do not react with the iron themselves. But they make the water a good conductor: the ions in the local cell move more easily, the corrosion current is larger and the iron dissolves faster. Damp salty dirt under the car acts as a permanent electrolyte. [Show in the simulation](?mode=tropfen&drop=salt)

</details>

### Task 4: Iron and copper (basic level)

An iron sheet is fixed with copper rivets, and both get wet. Which metal is attacked? Give reasons using the electrochemical series. [Load task](?mode=kontakt&m1=fe&m2=cu&roles=0&_hide=1)

<details>
<summary>Show solution</summary>

Iron (−0.45 V) is less noble than copper (+0.34 V). Iron becomes the anode and dissolves: $\text{Fe} \rightarrow \text{Fe}^{2+} + 2\,\text{e}^-$. Oxygen is reduced at the copper. The voltage is 0.79 V. The iron around the rivets therefore rusts faster than without copper. [Show in the simulation](?mode=kontakt&m1=fe&m2=cu&roles=1)

</details>

### Task 5: Tin-plated or galvanised? (basic level)

Two steel sheets have a scratch down to the steel: one is tin-plated, one galvanised. Compare what has happened after ten years on the coast. [Load task](?mode=schutz&prot=tin&site=coast&yr=10&_hide=1)

<details>
<summary>Show solution</summary>

On the tin-plated sheet, tin (−0.14 V) is more noble than iron (−0.45 V). At the scratch, iron becomes the anode and rusts even faster than without any tin; after about ten years it has rusted through. On the galvanised sheet, zinc (−0.76 V) is less noble: zinc dissolves and the steel stays bright as long as there is still zinc nearby. [Show in the simulation](?mode=schutz&prot=zinc&site=coast&yr=10)

</details>

### Task 6: Sacrificial anode on a ship (basic level)

Ships carry blocks of zinc on the hull. Why zinc and not copper? Why do the blocks have to be replaced? [Load task](?mode=schutz&prot=anode&site=seawater&yr=5&_hide=1)

<details>
<summary>Show solution</summary>

Zinc is less noble than iron and becomes the anode; the steel becomes the cathode and is protected. Copper would be more noble and would attack the iron. The zinc dissolves in the process ($\text{Zn} \rightarrow \text{Zn}^{2+} + 2\,\text{e}^-$). In the model, 10 kg of zinc are used up after just under nine years; after that the hull rusts as if unprotected. This is why the anodes are checked and replaced every time the ship is in the dock. [Show in the simulation](?mode=schutz&prot=anode&site=seawater&yr=12)

</details>

### Task 7: Ferroxyl indicator (higher level)

A drop of salt water with ferroxyl indicator is placed on an iron sheet. After a short time the centre is blue, the edge pink, and a brown ring forms in between. Assign anode and cathode and explain the ring. [Load task](?mode=tropfen&drop=neutral&ind=1&roles=0&_hide=1)

<details>
<summary>Show solution</summary>

Blue shows Fe²⁺: iron dissolves in the centre, so that is the anode. Pink shows OH⁻: oxygen is reduced at the edge, so that is the cathode. Less oxygen reaches the centre because the path through the water is longer. Fe²⁺ moves outwards, OH⁻ inwards; where they meet, Fe(OH)₂ precipitates and is oxidised to rust. [Show in the simulation](?mode=tropfen&drop=neutral&ind=1&roles=1)

</details>

### Task 8: Overall equation and increase in mass (higher level)

Derive the overall equation of rust formation from the individual steps. How much rust forms from 1 g of iron, and how much oxygen is used up ($V_m = 24.47\,\text{L/mol}$)? [Load task](?mode=versuch&lvl=adv&wool=1&d=0&_hide=1)

<details>
<summary>Show solution</summary>

$4\,\text{Fe} \rightarrow 4\,\text{Fe}^{2+} + 8\,\text{e}^-$; $2\,\text{O}_2 + 4\,\text{H}_2\text{O} + 8\,\text{e}^- \rightarrow 8\,\text{OH}^-$; $4\,\text{Fe}^{2+} + 8\,\text{OH}^- \rightarrow 4\,\text{Fe(OH)}_2$; $4\,\text{Fe(OH)}_2 + \text{O}_2 \rightarrow 4\,\text{FeO(OH)} + 2\,\text{H}_2\text{O}$. Together: $4\,\text{Fe} + 3\,\text{O}_2 + 2\,\text{H}_2\text{O} \rightarrow 4\,\text{FeO(OH)}$. From 1 g of iron (0.0179 mol), 0.0179 mol · 88.85 g/mol = 1.59 g of rust form. ¾ · 0.0179 mol = 0.0134 mol of O₂ are used up, that is 329 mL of oxygen or 1.57 L of air. In the inverted test tube the water therefore rises by the oxygen content of air, i.e. by 21 %. [Show in the simulation](?mode=versuch&lvl=adv&wool=1&d=14)

</details>

### Task 9: Oxygen at pH 7 (higher level)

Use the Nernst equation to calculate the potential of O₂/H₂O at pH 7 ($E° = 1.229\,\text{V}$, $p(\text{O}_2) = 1\,\text{bar}$) and the voltage against Fe²⁺/Fe at $c(\text{Fe}^{2+}) = 10^{-6}\,\text{mol/L}$. [Load task](?mode=tropfen&lvl=adv&drop=neutral&_hide=1)

<details>
<summary>Show solution</summary>

$E(\text{O}_2) = 1.229\,\text{V} - 0.0592\,\text{V} \cdot 7 = 0.815\,\text{V}$, i.e. 0.815 V. $E(\text{Fe}^{2+}/\text{Fe}) = -0.45\,\text{V} + \frac{0.0592\,\text{V}}{2} \cdot \lg 10^{-6} = -0.63\,\text{V}$. The voltage is about 1.44 V. So oxygen remains a strong oxidising agent for iron even in neutral water. The result with O₂/OH⁻ and standard values (0.85 V), on the other hand, describes pH 14. [Show in the simulation](?mode=tropfen&lvl=adv&drop=neutral)

</details>

### Task 10: Loss by Faraday (higher level)

A steel sheet corrodes with a current density of 10 µA/cm². How many micrometres does it lose per year? After how many years has a 2 mm sheet rusted through from one side? [Load task](?mode=anode&lvl=adv&cd=10&_hide=1)

<details>
<summary>Show solution</summary>

$s = j \cdot t \cdot M / (z \cdot F \cdot \rho) = 10^{-5}\,\text{A/cm}^2 \cdot 3.156 \cdot 10^7\,\text{s} \cdot 55.85\,\text{g/mol} / (2 \cdot 96\,485\,\text{C/mol} \cdot 7.87\,\text{g/cm}^3) = 0.0116\,\text{cm}$. That is 116 µm per year (at 1 µA/cm² it would be 11.6 µm). 2000 µm / 116 µm per year gives just over 17 years. [Show in the simulation](?mode=anode&lvl=adv&cd=10)

</details>

### Task 11: Calculating a sacrificial anode (higher level)

A coated ship hull has 500 m² under water and needs 20 mA/m² of protective current. Calculate the mass of zinc for one year, in theory and with the practical charge of 780 Ah/kg. [Load task](?mode=anode&lvl=adv&obj=ship&area=500&coat=1&am=zn&yrs=1&_hide=1)

<details>
<summary>Show solution</summary>

$I = 500\,\text{m}^2 \cdot 20\,\text{mA/m}^2 = 10\,\text{A}$. $Q = 10\,\text{A} \cdot 8766\,\text{h} = 87\,660\,\text{Ah}$. In theory: $m = Q \cdot M / (z \cdot F) = 87\,660 \cdot 3600\,\text{C} \cdot 65.38\,\text{g/mol} / (2 \cdot 96\,485\,\text{C/mol}) \approx 107\,\text{kg}$ (820 Ah per kg of zinc). In practice: 87 660 Ah / 780 Ah/kg, i.e. 112 kg of zinc per year. Without a coating the hull needs five times as much current. [Show in the simulation](?mode=anode&lvl=adv&obj=ship&area=500&coat=1&am=zn&yrs=1)

</details>

### Task 12: Aluminium and copper (higher level)

Determine the voltage between aluminium and copper and the mass of aluminium dissolved in one hour at 20 mA. Why is aluminium resistant in everyday life despite $E° = -1.66\,\text{V}$? [Load task](?mode=kontakt&lvl=adv&m1=al&m2=cu&_hide=1)

<details>
<summary>Show solution</summary>

$U = 0.34\,\text{V} - (-1.66\,\text{V})$, i.e. 2.00 V; aluminium is the anode. In one hour $Q = 0.020\,\text{A} \cdot 3600\,\text{s} = 72\,\text{C}$ flows; $m = 72\,\text{C} \cdot 26.98\,\text{g/mol} / (3 \cdot 96\,485\,\text{C/mol}) = 6.7\,\text{mg}$. In everyday life a dense oxide layer protects the aluminium (passivation). In salt water and next to a noble metal, however, this layer is attacked. That is why aluminium is not riveted with copper, or the two metals are separated by insulation. [Show in the simulation](?mode=kontakt&lvl=adv&m1=al&m2=cu)

</details>

## Curriculum

In many upper secondary curricula, corrosion and corrosion protection belong to electrochemistry, usually following galvanic cells and the electrochemical series. Simple rust experiments often appear as early as grades 7 to 9 in the topics oxidation and metals. Depending on the curriculum, this includes:

- conditions for rusting, oxygen and acid corrosion as redox reactions with half equations
- local cell, anode and cathode, movement of electrons and ions
- contact corrosion and how to predict it with the electrochemical series
- corrosion protection: coating, galvanising, tin plating, sacrificial anode, impressed current, passivation; evaluating the methods
- at the higher level: Nernst equation with pH dependence, Faraday’s laws for loss and anode mass

## Ideas for the classroom

- **Real experiment and simulation together:** set up the rust experiment with nails a week in advance. On the day, compare the tubes and then sort the conditions in the table of the simulation. Iron wool in an inverted test tube works well as a long-term experiment over a weekend.
- **Ferroxyl experiment:** dab a bright iron sheet with a drop of salt solution containing ferroxyl indicator. After a few minutes blue and pink appear; the “Drop” view explains the picture at particle level.
- **Clearing up misconceptions:** “iron rusts because of water”, “rust protects like on aluminium”, “a more noble metal on iron always protects”: have students test each statement with a view.
- **Evaluation in everyday life:** garden fence, food can, bridge, ship, gas pipeline: which protection method fits, and what does it cost (material, energy, maintenance)? The “Protection” view provides the time scales.
- **Safety:** calcium chloride irritates the eyes and dilute hydrochloric acid is corrosive: wear safety goggles. Ferroxyl indicator contains potassium hexacyanidoferrate(III) and must not be mixed with strong acids. Do not ignite magnesium ribbon. Carry out a risk assessment according to your school’s current rules.
