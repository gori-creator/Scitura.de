---
description: "Pack pictures and text with run-length encoding: count runs, compare bits, find good and bad patterns and reduce colours."
---

## Writing it down more briefly

Imagine a row of squares: first 6 white ones, then 1 black one. You can name every square: white, white, white, white, white, white, black. Or you say: **6 white, 1 black**. That is much shorter, and still nothing is missing.

Equal values directly one after another are called a **run**. For every run you write down the number and the value. So WWWWWWB becomes 6W1B. The method is called run-length encoding. Writing data more briefly is called **packing** or **compressing**.

Here you only need counting and multiplying. A **bit** is a 0 or a 1. [Pixels, resolution and colours](../pixels-resolution-colours/) shows how pictures are made of pixels. You can read more about bits and storage under [bits, bytes and amounts of data](../amounts-of-data/).

[Pack a picture](?mode=bild&pm=flagge&ps=0) · [Pack text](?mode=text&td=packen&tx=AAAABBBCCD) · [Compare pictures](?mode=motive&mm=quer&md=zeilen&mk=4) · [Reduce colours](?mode=verlust&vm=foto&vn=16) · [Practice](?mode=ueben&qn=1)

## The five views

- **Pack a picture:** Choose a “Template”. With “Tapping paints” you pick a colour and tap pixels. “At the end of a row” sets whether a new run starts there. “Next run” packs one run, “Pack everything” packs the whole picture, “Start again” begins anew.
- **Pack text:** Under “Direction” choose **pack** or **unpack**. Enter your “Text (A to Z)” or the “Packed text”. With “Leave out the number 1” you save characters. “Unpack the result” turns the packed text back into the old one.
- **Compare pictures:** Choose a “Picture”. Under “Reading goes” set row by row or column by column. With “Bits for the length” you change how long a run may be.
- **Reduce colours:** Choose a “Picture” and the “Colour levels”. On the left you see the original, on the right the result.
- **Practice:** Twelve kinds of task on two levels. Tap an answer or enter it under “Your answer”, then “Check”. “Next task” moves on.

## Packing a picture

The picture has 7 × 7 = 49 pixels. It is read like a text: row by row, from the top left. The colours are called W (white), B (black), P (purple) and Y (yellow).

**Unpacked**, every pixel needs the same number of bits:

- with at most two colours **1 bit**,
- with three or four colours **2 bits**.

**Packed**, every run needs 3 bits for the length plus the bits for the colour. With 3 bits there are 2 · 2 · 2 = 8 possibilities. So a run can be 1 to 8 pixels long. What is stored is the length minus 1. If an area is longer than 8 pixels, it is split.

Example flag: it has three colours, so 2 bits per pixel. Unpacked that is 49 · 2 = **98 bits**. Packed there are 7 runs: 7B 7B 7P 7P 7P 7Y 7Y. Each needs 3 + 2 = 5 bits, **35 bits** altogether. [The packed flag](?mode=bild&pm=flagge&ps=49)

**How much remains?** Divide packed by unpacked: 35 : 98 is about 0.36. **36 %** remain. Some books state the “compression ratio” the other way round. Here we always say how many per cent remain. Below 100 % the picture has become smaller, above 100 % it has grown.

Packing does not always pay off. On a chess board every pixel has a different colour from its neighbour. 49 bits become 49 runs of 4 bits each, that is **196 bits**. That is 400 %. [The chess board grows](?mode=bild&pm=schach&ps=49)

With “keep counting” a run may go beyond the end of a row. That sometimes saves runs. Try it with the house: [House run by run](?mode=bild&pm=haus&ps=0)

## Packing text

In a text you count equal letters that stand directly next to each other. The number goes in front of the letter.

- **AAAABBBCCD** becomes **4A3B2C1D**. 10 characters become 8. [Pack AAAABBBCCD](?mode=text&td=packen&tx=AAAABBBCCD)
- **KAFFEE** (German for coffee) becomes **1K1A2F2E**. 6 characters become 8. The text has grown longer. [Pack KAFFEE](?mode=text&td=packen&tx=KAFFEE)

