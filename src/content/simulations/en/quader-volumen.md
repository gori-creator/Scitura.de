---
description: Interactive simulation on the volume of cuboids with unit cubes, surface area, units of volume, composite solids, everyday examples and practice tasks.
---

## What is it about?

The **volume** of a solid tells you how many **unit cubes** fit inside. A unit cube with edge length $1\,\text{cm}$ has a volume of $1\,\text{cm}^3$ (one **cubic centimetre**).

For a cuboid you do not have to count the cubes one by one:

- A **row** along the length $a$ consists of $a$ cubes.
- A **layer** on the bottom consists of $b$ such rows, so of $a \cdot b$ cubes.
- The cuboid has $c$ layers on top of each other.

$$
V = a \cdot b \cdot c
$$

Example: A cuboid with $a = 5\,\text{cm}$, $b = 3\,\text{cm}$ and $c = 4\,\text{cm}$ has the volume $V = 5 \cdot 3 \cdot 4\,\text{cm}^3 = 60\,\text{cm}^3$. Since the base area is $G = a \cdot b$, we also have $V = G \cdot c$.

**Units of volume:** A cube with edge length $1\,\text{dm} = 10\,\text{cm}$ holds $10 \cdot 10 \cdot 10 = 1000$ centimetre cubes. That is why the conversion factor for units of volume is $1000$:

$$
1\,\text{m}^3 = 1000\,\text{dm}^3, \qquad 1\,\text{dm}^3 = 1000\,\text{cm}^3, \qquad 1\,\text{cm}^3 = 1000\,\text{mm}^3
$$

For liquids we use **litres**: $1\,\text{l} = 1\,\text{dm}^3$ and $1\,\text{ml} = 1\,\text{cm}^3$.

**Surface area:** a cuboid has six rectangular faces, two of each size: top and bottom ($a \cdot b$), front and back ($a \cdot c$), left and right ($b \cdot c$). Unfolding it gives a **net**. The surface area is the sum of all six faces:

$$
S = 2 \cdot (a \cdot b + a \cdot c + b \cdot c)
$$

Surface area is measured in units of area ($\text{cm}^2$), volume in units of volume ($\text{cm}^3$).

## Try it

1. Press **Fill** and count along: first one row cube by cube, then whole rows, then whole layers.
2. Drag the marked corners of the glass box to change length, width and height.
3. One litre: [cube with 10 cm edges](?a=10&b=10&c=10&fill=voll)
4. **Surface area and net:** [look at the six faces](?mode=surface). More about nets: [nets of solids](../nets-of-solids/).
5. **Same number of cubes:** [24 cubes, six cuboids](?mode=gleich). Tap a cuboid. Which one needs the least paper? [48 cubes](?mode=gleich&sn=48&sk=9)
6. **Solids made of cuboids:** [split the L shape](?mode=teile) or [fill the hole](?mode=teile&tk=loch&tw=erg).
7. **Units:** [cm³ in 1 dm³](?mode=einheit) and [dm³ in 1 m³](?mode=einheit&ez=dm&es=voll).
8. **Doubling edges:** [one edge](?mode=mal) or [all three](?mode=mal&fa=2&fb=2&fc=2).
9. **In real life:** [fish tank](?mode=alltag), [packing a parcel](?mode=alltag&al=paket), [sandpit](?mode=alltag&al=sand), [swimming pool](?mode=alltag&al=becken).
10. **Practise:** [classics](?mode=quiz&q=1), [basics](?mode=quiz&nv=1&q=1), [advanced](?mode=quiz&nv=2&q=1). Prisms and round solids come later: [prism and cylinder](../prism-and-cylinder/).

## How to use it

- Choose the view under “Topic”.
- “Counting aid and results” shows or hides the results. Guess first, then check.
- The buttons below the picture start a movement: fill, pull apart, build, pack.
- When practising, enter your number under “Your answer” and tap “Check”. For “Is that right?” tap an answer.

## Limits of the model

- All edges are whole numbers (except the sandpit and some practice tasks).
- The walls of tank, carton and pool are drawn thin. Real walls take up space too.
- All boxes are packed the same way round. Mixing directions may fit more boxes.
- The sizes of die, milk carton and table are approximate.
- “About 6 bathtubs” is an estimate: bathtubs differ in size.

## Tasks

### Task 1: Counting cleverly

How many unit cubes fit into a cuboid with $a = 6\,\text{cm}$, $b = 4\,\text{cm}$ and $c = 3\,\text{cm}$? Describe how you count. [Load the task](?a=6&b=4&c=3&fill=reihe&count=0&_hide=1)

