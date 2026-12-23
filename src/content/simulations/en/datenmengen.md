---
description: "How much storage do texts, pictures, sounds and videos need? Bits and bytes, kB and KiB, putting sizes in order, working out transfer times and tasks to do yourself."
---

## Everything is made of bits

A photo, a song, a message: inside a computer all of this is a long chain of zeros and ones. A single zero or one is called a **bit**. Eight bits together are called a **byte**. With 8 bits you can show 2⁸ = 256 different values.

An **amount of data** only says **how many** bytes something needs. It does not say what these bytes mean. You can practise writing numbers with zeros and ones under [binary numbers](../binary-numbers/). Here you mainly need multiplying and dividing.

[Storage needed](?mode=bedarf&me=bild) · [Units](?mode=einheiten) · [Put in order](?mode=ordnen&on=1) · [Transfer](?mode=dauer) · [Fill the storage](?mode=voll&vs=stick&vc=0.0.0.0) · [Practice](?mode=ueben&qn=1)

## The six views

- **Storage needed:** Under “What is stored?” choose Text, Picture, Sound or Video. Set the values and read the “Calculation”. If you tap a factor, it doubles. “Undo doubling” takes that back. “Compare compressed” shows roughly how small the file can get.
- **Units:** Set “Number” and “Unit”. You see the same amount in all units, on the left in steps of 1000, on the right in steps of 1024. If you tap a unit, the number stays and the unit changes. To convert, simply read the other boxes. The button “Other ladder” switches to the partner unit on the other side, for example from GB to GiB.
- **Put in order:** Tap six files, the smallest first. An axis shows how far apart they are. “New files” brings the next “Round”, “Start again” begins afresh.
- **Transfer:** Choose “File” and “Connection”. Guess first how long it takes. Then press “Play” and watch the race in time lapse. “To the end” jumps to the finish, “Start again” begins afresh.
- **Fill the storage:** Choose a device under “Storage”. With the + and − buttons you load books, songs, photos and films. “Delete everything” empties the device.
- **Practice:** Twelve kinds of task on two levels. Tap an answer or enter a number under “Your answer”, then “Check”. “Next task” moves on.

## Bit, byte and the large units

For short we write **B** for byte and **b** for bit. That is why “MB” has a capital B and “Mbit/s” says bit. There are prefixes for large amounts: **k** (kilo), **M** (mega), **G** (giga) and **T** (tera). Each step is 1000 times as large. There are also units with a small i: KiB (kibibyte), MiB (mebibyte), GiB (gibibyte) and TiB (tebibyte). They count with **1024**, because 1024 is 2¹⁰ and fits bits well.

| Steps of 1000 | This many bytes | Steps of 1024 | This many bytes | 1024 unit larger by |
|---|---|---|---|---|
| 1 kB | 1000 | 1 KiB | 1024 | 2.4% |
| 1 MB | 1 000 000 | 1 MiB | 1 048 576 | 4.9% |
| 1 GB | 1 000 000 000 | 1 GiB | 1 073 741 824 | 7.4% |
| 1 TB | 1 000 000 000 000 | 1 TiB | 1 099 511 627 776 | 10.0% |

The larger the unit, the larger the difference. [Look at 1 KiB](?mode=einheiten&ev=1&eu=KiB) · [Look at 1 TB](?mode=einheiten&ev=1&eu=TB)

**Are gigabytes missing on the stick?** The packet says 64 GB. Some programs only show about 59.6. These are the same bytes, just measured in GiB: 64 000 000 000 ÷ 1 073 741 824 ≈ 59.6. [Look at 64 GB](?mode=einheiten&ev=64&eu=GB)

## How much storage does something need?

The calculation is always a multiplication. First we work **uncompressed**: every value is stored on its own. The file header, that is, extra details at the start of the file, is left out.

**Text.** The simulation counts 1 byte per character, as in simple ASCII. Spaces count too. A book with 300 pages of 2000 characters each needs:

300 · 2000 = 600 000 bytes = **600 kB**

[Work out a book](?mode=bedarf&me=text&pa=300&ch=2000) · Characters such as ä often need more than 1 byte. [Character encoding](../character-encoding/) shows this.

**Picture.** A picture is made of pixels. Each pixel needs as many bits as the **colour depth** says: 1 bit for black and white, 8 bits for 256 colours, 24 bits for about 16.8 million colours.

1920 · 1080 · 24 = 49 766 400 bits, and 49 766 400 ÷ 8 = 6 220 800 bytes ≈ **6.22 MB**\
[Work out a picture](?mode=bedarf&me=bild&re=1920x1080&bd=24) · More on pixels and colours: [pixels, resolution and colours](../pixels-resolution-colours/).

