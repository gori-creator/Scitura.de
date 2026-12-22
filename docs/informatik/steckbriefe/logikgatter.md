# Logikgatter und Schaltnetze (logikgatter) – Schwerpunkt

Klassenstufen: 8–13 · Länder: BY Inf12 4; BW 9.P1, 10.2, LF7; BE/BB in-3.3; HB Q7; HE Q4.1; MV 10.3; NI S4.3; NW WP5; RP ISN.2, GF2; SH BK1; SN GK1, LK1; ST 9.2.2; TH H9.2.2, W2.5.1, Q4.2 (aus `docs/INFORMATIK-PLAN.md` Nr. 5) · Niveau: Sek I (Grundgatter, Schalter in Reihe und parallel, kleine Schaltungen bauen, Wahrheitstafel lesen) und Sek II bzw. erhöhtes Niveau (disjunktive Normalform, Vereinfachen mit KV-Diagramm, NAND als universelles Gatter).

## Lernziele

1. Die Grundgatter **UND, ODER, NICHT, XOR, NAND, NOR** (dazu XNOR) mit Schaltzeichen, Wahrheitstafel, Formel und einem Alltagsbeispiel beschreiben; UND als Reihenschaltung, ODER als Parallelschaltung von Schaltern erklären.
2. Aus Gattern ein **Schaltnetz** bauen, Signale Gatter für Gatter verfolgen und die **Wahrheitstafel** aufstellen.
3. Zu einer Wahrheitstafel eine Schaltung finden: **disjunktive Normalform** (je Zeile mit Ergebnis 1 ein UND-Term, alle mit ODER verbunden).
4. Eine Schaltung **vereinfachen** (KV-Diagramm mit 2 bis 4 Eingängen) und die Zahl der Gatter vergleichen.
5. Zeigen, dass man **alle Gatter nur aus NAND** bauen kann.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „ODER heißt: entweder das eine oder das andere.“ | Grundgatter: ODER mit A = B = 1 liefert 1; daneben XOR umschalten und die unterste Zeile der Wahrheitstafel vergleichen. |
| „UND ist wie Plus: 1 UND 1 = 2.“ | Es gibt nur 0 und 1; UND entspricht 1 · 1 = 1; die Lampe hat zwei Zustände. |
| „Zu einer Wahrheitstafel gibt es genau eine Schaltung.“ | Wahrheitstafel → Schaltung: Normalform und vereinfachte Schaltung haben dieselbe Tafel, aber verschieden viele Gatter. |
| „NAND und NOR sind nur seltene Sonderfälle.“ | Ansicht „Nur NAND“: Aus einer einzigen Gattersorte entstehen alle anderen. |
| „Ein Ausgang mit 0 ist kaputt oder nicht angeschlossen.“ | 0 ist ein gültiges Signal (dünne Leitung mit Ziffer 0); ein offener Eingang wird gestrichelt und mit „?“ gezeigt. |
| „NICHT (A UND B) ist dasselbe wie (NICHT A) UND (NICHT B).“ | Aufgabe und Beispiel zu den Regeln von De Morgan: beide Tafeln nebeneinander. |

## Modell

Reine Funktionen im Kern `src/sim-core/info/circuit/` (ohne Zeichenfläche testbar), damit `aussagenlogik`, `addierer` und `flipflop` sie später nutzen.

