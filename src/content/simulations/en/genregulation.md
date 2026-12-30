---
description: Gene regulation in bacteria to try out. Lac operon and trp operon, repressor, cAMP and CAP, time course, growth on two sugars, mutants and tasks.
---

## What is it about?

A bacterium such as *Escherichia coli* does not need all enzymes at all times. Making enzymes costs **energy** and **building material**. So many genes are only read strongly when their products are needed. This is called **gene regulation**. No bacterium decides this consciously. Molecules collide by chance and bind to each other.

### Structure of an operon

An **operon** is a piece of DNA in which several genes are read together. The idea goes back to Jacob and Monod.

| Part | Job |
|---|---|
| Regulator gene (lacI) | blueprint for the repressor, with its own promoter |
| Promoter | RNA polymerase binds here |
| Operator | the repressor can bind here |
| Structural genes (lacZ, lacY, lacA) | blueprints of the enzymes |

| Structural gene | Protein | Job |
|---|---|---|
| lacZ | β-galactosidase | splits lactose into glucose and galactose |
| lacY | permease | carries lactose through the membrane |
| lacA | transacetylase | transfers acetyl groups |

### Lac operon: substrate induction

Without lactose the **repressor** sits on the operator. RNA polymerase cannot move on. When lactose enters the cell, **allolactose** is formed from it. It binds to the repressor, not to the DNA. The repressor changes its shape and lets go. Once the lactose is used up, it takes its old shape again.

"Off" does not mean zero. A small **basic amount** of permease and β-galactosidase remains. Without it hardly any lactose would get into the cell.

### Glucose comes first

Glucose is the preferred sugar. When it is missing, the cell makes much **cAMP**. cAMP binds to the protein **CAP**. CAP sits in front of the promoter and helps the polymerase. With glucose there is little cAMP. Then transcription is weak even with lactose. This is called **catabolite repression**.

| Lactose | Glucose | mRNA in the model |
|---|---|---|
| no | no | 0.1 % |
| no | yes | 0.1 % |
| yes | yes | 5 % |
| yes | no | 100 % |

### Trp operon: end-product repression

The genes trpE to trpA give enzymes that build **tryptophan**. Here the repressor alone is **inactive**. Only when tryptophan binds to it (**corepressor**) does it fit the operator. When there is enough tryptophan, its production is slowed. In the model there is then 1.5 % instead of 100 % mRNA.

## How to use it

- **Structure of the operon:** tap a part and read its task.
- **Lac operon:** switch lactose and glucose on and off with the large switches.
- **Trp operon:** switch tryptophan on and off.
- **Over time:** choose when lactose is added and removed, drag the time in the chart.
- **Two sugars:** follow the growth in the culture flask, linear or semi-log.
- **Mutants:** predict first, then check.
- **Comparison:** both operons side by side.
- **Practice:** tasks on two levels.

## Limits of the model

- The molecules are much enlarged and simplified. Colours and shapes are **model colours** and model shapes.
- In reality the repressor has four subunits. It is drawn as a pair.
- There are further operators, and the DNA forms a loop. Both are missing.
- The percentages are **orders of magnitude**, not measured values.
- In the cell, allolactose is formed with the help of β-galactosidase. In a lacZ⁻ mutant, switching on by lactose would therefore be disturbed too. The model leaves this out.
- The trp operon also has **attenuation**, which stops transcription early. The model does not show it.
- Glucose also inhibits the permease. The model does not show this.
- Growth times are typical values. They depend on the strain, the medium and the temperature.
- Gene regulation works differently in eukaryotes.
- Experiments with bacteria belong in a lab. They are not for trying at home.

## Try it

1. Switch lactose on and watch the repressor. [Load example](?mode=lac)
2. Compare the mRNA with and without glucose. [Load example](?mode=lac&lac=1&glu=1)
3. Add tryptophan to the trp operon. [Load example](?mode=trp)
4. See how long the enzymes remain after lactose is removed. [Load example](?mode=zeit&t=175)
5. Show the growth curve on a semi-log scale. [Load example](?mode=diaux&t=300&log=1)

## Tasks

### Task 1: Without lactose

Where is the repressor, and what does the polymerase do? [Load task](?mode=lac&_hide=1)

<details>
<summary>Show solution</summary>

The repressor sits on the operator. RNA polymerase can bind but cannot move on. Only a small basic amount of mRNA is made, 0.1 % in the model.

</details>

### Task 2: Both sugars

Lactose and glucose are present. How much mRNA is made? [Load task](?mode=lac&lac=1&glu=1&_hide=1)

<details>
<summary>Show solution</summary>

Little, 5 % in the model. The operator is free. But there is little cAMP, so CAP does not help. Without glucose it would be 100 %, that is 20 times as much.

</details>

### Task 3: Tryptophan

Why does the trp operon stop when tryptophan is present? [Load task](?mode=trp&trp=1&_hide=1)

<details>
<summary>Show solution</summary>

Tryptophan binds to the repressor. Only then does it become active and sit on the operator. So the cell does not make what is already there.

</details>

### Task 4: Mutant lacIˢ

The repressor cannot bind allolactose. Is the enzyme made with lactose? [Load task](?mode=mut&fall=is&lac=1&_hide=1)

<details>
<summary>Show solution</summary>

No. The repressor stays on the operator. The genes are always off.

</details>

### Task 5: Mutant lacOᶜ

The operator cannot bind the repressor. What happens without lactose? [Load task](?mode=mut&fall=o&_hide=1)

<details>
<summary>Show solution</summary>

The genes are read anyway. The enzymes are always made. The cell wastes energy and building material.

</details>

### Task 6: Fast and slow

Why does the enzyme amount follow the mRNA only slowly? [Load task](?mode=zeit&t=40&_hide=1)

<details>
<summary>Show solution</summary>

mRNA breaks down within a few minutes, so its amount rises and falls quickly. Enzymes first have to pile up. Afterwards they are mainly diluted by growth.

</details>

### Task 7: The pause

Why does the culture not grow between the two rises? [Load task](?mode=diaux&t=135&_hide=1)

<details>
<summary>Show solution</summary>

The glucose is used up. The cells first have to make permease and β-galactosidase in large amounts. This pattern is called **diauxic growth**.

</details>

### Task 8: Doublings

On glucose the cells double every 30 min. By what factor does the culture grow in 120 min? Then 2 doublings on lactose follow. What is the total?

<details>
<summary>Show solution</summary>

$120 : 30 = 4$ doublings, so a factor of $2^4 = 16$. With two more doublings it is a factor of $16 \cdot 4 = 64$.

</details>

## Ideas for the classroom

- **Role play:** groups act as operator, repressor, polymerase and lactose. This shows who binds to what.
- **Predictions:** before each mutant, write down a guess with a reason.
- **Feedback loop:** draw the trp operon as negative feedback. A comparison with [Blood sugar and hormones](../../human-body/blood-sugar-hormones/) fits well.
- **Prior knowledge:** [From gene to protein](../protein-synthesis/) explains transcription and translation. [Enzymes](../../metabolism/enzymes/) shows how enzymes work.
- **Common misconceptions:**
  - "All genes are always active." Without lactose there is almost no lac mRNA.
  - "Lactose binds to the DNA." Allolactose binds to the repressor.
  - "The repressor is destroyed." It only changes its shape.
  - "The bacterium decides." Molecules bind by chance.
  - "Off means no enzymes." A small basic amount remains.
