# Bildauftrag Informatik: 33 Fotos und 4 Titelbilder

Von der Leitung (Stand 21.12.2026). Zum Einfügen in einen ChatGPT-Chat. Liste, Stellen und Gründe: `docs/BILDER-WUNSCHLISTE.md`, Runden 22–24.

**Runden 25–76** (`pixelgrafik`, `logikgatter`, `suchen`, `endliche-automaten`, `caesar`, `asymmetrische-verschluesselung`, `internet-weg`, `routing`, `sql-abfragen`, `von-neumann-rechner`, `entscheidungsbaum`, `kuenstliches-neuron`, `neuronales-netz`, `rekursion`, `bubble-sort`, `selection-sort`, `insertion-sort`, `merge-sort`, `quicksort`, `sortieren`, `laufzeit`, `listen`, `stapel-schlange`, `binaerbaum`, `graphen`, `dijkstra`, `handlungsreisender`, `struktogramm`, `objekte-klassen`, `er-modell`, `normalisierung`, `zeichencodierung`, `datenmengen`, `pruefziffern`, `paritaet-hamming`, `lauflaengencodierung`, `huffman`, `vektorgrafik`, `abtasten`, `dateisystem`, `computer-aufbau`, `tabellenkalkulation`, `datenbank-tabellen`, `html-css`, `suchmaschine`, `mikrocontroller`, `3d-modellierung`, `digitaler-fussabdruck`, `rechenmaschinen`, `steganografie`, `systemdynamik`, `zellulaere-automaten`) sind hier nicht abgedruckt: Die fertigen Prompts samt Anhang für jeden Prompt stehen in `docs/BILDER-WUNSCHLISTE.md` unter der jeweiligen Runde.

Du erzeugst Bilder für eine kostenlose Lernplattform mit Simulationen für den Informatikunterricht. Die Fotos sind kleine Kacheln mit Gegenständen aus dem Alltag; alles, was sich bewegt oder zählt, zeichnet die Simulation selbst. Achte **genau** auf Format, Blickrichtung und Durchsichtigkeit.

