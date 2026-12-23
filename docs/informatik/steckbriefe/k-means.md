# Gruppen finden mit k-Means (k-means) – Standard

Klassenstufen: 9–13 · Länder: BY Inf13 4; HH M5; NW WP4, EF3, Q4; SH AD2; SN 9.2, LK10 (aus `docs/INFORMATIK-PLAN.md`) · Thema: `unueberwachtes-lernen` · Niveau: Sek I (Grundniveau) und Oberstufe (erhöhtes Niveau)

## Lernziele

1. Unüberwachtes Lernen vom Lernen mit Beschriftungen unterscheiden.
2. Das Verfahren ausführen: Zentren setzen, zuordnen, Mittelpunkte berechnen, wiederholen bis zum Ende.
3. Die Fehlersumme (Summe der quadrierten Abstände) berechnen und begründen, warum sie nie steigt.
4. Den Einfluss von Startzentren und k untersuchen (örtliches Minimum, Ellenbogen).
5. Grenzen erkennen und die Farbreduktion eines Bildes als Anwendung beschreiben.

## Vereinbarungen

- Abstand euklidisch; verglichen wird das Quadrat.
- Gleich weit entfernte Zentren: Der Punkt bleibt in seiner Gruppe, sonst gewinnt die kleinere Nummer.
- Leere Gruppe: Ihr Zentrum bleibt stehen (andere Programme setzen es neu; das steht im Lernmaterial).
- Ende: Beim Zuordnen wechselt kein Punkt.
- Startzentren: k verschiedene Datenpunkte, beliebige Orte oder selbst gesetzt. Startnummern sind reproduzierbar.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „k-Means erkennt, was die Gruppen bedeuten.“ | „Irrtümer“ 1: gleiche Einteilung, andere Nummern bei anderem Start. |
| „Das Ergebnis ist immer dasselbe.“ | „Startwerte“ und Irrtum 2: verschiedene Fehlersummen. |
| „Mehr Gruppen sind immer besser.“ | „Wahl von k“ und Irrtum 3: k = Punktzahl gibt 0, fasst aber nichts zusammen. |
| „k-Means und k-nächste Nachbarn sind dasselbe.“ | Irrtum 4: ohne gegen mit Beschriftung. |
| „Startzentren müssen Datenpunkte sein.“ | „Startzentren: an beliebigen Orten“ und Irrtum 5. |
| „Gefundene Gruppen gibt es auch.“ | „Grenzen: Reiner Zufall“ und Irrtum 6. |

## Algorithmus (Lloyd-Verfahren)

```
centres = start_centres(k)
repeat:
    for p in points: label[p] = nearest centre
    if no label changed: stop
    for c in centres: if group not empty: c = mean of its points
```

Gezählt wird nichts außer Runden; angezeigt wird die Fehlersumme je Schritt.

„Wahl von k“: bestes Ergebnis aus zehn Starts an Datenpunkten und einem Start aus dem Ergebnis für k − 1 plus dem am weitesten entfernten Punkt. Dadurch steigt die Kurve nie.

## Ansichten (mode)

Schritt für Schritt · Startwerte · Wahl von k · Grenzen · Bildfarben · Irrtümer · Üben.

## Interaktion

Tippen auf die Karte setzt das gewählte Zentrum (Tastatur: Textfeld „Eigene Zentren“), Schrittknöpfe und Abspielen, Regler für k, Gruppe, Start, Farbenzahl; Reiter und Säulen per Tastatur erreichbar.

## Aufgaben (12 Arten)

Grundniveau: nächstes Zentrum, Abstandsquadrat, Mittelwert, Punkte zählen, Reihenfolge, Grundbegriffe. Erhöht: neues Zentrum nach Zuordnung, Fehlersumme, Ellenbogen, Speicherbedarf, Startvergleich, Grenzen.

## Prüfwerte (von Hand)

- Punkte (1|1), (2|1), (8|8), (9|8), Zentren (1|1), (2|1): Ende mit Zentren (1,5|1) und (8,5|8), Fehlersumme 1.
- Bild 24 × 18 = 432 Pixel: vorher 10 368 Bit; mit k = 4: 864 + 96 = 960 Bit.

## Kern-Bausteine

`defineSimulation`, `Surface`, `TapTarget`, `seededRandom`, `roundRect`, `drawCard`, `count` aus `sim-core/info`. Kein neuer Kern-Code.

## Modellgrenzen

Nur zwei Merkmale (bei Farben drei); kein k-Means++; kein Silhouettenwert; Speicherrechnung ohne Dateikopf und Kompression.

## Datenschutz und Daten

Alle Punkte und Pixelbilder sind erfunden und werden im Code erzeugt. Personen werden nicht in Gruppen eingeteilt.

## Bilder

Wiederverwendet und neu (Runde 125), Liste in `docs/BILDER-WUNSCHLISTE.md` und `docs/BILDER.md`. Karten, Zentren, Kurven, Pixelbilder und Paletten sind immer gezeichnet.
