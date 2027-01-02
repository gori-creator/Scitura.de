---
description: Epigenetics hands-on. The same DNA in different cells, methyl and acetyl groups, transcription factors, tortoiseshell cat, honeybees and the question of what is certain.
---

## What is it about?

A skin cell and a nerve cell of the same person have almost the same DNA. Still they look different and do different things, because they read **different genes**. **Epigenetics** studies marks that influence reading without changing the base sequence and that can be passed on to daughter cells.

### Packing: chromatin

In the nucleus DNA is wound around **histones**. About 147 base pairs around eight histones form a **nucleosome**. DNA and proteins together are called **chromatin**. Densely packed chromatin is hard to read.

| Mark | Where? | Usually linked with |
|---|---|---|
| methyl group | on DNA, in humans almost only on C before G (CpG) | less reading, especially at the promoter |
| acetyl group | on histones | looser chromatin, more reading |

These are rules with exceptions. Histones can also carry other tags.

### Transcription factors

**Transcription factors** are proteins that bind to certain DNA sites. RNA polymerase starts at the **promoter**. **Enhancers** are often far away. When the DNA forms a **loop**, the enhancer comes close to the promoter. How bacteria regulate genes is shown in [Gene regulation in bacteria](../gene-regulation-lac-operon/).

### Passed on at cell division

Replication builds a new strand without methyl groups next to each old one. A **maintenance enzyme** (DNMT1 in humans) recognises the half-marked sites and completes them.

### X inactivation

Female mammals have two X chromosomes. Early in development one of them is largely silenced in each cell, at random. It is visible as the **Barr body**. All daughter cells keep the choice. In the tortoiseshell cat the gene for orange lies on the X. This creates orange and black patches. White fur comes from another gene.

### What is certain?

Most methylation marks are **erased** in germ cells and in the early embryo. That experiences are passed on to grandchildren through epigenetics in humans has not been proven. Findings in animals cannot simply be transferred.

## Controls

- **Same DNA:** tap a cell.
- **Chromatin:** set methyl and acetyl groups with − and +.
- **Transcription factors:** toggle activator, repressor and enhancer.
- **Passed on at cell division:** drag the number of divisions and switch off the enzyme.
- **Tortoiseshell cat:** go through stages 1 to 6 and roll new cats.
- **Queen or worker?:** change food and the enzyme Dnmt3.
- **Is it certain?:** judge eight statements.
- **Practice:** 14 kinds of tasks at two levels.

## Limits of the model

- DNA, nucleosomes and proteins are **models**. Sizes and distances are only approximate or not to scale, the tags are greatly enlarged.
- Openness and amount of mRNA are **model values**. Many more factors act in real cells.
- Passing on is greatly simplified: without the enzyme half remains per division, with the enzyme 98 % in the model.
- In the model the cat chooses among 24 cells. Real embryos have many more cells, and the pattern also depends on how they move.

## Try it out

1. Which gene does the nerve cell read? [Load example](?mode=zellen&zelle=nerv)
2. Condense the chromatin and open it again. [Load example](?mode=chrom&me=7&ac=1)
3. Remove the enhancer. What happens to the loop? [Load example](?mode=tf&enh=0)
4. Switch off the maintenance enzyme. [Load example](?mode=teilung&n=3&enz=0)
5. Follow how the patches of the cat arise. [Load example](?mode=katze&zeit=2)
6. Switch off the enzyme Dnmt3 in the bee larva. [Load example](?mode=biene&dnmt=0)

## Tasks

### Task 1: Same genes

Explain why a liver cell makes albumin and a muscle cell does not. [Load task](?mode=zellen&zelle=leber&_hide=1)

<details>
<summary>Show solution</summary>

Both cells have the albumin gene. In the liver cell it is read strongly, in the muscle cell it stays silent.

</details>

### Task 2: Open or dense?

Predict how the chain behaves with many methyl groups and few acetyl groups. [Load task](?mode=chrom&me=7&ac=1&_hide=1)

<details>
<summary>Show solution</summary>

The chromatin is condensed. Polymerase can hardly reach the DNA and little mRNA is made. The base sequence stays the same.

</details>

### Task 3: The loop

Explain how a distant enhancer can act on the promoter. [Load task](?mode=tf&_hide=1)

<details>
<summary>Show solution</summary>

The activator binds to the enhancer. The DNA forms a loop, and through mediator proteins it reaches the polymerase at the promoter.

</details>

### Task 4: Without the maintenance enzyme

Calculate the share of methyl groups after 3 divisions without the maintenance enzyme. [Load task](?mode=teilung&n=3&enz=0&_hide=1)

<details>
<summary>Show solution</summary>

Half remains per division: 0.5 · 0.5 · 0.5 = 0.125, so 12.5 %.

</details>

### Task 5: The cat

Give reasons why the patches look different in every tortoiseshell cat. [Load task](?mode=katze&zeit=5&seed=23&_hide=1)

<details>
<summary>Show solution</summary>

Which X is silenced is decided at random in each cell. The descendants keep the choice and form a patch. So the pattern differs every time.

</details>

### Task 6: Queen

A larva gets worker food, but Dnmt3 is switched off. What did the experiment show? [Load task](?mode=biene&dnmt=0&_hide=1)

<details>
<summary>Show solution</summary>

Many such larvae became queens, much like after royal jelly. So methylation influences which path development takes.

</details>

### Task 7: Check a claim

“The stress of my grandparents is in my genes.” Assess the statement. [Load task](?mode=sicher&a=4&_hide=1)

<details>
<summary>Show solution</summary>

This has not been proven in humans. Stress does not rewrite the genes themselves, most methylation marks are set anew, and families also share environment and way of life.

</details>

## Ideas for lessons

- **Book model:** Everyone gets the same “cookbook”. Sticky notes mark which recipes are read. The text stays unchanged.
- **String and beads:** Wind a string around wooden balls, tightly and loosely, and compare where the string can still be grabbed.
- **Microscope:** Look at prepared slides with Barr bodies. Do not take samples from students.
- **Speak with care:** Epigenetics does not put blame on parents. Nobody has to talk about their own family. Check promises such as “reprogramme your genes with food” critically.
- **Typical misconceptions:**
  - “Each cell only contains the genes it needs.” – Almost all cells have all genes.
  - “Epigenetics changes the base sequence.” – Only the tags change.
  - “Methylation always means off.” – Mainly at the promoter, and with exceptions.
- **Further:** [Protein synthesis](../protein-synthesis/).
