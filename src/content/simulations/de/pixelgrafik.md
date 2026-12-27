---
description: "Wie Bilder im Rechner gespeichert werden: Pixel als Gitter, Schwarz-Weiß als Bits, Graustufen, RGB-Farben mit Hexadezimalcode, Auflösung, Farbtiefe und Speicherbedarf. Selbst malen, Lichtfarben mischen, Speicher berechnen, mit Unplugged-Variante und Übungsaufgaben."
---

## Worum geht es?

Ein Bild im Rechner besteht aus vielen kleinen Quadraten. Diese Quadrate heißen **Pixel**. Jedes Pixel hat genau eine Farbe, und diese Farbe wird als **Zahl** gespeichert. Ein Rechner kennt nur Zahlen aus 0 und 1. Eine solche Stelle heißt **Bit**, 8 Bit sind ein **Byte**.

Hier siehst du, wie aus Zahlen Bilder werden. Du malst selbst, mischst Licht und rechnest aus, wie viel Speicher ein Bild braucht.

Die Simulation hat fünf Ansichten:

- **Schwarz-Weiß als Bits:** ein Gitter zum Malen. Neben jeder Zeile steht ihre **Bitfolge**, dazu Zähler und der Text im Format PBM.
- **Graustufen:** Bilder in Grautönen mit 1, 2, 4 oder 8 Bit je Pixel, mit Pinsel, Vergleich der Stufen und Text im Format PGM.
- **RGB-Farben:** drei Lichtkreise in Rot, Grün und Blau mischen sich. Dazu stehen der Hexadezimalcode und die Werte der drei Kanäle.
- **Auflösung und Speicher:** ein Bild in wählbarer Auflösung und Farbtiefe. Tippst du ein Pixel an, siehst du seine Farbwerte; bei feinen Bildern zeigt eine **Lupe** die Pixel ringsum. Der Speicherbedarf wird Schritt für Schritt vorgerechnet.
- **Üben:** Aufgaben auf zwei Niveaus. Die Zahlen wechseln mit der Aufgabennummer, ein Lösungsweg ist dabei.

## Pixel und Bits

Stell dir kariertes Papier vor. Jedes Kästchen ist entweder **ausgemalt** oder **leer**. Ein ausgemaltes Kästchen ist eine **1**, ein leeres eine **0**. So wird aus einem Bild eine Liste von Zahlen.

Zeile für Zeile, von oben nach unten: Ein Bild mit 8 × 8 Pixeln hat 8 Zeilen mit je 8 Bit. Zusammen sind das 64 Bit, also **8 Byte**.

Der Smiley in der Simulation sieht als Zahlen so aus (1 = schwarz):

```
00111100
01000010
10100101
10000001
10100101
10011001
01000010
00111100
```

Bei einem 8 Pixel breiten Bild stehen neben den Bits zwei kurze Zeichen, zum Beispiel `3C` für `0011 1100`. Das ist die Kurzschreibweise in **Hexadezimalzahlen** (siehe unten).

**Die Bedeutung ist eine Vereinbarung.** Ob 1 schwarz oder weiß bedeutet, legt man fest. Im Dateiformat **PBM** gilt: 1 = schwarz. Schaltest du die Festlegung um, kehrt sich das Bild um, aber die Bits bleiben gleich.

**Text im Format PBM.** Die Datei beginnt mit `P1`, dann folgen Breite und Höhe, dann die Bits:

```
P1
8 8
0 0 1 1 1 1 0 0
…
```

**Buchstaben aus wenigen Pixeln.** Das Muster „Buchstabe A“ hat 5 Spalten und 7 Zeilen. Das sind 35 Bit, also etwas mehr als 4 Byte (35 : 8 = 4,375).

## Graustufen

Nur Schwarz und Weiß reicht für Fotos nicht. Nimmt man **mehr Bit je Pixel**, gibt es mehr Grautöne.

| Bit je Pixel | Stufen (2ⁿ) | Beispiel |
|---|---|---|
| 1 | 2 | Schwarz und Weiß |
| 2 | 4 | Schwarz, zwei Grautöne, Weiß |
| 4 | 16 | 16 Grautöne |
| 8 | 256 | 256 Grautöne |

