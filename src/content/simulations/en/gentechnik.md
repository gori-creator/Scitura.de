---
description: PCR and gel electrophoresis to try out. Copy DNA cycle by cycle, cut it with restriction enzymes, separate it in a gel, read bands and compare genetic fingerprints.
---

## What is it about?

Some DNA samples are tiny. **PCR** (polymerase chain reaction) copies a chosen section many times. **Gel electrophoresis** separates DNA pieces by length. Together they are two basic tools of genetic engineering and DNA analysis.

### One PCR cycle

| Step | Temperature | Time (example) | What happens |
|---|---|---|---|
| Separate | 95 °C | 30 s | Heat separates the two strands. |
| Bind | 55 °C (50 to 65 °C) | 30 s | The primers bind to their matching site. |
| Extend | 72 °C | 60 s | The polymerase adds nucleotides to the 3′ end. |

Besides the template DNA the tube contains two **primers**, a heat stable **DNA polymerase**, **nucleotides** (building blocks) and a **buffer**. The primers set which section gets copied. The polymerase does not separate the strands. Heat does.

### Doubling

After $n$ cycles one double strand ideally becomes $2^n$ double strands.

| $n$ | double strands ($2^n$) |
|---|---|
| 10 | 1024 |
| 20 | 1,048,576 |
| 30 | 1,073,741,824 |

The first new strands are open-ended, because the polymerase keeps building as long as the template lasts. From the third cycle there are double strands whose two strands both have exactly the target length. Their number is $2^n - 2n$. After many cycles nearly all pieces are target pieces. From about cycle 25 to 30 the amount hardly grows: primers and nucleotides run short and the enzyme weakens.

### Cutting DNA

**Restriction enzymes** cut DNA at a certain recognition sequence. It reads the same on both strands (palindrome).

| Enzyme | Cut | Ends |
|---|---|---|
| EcoRI | G^AATTC | sticky, overhang AATT |
| HindIII | A^AGCTT | sticky, overhang AGCT |
| SmaI | CCC^GGG | blunt |

The lengths of all pieces add up to the original length.

### Gel electrophoresis

DNA is **negatively charged** because of its phosphate groups. In an electric field it moves through the agarose gel to the **plus pole**. The charge per length is the same for all pieces. Small pieces get through the mesh more easily and run farther. In the model the distance falls linearly with $\lg(L)$:

$$s = a - b \cdot \lg L$$

A **size marker** with known lengths (10,000, 5000, 3000, 2000, 1000, 500 and 250 bp) gives the reference line. More agarose separates small pieces better.

### Genetic fingerprint

At certain places in the DNA short sections repeat (**STR**). The number of repeats differs between people. At every locus each person has two lengths, one from the mother and one from the father. If both are equal you see only one band. Relationships between animals can be tested in the same way. Only lengths are compared. The pattern says nothing about looks or traits.

If one locus matches by chance in a share $p$ of all people, then $k$ independent loci match by chance in a share $p^k$. With $p = 0.1$ and $k = 6$ that is one in a million.

## Controls

- **One PCR cycle:** tap one of the three steps or press play.
- **Cycle by cycle:** change the number of cycles, view linear or logarithmic.
- **What is missing in the tube?** tap an ingredient to leave it out.
- **Cutting DNA:** choose an enzyme.
- **Running the gel:** change voltage and agarose, then use the light table.
- **Reading the bands:** drag the line onto the band with mouse or finger.
- **Genetic fingerprint:** tap a person or a male dog to compare.
- **Practice:** tasks on two levels.

## Limits of the model

- Primers and section are much **shortened**. Real primers have about 18 to 25 bases.
- The model ignores errors of the polymerase.
- Colours of bases, enzymes and bands are **model colours**. DNA is only visible with a dye.
- The gel distances are simplified. In real gels large pieces separate less well.
- The number with saturation is a simple model calculation.
- The fingerprint is a **made-up example**. Real reports use more loci and statistics. A match only shows that the trace can fit, not what happened.
- The simulation is **no instruction** for a lab at home.

## Try it

