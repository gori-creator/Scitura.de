# Halb- und Volladdierer (addierer) – Standard

Klassenstufen: 9–13 · Länder: BW 10.2, LF7; HB Q7; HE Q4.1; MV Q4; NW WP5; RP ISN.2, GF2; SH BK1; SN GK1, LK1; ST 9.2.2; TH Q4.2 (aus `docs/INFORMATIK-PLAN.md` Nr. 38) · Niveau: Sek I (Halbaddierer, schriftliche Addition) und Sek II bzw. erhöhtes Niveau (Volladdierer, Übertragskette, Laufzeit in Gatterstufen).

## Lernziele

1. Die Wertetabelle des **Halbaddierers** aufstellen: Summe s = A ⊕ B, Übertrag ü = A ∧ B; das Ergebnis als zweistellige Binärzahl ü s lesen.
2. Den **Volladdierer** aus zwei Halbaddierern und einem ODER aufbauen und seine acht Zeilen begründen.
3. Ein **Ripple-Carry-Addierwerk** für 4 und 8 Bit lesen, mit der schriftlichen Addition vergleichen und den Überlauf erkennen.
4. Die **Laufzeit** in Gatterstufen abzählen (Annahme: jedes Gatter braucht 1 Einheit) und begründen, warum sie mit der Stellenzahl wächst.
5. Begründen, warum die niedrigste Stelle mit einem Halbaddierer oder mit einem Volladdierer und Übertrag 0 auskommt.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „1 + 1 = 11₂.“ | Halbaddierer: bei A = B = 1 steht ü s = 10₂ = 2; 11₂ wäre 3. |
| „Ein ODER-Gatter kann addieren.“ | Umschalter „Summe mit ODER“: in der Zeile 1 + 1 entsteht 3, die Tafel markiert sie mit ✗. |
| „Alle Stellen rechnen gleichzeitig und sind sofort fertig.“ | Addierwerk und Laufzeit: Takt für Takt zeigen die höheren Stellen zuerst falsche Zwischenwerte, erst wenn der Übertrag ankommt, stimmen sie. |
| „Der Übertrag ist nur beim Rechnen auf Papier nötig.“ | Jeder Volladdierer hat einen eigenen Eingang für den Übertrag; die schriftliche Addition daneben zeigt dieselben Bits. |
| „Die Summe passt immer in die 4 Bit.“ | 1111 + 0001: Ergebnis 0000 mit ü₄ = 1, als Überlauf gekennzeichnet. |

## Modell

Reine Funktionen in `model.ts`:

- `halfAdd(a, b)`: s = a ⊕ b, ü = a ∧ b. `fullAdd(a, b, ü)`: zwei Halbaddierer, ODER.
- `ripple(…)`: Stelle für Stelle ab Stelle 0, für 4 oder 8 Bit, Stelle 0 wahlweise Halb- oder Volladdierer.
- **Gatternetz** (XOR, UND, ODER; je 2 Eingänge) mit **Zeitsimulation**: Vor t = 0 liegen überall 0. Bei t = 0 werden die Zahlen angelegt; jedes Gatter rechnet bei t + 1 mit den Werten von t. Gezählt wird die letzte Änderung (Einheiten = Gatterlaufzeiten).
- Längster Weg (unabhängig von den Zahlen): mit Volladdierer an Stelle 0: ü_n nach 2n + 1, s_{n−1} nach 2n Einheiten; mit Halbaddierer: ü_n nach 2n − 1.
- Gatterzahl: Halbaddierer 2, Volladdierer 5, Addierwerk 5n bzw. 5n − 3.

Die Schaltbilder kommen aus dem Kern (`sim-core/info/circuit`); ein Test vergleicht sie mit dem Modell.

## Ansichten (`mode`)

