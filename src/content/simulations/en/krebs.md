---
description: Understand cancer – checkpoints in the cell cycle, accelerator and brake genes, steps in tissue, chance and age, and how treatments work. With tasks.
---

## What is it about?

Body cells divide only when signals ask for it. **Cancer** develops when this control gradually fails in a cell. The cells divide without regulation, grow into neighbouring tissue and can form secondary tumours elsewhere. Cancer is **not contagious**.

Many people know someone who is affected. Many kinds of cancer can be treated well today; it depends on the kind and on when it is found. In Germany, the Cancer Information Service (**Krebsinformationsdienst**) answers questions about cancer.

### Checkpoints

In the cell cycle, G1, S (DNA replication), G2 and M (mitosis) follow one another. At **checkpoints** it is tested whether the cycle may go on. With DNA damage the protein **p53** builds up. Through the protein p21 it stops the step into S phase. Then the damage is repaired, or the cell dies in an orderly way (**apoptosis**). The simulation “Mitosis” shows how mitosis works.

### Accelerator and brake

| | Proto-oncogene | Tumour suppressor gene |
|---|---|---|
| Picture | accelerator | brake |
| Job | promotes division after a signal | slows division, triggers cell death after damage |
| Examples | Ras, Myc | gene for p53 |
| A change takes effect | usually with one allele | usually only when both fail |

The picture has limits: genes are not pedals. They hold plans for proteins that work together in many steps. p53 is altered in about half of all tumours.

### Several steps

As a rule, a single mutation is not enough. Over years to decades several changes come together. A **benign** tumour stays contained. A **malignant** tumour breaks through the basement membrane, grows into neighbouring tissue and can form **metastases**. It also triggers new blood vessels.

### Chance and age

Errors in DNA arise even without an outside cause, for example during replication. Extra load such as UV light or tobacco smoke raises their number. Because changes pile up, cancer is more common in old age. The model uses share = (1 − e^(−u·a))^k with age a, number of steps needed k and the model value u = 0.01 per year.

### Treatments

| Treatment | Approach | acts |
|---|---|---|
| Surgery | cut out the tumour | locally |
| Radiotherapy | damage DNA in the radiation field | locally |
| Chemotherapy | block cell division | throughout the body |
| Targeted therapy | block an altered protein | where the target is found |
| Immunotherapy | support the immune system | throughout the body |

The medical team decides together with the patient which treatment fits. This page gives no recommendations. The simulation “Immune system” shows more about T cells.

## Controls

- **Checkpoints:** drag round the ring through time, switch damage and p53.
- **Accelerator and brake:** tap a pair of chromosomes and change alleles.
- **Steps:** choose the number of changes and set the growth.
- **Chance and age:** drag the age in the chart, set the number of steps and the error rate.
- **Treatments:** choose a treatment.
- **Practice:** 14 kinds of tasks at two levels.

## Limits of the model

- In the model both daughter cells carry the unrepaired error. In real cells it often affects only one of the two.
- All hours, rates, percentages and the error rate are **model values**. They are **not real incidence figures** and no prediction for any person.
- The “cell families” are imagined cells and their descendants, not people.
- Cells and tissue are drawn schematically and not to scale.
- The number and order of changes differ between kinds of cancer. The stages in the tissue are an example for a covering tissue.
- There are further controls besides p53. A cell without p53 may still be stopped later.
- The treatments are greatly simplified and are often combined.

## Try it

1. Let p53 stop the cell. [Load example](?mode=zyklus&t=14)
2. Switch off p53 and see what the daughter cells receive. [Load example](?mode=zyklus&t=27&p53=0)
3. Compare: one allele altered or both. [Load example](?mode=gene&onk=0&sup=1)
4. Follow the way from overgrowth to breakthrough. [Load example](?mode=schritte&n=2&w=8)
5. Compare one and five necessary steps. [Load example](?mode=alter&k=1&a=50)
6. Find out where else chemotherapy acts. [Load example](?mode=therapie&art=chemo)

## Exercises

### Exercise 1: Stop or go on?

A cell has DNA damage in G1 phase, p53 is intact. Predict what happens. [Load task](?mode=zyklus&t=14&_hide=1)

<details>
<summary>Show solution</summary>

p53 builds up and, through p21, stops the step into S phase. The damage is repaired. If that fails, the cell dies.

</details>

### Exercise 2: One allele or two?

Explain why one altered allele is enough for a proto-oncogene but usually not for a tumour suppressor gene. [Load task](?mode=gene&onk=1&sup=1&_hide=1)

<details>
<summary>Show solution</summary>

The altered allele of a proto-oncogene makes a permanently active protein. For a tumour suppressor gene the second, intact allele usually still makes enough braking protein.

</details>

### Exercise 3: Benign or malignant?

Describe the picture and justify whether the tumour is malignant. [Load task](?mode=schritte&n=3&_hide=1)

<details>
<summary>Show solution</summary>

Cells have broken through the basement membrane and grow into the connective tissue. This is the mark of a malignant tumour.

</details>

### Exercise 4: Calculating with the model

Work out the share for k = 5 at a = 50 years and at a = 80 years (u = 0.01). [Load task](?mode=alter&k=5&a=50&_hide=1)

<details>
<summary>Show solution</summary>

a = 50: (1 − e^(−0.5))^5 = 0.3935^5 ≈ 0.94 %. a = 80: (1 − e^(−0.8))^5 = 0.5507^5 ≈ 5.1 %. These are model values.

</details>

### Exercise 5: Blame?

Comment on the sentence “Whoever gets cancer is to blame”. [Load task](?mode=alter&rate=1&_hide=1)

<details>
<summary>Show solution</summary>

The sentence is wrong. Errors in DNA arise even without an outside cause and pile up with age. Extra load raises the risk but decides nothing for any single person.

</details>

### Exercise 6: Why the hair?

Explain why hair can fall out during chemotherapy but not after surgery. [Load task](?mode=therapie&art=chemo&_hide=1)

<details>
<summary>Show solution</summary>

The drugs spread through the whole body and block cell division, also in the hair roots. Surgery acts only where the cut is made.

</details>

### Exercise 7: Are cancer cells always the fastest?

Check the statement “Cancer cells always divide faster than all other cells”.

<details>
<summary>Show solution</summary>

The statement is wrong. Cells of the gut lining and bone marrow divide very often, sometimes more often than many cancer cells. What matters is that cancer cells divide without regulation.

</details>

## Teaching ideas

- **Address it beforehand:** some students have affected family members. Nobody has to talk about it. Name a person to turn to, for example the school counsellor.
- **Checkpoint role play:** one group is the cell, one checks the “DNA” (a copied text). With errors the group stops and corrects.
- **Dice model:** everyone keeps five boxes. In each round roll once per box; a six puts a cross. After how many rounds are the first rows full? This shows chance and accumulation.
- **Sun protection:** compare shade, clothing and sunscreen using UV beads. Never look into the sun.
- **Typical misconceptions:** cancer is contagious; one mutation is enough; every tumour is malignant; people who fall ill are to blame.
