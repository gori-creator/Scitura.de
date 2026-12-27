---
description: "Program a made-up board: read sensors, switch LEDs and a fan, dim with pulses, take readings, control in a closed loop and check what connected devices reveal."
---

## How does a fan know when to run?

It gets warm in a room. Shortly after, a fan starts to hum. Nobody switched it on. Who decided that?

A tiny computer, a **microcontroller**. It works in three steps:

- **Input:** A **sensor** measures something, or someone presses a button.
- **Processing:** The program compares and decides.
- **Output:** An **actuator** does something, such as an LED, a motor or a loudspeaker.

Here you practise on a **made-up board**. It has 5 × 5 LEDs, the buttons A and B, a light sensor (0 to 255), a temperature sensor in °C and a fan motor (0 to 100%). All readings and data are invented.

[Programming](?mode=programm&lv=herz&pt=0) · [Dimming an LED](?mode=pulse&ad=30&af=100) · [Reading as a number](?mode=sensor&ss=dreh&sx=50&sb=3) · [Series of readings](?mode=messen&mc=zimmer&me=30&ml=22&mi=1&mw=1) · [Open and closed loop](?mode=regeln&rm=regeln&rt=20&rg=1&ro=5&rw=0) · [Internet of Things](?mode=iot&ie=15&iw=server&il=ok) · [Practice](?mode=ueben&qn=1)

## The seven views

- **Programming:** Choose a task under “Job”. Build with blocks or write text. ▶ lets time run, you can jump in the timeline.
- **Dimming an LED:** Set “Share of “on”” and “Pulses per second”.
- **Reading as a number:** Choose sensor and bits. Set the “Quantity” or tap the diagram.
- **Series of readings:** Choose “Place”, the gap between readings and a “Threshold”. Tap a reading.
- **Open and closed loop:** Heat by the clock or by the temperature, also with an open window.
- **Internet of Things:** A motion detector and a lamp. Who decides, and what does the server learn?
- **Practice:** Twelve kinds of task on two levels. Tap an answer or enter a number under “Your answer”, then “Check”.

## Programming

One run has 24 **moments**, numbered 0 to 23. Time only passes with `wait(n)`. All commands before it take effect in the same instant.

| Command | Effect |
|---|---|
| `show_heart()`, `show_sun()`, `show_moon()` | a picture on the LEDs |
| `show_number(n)` | a digit from 0 to 9 |
| `led(x, y)` | one LED on, x to the right, y down, both from 0 |
| `clear()` | all LEDs off |
| `motor(p)` | fan at p percent |
| `wait(n)` | wait n moments |
| `button_a()`, `button_b()` | is the button pressed now? |
| `light()`, `temperature()` | reading now |

**LEDs and motor keep their state.** They stay on until a new command comes. A button press counts exactly at its moment. If the program is waiting just then, it misses the press.

A controller should never be finished. That is why almost everything sits in an **endless loop** `while True:`. Without a loop the program checks a sensor only once. Without `wait` inside the loop time does not move on. The simulation then stops after 3000 steps and explains why.

The night light shows the basic pattern: measure, compare with a **threshold**, switch.

```python
while True:
    if light() < 100:
        show_moon()
    else:
        clear()
    wait(1)
```

With the fan there is a problem: if the temperature wobbles around the threshold, the motor keeps going on and off. This is called **fluttering**. **Two thresholds** with a gap help. This is also called **hysteresis**.

```python
while True:
    if temperature() > 26:
        motor(100)
    if temperature() < 24:
        motor(0)
    wait(1)
```

Between 24 and 26 °C the motor stays as it is. On the first day of the job it switches 3 times this way, with a single threshold at 25 °C 9 times.

The jobs are checked on **two different days**. A program that only replays day 1 by heart is not enough. “Starter program” and “Sample solution” set the program anew.

[Heartbeat](?mode=programm&lv=herz&pt=0) · [Running light](?mode=programm&lv=lauflicht&pt=6) · [Click counter](?mode=programm&lv=zaehler&pt=0&pd=1) · [Night light](?mode=programm&lv=nachtlicht&pt=12&pd=1) · [Fan without fluttering](?mode=programm&lv=regler&pt=13&pd=1) · [Series of readings](?mode=programm&lv=logger&pt=0&pd=1) · [Your own project](?mode=programm&lv=frei&pt=0)

