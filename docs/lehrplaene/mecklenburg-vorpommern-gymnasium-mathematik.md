# Mecklenburg-Vorpommern · Gymnasium · Mathematik – Lehrplan-Aufbereitung mit Simulationszuordnung

Aufbereitung der Rahmenpläne Mathematik für Mecklenburg-Vorpommern (Orientierungsstufe 5/6 und Gymnasium 7–10, jeweils 2026; Qualifikationsphase der gymnasialen Oberstufe 2019) für die Länderansicht der Seite: Gliederung nach Jahrgangsstufen und Themen, Kurzbeschreibungen in eigenen Worten, Zuordnung der fertigen Simulationen. Verbindlich ist der Originaltext.

## Quellen

| Teil | Datei (Titel) | Ausgabe/Stand | Herausgeber | verwendet für |
|---|---|---|---|---|
| Orientierungsstufe | „Rahmenplan Mathematik – schulartunabhängige Orientierungsstufe – Jahrgangsstufe 5 und 6“ (`MV_Mathe_Orientierungsstufe_5-6_2026.pdf`) | 2026, Stand Juli 2026 | Ministerium für Bildung und Kindertagesförderung M-V, Institut für Qualitätsentwicklung (IQ M-V) | Jahrgangsstufen 5 und 6 |
| Sek. I | „Rahmenplan Mathematik – Gymnasium – Jahrgangsstufe 7 bis 10“ (`MV_Mathe_Gym_7-10_2026.pdf`) | 2026, Stand Juli 2026 | Ministerium für Bildung und Kindertagesförderung M-V, IQ M-V | Jahrgangsstufen 7–10 |
| Oberstufe | „Rahmenplan für die Qualifikationsphase der gymnasialen Oberstufe – Mathematik“ (`MV_Mathe_Oberstufe_11-12_2019.pdf`) | 2019 | Ministerium für Bildung, Wissenschaft und Kultur M-V | Qualifikationsphase 11/12 (Kap. 3) |

- Nach Vorgabe der Projektleitung gelten für 5/6 und 7–10 die Fassungen 2026; die als „alt“ gekennzeichneten Dateien (Orientierungsstufe 2020, Gymnasium 7–10 2019) sind nicht verwendet. Für die Qualifikationsphase ist der Rahmenplan 2019 die neueste gelieferte Fassung.
- Seitenangaben beziehen sich auf die gedruckten Seitenzahlen der Rahmenpläne.
- `sourceUrl`: Die Rahmenpläne enthalten keinen Link zu ihrer eigenen Datei. Eingetragen ist deshalb die Startseite des Bildungsservers (`https://www.bildung-mv.de/`).
- Die Rahmenplan-Dateien liegen nicht im Repository.

# Teil A – Überblick

| Merkmal | Angabe |
|---|---|
| Bundesland | Mecklenburg-Vorpommern |
| Schulart | Gymnasium (Jahrgangsstufen 5/6: schulartunabhängige Orientierungsstufe) |
| Fach | Mathematik |
| Name des Lehrplans | Rahmenplan Mathematik – schulartunabhängige Orientierungsstufe – Jahrgangsstufe 5 und 6; Rahmenplan Mathematik – Gymnasium – Jahrgangsstufe 7 bis 10; Rahmenplan für die Qualifikationsphase der gymnasialen Oberstufe – Mathematik |
| Jahr/Stand | 5/6 und 7–10: 2026, Stand Juli 2026; Qualifikationsphase: 2019 |
| gültig für | Jahrgangsstufen 5–10 (10 = Einführungsphase) und Qualifikationsphase 11/12 |
| G8/G9 | G8 (Abitur nach Jahrgangsstufe 12) |
| Niveaus/Wahl | Qualifikationsphase mit Grundkurs und Leistungskurs („zusätzlich für den Leistungskurs“) |
| Struktur | Jahrgangsstufe → Themen mit verbindlichen Inhalten unter Zwischenüberschriften; Qualifikationsphase → Themenbereiche → Themen; keine Nummern im Rahmenplan |

| Jahrgangsstufe (Lehrplan) | JSON-Jahrgang | Lernbereiche | Unterbereiche | Unterbereiche mit Simulation | zugeordnete Simulationen |
|---|---|---|---|---|---|
| Jahrgangsstufe 5 | 5 | 5 | – | 5 von 5 (Blätter) | 11 |
| Jahrgangsstufe 6 | 6 | 4 | – | 4 von 4 (Blätter) | 16 |
| Jahrgangsstufe 7 | 7 | 6 | – | 6 von 6 (Blätter) | 17 |
| Jahrgangsstufe 8 | 8 | 5 | – | 5 von 5 (Blätter) | 15 |
| Jahrgangsstufe 9 | 9 | 6 | – | 6 von 6 (Blätter) | 16 |
| Jahrgangsstufe 10 (Einführungsphase) | 10 | 7 | – | 7 von 7 (Blätter) | 21 |
| Qualifikationsphase (Jahrgangsstufen 11/12) | 11, 12 | 4 | 9 | 9 von 9 (Blätter) | 33 |

