# Wie eine Suchmaschine arbeitet (suchmaschine) – normal

Klassenstufen: 7–10 (im Lehrplan-Eintrag 6–13, weil ein Land das Thema schon in 5/6 und auch in der Oberstufe nennt) · Länder: BY NT7 2.1; BE/BB 3.3; HB 4.2; MV 8.3; SN 8.2; TH 2.1.6, W7.1, W2.1, E3.1 (aus `docs/INFORMATIK-PLAN.md`) · Voraussetzung: Seiten verlinken aufeinander (`html-css`).

## Lernziele

1. Die drei Teile Crawler, Index und Rangfolge unterscheiden und ihre Aufgabe erklären.
2. Verfolgen, welche Seiten ein Crawler findet, und begründen, warum manche fehlen.
3. Einen Index lesen und Listen mit UND und ODER verbinden.
4. Punkte aus mehreren Faktoren berechnen und beschreiben, wie Gewichte die Reihenfolge ändern.
5. Trefferlisten kritisch lesen: Anzeige, Tricks, Platz 1 heißt nicht „wahr“.

## Vereinbarungen

- Zwei erfundene Webs mit je acht Seiten. Seite 8 („Fotos“, „Markt“) wird nirgends erreichbar verlinkt und wiederholt ein Wort: Sie steht für unauffindbare Seiten und für den Trick mit Wiederholungen.
- Crawler: Neue Links kommen in der Reihenfolge der Seite in die Warteschlange; bei „neueste zuerst“ nach vorn. Eine gesperrte Seite wird nicht gelesen, ihre Links bleiben unbekannt.
- Index: Titel und Text, kleingeschrieben, ohne Satzzeichen, nur genau gleiche Wörter. Eine kurze Liste von Füllwörtern wird weggelassen.
- Die Ansichten „Suche“ und „Rangfolge“ benutzen die Seiten, die der Crawler ab Seite 1 findet.
- Punkte: Vorkommen im Text × Gewicht, Treffer im Titel × 3 × Gewicht, Links zur Seite × Gewicht, Aktualität (3 bis 7 Tage, 2 bis 60, 1 bis 180, sonst 0) × Gewicht. Bei Gleichstand steht die kleinere Seitennummer vorn.
- „Links zählen“: Jede Seite verteilt ihr Gewicht in jeder Runde gleichmäßig auf ihre Links; 15 % gehen als Zufallssprung gleichmäßig an alle Seiten. Das ist der Grundgedanke des PageRank-Verfahrens.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Die Suchmaschine durchsucht bei jeder Anfrage das ganze Internet. | Suche: Es werden nur die Listen aus dem Index verglichen. |
| Suchmaschinen kennen alle Seiten. | Crawler: Seite 8 bleibt unentdeckt, eine Sperre versteckt weitere Seiten. |
| Der erste Treffer ist der beste oder stimmt immer. | Rangfolge: Andere Gewichte, andere Reihenfolge; die Trickseite steht oben. |
| Je öfter das Wort, desto besser die Seite. | Rangfolge mit Trickseite: Vier Wiederholungen ohne Inhalt gewinnen beim bloßen Zählen. |
| Alle Links zählen gleich viel. | Links zählen: Ein Link von einer gewichtigen Seite mit wenigen Links bringt mehr. |
| Oben steht immer der beste Treffer, auch bei Anzeigen. | Rangfolge mit Anzeige: Sie steht oben ohne einen einzigen Punkt. |

## Ansichten

1. **Crawler** (`cn`, `cs`, `ck`, `cb`, `cw`): Links folgen, Warteschlange oder Stapel, Sperre, unerreichbare Seiten.
2. **Index** (`in`, `ik`, `iw`, `is`): Seiten einlesen, Wort → Seiten, Füllwörter.
3. **Suche** (`sn`, `sq`, `sv`, `sp`): Listen mit UND und ODER verbinden, Treffer lesen.
4. **Rangfolge** (`rn`, `rq`, `rw`, `rt`, `rl`, `ra`, `rs`, `rd`): vier Gewichte, Trickseite, Anzeige.
5. **Links zählen** (`pn`, `pk`, `pw`, `pz`, `pa`, `pb`): Gewicht verteilen, zusätzlicher Link.
6. **Üben** (`qn`, `qa`): zwölf Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Tiere ab Seite 1: Reihenfolge 1 bis 7, Seite 8 nie. Mit Sperre auf Seite 5 fehlen auch 7 und 8. Im Web Fahrrad sind 5 und 8 unerreichbar (auf 5 verlinkt nur 8).
- „hund“ steht auf 1, 2, 3, 5 und 7; „igel“ auf 1, 4, 5 und 6. Zusammen (UND): 1 und 5.
- Rangfolge „hund“, nur Wörter: Seite 2 mit 2 Punkten; mit Trickseite Seite 8 mit 4 Punkten.
- Gewicht der Links am Anfang: 12,5 % je Seite; alle Anteile zusammen sind immer 100 %.

## Grenzen

Echte Suchmaschinen werten sehr viele Merkmale aus, die Betreiber nicht vollständig veröffentlichen. Wortformen (Hund, Hunde), Tippfehler, Ort und frühere Suchen kommen hier nicht vor.

## Bilder

17 Fotos aus anderen Simulationen übernommen, 11 neue und das Titelbild bestellt: Runde 69 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