## Dimming an LED

A digital output knows only two states: **on** (3.3 V) or **off** (0 V). How does an LED become half as bright?

The output switches very fast. The time between two starts is called the **period**. The output is on for part of it. This method is called **pulse width modulation** (PWM).

With a share of 30% and 100 pulses per second a period lasts 10 ms. The LED is on for 3 ms and off for 7 ms. On average that is 0.3 · 3.3 V = **0.99 V**. An output with 8 bits gets the value 77 out of 255 for it.

The LED never glows at 0.99 V. It is always fully on or fully off. Only the **share** changes. The eye averages the fast pulses, so the LED looks dimmed.

At 50% it is 1.65 V (value 128), at 75% 2.48 V (value 191). Too few pulses are seen as single flashes: below about 50 pulses per second the light counts as **flickering** here. This is simplified.

[Dim to 30%](?mode=pulse&ad=30&af=100) · [Half on](?mode=pulse&ad=50&af=100) · [Too slow: 10 pulses](?mode=pulse&ad=50&af=10) · [Always on](?mode=pulse&ad=100&af=100)

## Reading as a number

A sensor often delivers a **voltage**. The controller, however, only calculates with numbers. In between works the **analogue-to-digital converter**.

It splits the measuring range into equally wide steps. With n bits there are 2ⁿ steps. The number is

**number = ⌊share · 2ⁿ⌋**, at most 2ⁿ − 1.

“Share” is the position between the lowest and the highest value, from 0 to 1. The brackets ⌊ ⌋ mean: round down.

For the rotary knob in the middle with 3 bits: 0.5 · 8 = 4. The numbers go from 0 to 7. One step is 270° ÷ 8 = **33.75°** wide.

A temperature sensor at 23 °C (range −10 to 50 °C) gives with 3 bits the number 4 (step 7.5 °C), with 8 bits 140 (0.23 °C) and with 10 bits 563 (0.06 °C).

Each extra bit **doubles** the number of steps. All values within one step look the same to the controller. It can only know the step. Calculating back, the simulation takes the **middle** of the step. The error is then at most half a step.

[Rotary knob, 3 bits](?mode=sensor&ss=dreh&sx=50&sb=3) · [Light, 3 bits](?mode=sensor&ss=licht&sx=40&sb=3) · [Temperature, 10 bits](?mode=sensor&ss=temperatur&sx=55&sb=10)

## Series of readings

If you want to know how something changes, you measure repeatedly and store the values in a **list**. But a controller only sees what it really measures.

The simulation shows the time from 8:00 to 14:00 with three invented courses. In the classroom it warms from 18 to 23 °C. Measured every 30 minutes there are 13 values. Their mean is 21.1 °C, five lie above 22 °C. The list counts from 0, as in Python.

Now it gets tricky. In the course **Aired briefly** the window is open at 10:20. In reality the temperature falls to 14.4 °C.

| Reading every | lowest measured value |
|---|---|
| 5 or 10 minutes | 14.4 °C |
| 15 minutes | 15.5 °C |
| 30 or 60 minutes | 17.3 °C |
| 120 minutes | 18.0 °C |

The **fridge** is even trickier. Its compressor runs in an hourly cycle, the temperature swings between 4 and 8 °C. If you measure every 60 minutes, you read **5.8 °C** every time. The values look perfectly calm, but it is not calm. The gap between readings fits the cycle exactly.

Remember: what happens between two readings the controller does not see. Measure often enough to catch short changes too. More in [Analogue and digital](../../data-and-encoding/analog-and-digital/).

[Classroom](?mode=messen&mc=zimmer&me=30&ml=22&mi=1&mw=1) · [Aired briefly](?mode=messen&mc=fenster&me=60&ml=22&mi=1&mw=1) · [Fridge hourly](?mode=messen&mc=kuehlschrank&me=60&ml=7&mi=1&mw=1) · [Fridge every 5 minutes](?mode=messen&mc=kuehlschrank&me=5&ml=7&mi=1&mw=1)

