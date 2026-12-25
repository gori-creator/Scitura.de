## What is it about?

**White light** is a mixture of all colours. A **prism** shows it: glass refracts blue and violet light slightly more than red, so the light fans out and a **spectrum** appears on the screen – the same order as in a rainbow. This splitting is called **dispersion**. The prism does not dye the light: the colours are already in white light. Isaac Newton showed this by sending just one colour through a second prism. It stayed the same. Beyond red lies invisible **infrared**, beyond violet invisible **ultraviolet**.

| Colour | Wavelength | Refractive index (crown glass, model) |
| --- | --- | --- |
| red | 660 nm | $n \approx 1.514$ |
| green | 530 nm | $n \approx 1.520$ |
| violet | 410 nm | $n \approx 1.530$ |

The simulation uses the Cauchy approximation $n(\lambda) = 1.5046 + 4200\,\text{nm}^2/\lambda^2$. Red is deflected least, violet most.

### Colour filters

A **colour filter** lets part of the light through (**transmission**) and swallows the rest (**absorption**). A red filter passes only red, a yellow filter red and green.

So a filter does not add colour to light, it only takes away. Behind two filters no more arrives than behind one. The simulation uses **ideal filters** (each colour range gets through completely or not at all); real filters and dyes are softer.

### Additive mixing – light plus light

With the three primaries **red, green and blue (RGB)**: red + green = **yellow**, green + blue = **cyan**, red + blue = **magenta**, all three = **white**. Screens work this way.

### Subtractive mixing – filter behind filter

Filters, ink and paint **remove** light. The primaries are **cyan, magenta and yellow (CMY)**: cyan absorbs red, magenta absorbs green, yellow absorbs blue. Cyan + yellow = **green**, all three = **black**. Printers add black (K) – hence **CMYK**.

So “mixing all colours” does not always give white, nor always brown: lamps together get brighter, filters and dyes together get darker. Because real dyes are not ideal, mixing paints often gives a dark brown or grey instead of black.

### Object colours

An object does not glow itself; it reflects part of the light and absorbs the rest. A red apple reflects mainly red. In **white** light it looks red; under **green** light there is no red to reflect – the apple looks **black**. White paper takes on the colour of the lamp.

### Colour vision: three kinds of cone

The retina has **L**, **M** and **S** cones, most sensitive to long (reddish), medium (green) and short (blue) wavelengths. The brain compares the three stimuli. Yellow light at 580 nm stimulates them just like a mixture of red and green light – which is why a screen can show yellow with only red, green and blue dots.

### The rainbow

Every raindrop acts like a small prism with a mirror: sunlight is refracted as it enters, reflected at the back and refracted again as it leaves. Red light is refracted slightly less than blue. Particularly many rays return towards the Sun at about 42° (red) and 41° (blue). That is why you always see the bow with the Sun behind you, as a circle around the point opposite the Sun – red outside, blue inside.

### Blue sky and red sunset

The sky is not blue because the sea is reflected in it: it is blue far inland too. The sea looks blue mainly because water absorbs red light more strongly, and in addition its surface reflects the sky.

Air molecules scatter short-wavelength light much more strongly than long-wavelength light (roughly $1/\lambda^4$). The scattered blue comes from all over the sky, so the sky is blue. Without an atmosphere, as on the Moon, nothing is scattered and the sky stays black. When the Sun is low, its light travels a much longer path through the air: the blue is scattered out on the way, leaving yellow, orange and red – the red sunset.

## Model and limits

The simulation simplifies: ideal filters, lamp and screen colours as narrow bands, cone curves as bell curves, object reflection with just three numbers (red, green, blue) and air scattering with $1/\lambda^4$ without dust or water drops. The colour fan of the prism and the colour splitting in the raindrop are drawn enlarged. The borders between colour names are gradual.

Further reading: [refraction and total internal reflection](../refraction/) explains the law of refraction, the [electromagnetic spectrum](../../oscillations-and-waves/electromagnetic-spectrum/) the invisible ranges and [polarisation](../polarisation-huygens-refraction/) the scattered light of the sky.

## Try it

- [Prism](?mode=prisma), [yellow filter](?mode=prisma&filter=yellow), [Newton’s experiment](?mode=prisma&zp=red)
- [Red + green](?mode=add&r=100&g=100&b=0), [cyan + yellow](?mode=sub&c=100&m=0&y=100)
- [Screen](?mode=pixel&r=100&g=50&b=0): how is orange made?
- [Fruit in red light](?mode=koerper&light=red), [in green light](?mode=koerper&light=green), [sodium lamp](?mode=koerper&light=sodium), [leaf in blue light](?mode=koerper&light=blue&obj=leaf)
- [Eye: yellow 580 nm](?mode=auge&lam=580&mixe=1), [practice with twelve kinds of tasks](?mode=ueben&qn=1)
- [Rainbow](?mode=regen&rb=86): move the entry point. When does the light return at the largest angle?
- [Midday](?mode=himmel&el=60) and [evening](?mode=himmel&el=2): press “Sunset” and watch the curve.
- [Without atmosphere](?mode=himmel&el=40&air=0): what does the sky look like on the Moon?

## Exercises

**1. Mixing light.** A red and a blue spotlight shine on the same spot of a white wall. Which colour appears? [Load exercise](?mode=add&r=100&g=0&b=100&_hide=1)

<details><summary>Show solution</summary>

**Magenta** – red and blue add up; green is missing.

</details>

**2. Filters in a row.** White light passes a yellow filter and then a cyan filter. What comes out? [Load exercise](?mode=sub&c=100&m=0&y=100&_hide=1)

<details><summary>Show solution</summary>

Yellow absorbs blue, leaving red and green; cyan then absorbs red. **Green** remains.

</details>

**3. Red letters in green light.** A poster with red letters on a white background is lit only with green light. What does it look like?

<details><summary>Show solution</summary>

The background looks **green**, the red letters look **black**.

</details>

**4. Screen.** Which dots of a screen light up for white, yellow and black? [Load exercise](?mode=pixel&r=100&g=100&b=0&_hide=1)

<details><summary>Show solution</summary>

White: all three. Yellow: red and green. Black: none.

</details>

**5. Fruit in red light.** What do a red apple, a green leaf and white paper look like in red light? [Load task](?mode=koerper&light=red&_hide=1)

<details><summary>Show solution</summary>

Apple red, leaf black (it reflects hardly any red), paper red (it reflects whatever arrives – here only red).

</details>

**6. Rainbow.** In the afternoon the Sun is in the west. In which direction do you have to look to see a rainbow, and is red on the inside or the outside? [Load task](?mode=regen&rb=86&_hide=1)

<details><summary>Show solution</summary>

To the east, with the Sun behind you. Red is on the outside (about 42°), blue on the inside (about 41°).

</details>

**7. Scattering.** How many times as strongly is light of 450 nm scattered by air molecules as light of 650 nm? [Load exercise](?mode=himmel&el=40&_hide=1)

<details><summary>Show solution</summary>

$(650 / 450)^4 \approx 4.4$. So blue light is scattered a good four times as strongly as red.

</details>

## Ideas for teaching

- **Experiment:** show additive mixing on the wall with torches and coloured filters; show subtractive mixing with filters laid on top of each other.
- **Magnifier on the screen:** look at the RGB dots of a screen with a phone magnifier and compare with the simulation.
- **Detecting infrared:** look at a remote control with a phone camera – the camera “sees” infrared.
- **Links:** why is the sky blue and the sunset red? Blue light is scattered more strongly. The prism also deflects it more, but for a different reason: there it is the refractive index of the glass.
