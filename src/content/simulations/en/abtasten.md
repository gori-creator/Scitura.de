---
description: "Tell analogue from digital, sample and quantise curves, spot wrong tones when the sampling rate is too low and calculate the size of a recording."
---

## From sound to numbers

You speak into your phone. It does not store a curve but numbers. How does that work?

**Analogue** means without steps: any value in between is possible. The column in a liquid thermometer can have any height. **Digital** means: there are only separate values that can be counted. A digital alarm clock shows 07:15 or 07:16, with nothing in between.

An analogue curve becomes a digital one in two steps:

1. **Sampling:** The value is measured only at separate points in time. The **sampling rate** says how often per second. Its unit is **hertz** (Hz): 1000 Hz means 1000 samples per second. Hertz also measures the **frequency** of a tone, that is, its vibrations per second.
2. **Quantising:** Every sample is rounded to a **level**. The number of the level is stored with **bits**, which are zeros and ones. The number of bits per sample is called the **bit depth**.

If you measure too rarely, a wrong, lower tone appears on playback. This is called **aliasing**.

[Sort cards](?mode=zuordnen&di=1) · [Sample a tone](?mode=abtasten&sc=ton&sn=16&sk=3) · [Round with 2 bits](?mode=quant&sc=ton&sn=16&sk=3&sb=2) · [Wrong tone](?mode=alias&af=700&ar=1000) · [One minute of CD](?mode=groesse&gr=44100&gb=16&gc=2&gs=60) · [Practice](?mode=ueben&qn=1)

## The six views

- **Analogue or digital?** Ten cards from everyday life. Tap “analogue” or “digital”. “Next card” moves on, “Clear answers” starts again.
- **Sampling:** Choose the “Curve” and the “Number of samples”. Tap a sample point or use “Next sample”. Under “Fill the gaps” you choose “Staircase” or “join with lines”.
- **Quantising:** In addition choose the “Bit depth” from 1 to 8.
- **Measured too rarely:** Choose the “Frequency of the tone” and the “Samples per second”.
- **File size:** Choose “Sampling rate”, “Bit depth”, “Channels” and “Duration”.
- **Practice:** Twelve kinds of tasks on two levels. Tap an answer or enter it under “Your answer”, then “Check”. “Next task” moves on.

## Analogue or digital?

Ask yourself for every card: are there values in between? A staircase has only whole steps. You stand on step 3 or 4, never on 3.5. So it is digital, although it needs no electricity.

Analogue does not mean old or inaccurate. Digital does not mean electric and not automatically more accurate. All that matters is whether the values are without steps. [The staircase](?mode=zuordnen&di=6) · [The vinyl record](?mode=zuordnen&di=3)

## Sampling

There are four curves: “Pure tone” (200 Hz), “Sound made of two tones” (200 Hz and 500 Hz), “Temperature over a day” and “Heartbeat”. All curves are made up. The heartbeat is strongly simplified and not suitable for medical statements.

The blue line is the analogue curve. The dots are the samples. Only they are stored. The simulation fills the gaps with a **staircase**: the old value holds until a new one arrives. Or it joins the dots with straight lines. Both are only a guess. [Staircase](?mode=abtasten&sc=ton&sn=16&sk=3) · [Joined with lines](?mode=abtasten&sc=ton&sn=16&sk=3&sf=linie)

On the right you see “Highest value of the curve”, “Highest sample” and “Average deviation”. For the tone with 16 samples the staircase differs on average by 11.3% of the scale, the straight lines only by 2.4%.

### The narrow peak

The heartbeat has a very narrow peak. It is 1.25 mV high (mV means millivolt).

| Samples in 2 seconds | highest sample |
|---|---|
| 10 | 0.25 mV |
| 16 | 1.25 mV |
| 24 | 0.19 mV |

16 samples hit the peak by chance. 24 samples miss it, although there are more of them. What matters is where the points in time lie. More samples only help for certain once the time between two measurements is smaller than the width of the peak. Even with 56 samples the highest sample here is only 0.27 mV. [16 samples](?mode=abtasten&sc=herz&sn=16&sk=4) · [24 samples](?mode=abtasten&sc=herz&sn=24&sk=8) · [56 samples](?mode=abtasten&sc=herz&sn=56&sk=11)

