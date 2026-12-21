# Pixel, Auflösung und Farben (pixelgrafik) – Schwerpunkt

Klassenstufen: 5–11 · Länder: BY NT6 2.1, Inf11 2; BW 7.1, 10.1; BE/BB 3.10, in-3.3; HB 2.2; HH W7; MV 5.2; NI S2.2, 11 LF2.3; NW WP1; RP LT3, GF1; SL 7.1.2; SH D3, BK1; SN 7.W; TH 2.1.3 (aus `docs/INFORMATIK-PLAN.md` Nr. 4) · Niveau: Sek I (Schwarz-Weiß als Bits, Graustufen, RGB mischen, Speicher eines kleinen Bildes) und Sek II bzw. erhöhtes Niveau (Farbtiefe und Zahl der Farben, Hexadezimalcode, Speicherbedarf großer Bilder mit Einheiten, Quantisierung).

## Lernziele

1. Ein Rasterbild als **Gitter aus Pixeln** beschreiben; ein Schwarz-Weiß-Bild als **Bitfolge** codieren und aus einer Bitfolge wieder zeichnen (Zeile für Zeile, wie im Format PBM).
2. **Graustufen** mit n Bit je Pixel erklären: 2ⁿ Stufen, Abstufung wird mit mehr Bit feiner; einen Grauwert einer Stufe zuordnen (Quantisierung).
3. Farben im **RGB-Modell** additiv mischen: drei Kanäle Rot, Grün, Blau mit je 0–255; den **Hexadezimalcode** `#RRGGBB` lesen und schreiben.
4. Den **Speicherbedarf** eines unkomprimierten Bildes berechnen: Breite × Höhe × Farbtiefe (Bit) → Byte, kB, MB; Wirkung von Auflösung und Farbtiefe vergleichen.
5. Erklären, warum ein vergrößertes Rasterbild **Treppenstufen** zeigt und warum mehr Pixel und mehr Farben mehr Speicher brauchen.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Ein Bild im Rechner ist glatt wie ein Foto; Pixel gibt es nur bei schlechten Bildern.“ | Ansicht „Auflösung“: Lupe vergrößert jedes Bild bis zu den einzelnen Quadraten; auch das Foto in voller Auflösung besteht aus Pixeln. |
| „Doppelte Breite und Höhe heißt doppelter Speicher.“ | Auflösung verdoppeln: Pixelzahl und Speicher werden **vervierfacht** (Anzeige „× 4“); Aufgabe dazu. |
| „Mit 8 Bit gibt es 8 Farben.“ | Farbtiefe-Auswahl zeigt 2ⁿ: 1 Bit → 2, 4 Bit → 16, 8 Bit → 256, 24 Bit → 16 777 216 Farben. |
| „Rot und Grün gemischt gibt Braun.“ (wie beim Malkasten) | RGB-Mischer: Licht mischt **additiv**, Rot + Grün = Gelb; alle drei voll = Weiß; Hinweis auf den Unterschied zum Tuschkasten (subtraktiv). |
| „1 heißt hell, 0 heißt dunkel.“ | Schwarz-Weiß als Bits: Festlegung sichtbar („1 = schwarz, wie im Format PBM“); Umschalten der Festlegung kehrt das Bild um, die Bits bleiben gleich – die Bedeutung ist Vereinbarung. |
| „Hexadezimalcodes sind Geheimzeichen.“ | Jeder Kanal einzeln: dezimal ↔ binär ↔ hexadezimal (`#FF8000` → 255, 128, 0). |
| „Ein Pixel hat eine feste Größe in Zentimetern.“ | Die Bildfläche bleibt gleich groß: Bei weniger Pixeln werden die Quadrate größer. |

## Modell

Reine Funktionen in `model.ts`, ohne Zeichenfläche testbar.

