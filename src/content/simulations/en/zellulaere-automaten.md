---
description: "Game of Life, your own patterns, rules 0 to 255 and a traffic jam model. With tasks on two levels."
---

## A jam without roadworks: how can that happen?

On the motorway everybody suddenly stops. Later the traffic flows again, without roadworks and without an accident. Where did the jam come from? A very simple model gives one possible answer. Every car only looks at the field ahead. If it is free, the car moves on. There are no other rules. Still, a jam appears in dense traffic. Such models are called **cellular automata**. Many cells stand side by side, and each one follows the same small rule. From this rule surprising patterns can arise. Some remind you of the drawings on snail shells.

[Game of Life](?mode=leben&mu=gleiter&ra=ring&n=0) · [Rule](?mode=regel&nb=010110010&gb=3&gs=23&rn=0) · [Draw a pattern](?mode=zeichnen&mz=00000818080000&zn=0) · [One row](?mode=reihe&rr=90&ls=eine&ln=31) · [Traffic jam](?mode=stau&sd=70&st=0) · [Practice](?mode=ueben&qn=1)

## The six views

- **Game of Life:** eight start patterns on a grid. A curve counts the living cells.
- **Rule:** tap a cell and its eight neighbours. Set when a cell is born or survives.
- **Draw a pattern:** your own start pattern on 7 × 7 fields. The simulation classifies what becomes of it.
- **One row:** the rules 0 to 255. Each new row is drawn below the old one.
- **Traffic jam:** cars on a ring road. You set the density.
- **Practice:** twelve kinds of task on two levels. Tap an answer or enter a number under “Your answer”, then “Check”.

In the first five views you go on with “Next step” or “5 steps”, or you play the run.

## What is a cellular automaton?

A cellular automaton has five parts:

| Part | meaning | in the Game of Life |
|---|---|---|
| Grid | many equal cells | a raster of squares |
| States | what a cell can be | alive or dead |
| Neighbourhood | which cells a cell sees | the eight fields around it |
| Rule | which state comes next | depends on the living neighbours |
| Tick | when the change happens | all cells at the same time |

A tick is also called a **generation**. **At the same time** matters: every cell reads the old state of its neighbours. Only then do all of them change at once. Changing them one after the other would give a different pattern. Chance plays no part. The same start always gives the same run. Fixed rules and states also appear in [finite automata](../finite-automata/) and in the [Turing machine](../turing-machine/). There, however, there is only one head or one state. Here many cells calculate at once.

## The Game of Life

John Conway presented the Game of Life in 1970. It is not a “game” with players: you only choose the start. After that everything runs by itself.

| The cell is | living neighbours | in the next generation |
|---|---|---|
| dead | exactly 3 | is born |
| dead | any other number | stays dead |
| alive | 2 or 3 | survives |
| alive | 0 or 1 | dies (too few) |
| alive | 4 to 8 | dies (too many) |

The cell itself does not count as a neighbour. Diagonal fields do count.

**The blinker by hand.** Three living cells (■) lie in a row. The numbers say how many living neighbours each field has.

| Generation 0 | | | | Neighbours | | | | Generation 1 | | |
|---|---|---|---|---|---|---|---|---|---|---|
| □ | □ | □ | | 2 | 3 | 2 | | □ | ■ | □ |
| ■ | ■ | ■ | | 1 | 2 | 1 | | □ | ■ | □ |
| □ | □ | □ | | 2 | 3 | 2 | | □ | ■ | □ |

The middle cell has 2 neighbours and survives. The ends have only 1 and die. The fields above and below have 3: cells are born there. The horizontal row becomes a vertical one, and one generation later it is horizontal again. [Look at the blinker](?mode=leben&mu=blinker&ra=ring&n=0)

**Four kinds of patterns:**

| Kind | behaviour | examples |
|---|---|---|
| still life | never changes | block (4 cells), beehive (6 cells) |
| oscillator | returns after a few generations | blinker (period 2), pulsar (period 3, 48 cells at the start) |
| moving | the same shape at another place | glider (5 cells), spaceship (9 cells) |
| gun | keeps sending out new patterns | glider gun (36 cells) |

The **glider** looks the same again after 4 generations, just one cell further to the right and one further down. No cell moves. The cells only switch on and off, as in a moving light display. The **spaceship** moves 2 cells sideways in 4 generations.

The **glider gun** fires a new glider every 30 generations. A glider has 5 cells. So there are exactly 36 living cells in generation 0, 41 in generation 30 and 46 in generation 60. [Block](?mode=leben&mu=block&ra=ring&n=1) · [Pulsar](?mode=leben&mu=pulsar&ra=tot&n=3) · [Glider](?mode=leben&mu=gleiter&ra=ring&n=4) · [Spaceship](?mode=leben&mu=segler&ra=ring&n=4) · [Gun](?mode=leben&mu=kanone&ra=tot&n=60)