## Quantising

With b bits there are 2 · 2 · … · 2 levels (b factors), in short 2 to the power of b. With 1 bit there are 2, with 3 bits 8, with 8 bits 256. The levels are evenly spaced from the smallest to the largest value of the scale. A value is rounded to the nearest level. If it lies exactly in the middle, the upper one counts.

The numbers start at 0. The number is stored as a [binary number](../binary-numbers/) with b bits. With 3 bits, level 6 is for example 110.

The **rounding error** is the difference between sample and level. It is at most half as large as the “Distance between levels”. For the tone with 3 bits the levels are 28.57% apart. So the error is at most 14.29%. [2 bits](?mode=quant&sc=ton&sn=16&sk=2&sb=2) · [3 bits](?mode=quant&sc=ton&sn=16&sk=2&sb=3) · [8 bits](?mode=quant&sc=klang&sn=32&sk=5&sb=8)

Every extra bit doubles the number of levels. Sampling rate and bit depth are two different things: one divides up time, the other divides up the values.

## Measured too rarely

Here you see a section of 10 ms, that is one hundredth of a second. The solid line is the real tone. The dots are the samples. If the dots also fit a slower tone, it is drawn dashed. That is what you would hear on playback.

The rule: **the sampling rate must be more than twice the highest frequency.** Exactly twice is not reliably enough.

| Real tone | Samples per second | on playback |
|---|---|---|
| 400 Hz | 1000 | 400 Hz |
| 500 Hz | 1000 | no tone |
| 700 Hz | 1000 | 300 Hz |
| 900 Hz | 1000 | 100 Hz |

[400 Hz](?mode=alias&af=400&ar=1000) · [500 Hz](?mode=alias&af=500&ar=1000) · [700 Hz](?mode=alias&af=700&ar=1000) · [900 Hz](?mode=alias&af=900&ar=1000)

At 500 Hz every measurement here hits a zero crossing. If the measurements were shifted a little, a tone would come out, but not reliably with the right loudness. Real recording devices filter out tones that are too high before sampling.

## File size

Without compression:

**sampling rate · bit depth · channels · duration in seconds = number of bits**

Divided by 8 this gives bytes. **Channels** are separate recordings: 1 is mono, 2 is stereo (left and right). Here 1 kB is 1000 bytes, 1 MB is 1000 kB.

| One minute | Settings | Size |
|---|---|---|
| Telephone | 8000 Hz, 8 bits, 1 channel | 480 kB |
| CD | 44,100 Hz, 16 bits, 2 channels | 10.6 MB |
| Studio | 96,000 Hz, 24 bits, 2 channels | 34.6 MB |

[Telephone](?mode=groesse&gr=8000&gb=8&gc=1&gs=60) · [CD](?mode=groesse&gr=44100&gb=16&gc=2&gs=60) · [Studio](?mode=groesse&gr=96000&gb=24&gc=2&gs=60)

You can read more about kB and MB under [bits, bytes and amounts of data](../amounts-of-data/).

## Limits and going further

**The staircase is not the end.** Real playback devices smooth the staircase with a filter. If all tones lie below half the sampling rate, sampling itself loses nothing. Only the rounding remains as a faint noise. So the “Average deviation” of the staircase does not show how bad a real recording sounds.

**MP3 and AAC** are lossy. They leave out what you can hardly hear and need much less space.

Pictures are sampled and quantised too: at places instead of at times. [Pixels, resolution and colours](../pixels-resolution-colours/) shows this. [Sound](../../../physics/oscillations-and-waves/sound-pitch-loudness/) shows what frequency and pitch mean.

### For older students: check it in Python

A tone of 700 Hz is measured 1000 times per second. Next to it is a tone of 300 Hz that runs the other way round (minus sign in front of the sine).

```python
import math

rate = 1000
for i in range(5):
    t = i / rate
    a = math.sin(2 * math.pi * 700 * t)
    b = -math.sin(2 * math.pi * 300 * t)
    a = round(a, 2) + 0.0    # + 0.0 turns -0.0 into 0.0
    b = round(b, 2) + 0.0
    print(i, f"{a:.2f}", f"{b:.2f}")
```

