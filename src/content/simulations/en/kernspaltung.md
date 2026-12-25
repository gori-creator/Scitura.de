---
description: Nuclear fission and fusion, interactive – binding energy, chain reaction, mass defect, layout of a nuclear power plant, moderator, Sun, tokamak and waste; with tasks.
---

## What is it about?

Atomic nuclei consist of protons and neutrons (**nucleons**). The strong force binds them so tightly that a nucleus is **lighter** than its parts taken separately. This missing mass is the **mass defect**. By $E = mc^2$ it corresponds to the **binding energy** $B$: the energy released when the nucleus formed.

The decay law and half-life are covered by [Radioactive decay](../../../physics/atomic-nuclear-and-quantum-physics/radioactive-decay/); protection against radiation and dose quantities by [Radiation protection](../../../physics/atomic-nuclear-and-quantum-physics/ionising-radiation-protection/).

### The binding-energy curve

Dividing $B$ by the number of nucleons $A$ gives the **binding energy per nucleon**. It rises steeply for light nuclei, peaks at iron and nickel (about 8.8 MeV) and falls slowly towards heavy nuclei. The points in the simulation are measured values.

- **Fission:** a heavy nucleus such as uranium-235 splits into two medium nuclei that are more tightly bound. The difference is released.
- **Fusion:** when very light nuclei fuse, the binding energy per nucleon rises steeply. Per nucleon even more energy is released than in fission.
- **Iron:** nuclei near the maximum give no energy by fission or by fusion.

For comparison: burning coal releases only a few eV per molecule, millions of times less.

### One fission in detail

A slow neutron is captured by a U-235 nucleus. The excited nucleus U-236 oscillates, deforms and bursts into two fragments, for example barium-141 and krypton-92, plus 2 to 3 neutrons. The number of nucleons (236) and of protons (92) is conserved. About 170 to 190 MeV are released at once, mainly as kinetic energy of the fragments. The fragments are radioactive; including their later decays it is about 200 MeV per fission.

### Chain reaction

If the new neutrons hit further nuclei, a **chain reaction** results. What matters is the **multiplication factor** $k$: the mean number of neutrons per fission that cause a new fission.

- $k < 1$: **subcritical**, the reaction dies out.
- $k = 1$: **critical**, constant power. This is how a power plant runs.
- $k > 1$: **supercritical**, the number of fissions grows exponentially.

**Control rods**, for example with boron or cadmium, absorb neutrons and so set $k$. The simulation is simplified: every remaining neutron splits an unsplit nucleus.

### The moderator

Fission neutrons are very fast (about 2 MeV), but U-235 is split far more easily by **slow** (thermal) neutrons. A **moderator** slows them down. As in billiards, the neutron loses most energy when it hits a partner of equal mass: in water (hydrogen nuclei) about 18 collisions suffice on average, graphite needs around 115, and it bounces off heavy lead nuclei with hardly any loss.

### Layout of a pressurised water reactor

Water flows through **three separate circuits**:

1. **Primary circuit:** water at about 155 bar (it does not boil) flows through the core. It is coolant and moderator at once.
2. **Secondary circuit:** steam forms in the steam generator and drives the turbine with the generator.
3. **Cooling circuit:** it gives the remaining heat to a river or cooling tower. The plume above the tower is water vapour that has touched neither the core nor the turbine.

A large unit delivers about 3900 MW of heat and 1300 MW of electricity. Shortly after **shutdown** the chain reaction has stopped, but decays of the fission products still produce about 6 % of the power. The core therefore still needs cooling.

### Mass defect: E = m · c²

The mass after the reaction is slightly smaller than before: $E = \Delta m \cdot c^2$. In uranium fission this is about 0.08 % of the mass, in fusion in the Sun about 0.7 %. The Sun becomes about 4 million tonnes lighter every second.

### Fusion in the Sun and in the laboratory

Nuclei are positively charged and repel each other. They must be very fast to get close enough. In the Sun (about 15 million °C, enormous pressure) four protons form a helium nucleus in several steps. On Earth mainly the reaction of deuterium and tritium (17.6 MeV) is studied. A plasma hotter than 100 million °C is held by strong magnetic fields in a **tokamak** or **stellarator**. Power plants delivering electricity this way do not exist yet.

### Uranium or coal?

Splitting one gram of uranium-235 completely gives about 23 MWh of heat, as much as almost 3 tonnes of hard coal. A large unit splits only about 4 kg of uranium-235 a day; the same heat from hard coal would need about 11,600 t. Fission releases no carbon dioxide but leaves radioactive waste. Mining, construction and disposal cause further emissions for both.

### Radioactive waste

