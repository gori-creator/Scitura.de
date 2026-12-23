# Vigenère und Kasiski-Test (vigenere) – Standard

Klassenstufen: 8–13 · Länder: BY Inf11 2; BW 8.4, B10.2; HB 2.2; HH W2, S2.2; NI S1.3, 12–13 LF2.1; SL 8.1.2, E5, H7; SN 8.W (aus `docs/INFORMATIK-PLAN.md` Nr. 60) · Niveau: Sek I (Verschlüsseln, Quadrat, Häufigkeiten), Oberstufe (Kasiski-Test, Koinzidenzindex, erhöhte Aufgaben)

## Lernziele

1. Mit einem Schlüsselwort und dem Vigenère-Quadrat ver- und entschlüsseln.
2. Erklären, warum die Häufigkeitsanalyse bei mehreren Alphabeten nicht direkt hilft.
3. Mit dem Kasiski-Test die Schlüssellänge aus Wiederholungen bestimmen.
4. Einen Vigenère-Text in Spalten teilen und jede Spalte wie Caesar knacken.
5. Beurteilen, wann das Verfahren unsicher ist (kurzer oder sich wiederholender Schlüssel, langer Text).

## Vereinbarungen

- A = 0 bis Z = 25; Verschlüsseln (p + s) mod 26, Entschlüsseln (c − s) mod 26.
- Leer- und Satzzeichen sowie Ziffern verbrauchen keinen Schlüsselbuchstaben. Ä, Ö, Ü werden zu AE, OE, UE, ß zu SS.
- Abstände werden in Buchstaben gezählt (Anfang bis Anfang). Kasiski-Wiederholungen sind mindestens drei Buchstaben lang; aufeinanderfolgende Vorkommen derselben Folge; Teile längerer Wiederholungen mit gleichem Abstand zählen nicht doppelt.
- Regel für die Länge (Modell dieser Simulation): Für jede Länge k von 2 bis 12 zählt der gewichtete Anteil der Abstände, die durch k teilbar sind (Gewicht: Länge der Folge minus 2), minus den Zufallsanteil 1/k. Der größte Überschuss gewinnt.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Gleiche Geheimbuchstaben heißen gleiche Klartextbuchstaben.“ | Verschlüsseln: Markierung aller gleichen Geheimbuchstaben mit ihren Klartextbuchstaben. |
| „Vigenère ist unknackbar.“ (hieß lange so) | Kasiski-Test liefert Länge und Schlüssel. |
| „Der größte Abstand ist die Schlüssellänge.“ | Teiler zählen: Der größte Abstand wird ausdrücklich gegengeprüft. |
| „Jede Wiederholung zählt.“ | Zufällige Wiederholungen sind gestrichelt und als Zufall beschriftet; der ggT aller Abstände ist oft 1. |
| „Der Schlüssel AAAA verschlüsselt auch.“ | Warnung: Verschiebung 0, Text bleibt lesbar. |
| „Ein Schlüssel mit 6 Buchstaben ist immer besser als mit 5.“ | ABABAB wirkt wie AB (Periode 2). |

## Modelle

`src/simulations/informatik/vigenere/model.ts`: `encrypt`, `period`, `repeats`, `lengthScores`, `columns`, `bestShift`, `crack`, `coincidence`. Alle reine Funktionen, die Anzeige liest nur ihre Ergebnisse.

## Ansichten (`mode`)

- `text` – Schlüsselwort über den Text, Buchstabe für Buchstabe, beide Richtungen, Scheibe.
- `quadrat` – Vigenère-Quadrat (breit ganz, schmal als Ausschnitt um die Kreuzung).
- `haeufig` – Häufigkeiten: Klartext, Caesar und Vigenère nebeneinander, Koinzidenzindex als Vertiefung.
- `kasiski` – fünf Schritte: Wiederholungen, Abstände, Teiler, Spalten, Knacken.
- `ueben` – 12 Aufgabenarten auf zwei Niveaus.

## Aufgaben

Grundniveau: Buchstabe verschlüsseln; Wort verschlüsseln; Wort entschlüsseln; Schlüsselbuchstabe finden; Schlüsselbuchstabe an einer Stelle; wirksame Schlüssellänge. Erhöht: Abstand; Schlüssellänge aus Abständen; Spaltennummer; Spalte wie Caesar; Geheimbuchstaben eines Klartextbuchstabens; Anzahl der Schlüssel.

## Prüfwerte

- Schlüssel LEMON: ATTACK AT DAWN → LXFOPV EF RNHR.
- Schlüssel ZITRONE: E (4) + Z (25) = 29, 29 − 26 = 3 = D.
- 26⁵ = 11 881 376.

## Verwendete Kern-Bausteine

`sim-core/info/crypto` (`prepareText`, `shiftLetter`, `drawDisc`, `LETTER_FREQUENCY`, `languageDistance`), `fill`, `monoFont`.

## Modellgrenzen

Kurze Texte oder lange Schlüssel liefern zu wenige Wiederholungen; die Simulation sagt das. Die Spaltenanalyse setzt deutschen bzw. englischen Klartext voraus. Die Alberti-Scheibe im Bild zeigt die einfache Variante (Albertis Scheibe hatte ein gemischtes inneres Alphabet).

## Datenschutz und Daten

Alles selbst geschrieben. Eigener Text steht lesbar im geteilten Link.

## Bilder

Runde 115 in `docs/BILDER-WUNSCHLISTE.md`; vorhandene Fotos aus anderen Simulationen übernommen.