- **Schwarz-Weiß:** Gitter B × H (4–16 je Seite), je Pixel 1 Bit; Codierung Zeile für Zeile; Text im Format **PBM** (`P1`, Breite Höhe, Zeilen aus 0/1, 1 = schwarz). Einlesen einer Bitzeile aus Text (Leerzeichen erlaubt, falsche Zeichen mit Meldung).
- **Graustufen:** n ∈ {1, 2, 4, 8} Bit, L = 2ⁿ Stufen. Stufe zu Grauwert: `g = round(k · 255 / (L − 1))`. Quantisierung eines Wertes v ∈ [0, 255]: `k = floor(v · L / 256)`. Text im Format **PGM** (`P2`, Breite Höhe, Höchstwert L − 1, Stufen).
- **RGB:** drei Kanäle 0–255, Hexadezimalcode `#RRGGBB` (Eingabe auch `#RGB` und ohne `#`), binär je Kanal; Name der nächstliegenden Grundfarbe (Schwarz, Weiß, Rot, Grün, Blau, Gelb, Cyan, Magenta, Grau, Orange …) nur als Hilfe.
- **Helligkeit** (für Graustufen aus Farbe): `Y = 0,299 R + 0,587 G + 0,114 B` (als vereinfachte Gewichtung genannt).
- **Auflösung und Farbtiefe:** Bild (Foto oder gezeichnete Szene) wird in B × H Blöcke geteilt, je Block der **Mittelwert** der Farben, dann auf die Farbtiefe gerundet. Farbtiefen: 1 Bit (Schwarz-Weiß, Schwelle Y ≥ 128 → weiß), 2/4/8 Bit Graustufen, 3/6/12/24 Bit Farbe (1/2/4/8 Bit je Kanal).
- **Speicher:** `Bits = B · H · Farbtiefe`, `Byte = Bits / 8`; Einheiten mit Zehnerpotenzen (1 kB = 1000 Byte, 1 MB = 1000 kB) und Hinweis auf KiB/MiB (1024). Ohne Dateikopf, ohne Kompression.
- **Gezeichnete Szene** als Ersatz für die Fotos: Funktion `scene(x, y) → (R, G, B)` (Himmel mit Verlauf, Sonne, Hügel, Haus mit Dach, Baum), daraus die Blöcke durch Unterabtastung. So läuft die Ansicht ohne Foto und ist in Tests nachrechenbar.

## Ansichten (`mode`)

- **Schwarz-Weiß als Bits** (`bits`): Gitter malen (Tippen und Ziehen), daneben je Zeile die Bitfolge, unten der PBM-Text; Bitzeile antippen und ändern; Umkehr „Bits → Bild“ (Bitfolge vorgegeben, Bild entsteht Zeile für Zeile). Zähler: Pixel, schwarze Pixel, Bits, Byte. Standard.
- **Graustufen** (`grau`): Gitter mit Grauwerten, Pinsel mit Stufe, Farbtiefe 1/2/4/8 Bit; Zahlen in den Zellen (Stufe), Leiste mit allen Stufen; Verlauf von Schwarz nach Weiß zeigt die Abstufung; PGM-Text.
- **RGB-Farben** (`rgb`): drei Regler R, G, B; drei Lichtkreise mischen sich additiv; Farbfeld mit Hexcode, binär und dezimal je Kanal; Lupe auf „Bildschirmpixel“ aus drei Leuchtstreifen; Eingabe eines Hexcodes.
- **Auflösung und Speicher** (`aufl`): Foto (oder gezeichnete Szene) mit Breite (4–256 Pixel) und Farbtiefe; Antippen zeigt die Farbwerte, bei feinen Bildern dazu eine Lupe (9 × 9 Pixel); Speicherbedarf mit Rechenweg; Vergleichstabelle (gleiche Auflösung bei mehreren Farbtiefen, doppelte Auflösung); Beispiele Bildschirm Full HD, Handykamera 12 MP.
- **Üben** (`ueben`): Aufgaben auf zwei Niveaus mit Lösungsweg.

## Interaktion

- Malen mit Tippen und Ziehen (eine Farbe je Zug: das erste Pixel bestimmt, ob gesetzt oder gelöscht wird); Tastatur: Pfeiltasten bewegen eine Einfügemarke, Leertaste schaltet um.
- Touch-Ziele ≥ 44 px bei 390 px (Gitter dann höchstens 8 × 8 groß genug; größere Gitter am Handy mit Hinweis, zum Malen breiter Bildschirm oder Lupe).
- Bild, Gittergröße, Farbtiefe, Farbe, Auflösung und Bildwahl stehen im Link (Gitter als Hexadezimalzeichen je Zeile).

## Beispiele (`presets`, mindestens 8)

Smiley 8 × 8, Herz 8 × 8, Buchstabe A 5 × 7, Bitfolge zeichnen (Pfeil), Graustufen-Verlauf, Graustufen mit 1/2/4/8 Bit, Gelb aus Rot und Grün, Hexcode `#FF8000`, Weiß aus drei Farben, Foto mit 16 Pixeln Breite, Farbtiefe 1 Bit gegen 24 Bit, Full-HD-Bildschirm, Handykamera 12 MP.

## Aufgaben

- **Grundniveau:** schwarze Pixel in einer Bitzeile zählen; Bitzeile zu einem Bild (welches Muster?); Zahl der Farben bei n Bit; Kanalwert aus einem Hexcode (zweistellig); additive Mischung benennen; Speicher eines kleinen Schwarz-Weiß-Bildes in Byte.
- **Erhöhtes Niveau:** Speicher eines Farbbildes in kB/MB; nötige Bit für k Farben (`⌈log₂ k⌉`); Grauwert einer Stufe bzw. Stufe eines Grauwerts; Kanalwert dezimal → hexadezimal; Wirkung „Auflösung verdoppeln“; Megapixel einer Kamera aus Breite × Höhe.

## Prüfwerte (von Hand gerechnet)

