---
description: "Build models from box, cylinder and sphere, view them as a mesh of triangles and cut them into layers for 3D printing. With tasks on two levels."
---

## How does a mug get from the computer onto the table?

You have an idea: a stand for your phone or a tag with a hole. A 3D printer can make such things. But it does not understand a drawing on paper. It needs a **model** in the computer.

You build difficult shapes from simple ones. You have three **basic solids**: box, cylinder and sphere. You can stick them together, take one out of another or keep only what both have in common. This gives a great many shapes.

[Building](?mode=bauen&bm=wuerfel&bs=2) · [Triangle mesh](?mode=netz&nk=kugel&nn=12) · [Layers](?mode=schichten&bm=bruecke&sh=0.2&sn=40&sf=20) · [Practice](?mode=ueben&qn=1)

## The four views

- **Building:** Choose a model under “Template”. Tap a step and change shape, operation, position and sizes. “Add a solid” puts a new one in. Drag the model to turn it.
- **Triangle mesh:** Choose “Solid” and “Parts around”. You see triangles, corners, volume and file size.
- **Layers:** Choose the “Layer height” and move “Printed” from 0 to 100%. You see the slice from above and from the front.
- **Practice:** Twelve kinds of task on two levels. Tap an answer or enter a number under “Your answer”, then “Check”.

## Building

All sizes are in **millimetres**. Every solid gets a **position** and three **sizes**:

- **x** points to the right, **y** to the back, **z** upwards.
- x and y give the **centre** of the solid, z gives its **bottom**.
- Width, depth and height are the sizes. Unequal width and depth turn a circle into an ellipse.
- The **print bed** is at z = 0. A solid with z below 0 would lie under it.

The solids are combined **one after another**. There are three operations:

| Sign | Name | What happens |
|---|---|---|
| + | Union | The new material is added. |
| − | Difference | Everything that lies in the new solid is removed. |
| ∩ | Intersection | Only what was there before and also lies in the new solid stays. |

The first solid is always added. The cube with a hole shows this: a box of 40 × 40 × 40 mm has 64 cm³. You subtract a box of 20 × 20 × 44 mm. It sticks out by 2 mm at the top and bottom, so the hole surely goes right through. **48 cm³** are left.

### The order matters: the mug

| Step | What happens | Volume afterwards |
|---|---|---|
| 1: + cylinder (44 mm wide, 50 mm high) | the cup, still solid | 76.0 cm³ |
| 2: + box | the handle is added | 79.9 cm³ |
| 3: − box | the hole in the handle | 78.6 cm³ |
| 4: − cylinder (36 mm wide, from z = 4) | the cup is hollowed out | 31.8 cm³ |

The handle reaches a little way into the cup. Because hollowing out comes **last**, this piece is removed too. If the handle comes afterwards, it sticks into the mug. The simulation shows this with a longer handle: in the wrong order 35.6 cm³ are left, in the right order 31.8 cm³.

[Mug step by step](?mode=bauen&bm=tasse&bs=1&bh=1) · [Wrong order](?mode=bauen&bm=tasse&bd=z%2B0,0,0,44,44,50;z-0,0,4,36,36,48;q%2B20,0,10,36,8,30;q-27,0,17,10,12,16&bs=3&va=20&vh=55) · [Rounding the die](?mode=bauen&bm=spielwuerfel&bs=2&bh=1)

For the die you intersect a cube with a slightly larger sphere. The corners stick out of the sphere and disappear: 64.0 cm³ become 61.4 cm³.

## Triangle mesh

The computer often stores round things as a **mesh** of many small flat **triangles**. Each triangle has three corners. So a sphere is never truly round.

All three solids in this view are 40 mm wide and high.

- **Cube:** 12 triangles, 8 corners. It fits exactly.
- **Cylinder with n sides:** 4n − 4 triangles. With 12 sides that is 44 triangles and 24 corners.
- **Sphere with n parts:** n/2 rings from bottom to top. With 12 parts that is 120 triangles and 62 corners.

The corners lie on the sphere, the flat triangles between them a little inside. That is why the mesh is always **smaller** than the true sphere:

