## What is it about?

The street lamp switches on in the dark, the heating keeps the room temperature, the car beeps while reversing. Behind all of this are **sensors**: components that turn a physical quantity (temperature, brightness, distance, force, rotation) into an **electrical signal**.

A measuring chain always has the same stations:

1. A **quantity** in the surroundings, such as temperature.
2. A **sensor** that converts it.
3. A **signal**, such as a voltage or a series of pulses.
4. **Processing** that compares or calculates.
5. A **response** by an **actuator**: lamp, motor, heating, display.

The sensor decides nothing. It only delivers the signal. You can understand this without formulas, and the view “What is a sensor?” lets you compare seven devices.

## Sensors whose resistance changes

| Component | Depends on | Behaviour |
| --- | --- | --- |
| Thermistor (NTC) | temperature | warmer → resistance drops strongly |
| Platinum probe PT100 | temperature | warmer → resistance rises almost uniformly |
| Photoresistor (LDR) | brightness | brighter → resistance drops |

A ceramic **PTC thermistor** is something different from the platinum probe: above a certain temperature its resistance rises abruptly. It is used as self-protection against overload.

### Thermistor

The simulation uses the approximation

$$ R(\vartheta) = R_{25} \cdot e^{\,B \left( \frac{1}{T} - \frac{1}{T_{25}} \right)} $$

where $T$ is the temperature in kelvin ($T = \vartheta + 273.15$). The values $R_{25} = 10\,\text{k}\Omega$ and $B = 3950\,\text{K}$ are **example values**; every component has its own in the datasheet. The curve is strongly bent: 33.62 kΩ at 0 °C, 10.00 kΩ at 25 °C, 3.59 kΩ at 50 °C, only 0.70 kΩ at 100 °C.

### Platinum probe PT100

It has exactly 100 Ω at 0 °C. According to IEC 60751 the resistance rises to 138.51 Ω at 100 °C, on average about 0.385 Ω per degree. The change is much smaller than for a thermistor, but almost linear and very repeatable.

### Photoresistor

The characteristic is drawn on log–log axes because both brightness and resistance span many orders of magnitude. The simulation uses approximately $R = 10\,\text{k}\Omega \cdot (E / 10\,\text{lx})^{-0.7}$. These are **rough values with large scatter**; real photoresistors differ clearly and react slowly.

A current through a sensor warms it slightly. For small currents this is neglected here.

## The voltage divider

A resistance cannot be read directly. The sensor is connected **in series with a fixed resistor** to a voltage. Without load

$$ U_2 = U \cdot \frac{R_2}{R_1 + R_2}, \qquad U_1 + U_2 = U $$

The larger resistor gets the larger share. With the thermistor on top ($R_1$), the lower voltage rises with temperature. Swap the two resistors and it falls.

**Loaded:** if a load $R_L$ is in parallel with $R_2$, replace $R_2$ by

$$ R_2' = \frac{R_2 \cdot R_L}{R_2 + R_L} $$

