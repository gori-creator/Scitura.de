## What is it about?

Light is an **electromagnetic wave**: an electric field oscillates across the direction of travel. The views show what follows from this: from a chain of filters through reflections on a lake to LCDs and 3D cinemas. A further view explains refraction in the wave model.

### Polarisation and Malus’s law

In light from a bulb or the Sun the field oscillates in all transverse directions at random, the light is **unpolarised**. A **polarising filter** lets through the oscillation in one direction, its **transmission axis**. Behind it the light is **linearly polarised**. An ideal filter passes exactly half of unpolarised light.

A second filter, the **analyser**, only passes the part pointing along its own axis. If it is turned by the angle $\Delta\theta$, the **amplitude** of the field becomes $E = E_1 \cdot |\cos \Delta\theta|$. The **intensity** is proportional to the square of the amplitude, which gives **Malus’s law**:

$$I = I_1 \cdot \cos^2 \Delta\theta$$

At $45°$ half the intensity remains, but not half the amplitude: $\cos 45° \approx 0.707$.

At $\Delta\theta = 90°$ (**crossed filters**) it goes dark. If you put a third filter at an angle **in between**, it becomes bright again although there is one filter more in the way. The middle filter turns the direction of oscillation step by step:

$$I = \tfrac12 I_0 \cdot \cos^2 \theta \cdot \cos^2 (90° - \theta) = \tfrac18 I_0 \cdot \sin^2 2\theta$$

The most light passes at $\theta = 45°$, namely $\tfrac18 I_0 = 12.5\,\%$. A clear glass pane in between changes nothing because it does not turn the direction.

### Ideal and real filters

Ideal filters pass everything along the transmission axis and nothing across it. Real films also absorb some light along the axis and do not block completely across it. For comparison the view uses the example values $k_1 = 0.8$ (along the axis) and $k_2 = 0.002$ (across it), as shares of the intensity. A film then passes about 40 % of unpolarised light, two crossed films about 0.16 %. These are **rough values for illustration**, not manufacturer data.

### Only transverse waves can be polarised

In a **transverse wave** (a wave on a rope, light, radio waves) something oscillates across the direction of travel. A slit or filter only passes the part of the oscillation along its direction. In a **longitudinal wave** such as sound the air oscillates along the direction of travel. Every slit passes it equally, it cannot be polarised. So the fact that light can be polarised shows that light is a transverse wave. The simulation on [transverse and longitudinal waves](../../oscillations-and-waves/transverse-longitudinal-waves/) shows the difference. Radio waves are sent out vertically or horizontally depending on the antenna, see the [electromagnetic spectrum](../../oscillations-and-waves/electromagnetic-spectrum/).

### Polarisation by reflection

The **plane of incidence** contains the incoming ray and the normal. We distinguish **s** light (field perpendicular to the plane of incidence, so horizontal for flat water) and **p** light (field in the plane of incidence). Reflected light is partly polarised because $R_s$ and $R_p$ differ (Fresnel equations). At **Brewster’s angle** $\tan \theta_B = n$ only s light is reflected, for water at about $53.1°$, for glass at about $56.3°$.

**Polarising sunglasses** have a vertical transmission axis and therefore block reflections from water or wet roads more strongly than other light. Grey glasses are only darker: they weaken glare and other light equally, so you do not see into the lake any better. The table in the view compares both. As a model assumption the light from the bottom of the lake counts as unpolarised.

### LCD screens

Every pixel sits between two crossed filters. In between, a **liquid crystal** twists the direction of oscillation by 90°, the light passes the second filter, the pixel is bright. With a voltage applied the molecules line up and no longer twist: the pixel turns dark. The simulation lets the twist decrease linearly with the voltage as a simplification. Real displays only respond above a **threshold voltage** and not linearly.

### Blue sky and polarising filter

The blue of the sky is sunlight scattered sideways by the molecules of the air. Light scattered at right angles to the sunlight is largely polarised, most strongly 90° away from the Sun. Ideally the degree of polarisation is $P = \sin^2\theta / (1 + \cos^2\theta)$. The simulation limits it to about 75 % (rough value: haze and multiple scattering prevent complete polarisation). A polarising filter on a camera can block the polarised part: the sky turns deep blue, the clouds stay bright. Bees use the polarisation pattern of the sky to find their way.

### 3D cinema

In a 3D cinema with linear polarisation two images are shown at once, polarised at right angles. Each lens passes only its image. If you tilt your head by $\varphi$, each eye sees the share $\sin^2\varphi$ of the wrong image, a quarter at $30°$. Circularly polarised systems are (ideally) not disturbed by tilting.

### Refraction in the wave model

According to **Huygens’ principle**, every point of a wave front is the source of a small **wavelet**. The new wave front is the common tangent of all wavelets. When a wave hits a boundary at an angle, it reaches its points one after another. In the slower second medium the circles stay smaller and the front bends:

$$\frac{\sin \alpha}{\sin \beta} = \frac{c_1}{c_2} = n$$

The frequency stays the same, so the wavelength is shorter in the slower medium: $\lambda_2 = \lambda_1 / n$. If the wave runs into a **faster** medium ($n < 1$), beyond the **critical angle** with $\sin \alpha_c = n$ there is no refracted wave (**total internal reflection**). Ray paths and optical fibres are covered by the simulation [refraction](../refraction/), the superposition of wavelets by [interference](../../oscillations-and-waves/interference-circular-waves/).

