# Selection Sort (selection-sort) – Standard

Klassenstufen: 8–13 · Länder: BY Inf11 1s; BW 9.2, B9.2, BF5, LF5; HB Q2; HH S1; HE Q1.2; MV 8.2, Q2.2; NI 12–13 LF1.3; NW EF2, Q2; RP GF4, LF4; SL H3; SH AD1; SN LK2, LK3; ST 10.1.2; TH Q4.3 (aus `docs/INFORMATIK-PLAN.md`) · Thema: `sortieren`

Teil der fünf Einzel-Simulationen zum Sortieren (Plan, „Sortieren neu aufgeteilt“). Der Vergleich der Verfahren bleibt in `sortieren`.

## Lernziele

1. Das Minimum eines Bereichs selbst suchen, so wie ein Programm es tut: immer nur zwei Werte vergleichen und sich den Platz des kleinsten merken.
2. Das Programm Zeile für Zeile verfolgen und die Rolle von `i`, `j` und `m` erklären.
3. Begründen, warum die Zahl der Vergleiche immer n(n − 1)/2 ist und die Zahl der Vertauschungen höchstens n − 1.
4. An einem Beispiel zeigen, dass Selection Sort nicht stabil ist, und erklären, warum Schieben statt Tauschen das ändert.
5. Typische Fehler im Programm an ihrer Wirkung erkennen.

## Vereinbarungen

- Index ab 0. Verglichen wird streng (`f[j] < f[m]`): Bei gleichen Werten bleibt das erste Minimum.
- Getauscht wird nur, wenn das Minimum nicht schon vorn steht (`m != i`).
- Gezählt werden Vergleiche von zwei Werten und Vertauschungen. Keine Zeiten.
- Vorn stehen nach Durchlauf i die i kleinsten Werte endgültig.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Das Minimum sieht man doch sofort.“ | „Minimum suchen“: Die Karten liegen verdeckt, sichtbar sind nur zwei Werte. Man muss jeden Platz ansehen. |
| „Bei sortierten Daten geht es schneller.“ | „Vergleiche und Tausche“: Die Zahl der Vergleiche ist für jede Eingabe gleich. |
| „Bei jedem neuen Minimum wird getauscht.“ | „Schritt für Schritt“: Erst wird nur `m` geändert, getauscht wird höchstens einmal am Ende des Durchlaufs. |
| „Gleiche Werte behalten immer ihre Reihenfolge.“ | „Stabilität“: Ein weiter Tausch wirft einen Wert über seinen Zwilling. |
| „`<` oder `<=` ist egal.“ | „Fehler finden“: Mit `<=` tauschen gleiche Werte ohne Grund. |

## Ansichten (`mode`)

- `selbst` – **Minimum selbst suchen:** verdeckte Karten, für jeden Vergleich „neues Minimum“ oder „Minimum bleibt“, am Ende tauschen oder nicht.
- `schritt` – **Schritt für Schritt:** Balken oder Karten, Programmzeile, Variablen, Zähler; eigene Zahlen.
- `wenig` – **Vergleiche und Tausche:** jeder Vergleich als Feld, je Durchlauf höchstens ein Tausch, Kurven über n.
- `stabil` – **Stabilität:** erst vorhersagen, dann die Liste nach jedem Durchlauf mit dem Weg gleicher Werte; Tauschen oder Schieben.
- `fehler` – **Fehler finden:** sechs typische Fehler, erst vorhersagen, dann ausführen.
- `ueben` – **Üben:** 10 Aufgabenarten auf zwei Niveaus, eine davon zum Reparieren.

## Prüfwerte

- n = 5: immer 10 Vergleiche. [1, 2, 3, 4, 5]: 0 Vertauschungen. [5, 4, 3, 2, 1]: 2 Vertauschungen. [2, 3, 4, 5, 1]: 4 Vertauschungen.
- [4, 2, 5, 1, 3]: nach dem 1. Durchlauf [1, 2, 5, 4, 3]; insgesamt 2 Vertauschungen.
- [2a, 2b, 1] wird zu [1, 2b, 2a]: nicht stabil. [5a, 8, 5b, 2, 9] wird zu [2, 5b, 5a, 8, 9].

## Verwendete Kern-Bausteine

`src/sim-core/info/sort` (Schritte, Zähler, Programmzeile, Zeichnung der Reihung), Code-Feld und Lehrsprache (Reparatur-Aufgabe, Gegenprobe in den Tests).

## Modellgrenzen, die genannt werden

- In echten Programmen benutzt man für große Datenmengen schnellere Verfahren.
- Gezählte Schritte sind keine Zeit. Wenige Vertauschungen lohnen sich nur, wenn das Bewegen teuer ist.

## Bilder

4 Fotos aus anderen Simulationen übernommen, 8 neue und das Titelbild bestellt: Runde 40 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