**The edge.** A grid on a screen is finite. You can choose: **everything outside is dead** (a glider that gets there breaks) or **ring** (right continues left, bottom continues at the top). With a dead edge only a block is left of the glider in the end. The pattern “Five cells” also depends on the edge: after 100 generations there are 105 living cells with the ring and 19 with a dead edge. [Glider with ring](?mode=leben&mu=gleiter&ra=ring&n=90) · [Five cells with ring](?mode=leben&mu=fuenfer&ra=ring&n=100) · [Five cells with dead edge](?mode=leben&mu=fuenfer&ra=tot&n=100)

## Changing the rule

Rules are written briefly with **B** (birth) and **S** (survival). The Game of Life is **B3/S23**: birth with 3 neighbours, survival with 2 or 3. In the view “Rule” you tap the numbers. Beside or below the rule a start pattern of 8 cells runs on a ring.

| Name in the simulation | short form | living cells after 30 generations |
|---|---|---|
| Game of Life | B3/S23 | 43 |
| HighLife | B36/S23 | 4 |
| Life without Death | B3/S012345678 | 265 |
| Seeds | B2/S | 131 |

In **Life without Death** no cell ever dies, so the number never gets smaller. In **Seeds** no cell survives: every living cell is dead in the next generation, and new ones are born. Even a small change of the rule changes the run a lot. [Game of Life](?mode=regel&gb=3&gs=23&rn=30) · [HighLife](?mode=regel&gb=36&gs=23&rn=30) · [Life without Death](?mode=regel&gb=3&gs=012345678&rn=30) · [Seeds](?mode=regel&gb=2&gs=&rn=30)

## Drawing your own patterns

In the view “Draw a pattern” you tap cells in a field of 7 × 7. The calculation has no edge. Beside or below it you see a section of 29 × 25 cells. The simulation compares the shape with all earlier generations, at most 100 far. From this follows the classification: still life, blinking, moving, died out or open. Take a straight row and make it longer:

| Cells in the row | What happens? |
|---|---|
| 1 or 2 | dies out at once |
| 3 | blinks with period 2 (the blinker) |
| 4 | a still life of 6 cells from generation 2 on |
| 5 | blinks from generation 6 on, period 2 |
| 6 | dies out in generation 12 |
| 7 | a still life of 24 cells from generation 14 on |

One field more, and everything is different. There is no simple formula that reads the end off the start. Usually you really have to calculate. If no shape comes back even after 100 generations, the simulation says so honestly. What happens after that remains open. [Four in a row](?mode=zeichnen&mz=0000003c000000&zn=2) · [Six in a row](?mode=zeichnen&mz=0000007e000000&zn=12) · [Seven in a row](?mode=zeichnen&mz=0000007f000000&zn=14) · [Five cells, long turmoil](?mode=zeichnen&mz=00000c18080000&zn=100)

## One row: rules 0 to 255

Now the cells lie in a single row. Every cell sees three fields: left, itself and right. The new row is drawn below. So time becomes a picture.

Three fields with two states each give 2³ = 8 neighbourhoods. For each you decide whether the cell is alive (1) or dead (0) afterwards. The neighbourhoods are always written in the same order: 111, 110, …, 000. The eight results in a row are a **binary number**. Its value is the **rule number**. This is how Stephen Wolfram numbered the rules. There are 2⁸ = 256 of them. Take rule 90 as an example:

| Neighbourhood | 111 | 110 | 101 | 100 | 011 | 010 | 001 | 000 |
|---|---|---|---|---|---|---|---|---|
| Result | 0 | 1 | 0 | 1 | 1 | 0 | 1 | 0 |
| Place value | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |

01011010₂ = 64 + 16 + 8 + 2 = **90**. You can practise binary numbers with [binary numbers](../../data-and-encoding/binary-numbers/). The simulation calculates with 63 cells on a ring and 31 rows. The start is a single cell in the middle or a random row.

**Rule 90** (01011010, triangles within triangles) is easy to remember: the new cell is alive if exactly one of the two neighbours (left or right) is alive. In row 8 only 2 cells are alive, in row 31 there are 32. **Rule 30** (00011110) starts with 1, 3, 3, 6 and 4 living cells. It looks like dice, but it is not: the same start gives the same picture (**pseudorandomness**). **Rule 110** (01101110) mixes calm and wild places. It has been proven that with it, and also with the Game of Life, you can compute everything a computer can compute. In practice it would be very slow. With **rule 184** (10111000) a single cell moves to the right. [Rule 30](?mode=reihe&rr=30&ls=eine&ln=31) · [Rule 90](?mode=reihe&rr=90&ls=eine&ln=31) · [Rule 110, random start](?mode=reihe&rr=110&ls=zufall&ln=31) · [Rule 184](?mode=reihe&rr=184&ls=eine&ln=31)

