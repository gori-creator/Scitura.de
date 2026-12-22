---
description: "How pictures are stored in a computer: pixels as a grid, black and white as bits, greyscale, RGB colours with hexadecimal code, resolution, colour depth and storage size. Draw yourself, mix coloured light, calculate storage, with an unplugged version and practice tasks."
---

## What is it about?

A picture in a computer is made of many small squares. These squares are called **pixels**. Every pixel has exactly one colour, and this colour is stored as a **number**. A computer only knows numbers made of 0 and 1. One such digit is called a **bit**, and 8 bits make one **byte**.

Here you see how numbers become pictures. You draw yourself, mix light and work out how much storage a picture needs.

The simulation has five views:

- **Black and white as bits:** a grid for drawing. Next to every row you see its **bit sequence**, plus counters and the text in PBM format.
- **Greyscale:** pictures in shades of grey with 1, 2, 4 or 8 bits per pixel, with a brush, a comparison of levels and the text in PGM format.
- **RGB colours:** three circles of light in red, green and blue mix. You also see the hexadecimal code and the values of the three channels.
- **Resolution and storage:** a picture in a chosen resolution and colour depth. Tap a pixel to see its colour values; in fine pictures a **magnifier** shows the pixels around it. The storage size is worked out step by step.
- **Practice:** tasks on two levels. The numbers change with the task number, and a solution path is shown.

## Pixels and bits

Imagine squared paper. Every square is either **filled** or **empty**. A filled square is a **1**, an empty one a **0**. This turns a picture into a list of numbers.

Row by row, from top to bottom: a picture with 8 × 8 pixels has 8 rows of 8 bits each. That is 64 bits, or **8 bytes**.

This is the smiley in the simulation written as numbers (1 = black):

```
00111100
01000010
10100101
10000001
10100101
10011001
01000010
00111100
```

For a picture 8 pixels wide, two short characters stand next to the bits, for example `3C` for `0011 1100`. This is the short form in **hexadecimal numbers** (see below).

**The meaning is an agreement.** Whether 1 means black or white has to be decided. In the file format **PBM** the rule is: 1 = black. If you switch the convention, the picture is inverted, but the bits stay the same.

**Text in PBM format.** The file starts with `P1`, then width and height, then the bits:

```
P1
8 8
0 0 1 1 1 1 0 0
…
```

**Letters from few pixels.** The pattern “Letter A” has 5 columns and 7 rows. That is 35 bits, a little more than 4 bytes (35 / 8 = 4.375).

## Greyscale

Only black and white is not enough for photos. With **more bits per pixel** there are more shades of grey.

| Bits per pixel | Levels (2ⁿ) | Example |
|---|---|---|
| 1 | 2 | black and white |
| 2 | 4 | black, two greys, white |
| 4 | 16 | 16 shades of grey |
| 8 | 256 | 256 shades of grey |

Every extra bit **doubles** the number of levels. Levels are counted from 0: with 2 bits there are the levels 0, 1, 2, 3. Level 0 is black (grey value 0), the highest level is white (grey value 255). The steps in between are equal, so with 2 bits the grey values are 0, 85, 170, 255.

**A grey value is assigned to a level** (technical term: **quantisation**). The simulation calculates like this:

- level = grey value · (number of levels) / 256, then **round down**.
- Example with 2 bits (4 levels): 200 · 4 / 256 = 3.125, so level 3, so grey value 255.
- Example: 100 · 4 / 256 = 1.5625, so level 1, so grey value 85.

In the **PGM** format you find `P2`, then width, height, the highest value and the levels. For the gradient with 2 bits every row reads `0 0 1 1 2 2 3 3`.

## Mixing colours with RGB

A screen makes colours from **light**. Every pixel has three tiny lamps: **r**ed, **g**reen and **b**lue. Each lamp shines with a value from **0** (off) to **255** (full strength).

This is **additive mixing**: light is added to light, and it gets brighter.

| Red | Green | Blue | Result |
|---|---|---|---|
| 0 | 0 | 0 | black |
| 255 | 0 | 0 | red |
| 255 | 255 | 0 | yellow |
| 0 | 255 | 255 | cyan |
| 255 | 0 | 255 | magenta |
| 255 | 255 | 255 | white |
| 255 | 128 | 0 | orange |

A paint box works differently: paint swallows light (**subtractive mixing**). If you mix many paints, the result gets dark and often brown. With light it is the other way round.

**How many colours?** Every channel has 8 bits, so 256 values. Together that is 24 bits per pixel and 256 · 256 · 256 = **16,777,216** colours.

**Fewer bits per channel.** In this view you can choose 1, 2, 4 or 8 bits per channel. With 1 bit per channel there are only 8 colours. Then orange becomes yellow, because green 128 is rounded to 255.

## Hexadecimal codes

