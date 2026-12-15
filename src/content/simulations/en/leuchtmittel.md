---
description: Light sources interactive – compare incandescent, halogen, fluorescent and LED lamps at equal brightness (power, luminous efficacy, energy and CO₂ per year), spectra with eye sensitivity, how light arises in a hot wire, in mercury vapour with a phosphor and in a semiconductor; predict first, then measure.
---

## What is it about?

A lamp is supposed to make **light**. In an old incandescent lamp, however, **hardly any** of the electricity becomes light: almost everything becomes **heat**. The guiding question is: **Why does an LED give off so much less heat than an incandescent lamp at the same brightness?**

There are three ways to make light:

1. **Hot wire (thermal radiation):** incandescent and halogen lamps. A **tungsten** wire glows and radiates.
2. **Gas discharge with a phosphor:** fluorescent lamp. Electrons excite **mercury atoms**. They mainly emit invisible **UV light**. A **phosphor** on the glass wall turns it into visible light.
3. **Semiconductor:** LED. Electrons fall across the **band gap** in a **p-n junction** and each emits a **photon**.

### Four lamps, equally bright

All four lamps give **806 lumens**. That is the brightness of an old 60 W incandescent lamp. The values are typical shop values (model values, rounded).

| Lamp | Power | Luminous efficacy | Lifetime | Light share of the power (model) |
|---|---|---|---|---|
| Incandescent lamp | 60 W | 13.4 lm/W | 1000 h | about 9 % |
| Halogen lamp | 52 W | 15.5 lm/W | 2000 h | about 10 % |
| Fluorescent lamp (compact) | 14 W | 57.6 lm/W | 10,000 h | about 16 % |
| LED lamp | 8 W | 100.8 lm/W | 15,000 h | about 24 % |

The **luminous efficacy** tells how much light you get per watt: luminous flux divided by power. More **watts** therefore do **not** mean more light; with the incandescent lamp they mainly mean **more heat**.

### Spectra

A **spectrum** shows how strong the radiation is at which **wavelength**. Visible light lies between about **380 nm** (violet) and **780 nm** (red). Shorter is UV, longer is infrared (thermal radiation).

- A **hot body** has a smooth, broad spectrum. As the temperature rises, the **maximum** moves to shorter wavelengths. At **2700 K** (incandescent lamp) it is at about **1073 nm**, that is in the **infrared**. Only about **8 %** of the radiation is visible.
- The **fluorescent lamp** shows mercury **lines** (405, 436, 546, 578 nm) and phosphor **bands**. The strongest mercury line, **254 nm**, is UV and invisible.
- The **white LED** has a **blue peak** at about 450 nm and a **broad yellow band**. Together the eye sees white. Red is weak.
- A **coloured LED** has only one narrow peak.

The dashed curve is the **eye sensitivity**: the eye sees green light around 555 nm best and red and violet poorly.

Be careful when comparing areas: to the right of 800 nm the axis is compressed, so the area there is really much larger than it looks.

### How the light is made

- **Hot wire:** The current heats the wire. The **tungsten atoms vibrate** more, the wire glows first dark red, then orange, then yellowish white. Tungsten only melts at **3422 °C** but evaporates faster and faster below that; so the wire only runs at about 2700 to 3000 K. In the **halogen lamp**, evaporated tungsten forms a gas with bromine that breaks down again at the hot wire. So the bulb stays clear and the lamp lasts longer; the wire still slowly gets thinner.
- **Fluorescent lamp:** An electron hits a mercury atom. An electron of the atom jumps to a higher level and falls back. This creates a **UV photon** (254 nm). It hits the phosphor, which emits a **visible photon**. Part of the energy stays in the phosphor as **heat**.
- **LED:** Electrons from the **conduction band** fall into “holes” in the **valence band**. The energy $E_g$ of the **band gap** leaves as one photon. The larger the band gap, the **bluer** the light. The colour comes from the semiconductor, **not from coloured plastic**. A **white LED** is a blue LED with a yellow phosphor. The **solar cell** is the reverse: light in, current out.

### Numbers and formulas (advanced level)

**Wien’s displacement law** (maximum of a hot body):

$$\lambda_{\max} = \frac{2898\ \mu\text{m}\cdot\text{K}}{T}$$

Examples: 2700 K gives 1073 nm, 3000 K gives 966 nm, 5800 K (sun) gives 500 nm.

