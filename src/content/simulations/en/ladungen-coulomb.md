## What is it about?

All matter consists of atoms with positively charged nuclei and negatively charged **electrons**. Normally both charges are equally large and the body is **electrically neutral**. Neutral does not mean “without charge”, it means “as much positive as negative”.

### Charging by friction

When two different materials are rubbed together, **electrons** move from one to the other. The one that gives off electrons becomes **positive**, the one that takes them becomes **negative**. The positive atomic cores stay where they are. No charge is created, it is only **separated**: the total stays zero (**conservation of charge**).

The **triboelectric series** tells which material gives off electrons. Glass gives electrons to silk, plastic takes electrons from wool. The series is a guide value: it also depends on the surface and the humidity of the air.

The rules are:

- **Like** charges repel.
- **Unlike** charges attract.

### Electroscope

When a charged rod touches an **electroscope**, part of its charge moves to the stem and the leaves. Both leaves then carry like charge and **repel**. The deflection shows that there is charge, but not whether it is positive or negative.

If the rod is only held nearby, the leaves also spread although no charge moves over: the rod shifts charge between knob and leaves (**induction**). This is how the sign of a charged electroscope is found: a rod of like charge spreads the leaves further, a rod of unlike charge makes them close up a little at first. **Earthing** lets the charge flow away.

### Induction: charging without touching

A negatively charged rod brought close to a neutral metal sphere pushes the mobile electrons away: they gather on the far side and are missing on the near side. Overall the sphere is still neutral. If it is earthed briefly, the pushed-away electrons flow into the earth. If the rod is then removed, the sphere stays **positively** charged although the rod never touched it. With a positive rod it is the other way round: while earthed, electrons come in from the earth and the sphere stays negative.

### Coulomb’s law

The force between two point charges $Q_1$ and $Q_2$ at distance $r$ is

$$
F = k \cdot \frac{|Q_1 \cdot Q_2|}{r^2} \qquad k = \frac{1}{4\pi\varepsilon_0} \approx 8.99 \cdot 10^9\,\frac{\text{N m}^2}{\text{C}^2}
$$

- Doubling one charge gives **twice** the force, doubling both gives **four times** the force.
- Twice the distance leaves only a **quarter** of the force, not half.
- Both bodies experience forces that are **equal in size** and opposite, even if one charge is much larger (Newton’s third law).

The same $\frac{1}{r^2}$ dependence is known from the law of gravitation. The force arrows in the view are compressed; the exact values are in the table and the graph.

### Field lines

Every charge is surrounded by an **electric field**. Field lines show the direction in which a small positive test charge would be pulled: away from plus, towards minus. The denser the lines, the stronger the field. They never cross and are **not flight paths**. Between two equal charges there is a point without a field. More in [Field lines of point charges](../field-lines-point-charges/).

### In the atom: electric force versus gravity

Electron and proton attract each other electrically and by gravity. Both forces fall off as $\frac{1}{r^2}$, but the electric one is about $2.3 \cdot 10^{39}$ times as large, at every distance. In atoms and in all materials the electric force therefore decides what happens. Gravity only matters for huge masses, because positive and negative charges cancel there. The circular orbit drawn is only a picture; more about the atom in [Atomic structure](../../../chemistry/atoms-and-bonding/atomic-structure/).

### Everyday life: balloon and paper scraps

A rubbed balloon attracts paper scraps and sticks to a wall although both are neutral. In an insulator the electrons cannot travel, but they shift a little within each molecule (**polarisation**). The side facing the balloon gets the opposite charge and is closer, so attraction wins. It falls off very quickly with distance, so the scraps only jump once the balloon is close enough. The numbers in this view come from a model.

### Thunderstorms and lightning protection

In a thundercloud charges are separated, usually negative charge collects at the bottom; the ground below becomes positive by induction. At **points** (tree, tower, lightning rod) the field is much stronger. Lightning grows downwards from the cloud, and tall points send upward streamers to meet it. A **lightning rod** leads the current outside into the earth and reduces the danger a lot, but it does not prevent lightning. The field values and amplification factors in the view are greatly simplified model values.

How to behave:

- **Safe** are solid buildings and cars with a closed metal body (**Faraday cage**); do not touch metal parts inside the car.
- **Avoid:** single trees, open fields, hills, water, masts and fences.
- **No shelter:** crouch with your feet together, do not lie down.
- **Estimate the distance:** seconds between lightning and thunder divided by 3 gives kilometres. Under 30 seconds take shelter at once and wait 30 minutes after the last thunder before going out.

### Limits of the model

The charge symbols stand for very many elementary charges. Point charges and spheres are idealised, the surroundings (air, humidity) are ignored. The electroscope deflection, the separated charge in induction, the attraction of the scraps and the storm values are qualitative models, not measurements.

## Try it

