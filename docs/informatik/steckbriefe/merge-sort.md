# Merge Sort (merge-sort) – Standard

Klassenstufen: 11–13 · Länder: BY Inf13 3; BW BF5, BF6, LF5; HE Q1.2; MV Q2.2; NI 12–13 LF1.1; NW Q2; RP LF4; SL H3; SH AD2; SN LK2; TH Q4.3 (aus `docs/INFORMATIK-PLAN.md`) · Themen: `sortieren-effizient`, `komplexitaet`

Teil der fünf Einzel-Simulationen zum Sortieren (Plan, „Sortieren neu aufgeteilt“). Der Vergleich der Verfahren bleibt in `sortieren`.

## Lernziele

1. Zwei sortierte Stapel zu einem sortierten mischen und begründen, warum der Vergleich der beiden vorderen Karten reicht.
2. „Teile und herrsche“ an Merge Sort erklären: halbieren, Teile lösen, mischen. Geordnet wird erst beim Mischen.
3. Den Baum der Aufrufe lesen: Reihenfolge der Aufrufe, `lo`, `mid`, `hi`, wartende Aufrufe, Ebenen.
4. Den Aufwand begründen: etwa log₂ n Ebenen mit je höchstens n Vergleichen, also n · log₂ n.
5. Typische Fehler im Programm an ihrer Wirkung erkennen; Stabilität und zusätzlichen Speicher als Kriterien nennen.

## Vereinbarungen

- Index ab 0. `mid = (lo + hi) // 2`; bei ungerader Anzahl ist die linke Hälfte um eins größer.
- Bei gleichen Werten kommt der linke zuerst (`<=`), darum ist das Verfahren stabil.
- Gezählt werden Vergleiche von zwei Werten (`f[i] <= f[k]`). Schleifen- und Indexvergleiche zählen nicht. Ist ein Teil leer, wandert der Rest ohne Vergleich.
- Aufrufe von `merge_sort` sind in der Reihenfolge nummeriert, in der sie beginnen; der erste hat die Nummer 1.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Beim Halbieren wird schon sortiert.“ | „Schritt für Schritt“ und „Baum der Aufrufe“ (Werte beim Aufruf): Auf dem Weg nach unten ändert sich keine Reihenfolge. |
| „Alle Teile werden gleichzeitig bearbeitet.“ | „Baum der Aufrufe“: Die Nummern zeigen, dass erst die ganze linke Hälfte fertig wird. |
| „Beim Mischen muss man alle Karten durchsuchen.“ | „Selbst mischen“: Nur die beiden vorderen Karten zählen, jeder Vergleich legt eine Karte ab. |
| „Sortierte Listen kosten Merge Sort fast nichts.“ | „Aufwand“ mit sortierter Eingabe: Es bleiben ungefähr halb so viele Vergleiche. |
| „`<` oder `<=` ist egal.“ | „Fehler finden“: Mit `<` überholt ein Wert seinen Zwilling. |

## Ansichten (`mode`)

- `selbst` – **Selbst mischen:** zwei Stapel oder die ganze Liste, Karte für Karte; jeder Zug ist genau ein Vergleich.
- `schritt` – **Schritt für Schritt:** Baum der Teile, aktueller Teil mit Zeigern `i` und `k`, Programmzeile; eigene Zahlen.
- `baum` – **Baum der Aufrufe:** jeden Aufruf wählen: Grenzen, Mitte, wartende Aufrufe, Vergleiche je Ebene.
- `aufwand` – **Aufwand:** jede Ebene als Zeile aus Feldern, Kurven gegen Selection Sort.
- `fehler` – **Fehler finden:** sechs typische Fehler, erst vorhersagen, dann ausführen.
- `ueben` – **Üben:** 10 Aufgabenarten auf zwei Niveaus, eine davon zum Reparieren.

## Prüfwerte

- 8 Werte: höchstens 17, mindestens 12 Vergleiche; schon sortiert 12. 4 Ebenen, 15 Aufrufe, 7-mal mischen.
- Zwei Teile mit a und b Werten: höchstens a + b − 1, mindestens min(a, b) Vergleiche.
- 1000 Werte: höchstens 8977 Vergleiche; Selection Sort 499 500.

## Verwendete Kern-Bausteine

`src/sim-core/info/sort` (Schritte, Baum der Teile, Programm, Grenzen der Vergleiche), Code-Feld und Lehrsprache (Reparatur-Aufgabe, Gegenprobe in den Tests).

## Modellgrenzen, die genannt werden

- Echte Bibliotheken schalten bei kurzen Teilen auf Insertion Sort um und nutzen schon sortierte Abschnitte.
- Vergleiche sind nicht die ganze Arbeit: Das Kopieren in die neue Liste und zurück kostet auch.

## Bilder

3 Fotos aus anderen Simulationen übernommen, 8 neue und das Titelbild bestellt: Runde 42 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
