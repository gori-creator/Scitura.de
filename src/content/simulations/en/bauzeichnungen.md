## What is it about?

A house is three-dimensional, a building plan is flat. To read off all measurements anyway, the building is drawn several times, each time from a different direction. Every drawing is a **parallel projection**: all points are carried onto the drawing plane along parallel rays.

### Three views

Looking exactly at right angles onto the drawing plane gives the three views of orthographic projection:

- **Front view** (elevation): looking from the front. You see length and height.
- **Top view** (plan): looking from above. You see length and width.
- **Side view**: looking from the left. You see width and height.

This simulation uses **first-angle projection**, the convention common in German schools. The plan sits **below** the front view, and the view from the left sits to its **right**. In the plan the front side is at the bottom, in the side view it is on the right. Related points are joined by **projection lines**. A helper line at 45° turns the way from the plan into the side view.

Edges hidden behind a face in a viewing direction are drawn **dashed**.

### The architect's floor plan

A floor plan of a flat is not a top view of the roof. Imagine the house cut horizontally about 1 m above the floor, take off the upper part and look into it from above. Then you see walls, doors and windows. A **vertical section** shows storeys, ceilings and stairs.

### Scale

At a scale of 1 : 100, 1 cm on the plan stands for 100 cm, that is 1 m in reality. At 1 : 50 it is 0.5 m. To find an area, **convert the lengths first** and then multiply. More in the simulation [Scale](../scale-map-and-reality/).

### Oblique drawing

An **oblique drawing** shows a solid spatially in one picture. The front face stays undistorted. Edges running backwards are drawn at an angle $\alpha$ and shortened by a factor $k$.

In school, $\alpha = 45°$ and $k = \tfrac12$ are common. This is a convention, not a law of nature. Textbooks do not use the names **cavalier** and **cabinet projection** consistently. In **isometric** drawing all three edge directions keep their length, and the horizontal edges run at 30°.

### True size

A segment or face appears in **true size** in a view only if it is **parallel** to the drawing plane. A sloping roof surface is parallel to none of the three planes:

- In the plan it appears **shortened**.
- The sloping length $s$ of a gable roof does appear in true length in the gable. By the [Pythagorean theorem](../../geometry/pythagorean-theorem/), $s = \sqrt{h_1^2 + h_2^2}$, where $h_1$ is half the width of the house and $h_2$ the height of the ridge above the eaves.
- The whole surface is visible only after **unfolding** it until it lies flat.

Roof pitch is given in degrees or in percent. Percent means height divided by horizontal length, times 100. So $100\,\%$ is exactly $45°$, not $90°$.

If every roof surface has the same pitch and there is no overhang, then roof surface = ground area : $\cos \beta$. With different pitches the faces must be computed one by one.

### Stairs

The **rise** $s$ is the height of a step, the **going** $a$ its depth. Stairs usually feel comfortable if $2s + a$ is about 63 cm. This is a **rule of thumb** for the stride, not a building regulation.

### Solids made of cubes

A **building plan** states on each square how many cubes are stacked there. It fixes front view, side view and plan. The reverse is not true: several different solids can match the same three views, even with different numbers of cubes.

Related: [Nets of solids](../nets-of-solids/), [Prism and cylinder](../prism-and-cylinder/), [Volume of cuboids](../volume-of-cuboids/).

## Try it out

- [House in three views](?mode=tafeln&body=haus&a=10&b=6&h=3&d=3): follow the projection lines. Where does the ridge appear in the side view?
- [Point on the ridge](?mode=tafeln&body=haus&a=10&b=6&h=3&d=3&pt=9): read off which two measurements of P each view shows.
- [Block with a groove](?mode=tafeln&body=nut&a=10&b=6&h=4&d=3): why is there a dashed line in only one view?
- [Oblique next to isometric](?mode=schraeg&body=quader&a=6&b=6&h=6&al=45&k=0.5&iso=1): which picture looks more like a cube?
- [Double bed in the bedroom](?mode=grundriss&ms=50&rm=schlafen&mo=doppelbett&mx=62&my=8): move the bed. Where does it not fit?
- [Unfold a gable roof](?mode=dach&rt=sattel&ra=10&rb=6&beta=40&kl=0): move the unfold slider and watch the surface.
- [Hip roof](?mode=dach&rt=walm&ra=12&rb=8&beta=35): compare its total surface with a gable roof of the same size.
- [How a floor plan is made](?mode=schnitt&cut=waag): compare top view and floor plan.
- [Same views, different solid](?mode=wuerfel&wb=221/231/122&gleich=1): build a third solid with the same views.

