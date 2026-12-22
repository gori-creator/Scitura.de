# Quicksort (quicksort) – Standard

Klassenstufen: 11–13 · Länder: BY Inf13 3; BW BF5, BF6, LF5; HE Q1.2; MV Q2.2; NI 12–13 LF1.1; NW Q2; RP LF4; SL H3; SH AD2; SN LK2; TH Q4.3 (aus `docs/INFORMATIK-PLAN.md`) · Themen: `sortieren-effizient`, `komplexitaet`

Teil der fünf Einzel-Simulationen zum Sortieren (Plan, „Sortieren neu aufgeteilt“). Der Vergleich der Verfahren bleibt in `sortieren`.

## Lernziele

1. Eine Liste von Hand um einen Pivot aufteilen und begründen, warum der Pivot danach endgültig richtig liegt.
2. Das Aufteilen an Ort und Stelle im Programm verfolgen: Zeiger `i`, Grenze `k`, Tauschen.
3. Den Baum der Aufrufe lesen und erklären, wovon seine Tiefe abhängt.
4. Günstigen und ungünstigsten Fall unterscheiden (etwa n · log₂ n gegen n · (n − 1) / 2) und Regeln für die Pivot-Wahl vergleichen.
5. Typische Fehler im Programm an ihrer Wirkung erkennen; Stabilität und Speicher als Kriterien nennen.

## Vereinbarungen

- Index ab 0. Grundfassung: Pivot ist der letzte Wert des Teils. Andere Regeln tauschen ihren Pivot zuerst nach hinten.
- Nach vorn kommen nur Werte, die **kleiner** als der Pivot sind (`<`). Gleiche Werte bleiben im hinteren Bereich.
- Gezählt werden Vergleiche von zwei Werten. „Median aus drei“ braucht für die Wahl des Pivots zusätzliche Vergleiche; sie zählen mit.
- Aufrufe sind in der Reihenfolge nummeriert, in der sie beginnen. Aufrufe für leere Teile (`lo > hi`) enden sofort und werden nicht gezählt.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Nach dem Aufteilen ist die Liste sortiert.“ | „Selbst aufteilen“: Nur der Pivot liegt fest, beide Seiten sind noch ungeordnet. |
| „Der Pivot ist immer der mittlere Wert.“ | „Selbst aufteilen“ und „Baum der Aufrufe“: Er ist der letzte Wert des Teils und kann am Rand landen. |
| „Eine sortierte Liste ist der leichteste Fall.“ | „Pivot-Wahl“: Mit dem letzten Wert als Pivot ist es der schlechteste Fall. |
| „Quicksort ist immer schneller als alle anderen.“ | „Pivot-Wahl“ mit vielen gleichen Werten: Jede Regel braucht dann viele Vergleiche. |
| „Gleiche Werte behalten ihre Reihenfolge.“ | „Schritt für Schritt“ mit gleichen Werten: Das Tauschen über weite Strecken vertauscht Zwillinge. |

## Ansichten (`mode`)

- `selbst` – **Selbst aufteilen:** jede Karte mit dem Pivot vergleichen, einmal oder für die ganze Liste.
- `schritt` – **Schritt für Schritt:** Baum der Teile, Bereiche, Zeiger, Programmzeile; eigene Zahlen, fünf Pivot-Regeln.
- `baum` – **Baum der Aufrufe:** jeden Aufruf wählen: Pivot, linker und rechter Teil, wartende Aufrufe; ausgeglichen oder entartet.
- `pivot` – **Pivot-Wahl:** Form des Baums für 15 bis 127 Werte, alle fünf Regeln im Vergleich, bester und schlechtester Fall.
- `fehler` – **Fehler finden:** sechs typische Fehler, erst vorhersagen, dann ausführen.
- `ueben` – **Üben:** 10 Aufgabenarten auf zwei Niveaus, eine davon zum Reparieren.

## Prüfwerte

- Aufteilen eines Teils mit m Werten: m − 1 Vergleiche.
- 7 Werte: mindestens 10, höchstens 21 Vergleiche; 15 Werte: mindestens 34, höchstens 105 (ohne „Median aus drei“: Dort zählt die Wahl mit, bei lauter gleichen Werten sind es 36 und 144).
- Sortierte Liste, Pivot letzter Wert: n · (n − 1) / 2 Vergleiche und n Ebenen.

## Verwendete Kern-Bausteine

`src/sim-core/info/sort` (Schritte, Pivot-Regeln, Programm, Form des Baums), Code-Feld und Lehrsprache (Reparatur-Aufgabe, Gegenprobe in den Tests).

## Modellgrenzen, die genannt werden

- Es gibt mehrere Arten aufzuteilen (Lomuto, Hoare, drei Bereiche). Gezeigt wird die mit einer Grenze `k` (Lomuto).
- Bibliotheken schalten bei kurzen Teilen auf Insertion Sort um und behandeln gleiche Werte gesondert.

## Bilder

5 Fotos aus anderen Simulationen übernommen, 6 neue und das Titelbild bestellt: Runde 43 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
