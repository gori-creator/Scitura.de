# Bilder Informatik, Teil 2: 165 Fotos und 13 Titelbilder (Stand 22.12.2026)

Alle noch fehlenden Bilder der Informatik-Simulationen (Runden 22–37 ohne die 28 schon gelieferten aus gori-creator/Scitura.de#787). Auszug aus `docs/BILDER-WUNSCHLISTE.md`; dort stehen auch Stelle und Grund je Bild.

## Regeln

- **Ablage:** Fotos nach `incoming/informatik/<ordner>/<datei>`, der Ordner steht bei jedem Bild. Das ist wichtig: Neun Dateinamen kommen in mehreren Simulationen vor und zeigen **verschiedene** Motive (z. B. `lupe`, `karteikasten`, `abakus`, `buecherregal`). Titelbilder nach `incoming/vorschau/<id>.webp`.
- **Format:** WebP, Qualität ca. 85, höchstens 300 KB, genau die angegebene Größe, zuschneiden statt strecken.
- **Transparent** heißt echter Alpha-Kanal: Alle vier Ecken müssen durchsichtig sein, kein weißer oder karierter Hintergrund.
- **Prompt:** den englischen Text wörtlich verwenden und den Anhang der Runde anhängen (steht unter der Rundenüberschrift).
- Keine Schrift, Zahlen, Logos, Marken, Menschen oder Hände. Anzeigen und Leuchtdioden aus, wenn der Prompt nichts anderes sagt.
- **Passend zu vorhandenen Bildern:** Die Runden 35 und 36 verweisen auf Fotos wie `lampe-an.webp`. Sie liegen in `src/assets/sims/<ordner>/` auf `main`.
- **Serien:** Bilder einer Simulation nacheinander erzeugen, gleiches Licht und ähnlicher Blickwinkel.
- Jedes Bild vor dem Ablegen ansehen und bei Fehlern neu erzeugen (Beinzahl bei Tieren, erfundene Schrift, abgeschnittene Ränder).

## Lieferung

Drei Pakete, je Paket ein Zweig von `main` und ein PR nach `main`, nicht selbst mergen, keinen Code ändern:

1. `bilder/informatik-r22-28`: Reste aus 22–24, dazu Runden 25–28
2. `bilder/informatik-r29-32`: Runden 29–32
3. `bilder/informatik-r33-36`: Runden 33–37

Innerhalb eines Pakets zuerst alle Bilder mit Priorität „hoch“ und die Titelbilder, dann „mittel“, dann „niedrig“.


## Runde 22 · binaerzahlen, sortieren

**Regeln der Runde:** WebP (Qualität ca. 85, höchstens 300 KB), Ablage siehe oben. Größe in Vielfachen von 64, Seitenverhältnis genau einhalten. **An jeden Prompt bei „transparent“ anhängen:** „isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels“. **Bei „deckend“ anhängen:** „photorealistic, soft natural light, no text, no logos, no people“. Keine Menschen, keine Hände. Anzeigen und Leuchtdioden im Foto aus (den Zustand zeichnet die Simulation). Spielkarten nur von der Rückseite, Buchrücken ohne Schrift.

### 22-6 · `binaerzahlen/abakus.webp` · 512 × 384 · transparent · Priorität mittel
> A classic wooden abacus with a light wooden frame and ten horizontal metal rods, each with ten round beads in alternating red and white groups, the beads pushed to the left, standing upright and seen exactly from the front, centred and filling about 85 % of the image width, landscape format 4 : 3

### 22-7 · `binaerzahlen/lochstreifen.webp` · 768 × 256 · transparent · Priorität niedrig
> A long strip of old yellowish paper punched tape with rows of small round holes across its width and a line of tiny feed holes, lying horizontally in a gentle wave, seen from above, centred and filling about 90 % of the image width, wide landscape format 3 : 1

### 22-14 · `sortieren/zielflagge.webp` · 384 × 256 · transparent · Priorität niedrig
> A small black and white chequered racing flag on a short silver pole, waving slightly, seen from the front, centred and filling about 85 % of the image width, landscape format 3 : 2


## Runde 23 · roboter-programmieren

**Regeln der Runde:** WebP (Qualität ca. 85, höchstens 300 KB), Ablage siehe oben. Größe in Vielfachen von 64, Seitenverhältnis genau einhalten. **An jeden Prompt bei „transparent“ anhängen:** „isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels“. **Bei „deckend“ anhängen:** „photorealistic, soft natural light, no text, no logos, no people“. Keine Menschen, keine Hände. Roboter ohne Gesicht und ohne Markenzeichen, Anzeigen und Leuchtdioden aus.

### 23-6 · `roboter-programmieren/fliesen.webp` · 512 × 384 · transparent · Priorität mittel
> A small section of a square tile pattern made of plain white and light blue ceramic tiles, laid in a regular grid, seen exactly from above, a few loose tiles at one edge, centred and filling about 85 % of the image width, landscape format 4 : 3

### 23-7 · `roboter-programmieren/handzaehler.webp` · 384 × 384 · transparent · Priorität mittel
> A classic chrome hand tally counter with a mechanical counter window showing only blank wheels, a push button on top and a finger ring, seen from the front, centred and filling about 80 % of the image, square format

### 23-8 · `roboter-programmieren/bausteine.webp` · 512 × 384 · transparent · Priorität mittel
> A small stack of plain light wooden building blocks of different shapes, cubes and bricks, arranged into a simple tower, seen from the front at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3


## Runde 24 · pseudocode-werkstatt

**Regeln der Runde:** WebP (Qualität ca. 85, höchstens 300 KB), Ablage siehe oben. Größe in Vielfachen von 64, Seitenverhältnis genau einhalten. **An jeden Prompt bei „transparent“ anhängen:** „isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels“. Keine Menschen, keine Hände, keine Bildschirme mit Code.

### 24-5 · `pseudocode-werkstatt/lupe.webp` · 384 × 384 · transparent · Priorität mittel
> A classic magnifying glass with a dark handle lying diagonally, a small ladybird beetle visible under the lens, seen from above, centred and filling about 80 % of the image, square format

### 24-6 · `pseudocode-werkstatt/notizblock.webp` · 512 × 384 · transparent · Priorität mittel
> A spiral-bound paper notepad lying flat with a hand-drawn empty table grid in pencil (lines only, no writing) and a pencil beside it, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 24-9 · `pseudocode-werkstatt/zahnraeder.webp` · 512 × 384 · transparent · Priorität niedrig
> Two interlocking metal gear wheels of different sizes standing upright, seen from the front, centred and filling about 80 % of the image width, landscape format 4 : 3


## Runde 25 · pixelgrafik

**Regeln der Runde:** WebP (Qualität ca. 85, höchstens 300 KB), Ablage siehe oben, Größe in Vielfachen von 64, Seitenverhältnis genau einhalten. **An jeden Prompt bei „transparent“ anhängen:** „isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels“. **Bei „deckend“ anhängen:** „photorealistic, soft natural light, no text, no logos, no people“. Keine Menschen, keine Hände, keine Bildschirme.

### 25-1 · `pixelgrafik/papagei.webp` · 512 × 384 · deckend · Priorität hoch
> A colourful scarlet macaw parrot perched on a branch, the bird large and centred, red, yellow, blue and green feathers clearly visible, softly blurred plain green background, seen from the side, filling about 80 % of the image height, landscape format 4 : 3

### 25-2 · `pixelgrafik/obstschale.webp` · 512 × 384 · deckend · Priorität hoch
> A shallow white bowl filled with bright fruit: a red apple, a yellow banana, an orange, green grapes and a purple plum, on a plain light wooden table, seen from the front at a slight angle from above, large and centred, plain light grey wall behind, landscape format 4 : 3

### 25-3 · `pixelgrafik/leuchtturm.webp` · 512 × 384 · deckend · Priorität mittel
> A red and white striped lighthouse on a rocky coast under a clear blue sky, a few thin railings and a lantern room on top, calm sea, the lighthouse large and slightly left of centre, seen from the front, landscape format 4 : 3

### 25-4 · `pixelgrafik/buegelperlen.webp` · 512 × 384 · transparent · Priorität hoch
> A square transparent plastic pegboard with a simple pixel picture of a heart made of red and white fuse beads (ironing beads), seen exactly from above, centred and filling about 85 % of the image width, landscape format 4 : 3

### 25-5 · `pixelgrafik/kreuzstich.webp` · 512 × 384 · transparent · Priorität mittel
> A small square cross-stitch embroidery in a wooden embroidery hoop, a simple pixel-style flower pattern in three shades of grey on white aida cloth, a needle with grey thread resting beside it, seen exactly from above, centred and filling about 85 % of the image width, landscape format 4 : 3

### 25-6 · `pixelgrafik/scheinwerfer.webp` · 512 × 384 · transparent · Priorität hoch
> Three small stage spotlights in a row on an invisible floor, red, green and blue, their light beams overlapping on a white wall behind them so that yellow, cyan, magenta and white appear in the overlaps, seen from the front, centred and filling about 85 % of the image width, landscape format 4 : 3

### 25-7 · `pixelgrafik/tuschkasten.webp` · 512 × 384 · transparent · Priorität mittel
> An open school watercolour paint box with a row of round paint pans in red, yellow, blue, green, brown and black, a small brush lying across it, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 25-8 · `pixelgrafik/mosaik.webp` · 512 × 384 · transparent · Priorität mittel
> A small square section of a stone mosaic made of equal square tiles in a few colours, showing a simple stylised fish, seen exactly from above, centred and filling about 85 % of the image width, landscape format 4 : 3

### 25-9 · `pixelgrafik/kamera.webp` · 384 × 384 · transparent · Priorität mittel
> A compact black digital camera without any brand marks, lens facing forward at a slight angle, display switched off, centred and filling about 80 % of the image, square format

### 25-10 · `pixelgrafik/speicherkarte.webp` · 384 × 384 · transparent · Priorität niedrig
> A single blank SD memory card without any label or printing, gold contacts visible, lying at a slight angle, seen from above, centred and filling about 70 % of the image, square format


## Runde 26 · logikgatter

**Regeln der Runde:** WebP (Qualität ca. 85, höchstens 300 KB), Ablage siehe oben, Größe in Vielfachen von 64, Seitenverhältnis genau einhalten. **An jeden Prompt anhängen:** „isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels“. Keine Menschen, keine Hände, keine Bildschirme.

### 26-1 · `logikgatter/zweihandpresse.webp` · 512 × 384 · transparent · Priorität hoch
> A small industrial bench press machine with two large round green push buttons far apart on its control panel, one left and one right, a metal stamping ram in the middle, seen from the front, centred and filling about 85 % of the image width, landscape format 4 : 3

### 26-2 · `logikgatter/klingel.webp` · 512 × 384 · transparent · Priorität hoch
> Two simple round doorbell push buttons in brass plates placed side by side and a classic metal door bell with a clapper above them, connected by thin wires, seen from the front, centred and filling about 85 % of the image width, landscape format 4 : 3

### 26-3 · `logikgatter/kuehlschrank.webp` · 512 × 384 · transparent · Priorität hoch
> A small modern refrigerator with its door wide open, the warm interior light switched on, a few vegetables and a bottle of milk without any label inside, seen from the front at a slight angle, centred and filling about 80 % of the image height, landscape format 4 : 3

### 26-4 · `logikgatter/treppenlicht.webp` · 512 × 384 · transparent · Priorität hoch
> A cutaway model of a small wooden staircase with one white wall light switch at the bottom and one at the top, a glowing pendant lamp hanging above the middle of the stairs, seen from the side, centred and filling about 85 % of the image width, landscape format 4 : 3

### 26-5 · `logikgatter/warnlampe.webp` · 512 × 384 · transparent · Priorität hoch
> A car seat belt with its metal tongue lying just in front of the open buckle, not fastened, beside it a small round red warning lamp glowing, seen from above at a slight angle, centred and filling about 80 % of the image width, landscape format 4 : 3

### 26-6 · `logikgatter/parkhaus.webp` · 512 × 384 · transparent · Priorität mittel
> A tidy miniature model of two empty parking bays side by side with white marking lines, a green glowing indicator lamp hanging above them, seen from the front at a slight angle from above, centred and filling about 85 % of the image width, landscape format 4 : 3

### 26-7 · `logikgatter/waage.webp` · 512 × 384 · transparent · Priorität mittel
> A classic brass balance scale in perfect equilibrium with one identical small brass weight on each pan, seen from the front, centred and filling about 80 % of the image height, landscape format 4 : 3

### 26-8 · `logikgatter/alarmanlage.webp` · 512 × 384 · transparent · Priorität hoch
> A home alarm siren with a red flashing light, a small white door contact sensor and a small white window sensor lying in front of it, seen from the front at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 26-9 · `logikgatter/steckbrett.webp` · 512 × 384 · transparent · Priorität hoch
> A white solderless breadboard with one black 14-pin integrated circuit, two small push buttons, one glowing red LED, a few resistors and coloured jumper wires, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 26-10 · `logikgatter/relais.webp` · 384 × 384 · transparent · Priorität mittel
> An open electromechanical relay showing its copper coil, iron armature and metal contacts, no housing, seen from the side at a slight angle, centred and filling about 80 % of the image, square format

### 26-11 · `logikgatter/nand-chip.webp` · 512 × 384 · transparent · Priorität hoch
> A single black 14-pin dual in-line integrated circuit chip with silver legs and a small notch at one end, completely blank surface without any printing, seen from above at a slight angle, centred and filling about 80 % of the image width, landscape format 4 : 3

### 26-12 · `logikgatter/wafer.webp` · 384 × 384 · transparent · Priorität mittel
> A round silicon wafer with a regular grid of many identical chips shimmering in rainbow colours, seen from the front at a slight angle, centred and filling about 85 % of the image, square format


## Runde 27 · suchen

**Regeln der Runde:** WebP (Qualität ca. 85, höchstens 300 KB), Ablage siehe oben, Größe in Vielfachen von 64, Seitenverhältnis genau einhalten. **An jeden Prompt anhängen:** „isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels“. Keine Menschen, keine Hände, keine Bildschirme.

### 27-1 · `suchen/schatztruhe.webp` · 512 × 384 · transparent · Priorität hoch
> A small closed wooden treasure chest with brass fittings and a brass padlock, seen from the front at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 27-2 · `suchen/huetchen.webp` · 512 × 384 · transparent · Priorität mittel
> Three identical upside-down red metal cups standing in a row, one of them slightly tilted with a small wooden ball visible underneath, seen from the front, centred and filling about 85 % of the image width, landscape format 4 : 3

### 27-3 · `suchen/spielkarten.webp` · 512 × 384 · transparent · Priorität hoch
> A loose messy heap of face-down playing cards with a plain blue diamond pattern on the back, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 27-4 · `suchen/buecherregal.webp` · 512 × 384 · transparent · Priorität hoch
> A wooden shelf board with a neat row of about twelve books in different colours arranged by height from small to large, blank spines, seen from the front, centred and filling about 90 % of the image width, landscape format 4 : 3

### 27-5 · `suchen/woerterbuch.webp` · 512 × 384 · transparent · Priorität hoch
> A thick old dictionary lying open in the middle, thumb index notches cut into the page edge, the print far too small and blurred to read, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 27-6 · `suchen/schluesselbund.webp` · 512 × 384 · transparent · Priorität hoch
> A large metal key ring with about eight similar looking old keys fanned out, seen from above, centred and filling about 80 % of the image width, landscape format 4 : 3

### 27-7 · `suchen/heuhaufen.webp` · 512 × 384 · transparent · Priorität mittel
> A small round haystack of golden hay with one shiny steel sewing needle sticking out at the side, seen from the front, centred and filling about 85 % of the image width, landscape format 4 : 3

### 27-8 · `suchen/kassenscanner.webp` · 512 × 384 · transparent · Priorität hoch
> A handheld barcode scanner casting a thin red light line on a plain cardboard box with a generic pattern of black vertical bars without any digits, seen from the side at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 27-9 · `suchen/karteikasten.webp` · 512 × 384 · transparent · Priorität hoch
> An antique wooden library card catalogue cabinet with many small drawers with brass handles, one drawer pulled open showing neatly sorted blank index cards, seen from the front at a slight angle, centred and filling about 85 % of the image height, landscape format 4 : 3

### 27-10 · `suchen/paketlager.webp` · 512 × 384 · transparent · Priorität mittel
> A tall metal warehouse shelf rack filled with many brown cardboard parcels of different sizes without any labels, seen from the front at a slight angle, centred and filling about 90 % of the image height, landscape format 4 : 3


## Runde 28 · endliche-automaten

**Regeln der Runde:** WebP (Qualität ca. 85, höchstens 300 KB), Ablage siehe oben, Größe in Vielfachen von 64, Seitenverhältnis genau einhalten. **An jeden Prompt anhängen:** „isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels“. Keine Menschen, keine Hände, keine Bildschirme.

### 28-1 · `endliche-automaten/drehkreuz.webp` · 512 × 384 · transparent · Priorität hoch
> A waist-high stainless steel tripod turnstile with three arms and a coin slot on the housing, seen from the front at a slight angle, centred and filling about 85 % of the image height, landscape format 4 : 3

### 28-2 · `endliche-automaten/stehlampe.webp` · 512 × 384 · transparent · Priorität mittel
> A small modern table lamp with a fabric shade and a single round push button on its wooden base, softly switched on, seen from the front, centred and filling about 85 % of the image height, landscape format 4 : 3

### 28-3 · `endliche-automaten/fussgaengertaste.webp` · 512 × 384 · transparent · Priorität hoch
> A yellow pedestrian crossing push button box mounted on a short piece of grey metal pole, a large round metal button in the middle, seen from the front at a slight angle, centred and filling about 85 % of the image height, landscape format 4 : 3

### 28-4 · `endliche-automaten/tastenschloss.webp` · 512 × 384 · transparent · Priorität hoch
> A mechanical push button door lock with a vertical row of blank round metal buttons and a brushed steel door handle, mounted on a piece of wooden door, seen from the front at a slight angle, centred and filling about 85 % of the image height, landscape format 4 : 3

### 28-5 · `endliche-automaten/getraenkeautomat.webp` · 512 × 384 · transparent · Priorität hoch
> A compact drinks vending machine with a glass front showing rows of plain coloured bottles without labels, a coin slot and a pick-up flap, seen from the front at a slight angle, centred and filling about 90 % of the image height, landscape format 4 : 3

### 28-6 · `endliche-automaten/aufzugtasten.webp` · 512 × 384 · transparent · Priorität mittel
> A brushed steel elevator call panel with two round buttons showing a simple up triangle and a simple down triangle, the upper one glowing softly, seen from the front at a slight angle, centred and filling about 80 % of the image height, landscape format 4 : 3

### 28-7 · `endliche-automaten/lochstreifen.webp` · 512 × 384 · transparent · Priorität hoch
> A partly unrolled roll of beige punched paper tape with rows of small round holes, lying on its side with the free end curling to the front, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 28-8 · `endliche-automaten/stempel.webp` · 512 × 384 · transparent · Priorität mittel
> A classic wooden hand stamp with a turned handle standing next to an open green ink pad, one single green check mark stamped on a small blank white card in front of it, seen from the front at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 28-9 · `endliche-automaten/baukasten.webp` · 512 × 384 · transparent · Priorität hoch
> A wooden construction toy with four coloured round wooden balls connected by thin wooden rods to a small network, two loose rods lying next to it, seen from the front at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 28-10 · `endliche-automaten/setzkasten.webp` · 512 × 384 · transparent · Priorität mittel
> A flat wooden type case tray with a regular grid of small compartments, each holding one small blank wooden cube in blue, orange or green, seen from above at a slight angle, centred and filling about 90 % of the image width, landscape format 4 : 3


## Runde 29 · caesar

**Regeln der Runde:** WebP (Qualität ca. 85, höchstens 300 KB), Ablage siehe oben, Größe in Vielfachen von 64, Seitenverhältnis genau einhalten. **An jeden Prompt anhängen:** „isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels“. **Ausnahme Nr. 8:** Dort „no text“ durch „no text except the six single letters“ ersetzen. Keine Menschen, keine Hände, keine Bildschirme.

### 29-1 · `caesar/chiffrierscheibe.webp` · 512 × 384 · transparent · Priorität hoch
> Two concentric brass cipher discs of different size on a common centre pin, both rims engraved with evenly spaced blank segments, the smaller inner disc turned slightly, seen from above at a slight angle, centred and filling about 90 % of the image height, landscape format 4 : 3

### 29-2 · `caesar/brief-siegel.webp` · 512 × 384 · transparent · Priorität hoch
> An old folded letter made of thick cream paper closed with a round red wax seal with a plain pattern, lying flat, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 29-3 · `caesar/wachstafel.webp` · 512 × 384 · transparent · Priorität hoch
> An ancient Roman wax tablet of two hinged wooden panels with dark smooth blank wax, opened flat, a metal stylus lying across it, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 29-4 · `caesar/zettel.webp` · 512 × 384 · transparent · Priorität hoch
> A small sheet of squared notebook paper folded twice and partly opened again, showing sharp creases, a pencil lying next to it, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 29-5 · `caesar/zahlenschloss.webp` · 512 × 384 · transparent · Priorität hoch
> A sturdy brass combination padlock with four blank ribbed metal wheels, closed, standing upright, seen from the front at a slight angle, centred and filling about 90 % of the image height, landscape format 4 : 3

### 29-6 · `caesar/schluesselbund.webp` · 512 × 384 · transparent · Priorität hoch
> A large iron ring with about twenty-five different old metal keys fanned out, lying flat, seen from above, centred and filling about 90 % of the image height, landscape format 4 : 3

### 29-7 · `caesar/lupe-geheimtext.webp` · 512 × 384 · transparent · Priorität mittel
> A classic magnifying glass with a wooden handle lying on a sheet of paper covered with rows of small abstract ink symbols that are not letters, some symbols enlarged by the lens, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 29-8 · `caesar/buchstabensteine.webp` · 512 × 384 · transparent · Priorität hoch
> Six small square wooden letter tiles scattered loosely, each printed with exactly one black capital letter: Q, E, R, X, A, K, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 29-9 · `caesar/rechenzentrum.webp` · 512 × 384 · transparent · Priorität mittel
> Three tall black server racks side by side with rows of plain modules and tiny green status lights, seen from the front at a slight angle, centred and filling about 90 % of the image height, landscape format 4 : 3

### 29-10 · `caesar/schloss-bauplan.webp` · 512 × 384 · transparent · Priorität hoch
> A closed brass cylinder lock lying on an unrolled blue technical drawing with fine white line art of the same lock and no writing, no key visible, seen from above at a slight angle, centred and filling about 90 % of the image width, landscape format 4 : 3


## Runde 30 · asymmetrische-verschluesselung

**Regeln der Runde:** WebP (Qualität ca. 85, höchstens 300 KB), Ablage siehe oben, Größe in Vielfachen von 64, Seitenverhältnis genau einhalten. **An jeden Prompt anhängen:** „isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels“. Keine Menschen, keine Hände, keine Bildschirme.

### 30-1 · `asymmetrische-verschluesselung/netzwerkkabel.webp` · 512 × 384 · transparent · Priorität hoch
> A single blue network cable with a transparent plug, loosely curved, the plug in front, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 30-2 · `asymmetrische-verschluesselung/treffen-schluessel.webp` · 512 × 384 · transparent · Priorität hoch
> A small round wooden café table top with two coffee cups facing each other and one old metal key lying exactly between them, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 30-3 · `asymmetrische-verschluesselung/offene-schloesser.webp` · 512 × 384 · transparent · Priorität hoch
> Three identical brass padlocks with open shackles standing side by side, no key visible, seen from the front at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 30-4 · `asymmetrische-verschluesselung/kiste-mit-schloss.webp` · 512 × 384 · transparent · Priorität hoch
> A small sturdy wooden chest with metal corners, closed with one brass padlock in front, no key visible, seen from the front at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 30-5 · `asymmetrische-verschluesselung/briefkasten.webp` · 512 × 384 · transparent · Priorität hoch
> A plain blue metal wall letterbox with a slot at the top, a half inserted cream envelope and a small round cylinder lock in the door, seen from the front at a slight angle, centred and filling about 90 % of the image height, landscape format 4 : 3

### 30-6 · `asymmetrische-verschluesselung/schluesselbund-gross.webp` · 512 × 384 · transparent · Priorität hoch
> A very large steel key ring crowded with about forty small similar modern keys spread like a fan, lying flat, seen from above, centred and filling about 90 % of the image height, landscape format 4 : 3

### 30-7 · `asymmetrische-verschluesselung/siegelstempel.webp` · 512 × 384 · transparent · Priorität hoch
> A brass seal stamp with a turned wooden handle standing next to a folded cream letter with a round red wax seal showing a plain star pattern, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 30-8 · `asymmetrische-verschluesselung/klingelschild.webp` · 512 × 384 · transparent · Priorität mittel
> A brushed metal doorbell panel with four round push buttons and four blank white name plates, one name plate slightly crooked and stuck over another one, seen from the front at a slight angle, centred and filling about 90 % of the image height, landscape format 4 : 3

### 30-9 · `asymmetrische-verschluesselung/ausweiskarte.webp` · 512 × 384 · transparent · Priorität hoch
> A generic plastic identity card with a simple grey head-and-shoulders silhouette icon instead of a photo, blank grey lines instead of text and a shiny violet hologram check mark, not resembling any real document, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 30-10 · `asymmetrische-verschluesselung/wanduhr.webp` · 512 × 384 · transparent · Priorität mittel
> A round wall clock with a white face, twelve plain dark hour marks without numerals, hands showing three o’clock, seen from the front, centred and filling about 90 % of the image height, landscape format 4 : 3

### 30-11 · `asymmetrische-verschluesselung/chipkarte.webp` · 512 × 384 · transparent · Priorität hoch
> A blank light blue plastic smart card with a golden contact chip and no writing at all, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3


## Runde 31 · internet-weg

**Regeln der Runde:** WebP (Qualität ca. 85, höchstens 300 KB), Ablage siehe oben, Größe in Vielfachen von 64, Seitenverhältnis genau einhalten. **An jeden Prompt anhängen:** „isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels“. Keine Menschen, keine Hände. Bildschirme nur bei Nr. 1, dort dunkel und leer.

### 31-1 · `internet-weg/laptop.webp` · 512 × 384 · transparent · Priorität hoch
> A generic open grey laptop with a plain dark blank screen, seen from the front at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 31-2 · `internet-weg/heimrouter.webp` · 512 × 384 · transparent · Priorität hoch
> A plain white home internet router with two short antennas and three small green status lights, seen from the front at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 31-3 · `internet-weg/netzrouter.webp` · 512 × 384 · transparent · Priorität hoch
> A flat dark grey rack-mount network router with two rows of empty network sockets and a few blue cables plugged in, seen from the front at a slight angle, centred and filling about 90 % of the image width, landscape format 4 : 3

### 31-4 · `internet-weg/server.webp` · 512 × 384 · transparent · Priorität hoch
> A single tall black server cabinet with rows of plain modules and tiny green status lights, seen from the front at a slight angle, centred and filling about 90 % of the image height, landscape format 4 : 3

### 31-5 · `internet-weg/telefonbuch.webp` · 512 × 384 · transparent · Priorität hoch
> A thick old telephone directory lying open, thin yellowish pages with columns of fine illegible grey lines, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 31-6 · `internet-weg/briefumschlag.webp` · 512 × 384 · transparent · Priorität hoch
> A cream paper envelope lying flat with a plain blue postage stamp without any motif and a few blank grey lines where the addresses would be, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 31-7 · `internet-weg/briefkaesten.webp` · 512 × 384 · transparent · Priorität hoch
> A block of six identical grey metal apartment letterboxes in two columns, one with a red door, blank name plates, seen from the front at a slight angle, centred and filling about 90 % of the image height, landscape format 4 : 3

### 31-8 · `internet-weg/umleitungsschild.webp` · 512 × 384 · transparent · Priorität hoch
> A yellow arrow-shaped road detour sign with one plain black arrow and no writing, mounted on a grey metal post with a small red and white barrier in front, seen from the front at a slight angle, centred and filling about 90 % of the image height, landscape format 4 : 3

### 31-9 · `internet-weg/stoppuhr.webp` · 512 × 384 · transparent · Priorität hoch
> A classic silver mechanical stopwatch with a white dial with plain tick marks and no numerals, one black hand, seen from the front, centred and filling about 90 % of the image height, landscape format 4 : 3

### 31-10 · `internet-weg/seekabel.webp` · 512 × 384 · transparent · Priorität mittel
> A short cut piece of a thick black submarine communications cable with its layers peeled back in steps, showing steel wires, a copper tube and a few thin coloured glass fibres at the tip, seen from the side, centred and filling about 90 % of the image width, landscape format 4 : 3

### 31-11 · `internet-weg/strassenschild.webp` · 512 × 384 · transparent · Priorität hoch
> A grey metal post with two blank blue street name signs pointing in different directions and one small blank white house number plate below, seen from the front at a slight angle, centred and filling about 90 % of the image height, landscape format 4 : 3


## Runde 32 · routing

**Regeln der Runde:** WebP (Qualität ca. 85, höchstens 300 KB), Ablage siehe oben, Größe in Vielfachen von 64, Seitenverhältnis genau einhalten. **An jeden Prompt anhängen:** „isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels“. Keine Menschen, keine Hände. Bildschirm nur bei Nr. 9.

### 32-1 · `routing/paket.webp` · 512 × 384 · transparent · Priorität hoch
> A plain closed brown cardboard parcel with one strip of tape and a blank white address label, seen from the front at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 32-2 · `routing/puzzle.webp` · 512 × 384 · transparent · Priorität hoch
> Four large plain jigsaw puzzle pieces in blue, green, orange and purple lying close together but not yet joined, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 32-3 · `routing/wegweiser.webp` · 512 × 384 · transparent · Priorität hoch
> A wooden signpost with two blank arrow-shaped boards pointing in opposite directions, seen from the front, centred and filling about 85 % of the image height, landscape format 4 : 3

### 32-4 · `routing/strassensperre.webp` · 512 × 384 · transparent · Priorität hoch
> A red and white striped road barrier on two metal stands with two unlit orange warning lamps, seen from the front at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 32-5 · `routing/kabelschnitt.webp` · 512 × 384 · transparent · Priorität mittel
> A cut-open thick underwater communication cable showing its layers of black sheath, steel wires, copper tube and thin glass fibres at the end, lying diagonally, centred and filling about 85 % of the image width, landscape format 4 : 3

### 32-6 · `routing/sortierfaecher.webp` · 512 × 384 · transparent · Priorität hoch
> A wooden sorting shelf with nine open compartments, some of them holding blank letters and small parcels, seen from the front, centred and filling about 85 % of the image width, landscape format 4 : 3

### 32-7 · `routing/dosentelefon.webp` · 512 × 384 · transparent · Priorität hoch
> Two plain tin cans connected by a taut string as a toy tin can telephone, one blue and one green, seen from the side, centred and filling about 85 % of the image width, landscape format 4 : 3

### 32-8 · `routing/kreisverkehr.webp` · 512 × 384 · transparent · Priorität hoch
> A round blue roundabout traffic sign with three white curved arrows on a metal pole, seen from the front, centred and filling about 85 % of the image height, landscape format 4 : 3

### 32-9 · `routing/navi.webp` · 512 × 384 · transparent · Priorität mittel
> A small car navigation device on a stand, its screen showing only a simple abstract map with one blue route line and a red dot, no writing, seen from the front at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 32-10 · `routing/hausnummern.webp` · 512 × 384 · transparent · Priorität hoch
> Three small colourful model terraced houses standing side by side, each with a blank number plate next to its door, seen from the front, centred and filling about 85 % of the image width, landscape format 4 : 3


## Runde 33 · sql-abfragen

**Regeln der Runde:** WebP (Qualität ca. 85, höchstens 300 KB), Ablage siehe oben, Größe in Vielfachen von 64, Seitenverhältnis genau einhalten. **An jeden Prompt anhängen:** „isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels“. Keine Menschen, keine Hände.

### 33-1 · `sql-abfragen/buecherregal.webp` · 512 × 384 · transparent · Priorität hoch
> A small wooden bookshelf with two rows of books with plain coloured spines without any writing, seen from the front, centred and filling about 85 % of the image height, landscape format 4 : 3

### 33-2 · `sql-abfragen/karteikasten.webp` · 512 × 384 · transparent · Priorität hoch
> An open wooden index card box with blank cards and a few coloured divider tabs, one card pulled up slightly, seen from the front at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 33-3 · `sql-abfragen/sieb.webp` · 512 × 384 · transparent · Priorität hoch
> A metal kitchen colander holding large red and orange balls while small blue balls fall out below, seen from the side, centred and filling about 85 % of the image width, landscape format 4 : 3

### 33-4 · `sql-abfragen/lupe.webp` · 512 × 384 · transparent · Priorität mittel
> A magnifying glass lying on a sheet of paper with blank ruled lines, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 33-5 · `sql-abfragen/reissverschluss.webp` · 512 × 384 · transparent · Priorität hoch
> A half-closed large zip with one blue and one green fabric side and an orange metal slider, seen from the front, vertical, centred and filling about 85 % of the image height, landscape format 4 : 3

### 33-6 · `sql-abfragen/muenzen.webp` · 512 × 384 · transparent · Priorität hoch
> Three neat stacks of plain blank coins of different heights in copper, silver and gold colour, seen from the front at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 33-7 · `sql-abfragen/waeschekoerbe.webp` · 512 × 384 · transparent · Priorität mittel
> Three small laundry baskets side by side with folded clothes sorted by colour, one basket blue, one red, one green, seen from the front, centred and filling about 85 % of the image width, landscape format 4 : 3

### 33-8 · `sql-abfragen/trichter.webp` · 512 × 384 · transparent · Priorität hoch
> A blue plastic funnel with three coloured balls above it and one ball leaving at the bottom, seen from the side, centred and filling about 85 % of the image height, landscape format 4 : 3

### 33-9 · `sql-abfragen/zoo.webp` · 512 × 384 · transparent · Priorität mittel
> Small toy zoo animals, an elephant, a lion and two penguins, standing next to each other behind a low wooden toy fence, seen from the front, centred and filling about 85 % of the image width, landscape format 4 : 3

### 33-10 · `sql-abfragen/abakus.webp` · 512 × 384 · transparent · Priorität mittel
> A wooden abacus with four rows of coloured beads, seen from the front, centred and filling about 85 % of the image width, landscape format 4 : 3


## Runde 34 · von-neumann-rechner

**Regeln der Runde:** WebP (Qualität ca. 85, höchstens 300 KB), Ablage siehe oben, Größe in Vielfachen von 64, Seitenverhältnis genau einhalten. **An jeden Prompt anhängen:** „isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels“. Keine Menschen, keine Hände. Bildschirm nur bei Nr. 4 (ausgeschaltet).

### 34-1 · `von-neumann-rechner/taktstock.webp` · 512 × 384 · transparent · Priorität hoch
> A black music stand with a blank sheet of paper on it and a white conductor's baton with a cork handle resting on the stand, seen from the front at a slight angle, centred and filling about 85 % of the image height, landscape format 4 : 3

### 34-2 · `von-neumann-rechner/taschenrechner.webp` · 512 × 384 · transparent · Priorität hoch
> A simple pocket calculator with blank coloured keys without any symbols and an empty grey display, seen from above at a slight angle, centred and filling about 85 % of the image height, landscape format 4 : 3

### 34-3 · `von-neumann-rechner/schliessfaecher.webp` · 512 × 384 · transparent · Priorität hoch
> A block of twelve small metal lockers in three rows of four, light blue doors without any numbers, one door open showing an orange parcel inside, seen from the front, centred and filling about 85 % of the image width, landscape format 4 : 3

### 34-4 · `von-neumann-rechner/tastatur-bildschirm.webp` · 512 × 384 · transparent · Priorität mittel
> A plain computer monitor with a switched-off dark screen and a keyboard with completely blank keys in front of it, seen from the front at a slight angle, centred and filling about 85 % of the image height, landscape format 4 : 3

### 34-5 · `von-neumann-rechner/foerderband.webp` · 512 × 384 · transparent · Priorität hoch
> A short industrial conveyor belt with grey rollers carrying one orange box and one green box one behind the other, seen from the side, centred and filling about 85 % of the image width, landscape format 4 : 3

### 34-6 · `von-neumann-rechner/notizzettel.webp` · 512 × 384 · transparent · Priorität mittel
> A single yellow sticky note with one curled corner and nothing written on it, a short pencil lying next to it, seen from above, centred and filling about 85 % of the image height, landscape format 4 : 3

### 34-7 · `von-neumann-rechner/lesezeichen.webp` · 512 × 384 · transparent · Priorität hoch
> An open book with blank ruled lines instead of text and a red ribbon bookmark lying across the page, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3

### 34-8 · `von-neumann-rechner/rezeptkarte.webp` · 512 × 384 · transparent · Priorität hoch
> A cream-coloured recipe card with four green dots and blank lines standing in a small wooden card holder, a wooden spoon beside it, seen from the front, centred and filling about 85 % of the image height, landscape format 4 : 3

### 34-9 · `von-neumann-rechner/flaschenhals.webp` · 512 × 384 · transparent · Priorität hoch
> A transparent glass bottle lying on its side, filled with blue marbles that leave through the narrow neck one after another in a single line, seen from the side, centred and filling about 85 % of the image width, landscape format 4 : 3

### 34-10 · `von-neumann-rechner/zwei-foerderbaender.webp` · 512 × 384 · transparent · Priorität mittel
> Two short parallel conveyor belts with grey rollers, the rear one carrying three orange boxes, the front one carrying three green boxes, seen from the side at a slightly raised angle, centred and filling about 85 % of the image width, landscape format 4 : 3


## Runde 35 · entscheidungsbaum

**Regeln der Runde:** WebP (Qualität ca. 85, höchstens 300 KB), Ablage siehe oben, Größe genau 384 × 384. Das Motiv muss noch bei 60 px Kantenlänge erkennbar sein und die ganze Breite oder Höhe nutzen. **An jeden Prompt anhängen:** „centred, filling about 92 % of the image width or height, square format 1 : 1, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels“. Keine Menschen, keine Hände. Bei Tieren auf richtige Zahl von Beinen und Flossen achten.

### 35-1 · `entscheidungsbaum/igel.webp` · 384 × 384 · transparent · Priorität hoch
> A European hedgehog standing in side view facing left, natural brown spines, whole body visible

### 35-2 · `entscheidungsbaum/schnabeltier.webp` · 384 × 384 · transparent · Priorität hoch
> A platypus standing in side view facing left, flat broad bill, brown fur, webbed feet and flat tail clearly visible, whole body visible

### 35-3 · `entscheidungsbaum/blauwal.webp` · 384 × 384 · transparent · Priorität hoch
> A blue whale in side view facing left, long slender blue-grey body with throat grooves and tail fluke, whole body visible, floating freely without water

### 35-4 · `entscheidungsbaum/spatz.webp` · 384 × 384 · transparent · Priorität hoch
> A house sparrow standing in side view facing left, brown and grey plumage, whole body visible

### 35-5 · `entscheidungsbaum/strauss.webp` · 384 × 384 · transparent · Priorität hoch
> A male ostrich standing in side view facing left, long bare neck and long legs, black and white plumage, whole body visible

### 35-6 · `entscheidungsbaum/ente.webp` · 384 × 384 · transparent · Priorität hoch
> A male mallard duck standing in side view facing left, green head, yellow bill, whole body visible

### 35-7 · `entscheidungsbaum/amsel.webp` · 384 × 384 · transparent · Priorität hoch
> A male common blackbird standing in side view facing left, black plumage, orange bill, whole body visible

### 35-8 · `entscheidungsbaum/karpfen.webp` · 384 × 384 · transparent · Priorität hoch
> A common carp in side view facing left, bronze scales, all fins visible, whole body visible, no water

### 35-9 · `entscheidungsbaum/forelle.webp` · 384 × 384 · transparent · Priorität hoch
> A brown trout in side view facing left, dark and red spots, all fins visible, whole body visible, no water

### 35-10 · `entscheidungsbaum/goldfisch.webp` · 384 × 384 · transparent · Priorität hoch
> A goldfish in side view facing left, bright orange scales, all fins visible, whole body visible, no water

### 35-11 · `entscheidungsbaum/hecht.webp` · 384 × 384 · transparent · Priorität hoch
> A northern pike in side view facing left, long green body with pale spots, flat snout, all fins visible, whole body visible, no water

### 35-12 · `entscheidungsbaum/lachs.webp` · 384 × 384 · transparent · Priorität hoch
> An Atlantic salmon in side view facing left, silvery body with small dark spots, all fins visible, whole body visible, no water

### 35-13 · `entscheidungsbaum/guppy.webp` · 384 × 384 · transparent · Priorität hoch
> A male guppy fish in side view facing left, small slender body with a large colourful fan-shaped tail fin, whole body visible, no water

### 35-14 · `entscheidungsbaum/birne.webp` · 384 × 384 · transparent · Priorität hoch
> A single ripe green-yellow pear standing upright with its stem, seen from the front

### 35-15 · `entscheidungsbaum/bus.webp` · 384 × 384 · transparent · Priorität hoch
> A plain modern city bus in one solid blue colour without any lettering, destination display dark and empty, no driver and no passengers, seen from the side

### 35-16 · `entscheidungsbaum/brief.webp` · 384 × 384 · transparent · Priorität hoch
> A single closed white paper envelope with nothing written on it and no stamp, seen from the back at a slight angle

### 35-17 · `entscheidungsbaum/werbepost.webp` · 384 × 384 · transparent · Priorität hoch
> An open garish yellow and red envelope with confetti and a large plain golden star bursting out of it, nothing written on it, seen from the front at a slight angle

### 35-18 · `entscheidungsbaum/zielscheibe.webp` · 384 × 384 · transparent · Priorität mittel
> A round archery target with plain blue, violet and red rings without any numbers and one arrow stuck near the centre, seen from the front at a slight angle

### 35-19 · `entscheidungsbaum/obst-sortieren.webp` · 384 × 384 · transparent · Priorität mittel
> Two small wooden crates side by side, the left one filled only with red apples, the right one filled only with green pears, seen from the front at a slightly raised angle

### 35-20 · `entscheidungsbaum/karteikarten.webp` · 384 × 384 · transparent · Priorität mittel
> A tidy stack of blank index cards in white next to a much smaller separate stack of blank index cards in light blue, seen from above at a slight angle

### 35-21 · `entscheidungsbaum/messschieber.webp` · 384 × 384 · transparent · Priorität mittel
> A steel caliper with a blank smooth beam without any scale markings holding a small red apple between its jaws, seen from the front

### 35-22 · `entscheidungsbaum/notizheft.webp` · 384 × 384 · transparent · Priorität mittel
> A closed school exercise book with a plain blank green cover and several blank yellow sticky markers at its edge, a pencil lying on it, seen from above at a slight angle

### 35-23 · `entscheidungsbaum/weggabelung.webp` · 384 × 384 · transparent · Priorität hoch
> A small cut-out diorama of a light gravel path through green grass that forks into two paths like the letter Y, seen from above at an angle, no signpost


## Runde 36 · kuenstliches-neuron

**Regeln der Runde:** WebP (Qualität ca. 85, höchstens 300 KB), Ablage siehe oben, Größe genau 384 × 384. Das Motiv muss noch bei 60 px Kantenlänge erkennbar sein und die ganze Breite oder Höhe nutzen. **An jeden Prompt anhängen:** „centred, filling about 92 % of the image width or height, square format 1 : 1, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels“. Keine Menschen, keine Hände.

### 36-1 · `kuenstliches-neuron/lampe-aus.webp` · 384 × 384 · transparent · Priorität hoch
> A clear glass incandescent light bulb with silver screw base standing upright, switched off, dark thin filament clearly visible, no glow, the same bulb shape as in `lampe-an.webp`

### 36-2 · `kuenstliches-neuron/regenschirm.webp` · 384 × 384 · transparent · Priorität hoch
> An open blue umbrella with a curved wooden handle, seen from the side, upright

### 36-3 · `kuenstliches-neuron/regenschirm-zu.webp` · 384 × 384 · transparent · Priorität hoch
> The same blue umbrella with a curved wooden handle, closed and neatly wrapped, standing diagonally

### 36-4 · `kuenstliches-neuron/rucksack.webp` · 384 × 384 · transparent · Priorität hoch
> A packed green hiking backpack standing upright, seen from the front, no logo

### 36-5 · `kuenstliches-neuron/stimmkarten.webp` · 384 × 384 · transparent · Priorität hoch
> Three voting paddles standing side by side on small bases, one green with a plain white tick mark, two red with a plain white cross mark, seen from the front

### 36-6 · `kuenstliches-neuron/sirene.webp` · 384 × 384 · transparent · Priorität hoch
> A red rotating warning beacon with a black base, switched on and glowing, seen from the front

### 36-7 · `kuenstliches-neuron/tomate-reif.webp` · 384 × 384 · transparent · Priorität hoch
> A single fully ripe bright red tomato with its green stem, seen from the front

### 36-8 · `kuenstliches-neuron/tomate-gruen.webp` · 384 × 384 · transparent · Priorität hoch
> A single unripe pale green tomato with its green stem, same shape and same size as a ripe tomato, seen from the front

### 36-9 · `kuenstliches-neuron/giesskanne.webp` · 384 × 384 · transparent · Priorität hoch
> A blue metal watering can with a long spout, seen from the side, spout to the left

### 36-10 · `kuenstliches-neuron/topfpflanze.webp` · 384 × 384 · transparent · Priorität hoch
> A healthy small green houseplant with several leaves in a plain terracotta pot, dark moist soil visible, seen from the front at a slightly raised angle

### 36-11 · `kuenstliches-neuron/kippschalter.webp` · 384 × 384 · transparent · Priorität hoch
> A single white wall rocker light switch with a plain frame, seen from the front at a slight angle, no symbols on it

### 36-12 · `kuenstliches-neuron/dimmer.webp` · 384 × 384 · transparent · Priorität hoch
> A white wall-mounted rotary dimmer with a round knob and one small plain notch on the knob, plain frame, seen from the front at a slight angle, no symbols or scale on it

### 36-13 · `kuenstliches-neuron/rampe.webp` · 384 × 384 · transparent · Priorität mittel
> A small wooden toy ramp seen exactly from the side: the left half is a flat board, the right half rises evenly to the right as a straight slope, one blue glass marble lies on the slope held by a tiny peg

### 36-14 · `kuenstliches-neuron/nervenzelle.webp` · 384 × 384 · transparent · Priorität mittel
> A clean anatomical 3D model of a single nerve cell in soft violet: cell body with branching dendrites on the left and one long axon with a segmented pale sheath to the right

### 36-15 · `kuenstliches-neuron/zaun.webp` · 384 × 384 · transparent · Priorität mittel
> A straight section of a natural wooden picket fence, seen from the front at a slight angle, running across the whole width

### 36-16 · `kuenstliches-neuron/zwei-lichtschalter.webp` · 384 × 384 · transparent · Priorität mittel
> Two separate white wall rocker light switches side by side, the left one pressed at the top, the right one pressed at the bottom, connected by a thin grey cable, seen from the front, no symbols on them


## Runde 37 · neuronales-netz

**Regeln der Runde:** Ablage siehe oben, Größe genau 384 × 384, noch bei 60 px Kantenlänge erkennbar. **An jeden Prompt anhängen:** „centred, filling about 92 % of the image width or height, square format 1 : 1, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels“. Paare direkt nacheinander erzeugen: 3 und 4 (Kekse), 5 und 6 (Socken), 7 und 8 (Wiese und Wasser). Nr. 1 und 2 nicht neu erzeugen, sondern die fertigen Tomaten aus Runde 36 (Nr. 7 und 8) ein zweites Mal ablegen.

### 37-1 · `neuronales-netz/tomate-reif.webp` · 384 × 384 · transparent · Priorität hoch
> Use the finished picture from round 36 no. 7 (ripe red tomato); do not generate a new one

### 37-2 · `neuronales-netz/tomate-gruen.webp` · 384 × 384 · transparent · Priorität hoch
> Use the finished picture from round 36 no. 8 (unripe green tomato); do not generate a new one

### 37-3 · `neuronales-netz/keks.webp` · 384 × 384 · transparent · Priorität hoch
> A single perfectly baked round golden-brown chocolate chip cookie, seen from the front at a slightly raised angle

### 37-4 · `neuronales-netz/keks-verbrannt.webp` · 384 × 384 · transparent · Priorität hoch
> A single badly burnt round chocolate chip cookie, almost black with cracked surface, same shape, same size and same camera angle as a normal cookie

### 37-5 · `neuronales-netz/socken-gleich.webp` · 384 × 384 · transparent · Priorität hoch
> Two identical dark blue knitted socks lying side by side, both toes pointing to the right, seen from above

### 37-6 · `neuronales-netz/socken-verschieden.webp` · 384 × 384 · transparent · Priorität hoch
> One dark blue knitted sock and one cream-white knitted sock lying side by side, both toes pointing to the right, seen from above

### 37-7 · `neuronales-netz/wiese.webp` · 384 × 384 · transparent · Priorität mittel
> A square cut-out block of lush green meadow with grass and a few small white daisies, thin layer of soil visible at the front edge, seen at a slightly raised angle

### 37-8 · `neuronales-netz/wasser.webp` · 384 × 384 · transparent · Priorität mittel
> A square cut-out block of clear blue river water with gentle ripples on the surface, same block shape and same camera angle as a square block of meadow

### 37-9 · `neuronales-netz/mischpult.webp` · 384 × 384 · transparent · Priorität hoch
> A small black audio mixing desk with several rows of round knobs and sliding faders in different positions, seen from the front at a raised angle, no symbols or scales on it

### 37-10 · `neuronales-netz/tal-mit-kugel.webp` · 384 × 384 · transparent · Priorität hoch
> A smooth wooden toy track seen exactly from the side with two valleys, the right valley clearly deeper than the left one, one orange marble resting high on the left slope

### 37-11 · `neuronales-netz/vokabelheft.webp` · 384 × 384 · transparent · Priorität hoch
> An open school exercise book lying flat with a vertical line in the middle of each page and neat unreadable wavy pencil scribbles in two columns, a yellow pencil beside it, seen from a raised angle

### 37-12 · `neuronales-netz/zahnraeder.webp` · 384 × 384 · transparent · Priorität mittel
> Three interlocking metal gears of different sizes, one brass, one steel, one copper, seen from the front

### 37-13 · `neuronales-netz/wanderstiefel.webp` · 384 × 384 · transparent · Priorität mittel
> A pair of sturdy brown leather hiking boots with red laces standing side by side, seen from the front at a slight angle, no logo


## Titelbilder (1280 × 720, deckend)

Für jedes Bild diesen Stil verwenden und nur `<MOTIV>` ersetzen:

> Clean schematic illustration for a school science website in the style of a high-quality modern textbook figure, <MOTIV>, drawn as a crisp flat vector illustration with a few meaningful details (not a bare diagram), clear navy outlines (#1e3a6e) of even, medium line weight that stay readable when the image is shown as a small thumbnail, flat fills in pale blue tints (#e5edff and #cfdcf7) and white, one or two accent colours used sparingly (cobalt blue #2c5fd6 plus at most one of raspberry #cc3f76, emerald #0f6544 or amber #b8600c), soft flat shadows only, very pale blue background (#f2f6fd) with a faint fine engineering grid, one clear subject centred with generous white space, orthographic or gentle isometric view, accurate geometry and physically correct proportions, calm, precise and understated, 16:9 landscape, the subject is large and fills about 80 % of the image height, no text, no letters, no numbers, no labels, no logos, no watermark, no glow, no lens flare, no sparkles, no neon, no bokeh, no dark background, no 3D render look, no photorealism

| Runde | Datei | `<MOTIV>` |
|---|---|---|
| 25 | `incoming/vorschau/pixelgrafik.webp` | a large magnifying glass over a simple picture of a house and a tree, inside the lens the picture breaks up into clearly visible square pixels, beside it three small overlapping light circles in red, green and blue |
| 26 | `incoming/vorschau/logikgatter.webp` | two chunky toggle switches on the left, one up and one down, glowing wires running from them into a rounded block in the middle and on to a bright light bulb on the right |
| 27 | `incoming/vorschau/suchen.webp` | a long row of closed identical boxes with one box in the middle lifted open and glowing from inside, a big magnifying glass hovering above it |
| 28 | `incoming/vorschau/endliche-automaten.webp` | three large glossy spheres on a dark table connected by curved glowing arrows, one sphere with a double ring lit up brightly, a small light point travelling along one of the arrows |
| 29 | `incoming/vorschau/caesar.webp` | two large concentric metal cipher discs with evenly spaced blank segments on a dark table, the inner disc turned, one segment pair across both rings glowing brightly, a red wax seal in the blurred background |
| 30 | `incoming/vorschau/asymmetrische-verschluesselung.webp` | an open brass padlock and one single glowing key side by side on a dark table, a small locked wooden chest behind them, several more identical open padlocks in the blurred background |
| 31 | `incoming/vorschau/internet-weg.webp` | a laptop with a plain softly glowing screen on the left and a server cabinet on the right on a dark table, connected by a web of several router boxes with cables, one continuous path of cables glowing brightly through the web |
| 32 | `incoming/vorschau/routing.webp` | a web of six small router boxes connected by cables on a dark table, several tiny glowing parcels travelling along different cables, one cable visibly unplugged and the parcels taking a detour around it |
| 33 | `incoming/vorschau/sql-abfragen.webp` | a school library card index and a bookshelf in the background, in front a glowing grid of blank table rows floating above a dark desk, three of the rows highlighted in blue and flowing into a second smaller table |
| 34 | `incoming/vorschau/von-neumann-rechner.webp` | an open computer case in soft focus in the background, in front a large green circuit board with one square processor chip in the centre, glowing blue and orange copper lines run from it to a row of blank memory modules, small light dots travel along the lines |
| 35 | `incoming/vorschau/entscheidungsbaum.webp` | a light wooden board seen from the front with a branching tree of thin glowing blue lines that splits twice, blank rounded wooden tiles sit at the forks, a small photorealistic dog, a sparrow and a goldfish stand at the three ends of the branches |
| 36 | `incoming/vorschau/kuenstliches-neuron.webp` | three small light switches on the left, each connected by a glowing cable of different thickness to one large translucent glass sphere in the middle, a single bright cable leads from the sphere to a shining light bulb on the right |
| 37 | `incoming/vorschau/neuronales-netz.webp` | two small glass spheres on the left, four larger translucent glass spheres in a column in the middle and one shining glass sphere on the right, all neighbouring columns connected by glowing cables of different thickness |
