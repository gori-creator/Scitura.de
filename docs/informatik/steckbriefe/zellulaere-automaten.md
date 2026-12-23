# Zelluläre Automaten (zellulaere-automaten) – normal

Klassenstufen: 9–13 · Länder: HH S3.4 (1) (aus `docs/INFORMATIK-PLAN.md`) · Voraussetzung: Dualzahlen bis 255 (wird kurz wiederholt). Verwandt: `endliche-automaten`, `turingmaschine`, `systemdynamik`.

## Lernziele

1. Die Teile eines zellulären Automaten nennen: Gitter, Zustände, Nachbarschaft, Regel, Takt.
2. Die Regel des Lebensspiels auf eine Zelle und auf ein kleines Muster anwenden.
3. Stillleben, Oszillatoren und wandernde Muster unterscheiden und eigene Muster untersuchen.
4. Eindimensionale Regeln als Tabelle lesen und ihre Nummer (0 bis 255) berechnen.
5. An einem Verkehrsmodell zeigen, wie aus einfachen Regeln ein Stau entsteht, und Grenzen des Modells nennen.

## Vereinbarungen

- **Lebensspiel:** acht Nachbarn, alle Zellen wechseln gleichzeitig. Geburt bei genau 3 Nachbarn, Überleben bei 2 oder 3 (kurz B3/S23).
- **Rand:** wahlweise „außen ist alles tot“ oder „Ring“ (rechts geht es links weiter, unten oben).
- **Muster zeichnen:** Startfeld 7 × 7, gerechnet wird ohne Rand. Ausschnitt 29 × 25 Zellen.
- **Einordnung eigener Muster:** Vergleich der Form mit allen früheren Generationen, höchstens 100 Generationen.
- **Regelnummer:** Nachbarschaften 111, 110, …, 000 von links nach rechts, die Ergebnisse als Dualzahl gelesen.
- **Eindimensional:** 63 Zellen im Ring, 31 Generationen. Mit einer einzelnen Startzelle berührt das Muster den Rand nicht.
- **Stau:** Ringstraße mit 30 Feldern, Regel 184: Ein Auto rückt vor, wenn das Feld davor frei ist.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Die Zellen werden nacheinander berechnet. | Der Blinker klappt nur um, wenn alle gleichzeitig wechseln. |
| Beim Lebensspiel muss man mitspielen oder es gibt Zufall. | Dasselbe Startmuster führt immer zum selben Ergebnis. |
| Der Gleiter ist ein Ding, das sich bewegt. | Keine Zelle bewegt sich; nur das Muster wandert. |
| Einfache Regeln ergeben einfache Muster. | Regel 30 sieht zufällig aus, Regel 110 mischt Ordnung und Unruhe. |
| Für einen Stau braucht es eine Baustelle oder einen Unfall. | Über der halben Dichte entsteht er von selbst. |

## Ansichten

1. **Lebensspiel** (`mu`, `ra`, `n`): acht Startmuster, Gitter 40 × 26, Kurve der lebenden Zellen.
2. **Regel** (`nb`, `gb`, `gs`, `rn`): Nachbarn antippen, Geburt und Überleben einstellen, Wirkung auf ein Startmuster.
3. **Muster zeichnen** (`mz`, `zn`): eigenes Startmuster, Einordnung.
4. **Eine Reihe** (`rr`, `ls`, `ln`): Regeln 0 bis 255 mit Tabelle und Musterbild.
5. **Stau** (`sd`, `st`): Autos auf der Ringstraße, Dichte einstellen.
6. **Üben** (`qn`, `qa`): zwölf Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Blinker: Periode 2, immer 3 Zellen. Pulsar: Periode 3, 48 Zellen am Start. Gleiter: nach 4 Generationen 1 Zelle schräg weiter, immer 5 Zellen. Segler: nach 4 Generationen 2 Zellen waagerecht.
- Gleiterkanone: 36 Zellen, alle 30 Generationen ein neuer Gleiter (5 Zellen mehr).
- Regel 90 = 01011010; Reihe n hat bei einer Startzelle 2^(Zahl der Einsen in n) Zellen. Regel 30: Reihe 1 bis 4 mit 3, 3, 6 und 4 Zellen.
- Stau: 40 % Dichte (12 Autos): am Ende fahren alle 12. 70 % (21 Autos): am Ende fahren 9.

## Bilder

8 Fotos aus anderen Simulationen übernommen, 7 neue und das Titelbild bestellt: Runde 76 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
