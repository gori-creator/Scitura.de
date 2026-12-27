---
description: "Change drawings made of objects with attributes, magnify vector and raster graphics, understand pixels and anti-aliasing and compare file sizes."
---

## Two ways to store a picture

You want to draw a house and save it. There are two ways.

- **Raster graphic:** The picture is split into many small squares. One square is called a **pixel**. A colour is stored for every pixel.
- **Vector graphic:** A list is stored: “a circle, here, this big, yellow”. The picture is only drawn when it is displayed.

Every thing in the list is called an **object**, for example the sun. Its kind is called its **class**, for example CIRCLE or RECTANGLE. A property such as “radius” is called an **attribute**. The number or word that goes with it is called the **attribute value**.

There is a short way to write this with a dot: **circle1.radius = 4**. Read it as: for the object circle1 the attribute radius has the value 4.

A **drawing program** usually works with vector graphics. A **paint program** usually works with raster graphics. A typical file type for vector graphics is **SVG**. **PNG** and **JPEG** are file types for raster graphics. [Pixels, resolution and colours](../pixels-resolution-colours/) shows how pixels and colours work. You can read more about classes under [objects and classes](../../algorithms-programming/objects-classes/).

[Change the house](?mode=objekte&ov=haus&os=3) · [Magnify the boat](?mode=zoom&ov=boot&ob=k1s4201r10hw75l1e2eg6d1f39b0d266781r25fk43&zr=32&zf=1) · [Rasterise a circle](?mode=raster&rf=kreis&rn=8&rx=2&ry=2) · [Compare storage](?mode=groesse&gm=schild&gw=1000) · [Practice](?mode=ueben&qn=1)

## The five views

- **Objects and attributes:** Choose a “Template”. Tap an object and change its values with − and +. “Next object” moves on, “to front” brings an object to the front. Under “Class for a new object” you pick a class, then “Add object”. “Delete object” and “Restore template” remove something or undo your changes.
- **Magnify:** The same drawing appears twice. Choose the “Magnification” and the “Pixels of the raster graphic”. Tap a place to bring it to the centre.
- **Rasterisation:** Choose a “Figure” and the “Pixels per row”. Switch on “Anti-aliasing”. Tap a pixel or set “Column” and “Row”.
- **Storage size:** Choose a “Motif” and the “Picture width in pixels”.
- **Practice:** Twelve kinds of tasks on two levels. Tap an answer or enter it under “Your answer”, then “Check”. “Next task” moves on.

## Objects and attributes

The drawing area is 32 units wide and 24 units high. The point (0 | 0) is at the **top left**. x counts to the right. **y counts downwards.** This is usual on screens and in SVG. In maths the y-axis points up instead.

| Class | Attributes | Meaning |
|---|---|---|
| CIRCLE | centreX, centreY, radius, colour | centre and radius |
| RECTANGLE | x, y, width, height, colour | top left corner and size |
| TRIANGLE | x, y, width, height, colour | tip at the top, in the middle of a rectangle with these values |
| LINE | startX, startY, endX, endY, colour | two end points, thickness 1 |

The list uses short signs: x, y, r, w (width), h (height), x₂ and y₂. No more than 10 objects fit on the page. The light blue background does not count as an object.

**The order matters.** The list goes from back to front. Every new object is painted over the others. An object can be completely covered. It is still stored. [Where is the sun?](?mode=objekte&ov=haus&ob=k185301r141995d1i6a94&os=1)

For the selected object you also see its line in the SVG file, for example: `<circle cx="28" cy="4" r="2" fill="yellow"/>`.

[Examine the snowman](?mode=objekte&ov=mann&ob=r10kw47l1cf6a6l2kfqa6k1gh500k2ga300r2e2458r3c6818k3gf103k4gj103) · [Empty page](?mode=objekte&ov=haus&ob=&os=0)

## Magnifying

The vector graphic is on the left, the raster graphic on the right (on a phone one below the other). At first they look almost the same. Magnify both.

- The **vector graphic** is recalculated for every size. The edges stay smooth.
- The **raster graphic** only has the stored pixels. Each one becomes a bigger box. No new details appear.

