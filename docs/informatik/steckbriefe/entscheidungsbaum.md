# Entscheidungsbaum lernen (entscheidungsbaum) – Schwerpunkt

Klassenstufen: 5–11 · Länder: BY Inf11 4; HB 3.3; NW IF3.2, WP4, EF3, Q4; RP LT4; SL 9.2.1 (aus `docs/INFORMATIK-PLAN.md`) · Themen: `entscheidungsbaum`, `klassifikation-daten`

## Lernziele

1. Einen Entscheidungsbaum lesen: Fragen von oben nach unten beantworten und beim Blatt die Klasse ablesen.
2. Aus Beispielen mit Merkmalen und Beschriftung selbst einen Baum bauen.
3. Erklären, wie ein Rechner den Baum lernt: alle Fragen ausprobieren, die beste nehmen, bei gemischten Ästen weitermachen.
4. Trainingsdaten und Testdaten unterscheiden und die Genauigkeit berechnen.
5. Überanpassung erkennen: Ein sehr tiefer Baum macht bei Trainingsdaten keine Fehler, bei neuen Daten aber mehr.
6. (Oberstufe) Fragen mit Gini-Wert oder Entropie bewerten.

## Vereinbarungen

- Jede Frage hat genau zwei Antworten: **ja** geht nach links, **nein** nach rechts.
- Ja-Nein-Merkmale ergeben eine Frage. Messwerte ergeben Fragen der Form „Wert ≤ Grenze?“; die Grenzen liegen in der Mitte zwischen zwei benachbarten Messwerten.
- Ein Blatt sagt die häufigste Klasse seiner Trainingsbeispiele voraus, bei Gleichstand die zuerst genannte.
- Gelernt wird Ebene für Ebene. Bei gleich guten Fragen gilt die Reihenfolge der Merkmale. Der Rechner schaut nur auf die nächste Frage (greedy), nicht auf den ganzen Baum.
- Standard-Maß ist der Gini-Wert; umschaltbar auf Entropie und auf den Anteil der Fehler.
- Trainings- und Testdaten sind fest mitgeliefert und erfunden (Tiere: echte Eigenschaften). Kein Zufall beim Lernen.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Jemand hat dem Rechner die Regeln einprogrammiert.“ | „Lernen lassen“: Aus anderen Beispielen entsteht ein anderer Baum, das Verfahren bleibt gleich. |
| „Keine Fehler bei den Trainingsdaten heißt: perfekter Baum.“ | „Zu tief?“: Bei Tiefe 4 sinken die Trainingsfehler auf 0, die Testfehler steigen von 2 auf 6. |
| „Mehr Fragen machen den Baum immer besser.“ | Dieselbe Ansicht: Tiefe 2 schlägt Tiefe 6 bei den Testdaten. |
| „Der Baum versteht, was ein Fisch ist.“ | „Testen“: Schnabeltier und Guppy werden falsch zugeordnet, weil nur Merkmale zählen. |
| „Der Baum kann jede Klasse erkennen.“ | „Testen“, Klasse weglassen: Was in den Trainingsdaten fehlt, sagt er nie voraus. |
| „Der Rechner findet immer den kleinsten Baum.“ | „Lernen lassen“ mit dem Maß „Anteil der Fehler“ (E-Mails): Das Verfahren schaut nur auf die nächste Frage und bleibt zu früh stehen. |

## Ansichten (`mode`)

- `daten` – **Daten:** Tabelle der Trainings- oder Testdaten; vier Datensätze (Tiere, Schulweg, E-Mails, Obst).
- `hand` – **Selbst bauen:** Ast antippen, Frage wählen, bis alle Äste sortenrein sind.
- `lernen` – **Lernen lassen:** Schritt für Schritt alle Fragen bewerten, die beste einsetzen.
- `testen` – **Testen:** Testbeispiele laufen durch den Baum; Genauigkeit und Vertauschungstafel; eine Klasse weglassen.
- `tiefe` – **Zu tief?:** Äpfel und Birnen im Diagramm, Regionen des Baums, Trainings- und Testfehler je Tiefe.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Tiere: erste Frage „Federn?“ (Gini 0,667 → 0,333), dann „legt Eier?“; 2 Fragen, 0 Fehler bei 12 Trainingstieren, 4 von 6 Testtieren richtig.
- Wetter: erste Frage „Temperatur ≤ 12,5 °C?“, dann „Regnet es?“; 4 von 6 Testtagen richtig.
- E-Mails: drei Fragen, 12 von 12 Trainings- und 4 von 6 Testmails richtig; mit dem Maß „Anteil der Fehler“ bleibt das Verfahren nach einer Frage stehen (10 von 12).
- Obst, 40 Trainings- und 40 Testfrüchte: Trainingsfehler bei Tiefe 1 bis 4: 6, 3, 3, 0; Testfehler: 8, 2, 2, 6.
- Gini von 3 : 1 = 0,375; Entropie von 1 : 1 = 1 bit.

## Verwendete Kern-Bausteine

Neu: `src/sim-core/info/learn/` (`data`: Beispiele, Auszählen, Vertauschungstafel; `tree`: Fragen bewerten, Baum lernen, durchlaufen), gedacht auch für `klassifikation`, `naechste-nachbarn`, `kuenstliches-neuron` und `neuronales-netz`.

## Modellgrenzen, die genannt werden

- Echte Verfahren arbeiten mit viel mehr Beispielen und Merkmalen, oft mit hunderten Bäumen zugleich.
- Welche Tiefe gut ist, prüft man in der Praxis mit einem dritten Teil der Daten (Validierungsdaten), damit die Testdaten bis zum Schluss unbekannt bleiben.
- Der Baum findet Zusammenhänge in den Daten, keine Ursachen.
- Bei wichtigen Entscheidungen über Menschen reicht ein Baum nicht: Daten können einseitig sein.

## Bilder

Acht Fotos aus anderen Simulationen übernommen (Hund, Katze, Delfin, Fledermaus, Pinguin, Apfel, Fahrrad, Balkenwaage), 23 neue und das Titelbild bestellt: Runde 35 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