- 8 × 8 Schwarz-Weiß: 64 Bit = 8 Byte.
- 2ⁿ Farben: 1 Bit → 2, 2 Bit → 4, 4 Bit → 16, 8 Bit → 256, 24 Bit → 16 777 216.
- Graustufen 2 Bit: Stufen 0, 85, 170, 255; Wert 200 → Stufe 3 (`floor(200 · 4 / 256) = 3`) → 255; Wert 100 bei 2 Bit → Stufe 1 → 85.
- `#FF8000` → R = 255, G = 128, B = 0 (Orange); 58 = `3A`₁₆ = `00111010`₂.
- Rot + Grün (255, 255, 0) = Gelb; (255, 255, 255) = Weiß; Helligkeit von reinem Rot: 0,299 · 255 = 76,2 → 76.
- 640 × 480 bei 24 Bit: 921 600 Byte = 921,6 kB; bei 8 Bit: 307 200 Byte; bei 1 Bit: 38 400 Byte.
- Full HD 1920 × 1080 bei 24 Bit: 6 220 800 Byte ≈ 6,2 MB (2 073 600 Pixel).
- Kamera 4000 × 3000 = 12 000 000 Pixel = 12 MP; unkomprimiert bei 24 Bit 36 MB.
- Auflösung verdoppeln (B und H): Pixel × 4, Speicher × 4.
- Für 5 Farben braucht man 3 Bit (`2² = 4 < 5 ≤ 8 = 2³`).

## Verwendete Kern-Bausteine

Surface, TapTarget, Tastaturziele, Format (`ctx.fmt`), Bilder mit Ersatzgrafik (`ImageStore`, `offscreenCanvas`). Kein neuer Kern-Baustein.

## Modellgrenzen, die genannt werden

- Speicherbedarf **ohne Kompression und ohne Dateikopf**; echte Formate (PNG, JPEG) sind meist viel kleiner.
- Die Helligkeitsformel ist eine vereinfachte Gewichtung; Bildschirme und Formate rechnen genauer (Gamma).
- Die Farbnamen sind nur eine Hilfe zur nächstliegenden Grundfarbe.
- Verkleinern durch Mittelwert der Blöcke; Kameras und Programme nutzen andere Verfahren.

## Datenschutz und Daten

Fotos stammen aus der Simulation selbst (keine eigenen Bilder hochladen, keine Kamera). Gemalte Bilder bleiben im Browser; gespeichert wird nur im Link, den die Person selbst teilt.

## Bilder

Bilderliste (Runde 25 in `docs/BILDER-WUNSCHLISTE.md`, Einträge mit Ersatzgrafik in `docs/BILDER.md`). Gitter, Bits, Lichtkreise und Zahlen bleiben gezeichnet. Die drei deckenden Fotos sind **Inhalt** der Ansicht „Auflösung und Speicher“ (sie werden in Pixel zerlegt); Ersatz ist die gezeichnete Szene. Die übrigen Fotos sind Kacheln mit Alltagsbezug.

| Nr. | Datei | Größe | Stelle | Ersatzgrafik |
| --- | --- | --- | --- | --- |
| 1 | `papagei.webp` | 512 × 384, deckend | Auflösung und Speicher: Bild „Papagei“ (Standard), RGB | gezeichnete Szene |
| 2 | `obstschale.webp` | 512 × 384, deckend | Auflösung und Speicher: Bild „Obst“ | gezeichnete Szene |
| 3 | `leuchtturm.webp` | 512 × 384, deckend | Auflösung und Speicher: Bild „Leuchtturm“ (feine Linien, Treppenstufen) | gezeichnete Szene |
| 4 | `buegelperlen.webp` | 512 × 384 | Schwarz-Weiß als Bits: Kachel „Pixelbild im Alltag“ | Raster aus Kreisen |
| 5 | `kreuzstich.webp` | 512 × 384 | Graustufen: Kachel „Stickbild nach Rastervorlage“ | Kreuzchen im Raster |
| 6 | `scheinwerfer.webp` | 512 × 384 | RGB-Farben: Kachel „Licht mischt additiv“ | drei Kreise |
| 7 | `tuschkasten.webp` | 512 × 384 | RGB-Farben: Kachel „Farbe mischt anders (subtraktiv)“ | Farbnäpfchen |
| 8 | `mosaik.webp` | 512 × 384 | Auflösung und Speicher: Kachel „Mosaik: grob gerastert“ | Steinchen im Raster |
| 9 | `kamera.webp` | 384 × 384 | Auflösung und Speicher: Beispiel „Handykamera 12 MP“ | Kamera-Umriss |
| 10 | `speicherkarte.webp` | 384 × 384 | Auflösung und Speicher: neben dem Speicherbedarf | Karte mit Kontakten |

Titelbild: Runde 25 Nr. 11, bis dahin `thumb.svg`.