Here every pixel gets the colour found at its centre. With 16 × 12 pixels circles look angular. [Traffic light with 16 × 12 pixels](?mode=zoom&ov=ampel&ob=r1fg287r2b1ag8k1g4203k2g9201k3ge204&zr=16&zf=1)

The file sizes are shown below. The vector graphic needs as many bytes as its SVG text has characters. The raster graphic needs 3 bytes per pixel. For the boat that is 343 bytes against 2.3 kB (with 32 × 24 pixels). Here 1 kB is 1000 bytes.

## Rasterisation

A screen can only show pixels. So a vector graphic has to be converted into pixels too. This is called **rasterisation**.

**Without anti-aliasing** there is a simple rule: a pixel is coloured if its **centre** lies inside the figure or on its edge. Otherwise it stays white. Steps like a staircase appear at the edge. [Circle in 8 × 8 pixels](?mode=raster&rf=kreis&rn=8&rx=2&ry=2)

For the circle in 8 × 8 pixels, 32 pixels are coloured. The area of the circle is about 35.5 boxes.

**With anti-aliasing** the computer checks each pixel at 16 sample points. If 8 of them lie inside the figure, the pixel gets 50% colour. A **mixed colour** of blue and white appears. The steps are then less noticeable. The picture does not get sharper. [Circle with anti-aliasing](?mode=raster&rf=kreis&rn=8&ra=1&rx=2&ry=2)

The slanted bar shows the steps especially well. [Bar without smoothing](?mode=raster&rf=balken&rn=16&rx=8&ry=10) · [Bar with smoothing](?mode=raster&rf=balken&rn=16&ra=1&rx=8&ry=10)

The more pixels per row, the finer the steps. [Circle with 32 pixels per row](?mode=raster&rf=kreis&rn=32&rx=16&ry=3)

## Storage size

Here you compare three motifs. The picture height is always three quarters of the width.

- **Raster graphic:** width times height times 3 bytes. For 1000 × 750 pixels that is 2,250,000 bytes, so 2.25 MB. The motif does not matter.
- **Vector graphic:** number of objects times roughly 50 bytes. The picture width does not matter. The numbers of objects are rough estimates.

| Motif | Objects (estimated) | Vector graphic |
|---|---|---|
| Sign or logo | 10 | 500 bytes |
| Town map | 2000 | 100 kB |
| Photo | 1,000,000 | 50 MB |

So the vector graphic is not always smaller. In a photo the colour changes a little almost everywhere. That would take a huge number of small areas. [Sign](?mode=groesse&gm=schild&gw=1000) · [Photo](?mode=groesse&gm=foto&gw=1000)

Twice as wide and twice as high means four times as many pixels. You can read more under [bits, bytes and amounts of data](../amounts-of-data/).

## Limits and going further

The sizes of the raster graphic are **without compression**. PNG and JPEG usually store pictures much smaller. [Compression with run-length encoding](../run-length-encoding/) shows how packing works.

Real SVG files have a longer beginning. They also know curves and text. Real programs often smooth more precisely than with 4 × 4 sample points. Some programs show magnified pixel pictures blurred instead of as boxes. Even then no new details appear.

### From pixels back to objects

Turning a raster graphic back into objects is called **vectorising**. The program has to guess which pixels together make a shape. This works better for simple drawings than for photos.

### For older students: check it in Python

The program rasterises the circle in the 8 × 8 grid with the centre rule. The centre is (4 | 4), the radius 3.36. For every pixel it checks whether its middle is no further away than that. To do so it compares the square of the distance with the square of the radius.

```python
n = 8
centre_x = 4
centre_y = 4
radius = 3.36

coloured = 0
for row in range(n):
    text = ""
    for column in range(n):
        dx = column + 0.5 - centre_x    # distance of the pixel centre
        dy = row + 0.5 - centre_y
        if dx * dx + dy * dy <= radius * radius:
            text = text + "#"
            coloured += 1
        else:
            text = text + "."
    print(text)
print(coloured, "pixels")
```

```text
........
..####..
.######.
.######.
.######.
.######.
..####..
........
32 pixels
```

These are the same 32 pixels as in the simulation. Change `n`, `centre_x`, `centre_y` and `radius` together to test a finer grid.