Normal words have few equal neighbours. So the method does not do much for them. If you leave out the number 1, KAFFEE becomes KA2F2E. That is 6 characters again. [Without the ones](?mode=text&td=packen&tx=KAFFEE&ts=1)

**Unpacking** goes the other way: write every letter as often as the number in front says. You get exactly the old text. That is why the method is called **lossless**. [Unpack 12W3S9W](?mode=text&td=entpacken&tp=12W3S9W)

Digits are not allowed in the text. Otherwise you could not tell what is a number and what belongs to the text.

## Comparing pictures

Here all pictures have 16 × 16 pixels in two colours. Unpacked that is always 256 bits. A run needs the bits for the length and 1 bit for the colour.

**The direction matters.** Horizontal and vertical stripes have the same amount of black. Read row by row, with 4 bits for the length, you get:

- Horizontal stripes: 16 runs, 80 bits, **31 %**. [Horizontal stripes](?mode=motive&mm=quer&md=zeilen&mk=4)
- Vertical stripes: 128 runs, 640 bits, **250 %**. [Vertical stripes](?mode=motive&mm=laengs&md=zeilen&mk=4)

What counts is not the amount of black. What counts is how often the colour changes in reading direction. For the vertical stripes, also try “column by column”.

**How many bits for the length?** With few bits, long areas often have to be split. With many bits, every short run costs more than necessary. The eight columns show all possibilities. The star marks the best one. For the blank sheet, 8 bits are best: a single run of 9 bits. [Blank sheet](?mode=motive&mm=leer&md=zeilen&mk=8)

## Reducing colours

Now every pixel has one of **16 levels**, so 4 bits. Unpacked, the whole picture needs 16 · 16 · 4 = 1024 bits. Here there are 4 bits for the length.

Photos rarely have long areas with exactly the same level. The landscape photo with 16 levels grows when packed: **122 %**. [Photo with 16 levels](?mode=verlust&vm=foto&vn=16)

A trick helps: you merge neighbouring levels. Then longer runs appear, and every level needs fewer bits. The sphere in the light shows it:

| Levels | Bits per pixel | Runs | Remaining | Error up to |
|---|---|---|---|---|
| 16 | 4 | 133 | 104 % | 0 |
| 8 | 3 | 90 | 62 % | 0.5 |
| 4 | 2 | 51 | 30 % | 1.5 |
| 2 | 1 | 27 | 13 % | 3.5 |

“Error up to” is the largest distance from the original in levels. The percentages always compare with the unpacked original. [Sphere with 4 levels](?mode=verlust&vm=kugel&vn=4)

Merging cannot be undone. It is called **lossy**. The run-length packing afterwards is lossless again.

## Limits and going further

Only the bits for pixels or runs are counted. A real file also stores width, height and the colours. That is not added here.

Real file formats mix several methods. **PNG** packs without loss, but looks for repeated pieces and gives frequent values short codes. **JPEG** is usually lossy and leaves out fine details. Run lengths appear there at most as one step among others.

A Group 3 **fax machine** describes every line as runs of white and black. The colours always alternate, so they need not be sent. In addition, frequent lengths get short codes and rare lengths get long codes. Codes of different lengths are also used by **Huffman coding**.

### Can packing always help?

No. There are fewer short bit sequences than long ones. If a lossless method made every file shorter, two different files would have to look the same when packed. Then you could not tell when unpacking which one was meant.

### When does it pay off?

A black and white picture of 7 × 7 pixels needs 49 bits unpacked. Here a run needs 3 + 1 = 4 bits. 12 runs are 48 bits, which just pays off. 13 runs are 52 bits, which is already too many.

### Check it in Python

The function `pack` goes through the text character by character. If the character matches the last run, that run's number grows by 1. Otherwise a new run starts. `unpack` writes every character as often as the number says.