**Photon energy** and LED colour (with $h \cdot c = 1239.84$ eV·nm):

$$E = \frac{h \cdot c}{\lambda} \qquad \lambda = \frac{h \cdot c}{E_g}$$

Examples: 254 nm is 4.88 eV, 546 nm is 2.27 eV. An LED with 1.97 eV shines at 629 nm (red), with 2.36 eV at 525 nm (green), with 2.72 eV at 456 nm (blue). In the phosphor $4.88 - 2.27 = 2.61$ eV stay as heat.

**Radiation in the visible range** (ideal black body, 380 to 780 nm): 2700 K about 8.4 %, 3000 K about 12.7 %, 5800 K about 46.7 %. The **luminous efficacy of the radiation** at 2700 K is about 12 lm/W.

**Energy and CO₂ per year:** $E = P \cdot t \cdot 365$. At 3 hours a day and 380 g CO₂ per kWh: incandescent lamp 65.7 kWh and 25.0 kg CO₂, LED 8.76 kWh and 3.3 kg CO₂. The saving is 56.9 kWh and 21.6 kg CO₂ per year.

## How to use it

- Choose a **view**: Compare lamps, Spectra, How light is made or Practice.
- **Compare lamps:** Tap a lamp at the top. With **“Predict first”** you tap your prediction first (half as much, a quarter, an eighth), then **“Measure”**. The meter shows the power, a bar the share of light and heat, a table energy and CO₂ per year. The sliders set the hours per day and the CO₂ of the electricity.
- **Spectra:** Tap a light source. For thermal radiators there is a slider for the temperature and the question about the maximum; then **“Show spectrum”**. Tapping the chart shows wavelength and colour.
- **How light is made:** Choose a part. For the wire change the current, for the fluorescent lamp go through the five steps with **“Next”**, for the LED set the band gap or tap an example.
- **Level “advanced”** shows formulas, energies in eV and the luminous efficacy of the radiation.

## Safety

- **Incandescent and halogen lamps get very hot:** do not touch, keep away from flammable things. Do not touch halogen lamps with bare fingers.
- **Fluorescent lamps contain mercury.** Do not pick up a broken lamp with a vacuum cleaner, ventilate the room, put the pieces into a jar with a lid. Dispose of it only at a collection point, **never in household waste**.
- **Do not look into bright LEDs or into the sun.**

## Limits of the model

- The wire is calculated as a **black body**. Real tungsten radiates a little differently; the values match only roughly.
- The spectra of the fluorescent lamp and the LED are **simplified**: lines and bands are bell curves.
- The lamp values are **typical shop values**, not measurements. New LEDs also reach more than 150 lm/W.
- For the incandescent lamp the model gives about 9 % light, more than the 8.4 % of an ideal black body at 2700 K. This is not a mistake: tungsten radiates relatively more strongly in the visible than in the infrared, and the lamp values are rounded shop values.
- The eye sensitivity is for daylight vision. **Colour rendering** is not calculated.
- The share of “visible light” in the power is **estimated** from the luminous efficacy and the spectrum (about).
- The lifetimes are averages; in practice lamps last for different times.

## Try it

1. Four lamps, equally bright: how much power does each need? [Load example](?mode=vergleich&lp=gluehlampe&hd=3&co=380&ask=0&vg=offen&ms=0)
2. Incandescent lamp against LED: predict first, then measure. [Load example](?mode=vergleich&lp=led&hd=3&co=380&ask=1&vg=offen&ms=0)
3. The fluorescent lamp: mercury and heat. [Load example](?mode=vergleich&lp=leuchtstoff&ask=0&vg=offen&ms=0)
4. Where is the maximum of the incandescent lamp? [Load example](?mode=spektrum&sp=gluehlampe&tk=2700&ask=1&vp=offen&sh=0)
5. Hotter, whiter, brighter: drag the temperature from 2700 K to 5800 K. [Load example](?mode=spektrum&sp=sonne&tk=5800&lvl=vertieft&ask=0&vp=offen&sh=0)
6. Lines and phosphor: the spectrum of the fluorescent lamp. [Load example](?mode=spektrum&sp=leuchtstoff&ask=0&vp=offen&sh=0)
7. White LED: blue plus yellow. [Load example](?mode=spektrum&sp=ledweiss&ask=0&vp=offen&sh=0)
8. The wire gets hotter. [Load example](?mode=entstehung&pt=draht&cu=0.9&ask=0)
9. From UV to visible light in the fluorescent lamp. [Load example](?mode=entstehung&pt=leuchtstoff&st=5&ask=0)
10. The band gap fixes the colour: red LED. [Load example](?mode=entstehung&pt=led&eg=1.97&ask=0)
11. Blue LED with calculation. [Load example](?mode=entstehung&pt=led&eg=2.72&lvl=vertieft&ask=0)
12. Twelve tasks to practise. [Load example](?mode=ueben&qn=1&qa=)