Colours are often written as a **hex code**, for example `#FF8000`. The hexadecimal system has 16 digits: 0 to 9 and A to F (A = 10, B = 11, C = 12, D = 13, E = 14, F = 15).

A hex code has the form `#RRGGBB`: **two digits per channel**. The first digit counts sixteens, the second ones.

- `FF` = 15 · 16 + 15 = **255**
- `80` = 8 · 16 + 0 = **128**
- `3A` = 3 · 16 + 10 = **58**, binary `0011 1010`
- `00` = **0**

So `#FF8000` means: red 255, green 128, blue 0. Two hexadecimal digits are exactly **8 bits**, because every digit stands for 4 bits.

## Resolution, colour depth and storage

**Resolution** means: how many pixels does the picture have? You write width × height, for example 640 × 480. **Colour depth** means: how many bits does every pixel have?

More pixels show more detail. With few pixels you see **jagged steps** and coarse squares.

**Storage size** of a picture without compression:

1. pixels = width × height
2. bits = pixels × colour depth
3. bytes = bits / 8

Then you convert to larger units: **1 kB = 1000 bytes**, 1 MB = 1000 kB, 1 GB = 1000 MB. Some programs calculate with 1024: then the units are called **KiB**, MiB and GiB (1 KiB = 1024 bytes). The simulation shows these values in brackets.

**Example Full HD** (1920 × 1080, 24 bits):

- 1920 · 1080 = 2,073,600 pixels
- 2,073,600 · 24 = 49,766,400 bits
- 49,766,400 / 8 = **6,220,800 bytes**, about **6.22 MB**

| Format | Pixels | Storage at 24 bits |
|---|---|---|
| VGA 640 × 480 | 307,200 | 921.6 kB |
| HD 1280 × 720 | 921,600 | about 2.76 MB |
| Full HD 1920 × 1080 | 2,073,600 | about 6.22 MB |
| 4K 3840 × 2160 | 8,294,400 | about 24.9 MB |
| Phone camera 4000 × 3000 | 12,000,000 | 36 MB |

12,000,000 pixels are **12 megapixels** (MP). With 1 bit instead of 24 bits every picture needs only one twenty-fourth: VGA would then need 38,400 bytes.

**Double width and double height** means **four times** as many pixels and four times as much storage. From 32 × 24 to 64 × 48 pixels the storage at 24 bits grows from 2,304 bytes to 9,216 bytes.

Real image files such as PNG or JPEG are usually much smaller, because they are **compressed**.

## Typical misconceptions

| Misconception | Counterexample in the simulation |
|---|---|
| “A picture in a computer is smooth. Only bad pictures have pixels.” | View “Resolution and storage”: with 16 × 12 pixels you see every square. A fine picture is made of pixels too. |
| “Double width and height means double storage.” | The comparison table shows: it is four times as much. |
| “8 bits give 8 colours.” | The display “2⁸ = 256”: every bit doubles the possibilities. |
| “Red and green mixed give brown.” | RGB mixer: light mixes additively, red + green = yellow. |
| “1 means light, 0 means dark.” | Switch the convention: the picture is inverted, the bits stay the same. |
| “Hex codes are secret signs.” | The table shows every channel in decimal, binary and hexadecimal. |
| “A pixel has a fixed size in centimetres.” | The picture area stays the same size. With fewer pixels the squares get bigger. |

## Try it out

1. [Smiley: 64 pixels = 64 bits = 8 bytes](?mode=bits&mu=smiley&gw=8&gh=8&_hide=1): Tap a pixel. Which row changes?
2. [Reading bit sequences: arrow](?mode=bits&mu=pfeil&gw=8&gh=8&_hide=1): Read the bits next to the picture. Then press “Draw row by row” and compare.
3. [Letter A in 5 × 7 pixels](?mode=bits&mu=buchstabe&gw=5&gh=7&_hide=1): How many bits are there? Turn the A into another letter.
4. [Same bits, different meaning](?mode=bits&mu=herz&gw=8&gh=8&inv=1&_hide=1): Here 1 = white. Switch the convention and watch bits and picture.
5. [Draw yourself with numbers in the pixels](?mode=bits&mu=leer&gw=8&gh=8&zi=1&_hide=1): Draw your own sign and read the PBM text.
6. [Game sprite 11 × 8](?mode=bits&mu=invader&gw=11&gh=8&_hide=1): How many bytes does the figure need at 1 bit per pixel?
7. [Gradient with 2 bits: 4 levels](?mode=grau&gm=verlauf&gb=2&zi=1&_hide=1): Which levels are written in the pixels?
8. [Sphere with 4 bits: 16 levels](?mode=grau&gm=kugel&gb=4&_hide=1): Choose 1 bit. What gets lost?
9. [Red + green = yellow](?mode=rgb&r=255&g=255&b=0&hx=%23FFFF00&_hide=1): Change only green. Which colours appear between red and yellow?
10. [All three colours = white](?mode=rgb&r=255&g=255&b=255&hx=%23FFFFFF&_hide=1): Set one channel to 0 and predict the colour.
11. [Orange with only 1 bit per channel](?mode=rgb&r=255&g=128&b=0&hx=%23FF8000&kb=1&_hide=1): The sliders are set to orange, the result is yellow. Why? Then choose 2, 4 and 8 bits.
12. [Coarse picture: 16 × 12 pixels](?mode=aufl&im=foto1&bw=16&ft=24&_hide=1): Tap a pixel and read its values. Increase the resolution step by step.
13. [1 bit: only black and white](?mode=aufl&im=szene&bw=128&ft=1&_hide=1): Which parts of the drawn scene turn white? Compare with 8 bits.
14. [Only 8 colours](?mode=aufl&im=foto2&bw=128&ft=3&_hide=1): Where do you see hard transitions?
15. [Storage for a Full HD picture](?mode=aufl&im=foto3&bw=256&ft=24&fm=fhd&_hide=1): Calculate first yourself and compare with the steps shown.
16. [Practice: 12 kinds of tasks](?mode=ueben&qn=1&_hide=1): six kinds on the basic level, six on the advanced level.

