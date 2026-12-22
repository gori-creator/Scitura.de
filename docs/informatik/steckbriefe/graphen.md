# Graphen: modellieren und durchsuchen (graphen) – Schwerpunkt

Klassenstufen: 8–13 (Klasse 8 wegen BW 8.M2, dort Modellieren und Wege) · Länder: BY Inf11 1, Inf12 1; BW 8.1, 8.M2, BF2, BF5, LF2, LF5; HB Q8; HH S3.1; HE Q1.5; NW Q1; RP LF4; SL H10; SN 9.W; TH Q4.3 (aus `docs/INFORMATIK-PLAN.md`) · Themen: `graphen`

## Lernziele

1. Eine Situation als Graph beschreiben: Knoten, Kanten, gerichtet oder ungerichtet, gewichtet oder ungewichtet.
2. Fachwörter sicher verwenden: Nachbar, Grad, Weg, Kreis, zusammenhängend, Baum.
3. Einen Graphen als Adjazenzmatrix und als Adjazenzliste speichern und beide lesen; den Speicherbedarf vergleichen.
4. Breitensuche mit einer Schlange ausführen und begründen, warum sie Wege mit den wenigsten Kanten findet.
5. Tiefensuche mit einem Stapel ausführen und das Zurückgehen (Backtracking) erklären.
6. Einen minimalen Spannbaum mit Kruskal und mit Prim bestimmen; beide als Greedy-Verfahren einordnen.
7. Eulerwege mit den Knotengraden beurteilen und von Hamiltonwegen unterscheiden.

## Vereinbarungen

- Kommen mehrere Nachbarn infrage, geht es **alphabetisch**. So ist jede Lösung eindeutig.
- **Suche:** Vorn in der Schlange (Breitensuche) oder oben auf dem Stapel (Tiefensuche) steht der Knoten, der gerade dran ist. Hat er noch einen unentdeckten Nachbarn, wird dieser entdeckt und angehängt. Sonst wird der Knoten entfernt. Beide Verfahren benutzen dasselbe Programm; nur das Ende der Liste wechselt.
- Der Stapel der Tiefensuche enthält damit immer den Weg vom Start bis zum aktuellen Knoten.
- Adjazenzmatrix: Zeile = Start, Spalte = Ziel. Ungewichtet steht 1 für eine Kante und 0 für keine; gewichtet steht das Gewicht, ein Strich heißt keine Kante.
- Beim Spannbaum sind alle Gewichte verschieden. Dann gibt es genau einen minimalen Spannbaum, und Kruskal und Prim finden denselben. Prim startet bei A.
- Eulerweg: jede Kante genau einmal. Hamiltonweg: jeder Knoten genau einmal. Start und Ende dürfen verschieden sein; sind sie gleich, heißt der Weg Kreis.
- Mehrfache Kanten gibt es nur beim Brückenproblem.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Die Zeichnung ist der Graph.“ | „Matrix und Liste“: Derselbe Graph steht vollständig in der Tabelle, ganz ohne Zeichnung. |
| „Jede Beziehung gilt in beide Richtungen.“ | „Modellieren“, Beispiel „folgt“: Ein Pfeil gibt nur einen Eintrag in der Matrix, eine Freundschaft zwei. |
| „Die Tiefensuche findet auch den kürzesten Weg.“ | „Durchsuchen“: Im Netz findet sie nach H einen Weg mit 6 Kanten, die Breitensuche einen mit 3. |
| „Für den Spannbaum nimmt man einfach die billigsten Kanten.“ | „Spannbaum“: Die nächstbilligste Kante schließt manchmal einen Kreis und wird übersprungen. |
| „Prim und Kruskal liefern verschiedene Netze.“ | „Spannbaum“: Andere Reihenfolge, derselbe Baum. |
| „Wenn ich keinen Weg finde, gibt es bestimmt doch einen.“ | „Euler und Hamilton“: Beim Brückenproblem beweisen vier ungerade Grade, dass es nicht geht. |

## Ansichten (`mode`)

- `modell` – **Modellieren:** Freundschaften, „folgt“ oder Straßen als Graph; Kanten antippen, Matrix und Liste ändern sich mit.
- `matrix` – **Matrix und Liste:** zu einem Graphen die Matrix ausfüllen oder aus der Matrix den Graphen zeichnen.
- `suche` – **Durchsuchen:** Breitensuche mit Schlange oder Tiefensuche mit Stapel, Knoten für Knoten selbst entscheiden.
- `spannbaum` – **Spannbaum:** mit Kruskal oder Prim Kante für Kante wählen.
- `wege` – **Euler und Hamilton:** Haus vom Nikolaus, sieben Brücken und Windrad; Weg antippen oder begründen, dass es nicht geht.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Netz (13 Kanten) ab A: Breitensuche A B C D E F G H; Tiefensuche A B D C F G E H. Weg nach H: 3 Kanten bzw. 6 Kanten.
- Summe aller Grade = 2 · Zahl der Kanten (ungerichtet).
- Haus vom Nikolaus: Grade 3, 3, 4, 4, 2; von einer der beiden unteren Ecken aus gibt es 44 Lösungen.
- Sieben Brücken: Grade 5, 3, 3, 3; kein Eulerweg, aber ein Hamiltonweg.
- Windrad mit drei Flügeln: alle Grade gerade, Eulerkreis; kein Hamiltonweg.

## Verwendete Kern-Bausteine

Lehrsprache (Programme laufen im Test im Interpreter), Code-Feld, `fill`.

## Modellgrenzen, die genannt werden

- Kürzeste Wege mit Gewichten sind nicht Thema; das zeigt `dijkstra`.
- Echte soziale Netze oder Straßennetze haben Millionen Knoten; dort ist die Matrix viel zu groß.
- Für Hamiltonwege ist kein schnelles Verfahren bekannt, das immer hilft.

## Bilder

6 Fotos aus anderen Simulationen übernommen, 12 neue und das Titelbild bestellt: Runde 49 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
