# Optimieren: Brute Force und Heuristik (handlungsreisender) – Standard

Klassenstufen: 8–13 (Plan 10–13; BW 8.M2 und 9.1 behandeln das Problem früher) · Länder: BY Inf13 3; BW 8.M2, 9.1, LF5; HB Q8; RP GF4, LF5; SL 10.2.1, H5, H10; SH A2, AD1; TH Q4.1 (7) (aus `docs/INFORMATIK-PLAN.md`) · Themen: `optimierung`, `komplexitaet` · Baut auf `graphen` (Nr. 24) und `laufzeit` (Nr. 20) auf.

## Lernziele

1. Das Problem des Handlungsreisenden beschreiben: alle Städte genau einmal besuchen, zurück zum Anfang, möglichst kurz.
2. Die Zahl der Rundreisen mit (n − 1)! : 2 begründen und das Wachstum einschätzen.
3. Brute Force ausführen und erklären, wann es nicht mehr hilft.
4. Nearest Neighbour als Greedy-Heuristik ausführen und das Ergebnis mit dem Optimum vergleichen.
5. Eine Rundreise schrittweise verbessern und erkennen, dass auch das nicht immer zum Optimum führt.
6. Das Rucksackproblem mit verschiedenen Greedy-Regeln lösen und alle 2ⁿ Auswahlen als Vergleich nutzen.

## Vereinbarungen

- Entfernung ist die Luftlinie, auf ganze Kilometer gerundet; ein Kästchen steht für 10 km. Städte und Karten sind erfunden.
- Die Rundreise beginnt bei A. Hin und zurück gilt als dieselbe Rundreise, der Startort spielt für die Länge keine Rolle.
- Nearest Neighbour: immer zur nächsten Stadt, die noch fehlt; am Ende zurück zum Start.
- Verbessern (2-opt): zwei Strecken herausnehmen und das Stück dazwischen umdrehen; es wird jeweils der größte Gewinn genommen.
- Rucksack: Jeder Gegenstand passt nur ganz oder gar nicht hinein. Greedy geht die Liste einmal durch und nimmt alles, was noch passt. Regeln: größter Nutzen, kleinstes Gewicht, meiste Punkte je Kilogramm.
- Rechenzeiten: angenommen sind 1 Million Rundreisen pro Sekunde.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Wer immer zur nächsten Stadt fährt, fährt insgesamt am kürzesten.“ | „Nearest Neighbour“, Karte 1 mit 7 Städten: 511 km statt 416 km. |
| „Doppelt so viele Städte, doppelt so viel Arbeit.“ | „Alle probieren“: 5 Städte 12 Rundreisen, 10 Städte 181 440. |
| „Ein schnellerer Computer löst das Problem.“ | Tabelle: Bei 20 Städten dauert es selbst mit 1 Million je Sekunde über 1900 Jahre. |
| „Eine Heuristik ist einfach falsch.“ | Mit 4 Städten trifft sie das Optimum; oft fehlen nur wenige Prozent, und sie ist sofort fertig. |
| „Das Beste nach einer Regel ist das Beste überhaupt.“ | „Rucksack“ Nr. 1: Die drei Regeln schaffen 26, 25 und 25 Punkte, möglich sind 29. |
| „Man darf Dijkstra nehmen, das ist doch ein kürzester Weg.“ | Dijkstra sucht einen Weg zwischen zwei Knoten, hier müssen alle Städte vorkommen (Lernmaterial). |

## Ansichten (`mode`)

- `tour` – **Rundreise:** Städte ziehen, Reihenfolge antippen, mit der kürzesten vergleichen.
- `alle` – **Alle probieren:** Brute Force läuft durch alle Rundreisen; Verteilung der Längen, Tabelle zum Wachstum.
- `nachbar` – **Nearest Neighbour:** nächste Stadt antippen, vergleichen, verbessern.
- `rucksack` – **Rucksack:** selbst packen, Greedy-Regeln und bestes Ergebnis.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Karte 1, 7 Städte: kürzeste A–B–F–D–G–C–E–A 416 km, längste 696 km, 360 Rundreisen; Nearest Neighbour ab A: A–B–D–G–C–E–F–A 511 km (23 % mehr), nach dreimal Verbessern 416 km.
- Karte 1, 9 Städte: kürzeste 504 km; Nearest Neighbour ab H 594 km, Verbessern bleibt nach zwei Schritten bei 525 km hängen.
- Rucksack Nr. 1 mit 10 kg: bestes Ergebnis Kanister, Gaskocher, Kamera (29 Punkte); nach Nutzen 26, nach Gewicht 25, nach Punkten je Kilogramm 25.
- Zeit bei 1 Million je Sekunde: 10 Städte 0,18 s, 15 Städte etwa 12 Stunden, 20 Städte etwa 1900 Jahre.

## Verwendete Kern-Bausteine

Lehrsprache (Programme laufen im Test im Interpreter), Code-Feld, `fill`.

## Modellgrenzen, die genannt werden

- Echte Touren folgen Straßen; dann zählen Fahrzeiten, Einbahnstraßen und Zeitfenster.
- Für das Handlungsreisenden-Problem gibt es bessere exakte Verfahren als Brute Force; ein Verfahren, das für alle Eingaben schnell das Optimum liefert, ist nicht bekannt.
- Punkte für den Nutzen sind eine persönliche Bewertung.

## Bilder

7 Fotos aus anderen Simulationen übernommen, 10 neue und das Titelbild bestellt: Runde 51 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
