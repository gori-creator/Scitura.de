# Steckbrief: Funktionen mit zwei Veränderlichen (`funktionen-zwei-variablen`)

Mathematik, Klasse 12–13. Ausbau der kleinen Fassung (Zweig `mathe/funktionen-zwei-variablen`) auf das Niveau der Informatik-Simulationen.

## Ansichten

1. Fläche im Raum: neun Funktionen, drehbar, Punkt P.
2. Höhenlinien: Landkarte neben der Fläche, Höhenschnitt, Abstand der Linien und Steilheit.
3. Schnittkurven und partielle Ableitungen.
4. Gradient und Richtungsableitung.
5. Tangentialebene und lineare Näherung.
6. Hochpunkt, Tiefpunkt, Sattelpunkt (Kriterium mit der Hesse-Matrix, Randextrema).
7. Extremum mit Nebenbedingung (Lagrange nur als Ausblick in Worten).
8. Anwendungen: Wanderkarte, Zylindervolumen, Rechteck mit festem Umfang, Ausgleichsgerade.
9. Üben: zwölf Aufgabenarten auf zwei Niveaus.

## Fehlvorstellungen, die sichtbar widerlegt werden

- „Der Gradient liegt auf der Fläche und zeigt zum Gipfel.“ Er liegt in der x-y-Ebene und zeigt nur in die Richtung des steilsten Anstiegs am Punkt.
- „Sind beide partiellen Ableitungen null, liegt ein Extremum vor.“ Sattelpunkt und Affensattel.
- „Bei D = 0 gibt es kein Extremum.“ x⁴ + y⁴ hat einen Tiefpunkt, der Affensattel nicht.
- „Tiefpunkt in x- und in y-Richtung heißt Tiefpunkt.“ Gegenbeispiel mit gemischtem Glied.
- „Dicht liegende Höhenlinien bedeuten große Höhe.“ Sie bedeuten große Steigung.
- „Das Maximum unter einer Nebenbedingung liegt dort, wo der Gradient null ist.“

## Prüfwerte

- ½(x² − y²) in (2 | 1): Wert 1,5; Ableitungen 2 und −1; Gradientenbetrag √5.
- x³/3 − x + y³/3 − y: Tiefpunkt (1 | 1), Hochpunkt (−1 | −1), zwei Sattelpunkte.
- x · y mit x + y = 2: Maximum 1 bei (1 | 1).
- Ausgleichsgerade zu (1 | 1,5), (2 | 2), (3 | 3,5), (4 | 3,5), (5 | 5): y = 0,85x + 0,55, Fehlerquadratsumme 0,475.

## Lehrplanbezug

Nur der Wahlbereich im Leistungskurs in Sachsen nennt das Thema ausdrücklich. In den anderen Ländern ist es als Ausnahme begründet (`tests/curriculum.test.ts`), bitte am Lehrplan prüfen.