## Tasks

### Task 1: Equally bright, not equally costly

An incandescent lamp and an LED lamp are equally bright. How much power does the LED need compared with the incandescent lamp? [Load task](?mode=vergleich&lp=led&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

The LED needs 8 W, the incandescent lamp 60 W. The ratio is $60 \div 8 = 7.5$. So the LED needs about **an eighth** of the power.

</details>

### Task 2: Where does the energy go?

About 9 % of the electrical energy of an incandescent lamp becomes light. What happens to the rest? Why does the lamp get hot? [Load task](?mode=vergleich&lp=gluehlampe&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

About 91 % become **heat and infrared radiation**. The wire glows at about 2700 K and radiates mainly in the infrared. That is why the lamp is hot and a poor source of light.

</details>

### Task 3: Spectrum of the incandescent lamp

At which wavelength is the maximum of the incandescent lamp (2700 K)? Is it in the visible range? [Load task](?mode=spektrum&sp=gluehlampe&tk=2700&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

The maximum is at about **1073 nm**. That is **infrared**, not visible (visible is 380 to 780 nm). Only about 8 % of the radiation is visible light.

</details>

### Task 4: The fluorescent lamp

The mercury in the fluorescent lamp mainly emits UV light. How does visible light arise from it? Why must the lamp not go into household waste? [Load task](?mode=entstehung&pt=leuchtstoff&st=4&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

The UV photon (254 nm) hits the **phosphor** on the glass wall. The phosphor emits a visible photon; part of the energy becomes heat. The lamp contains poisonous **mercury** and belongs at a collection point.

</details>

### Task 5: Colour of an LED

Which colour does an LED with the band gap 2.72 eV have? What wavelength does its light have? [Load task](?mode=entstehung&pt=led&eg=2.72&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

$\lambda = 1240\ \text{eV·nm} \div 2.72\ \text{eV} \approx 456$ nm. That is **blue** light. A larger band gap gives a shorter wavelength, so bluer light.

</details>

### Task 6: Energy and CO₂ per year (advanced level)

An incandescent lamp is replaced by an equally bright LED lamp. Both burn 3 hours a day, the electricity releases 380 g CO₂ per kWh. How many kWh and how many kg of CO₂ are saved per year? [Load task](?mode=vergleich&lp=led&hd=3&co=380&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

Incandescent lamp: $0.060\ \text{kW} \cdot 3\ \text{h} \cdot 365 = 65.7$ kWh. LED: $0.008\ \text{kW} \cdot 3\ \text{h} \cdot 365 = 8.76$ kWh. Saving: **56.9 kWh**. CO₂: $56.9\ \text{kWh} \cdot 380\ \text{g/kWh} \approx 21.6$ kg (incandescent 25.0 kg, LED 3.3 kg).

</details>

### Task 7: Maximum of the sun (advanced level)

The surface of the sun has about 5800 K. Calculate the wavelength of the maximum. What share of the radiation is visible? [Load task](?mode=spektrum&sp=sonne&tk=5800&lvl=vertieft&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

$\lambda_{\max} = 2898\ \mu\text{m·K} \div 5800\ \text{K} \approx 0.500\ \mu\text{m} = 500$ nm, green in the visible range. The visible share is about **47 %** in the model. The eye is most sensitive in just this range.

</details>

### Task 8: Energy in the phosphor (advanced level)

A UV photon (254 nm) creates a green photon (546 nm) in the phosphor. Calculate both energies. Where does the difference go? [Load task](?mode=entstehung&pt=leuchtstoff&st=5&lvl=vertieft&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

$E_{UV} = 1240 \div 254 \approx 4.88$ eV. $E_{green} = 1240 \div 546 \approx 2.27$ eV. Difference: $4.88 - 2.27 = 2.61$ eV. It stays as **heat** in the phosphor (more than half of the energy of the UV photon, about 53 %).

</details>

### Task 9: Red LED (advanced level)

A red LED has the band gap 1.97 eV. Calculate the wavelength. How does the light change if you take a semiconductor with a larger band gap? [Load task](?mode=entstehung&pt=led&eg=1.97&lvl=vertieft&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

$\lambda = 1240 \div 1.97 \approx 629$ nm, red light. With a larger band gap the wavelength gets shorter: first orange, yellow, green (2.36 eV, 525 nm), then blue (2.72 eV, 456 nm).

</details>

### Task 10: Calculate luminous efficacy (advanced level)

An LED lamp gives 1055 lm and uses 10 W. An incandescent lamp with the same luminous flux needs 75 W. Calculate both luminous efficacies. [Load task](?mode=vergleich&lp=led&ask=0&lvl=vertieft&_hide=1)

<details>
<summary>Show solution</summary>

LED: $1055 \div 10 \approx 106$ lm/W. Incandescent: $1055 \div 75 \approx 14.1$ lm/W. Per watt the LED gives about 7.5 times as much light.

</details>

### Task 11: Why is the white LED white?

The spectrum of a white LED has only a blue peak and a broad yellow band. Why does the light still look white? Which colour is weak? [Load task](?mode=spektrum&sp=ledweiss&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

Blue and yellow together look white to the eye. The blue comes from the LED (450 nm), the yellow from the phosphor, which converts part of the blue light. Red is weak.

</details>

### Task 12: Halogen lamp against incandescent lamp (advanced level)

The halogen lamp works at about 3000 K, the incandescent lamp at 2700 K. Read the visible share of each from the spectrum. Why is the halogen lamp more economical? [Load task](?mode=spektrum&sp=halogen&tk=3000&ask=0&_hide=1)

<details>
<summary>Show solution</summary>

3000 K: about 12.7 %, 2700 K: about 8.4 %. The hotter wire has its maximum at a shorter wavelength (966 instead of 1073 nm), so more radiation lies in the visible range. That is why the halogen lamp needs only 52 W instead of 60 W for 806 lm.

</details>

## Curriculum link

Light sources fit into upper-secondary chemistry (grades 11 to 13), usually as an elective topic next to solar cells.

- Conductors, semiconductors and insulators; the band gap fixes the photon energy
- Light and colour: thermal radiation, line spectra, fluorescence
- Energy conversion and efficiency: luminous efficacy, energy and CO₂ per year
- Environment: mercury and disposal, saving energy

All numbers are **model values**, rounded and typical for shop goods.

## Ideas for teaching

- **Predict and measure:** The class first votes on the power of the most economical lamp, then it is measured. Afterwards compare the heat image (thermal camera or a hand held at a distance above the lamp).
- **Real experiment:** Measure the power of real lamps with a plug-in energy meter and compare with the simulation.
- **Spectroscope:** A simple hand spectroscope shows the differences between incandescent lamp, fluorescent lamp and LED seen in the view “Spectra”.
- **Link to the solar cell:** LED and solar cell are reverses of the same semiconductor principle. The simulation Solar cell (semiconductor) shows the band model.
- **Typical misconceptions:**
  - “An incandescent lamp mainly gives light, the heat is a side effect.” – At 2700 K only about a twelfth of the radiation is visible.
  - “More watts mean more light.” – All four lamps are equally bright and need 60 W to 8 W.
  - “The fluorescent lamp shines because the gas itself shines visibly.” – The mercury mainly emits UV; only the phosphor makes visible light.
  - “A white LED emits all colours equally.” – The spectrum shows a blue peak and a broad yellow band, hardly any red (red is weak).
  - “The colour of an LED comes from coloured plastic.” – The band gap of the semiconductor fixes the colour.

## Related simulations

- [Atomic spectra](../../atoms-and-bonding/atomic-spectra/): flame colours and lines of the elements.
- [Line spectra and energy levels](../../../physics/atomic-nuclear-and-quantum-physics/line-spectra-energy-levels/): energy levels in the atom.
- [Electromagnetic spectrum](../../../physics/oscillations-and-waves/electromagnetic-spectrum/): from radio waves to gamma rays.
- [Diode and transistor](../../../physics/electricity-and-magnetism/diode-and-transistor/): the p-n junction in a circuit.
- [Semiconductors and solar cell](../semiconductors-solar-cell/): the band model, the reverse of the LED.
- For the CO₂ of electricity: the topic sustainability and climate.
