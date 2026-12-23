# Vektor- und Rastergrafik (vektorgrafik) – normal

Klassenstufen: 5–10 · Länder: BY NT6 2.1; BE/BB 3.10; HH W4, W7; MV 5.2; NI S2.2; NW WP1; RP GF1; SH D3; TH W7.1, W2.1, E3.1 (aus `docs/INFORMATIK-PLAN.md`) · Baut auf `pixelgrafik` auf und bereitet `objekte-klassen` vor.

## Lernziele

1. Eine Zeichnung als Menge von Objekten mit Attributen und Attributwerten beschreiben und Werte gezielt ändern.
2. Erklären, warum die Reihenfolge der Objekte bestimmt, was vorn liegt.
3. Vektor- und Rastergrafik beim Vergrößern vergleichen und den Unterschied begründen.
4. Beschreiben, wie aus einem Objekt Pixel werden (Rasterisierung) und was Kantenglättung tut.
5. Für einen Zweck die passende Grafikart wählen und den Speicherbedarf vergleichen.

## Vereinbarungen

- Zeichenfläche: 32 × 24 Einheiten, Nullpunkt oben links, x nach rechts, y nach unten (wie in SVG und auf Bildschirmen üblich).
- Klassen: KREIS (Mittelpunkt, Radius), RECHTECK (Ecke oben links, Breite, Höhe), DREIECK (gleichschenklig in einem solchen Rechteck, Spitze oben), LINIE (zwei Endpunkte, feste Dicke 1). Jedes Objekt hat eine Füllfarbe. Höchstens 10 Objekte.
- Spätere Objekte liegen vor früheren.
- Der Hintergrund ist hellblau und zählt nicht als Objekt.
- Rasterisierung ohne Kantenglättung: Ein Pixel wird gefärbt, wenn sein Mittelpunkt im Objekt oder auf dem Rand liegt. Mit Kantenglättung zählen 4 × 4 Messpunkte je Pixel; der Anteil bestimmt die Mischfarbe.
- Speicher: Rastergrafik unkomprimiert mit 3 Byte je Pixel (24 Bit Farbtiefe). Vektorgrafik: Länge des SVG-Textes, 1 Byte je Zeichen; in „Speicherbedarf“ rund 50 Byte je Objekt.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Jedes Bild am Computer ist nur ein Pixelbild.“ | „Objekte und Attribute“: Gespeichert sind nur wenige Zahlen und Farben je Objekt. |
| „Beim Vergrößern kommen im Pixelbild neue Einzelheiten dazu.“ | „Vergrößern“: Die Pixel werden nur größere Kästchen. |
| „Vektorgrafik hat auf dem Bildschirm keine Pixel.“ | „Rasterisierung“: Zum Anzeigen wird jedes Objekt in Pixel umgerechnet. |
| „Kantenglättung macht das Bild schärfer.“ | „Rasterisierung“: Am Rand entstehen Mischfarben; die Stufen fallen weniger auf. |
| „Vektorgrafik ist immer kleiner.“ | „Speicherbedarf“: Bei einer Million Flächen ist die Vektordatei größer als das Pixelbild. |

## Ansichten (`mode`)

- `objekte` – **Objekte und Attribute:** Vorlage wählen, Objekt antippen, Attributwerte ändern, nach vorn holen, Objekte hinzufügen und löschen.
- `zoom` – **Vergrößern:** dieselbe Zeichnung als Vektor- und als Rastergrafik nebeneinander, bis 16-fach.
- `raster` – **Rasterisierung:** Kreis, Dreieck oder Balken im Pixelraster, mit und ohne Kantenglättung; Pixel antippen zeigt die Messpunkte.
- `groesse` – **Speicherbedarf:** Bildbreite und Motiv wählen, beide Dateigrößen vergleichen.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- 32 × 24 Pixel zu 3 Byte: 2304 Byte. 64 × 48: 9216 Byte (viermal so viel).
- 1000 × 750 Pixel: 2 250 000 Byte = 2,25 MB.
- Kreis im Raster 8 × 8 (Mittelpunkt in der Mitte, Radius 42 % der Breite, also 3,36 Kästchen): je Viertel zählen die Pixelmitten mit Abstand höchstens 3,36, das sind 8; zusammen 32 Pixel.
- Kantenglättung: 8 von 16 Messpunkten ergeben 50 % Farbe.

## Verwendete Kern-Bausteine

`fill`, `txt`, Tippflächen, `seededRandom`.

## Bilder

9 Fotos aus anderen Simulationen übernommen, 6 neue und das Titelbild bestellt: Runde 62 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.

## Modellgrenzen, die genannt werden

- Echte SVG-Dateien haben einen längeren Kopf und mehr Arten von Objekten, zum Beispiel Kurven und Text.
- Rasterbilder werden meist komprimiert gespeichert (PNG, JPEG) und sind dann viel kleiner als hier berechnet.
- Beim Vergrößern glätten manche Programme das Pixelbild. Es wird dann unscharf statt kästchenförmig; Einzelheiten kommen trotzdem nicht dazu.
- Grafikprogramme prüfen beim Glätten oft genauer als mit 4 × 4 Messpunkten.