Jedes zusätzliche Bit **verdoppelt** die Zahl der Stufen. Die Stufen zählen ab 0: Bei 2 Bit gibt es die Stufen 0, 1, 2, 3. Stufe 0 ist Schwarz (Grauwert 0), die höchste Stufe ist Weiß (Grauwert 255). Dazwischen liegen gleiche Abstände, bei 2 Bit also die Grauwerte 0, 85, 170, 255.

**Ein Grauwert wird einer Stufe zugeordnet** (Fachwort: **Quantisierung**). Die Simulation rechnet so:

- Stufe = Grauwert · (Zahl der Stufen) : 256, dann **abrunden**.
- Beispiel mit 2 Bit (4 Stufen): 200 · 4 : 256 = 3,125, also Stufe 3, also Grauwert 255.
- Beispiel: 100 · 4 : 256 = 1,5625, also Stufe 1, also Grauwert 85.

Im Format **PGM** steht `P2`, dann Breite, Höhe, der höchste Wert und die Stufen. Beim Verlauf mit 2 Bit stehen in jeder Zeile: `0 0 1 1 2 2 3 3`.

## Farben mischen mit RGB

Ein Bildschirm macht Farben aus **Licht**. Jedes Pixel hat drei winzige Lampen: **R**ot, **G**rün und **B**lau. Jede Lampe leuchtet mit einem Wert von **0** (aus) bis **255** (volle Stärke).

Das ist **additive Mischung**: Licht kommt zu Licht dazu, es wird heller.

| Rot | Grün | Blau | Ergebnis |
|---|---|---|---|
| 0 | 0 | 0 | Schwarz |
| 255 | 0 | 0 | Rot |
| 255 | 255 | 0 | Gelb |
| 0 | 255 | 255 | Cyan (Türkis) |
| 255 | 0 | 255 | Magenta |
| 255 | 255 | 255 | Weiß |
| 255 | 128 | 0 | Orange |

Im Malkasten ist das anders: Farbe schluckt Licht (**subtraktive Mischung**). Mischst du viele Farben, wird das Ergebnis dunkel und oft braun. Beim Licht ist es umgekehrt.

**Wie viele Farben?** Jeder Kanal hat 8 Bit, also 256 Werte. Zusammen sind das 24 Bit je Pixel und 256 · 256 · 256 = **16 777 216** Farben.

**Weniger Bit je Kanal.** In der Ansicht kannst du 1, 2, 4 oder 8 Bit je Kanal wählen. Mit 1 Bit je Kanal gibt es nur 8 Farben. Dann wird Orange zu Gelb, weil Grün 128 auf 255 gerundet wird.

## Hexadezimalcodes

Farben schreibt man oft als **Hexcode**, zum Beispiel `#FF8000`. Das Hexadezimalsystem hat 16 Ziffern: 0 bis 9 und A bis F (A = 10, B = 11, C = 12, D = 13, E = 14, F = 15).

Ein Hexcode besteht aus `#RRGGBB`: **zwei Ziffern je Kanal**. Die erste Ziffer zählt 16er, die zweite Einer.

- `FF` = 15 · 16 + 15 = **255**
- `80` = 8 · 16 + 0 = **128**
- `3A` = 3 · 16 + 10 = **58**, binär `0011 1010`
- `00` = **0**

Also bedeutet `#FF8000`: Rot 255, Grün 128, Blau 0. Zwei Hexadezimalziffern sind genau **8 Bit**, denn jede Ziffer steht für 4 Bit.

## Auflösung, Farbtiefe und Speicher

**Auflösung** heißt: Wie viele Pixel hat das Bild? Man schreibt Breite × Höhe, zum Beispiel 640 × 480. **Farbtiefe** heißt: Wie viele Bit hat jedes Pixel?

Mehr Pixel zeigen mehr Einzelheiten. Bei wenigen Pixeln sieht man **Treppenstufen** und grobe Quadrate.

**Speicherbedarf** eines Bildes ohne Kompression:

1. Pixel = Breite × Höhe
2. Bit = Pixel × Farbtiefe
3. Byte = Bit : 8

Danach wird in größere Einheiten umgerechnet: **1 kB = 1000 Byte**, 1 MB = 1000 kB, 1 GB = 1000 MB. Manche Programme rechnen mit 1024: Dann heißen die Einheiten **KiB**, MiB und GiB (1 KiB = 1024 Byte). Die Simulation zeigt diese Werte in Klammern.