- **Schaltnetz:** Knoten (Schalter, Lampe, Gatter mit 1 bis 4 Eingängen) auf einem Raster und je Eingang höchstens eine Quelle. Keine Rückkopplung: Eine Leitung, die einen Kreis schließen würde, wird abgelehnt (mit Hinweis auf die Speicherschaltung).
- **Auswertung** in drei Werten: 0, 1 und **offen** (`null`). Offene Eingänge zählen nur dann, wenn sie das Ergebnis ändern könnten (0 UND offen = 0).
- **Wahrheitstafel:** alle 2ⁿ Zeilen, erster Eingang als höchste Stelle (Zeile k = Binärzahl k).
- **Disjunktive Normalform** aus den Zeilen mit 1; **Vereinfachung** nach Quine und McCluskey (kleinste Zahl von Termen, bei Gleichstand die kürzesten), Darstellung als Blöcke im KV-Diagramm mit Reihenfolge 00, 01, 11, 10.
- **Nur NAND:** NICHT A = A NAND A; A UND B = NICHT (A NAND B); A ODER B = (NICHT A) NAND (NICHT B).
- **Gezählt** werden Gatter (ohne Schalter und Lampen); ein Gatter mit drei Eingängen zählt als eines.
- **Kontaktbild:** Schalter als Schließer (drücken schließt) und Öffner (drücken öffnet), Wechselschalter für XOR. Die Lampe leuchtet genau dann, wenn ein geschlossener Weg da ist; Test gegen die Gatterfunktion.

## Ansichten (`mode`)

- **Grundgatter** (`gatter`): ein großes Gatter mit zwei Schaltern und Lampe, Schaltzeichen nach deutscher Norm (IEC) oder amerikanisch, Wahrheitstafel mit markierter Zeile, Stromkreis mit Schaltern, Alltagsbeispiel mit Bild. Standard.
- **Schaltung bauen** (`bauen`): Schaltungs-Editor; Tafel und Formel entstehen von selbst; freie Schaltung oder Auftrag (Ziel-Tafel) mit Rückmeldung, welche Zeile noch nicht stimmt; Signal Schritt für Schritt verfolgen.
- **Wahrheitstafel → Schaltung** (`tafel`): Ergebnisspalte antippen (2 bis 4 Eingänge); Normalform oder vereinfachte Form, KV-Diagramm mit Blöcken, Schaltung wird gezeichnet.
- **Nur NAND** (`nand`): ein Gatter als Auftrag, in der Palette gibt es nur NAND; Lösung einblendbar.
- **Üben** (`ueben`): 12 Aufgabenarten auf zwei Niveaus mit Lösungsweg.

## Interaktion

- Schalter antippen: 0 ↔ 1. Gatter aus der Palette ziehen oder antippen; Leitungen vom Ausgang zum Eingang ziehen oder beide nacheinander antippen; belegten Eingang antippen löst die Leitung. Auswahl: löschen, Zahl der Eingänge ändern.
- Tastatur: Palette, Anschlüsse, Schalter, Gatter und Werkzeuge sind Ziele (Pfeiltasten wählen, Enter löst aus); ausgewählte Gatter lassen sich mit Pfeilknöpfen verschieben.
- Schaltung, Zieltafel und Schalterstellung stehen im Link (kurzer Code, wird nur gelesen und geprüft).

## Beispiele (`presets`, mindestens 8)

UND an der Presse, ODER an der Haustür, XOR im Treppenhaus, ODER gegen XOR, Alarmanlage, XOR aus Grundgattern, Mehrheit aus drei, De Morgan, Normalform der Mehrheit, vereinfachte Mehrheit mit KV-Diagramm, NICHT aus NAND, XOR aus vier NAND.

## Aufgaben

- **Grundniveau:** Ausgang eines Gatters bestimmen; Gatter an der Wahrheitstafel erkennen; Gatter zum Alltagsbeispiel; Zahl der Zeilen bei n Eingängen; Ausgang einer kleinen Schaltung; Schalterbild (Reihe, parallel) zuordnen.
- **Erhöhtes Niveau:** Zahl der Einsen in der Ergebnisspalte einer Schaltung; Zahl der UND-Terme der Normalform; Term zu einer Zeile; De Morgan; gleichwertige vereinfachte Form; Zahl der NAND-Gatter für ein Grundgatter.

## Prüfwerte (von Hand gerechnet)

