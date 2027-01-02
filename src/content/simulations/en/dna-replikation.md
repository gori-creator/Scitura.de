---
description: DNA to try out – a rotatable double helix, pairing bases, a running replication fork with leading and lagging strand, the Meselson–Stahl experiment, length and copying time, and tasks.
---

## What is it about?

**DNA** (deoxyribonucleic acid) stores genetic information. It is found in all living things, in bacteria just as in tomatoes, strawberries, animals and humans.

### Structure

DNA is a long chain of **nucleotides**. Each nucleotide consists of **phosphate**, the sugar **deoxyribose** and a **base**: adenine (A), thymine (T), guanine (G) or cytosine (C). Sugar and phosphate alternate and form the **backbone**.

Two strands lie side by side. The bases point inwards and form pairs:

- **A – T** with two hydrogen bonds,
- **G – C** with three hydrogen bonds.

The two strands **complement** each other, so they are not identical. They run in **opposite directions** (antiparallel): one from 5′ to 3′, the other from 3′ to 5′. The numbers name the carbon atoms of the sugar that carry the phosphate (5′) and the free OH group (3′).

The ladder is twisted into a **double helix**: right-handed, 2 nm thick, 0.34 nm per base pair and about 10 base pairs per turn. Because the backbones are not exactly opposite each other, there is a **major** and a **minor groove**.

**Chargaff’s rule:** in double-stranded DNA the share of A equals that of T, and the share of G equals that of C. If a DNA has 30% A, it has 30% T, 20% G and 20% C.

### Replication

Before every cell division the DNA is copied. The strands separate and each old strand is the **template** for a new one. Each daughter molecule consists of **one old and one new strand**: replication is **semiconservative**.

### Advanced: the replication fork

**Helicase** separates the strands, **primase** builds a short starter of RNA (**primer**), **DNA polymerase** extends it and later replaces the RNA by DNA, **ligase** joins the pieces.

DNA polymerase can add nucleotides **only to the 3′ end**. Because the strands are antiparallel, only one new strand grows continuously towards the fork: the **leading strand**. The other, the **lagging strand**, has to grow away from the fork. It is made in short pieces, the **Okazaki fragments**, each with its own primer.

### The Meselson–Stahl experiment (1958)

Bacteria grow for a long time in a medium with heavy nitrogen ¹⁵N and then in normal ¹⁴N. In an ultracentrifuge the DNA settles into bands according to its density. After one division there is only a middle band, after two divisions half middle and half light. Only semiconservative replication fits this.

### Sizes

A human body cell contains about 6.4 billion base pairs, roughly **2 m** of DNA altogether. It fits into a nucleus of about 6 µm because it is wound around **histones** (nucleosomes), packed into fibres and loops and, before division, into **chromosomes**.

## Controls

**Double helix:** drag the helix sideways or use “Rotate”; “Twist” unwinds it into a ladder. The parts of the nucleotide can be tapped. **Pair the bases:** tap a base or drag it onto a position; you can also type your own strand. **Replication:** “Run the fork”, “Step forward” or drag the progress. “Advanced” shows enzymes and primers. **Meselson and Stahl:** choose a generation and compare the three predictions with the measurement. **Sizes:** tap the packing stages, choose an organism and the number of origins. **Practice:** tasks on two levels.

## Limits of the model

- The colours of strands and bases are model colours. Atoms and charges are not drawn. The helix is simplified (B form, rounded to 10 base pairs per turn, more precisely about 10.5).
- The section of the replication fork is greatly shortened: 24 base pairs, fragments of 6 and primers of 2 nucleotides. In reality Okazaki fragments are about 100 to 2000 and primers about 10 nucleotides long.
- Further proteins are missing, for example topoisomerase and the proteins that stabilise single strands. Polymerase also checks its work for errors; this is not shown. The primers at the edges are replaced by the neighbouring section, which is not in the picture. The ends of linear chromosomes are a special case (telomeres) that does not occur here.
- The 30 nm fibre is a model; chromatin in living cells is less regular. Speeds and numbers of origins are typical values.