## Exercises

**1. Wall on the plan.** A wall is exactly 7 cm long on a 1 : 50 plan. How long is it in reality? [Load task](?mode=grundriss&ms=50&_hide=1)

<details><summary>Show solution</summary>

1 cm on the plan is 0.5 m. So $7 \cdot 0.5\,\text{m} = 3.5\,\text{m}$.

</details>

**2. Room area.** The living room is 5 m long and 4 m wide. How large is it on a 1 : 100 plan and in reality? [Load task](?mode=grundriss&ms=100&rm=wohnen&_hide=1)

<details><summary>Show solution</summary>

On the plan 5 cm by 4 cm, that is 20 cm². In reality 20 m². The area grows by the factor $100^2 = 10\,000$ when converting.

</details>

**3. Matching a view.** In which view of the gable-roofed house do you see the triangular gable? [Load task](?mode=tafeln&body=haus&a=10&b=6&h=3&d=3&_hide=1)

<details><summary>Show solution</summary>

In the side view. The gable is on the narrow side and parallel to the side plane.

</details>

**4. Oblique drawing.** A cube with edge length 6 cm is drawn with $\alpha = 45°$ and $k = \tfrac12$. How long do you draw the edges running backwards? [Load task](?mode=schraeg&body=quader&a=6&b=6&h=6&al=45&k=0.5&_hide=1)

<details><summary>Show solution</summary>

$6\,\text{cm} \cdot \tfrac12 = 3\,\text{cm}$. The edges of the front face stay 6 cm long.

</details>

**5. Sloping length and roof surface.** A house is 10 m long and 8 m wide, the gable roof is pitched at $35°$. What are the sloping length and the roof surface? [Load task](?mode=dach&rt=sattel&ra=10&rb=8&beta=35&_hide=1)

<details><summary>Show solution</summary>

$s = 4\,\text{m} : \cos 35° \approx 4.88\,\text{m}$. The roof surface is $80\,\text{m}^2 : \cos 35° \approx 97.7\,\text{m}^2$.

</details>

**6. Pitch in percent.** What percentage is a pitch of $45°$? And what does $100\,\%$ mean? [Load task](?mode=dach&rt=pult&ra=10&rb=6&beta=45&_hide=1)

<details><summary>Show solution</summary>

$\tan 45° = 1$, so $100\,\%$. It rises 1 m for every 1 m horizontally. $100\,\%$ is therefore not vertical.

</details>

**7. Stairs.** A flight climbs 2.80 m with 16 equal steps. The going is 28 cm. Does it fit the rule of thumb? [Load task](?mode=schnitt&cut=quer&ge=2&gh=2.8&st=16&au=28&_hide=1)

<details><summary>Show solution</summary>

$s = 280\,\text{cm} : 16 = 17.5\,\text{cm}$. Then $2s + a = 35 + 28 = 63\,\text{cm}$. The stairs fit the rule of thumb.

</details>

**8. Cube solids.** The three views of a cube solid are known. Can there still be several solids? [Load task](?mode=wuerfel&wb=120/310/201&_hide=1)

<details><summary>Show solution</summary>

Yes. For this building plan there are 5 different solids with the same three views, with 10 to 12 cubes.

</details>

### Common misconceptions

- "The top view is the floor plan of the flat." A top view of a house shows only the roof. The architect's floor plan is a section.
- "In an oblique drawing every edge has its real length." The edges running backwards are shortened.
- "The plan shows the size of the roof." Sloping surfaces appear smaller there.
- "A pitch of 100 % means vertical." 100 % is 45°.
- "Three views always fix a solid." Several solids can match.

## Ideas for lessons

- Build solids from interlocking cubes, draw the three views and pass the drawing to another group. Then compare: was the same solid rebuilt?
- Measure your classroom and draw it at 1 : 50. Then move paper cut-outs of the furniture around.
- Before unfolding, let pupils guess whether the roof surface is larger or smaller than the ground area.
- Measure rise and going of a staircase in school and check the rule of thumb.
- Draw the oblique and the isometric picture of the same solid and justify which one to use for what.
