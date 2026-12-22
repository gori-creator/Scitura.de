# Rekursion (rekursion) – Schwerpunkt

Klassenstufen: 10–13 · Länder: BY Inf12 1; BW BF6, LF6; BE/BB 3.10; HB Q2, Q8; HH S1, S3.1; HE Q1.3; MV Q2.2; NI 12–13 LF1.1; NW Q2; RP LF4; SL H2; SH AD1, AD2; SN GK2, LK2; TH Q4.3 (aus `docs/INFORMATIK-PLAN.md`) · Thema: `rekursion`

## Lernziele

1. Eine rekursive Funktion lesen: Abbruchbedingung (Basisfall) und verkleinerten Aufruf (Rekursionsschritt) benennen.
2. Den Ablauf mit dem Aufrufstapel verfolgen: Hinweg (Aufrufe öffnen), Rückweg (Werte zurückgeben).
3. Aufrufe als Baum darstellen, doppelte Arbeit erkennen und mit Merken (Memoization) vermeiden.
4. Tower of Hanoi mit „kleinerer Turm, große Scheibe, kleinerer Turm“ lösen und die Zahl der Züge 2ⁿ − 1 begründen.
5. Rekursive Grafiken lesen und die Zahl der Strecken je Tiefe berechnen.
6. Rekursion und Iteration vergleichen: gleiches Ergebnis, verschiedener Speicherbedarf und Aufwand.

## Vereinbarungen

- Alle Programme stehen in der Lehrsprache und werden von ihrem Interpreter ausgeführt. Die Darstellung zeigt genau diesen Ablauf.
- Der Aufrufstapel wächst nach oben, der neueste Aufruf liegt oben. Das Hauptprogramm zählt nicht als Aufruf.
- Höchstens 50 Aufrufe dürfen gleichzeitig offen sein; danach steht dort „angehalten“, nie „läuft endlos“. Echtes Python hält normalerweise bei etwa 1000 an.
- Fibonacci: fib(0) = 0, fib(1) = 1, Abbruchbedingung n < 2.
- Tower of Hanoi: von Stab A nach Stab C, Scheibe 1 ist die kleinste, Abbruchbedingung n == 1.
- Tiefe einer Grafik = wie oft das Muster eingesetzt wird; Tiefe 0 ist die Grundfigur (beim Baum: nichts).

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Beim Aufruf springt das Programm an den Anfang wie in einer Schleife.“ | „Aufrufstapel“: Jeder Aufruf ist ein neuer Kasten mit eigenem n, die alten warten. |
| „Nach dem rekursiven Aufruf passiert nichts mehr.“ | „Ausgabe davor und danach“: Die Zeilen nach dem Aufruf laufen auf dem Rückweg, in umgekehrter Reihenfolge. |
| „Die Abbruchbedingung ist nur Vorsicht, es geht auch ohne.“ | Umschalter „ohne Abbruchbedingung“: Der Stapel füllt sich, bis angehalten wird. |
| „Kurzer Code ist schneller Code.“ | „Aufrufbaum“: fib(7) braucht 41 Aufrufe, mit Merken 13. |
| „Rekursion ist immer schlechter als eine Schleife“ (oder immer besser). | „Vergleich“ und „Tower of Hanoi“: Es kommt auf die Aufgabe an. |

## Ansichten (`mode`)

- `stapel` – **Aufrufstapel:** sieben Programme Schritt für Schritt, mit einbaubaren Fehlern.
- `baum` – **Aufrufbaum:** Fibonacci, Wege im Gitter, Kette; doppelte Aufrufe, Merken.
- `hanoi` – **Tower of Hanoi:** Lösung mit offenen Aufrufen, oder selbst spielen mit Tipp.
- `grafik` – **Grafik:** Baum, Koch-Kurve, Schneeflocke, Sierpinski-Dreieck; Farben nach Tiefe oder Teil.
- `vergleich` – **Rekursion und Schleife:** beide Programme nebeneinander, Speicher über der Zeit.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus, davon eine zum Reparieren einer Funktion.

## Prüfwerte

- factorial(4): 4 Aufrufe, höchstens 4 gleichzeitig, Ergebnis 24. gcd(48, 18) = 6 mit 4 Aufrufen.
- fib(5): 15 Aufrufe, mit Merken 9; fib(7): 41 und 13. Wege im 3 × 3-Gitter: 20.
- Tower of Hanoi mit 3 Scheiben: 7 Züge, mit 7 Scheiben: 127.
- Koch-Kurve: 4ᵗ Strecken, Länge (4/3)ᵗ; Baum: 2ᵗ − 1 Äste; Sierpinski: 3ᵗ Dreiecke.

## Verwendete Kern-Bausteine

Neu: `src/sim-core/info/calls/` (Aufrufe eines Programms als Schritte, Stapel und Baum; auch für Merge Sort, Quicksort und Bäume gedacht). Vorhanden: Lehrsprache, Code-Feld.

## Modellgrenzen, die genannt werden

- Echte Rechner haben viel Platz auf dem Stapel, aber nicht unbegrenzt.
- Manche Sprachen verwandeln einfache Rekursion beim Übersetzen in eine Schleife; Python tut das nicht.
- Fraktale in der Mathematik haben unendlich viele Stufen, ein Bild immer nur endlich viele.

## Bilder

Drei Fotos aus anderen Simulationen übernommen (Matroschka, Tellerstapel, Treppe), 12 neue und das Titelbild bestellt: Runde 38 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