**Sound.** A microphone measures the sound many thousand times every second. What counts are the **samples per second**, the **bits per sample**, the **channels** (mono: 1, stereo: 2) and the seconds. For one minute in stereo:

44 100 · 16 · 2 · 60 = 84 672 000 bits = 10 584 000 bytes ≈ **10.6 MB**\
[Work out one minute of sound](?mode=bedarf&me=ton&sr=44100&sb=16&st=2&se=60)

**Video.** A video is many pictures one after the other. The **frames per second** and the seconds are added to the picture size. Just one second needs:

1920 · 1080 · 24 · 25 = 1 244 160 000 bits = 155 520 000 bytes ≈ **156 MB**\
[Work out one second of video](?mode=bedarf&me=video&re=1920x1080&bd=24&fr=25&se=1) The simulation does not count the sound of the video.

## Doubling: what happens then?

If you double **one** factor, you need twice as much storage. If you double **two** factors, it is 2 · 2 = **4 times** as much. With three factors it is 8 times as much.

Many people think: “Twice as wide and twice as high, so twice as large.” That is not true. Four pictures of the old size fit inside. [Width and height doubled](?mode=bedarf&me=bild&re=1920x1080&bd=24&dx=110) · [Only the width doubled](?mode=bedarf&me=bild&re=1920x1080&bd=24&dx=100)

## Compression: storing smaller

To **compress** means to rewrite data so that it needs less storage. Photos, songs and videos are almost always stored compressed. The simulation uses fixed, rounded guide values:

| Medium | compressed about | Example |
|---|---|---|
| Text | 1/3 | 600 kB become 200 kB |
| Picture | 1/10 | 6.22 MB become 622 kB |
| Sound | 1/10 | 10.6 MB become 1.06 MB |
| Video | 1/200 | 1.56 GB (10 seconds) become 7.78 MB |

How much data really shrinks **depends on the content**. A plain single-colour area becomes tiny, a picture full of fine patterns shrinks much less. [Photo with 12 megapixels](?mode=bedarf&me=bild&re=4000x3000&bd=24&zi=1) · [3 minutes of music](?mode=bedarf&me=ton&sr=44100&sb=16&st=2&se=180&zi=1) · [10 seconds of video](?mode=bedarf&me=video&re=1920x1080&bd=24&fr=25&se=10&zi=1)

## Orders of magnitude

Estimating helps you to notice mistakes. The following sizes are rounded examples. Real files are sometimes larger, sometimes smaller.

| Example | about | Example | about |
|---|---|---|---|
| one letter | 1 byte | photo from a phone | 4 MB |
| one page of text | 2 kB | film, 90 minutes | 4 GB |
| text of a book | 600 kB | full hard drive | 2 TB |

When you compare, look at the **unit first**, then at the number. 900 kB is less than 2 MB. A single photo needs more storage than the text of a whole book. [Put files in order](?mode=ordnen&on=1)

## Transfer: how long does it take?

A **bit rate** says how many bits are transferred every second. It is mostly written in **Mbit/s** (megabits per second). Files, however, are measured in **bytes**. So first you divide by 8:

16 Mbit/s ÷ 8 = 2 MB/s. For a film of 4 GB, that is 4000 MB, this means:

4000 MB ÷ 2 MB/s = 2000 s = **33 min 20 s**

| Connection | Bit rate | in MB/s | Film of 4 GB |
|---|---|---|---|
| weak signal | 2 Mbit/s | 0.25 | about 4 h 27 min |
| basic DSL | 16 Mbit/s | 2 | 33 min 20 s |
| good Wi-Fi | 100 Mbit/s | 12.5 | 5 min 20 s |
| fibre | 1000 Mbit/s | 125 | 32 s |

[Film with basic DSL](?mode=dauer&df=film&dl=b) · [Photo with a weak signal](?mode=dauer&df=foto&dl=a) · [Photo album with good Wi-Fi](?mode=dauer&df=album&dl=c)

## Filling the storage

Does it still fit? You add up all sizes and compare with the storage. Example for a 16 GB stick:

2000 photos · 4 MB = 8 GB, plus 1 film of 4 GB, together 12 GB. 4 GB stay free. [Look at this stick](?mode=voll&vs=stick&vc=0.0.2000.1) The simulation counts 600 kB per book, 5 MB per song, 4 MB per photo and 4 GB per film. [Too much for the stick](?mode=voll&vs=stick&vc=1000.200.1500.3) There 3.6 GB are missing. What would you delete?

## Limits and going further