## Open and closed loop

Both heat a room. The difference is whether the result is **reported back**.

- **Open loop:** A clock switches the heating, say 6 out of 10 minutes. It does not know how warm it is.
- **Closed loop:** A sensor measures. The program compares with the **target value** and switches accordingly. The reading goes back to the comparison.

In the model it gets 0.5 °C warmer per minute while the heating runs. At the same time 2% of the difference to outside is lost, with the window open 5%. The room starts at 16 °C. The run lasts 180 minutes.

With 5 °C outside, target 20 °C and a gap of 1 °C the last two hours show:

| Method | Window shut | Window open for 20 minutes |
|---|---|---|
| Closed loop | 19.4 to 20.6 °C | 16.6 to 20.6 °C, back in range afterwards |
| Open loop (6 out of 10 minutes) | 18.4 to 20.5 °C | 13.4 to 20.0 °C |

The clock does not notice the open window. It goes on switching as before. The closed loop heats longer as soon as it gets cold.

The gap helps here too. Without a gap the heating switches **131 times** with the window shut, with a 1 °C gap 32 times, with 4 °C only 9 times. In return the temperature swings more: from 17.8 to 22.1 °C.

The heating has a limit. At −10 °C outside it reaches at most 15 °C. Then even the best control does not help.

[Clock, window open](?mode=regeln&rm=steuern&rs=6&ro=5&rw=1) · [Closed loop, window open](?mode=regeln&rm=regeln&rt=20&rg=1&ro=5&rw=1) · [No gap](?mode=regeln&rm=regeln&rt=20&rg=0&ro=5&rw=0) · [Too cold outside](?mode=regeln&rm=regeln&rt=20&rg=1&ro=-10&rw=0)

## Internet of Things

Many devices are connected to the internet today. This is called the **Internet of Things** (IoT). Here a motion detector switches a lamp in a made-up flat.

- **Server decides:** Every reading goes to the server. It sends the command back to the lamp.
- **Device decides itself:** The lamp is switched on site. Only changes are reported.

| | Server, every 15 minutes | Device itself |
|---|---|---|
| Messages a day | 96 | 8 |
| Data a day | 9600 bytes | 800 bytes |
| Battery (2000 mAh) | about 641 days | more than 5 years |
| Lamp when the internet fails | stays dark | still shines |

The battery calculation: 0.24 mAh a day asleep, plus 96 · 0.03 mAh = 2.88 mAh. Together 3.12 mAh. 2000 ÷ 3.12 ≈ 641 days. All values are invented but of a usual order of magnitude.

The messages reveal more than you think. From **8:00 to 16:30** nobody moves. Probably nobody is at home. This also holds when the device only reports changes. Even little data tells something about people.

[Every 15 minutes](?mode=iot&ie=15&iw=server&il=ok) · [Every minute](?mode=iot&ie=1&iw=server&il=ok) · [Device decides](?mode=iot&iw=lokal&il=ok) · [Internet down](?mode=iot&ie=15&iw=server&il=aus)

## Using connected devices with care

- **Send less:** Often deciding on site is enough. Rare or summarised values tell less.
- **Secure it:** Change default passwords at once and install updates, otherwise strangers can use the device.
- **Ask:** Who gets the data, how long are they stored, can they be deleted? More in [Data traces](../../computing-and-society/data-traces/).
- **Plan for failure:** Heating or light should work without a connection too.

## Limits and going further

**A made-up board.** This is **not a building guide**. There are no wiring instructions. Real electronics needs, among other things, series resistors and motor drivers, buttons bounce, readings are noisy and programs can be interrupted. The inertia of a radiator is missing too. The numbers are there for learning.

**Read on:** How to practise loops and conditions is shown in [Robot programming](../../algorithms-programming/robot-programming/). What calculates inside is explained in [Logic gates](../logic-gates-circuits/) and [Parts of a computer](../computer-parts-ipo-principle/). Why a converter needs bits is explained by [Binary numbers](../../data-and-encoding/binary-numbers/).

### For older students: build it in Python

