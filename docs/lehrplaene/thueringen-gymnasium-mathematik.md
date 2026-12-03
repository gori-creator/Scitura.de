# Thüringen · Gymnasium · Mathematik – Lehrplan-Aufbereitung mit Simulationszuordnung

Aufbereitung des Thüringer Lehrplans Mathematik (Gymnasium) für die Länderansicht der Seite: Gliederung nach Klassenstufen und Lernbereichen, Kurzbeschreibungen in eigenen Worten, Zuordnung der fertigen Simulationen. Verbindlich ist der Originaltext.

## Quellen

| Teil | Datei (Titel) | Ausgabe/Stand | Herausgeber | verwendet für |
|---|---|---|---|---|
| Sek. I und Oberstufe | „Lehrplan für das Gymnasium – Mathematik“ (Dateiname `LP_Mathematik_GY_Erprobung_2026.pdf`, 57 Seiten) | 2026; Inkraftsetzung 2026/27 für Klassenstufen 5/6, 7 und 11/12, 2027/28 für 8, 2028/29 für 9, 2029/30 für 10 | Thüringer Ministerium für Bildung, Wissenschaft und Kultur | alle Klassenstufen (Kap. 2 und 4) |
| Übergang | „Lehrplan für den Erwerb der allgemeinen Hochschulreife – Mathematik“ (`LP_Mathematik_GY_2018.pdf`) | 2018; Inkraftsetzung 2019/20 | Thüringer Ministerium für Bildung, Jugend und Sport | nur für die Übergangshinweise (Klassenstufen, die 2026/27 noch nach diesem Plan lernen) |

- Seitenangaben beziehen sich auf die gedruckten Seitenzahlen des Lehrplans 2026.
- `sourceUrl`: Der Lehrplan enthält keinen Link zu seiner eigenen Datei. Eingetragen ist deshalb die Startseite des Thüringer Schulportals (`https://www.schulportal-thueringen.de/`).
- Der Dateiname enthält „Erprobung“, das Dokument selbst nennt nur „Inkraftsetzung“. Nach Vorgabe der Projektleitung wird die Fassung 2026 als gültig behandelt.
- Die Lehrplan-Dateien liegen nicht im Repository.

# Teil A – Überblick

| Merkmal | Angabe |
|---|---|
| Bundesland | Thüringen |
| Schulart | Gymnasium |
| Fach | Mathematik |
| Name des Lehrplans | Lehrplan für das Gymnasium – Mathematik |
| Jahr/Stand | 2026 (Dateiname „…_Erprobung_2026“, das Dokument selbst spricht von Inkraftsetzung) |
| gültig für | Klassenstufen 5–10 und Qualifikationsphase 11/12; schrittweise Inkraftsetzung 2026/27 bis 2029/30 |
| G8/G9 | G8 (Abitur nach Klasse 12) |
| Niveaus/Wahl | Qualifikationsphase mit grundlegendem (gA) und erhöhtem Anforderungsniveau (eA); Klasse 10 mit Lernbereich mit Wahlcharakter (2.4.7) |
| Struktur | Klassenstufen 5/6, 7/8, 9, 10 → Lernbereiche 2.x.y (Klasse 10: Wahlbereiche 2.4.7.1–2.4.7.5); Qualifikationsphase → Lernbereiche 4.1–4.3 |

| Jahrgangsstufe (Lehrplan) | JSON-Jahrgang | Lernbereiche | Unterbereiche | Unterbereiche mit Simulation | zugeordnete Simulationen |
|---|---|---|---|---|---|
| Klassenstufen 5/6 | 5, 6 | 8 | – | 8 von 8 (Blätter) | 29 |
| Klassenstufen 7/8 | 7, 8 | 14 | – | 14 von 14 (Blätter) | 25 |
| Klassenstufe 9 | 9 | 5 | – | 5 von 5 (Blätter) | 13 |
| Klassenstufe 10 | 10 | 7 | 5 | 8 von 11 (Blätter) | 16 |
| Qualifikationsphase (Klassenstufen 11/12) | 11, 12 | 3 | – | 3 von 3 (Blätter) | 27 |

Insgesamt verwendet: **92 von 105** fertigen Mathematik-Simulationen.

Nicht zugeordnet (13, stehen mit Grund in `NOT_IN_CURRICULUM` in `tests/curriculum.test.ts`):

