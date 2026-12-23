# Trainieren und Testen: Daten machen die KI (klassifikation) – Standard

Klassenstufen: 7–13 · Länder: BY Inf11 4; HB 3.1, 3.3; HH M5, S3.3; NW WP4, EF3, Q4; RP LT4, ID.3; SL 8.4.1, 9.2.1, 9.2.2; SH I1, AD2; SN 9.2, GK5, LK9, LK10 (aus `docs/INFORMATIK-PLAN.md` Nr. 68) · Niveau: Sek I und Sek II

## Lernziele

1. Daten in Trainings- und Testdaten teilen und begründen, warum nur neue Daten das Modell prüfen.
2. Eine Konfusionsmatrix lesen und Genauigkeit, Trefferquote (Recall) und Präzision berechnen.
3. Fehlerarten je Anwendung unterschiedlich bewerten und den Schwellenwert passend wählen.
4. Verzerrung durch einseitige oder lückenhafte Trainingsdaten erkennen, nach Gruppen messen und beheben.
5. Beurteilen, wann mehr Daten helfen und wann nicht (Rauschen, Einseitigkeit).

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Gut im Training heißt gut im Einsatz.“ | Der Auswendiglerner hat 100 % auf den Trainingsdaten und auf neuen Daten etwa die Hälfte. |
| „99 % Genauigkeit ist immer gut.“ | 5 defekte von 100 Teilen: „immer in Ordnung“ hat 95 % und findet nichts. |
| „Die KI versteht, was ein Apfel ist.“ | Die Karte „Was das Modell sieht“ zeigt nur zwei Zahlen und zwei Abstände. |
| „Computer sind neutral.“ | Ohne rote Äpfel im Training werden rote Äpfel für Birnen gehalten. |
| „Mehr Daten sind immer besser.“ | Einseitige oder falsch beschriftete Daten: Die Lernkurve bleibt hoch. |

## Modelle

- Nächster Mittelpunkt (nearest centroid): je Klasse Mittelwert beider Merkmale; Abstand in Anteilen der Achsenlängen; Gleichstand zählt als erste Klasse. Gezählt wird: richtige und falsche Einordnungen.
- Auswendiglerner: merkt sich jedes Trainingsbeispiel; bei unbekannten Werten sagt er immer die häufigste Klasse.
- Schwellenwert auf einem Merkmal: ab `t` wird „positiv“ gesagt.

```
def classify(x, y):
    if dist(x, y, mean_a) <= dist(x, y, mean_b):
        return "A"
    return "B"
```

## Ansichten (`mode`)

- `teilen` – Daten aufteilen, trainieren, mit ungesehenen Daten testen; Vergleich Training und Test.
- `fehler` – Konfusionsmatrix mit Schwellenwert (Spamfilter, Rauchmelder) und Kosten der Fehler.
- `selten` – seltene Klasse: 100 Teile, drei Regeln.
- `bias` – Verzerrung: drei Fälle, Genauigkeit je Gruppe, Daten ergänzen.
- `menge` – Lernkurve über der Zahl der Trainingsbeispiele, Rauschen und Einseitigkeit.
- `ueben` – 12 Aufgabenarten auf zwei Niveaus.

## Interaktion

Regler und Auswahl, Schrittknöpfe in „Training und Test“, Schwellenwert ziehen oder Regler, Antworten antippen (auch per Tastatur).

## Beispiele

Teilen 70/30; Auswendiglerner; wenig Training; Spamfilter; Rauchmelder; Schwellenwert extrem; „immer in Ordnung“; Prüfgerät; rote Äpfel fehlen; rote Äpfel ergänzt; kleine Hunde fehlen; Tag und Nacht; Lernkurve; Rauschen; einseitige Daten; Üben.

## Aufgaben

Grundniveau: Zahl der Testbeispiele; warum neue Daten; Genauigkeit; Fehlerart benennen; Auswendiglerner deuten; neues Beispiel einordnen. Erhöht: Trefferquote; Präzision; „immer in Ordnung“; Schwellenwert senken; Verzerrung beheben; mehr Daten.

## Prüfwerte (von Hand gerechnet)

- 40 Beispiele, 70 % Training: 28 Training, 12 Test.
- TP 18, FP 3, FN 2, TN 27: Genauigkeit 45/50 = 90 %, Trefferquote 18/20 = 90 %, Präzision 18/21 ≈ 85,7 %.
- 5 von 100 defekt, „immer in Ordnung“: Genauigkeit 95 %, Trefferquote 0 %, Präzision nicht berechenbar.

## Verwendete Kern-Bausteine

`src/sim-core` (Surface, TapTarget, seededRandom, Zeichnen), `src/sim-core/info` (`fill`, `monoFont`). Kein neuer Kern-Code.

## Modellgrenzen

Zwei Merkmale und ein sehr einfaches Verfahren; echte Systeme nutzen viele Merkmale und komplexere Modelle. Alle Datensätze sind erfunden. Testdaten sind hier immer richtig beschriftet.

## Datenschutz und Daten

Alle Beispiele sind erfunden und im Programm erzeugt (`seededRandom`); keine Daten echter Personen.

## Bilder

Runde 123 in `docs/BILDER-WUNSCHLISTE.md` (Birne, rote und grüne Äpfel, kleiner Hund, Rauchmelder, Schraube, Mutter, Sortierband, Titelbild); Apfel, Katze, Hund, Waage, Briefkasten, Briefumschlag, Karteikasten, Kiste und Obstschale aus anderen Simulationen.

## Stand nach dem Bau (Entwurf)

- Die Länder-Zuordnung folgt Zeile 68 des Informatik-Plans; die Passung je Lernbereich ist noch fachlich zu prüfen (besonders SN LK9 „Datenquellen und Bias“, SN GK5 und SH I1).
- Verzerrung „kleine Hunde“: Mit einem einzigen Mittelpunkt je Klasse bleiben auch mit allen Ergänzungen Fehler (6 von 10 richtig). Das ist gewollt und wird in der Simulation gesagt.
- Die Datensätze und Kosten je Fehler sind erfundene Annahmen.
- Fotos aus Runde 123 und das Titelbild fehlen noch; bis dahin Ersatzgrafiken und `thumb.svg`.