| Sphere from | Triangles | missing volume | File |
|---|---|---|---|
| 6 parts | 24 | 38.0% | 1.3 kB |
| 12 parts | 120 | 10.9% | 6.1 kB |
| 24 parts | 528 | 2.8% | 26.5 kB |
| 48 parts | 2208 | 0.7% | 110.5 kB |

**More triangles** means more exact but a larger file. The example is the binary **STL format**. It has a header of 84 bytes and 50 bytes per triangle: 84 + 50 · 120 = **6084 bytes**. More on file sizes in [Bits, bytes and amounts of data](../../data-and-encoding/amounts-of-data/).

A mesh must be **closed**, people also say **watertight**. Then every edge belongs to exactly two triangles. If one triangle is missing, 3 edges are open. Then it is no longer clear what is inside and what is outside.

[Coarse sphere](?mode=netz&nk=kugel&nn=6) · [Fine sphere](?mode=netz&nk=kugel&nn=32) · [Cylinder with 12 sides](?mode=netz&nk=zylinder&nn=12) · [Mesh with a hole](?mode=netz&nk=zylinder&nn=12&nl=1)

A mesh of triangles only describes the surface. Pictures made of dots or lines work differently: [Pixels, resolution and colours](../../data-and-encoding/pixels-resolution-colours/) and [Vector and raster graphics](../../data-and-encoding/vector-and-raster-graphics/).

## Layers

A 3D printer with plastic filament builds **from bottom to top**. A program, often called a “slicer”, cuts the model into flat **layers** for this.

**Number of layers = height ÷ layer height**, rounded up. A cube 40 mm high has **200 layers** at a layer height of 0.2 mm.

Usual are 0.1 to 0.3 mm. The coarse values from 1 mm are only here so that you can see the **steps**. Sloping and round surfaces turn into stairs. Thinner layers smooth them, but printing takes longer.

A printer cannot print freely in the air. What overhangs needs **supports** that you break off later. Simplified rule here: undersides flatter than 45° need supports.

The inside is only partly filled (**infill**, for example 20%). The simulation estimates material and time like this:

- Plastic = volume · infill. Supports are loose, counted at 20%.
- Time = plastic ÷ (0.4 mm track width · layer height · 50 mm per second).

These are **assumed values** without idle moves, without separately counted outer walls and without heating up. Real times may differ a lot.

| Template at 0.2 mm and 20% | Layers | Plastic | Supports | Time about |
|---|---|---|---|---|
| Key ring tag | 20 | 0.9 cm³ | none | 4 min |
| Game piece | 260 | 3.8 cm³ | 0.1 cm³ | 16 min |
| Bridge | 160 | 7.5 cm³ | 4.5 cm³ | 50 min |

[Print the tag](?mode=schichten&bm=anhaenger&sh=0.2&sn=100&sf=20) · [Bridge with supports](?mode=schichten&bm=bruecke&sh=0.2&sn=40&sf=20) · [Game piece with coarse layers](?mode=schichten&bm=figur&sh=2&sn=70&sf=20&va=20&vh=12) · [Bridge filled solid](?mode=schichten&bm=bruecke&sh=0.2&sn=100&sf=100)

## Enlarging

What happens if you double **all** sizes? The cube with a hole becomes 80 mm big. Its volume grows from 48 cm³ to **384 cm³**. That is **8 times** as much, because 2 · 2 · 2 = 8. With the same infill it needs 8 times as much material.

If you stretch only one direction to double, the volume only doubles. Do not mix this up with the surface area: with double sizes it grows 4 times. More on volume in [Volume of cuboids](../../../mathematics/area-and-volume/volume-of-cuboids/) and [Prism and cylinder](../../../mathematics/area-and-volume/prism-and-cylinder/).

[Cube with a hole, twice as big](?mode=bauen&bm=wuerfel&bd=q%2B0,0,0,80,80,80;q-0,0,0,40,40,80&bs=1)

## From model to object

1. **Idea:** What should the part be able to do?
2. **Measure:** How big must it be? A calliper helps. A hole and a pin need a little clearance.
3. **Model:** Build from basic solids and check the order.
4. **Export the mesh:** for example as an STL file.
5. **Slice into layers:** choose layer height and infill, check supports.
6. **Print:** only now does the object appear.