- `ungleichungen`: Ungleichungen nur in der Lernausgangslage (Grundschule) genannt, kein eigenes Ziel im Lehrplan.
- `cavalieri`: Prinzip von Cavalieri nicht im Lehrplan.
- `polstellen-asymptoten`: Gebrochenrationale Funktionen nicht im Lehrplan (Asymptoten nur bei Potenzfunktionen in Klasse 10).
- `newton-verfahren`: Newton-Verfahren nicht im Lehrplan.
- `signifikanztest`: Hypothesentests nicht im Lehrplan (nur Prognose- und Konfidenzintervalle auf eA).
- `richtungsfeld`: Differenzialgleichungen und Richtungsfelder nicht im Lehrplan.
- `taylor-polynome`: nicht im Lehrplan (Hochschule).
- `fourier-reihen`: nicht im Lehrplan (Hochschule).
- `komplexe-zahlen`: Komplexe Zahlen nicht im Lehrplan.
- `kegelschnitte`: Kegelschnitte und Ortslinien von Ellipse/Parabel/Hyperbel nicht im Lehrplan.
- `kugeln`: Kugeln nur als Körper in Klasse 7/8; Kugelgleichung nicht im Lehrplan.
- `uebergangsmatrizen`: Übergangsmatrizen und Markov-Ketten nicht im Lehrplan.
- `matrix-abbildungen`: Matrizen nur im Wahlbereich 2.4.7.3 (Gleichungssysteme, Determinanten), keine Abbildungsmatrizen.

Erweiterte Klassenstufen (in `src/curriculum/mathematik.ts`):

| Simulation | bisher | neu | Lernbereich | Fundstelle |
|---|---|---|---|---|
| `thales` | 7–7 | 6–7 | 2.1.6 Dreiecke und Kreise (Klassenstufen 5/6) | „Lehrplan für das Gymnasium – Mathematik“ (2026), S. 21: „den Satz des Thales erkunden und anwenden“ |
| `ziegenproblem` | 10–12 | 9–12 | 2.3.4 Verknüpfte Ereignisse und bedingte Wahrscheinlichkeiten (Klassenstufe 9) | „Lehrplan für das Gymnasium – Mathematik“ (2026), S. 36 |

# Teil B – Lehrplan im Detail

## Klassenstufen 5/6

*EN: Grades 5/6*

Jahrgangsstufe(n) im JSON: 5, 6 (Quelle: „Lehrplan für das Gymnasium – Mathematik“ (2026), Kap. 2.1, S. 15–23)

> Klassenstufen 5/6 (Doppelklassenstufe): Der Lehrplan beschreibt die Ziele am Ende von Klasse 6; die Lernbereiche stehen deshalb bei 5 und 6 gleich. Der Lehrplan 2026 gilt für 5/6 ab dem Schuljahr 2026/27.

### 2.1.1 Lernbereich Daten erfassen und darstellen

*EN: Collecting and presenting data* · S. 15

- Kurz (DE): Daten selbst erheben, in Listen und Tabellen ordnen und in Säulen-, Balken- oder Streifendiagrammen darstellen und lesen.
- Kurz (EN): Collecting data, organising it in lists and tables, and presenting and reading it in column, bar or strip charts.
- Simulationen: `diagramme`

### 2.1.2 Lernbereich Natürliche Zahlen

*EN: Natural numbers* · S. 16

- Kurz (DE): Große Zahlen bis zur Billion lesen, ordnen, runden und mit Zehnerpotenzen schreiben; Teiler, Vielfache, Primzahlen und Potenzen; einfache Terme und Gleichungen.
- Kurz (EN): Reading, ordering and rounding large numbers up to a trillion and writing them with powers of ten; divisors, multiples, primes and powers; simple terms and equations.
- Simulationen: `stellenwerte` (nur Jgst. 5), `zehnerpotenzen`, `primfaktoren`, `termbaum`

### 2.1.3 Lernbereich Größen

*EN: Quantities* · S. 17

- Kurz (DE): Mit Längen, Flächen, Massen, Zeit und Volumen rechnen, Einheiten umwandeln und Maßstäbe auf Karten anwenden.
- Kurz (EN): Calculating with lengths, areas, masses, time and volume, converting units and using scales on maps.
- Simulationen: `einheiten`, `massstab`

### 2.1.4 Lernbereich Ebene Figuren und Körper

*EN: Plane figures and solids* · S. 18

- Kurz (DE): Vierecke unterscheiden, Umfang und Flächeninhalt von Rechtecken, Verschiebung, Achsen- und Punktspiegelung, Koordinatensystem in allen vier Quadranten; Körper, Netze, Oberfläche und Volumen von Würfel und Quader.
- Kurz (EN): Telling quadrilaterals apart, perimeter and area of rectangles, translations, line and point reflections, the coordinate system in all four quadrants; solids, nets, surface area and volume of cubes and cuboids.
- Simulationen: `vierecke`, `umfang-flaeche` (nur Jgst. 5), `spiegelung`, `koordinaten-lage`, `koerpernetze`, `quader-volumen`

### 2.1.5 Lernbereich Gebrochene Zahlen

*EN: Fractions* · S. 20

