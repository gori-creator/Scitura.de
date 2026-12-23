# Kompression mit Lauflängen (lauflaengencodierung) – normal

Klassenstufen: 5–13 (im Plan 5–10; Niedersachsen und Thüringen nennen Kompression auch in der Oberstufe) · Länder: BW 9.1, B9.1; HB 2.1; HH W7; MV 7.1; NI S2.2, 12–13 LF2.3; SH D2; SN 10.W; TH 2.1.3, W7.1, W2.1, E3.1, Q4.4 (aus `docs/INFORMATIK-PLAN.md`) · Baut auf `pixelgrafik` und `datenmengen` auf.

## Lernziele

1. Ein Bild oder einen Text als Läufe schreiben und wieder entpacken.
2. Ausrechnen, wie viel Prozent der Größe nach dem Packen übrig bleiben.
3. Begründen, bei welchen Bildern Lauflängen nichts nützen oder sogar schaden.
4. Verlustfreie und verlustbehaftete Kompression unterscheiden.

## Vereinbarungen

- Ein Lauf sind gleiche Nachbarn hintereinander: Anzahl und Farbe („3W“ = dreimal weiß). Gelesen wird zeilenweise von links oben.
- Ungepackt braucht ein Pixel 1 Bit bei zwei Farben, 2 Bits bei vier Farben, 4 Bits bei 16 Stufen.
- Ein gepackter Lauf braucht k Bits für die Länge und die Bits für die Farbe. Mit k Bits sind Längen von 1 bis 2^k möglich, längere Läufe werden geteilt.
- „Bild packen“: 7 × 7 Pixel, k = 3. „Bilder vergleichen“: 16 × 16 Pixel, zwei Farben, k von 1 bis 8. „Farben verringern“: 16 × 16 Pixel, k = 4.
- Angegeben wird, wie viel Prozent übrig bleiben (gepackt geteilt durch ungepackt). Über 100 % ist das Bild gewachsen.
- Text: nur Buchstaben A bis Z, weil Ziffern nicht von den Anzahlen zu unterscheiden wären.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Packen macht jede Datei kleiner.“ | „Bild packen“: Das Herz wächst von 49 auf 68 Bits, das Schachbrett auf 196. |
| „Beim Packen geht immer etwas verloren.“ | „Text packen“: Entpackt steht wieder genau derselbe Text da. |
| „Weniger Schwarz bedeutet weniger Speicher.“ | „Bilder vergleichen“: Waagerechte und senkrechte Streifen haben gleich viel Schwarz und packen völlig verschieden. |
| „Mehr Platz für die Länge ist immer besser.“ | „Bilder vergleichen“: Beim Haus sind 3 Bits für die Länge besser als 8. |
| „Weniger Farben sieht man immer sofort.“ | „Farben verringern“: Mit 8 statt 16 Stufen ist der Unterschied klein, das Bild aber viel kleiner. |

## Ansichten (`mode`)

- `bild` – **Bild packen:** selbst malen, Lauf für Lauf packen, Bits vergleichen.
- `text` – **Text packen:** Buchstabenfolge packen oder entpacken, Zeichen zählen.
- `motive` – **Bilder vergleichen:** acht Motive, Leserichtung und Bits für die Länge.
- `verlust` – **Farben verringern:** 16, 8, 4 oder 2 Stufen, Original und Ergebnis nebeneinander.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- AAAABBBCCD → 4A3B2C1D, 10 Zeichen werden 8.
- Flagge 7 × 7 mit drei Farben: 7 Läufe zu je 5 Bits = 35 statt 98 Bits.
- Senkrechte Streifen 16 × 16, k = 4: zeilenweise 128 Läufe zu je 5 Bits = 640 Bits (250 %), spaltenweise 16 Läufe = 80 Bits (31 %).
- 2^k ist die größte Länge: k = 3 → 8.

## Verwendete Kern-Bausteine

`fill`, `txt`, Tippflächen, `seededRandom`.

## Bilder

9 Fotos aus anderen Simulationen übernommen, 6 neue und das Titelbild bestellt: Runde 60 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.

## Modellgrenzen, die genannt werden

- Dateikopf (Breite, Höhe, Farbtabelle) wird nicht mitgezählt.
- Echte Formate mischen Verfahren: PNG und JPEG arbeiten anders, Lauflängen kommen dort höchstens als Teilschritt vor.
- Die 16 Stufen sind hier Stufen einer festen Farbskala; Fotos haben meist 256 Stufen je Grundfarbe.