**Other people’s models** from the internet are often protected by copyright. Read the licence before you use, change or share them, and name the authors.

**Safety:** The nozzle of a printer is very hot, do not touch it. The print bed can be hot too. Air the room, do not stay right next to a running printer for long and only print with a teacher watching.

## Limits and going further

**No replacement for a CAD program.** There are no tilted solids here (only upright cylinders), no rounded edges and no sketches. At most eight solids are possible. Volumes come from a fine grid and are slightly rounded. **Time is only an estimate.** Sticking to the bed, warping while cooling and the choice of material are missing too. **Other processes:** There are also printers that harden liquid resin with light and others that melt powder. Some need different supports or none at all. Other machines take material away, such as milling machines.

### For older students: build it in Python

The program calculates triangles and file size of a prism, that is a “cylinder” with n sides. Then it checks whether a point lies in the cube with a hole. The simulation tests in the same way whether a point lies in the model: it goes through the steps one after another.

```python
def prism(n):
    triangles = 4 * n - 4
    size = 84 + 50 * triangles
    return triangles, size

for n in [6, 12, 48]:
    t, b = prism(n)
    print(n, "sides:", t, "triangles,", b, "bytes")

def in_cube_with_hole(x, y, z):
    block = abs(x) <= 20 and abs(y) <= 20 and 0 <= z <= 40
    hole = abs(x) <= 10 and abs(y) <= 10 and -2 <= z <= 42
    return block and not hole

print(in_cube_with_hole(0, 0, 20))
print(in_cube_with_hole(15, 0, 20))
```

```text
6 sides: 20 triangles, 1084 bytes
12 sides: 44 triangles, 2284 bytes
48 sides: 188 triangles, 9484 bytes
False
True
```

## Common mistakes

| Mistake | What is right |
|---|---|
| “A hole is a part that you cut out and throw away.” | A hole appears when you subtract a solid. |
| “The order of the steps does not matter.” | Each step only affects what was there before. |
| “z is the centre of the solid.” | z is the bottom, only x and y are the centre. |
| “The computer stores a true sphere.” | The mesh is made of flat triangles and is a bit too small. |
| “Double sizes, double material.” | All sizes times 2 gives 8 times the volume. |
| “A printer prints any shape freely in the air.” | Overhangs need supports or a different position. |
| “Thin layers need more plastic.” | The amount stays, only printing takes longer. |

## Tasks

Guess first. Then open the link. If the results are hidden, tap “Reveal” under “Results”.

**Basic level**

**1. Guess first.** A hole is taken out of a cube. How many cm³ are left? Calculate with the sizes of both steps. [Go to the task](?mode=bauen&bm=wuerfel&bs=2&_hide=1)

<details><summary>Solution</summary>

4 · 4 · 4 = 64 cm³. The hole goes through 40 mm of height: 2 · 2 · 4 = 16 cm³. **48 cm³** are left. The 2 mm that stick out at the top and bottom do not count.

</details>

**2. Height.** How high is the game piece in total? Look at position and height of the solids. [Go to the task](?mode=bauen&bm=figur&bs=3&_hide=1)

<details><summary>Solution</summary>

The sphere starts at z = 28 and is 24 mm high: 28 + 24 = **52 mm**. It is 4 mm inside the neck, which ends at z = 32.

</details>

**3. Guess first.** The cup is already hollow. The third step adds a handle that reaches into the cup. What happens? [Go to the task](?mode=bauen&bm=tasse&bd=z%2B0,0,0,44,44,50;z-0,0,4,36,36,48;q%2B20,0,10,36,8,30;q-27,0,17,10,12,16&bs=2&bh=1&va=20&vh=55&_hide=1)

<details><summary>Solution</summary>

**The handle sticks into the cup.** Choose step 3 to see it. Hollowing out only affects what was there before.

</details>

**4. Layers.** Read height and layer height in the message. How many layers are there? [Go to the task](?mode=schichten&bm=anhaenger&sh=0.2&sn=100&sf=20&_hide=1)

<details><summary>Solution</summary>

4 mm ÷ 0.2 mm = **20 layers**.

</details>

**5. Guess first.** Where does the bridge need supports when printing? [Go to the task](?mode=schichten&bm=bruecke&sh=0.2&sn=100&sf=20&_hide=1)