## Try it out

1. Slowly untwist the helix into a ladder and rotate it. What stays the same, what changes? [Load example](?mode=helix&w=100&dreh=30)
2. Build the partner strand and try a wrong base too. How do the percentages change? [Load example](?mode=paare&seq=ATGCCGATT)
3. Run the fork. How many old and new strands does each molecule have at the end? [Load example](?mode=kopie&t=0)
4. Switch to advanced and follow the lagging strand. When does ligase work? [Load example](?mode=kopie&t=30&tief=1)
5. Go from generation 0 to 4. In which generation is the dispersive model ruled out? [Load example](?mode=meselson&g=0&mo=disp)
6. Change the number of origins in humans. What happens with only one? [Load example](?mode=groesse&org=mensch&nu=1)

## Tasks

### Task 1: Partner strand

Build the partner strand of 5′-ATGCCGATT-3′ and give its direction. [Load task](?mode=paare&seq=ATGCCGATT&_hide=1)

<details>
<summary>Show solution</summary>

3′-TACGGCTAA-5′. A pairs with T, G with C, and the partner runs in the opposite direction. Altogether there are 5 · 2 + 4 · 3 = 22 hydrogen bonds.

</details>

### Task 2: Chargaff

A DNA contains 30% adenine. Calculate the shares of T, G and C. [Load task](?mode=paare&seq=ATTGCAATGC&_hide=1)

<details>
<summary>Show solution</summary>

T = 30%. A and T make 60% together, leaving 40% for G and C: 20% each.

</details>

### Task 3: Semiconservative

Use the colours to describe what happens to the old strands during replication. [Load task](?mode=kopie&t=60&_hide=1)

<details>
<summary>Show solution</summary>

The two old strands separate. A new, complementary strand is added to each. At the end there are two identical molecules, each with one old and one new strand.

</details>

### Task 4: Leading and lagging strand (advanced)

Why is one new strand made in pieces? [Load task](?mode=kopie&t=40&tief=1&_hide=1)

<details>
<summary>Show solution</summary>

Polymerase only extends the 3′ end. Because the strands are antiparallel, one new strand has to grow away from the fork. Whenever the fork has freed a new section, a new primer and a new Okazaki fragment start there.

</details>

### Task 5: Meselson and Stahl

Which bands do you expect after three divisions in ¹⁴N, and in what ratio? [Load task](?mode=meselson&g=3&_hide=1)

<details>
<summary>Show solution</summary>

One molecule has become 8. 2 of them still contain a heavy strand: 25% middle band, 75% light band.

</details>

### Task 6: How long does it take?

E. coli has 4.6 million base pairs. Two forks run from one origin, each at 1000 base pairs per second. Calculate the time and the length of the DNA. [Load task](?mode=groesse&org=ecoli&_hide=1)

<details>
<summary>Show solution</summary>

4.6 · 10⁶ : 2000 = 2300 s ≈ 38 min. Length: 4.6 · 10⁶ · 0.34 nm ≈ 1.6 mm, far longer than the bacterium of about 2 µm.

</details>

## Ideas for lessons

- **Real experiment:** extract DNA from strawberries or tomatoes. Mash the fruit, mix it with water, washing-up liquid and salt, filter it and carefully layer cold alcohol on top. White threads of many DNA molecules (with other substances) form at the boundary.
- **Safety:** alcohol (ethanol or isopropanol) is highly flammable: no open flames, wear eye protection, do not taste or eat anything. Follow your school’s rules.
- **Typical misconceptions:** “Both strands are the same.” – They complement each other and run in opposite directions. “Replication makes a completely new molecule next to the old one.” – Each molecule contains one old strand. “Polymerase builds in both directions.” – It only extends 3′ ends. “Only humans and animals have DNA.” – Plants, fungi and bacteria do too.
