import { L } from '../helpers';
import type { StateCurriculum } from './types';

/** Startseite des Bildungsservers Mecklenburg-Vorpommern; die Rahmenpläne selbst nennen keinen Link zu ihrer Datei. */
const SOURCE = 'https://www.bildung-mv.de/';

// Hinweise je Jahrgangsstufe: Annahmen der Aufbereitung sichtbar machen (siehe docs/lehrplaene/mecklenburg-vorpommern-gymnasium-mathematik.md, Teil E).
const JAHRGANG_5 = L(
  'Jahrgangsstufe 5 der schulartunabhängigen Orientierungsstufe (Rahmenplan 2026). Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.',
  'Grade 5 of the orientation stage, which is common to all school types (framework curriculum 2026). The curriculum lists topics without numbers; the numbers are our own.',
);

const JAHRGANG_6 = L(
  'Jahrgangsstufe 6 der schulartunabhängigen Orientierungsstufe (Rahmenplan 2026). Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.',
  'Grade 6 of the orientation stage, which is common to all school types (framework curriculum 2026). The curriculum lists topics without numbers; the numbers are our own.',
);

const JAHRGANG_7 = L(
  'Rahmenplan Mathematik Gymnasium 7–10 (2026). Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.',
  'Mathematics framework curriculum for Gymnasium grades 7–10 (2026). The curriculum lists topics without numbers; the numbers are our own.',
);

const JAHRGANG_8 = L(
  'Rahmenplan Mathematik Gymnasium 7–10 (2026). Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.',
  'Mathematics framework curriculum for Gymnasium grades 7–10 (2026). The curriculum lists topics without numbers; the numbers are our own.',
);

const JAHRGANG_9 = L(
  'Rahmenplan Mathematik Gymnasium 7–10 (2026). Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.',
  'Mathematics framework curriculum for Gymnasium grades 7–10 (2026). The curriculum lists topics without numbers; the numbers are our own.',
);

const JAHRGANG_10 = L(
  'Jahrgangsstufe 10 ist die Einführungsphase der gymnasialen Oberstufe; ihre Inhalte stehen im Rahmenplan Gymnasium 7–10 (2026) und sind hier normal bei 10 eingetragen. Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.',
  'Grade 10 is the introductory phase of upper secondary school; its content is part of the framework curriculum for grades 7–10 (2026) and is entered here as grade 10. The curriculum lists topics without numbers; the numbers are our own.',
);

const QUALIFIKATIONSPHASE = L(
  'Qualifikationsphase der gymnasialen Oberstufe (Rahmenplan 2019), wie eine Doppeljahrgangsstufe bei 11 und 12 eingetragen. Grundkurs und Leistungskurs; Inhalte nur für den Leistungskurs sind in den Kurzbeschreibungen genannt. Themenbereiche und Themen ohne Nummern im Rahmenplan, die Nummern sind von uns vergeben.',
  'Qualification phase of upper secondary school (framework curriculum 2019), entered for grades 11 and 12 like a double grade. Basic and advanced course; content for the advanced course only is named in the summaries. Subject areas and topics have no numbers in the curriculum; the numbers are our own.',
);

/**
 * Mathematik am Gymnasium in Mecklenburg-Vorpommern nach drei Rahmenplänen:
 * - „Rahmenplan Mathematik – schulartunabhängige Orientierungsstufe –
 *   Jahrgangsstufe 5 und 6“ 2026, Stand Juli 2026 (Ministerium für Bildung und
 *   Kindertagesförderung, Institut für Qualitätsentwicklung M-V),
 * - „Rahmenplan Mathematik – Gymnasium – Jahrgangsstufe 7 bis 10“ 2026, Stand
 *   Juli 2026 (ebenso),
 * - „Rahmenplan für die Qualifikationsphase der gymnasialen Oberstufe –
 *   Mathematik“ 2019 (Ministerium für Bildung, Wissenschaft und Kultur M-V).
 *
 * Aufbereitung und Protokoll: docs/lehrplaene/mecklenburg-vorpommern-gymnasium-mathematik.{json,md}.
 * G8. Die Rahmenpläne nennen Themen ohne Nummern; die Nummern sind von uns
 * vergeben. Jahrgangsstufe 10 ist Einführungsphase der Oberstufe, ihr Inhalt
 * steht im Rahmenplan 7–10. Die Qualifikationsphase steht wie eine
 * Doppeljahrgangsstufe bei 11 und 12.
 *
 * Überschriften der Themen entsprechen den Rahmenplänen; die
 * Kurzbeschreibungen sind eigene Zusammenfassungen. Verbindlich ist der
 * Originaltext.
 */
