# k-nächste Nachbarn (naechste-nachbarn) – Standard

Klassenstufen: 9–13 · Länder: BY Inf11 4; SN LK10 (aus `docs/INFORMATIK-PLAN.md` Nr. 69) · Niveau: Sek I, GK, LK

## Lernziele

1. Einen neuen Gegenstand nach der Mehrheit der k nächsten Beispiele einordnen und die Regel bei Gleichstand anwenden.
2. Euklidischen Abstand und Manhattan-Abstand berechnen.
3. Die Wirkung von k auf Entscheidungsgrenze und Testfehler beschreiben.
4. Erklären, warum Merkmale mit verschiedenen Einheiten normiert werden.
5. Begründen, warum kNN nichts vorab lernt und beim Einordnen viel rechnet; das Prinzip auf Empfehlungen übertragen.

## Fehlvorstellungen und Widerlegung

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Größeres k ist immer besser.“ | k wählen: die Testfehler steigen bei großem k; k = alle gibt überall dieselbe Klasse. |
| „Der nächste Punkt auf dem Bildschirm ist immer der nächste Nachbar.“ | Abstand und Skalierung: in Gramm ist ein anderer Punkt am nächsten als normiert. |
| „kNN trainiert ein Modell.“ | Irrtum 3 und Aufwand: gespeichert werden nur die Beispiele, gerechnet wird beim Einordnen. |
| „Die KI weiß, was eine Zitrone ist.“ | Irrtum 4: ein Ball mit 60 g und 6,7 cm bekommt trotzdem eine Obstklasse. |
| „k ist die Zahl der Klassen.“ | Irrtum 5: 3 Klassen, 7 Stimmen; bei k-Means wäre k die Zahl der Gruppen. |

## Verfahren, feste Regeln, Zählweise

- k-Nearest Neighbors: Abstand zu jedem Beispiel, sortieren, die k kleinsten stimmen ab.
- Gleicher Abstand: kleinere Punktnummer zuerst. Gleichstand der Stimmen: die Klasse des nächsten Nachbarn unter den führenden Klassen.
- Alle Punkte liegen auf einem Raster 0 bis 50 je Merkmal; Vergleiche mit ganzen Zahlen (euklidisch als Quadrat).
- Normiert: Obst Masse 50–300 g und Durchmesser 4–9 cm auf 0–10; Bücher Höhe 10–30 cm und 0–600 Seiten auf 0–10. In Gramm und Zentimeter bzw. Kilogramm und Zentimeter wird ohne Umrechnung gerechnet.
- Gezählt: Abstandsberechnungen = Beispiele · neue Objekte.

## Ansichten (`mode`)

- `finden` – Nachbarn finden in acht Schritten.
- `k` – k wählen, Fläche und Fehlerdiagramm.
- `grenze` – Entscheidungsgrenze mit Punkten zum Hinzufügen, Verschieben, Umbeschriften, Löschen.
- `abstand` – Kreis, Raute, gestreckte Form; g, kg, normiert nebeneinander.
- `alltag` – Aufwand bzw. Empfehlung aus ähnlichen Profilen.
- `irrtum` – fünf Behauptungen mit Gegenbeispiel.
- `ueben` – 12 Aufgabenarten auf zwei Niveaus.

## Interaktion und Tastatur

Neuen Punkt ziehen oder per Regler setzen; in `grenze` Werkzeug wählen, Punkte antippen oder ziehen. Tastatur: Punkte, Knöpfe, Spalten und Sterne sind per Tab und Pfeiltasten erreichbar; neue Punkte über die Regler „Neue Stelle“ und den Knopf „hinzufügen“.

## Aufgaben

Grundniveau: euklidischer Abstand, Manhattan-Abstand, Abstimmung mit k = 3, nächster Punkt im Raster, Zahl der Abstände, Wissensfragen. Erhöht: Gleichstand, Normieren, Einheiten, k aus Tabelle wählen, k = alle, vertiefte Wissensfragen.

## Prüfwerte (von Hand)

- Obst, neuer Punkt 190 g / 8,0 cm: normiert (5,6 | 8,0). k = 1: Orange; k = 3: zwei Äpfel, eine Orange; k = 4: 2 : 2, der nächste Nachbar (Orange) entscheidet; k = 7: vier Orangen, drei Äpfel.
- 195 g / 6,0 cm, k = 3: in Gramm Orange, in Kilogramm Zitrone, normiert Apfel.
- Testfehler von 15 (Obst, euklidisch): k = 1: 3, k = 3: 1, k = 25: 9. Trainingsfehler bei k = 1: 0.
- 25 Beispiele, 4 neue Objekte: 100 Abstände.

## Modellgrenzen

Zwei Merkmale und kleine erfundene Datensätze; echte Anwendungen haben viele Merkmale und nutzen Suchstrukturen, die nicht jeden Abstand rechnen. k wird hier zur Anschauung an Testdaten gezeigt, sauber wählt man es mit Validierungsdaten. Stimmen werden nicht nach Abstand gewichtet. Die Empfehlung ist stark vereinfacht.

## Daten und Datenschutz

Alle Werte, Filmtitel und Profile sind erfunden. Es wird nichts abgefragt und nichts gespeichert; eigene Sterne stehen nur im Link.

## Bilder

Runde 124 in `docs/BILDER-WUNSCHLISTE.md`: Zitrone, Messschieber, Stadtplan mit Straßenraster, Umzugskartons, Kinokarte, Popcorn, Titelbild. Übernommen: Apfel, Orange, Küchenwaage, Lineal, Taxi, Bücherregal, Karteikasten, Obstschale, Laptop. Punkte, Flächen, Diagramme und Tabellen sind immer gezeichnet.