```text
0 0.00 0.00
1 -0.95 -0.95
2 0.59 0.59
3 0.59 0.59
4 -0.95 -0.95
```

The two columns are the same. From the samples alone nobody can tell which tone it was. Change 700 and 300 to 900 and 100 and check again.

## Common mistakes

| Mistake | What is right |
|---|---|
| “Digital means electric.” | It means: only separate values. |
| “Analogue means old or inaccurate.” | It means: without steps. |
| “The file contains the whole curve.” | It contains only the samples. |
| “Digital is always more accurate.” | With 2 bits there are only 4 levels. |
| “Sampling rate and bit depth are the same.” | One divides up time, the other the values. |
| “Exactly twice the frequency is enough.” | The rate must be more than twice as high. |
| “With too few samples only a bit of the sound is missing.” | A wrong tone can appear. |
| “One more bit doubles the file.” | It doubles the levels. The file grows by 1 bit per sample. |

## Tasks

Think first. Then open the link. If the results are covered, tap “Reveal” under “Results”.

**Basic level**

**1. Staircase.** Is the height of the steps of a staircase analogue or digital? Give a reason. [Go to the task](?mode=zuordnen&di=6&_hide=1)

<details><summary>Solution</summary>

**Digital.** There are only separate heights: step 3 or 4, nothing in between. No electricity is needed.

</details>

**2. Clock hand and alarm clock.** Sort the hand that moves smoothly. Then, on card 2, sort the display of a digital alarm clock. [Go to the task](?mode=zuordnen&di=5&_hide=1)

<details><summary>Solution</summary>

The hand is **analogue**: it passes through every position in between. The alarm clock is **digital**: after 07:15 comes 07:16 at once.

</details>

**3. Predict first.** A pure tone is measured only 8 times in 10 ms. Sketch the staircase for the sample points. Does it look like the tone? [Go to the task](?mode=abtasten&sc=ton&sn=8&sk=2&_hide=1)

<details><summary>Solution</summary>

The staircase switches between 0%, 90%, 0% and −90%. It is very coarse: it differs by 22.5% on average. But here the peaks are hit exactly. The sampling rate of 800 Hz is more than 2 · 200 Hz. A device with a suitable filter could produce the tone again.

</details>

**4. Predict first.** The heartbeat is measured 10 times in 2 seconds. Does a sample point hit the high peak? About how high is the highest sample? [Go to the task](?mode=abtasten&sc=herz&sn=10&sk=2&_hide=1)

<details><summary>Solution</summary>

**No.** The highest sample is 0.25 mV. The peak is 1.25 mV high. It lies between two measurements.

</details>

**5. Rounding.** Sample 2 shows 63.6%. The 3-bit levels go from −100% to 100% in steps of 28.57%. What is the number of the nearest level? How is it stored? [Go to the task](?mode=quant&sc=ton&sn=16&sk=2&sb=3&_hide=1)

<details><summary>Solution</summary>

The nearest level is at 71.43%. It has number **6** (counted from 0) and is stored as **110**. The rounding error is about 7.8%.

</details>

**6. Telephone.** One minute is recorded with 8000 Hz, 8 bits and one channel. How many kB is that? [Go to the task](?mode=groesse&gr=8000&gb=8&gc=1&gs=60&_hide=1)

<details><summary>Solution</summary>

8000 · 8 · 1 · 60 ÷ 8 = 480,000 bytes, so **480 kB**.

</details>

**Advanced level**

**7. Predict first.** With 16 samples the highest sample of the heartbeat is 1.25 mV. What happens with 24 samples? [Go to the task](?mode=abtasten&sc=herz&sn=24&sk=8&_hide=1)

<details><summary>Solution</summary>

The highest sample is only **0.19 mV**. 16 samples hit the peak by chance, 24 miss it. More samples only help for certain once the time between them is smaller than the width of the peak.

</details>

**8. The vanished tone.** The sound consists of 200 Hz and 500 Hz. It is measured 10 times in 10 ms. What remains of the 500 Hz tone in the samples? [Go to the task](?mode=abtasten&sc=klang&sn=10&sk=2&_hide=1)