- **Halbaddierer** (`halb`): XOR und UND, Schalter antippen, Wahrheitstafel mit aktueller Zeile, Rechnung in Binär und Dezimal. Standard.
- **Volladdierer** (`voll`): aus zwei Halbaddierern und ODER, Gatterbild oder Bausteine, Zwischensignale, acht Zeilen.
- **Addierwerk** (`werk`): 4 oder 8 Volladdierer in der Kette, Übertrag läuft sichtbar durch, schriftliche Addition binär und dezimal, Überlauf.
- **Laufzeit** (`zeit`): Zeitdiagramm der Überträge und Summenbits, Takt für Takt, Vergleich der längsten Wege für 4 bis 64 Bit.
- **Üben** (`ueben`): 12 Aufgabenarten auf zwei Niveaus mit Lösungsweg.

## Interaktion

Schalter und Bits antippen (Tastatur: Pfeile und Enter), Zahlen auch per Regler, Zeit per Regler, „Übertrag laufen lassen“ und „Ein Schritt“. Zustand steht vollständig im Link; im Aufgabenmodus (`_hide=1`) stehen Fragezeichen statt Ergebnissen.

## Beispiele (`presets`)

1 + 1 am Halbaddierer, ODER statt XOR, 1 + 1 + 1 am Volladdierer, Volladdierer als Bausteine, 5 + 3, 1111 + 0001, 1111 + 1111 + 1, längster Weg 1111 + 0000 + 1, Stelle 0 mit Halbaddierer, 8 Bit 200 + 100 mit Überlauf, 8 Bit 127 + 1, Laufzeit bei 4 und 8 Bit, Üben.

## Aufgaben

- **Grundniveau:** Ausgänge des Halbaddierers; welches Gatter liefert die Summe; Wert von ü s; Ausgänge des Volladdierers; Summe zweier 4-Bit-Zahlen; Überlauf ja oder nein.
- **Erhöhtes Niveau:** Gatterzahl eines n-Bit-Addierwerks; Laufzeit des längsten Weges; Wert eines Übertrags; Wann ist ein Ausgang stabil; Formel für den Ausgangsübertrag; Zwischenstand der Summe nach t Einheiten.

## Prüfwerte (von Hand gerechnet)

- 1 + 1 → ü s = 10₂ = 2. 1 + 1 + 1 → ü s = 11₂ = 3.
- 1111 + 0001 = 1 0000₂ = 16: 4-Bit-Summe 0000, ü₄ = 1.
- 0101 + 0011 = 1000₂ = 8, ohne Überlauf. 1111 + 1111 + 1 = 1 1111₂ = 31.
- 8 Bit: 200 + 100 = 300 → 0010 1100 (44) mit ü₈ = 1.
- 1111 + 0001 mit Volladdierer an Stelle 0: ü₁ bis ü₄ bei t = 2, 4, 6, 8. Mit Halbaddierer: 1, 3, 5, 7.
- Längster Weg 1111 + 0000 mit Eingangsübertrag 1: ü₄ bei t = 9; 8 Bit: t = 17.
- Gatter: 4 Bit 20 (mit Halbaddierer an Stelle 0: 17), 8 Bit 40 (37).

## Verwendete Kern-Bausteine

`sim-core/info`: `circuit` (Zeichnen und Auswerten der Schaltbilder), `bits` (Schreibweise), `style` (Festbreitenschrift).

## Modellgrenzen, die genannt werden

Jedes Gatter braucht genau 1 Einheit (echte Gatter sind verschieden schnell, XOR oft langsamer); Leitungen ohne Laufzeit; echte Prozessoren verkürzen die Übertragskette (Carry-Lookahead). Negative Zahlen und Subtraktion folgen in `binaer-rechnen`, Speichern in `flipflop`.

## Datenschutz und Daten

Keine Daten, alles wird aus den Schalterstellungen berechnet.

## Bilder

Runde 102 in `docs/BILDER-WUNSCHLISTE.md`; Ablage `src/assets/sims/addierer/`. Zehn Kacheln (Steckbrett, Rechenrahmen, Baustein, Zählwerk, Rechenheft, Prozessor, Dominosteine, Stoppuhr, Taschenrechner, Rechenmaschine), jede mit gezeichneter Ersatzgrafik. Gatter, Leitungen, Tafeln, Kette und Zeitdiagramm bleiben gezeichnet.
