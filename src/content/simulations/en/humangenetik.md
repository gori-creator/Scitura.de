---
description: Understand human pedigrees – find the inheritance by elimination, genotypes and probabilities, the X chromosome, karyogram and trisomy 21. With tasks.
---

## What is it about?

Humans cannot be crossed in experiments, so we read **pedigrees**: they show who in a family has a trait.

- Square: male (XY). Circle: female (XX). The symbols say nothing about gender identity.
- Filled: the person has the trait (**affected**).
- Roman numerals: generations. People are numbered.

### Finding the inheritance by elimination

Four options are tested: **autosomal dominant**, **autosomal recessive**, **X-linked dominant** and **X-linked recessive**. Autosomal means the gene is on one of chromosomes 1 to 22.

| Observation | Conclusion |
|---|---|
| Two unaffected parents, affected child | recessive |
| … and the child is a daughter | autosomal recessive |
| Two affected parents, unaffected child | dominant |
| … and the child is a daughter | autosomal dominant |

Some pedigrees allow **several** kinds of inheritance. For X-linked inheritance the symbols alone are never enough: autosomal fits too. With X-linked recessive, the information “the trait is rare” helps: whoever marries into the family without the trait then does not carry the allele. With X-linked dominant, autosomal dominant always remains possible.

### Genotypes

The dominant allele is written as a capital letter (A), the recessive one as a small letter (a). “**A?**” means there is at least one A and the second allele stays open. Men have one X and one Y: for genes on the X they have only one allele.

### Probabilities

Two carriers (Aa) of a recessive trait: each child is affected with 25 %. This applies **anew to every child**. In a family with four children, 0, 1, 2, 3 or 4 children can be affected: 31.6 %, 42.2 %, 21.1 %, 4.7 % and 0.4 %.

### Chromosomes

Body cells usually have 46 chromosomes in 23 pairs. In **trisomy 21** chromosome 21 is present three times (47,XX,+21 or 47,XY,+21). People with trisomy 21 live very different lives. The number of chromosomes says nothing about a person’s worth or character.

About 95 % of cases are a free trisomy. The frequency rises with the age of the mother: about 1 in 1500 at 20, 1 in 360 at 35, 1 in 100 at 40 and 1 in 30 at 45.

## Controls

**Read a pedigree** (tap a person), **Find the inheritance** (choose one kind), **Draw children** (draw many families), **X chromosome** (follow X and Y), **Karyogram** (sort), **Age and trisomy 21** (drag the point) and **Practice** (14 kinds of tasks, two levels).

## Limits of the model

The families are **made up**. New mutations are excluded and every carrier shows the trait as the inheritance says. Real traits are often influenced by many genes and the environment. The age curve is a **model curve** between looked-up values. It says nothing about a single child. The shape of the chromosomes is simplified.

## Try it out

1. Tap the people in the cystic fibrosis family. [Load example](?mode=lesen&bsp=1&p=4)
2. Find the contradiction for “autosomal dominant” in pedigree 1. [Load example](?mode=erbgang&bsp=1&hyp=ad)
3. A pedigree for which all four kinds fit. [Load example](?mode=erbgang&bsp=5)
4. Draw 1000 families and compare with the calculation. [Load example](?mode=kinder&n=1000)
5. An affected father and a carrier mother: who can be affected? [Load example](?mode=xchrom&xv=a&xm=Aa)
6. Sort the chromosomes and find the difference. [Load example](?mode=karyo&fall=xx21&sort=1)

## Tasks

### Task 1: Genotype

Cystic fibrosis is inherited in an autosomal recessive way. What is the genotype of person 4 in family 1? [Load task](?mode=lesen&bsp=1&p=4&_hide=1)

<details>
<summary>Show solution</summary>

Person 4 is not affected but has an affected child, so the genotype is heterozygous: **Aa**.

</details>

### Task 2: Rule out

Which kinds of inheritance fit pedigree 2? [Load task](?mode=erbgang&bsp=2&_hide=1)

<details>
<summary>Show solution</summary>

Only **autosomal dominant**. Affected parents have a daughter without the trait: dominant and autosomal.

</details>

### Task 3: A rare trait

Pedigree 3: the trait is rare. Which kind fits? [Load task](?mode=erbgang&bsp=3&sel=1&_hide=1)

<details>
<summary>Show solution</summary>

**X-linked recessive.** The affected grandson gets Xᵃ from his mother. The married-in father does not carry the rare allele, so autosomal recessive does not fit.

</details>

### Task 4: Four children

Two carriers have four children. How likely is it that exactly one is affected? [Load task](?mode=kinder&v=Aa&m=Aa&_hide=1)

<details>
<summary>Show solution</summary>

4 · 0.25 · 0.75³ ≈ **42.2 %**. So it is not certain that exactly one of four children is affected.

</details>

### Task 5: X-linked inheritance

The mother is a carrier, the father is not affected. Which children can have red-green colour blindness? [Load task](?mode=xchrom&xv=A&xm=Aa&_hide=1)

<details>
<summary>Show solution</summary>

Only sons, with 50 %. Daughters get Xᴬ from the father. Half of the daughters are carriers.

</details>

### Task 6: Karyogram

Sort and name the karyotype. [Load task](?mode=karyo&fall=xy21&sort=1&_hide=1)

<details>
<summary>Show solution</summary>

**47,XY,+21**: 47 chromosomes, chromosome 21 three times.

</details>

## Ideas for teaching

- **Coins as gametes:** two coins are the parents’ alleles. Each group throws for “four children”. The class collects and compares with the calculation.
- **Build a pedigree:** groups draw a made-up family and have the inheritance checked.
- **Be considerate:** do not examine the students’ families. Nobody has to share their own experiences.
- **Typical misconceptions:**
  - “With 25 %, exactly one of four children is affected.” – Each child is drawn anew.
  - “After an affected child the probability drops.” – It stays the same.
  - “Dominant means common.” – Rare traits can be dominant too.
  - “X-linked traits affect only men.” – Daughters can be affected, for example when father and mother pass on Xᵃ.
  - “A pedigree always shows exactly one inheritance.” – Small pedigrees allow several.
- **Further reading:** [Mendel’s laws](../mendels-laws/), [Meiosis](../meiosis/).