**Beispiel Full HD** (1920 × 1080, 24 Bit):

- 1920 · 1080 = 2 073 600 Pixel
- 2 073 600 · 24 = 49 766 400 Bit
- 49 766 400 : 8 = **6 220 800 Byte**, rund **6,22 MB**

| Format | Pixel | Speicher bei 24 Bit |
|---|---|---|
| VGA 640 × 480 | 307 200 | 921,6 kB |
| HD 1280 × 720 | 921 600 | rund 2,76 MB |
| Full HD 1920 × 1080 | 2 073 600 | rund 6,22 MB |
| 4K 3840 × 2160 | 8 294 400 | rund 24,9 MB |
| Handykamera 4000 × 3000 | 12 000 000 | 36 MB |

12 000 000 Pixel sind **12 Megapixel** (MP). Mit 1 Bit statt 24 Bit braucht jedes Bild nur den 24. Teil: VGA hätte dann 38 400 Byte.

**Doppelte Breite und doppelte Höhe** heißt **viermal** so viele Pixel und viermal so viel Speicher. Von 32 × 24 auf 64 × 48 Pixel wächst der Speicher bei 24 Bit von 2 304 Byte auf 9 216 Byte.

Echte Bilddateien wie PNG oder JPEG sind meistens viel kleiner, weil sie **komprimiert** sind.

## Typische Fehlvorstellungen

| Fehlvorstellung | Gegenbeispiel in der Simulation |
|---|---|
| „Ein Bild im Rechner ist glatt. Pixel gibt es nur bei schlechten Bildern.“ | Ansicht „Auflösung und Speicher“: Bei 16 × 12 Pixeln sieht man jedes Quadrat. Auch ein feines Bild besteht aus Pixeln. |
| „Doppelte Breite und Höhe heißt doppelter Speicher.“ | Die Vergleichstabelle zeigt: Es ist viermal so viel. |
| „Mit 8 Bit gibt es 8 Farben.“ | Anzeige „2⁸ = 256“: Jedes Bit verdoppelt die Möglichkeiten. |
| „Rot und Grün gemischt gibt Braun.“ | RGB-Mischer: Licht mischt additiv, Rot + Grün = Gelb. |
| „1 heißt hell, 0 heißt dunkel.“ | Festlegung umschalten: Das Bild kehrt sich um, die Bits bleiben gleich. |
| „Hexcodes sind Geheimzeichen.“ | Die Tabelle zeigt jeden Kanal dezimal, binär und hexadezimal. |
| „Ein Pixel hat eine feste Größe in Zentimetern.“ | Die Bildfläche bleibt gleich groß. Bei weniger Pixeln werden die Quadrate größer. |

## Ausprobieren