The program counts how often a motor switches. For whole numbers `upper = 25` and `lower = 26` work like a single threshold.

```python
temperatures = [22, 23, 24, 25, 26, 25, 26, 25, 26, 27, 28, 27]
def count_changes(upper, lower):
    on, changes = False, 0
    for t in temperatures:
        new = on
        if t > upper:
            new = True
        if t < lower:
            new = False
        if new != on:
            changes = changes + 1
        on = new
    return changes
print("one threshold:", count_changes(25, 26))
print("two thresholds:", count_changes(26, 24))
```

```text
one threshold: 5
two thresholds: 1
```

## Typical mistakes

| Mistake | What is right |
|---|---|
| “A program reacts by itself as soon as something changes.” | It only checks while it runs. That needs a loop. |
| “An LED goes off when the command is over.” | It keeps its state until a new command comes. |
| “Dimming means applying less voltage.” | With PWM the voltage is on or off, only the share changes. |
| “A sensor measures as exactly as you like.” | A converter only knows its steps. With few bits they are wide. |
| “Nothing happened between two readings.” | Nobody can know that from the list. |
| “Open and closed loop are the same.” | Only in a closed loop does the reading go back to the comparison. |
| “A motion detector reveals nothing personal.” | The messages often show when probably nobody is there. |

## Exercises

Guess first. Then open the link. If the results are hidden, tap “Reveal” under “Results”.

**Basic level**

**1. Guess first.** The program in “Heartbeat” starts like this: `show_heart()`, `wait(1)`, `clear()`, `wait(1)`, without a loop. What does the board show at moment 2? [To the task](?mode=programm&lv=herz&pt=2&_hide=1)

<details><summary>Solution</summary>

**Nothing, all LEDs are off.** The program has already ended. A blinking heart needs `while True:`.

</details>

**2. Three steps.** Sort: temperature sensor, fan motor, comparison in the program. What is input, processing, output? [To the task](?mode=programm&lv=luefter&pt=0&pd=1&_hide=1)

<details><summary>Solution</summary>

**Input:** temperature sensor. **Processing:** the comparison in the program. **Output:** fan motor. Sensors give inputs, actuators carry out outputs.

</details>

**3. Guess first.** In the running light `clear()` is missing. How many LEDs shine at moment 3? [To the task](?mode=programm&lv=lauflicht&pt=3&_hide=1)

<details><summary>Solution</summary>

**4 LEDs** (x = 0 to 3). No LED goes off by itself. Add `clear()` before `led(x, 2)`.

</details>

**4. Night light.** The starter program checks the brightness only once, at moment 0. It was dark then. What does the board show at moment 12, when it is bright? [To the task](?mode=programm&lv=nachtlicht&pt=12&pd=1&_hide=1)

<details><summary>Solution</summary>

**The moon.** The command ran once, then the program ended. The solution with `while True:` and `wait(1)` is shown above under “Programming”.

</details>

**5. Pulses.** A pulse with its pause lasts 10 ms. The output should be on 75% of the time. How long is it on per pulse, and what is the mean voltage? Then check: set 75% and reveal. [To the task](?mode=pulse&ad=50&af=100&_hide=1)

<details><summary>Solution</summary>

**7.5 ms** on, 2.5 ms off. Mean voltage: 0.75 · 3.3 V ≈ **2.48 V**.

</details>

**6. Steps.** The light sensor is at 44%. The converter has 3 bits. Which number does the controller store? Does the number change if it brightens to 49%? [To the task](?mode=sensor&ss=licht&sx=44&sb=3&_hide=1)

<details><summary>Solution</summary>

0.44 · 8 = 3.52, rounded down **3**. At 49%: 3.92, again **3**. The step reaches from 37.5% to 50%. The controller notices nothing.

</details>

**7. Counting.** A reading is taken every 30 minutes from 8:00 to 14:00, also at the start and end. How many values are in the list? Then check: set 30 minutes. [To the task](?mode=messen&mc=zimmer&me=60&ml=22&mi=1&_hide=1)

<details><summary>Solution</summary>

6 hours are 360 minutes. 360 ÷ 30 = 12 gaps, plus the first value: **13**.

