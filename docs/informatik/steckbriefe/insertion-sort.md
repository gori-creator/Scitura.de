# Insertion Sort (insertion-sort) – Standard

Klassenstufen: 8–13 · Länder: BY Inf11 1s; BW 9.2, B9.2, BF5, LF5; HB Q2; HH S1; HE Q1.2; MV 8.2, Q2.2; NI 12–13 LF1.3; NW EF2, Q2; RP GF4, LF4; SL H3; SH AD1; SN LK2, LK3; ST 10.1.2; TH Q4.3 (aus `docs/INFORMATIK-PLAN.md`) · Thema: `sortieren`

Teil der fünf Einzel-Simulationen zum Sortieren (Plan, „Sortieren neu aufgeteilt“). Der Vergleich der Verfahren bleibt in `sortieren`.

## Lernziele

1. Karten einzeln in eine schon sortierte Hand einsortieren und dabei sagen, was ein Programm vergleicht und verschiebt.
2. Das Programm Zeile für Zeile verfolgen: `x` herausnehmen, größere Werte nach rechts schieben, `x` in die Lücke legen.
3. Erklären, warum fast sortierte Daten sehr wenig Arbeit machen: Die Zahl der Verschiebungen ist die Zahl der Fehlstände.
4. Günstigsten und ungünstigsten Fall angeben: n − 1 Vergleiche bei sortierten Werten, n(n − 1)/2 bei umgekehrten.
5. Typische Fehler im Programm an ihrer Wirkung erkennen.

## Vereinbarungen

- Index ab 0. Verschoben wird streng (`f[j] > x`): Ein gleicher Wert bleibt links stehen, das Verfahren ist stabil.
- Gezählt werden Vergleiche von zwei Werten und Verschiebungen. Die Prüfung `j >= 0` zählt nicht, ebenso nicht das Herausnehmen und Ablegen von `x`.
- Ein Einfügen mit s Verschiebungen braucht s + 1 Vergleiche; landet `x` ganz vorn, nur s.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Der sortierte Teil links steht schon endgültig.“ | „Selbst einsortieren“ und „Schritt für Schritt“: Auch der letzte Wert kann noch ganz nach vorn kommen. |
| „Der neue Wert wird mit der Lücke getauscht.“ | „Schritt für Schritt“: `x` liegt daneben, die anderen rücken einzeln weiter, abgelegt wird einmal. |
| „Sortieren kostet immer gleich viel.“ | „Fast sortierte Daten“: Mit wenig Unordnung sinken Vergleiche und Verschiebungen stark. |
| „Die Prüfung `j >= 0` ist überflüssig.“ | „Fehler finden“: Gehört ein Wert ganz nach vorn, läuft `j` ohne sie ins Negative (−1 ist wie in Python der letzte Platz). Die Liste wird durcheinandergebracht, meist folgt eine Fehlermeldung. |
| „`>` oder `>=` ist egal.“ | „Fehler finden“: Mit `>=` überholt ein Wert seinen Zwilling. |

## Ansichten (`mode`)

- `selbst` – **Karten selbst einsortieren:** für jede neue Karte die Lücke antippen; danach steht da, was das Programm dafür getan hätte.
- `schritt` – **Schritt für Schritt:** Balken oder Karten, Programmzeile, Variablen, Zähler; eigene Zahlen.
- `fast` – **Fast sortierte Daten:** Unordnung einstellen, Weg jedes Werts, Vergleiche gegen Zahl der Fehlstände.
- `aufwand` – **Aufwand:** jeder Vergleich als Feld einer Treppe, Kurven für sortierte, zufällige und umgekehrte Werte.
- `fehler` – **Fehler finden:** sechs typische Fehler, erst vorhersagen, dann ausführen.
- `ueben` – **Üben:** 10 Aufgabenarten auf zwei Niveaus, eine davon zum Reparieren.

## Prüfwerte

- [1, 2, 3, 4, 5]: 4 Vergleiche, 0 Verschiebungen. [5, 4, 3, 2, 1]: 10 Vergleiche, 10 Verschiebungen.
- [4, 2, 5, 1, 3]: nach und nach [2, 4, 5, 1, 3], [2, 4, 5, 1, 3], [1, 2, 4, 5, 3], [1, 2, 3, 4, 5]; 8 Vergleiche, 6 Verschiebungen.
- [2a, 1, 2b] bleibt stabil: [1, 2a, 2b].

## Verwendete Kern-Bausteine

`src/sim-core/info/sort` (Schritte, Zähler, Programmzeile, Zeichnung der Reihung), Code-Feld und Lehrsprache (Reparatur-Aufgabe, Gegenprobe in den Tests).

## Modellgrenzen, die genannt werden

- In echten Programmen benutzt man für große Datenmengen schnellere Verfahren; Insertion Sort steckt dort oft als Helfer für kurze Abschnitte.
- Gezählte Schritte sind keine Zeit.

## Bilder

5 Fotos aus anderen Simulationen übernommen, 7 neue und das Titelbild bestellt: Runde 41 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