1. [Smiley: 64 Pixel = 64 Bit = 8 Byte](?mode=bits&mu=smiley&gw=8&gh=8&_hide=1): Tippe ein Pixel an. Welche Zeile ändert sich?
2. [Bitfolgen lesen: Pfeil](?mode=bits&mu=pfeil&gw=8&gh=8&_hide=1): Lies die Bits neben dem Bild. Drücke dann „Zeile für Zeile zeichnen“ und vergleiche.
3. [Buchstabe A in 5 × 7 Pixeln](?mode=bits&mu=buchstabe&gw=5&gh=7&_hide=1): Wie viele Bit sind es? Male aus dem A einen anderen Buchstaben.
4. [Gleiche Bits, andere Bedeutung](?mode=bits&mu=herz&gw=8&gh=8&inv=1&_hide=1): Hier gilt 1 = weiß. Schalte die Festlegung um und beobachte Bits und Bild.
5. [Selbst malen mit Zahlen in den Pixeln](?mode=bits&mu=leer&gw=8&gh=8&zi=1&_hide=1): Male dein Zeichen und lies den PBM-Text.
6. [Spielfigur 11 × 8](?mode=bits&mu=invader&gw=11&gh=8&_hide=1): Wie viele Byte braucht die Figur mit 1 Bit je Pixel?
7. [Verlauf mit 2 Bit: 4 Stufen](?mode=grau&gm=verlauf&gb=2&zi=1&_hide=1): Welche Stufen stehen in den Pixeln?
8. [Kugel mit 4 Bit: 16 Stufen](?mode=grau&gm=kugel&gb=4&_hide=1): Stelle 1 Bit ein. Was geht verloren?
9. [Rot + Grün = Gelb](?mode=rgb&r=255&g=255&b=0&hx=%23FFFF00&_hide=1): Verändere nur Grün. Welche Farben entstehen zwischen Rot und Gelb?
10. [Alle drei Farben = Weiß](?mode=rgb&r=255&g=255&b=255&hx=%23FFFFFF&_hide=1): Stelle einen Kanal auf 0 und sage die Farbe vorher.
11. [Orange mit nur 1 Bit je Kanal](?mode=rgb&r=255&g=128&b=0&hx=%23FF8000&kb=1&_hide=1): Die Regler stehen auf Orange, das Ergebnis ist Gelb. Warum? Wähle dann 2, 4 und 8 Bit.
12. [Grobes Bild: 16 × 12 Pixel](?mode=aufl&im=foto1&bw=16&ft=24&_hide=1): Tippe ein Pixel an und lies seine Werte. Erhöhe die Auflösung Schritt für Schritt.
13. [1 Bit: nur Schwarz und Weiß](?mode=aufl&im=szene&bw=128&ft=1&_hide=1): Welche Teile der gezeichneten Szene werden weiß? Vergleiche mit 8 Bit.
14. [Nur 8 Farben](?mode=aufl&im=foto2&bw=128&ft=3&_hide=1): Wo sieht man harte Übergänge?
15. [Speicher für ein Full-HD-Bild](?mode=aufl&im=foto3&bw=256&ft=24&fm=fhd&_hide=1): Rechne zuerst selbst und vergleiche mit dem Rechenweg.
16. [Üben: 12 Aufgabenarten](?mode=ueben&qn=1&_hide=1): sechs Arten auf Grundniveau, sechs auf erhöhtem Niveau.

## Aufgaben

**Grundniveau**

**1. Pixel zählen.** Die Bitfolgen `01100110`, `10011001`, `11100111` beschreiben drei Zeilen (1 = schwarz). Wie viele schwarze Pixel sind es? [Zur Kontrolle](?mode=bits&mu=leer&gw=8&gh=4&px=6699e700&zi=1&_hide=1)

<details>
<summary>Lösung</summary>

4 + 4 + 6 = **14** schwarze Pixel. Die vierte Zeile im Bild ist leer.

</details>

**2. Aus Bits wird ein Bild.** Zeichne auf kariertes Papier: erste Zeile `11111111`, dann siebenmal `00011000`. Was entsteht? [Zur Kontrolle](?mode=bits&mu=leer&gw=8&gh=8&px=ff18181818181818&_hide=1)

<details>
<summary>Lösung</summary>

Oben ein Balken über die ganze Breite, darunter ein Strich in der Mitte: ein großes **T**.

</details>

**3. Speicher eines Schwarz-Weiß-Bildes.** Wie viele Byte braucht ein Bild mit 16 × 16 Pixeln und 1 Bit je Pixel? [Zur Kontrolle](?mode=bits&mu=leer&gw=16&gh=16&_hide=1)

<details>
<summary>Lösung</summary>

16 · 16 = 256 Pixel, also 256 Bit. 256 : 8 = **32 Byte**. Das ist viermal so viel wie bei 8 × 8 Pixeln (8 Byte).

</details>

**4. Wie viele Grautöne?** Wie viele Stufen gibt es bei 4 Bit je Pixel? [Zur Kontrolle](?mode=grau&gm=verlauf&gb=4&_hide=1)

<details>
<summary>Lösung</summary>

2 · 2 · 2 · 2 = **16** Stufen (nicht 4).

</details>

**5. Licht mischen.** Rot 0, Grün 255, Blau 255: Welche Farbe siehst du? [Zur Kontrolle](?mode=rgb&r=0&g=255&b=255&hx=%2300FFFF&_hide=1)

<details>
<summary>Lösung</summary>

Grünes und blaues Licht ergeben **Cyan** (Türkis).

</details>

**6. Kanalwerte aus dem Code.** Welche Werte für Rot, Grün und Blau stecken in `#3A7FFF`? [Zur Kontrolle](?mode=rgb&r=58&g=127&b=255&hx=%233A7FFF&_hide=1)