- Kurz (DE): Brüche als Anteile verstehen, erweitern, kürzen und vergleichen, mit Brüchen und Dezimalbrüchen in allen Grundrechenarten rechnen; endliche und periodische Dezimalbrüche, Prozentangaben.
- Kurz (EN): Understanding fractions as parts, expanding, simplifying and comparing them, calculating with fractions and decimals in all four operations; terminating and repeating decimals, percentages.
- Simulationen: `bruchteile`, `brueche-vergleichen`, `brueche-rechnen` (nur Jgst. 6), `dezimalbrueche` (nur Jgst. 6), `prozentstreifen` (nur Jgst. 6)

### 2.1.6 Lernbereich Dreiecke und Kreise

*EN: Triangles and circles* · S. 21

- Kurz (DE): Winkel messen und zeichnen, Dreiecke einteilen und zeichnen, Winkelsätze an Geradenkreuzungen und im Dreieck, Dreiecksungleichung, Mittelsenkrechte und Winkelhalbierende; Kreis, Tangente, Sekante, Sehne und Satz des Thales.
- Kurz (EN): Measuring and drawing angles, classifying and drawing triangles, angle theorems at intersecting lines and in triangles, the triangle inequality, perpendicular and angle bisectors; circles, tangents, secants, chords and Thales’ theorem.
- Simulationen: `winkel-messen` (nur Jgst. 5), `winkel-geradenkreuzung`, `winkelsumme` (nur Jgst. 6), `mittelsenkrechte` (nur Jgst. 6), `besondere-linien` (nur Jgst. 6), `dreieckskonstruktion` (nur Jgst. 6), `thales` (nur Jgst. 6)
- Unsicher: `dreieckskonstruktion`: Der Lehrplan nennt „Dreiecke zeichnen“ und die Dreiecksungleichung, aber keine Kongruenzsätze. Entwurf, bitte am Lehrplan prüfen.

### 2.1.7 Lernbereich Statistische Kenngrößen und mit Zufall experimentieren

*EN: Statistical measures and experimenting with chance* · S. 22

- Kurz (DE): Minimum, Maximum, Spannweite, Median, Quartile, Modalwert und Mittelwert bestimmen, Daten im Boxplot vergleichen; relative Häufigkeiten und ein- oder zweistufige Zufallsversuche, im Baumdiagramm noch ohne Wahrscheinlichkeiten.
- Kurz (EN): Finding minimum, maximum, range, median, quartiles, mode and mean, comparing data in box plots; relative frequencies and one- or two-stage random experiments, shown in tree diagrams without probabilities yet.
- Simulationen: `boxplot` (nur Jgst. 6), `gesetz-grosse-zahlen` (nur Jgst. 6), `zaehlprinzip`

### 2.1.8 Lernbereich Zuordnungen

*EN: Correspondences* · S. 23

- Kurz (DE): Proportionale Zuordnungen in Tabelle, Graph und Text erkennen und mit dem Dreisatz rechnen.
- Kurz (EN): Recognising proportional relationships in tables, graphs and text and solving them with the rule of three.
- Simulationen: `proportional`

## Klassenstufen 7/8

*EN: Grades 7/8*

Jahrgangsstufe(n) im JSON: 7, 8 (Quelle: „Lehrplan für das Gymnasium – Mathematik“ (2026), Kap. 2.2, S. 24–33)

> Klassenstufen 7/8 (Doppelklassenstufe): Der Lehrplan beschreibt die Ziele am Ende von Klasse 8; die Lernbereiche stehen bei 7 und 8 gleich. Übergang: Klasse 7 lernt ab 2026/27 nach dem Lehrplan 2026, Klasse 8 erst ab 2027/28. Im Schuljahr 2026/27 gilt für Klasse 8 noch der Lehrplan Mathematik 2018.

### 2.2.1 Lernbereich Zuordnungen

*EN: Correspondences* · S. 24

- Kurz (DE): Umgekehrt proportionale Zuordnungen darstellen, an der Produktgleichheit erkennen und mit dem Dreisatz rechnen.
- Kurz (EN): Representing inversely proportional relationships, recognising them by their constant product and solving them with the rule of three.
- Simulationen: `proportional`, `hyperbel`

### 2.2.2 Lernbereich Rationale Zahlen

*EN: Rational numbers* · S. 24

- Kurz (DE): Negative Zahlen auf der Zahlengeraden und im Koordinatensystem, Rechnen mit Vorzeichen in allen Grundrechenarten.
- Kurz (EN): Negative numbers on the number line and in the coordinate system, calculating with signs in all four operations.
- Simulationen: `zahlengerade` (nur Jgst. 7), `vorzeichenregeln`, `koordinaten-lage`

### 2.2.3 Lernbereich Terme und Gleichungen