1. Follow the three steps of a cycle. At which end does the new strand grow? [Load example](?mode=pcr&t=80)
2. Count the target pieces after three cycles. [Load example](?mode=zyklen&n=3)
3. Look at the saturation on the logarithmic scale. [Load example](?mode=zyklen&n=30&log=1)
4. Leave out one primer. Why is there no band? [Load example](?mode=mix&prim=1&z=100)
5. Compare the ends with EcoRI and SmaI. [Load example](?mode=schnitt&enzym=smai&z=100)
6. Run the gel with much agarose. [Load example](?mode=gel&agarose=20&z=100&licht=1)

## Tasks

### Task 1: Which temperature?

At which temperature do the strands separate, and at which do the primers bind? [Load task](?mode=pcr&t=20&_hide=1)

<details>
<summary>Show solution</summary>

Separation at about 95 °C, binding at about 55 °C. Extension takes place at 72 °C.

</details>

### Task 2: Doubling

How many double strands ideally come from one double strand after 20 cycles? [Load task](?mode=zyklen&n=20&_hide=1)

<details>
<summary>Show solution</summary>

$2^{20} = 1{,}048{,}576$.

</details>

### Task 3: Target pieces

How many double strands made of two target pieces are there after 5 cycles? [Load task](?mode=zyklen&n=5&_hide=1)

<details>
<summary>Show solution</summary>

$2^5 - 2 \cdot 5 = 32 - 10 = 22$.

</details>

### Task 4: One primer only

What happens if only one of the two primers is in the tube? [Load task](?mode=mix&prim=1&z=100&_hide=1)

<details>
<summary>Show solution</summary>

Only one strand is copied in each cycle. The amount grows linearly, after 30 cycles there are only about 30 new strands per template. The gel shows no band.

</details>

### Task 5: Pieces after cutting

A linear piece of 5000 bp is cut with EcoRI at two sites. Two pieces are 1200 bp and 2500 bp long. How long is the third one? [Load task](?mode=schnitt&enzym=ecori&z=100&_hide=1)

<details>
<summary>Show solution</summary>

$5000 - 1200 - 2500 = 1300$ bp.

</details>

### Task 6: Reading

How long is the DNA in sample A? Drag the line onto the band. [Load task](?mode=banden&probe=a&_hide=1)

<details>
<summary>Show solution</summary>

About 1500 bp. The band lies between 1000 bp and 2000 bp.

</details>

### Task 7: Comparing a trace

Which person matches the trace at all three loci? [Load task](?mode=finger&fall=spur&_hide=1)

<details>
<summary>Show solution</summary>

Person B. Their lengths agree at locus 1 (9 and 12), locus 2 (14) and locus 3 (7 and 11). So the trace can come from this person. It does not prove what happened.

</details>

### Task 8: Who is the father?

Which male dog can be the father of the pup? [Load task](?mode=finger&fall=eltern&_hide=1)

<details>
<summary>Show solution</summary>

Male 2. At every locus the pup has one length from the mother and one from the father. The paternal lengths are 9, 14 and 7. Only male 2 has all three.

</details>

### Task 9: How long?

One cycle takes 2 minutes without heating times. How long do 30 cycles take?

<details>
<summary>Show solution</summary>

$30 \cdot 2\ \text{min} = 60\ \text{min}$.

</details>

## Ideas for lessons

- **Doubling with paper:** make strands from paper strips and lay out three cycles. Colour originals, open-ended strands and target pieces.
- **Rice on a chessboard:** the story shows how fast $2^n$ grows. Then talk about saturation.
- **Gel model:** shake marbles of different sizes through a coarse sieve or a net. Name the limits of the comparison: in the gel an electric field pulls.
- **Typical misconceptions:**
  - “PCR copies the whole DNA.” Only the section between the primers is copied.
  - “The polymerase separates the strands.” Heat does that.
  - “Large pieces run farther because they carry more charge.” The charge per length is the same.
  - “A band is a single molecule.” It contains very many pieces of equal length.
  - “The fingerprint shows what someone looks like.” Only lengths are compared.