</details>

**Advanced level**

**8. Guess first.** The fridge is measured every 60 minutes. All values are equal. Does that mean the temperature stays the same? [To the task](?mode=messen&mc=kuehlschrank&me=60&ml=7&mi=1&mw=1&_hide=1)

<details><summary>Solution</summary>

**No.** All readings show 5.8 °C, in reality it swings between 4 and 8 °C. The gap between readings is as long as one compressor cycle.

</details>

**9. Two thresholds.** The motor is off. On above 26 °C, off below 24 °C. The readings are 25, 27, 25, 24, 23, 26. At how many does it run afterwards? [To the task](?mode=programm&lv=regler&pt=0&pd=1&_hide=1)

<details><summary>Solution</summary>

off, on, on, on, off, off. It runs **3 times**. At 25 and 24 °C everything stays as it was. 26 °C is not greater than 26.

</details>

**10. Write a program.** The click counter should always show how often button A has been pressed so far. Improve the starter program. [To the task](?mode=programm&lv=zaehler&pt=0&pd=1&_hide=1)

<details><summary>Solution</summary>

`show_number(count)` must go **into the loop**. Otherwise the LEDs keep the old digit.

```python
count = 0
while True:
    if button_a():
        count = count + 1
    show_number(count)
    wait(1)
```

</details>

**11. Guess first.** Closed loop and clock are heating, then the window is open for 20 minutes. Which of the two heats longer afterwards? [To the task](?mode=regeln&rm=steuern&rs=6&ro=5&rw=1&_hide=1)

<details><summary>Solution</summary>

**Only the closed loop.** The clock goes on heating 6 out of 10 minutes, however cold it is. With the clock the temperature falls to 13.4 °C, with the closed loop only to 16.6 °C.

</details>

**12. Battery.** A sensor with 2000 mAh needs 0.24 mAh a day asleep and 0.03 mAh per message. It sends every 5 minutes. About how many days does it last? [To the task](?mode=iot&ie=5&iw=server&il=ok&_hide=1)

<details><summary>Solution</summary>

1440 ÷ 5 = 288 messages. 288 · 0.03 = 8.64 mAh, plus 0.24: **8.88 mAh** a day. 2000 ÷ 8.88 ≈ **225 days**.

</details>

More tasks: [Start basic level](?mode=ueben&qn=1) · [Start advanced level](?mode=ueben&qn=7)

## What is this good for?

Microcontrollers sit in washing machines, thermostats, bicycle lights and toys. If you understand how they measure and decide, you can plan your own ideas. And you can ask better questions: what does the device measure? How often? Where does it send the data?

## Unplugged

**Human controller:** One person is the program, one the sensor (reads out numbers), one the motor (stands up or sits down). The group plays a series of temperatures twice: with one threshold and with two.

**Measuring with gaps:** Someone claps in their own rhythm. Another person may only look every few seconds and take notes. What is missing from the list?

## For teachers

**Use (draft):** Meant for grades 7 to 10, the converter and control parts also for upper secondary. Prior knowledge: loop and condition, see [Robot programming](../../algorithms-programming/robot-programming/). **Learning goals:** Tell input, processing and output apart. Program with loop, condition and variable. Switch with one or two thresholds. Explain PWM and analogue-to-digital converters. Judge series of readings. Tell open and closed loop apart. Weigh the consequences of connected devices.

**Lesson plan (draft, 90 minutes):** (1) Opening (10 min): Who switches the fan? (2) Programming (30 min): heart, running light, night light, tasks 1 to 4. (3) Pulses and converter (20 min): tasks 5, 6. (4) Measuring and control (20 min): tasks 8, 11. (5) Discussion (10 min): Internet of Things, privacy, security.

**Differentiation:** With little prior knowledge the blocks and tasks 1 to 7 are enough. Fast groups write in text form and work on 8 to 12 or their own project. **Typical difficulties:** loop or `wait` are missing. LEDs are not cleared. PWM is read as a smaller voltage. Open and closed loop get mixed up. **Note on the model (draft):** The board, the room temperature, the battery and the flat are invented. The numbers only hold for this model.