## Traffic jam: rule 184

The ring road has 30 fields. Each is empty (0) or holds a car (1). In one tick a car moves one field to the right if the field ahead is free. Written as a table this gives exactly rule 184. The **density** is the share of occupied fields. At the start the cars are spread at random. This is what it looks like after 30 ticks:

| Density | 10 % | 20 % | 30 % | 40 % | 50 % | 60 % | 70 % | 80 % | 90 % |
|---|---|---|---|---|---|---|---|---|---|
| Cars | 3 | 6 | 9 | 12 | 15 | 18 | 21 | 24 | 27 |
| cars driving in the end | 3 | 6 | 9 | 12 | 15 | 12 | 9 | 6 | 3 |

Up to half density all cars drive in the end. Above that, free fields are missing. Every driving car needs one ahead of it, so at most as many cars can drive as there are free fields. At 70 % only 30 − 21 = 9 fields are free.

**Why does the jam move backwards?** A small ring road with 8 fields and 6 cars:

| Tick | road |
|---|---|
| 0 | 1 1 1 0 1 1 1 0 |
| 1 | 1 1 0 1 1 1 0 1 |
| 2 | 1 0 1 1 1 0 1 1 |
| 3 | 0 1 1 1 0 1 1 1 |

Every gap moves one field to the **left** in each tick, although all cars drive to the right. At the front a car leaves the jam, at the back a new one arrives. The cars change, the jam stays and moves against the direction of travel. In the view you see this as slanting stripes. [Light traffic](?mode=stau&sd=40&st=30) · [Heavy traffic](?mode=stau&sd=70&st=30) · [Half density](?mode=stau&sd=50&st=30)

## Limits of the model

**Cells are coarse.** Every cell knows only a few states, and everything runs in step. **The neighbourhood is fixed:** nobody sees further. **In the jam** each car moves one field or none. Real cars accelerate, brake with different strength, keep different distances and overtake. The model shows that even a simple rule can lead to a jam. It does not predict any real jam. **The grid is finite:** the edge changes the result. Despite its name, **the Game of Life** has little to do with real living things.

## For older students: rebuild it in Python

A row is a list of zeros and ones. The three cells give a number `k` from 0 to 7. The result is the digit of the rule number at position `k`. `row[i - 1]` reaches the last field for `i = 0`, and `% n` turns the end into the beginning: that makes the ring. Later change the 90 to 30 or 110 and compare with the simulation.

```python
def step(row, rule):
    n = len(row)
    new = []
    for i in range(n):
        k = 4 * row[i - 1] + 2 * row[i] + row[(i + 1) % n]
        new.append((rule // 2**k) % 2)
    return new

row = [0] * 15
row[7] = 1
for t in range(4):
    print("".join("#" if z == 1 else "." for z in row))
    row = step(row, 90)
```

Output:

```text
.......#.......
......#.#......
.....#...#.....
....#.#.#.#....
```

## Typical mistakes

| Mistake | What is right |
|---|---|
| “The cells are calculated one after the other.” | All read the old state and change at the same time. |
| “In the Game of Life you have to play along, or there is chance.” | You only choose the start. The same start always gives the same result. |
| “The glider is a thing that moves.” | No cell moves. Only the pattern travels. |
| “Simple rules give simple patterns.” | Rule 30 looks random, rule 110 mixes order and disorder. |
| “A jam needs roadworks or an accident.” | Dense traffic is enough, here above half density. |

## Tasks

Guess first. Then open the link. If the results are hidden, tap “Reveal” under “Results”.

**Basic level**

**1. Guess first, then reveal.** A dead cell has 3 living neighbours. A living cell has 4. What happens to them? [Dead cell](?mode=regel&nb=111000000&gb=3&gs=23&rn=0&_hide=1) · [Living cell](?mode=regel&nb=111110000&gb=3&gs=23&rn=0&_hide=1)

<details><summary>Solution</summary>

The dead cell is **born** (exactly 3). The living cell **dies** (too many neighbours).

</details>

**2. Guess first, then reveal.** Three cells form an L shape: two side by side, one below the left one. What has become of it after one generation? [To the task](?mode=zeichnen&mz=00001810000000&zn=1&_hide=1)

<details><summary>Solution</summary>

A **block** of 4 cells. The fourth corner has exactly 3 neighbours and is born, the other three have 2 and survive. From then on nothing changes.

</details>

**3. Guess first, then reveal.** What does the blinker look like after one generation? How many cells are alive? [To the task](?mode=leben&mu=blinker&ra=ring&n=1&_hide=1)

