---
description: The immune system and vaccination to watch and try out. Defence step by step, antigens and antibodies, memory cells, active and passive immunisation, herd protection and tasks.
---

## What is it about?

The body fights pathogens at three levels.

1. **Barriers** such as skin, mucous membranes and stomach acid keep many pathogens out.
2. **Innate defence** is there from birth. It includes the **phagocytes**, which take up many different pathogens.
3. **Adaptive defence** is aimed at a particular feature of the pathogen, the **antigen**. It includes T cells, B cells and antibodies.

### The defence step by step

The example is an invented virus, pathogen A.

0. Pathogens get in through a wound and infect body cells.
1. A phagocyte takes up pathogens.
2. It displays pieces of them as antigens on its surface.
3. A **T helper cell** recognises the antigen and is activated.
4. It activates the **B cell** whose receptor fits. This cell divides. **T killer cells** are activated too.
5. B cells become **plasma cells**. Their **antibodies** bind to the pathogens.
6. T killer cells destroy infected body cells.
7. **Memory cells** remain.

In reality many of these processes run at the same time.

### Antigens and antibodies

An **antibody** is a Y-shaped protein with two identical binding sites. It binds only to an antigen with a matching shape (**lock-and-key principle**). Antibodies do not kill pathogens themselves. They clump and mark them, and phagocytes clear the clumps away.

The body does not build the antibody after the model of the pathogen. A great many B cells with different receptors exist beforehand. The matching one is selected and multiplies (**clonal selection**).

### First and second contact

| | primary response | secondary response |
|---|---|---|
| antibodies measurable | after about 5 to 10 days | after about 1 to 3 days |
| peak | after about 14 days | after about 7 days |
| amount (model) | 1 | 100 |

These are guide values. The faster and stronger second response is due to memory cells. They do not help against a different pathogen.

### Vaccination

- **Active immunisation:** weakened or dead pathogens, or parts of them, are given. The body makes antibodies and memory cells itself. Protection starts only after days to weeks and often lasts long. It is a precaution and does not cure an illness.
- **Passive immunisation:** ready-made antibodies are given, for example against the toxin of tetanus bacteria. Protection is immediate but lasts only weeks.

### Protection in a group

The number **R₀** tells how many people one ill person infects if nobody is immune. If a share q is immune, the average is only R = R₀ · (1 − q). With R below 1, chains of infection break. So the threshold is 1 − 1/R₀.

| R₀ | 2 | 4 | 5 | 15 |
|---|---|---|---|---|
| threshold | 50% | 75% | 80% | 93.3% |

Measles is a textbook example of a high R₀ of about 12 to 18.

## Limits of the model

- **Colours, shapes and sizes are a model.** An antibody is much smaller than a cell. Real antigens do not have simple geometric shapes.
- The division every 12 hours, the half-life of 21 days and the amounts 1 and 100 are model values.
- After active vaccination the amount of antibodies falls as fast in the model as after passive immunisation. In reality long-lived plasma cells often keep making antibodies for a long time.
- Protection in a group assumes that the vaccine protects completely from infection and that everyone meets everyone equally often. Both are only roughly true in reality.
- The simulation gives **no medical advice** and no vaccination recommendation.

## Try it out

1. Watch what the antibodies do to the pathogens. [Load example](?mode=ablauf&schritt=5)
2. This antibody does not bind. Why? [Load example](?mode=passt&ag=2&ak=3)
3. How many cells develop from one B cell in five days? [Load example](?mode=klon&tag=5)
4. Compare a second contact with the same and with a different pathogen. [Load example](?mode=kurve&t2=40&neu=1)
5. Change the share of immune people and watch the chains. [Load example](?mode=herde&quote=85&r0=4)

## Tasks

### Task 1: Which cells?

Which two cells are touching here, and what is happening? [Load task](?mode=ablauf&schritt=3&_hide=1)

<details>
<summary>Show solution</summary>

A T helper cell recognises the antigen that a phagocyte displays on its surface. This activates the helper cell.

</details>

### Task 2: Lock and key

Which antibody fits the pathogen? [Load task](?mode=passt&ag=3&_hide=1)

<details>
<summary>Show solution</summary>

Antibody 3. Its binding sites have a square notch that fits the square antigens.

</details>

### Task 3: Multiplication

A B cell divides every 12 hours. How many cells are there after 3 days? [Load task](?mode=klon&tag=3&_hide=1)

<details>
<summary>Show solution</summary>

3 days are 6 divisions: $2^6 = 64$ cells.

</details>

### Task 4: Second contact

On day 40 the same pathogen arrives again. Sketch what happens next. [Load task](?mode=kurve&t2=40&_hide=1)

<details>
<summary>Show solution</summary>

After about 2 days the amount rises again and the peak is reached on day 47. In the model it is 100 times as high as the first time. Then the amount slowly falls.

</details>

### Task 5: Passive immunisation

In the model, given antibodies have a half-life of 21 days. What percentage is left after 63 days? [Load task](?mode=impf&art=passiv&itag=63&_hide=1)

<details>
<summary>Show solution</summary>

63 days are three half-life periods: 100% → 50% → 25% → 12.5%.

</details>

### Task 6: Threshold (advanced)

A pathogen has R₀ = 5. 60% are immune. What is R, and is the share enough? [Load task](?mode=herde&quote=60&r0=5&_hide=1)

<details>
<summary>Show solution</summary>

$R = 5 \cdot (1 - 0.6) = 2$. The threshold is $1 - 1/5 = 80\%$. 60% is not enough.

</details>

### Task 7: Antibiotics

Why do antibiotics not help against viruses? [Load task](?mode=ueben&teil=fragen&niv=grund&nr=14)

<details>
<summary>Show solution</summary>

Antibiotics attack parts that only bacteria have, for example the building of the cell wall. Viruses have no cell wall and no metabolism of their own.

</details>

### Task 8: Order

Put the seven steps in the right order. [Load task](?mode=ueben&teil=ordnen&o=5)

<details>
<summary>Show solution</summary>

Pathogens get in, a phagocyte takes them up, the phagocyte shows pieces of antigen, a T helper cell recognises the antigen, the B cell divides, plasma cells release antibodies, memory cells remain.

</details>

## Ideas for lessons

- Lay out the steps with cards and give each cell a job.
- Let students describe the curves of the first and second contact without giving the terms. Then introduce memory cells.
- For protection in a group, guess first, then use “New run” several times to see how much chance matters.