<details>
<summary>Lösung</summary>

`3A` = 3 · 16 + 10 = **58**, `7F` = 7 · 16 + 15 = **127**, `FF` = **255**.

</details>

**Erhöhtes Niveau**

**7. Von dezimal nach hexadezimal.** Schreibe die Farbe Rot 200, Grün 0, Blau 0 als Hexcode. Wie lautet 200 binär? [Zur Kontrolle](?mode=rgb&r=200&g=0&b=0&hx=%23C80000&_hide=1)

<details>
<summary>Lösung</summary>

200 : 16 = 12 Rest 8. Die 12 ist `C`, also `C8`. Der Code heißt **#C80000**. Binär: **1100 1000** (128 + 64 + 8 = 200).

</details>

**8. Speicher eines Farbbildes.** Wie viel Speicher braucht ein VGA-Bild (640 × 480) mit 24 Bit und mit 8 Bit je Pixel? [Zur Kontrolle](?mode=aufl&im=szene&bw=64&ft=24&fm=vga&_hide=1)

<details>
<summary>Lösung</summary>

640 · 480 = 307 200 Pixel. Bei 24 Bit sind das 3 Byte je Pixel: **921 600 Byte = 921,6 kB**. Bei 8 Bit (1 Byte je Pixel): **307,2 kB**, also ein Drittel.

</details>

**9. Wie viele Bit braucht man?** Ein Bild soll 100 verschiedene Farben haben können. [Ähnliche Aufgaben](?mode=ueben&qn=8&_hide=1)

<details>
<summary>Lösung</summary>

2⁶ = 64 reicht nicht, 2⁷ = 128 reicht. Man braucht **7 Bit** je Pixel.

</details>

**10. Stufen bei 2 Bit.** Welche Stufe und welcher Grauwert entstehen aus den Grauwerten 100 und 200? [Zur Kontrolle](?mode=grau&gm=verlauf&gb=2&zi=1&_hide=1)

<details>
<summary>Lösung</summary>

100 · 4 : 256 = 1,5625, abgerundet **Stufe 1**, Grauwert **85**. 200 · 4 : 256 = 3,125, abgerundet **Stufe 3**, Grauwert **255**.

</details>

**11. Auflösung verdoppeln.** Ein Bild hat 32 × 24 Pixel und 24 Bit. Wie viel Speicher braucht es, und wie viel bei 64 × 48? [32 × 24](?mode=aufl&im=szene&bw=32&ft=24&_hide=1) und [64 × 48](?mode=aufl&im=szene&bw=64&ft=24&_hide=1)

<details>
<summary>Lösung</summary>

32 · 24 · 3 Byte = **2 304 Byte**. 64 · 48 · 3 Byte = **9 216 Byte**. Das ist **viermal** so viel, denn Breite und Höhe wachsen beide auf das Doppelte.

</details>

**12. Fotos auf der Speicherkarte.** Eine Kamera macht Bilder mit 4000 × 3000 Pixeln und 24 Bit, ohne Kompression. Wie viele Megapixel sind das, und wie viele solcher Bilder passen auf eine Karte mit 32 GB? [Zur Kontrolle](?mode=aufl&im=foto1&bw=256&ft=24&fm=mp12&_hide=1)

<details>
<summary>Lösung</summary>

4000 · 3000 = 12 000 000 Pixel = **12 MP**. Ein Bild braucht 12 000 000 · 3 Byte = 36 000 000 Byte = **36 MB**. 32 GB = 32 000 MB, und 32 000 : 36 ≈ 888,9. Es passen also **888 ganze Bilder** (in Wirklichkeit dank Kompression viel mehr).

</details>

**13. Weniger Farbtiefe.** Wie oft passt der Speicher eines Schwarz-Weiß-Bildes (1 Bit) in den eines 24-Bit-Bildes gleicher Größe? Rechne für Full HD. [Zur Kontrolle](?mode=aufl&im=szene&bw=128&ft=1&fm=fhd&_hide=1)

<details>
<summary>Lösung</summary>

Bei 1 Bit: 2 073 600 : 8 = 259 200 Byte = **259,2 kB**. Bei 24 Bit: 6 220 800 Byte. 6 220 800 : 259 200 = **24**.

</details>

## Unplugged: ohne Rechner

