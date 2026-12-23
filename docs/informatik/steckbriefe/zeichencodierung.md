# Texte als Bits: ASCII und Unicode (zeichencodierung) – normal

Klassenstufen: 5–11 · Länder: BW 7.1, LF1; BE/BB 3.4; HB 2.2; HH W2; HE T1.2; MV 9.3; NI S1.2, 11 LF2.3; RP ID.3, GF1; SL 7.1.1, 7.1.2, E1.2; SH BK1; ST 9.2.1 (aus `docs/INFORMATIK-PLAN.md`) · Baut auf `binaerzahlen` auf (Stellenwerte bis 128).

## Lernziele

1. Einen Text mit der ASCII-Tabelle in Zahlen und Bits übersetzen und zurück.
2. Den Aufbau der Tabelle nutzen: Buchstaben liegen hintereinander, Groß- und Kleinbuchstabe unterscheiden sich in einem Bit, Ziffernzeichen sind nicht ihr Zahlenwert.
3. Codepunkt und Codierung unterscheiden; den Platzbedarf eines Zeichens in UTF-8 angeben (1 bis 4 Byte) und die Bytes begründen.
4. Zeichensalat erklären: Die Bytes stimmen, nur die Tabelle zum Lesen ist die falsche.

## Vereinbarungen

- ASCII hat 128 Zeichen (7 Bit). Gespeichert wird jedes in einem Byte, das vorderste Bit ist 0.
- Codepunkte in der Schreibweise U+00E4. Bytes hexadezimal, auf Wunsch binär.
- Latin-1 heißt hier ISO 8859-1: 0–127 wie ASCII, 160–255 weitere Zeichen. 128–159 sind Steuerzeichen und erscheinen als `□`.
- Ungültige Bytefolgen in UTF-8 ergeben das Ersatzzeichen `�`, nach denselben Regeln wie in Browsern.
- Ein sichtbares Zeichen kann aus mehreren Codepunkten bestehen (Familien-Emoji, Akzent zum Kombinieren).

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Der Computer speichert Buchstaben.“ | „ASCII“: Ein Schalter ändert ein Bit, und aus A wird a, C oder ein Satzzeichen. |
| „Das Zeichen 7 ist die Zahl 7.“ | „ASCII“: `7` hat den Code 55. |
| „Ein Zeichen ist immer ein Byte.“ | „Unicode“: ä braucht in UTF-8 zwei Byte, 😀 vier. |
| „Unicode und UTF-8 sind dasselbe.“ | „Unicode“: gleicher Codepunkt, in jeder Codierung andere Bytes. |
| „Bei Zeichensalat ist die Datei kaputt.“ | „Falsch gelesen“: Die Bytes bleiben gleich, mit der richtigen Tabelle ist der Text wieder da. |
| „An den Bits sieht man, wo ein Zeichen anfängt.“ | „Bitstrom“: Ein Schnitt an der falschen Stelle, und aus HALLO wird Unsinn. |
| „Ein Emoji ist ein kleines Bild in der Nachricht.“ | „Unicode“: Übertragen wird eine Zahl, das Aussehen bestimmt die Schrift des Geräts. |

## Ansichten (`mode`)

- `ascii` – **ASCII:** Text tippen, Codes und Bits ansehen, Bits umschalten, Tabelle antippen.
- `strom` – **Bitstrom:** Bits ohne Lücken zerschneiden; Anfang und Länge der Stücke wählen.
- `unicode` – **Unicode:** Codepunkt, Aufbau der UTF-8-Bytes und Platzbedarf in vier Codierungen.
- `falsch` – **Falsch gelesen:** mit einer Tabelle schreiben, mit einer anderen lesen; ein Byte verlieren.
- `selbst` – **Selbst codieren:** ein Wort Buchstabe für Buchstabe in Bits übersetzen oder zurück.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- `A` = 65 = 0100 0001, `a` = 97, `0` = 48, Leerzeichen = 32.
- `ä` = U+00E4 = C3 A4 in UTF-8, E4 in Latin-1. `€` = U+20AC = E2 82 AC. `😀` = U+1F600 = F0 9F 98 80.
- `ä` in UTF-8 geschrieben und als Latin-1 gelesen: `Ã¤`.
- Der Test vergleicht Codieren und Decodieren mit `TextEncoder` und `TextDecoder`.

## Verwendete Kern-Bausteine

`fill`, `txt`, Tippflächen, `seededRandom`.

## Bilder

10 Fotos aus anderen Simulationen übernommen, 6 neue und das Titelbild bestellt: Runde 56 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.

## Modellgrenzen, die genannt werden

- Bytereihenfolge und BOM bei UTF-16 stehen nur im Lernmaterial.
- Windows-1252 weicht in 27 Zeichen von Latin-1 ab. Auch das steht nur im Lernmaterial.
