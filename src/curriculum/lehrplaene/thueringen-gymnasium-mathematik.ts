import { L } from '../helpers';
import type { StateCurriculum } from './types';

/** Startseite des Thüringer Schulportals; der Lehrplan selbst nennt keinen Link zu seiner Datei. */
const SOURCE = 'https://www.schulportal-thueringen.de/';

// Hinweise je Jahrgangsstufe: Annahmen der Aufbereitung sichtbar machen (siehe docs/lehrplaene/thueringen-gymnasium-mathematik.md, Teil E).
const KLASSE_5_6 = L(
  'Klassenstufen 5/6 (Doppelklassenstufe): Der Lehrplan beschreibt die Ziele am Ende von Klasse 6; die Lernbereiche stehen deshalb bei 5 und 6 gleich. Der Lehrplan 2026 gilt für 5/6 ab dem Schuljahr 2026/27.',
  'Grades 5/6 (double grade): the curriculum describes the goals at the end of grade 6, so the units are the same for grades 5 and 6. The 2026 curriculum applies to grades 5/6 from the 2026/27 school year.',
);

const KLASSE_7_8 = L(
  'Klassenstufen 7/8 (Doppelklassenstufe): Der Lehrplan beschreibt die Ziele am Ende von Klasse 8; die Lernbereiche stehen bei 7 und 8 gleich. Übergang: Klasse 7 lernt ab 2026/27 nach dem Lehrplan 2026, Klasse 8 erst ab 2027/28. Im Schuljahr 2026/27 gilt für Klasse 8 noch der Lehrplan Mathematik 2018.',
  'Grades 7/8 (double grade): the curriculum describes the goals at the end of grade 8; the units are the same for grades 7 and 8. Transition: grade 7 follows the 2026 curriculum from 2026/27, grade 8 only from 2027/28. In 2026/27 grade 8 still follows the 2018 mathematics curriculum.',
);

const KLASSE_9 = L(
  'Übergang: Der Lehrplan 2026 gilt für Klasse 9 ab dem Schuljahr 2028/29. Bis dahin lernt Klasse 9 nach dem Lehrplan Mathematik 2018.',
  'Transition: the 2026 curriculum applies to grade 9 from the 2028/29 school year. Until then grade 9 follows the 2018 mathematics curriculum.',
);

const KLASSE_10 = L(
  'Übergang: Der Lehrplan 2026 gilt für Klasse 10 ab dem Schuljahr 2029/30; bis dahin gilt der Lehrplan Mathematik 2018. Die Wahlbereiche (2.4.7) folgen nach der Besonderen Leistungsfeststellung und sind laut Lehrplan kein Prüfungsstoff.',
  'Transition: the 2026 curriculum applies to grade 10 from the 2029/30 school year; until then the 2018 mathematics curriculum applies. The optional units (2.4.7) follow the special achievement test and, according to the curriculum, are not examined.',
);

const QUALIFIKATIONSPHASE = L(
  'Qualifikationsphase der gymnasialen Oberstufe (Ziele am Ende von Klasse 12), wie eine Doppelklassenstufe bei 11 und 12 eingetragen. Grundlegendes (gA) und erhöhtes Anforderungsniveau (eA); Inhalte nur auf eA sind in den Kurzbeschreibungen genannt. Gilt ab 2026/27. Die Einführungsphase für Schülerinnen und Schüler mit Realschulabschluss (Kapitel 3) ist nicht abgebildet.',
  'Qualification phase of upper secondary school (goals at the end of grade 12), entered for grades 11 and 12 like a double grade. Basic (gA) and higher level (eA); content for the higher level only is named in the summaries. Applies from 2026/27. The introductory phase for students with an intermediate school certificate (chapter 3) is not included.',
);

/**
 * Mathematik am Thüringer Gymnasium nach dem „Lehrplan für das Gymnasium –
 * Mathematik“ 2026, herausgegeben vom Thüringer Ministerium für Bildung,
 * Wissenschaft und Kultur. Inkraftsetzung: 2026/27 für die Klassenstufen 5/6,
 * 7 und 11/12, 2027/28 für Klassenstufe 8, 2028/29 für 9 und 2029/30 für 10.
 * Bis dahin gilt für diese Klassenstufen der „Lehrplan für den Erwerb der
 * allgemeinen Hochschulreife – Mathematik“ 2018 (nur für die Übergangshinweise
 * herangezogen).
 *
 * Aufbereitung und Protokoll: docs/lehrplaene/thueringen-gymnasium-mathematik.{json,md}.
 * G8: Klassenstufen 5–10, Qualifikationsphase 11/12. Doppelklassenstufen 5/6
 * und 7/8 sowie die Qualifikationsphase stehen bei beiden Jahrgängen gleich.
 * Nicht abgebildet: Kapitel 3 (Einführungsphase für Schülerinnen und Schüler
 * mit Realschulabschluss, Klassenstufe 11S). Die Nummern sind die des Lehrplans.
 *
 * Überschriften der Lernbereiche entsprechen dem Lehrplan; die
 * Kurzbeschreibungen sind eigene Zusammenfassungen. Verbindlich ist der
 * Originaltext.
 */