Insgesamt verwendet: **96 von 105** fertigen Mathematik-Simulationen.

Nicht zugeordnet (9, stehen mit Grund in `NOT_IN_CURRICULUM` in `tests/curriculum.test.ts`):

- `newton-verfahren`: Näherungsverfahren für Nullstellen kommen in den Rahmenplänen nicht vor.
- `konfidenzintervall`: Konfidenzintervalle kommen nicht vor; im Leistungskurs nur Hypothesentests.
- `komplexe-zahlen`: Komplexe Zahlen kommen in den Rahmenplänen nicht vor.
- `kegelschnitte`: Kegelschnitte kommen in den Rahmenplänen nicht vor.
- `kugeln`: Kugeln in der analytischen Geometrie kommen nicht vor (Kugel nur als Körper in Jahrgangsstufe 10).
- `uebergangsmatrizen`: Übergangsmatrizen und Prozesse kommen nicht vor; Matrizen im Leistungskurs nur als Multiplikation und Abbildung.
- `richtungsfeld`: Differentialgleichungen kommen in den Rahmenplänen nicht vor.
- `taylor-polynome`: Taylorpolynome kommen in den Rahmenplänen nicht vor.
- `fourier-reihen`: Fourierreihen kommen in den Rahmenplänen nicht vor.

Erweiterte Klassenstufen (in `src/curriculum/mathematik.ts`):

| Simulation | bisher | neu | Lernbereich | Fundstelle |
|---|---|---|---|---|
| `monte-carlo-pi` | 8–10 | 7–10 | Jahrgangsstufe 7: 6 Planimetrie (Kreiszahl π, Kompetenzbeispiel „ermitteln die Kreiszahl mithilfe der Monte-Carlo-Methode“) | „Rahmenplan Mathematik – Gymnasium – Jahrgangsstufe 7 bis 10“ (2026), S. 25–26 |
| `cavalieri` | 10–11 | 8–11 | Jahrgangsstufe 8: 5 Stereometrie (Satz von Cavalieri) | „Rahmenplan Mathematik – Gymnasium – Jahrgangsstufe 7 bis 10“ (2026), S. 34 |

# Teil B – Lehrplan im Detail

## Jahrgangsstufe 5

*EN: Grade 5*

Jahrgangsstufe(n) im JSON: 5 (Quelle: „Rahmenplan Mathematik – schulartunabhängige Orientierungsstufe – Jahrgangsstufe 5 und 6“ (2026), S. 17–24)

> Jahrgangsstufe 5 der schulartunabhängigen Orientierungsstufe (Rahmenplan 2026). Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.

### 1 Natürliche Zahlen

*EN: Natural numbers* · S. 18

- Kurz (DE): Natürliche Zahlen im Stellenwertsystem darstellen und runden, schriftlich und im Kopf rechnen; Teilbarkeit, Primzahlen, ggT und kgV; Potenzen, Zehnerpotenzen und Quadratzahlen.
- Kurz (EN): Representing and rounding natural numbers in the place value system, written and mental arithmetic; divisibility, prime numbers, gcd and lcm; powers, powers of ten and square numbers.
- Simulationen: `stellenwerte`, `primfaktoren`, `zehnerpotenzen`

### 2 Terme und Gleichungen

*EN: Terms and equations* · S. 20

- Kurz (DE): Terme aufstellen und berechnen, einfache Gleichungen und Ungleichungen durch Probieren und Überlegen lösen.
- Kurz (EN): Setting up and evaluating terms, solving simple equations and inequalities by trial and reasoning.
- Simulationen: `termbaum`

### 3 Planimetrie

*EN: Plane geometry* · S. 21

- Kurz (DE): Winkel messen und zeichnen, Winkelpaare an Geradenkreuzungen und Parallelen; Rechteck und Quadrat mit Umfang und Flächeninhalt, Flächeneinheiten.
- Kurz (EN): Measuring and drawing angles, angle pairs at intersecting and parallel lines; rectangle and square with perimeter and area, units of area.
- Simulationen: `winkel-messen`, `winkel-geradenkreuzung`, `umfang-flaeche`, `einheiten`