export const mecklenburgVorpommernGymnasiumMathematik: StateCurriculum = {
  id: 'mecklenburg-vorpommern-gymnasium-mathematik',
  subject: 'mathematik',
  slug: L('mecklenburg-vorpommern-gymnasium', 'mecklenburg-western-pomerania-gymnasium'),
  state: L('Mecklenburg-Vorpommern', 'Mecklenburg-Western Pomerania'),
  schoolType: L('Gymnasium', 'Gymnasium'),
  sourceName: 'Rahmenplan',
  grades: [
    {
      grade: 5,
      sourceUrl: SOURCE,
      note: JAHRGANG_5,
      units: [
        {
          code: '1',
          title: L('Natürliche Zahlen', 'Natural numbers'),
          summary: L(
            'Natürliche Zahlen im Stellenwertsystem darstellen und runden, schriftlich und im Kopf rechnen; Teilbarkeit, Primzahlen, ggT und kgV; Potenzen, Zehnerpotenzen und Quadratzahlen.',
            'Representing and rounding natural numbers in the place value system, written and mental arithmetic; divisibility, prime numbers, gcd and lcm; powers, powers of ten and square numbers.',
          ),
          simulations: ['stellenwerte', 'primfaktoren', 'zehnerpotenzen'],
        },
        {
          code: '2',
          title: L('Terme und Gleichungen', 'Terms and equations'),
          summary: L(
            'Terme aufstellen und berechnen, einfache Gleichungen und Ungleichungen durch Probieren und Überlegen lösen.',
            'Setting up and evaluating terms, solving simple equations and inequalities by trial and reasoning.',
          ),
          simulations: ['termbaum'],
        },
        {
          code: '3',
          title: L('Planimetrie', 'Plane geometry'),
          summary: L(
            'Winkel messen und zeichnen, Winkelpaare an Geradenkreuzungen und Parallelen; Rechteck und Quadrat mit Umfang und Flächeninhalt, Flächeneinheiten.',
            'Measuring and drawing angles, angle pairs at intersecting and parallel lines; rectangle and square with perimeter and area, units of area.',
          ),
          simulations: ['winkel-messen', 'winkel-geradenkreuzung', 'umfang-flaeche', 'einheiten'],
        },
        {
          code: '4',
          title: L('Gebrochene Zahlen', 'Fractions and decimals'),
          summary: L(
            'Brüche und Dezimalzahlen darstellen, am Zahlenstrahl ordnen und vergleichen; mit Größen und Dezimalzahlen rechnen.',
            'Representing fractions and decimals, ordering and comparing them on the number line; calculating with quantities and decimals.',
          ),
          simulations: ['bruchteile', 'brueche-vergleichen', 'einheiten'],
        },
        {
          code: '5',
          title: L('Statistische Erhebungen', 'Statistical surveys'),
          summary: L(
            'Daten mit Strichlisten und Häufigkeiten erfassen, einfache Kenngrößen bestimmen, Säulen-, Balken- und Liniendiagramme lesen und zeichnen.',
            'Recording data with tally charts and frequencies, finding simple statistics, reading and drawing bar, column and line charts.',
          ),
          simulations: ['diagramme'],
        },
      ],
    },
    {
      grade: 6,
      sourceUrl: SOURCE,
      note: JAHRGANG_6,
      units: [
        {
          code: '1',
          title: L('Gebrochene Zahlen', 'Fractions and decimals'),
          summary: L(
            'Die Menge der gebrochenen Zahlen, Rechnen mit Brüchen in allen Grundrechenarten, periodische Dezimalzahlen.',
            'The set of positive rational numbers, all four operations with fractions, recurring decimals.',
          ),
          simulations: ['bruchteile', 'brueche-rechnen', 'dezimalbrueche', 'brueche-vergleichen'],
        },
        {
          code: '2',
          title: L('Planimetrie', 'Plane geometry'),
          summary: L(
            'Grundkonstruktionen wie Mittelsenkrechte, Winkelhalbierende und Lot; Verschiebung, Spiegelung, Drehung und Symmetrie im Koordinatensystem; Dreiecke mit Innenwinkelsatz, Konstruktion, besonderen Linien, Umfang und Flächeninhalt.',
            'Basic constructions such as perpendicular bisector, angle bisector and perpendicular; translation, reflection, rotation and symmetry in the coordinate system; triangles with angle sum, construction, special lines, perimeter and area.',
          ),
          simulations: ['mittelsenkrechte', 'koordinaten-lage', 'spiegelung', 'winkelsumme', 'dreieckskonstruktion', 'besondere-linien', 'flaechen-zerlegen'],
        },
        {
          code: '3',
          title: L('Proportionale Zuordnungen', 'Proportional relationships'),
          summary: L(
            'Zuordnungen in Tabelle, Graph und Worten darstellen, direkt proportionale Zuordnungen erkennen und mit dem Dreisatz rechnen.',
            'Representing relationships in tables, graphs and words, recognising direct proportionality and using the rule of three.',
          ),
          simulations: ['proportional', 'funktion-zuordnung'],
        },
        {
          code: '4',
          title: L('Stereometrie', 'Solid geometry'),
          summary: L(
            'Quader und Würfel als Schrägbild und Netz darstellen, Oberflächeninhalt und Volumen berechnen, Volumeneinheiten umrechnen.',
            'Drawing cuboids and cubes as oblique projections and nets, calculating surface area and volume, converting units of volume.',
          ),
          simulations: ['koerpernetze', 'quader-volumen', 'einheiten'],
        },
      ],
    },
    {
      grade: 7,
      sourceUrl: SOURCE,
      note: JAHRGANG_7,
      units: [
        {
          code: '1',
          title: L('Ganze Zahlen und rationale Zahlen', 'Integers and rational numbers'),
          summary: L(
            'Negative Zahlen auf der Zahlengeraden und im Koordinatensystem mit vier Quadranten, Betrag, Rechnen mit rationalen Zahlen und Vorzeichenregeln; Quadratwurzeln.',
            'Negative numbers on the number line and in the four-quadrant coordinate system, absolute value, calculating with rational numbers and sign rules; square roots.',
          ),
          simulations: ['zahlengerade', 'vorzeichenregeln', 'koordinaten-lage', 'quadratwurzel'],
        },
        {
          code: '2',
          title: L('Terme und Gleichungen', 'Terms and equations'),
          summary: L(
            'Terme mit Variablen umformen und lineare Gleichungen mit Äquivalenzumformungen lösen.',
            'Transforming terms with variables and solving linear equations with equivalence transformations.',
          ),
          simulations: ['termbaum', 'waagemodell'],
        },
        {
          code: '3',
          title: L('Antiproportionale Zuordnungen', 'Inversely proportional relationships'),
          summary: L(
            'Antiproportionale Zuordnungen erkennen, mit dem Dreisatz rechnen und als Hyperbel darstellen.',
            'Recognising inverse proportionality, using the rule of three and representing it as a hyperbola.',
          ),
          simulations: ['hyperbel', 'proportional'],
        },
        {
          code: '4',
          title: L('Prozent- und Zinsrechnung', 'Percentages and interest'),
          summary: L(
            'Grundwert, Prozentwert und Prozentsatz berechnen, Anteile in Diagrammen darstellen; Zinsen und Zinseszins.',
            'Calculating base value, percentage value and rate, showing proportions in charts; simple and compound interest.',
          ),
          simulations: ['prozentstreifen', 'diagramme'],
        },
        {
          code: '5',
          title: L('Statistische Erhebungen', 'Statistical surveys'),
          summary: L(
            'Daten erheben und darstellen, Kenngrößen wie Median und Quartile bestimmen, Boxplots zeichnen und vergleichen.',
            'Collecting and displaying data, finding statistics such as median and quartiles, drawing and comparing box plots.',
          ),
          simulations: ['boxplot', 'diagramme'],
        },
        {
          code: '6',
          title: L('Planimetrie', 'Plane geometry'),
          summary: L(
            'Kongruenzsätze und Dreieckskonstruktionen, Vierecke und ihre Eigenschaften; Kreis mit Umfang, Flächeninhalt und Kreiszahl π, Satz des Thales und Peripheriewinkelsatz.',
            'Congruence theorems and triangle constructions, quadrilaterals and their properties; circle with circumference, area and π, Thales’ theorem and inscribed angle theorem.',
          ),
          simulations: ['dreieckskonstruktion', 'vierecke', 'flaechen-zerlegen', 'kreiszahl-pi', 'monte-carlo-pi', 'thales'],
        },
      ],
    },
    {
      grade: 8,
      sourceUrl: SOURCE,
      note: JAHRGANG_8,
      units: [
        {
          code: '1',
          title: L('Terme, Gleichungen und Ungleichungen', 'Terms, equations and inequalities'),
          summary: L(
            'Terme mit binomischen Formeln umformen, lineare Gleichungen und Ungleichungen lösen und Lösungsmengen darstellen.',
            'Transforming terms with the binomial formulas, solving linear equations and inequalities and representing solution sets.',
          ),
          simulations: ['binomische-formeln', 'ungleichungen'],
        },
        {
          code: '2',
          title: L('Lineare Funktionen', 'Linear functions'),
          summary: L(
            'Funktionsbegriff, lineare Funktionen mit Steigung und y-Achsenabschnitt, Lage zweier Geraden und Orthogonalität.',
            'The concept of a function, linear functions with slope and intercept, relative position of two lines and perpendicularity.',
          ),
          simulations: ['funktion-zuordnung', 'lineare-funktion', 'funktionsplotter'],
        },
        {
          code: '3',
          title: L('Wahrscheinlichkeitsrechnung', 'Probability'),
          summary: L(
            'Zufallsexperimente und Ereignisse, empirisches Gesetz der großen Zahlen, Laplace-Wahrscheinlichkeit; mehrstufige Zufallsexperimente mit Baumdiagramm, Pfadregeln und Vierfeldertafel.',
            'Random experiments and events, the empirical law of large numbers, Laplace probability; multi-stage experiments with tree diagrams, path rules and two-way tables.',
          ),
          simulations: ['gesetz-grosse-zahlen', 'baumdiagramm', 'vierfeldertafel', 'zaehlprinzip', 'monte-carlo-pi'],
        },
        {
          code: '4',
          title: L('Satz des Pythagoras', 'Pythagorean theorem'),
          summary: L(
            'Satz des Pythagoras, Kathetensatz und Höhensatz beweisen und anwenden.',
            'Proving and applying the Pythagorean theorem, Euclid’s leg theorem and the altitude theorem.',
          ),
          simulations: ['pythagoras'],
        },
        {
          code: '5',
          title: L('Stereometrie', 'Solid geometry'),
          summary: L(
            'Prisma, Pyramide und Zylinder als Schrägbild und Netz darstellen, Volumen und Oberflächeninhalt berechnen; Satz von Cavalieri.',
            'Drawing prisms, pyramids and cylinders as oblique projections and nets, calculating volume and surface area; Cavalieri’s principle.',
          ),
          simulations: ['koerpernetze', 'prisma-zylinder', 'pyramide-kegel-kugel', 'cavalieri', 'bauzeichnungen'],
        },
      ],
    },
    {
      grade: 9,
      sourceUrl: SOURCE,
      note: JAHRGANG_9,
      units: [
        {
          code: '1',
          title: L('Potenzen und Wurzeln', 'Powers and roots'),
          summary: L(
            'Zehnerpotenzschreibweise, reelle Zahlen, Wurzeln näherungsweise bestimmen und Potenzgesetze anwenden.',
            'Scientific notation, real numbers, approximating roots and applying the laws of exponents.',
          ),
          simulations: ['zehnerpotenzen', 'quadratwurzel', 'potenzgesetze'],
        },
        {
          code: '2',
          title: L('Systeme linearer Gleichungen', 'Systems of linear equations'),
          summary: L(
            'Systeme aus zwei linearen Gleichungen grafisch und rechnerisch lösen, Lösbarkeit untersuchen; Ausblick auf Systeme mit mehr Gleichungen oder Variablen.',
            'Solving systems of two linear equations graphically and algebraically, examining solvability; outlook on systems with more equations or variables.',
          ),
          simulations: ['lgs-grafisch'],
        },
        {
          code: '3',
          title: L('Quadratische Funktionen und quadratische Gleichungen', 'Quadratic functions and quadratic equations'),
          summary: L(
            'Parabeln mit Scheitelpunkt und Parametern untersuchen, quadratische Gleichungen rechnerisch und grafisch lösen, Anwendungen mit Extremwerten.',
            'Investigating parabolas with vertex and parameters, solving quadratic equations algebraically and graphically, applications with maxima and minima.',
          ),
          simulations: ['quadratische-funktion', 'parabel-drei-punkte', 'extremwert-parabel', 'gleichungen-grafisch', 'funktionsplotter'],
        },
        {
          code: '4',
          title: L('Potenz- und Wurzelfunktionen', 'Power and root functions'),
          summary: L(
            'Potenzfunktionen mit ganzzahligen Exponenten und Wurzelfunktionen, Asymptoten, Einfluss von Parametern und Umkehrfunktionen.',
            'Power functions with integer exponents and root functions, asymptotes, effect of parameters and inverse functions.',
          ),
          simulations: ['potenzfunktionen', 'hyperbel'],
        },
        {
          code: '5',
          title: L('Statistische Erhebungen', 'Statistical surveys'),
          summary: L(
            'Streuung mit Varianz und Standardabweichung beschreiben, Daten in Histogrammen und Boxplots darstellen und vergleichen.',
            'Describing spread with variance and standard deviation, displaying and comparing data in histograms and box plots.',
          ),
          simulations: ['boxplot', 'diagramme'],
        },
        {
          code: '6',
          title: L('Ähnlichkeit', 'Similarity'),
          summary: L(
            'Maßstab, zentrische Streckung, Strahlensätze sowie Ähnlichkeit von Figuren und Körpern.',
            'Scale, enlargement from a centre, intercept theorems and similarity of figures and solids.',
          ),
          simulations: ['massstab', 'strahlensaetze', 'vergroessern'],
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: SOURCE,
      note: JAHRGANG_10,
      units: [
        {
          code: '1',
          title: L('Kennenlernen eines Modularen Mathematiksystems (MMS)', 'Getting to know a modular mathematics system (MMS)'),
          summary: L(
            'Ein digitales Mathematiksystem mit Rechner, Graphen, Tabellen und Geometrie kennenlernen und gezielt einsetzen.',
            'Getting to know a digital mathematics system with calculator, graphs, tables and geometry and using it purposefully.',
          ),
          simulations: ['funktionsplotter'],
        },
        {
          code: '2',
          title: L('Logarithmen', 'Logarithms'),
          summary: L(
            'Logarithmus als Umkehrung des Potenzierens, Eulersche Zahl e und natürlicher Logarithmus, Logarithmengesetze.',
            'Logarithms as the inverse of raising to a power, Euler’s number e and the natural logarithm, laws of logarithms.',
          ),
          simulations: ['logarithmus'],
        },
        {
          code: '3',
          title: L('Exponential- und Logarithmusfunktionen', 'Exponential and logarithmic functions'),
          summary: L(
            'Exponentialfunktionen mit Parametern, Wachstum und Zerfall in Anwendungen, die Logarithmusfunktion als Umkehrfunktion.',
            'Exponential functions with parameters, growth and decay in applications, the logarithmic function as an inverse function.',
          ),
          simulations: ['exponentielles-wachstum', 'wachstumsmodelle', 'logarithmus', 'umkehrfunktion', 'transformationen'],
        },
        {
          code: '4',
          title: L('Trigonometrie', 'Trigonometry'),
          summary: L(
            'Sinus, Kosinus und Tangens im rechtwinkligen Dreieck, Sinussatz, Kosinussatz und Flächeninhalt beliebiger Dreiecke.',
            'Sine, cosine and tangent in right-angled triangles, sine rule, cosine rule and the area of any triangle.',
          ),
          simulations: ['sin-cos-tan-dreieck', 'sinussatz-kosinussatz'],
        },
        {
          code: '5',
          title: L('Trigonometrische Funktionen', 'Trigonometric functions'),
          summary: L(
            'Sinus und Kosinus am Einheitskreis, Bogenmaß und Sinusfunktionen mit Parametern.',
            'Sine and cosine on the unit circle, radians and sine functions with parameters.',
          ),
          simulations: ['einheitskreis', 'sinusfunktion', 'transformationen'],
        },
        {
          code: '6',
          title: L('Stereometrie', 'Solid geometry'),
          summary: L(
            'Pyramidenstumpf, Kegel, Kugel und zusammengesetzte Körper berechnen.',
            'Calculating frustums, cones, spheres and composite solids.',
          ),
          simulations: ['pyramide-kegel-kugel', 'cavalieri', 'koerpernetze', 'prisma-zylinder'],
        },
        {
          code: '7',
          title: L('Wahrscheinlichkeitsrechnung', 'Probability'),
          summary: L(
            'Abzählen mit Permutationen, Kombinationen und Binomialkoeffizient, bedingte Wahrscheinlichkeit und Unabhängigkeit, Zufallsgrößen mit Erwartungswert und Varianz, Einblick in die Binomialverteilung.',
            'Counting with permutations, combinations and binomial coefficients, conditional probability and independence, random variables with expected value and variance, an introduction to the binomial distribution.',
          ),
          simulations: ['zaehlprinzip', 'baumdiagramm', 'vierfeldertafel', 'bedingte-wahrscheinlichkeit', 'ziegenproblem', 'geburtstagsproblem', 'galtonbrett'],
        },
      ],
    },
    {
      grade: 11,
      sourceUrl: SOURCE,
      note: QUALIFIKATIONSPHASE,
      units: [
        {
          code: '1',
          title: L('Differentialrechnung', 'Differential calculus'),
          summary: L(
            'Grenzwerte, Ableitungen, Untersuchung von Funktionen und ihren Graphen sowie Anwendungen.',
            'Limits, derivatives, investigating functions and their graphs, and applications.',
          ),
          parts: [
            {
              code: '1.1',
              title: L('Grenzwerte und Stetigkeit', 'Limits and continuity'),
              summary: L(
                'Anschaulicher Grenzwert- und Stetigkeitsbegriff, Verhalten im Unendlichen; im Leistungskurs zusätzlich Zahlenfolgen und Grenzwertsätze.',
                'Intuitive notion of limit and continuity, behaviour at infinity; sequences and limit theorems in the advanced course.',
              ),
              simulations: ['grenzverhalten', 'folgen-reihen'],
            },
            {
              code: '1.2',
              title: L('Ableitungen', 'Derivatives'),
              summary: L(
                'Von der Sekante zur Tangente, Ableitungsfunktion, Ableitungen von Potenz-, e-, Sinus- und Kosinusfunktion, Summen- und Produktregel; im Leistungskurs zusätzlich Kettenregel und ln.',
                'From secant to tangent, the derivative function, derivatives of power, exponential, sine and cosine functions, sum and product rules; chain rule and ln in the advanced course.',
              ),
              simulations: ['sekante-tangente', 'ableitungsfunktion', 'ableitungsregeln', 'e-funktion'],
            },
            {
              code: '1.3',
              title: L('Untersuchungen von Funktionen und ihrer Graphen', 'Investigating functions and their graphs'),
              summary: L(
                'Ganzrationale, Exponential-, Potenz- und Sinusfunktionen auf Nullstellen, Extrema, Wendepunkte, Polstellen und Asymptoten untersuchen, auch Funktionenscharen; im Leistungskurs zusätzlich Verkettungen und ln.',
                'Investigating polynomial, exponential, power and sine functions for roots, extrema, points of inflection, poles and asymptotes, including families of functions; compositions and ln in the advanced course.',
              ),
              simulations: ['kurvendiskussion', 'ganzrationale-funktionen', 'funktionenscharen', 'polstellen-asymptoten', 'transformationen', 'funktionsplotter'],
            },
            {
              code: '1.4',
              title: L('Anwendungen der Differentialrechnung', 'Applications of differential calculus'),
              summary: L(
                'Extremwertaufgaben und Rekonstruktion von Funktionen aus Bedingungen; im Leistungskurs zusätzlich Ortskurven und Regression.',
                'Optimisation problems and reconstructing functions from conditions; loci and regression in the advanced course.',
              ),
              simulations: ['extremwertprobleme', 'funktionenscharen'],
            },
          ],
        },
        {
          code: '2',
          title: L('Analytische Geometrie', 'Analytic geometry'),
          summary: L(
            'Vektoren und Matrizen, Geraden und Ebenen im Raum.',
            'Vectors and matrices, lines and planes in space.',
          ),
          parts: [
            {
              code: '2.1',
              title: L('Vektoren und Matrizen', 'Vectors and matrices'),
              summary: L(
                'Punkte und Körper im Koordinatensystem, Vektoren mit Betrag, Addition, Vervielfachung und Skalarprodukt, Winkel und Kollinearität; im Leistungskurs zusätzlich Vektor- und Spatprodukt, Matrizenmultiplikation und Abbildung von 3D- in 2D-Koordinaten.',
                'Points and solids in coordinate systems, vectors with magnitude, addition, scalar multiplication and dot product, angles and collinearity; cross and triple product, matrix multiplication and mapping 3D to 2D coordinates in the advanced course.',
              ),
              simulations: ['koordinaten-3d', 'vektoren-3d', 'skalar-vektorprodukt'],
            },
            {
              code: '2.2',
              title: L('Geraden und Ebenen', 'Lines and planes'),
              summary: L(
                'Geraden und Ebenen in Parameter- und Koordinatenform, Lagebeziehungen, Schnittpunkte, Abstände und Winkel; im Leistungskurs zusätzlich Normalenform und weitere Abstände.',
                'Lines and planes in parametric and coordinate form, relative positions, intersections, distances and angles; normal form and further distances in the advanced course.',
              ),
              simulations: ['geraden-ebenen', 'lage-abstaende', 'gauss-verfahren'],
            },
          ],
        },
        {
          code: '3',
          title: L('Stochastik', 'Stochastics'),
          summary: L(
            'Wahrscheinlichkeitsrechnung und Statistik.',
            'Probability and statistics.',
          ),
          parts: [
            {
              code: '3.1',
              title: L('Wahrscheinlichkeitsrechnung und Statistik', 'Probability and statistics'),
              summary: L(
                'Baumdiagramm und Vierfeldertafel, Unabhängigkeit, Zufallsgrößen mit Erwartungswert und Standardabweichung, Bernoulli-Ketten und Binomialverteilung, Simulationen; im Leistungskurs zusätzlich Hypothesentests und Normalverteilung.',
                'Tree diagrams and two-way tables, independence, random variables with expected value and standard deviation, Bernoulli chains and the binomial distribution, simulations; hypothesis tests and the normal distribution in the advanced course.',
              ),
              simulations: ['baumdiagramm', 'vierfeldertafel', 'bedingte-wahrscheinlichkeit', 'binomialverteilung', 'galtonbrett', 'gesetz-grosse-zahlen'],
            },
          ],
        },
        {
          code: '4',
          title: L('Integralrechnung', 'Integral calculus'),
          summary: L(
            'Stammfunktionen und Anwendungen der Integralrechnung.',
            'Antiderivatives and applications of integral calculus.',
          ),
          parts: [
            {
              code: '4.1',
              title: L('Stammfunktionen', 'Antiderivatives'),
              summary: L(
                'Stammfunktionen, unbestimmtes und bestimmtes Integral, Hauptsatz der Differential- und Integralrechnung; im Leistungskurs zusätzlich Unter- und Obersummen.',
                'Antiderivatives, indefinite and definite integrals, the fundamental theorem of calculus; lower and upper sums in the advanced course.',
              ),
              simulations: ['stammfunktion-grafisch', 'integrationsregeln', 'hauptsatz', 'ober-untersummen'],
            },
            {
              code: '4.2',
              title: L('Anwendungen der Integralrechnung', 'Applications of integral calculus'),
              summary: L(
                'Bestand aus Änderungsraten rekonstruieren, Flächen zwischen Graphen berechnen; im Leistungskurs zusätzlich Rotationskörper und Bogenlänge.',
                'Reconstructing a quantity from its rate of change, calculating areas between graphs; solids of revolution and arc length in the advanced course.',
              ),
              simulations: ['aenderungsrate', 'hauptsatz', 'rotationskoerper'],
            },
          ],
        },
      ],
    },
    {
      grade: 12,
      sourceUrl: SOURCE,
      note: QUALIFIKATIONSPHASE,
      units: [
        {
          code: '1',
          title: L('Differentialrechnung', 'Differential calculus'),
          summary: L(
            'Grenzwerte, Ableitungen, Untersuchung von Funktionen und ihren Graphen sowie Anwendungen.',
            'Limits, derivatives, investigating functions and their graphs, and applications.',
          ),
          parts: [
            {
              code: '1.1',
              title: L('Grenzwerte und Stetigkeit', 'Limits and continuity'),
              summary: L(
                'Anschaulicher Grenzwert- und Stetigkeitsbegriff, Verhalten im Unendlichen; im Leistungskurs zusätzlich Zahlenfolgen und Grenzwertsätze.',
                'Intuitive notion of limit and continuity, behaviour at infinity; sequences and limit theorems in the advanced course.',
              ),
              simulations: ['grenzverhalten', 'folgen-reihen'],
            },
            {
              code: '1.2',
              title: L('Ableitungen', 'Derivatives'),
              summary: L(
                'Von der Sekante zur Tangente, Ableitungsfunktion, Ableitungen von Potenz-, e-, Sinus- und Kosinusfunktion, Summen- und Produktregel; im Leistungskurs zusätzlich Kettenregel und ln.',
                'From secant to tangent, the derivative function, derivatives of power, exponential, sine and cosine functions, sum and product rules; chain rule and ln in the advanced course.',
              ),
              simulations: ['ableitungsfunktion', 'ableitungsregeln', 'e-funktion'],
            },
            {
              code: '1.3',
              title: L('Untersuchungen von Funktionen und ihrer Graphen', 'Investigating functions and their graphs'),
              summary: L(
                'Ganzrationale, Exponential-, Potenz- und Sinusfunktionen auf Nullstellen, Extrema, Wendepunkte, Polstellen und Asymptoten untersuchen, auch Funktionenscharen; im Leistungskurs zusätzlich Verkettungen und ln.',
                'Investigating polynomial, exponential, power and sine functions for roots, extrema, points of inflection, poles and asymptotes, including families of functions; compositions and ln in the advanced course.',
              ),
              simulations: ['kurvendiskussion', 'funktionenscharen', 'polstellen-asymptoten', 'transformationen', 'funktionsplotter'],
            },
            {
              code: '1.4',
              title: L('Anwendungen der Differentialrechnung', 'Applications of differential calculus'),
              summary: L(
                'Extremwertaufgaben und Rekonstruktion von Funktionen aus Bedingungen; im Leistungskurs zusätzlich Ortskurven und Regression.',
                'Optimisation problems and reconstructing functions from conditions; loci and regression in the advanced course.',
              ),
              simulations: ['extremwertprobleme', 'funktionenscharen'],
            },
          ],
        },
        {
          code: '2',
          title: L('Analytische Geometrie', 'Analytic geometry'),
          summary: L(
            'Vektoren und Matrizen, Geraden und Ebenen im Raum.',
            'Vectors and matrices, lines and planes in space.',
          ),
          parts: [
            {
              code: '2.1',
              title: L('Vektoren und Matrizen', 'Vectors and matrices'),
              summary: L(
                'Punkte und Körper im Koordinatensystem, Vektoren mit Betrag, Addition, Vervielfachung und Skalarprodukt, Winkel und Kollinearität; im Leistungskurs zusätzlich Vektor- und Spatprodukt, Matrizenmultiplikation und Abbildung von 3D- in 2D-Koordinaten.',
                'Points and solids in coordinate systems, vectors with magnitude, addition, scalar multiplication and dot product, angles and collinearity; cross and triple product, matrix multiplication and mapping 3D to 2D coordinates in the advanced course.',
              ),
              simulations: ['koordinaten-3d', 'vektoren-3d', 'skalar-vektorprodukt', 'matrix-abbildungen'],
            },
            {
              code: '2.2',
              title: L('Geraden und Ebenen', 'Lines and planes'),
              summary: L(
                'Geraden und Ebenen in Parameter- und Koordinatenform, Lagebeziehungen, Schnittpunkte, Abstände und Winkel; im Leistungskurs zusätzlich Normalenform und weitere Abstände.',
                'Lines and planes in parametric and coordinate form, relative positions, intersections, distances and angles; normal form and further distances in the advanced course.',
              ),
              simulations: ['geraden-ebenen', 'lage-abstaende', 'gauss-verfahren'],
            },
          ],
        },
        {
          code: '3',
          title: L('Stochastik', 'Stochastics'),
          summary: L(
            'Wahrscheinlichkeitsrechnung und Statistik.',
            'Probability and statistics.',
          ),
          parts: [
            {
              code: '3.1',
              title: L('Wahrscheinlichkeitsrechnung und Statistik', 'Probability and statistics'),
              summary: L(
                'Baumdiagramm und Vierfeldertafel, Unabhängigkeit, Zufallsgrößen mit Erwartungswert und Standardabweichung, Bernoulli-Ketten und Binomialverteilung, Simulationen; im Leistungskurs zusätzlich Hypothesentests und Normalverteilung.',
                'Tree diagrams and two-way tables, independence, random variables with expected value and standard deviation, Bernoulli chains and the binomial distribution, simulations; hypothesis tests and the normal distribution in the advanced course.',
              ),
              simulations: ['baumdiagramm', 'vierfeldertafel', 'bedingte-wahrscheinlichkeit', 'binomialverteilung', 'galtonbrett', 'gesetz-grosse-zahlen', 'signifikanztest', 'normalverteilung'],
            },
          ],
        },
        {
          code: '4',
          title: L('Integralrechnung', 'Integral calculus'),
          summary: L(
            'Stammfunktionen und Anwendungen der Integralrechnung.',
            'Antiderivatives and applications of integral calculus.',
          ),
          parts: [
            {
              code: '4.1',
              title: L('Stammfunktionen', 'Antiderivatives'),
              summary: L(
                'Stammfunktionen, unbestimmtes und bestimmtes Integral, Hauptsatz der Differential- und Integralrechnung; im Leistungskurs zusätzlich Unter- und Obersummen.',
                'Antiderivatives, indefinite and definite integrals, the fundamental theorem of calculus; lower and upper sums in the advanced course.',
              ),
              simulations: ['stammfunktion-grafisch', 'integrationsregeln', 'hauptsatz', 'ober-untersummen'],
            },
            {
              code: '4.2',
              title: L('Anwendungen der Integralrechnung', 'Applications of integral calculus'),
              summary: L(
                'Bestand aus Änderungsraten rekonstruieren, Flächen zwischen Graphen berechnen; im Leistungskurs zusätzlich Rotationskörper und Bogenlänge.',
                'Reconstructing a quantity from its rate of change, calculating areas between graphs; solids of revolution and arc length in the advanced course.',
              ),
              simulations: ['aenderungsrate', 'hauptsatz', 'rotationskoerper'],
            },
          ],
        },
      ],
    },
  ],
};