```python
def pack(text):
    runs = []
    for char in text:
        if runs and runs[-1][1] == char:
            runs[-1][0] += 1               # run gets longer
        else:
            runs.append([1, char])         # new run
    return runs

def unpack(runs):
    text = ""
    for number, char in runs:
        text += number * char
    return text

packed = pack("AAAABBBCCD")
print(packed)
print(unpack(packed))

for word in ["WWWWWWWWBBBWWWWW", "KAFFEE"]:
    short = ""
    for number, char in pack(word):
        short += str(number) + char
    print(short, len(short), "instead of", len(word))
```

```text
[[4, 'A'], [3, 'B'], [2, 'C'], [1, 'D']]
AAAABBBCCD
8W3B5W 6 instead of 16
1K1A2F2E 8 instead of 6
```

## Common mistakes

| Mistake | What is right |
|---|---|
| “Packing makes every file smaller.” | With many short runs it gets bigger. |
| “Packing always loses something.” | Run-length encoding is lossless. |
| “Less black needs less storage.” | What counts is how often the colour changes. |
| “All black pixels are one run.” | A run consists of direct neighbours only. |
| “More bits for the length are always better.” | With short runs they are wasted. |
| “With 3 bits the length goes up to 7.” | The length minus 1 is stored, so it goes up to 8. |
| Forgetting the bits for the colour | Every run needs length and colour. |

## Tasks

Think or calculate first. Then open the link. If the results are covered, tap “Reveal” under “Results”.

**Basic level**

**1. Predict first.** Does packing make the heart smaller or bigger? A new run starts at the end of each row. [Go to the task](?mode=bild&pm=herz&ps=49&_hide=1)

<details><summary>Solution</summary>

**Bigger.** The heart has 17 runs of 4 bits each, that is 68 bits. Unpacked it is 49 bits. 139 % remain.

</details>

**2. Blank sheet.** How many runs does the blank sheet have if every row starts anew? How many bits is that? [Go to the task](?mode=bild&pm=leer&ps=49&_hide=1)

<details><summary>Solution</summary>

**7 runs**, one per row. Each needs 4 bits, **28 bits** altogether instead of 49.

</details>

**3. Pack text.** Write the text with run-length encoding. How many characters do you save? [Go to the task](?mode=text&td=packen&tx=BBBBBBOOOOB&_hide=1)

<details><summary>Solution</summary>

**6B4O1B.** 11 characters become 6. You save 5. The last B is a run of its own.

</details>

**4. Predict first.** Does the German word TASSE (cup) get shorter or longer when packed? [Go to the task](?mode=text&td=packen&tx=TASSE&_hide=1)

<details><summary>Solution</summary>

**Longer.** It becomes 1T1A2S1E. 5 characters become 8.

</details>

**5. Unpack.** Write down the text. Which letter is in position 7? [Go to the task](?mode=text&td=entpacken&tp=5M2I7M1A&_hide=1)

<details><summary>Solution</summary>

MMMMMIIMMMMMMMA. Position 7 holds an **I**.

</details>

**6. Frame.** Guess first: does packing pay off for the frame? Reading goes row by row, with 4 bits for the length. [Go to the task](?mode=motive&mm=rahmen&md=zeilen&mk=4&_hide=1)

<details><summary>Solution</summary>

**Yes.** There are 29 runs of 5 bits each, that is 145 instead of 256 bits. 57 % remain.

</details>

**Advanced level**

**7. Predict first.** For the arrow, a run may go beyond the end of a row. Does the picture grow or shrink? [Go to the task](?mode=bild&pm=pfeil&pe=weiter&ps=49&_hide=1)

<details><summary>Solution</summary>

It **grows**, from 49 to 60 bits (15 runs, 122 %). With a new run in every row it would be 19 runs and 76 bits.

</details>