- n Eingänge: 2, 4, 8, 16 Zeilen für n = 1 bis 4.
- A UND (B ODER C): Einsen in den Zeilen 101, 110, 111 (drei).
- Mehrheit aus drei: Einsen bei 011, 101, 110, 111; Normalform mit 4 UND-Termen, vereinfacht A·B + A·C + B·C (3 Terme mit je 2 Literalen).
- XOR aus Grundgattern: 2 NICHT, 2 UND, 1 ODER = 5 Gatter; aus NAND: 4 Gatter.
- Nur NAND: NICHT 1, UND 2, ODER 3, NOR 4, XNOR 5 Gatter.
- De Morgan: NICHT (A UND B) = (NICHT A) ODER (NICHT B), Tafel 1, 1, 1, 0; (NICHT A) UND (NICHT B): 1, 0, 0, 0.
- KV mit 4 Eingängen: Ergebnis 1 genau in den vier Ecken (Zeilen 0, 2, 8, 10) → ein Block, NICHT B UND NICHT D.
- Ergebnis überall 1 → Term „1“ (kein Gatter nötig), überall 0 → „0“.

## Verwendete Kern-Bausteine

Neu: **Schaltungs-Editor** `src/sim-core/info/circuit/` (Logik, Vereinfachung, Gattersymbole, Leitungsführung, Editor). Dazu Surface, TapTarget, Tastaturziele, Systemschrift für Tafeln.

## Modellgrenzen, die genannt werden

- Gatter schalten hier **sofort**; echte Gatter brauchen eine kurze Laufzeit. „Schritt für Schritt“ zeigt nur die Reihenfolge.
- 0 und 1 sind idealisierte Spannungsbereiche (zum Beispiel nahe 0 V und nahe der Versorgungsspannung).
- Das Kontaktbild erklärt die Logik; in echten Bausteinen schalten Transistoren.
- Keine Rückkopplung, also kein Speichern: Das ist ein eigenes Thema.

## Datenschutz und Daten

Keine Personendaten. Eigene Schaltungen bleiben im Browser und stehen nur im Link, den die Person selbst teilt.

## Bilder

Bilderliste (Runde 26 in `docs/BILDER-WUNSCHLISTE.md`, Einträge mit Ersatzgrafik in `docs/BILDER.md`). Gatter, Leitungen, Schalter, Tafeln und KV-Diagramm bleiben gezeichnet.

| Nr. | Datei | Größe | Stelle | Ersatzgrafik |
| --- | --- | --- | --- | --- |
| 1 | `zweihandpresse.webp` | 512 × 384 | Grundgatter: UND | zwei Taster und Stempel |
| 2 | `klingel.webp` | 512 × 384 | Grundgatter: ODER | zwei Klingelknöpfe und Glocke |
| 3 | `kuehlschrank.webp` | 512 × 384 | Grundgatter: NICHT | Kühlschrank mit offener Tür |
| 4 | `treppenlicht.webp` | 512 × 384 | Grundgatter: XOR | Treppe mit Lampe |
| 5 | `warnlampe.webp` | 512 × 384 | Grundgatter: NAND | Gurtschloss mit Warnzeichen |
| 6 | `parkhaus.webp` | 512 × 384 | Grundgatter: NOR | zwei Stellplätze und Lampe |
| 7 | `waage.webp` | 512 × 384 | Grundgatter: XNOR | Balkenwaage im Gleichgewicht |
| 8 | `alarmanlage.webp` | 512 × 384 | Schaltung bauen: Auftrag „Alarmanlage“ | Sirene |
| 9 | `steckbrett.webp` | 512 × 384 | Schaltung bauen: Kachel „Echt gebaut“ | Lochraster mit Baustein |
| 10 | `relais.webp` | 384 × 384 | Wahrheitstafel → Schaltung bzw. Üben: Kachel „Relais“ | Spule und Kontakt |
| 11 | `nand-chip.webp` | 512 × 384 | Nur NAND: Kachel „Vier NAND in einem Baustein“ | Baustein mit 14 Beinchen |
| 12 | `wafer.webp` | 384 × 384 | Nur NAND: Kachel „Milliarden Gatter“ | Scheibe mit Raster |

Titelbild: Runde 26 Nr. 13, bis dahin `thumb.svg`.