### 4 Gebrochene Zahlen

*EN: Fractions and decimals* · S. 22

- Kurz (DE): Brüche und Dezimalzahlen darstellen, am Zahlenstrahl ordnen und vergleichen; mit Größen und Dezimalzahlen rechnen.
- Kurz (EN): Representing fractions and decimals, ordering and comparing them on the number line; calculating with quantities and decimals.
- Simulationen: `bruchteile`, `brueche-vergleichen`, `einheiten`

### 5 Statistische Erhebungen

*EN: Statistical surveys* · S. 24

- Kurz (DE): Daten mit Strichlisten und Häufigkeiten erfassen, einfache Kenngrößen bestimmen, Säulen-, Balken- und Liniendiagramme lesen und zeichnen.
- Kurz (EN): Recording data with tally charts and frequencies, finding simple statistics, reading and drawing bar, column and line charts.
- Simulationen: `diagramme`

## Jahrgangsstufe 6

*EN: Grade 6*

Jahrgangsstufe(n) im JSON: 6 (Quelle: „Rahmenplan Mathematik – schulartunabhängige Orientierungsstufe – Jahrgangsstufe 5 und 6“ (2026), S. 25–32)

> Jahrgangsstufe 6 der schulartunabhängigen Orientierungsstufe (Rahmenplan 2026). Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.

### 1 Gebrochene Zahlen

*EN: Fractions and decimals* · S. 26

- Kurz (DE): Die Menge der gebrochenen Zahlen, Rechnen mit Brüchen in allen Grundrechenarten, periodische Dezimalzahlen.
- Kurz (EN): The set of positive rational numbers, all four operations with fractions, recurring decimals.
- Simulationen: `bruchteile`, `brueche-rechnen`, `dezimalbrueche`, `brueche-vergleichen`

### 2 Planimetrie

*EN: Plane geometry* · S. 28

- Kurz (DE): Grundkonstruktionen wie Mittelsenkrechte, Winkelhalbierende und Lot; Verschiebung, Spiegelung, Drehung und Symmetrie im Koordinatensystem; Dreiecke mit Innenwinkelsatz, Konstruktion, besonderen Linien, Umfang und Flächeninhalt.
- Kurz (EN): Basic constructions such as perpendicular bisector, angle bisector and perpendicular; translation, reflection, rotation and symmetry in the coordinate system; triangles with angle sum, construction, special lines, perimeter and area.
- Simulationen: `mittelsenkrechte`, `koordinaten-lage`, `spiegelung`, `winkelsumme`, `dreieckskonstruktion`, `besondere-linien`, `flaechen-zerlegen`

### 3 Proportionale Zuordnungen

*EN: Proportional relationships* · S. 30

- Kurz (DE): Zuordnungen in Tabelle, Graph und Worten darstellen, direkt proportionale Zuordnungen erkennen und mit dem Dreisatz rechnen.
- Kurz (EN): Representing relationships in tables, graphs and words, recognising direct proportionality and using the rule of three.
- Simulationen: `proportional`, `funktion-zuordnung`

### 4 Stereometrie

*EN: Solid geometry* · S. 31

- Kurz (DE): Quader und Würfel als Schrägbild und Netz darstellen, Oberflächeninhalt und Volumen berechnen, Volumeneinheiten umrechnen.
- Kurz (EN): Drawing cuboids and cubes as oblique projections and nets, calculating surface area and volume, converting units of volume.
- Simulationen: `koerpernetze`, `quader-volumen`, `einheiten`

## Jahrgangsstufe 7

*EN: Grade 7*

Jahrgangsstufe(n) im JSON: 7 (Quelle: „Rahmenplan Mathematik – Gymnasium – Jahrgangsstufe 7 bis 10“ (2026), S. 17–26)

> Rahmenplan Mathematik Gymnasium 7–10 (2026). Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.

### 1 Ganze Zahlen und rationale Zahlen

*EN: Integers and rational numbers* · S. 18

- Kurz (DE): Negative Zahlen auf der Zahlengeraden und im Koordinatensystem mit vier Quadranten, Betrag, Rechnen mit rationalen Zahlen und Vorzeichenregeln; Quadratwurzeln.
- Kurz (EN): Negative numbers on the number line and in the four-quadrant coordinate system, absolute value, calculating with rational numbers and sign rules; square roots.
- Simulationen: `zahlengerade`, `vorzeichenregeln`, `koordinaten-lage`, `quadratwurzel`

### 2 Terme und Gleichungen