**8. Predict first.** The random pattern is packed with 4 bits for the length. Does more or less than 100 % remain? [Go to the task](?mode=motive&mm=rausch&md=zeilen&mk=4&_hide=1)

<details><summary>Solution</summary>

**Much more.** There are 109 runs of 5 bits each, that is 545 instead of 256 bits. That is 213 %. Randomness has few long runs.

</details>

**9. Bits for the length.** What is better for the house, 3 or 8 bits for the length? Give a reason first. [Go to the task](?mode=motive&mm=haus&md=zeilen&mk=8&_hide=1)

<details><summary>Solution</summary>

**3 bits.** Then there are 57 runs of 4 bits each, that is 228 bits (89 %). With 8 bits there are 45 runs of 9 bits each, that is 405 bits (158 %). Most runs are short.

</details>

**10. Without the ones.** The number 1 is left out. How long is the German word SCHIFFFAHRT (shipping) when packed? [Go to the task](?mode=text&td=packen&tx=SCHIFFFAHRT&ts=1&_hide=1)

<details><summary>Solution</summary>

**SCHI3FAHRT**, that is 10 characters instead of 11. With all the ones it would be 18 characters.

</details>

**11. Predict first.** The photo has only 4 levels left. Does more or less than half remain when packed? [Go to the task](?mode=verlust&vm=foto&vn=4&_hide=1)

<details><summary>Solution</summary>

**Less.** There are 70 runs of 6 bits each, that is 420 instead of 1024 bits. 41 % remain. In return the colour is off by up to 1.5 levels.

</details>

**12. Predict first.** For the sunset, does packing pay off even with all 16 levels? [Go to the task](?mode=verlust&vm=abend&vn=16&_hide=1)

<details><summary>Solution</summary>

**Yes.** There are only 28 runs of 8 bits each, that is 224 instead of 1024 bits. 22 % remain. The picture has large areas of one colour.

</details>

More tasks with changing numbers: [Start the basic level](?mode=ueben&qn=1) · [Start the advanced level](?mode=ueben&qn=7)

## What is it good for?

Smaller files need less storage and are sent faster. Run lengths work well when there are large areas of one colour. That is the case for drawings, icons or written pages. A fax makes use of it. Knitting and cross-stitch patterns count in the same way: “knit 5, purl 3”.

## Unplugged

**Dictating pictures:** Two people sit back to back. One draws a picture in a grid of 7 × 7 squares. Then they say only the runs, row by row. The other person draws along. Compare both pictures at the end. Then try a chess board. What do you notice while dictating?

**Bead chain:** Make a chain in two colours. Write it down as runs. Another group rebuilds the chain from your note. Which chain has the shortest note?

## For teachers

**Use:** Intended for grades 5 to 10. Packing pictures and text suits grade 5 upwards. Calculations with bits, the bits for the length and reducing colours suit grade 7 upwards. The further material also works for older groups.

**Learning goals:**

1. Write a picture or a text as runs and unpack it again.
2. Calculate how many per cent of the size remain after packing.
3. Explain for which pictures run lengths do not help or even do harm.
4. Tell lossless and lossy compression apart.

**Lesson plan (draft, 90 minutes):**

1. Opening (15 min): dictating pictures.
2. Packing pictures (20 min): view “Pack a picture”, tasks 1, 2 and 7.
3. Packing text (15 min): tasks 3 to 5 and 10.
4. Comparing pictures (20 min): guess first, then tasks 6, 8 and 9.
5. Reducing colours and wrap-up (20 min): tasks 11 and 12, difference between lossless and lossy.

**Differentiation:** Those with little prior knowledge only count runs and characters and stay on the basic level (tasks 1 to 6). Fast groups work out up to how many runs packing pays off. They explain why no lossless method makes every file smaller.

**Typical difficulties:** Equal values that are not next to each other are counted together. The bits for the colour are forgotten. “36 % remain” is read as “36 % saved”. Many expect packing to help every time. Reducing colours is confused with packing.