**So arbeitest du**
1. Pro Antwort genau ein Bild, von oben nach unten. Über jedes Bild eine Zeile: `Bild <Nr> · <dateiname>.png`.
2. Den englischen Prompt wörtlich verwenden.
3. **Hintergrund „transparent“:** echte Transparenz. Wenn du das nicht kannst: völlig einfarbiger, flacher Hintergrund ohne Schatten (reines Weiß; bei weißen oder gläsernen Gegenständen reines Grün #00FF00).
4. **Seitenverhältnis einhalten.** Wenn du nur quadratisch oder 3 : 2 kannst: Gegenstand vollständig im Bild, die lange Seite fast ganz ausgefüllt, Rest leer.
5. **Serien:** Die Kacheln einer Simulation gehören zusammen. Erzeuge sie nacheinander und nimm das erste Bild der Serie als Vorlage: gleicher Blickwinkel, gleiches Licht, ähnlicher Maßstab.
6. Vor dem nächsten Bild selbst prüfen (Zeile „Prüfen“) und ggf. neu erzeugen.
7. Grundregeln: fotorealistisch, weiches Studiolicht von links oben, keine harten Schatten, kein Text, keine Zahlen, keine Logos, keine Marken, keine Personen, keine Hände, keine Bildschirme. LEDs und Anzeigen aus.
8. Wichtigste zuerst: alle Bilder mit Priorität **hoch** (22-1, 22-8, 22-9, 23-1, 23-2, 23-5, 24-1, 24-4, 24-7, 24-8). Danach der Rest von oben nach unten.

---

## Runde 22: `binaerzahlen` und `sortieren`

Serie: Kacheln für `binaerzahlen` (22-1 bis 22-7) und für `sortieren` (22-8 bis 22-14).

### 22-1 · `lichtschalter.png` · Priorität hoch
- **Wofür:** Ein Bit als Schalter macht „zwei Zustände“ greifbar; die Fläche über den Lampen ist bei 1280 px leer.
- **Transparent · 1 : 1 (quadratisch) · Ziel 384 × 384 px**
> A single modern white rocker light switch on a square white wall plate, seen exactly from the front, the rocker in the middle position, centred and filling about 80 % of the image, square format, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Wippe in Mittelstellung, keine Schrauben mit Schrift, Platte genau von vorn.

### 22-2 · `binaeruhr.png` · Priorität mittel
- **Wofür:** Binäruhr zeigt Bits als Leuchtpunkte im Alltag; LEDs im Foto aus, die Simulation zeichnet keinen Zustand hinein.
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> A small modern binary LED clock standing upright, a black rectangular front with six columns of small round LEDs arranged in rows of up to four, all LEDs switched off and dark, seen exactly from the front, centred and filling about 85 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Alle LEDs dunkel; keine Ziffern, keine Uhrzeit.

### 22-3 · `speicherriegel.png` · Priorität mittel
- **Wofür:** Wo Bits wirklich gespeichert werden; Byte als Einheit.
- **Transparent · 3 : 1 (sehr breit) · Ziel 768 × 256 px**
> A single green computer memory module (RAM stick) with eight black memory chips and a row of gold contacts along the bottom edge, lying horizontally, seen exactly from the front, centred and filling about 90 % of the image width, wide landscape format 3 : 1, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Ein Riegel, liegend, Kontakte unten; keine Aufdrucke auf den Chips.

### 22-4 · `kaffeetasse.png` · Priorität mittel
- **Wofür:** Eigenes Bild für das Beispiel; zeigt mit einem Augenzwinkern, dass A–F Ziffern sind.
- **Transparent · 1 : 1 (quadratisch) · Ziel 384 × 384 px**
> A single plain white ceramic coffee cup with a saucer, filled with black coffee and a light brown crema, seen slightly from above at an angle, centred and filling about 80 % of the image, square format, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Tasse mit Untertasse, kein Logo, kein Latte-Art-Motiv.

### 22-5 · `farbfaecher.png` · Priorität mittel
- **Wofür:** Hexadezimalzahlen begegnen Lernenden zuerst bei Farbcodes.
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> A colour swatch fan of paper colour samples spread open in a half circle, the strips in rainbow order from red over yellow, green and blue to violet, no printing on the strips, lying flat and seen slightly from above, centred and filling about 85 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Streifen ohne Aufdruck, Regenbogenreihenfolge.

### 22-6 · `abakus.png` · Priorität mittel
- **Wofür:** Stellenwertsystem zum Anfassen (Basis 10); die rechte Spalte ist bei 1280 px unten leer.
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> A classic wooden abacus with a light wooden frame and ten horizontal metal rods, each with ten round beads in alternating red and white groups, the beads pushed to the left, standing upright and seen exactly from the front, centred and filling about 85 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Zehn Stäbe, Kugeln links geschoben, genau von vorn.

### 22-7 · `lochstreifen.png` · Priorität niedrig
- **Wofür:** Geschichte: Bits als Löcher; nur wenn Platz bleibt.
- **Transparent · 3 : 1 (sehr breit) · Ziel 768 × 256 px**
> A long strip of old yellowish paper punched tape with rows of small round holes across its width and a line of tiny feed holes, lying horizontally in a gentle wave, seen from above, centred and filling about 90 % of the image width, wide landscape format 3 : 1, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Löcher in Reihen quer, Papier vergilbt, keine Schrift.

### 22-8 · `spielkarten-faecher.png` · Priorität hoch
- **Wofür:** Insertion Sort entspricht dem Ordnen von Spielkarten; Rückseiten, damit keine Zahlen im Foto stehen.
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> A fan of five playing cards seen from the back with a plain dark blue pattern on each back, spread open in an arc and lying on an invisible surface, seen slightly from above, centred and filling about 80 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Nur Rückseiten, keine Bildseite sichtbar, fünf Karten.

### 22-9 · `buecherregal.png` · Priorität hoch
- **Wofür:** Balken wie Bücher nach Größe ordnen: Alltagsbezug fürs Einstiegsbeispiel.
- **Transparent · 2 : 1 (breit) · Ziel 768 × 384 px**
> A short wooden bookshelf board with eight hardcover books standing upright in a row, the books of clearly different heights in random order, plain coloured spines in muted red, blue, green and ochre without any lettering, seen exactly from the front, centred and filling about 90 % of the image width, landscape format 2 : 1, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Bücher deutlich verschieden hoch und ungeordnet; Buchrücken ohne Schrift.

### 22-10 · `balkenwaage.png` · Priorität mittel
- **Wofür:** Vergleichen = zwei Dinge wiegen (Unplugged-Idee im Lernmaterial).
- **Transparent · 1 : 1 (quadratisch) · Ziel 384 × 384 px**
> A small classic brass balance scale with two round pans hanging from a horizontal beam on a central column, both pans empty and level, seen exactly from the front, centred and filling about 80 % of the image, square format, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Beide Schalen leer und auf gleicher Höhe.

### 22-11 · `seifenblasen.png` · Priorität mittel
- **Wofür:** Herkunft des Namens „Bubble“: große Werte steigen wie Blasen auf.
- **Transparent · 1 : 1 (quadratisch) · Ziel 384 × 384 px**
> A cluster of shiny soap bubbles of clearly different sizes floating upwards, the largest at the top, rainbow reflections on their surfaces, seen from the front, centred and filling about 80 % of the image, square format, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Blasen klar verschieden groß, die größte oben.

### 22-12 · `holzkloetze.png` · Priorität mittel
- **Wofür:** Selection Sort sucht das kleinste Stück im Rest; Holzklötze verschiedener Höhe sind das Unplugged-Material.
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> A row of six plain light wooden building blocks of the same width but clearly different heights, standing side by side on an invisible surface in random order, seen exactly from the front with a slight shadow, centred and filling about 90 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Gleich breit, verschieden hoch, ungeordnet; genau von vorn.

### 22-13 · `stoppuhr.png` · Priorität mittel
- **Wofür:** Wettlauf und Aufwand handeln von Zeit; kleines Symbol statt Text.
- **Transparent · 1 : 1 (quadratisch) · Ziel 384 × 384 px**
> A classic silver mechanical stopwatch with a white dial, a single black hand and a crown button at the top, the dial without numbers, seen exactly from the front, centred and filling about 80 % of the image, square format, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Zifferblatt ohne Zahlen und Striche mit Zahlen; ein Zeiger.

### 22-14 · `zielflagge.png` · Priorität niedrig
- **Wofür:** Macht das Ende des Wettlaufs sichtbar; nie allein (Text bleibt).
- **Transparent · 3 : 2 · Ziel 384 × 256 px**
> A small black and white chequered racing flag on a short silver pole, waving slightly, seen from the front, centred and filling about 85 % of the image width, landscape format 3 : 2, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Schwarz-weiß kariert, kurze Stange, keine Schrift.

### 22-15 · Titelbild `binaerzahlen.png` · 1280 × 720
- **Deckend · 16 : 9 · Zeichnung im Schulbuchstil, kein Foto** (gleicher Stil wie alle Titelbilder der Seite)
> Clean schematic illustration for a school science website in the style of a high-quality modern textbook figure, a row of eight light bulbs on a wooden board, some glowing warm white and some switched off, below each bulb a small white light switch, next to the board a green computer memory module and a wooden abacus, drawn as a crisp flat vector illustration with a few meaningful details (not a bare diagram), clear navy outlines (#1e3a6e) of even, medium line weight that stay readable when the image is shown as a small thumbnail, flat fills in pale blue tints (#e5edff and #cfdcf7) and white, one or two accent colours used sparingly (cobalt blue #2c5fd6 plus at most one of raspberry #cc3f76, emerald #0f6544 or amber #b8600c), soft flat shadows only, very pale blue background (#f2f6fd) with a faint fine engineering grid, one clear subject centred with generous white space, orthographic or gentle isometric view, accurate geometry and physically correct proportions, calm, precise and understated, 16:9 landscape, the subject is large and fills about 80 % of the image height, no text, no letters, no numbers, no labels, no logos, no watermark, no glow, no lens flare, no sparkles, no neon, no bokeh, no dark background, no 3D render look, no photorealism
- **Prüfen:** keine Schrift oder Pseudo-Schrift, heller Hintergrund, Motiv nicht angeschnitten, kein Glanz- oder 3D-Look.

### 22-16 · Titelbild `sortieren.png` · 1280 × 720
- **Deckend · 16 : 9 · Zeichnung im Schulbuchstil, kein Foto** (gleicher Stil wie alle Titelbilder der Seite)
> Clean schematic illustration for a school science website in the style of a high-quality modern textbook figure, a wooden table with a row of light wooden blocks of different heights, the left part already arranged from short to tall and the right part still mixed, next to them a small brass balance scale and a fan of playing cards seen from the back, drawn as a crisp flat vector illustration with a few meaningful details (not a bare diagram), clear navy outlines (#1e3a6e) of even, medium line weight that stay readable when the image is shown as a small thumbnail, flat fills in pale blue tints (#e5edff and #cfdcf7) and white, one or two accent colours used sparingly (cobalt blue #2c5fd6 plus at most one of raspberry #cc3f76, emerald #0f6544 or amber #b8600c), soft flat shadows only, very pale blue background (#f2f6fd) with a faint fine engineering grid, one clear subject centred with generous white space, orthographic or gentle isometric view, accurate geometry and physically correct proportions, calm, precise and understated, 16:9 landscape, the subject is large and fills about 80 % of the image height, no text, no letters, no numbers, no labels, no logos, no watermark, no glow, no lens flare, no sparkles, no neon, no bokeh, no dark background, no 3D render look, no photorealism
- **Prüfen:** keine Schrift oder Pseudo-Schrift, heller Hintergrund, Motiv nicht angeschnitten, kein Glanz- oder 3D-Look.

## Runde 23: `roboter-programmieren`

Serie: Kacheln für `roboter-programmieren` (23-1 bis 23-10, außer 23-5).

### 23-1 · `lernroboter.png` · Priorität hoch
- **Wofür:** Die Miniwelt ist ein Modell echter Lernroboter, wie sie im Unterricht auf dem Boden fahren.
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> A small friendly educational floor robot for schools, round white body on two wheels with a small caster, no face, no display, no buttons visible, seen from the front at a slight angle from above, centred and filling about 80 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Kein Gesicht, keine Augen, keine Anzeige, keine Marke.

### 23-2 · `saugroboter.png` · Priorität hoch
- **Wofür:** Ein Saugroboter fährt, bis sein Sensor ein Hindernis meldet: genau `while front_is_clear():`.
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> A round grey robot vacuum cleaner without any markings, the front bumper and a small sensor window visible, lying on an invisible floor, seen from the front at a slight angle from above, centred and filling about 85 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Rund, ohne Marke und ohne Leuchtanzeige.

### 23-3 · `treppe.png` · Priorität mittel
- **Wofür:** Wiederholung im Alltag: Stufe für Stufe dasselbe Muster.
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> A short flight of five plain light grey concrete stairs, seen from the side so that the regular step profile is clearly visible, centred and filling about 85 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Fünf gleich hohe Stufen, Profil klar von der Seite.

### 23-4 · `muenzen.png` · Priorität mittel
- **Wofür:** Bezug zu den Münzen in der Welt.
- **Transparent · 1 : 1 (quadratisch) · Ziel 384 × 384 px**
> A small stack of shiny gold coins without any embossed numbers or symbols, three coins lying flat beside the stack, seen slightly from above, centred and filling about 80 % of the image, square format, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Münzen ohne Prägung, Zahlen oder Symbole.

### 23-5 · `heckenlabyrinth.png` · Priorität hoch
- **Wofür:** Rechte-Hand-Regel ist ein echtes Verfahren, um aus einem Labyrinth zu finden.
- **Deckend · 2 : 1 (breit) · Ziel 768 × 384 px**
> A green hedge maze in a park seen from above at a steep angle, narrow gravel paths between neatly trimmed hedges, summer daylight, filling the whole image, wide landscape format 2 : 1, photorealistic, soft natural light, no text, no logos, no people
- **Prüfen:** Deckend, steil von oben, Wege klar erkennbar; keine Menschen.

### 23-6 · `fliesen.png` · Priorität mittel
- **Wofür:** Muster entstehen durch verschachtelte Wiederholung, wie beim Fliesenlegen.
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> A small section of a square tile pattern made of plain white and light blue ceramic tiles, laid in a regular grid, seen exactly from above, a few loose tiles at one edge, centred and filling about 85 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Regelmäßiges Gitter, genau von oben.

### 23-7 · `handzaehler.png` · Priorität mittel
- **Wofür:** Eine Variable zählt wie ein Handzähler: jeder Druck „+1“.
- **Transparent · 1 : 1 (quadratisch) · Ziel 384 × 384 px**
> A classic chrome hand tally counter with a mechanical counter window showing only blank wheels, a push button on top and a finger ring, seen from the front, centred and filling about 80 % of the image, square format, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Zählwerk leer (keine Ziffern), Knopf oben.

### 23-8 · `bausteine.png` · Priorität mittel
- **Wofür:** Eigene Befehle setzen sich aus vorhandenen zusammen wie Bausteine.
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> A small stack of plain light wooden building blocks of different shapes, cubes and bricks, arranged into a simple tower, seen from the front at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Holz ohne Farbe und ohne Buchstaben auf den Klötzen.

### 23-9 · `pfeilkarten.png` · Priorität mittel
- **Wofür:** Unplugged-Variante für den Unterricht (Lernmaterial).
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> Three square white cards lying on a light wooden floor in a row, each card printed only with a single large dark arrow, one pointing up, one curving left, one curving right, seen from above, centred and filling about 85 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Genau drei Karten, je nur ein Pfeil; keine Hände.

### 23-10 · `spielmatte.png` · Priorität niedrig
- **Wofür:** Lernroboter fahren auf Gittermatten; nur wenn Platz bleibt.
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> A square play mat for floor robots with a light grey grid of equal squares, lying flat, slightly rolled up at one corner, seen from above at an angle, centred and filling about 85 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Graues Gitter aus gleichen Quadraten, keine Zahlen auf der Matte.

### 23-11 · Titelbild `roboter-programmieren.png` · 1280 × 720
- **Deckend · 16 : 9 · Zeichnung im Schulbuchstil, kein Foto** (gleicher Stil wie alle Titelbilder der Seite)
> Clean schematic illustration for a school science website in the style of a high-quality modern textbook figure, a small round white educational floor robot without a face standing on a large grid play mat, a few gold coins lying on some squares of the grid, next to the mat three white cards with arrows, drawn as a crisp flat vector illustration with a few meaningful details (not a bare diagram), clear navy outlines (#1e3a6e) of even, medium line weight that stay readable when the image is shown as a small thumbnail, flat fills in pale blue tints (#e5edff and #cfdcf7) and white, one or two accent colours used sparingly (cobalt blue #2c5fd6 plus at most one of raspberry #cc3f76, emerald #0f6544 or amber #b8600c), soft flat shadows only, very pale blue background (#f2f6fd) with a faint fine engineering grid, one clear subject centred with generous white space, orthographic or gentle isometric view, accurate geometry and physically correct proportions, calm, precise and understated, 16:9 landscape, the subject is large and fills about 80 % of the image height, no text, no letters, no numbers, no labels, no logos, no watermark, no glow, no lens flare, no sparkles, no neon, no bokeh, no dark background, no 3D render look, no photorealism
- **Prüfen:** keine Schrift oder Pseudo-Schrift, heller Hintergrund, Motiv nicht angeschnitten, kein Glanz- oder 3D-Look.

## Runde 24: `pseudocode-werkstatt`

Serie: Kacheln für `pseudocode-werkstatt` (24-1 bis 24-9).

### 24-1 · `schubladen.png` · Priorität hoch
- **Wofür:** Eine Variable ist wie eine Schublade mit Namen: Es liegt immer genau ein Wert darin.
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> A small wooden chest of three drawers, one drawer pulled half open and containing a single small object, plain wooden knobs, no labels, seen from the front at a slight angle, centred and filling about 80 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Genau eine Schublade halb offen; Knöpfe ohne Schilder.

### 24-2 · `eierkarton.png` · Priorität mittel
- **Wofür:** Eine Liste hat nummerierte Plätze nebeneinander, wie ein Eierkarton.
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> An open cardboard egg carton with two rows of six cups, some cups holding white eggs and some empty, seen from above at an angle, centred and filling about 85 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Zwei Reihen à sechs Mulden, einige leer.

### 24-3 · `perlenkette.png` · Priorität mittel
- **Wofür:** Eine Zeichenkette ist eine Folge einzelner Zeichen.
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> A row of colourful wooden beads threaded on a straight string, lying flat, both string ends loose, seen from above, centred and filling about 85 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Perlen in einer geraden Reihe, Schnurenden lose.

### 24-4 · `matroschka.png` · Priorität hoch
- **Wofür:** Jede Puppe enthält eine kleinere, bis zur kleinsten (Abbruchbedingung).
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> A set of five plain painted wooden nesting dolls without faces, standing in a row from largest to smallest, the largest one opened in two halves, seen from the front, centred and filling about 85 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Fünf Puppen ohne Gesicht, von groß nach klein, die größte geöffnet.

### 24-5 · `lupe.png` · Priorität mittel
- **Wofür:** Fehlersuche: genau hinsehen, Zeile für Zeile.
- **Transparent · 1 : 1 (quadratisch) · Ziel 384 × 384 px**
> A classic magnifying glass with a dark handle lying diagonally, a small ladybird beetle visible under the lens, seen from above, centred and filling about 80 % of the image, square format, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Linse völlig klar (nicht milchig), Käfer darunter gut sichtbar.

### 24-6 · `notizblock.png` · Priorität mittel
- **Wofür:** Tracetabellen schreibt man auch auf Papier.
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> A spiral-bound paper notepad lying flat with a hand-drawn empty table grid in pencil (lines only, no writing) and a pencil beside it, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Tabellengitter leer, keine Schrift, keine Zahlen.

### 24-7 · `tellerstapel.png` · Priorität hoch
- **Wofür:** Der Aufrufstapel funktioniert wie ein Tellerstapel: Der zuletzt aufgelegte kommt zuerst weg.
- **Transparent · 1 : 1 (quadratisch) · Ziel 384 × 384 px**
> A neat stack of six plain white dinner plates, seen from the front at a slight angle from above, centred and filling about 75 % of the image, square format, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Sechs gleiche weiße Teller, sauber gestapelt.

### 24-8 · `klemmbrett.png` · Priorität hoch
- **Wofür:** Testfälle sind eine Checkliste.
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> A clipboard with a sheet of paper showing a column of empty checkboxes, three of them ticked with a pencil mark, no writing, a pencil lying beside it, seen from above at a slight angle, centred and filling about 85 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Kästchen ohne Schrift, genau drei abgehakt.

### 24-9 · `zahnraeder.png` · Priorität niedrig
- **Wofür:** Eine Funktion ist ein Baustein, der Eingaben in ein Ergebnis verwandelt.
- **Transparent · 4 : 3 · Ziel 512 × 384 px**
> Two interlocking metal gear wheels of different sizes standing upright, seen from the front, centred and filling about 80 % of the image width, landscape format 4 : 3, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels
- **Prüfen:** Zwei verschieden große Zahnräder, Zähne greifen ineinander.

### 24-10 · Titelbild `pseudocode-werkstatt.png` · 1280 × 720
- **Deckend · 16 : 9 · Zeichnung im Schulbuchstil, kein Foto** (gleicher Stil wie alle Titelbilder der Seite)
> Clean schematic illustration for a school science website in the style of a high-quality modern textbook figure, a spiral notepad with a hand-drawn empty table grid and a pencil, beside it a small stack of plates and a chest of drawers with one drawer open, all on a light desk, drawn as a crisp flat vector illustration with a few meaningful details (not a bare diagram), clear navy outlines (#1e3a6e) of even, medium line weight that stay readable when the image is shown as a small thumbnail, flat fills in pale blue tints (#e5edff and #cfdcf7) and white, one or two accent colours used sparingly (cobalt blue #2c5fd6 plus at most one of raspberry #cc3f76, emerald #0f6544 or amber #b8600c), soft flat shadows only, very pale blue background (#f2f6fd) with a faint fine engineering grid, one clear subject centred with generous white space, orthographic or gentle isometric view, accurate geometry and physically correct proportions, calm, precise and understated, 16:9 landscape, the subject is large and fills about 80 % of the image height, no text, no letters, no numbers, no labels, no logos, no watermark, no glow, no lens flare, no sparkles, no neon, no bokeh, no dark background, no 3D render look, no photorealism
- **Prüfen:** keine Schrift oder Pseudo-Schrift, heller Hintergrund, Motiv nicht angeschnitten, kein Glanz- oder 3D-Look.

---

**Abgabe:** Die Bilder mit genau diesen Dateinamen auf GitHub hochladen: Repository `gori-creator/Scitura.de`, neuer Zweig `bilder/informatik-r22-24` von `main`, Fotos in den Ordner `incoming/informatik/`, Titelbilder in `incoming/vorschau/`. Danach Bescheid geben; Zuschnitt, WebP und Einbau übernimmt Claude (`docs/agenten/AUFTRAG-BILDER-INFORMATIK-CODEX.md`, Abschnitt „Einbau“).