*EN: Terms and equations* · S. 20

- Kurz (DE): Terme mit Variablen umformen und lineare Gleichungen mit Äquivalenzumformungen lösen.
- Kurz (EN): Transforming terms with variables and solving linear equations with equivalence transformations.
- Simulationen: `termbaum`, `waagemodell`

### 3 Antiproportionale Zuordnungen

*EN: Inversely proportional relationships* · S. 21

- Kurz (DE): Antiproportionale Zuordnungen erkennen, mit dem Dreisatz rechnen und als Hyperbel darstellen.
- Kurz (EN): Recognising inverse proportionality, using the rule of three and representing it as a hyperbola.
- Simulationen: `hyperbel`, `proportional`

### 4 Prozent- und Zinsrechnung

*EN: Percentages and interest* · S. 22

- Kurz (DE): Grundwert, Prozentwert und Prozentsatz berechnen, Anteile in Diagrammen darstellen; Zinsen und Zinseszins.
- Kurz (EN): Calculating base value, percentage value and rate, showing proportions in charts; simple and compound interest.
- Simulationen: `prozentstreifen`, `diagramme`

### 5 Statistische Erhebungen

*EN: Statistical surveys* · S. 24

- Kurz (DE): Daten erheben und darstellen, Kenngrößen wie Median und Quartile bestimmen, Boxplots zeichnen und vergleichen.
- Kurz (EN): Collecting and displaying data, finding statistics such as median and quartiles, drawing and comparing box plots.
- Simulationen: `boxplot`, `diagramme`

### 6 Planimetrie

*EN: Plane geometry* · S. 25

- Kurz (DE): Kongruenzsätze und Dreieckskonstruktionen, Vierecke und ihre Eigenschaften; Kreis mit Umfang, Flächeninhalt und Kreiszahl π, Satz des Thales und Peripheriewinkelsatz.
- Kurz (EN): Congruence theorems and triangle constructions, quadrilaterals and their properties; circle with circumference, area and π, Thales’ theorem and inscribed angle theorem.
- Simulationen: `dreieckskonstruktion`, `vierecke`, `flaechen-zerlegen`, `kreiszahl-pi`, `monte-carlo-pi`, `thales`

## Jahrgangsstufe 8

*EN: Grade 8*

Jahrgangsstufe(n) im JSON: 8 (Quelle: „Rahmenplan Mathematik – Gymnasium – Jahrgangsstufe 7 bis 10“ (2026), S. 27–34)

> Rahmenplan Mathematik Gymnasium 7–10 (2026). Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.

### 1 Terme, Gleichungen und Ungleichungen

*EN: Terms, equations and inequalities* · S. 28

- Kurz (DE): Terme mit binomischen Formeln umformen, lineare Gleichungen und Ungleichungen lösen und Lösungsmengen darstellen.
- Kurz (EN): Transforming terms with the binomial formulas, solving linear equations and inequalities and representing solution sets.
- Simulationen: `binomische-formeln`, `ungleichungen`

### 2 Lineare Funktionen

*EN: Linear functions* · S. 29

- Kurz (DE): Funktionsbegriff, lineare Funktionen mit Steigung und y-Achsenabschnitt, Lage zweier Geraden und Orthogonalität.
- Kurz (EN): The concept of a function, linear functions with slope and intercept, relative position of two lines and perpendicularity.
- Simulationen: `funktion-zuordnung`, `lineare-funktion`, `funktionsplotter`

### 3 Wahrscheinlichkeitsrechnung

*EN: Probability* · S. 31

- Kurz (DE): Zufallsexperimente und Ereignisse, empirisches Gesetz der großen Zahlen, Laplace-Wahrscheinlichkeit; mehrstufige Zufallsexperimente mit Baumdiagramm, Pfadregeln und Vierfeldertafel.
- Kurz (EN): Random experiments and events, the empirical law of large numbers, Laplace probability; multi-stage experiments with tree diagrams, path rules and two-way tables.
- Simulationen: `gesetz-grosse-zahlen`, `baumdiagramm`, `vierfeldertafel`, `zaehlprinzip`, `monte-carlo-pi`

### 4 Satz des Pythagoras

*EN: Pythagorean theorem* · S. 33

- Kurz (DE): Satz des Pythagoras, Kathetensatz und Höhensatz beweisen und anwenden.
- Kurz (EN): Proving and applying the Pythagorean theorem, Euclid’s leg theorem and the altitude theorem.
- Simulationen: `pythagoras`

### 5 Stereometrie

*EN: Solid geometry* · S. 34