- [Plastic on wool](?mode=reiben&ma=pvc&mb=wool): press “Rub” several times and count. Does the total change?
- [Glass on silk](?mode=reiben&ma=glass&mb=silk): which body becomes positive now? Discharge both afterwards.
- [Electroscope](?mode=skop): rub, then “Touch the electroscope”. What moves from the rod to the leaves?
- [Hold the rod nearby only](?mode=skop&ma=glass&mb=silk&nah=1): why does the deflection change although nothing moves over?
- [Induction](?mode=influenz&sgn=minus&d=8): press “Earth the sphere briefly”, then “Remove rod”. Which charge remains? What happens without earthing?
- [Positive rod](?mode=influenz&sgn=plus&d=6): where do the extra electrons come from?
- [Attraction](?mode=coulomb&q1=2&q2=-1&r=20) and [repulsion](?mode=coulomb&q1=2&q2=2&r=20): halve the distance.
- [Unequal charges](?mode=coulomb&q1=5&q2=-0.5&r=20): which force is larger?
- [Field of a dipole](?mode=feld&q1=2&q2=-2), [two equal charges](?mode=feld&q1=2&q2=2) and [unequal strength](?mode=feld&q1=4&q2=-1): where is the field zero?
- [Hydrogen atom](?mode=atom&rp=53): change the distance. Does the ratio of the forces change?
- [Balloon close](?mode=ballon&qb=15&db=2) and [too far away](?mode=ballon&qb=15&db=6): from which distance do the scraps jump?
- [Storm with lightning rod](?mode=gewitter&qw=20&hw=2&stab=1) and [without](?mode=gewitter&qw=20&hw=2&stab=0): where does lightning strike?
- [Practice](?mode=ueben&qn=1): twelve kinds of task on two levels.

## Tasks

**1. Who gets which charge?** A glass rod is rubbed with silk. Which body is positive afterwards? How large is the charge of the silk compared with that of the glass? [Load task](?mode=reiben&ma=glass&mb=silk&_hide=1)

<details><summary>Show solution</summary>

The glass gives electrons to the silk and becomes **positive**, the silk **negative**. Both charges are equally large, the total is zero. Rod and cloth attract.

</details>

**2. Electroscope.** An electroscope is charged. How can you find out whether its charge is positive or negative without losing it? [Load task](?mode=skop&ma=pvc&mb=wool&_hide=1)

<details><summary>Show solution</summary>

Bring a rod of **known** charge close without touching. If the leaves spread further, the charges are alike; if they close up a little at first, they are unlike.

</details>

**3. Coulomb force.** Two spheres carry $+2\,\mu\text{C}$ and $-1\,\mu\text{C}$ and are 20 cm apart. Calculate the force. How large is it at 10 cm? [Load task](?mode=coulomb&q1=2&q2=-1&r=20&_hide=1)

<details><summary>Show solution</summary>

$F = 8.99 \cdot 10^9 \cdot \dfrac{2 \cdot 10^{-6} \cdot 1 \cdot 10^{-6}}{0.2^2}\,\text{N} \approx 0.45\,\text{N}$ (attraction). At half the distance it is four times as large, about $1.8\,\text{N}$.

</details>

**4. In the atom.** In the hydrogen atom the electron is about $5.3 \cdot 10^{-11}\,\text{m}$ from the proton. How large is the attraction ($e \approx 1.6 \cdot 10^{-19}\,\text{C}$)?

<details><summary>Show solution</summary>

$F = 8.99 \cdot 10^9 \cdot \dfrac{(1.6 \cdot 10^{-19})^2}{(5.3 \cdot 10^{-11})^2}\,\text{N} \approx 8.2 \cdot 10^{-8}\,\text{N}$. Tiny, but huge for the light electron: about $10^{39}$ times as large as the gravitational force between them.

</details>

**5. Charged by induction.** A positively charged rod is brought close to a neutral metal sphere, the sphere is earthed briefly, then the rod is removed. What charge does the sphere have? [Load task](?mode=influenz&sgn=plus&d=8&_hide=1)

<details><summary>Show solution</summary>

Negative. The positive rod attracts the electrons; while earthed, extra electrons flow from the earth into the sphere. After the rod is removed they stay there.

</details>

**6. Thunderstorm.** 9 seconds pass between lightning and thunder. About how far away is the strike? Should you take shelter?

<details><summary>Show solution</summary>

$s = 343\,\dfrac{\text{m}}{\text{s}} \cdot 9\,\text{s} \approx 3.1\,\text{km}$. Yes: under 30 seconds you are at risk and take shelter at once.

</details>

## Ideas for the classroom

- **Experiments:** rub a balloon on your hair and stick it to the wall; lift paper scraps with a plastic ruler; deflect a thin water jet with a rubbed rod.
- **Everyday life:** why does a jumper crackle? Why do you get a shock from a door handle after walking over a carpet?
- **Technology:** electrostatic dust filters, powder coating and laser printers use forces between charges.
- **Links:** parallel plates in [Capacitor](../capacitor-charging-discharging/), particles in fields in [charged particles in fields](../charged-particles-in-fields/), line patterns in [Field lines](../field-lines-point-charges/).
- **Common misconceptions:** “rubbing creates charge”, “positive charges move”, “twice the distance means half the force”, “the larger charge pulls harder”, “neutral bodies are not attracted”. Each has a view in which it can be tested.
