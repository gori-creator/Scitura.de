---
description: Understand bacteria and viruses – structure and size, growth, replication of a virus, antibiotics and resistance, spread of infections and useful bacteria. With tasks.
---

## What is it about?
**Bacteria** are living things made of a single cell. They have no nucleus; their genome lies free in the cytoplasm. They have their own metabolism and reproduce by dividing.

**Viruses** are not cells. A virus is a genome in a case of proteins (capsid), sometimes with an envelope. It has no ribosomes and no metabolism. To reproduce it needs a **host cell**.

| | Bacterium | Virus |
|---|---|---|
| A cell? | yes | no |
| Size (about) | 2 µm | 0.1 µm |
| Reproduction | division | only inside a host cell |
| Antibiotic | can work | does not work |

A human cell is about 20 µm wide. The sizes are rounded values; there are larger and smaller bacteria and viruses.

## Growth
Under good conditions an intestinal bacterium divides about every 20 minutes. After n divisions one bacterium has become

$$N = 2^n$$

The growth curve has four parts: **lag**, **growth**, **stationary** and **death**. Cold slows division but does not necessarily kill the bacteria.

## A virus in a cell
Attachment, entry, takeover, making the parts, assembly, release. A virus attaches only to matching receptors. That is why it infects only certain cells.

## Antibiotics and resistance
Antibiotics act on parts or processes that bacteria have, for example building the cell wall. Viruses do not have them. Some bacteria are **resistant** even before treatment. The antibiotic kills the sensitive ones, the resistant ones remain and multiply. Their share rises. It is not the person who becomes resistant but the bacteria. Every use of antibiotics favours this selection, unnecessary use especially. Take antibiotics as your doctor prescribes.

## Spread
The **reproduction number R₀** says how many people an infected person infects on average when nobody is immune yet. If people are immune,

$$R = R_0 \cdot (1 - \text{share immune})$$

With R below 1 the wave dies out. For this the share of immune people must be larger than $1 - \dfrac{1}{R_0}$. How the body defends itself and how vaccination works is shown in the simulation **Immune system and vaccination**.

## Useful bacteria
In the intestine, in yoghurt, in the soil, in root nodules and in sewage plants bacteria do important work. Some, such as the bacteria causing tooth decay or Salmonella, can do harm.

## How to use it
- **Structure, growth, virus:** tap parts, drag in the scale box and the curve, change the temperature, tap the six steps.
- **Antibiotic, spread:** drag the days, choose how long it is taken, compare “against viruses”; choose R₀, share immune and number of rounds.
- **Helpful or not?, practice:** eight examples; 14 kinds of tasks on two levels.

## Limits of the model
- The shapes are **models**. The sizes are rounded textbook values.
- The growth curve is a **model**: fixed lag, upper limit, death after 16 hours at 37 °C. At other temperatures everything is correspondingly slower.
- The numbers for the antibiotic are invented: growth per day, 90 % of the sensitive ones die per day, the body’s defence removes a fixed share. In reality there are also intermediate levels of resistance. The virus curve is a model curve and only shows that the antibiotic changes nothing.
- R₀ is a mean value and depends on the circumstances. The rounds are calculated values, not a forecast.

## Try it
1. Tap the parts of the bacterium and compare with the virus. [Load example](?mode=bau&teil=dna&zoom=35)
2. Zoom from the human cell down to the virus. [Load example](?mode=bau&zoom=0)
3. Set the temperature to 4 °C and then to 37 °C. [Load example](?mode=kurve&t=12&T=4)
4. Stop the antibiotic after one day and compare with taking it all the way. [Load example](?mode=anti&tag=8&abbruch=1)
5. Set the share of immune people so that the wave dies out. [Load example](?mode=r&r0=4&immun=50)

## Tasks
### Task 1: Parts
Name the numbered parts of the bacterium and the virus. [Load task](?mode=bau&_hide=1)

<details>
<summary>Show solution</summary>

Bacterium: 1 flagellum, 2 cell wall, 3 cell membrane, 4 cytoplasm, 5 genome (DNA), 6 plasmid, 7 ribosomes. Virus: 8 spikes, 9 envelope, 10 capsid, 11 genome.

</details>

### Task 2: How many after four hours?
A bacterium divides every 20 minutes. How many are there after 4 hours if none dies?

<details>
<summary>Show solution</summary>

4 hours are 240 minutes, that is 12 divisions: 2¹² = 4096.

</details>

### Task 3: Replication of a virus
Put the steps into the right order and explain why the host cell is needed. [Load task](?mode=virus&schritt=2&_hide=1)

<details>
<summary>Show solution</summary>

Attachment, entry, takeover, parts, assembly, release. The host cell provides ribosomes, building blocks and energy. A virus has none of these.

</details>

### Task 4: Shares change
Predict how sensitive and resistant bacteria develop with the antibiotic. [Load task](?mode=anti&tag=5&_hide=1)

<details>
<summary>Show solution</summary>

The sensitive ones quickly become fewer. The few resistant ones survive and multiply. Their share of all bacteria rises. This is selection.

</details>

### Task 5: Against viruses?
Give reasons why an antibiotic does not help against viruses. [Load task](?mode=anti&mittel=1&tag=4&_hide=1)

<details>
<summary>Show solution</summary>

Viruses have no cell wall, no ribosomes of their own and no metabolism. There is nothing for the antibiotic to act on.

</details>

### Task 6: Threshold
R₀ = 5. How large must the share of immune people be at least so that the wave stops growing? [Load task](?mode=r&r0=5&immun=40&_hide=1)

<details>
<summary>Show solution</summary>

1 − 1/5 = 0.8. At 80 % R = 1; above that each round gets smaller.

</details>

## Ideas for the classroom
- **Making yoghurt:** keep milk with a little yoghurt warm. Use clean jars; taste the result only in the teaching kitchen and according to the school rules.
- **Making hygiene visible:** rub fluorescent cream on hands, wash and check under UV light. Do not look into the UV light.
- **No cultures without protection:** grow bacterial cultures only following the school’s safety rules, in sealed dishes that are not opened again. No samples from people and no pathogens.
- **Calculating with doubling:** the chessboard story or folding paper, then discuss powers of ten.
- **Typical misconceptions:**
  - “Bacteria always make us ill.” – Many are useful or harmless.
  - “Antibiotics help against colds and flu.” – These are caused by viruses.
  - “The person becomes resistant.” – The bacteria are resistant.
  - “Viruses are small bacteria.” – Viruses are not cells.