## Tasks

**Basic level**

**1. Count pixels.** The bit sequences `01100110`, `10011001`, `11100111` describe three rows (1 = black). How many black pixels are there? [Check](?mode=bits&mu=leer&gw=8&gh=4&px=6699e700&zi=1&_hide=1)

<details>
<summary>Solution</summary>

4 + 4 + 6 = **14** black pixels. The fourth row of the picture is empty.

</details>

**2. Bits become a picture.** Draw on squared paper: first row `11111111`, then `00011000` seven times. What appears? [Check](?mode=bits&mu=leer&gw=8&gh=8&px=ff18181818181818&_hide=1)

<details>
<summary>Solution</summary>

A bar across the whole width at the top and a stroke in the middle below it: a large **T**.

</details>

**3. Storage of a black-and-white picture.** How many bytes does a picture with 16 × 16 pixels and 1 bit per pixel need? [Check](?mode=bits&mu=leer&gw=16&gh=16&_hide=1)

<details>
<summary>Solution</summary>

16 · 16 = 256 pixels, so 256 bits. 256 / 8 = **32 bytes**. That is four times as much as for 8 × 8 pixels (8 bytes).

</details>

**4. How many shades of grey?** How many levels are there with 4 bits per pixel? [Check](?mode=grau&gm=verlauf&gb=4&_hide=1)

<details>
<summary>Solution</summary>

2 · 2 · 2 · 2 = **16** levels (not 4).

</details>

**5. Mixing light.** Red 0, green 255, blue 255: which colour do you see? [Check](?mode=rgb&r=0&g=255&b=255&hx=%2300FFFF&_hide=1)

<details>
<summary>Solution</summary>

Green and blue light give **cyan**.

</details>

**6. Channel values from the code.** Which values for red, green and blue are in `#3A7FFF`? [Check](?mode=rgb&r=58&g=127&b=255&hx=%233A7FFF&_hide=1)

<details>
<summary>Solution</summary>

`3A` = 3 · 16 + 10 = **58**, `7F` = 7 · 16 + 15 = **127**, `FF` = **255**.

</details>

**Advanced level**

**7. From decimal to hexadecimal.** Write the colour red 200, green 0, blue 0 as a hex code. What is 200 in binary? [Check](?mode=rgb&r=200&g=0&b=0&hx=%23C80000&_hide=1)

<details>
<summary>Solution</summary>

200 / 16 = 12 remainder 8. 12 is `C`, so `C8`. The code is **#C80000**. Binary: **1100 1000** (128 + 64 + 8 = 200).

</details>

**8. Storage of a colour picture.** How much storage does a VGA picture (640 × 480) need with 24 bits and with 8 bits per pixel? [Check](?mode=aufl&im=szene&bw=64&ft=24&fm=vga&_hide=1)

<details>
<summary>Solution</summary>

640 · 480 = 307,200 pixels. At 24 bits that is 3 bytes per pixel: **921,600 bytes = 921.6 kB**. At 8 bits (1 byte per pixel): **307.2 kB**, one third.

</details>

**9. How many bits are needed?** A picture should be able to have 100 different colours. [Similar tasks](?mode=ueben&qn=8&_hide=1)

<details>
<summary>Solution</summary>

2⁶ = 64 is not enough, 2⁷ = 128 is. You need **7 bits** per pixel.

</details>

**10. Levels with 2 bits.** Which level and which grey value result from the grey values 100 and 200? [Check](?mode=grau&gm=verlauf&gb=2&zi=1&_hide=1)