<details><summary>Solution</summary>

It stands **vertical**. There are still **3** living cells: one old one in the middle and two new ones.

</details>

**4. Rule number.** A rule has these results for 111 to 000: 1, 0, 0, 1, 0, 1, 1, 0. Which number does it have?

<details><summary>Solution</summary>

10010110₂ = 128 + 16 + 4 + 2 = **150**. [Look at rule 150](?mode=reihe&rr=150&ls=eine&ln=15)

</details>

**5. Guess first, then reveal.** 12 cars on 30 fields. How many drive after 30 ticks? [To the task](?mode=stau&sd=40&st=30&_hide=1)

<details><summary>Solution</summary>

All **12**. There are enough free fields, the traffic has sorted itself out.

</details>

**Advanced level**

**6. Guess first, then reveal.** 21 cars on 30 fields. How many drive after 30 ticks? Give a reason. [To the task](?mode=stau&sd=70&st=30&_hide=1)

<details><summary>Solution</summary>

Only **9**. 30 − 21 = 9 fields are free, and every driving car needs one ahead of it.

</details>

**7. A row by hand.** The row 0 0 1 0 0 1 0 0 is closed to a ring. What does the next row look like with rule 90?

<details><summary>Solution</summary>

Every cell is alive if exactly one of the neighbours on the left or right is alive. Result: **0 1 0 1 1 0 1 0**.

</details>

**8. Pulsar with a remainder.** The pulsar has period 3. How many cells are alive in generation 100? The numbers for generations 0, 1 and 2 are 48, 56 and 72. [To the task](?mode=leben&mu=pulsar&ra=tot&n=100&_hide=1)

<details><summary>Solution</summary>

100 ÷ 3 = 33 remainder 1. Generation 100 looks like generation 1: **56** cells.

</details>

**9. Guess first, then reveal.** The edge is dead. What is left of the glider after 90 generations? [To the task](?mode=leben&mu=gleiter&ra=tot&n=90&_hide=1)

<details><summary>Solution</summary>

A **block** of 4 cells at the bottom edge, where the glider ran into it. It is not a glider any more.

</details>

**10. Seeds.** Rule B2/S: the middle cell is dead and has exactly 2 living neighbours. Is it alive afterwards? And what happens to the two neighbours? [To the task](?mode=regel&nb=010000010&gb=2&gs=&rn=0&_hide=1)

<details><summary>Solution</summary>

The middle cell is **born**. The two neighbours **die**, because in Seeds no cell survives.

</details>

More tasks: [start the basic level](?mode=ueben&qn=1) · [start the advanced level](?mode=ueben&qn=7)

## What is it used for?

Cellular automata serve as **models** when many equal parts only react to their neighbours. For **traffic**, rule 184 is a very simple example. In a **forest fire** the cells are tree, fire or ash: a tree catches fire if a neighbour is burning. This way you can play through how a gap can stop the fire. In a similar way you can think about the **spread** of rumours or infectious diseases. Such models help you think. Real predictions need more precise models and real data. Amounts over time are the topic of [system dynamics](../../algorithms-programming/system-dynamics-stocks-flows-feedback/).

## Unplugged

**Game of Life on squared paper:** count the neighbours for every field and draw the next generation on a **new** sheet. Then nobody calculates with cells that have already changed. **People as cells:** standing means alive, sitting means dead. Everyone silently counts their standing neighbours, and on a clap all change at the same time. **Jam with chairs:** chairs in a circle, some of them free. Whoever has a free seat ahead moves on at a clap. Where does the gap move?

## For teachers

**Use (draft):** meant for grades 9 to 13. Prior knowledge: binary numbers up to 255. **Learning goals:** name the parts of a cellular automaton. Apply the rule of the Game of Life. Distinguish still lifes, oscillators and moving patterns. Calculate a rule number. Use the jam model to show how a jam arises from simple rules, and name limits of the model.

**Lesson plan (draft, 45 minutes):** (1) Opening (5 min): a jam without a cause, guesses. (2) Rule and blinker (10 min): the blinker on squared paper, then tasks 1 to 3. (3) Patterns (10 min): draw rows of 3 to 7 cells and guess. (4) Jam (15 min): tasks 5 and 6, talk about limits. (5) Wrap-up (5 min): the five parts of an automaton. Rules 0 to 255 fit into a second lesson.

**Differentiation:** with little prior knowledge the Game of Life and the jam are enough. Fast groups work on tasks 7 to 10 or the Python program. **Typical misconceptions:** the cells change one after the other. There is chance. The glider is a moving object. Simple rules give simple patterns. A jam needs an outside cause. For simultaneous change, drawing on a new sheet helps.