- Kurz (DE): Prisma, Pyramide und Zylinder als Schrägbild und Netz darstellen, Volumen und Oberflächeninhalt berechnen; Satz von Cavalieri.
- Kurz (EN): Drawing prisms, pyramids and cylinders as oblique projections and nets, calculating volume and surface area; Cavalieri’s principle.
- Simulationen: `koerpernetze`, `prisma-zylinder`, `pyramide-kegel-kugel`, `cavalieri`

## Jahrgangsstufe 9

*EN: Grade 9*

Jahrgangsstufe(n) im JSON: 9 (Quelle: „Rahmenplan Mathematik – Gymnasium – Jahrgangsstufe 7 bis 10“ (2026), S. 35–43)

> Rahmenplan Mathematik Gymnasium 7–10 (2026). Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.

### 1 Potenzen und Wurzeln

*EN: Powers and roots* · S. 36

- Kurz (DE): Zehnerpotenzschreibweise, reelle Zahlen, Wurzeln näherungsweise bestimmen und Potenzgesetze anwenden.
- Kurz (EN): Scientific notation, real numbers, approximating roots and applying the laws of exponents.
- Simulationen: `zehnerpotenzen`, `quadratwurzel`, `potenzgesetze`

### 2 Systeme linearer Gleichungen

*EN: Systems of linear equations* · S. 37

- Kurz (DE): Systeme aus zwei linearen Gleichungen grafisch und rechnerisch lösen, Lösbarkeit untersuchen; Ausblick auf Systeme mit mehr Gleichungen oder Variablen.
- Kurz (EN): Solving systems of two linear equations graphically and algebraically, examining solvability; outlook on systems with more equations or variables.
- Simulationen: `lgs-grafisch`

### 3 Quadratische Funktionen und quadratische Gleichungen

*EN: Quadratic functions and quadratic equations* · S. 38

- Kurz (DE): Parabeln mit Scheitelpunkt und Parametern untersuchen, quadratische Gleichungen rechnerisch und grafisch lösen, Anwendungen mit Extremwerten.
- Kurz (EN): Investigating parabolas with vertex and parameters, solving quadratic equations algebraically and graphically, applications with maxima and minima.
- Simulationen: `quadratische-funktion`, `parabel-drei-punkte`, `extremwert-parabel`, `gleichungen-grafisch`, `funktionsplotter`

### 4 Potenz- und Wurzelfunktionen

*EN: Power and root functions* · S. 40

- Kurz (DE): Potenzfunktionen mit ganzzahligen Exponenten und Wurzelfunktionen, Asymptoten, Einfluss von Parametern und Umkehrfunktionen.
- Kurz (EN): Power functions with integer exponents and root functions, asymptotes, effect of parameters and inverse functions.
- Simulationen: `potenzfunktionen`, `hyperbel`

### 5 Statistische Erhebungen

*EN: Statistical surveys* · S. 42

- Kurz (DE): Streuung mit Varianz und Standardabweichung beschreiben, Daten in Histogrammen und Boxplots darstellen und vergleichen.
- Kurz (EN): Describing spread with variance and standard deviation, displaying and comparing data in histograms and box plots.
- Simulationen: `boxplot`, `diagramme`

### 6 Ähnlichkeit

*EN: Similarity* · S. 43

- Kurz (DE): Maßstab, zentrische Streckung, Strahlensätze sowie Ähnlichkeit von Figuren und Körpern.
- Kurz (EN): Scale, enlargement from a centre, intercept theorems and similarity of figures and solids.
- Simulationen: `massstab`, `strahlensaetze`, `vergroessern`

## Jahrgangsstufe 10 (Einführungsphase)

*EN: Grade 10 (introductory phase)*

Jahrgangsstufe(n) im JSON: 10 (Quelle: „Rahmenplan Mathematik – Gymnasium – Jahrgangsstufe 7 bis 10“ (2026), S. 44–54)

> Jahrgangsstufe 10 ist die Einführungsphase der gymnasialen Oberstufe; ihre Inhalte stehen im Rahmenplan Gymnasium 7–10 (2026) und sind hier normal bei 10 eingetragen. Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.

### 1 Kennenlernen eines Modularen Mathematiksystems (MMS)

*EN: Getting to know a modular mathematics system (MMS)* · S. 45

- Kurz (DE): Ein digitales Mathematiksystem mit Rechner, Graphen, Tabellen und Geometrie kennenlernen und gezielt einsetzen.
- Kurz (EN): Getting to know a digital mathematics system with calculator, graphs, tables and geometry and using it purposefully.
- Simulationen: `funktionsplotter`