*EN: Terms and equations* · S. 25

- Kurz (DE): Variable, Term und Gleichung unterscheiden, Terme aufstellen, deuten und äquivalent umformen, Gleichungen lösen.
- Kurz (EN): Distinguishing variables, terms and equations, setting up, interpreting and rearranging terms equivalently, solving equations.
- Simulationen: `termbaum` (nur Jgst. 7), `waagemodell` (nur Jgst. 7)

### 2.2.4 Lernbereich Prozentrechnung

*EN: Percentages* · S. 26

- Kurz (DE): Grundwert, Prozentsatz und Prozentwert berechnen, Anteile in Kreis- und Streifendiagrammen ablesen und darstellen; Zinsrechnung.
- Kurz (EN): Calculating base value, percentage rate and percentage, reading and drawing proportions in pie and strip charts; simple interest.
- Simulationen: `prozentstreifen` (nur Jgst. 7), `diagramme`

### 2.2.5 Lernbereich Flächeninhalt von Drei- und Vierecken

*EN: Area of triangles and quadrilaterals* · S. 27

- Kurz (DE): Flächeninhalt und Umfang von Dreiecken, Parallelogrammen, Trapezen und anderen Vierecken durch Zerlegen und Ergänzen bestimmen.
- Kurz (EN): Finding the area and perimeter of triangles, parallelograms, trapezia and other quadrilaterals by cutting up and completing shapes.
- Simulationen: `flaechen-zerlegen`

### 2.2.6 Lernbereich Zufall und Wahrscheinlichkeit

*EN: Chance and probability* · S. 28

- Kurz (DE): Wahrscheinlichkeiten nach Laplace berechnen, als Schätzwert relativer Häufigkeiten deuten und durch Simulationen schätzen.
- Kurz (EN): Calculating Laplace probabilities, interpreting them as estimates of relative frequencies and estimating them by simulation.
- Simulationen: `gesetz-grosse-zahlen`, `monte-carlo-pi` (nur Jgst. 8)

### 2.2.7 Lernbereich Prismen

*EN: Prisms* · S. 28

- Kurz (DE): Gerade Prismen erkennen, Netze und Schrägbilder zeichnen, Oberflächeninhalt und Volumen berechnen.
- Kurz (EN): Recognising right prisms, drawing nets and oblique views, calculating surface area and volume.
- Simulationen: `prisma-zylinder`, `koerpernetze`

### 2.2.8 Lernbereich Lineare Gleichungen und binomische Formeln

*EN: Linear equations and binomial formulas* · S. 29

- Kurz (DE): Summen multiplizieren, binomische Formeln geometrisch begründen und anwenden, Gleichungen auf lineare zurückführen und lösen.
- Kurz (EN): Multiplying sums, justifying binomial formulas geometrically and using them, reducing equations to linear ones and solving them.
- Simulationen: `binomische-formeln`, `waagemodell` (nur Jgst. 7)

### 2.2.9 Lernbereich Reelle Zahlen

*EN: Real numbers* · S. 30

- Kurz (DE): Quadrat- und Kubikwurzeln bestimmen und die Erweiterung zu den reellen Zahlen durch irrationale Zahlen begründen.
- Kurz (EN): Finding square and cube roots and explaining the extension to the real numbers through irrational numbers.
- Simulationen: `quadratwurzel`

### 2.2.10 Lernbereich Kreise

*EN: Circles* · S. 30

- Kurz (DE): Die Kreiszahl π deuten sowie Umfang und Flächeninhalt von Kreisen und Kreisteilen berechnen.
- Kurz (EN): Interpreting the number π and calculating the circumference and area of circles and parts of circles.
- Simulationen: `kreiszahl-pi`

### 2.2.11 Lernbereich Lineare Funktionen

*EN: Linear functions* · S. 31

- Kurz (DE): Den Funktionsbegriff klären, lineare Funktionen in Tabelle, Graph und Gleichung darstellen, Anstieg und Achsenabschnitt deuten und die Lage zweier Geraden untersuchen.
- Kurz (EN): Clarifying the concept of a function, representing linear functions as tables, graphs and equations, interpreting slope and intercept and examining how two lines lie to each other.
- Simulationen: `funktion-zuordnung`, `lineare-funktion`, `koordinaten-lage`, `funktionsplotter` (nur Jgst. 8)

### 2.2.12 Lernbereich Satz des Pythagoras

*EN: Pythagorean theorem* · S. 31

- Kurz (DE): Den Satz des Pythagoras begründen und für Berechnungen in ebenen Figuren und Körpern nutzen.
- Kurz (EN): Justifying Pythagoras’ theorem and using it for calculations in plane figures and solids.
- Simulationen: `pythagoras`

