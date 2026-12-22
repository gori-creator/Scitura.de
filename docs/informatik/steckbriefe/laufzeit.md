# Laufzeit und O-Notation (laufzeit) – Schwerpunkt

Klassenstufen: 10–13 · Länder: BY Inf13 3; BW BF5, LF5; HB Q2; HH S3.1; HE Q1.2, Q3.5; MV Q2.2; NI S3.2, 12–13 LF1.1; NW Q2; RP GF4, LF4, LF5; SL 10.2.1, H5; SH AD1; SN GK2, LK3; TH Q4.1 (aus `docs/INFORMATIK-PLAN.md`) · Themen: `komplexitaet`, `optimierung`

## Lernziele

1. Zählen, wie oft eine Programmzeile ausgeführt wird, und die Zahl als Formel in n angeben.
2. Mit dem Verdopplungstest erkennen, wie eine Laufzeit wächst (1, log n, n, n · log n, n², 2ⁿ).
3. Gezählte Schritte von gemessener Zeit unterscheiden und erklären, warum Messwerte schwanken.
4. Abschätzen, welche Eingaben ein Rechner in einer Sekunde, einem Tag oder einem Jahr schafft, und was ein schnellerer Rechner bringt.
5. Besten, mittleren und schlechtesten Fall an Beispielen bestimmen.
6. O-Notation als obere Schranke begründen: C und n₀ angeben, das am schnellsten wachsende Glied erkennen.
7. Lösung **finden** und Lösung **prüfen** unterscheiden; P und NP einordnen.

## Vereinbarungen

- Gezählt wird, wie oft die **markierte Zeile** ausgeführt wird. Andere Zeilen zählen nicht. Das steht in der Ansicht.
- log n ist der Logarithmus zur Basis 2. Halbieren heißt Ganzzahldivision `k // 2`.
- „f ist O(g)“ heißt: Es gibt C > 0 und n₀, sodass f(n) ≤ C · g(n) für **alle** n ≥ n₀ gilt.
- Die Rechenleistung (Standard 10⁹ einfache Schritte je Sekunde) ist eine einstellbare Annahme.
- Gemessene Zeiten entstehen nur auf Knopfdruck, stehen nie in Links, Tests oder Bildtests.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „O(n²) heißt genau n² Schritte.“ | „O-Notation“: 3 · n² + 5 · n + 10 liegt über n², aber unter 4 · n². |
| „Zwei Schleifen im Programm heißt O(n²).“ | „Schritte zählen“: Zwei Schleifen hintereinander brauchen 2 · n Schritte, bei doppeltem n doppelt so viele. |
| „Ein schnellerer Rechner löst jedes Problem.“ | „In einer Sekunde“: Ein 1000-mal so schneller Rechner schafft bei 2ⁿ nur etwa 10 Werte mehr. |
| „Das Verfahren mit der kleineren Ordnung ist immer schneller.“ | „Wachstum vergleichen“: 100 · n ist bis n = 100 nicht besser als n². |
| „O(…) ist der schlechteste Fall.“ | „Drei Fälle“: Jeder Fall hat seine eigene Schrittzahl und seine eigene Schranke. |
| „NP heißt ‚nicht polynomiell‘.“ | „Finden und prüfen“: NP heißt, dass man eine Lösung schnell prüfen kann. Ob man sie auch schnell findet, ist offen. |

## Ansichten (`mode`)

- `zaehlen` – **Schritte zählen:** acht kleine Programme, markierte Zeile, Punktbild der Ausführungen; erst den Verdopplungstest vorhersagen.
- `messen` – **Zeit messen:** dieselbe Rechnung auf dem eigenen Gerät stoppen, mehrere Messungen vergleichen.
- `wachstum` – **Wachstum vergleichen:** sechs Kurven, zwei davon mit Faktor im Duell, Schnittstelle, lineare und logarithmische Achse.
- `sekunde` – **In einer Sekunde:** größtes n in gegebener Zeit und Dauer bei gegebenem n; schnellerer Rechner.
- `faelle` – **Drei Fälle:** Verteilung der Vergleiche über alle Eingaben für vier Verfahren.
- `schranke` – **O-Notation:** f(n) unter C · g(n) bringen, n₀ finden.
- `pnp` – **Finden und prüfen:** Kisten für eine Waage auswählen; alle Möglichkeiten durchprobieren; P und NP.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- n = 8: Formel 1, Schleife 8, zwei Schleifen 16, Schleife in Schleife 64, Paare 28, Halbieren 3, n-mal Halbieren 24, alle Auswahlen 256.
- 10⁹ Schritte je Sekunde, 1 s: n² bis 31 622, 2ⁿ bis 29, n · log n bis 39 620 077.
- Insertion Sort mit 5 Werten: mindestens 4, höchstens 10 Vergleiche; Linear Search mit 8 Werten: 1, im Mittel 4,5, höchstens 8.
- 3 · n² + 5 · n + 10 ≤ 4 · n² gilt ab n₀ = 7.

## Verwendete Kern-Bausteine

Lehrsprache (Interpreter als Gegenprobe jeder Schrittzahl), Code-Feld, `sort` (Quicksort- und Insertion-Sort-Zähler).

## Modellgrenzen, die genannt werden

- Ein „Schritt“ dauert auf echten Rechnern nicht immer gleich lang (Zwischenspeicher, Übersetzer, andere Programme).
- Speicherbedarf wird nur erwähnt.
- P und NP werden an einem Beispiel eingeführt, nicht formal über Turingmaschinen.

## Bilder

11 Fotos aus anderen Simulationen übernommen, 7 neue und das Titelbild bestellt: Runde 45 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