### 2 Logarithmen

*EN: Logarithms* · S. 46

- Kurz (DE): Logarithmus als Umkehrung des Potenzierens, Eulersche Zahl e und natürlicher Logarithmus, Logarithmengesetze.
- Kurz (EN): Logarithms as the inverse of raising to a power, Euler’s number e and the natural logarithm, laws of logarithms.
- Simulationen: `logarithmus`

### 3 Exponential- und Logarithmusfunktionen

*EN: Exponential and logarithmic functions* · S. 47

- Kurz (DE): Exponentialfunktionen mit Parametern, Wachstum und Zerfall in Anwendungen, die Logarithmusfunktion als Umkehrfunktion.
- Kurz (EN): Exponential functions with parameters, growth and decay in applications, the logarithmic function as an inverse function.
- Simulationen: `exponentielles-wachstum`, `wachstumsmodelle`, `logarithmus`, `umkehrfunktion`, `transformationen`

### 4 Trigonometrie

*EN: Trigonometry* · S. 49

- Kurz (DE): Sinus, Kosinus und Tangens im rechtwinkligen Dreieck, Sinussatz, Kosinussatz und Flächeninhalt beliebiger Dreiecke.
- Kurz (EN): Sine, cosine and tangent in right-angled triangles, sine rule, cosine rule and the area of any triangle.
- Simulationen: `sin-cos-tan-dreieck`, `sinussatz-kosinussatz`

### 5 Trigonometrische Funktionen

*EN: Trigonometric functions* · S. 50

- Kurz (DE): Sinus und Kosinus am Einheitskreis, Bogenmaß und Sinusfunktionen mit Parametern.
- Kurz (EN): Sine and cosine on the unit circle, radians and sine functions with parameters.
- Simulationen: `einheitskreis`, `sinusfunktion`, `transformationen`

### 6 Stereometrie

*EN: Solid geometry* · S. 52

- Kurz (DE): Pyramidenstumpf, Kegel, Kugel und zusammengesetzte Körper berechnen.
- Kurz (EN): Calculating frustums, cones, spheres and composite solids.
- Simulationen: `pyramide-kegel-kugel`, `cavalieri`, `koerpernetze`, `prisma-zylinder`

### 7 Wahrscheinlichkeitsrechnung

*EN: Probability* · S. 53

- Kurz (DE): Abzählen mit Permutationen, Kombinationen und Binomialkoeffizient, bedingte Wahrscheinlichkeit und Unabhängigkeit, Zufallsgrößen mit Erwartungswert und Varianz, Einblick in die Binomialverteilung.
- Kurz (EN): Counting with permutations, combinations and binomial coefficients, conditional probability and independence, random variables with expected value and variance, an introduction to the binomial distribution.
- Simulationen: `zaehlprinzip`, `baumdiagramm`, `vierfeldertafel`, `bedingte-wahrscheinlichkeit`, `ziegenproblem`, `geburtstagsproblem`, `galtonbrett`

## Qualifikationsphase (Jahrgangsstufen 11/12)

*EN: Qualification phase (grades 11/12)*

Jahrgangsstufe(n) im JSON: 11, 12 (Quelle: „Rahmenplan für die Qualifikationsphase der gymnasialen Oberstufe – Mathematik“ (2019), Kap. 3, S. 17–25)

> Qualifikationsphase der gymnasialen Oberstufe (Rahmenplan 2019), wie eine Doppeljahrgangsstufe bei 11 und 12 eingetragen. Grundkurs und Leistungskurs; Inhalte nur für den Leistungskurs sind in den Kurzbeschreibungen genannt. Themenbereiche und Themen ohne Nummern im Rahmenplan, die Nummern sind von uns vergeben.

### 1 Differentialrechnung

*EN: Differential calculus* · S. 17

- Kurz (DE): Grenzwerte, Ableitungen, Untersuchung von Funktionen und ihren Graphen sowie Anwendungen.
- Kurz (EN): Limits, derivatives, investigating functions and their graphs, and applications.
- Unterbereiche: 1.1 Grenzwerte und Stetigkeit, 1.2 Ableitungen, 1.3 Untersuchungen von Funktionen und ihrer Graphen, 1.4 Anwendungen der Differentialrechnung

#### 1.1 Grenzwerte und Stetigkeit

*EN: Limits and continuity* · S. 17

- Kurz (DE): Anschaulicher Grenzwert- und Stetigkeitsbegriff, Verhalten im Unendlichen; im Leistungskurs zusätzlich Zahlenfolgen und Grenzwertsätze.
- Kurz (EN): Intuitive notion of limit and continuity, behaviour at infinity; sequences and limit theorems in the advanced course.
- Simulationen: `grenzverhalten`