### 2.2.13 Lernbereich Berechnen von Wahrscheinlichkeiten

*EN: Calculating probabilities* · S. 32

- Kurz (DE): Mehrstufige Zufallsversuche mit Baumdiagramm und Pfadregeln berechnen; verknüpfte Ereignisse in Mengenschreibweise und im Venn-Diagramm.
- Kurz (EN): Calculating multi-stage random experiments with tree diagrams and path rules; combined events in set notation and Venn diagrams.
- Simulationen: `baumdiagramm` (nur Jgst. 8), `vierfeldertafel` (nur Jgst. 8), `geburtstagsproblem` (nur Jgst. 8)

### 2.2.14 Lernbereich Körper

*EN: Solids* · S. 32

- Kurz (DE): Pyramiden, Zylinder, Kegel und Kugeln beschreiben, zeichnen und Oberfläche sowie Volumen berechnen.
- Kurz (EN): Describing and drawing pyramids, cylinders, cones and spheres and calculating their surface area and volume.
- Simulationen: `pyramide-kegel-kugel`, `prisma-zylinder`, `koerpernetze`

## Klassenstufe 9

*EN: Grade 9*

Jahrgangsstufe(n) im JSON: 9 (Quelle: „Lehrplan für das Gymnasium – Mathematik“ (2026), Kap. 2.3, S. 34–37)

> Übergang: Der Lehrplan 2026 gilt für Klasse 9 ab dem Schuljahr 2028/29. Bis dahin lernt Klasse 9 nach dem Lehrplan Mathematik 2018.

### 2.3.1 Lernbereich Lineare Gleichungssysteme

*EN: Systems of linear equations* · S. 34

- Kurz (DE): Systeme aus zwei linearen Gleichungen grafisch, rechnerisch und durch Probieren lösen und ihre Lösbarkeit untersuchen; größere Systeme mit dem digitalen Werkzeug.
- Kurz (EN): Solving systems of two linear equations graphically, algebraically and by trial and examining whether they can be solved; larger systems with a digital tool.
- Simulationen: `lgs-grafisch`, `gleichungen-grafisch`

### 2.3.2 Lernbereich Ähnlichkeit

*EN: Similarity* · S. 34

- Kurz (DE): Zentrische Streckung, Strahlensätze und ähnliche Figuren; wie sich Längen, Flächen und Volumen beim Vergrößern ändern.
- Kurz (EN): Enlargement from a centre, intercept theorems and similar figures; how lengths, areas and volumes change under enlargement.
- Simulationen: `strahlensaetze`, `vergroessern`

### 2.3.3 Lernbereich Quadratische Funktionen und quadratische Gleichungen

*EN: Quadratic functions and quadratic equations* · S. 35

- Kurz (DE): Parabeln in Scheitelpunkt- und allgemeiner Form untersuchen, Parameter deuten, quadratische Gleichungen lösen und Anwendungsaufgaben bearbeiten.
- Kurz (EN): Examining parabolas in vertex and general form, interpreting parameters, solving quadratic equations and working on applied problems.
- Simulationen: `quadratische-funktion`, `parabel-drei-punkte`, `extremwert-parabel`, `gleichungen-grafisch`

### 2.3.4 Lernbereich Verknüpfte Ereignisse und bedingte Wahrscheinlichkeiten

*EN: Combined events and conditional probabilities* · S. 36

- Kurz (DE): Wahrscheinlichkeiten mit Vierfeldertafel und Baumdiagramm bestimmen, zwischen beiden wechseln, bedingte Wahrscheinlichkeiten deuten und Unabhängigkeit prüfen.
- Kurz (EN): Finding probabilities with two-way tables and tree diagrams, switching between them, interpreting conditional probabilities and checking independence.
- Simulationen: `vierfeldertafel`, `baumdiagramm`, `bedingte-wahrscheinlichkeit`, `ziegenproblem`

### 2.3.5 Lernbereich Zusammengesetzte Körper

*EN: Composite solids* · S. 37

- Kurz (DE): Oberfläche und Volumen zusammengesetzter Körper durch Zerlegen in bekannte Körper berechnen.
- Kurz (EN): Calculating the surface area and volume of composite solids by splitting them into familiar solids.
- Simulationen: `prisma-zylinder`, `pyramide-kegel-kugel`

## Klassenstufe 10

*EN: Grade 10*

Jahrgangsstufe(n) im JSON: 10 (Quelle: „Lehrplan für das Gymnasium – Mathematik“ (2026), Kap. 2.4, S. 38–43)

> Übergang: Der Lehrplan 2026 gilt für Klasse 10 ab dem Schuljahr 2029/30; bis dahin gilt der Lehrplan Mathematik 2018. Die Wahlbereiche (2.4.7) folgen nach der Besonderen Leistungsfeststellung und sind laut Lehrplan kein Prüfungsstoff.