How quickly a substance vanishes depends on its **half-life**: iodine-131 (8 days) is almost gone after a few months, caesium-137 and strontium-90 (about 30 years) stay radioactive for centuries. Plutonium-239 (24,100 years) forms when uranium-238 captures neutrons and stays radioactive for tens of thousands of years. Spent fuel first cools in water pools and is then stored in casks. For very long storage a repository in suitable rock is needed.

## Try it

- [Uranium-235](?mode=bindung&A=235), [iron-56](?mode=bindung&A=56), [helium-4](?mode=bindung&A=4): compare the binding energy per nucleon.
- [One fission](?mode=spaltung&ch=baKr): press play and check the nucleon balance.
- [Critical](?mode=kette&stab=20&leck=50): press “Next generation” several times. Compare [subcritical](?mode=kette&stab=70&leck=30) and [supercritical](?mode=kette&stab=10&leck=30).
- [Water moderator](?mode=moderator&mod=wasser), [graphite](?mode=moderator&mod=graphit) and [lead](?mode=moderator&mod=blei): press play and count the collisions.
- [Pressurised water reactor](?mode=kraftwerk&kw=aufbau&pt=primaer): tap the components. [Shut down](?mode=kraftwerk&kw=aufbau&st=aus&pt=stab): how much heat is still produced?
- [Mass defect in fusion](?mode=masse&re=dt) and [in the Sun](?mode=masse&re=sonne): which part of the mass becomes energy?
- [1 g of uranium](?mode=kraftwerk&g=1) and [one day of a power plant](?mode=kraftwerk&g=4100): how much coal is that?
- [Waste after one month](?mode=abfall&lt=-1.1) and [after 100 years](?mode=abfall&lt=2): what is left?
- [Practice](?mode=ueben&qn=1): twelve kinds of tasks on two levels with a score.

## Tasks

**1. Estimate the fission energy.** Uranium-235 has about 7.6 MeV, the fragments (A ≈ 92 and 141) about 8.5 MeV binding energy per nucleon. Estimate the energy released. [Load task](?mode=bindung&A=235&_hide=1)

<details><summary>Show solution</summary>

About $235 \cdot (8.5 - 7.6)\,\text{MeV} \approx 210\,\text{MeV}$ per fission, in line with about 200 MeV.

</details>

**2. Why no energy from iron?** Can you gain energy from iron-56 by fission or fusion? [Load task](?mode=bindung&A=56&_hide=1)

<details><summary>Show solution</summary>

No. Iron lies near the maximum of the curve. Fission and fusion would lead to less tightly bound nuclei; energy would have to be put in.

</details>

**3. Critical reactor.** Each fission gives 2.5 neutrons on average, 30 % escape. What percentage of the rest must the control rods absorb for $k = 1$? [Load task](?mode=kette&stab=40&leck=30&_hide=1)

<details><summary>Show solution</summary>

$k = 2.5 \cdot 0.7 \cdot (1 - x) = 1$, so $1 - x = \frac{1}{1.75} \approx 0.57$. About **43 %** must be absorbed.

</details>

**4. Exponential growth.** With $k = 2$ a reaction starts with one neutron. How many neutrons are there after 10 generations, how many after 20? Why must $k$ be controlled precisely in a reactor?

<details><summary>Show solution</summary>

$2^{10} = 1024$ and $2^{20} \approx 1.0 \cdot 10^6$. The number grows by the same factor in equal steps. So the control keeps $k$ at 1 during operation.

</details>

**5. Fission products.** U-235 + n → Cs-137 + Rb-? + 2 n. Which mass number does the rubidium have, and how many protons?

<details><summary>Show solution</summary>

$236 - 137 - 2 = 97$, so Rb-97. Caesium has 55 protons, leaving $92 - 55 = 37$ for rubidium. [Show in the simulation](?mode=spaltung&ch=csRb)

</details>

**6. After shutdown.** A reactor with 3900 MW thermal power is shut down. Shortly afterwards 6 % of this is still produced. How many megawatts is that, and what follows for cooling?

<details><summary>Show solution</summary>

$0.06 \cdot 3900\,\text{MW} = 234\,\text{MW}$. That is a lot; cooling must work reliably after shutdown too.

</details>

**7. Decay in the waste.** Caesium-137 has a half-life of about 30 years. What share is left after 300 years?

<details><summary>Show solution</summary>

Ten half-lives: $\left(\tfrac{1}{2}\right)^{10} = \tfrac{1}{1024} \approx 0.1\,\%$.

</details>

## Ideas for the classroom

- **Weigh up:** collect arguments about using nuclear energy (supply, greenhouse gases, safety, waste, cost, construction time) and separate facts from value judgements.
- **Repository:** which properties should a rock have that has to enclose waste for a very long time?
- **Connections:** fusion in stars (HR diagram), decay of fission products, efficiency of thermal power plants.
- **Model limits:** the chain reaction grid and the diagrams show the principle, not the engineering of a real reactor.