#### 1.2 Ableitungen

*EN: Derivatives* · S. 18

- Kurz (DE): Von der Sekante zur Tangente, Ableitungsfunktion, Ableitungen von Potenz-, e-, Sinus- und Kosinusfunktion, Summen- und Produktregel; im Leistungskurs zusätzlich Kettenregel und ln.
- Kurz (EN): From secant to tangent, the derivative function, derivatives of power, exponential, sine and cosine functions, sum and product rules; chain rule and ln in the advanced course.
- Simulationen: `sekante-tangente` (nur Jgst. 11), `ableitungsfunktion`, `ableitungsregeln`, `e-funktion`

#### 1.3 Untersuchungen von Funktionen und ihrer Graphen

*EN: Investigating functions and their graphs* · S. 19

- Kurz (DE): Ganzrationale, Exponential-, Potenz- und Sinusfunktionen auf Nullstellen, Extrema, Wendepunkte, Polstellen und Asymptoten untersuchen, auch Funktionenscharen; im Leistungskurs zusätzlich Verkettungen und ln.
- Kurz (EN): Investigating polynomial, exponential, power and sine functions for roots, extrema, points of inflection, poles and asymptotes, including families of functions; compositions and ln in the advanced course.
- Simulationen: `kurvendiskussion`, `ganzrationale-funktionen` (nur Jgst. 11), `funktionenscharen`, `polstellen-asymptoten`, `transformationen`, `funktionsplotter`

#### 1.4 Anwendungen der Differentialrechnung

*EN: Applications of differential calculus* · S. 20

- Kurz (DE): Extremwertaufgaben und Rekonstruktion von Funktionen aus Bedingungen; im Leistungskurs zusätzlich Ortskurven und Regression.
- Kurz (EN): Optimisation problems and reconstructing functions from conditions; loci and regression in the advanced course.
- Simulationen: `extremwertprobleme`, `funktionenscharen`

### 2 Analytische Geometrie

*EN: Analytic geometry* · S. 21

- Kurz (DE): Vektoren und Matrizen, Geraden und Ebenen im Raum.
- Kurz (EN): Vectors and matrices, lines and planes in space.
- Unterbereiche: 2.1 Vektoren und Matrizen, 2.2 Geraden und Ebenen

#### 2.1 Vektoren und Matrizen

*EN: Vectors and matrices* · S. 21

- Kurz (DE): Punkte und Körper im Koordinatensystem, Vektoren mit Betrag, Addition, Vervielfachung und Skalarprodukt, Winkel und Kollinearität; im Leistungskurs zusätzlich Vektor- und Spatprodukt, Matrizenmultiplikation und Abbildung von 3D- in 2D-Koordinaten.
- Kurz (EN): Points and solids in coordinate systems, vectors with magnitude, addition, scalar multiplication and dot product, angles and collinearity; cross and triple product, matrix multiplication and mapping 3D to 2D coordinates in the advanced course.
- Simulationen: `koordinaten-3d`, `vektoren-3d`, `skalar-vektorprodukt`, `matrix-abbildungen` (nur Jgst. 12)

#### 2.2 Geraden und Ebenen

*EN: Lines and planes* · S. 22

- Kurz (DE): Geraden und Ebenen in Parameter- und Koordinatenform, Lagebeziehungen, Schnittpunkte, Abstände und Winkel; im Leistungskurs zusätzlich Normalenform und weitere Abstände.
- Kurz (EN): Lines and planes in parametric and coordinate form, relative positions, intersections, distances and angles; normal form and further distances in the advanced course.
- Simulationen: `geraden-ebenen`, `lage-abstaende`, `gauss-verfahren`

### 3 Stochastik

*EN: Stochastics* · S. 23

- Kurz (DE): Wahrscheinlichkeitsrechnung und Statistik.
- Kurz (EN): Probability and statistics.
- Unterbereiche: 3.1 Wahrscheinlichkeitsrechnung und Statistik

#### 3.1 Wahrscheinlichkeitsrechnung und Statistik

*EN: Probability and statistics* · S. 23

