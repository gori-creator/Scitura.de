# Bubble Sort (bubble-sort) – Standard

Klassenstufen: 8–13 · Länder: BY Inf11 1s; BW 9.2, B9.2, BF5, LF5; HB Q2; HH S1; HE Q1.2; MV 8.2, Q2.2; NI 12–13 LF1.3; NW EF2, Q2; RP GF4, LF4; SL H3; SH AD1; SN LK2, LK3; ST 10.1.2; TH Q4.3 (aus `docs/INFORMATIK-PLAN.md`) · Thema: `sortieren`

Teil der fünf Einzel-Simulationen zum Sortieren (Plan, „Sortieren neu aufgeteilt“). Der Vergleich der Verfahren bleibt in `sortieren`.

## Lernziele

1. Bubble Sort selbst ausführen: Nachbarn vergleichen, bei falscher Reihenfolge tauschen.
2. Das Programm Zeile für Zeile verfolgen und erklären, warum nach jedem Durchlauf hinten ein Wert feststeht.
3. Den Weg einzelner Werte beschreiben: Große Werte kommen schnell nach hinten, kleine rücken je Durchlauf höchstens einen Platz nach vorn.
4. Vergleiche mit n(n − 1)/2 berechnen und erklären, was der vorzeitige Abbruch spart. Die Vertauschungen als Zahl der Fehlstände deuten.
5. Typische Fehler im Programm an ihrer Wirkung erkennen.

## Vereinbarungen

- Index ab 0. Verglichen wird streng (`f[j] > f[j + 1]`); gleiche Werte bleiben stehen, darum ist Bubble Sort stabil.
- Der Bereich schrumpft je Durchlauf um einen Platz. Zwei Varianten, immer benannt: ohne und mit vorzeitigem Abbruch (Merker `swapped`).
- Gezählt werden Vergleiche von zwei Werten und Vertauschungen. Keine Zeiten.
- Fehlstand = Paar, bei dem der größere Wert links steht.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Ein Durchlauf reicht.“ | „Durchläufe“: Nach dem ersten steht nur der größte Wert sicher richtig. |
| „Kleine Werte kommen genauso schnell nach vorn wie große nach hinten.“ | „Durchläufe“: Die 1 ganz rechts rückt je Durchlauf nur einen Platz vor. |
| „Bei sortierten Daten ist Bubble Sort immer sofort fertig.“ | „Aufwand“: Ohne Abbruch bleiben es n(n − 1)/2 Vergleiche; auch mit Abbruch braucht es einen Durchlauf zum Prüfen. |
| „Zum Tauschen genügen zwei einfache Zuweisungen.“ | „Fehler finden“: Ein Wert geht verloren, der andere steht doppelt da. |
| „`>` oder `>=` ist egal.“ | „Fehler finden“: Mit `>=` tauschen gleiche Werte die Plätze. |

## Ansichten (`mode`)

- `selbst` – **Selbst tauschen:** für jedes Nachbarpaar entscheiden, mit Rückmeldung.
- `schritt` – **Schritt für Schritt:** Balken oder Karten, Programmzeile, Variablen, Zähler; eigene Zahlen.
- `lauf` – **Durchläufe:** die Liste nach jedem Durchlauf, Weg eines gewählten Werts.
- `aufwand` – **Aufwand und Abbruch:** jeder Vergleich als Punkt in der Treppe, gesparte Vergleiche, Kurve über n.
- `fehler` – **Fehler finden:** sechs typische Fehler, erst vorhersagen, dann ausführen.
- `ueben` – **Üben:** 10 Aufgabenarten auf zwei Niveaus, eine davon zum Reparieren.

## Prüfwerte

- [5, 4, 3, 2, 1]: 10 Vergleiche, 10 Vertauschungen. [1, 2, 3, 4, 5]: ohne Abbruch 10, mit Abbruch 4 Vergleiche.
- [4, 2, 5, 1, 3]: nach dem 1. Durchlauf [2, 4, 1, 3, 5]; insgesamt 6 Vertauschungen (6 Fehlstände).
- Mit Abbruch: Zahl der Durchläufe = größte Zahl von Plätzen, die ein Wert nach vorn muss, plus 1 (höchstens n − 1).

## Verwendete Kern-Bausteine

Neu im Kern: `src/sim-core/info/sort` mit allen fünf Verfahren (Schritte, Zähler, Programmzeile) und der Zeichnung der Reihung. `sortieren` liest dieselben Funktionen. Dazu Code-Feld und Lehrsprache (Reparatur-Aufgabe, Gegenprobe in den Tests).

## Modellgrenzen, die genannt werden

- In echten Programmen benutzt man für große Datenmengen schnellere Verfahren.
- Gezählte Schritte sind keine Zeit; die hängt vom Gerät ab.

## Bilder

4 Fotos aus anderen Simulationen übernommen, 8 neue und das Titelbild bestellt: Runde 39 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
