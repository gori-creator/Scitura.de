# 3D-Modellierung aus Grundkörpern (3d-modellierung) – normal

Klassenstufen: 7–10 (Eintrag 7–12, weil ein Land das Thema in Klasse 12 nennt) · Länder: HH W4, W5; SN 10.W, LK12 (aus `docs/INFORMATIK-PLAN.md`) · Voraussetzung: Koordinaten mit positiven und negativen Zahlen.

## Lernziele

1. Einen Gegenstand in Grundkörper zerlegen und mit Vereinigen, Abziehen und Schneiden nachbauen.
2. Körper über Lage (x, y, z) und Maße (Breite, Tiefe, Höhe) genau platzieren.
3. Erklären, warum die Reihenfolge der Schritte das Ergebnis verändert.
4. Ein rundes Modell als Netz aus Dreiecken beschreiben: mehr Dreiecke, kleinerer Fehler, größere Datei.
5. Schichten für den 3D-Druck deuten: Schichthöhe, Treppenstufen, Überhang, Stützen, Material und Zeit.

## Vereinbarungen

- Alle Maße in Millimetern. x zeigt nach rechts, y nach hinten, z nach oben. x und y nennen die Mitte, z die Unterkante des Körpers. Das Druckbett liegt bei z = 0.
- Grundkörper: Quader, Zylinder (stehend), Kugel. Ungleiche Maße machen aus dem Kreis eine Ellipse.
- Die Schritte werden der Reihe nach ausgeführt: `+` vereinigt, `−` zieht ab, `∩` behält nur den gemeinsamen Teil. Der erste Körper wird immer hinzugefügt.
- Höchstens acht Körper. Rauminhalt und Fläche entstehen aus einem feinen Raster von Strahlen (Fehler unter 1 %).
- Netz: Zylinder mit n Seiten hat `4n − 4` Dreiecke, Kugel mit n Längsteilen und m = n/2 Ringen `2n(m − 1)`. Datei im üblichen binären Format: 84 Byte Kopf und 50 Byte je Dreieck.
- Druck: Schichten = Höhe : Schichthöhe, aufgerundet. Überhang ab 45° braucht Stützen. Zeit aus Raumbedarf, 0,4 mm Bahnbreite und 50 mm je Sekunde (angenommene Werte).

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Ein Loch ist ein eigenes Teil, das man ausschneidet. | Ein Loch entsteht, indem man einen Körper abzieht. |
| Die Reihenfolge der Schritte ist egal. | Tasse: Kommt der Henkel nach dem Aushöhlen, ragt er in die Tasse. |
| Der Computer speichert eine echte Kugel. | Netz: Die Kugel besteht aus ebenen Dreiecken und ist etwas zu klein. |
| Doppelte Maße, doppeltes Material. | Doppelte Kanten geben den achtfachen Rauminhalt. |
| Ein Drucker kann jede Form frei in die Luft drucken. | Schichten: Überhänge werden markiert und brauchen Stützen. |

## Ansichten

1. **Bauen** (`bm`, `bd`, `bs`, `bh`, `bt`): Vorlagen, Liste der Schritte, Lage und Maße ändern, Modell drehen (`va`, `vh`).
2. **Dreiecksnetz** (`nk`, `nn`, `nl`): Zahl der Teile, Fehler, Dateigröße, Loch im Netz.
3. **Schichten** (`sh`, `sn`, `sf`): Schichthöhe, Schicht für Schicht, Stützen, Material und Zeit.
4. **Üben** (`qn`, `qa`): zwölf Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Würfel 40 mm mit durchgehendem Loch 20 × 20 mm: 64 − 16 = 48 cm³.
- Zylinder mit 12 Seiten: 44 Dreiecke, 24 Ecken; Kugel mit 12 Teilen und 6 Ringen: 120 Dreiecke, 62 Ecken.
- Datei mit 120 Dreiecken: 6084 Byte.
- Höhe 40 mm bei 0,2 mm Schichthöhe: 200 Schichten.

## Grenzen

Kein Ersatz für ein CAD-Programm: keine gedrehten Körper, Abrundungen oder Skizzen. Druckzeit ist nur eine Schätzung ohne Leerfahrten, Wände und Füllmuster im Einzelnen. Haftung, Verzug und Material sind nicht berücksichtigt.

## Bilder

7 Fotos aus anderen Simulationen übernommen, 11 neue und das Titelbild bestellt: Runde 71 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