### 2.4.1 Lernbereich Potenzen und Wurzeln

*EN: Powers and roots* · S. 38

- Kurz (DE): Potenzen mit rationalen Exponenten deuten, zwischen Potenz- und Wurzelschreibweise wechseln und Terme mit den Potenzgesetzen vereinfachen.
- Kurz (EN): Interpreting powers with rational exponents, switching between power and root notation and simplifying terms with the laws of exponents.
- Simulationen: `potenzgesetze`, `quadratwurzel`

### 2.4.2 Lernbereich Potenzfunktionen

*EN: Power functions* · S. 38

- Kurz (DE): Potenz- und Wurzelfunktionen mit Parametern untersuchen, Asymptoten und Grenzwerte anschaulich beschreiben und Umkehrfunktionen bilden.
- Kurz (EN): Examining power and root functions with parameters, describing asymptotes and limits intuitively and forming inverse functions.
- Simulationen: `potenzfunktionen`, `hyperbel`, `transformationen`, `grenzverhalten`, `umkehrfunktion`

### 2.4.3 Lernbereich Trigonometrische Berechnungen an rechtwinkligen Dreiecken

*EN: Trigonometric calculations in right-angled triangles* · S. 39

- Kurz (DE): Sinus, Kosinus und Tangens als Seitenverhältnisse nutzen, um Seiten und Winkel in rechtwinkligen Dreiecken zu berechnen.
- Kurz (EN): Using sine, cosine and tangent as side ratios to calculate sides and angles in right-angled triangles.
- Simulationen: `sin-cos-tan-dreieck`

### 2.4.4 Lernbereich Trigonometrische Funktionen

*EN: Trigonometric functions* · S. 40

- Kurz (DE): Bogenmaß und Einheitskreis, Sinus- und Kosinusfunktion und der Einfluss der Parameter in y = a · sin(b · (x + d)) + e.
- Kurz (EN): Radians and the unit circle, sine and cosine functions and the effect of the parameters in y = a · sin(b · (x + d)) + e.
- Simulationen: `einheitskreis`, `sinusfunktion`, `transformationen`

### 2.4.5 Lernbereich Zufallsgrößen

*EN: Random variables* · S. 40

- Kurz (DE): Abzählprinzipien beim Ziehen mit und ohne Zurücklegen, Wahrscheinlichkeitsverteilungen in Tabelle und Histogramm, Erwartungswert.
- Kurz (EN): Counting principles for drawing with and without replacement, probability distributions in tables and histograms, expected value.
- Simulationen: `zaehlprinzip`

### 2.4.6 Lernbereich Exponentielles Wachstum und Exponentialfunktionen

*EN: Exponential growth and exponential functions* · S. 41

- Kurz (DE): Exponentialfunktionen mit Parametern untersuchen, Wachstums- und Zerfallsvorgänge beschreiben, Logarithmenschreibweise und einfache Exponentialgleichungen.
- Kurz (EN): Examining exponential functions with parameters, describing growth and decay, logarithm notation and simple exponential equations.
- Simulationen: `exponentielles-wachstum`, `logarithmus`, `wachstumsmodelle`

### 2.4.7 Lernbereich mit Wahlcharakter

*EN: Optional unit* · S. 42

- Kurz (DE): Nach der Besonderen Leistungsfeststellung wählt die Lehrkraft eines von fünf Themen oder einen eigenen Schwerpunkt; projektorientiert und ohne Prüfungsrelevanz.
- Kurz (EN): After the special achievement test the teacher chooses one of five topics or a topic of their own; project-based and not examined.
- Unterbereiche: 2.4.7.1 Wahlbereich Trigonometrische Berechnungen an Dreiecken, 2.4.7.2 Wahlbereich Lösen von Gleichungen, 2.4.7.3 Wahlbereich Gleichungssysteme und Matrizen, 2.4.7.4 Wahlbereich Darstellende Geometrie, 2.4.7.5 Wahlbereich Mathematische Aussagen und Beweise

#### 2.4.7.1 Wahlbereich Trigonometrische Berechnungen an Dreiecken

*EN: Option: trigonometric calculations in triangles* · S. 42

- Kurz (DE): Fehlende Seiten und Winkel in beliebigen Dreiecken mit Sinus- und Kosinussatz berechnen.
- Kurz (EN): Calculating missing sides and angles in any triangle with the sine and cosine rules.
- Simulationen: `sinussatz-kosinussatz`

#### 2.4.7.2 Wahlbereich Lösen von Gleichungen

*EN: Option: solving equations* · S. 42