<details><summary>Solution</summary>

**Nothing.** 10 samples in 10 ms are 1000 Hz, exactly twice 500 Hz. Every measurement hits a zero crossing of this tone. Only the values of the 200 Hz tone are left. You need more than 1000 samples per second.

</details>

**9. Temperature.** The scale goes from 0 to 30 °C, the bit depth is 4. Sample 16 shows 20.7 °C. Which bit sequence is stored? How large can the rounding error be at most? [Go to the task](?mode=quant&sc=temp&sn=24&sk=16&sb=4&_hide=1)

<details><summary>Solution</summary>

16 levels have 15 gaps: 30 ÷ 15 = 2 °C. 20.7 °C becomes 20 °C, which is level 10, stored as **1010**. The error is at most half a level, so **1 °C**.

</details>

**10. Predict first.** A tone of 700 Hz is measured 1000 times per second. What do you hear on playback? [Go to the task](?mode=alias&af=700&ar=1000&_hide=1)

<details><summary>Solution</summary>

A tone of **300 Hz**. It is the difference 1000 − 700. More than 1400 samples per second would be needed.

</details>

**11. Exactly half.** A tone of 500 Hz is measured 1000 times per second. As in the simulation it starts at zero. What do you hear? [Go to the task](?mode=alias&af=500&ar=1000&_hide=1)

<details><summary>Solution</summary>

**Nothing.** Every measurement hits a zero crossing. That is why the sampling rate must be more than twice as high.

</details>

**12. CD.** A song lasts 3 minutes. How big is it in CD quality without compression? Estimate first, then calculate. [Go to the task](?mode=groesse&gr=44100&gb=16&gc=2&gs=180&_hide=1)

<details><summary>Solution</summary>

44,100 · 16 · 2 · 180 ÷ 8 = 31,752,000 bytes, so about **31.8 MB**.

</details>

More tasks with changing numbers: [start basic level](?mode=ueben&qn=1) · [start advanced level](?mode=ueben&qn=7)

## What is it used for?

Voice messages, music, phone calls and videos are stored like this. Sensors in weather stations, cars or fitness trackers measure at intervals and round. If you know how this works, you can choose: measure often enough, round finely enough and store no more than needed.

## Unplugged

**Curve dictation:** One person draws a curve on squared paper. They read the height only in every fourth column, as a whole number. The other person gets only these numbers and redraws the curve. Compare. Where is something missing? Then try every second column.

**Spoked wheel:** Sometimes a wheel in a film seems to turn backwards. The camera only takes single pictures. This is aliasing too. Draw a clock hand that turns on by three quarters from picture to picture and flip through the pictures.

## For teachers

**Use:** Intended for grades 7 to 10 and upper secondary. Sorting and sampling need no prior knowledge. Binary numbers help with storing as bit sequences, calculating with bytes helps with the file size.

**Learning goals:**

1. Tell analogue quantities from digital ones.
2. Explain that sampling measures only at separate points in time.
3. Explain how quantising rounds and stores values as bit sequences.
4. Show with examples that the sampling rate must be more than twice the highest frequency.
5. Calculate the file size from sampling rate, bit depth, channels and duration.

**Lesson plan (draft, 90 minutes):**

1. Opening (10 min): sort cards, tasks 1 and 2.
2. Sampling (25 min): curve dictation, then tasks 3, 4, 7 and 8.
3. Quantising (20 min): tasks 5 and 9.
4. Measured too rarely (20 min): guess first, then tasks 10 and 11.
5. File size and wrap-up (15 min): tasks 6 and 12.

**Differentiation:** Students with little prior knowledge stay with tasks 1 to 6. Fast groups run the Python program with other frequencies and explain the rule for it.

**Typical difficulties:** Digital is equated with electric. The staircase is taken to be the stored curve. Sampling rate and bit depth are swapped. Levels are counted from 1 instead of 0. From 8 levels students conclude that one more bit gives 9 or 10 levels.

**Note on the model:** The curves are made up. The staircase illustrates storing, it is not the output signal of a real device.