**Bilder per Zuruf übertragen.**

1. Bildet Paare. Eine Person malt auf ein Raster mit 8 × 8 Kästchen ein geheimes Bild.
2. Sie sagt Zeile für Zeile die Bitfolge an, zum Beispiel „0, 0, 1, 1, 1, 1, 0, 0“.
3. Die andere Person malt nur nach dem Gehörten in ein leeres Raster.
4. Vergleicht beide Bilder. Wo ist ein Fehler passiert, und warum?
5. Überlegt: Wie viele Zahlen wurden angesagt (64)? Geht es kürzer, wenn man sagt „vier Einsen“? (So arbeitet eine einfache **Kompression**, die Lauflängenkodierung.)

**Lichtfarben mit Taschenlampen.** Klebt rote, grüne und blaue Folie vor drei Lampen und leuchtet im dunklen Raum auf weißes Papier. Sagt vorher, welche Mischfarbe entsteht. Mit Folien wird es oft nicht ganz so rein wie am Bildschirm.

**Pixelbilder basteln.** Mit Bügelperlen oder kariertem Papier entsteht ein Bild. Schreibt zu jedem Bild die Zeilen als 0 und 1 auf und tauscht die Zettel.

## Für Lehrkräfte

**Einsatz:** Die Simulation passt zur Darstellung von Daten: Bilder als Bitfolgen, Graustufen, RGB-Farben, Hexadezimalzahlen und Speicherbedarf. Der Teil zu Bits und Farben ist schon ab Klasse 5 möglich. Farbtiefe, Hexadezimalcode und Speicherrechnung eignen sich für Klasse 7 bis 11.

**Bezug zu Bildungsstandards:** Allgemein formuliert fördert die Simulation das Darstellen von Information als Daten, das Codieren und Decodieren nach Vereinbarungen, das Rechnen mit Datenmengen und das Vergleichen von Qualität und Speicherbedarf.

**Reihenfolge:**

| Stufe | Inhalt | Beispiele und Aufgaben |
|---|---|---|
| Einstieg | Pixel und Bits, Unplugged | „Smiley“, „Pfeil“, Aufgaben 1 bis 3 |
| Grautöne | Stufen und Farbtiefe | „Verlauf“, „Kugel“, Aufgaben 4 und 10 |
| Farbe | additive Mischung, Hexcode | „Rot + Grün“, Aufgaben 5 bis 7 |
| Speicher | Auflösung, Farbtiefe, Einheiten | „Full HD“, Aufgaben 8, 11 bis 13 |
| Vertiefung | nötige Bit, Kompression ansprechen | Aufgabe 9, Zuruf-Spiel |

**Differenzierung:** Das Grundniveau (Aufgaben 1 bis 6) arbeitet mit Zählen, Zeichnen und einfachen Rechnungen. Schnelle Lernende lösen Aufgaben 7 bis 13, vergleichen Formate und entwerfen eigene Pixelbilder mit passender Bitfolge. Zur Unterstützung dienen die Zahlen in den Pixeln, der Knopf „Zeile für Zeile zeichnen“ und der Rechenweg beim Speicher.

**Immer zuerst vorhersagen:** Erst schätzen oder rechnen, dann nachsehen. So fallen Fehlvorstellungen schnell auf, etwa „doppelte Breite, doppelter Speicher“.

**Geteilte Links:** Gittergröße, gemaltes Bild, Farbtiefe, Farbe, Auflösung und Bildwahl stehen im Link. So lassen sich eigene Pixelbilder verteilen oder Ergebnisse der Lernenden einsammeln. Es werden keine eigenen Fotos hochgeladen.

**Grenzen des Modells:** Der Speicherbedarf gilt **ohne Kompression und ohne Dateikopf**; echte Formate wie PNG oder JPEG sind meist viel kleiner. Für Graustufen aus Farben nutzt die Simulation die vereinfachte Gewichtung Y = 0,299 · R + 0,587 · G + 0,114 · B; Bildschirme und Formate rechnen genauer (Gamma). Die Farbnamen nennen nur die nächstliegende Grundfarbe. Zum Verkleinern wird je Block der Mittelwert gebildet; Kameras und Programme nutzen auch andere Verfahren. Die gemalten Gitter haben höchstens 16 × 16 Pixel.