- Kurz (DE): Gleichungen ohne digitales Werkzeug lösen, die sich auf quadratische zurückführen lassen, sowie Exponential- und goniometrische Gleichungen.
- Kurz (EN): Solving equations without a digital tool that reduce to quadratics, as well as exponential and trigonometric equations.
- Simulationen: – (Lücke, siehe Teil D)

#### 2.4.7.3 Wahlbereich Gleichungssysteme und Matrizen

*EN: Option: systems of equations and matrices* · S. 43

- Kurz (DE): Lineare Gleichungssysteme mit dem Gauß-Algorithmus lösen, Matrizen addieren, Matrix mal Vektor rechnen und Determinanten bestimmen.
- Kurz (EN): Solving systems of linear equations with Gaussian elimination, adding matrices, multiplying a matrix by a vector and finding determinants.
- Simulationen: `gauss-verfahren`

#### 2.4.7.4 Wahlbereich Darstellende Geometrie

*EN: Option: descriptive geometry* · S. 43

- Kurz (DE): Körper im Zweitafelbild, in Parallel- und Zentralprojektion und im Schrägbild darstellen.
- Kurz (EN): Drawing solids in two-view projection, parallel and central projection and in oblique view.
- Simulationen: – (Lücke, siehe Teil D)

#### 2.4.7.5 Wahlbereich Mathematische Aussagen und Beweise

*EN: Option: mathematical statements and proofs* · S. 43

- Kurz (DE): Aussagen aus Geometrie und Arithmetik prüfen und mit direktem Beweis, Widerspruchsbeweis oder vollständiger Induktion beweisen.
- Kurz (EN): Checking statements from geometry and arithmetic and proving them directly, by contradiction or by induction.
- Simulationen: – (Lücke, siehe Teil D)

## Qualifikationsphase (Klassenstufen 11/12)

*EN: Qualification phase (grades 11/12)*

Jahrgangsstufe(n) im JSON: 11, 12 (Quelle: „Lehrplan für das Gymnasium – Mathematik“ (2026), Kap. 4, S. 50–55)

> Qualifikationsphase der gymnasialen Oberstufe (Ziele am Ende von Klasse 12), wie eine Doppelklassenstufe bei 11 und 12 eingetragen. Grundlegendes (gA) und erhöhtes Anforderungsniveau (eA); Inhalte nur auf eA sind in den Kurzbeschreibungen genannt. Gilt ab 2026/27. Die Einführungsphase für Schülerinnen und Schüler mit Realschulabschluss (Kapitel 3) ist nicht abgebildet.

### 4.1 Lernbereich Analysis

*EN: Calculus* · S. 50

- Kurz (DE): Von der mittleren zur lokalen Änderungsrate, Ableitungsregeln, Kurvenuntersuchung, Tangenten und Extremwertprobleme; Stammfunktionen, Hauptsatz, Flächen und Rekonstruktion von Beständen. Auf eA zusätzlich Kettenregel, ln-Funktion, Funktionenscharen, Integralfunktion und Rotationskörper.
- Kurz (EN): From average to instantaneous rate of change, differentiation rules, curve sketching, tangents and optimisation problems; antiderivatives, the fundamental theorem, areas and reconstructing quantities. At the higher level also the chain rule, the ln function, families of functions, the integral function and solids of revolution.
- Simulationen: `sekante-tangente` (nur Jgst. 11), `ableitungsfunktion`, `ableitungsregeln`, `ganzrationale-funktionen` (nur Jgst. 11), `kurvendiskussion`, `funktionenscharen`, `extremwertprobleme`, `e-funktion`, `logarithmus`, `umkehrfunktion`, `grenzverhalten`, `stammfunktion-grafisch`, `integrationsregeln`, `ober-untersummen`, `hauptsatz`, `aenderungsrate`, `rotationskoerper`, `funktionsplotter`
- Unsicher: `ober-untersummen`: Der Lehrplan nennt das bestimmte Integral als Flächenbilanz, aber keine Ober- und Untersummen. Entwurf, bitte am Lehrplan prüfen.

### 4.2 Lernbereich Analytische Geometrie

*EN: Analytic geometry* · S. 53

- Kurz (DE): Punkte und Körper im räumlichen Koordinatensystem, Vektoren und lineare Abhängigkeit, Skalar- und Vektorprodukt, Geraden und Ebenen und ihre Lage zueinander. Auf eA zusätzlich Abstände und Geradenscharen.
- Kurz (EN): Points and solids in three-dimensional coordinates, vectors and linear dependence, dot and cross product, lines and planes and their relative positions. At the higher level also distances and families of lines.
- Simulationen: `koordinaten-3d`, `vektoren-3d`, `skalar-vektorprodukt`, `geraden-ebenen`, `lage-abstaende`

### 4.3 Lernbereich Stochastik

*EN: Probability and statistics* · S. 54