<details>
<summary>Show solution</summary>

One row has 6 cubes, one layer $4 \cdot 6 = 24$ cubes, three layers $3 \cdot 24 = 72$ cubes. So $V = 72\,\text{cm}^3$. [Show solution](?a=6&b=4&c=3&fill=voll)

</details>

### Task 2: Same volume, different paper

You have 36 cubes with 1 cm edges. Build all possible cuboids. Which one needs the least paper? [Load the task](?mode=gleich&sn=36&_hide=1)

<details>
<summary>Show solution</summary>

There are eight cuboids. $4 \cdot 3 \cdot 3$ needs the least paper: $S = 2 \cdot (12 + 12 + 9)\,\text{cm}^2 = 66\,\text{cm}^2$. The more the cuboid looks like a cube, the less paper it needs. [Show solution](?mode=gleich&sn=36&sk=8)

</details>

### Task 3: The L shape

Work out the volume of the L shape in two ways. [Load the task](?mode=teile&tz=0&_hide=1)

<details>
<summary>Show solution</summary>

Split up: $8 \cdot 3 \cdot 2 + 3 \cdot 3 \cdot 4 = 48 + 36 = 84\,\text{cm}^3$. Fill the gap: $8 \cdot 3 \cdot 6 - 5 \cdot 3 \cdot 4 = 144 - 60 = 84\,\text{cm}^3$. [Show solution](?mode=teile&tw=erg)

</details>

### Task 4: Why 1000?

How many cubes with 1 cm edges fit into a cube with 10 cm edges? Explain with row and layer. [Load the task](?mode=einheit&es=reihe&_hide=1)

<details>
<summary>Show solution</summary>

One row: 10. One layer: $10 \cdot 10 = 100$. Ten layers: $10 \cdot 100 = 1000$. So $1\,\text{dm}^3 = 1000\,\text{cm}^3$. [Show solution](?mode=einheit&es=voll)

</details>

### Task 5: All edges doubled

A cuboid is 5 cm long, 3 cm wide and 4 cm high. All edges are doubled. How often does the old cuboid fit into the new one? What happens to the surface area? [Load the task](?mode=mal&fa=2&fb=2&fc=2&_hide=1)

<details>
<summary>Show solution</summary>

It fits $2 \cdot 2 \cdot 2 = 8$ times: $60\,\text{cm}^3$ become $480\,\text{cm}^3$. The surface area only becomes 4 times as big: $94\,\text{cm}^2$ become $376\,\text{cm}^2$. [Show solution](?mode=mal&fa=2&fb=2&fc=2)

</details>

### Task 6: The fish tank

A fish tank is 60 cm long and 30 cm wide. The water is 25 cm high. How many litres is that? How long does filling take at 10 l per minute? [Load the task](?mode=alltag&_hide=1)

<details>
<summary>Show solution</summary>

$V = 6 \cdot 3 \cdot 2.5\,\text{dm}^3 = 45\,\text{dm}^3 = 45\,\text{l}$. $45 \div 10 = 4.5$ minutes, that is 4 minutes and 30 seconds. [Show solution](?mode=alltag)

</details>

### Task 7: Packing a parcel

Boxes of 12 cm × 8 cm × 6 cm go into a carton (40 cm × 30 cm × 20 cm). How many fit? What changes if you turn the boxes? [Load the task](?mode=alltag&al=paket&_hide=1)

<details>
<summary>Show solution</summary>

This way round: $3 \cdot 3 \cdot 3 = 27$ boxes. Turned (8 cm along the length, 12 cm along the width): $5 \cdot 2 \cdot 3 = 30$ boxes. [Show turned boxes](?mode=alltag&al=paket&pd=1)

</details>

## Ideas for teaching

- **Use:** around years 5/6: volume with unit cubes, surface area, units of volume including litres.
- **Act first, then calculate:** hand out 24 linking cubes and let pupils build all cuboids. Then compare with “Same number of cubes”.
- **Build a feeling for size:** make a metre cube from sticks. How many milk cartons fit in?
- **Task mode:** with `&_hide=1` all results disappear. The class guesses first.
- **Common misconceptions:**
  - “1 m³ is 100 dm³” (as with areas or lengths). The cube inside the cube shows 10 · 10 · 10.
  - “Double edges, double volume.” The eight copies disprove it.
  - “Same volume means same surface area.” The 24 cubes disprove it.
  - Hidden cubes are forgotten when counting in a picture.
  - Volume and surface area get mixed up (counting outside instead of filling inside).