## Common misconceptions

- **“Two crossed filters stay dark whatever is in between.”** A third filter at 45° lets 12.5 % through again.
- **“A polarising filter is like sunglasses that only dim.”** It selects a direction of oscillation and therefore weakens reflections selectively.
- **“At 45° half the amplitude gets through.”** It is half the intensity; the amplitude only drops to 70.7 %.
- **“Sound can be polarised too.”** Sound in air is a longitudinal wave, a slit changes nothing.

## Try it

- [Two filters](?mode=pol&th1=0&th2=60&mitte=0): Turn the analyser. When is it brightest, when dark?
- [Crossed filters](?mode=pol&th1=0&th2=90&mitte=0): No light. Now switch on the third filter.
- [Three filters](?mode=pol&th1=0&th2=90&mitte=1&th3=45): At which angle of the middle filter does the most light pass? The graph helps.
- [45° analyser](?mode=pol&th1=0&th2=45&mitte=0): Compare amplitude and intensity.
- [Real films](?mode=pol&th1=0&th2=90&mitte=0&real=1): How much is left with crossed films?
- [Rope wave](?mode=welle&wt=quer&wpol=0&wf=30) and [sound](?mode=welle&wt=laengs&wf=0): Turn the slit. For which wave does anything change?
- [Polarising glasses](?mode=spiegel&ra=53&stoff=wasser&brille=1&gl=pol) and [grey glasses](?mode=spiegel&ra=53&stoff=wasser&brille=1&gl=grau): Which pair removes only the glare?
- [LCD without voltage](?mode=lcd&u=0&ziffer=4): Raise the voltage slowly. When does the digit appear?
- [Sky 90° from the Sun](?mode=himmel&hs=90&hon=1&hf=90) and [near the Sun](?mode=himmel&hs=20&hon=1&hf=90): Where does the filter act most strongly?
- [3D cinema](?mode=kino&kt=0&kb=1) and [head tilted](?mode=kino&kt=30&kb=1): How much of the wrong image does each eye see?
- [Air → glass](?mode=huygens&alpha=40&n=1.5): Compare the spacing of the wave fronts above and below.
- [Glass → air](?mode=huygens&alpha=50&n=0.65): Reduce the angle of incidence until a refracted wave appears again.
- [Practice](?mode=ueben&qn=1): Twelve kinds of tasks on two levels with a score.

## Tasks

**1. Malus.** The analyser is turned by 60° against the polariser. What share of the original unpolarised light arrives on the screen? [Load task](?mode=pol&th1=0&th2=60&mitte=0&_hide=1)

<details><summary>Show solution</summary>

First filter: $\tfrac12 I_0$. Second: $\cos^2 60° = \tfrac14$. Together $I = \tfrac18 I_0 = 12.5\,\%$.

</details>

**2. The third filter.** A third filter at 45° is put between crossed filters (0° and 90°). How much light arrives now? [Load task](?mode=pol&th1=0&th2=90&mitte=1&th3=45&_hide=1)

<details><summary>Show solution</summary>

$I = \tfrac12 I_0 \cdot \cos^2 45° \cdot \cos^2 45° = \tfrac18 I_0 = 12.5\,\%$. Before it was 0.

</details>

**3. Angle of refraction.** Light falls at 40° from air onto glass ($n = 1.5$). Calculate the angle of refraction and the wavelength in glass if it is 600 nm in air. [Load task](?mode=huygens&alpha=40&n=1.5&_hide=1)

<details><summary>Show solution</summary>

$\sin \beta = \dfrac{\sin 40°}{1.5} \approx 0.429$, so $\beta \approx 25.4°$. $\lambda_2 = \dfrac{600\,\text{nm}}{1.5} = 400\,\text{nm}$.

</details>

**4. Critical angle.** Light runs from glass into air, $n = c_\text{glass}/c_\text{air} \approx 0.65$. From which angle of incidence does total internal reflection occur? [Load task](?mode=huygens&alpha=50&n=0.65&_hide=1)

<details><summary>Show solution</summary>

$\sin \alpha_c = 0.65$, so $\alpha_c \approx 40.5°$.

</details>

**5. Sunglasses.** At which angle of incidence is light reflected from water ($n = 1.33$) completely polarised? [Load task](?mode=spiegel&ra=30&stoff=wasser&brille=1&_hide=1)

<details><summary>Show solution</summary>

$\theta_B = \arctan 1.33 \approx 53.1^\circ$. There ideal polarising glasses block the reflection completely.

</details>

## Ideas for the classroom

- **Phone and sunglasses:** Look at a phone or laptop screen through polarising glasses and turn your head. Depending on the device the screen goes dark because it emits polarised light.
- **Transverse wave with a rope:** Lead a rope through two slats of a fence and shake it sideways. The rope wave shows polarisation directly.
- **Stress optics:** Hold clear plastic (a ruler, say) between crossed filters. Coloured stripes show stress in the material.
- **Predict first:** Before switching on the third filter, vote whether it will get brighter or darker.
- **Common mistake:** “The filter just makes the light darker.” It selects a direction of oscillation, so a third filter makes crossed filters bright again.
