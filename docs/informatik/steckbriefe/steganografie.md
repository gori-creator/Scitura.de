# Steganografie: versteckte Botschaften (steganografie) – normal

Klassenstufen: 7–10 · Länder: HB 2.2; HH W2 (2) (aus `docs/INFORMATIK-PLAN.md`) · Voraussetzung: Pixelbild aus Farbwerten, Dualzahlen bis 255 (wird kurz wiederholt).

## Lernziele

1. Erklären, was Steganografie ist: Eine Nachricht so verstecken, dass niemand sie bemerkt.
2. Eine Nachricht im niederwertigsten Bit der Farbwerte verstecken und wieder auslesen.
3. Begründen, warum das Auge die Änderung nicht sieht, und wann sie doch auffällt.
4. Steganografie und Verschlüsselung unterscheiden und beides verbinden.
5. Grenzen nennen: Wer das Verfahren kennt, liest mit; Komprimieren mit Verlust zerstört die Nachricht.

## Vereinbarungen

- **Bilder:** drei berechnete Pixelbilder mit 48 × 32 Pixeln, je Pixel Rot, Grün und Blau von 0 bis 255. Eigene Bilder werden nicht geladen.
- **Reihenfolge:** Zeile für Zeile, je Pixel Rot, Grün, Blau. Je Farbwert werden die letzten k Bits ersetzt (k = 1 bis 6, üblich 1).
- **Zeichen:** 8 Bit je Zeichen (Latin-1), höchstwertiges Bit zuerst. Ein Zeichen aus acht Nullen beendet die Nachricht.
- **Mit Verlust komprimieren:** vereinfacht als Runden aller Farbwerte auf Vielfache von 4. Echte Verfahren wie JPEG arbeiten anders, zerstören die Nachricht aber ebenso.
- **Verschlüsselung im Vergleich:** Caesar um 3 als einfaches Beispiel; leicht zu knacken und nicht für echte Geheimnisse.
- **Bitebenen:** gezeigt wird ein Bit des Grünwerts je Pixel, schwarz oder weiß.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Verstecken ist dasselbe wie Verschlüsseln. | Vergleich: Wer das Verfahren kennt, liest eine versteckte Nachricht sofort. |
| Ein Bild mit Nachricht sieht anders aus. | Mit einem Bit je Farbwert ändert sich jeder Wert höchstens um 1. |
| Jeder Farbwert wird geändert. | Etwa die Hälfte der Bits passt schon; diese Werte bleiben gleich. |
| Steganografie ist nicht nachweisbar. | In der letzten Bitebene eines glatten Bilds fällt die Nachricht auf. |
| Die Nachricht übersteht jedes Weiterleiten. | Nach dem Komprimieren mit Verlust ist sie zerstört. |

## Ansichten

1. **Im Text** (`ta`, `tp`): Botschaft in einem harmlosen Brief finden (n-ter Buchstabe jeder Zeile).
2. **Verstecken** (`tx`, `im`, `kb`, `px`): Original und verändertes Bild, Pixel antippen, Bits vorher und nachher.
3. **Auslesen** (`fb`, `rs`): Bit für Bit lesen, je acht Bits ein Zeichen.
4. **Bitebenen** (`im`, `pl`, `pm`): ein Bit aller Pixel als Schwarz-Weiß-Bild, mit und ohne Nachricht.
5. **Vergleich** (`vw`, `vs`): offen, verschlüsselt, versteckt oder beides – und was andere damit erfahren.
6. **Üben** (`qn`, `qa`): zwölf Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- „H“ hat den Code 72 = 01001000. Aus 173 (10101101) wird mit Bit 0 der Wert 172.
- 48 · 32 · 3 = 4608 Farbwerte, mit einem Bit je Wert 576 Zeichen einschließlich Endezeichen.
- Mit k Bits ändert sich ein Farbwert höchstens um 2^k − 1: 1, 3, 7, 15, 31, 63.

## Bilder

8 Fotos aus anderen Simulationen übernommen, 9 neue und das Titelbild bestellt: Runde 74 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