## Common mistakes

| Mistake | What is right |
|---|---|
| “Every picture on a computer is made of pixels only.” | A vector graphic stores objects. |
| “A vector graphic has no pixels on the screen.” | It is rasterised to be displayed. |
| “Magnifying a pixel picture shows more.” | The pixels only get bigger. |
| “Anti-aliasing makes the picture sharper.” | It mixes colours at the edge. |
| “A vector graphic is always smaller.” | For photos it is much bigger. |
| “A covered object is deleted.” | It is still stored. |
| Mixing up class and object | CIRCLE is the class, circle1 is an object. |
| “A larger y is further up.” | In this drawing it is further down. |

## Tasks

Think first. Then open the link. If the results are covered, tap “Reveal” under “Results”. For the drawing tasks you need squared paper: 32 squares wide, 24 squares high, zero at the top left.

**Basic level**

**1. Predict first.** The sun in the boat picture is magnified 8 times. What does its edge look like on the left and on the right? [Go to the task](?mode=zoom&ov=boot&ob=k1s4201r10hw75l1e2eg6d1f39b0d266781r25fk43&zr=64&zf=8&zc=q4&_hide=1)

<details><summary>Solution</summary>

In the **vector graphic** the edge stays a smooth curve. In the **raster graphic** it becomes a staircase of boxes. On a phone the vector graphic is at the top and the raster graphic below.

</details>

**2. Draw from the values.** Draw on squared paper what the list describes. What does the picture show? [Go to the task](?mode=objekte&ov=haus&ob=r1acc82d186g63&os=0&_hide=1)

<details><summary>Solution</summary>

A **house**. rectangle1 is orange: corner at (10 | 12), 12 wide, 8 high. triangle1 is red: its tip is at (16 | 6), its base goes from (8 | 12) to (24 | 12).

</details>

**3. Draw a sign.** Draw the three objects in the order of the list. Which one is right at the front? [Go to the task](?mode=objekte&ov=haus&ob=r164kg5k1gc600r2cb823&os=0&_hide=1)

<details><summary>Solution</summary>

A blue rectangle, on it a white circle with centre (16 | 12) and radius 6, on that a red bar. **rectangle2** is right at the front, because it comes last in the list.

</details>

**4. Predict first.** How many pixels are coloured for the circle in 6 × 6 pixels? The dots in the boxes are the pixel centres. [Go to the task](?mode=raster&rf=kreis&rn=6&rx=2&ry=2&_hide=1)

<details><summary>Solution</summary>

**16 pixels.** These are the 16 boxes in the middle (4 × 4). The centres of the outer boxes lie outside the circle.

</details>

**5. Predict first.** A sign is to be 1000 pixels wide. Which file is smaller? Also estimate how much smaller. [Go to the task](?mode=groesse&gm=schild&gw=1000&_hide=1)

<details><summary>Solution</summary>

The **vector graphic** with 500 bytes. The raster graphic needs 2.25 MB. That is 4500 times as much.

</details>

**6. Photo.** What about a photo 1000 pixels wide? Give your reason first. [Go to the task](?mode=groesse&gm=foto&gw=1000&_hide=1)

<details><summary>Solution</summary>

Now the **raster graphic** is smaller: 2.25 MB against 50 MB. A photo would need about a million small areas.

</details>

**Advanced level**

**7. Hidden object.** Draw from the values. In the end one of the objects cannot be seen. Which one? [Go to the task](?mode=objekte&ov=haus&ob=k1gc301r1a6cc4l14ksk8&os=0&_hide=1)

<details><summary>Solution</summary>

**circle1.** It reaches from x = 13 to 19 and from y = 9 to 15. The green rectangle1 reaches from 10 to 22 and from 6 to 18. It is drawn later and covers the circle completely.

</details>

**8. Predict first.** The traffic light is stored with only 16 × 12 pixels. Do all three lamps look the same? [Go to the task](?mode=zoom&ov=ampel&ob=r1fg287r2b1ag8k1g4203k2g9201k3ge204&zr=16&zf=1&_hide=1)

<details><summary>Solution</summary>

