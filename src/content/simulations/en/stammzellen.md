---
description: Stem cells and development – from the fertilised egg to the blastocyst, potency, gene switches, iPS cells, regrowth and weighing up embryo research. With tasks.
---

## What is it about?
A human starts as **one** cell, the fertilised egg (**zygote**). It divides, and the daughter cells become nerves, muscles, blood and many other cell types. **Stem cells** are cells that divide and can either renew themselves or become specialised cells.

## Early development
The numbers are rounded textbook values for humans.

| Stage | about day | feature |
|---|---|---|
| zygote | 0 | one cell |
| 2-, 4-, 8-cell stage | 1 to 3 | cells get smaller, the embryo does not grow |
| morula | 4 | compact ball of cells |
| blastocyst | 5 | outer layer of cells, inner cell mass inside |
| implantation | from about 6 | into the lining of the womb |
| germ layers | week 3 | ectoderm, mesoderm, endoderm |

After n rounds of division there are at most

$$N = 2^n$$

cells: 3 rounds give 8, 10 rounds give 1024.

## How versatile is a cell?
- **totipotent:** can form everything, including the part for the placenta (zygote).
- **pluripotent:** can form all body cells, but not a whole human on its own (embryonic stem cell).
- **multipotent:** can form several cell types of one family (blood stem cell).
- **unipotent:** forms only one cell type.

Adults have stem cells too, for example in the gut, skin and bone marrow.

## Same genes, different cells
Specialised cells have not lost their other genes. They simply read different ones. In the model two switch genes A and B inhibit each other:

$$\frac{dA}{dt} = \frac{1}{1 + 9B^2} - A \qquad \frac{dB}{dt} = \frac{1}{1 + 9A^2} - B$$

There are two stable states (much A or much B) with an unstable one in between. A small signal decides.

## Back to the start: iPS cells
Takahashi and Yamanaka turned skin cells into pluripotent cells again with the factors **Oct4, Sox2, Klf4 and c-Myc** (mice 2006, humans 2007). These are **induced pluripotent stem cells**. Yamanaka and Gurdon received the Nobel Prize in 2012. The yield is small: about 1 in 1,000 to 10,000 cells. **c-Myc is an oncogene.** So far few uses are established; much is still research.

## Regrowth
- **Planarian:** pieces grow into whole animals. A new head forms within 1 to 2 weeks.
- **Axolotl:** a whole leg grows back. A **blastema** forms at the wound.
- **Human:** skin, gut and blood are renewed. A leg does not grow back; deep wounds heal with a scar.

## Research on embryos
Law in Germany, as of January 2027:
- Deriving stem cells from embryos is banned (Embryo Protection Act).
- Importing and using embryonic stem cells is banned in principle. Exception: research approved by the Robert Koch Institute, and only with cells derived before 1 May 2007 (section 4 Stem Cell Act).
- A reform is being discussed.

In the view **Weighing up** you assign arguments to values and weigh them yourself. Nothing is judged.

## Controls
- **Egg to tissue:** drag through time, tap cells and follow their descendants.
- **Potency, gene switch:** tap a starting cell and a goal; give a signal or switch off a gene.
- **iPS, regrowth:** tap factors; choose organism and cut, drag through time.
- **Weighing up, practice:** assign cards and set weights; 14 kinds of tasks on two levels.

## Limits of the model
- The cell pictures are **models**. The early blastocyst has 32 cells in the model. Which cell ends up inside or outside is invented for the model.
- The marble run shows only a selection of cell types and leaves out intermediate steps.
- The gene switch is a strongly simplified calculation without particular genes.
- Time in the regrowth view is schematic.

## Try it out
1. Mark one of two cells and follow it to the blastocyst. [Load example](?mode=entw&t=5&m=2)
2. Let the marble roll from the blood stem cell to the nerve cell. [Load example](?mode=potenz&z=blut&ziel=nerv)
3. Give a signal towards A, then one towards B. [Load example](?mode=schalter&sig=10)
4. Leave out c-Myc and compare. [Load example](?mode=ips&f=1110)
5. Cut a planarian into three pieces and drag through time. [Load example](?mode=regen&schnitt=drei&w=60)
6. Assign all six arguments and set your weights. [Load example](?mode=ethik&k=1)

## Tasks
### Task 1: Divisions
How many cells are there at most after 6 rounds of division? [Load task](?mode=entw&t=3&_hide=1)

<details>
<summary>Show solution</summary>

2⁶ = 64.

</details>

### Task 2: Name the stage
Name the stage shown and say how many cells it has. [Load task](?mode=entw&t=4&_hide=1)

<details>
<summary>Show solution</summary>

Morula with 16 cells (about day 4).

</details>

### Task 3: Potency
What potency does the starting cell have, and which cells can it form? [Load task](?mode=potenz&z=blut&ziel=haut&_hide=1)

<details>
<summary>Show solution</summary>

The blood stem cell is multipotent. It forms red and white blood cells and platelets, but no skin cells.

</details>

### Task 4: Switch
The signal pushes gene B. Predict how the cell ends up. [Load task](?mode=schalter&sig=-10&_hide=1)

<details>
<summary>Show solution</summary>

B becomes strongly active, A hardly (about 0.87 and 0.13). Cell type B forms.

</details>

### Task 5: iPS cells
From 2 million skin cells, one iPS cell arises per 10,000 cells. How many is that? Give one reason for caution. [Load task](?mode=ips&f=1111&_hide=1)

<details>
<summary>Show solution</summary>

2,000,000 ÷ 10,000 = 200. Caution: c-Myc is an oncogene.

</details>

### Task 6: Regrowth
Compare regrowth in the axolotl with the healing of a deep wound in humans. [Load task](?mode=regen&tier=axolotl&w=0&_hide=1)

<details>
<summary>Show solution</summary>

In the axolotl a blastema forms and a whole leg grows from it. In humans the wound closes and a scar remains.

</details>

## Ideas for teaching
- **Observe, do not cut:** do not take frog spawn from nature. Many amphibians are protected. Films or permanent slides show the divisions well. No experiments on animals.
- **Microscope:** draw permanent slides of sea urchin embryos or skin sections and name stages or layers.
- **Debate:** assign the argument cards in groups, compare weightings and give reasons, without presenting a majority as the answer.
- **Typical misconceptions:**
  - "Specialised cells have lost the other genes." – They just do not read them.
  - "All stem cells can do everything." – Blood stem cells form only blood cells.
  - "Stem cells exist only in the embryo." – Gut, skin and bone marrow have their own.
  - "Stem cells cure almost every disease today." – Few uses are established.