export const thueringenGymnasiumMathematik: StateCurriculum = {
  id: 'thueringen-gymnasium-mathematik',
  subject: 'mathematik',
  slug: L('thueringen-gymnasium', 'thuringia-gymnasium'),
  state: L('Thüringen', 'Thuringia'),
  schoolType: L('Gymnasium', 'Gymnasium'),
  sourceName: 'Lehrplan',
  grades: [
    {
      grade: 5,
      sourceUrl: SOURCE,
      note: KLASSE_5_6,
      units: [
        {
          code: '2.1.1',
          title: L('Lernbereich Daten erfassen und darstellen', 'Collecting and presenting data'),
          summary: L(
            'Daten selbst erheben, in Listen und Tabellen ordnen und in Säulen-, Balken- oder Streifendiagrammen darstellen und lesen.',
            'Collecting data, organising it in lists and tables, and presenting and reading it in column, bar or strip charts.',
          ),
          simulations: ['diagramme'],
        },
        {
          code: '2.1.2',
          title: L('Lernbereich Natürliche Zahlen', 'Natural numbers'),
          summary: L(
            'Große Zahlen bis zur Billion lesen, ordnen, runden und mit Zehnerpotenzen schreiben; Teiler, Vielfache, Primzahlen und Potenzen; einfache Terme und Gleichungen.',
            'Reading, ordering and rounding large numbers up to a trillion and writing them with powers of ten; divisors, multiples, primes and powers; simple terms and equations.',
          ),
          simulations: ['stellenwerte', 'zehnerpotenzen', 'primfaktoren', 'termbaum'],
        },
        {
          code: '2.1.3',
          title: L('Lernbereich Größen', 'Quantities'),
          summary: L(
            'Mit Längen, Flächen, Massen, Zeit und Volumen rechnen, Einheiten umwandeln und Maßstäbe auf Karten anwenden.',
            'Calculating with lengths, areas, masses, time and volume, converting units and using scales on maps.',
          ),
          simulations: ['einheiten', 'massstab'],
        },
        {
          code: '2.1.4',
          title: L('Lernbereich Ebene Figuren und Körper', 'Plane figures and solids'),
          summary: L(
            'Vierecke unterscheiden, Umfang und Flächeninhalt von Rechtecken, Verschiebung, Achsen- und Punktspiegelung, Koordinatensystem in allen vier Quadranten; Körper, Netze, Oberfläche und Volumen von Würfel und Quader.',
            'Telling quadrilaterals apart, perimeter and area of rectangles, translations, line and point reflections, the coordinate system in all four quadrants; solids, nets, surface area and volume of cubes and cuboids.',
          ),
          simulations: ['vierecke', 'umfang-flaeche', 'spiegelung', 'koordinaten-lage', 'koerpernetze', 'quader-volumen'],
        },
        {
          code: '2.1.5',
          title: L('Lernbereich Gebrochene Zahlen', 'Fractions'),
          summary: L(
            'Brüche als Anteile verstehen, erweitern, kürzen und vergleichen, mit Brüchen und Dezimalbrüchen in allen Grundrechenarten rechnen; endliche und periodische Dezimalbrüche, Prozentangaben.',
            'Understanding fractions as parts, expanding, simplifying and comparing them, calculating with fractions and decimals in all four operations; terminating and repeating decimals, percentages.',
          ),
          simulations: ['bruchteile', 'brueche-vergleichen'],
        },
        {
          code: '2.1.6',
          title: L('Lernbereich Dreiecke und Kreise', 'Triangles and circles'),
          summary: L(
            'Winkel messen und zeichnen, Dreiecke einteilen und zeichnen, Winkelsätze an Geradenkreuzungen und im Dreieck, Dreiecksungleichung, Mittelsenkrechte und Winkelhalbierende; Kreis, Tangente, Sekante, Sehne und Satz des Thales.',
            'Measuring and drawing angles, classifying and drawing triangles, angle theorems at intersecting lines and in triangles, the triangle inequality, perpendicular and angle bisectors; circles, tangents, secants, chords and Thales’ theorem.',
          ),
          simulations: ['winkel-messen', 'winkel-geradenkreuzung'],
        },
        {
          code: '2.1.7',
          title: L('Lernbereich Statistische Kenngrößen und mit Zufall experimentieren', 'Statistical measures and experimenting with chance'),
          summary: L(
            'Minimum, Maximum, Spannweite, Median, Quartile, Modalwert und Mittelwert bestimmen, Daten im Boxplot vergleichen; relative Häufigkeiten und ein- oder zweistufige Zufallsversuche, im Baumdiagramm noch ohne Wahrscheinlichkeiten.',
            'Finding minimum, maximum, range, median, quartiles, mode and mean, comparing data in box plots; relative frequencies and one- or two-stage random experiments, shown in tree diagrams without probabilities yet.',
          ),
          simulations: ['zaehlprinzip'],
        },
        {
          code: '2.1.8',
          title: L('Lernbereich Zuordnungen', 'Correspondences'),
          summary: L(
            'Proportionale Zuordnungen in Tabelle, Graph und Text erkennen und mit dem Dreisatz rechnen.',
            'Recognising proportional relationships in tables, graphs and text and solving them with the rule of three.',
          ),
          simulations: ['proportional'],
        },
      ],
    },
    {
      grade: 6,
      sourceUrl: SOURCE,
      note: KLASSE_5_6,
      units: [
        {
          code: '2.1.1',
          title: L('Lernbereich Daten erfassen und darstellen', 'Collecting and presenting data'),
          summary: L(
            'Daten selbst erheben, in Listen und Tabellen ordnen und in Säulen-, Balken- oder Streifendiagrammen darstellen und lesen.',
            'Collecting data, organising it in lists and tables, and presenting and reading it in column, bar or strip charts.',
          ),
          simulations: ['diagramme'],
        },
        {
          code: '2.1.2',
          title: L('Lernbereich Natürliche Zahlen', 'Natural numbers'),
          summary: L(
            'Große Zahlen bis zur Billion lesen, ordnen, runden und mit Zehnerpotenzen schreiben; Teiler, Vielfache, Primzahlen und Potenzen; einfache Terme und Gleichungen.',
            'Reading, ordering and rounding large numbers up to a trillion and writing them with powers of ten; divisors, multiples, primes and powers; simple terms and equations.',
          ),
          simulations: ['zehnerpotenzen', 'primfaktoren', 'termbaum'],
        },
        {
          code: '2.1.3',
          title: L('Lernbereich Größen', 'Quantities'),
          summary: L(
            'Mit Längen, Flächen, Massen, Zeit und Volumen rechnen, Einheiten umwandeln und Maßstäbe auf Karten anwenden.',
            'Calculating with lengths, areas, masses, time and volume, converting units and using scales on maps.',
          ),
          simulations: ['einheiten', 'massstab'],
        },
        {
          code: '2.1.4',
          title: L('Lernbereich Ebene Figuren und Körper', 'Plane figures and solids'),
          summary: L(
            'Vierecke unterscheiden, Umfang und Flächeninhalt von Rechtecken, Verschiebung, Achsen- und Punktspiegelung, Koordinatensystem in allen vier Quadranten; Körper, Netze, Oberfläche und Volumen von Würfel und Quader.',
            'Telling quadrilaterals apart, perimeter and area of rectangles, translations, line and point reflections, the coordinate system in all four quadrants; solids, nets, surface area and volume of cubes and cuboids.',
          ),
          simulations: ['vierecke', 'spiegelung', 'koordinaten-lage', 'koerpernetze', 'quader-volumen'],
        },
        {
          code: '2.1.5',
          title: L('Lernbereich Gebrochene Zahlen', 'Fractions'),
          summary: L(
            'Brüche als Anteile verstehen, erweitern, kürzen und vergleichen, mit Brüchen und Dezimalbrüchen in allen Grundrechenarten rechnen; endliche und periodische Dezimalbrüche, Prozentangaben.',
            'Understanding fractions as parts, expanding, simplifying and comparing them, calculating with fractions and decimals in all four operations; terminating and repeating decimals, percentages.',
          ),
          simulations: ['bruchteile', 'brueche-vergleichen', 'brueche-rechnen', 'dezimalbrueche', 'prozentstreifen'],
        },
        {
          code: '2.1.6',
          title: L('Lernbereich Dreiecke und Kreise', 'Triangles and circles'),
          summary: L(
            'Winkel messen und zeichnen, Dreiecke einteilen und zeichnen, Winkelsätze an Geradenkreuzungen und im Dreieck, Dreiecksungleichung, Mittelsenkrechte und Winkelhalbierende; Kreis, Tangente, Sekante, Sehne und Satz des Thales.',
            'Measuring and drawing angles, classifying and drawing triangles, angle theorems at intersecting lines and in triangles, the triangle inequality, perpendicular and angle bisectors; circles, tangents, secants, chords and Thales’ theorem.',
          ),
          simulations: ['winkel-geradenkreuzung', 'winkelsumme', 'mittelsenkrechte', 'besondere-linien', 'dreieckskonstruktion', 'thales'],
        },
        {
          code: '2.1.7',
          title: L('Lernbereich Statistische Kenngrößen und mit Zufall experimentieren', 'Statistical measures and experimenting with chance'),
          summary: L(
            'Minimum, Maximum, Spannweite, Median, Quartile, Modalwert und Mittelwert bestimmen, Daten im Boxplot vergleichen; relative Häufigkeiten und ein- oder zweistufige Zufallsversuche, im Baumdiagramm noch ohne Wahrscheinlichkeiten.',
            'Finding minimum, maximum, range, median, quartiles, mode and mean, comparing data in box plots; relative frequencies and one- or two-stage random experiments, shown in tree diagrams without probabilities yet.',
          ),
          simulations: ['boxplot', 'gesetz-grosse-zahlen', 'zaehlprinzip'],
        },
        {
          code: '2.1.8',
          title: L('Lernbereich Zuordnungen', 'Correspondences'),
          summary: L(
            'Proportionale Zuordnungen in Tabelle, Graph und Text erkennen und mit dem Dreisatz rechnen.',
            'Recognising proportional relationships in tables, graphs and text and solving them with the rule of three.',
          ),
          simulations: ['proportional'],
        },
      ],
    },
    {
      grade: 7,
      sourceUrl: SOURCE,
      note: KLASSE_7_8,
      units: [
        {
          code: '2.2.1',
          title: L('Lernbereich Zuordnungen', 'Correspondences'),
          summary: L(
            'Umgekehrt proportionale Zuordnungen darstellen, an der Produktgleichheit erkennen und mit dem Dreisatz rechnen.',
            'Representing inversely proportional relationships, recognising them by their constant product and solving them with the rule of three.',
          ),
          simulations: ['proportional', 'hyperbel'],
        },
        {
          code: '2.2.2',
          title: L('Lernbereich Rationale Zahlen', 'Rational numbers'),
          summary: L(
            'Negative Zahlen auf der Zahlengeraden und im Koordinatensystem, Rechnen mit Vorzeichen in allen Grundrechenarten.',
            'Negative numbers on the number line and in the coordinate system, calculating with signs in all four operations.',
          ),
          simulations: ['zahlengerade', 'vorzeichenregeln', 'koordinaten-lage'],
        },
        {
          code: '2.2.3',
          title: L('Lernbereich Terme und Gleichungen', 'Terms and equations'),
          summary: L(
            'Variable, Term und Gleichung unterscheiden, Terme aufstellen, deuten und äquivalent umformen, Gleichungen lösen.',
            'Distinguishing variables, terms and equations, setting up, interpreting and rearranging terms equivalently, solving equations.',
          ),
          simulations: ['termbaum', 'waagemodell'],
        },
        {
          code: '2.2.4',
          title: L('Lernbereich Prozentrechnung', 'Percentages'),
          summary: L(
            'Grundwert, Prozentsatz und Prozentwert berechnen, Anteile in Kreis- und Streifendiagrammen ablesen und darstellen; Zinsrechnung.',
            'Calculating base value, percentage rate and percentage, reading and drawing proportions in pie and strip charts; simple interest.',
          ),
          simulations: ['prozentstreifen', 'diagramme'],
        },
        {
          code: '2.2.5',
          title: L('Lernbereich Flächeninhalt von Drei- und Vierecken', 'Area of triangles and quadrilaterals'),
          summary: L(
            'Flächeninhalt und Umfang von Dreiecken, Parallelogrammen, Trapezen und anderen Vierecken durch Zerlegen und Ergänzen bestimmen.',
            'Finding the area and perimeter of triangles, parallelograms, trapezia and other quadrilaterals by cutting up and completing shapes.',
          ),
          simulations: ['flaechen-zerlegen'],
        },
        {
          code: '2.2.6',
          title: L('Lernbereich Zufall und Wahrscheinlichkeit', 'Chance and probability'),
          summary: L(
            'Wahrscheinlichkeiten nach Laplace berechnen, als Schätzwert relativer Häufigkeiten deuten und durch Simulationen schätzen.',
            'Calculating Laplace probabilities, interpreting them as estimates of relative frequencies and estimating them by simulation.',
          ),
          simulations: ['gesetz-grosse-zahlen'],
        },
        {
          code: '2.2.7',
          title: L('Lernbereich Prismen', 'Prisms'),
          summary: L(
            'Gerade Prismen erkennen, Netze und Schrägbilder zeichnen, Oberflächeninhalt und Volumen berechnen.',
            'Recognising right prisms, drawing nets and oblique views, calculating surface area and volume.',
          ),
          simulations: ['prisma-zylinder', 'koerpernetze'],
        },
        {
          code: '2.2.8',
          title: L('Lernbereich Lineare Gleichungen und binomische Formeln', 'Linear equations and binomial formulas'),
          summary: L(
            'Summen multiplizieren, binomische Formeln geometrisch begründen und anwenden, Gleichungen auf lineare zurückführen und lösen.',
            'Multiplying sums, justifying binomial formulas geometrically and using them, reducing equations to linear ones and solving them.',
          ),
          simulations: ['binomische-formeln', 'waagemodell'],
        },
        {
          code: '2.2.9',
          title: L('Lernbereich Reelle Zahlen', 'Real numbers'),
          summary: L(
            'Quadrat- und Kubikwurzeln bestimmen und die Erweiterung zu den reellen Zahlen durch irrationale Zahlen begründen.',
            'Finding square and cube roots and explaining the extension to the real numbers through irrational numbers.',
          ),
          simulations: ['quadratwurzel'],
        },
        {
          code: '2.2.10',
          title: L('Lernbereich Kreise', 'Circles'),
          summary: L(
            'Die Kreiszahl π deuten sowie Umfang und Flächeninhalt von Kreisen und Kreisteilen berechnen.',
            'Interpreting the number π and calculating the circumference and area of circles and parts of circles.',
          ),
          simulations: ['kreiszahl-pi'],
        },
        {
          code: '2.2.11',
          title: L('Lernbereich Lineare Funktionen', 'Linear functions'),
          summary: L(
            'Den Funktionsbegriff klären, lineare Funktionen in Tabelle, Graph und Gleichung darstellen, Anstieg und Achsenabschnitt deuten und die Lage zweier Geraden untersuchen.',
            'Clarifying the concept of a function, representing linear functions as tables, graphs and equations, interpreting slope and intercept and examining how two lines lie to each other.',
          ),
          simulations: ['funktion-zuordnung', 'lineare-funktion', 'koordinaten-lage'],
        },
        {
          code: '2.2.12',
          title: L('Lernbereich Satz des Pythagoras', 'Pythagorean theorem'),
          summary: L(
            'Den Satz des Pythagoras begründen und für Berechnungen in ebenen Figuren und Körpern nutzen.',
            'Justifying Pythagoras’ theorem and using it for calculations in plane figures and solids.',
          ),
          simulations: ['pythagoras'],
        },
        {
          code: '2.2.13',
          title: L('Lernbereich Berechnen von Wahrscheinlichkeiten', 'Calculating probabilities'),
          summary: L(
            'Mehrstufige Zufallsversuche mit Baumdiagramm und Pfadregeln berechnen; verknüpfte Ereignisse in Mengenschreibweise und im Venn-Diagramm.',
            'Calculating multi-stage random experiments with tree diagrams and path rules; combined events in set notation and Venn diagrams.',
          ),
        },
        {
          code: '2.2.14',
          title: L('Lernbereich Körper', 'Solids'),
          summary: L(
            'Pyramiden, Zylinder, Kegel und Kugeln beschreiben, zeichnen und Oberfläche sowie Volumen berechnen.',
            'Describing and drawing pyramids, cylinders, cones and spheres and calculating their surface area and volume.',
          ),
          simulations: ['pyramide-kegel-kugel', 'prisma-zylinder', 'koerpernetze'],
        },
      ],
    },
    {
      grade: 8,
      sourceUrl: SOURCE,
      note: KLASSE_7_8,
      units: [
        {
          code: '2.2.1',
          title: L('Lernbereich Zuordnungen', 'Correspondences'),
          summary: L(
            'Umgekehrt proportionale Zuordnungen darstellen, an der Produktgleichheit erkennen und mit dem Dreisatz rechnen.',
            'Representing inversely proportional relationships, recognising them by their constant product and solving them with the rule of three.',
          ),
          simulations: ['proportional', 'hyperbel'],
        },
        {
          code: '2.2.2',
          title: L('Lernbereich Rationale Zahlen', 'Rational numbers'),
          summary: L(
            'Negative Zahlen auf der Zahlengeraden und im Koordinatensystem, Rechnen mit Vorzeichen in allen Grundrechenarten.',
            'Negative numbers on the number line and in the coordinate system, calculating with signs in all four operations.',
          ),
          simulations: ['vorzeichenregeln', 'koordinaten-lage'],
        },
        {
          code: '2.2.3',
          title: L('Lernbereich Terme und Gleichungen', 'Terms and equations'),
          summary: L(
            'Variable, Term und Gleichung unterscheiden, Terme aufstellen, deuten und äquivalent umformen, Gleichungen lösen.',
            'Distinguishing variables, terms and equations, setting up, interpreting and rearranging terms equivalently, solving equations.',
          ),
        },
        {
          code: '2.2.4',
          title: L('Lernbereich Prozentrechnung', 'Percentages'),
          summary: L(
            'Grundwert, Prozentsatz und Prozentwert berechnen, Anteile in Kreis- und Streifendiagrammen ablesen und darstellen; Zinsrechnung.',
            'Calculating base value, percentage rate and percentage, reading and drawing proportions in pie and strip charts; simple interest.',
          ),
          simulations: ['diagramme'],
        },
        {
          code: '2.2.5',
          title: L('Lernbereich Flächeninhalt von Drei- und Vierecken', 'Area of triangles and quadrilaterals'),
          summary: L(
            'Flächeninhalt und Umfang von Dreiecken, Parallelogrammen, Trapezen und anderen Vierecken durch Zerlegen und Ergänzen bestimmen.',
            'Finding the area and perimeter of triangles, parallelograms, trapezia and other quadrilaterals by cutting up and completing shapes.',
          ),
          simulations: ['flaechen-zerlegen'],
        },
        {
          code: '2.2.6',
          title: L('Lernbereich Zufall und Wahrscheinlichkeit', 'Chance and probability'),
          summary: L(
            'Wahrscheinlichkeiten nach Laplace berechnen, als Schätzwert relativer Häufigkeiten deuten und durch Simulationen schätzen.',
            'Calculating Laplace probabilities, interpreting them as estimates of relative frequencies and estimating them by simulation.',
          ),
          simulations: ['gesetz-grosse-zahlen', 'monte-carlo-pi'],
        },
        {
          code: '2.2.7',
          title: L('Lernbereich Prismen', 'Prisms'),
          summary: L(
            'Gerade Prismen erkennen, Netze und Schrägbilder zeichnen, Oberflächeninhalt und Volumen berechnen.',
            'Recognising right prisms, drawing nets and oblique views, calculating surface area and volume.',
          ),
          simulations: ['prisma-zylinder', 'koerpernetze'],
        },
        {
          code: '2.2.8',
          title: L('Lernbereich Lineare Gleichungen und binomische Formeln', 'Linear equations and binomial formulas'),
          summary: L(
            'Summen multiplizieren, binomische Formeln geometrisch begründen und anwenden, Gleichungen auf lineare zurückführen und lösen.',
            'Multiplying sums, justifying binomial formulas geometrically and using them, reducing equations to linear ones and solving them.',
          ),
          simulations: ['binomische-formeln'],
        },
        {
          code: '2.2.9',
          title: L('Lernbereich Reelle Zahlen', 'Real numbers'),
          summary: L(
            'Quadrat- und Kubikwurzeln bestimmen und die Erweiterung zu den reellen Zahlen durch irrationale Zahlen begründen.',
            'Finding square and cube roots and explaining the extension to the real numbers through irrational numbers.',
          ),
          simulations: ['quadratwurzel'],
        },
        {
          code: '2.2.10',
          title: L('Lernbereich Kreise', 'Circles'),
          summary: L(
            'Die Kreiszahl π deuten sowie Umfang und Flächeninhalt von Kreisen und Kreisteilen berechnen.',
            'Interpreting the number π and calculating the circumference and area of circles and parts of circles.',
          ),
          simulations: ['kreiszahl-pi'],
        },
        {
          code: '2.2.11',
          title: L('Lernbereich Lineare Funktionen', 'Linear functions'),
          summary: L(
            'Den Funktionsbegriff klären, lineare Funktionen in Tabelle, Graph und Gleichung darstellen, Anstieg und Achsenabschnitt deuten und die Lage zweier Geraden untersuchen.',
            'Clarifying the concept of a function, representing linear functions as tables, graphs and equations, interpreting slope and intercept and examining how two lines lie to each other.',
          ),
          simulations: ['funktion-zuordnung', 'lineare-funktion', 'koordinaten-lage', 'funktionsplotter'],
        },
        {
          code: '2.2.12',
          title: L('Lernbereich Satz des Pythagoras', 'Pythagorean theorem'),
          summary: L(
            'Den Satz des Pythagoras begründen und für Berechnungen in ebenen Figuren und Körpern nutzen.',
            'Justifying Pythagoras’ theorem and using it for calculations in plane figures and solids.',
          ),
          simulations: ['pythagoras'],
        },
        {
          code: '2.2.13',
          title: L('Lernbereich Berechnen von Wahrscheinlichkeiten', 'Calculating probabilities'),
          summary: L(
            'Mehrstufige Zufallsversuche mit Baumdiagramm und Pfadregeln berechnen; verknüpfte Ereignisse in Mengenschreibweise und im Venn-Diagramm.',
            'Calculating multi-stage random experiments with tree diagrams and path rules; combined events in set notation and Venn diagrams.',
          ),
          simulations: ['baumdiagramm', 'vierfeldertafel', 'geburtstagsproblem'],
        },
        {
          code: '2.2.14',
          title: L('Lernbereich Körper', 'Solids'),
          summary: L(
            'Pyramiden, Zylinder, Kegel und Kugeln beschreiben, zeichnen und Oberfläche sowie Volumen berechnen.',
            'Describing and drawing pyramids, cylinders, cones and spheres and calculating their surface area and volume.',
          ),
          simulations: ['pyramide-kegel-kugel', 'prisma-zylinder', 'koerpernetze'],
        },
      ],
    },
    {
      grade: 9,
      sourceUrl: SOURCE,
      note: KLASSE_9,
      units: [
        {
          code: '2.3.1',
          title: L('Lernbereich Lineare Gleichungssysteme', 'Systems of linear equations'),
          summary: L(
            'Systeme aus zwei linearen Gleichungen grafisch, rechnerisch und durch Probieren lösen und ihre Lösbarkeit untersuchen; größere Systeme mit dem digitalen Werkzeug.',
            'Solving systems of two linear equations graphically, algebraically and by trial and examining whether they can be solved; larger systems with a digital tool.',
          ),
          simulations: ['lgs-grafisch', 'gleichungen-grafisch'],
        },
        {
          code: '2.3.2',
          title: L('Lernbereich Ähnlichkeit', 'Similarity'),
          summary: L(
            'Zentrische Streckung, Strahlensätze und ähnliche Figuren; wie sich Längen, Flächen und Volumen beim Vergrößern ändern.',
            'Enlargement from a centre, intercept theorems and similar figures; how lengths, areas and volumes change under enlargement.',
          ),
          simulations: ['strahlensaetze', 'vergroessern'],
        },
        {
          code: '2.3.3',
          title: L('Lernbereich Quadratische Funktionen und quadratische Gleichungen', 'Quadratic functions and quadratic equations'),
          summary: L(
            'Parabeln in Scheitelpunkt- und allgemeiner Form untersuchen, Parameter deuten, quadratische Gleichungen lösen und Anwendungsaufgaben bearbeiten.',
            'Examining parabolas in vertex and general form, interpreting parameters, solving quadratic equations and working on applied problems.',
          ),
          simulations: ['quadratische-funktion', 'parabel-drei-punkte', 'extremwert-parabel', 'gleichungen-grafisch'],
        },
        {
          code: '2.3.4',
          title: L('Lernbereich Verknüpfte Ereignisse und bedingte Wahrscheinlichkeiten', 'Combined events and conditional probabilities'),
          summary: L(
            'Wahrscheinlichkeiten mit Vierfeldertafel und Baumdiagramm bestimmen, zwischen beiden wechseln, bedingte Wahrscheinlichkeiten deuten und Unabhängigkeit prüfen.',
            'Finding probabilities with two-way tables and tree diagrams, switching between them, interpreting conditional probabilities and checking independence.',
          ),
          simulations: ['vierfeldertafel', 'baumdiagramm', 'bedingte-wahrscheinlichkeit', 'ziegenproblem'],
        },
        {
          code: '2.3.5',
          title: L('Lernbereich Zusammengesetzte Körper', 'Composite solids'),
          summary: L(
            'Oberfläche und Volumen zusammengesetzter Körper durch Zerlegen in bekannte Körper berechnen.',
            'Calculating the surface area and volume of composite solids by splitting them into familiar solids.',
          ),
          simulations: ['prisma-zylinder', 'pyramide-kegel-kugel'],
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: SOURCE,
      note: KLASSE_10,
      units: [
        {
          code: '2.4.1',
          title: L('Lernbereich Potenzen und Wurzeln', 'Powers and roots'),
          summary: L(
            'Potenzen mit rationalen Exponenten deuten, zwischen Potenz- und Wurzelschreibweise wechseln und Terme mit den Potenzgesetzen vereinfachen.',
            'Interpreting powers with rational exponents, switching between power and root notation and simplifying terms with the laws of exponents.',
          ),
          simulations: ['potenzgesetze', 'quadratwurzel'],
        },
        {
          code: '2.4.2',
          title: L('Lernbereich Potenzfunktionen', 'Power functions'),
          summary: L(
            'Potenz- und Wurzelfunktionen mit Parametern untersuchen, Asymptoten und Grenzwerte anschaulich beschreiben und Umkehrfunktionen bilden.',
            'Examining power and root functions with parameters, describing asymptotes and limits intuitively and forming inverse functions.',
          ),
          simulations: ['potenzfunktionen', 'hyperbel', 'transformationen', 'grenzverhalten', 'umkehrfunktion'],
        },
        {
          code: '2.4.3',
          title: L('Lernbereich Trigonometrische Berechnungen an rechtwinkligen Dreiecken', 'Trigonometric calculations in right-angled triangles'),
          summary: L(
            'Sinus, Kosinus und Tangens als Seitenverhältnisse nutzen, um Seiten und Winkel in rechtwinkligen Dreiecken zu berechnen.',
            'Using sine, cosine and tangent as side ratios to calculate sides and angles in right-angled triangles.',
          ),
          simulations: ['sin-cos-tan-dreieck'],
        },
        {
          code: '2.4.4',
          title: L('Lernbereich Trigonometrische Funktionen', 'Trigonometric functions'),
          summary: L(
            'Bogenmaß und Einheitskreis, Sinus- und Kosinusfunktion und der Einfluss der Parameter in y = a · sin(b · (x + d)) + e.',
            'Radians and the unit circle, sine and cosine functions and the effect of the parameters in y = a · sin(b · (x + d)) + e.',
          ),
          simulations: ['einheitskreis', 'sinusfunktion', 'transformationen'],
        },
        {
          code: '2.4.5',
          title: L('Lernbereich Zufallsgrößen', 'Random variables'),
          summary: L(
            'Abzählprinzipien beim Ziehen mit und ohne Zurücklegen, Wahrscheinlichkeitsverteilungen in Tabelle und Histogramm, Erwartungswert.',
            'Counting principles for drawing with and without replacement, probability distributions in tables and histograms, expected value.',
          ),
          simulations: ['zaehlprinzip'],
        },
        {
          code: '2.4.6',
          title: L('Lernbereich Exponentielles Wachstum und Exponentialfunktionen', 'Exponential growth and exponential functions'),
          summary: L(
            'Exponentialfunktionen mit Parametern untersuchen, Wachstums- und Zerfallsvorgänge beschreiben, Logarithmenschreibweise und einfache Exponentialgleichungen.',
            'Examining exponential functions with parameters, describing growth and decay, logarithm notation and simple exponential equations.',
          ),
          simulations: ['exponentielles-wachstum', 'logarithmus', 'wachstumsmodelle'],
        },
        {
          code: '2.4.7',
          title: L('Lernbereich mit Wahlcharakter', 'Optional unit'),
          summary: L(
            'Nach der Besonderen Leistungsfeststellung wählt die Lehrkraft eines von fünf Themen oder einen eigenen Schwerpunkt; projektorientiert und ohne Prüfungsrelevanz.',
            'After the special achievement test the teacher chooses one of five topics or a topic of their own; project-based and not examined.',
          ),
          parts: [
            {
              code: '2.4.7.1',
              title: L('Wahlbereich Trigonometrische Berechnungen an Dreiecken', 'Option: trigonometric calculations in triangles'),
              summary: L(
                'Fehlende Seiten und Winkel in beliebigen Dreiecken mit Sinus- und Kosinussatz berechnen.',
                'Calculating missing sides and angles in any triangle with the sine and cosine rules.',
              ),
              simulations: ['sinussatz-kosinussatz'],
            },
            {
              code: '2.4.7.2',
              title: L('Wahlbereich Lösen von Gleichungen', 'Option: solving equations'),
              summary: L(
                'Gleichungen ohne digitales Werkzeug lösen, die sich auf quadratische zurückführen lassen, sowie Exponential- und goniometrische Gleichungen.',
                'Solving equations without a digital tool that reduce to quadratics, as well as exponential and trigonometric equations.',
              ),
            },
            {
              code: '2.4.7.3',
              title: L('Wahlbereich Gleichungssysteme und Matrizen', 'Option: systems of equations and matrices'),
              summary: L(
                'Lineare Gleichungssysteme mit dem Gauß-Algorithmus lösen, Matrizen addieren, Matrix mal Vektor rechnen und Determinanten bestimmen.',
                'Solving systems of linear equations with Gaussian elimination, adding matrices, multiplying a matrix by a vector and finding determinants.',
              ),
              simulations: ['gauss-verfahren'],
            },
            {
              code: '2.4.7.4',
              title: L('Wahlbereich Darstellende Geometrie', 'Option: descriptive geometry'),
              summary: L(
                'Körper im Zweitafelbild, in Parallel- und Zentralprojektion und im Schrägbild darstellen.',
                'Drawing solids in two-view projection, parallel and central projection and in oblique view.',
              ),
              simulations: ['bauzeichnungen'],
            },
            {
              code: '2.4.7.5',
              title: L('Wahlbereich Mathematische Aussagen und Beweise', 'Option: mathematical statements and proofs'),
              summary: L(
                'Aussagen aus Geometrie und Arithmetik prüfen und mit direktem Beweis, Widerspruchsbeweis oder vollständiger Induktion beweisen.',
                'Checking statements from geometry and arithmetic and proving them directly, by contradiction or by induction.',
              ),
            },
          ],
        },
      ],
    },
    {
      grade: 11,
      sourceUrl: SOURCE,
      note: QUALIFIKATIONSPHASE,
      units: [
        {
          code: '4.1',
          title: L('Lernbereich Analysis', 'Calculus'),
          summary: L(
            'Von der mittleren zur lokalen Änderungsrate, Ableitungsregeln, Kurvenuntersuchung, Tangenten und Extremwertprobleme; Stammfunktionen, Hauptsatz, Flächen und Rekonstruktion von Beständen. Auf eA zusätzlich Kettenregel, ln-Funktion, Funktionenscharen, Integralfunktion und Rotationskörper.',
            'From average to instantaneous rate of change, differentiation rules, curve sketching, tangents and optimisation problems; antiderivatives, the fundamental theorem, areas and reconstructing quantities. At the higher level also the chain rule, the ln function, families of functions, the integral function and solids of revolution.',
          ),
          simulations: ['sekante-tangente', 'ableitungsfunktion', 'ableitungsregeln', 'ganzrationale-funktionen', 'kurvendiskussion', 'funktionenscharen', 'extremwertprobleme', 'e-funktion', 'logarithmus', 'umkehrfunktion', 'grenzverhalten', 'stammfunktion-grafisch', 'integrationsregeln', 'ober-untersummen', 'hauptsatz', 'aenderungsrate', 'rotationskoerper', 'funktionsplotter'],
        },
        {
          code: '4.2',
          title: L('Lernbereich Analytische Geometrie', 'Analytic geometry'),
          summary: L(
            'Punkte und Körper im räumlichen Koordinatensystem, Vektoren und lineare Abhängigkeit, Skalar- und Vektorprodukt, Geraden und Ebenen und ihre Lage zueinander. Auf eA zusätzlich Abstände und Geradenscharen.',
            'Points and solids in three-dimensional coordinates, vectors and linear dependence, dot and cross product, lines and planes and their relative positions. At the higher level also distances and families of lines.',
          ),
          simulations: ['koordinaten-3d', 'vektoren-3d', 'skalar-vektorprodukt', 'geraden-ebenen', 'lage-abstaende'],
        },
        {
          code: '4.3',
          title: L('Lernbereich Stochastik', 'Probability and statistics'),
          summary: L(
            'Bernoulli-Ketten und Binomialverteilung mit Erwartungswert und Standardabweichung. Auf eA zusätzlich Sigma-Regeln, Prognose- und Konfidenzintervalle und die Normalverteilung.',
            'Bernoulli chains and the binomial distribution with expected value and standard deviation. At the higher level also sigma rules, prediction and confidence intervals and the normal distribution.',
          ),
          simulations: ['binomialverteilung', 'galtonbrett'],
        },
      ],
    },
    {
      grade: 12,
      sourceUrl: SOURCE,
      note: QUALIFIKATIONSPHASE,
      units: [
        {
          code: '4.1',
          title: L('Lernbereich Analysis', 'Calculus'),
          summary: L(
            'Von der mittleren zur lokalen Änderungsrate, Ableitungsregeln, Kurvenuntersuchung, Tangenten und Extremwertprobleme; Stammfunktionen, Hauptsatz, Flächen und Rekonstruktion von Beständen. Auf eA zusätzlich Kettenregel, ln-Funktion, Funktionenscharen, Integralfunktion und Rotationskörper.',
            'From average to instantaneous rate of change, differentiation rules, curve sketching, tangents and optimisation problems; antiderivatives, the fundamental theorem, areas and reconstructing quantities. At the higher level also the chain rule, the ln function, families of functions, the integral function and solids of revolution.',
          ),
          simulations: ['ableitungsfunktion', 'ableitungsregeln', 'kurvendiskussion', 'funktionenscharen', 'extremwertprobleme', 'e-funktion', 'logarithmus', 'umkehrfunktion', 'grenzverhalten', 'stammfunktion-grafisch', 'integrationsregeln', 'ober-untersummen', 'hauptsatz', 'aenderungsrate', 'rotationskoerper', 'funktionsplotter'],
        },
        {
          code: '4.2',
          title: L('Lernbereich Analytische Geometrie', 'Analytic geometry'),
          summary: L(
            'Punkte und Körper im räumlichen Koordinatensystem, Vektoren und lineare Abhängigkeit, Skalar- und Vektorprodukt, Geraden und Ebenen und ihre Lage zueinander. Auf eA zusätzlich Abstände und Geradenscharen.',
            'Points and solids in three-dimensional coordinates, vectors and linear dependence, dot and cross product, lines and planes and their relative positions. At the higher level also distances and families of lines.',
          ),
          simulations: ['koordinaten-3d', 'vektoren-3d', 'skalar-vektorprodukt', 'geraden-ebenen', 'lage-abstaende'],
        },
        {
          code: '4.3',
          title: L('Lernbereich Stochastik', 'Probability and statistics'),
          summary: L(
            'Bernoulli-Ketten und Binomialverteilung mit Erwartungswert und Standardabweichung. Auf eA zusätzlich Sigma-Regeln, Prognose- und Konfidenzintervalle und die Normalverteilung.',
            'Bernoulli chains and the binomial distribution with expected value and standard deviation. At the higher level also sigma rules, prediction and confidence intervals and the normal distribution.',
          ),
          simulations: ['binomialverteilung', 'galtonbrett', 'normalverteilung', 'konfidenzintervall'],
        },
      ],
    },
  ],
};