<details><summary>Solution</summary>

**Under the arch and under the protruding ends of the deck.** There is air below the material.

</details>

**Advanced level**

**6. Guess first.** You double all sizes of the cube with a hole. How many cm³ does it have then, and how often does the old volume fit in? [Go to the task](?mode=bauen&bm=wuerfel&bs=1&_hide=1)

<details><summary>Solution</summary>

48 · 8 = **384 cm³**, so 8 times. [Look](?mode=bauen&bm=wuerfel&bd=q%2B0,0,0,80,80,80;q-0,0,0,40,40,80&bs=1)

</details>

**7. File.** A sphere consists of 16 parts and 8 rings. The number of triangles is 2 · 16 · 7. How large is the STL file? [Go to the task](?mode=netz&nk=kugel&nn=16&_hide=1)

<details><summary>Solution</summary>

2 · 16 · 7 = 224 triangles. 84 + 50 · 224 = **11,284 bytes**, about 11.3 kB.

</details>

**8. Rounding up.** The game piece is 52 mm high, one layer 0.3 mm. How many layers does the printer need? [Go to the task](?mode=schichten&bm=figur&sh=0.3&sn=100&sf=20&_hide=1)

<details><summary>Solution</summary>

52 ÷ 0.3 ≈ 173.3. You round up, otherwise the top piece is missing: **174 layers**.

</details>

**9. Point in the model.** Which points (x | y | z) lie in the material of the mug: (0 | 0 | 2), (0 | 0 | 20), (20 | 0 | 20), (30 | 0 | 20)? [Go to the task](?mode=bauen&bm=tasse&bs=1&_hide=1)

<details><summary>Solution</summary>

In the material lie **(0 | 0 | 2)** (bottom, it is 4 mm thick) and **(20 | 0 | 20)** (wall). (0 | 0 | 20) is in the hollow inside, (30 | 0 | 20) in the hole of the handle.

</details>

**10. Saving supports.** How can you print the bridge without supports? Think about the position in which every layer carries the next. [Go to the task](?mode=schichten&bm=bruecke&sh=0.2&sn=100&sf=20&_hide=1)

<details><summary>Solution</summary>

**Lay it on its side.** Then every layer looks the same. Supports: 0 instead of 4.5 cm³, time about 31 instead of 50 minutes. [Look](?mode=schichten&bm=bruecke&bd=q%2B0,0,0,70,30,24;q-0,-7,-2,40,20,28;q%2B0,14,0,78,6,24&sh=0.2&sn=60&sf=20&va=20&vh=55)

</details>

More tasks: [Start basic level](?mode=ueben&qn=1) · [Start advanced level](?mode=ueben&qn=7)

## What is it good for?

Such models give spare parts, holders, models for lessons, dental splints or parts in engineering. Games and films also use meshes of triangles. If you understand how a model is built, you can plan your own parts and see why a print fails.

## Unplugged

**Building with modelling clay:** Shape a box, a cylinder and a sphere. One person says step by step “add”, “take away” or “only the common part”. The other builds it. Swap two steps and compare.

**Stacking layers:** Draw cross sections of an object on cardboard and glue them on top of each other. Where do stairs appear, where do you need a support?

## For teachers

**Use (draft):** Intended for grades 7 to 10. Prior knowledge: coordinates with positive and negative numbers. **Learning goals:** Break objects into basic solids. Place solids by position and sizes. Explain why the order matters. Describe round things as a triangle mesh. Interpret layers, supports, material and time.

**Lesson plan (draft, 90 minutes):** (1) Start (10 min): How does a mug get from the screen onto the table? (2) Building (30 min): cube, mug, tasks 1 to 3. (3) Mesh (15 min): task 7. (4) Layers (25 min): tasks 4, 5, 10. (5) Discussion (10 min): enlarging, copyright, safety.

**Differentiation:** With little prior knowledge, building and tasks 1 to 5 are enough. Fast groups work on 6 to 10 or design their own part and share the link. **Typical difficulties:** z is read as the centre. A subtracted solid is chosen too short and leaves a thin skin. Doubling is read as double material. **Note on the model (draft):** The sizes are invented. Time and material are rough estimates.