Pictures, sound and video are counted without a file header. Fixed guide values are used for compression. Real files vary a lot. Real transfers carry extra data and have varying bit rates. They often take longer than calculated. The example sizes are rounded and made up.

### GB or GiB?

The rule is: kB, MB, GB count with 1000, and KiB, MiB, GiB with 1024. Still, some programs show “GB” and count with 1024. This also has to do with habit, because 1024 bytes used to be called “KB”. That is why some school books still say 1 KB = 1024 bytes. Always check what is meant. Which way a particular program counts can change from version to version.

### Checking it in Python

`//` is integer division. `divmod` gives the result and the remainder at once, here minutes and seconds.

```python
width, height, depth = 1920, 1080, 24
bits = width * height * depth
size = bits // 8
print(bits, "bits")
print(size, "bytes")
print(round(size / 1000**2, 2), "MB")
print(round(size / 1024**2, 2), "MiB")

film = 4 * 1000**3                      # bytes
duration = film * 8 / (16 * 1000**2)    # seconds at 16 Mbit/s
minutes, seconds = divmod(int(duration), 60)
print(duration, "s =", minutes, "min", seconds, "s")
```

```text
49766400 bits
6220800 bytes
6.22 MB
5.93 MiB
2000.0 s = 33 min 20 s
```

## Typical mistakes

| Mistake | What is right |
|---|---|
| Confusing bit and byte | 1 byte is 8 bits. |
| “1 MB is a million bits.” | 1 MB is a million **bytes**, that is 8 million bits. |
| “1 kB is always 1024 bytes.” | 1 kB = 1000 bytes, 1 KiB = 1024 bytes. |
| “At 100 Mbit/s I load 100 MB in 1 second.” | 100 Mbit/s is 12.5 MB/s, it takes 8 seconds. |
| “Twice as wide and high means twice as much storage.” | It is four times as much. |
| Comparing only the number, not the unit | 2 GB is far more than 900 MB. |
| “Gigabytes are missing on the stick.” | GB and GiB are different units. |
| “Compression always shrinks by the same amount.” | It depends on the content. |

## Tasks

Think or calculate first. Then open the link. If the results are covered, tap “Reveal” under “Results”.

**Basic level**

**1. Measure a text.** A booklet has 40 pages with 1500 characters each. How many kB does the text need at 1 byte per character? [To the task](?mode=bedarf&me=text&pa=40&ch=1500&_hide=1)

<details><summary>Solution</summary>

40 · 1500 = 60 000 bytes = **60 kB**.

</details>

**2. Predict first.** A picture with 640 × 480 pixels and a colour depth of 8 bits becomes twice as wide and twice as high. How many times as much storage does it need? Then double both factors in the view and reveal. [To the task](?mode=bedarf&me=bild&re=640x480&bd=8&_hide=1)

<details><summary>Solution</summary>

**4 times** as much. Before: 640 · 480 · 8 ÷ 8 = 307 200 bytes ≈ 307 kB. After: 1280 · 960 · 1 byte = 1 228 800 bytes ≈ 1.23 MB.

</details>

**3. Put in order.** Order the six files in your head or on paper, the smallest first. Do not look at the table above. Then reveal the results and tap the files. [To the task](?mode=ordnen&on=3&_hide=1)

<details><summary>Solution</summary>

Short message (150 bytes) < small icon (20 kB) < text of a book (600 kB) < film (4 GB) < large computer game (80 GB) < full hard drive (2 TB).

</details>

**4. Predict first.** A USB stick has 16 GB. How many photos of 4 MB each fit on it? And how many films of 4 GB each? [To the task](?mode=voll&vs=stick&vc=0.0.0.0&_hide=1)

<details><summary>Solution</summary>

16 GB is 16 000 MB. 16 000 ÷ 4 = **4000 photos**. For films: 16 ÷ 4 = **4 films**.

</details>

**5. Units.** How many GB are 250 MB? And how many bytes is that? [To the task](?mode=einheiten&ev=250&eu=MB&_hide=1)

<details><summary>Solution</summary>

250 ÷ 1000 = **0.25 GB**. That is 250 · 1 000 000 = **250 000 000 bytes**.

</details>

**6. Predict first.** A photo album has 100 MB, the connection reaches 16 Mbit/s. Does loading take about 6, 50 or 400 seconds? Then calculate exactly. [To the task](?mode=dauer&df=album&dl=b&_hide=1)

<details><summary>Solution</summary>

16 ÷ 8 = 2 MB/s. 100 ÷ 2 = **50 s**. Anyone who guesses about 6 s has forgotten to divide by 8.

</details>

**Advanced level**