The output voltage drops. A good meter has about 10 MΩ and changes almost nothing, a 1 kΩ load certainly does. More on series and parallel circuits: [Series and parallel circuits](../series-and-parallel-circuits/) and [Ohm's law](../ohms-law/).

## Switching with threshold and hysteresis

A switch should, for example, turn the lamp on when the voltage drops below a threshold. If the signal fluctuates a little, it crosses the threshold again and again and the output **chatters**.

The remedy is **two thresholds**: the lamp goes on when the voltage falls below the lower one and off only when it rises above the upper one. The gap is called **hysteresis**. Between the thresholds the old state is kept. In the simulation the course of the quantity is prescribed; that a heater changes the room temperature itself is not modelled.

## More sensors

**Ultrasound** measures distance from the travel time $t$ of a sound pulse. It goes there and back, so

$$ d = \frac{c \cdot t}{2} $$

The speed of sound depends on the air temperature, in dry air approximately $c = 331.3\,\text{m/s} \cdot \sqrt{1 + \vartheta/273.15\,°\text{C}}$. At 20 °C this is 343.2 m/s, at −20 °C only 318.9 m/s. A device that assumes 20 °C while it is −20 °C shows about 0.23 m too much at 3 m.

**Strain gauges** are thin conductor tracks on foil. When stretched the wire becomes longer and thinner and its resistance rises: $\Delta R = k \cdot \varepsilon \cdot R$ with $k \approx 2$ for metal foils. For 120 Ω and $\varepsilon = 1000\,\mu\text{m/m}$ this is only 0.240 Ω. So a bridge circuit and an amplifier are used. Many scales work this way.

**Reed switches and Hall sensors** react to a magnet. On a bicycle the magnet on a spoke passes once per revolution. Circumference $u$ and time $T$ between two pulses give $v = u/T$. A reed switch has two moving metal blades, a Hall sensor has no moving parts.

## Measuring and calibrating

**Calibrating** means comparing the display with a more accurate reference, here a thermometer. A **best-fit line** is drawn through the data points. It also compensates a fixed error of the meter, but only fits if the characteristic is nearly straight in the range.

Three terms that must not be confused:

- **Sensitivity:** how much does the signal change per change of the quantity (for example in mV/K)?
- **Resolution:** how small is the smallest step of the display?
- **Accuracy:** how close is the display to the true value?

Many decimals mean a fine resolution, not automatically accuracy. More on measurement error: [Measurement and uncertainty](../../measurement/measurement-uncertainty/).

## Limits of the model

All characteristics are idealised and hold only in a limited range. Component tolerances, self-heating, response time and disturbances of real circuits are only partly included. The noise when switching and the scatter of the data points are fixed values so that the pictures are repeatable.

**Safety:** do your own experiments only with extra-low voltage (battery or school power supply), never with mains voltage.

## Try it

- [Thermostat as a signal chain](?mode=sensor&dev=thermostat): Which station decides?
- [Parking aid](?mode=sensor&dev=einpark): Which quantity is measured, what comes out?
- [Thermistor](?mode=kennlinie&s=ntc&T=25): Double the temperature from 25 °C to 50 °C. Is the resistance halved?
- [Is the curve a straight line?](?mode=kennlinie&s=ntc&T=50&lin=1): Where is the error largest?
- [PT100](?mode=kennlinie&s=pt&T=100): How many ohms are added per degree?
- [Photoresistor](?mode=kennlinie&s=ldr&lg=3): Why is the scale logarithmic?
- [Voltage divider](?mode=teiler&s2=ntc&T=25&Rf=10&pos=oben): Raise the temperature and watch $U_1$ and $U_2$.
- [Resistors swapped](?mode=teiler&s2=ntc&T=60&Rf=10&pos=unten): What changes?
- [With load](?mode=teiler&s2=ntc&T=25&Rf=10&rl=k1): Compare with the unloaded circuit.
- [One threshold](?mode=schalten&app=licht&Us=2.5&h=0&z=0.2): Count the switchings, then add hysteresis.
- [Cold air](?mode=mehr&w=us&d=3&air=-20): Turn on the temperature measurement of the device.
- [Calibrating](?mode=messen&cal=1&rg=schmal&np=5&off=60): Compare with the datasheet.

## Tasks

**1. Half the voltage.** A thermistor is on top, a fixed resistor ($10\,\text{k}\Omega$) at the bottom, on 5 V. At which temperature is the lower voltage exactly 2.5 V? [Load task](?mode=teiler&s2=ntc&T=10&Rf=10&_hide=1)

<details><summary>Show solution</summary>

The voltage is halved when both resistors are equal. The thermistor has 10 kΩ at 25 °C.

</details>

**2. Calculate the voltage.** At 60 °C the thermistor has 2.49 kΩ. What is the voltage across the fixed resistor ($10\,\text{k}\Omega$)? [Load task](?mode=teiler&s2=ntc&T=60&Rf=10&_hide=1)

<details><summary>Show solution</summary>

$U_2 = 5\,\text{V} \cdot \dfrac{10}{2.49 + 10} \approx 4.00\,\text{V}$.

</details>

**3. Loaded divider.** Both resistors are 10 kΩ, a 1 kΩ load is in parallel with the lower one. What is the lower voltage (source 5 V)? [Load task](?mode=teiler&s2=ntc&T=25&Rf=10&rl=k1&_hide=1)

<details><summary>Show solution</summary>

Lower part: $\dfrac{10 \cdot 1}{10 + 1}\,\text{k}\Omega \approx 0.909\,\text{k}\Omega$. Then $U_2 = 5\,\text{V} \cdot \dfrac{0.909}{10 + 0.909} \approx 0.42\,\text{V}$ instead of 2.5 V.

</details>

**4. Switch on earlier.** The lamp should switch on already with a bit more light. Must the threshold be higher or lower (sensor on top of the divider)? [Load task](?mode=schalten&app=licht&Us=2.5&h=0.4&_hide=1)

<details><summary>Show solution</summary>

Higher. With more light the photoresistor is smaller and the lower voltage larger. A higher threshold is already undercut with more light.

</details>

**5. Echo.** A sensor measures 11.65 ms between pulse and echo, the air is 20 °C ($c = 343\,\text{m/s}$). How far is the obstacle? [Load task](?mode=mehr&w=us&d=2&air=20&_hide=1)

<details><summary>Show solution</summary>

$d = \dfrac{343\,\text{m/s} \cdot 0.01165\,\text{s}}{2} \approx 2.00\,\text{m}$. The sound goes there and back.

</details>

**6. Bike computer.** The wheel circumference is 2.10 m. The time between two pulses is 0.42 s. How fast are you? [Load task](?mode=mehr&w=reed&kmh=18&um=2.1&_hide=1)

<details><summary>Show solution</summary>

$v = u/T = 2.10\,\text{m} / 0.42\,\text{s} = 5.0\,\text{m/s} = 18\,\text{km/h}$.

</details>

**7. Accurate or just fine?** The display has steps of only 0.02 K. At 10.0 °C (reference thermometer) the device shows 12.7 °C. Describe the device. [Load task](?mode=messen&cal=0&off=150&res=1&nz=0&_hide=1)

<details><summary>Show solution</summary>

Fine resolution (steps of 0.02 K) but poor accuracy (about 3 K off). Calibrating can compensate a fixed error.

</details>

## Ideas for the classroom

- In years 7/8 first write down the signal chain for your own examples without formulas (device, quantity, sensor, response).
- Measure a thermistor in a water bath with a multimeter (extra-low voltage) and compare the points with the characteristic.
- Build the voltage divider on a breadboard and swap sensor and fixed resistor; write down the prediction first.
- Experience hysteresis as a game: one learner is the switch and hears numbers read out, first with one, then with two thresholds.
- Related simulations: [Simple circuit](../simple-circuit/), [Diode and transistor](../diode-and-transistor/), [Electromagnetic induction](../electromagnetic-induction/), [Charging a capacitor](../capacitor-charging-discharging/), [Photoelectric effect](../../atomic-nuclear-and-quantum-physics/photoelectric-effect-retarding-field/) and [Thermal expansion](../../thermodynamics/thermal-expansion-anomaly-of-water/).
