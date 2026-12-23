# Huffman-Codierung (huffman) – normal

Klassenstufen: 9–13 · Länder: BY Inf11 1s; BW 9.1, BF1, LF1; HB 2.1; NI 12–13 LF2.3; SH D2; TH W7.1, W2.1, E3.1, Q4.4 (aus `docs/INFORMATIK-PLAN.md`) · Baut auf `binaerbaum`, `zeichencodierung` und `lauflaengencodierung` auf.

## Lernziele

1. Häufigkeiten zählen und den Huffman-Baum Schritt für Schritt bauen.
2. Codes am Baum ablesen, einen Text codieren und Bit für Bit decodieren.
3. Begründen, warum ein Code mit verschieden langen Wörtern präfixfrei sein muss.
4. Die mittlere Codelänge ausrechnen und mit der festen Codelänge vergleichen.
5. Vertiefung: erklären, wie bei LZW ein Wörterbuch mitwächst.

## Vereinbarungen

- In jedem Schritt werden die zwei kleinsten Bäume verbunden. Der kleinere kommt nach links. Bei Gleichstand ist jede Wahl richtig; „Nächster Schritt“ nimmt den, der weiter vorn steht. Neue Bäume stellen sich hinter gleich große.
- Links bedeutet 0, rechts bedeutet 1.
- Hat ein Text nur ein Zeichen, bekommt es den Code 0 (1 Bit).
- Feste Codelänge: so viele Bits, dass jedes vorkommende Zeichen ein eigenes Muster bekommt, mindestens 1.
- Leerzeichen zählen mit und werden als ␣ gezeigt. Höchstens 24 Zeichen, höchstens 12 verschiedene.
- LZW: Das Wörterbuch beginnt mit den vorkommenden Zeichen in alphabetischer Reihenfolge, Nummer 1, 2, 3 … Jede ausgegebene Nummer braucht gleich viele Bits, nämlich so viele, dass die größte ausgegebene Nummer hineinpasst.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Jedes Zeichen braucht gleich viele Bits.“ | „Baum bauen“: Bei ABRAKADABRA hat A 1 Bit, die anderen haben 3. Zusammen sind es 23 statt 33 Bits. |
| „Noch kürzere Codes wären noch besser.“ | „Codieren und decodieren“, Code „zu kurz“: Dieselbe Bitfolge kann viele Texte (bei ABRAKADABRA 987) bedeuten. |
| „Man braucht Trennzeichen zwischen den Codes.“ | „Codieren und decodieren“: Am Blatt ist der Buchstabe fertig, ganz ohne Lücke. |
| „Es gibt nur einen richtigen Huffman-Baum.“ | „Baum bauen“: Bei Gleichstand anders wählen gibt andere Codes, aber gleich viele Bits. |
| „Huffman spart immer.“ | „Vergleich“: Bei vier gleich häufigen Zeichen ist die mittlere Codelänge genau die feste. |

## Ansichten (`mode`)

- `baum` – **Baum bauen:** eigener Text, die zwei kleinsten Bäume selbst antippen oder schrittweise bauen lassen.
- `code` – **Codieren und decodieren:** drei Codes (Huffman, feste Länge, zu kurz), Bit für Bit lesen, ein Bit kippen.
- `vergleich` – **Vergleich:** Häufigkeiten von sechs Zeichen einstellen, mittlere Codelänge gegen feste.
- `lzw` – **LZW:** Wörterbuch wächst mit (Vertiefung).
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- ABRAKADABRA: A 5, B 2, R 2, D 1, K 1; Huffman 23 Bits, feste Länge 33 Bits, im Mittel 2,09 Bits.
- MISSISSIPPI: 21 statt 22 Bits.
- Anzahlen 8, 4, 2, 1, 1: Codelängen 1, 2, 3, 4, 4; Mittel 1,875 Bits; das ist zugleich die Entropie.
- Vier gleich häufige Zeichen: Mittel 2 = feste Länge 2.
- LZW für ABABABAB (A = 1, B = 2): Ausgabe 1, 2, 3, 5, 2, zusammen 15 statt 8 Bits. BLABLABLABLABLA: 8 Nummern zu 3 Bits, 24 statt 30 Bits.

## Verwendete Kern-Bausteine

`fill`, `txt`, Tippflächen, `seededRandom`.

## Bilder

8 Fotos aus anderen Simulationen übernommen, 6 neue und das Titelbild bestellt: Runde 61 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.

## Modellgrenzen, die genannt werden

- Der Baum muss mitgeschickt werden; das wird hier nicht mitgezählt. Bei kurzen Texten kostet er mehr, als gespart wird.
- Huffman ist der beste Code, der jedes Zeichen einzeln codiert. Verfahren, die Gruppen von Zeichen zusammenfassen, können kürzer sein.
- LZW lohnt sich erst bei längeren Texten mit Wiederholungen. Die Start-Einträge werden nicht mitgezählt.
- ZIP und PNG benutzen Deflate: Wiederholungen suchen und danach Huffman. LZW steckt zum Beispiel in GIF.