**7. Sound recording.** 30 seconds in mono with 22 050 samples per second and 16 bits per sample. How many MB is that uncompressed? [To the task](?mode=bedarf&me=ton&sr=22050&sb=16&st=1&se=30&_hide=1)

<details><summary>Solution</summary>

22 050 · 16 · 1 · 30 = 10 584 000 bits. Divided by 8: 1 323 000 bytes ≈ **1.32 MB**.

</details>

**8. Video.** A clip lasts 5 seconds: 640 × 480 pixels, 24 bits, 30 frames per second. How large is it uncompressed? And roughly how large at 1/200? [To the task](?mode=bedarf&me=video&re=640x480&bd=24&fr=30&se=5&_hide=1)

<details><summary>Solution</summary>

640 · 480 · 24 · 30 · 5 = 1 105 920 000 bits = 138 240 000 bytes ≈ **138 MB**. Divided by 200 that is about **691 kB**.

</details>

**9. Terabytes in GiB.** A hard drive has 2 TB. How many GiB is that, rounded? [To the task](?mode=einheiten&ev=2&eu=TB&_hide=1)

<details><summary>Solution</summary>

2 000 000 000 000 ÷ 1 073 741 824 ≈ **1863 GiB**. That is about 1.82 TiB.

</details>

**10. Predict first.** A game has 80 GB. Is one hour enough to load it at 100 Mbit/s? [To the task](?mode=dauer&df=spiel&dl=c&_hide=1)

<details><summary>Solution</summary>

**No.** 100 ÷ 8 = 12.5 MB/s. 80 000 MB ÷ 12.5 MB/s = 6400 s, that is about 1 h 47 min.

</details>

**11. Space on the phone.** On an empty 128 GB storage there are 10 films of 4 GB each. How many photos of 4 MB each still fit? [To the task](?mode=voll&vs=handy&vc=0.0.0.10&_hide=1)

<details><summary>Solution</summary>

The films take 40 GB, so 128 − 40 = 88 GB = 88 000 MB are free. 88 000 ÷ 4 = **22 000 photos**.

</details>

**12. Predict first.** One minute of sound has 44 100 samples per second, 16 bits and stereo. Now take 22 050 samples, 8 bits and mono. Which fraction is left? [To the task](?mode=bedarf&me=ton&sr=44100&sb=16&st=2&se=60&_hide=1)

<details><summary>Solution</summary>

Three factors are halved: 1/2 · 1/2 · 1/2 = **1/8**. About 10.6 MB become about 1.32 MB.

</details>

More tasks with changing numbers: [Start basic level](?mode=ueben&qn=1) · [Start advanced level](?mode=ueben&qn=7)

## What is it good for?

You want to know whether a film still fits on the stick. You wonder why uploading takes so long. You send photos and would like to make them smaller. Everywhere it helps to estimate sizes and to tell bits from bytes. Units also matter when you compare offers for internet access or storage.

## Unplugged

**Bits you can touch:** Eight coins are one byte, heads is 1, tails is 0. The class builds a picture of 8 × 8 squares in black and white. How many bytes is that? Then each square gets 2 bits for four colours. How does the space change? Finally, someone describes long equal rows briefly (“5 times black”). That is a simple form of compression.

## For teachers

**Use:** Intended for ages about 10 to 15 (years 5 to 9), and for revision in year 11. “Put in order”, “Fill the storage” and the first tasks can be used without formulas. KiB and MiB, sound, video and transfer time suit years 7 and up better.

**Learning goals:**

1. Work out the amount of data for text, pictures, sound and video and explain the calculation.
2. Convert units, keeping 1000 and 1024 as well as bit and byte apart.
3. Estimate orders of magnitude and put files in order of size.
4. Work out the duration of a transfer from the amount of data and the bit rate.

**Lesson plan (draft, 90 minutes):**

1. Opening (10 min): “What needs more storage, a book or a photo?” Collect guesses.
2. Ordering and units (20 min): the “Put in order” view, then tasks 3 and 5.
3. Storage needed (25 min): text and picture together, doubling with task 2.
4. Transfer (20 min): guess first, then task 6.
5. Filling the storage and wrap-up (15 min): task 4, then the key sentence “Look at the unit first.”

**Differentiation:** Learners with little prior knowledge work with “Put in order”, “Fill the storage” and tasks 1 to 6. Fast groups work out sound and video, compare GB with GiB and check the results with the Python example.

**Typical difficulties:** Bits and bytes are confused, especially with the bit rate. When two factors are doubled, only one doubling is expected. Large numbers without a unit lead to wrong comparisons. The 1024 units are often taken for a fault of the device.