- Kurz (DE): Baumdiagramm und Vierfeldertafel, Unabhängigkeit, Zufallsgrößen mit Erwartungswert und Standardabweichung, Bernoulli-Ketten und Binomialverteilung, Simulationen; im Leistungskurs zusätzlich Hypothesentests und Normalverteilung.
- Kurz (EN): Tree diagrams and two-way tables, independence, random variables with expected value and standard deviation, Bernoulli chains and the binomial distribution, simulations; hypothesis tests and the normal distribution in the advanced course.
- Simulationen: `baumdiagramm`, `vierfeldertafel`, `bedingte-wahrscheinlichkeit`, `binomialverteilung`, `galtonbrett`, `gesetz-grosse-zahlen`, `signifikanztest` (nur Jgst. 12), `normalverteilung` (nur Jgst. 12)

### 4 Integralrechnung

*EN: Integral calculus* · S. 24

- Kurz (DE): Stammfunktionen und Anwendungen der Integralrechnung.
- Kurz (EN): Antiderivatives and applications of integral calculus.
- Unterbereiche: 4.1 Stammfunktionen, 4.2 Anwendungen der Integralrechnung

#### 4.1 Stammfunktionen

*EN: Antiderivatives* · S. 24

- Kurz (DE): Stammfunktionen, unbestimmtes und bestimmtes Integral, Hauptsatz der Differential- und Integralrechnung; im Leistungskurs zusätzlich Unter- und Obersummen.
- Kurz (EN): Antiderivatives, indefinite and definite integrals, the fundamental theorem of calculus; lower and upper sums in the advanced course.
- Simulationen: `stammfunktion-grafisch`, `integrationsregeln`, `hauptsatz`, `ober-untersummen`

#### 4.2 Anwendungen der Integralrechnung

*EN: Applications of integral calculus* · S. 25

- Kurz (DE): Bestand aus Änderungsraten rekonstruieren, Flächen zwischen Graphen berechnen; im Leistungskurs zusätzlich Rotationskörper und Bogenlänge.
- Kurz (EN): Reconstructing a quantity from its rate of change, calculating areas between graphs; solids of revolution and arc length in the advanced course.
- Simulationen: `aenderungsrate`, `hauptsatz`, `rotationskoerper`

# Teil C – JSON

Die Datei `docs/lehrplaene/mecklenburg-vorpommern-gymnasium-mathematik.json` enthält dieselben Daten wie `src/curriculum/lehrplaene/mecklenburg-vorpommern-gymnasium-mathematik.ts` (je Jahrgangsstufe die vollständigen Lernbereiche, Simulationen nur, wenn die Jahrgangsstufe in ihre Klassenstufen fällt).

# Teil D – Lücken und Vorschläge

## D.1 Lernbereiche ohne Simulation


## D.2 Hinweise

- Jahrgangsstufe 9, 2: Der Gauß-Algorithmus steht nur als Vorschlag zur Vertiefung; `gauss-verfahren` beginnt erst bei 10 und ist deshalb in der Qualifikationsphase bei Geraden und Ebenen zugeordnet.
- Wünsche: Zinseszins (Jgst. 7), Logarithmengesetze, Zahlenfolgen und Stetigkeit (LK), Ortskurven (LK).

# Teil E – Annahmen und unsichere Stellen

- Die Rahmenpläne gliedern jede Jahrgangsstufe in Themen mit Stundenangabe; die verbindlichen Inhalte stehen darunter unter Zwischenüberschriften. Die Themen sind die Lernbereiche; ihre Nummern sind von uns vergeben. Die Zwischenüberschriften sind in den Kurzbeschreibungen zusammengefasst und nicht als Unterbereiche angelegt.
- Jahrgangsstufe 10 ist laut Oberstufen-Rahmenplan die Einführungsphase der gymnasialen Oberstufe; ihre Inhalte stehen im Rahmenplan 7–10 und sind normal bei 10 eingetragen.
- Qualifikationsphase: wie eine Doppeljahrgangsstufe bei 11 und 12 gleich eingetragen. Die Themenbereiche sind die Lernbereiche, die Themen die Unterbereiche. Stundenangaben „GK/LK“; reine LK-Inhalte (grau gedruckt, „zusätzlich für den Leistungskurs“) stehen in den Kurzbeschreibungen.
- `signifikanztest`, `normalverteilung`, `ober-untersummen`, `rotationskoerper` und `matrix-abbildungen` gehören nur zum Leistungskurs.
- Für die Qualifikationsphase ist der Rahmenplan 2019 die neueste gelieferte Fassung; Titel und Stand sind oben vermerkt.
- Erweiterte Klassenstufen: `cavalieri` von 10–11 auf 8–11 (Satz von Cavalieri in Jahrgangsstufe 8) und `monte-carlo-pi` von 8–10 auf 7–10 (Kreiszahl π mit Monte-Carlo-Methode als Kompetenzbeispiel in Jahrgangsstufe 7).
