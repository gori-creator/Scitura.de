# Teile und herrsche: Merge Sort und Quicksort (mergesort-quicksort) – Standard

Klassenstufen: 11–13 · Länder: BY Inf13 3; BW BF5, BF6, LF5; HE Q1.2; MV Q2.2; NI 12–13 LF1.1; NW Q2; RP LF4; SL H3; SH AD2; SN LK2; TH Q4.3 (aus `docs/INFORMATIK-PLAN.md`) · Themen: `sortieren-effizient`, `komplexitaet`

## Lernziele

1. Das Prinzip „Teile und herrsche“ in drei Schritten erklären: teilen, Teile lösen, zusammensetzen.
2. Merge Sort verfolgen: halbieren, dann zwei sortierte Teile mischen. Die Arbeit steckt im Zusammensetzen.
3. Quicksort verfolgen: nach einem Pivot zerlegen, dann die Teile sortieren. Die Arbeit steckt im Teilen.
4. Erklären, wie Pivot-Wahl und Eingabe die Tiefe und die Zahl der Vergleiche bestimmen, samt schlechtestem Fall n(n − 1)/2.
5. Gezählte Vergleiche mit Selection Sort und Insertion Sort vergleichen und n · log₂ n von n² unterscheiden.
6. Stabilität und zusätzlichen Speicher als weitere Kriterien nennen.

## Vereinbarungen

- Index ab 0. Mitte = (lo + hi) // 2, bei ungerader Anzahl ist die linke Hälfte um eins größer.
- Merge Sort nimmt bei gleichen Werten den linken (`<=`) und ist darum stabil.
- Quicksort zerlegt nach Lomuto: Der gewählte Pivot kommt zuerst ans Ende, kleinere Werte wandern nach vorn. Werte gleich dem Pivot bleiben rechts. Diese Fassung ist nicht stabil.
- Pivot-Regeln: letztes, erstes, mittleres, zufälliges Element, Median aus drei. „Zufällig“ ist mit fester Startzahl wiederholbar.
- Gezählt werden Vergleiche von zwei Werten (`f[i] <= f[k]`, `f[i] < pivot`), beim Median aus drei auch dessen Vergleiche. Schleifen- und Indexvergleiche zählen nicht. Keine Zeiten.
- Tiefe = Zahl der Ebenen im Baum der Teile; leere Teile zählen nicht mit.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Beim Halbieren wird schon sortiert.“ | „Merge Sort“: Auf dem Weg nach unten ändert sich keine Reihenfolge, sortiert wird erst beim Mischen. |
| „Quicksort ist immer der schnellste.“ | „Pivot“: Sortierte Eingabe und letztes Element als Pivot ergeben n(n − 1)/2 Vergleiche. |
| „Der Pivot ist die Mitte der Liste“ (oder der Mittelwert). | „Quicksort“: Jedes Element kann Pivot sein; seine Endposition ergibt sich erst beim Zerlegen. |
| „Nach dem Zerlegen sind beide Teile sortiert.“ | „Selbst machen: Zerlegen“ und „Quicksort“: Nur der Pivot steht fest, die Teile sind noch ungeordnet. |
| „Einfache Verfahren sind immer schlechter.“ | „Vergleich“ mit sortierter Eingabe: Insertion Sort braucht nur n − 1 Vergleiche. |

## Ansichten (`mode`)

- `merge` – **Merge Sort:** Baum der Teile, Mischen mit zwei Zeigern, Code-Zeile.
- `quick` – **Quicksort:** Baum der Teile, Zerlegen mit Bereichen, Code-Zeile, fünf Pivot-Regeln.
- `pivot` – **Pivot und schlechtester Fall:** Form des Baums für 15 bis 127 Werte, alle Regeln im Vergleich.
- `vergleich` – **Vergleich mit einfachen Verfahren:** Wettlauf und Kurven bis n = 4096.
- `hand` – **Selbst machen:** mischen oder zerlegen, Karte für Karte.
- `ueben` – **Üben:** 10 Aufgabenarten auf zwei Niveaus, davon eine zum Reparieren von Quicksort.

## Prüfwerte

- Merge Sort, 8 Elemente: höchstens 17, mindestens 12 Vergleiche. Zwei Teile mit a und b Elementen mischen: höchstens a + b − 1, mindestens min(a, b).
- Quicksort, letztes Element als Pivot, 8 sortierte Elemente: 28 Vergleiche, 8 Ebenen. Lauter gleiche Werte: ebenfalls 28.
- Bester Fall bei 7 und 15 Elementen (Pivot immer in der Mitte): 10 und 34 Vergleiche.

## Verwendete Kern-Bausteine

Vorhanden: Code-Feld, Lehrsprache (Reparatur-Aufgabe und Gegenprobe in den Tests). Nichts Neues im Kern.

## Modellgrenzen, die genannt werden

- Echte Bibliotheken mischen mehrere Verfahren und schalten bei kleinen Teilen auf Insertion Sort um.
- Vergleiche sind nicht die ganze Arbeit: Kopieren und Speicherzugriffe kosten auch.
- Gemessene Zeiten hängen vom Gerät ab; darum zählt die Simulation Schritte.

## Bilder

Runde 39 in `docs/BILDER-WUNSCHLISTE.md`.
