# Kürzeste Wege mit Dijkstra (dijkstra) – Schwerpunkt

Klassenstufen: 9–13 (Klasse 9 wegen BW 9.1) · Länder: BY Inf11 1, Inf11 1s; BW 9.1, BF5, LF5; HH S3.1; SL 10.2.1, H10; SH AD1; SN LK2 (aus `docs/INFORMATIK-PLAN.md`) · Themen: `kuerzeste-wege`, `graphen` · Baut auf `graphen` (Nr. 24) auf.

## Lernziele

1. Den Unterschied zwischen „wenigste Kanten“ und „kleinste Summe der Gewichte“ erklären.
2. Den Dijkstra-Algorithmus mit einer Tabelle (Abstand, Vorgänger, fertig) von Hand ausführen.
3. Begründen, warum der offene Knoten mit dem kleinsten Abstand fertig ist.
4. Den kürzesten Weg über die Vorgänger rückwärts ablesen.
5. Gewichte passend zur Frage wählen: Kilometer, Minuten, Kosten.
6. Die Rolle der Prioritätsliste beschreiben und den Aufwand einordnen.
7. Zeigen, dass negative Kanten zu falschen Ergebnissen führen können, und warum ein Zuschlag auf alle Kanten nicht hilft.

## Vereinbarungen

- Start ist A mit Abstand 0, alle anderen Abstände sind zu Beginn ∞ (im Programm: 999).
- Ein Schritt ist entweder „Knoten auswählen“ (kleinster Abstand unter den offenen) oder „Nachbarn prüfen“ (alphabetisch). Eingetragen wird nur, wenn die neue Summe **kleiner** ist.
- Fertige Knoten werden nicht mehr geprüft.
- In den Netzen für die Tabelle sind alle Abstände verschieden; dann ist jede Auswahl eindeutig.
- Navigation: Autobahn 120 km/h, Landstraße 60 km/h, Stadt 30 km/h; ein Stau vervierfacht die Fahrzeit. Erfundene Orte.
- Gelände: Schritte nach oben, unten, links, rechts. Gezahlt wird beim Betreten: Weg 1, Wiese 3, Sumpf 6. A* rechnet zur bisherigen Summe die Felder bis zum Ziel dazu (ohne Hindernisse gezählt).

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Der Weg mit den wenigsten Kanten ist der kürzeste.“ | „Navigation“: 3 Kanten sind 32 km, 4 Kanten nur 29 km. |
| „Der kürzeste Weg ist auch der schnellste.“ | „Navigation“: 47 km Autobahn dauern 28 Minuten, 29 km Landstraße 32 Minuten. |
| „Der erste gefundene Abstand gilt.“ | „Tabelle“: Einträge werden mindestens dreimal verbessert, bevor der Knoten fertig ist. |
| „Man geht immer über die kürzeste nächste Kante weiter.“ | „Tabelle“: Gewählt wird der kleinste Abstand vom Start, auch weit weg vom letzten Knoten. |
| „Negative Kanten machen immer alles falsch.“ / „Dijkstra klappt immer.“ | „Grenzen“: Mit −2 stimmt das Ergebnis noch, mit −3 nicht mehr. |
| „Addiert man auf jede Kante dieselbe Zahl, bleibt der kürzeste Weg gleich.“ | „Grenzen“: Wege mit mehr Kanten werden stärker verteuert. |

## Ansichten (`mode`)

- `tabelle` – **Tabelle:** Knoten auswählen, Nachbarn prüfen, eintragen oder lassen.
- `weg` – **Weg ablesen:** vom Ziel über die Vorgänger zurück zum Start.
- `navi` – **Navigation:** eigenen Weg suchen, dann vergleichen; Kilometer, Minuten oder Kanten; Staus.
- `gelaende` – **Gelände:** Breitensuche, Dijkstra und A* auf Feldern mit verschiedenen Kosten.
- `grenzen` – **Grenzen:** negative Kanten und der Trick mit dem Zuschlag.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Netz 1 ab A: Abstände A 0, B 9, C 4, D 5, E 15, F 6, G 16, H 18; fertig in der Reihenfolge A, C, D, F, B, E, G, H; Weg A–C–D–G–H; 21 Schritte.
- Navigation A nach H: 29 km über A–B–D–G–H; 28 min über A–C–F–G–H; mit Stau auf C–F 32 min über A–B–D–G–H; 3 Kanten über A–D–G–H.
- Gelände „Sumpf“: Breitensuche 36 Felder, Kosten 26; Dijkstra 35 Felder, Kosten 11; A* 20 Felder, Kosten 11. „Mauer“: 38, 38 und 19 Felder, immer Kosten 11. „Ebene“: 36, 36 und 8 Felder, immer Kosten 7.
- Negative Kante C → B: ab −3 falsch (gefunden 5, richtig 4).

## Verwendete Kern-Bausteine

Lehrsprache (Programme laufen im Test im Interpreter), Code-Feld, `fill`.

## Modellgrenzen, die genannt werden

- Echte Navigationssysteme rechnen mit Millionen Kreuzungen und nutzen Abkürzungen wie A* und vorbereitete Daten.
- Dijkstra findet kürzeste Wege von einem Start; für negative Kanten gibt es andere Verfahren (Bellman-Ford).
- Fahrzeiten hängen von Verkehr, Ampeln und Wetter ab; hier sind sie fest.

## Bilder

5 Fotos aus anderen Simulationen übernommen, 10 neue und das Titelbild bestellt: Runde 50 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