- Kurz (DE): Bernoulli-Ketten und Binomialverteilung mit Erwartungswert und Standardabweichung. Auf eA zusätzlich Sigma-Regeln, Prognose- und Konfidenzintervalle und die Normalverteilung.
- Kurz (EN): Bernoulli chains and the binomial distribution with expected value and standard deviation. At the higher level also sigma rules, prediction and confidence intervals and the normal distribution.
- Simulationen: `binomialverteilung`, `galtonbrett`, `normalverteilung` (nur Jgst. 12), `konfidenzintervall` (nur Jgst. 12)

# Teil C – JSON

Die Datei `docs/lehrplaene/thueringen-gymnasium-mathematik.json` enthält dieselben Daten wie `src/curriculum/lehrplaene/thueringen-gymnasium-mathematik.ts` (je Jahrgangsstufe die vollständigen Lernbereiche, Simulationen nur, wenn die Jahrgangsstufe in ihre Klassenstufen fällt).

# Teil D – Lücken und Vorschläge

## D.1 Lernbereiche ohne Simulation

- Klassenstufe 10: 2.4.7.2 Wahlbereich Lösen von Gleichungen; 2.4.7.4 Wahlbereich Darstellende Geometrie; 2.4.7.5 Wahlbereich Mathematische Aussagen und Beweise

## D.2 Simulationen, die fehlen könnten

- Klasse 5/6, 2.1.4: Verschiebung als eigene Abbildung (bisher nur Spiegelung).
- Klasse 10, 2.4.7.4: Darstellende Geometrie (Zweitafelbild, Projektionen).
- Klasse 10, 2.4.5: Wahrscheinlichkeitsverteilung und Erwartungswert einer Zufallsgröße mit Histogramm (bisher nur Zählprinzip; `binomialverteilung` beginnt bei Klasse 11).
- Qualifikationsphase, 4.2: lineare Abhängigkeit von Vektoren als eigene Darstellung.

## D.3 Hinweise

- Die Wahlbereiche 2.4.7.2, 2.4.7.4 und 2.4.7.5 bleiben ohne Simulation; sie sind laut Lehrplan kein Prüfungsstoff.

# Teil E – Annahmen und unsichere Stellen

- **Fassung:** Verwendet wird der Lehrplan 2026 für alle Klassenstufen (Vorgabe der Projektleitung). Der Dateiname enthält „Erprobung“, das Dokument nennt nur die Inkraftsetzung.
- **Übergang:** 2026/27 lernen die Klassenstufen 8, 9 und 10 noch nach dem Lehrplan Mathematik 2018; Klasse 8 wechselt 2027/28, Klasse 9 2028/29, Klasse 10 2029/30. Ab 2029/30 gilt der Lehrplan 2026 vollständig. Das steht in den Notizen der Klassenstufen 7/8, 9 und 10.
- **Doppelklassenstufen:** 5/6 und 7/8 stehen bei beiden Jahrgängen gleich (der Lehrplan beschreibt die Ziele am Ende von Klasse 6 bzw. 8). Simulationen stehen nur bei den Jahrgängen, die in ihre Klassenstufen fallen.
- **Oberstufe:** Die Qualifikationsphase (Kap. 4, Ziele am Ende von Klasse 12) steht wie eine Doppelklassenstufe bei 11 und 12. Kapitel 3 (Einführungsphase für Schülerinnen und Schüler mit Realschulabschluss, Klassenstufe 11S) ist nicht abgebildet, weil sie nicht zum Bildungsgang des Gymnasiums ab Klasse 5 gehört.
- **Anforderungsniveaus:** gA und eA sind nicht getrennt; Inhalte nur auf eA stehen in den Kurzbeschreibungen. Simulationen nur zu eA-Inhalten: `funktionenscharen`, `rotationskoerper`, `lage-abstaende`, `normalverteilung`, `konfidenzintervall`.
- **Wahlbereiche:** 2.4.7 ist als Lernbereich mit fünf Unterbereichen eingetragen; nur einer davon wird unterrichtet.
- **Überschriften:** wörtlich aus dem Lehrplan, einschließlich des Worts „Lernbereich“ bzw. „Wahlbereich“; die englischen Titel lassen es weg.

## Unsichere Zuordnungen (Entwurf, bitte am Lehrplan prüfen)

- Klassenstufen 5/6, 2.1.6 Lernbereich Dreiecke und Kreise: `dreieckskonstruktion`: Der Lehrplan nennt „Dreiecke zeichnen“ und die Dreiecksungleichung, aber keine Kongruenzsätze.
- Qualifikationsphase (Klassenstufen 11/12), 4.1 Lernbereich Analysis: `ober-untersummen`: Der Lehrplan nennt das bestimmte Integral als Flächenbilanz, aber keine Ober- und Untersummen.