**No.** The red and the green lamp become squares of 2 × 2 pixels. The yellow lamp becomes only 2 pixels wide and 1 pixel high. Only these two pixel centres lie inside the circle.

</details>

**9. Calculate first.** The raster graphic of the house has 64 × 48 pixels of 3 bytes each. How many bytes is that? Is the vector graphic smaller? [Go to the task](?mode=zoom&ov=haus&ob=r10iw64k1r5301r27aea2d154i63r39e466r4gc345&zr=64&zf=1&_hide=1)

<details><summary>Solution</summary>

64 · 48 · 3 = **9216 bytes**, so 9.22 kB. The vector graphic needs only 348 bytes. It is much smaller.

</details>

**10. Predict first.** The bar is rasterised with anti-aliasing into 16 × 16 pixels. Without smoothing, 46 pixels would be coloured. With smoothing, do more or fewer pixels have colour? [Go to the task](?mode=raster&rf=balken&rn=16&ra=1&rx=8&ry=10&_hide=1)

<details><summary>Solution</summary>

**More.** 24 pixels are fully coloured and 42 have a mixed colour. That makes 66. Even pixels that the edge only touches slightly get some colour.

</details>

**11. Corner pixel.** Circle in 8 × 8, column 2, row 2. Is it coloured without smoothing? How much colour does it get with smoothing? Estimate first. [Go to the task](?mode=raster&rf=kreis&rn=8&ra=1&rx=2&ry=2&_hide=1)

<details><summary>Solution</summary>

Without smoothing it stays **white**, because its centre lies outside. With smoothing 4 of 16 sample points lie inside the circle. It gets **25%** colour.

</details>

**12. Predict first.** A town map is only 200 pixels wide. Which file is smaller? [Go to the task](?mode=groesse&gm=plan&gw=200&_hide=1)

<details><summary>Solution</summary>

The **raster graphic**, but only just: 90 kB against 100 kB. For large pictures this turns around. At a width of 1000 pixels the raster graphic needs 2.25 MB.

</details>

More tasks with changing numbers: [start basic level](?mode=ueben&qn=1) · [start advanced level](?mode=ueben&qn=7)

## What is it used for?

Logos, signs, fonts and maps are often drawn as vector graphics. Then one file fits a small sticker and a large poster. A cutting plotter also needs outlines, not pixels. Photos come out of the camera as raster graphics. Whoever edits them changes pixels.

## Unplugged

**Picture dictation:** Two people sit back to back. One draws a picture of circles, rectangles, triangles and lines. They only say class and attribute values. The other draws along on squared paper. Compare at the end. Then swap the order of two objects. What changes?

**Raster pictures:** Draw a large circle on squared paper. Colour every square whose middle lies inside the circle. Compare with your neighbours. Then try smaller squares.

## For teachers

**Use:** Intended for grades 5 to 10. Objects, attributes and magnifying suit grade 5 and up. Rasterisation with anti-aliasing and storage calculations fit better from grade 7. The Python program suits older groups.

**Learning goals:**

1. Describe a drawing as objects with attributes and attribute values and change values on purpose.
2. Explain why the order of the objects decides what is in front.
3. Compare vector and raster graphics when magnifying and give reasons for the difference.
4. Describe how an object turns into pixels and what anti-aliasing does.
5. Choose the suitable kind of graphic for a purpose and compare the storage size.

**Lesson plan (draft, 90 minutes):**

1. Opening (15 min): picture dictation.
2. Objects and attributes (25 min): change the house, tasks 2, 3 and 7.
3. Magnifying (15 min): guess first, then tasks 1, 8 and 9.
4. Rasterisation (20 min): tasks 4, 10 and 11.
5. Storage size and wrap-up (15 min): tasks 5, 6 and 12, choose the kind of graphic for a purpose.

**Differentiation:** Students with little prior knowledge draw from values and magnify (tasks 1 to 3, 5 and 6). Fast groups work out file sizes themselves and look for a motif where the smaller file changes with the picture width.

**Typical difficulties:** Class and object are mixed up. y is counted upwards as in maths. A covered object is thought to be deleted. When rasterising, every touched box is coloured instead of deciding by the centre. From one example students conclude that vector graphics are always smaller.