<details>
<summary>Solution</summary>

100 · 4 / 256 = 1.5625, rounded down **level 1**, grey value **85**. 200 · 4 / 256 = 3.125, rounded down **level 3**, grey value **255**.

</details>

**11. Doubling the resolution.** A picture has 32 × 24 pixels and 24 bits. How much storage does it need, and how much with 64 × 48? [32 × 24](?mode=aufl&im=szene&bw=32&ft=24&_hide=1) and [64 × 48](?mode=aufl&im=szene&bw=64&ft=24&_hide=1)

<details>
<summary>Solution</summary>

32 · 24 · 3 bytes = **2,304 bytes**. 64 · 48 · 3 bytes = **9,216 bytes**. That is **four times** as much, because both width and height double.

</details>

**12. Photos on a memory card.** A camera takes pictures with 4000 × 3000 pixels and 24 bits, without compression. How many megapixels is that, and how many such pictures fit on a 32 GB card? [Check](?mode=aufl&im=foto1&bw=256&ft=24&fm=mp12&_hide=1)

<details>
<summary>Solution</summary>

4000 · 3000 = 12,000,000 pixels = **12 MP**. One picture needs 12,000,000 · 3 bytes = 36,000,000 bytes = **36 MB**. 32 GB = 32,000 MB, and 32,000 / 36 ≈ 888.9. So **888 whole pictures** fit (in reality many more, thanks to compression).

</details>

**13. Less colour depth.** How many times does the storage of a black-and-white picture (1 bit) fit into that of a 24-bit picture of the same size? Calculate for Full HD. [Check](?mode=aufl&im=szene&bw=128&ft=1&fm=fhd&_hide=1)

<details>
<summary>Solution</summary>

At 1 bit: 2,073,600 / 8 = 259,200 bytes = **259.2 kB**. At 24 bits: 6,220,800 bytes. 6,220,800 / 259,200 = **24**.

</details>

## Unplugged: without a computer

**Sending pictures by calling them out.**

1. Work in pairs. One person draws a secret picture on a grid of 8 × 8 squares.
2. They call out the bit sequence row by row, for example “0, 0, 1, 1, 1, 1, 0, 0”.
3. The other person draws into an empty grid using only what they hear.
4. Compare both pictures. Where did a mistake happen, and why?
5. Think about it: how many numbers were called out (64)? Is it shorter if you say “four ones”? (This is how a simple **compression** works, run-length encoding.)

**Coloured light with torches.** Tape red, green and blue foil in front of three lamps and shine them on white paper in a dark room. Predict which mixed colour appears. With foils it is often not as pure as on a screen.

**Making pixel pictures.** Use fuse beads or squared paper to make a picture. Write down the rows of every picture as 0 and 1 and swap the notes.

## For teachers

**Use:** The simulation fits the topic of data representation: pictures as bit sequences, greyscale, RGB colours, hexadecimal numbers and storage size. The part on bits and colours works from grade 5. Colour depth, hex codes and storage calculations suit grades 7 to 11.

**Link to educational standards:** In general terms the simulation supports representing information as data, coding and decoding according to agreements, calculating with data sizes and weighing quality against storage.

**Sequence:**

| Stage | Content | Examples and tasks |
|---|---|---|
| Start | pixels and bits, unplugged | “Smiley”, “Arrow”, tasks 1 to 3 |
| Shades of grey | levels and colour depth | “Gradient”, “Sphere”, tasks 4 and 10 |
| Colour | additive mixing, hex code | “Red + green”, tasks 5 to 7 |
| Storage | resolution, colour depth, units | “Full HD”, tasks 8, 11 to 13 |
| Extension | bits needed, mention compression | task 9, calling-out game |

**Differentiation:** The basic level (tasks 1 to 6) works with counting, drawing and simple calculations. Fast learners solve tasks 7 to 13, compare formats and design their own pixel pictures with a matching bit sequence. For support there are the numbers in the pixels, the “row by row” drawing and the calculation steps for storage.

**Always predict first:** Estimate or calculate first, then look it up. This quickly exposes misconceptions such as “double width, double storage”.

**Shared links:** Grid size, drawn picture, colour depth, colour, resolution and picture choice are stored in the link. This way you can hand out your own pixel pictures or collect students' results. No own photos are uploaded.

**Limits of the model:** The storage size is **without compression and without a file header**; real formats such as PNG or JPEG are usually much smaller. For greyscale from colours the simulation uses the simplified weighting Y = 0.299 · R + 0.587 · G + 0.114 · B; screens and formats calculate more precisely (gamma). The colour names only give the nearest basic colour. To shrink a picture, the mean of each block is taken; cameras and programs also use other methods. The grids for drawing have at most 16 × 16 pixels.
