---
description: Evaluate human pedigrees – find the mode of inheritance by exclusion, determine genotypes, X-linked inheritance, karyogram, Hardy–Weinberg and genetic counselling. With tasks.
---

## What is it about?

A **pedigree** shows who in a family has a trait. It often reveals how the trait is inherited. People cannot be crossed like peas, which is why pedigrees matter so much in human genetics.

| Symbol | Meaning |
|---|---|
| square | man |
| circle | woman |
| filled | person with the trait |
| horizontal line | couple |
| vertical line | leads to the children |

### Four modes of inheritance

| Mode | Where the gene is | When does the trait show? | Examples |
|---|---|---|---|
| **autosomal dominant** | chromosomes 1 to 22 | one trait allele is enough | Huntington’s disease, Marfan syndrome |
| **autosomal recessive** | chromosomes 1 to 22 | only with two trait alleles | cystic fibrosis, phenylketonuria |
| **X-linked dominant** | X chromosome | one trait allele is enough | an inherited form of rickets |
| **X-linked recessive** | X chromosome | always in men, in women only with two trait alleles | red-green colour blindness, haemophilia |

**Dominant** does not mean common, and **recessive** does not mean harmless. The words only say which allele shows when both are present.

### Finding the mode by exclusion

Look for parents and a child that do not fit the mode. A single such family is enough to rule it out.

| Observation | Conclusion |
|---|---|
| parents without the trait, child with it | not dominant |
| parents with the trait, child without it | not recessive |
| mother with the trait, son without | not X-linked recessive |
| father with the trait, daughter without | not X-linked dominant |

What remains is possible, but not always unique.

### Karyogram

A **karyogram** shows the chromosomes of a cell sorted by size. People usually have 46: 22 pairs and two sex chromosomes. In a **trisomy** one chromosome is present three times. The cause is usually an unequal distribution when sex cells form. A karyogram says nothing about a person’s personality, talents or worth.

### Frequency in the population

If the trait allele has the share $q$ and the other one $p = 1 - q$, the **Hardy–Weinberg rule** holds under ideal conditions:

$$p^2 + 2pq + q^2 = 1$$

Rare recessive alleles are almost all found in carriers. With $q = 2\,\%$ one person in 2500 has the trait, but about 1 in 25 is a carrier.

### Genetic counselling

Counselling gives probabilities and explains tests. It does not tell people what to do. Everyone may also decide **not** to know a result.

## What does the simulation show?

- **Read a pedigree:** Tap people and follow their relatives.
- **Find the mode:** Decide for four modes whether they are possible.
- **Genotypes:** See who certainly carries which alleles and why.
- **Sons and daughters:** Follow the chromosomes and draw 100 children.
- **Red-green blindness:** Look at a colour plate and a wild strawberry through other eyes.
- **Karyogram:** Count chromosomes and choose the result.
- **How common?** Change the share of the allele in the population.
- **Genetic counselling:** Change family history and tests of a couple.
- **Practice:** Tasks at two levels.

### Limits of the model

- All families are **invented**. Here one gene fully determines the trait. In reality many genes and the environment often play a part.
- New mutations and alleles that do not always show are left out.
- The colours for colour blindness are calculated. They do not replace an eye test.
- The bands on the chromosomes are schematic, length and centromere match real values.
- The 90% of carriers found is a model value. Real tests differ.

## Examples to try

1. Find the siblings of person 6. [Load example](?mode=lesen&fam=1&person=6)
2. Rule out three of the four modes. [Load example](?mode=erbgang&fam=1&erb=ad)
3. Here two modes remain. [Load example](?mode=erbgang&fam=4&erb=ad)
4. Compare sons and daughters of a carrier. [Load example](?mode=kreuz&erb=xr&mutter=1&vater=0)
5. Read the number, then switch the eye. [Load example](?mode=sehen&tafel=7&sicht=normal)
6. Which chromosome is present three times? [Load example](?mode=karyo&kn=2)

## Tasks

### Task 1: Reading symbols

Describe person 8: sex, trait, parents, siblings. [Load task](?mode=lesen&fam=1&person=8&_hide=1)

<details>
<summary>Show solution</summary>

Person 8 is a woman with the trait. Her parents are 4 and 5, her sister is person 9.

</details>

### Task 2: Mode of inheritance

Which modes are ruled out in family 1? Give reasons using parents and child. [Load task](?mode=erbgang&fam=1&erb=ad&_hide=1)

<details>
<summary>Show solution</summary>

Parents 4 and 5 do not show the trait, their daughter 8 does. That rules out both dominant modes. X-linked recessive is ruled out as well: father 4 would have given daughter 8 his X with the other allele. Autosomal recessive remains.

</details>

### Task 3: A carrier

A woman carries one allele for haemophilia, the children’s father does not. What is the share among sons and among daughters? [Load task](?mode=kreuz&erb=xr&mutter=1&vater=0&_hide=1)

<details>
<summary>Show solution</summary>

On average half of the sons show the trait. Daughters do not, because they get an X with the other allele from their father. Half of the daughters are carriers.

</details>

### Task 4: Colours on the X

About 8% of men have red-green colour blindness. Which share does the Hardy–Weinberg rule predict for women? [Load task](?mode=haeufig&ort=x&q=8&_hide=1)

<details>
<summary>Show solution</summary>

In men the share equals $q = 0.08$. Women need two trait alleles: $q^2 = 0.0064$, which is 0.64%. About 0.5% is measured, because several genes are involved.

</details>

### Task 5: Negative test

A man’s brother has an autosomal recessive trait, he himself does not. His test finds 90% of carriers and is negative. How likely is he still a carrier? [Load task](?mode=beratung&va=geschwister&ta=neg&vb=allgemein&tb=offen&_hide=1)

<details>
<summary>Show solution</summary>

Before the test it is 2/3. Using Bayes’ theorem:

$$\frac{\frac{2}{3}\cdot 0.1}{\frac{2}{3}\cdot 0.1 + \frac{1}{3}} = \frac{1}{6}$$

With a partner without family history (1/25) the risk for a child is $\frac{1}{6}\cdot\frac{1}{25}\cdot\frac{1}{4} = \frac{1}{600}$.

</details>
