import { area, L, topic } from './helpers';
import type { Subject } from './types';

/**
 * Lehrplanstruktur Mathematik.
 *
 * Gegliedert nach Themenbereichen (orientiert an den Leitideen der
 * KMK-Bildungsstandards); innerhalb eines Bereichs sind Themen und
 * Simulationen nach Klassenstufe sortiert. Die Klassenstufen richten sich nach
 * dem LehrplanPLUS für das bayerische Gymnasium (G9). Die genaue Zuordnung zu
 * Jahrgangsstufen und Lernbereichen steht in lehrplaene/bayern-gymnasium-mathematik.ts.
 */
export const mathematik: Subject = {
  id: 'mathematik',
  slug: L('mathematik', 'mathematics'),
  title: L('Mathematik', 'Mathematics'),
  description: L(
    'Zahlen, Terme, Geometrie, Funktionen, Analysis und Stochastik zum Anfassen: Parameter verändern und sofort sehen, was passiert.',
    'Numbers, algebra, geometry, functions, calculus and probability you can touch: change parameters and see what happens instantly.',
  ),
  status: 'active',
  areas: [
    area({
      id: 'zahlen',
      slug: L('zahlen-und-operationen', 'numbers-and-operations'),
      title: L('Zahlen und Operationen', 'Numbers and operations'),
      description: L(
        'Ganze Zahlen, Brüche, Dezimalbrüche, Prozente und Wurzeln anschaulich darstellen und verstehen.',
        'Visualising integers, fractions, decimals, percentages and roots.',
      ),
      kmk: ['M-L1', 'M-K4', 'M-K5'],
      topics: [
        topic('ganze-zahlen', L('Natürliche und ganze Zahlen', 'Natural numbers and integers'), [
          {
            id: 'stellenwerte',
            status: 'ready',
            slug: L('stellenwerte-runden', 'place-value-rounding'),
            title: L('Stellenwertsystem und Runden', 'Place value and rounding'),
            summary: L(
              'Zehn Plättchen ergeben einen Zehner, zehn Zehner einen Hunderter. Wer das Bündeln einmal gesehen hat, liest auch Millionen sicher und rundet richtig.',
              'Ten counters make a ten, ten tens make a hundred. Once you have seen the bundling, reading millions and rounding them is no longer a mystery.',
            ),
            grades: [5, 5],
            kmk: ['M-L1', 'M-K4', 'M-K5'],
            keywords: L(
              ['Stellenwerttafel', 'Stellenwert', 'Zehnersystem', 'Bündeln', 'große Zahlen', 'Million', 'Milliarde', 'Zahlwort', 'Runden', 'Zahlenstrahl', 'Nachbarzahl'],
              ['place value chart', 'place value', 'base ten', 'regrouping', 'large numbers', 'million', 'billion', 'number words', 'rounding', 'number line'],
            ),
          },
          {
            id: 'zahlensysteme',
            status: 'ready',
            slug: L('zahlensysteme-zahlschriften', 'number-systems-numerals'),
            title: L('Zahlensysteme und alte Zahlschriften', 'Number systems and ancient numerals'),
            summary: L(
              'Bündle Dinge zu Päckchen und Kisten, schreibe Zahlen zu jeder Basis von 2 bis 16 und vergleiche sie mit römischen, ägyptischen und babylonischen Zahlen. Mit Umrechnen Schritt für Schritt und Übungsaufgaben.',
              'Group objects into packets and crates, write numbers in any base from 2 to 16 and compare them with Roman, Egyptian and Babylonian numerals. With step-by-step conversion and practice tasks.',
            ),
            grades: [5, 8],
            kmk: ['M-L1', 'M-K5', 'M-K6'],
            keywords: L(
              ['Zahlensystem', 'Stellenwertsystem', 'Basis', 'Bündeln', 'Zweiersystem', 'Umrechnen', 'Divisionsverfahren', 'römische Zahlen', 'ägyptische Zahlen', 'babylonische Zahlen', 'Keilschrift', 'Sechzigersystem', 'Maya', 'Zahlschrift', 'Null'],
              ['number system', 'place value system', 'base', 'grouping', 'base two', 'converting', 'repeated division', 'Roman numerals', 'Egyptian numerals', 'Babylonian numerals', 'cuneiform', 'sexagesimal', 'Maya', 'numerals', 'zero'],
            ),
          },
          {
            id: 'zahlengerade',
            status: 'ready',
            slug: L('ganze-zahlen-zahlengerade', 'integers-number-line'),
            title: L('Ganze Zahlen an der Zahlengeraden addieren und subtrahieren', 'Adding and subtracting integers on the number line'),
            summary: L(
              'Ein Frosch hüpft über die Null hinaus ins Minus. Thermometer und Kontostand zeigen, warum minus 3 plus 5 genau 2 ergibt.',
              'A frog hops past zero into the negatives. Thermometers and bank balances show why minus 3 plus 5 makes exactly 2.',
            ),
            grades: [5, 7],
            kmk: ['M-L1', 'M-K4', 'M-K3'],
            keywords: L(
              ['ganze Zahlen', 'negative Zahlen', 'Zahlengerade', 'Pfeilmodell', 'Laufmodell', 'Gegenzahl', 'Betrag', 'Addition', 'Subtraktion', 'Guthaben', 'Schulden', 'Temperatur', 'Meeresspiegel'],
              ['integers', 'negative numbers', 'number line', 'arrow model', 'opposite', 'absolute value', 'addition', 'subtraction', 'credit', 'debt', 'temperature', 'sea level'],
            ),
          },
          {
            id: 'primfaktoren',
            status: 'ready',
            slug: L('primfaktoren-teilbarkeit', 'prime-factors-divisibility'),
            title: L('Primfaktorzerlegung und Teilbarkeit', 'Prime factorisation and divisibility'),
            summary: L(
              'Zerlege Zahlen in ihre Primfaktoren, prüfe Teilbarkeitsregeln und finde Primzahlen mit einem Sieb. Daraus ergeben sich auch ggT und kgV.',
              'Break numbers down into prime factors, check divisibility rules and find primes with a sieve. This also gives you the gcd and the lcm.',
            ),
            grades: [5, 6],
            kmk: ['M-L1', 'M-K1', 'M-K5'],
            keywords: L(
              ['Primzahl', 'Primfaktorzerlegung', 'Faktorbaum', 'Teiler', 'Teilbarkeitsregeln', 'Quersumme', 'Sieb des Eratosthenes', 'ggT', 'kgV', 'Potenz', 'teilerfremd'],
              ['prime number', 'prime factorisation', 'factor tree', 'divisor', 'divisibility rules', 'digit sum', 'sieve of Eratosthenes', 'gcd', 'lcm', 'power', 'coprime'],
            ),
          },
          {
            id: 'zehnerpotenzen',
            status: 'ready',
            slug: L('zehnerpotenzen-groessenordnungen', 'powers-of-ten-orders-of-magnitude'),
            title: L('Potenzen, Zehnerpotenzen und Größenordnungen', 'Powers, powers of ten and orders of magnitude'),
            summary: L(
              'Vom Sandkorn bis zur Erde in Zehnerschritten. Unterwegs wird klar, warum 10⁶ eine Million ist und wie man winzige Zahlen schreibt.',
              'From a grain of sand to the Earth in steps of ten. Along the way it becomes clear why 10⁶ is a million and how to write tiny numbers.',
            ),
            grades: [5, 9],
            kmk: ['M-L1', 'M-L2', 'M-K4', 'M-K5'],
            keywords: L(
              ['Potenz', 'Zehnerpotenz', 'Grundzahl', 'Hochzahl', 'Exponent', 'Basis', 'Größenordnung', 'Maßstab', 'Million', 'Milliarde', 'wissenschaftliche Schreibweise', 'Längeneinheiten', 'Kilometer', 'Millimeter'],
              ['power', 'power of ten', 'base', 'exponent', 'order of magnitude', 'scale', 'million', 'billion', 'scientific notation', 'standard form', 'units of length', 'kilometre', 'millimetre'],
            ),
          },
        ]),
        topic('brueche', L('Brüche und Dezimalbrüche', 'Fractions and decimals'), [
          {
            id: 'vorzeichenregeln',
            status: 'ready',
            slug: L('vorzeichenregeln-multiplizieren-dividieren', 'sign-rules-multiplying-dividing'),
            title: L('Vorzeichenregeln beim Multiplizieren und Dividieren', 'Sign rules for multiplying and dividing'),
            summary: L(
              'Warum ist minus mal minus plus? Sprünge am Zahlenstrahl, ein Muster, das über die Null weiterläuft, gestrichene Schuldscheine und ein Blick zurück auf die Temperatur liefern Antworten. Mit Plättchen zum Addieren und Subtrahieren, Einmaleins-Tafel, vielen Faktoren, Potenzen und Übungsaufgaben.',
              'Why is minus times minus plus? Jumps on the number line, a pattern that runs on past zero, cancelled IOUs and a look back at the temperature give answers. With counters for adding and subtracting, a times table, many factors, powers and practice tasks.',
            ),
            grades: [5, 8],
            kmk: ['M-L1', 'M-K1', 'M-K4'],
            keywords: L(
              ['Vorzeichenregel', 'minus mal minus', 'negative Zahlen', 'ganze Zahlen', 'rationale Zahlen', 'Multiplikation', 'Division', 'Permanenzprinzip', 'Schuldenmodell', 'Gegenzahl', 'Zahlenstrahl'],
              ['sign rules', 'minus times minus', 'negative numbers', 'integers', 'rational numbers', 'multiplication', 'division', 'permanence principle', 'debt model', 'opposite number', 'number line'],
            ),
          },
          {
            id: 'bruchteile',
            status: 'ready',
            slug: L('bruchteile', 'fractions'),
            title: L('Bruchteile darstellen', 'Representing fractions'),
            summary: L(
              'Was bedeutet ein Bruch? Pizza, Kuchen, Messbecher und Schokolade zeigen es. Du teilst gerecht, findest das Ganze, rechnest mit Minuten und Euro und prüfst, ob ein Viertel wirklich ein Viertel ist.',
              'What does a fraction mean? Pizza, cake, a measuring jug and chocolate show you. You share fairly, find the whole, work with minutes and euros and check whether a quarter really is a quarter.',
            ),
            grades: [5, 6],
            kmk: ['M-L1', 'M-K4', 'M-K5'],
            keywords: L(
              ['Bruch', 'Bruchteil', 'Zähler', 'Nenner', 'erweitern', 'kürzen', 'Dezimalbruch', 'periodisch', 'Prozent', 'gemischte Zahl', 'unechter Bruch', 'gerecht teilen', 'Bruchteil einer Größe', 'das Ganze', 'Viertelstunde', 'Messbecher'],
              ['fraction', 'numerator', 'denominator', 'equivalent fractions', 'reduce', 'decimal', 'recurring decimal', 'percentage', 'mixed number', 'improper fraction', 'fair sharing', 'fraction of a quantity', 'the whole', 'quarter of an hour', 'measuring jug'],
            ),
            thumb: 'fraction',
          },
          {
            id: 'brueche-vergleichen',
            status: 'ready',
            slug: L('brueche-erweitern-kuerzen-vergleichen', 'equivalent-fractions-comparing'),
            title: L('Brüche erweitern, kürzen und vergleichen', 'Equivalent fractions and comparing'),
            summary: L(
              'Vergleiche zwei Brüche als Streifen oder Kreise. Beim Erweitern werden die Stücke feiner, der Anteil bleibt aber gleich.',
              'Compare two fractions as bars or circles. When you expand a fraction, the pieces get smaller but the amount stays the same.',
            ),
            grades: [5, 6],
            kmk: ['M-L1', 'M-K4', 'M-K1'],
            keywords: L(
              ['Bruch', 'erweitern', 'kürzen', 'vergleichen', 'gleichnamig', 'Hauptnenner', 'kgV', 'ggT', 'gleichwertige Brüche', 'Bruchwand', 'Zahlenstrahl', 'ordnen'],
              ['fraction', 'equivalent fractions', 'expand', 'reduce', 'simplify', 'compare', 'common denominator', 'lcm', 'gcd', 'fraction wall', 'number line', 'ordering'],
            ),
          },
          {
            id: 'dezimalbrueche',
            status: 'ready',
            slug: L('endliche-periodische-dezimalbrueche', 'terminating-repeating-decimals'),
            title: L('Endliche und periodische Dezimalbrüche', 'Terminating and repeating decimals'),
            summary: L(
              'Warum endet 1/4 als Dezimalzahl, 1/3 aber nie? Die schriftliche Division verrät es, sobald sich ein Rest wiederholt.',
              'Why does 1/4 end as a decimal but 1/3 never does? Long division gives it away as soon as a remainder repeats.',
            ),
            grades: [6, 6],
            kmk: ['M-L1', 'M-K5', 'M-K1', 'M-K4'],
            keywords: L(
              ['Dezimalbruch', 'endlich', 'periodisch', 'Periode', 'Vorperiode', 'Periodenstrich', 'schriftliche Division', 'Rest', 'Primfaktoren', 'Nenner', 'Zehnerpotenz', 'Stellenwert'],
              ['decimal', 'terminating decimal', 'repeating decimal', 'recurring decimal', 'period', 'long division', 'remainder', 'prime factors', 'denominator', 'power of ten', 'place value'],
            ),
          },
          {
            id: 'brueche-rechnen',
            status: 'ready',
            slug: L('brueche-multiplizieren-dividieren', 'multiplying-dividing-fractions'),
            title: L('Brüche multiplizieren und dividieren am Rechteckmodell', 'Multiplying and dividing fractions with area models'),
            summary: L(
              'Zwei Streifen überlagern sich in einem Rechteck: Die gemeinsame Fläche ist das Produkt der Brüche. Auch das Teilen durch einen Bruch wird anschaulich.',
              'Two strips overlap in a rectangle: the shared area is the product of the fractions. Dividing by a fraction is shown visually as well.',
            ),
            grades: [6, 6],
            kmk: ['M-L1', 'M-K4', 'M-K1', 'M-K5'],
            keywords: L(
              ['Bruch', 'multiplizieren', 'dividieren', 'Rechteckmodell', 'Flächenmodell', 'von', 'Anteil', 'kürzen', 'über Kreuz kürzen', 'Kehrwert', 'Messen', 'Aufteilen', 'gemeinsamer Nenner'],
              ['fraction', 'multiply', 'divide', 'area model', 'rectangle model', 'of', 'cancel', 'cross-cancel', 'reciprocal', 'measuring', 'quotative division', 'common denominator'],
            ),
          },
        ]),
        topic('prozente', L('Prozentrechnung', 'Percentages'), [
          {
            id: 'prozentstreifen',
            status: 'ready',
            slug: L('prozentstreifen', 'percentage-bar'),
            title: L('Prozentstreifen', 'Percentage bar'),
            summary: L(
              'Rabatt, Mehrwertsteuer, Umfrage: Auf einem einzigen Streifen liegen Grundwert, Prozentsatz und Prozentwert übereinander.',
              'Discounts, VAT, surveys: one single bar holds the base value, the percentage and the part, one above the other.',
            ),
            grades: [6, 7],
            kmk: ['M-L1', 'M-L2', 'M-K3', 'M-K4'],
            keywords: L(
              ['Prozent', 'Prozentrechnung', 'Prozentstreifen', 'Grundwert', 'Prozentwert', 'Prozentsatz', 'Dreisatz', 'Hunderterfeld', 'Rabatt', 'Preiserhöhung', 'vermehrter Grundwert', 'verminderter Grundwert', 'Mehrwertsteuer', 'Zinsen', 'Umfrage', 'Anteil', 'Bruch'],
              ['percent', 'percentage', 'percentage bar', 'base value', 'rate', 'rule of three', 'hundred square', 'discount', 'price increase', 'VAT', 'interest', 'survey', 'share', 'fraction'],
            ),
          },
        ]),
        topic('reelle-zahlen', L('Wurzeln und reelle Zahlen', 'Roots and real numbers'), [
          {
            id: 'quadratwurzel',
            status: 'ready',
            slug: L('quadratwurzel-heron-verfahren', 'square-roots-herons-method'),
            title: L('Quadratwurzeln und das Heron-Verfahren', 'Square roots and Heron’s method'),
            summary: L(
              'Aus einem Rechteck wird Schritt für Schritt ein Quadrat mit derselben Fläche. Das Verfahren ist fast 2000 Jahre alt und landet erstaunlich schnell bei √2.',
              'Step by step, a rectangle turns into a square with the same area. The method is almost 2000 years old and reaches √2 surprisingly quickly.',
            ),
            grades: [7, 10],
            kmk: ['M-L1', 'M-K1', 'M-K4', 'M-K5'],
            keywords: L(
              ['Quadratwurzel', 'Wurzel', 'Heron-Verfahren', 'Intervallschachtelung', 'Näherungsverfahren', 'irrationale Zahl', 'reelle Zahlen', 'Radikand', 'Quadratzahl', 'Mittelwert', 'teilweise Wurzelziehen', 'Wurzel 2', 'Widerspruchsbeweis', 'Diagonale', 'Kästchenpapier'],
              ['square root', 'root', 'Heron’s method', 'Babylonian method', 'nested intervals', 'approximation', 'irrational number', 'real numbers', 'radicand', 'perfect square', 'simplifying roots', 'root 2', 'proof by contradiction', 'diagonal'],
            ),
          },
          {
            id: 'potenzgesetze',
            status: 'ready',
            slug: L('potenzgesetze-wurzelgesetze', 'laws-of-exponents-roots'),
            title: L('Potenz- und Wurzelgesetze', 'Laws of exponents and roots'),
            summary: L(
              'Faktor-Kacheln zeigen, warum aᵐ · aⁿ = aᵐ⁺ⁿ gilt, wie sich beim Teilen Faktoren wegkürzen und woher a⁰ = 1 und negative Exponenten kommen. Gebrochene Exponenten werden zu Wurzeln, ein Termumformer nennt bei jedem Schritt das Gesetz.',
              'Factor tiles show why aᵐ · aⁿ = aᵐ⁺ⁿ holds, how factors cancel when dividing and where a⁰ = 1 and negative exponents come from. Fractional exponents become roots, and a term simplifier names the law at every step.',
            ),
            grades: [8, 10],
            kmk: ['M-L1', 'M-L2', 'M-K5', 'M-K1'],
            keywords: L(
              ['Potenzgesetze', 'Wurzelgesetze', 'Potenz', 'Basis', 'Exponent', 'Hochzahl', 'negativer Exponent', 'Exponent null', 'gebrochener Exponent', 'rationaler Exponent', 'n-te Wurzel', 'Kubikwurzel', 'Terme vereinfachen', 'Potenzen multiplizieren', 'Potenzen dividieren', 'Potenz potenzieren', 'Primfaktoren'],
              ['laws of exponents', 'laws of roots', 'power', 'base', 'exponent', 'negative exponent', 'zero exponent', 'fractional exponent', 'rational exponent', 'n-th root', 'cube root', 'simplifying terms', 'multiplying powers', 'dividing powers', 'power of a power', 'prime factors'],
            ),
          },
        ]),
        topic('komplexe-zahlen', L('Komplexe Zahlen', 'Complex numbers'), [
          {
            id: 'komplexe-zahlen',
            status: 'ready',
            slug: L('komplexe-zahlen', 'complex-numbers'),
            title: L('Komplexe Zahlen in der Zahlenebene', 'Complex numbers in the plane'),
            summary: L(
              'Mit i² = −1 bekommt jede quadratische Gleichung Lösungen. In der Gaußschen Zahlenebene wird Addieren zum Verschieben und Malnehmen zum Drehstrecken – mit Polarform, n-ten Wurzeln als regelmäßigem Vieleck und der Matrix, die dasselbe tut.',
              'With i² = −1 every quadratic equation has solutions. In the complex plane adding becomes shifting and multiplying becomes rotating and scaling – with polar form, n-th roots as a regular polygon and the matrix that does the same.',
            ),
            grades: [10, 13],
            kmk: ['M-L1', 'M-L4', 'M-K5', 'M-K4'],
            keywords: L(
              ['komplexe Zahlen', 'imaginäre Einheit', 'i² = −1', 'Gaußsche Zahlenebene', 'Realteil', 'Imaginärteil', 'Betrag', 'Argument', 'Polarform', 'Exponentialform', 'Euler', 'konjugiert komplex', 'Drehstreckung', 'Moivre', 'n-te Wurzel', 'Einheitswurzeln', 'quadratische Gleichung', 'negative Diskriminante', 'Matrixdarstellung', 'Zahlbereichserweiterung'],
              ['complex numbers', 'imaginary unit', 'i² = −1', 'complex plane', 'Argand diagram', 'real part', 'imaginary part', 'modulus', 'argument', 'polar form', 'exponential form', 'Euler', 'complex conjugate', 'rotation and scaling', 'de Moivre', 'n-th root', 'roots of unity', 'quadratic equation', 'negative discriminant', 'matrix representation'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'terme',
      slug: L('terme-und-gleichungen', 'terms-and-equations'),
      title: L('Terme und Gleichungen', 'Terms and equations'),
      description: L(
        'Die Struktur von Termen sichtbar machen, Termumformungen geometrisch deuten und Gleichungen lösen – rechnerisch und grafisch.',
        'Make the structure of terms visible, interpret algebraic manipulation geometrically and solve equations algebraically and graphically.',
      ),
      kmk: ['M-L1', 'M-L3', 'M-K5'],
      topics: [
        topic('terme', L('Terme', 'Terms'), [
          {
            id: 'termbaum',
            status: 'ready',
            slug: L('termbaum', 'expression-tree'),
            title: L('Termbaum: die Struktur von Termen', 'Expression trees: the structure of terms'),
            summary: L(
              'Ein Term, als Baum gezeichnet: Was unten hängt, wird zuerst gerechnet. Punkt vor Strich ist plötzlich keine Regel mehr, sondern sichtbar.',
              'An expression drawn as a tree: whatever hangs lowest is calculated first. The order of operations stops being a rule and becomes visible.',
            ),
            grades: [5, 7],
            kmk: ['M-L1', 'M-K5', 'M-K4'],
            keywords: L(
              ['Termbaum', 'Rechenbaum', 'Rechenreihenfolge', 'Punkt vor Strich', 'Klammer', 'Potenz', 'Termart', 'Summe', 'Differenz', 'Produkt', 'Quotient', 'Termgliederung', 'Variable', 'Termwert'],
              ['expression tree', 'order of operations', 'brackets', 'power', 'sum', 'difference', 'product', 'quotient', 'variable', 'evaluate', 'BODMAS', 'PEMDAS'],
            ),
          },
          {
            id: 'binomische-formeln',
            status: 'ready',
            slug: L('binomische-formeln', 'binomial-formulas'),
            title: L('Binomische Formeln am Quadrat', 'Binomial formulas with squares'),
            summary: L(
              'Die drei binomischen Formeln als Flächen: Ein Quadrat zerfällt in kleinere Quadrate und Rechtecke. Auch dabei: Malkreuz, eine wachsende Terrasse, ein Puzzle zum vollständigen Quadrat, ein Holzwürfel (a + b)³, Kopfrechentricks, quadratische Ergänzung und Aufgaben auf zwei Niveaus.',
              'The three binomial formulas as areas: a square splits into smaller squares and rectangles. Also: a multiplication grid, a growing patio, a puzzle on perfect squares, the wooden cube (a + b)³, mental arithmetic tricks, completing the square and exercises on two levels.',
            ),
            grades: [7, 9],
            kmk: ['M-L3', 'M-K1', 'M-K4'],
            keywords: L(
              ['binomische Formel', 'Quadrat', 'Flächenmodell', 'ausmultiplizieren', 'Term', 'a plus b', 'Differenz', 'Malkreuz', 'quadratische Ergänzung', 'faktorisieren'],
              ['binomial formula', 'square', 'area model', 'expand', 'expression', 'difference of squares', 'multiplication grid', 'completing the square', 'factorise'],
            ),
            thumb: 'binomial',
          },
        ]),
        topic('gleichungen', L('Gleichungen und Gleichungssysteme', 'Equations and systems of equations'), [
          {
            id: 'ungleichungen',
            status: 'ready',
            slug: L('lineare-ungleichungen', 'linear-inequalities'),
            title: L('Lineare Ungleichungen lösen', 'Solving linear inequalities'),
            summary: L(
              'Wann ist 2x + 1 kleiner als 7? Zwei Geraden, eine Waage und der Zahlenstrahl zeigen alle Lösungen, die Umformungen samt umgedrehtem Zeichen stehen daneben. Am gespiegelten Zahlenstrahl sieht man, warum sich das Zeichen umdreht. Außerdem: Bedingungen mit „und“ und „oder“, Tarife und Aufzüge aus dem Alltag, Halbebenen und ein Übungsmodus.',
              'When is 2x + 1 less than 7? Two lines, a balance and the number line show all solutions, with the transformation steps including the reversed sign. A mirrored number line shows why the sign reverses. Also: conditions with “and” and “or”, plans and lifts from everyday life, half-planes and a practice mode.',
            ),
            grades: [6, 9],
            kmk: ['M-L4', 'M-L1', 'M-K5'],
            keywords: L(
              ['Ungleichung', 'lineare Ungleichung', 'Lösungsmenge', 'Äquivalenzumformung', 'Relationszeichen', 'kleiner', 'größer', 'Zeichen umdrehen', 'Zahlenstrahl', 'Intervall', 'Probe', 'Tarifvergleich', 'Doppelungleichung', 'Intervall', 'Halbebene', 'und', 'oder', 'Waage'],
              ['inequality', 'linear inequality', 'solution set', 'equivalent transformation', 'inequality sign', 'less than', 'greater than', 'reverse the sign', 'number line', 'interval', 'check', 'comparing tariffs', 'compound inequality', 'interval', 'half-plane', 'and', 'or', 'balance'],
            ),
          },
          {
            id: 'waagemodell',
            status: 'ready',
            slug: L('waagemodell', 'balance-model'),
            title: L('Lineare Gleichungen am Waagemodell', 'Linear equations with a balance model'),
            summary: L(
              'Lineare Gleichungen auf einer Balkenwaage lösen: Was du auf beiden Seiten gleich machst, hält die Waage im Gleichgewicht.',
              'Solve linear equations on a balance: whatever you do to both sides keeps the scale balanced.',
            ),
            grades: [7, 7],
            kmk: ['M-L3', 'M-K5', 'M-K3', 'M-K4'],
            keywords: L(
              ['Gleichung', 'lineare Gleichung', 'Waagemodell', 'Balkenwaage', 'Äquivalenzumformung', 'Lösungsmenge', 'Probe', 'Variable', 'Gleichgewicht', 'Umformung'],
              ['equation', 'linear equation', 'balance model', 'equivalent transformation', 'solution set', 'check', 'variable', 'solving equations'],
            ),
          },
          {
            id: 'lgs-grafisch',
            status: 'ready',
            slug: L('lgs-grafisch', 'linear-systems-graphically'),
            title: L('Lineare Gleichungssysteme grafisch lösen', 'Solving linear systems graphically'),
            summary: L(
              'Zwei Gleichungen sind zwei Geraden. Ihr Schnittpunkt ist die Lösung, die du ablesen und durch Einsetzen prüfen kannst. Mit Rechnung Schritt für Schritt, einem Obsteinkauf, Auto und Fahrrad und Aufgaben.',
              'Two equations are two lines. Their point of intersection is the solution, which you can read off and check. With step-by-step calculation, a fruit purchase, a car and a bike, and exercises.',
            ),
            grades: [8, 10],
            kmk: ['M-L3', 'M-K4', 'M-K3', 'M-K5'],
            keywords: L(
              ['lineares Gleichungssystem', 'LGS', 'Schnittpunkt', 'grafisches Lösungsverfahren', 'Gerade', 'parallel', 'identisch', 'Lösungsmenge', 'Probe', 'Gleichsetzungsverfahren', 'Einsetzungsverfahren', 'Additionsverfahren', 'Treffpunkt', 'Tarifvergleich'],
              ['system of linear equations', 'simultaneous equations', 'intersection', 'graphical method', 'line', 'parallel', 'coincident', 'solution set', 'check', 'substitution', 'elimination', 'tariff comparison'],
            ),
          },
          {
            id: 'lineare-optimierung',
            status: 'ready',
            slug: L('lineare-optimierung', 'linear-programming'),
            title: L('Lineare Optimierung', 'Linear programming'),
            summary: L(
              'Wie viele Tische und Stühle bringen den größten Gewinn? Aus Texten werden Ungleichungen, daraus ein Planungsvieleck und eine Zielgerade. Mit ganzen Zahlen, Sonderfällen und Übungsaufgaben.',
              'How many tables and chairs bring the biggest profit? Texts become inequalities, then a feasible polygon and an objective line. With whole numbers, special cases and practice tasks.',
            ),
            grades: [8, 10],
            kmk: ['M-L4', 'M-K3', 'M-K2', 'M-K4'],
            keywords: L(
              ['lineare Optimierung', 'Planungsvieleck', 'Planungsbereich', 'Ungleichungssystem', 'Halbebene', 'Zielfunktion', 'Zielgerade', 'Maximum', 'Minimum', 'Gewinn', 'Kosten', 'Nebenbedingungen', 'ganzzahlig'],
              ['linear programming', 'feasible region', 'feasible polygon', 'system of inequalities', 'half-plane', 'objective function', 'objective line', 'maximum', 'minimum', 'profit', 'cost', 'constraints', 'integer'],
            ),
          },
          {
            id: 'gleichungen-grafisch',
            status: 'ready',
            slug: L('gleichungen-grafisch-loesen', 'solving-equations-graphically'),
            title: L('Gleichungen grafisch lösen: Schnittpunkte von Graphen', 'Solving equations graphically: intersections of graphs'),
            summary: L(
              'Zeichne beide Seiten einer Gleichung als Graphen. Die Lösungen liegen dort, wo sich die Graphen schneiden.',
              'Draw both sides of an equation as graphs. The solutions are where the graphs cross.',
            ),
            grades: [8, 11],
            kmk: ['M-L3', 'M-K4', 'M-K5', 'M-K2'],
            keywords: L(
              ['Gleichung', 'grafisches Lösen', 'Schnittpunkt', 'Schnittstelle', 'Lösungsmenge', 'Bruchgleichung', 'quadratische Gleichung', 'Betragsgleichung', 'Differenzfunktion', 'Nullstelle', 'Berührpunkt', 'Intervallhalbierung', 'Intervallschachtelung', 'Näherung', 'Definitionsmenge'],
              ['equation', 'solving graphically', 'intersection', 'solution set', 'fractional equation', 'quadratic equation', 'absolute value equation', 'difference function', 'zero', 'root', 'touching point', 'bisection', 'nested intervals', 'approximation', 'domain'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'geometrie',
      slug: L('geometrie', 'geometry'),
      title: L('Geometrie', 'Geometry'),
      description: L(
        'Figuren, Symmetrie, Winkel, Dreiecke, Ähnlichkeit und Trigonometrie dynamisch konstruieren und untersuchen.',
        'Construct and investigate figures, symmetry, angles, triangles, similarity and trigonometry dynamically.',
      ),
      kmk: ['M-L4', 'M-K1', 'M-K4'],
      topics: [
        topic('grundbegriffe', L('Grundbegriffe der Geometrie', 'Basic geometric concepts'), [
          {
            id: 'koordinaten-lage',
            status: 'ready',
            slug: L('koordinatensystem-lagebeziehungen', 'coordinates-relative-positions'),
            title: L('Punkte, Geraden und Kreise: Lagebeziehungen', 'Points, lines and circles: relative positions'),
            summary: L(
              'Punkte im Koordinatensystem setzen und ablesen, Strecken und Geraden zeichnen und prüfen, ob sie parallel oder senkrecht sind.',
              'Place and read points in a coordinate system, draw segments and lines and check whether they are parallel or perpendicular.',
            ),
            grades: [5, 8],
            kmk: ['M-L4', 'M-K4', 'M-K5'],
            keywords: L(
              ['Koordinatensystem', 'Punkt', 'Strecke', 'Halbgerade', 'Gerade', 'parallel', 'senkrecht', 'Abstand', 'Lot', 'Geodreieck', 'Kreis', 'Radius', 'Durchmesser', 'Tangente', 'Sekante', 'Passante'],
              ['coordinate plane', 'point', 'segment', 'ray', 'line', 'parallel', 'perpendicular', 'distance', 'set square', 'circle', 'radius', 'diameter', 'tangent', 'secant'],
            ),
          },
          {
            id: 'winkel-messen',
            status: 'ready',
            slug: L('winkel-schaetzen-messen', 'estimating-measuring-angles'),
            title: L('Winkel schätzen und messen', 'Estimating and measuring angles'),
            summary: L(
              'Geodreieck anlegen, Nullpunkt treffen, richtige Skala ablesen. Im Schätzspiel zeigt sich dann, wie gut das Auge schon misst.',
              'Line up the protractor, hit the zero point, read the right scale. The estimation game then shows how well your eye already measures.',
            ),
            grades: [5, 5],
            kmk: ['M-L2', 'M-L4', 'M-K5'],
            keywords: L(
              ['Winkel', 'Scheitel', 'Schenkel', 'Geodreieck', 'Winkelmesser', 'spitzer Winkel', 'rechter Winkel', 'stumpfer Winkel', 'gestreckter Winkel', 'überstumpfer Winkel', 'Vollwinkel', 'Grad', 'schätzen'],
              ['angle', 'vertex', 'arm', 'set square', 'protractor', 'acute angle', 'right angle', 'obtuse angle', 'straight angle', 'reflex angle', 'full angle', 'degree', 'estimate'],
            ),
          },
          {
            id: 'vierecke',
            status: 'ready',
            slug: L('haus-der-vierecke', 'family-of-quadrilaterals'),
            title: L('Das Haus der Vierecke', 'The family of quadrilaterals'),
            summary: L(
              'Eine Ecke verschoben, und aus dem Quadrat wird ein Drachen. Wann trägt ein Viereck welchen Namen?',
              'Move one corner and the square becomes a kite. When does a quadrilateral get which name?',
            ),
            grades: [5, 7],
            kmk: ['M-L4', 'M-K1', 'M-K4', 'M-K5'],
            keywords: L(
              ['Viereck', 'Haus der Vierecke', 'Quadrat', 'Rechteck', 'Raute', 'Parallelogramm', 'Trapez', 'gleichschenkliges Trapez', 'Drachenviereck', 'parallel', 'Symmetrieachse', 'punktsymmetrisch', 'Diagonale', 'Eigenschaften'],
              ['quadrilateral', 'square', 'rectangle', 'rhombus', 'parallelogram', 'trapezium', 'trapezoid', 'isosceles trapezium', 'kite', 'parallel', 'line of symmetry', 'point symmetry', 'diagonal', 'properties'],
            ),
          },
          {
            id: 'optische-taeuschungen',
            status: 'ready',
            slug: L('optische-taeuschungen', 'optical-illusions'),
            title: L('Optische Täuschungen', 'Optical illusions'),
            summary: L(
              'Längen, Größen und parallele Linien nachmessen statt dem Auge trauen; unmögliche Figuren, Kippfiguren, Tangram und das verschwundene Quadrat.',
              'Measure lengths, sizes and parallel lines instead of trusting your eye; impossible figures, ambiguous figures, tangram and the vanishing square.',
            ),
            grades: [5, 7],
            kmk: ['M-L4', 'M-L2', 'M-K4', 'M-K5'],
            keywords: L(
              ['optische Täuschung', 'Müller-Lyer', 'Ebbinghaus', 'Zöllner', 'Hering', 'Kaffeehauswand', 'Poggendorff', 'parallel', 'messen', 'Penrose-Dreieck', 'unmögliche Figur', 'Necker-Würfel', 'Tangram', 'Legespiel', 'verschwundenes Quadrat', 'Kongruenz', 'Flächeninhalt', 'Steigung'],
              ['optical illusion', 'Müller-Lyer', 'Ebbinghaus', 'Zöllner', 'Hering', 'café wall', 'Poggendorff', 'parallel', 'measuring', 'Penrose triangle', 'impossible figure', 'Necker cube', 'tangram', 'tiling puzzle', 'missing square', 'congruence', 'area', 'slope'],
            ),
          },
        ]),
        topic('symmetrie', L('Symmetrie und Konstruktionen', 'Symmetry and constructions'), [
          {
            id: 'spiegelung',
            status: 'ready',
            slug: L('achsen-und-punktspiegelung', 'reflections-line-point'),
            title: L('Achsen- und Punktspiegelung', 'Reflections in a line and in a point'),
            summary: L(
              'Achse oder Punkt: Die Figur klappt um, und jeder Konstruktionsschritt mit dem Geodreieck bleibt sichtbar.',
              'In a line or in a point: the shape flips over, and every construction step with the set square stays visible.',
            ),
            grades: [5, 8],
            kmk: ['M-L4', 'M-K1', 'M-K4', 'M-K5'],
            keywords: L(
              ['Achsenspiegelung', 'Punktspiegelung', 'Spiegelachse', 'Symmetriezentrum', 'achsensymmetrisch', 'punktsymmetrisch', 'Symmetrieachse', 'Umlaufsinn', 'Fixpunkt', 'Fixgerade', 'Lot', 'Drehung um 180°', 'Konstruktion'],
              ['reflection', 'line of symmetry', 'point symmetry', 'centre of symmetry', 'mirror line', 'orientation', 'fixed point', 'fixed line', 'half turn', 'construction'],
            ),
          },
          {
            id: 'mittelsenkrechte',
            status: 'ready',
            slug: L('mittelsenkrechte-winkelhalbierende', 'perpendicular-and-angle-bisectors'),
            title: L('Mittelsenkrechte und Winkelhalbierende', 'Perpendicular bisector and angle bisector'),
            summary: L(
              'Ein Punkt, der von A und B gleich weit entfernt ist, liegt nie zufällig: Die Mittelsenkrechte zeigt sich, bevor man sie mit dem Zirkel zieht.',
              'A point equally far from A and B never lies there by chance: the perpendicular bisector appears before you draw it with compasses.',
            ),
            grades: [6, 7],
            kmk: ['M-L4', 'M-K1', 'M-K4', 'M-K5'],
            keywords: L(
              ['Mittelsenkrechte', 'Winkelhalbierende', 'Ortslinie', 'Abstand', 'gleich weit entfernt', 'Mittelpunkt', 'Lot', 'Zirkel', 'Lineal', 'Konstruktion', 'Grundkonstruktion', 'Umkreis', 'Umkreismittelpunkt', 'Drachenviereck'],
              ['perpendicular bisector', 'angle bisector', 'locus', 'distance', 'equidistant', 'midpoint', 'perpendicular', 'compasses', 'ruler', 'construction', 'circumcircle', 'circumcentre', 'kite'],
            ),
          },
        ]),
        topic('winkel', L('Winkel an Figuren', 'Angles in figures'), [
          {
            id: 'winkel-geradenkreuzung',
            status: 'ready',
            slug: L('winkel-an-geradenkreuzungen', 'angles-at-intersecting-lines'),
            title: L('Winkel an Geradenkreuzungen', 'Angles at intersecting lines'),
            summary: L(
              'Zwei Geraden kreuzen sich, eine dreht sich. Welche Winkel bleiben gleich? An Parallelen heißen sie Stufen- und Wechselwinkel.',
              'Two lines cross and one of them turns. Which angles stay equal? At parallel lines they are called corresponding and alternate angles.',
            ),
            grades: [5, 7],
            kmk: ['M-L4', 'M-K1', 'M-K2', 'M-K5'],
            keywords: L(
              ['Scheitelwinkel', 'Nebenwinkel', 'Stufenwinkel', 'Wechselwinkel', 'Nachbarwinkel', 'F-Winkel', 'Z-Winkel', 'E-Winkel', 'Geradenkreuzung', 'Doppelkreuzung', 'parallele Geraden', 'Querlinie', 'Schnittwinkel', 'begründen'],
              ['vertical angles', 'adjacent angles', 'corresponding angles', 'alternate angles', 'co-interior angles', 'F angles', 'Z angles', 'intersecting lines', 'transversal', 'parallel lines', 'angle of intersection', 'reasoning'],
            ),
          },
          {
            id: 'winkelsumme',
            status: 'ready',
            slug: L('innenwinkelsumme', 'angle-sum'),
            title: L('Innenwinkelsumme in Dreieck und Vieleck', 'Angle sum in triangles and polygons'),
            summary: L(
              'Drei Ecken abreißen, aneinanderlegen, fertig ist die gerade Linie: 180°, bei jedem Dreieck. Beim Viereck sind es dann 360°.',
              'Tear off three corners, put them side by side, and you get a straight line: 180°, for every triangle. A quadrilateral gives 360°.',
            ),
            grades: [6, 7],
            kmk: ['M-L4', 'M-K1', 'M-K6'],
            keywords: L(
              ['Innenwinkelsumme', 'Winkelsumme', 'Dreieck', 'Vieleck', 'n-Eck', 'Wechselwinkel', 'Parallele', 'gestreckter Winkel', 'Außenwinkel', 'regelmäßiges Vieleck', 'konvex', 'Beweis'],
              ['angle sum', 'interior angles', 'triangle', 'polygon', 'n-gon', 'alternate angles', 'parallel', 'straight angle', 'exterior angle', 'regular polygon', 'convex', 'proof'],
            ),
          },
        ]),
        topic('dreiecke', L('Dreiecke', 'Triangles'), [
          {
            id: 'dreieckskonstruktion',
            status: 'ready',
            slug: L('dreieckskonstruktion-kongruenzsaetze', 'constructing-triangles-congruence'),
            title: L('Kongruenzsätze und Dreieckskonstruktionen', 'Congruence and constructing triangles'),
            summary: L(
              'Konstruiere Dreiecke aus drei gegebenen Stücken mit Lineal und Zirkel, Schritt für Schritt wie im Heft. Manchmal gibt es keine, eine oder zwei Lösungen.',
              'Construct triangles from three given parts with ruler and compass, step by step as in your exercise book. Sometimes there are no, one or two solutions.',
            ),
            grades: [6, 8],
            kmk: ['M-L4', 'M-K1', 'M-K4', 'M-K5'],
            keywords: L(
              ['Kongruenz', 'Kongruenzsatz', 'SSS', 'SWS', 'WSW', 'SsW', 'SSW', 'WWW', 'Dreieckskonstruktion', 'Planfigur', 'Zirkel', 'Geodreieck', 'Dreiecksungleichung', 'eindeutig', 'Konstruktionsbeschreibung', 'Kreis', 'Schnittpunkt', 'Winkelsumme', 'ähnlich'],
              ['congruence', 'congruence criterion', 'SSS', 'SAS', 'ASA', 'SSA', 'AAA', 'constructing triangles', 'sketch', 'compasses', 'set square', 'triangle inequality', 'unique', 'construction steps', 'circle', 'intersection', 'angle sum', 'similar'],
            ),
          },
          {
            id: 'besondere-linien',
            status: 'ready',
            slug: L('besondere-linien-im-dreieck', 'special-lines-in-a-triangle'),
            title: L('Umkreis, Inkreis und besondere Linien im Dreieck', 'Circumcircle, incircle and special lines in a triangle'),
            summary: L(
              'Konstruiere die besonderen Linien im Dreieck. Je drei davon schneiden sich immer in einem Punkt, zum Beispiel im Mittelpunkt von Umkreis und Inkreis.',
              'Construct the special lines in a triangle. Each set of three always meets in one point, for example at the centre of the circumcircle or the incircle.',
            ),
            grades: [6, 8],
            kmk: ['M-L4', 'M-K1', 'M-K4', 'M-K5'],
            keywords: L(
              ['Mittelsenkrechte', 'Umkreis', 'Umkreismittelpunkt', 'Winkelhalbierende', 'Inkreis', 'Inkreismittelpunkt', 'Seitenhalbierende', 'Schwerpunkt', 'Höhe', 'Höhenschnittpunkt', 'Euler-Gerade', 'Dreieck', 'Ortslinie', 'Konstruktion', 'Zirkel', 'Geodreieck', 'Thaleskreis'],
              ['perpendicular bisector', 'circumcircle', 'circumcentre', 'angle bisector', 'incircle', 'incentre', 'median', 'centroid', 'altitude', 'orthocentre', 'Euler line', 'triangle', 'locus', 'construction', 'compasses', 'set square', 'Thales circle'],
            ),
          },
          {
            id: 'thales',
            status: 'ready',
            slug: L('satz-des-thales', 'thales-theorem'),
            title: L('Satz des Thales', 'Thales’s theorem'),
            summary: L(
              'Ziehe einen Punkt auf dem Halbkreis: Der Winkel dort ist immer ein rechter Winkel. Mit Beweis in Schritten, Tangenten und dem Geodreieck-Trick für die Kreismitte. Entdecke den Satz am Fußballtor, an einer rutschenden Leiter und am Baumstamm. Übungsaufgaben gibt es auf zwei Niveaus.',
              'Drag a point along the semicircle: the angle there is always a right angle. With a step-by-step proof, tangents and the set-square trick for finding a centre. Discover the theorem at a football goal, with a sliding ladder and in a tree trunk. There are practice tasks on two levels.',
            ),
            grades: [6, 7],
            kmk: ['M-L4', 'M-K1', 'M-K4'],
            keywords: L(
              ['Thaleskreis', 'rechter Winkel', 'Halbkreis', 'Umkreis', 'gleichschenkliges Dreieck', 'Winkelsumme', 'Beweis', 'Umkehrung', 'Umfangswinkel', 'Mittelpunktswinkel', 'Tangente'],
              ['Thales circle', 'right angle', 'semicircle', 'circumcircle', 'isosceles triangle', 'angle sum', 'proof', 'converse', 'inscribed angle', 'central angle', 'tangent'],
            ),
            thumb: 'thales',
          },
        ]),
        topic('pythagoras', L('Satz des Pythagoras', 'Pythagorean theorem'), [
          {
            id: 'pythagoras',
            status: 'ready',
            slug: L('satz-des-pythagoras', 'pythagorean-theorem'),
            title: L('Satz des Pythagoras', 'Pythagorean theorem'),
            summary: L(
              'Quadrate über den Seiten und ein Puzzle-Beweis zeigen a² + b² = c². Mit der Umkehrung bei veränderlichem Winkel, Leiter und Bildschirm als Anwendung, Tripeln im Gitter und Übungsaufgaben.',
              'Squares on the sides and a puzzle proof show a² + b² = c², with the converse at an adjustable angle, a ladder and a screen as applications, triples on a grid and practice tasks.',
            ),
            grades: [7, 9],
            kmk: ['M-L4', 'M-K1', 'M-K4'],
            keywords: L(
              ['Pythagoras', 'Hypotenuse', 'Kathete', 'rechtwinkliges Dreieck', 'Flächenbeweis', 'Quadrat', 'Beweis', 'Umkehrung', 'pythagoreisches Tripel', 'Abstand', 'Diagonale'],
              ['Pythagoras', 'hypotenuse', 'leg', 'right triangle', 'area proof', 'square', 'proof', 'converse', 'Pythagorean triple', 'distance', 'diagonal'],
            ),
            thumb: 'pythagoras',
          },
        ]),
        topic('aehnlichkeit', L('Ähnlichkeit und Strahlensätze', 'Similarity and intercept theorems'), [
          {
            id: 'strahlensaetze',
            status: 'ready',
            slug: L('strahlensaetze', 'intercept-theorems'),
            title: L('Strahlensätze', 'Intercept theorems'),
            summary: L(
              'Wie hoch ist der Baum, ohne hinaufzuklettern? Zwei Strahlen und eine Parallele genügen, denn die Verhältnisse bleiben gleich.',
              'How tall is the tree without climbing it? Two rays and a parallel line are enough, because the ratios stay the same.',
            ),
            grades: [8, 9],
            kmk: ['M-L4', 'M-L2', 'M-K3', 'M-K4'],
            keywords: L(
              ['Strahlensatz', 'Strahlensätze', 'V-Figur', 'X-Figur', 'Parallelen', 'Streckfaktor', 'Verhältnis', 'Verhältnisgleichung', 'Abschnitte', 'ähnliche Dreiecke', 'zentrische Streckung', 'Baumhöhe', 'Schatten', 'Teichbreite', 'Umkehrung'],
              ['intercept theorem', 'V shape', 'X shape', 'parallel lines', 'scale factor', 'ratio', 'proportion', 'similar triangles', 'enlargement', 'tree height', 'shadow', 'pond width', 'converse'],
            ),
          },
          {
            id: 'vergroessern',
            status: 'ready',
            slug: L('aehnliche-figuren-vergroessern', 'similar-figures-scaling'),
            title: L('Ähnliche Figuren: Wie wachsen Fläche und Volumen?', 'Similar figures: how do area and volume grow?'),
            summary: L(
              'Vergrößere Strecken, Flächen und Körper. Bei doppelter Länge wird die Fläche viermal und das Volumen achtmal so groß.',
              'Enlarge lengths, areas and solids. Doubling the length makes the area four times and the volume eight times as large.',
            ),
            grades: [8, 10],
            kmk: ['M-L4', 'M-L2', 'M-K1', 'M-K3', 'M-K4'],
            keywords: L(
              ['Streckfaktor', 'ähnlich', 'Ähnlichkeit', 'zentrische Streckung', 'Vergrößerung', 'Verkleinerung', 'Flächeninhalt', 'Oberfläche', 'Volumen', 'Einheitswürfel', 'Quadrat', 'Würfel', 'Quader', 'Kubikwurzel', 'Maßstab', 'Pizza', 'Oberfläche zu Volumen'],
              ['scale factor', 'similar', 'similarity', 'enlargement', 'reduction', 'area', 'surface area', 'volume', 'unit cube', 'square', 'cube', 'cuboid', 'cube root', 'scale', 'pizza', 'surface to volume'],
            ),
          },
          {
            id: 'goldener-schnitt',
            status: 'ready',
            slug: L('goldener-schnitt', 'golden-ratio'),
            title: L('Der goldene Schnitt', 'The golden ratio'),
            summary: L(
              'Eine Strecke so teilen, dass zwei Verhältnisse gleich sind: konstruieren, im Fünfeck und bei Fibonacci-Zahlen wiederfinden und nachmessen, was wirklich golden ist.',
              'Divide a segment so that two ratios are equal: construct it, find it in the pentagon and in Fibonacci numbers, and measure what is really golden.',
            ),
            grades: [9, 10],
            kmk: ['M-L4', 'M-L3', 'M-K2', 'M-K5'],
            keywords: L(
              ['goldener Schnitt', 'goldene Zahl', 'Phi', 'φ', 'Teilverhältnis', 'Konstruktion', 'Zirkel und Lineal', 'goldenes Rechteck', 'Spirale', 'Fünfeck', 'Pentagramm', 'goldenes Dreieck', 'Fibonacci', 'goldener Winkel', 'Blattstellung', 'DIN A4', 'Kettenbruch', 'quadratische Gleichung', 'Ähnlichkeit'],
              ['golden ratio', 'golden section', 'phi', 'φ', 'division', 'construction', 'compass and ruler', 'golden rectangle', 'spiral', 'pentagon', 'pentagram', 'golden triangle', 'Fibonacci', 'golden angle', 'phyllotaxis', 'A4', 'continued fraction', 'quadratic equation', 'similarity'],
            ),
          },
        ]),
        topic('trigonometrie-dreieck', L('Trigonometrie im Dreieck', 'Trigonometry in triangles'), [
          {
            id: 'sin-cos-tan-dreieck',
            status: 'ready',
            slug: L('sinus-kosinus-tangens-dreieck', 'sine-cosine-tangent-triangle'),
            title: L('Sinus, Kosinus und Tangens im rechtwinkligen Dreieck', 'Sine, cosine and tangent in right triangles'),
            summary: L(
              'Im rechtwinkligen Dreieck hängt das Verhältnis zweier Seiten nur vom Winkel ab. Daraus entstehen Sinus, Kosinus und Tangens, mit Beispielen wie Rampe oder Leiter.',
              'In a right triangle, the ratio of two sides depends only on the angle. This gives sine, cosine and tangent, with examples such as ramps and ladders.',
            ),
            grades: [9, 10],
            kmk: ['M-L4', 'M-L3', 'M-K5', 'M-K1'],
            keywords: L(
              ['Sinus', 'Kosinus', 'Tangens', 'Trigonometrie', 'rechtwinkliges Dreieck', 'Gegenkathete', 'Ankathete', 'Hypotenuse', 'Seitenverhältnis', 'Winkel berechnen', 'ähnliche Dreiecke', 'Einheitskreis', 'besondere Werte', 'Steigung in Prozent', 'Höhenwinkel'],
              ['sine', 'cosine', 'tangent', 'trigonometry', 'right triangle', 'opposite', 'adjacent', 'hypotenuse', 'ratio', 'angle', 'similar triangles', 'SOH CAH TOA', 'unit circle', 'exact values', 'gradient', 'angle of elevation'],
            ),
          },
          {
            id: 'sinussatz-kosinussatz',
            status: 'ready',
            slug: L('sinussatz-kosinussatz', 'law-of-sines-cosines'),
            title: L('Sinussatz und Kosinussatz', 'Law of sines and law of cosines'),
            summary: L(
              'Berechne Seiten und Winkel in beliebigen Dreiecken mit Sinussatz und Kosinussatz. Ein Helfer zeigt, welcher Satz zu deiner Aufgabe passt.',
              'Calculate sides and angles in any triangle with the law of sines and the law of cosines. A helper shows which law fits your problem.',
            ),
            grades: [9, 10],
            kmk: ['M-L4', 'M-L2', 'M-K1', 'M-K5'],
            keywords: L(
              ['Sinussatz', 'Kosinussatz', 'allgemeines Dreieck', 'Trigonometrie', 'Umkreis', 'Höhe', 'Pythagoras', 'Dreiecksberechnung', 'Flächeninhalt', 'SWS', 'SSS', 'WSW', 'SSW', 'Vermessung'],
              ['law of sines', 'law of cosines', 'sine rule', 'cosine rule', 'triangle', 'trigonometry', 'circumcircle', 'altitude', 'Pythagoras', 'area', 'ambiguous case', 'surveying'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'flaechen-koerper',
      slug: L('flaechen-und-koerper', 'area-and-volume'),
      title: L('Größen, Flächen und Körper', 'Measures, area and volume'),
      description: L(
        'Einheiten, Flächeninhalte, Volumen und Oberflächen begreifen: zerlegen, ergänzen, auslegen und Körper drehen.',
        'Understand units, area, volume and surface area: decompose, complete, tile and rotate solids.',
      ),
      kmk: ['M-L2', 'M-L4', 'M-K3'],
      topics: [
        topic('groessen', L('Größen und Einheiten', 'Measures and units'), [
          {
            id: 'einheiten',
            status: 'ready',
            slug: L('einheiten-umrechnen-einheitentafel', 'converting-units-chart'),
            title: L('Einheiten umrechnen mit der Einheitentafel', 'Converting units with a place-value chart'),
            summary: L(
              '3,5 km sind 3500 m, aber 3,5 m² sind 35 000 cm². In der Einheitentafel sieht man, warum das Komma bei Flächen doppelt so weit springt – und warum Zeit und Winkel mit 60 statt mit 10 rechnen. Auch Euro und Cent sind dabei.',
              '3.5 km is 3500 m, but 3.5 m² is 35,000 cm². The unit table shows why the decimal point jumps twice as far for areas – and why time and angles work in sixties rather than tens. Euros and cents are included too.',
            ),
            grades: [5, 8],
            kmk: ['M-L2', 'M-L1', 'M-K4', 'M-K5'],
            keywords: L(
              ['Einheiten', 'umrechnen', 'Einheitentafel', 'Umrechnungszahl', 'Komma verschieben', 'Länge', 'Masse', 'Gewicht', 'Zeit', 'Flächeninhalt', 'Volumen', 'Liter', 'Milliliter', 'km', 'm', 'cm', 'mm', 'kg', 'g', 't', 'm²', 'cm²', 'Ar', 'Hektar', 'cm³', 'dm³', 'Stunde', 'Minute', 'Sekunde', 'Größen', 'Geld', 'Euro', 'Cent', 'Winkelminute', 'Winkelsekunde', 'Grad'],
              ['units', 'convert', 'unit conversion chart', 'conversion factor', 'move the decimal point', 'length', 'mass', 'weight', 'time', 'area', 'volume', 'litre', 'millilitre', 'km', 'm', 'cm', 'mm', 'kg', 'g', 'tonne', 'm²', 'cm²', 'are', 'hectare', 'cm³', 'dm³', 'hour', 'minute', 'second', 'measures', 'money', 'euro', 'cent', 'minute of arc', 'second of arc', 'degree'],
            ),
          },
          {
            id: 'massstab',
            status: 'ready',
            slug: L('massstab-karte-wirklichkeit', 'scale-map-and-reality'),
            title: L('Maßstab: Karte und Wirklichkeit', 'Scale: map and reality'),
            summary: L(
              'Miss auf einer Karte mit dem Lineal und rechne mit dem Maßstab aus, wie weit es in Wirklichkeit ist.',
              'Measure on a map with a ruler and use the scale to work out the real distance.',
            ),
            grades: [5, 9],
            kmk: ['M-L2', 'M-K3', 'M-L1', 'M-K4'],
            keywords: L(
              ['Maßstab', 'Karte', 'Landkarte', 'Wirklichkeit', 'Maßstabszahl', 'Maßstabsleiste', 'Entfernung', 'Luftlinie', 'Wegstrecke', 'Vergrößerung', 'Verkleinerung', 'Lineal', 'Längen', 'Einheiten', 'Kilometer', 'Zentimeter'],
              ['scale', 'map', 'reality', 'scale factor', 'scale bar', 'distance', 'straight line', 'route', 'enlargement', 'reduction', 'ruler', 'lengths', 'units', 'kilometre', 'centimetre'],
            ),
          },
        ]),
        topic('flaecheninhalt', L('Flächeninhalt', 'Area'), [
          {
            id: 'umfang-flaeche',
            status: 'ready',
            slug: L('umfang-flaecheninhalt-rechteck', 'perimeter-area-rectangle'),
            title: L('Umfang und Flächeninhalt von Rechtecken', 'Perimeter and area of rectangles'),
            summary: L(
              'Kästchen zählen oder einmal herumlaufen? Eine Ameise macht den Unterschied zwischen Flächeninhalt und Umfang greifbar.',
              'Count the squares or walk once around? An ant makes the difference between area and perimeter tangible.',
            ),
            grades: [5, 5],
            kmk: ['M-L2', 'M-L4', 'M-K1', 'M-K4'],
            keywords: L(
              ['Umfang', 'Flächeninhalt', 'Rechteck', 'Quadrat', 'Einheitsquadrat', 'Quadratzentimeter', 'cm²', 'Länge', 'Breite', 'Rechenpapier', 'zerlegen', 'ergänzen', 'L-Form', 'zusammengesetzte Figur'],
              ['perimeter', 'area', 'rectangle', 'square', 'unit square', 'square centimetre', 'cm²', 'length', 'width', 'squared paper', 'decompose', 'complete', 'L-shape', 'composite shape'],
            ),
          },
          {
            id: 'flaechen-zerlegen',
            status: 'ready',
            slug: L('flaechen-zerlegen-ergaenzen', 'area-by-decomposing'),
            title: L('Parallelogramm, Dreieck und Trapez durch Zerlegen und Ergänzen', 'Parallelogram, triangle and trapezium by decomposing'),
            summary: L(
              'Ein Dreieck abschneiden, an der anderen Seite anlegen: Aus dem Parallelogramm wird ein Rechteck. Dreieck und Trapez funktionieren genauso.',
              'Cut off a triangle and put it on the other side: the parallelogram becomes a rectangle. Triangles and trapeziums work the same way.',
            ),
            grades: [6, 8],
            kmk: ['M-L2', 'M-L4', 'M-K1', 'M-K4'],
            keywords: L(
              ['Flächeninhalt', 'Parallelogramm', 'Dreieck', 'Trapez', 'Grundseite', 'Höhe', 'zerlegen', 'ergänzen', 'verschieben', 'Kopie drehen', 'Scherung', 'Kästchen zählen', 'Flächenformel'],
              ['area', 'parallelogram', 'triangle', 'trapezium', 'trapezoid', 'base', 'height', 'decompose', 'complete', 'rearrange', 'rotated copy', 'shear', 'counting squares', 'area formula'],
            ),
          },
        ]),
        topic('koerper', L('Körper und Oberflächen', 'Solids and surface area'), [
          {
            id: 'koerpernetze',
            status: 'ready',
            slug: L('koerpernetze', 'nets-of-solids'),
            title: L('Netze und Oberflächen von Körpern', 'Nets and surface areas of solids'),
            summary: L(
              'Falte Netze von Würfel, Quader, Prisma, Pyramide und Zylinder in 3D zum Körper und berechne die Oberfläche.',
              'Fold nets of a cube, cuboid, prism, pyramid and cylinder into a solid in 3D and calculate the surface area.',
            ),
            grades: [5, 10],
            kmk: ['M-L2', 'M-L4', 'M-K1', 'M-K4'],
            keywords: L(
              ['Körpernetz', 'Würfelnetz', 'Würfel', 'Quader', 'Prisma', 'Pyramide', 'Zylinder', 'Oberfläche', 'Mantel', 'Raumvorstellung', 'falten', 'Spielwürfel'],
              ['net', 'cube net', 'cube', 'cuboid', 'prism', 'pyramid', 'cylinder', 'surface area', 'lateral surface', 'spatial reasoning', 'folding', 'dice'],
            ),
          },
          {
            id: 'prisma-zylinder',
            status: 'ready',
            slug: L('prisma-und-zylinder', 'prism-and-cylinder'),
            title: L('Prisma und Zylinder: Oberfläche und Volumen', 'Prism and cylinder: surface area and volume'),
            summary: L(
              'Prismen wachsen Schicht für Schicht, Netze klappen auf, und Rohr, Dose und Futtertrog rechnen sich aus Grundfläche mal Höhe. Mit Übungsaufgaben in drei Reihen.',
              'Prisms grow layer by layer, nets unfold, and tubes, cans and troughs follow from base area times height. With three series of practice tasks.',
            ),
            grades: [6, 11],
            kmk: ['M-L2', 'M-L4', 'M-K1', 'M-K4'],
            keywords: L(
              ['Prisma', 'Zylinder', 'Volumen', 'Oberfläche', 'Mantel', 'Grundfläche', 'Netz', 'Abwicklung', 'Vieleck', 'Kreis', 'Trapez', 'Hohlzylinder', 'Rohr', 'Liter', 'Dose'],
              ['prism', 'cylinder', 'volume', 'surface area', 'lateral surface', 'base area', 'net', 'development', 'polygon', 'circle', 'trapezium', 'hollow cylinder', 'tube', 'litre', 'can'],
            ),
          },
          {
            id: 'pyramide-kegel-kugel',
            status: 'ready',
            slug: L('pyramide-kegel-kugel', 'pyramid-cone-sphere'),
            title: L('Pyramide, Kegel und Kugel', 'Pyramid, cone and sphere'),
            summary: L(
              'Dreimal umschütten, dann ist das Prisma voll: Eine Pyramide fasst genau ein Drittel. Kegel und Kugel lassen sich in 3D drehen und vermessen.',
              'Pour three times and the prism is full: a pyramid holds exactly one third. Cones and spheres can be turned and measured in 3D.',
            ),
            grades: [7, 11],
            kmk: ['M-L2', 'M-L4', 'M-K1', 'M-K4'],
            keywords: L(
              ['Pyramide', 'Kegel', 'Kugel', 'Volumen', 'Oberfläche', 'Mantel', 'Seitenhöhe', 'Seitenkante', 'Mantellinie', 'Satz des Pythagoras', 'Kreissektor', 'Umschüttversuch', 'Archimedes', 'Halbkugel', 'Netz'],
              ['pyramid', 'cone', 'sphere', 'volume', 'surface area', 'lateral surface', 'slant height', 'lateral edge', 'Pythagorean theorem', 'circular sector', 'pouring experiment', 'Archimedes', 'hemisphere', 'net'],
            ),
          },
          {
            id: 'platonische-koerper',
            status: 'ready',
            slug: L('platonische-koerper', 'platonic-solids'),
            title: L('Platonische Körper und Eulerscher Polyedersatz', 'Platonic solids and Euler’s polyhedron formula'),
            summary: L(
              'Warum gibt es nur fünf regelmäßige Körper? Drehe sie, falte ihre Netze, zähle Ecken, Kanten und Flächen und stelle duale Körper ineinander.',
              'Why are there only five regular solids? Turn them, fold their nets, count vertices, edges and faces and nest dual solids inside one another.',
            ),
            grades: [7, 10],
            kmk: ['M-L3', 'M-K1', 'M-K4'],
            keywords: L(
              ['platonische Körper', 'reguläres Polyeder', 'Tetraeder', 'Würfel', 'Hexaeder', 'Oktaeder', 'Dodekaeder', 'Ikosaeder', 'Eulerscher Polyedersatz', 'Ecken', 'Kanten', 'Flächen', 'dualer Körper', 'Netz', 'Umkugel', 'Vielflächner', 'Fußball'],
              ['Platonic solids', 'regular polyhedron', 'tetrahedron', 'cube', 'hexahedron', 'octahedron', 'dodecahedron', 'icosahedron', 'Euler’s polyhedron formula', 'vertices', 'edges', 'faces', 'dual solid', 'net', 'circumsphere', 'polyhedron', 'football'],
            ),
          },
          {
            id: 'cavalieri',
            status: 'ready',
            slug: L('prinzip-von-cavalieri', 'cavalieris-principle'),
            title: L('Prinzip von Cavalieri', 'Cavalieri’s principle'),
            summary: L(
              'Schiebe einen Münzstapel schief: Die Form ändert sich, das Volumen bleibt gleich. Das ist das Prinzip von Cavalieri.',
              'Push a stack of coins sideways: the shape changes, but the volume stays the same. This is Cavalieri\'s principle.',
            ),
            grades: [8, 11],
            kmk: ['M-L2', 'M-L4', 'M-K1', 'M-K2', 'M-K4'],
            keywords: L(
              ['Cavalieri', 'Prinzip von Cavalieri', 'Querschnitt', 'Schnittfläche', 'Volumen', 'schiefer Zylinder', 'schiefes Prisma', 'schiefe Pyramide', 'schiefer Kegel', 'Kugelvolumen', 'Halbkugel', 'Münzstapel', 'Scheiben', 'Grenzwert'],
              ['Cavalieri', 'Cavalieri’s principle', 'cross-section', 'volume', 'oblique cylinder', 'oblique prism', 'oblique pyramid', 'oblique cone', 'volume of a sphere', 'hemisphere', 'stack of coins', 'slices', 'limit'],
            ),
          },
          {
            id: 'bauzeichnungen',
            status: 'ready',
            slug: L('bauzeichnungen-projektionen', 'building-drawings-projections'),
            title: L('Baupläne: Ansichten, Schrägbild und wahre Größe', 'Building plans: views, oblique drawing and true size'),
            summary: L(
              'Drei Ansichten mit Ordnungslinien, Schrägbild, Wohnungsgrundriss im Maßstab, Dachflächen in wahrer Größe, Schnitt durch ein Haus mit Treppe und Körper aus Würfeln. Übungen mit zwölf Aufgabenarten.',
              'Three views with projection lines, oblique drawing, a floor plan to scale, roof surfaces in true size, a section through a house with stairs and solids made of cubes. Practice with twelve kinds of tasks.',
            ),
            grades: [8, 10],
            kmk: ['M-L3', 'M-L2', 'M-K4', 'M-K5'],
            keywords: L(
              ['Bauzeichnung', 'Bauplan', 'Grundriss', 'Aufriss', 'Seitenriss', 'Dreitafelprojektion', 'Zweitafelbild', 'Ansichten', 'Schrägbild', 'Parallelprojektion', 'Kavalierprojektion', 'Isometrie', 'wahre Größe', 'Satteldach', 'Walmdach', 'Pultdach', 'Dachneigung', 'Maßstab', 'Treppe', 'Würfelbauten', 'Ordnungslinie'],
              ['building drawing', 'building plan', 'plan view', 'front view', 'side view', 'three views', 'orthographic projection', 'oblique drawing', 'parallel projection', 'cavalier projection', 'isometric', 'true size', 'gable roof', 'hip roof', 'shed roof', 'roof pitch', 'scale', 'stairs', 'cube buildings', 'projection line'],
            ),
          },
        ]),
        topic('volumen', L('Volumen', 'Volume'), [
          {
            id: 'quader-volumen',
            status: 'ready',
            slug: L('quader-volumen', 'volume-of-cuboids'),
            title: L('Volumen von Quadern mit Einheitswürfeln', 'Volume of cuboids with unit cubes'),
            summary: L(
              'Erst eine Reihe Würfel, dann eine Schicht, dann der ganze Quader. Länge mal Breite mal Höhe ergibt sich beim Füllen von selbst. Außerdem: Netz und Oberfläche, Quader aus gleich vielen Würfeln, zusammengesetzte Körper, cm³, dm³ und m³, doppelte Kanten, Aquarium und Paket sowie Übungsaufgaben.',
              'First a row of cubes, then a layer, then the whole cuboid. Length times width times height follows naturally from filling it. Also: nets and surface area, cuboids from the same number of cubes, composite solids, cm³, dm³ and m³, doubled edges, fish tank and parcel, and practice tasks.',
            ),
            grades: [5, 6],
            kmk: ['M-L2', 'M-L4', 'M-K1', 'M-K4'],
            keywords: L(
              ['Volumen', 'Rauminhalt', 'Quader', 'Würfel', 'Einheitswürfel', 'Kubikzentimeter', 'Liter', 'Volumeneinheiten', 'Schicht', 'Reihe', 'Oberfläche', 'zusammengesetzte Körper', 'Kubikmeter', 'Milliliter', 'Aquarium'],
              ['volume', 'cuboid', 'cube', 'unit cube', 'cubic centimetre', 'litre', 'units of volume', 'layer', 'row', 'surface area', 'composite solids', 'cubic metre', 'millilitre', 'fish tank'],
            ),
          },
        ]),
        topic('kreis', L('Kreis', 'Circle'), [
          {
            id: 'kreiszahl-pi',
            status: 'ready',
            slug: L('kreiszahl-pi', 'number-pi'),
            title: L('Kreisumfang, Kreisfläche und die Zahl π', 'Circumference, area of a circle and the number π'),
            summary: L(
              'Ein Rad rollt einmal ab und kommt etwas mehr als dreimal so weit wie sein Durchmesser. Zerschnitten wird der Kreis zum Rechteck, und die Flächenformel ergibt sich. Mit dem Maßband werden Alltagsgegenstände vermessen, und Übungsaufgaben fragen Umfang, Fläche, Durchmesser und Radius ab.',
              'A wheel rolls once and travels a bit more than three times its diameter. Cut into pieces, the circle becomes a rectangle and the area formula follows. Everyday objects are measured with a tape measure, and practice tasks ask for circumference, area, diameter and radius.',
            ),
            grades: [7, 10],
            kmk: ['M-L2', 'M-L4', 'M-K1'],
            keywords: L(
              ['Kreiszahl', 'Pi', 'Kreisumfang', 'Kreisfläche', 'Durchmesser', 'Radius', 'Archimedes', 'Kreissektor'],
              ['pi', 'circumference', 'area of a circle', 'diameter', 'radius', 'Archimedes', 'sector'],
            ),
            thumb: 'circle-pi',
          },
        ]),
        topic('kegelschnitte', L('Kegelschnitte', 'Conic sections'), [
          {
            id: 'kegelschnitte',
            status: 'ready',
            slug: L('kegelschnitte-ortslinien', 'conic-sections-loci'),
            title: L('Kegelschnitte als Ortslinien', 'Conic sections as loci'),
            summary: L(
              'Ellipse mit Faden und zwei Pflöcken, Parabel aus Brennpunkt und Leitlinie, Hyperbel über die Abstandsdifferenz – und alle drei als Schnitt einer Ebene mit einem Doppelkegel. Eine Exzentrizität ε verbindet sie.',
              'An ellipse with a string and two pegs, a parabola from focus and directrix, a hyperbola from the difference of distances – and all three as the section of a plane with a double cone. One eccentricity ε connects them.',
            ),
            grades: [9, 12],
            kmk: ['M-L3', 'M-L4', 'M-K5', 'M-K1'],
            keywords: L(
              ['Kegelschnitte', 'Ortslinie', 'Ellipse', 'Parabel', 'Hyperbel', 'Kreis', 'Brennpunkt', 'Leitlinie', 'Gärtnerkonstruktion', 'Fadenkonstruktion', 'Halbachse', 'Exzentrizität', 'Asymptote', 'Doppelkegel', 'Dandelin', 'Abstandssumme', 'Abstandsdifferenz'],
              ['conic sections', 'locus', 'ellipse', 'parabola', 'hyperbola', 'circle', 'focus', 'directrix', 'gardener’s method', 'string construction', 'semi-axis', 'eccentricity', 'asymptote', 'double cone', 'Dandelin', 'sum of distances', 'difference of distances'],
            ),
          },
          {
            id: 'kreisgleichung',
            status: 'ready',
            slug: L('kreisgleichung-lage-tangenten', 'equation-of-a-circle-position-tangents'),
            title: L('Kreisgleichung, Lagebeziehungen und Tangenten', 'Equation of a circle, relative positions and tangents'),
            summary: L(
              'Alle Punkte mit Abstand r von M erfüllen (x − a)² + (y − b)² = r². Damit lässt sich prüfen, wo ein Punkt liegt, ob eine Gerade schneidet oder berührt und wie sich zwei Kreise treffen. Tangenten von außen findet der Thaleskreis.',
              'All points at distance r from M satisfy (x − a)² + (y − b)² = r². With it you can check where a point lies, whether a line cuts or touches and how two circles meet. The Thales circle finds tangents from outside.',
            ),
            grades: [10, 13],
            kmk: ['M-L3', 'M-L4', 'M-K5', 'M-K1'],
            keywords: L(
              ['Kreisgleichung', 'Mittelpunktsform', 'allgemeine Form', 'Kreis und Gerade', 'Sekante', 'Tangente', 'Passante', 'Abstand Punkt Gerade', 'zwei Kreise', 'Schnittpunkte', 'Berührpunkt', 'Thaleskreis', 'analytische Geometrie'],
              ['equation of a circle', 'centre-radius form', 'general form', 'circle and line', 'secant', 'tangent', 'non-intersecting line', 'distance point line', 'two circles', 'intersection points', 'point of contact', 'Thales circle', 'analytic geometry'],
            ),
          },
          {
            id: 'parameterkurven',
            status: 'ready',
            slug: L('parameterkurven-polarkoordinaten', 'parametric-curves-polar-coordinates'),
            title: L('Kurven in Parameterdarstellung und Polarkoordinaten', 'Parametric curves and polar coordinates'),
            summary: L(
              'Zu jedem Wert eines Parameters gehört ein Punkt: beim Wurf, beim rollenden Rad und in Polarkoordinaten. Außerdem geht es um das Eliminieren des Parameters, um Rosetten und Spiralen, Tangenten und Bogenlänge.',
              'Each value of a parameter gives a point: a thrown ball, a rolling wheel and polar coordinates. With eliminating the parameter, rose curves, spirals, tangents and arc length.',
            ),
            grades: [10, 13],
            kmk: ['M-L4', 'M-L3', 'M-K3', 'M-K4'],
            keywords: L(
              ['Parameterdarstellung', 'Parameter', 'Kurve', 'Wurfparabel', 'schräger Wurf', 'Flugbahn', 'Bahngleichung', 'Lissajous-Figur', 'Zykloide', 'Ellipse', 'Polarkoordinaten', 'Spirale', 'Rosenkurve', 'Kardioide', 'Lemniskate'],
              ['parametric form', 'parameter', 'curve', 'projectile path', 'oblique throw', 'trajectory', 'equation of the path', 'Lissajous figure', 'cycloid', 'ellipse', 'polar coordinates', 'spiral', 'rose curve', 'cardioid', 'lemniscate'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'funktionen',
      slug: L('funktionen', 'functions'),
      title: L('Funktionen', 'Functions'),
      description: L(
        'Vom Funktionsbegriff über lineare, quadratische und gebrochen-rationale Funktionen bis zu Sinus, Exponential- und ganzrationalen Funktionen – mit Reglern und ziehbaren Punkten.',
        'From the concept of a function to linear, quadratic, rational, sine, exponential and polynomial functions – with sliders and draggable points.',
      ),
      kmk: ['M-L3', 'M-K3', 'M-K4', 'M-K5'],
      topics: [
        topic('funktionsbegriff', L('Funktionsbegriff und Zuordnungen', 'Functions and relationships'), [
          {
            id: 'proportional',
            status: 'ready',
            slug: L('direkte-indirekte-proportionalitaet', 'direct-and-inverse-proportion'),
            title: L('Direkte und indirekte Proportionalität', 'Direct and inverse proportion'),
            summary: L(
              'Doppelt so viele Äpfel kosten doppelt so viel. Bild, Tabelle und Graph zeigen gemeinsam, wann eine Zuordnung proportional ist, mit Dreisatz.',
              'Twice as many apples cost twice as much. Picture, table and graph show together when a relation is proportional, with the rule of three.',
            ),
            grades: [5, 8],
            kmk: ['M-L3', 'M-K3', 'M-K4'],
            keywords: L(
              ['proportional', 'direkt proportional', 'indirekt proportional', 'antiproportional', 'Dreisatz', 'quotientengleich', 'produktgleich', 'Proportionalitätsfaktor', 'Ursprungsgerade', 'Hyperbel', 'Wertetabelle', 'Zuordnung', 'Verdoppeln', 'Grundgebühr'],
              ['proportional', 'directly proportional', 'inversely proportional', 'rule of three', 'equal quotients', 'equal products', 'constant of proportionality', 'line through the origin', 'hyperbola', 'table of values', 'relation', 'doubling', 'base fare'],
            ),
          },
          {
            id: 'funktion-zuordnung',
            status: 'ready',
            slug: L('funktion-oder-nicht', 'function-or-not'),
            title: L('Funktion oder nicht? Zuordnungen und ihre Graphen', 'Function or not? Relations and their graphs'),
            summary: L(
              'Jedem x genau ein y? Pfeilbild, Tabelle und Graph verraten sofort, ob eine Zuordnung eine Funktion ist.',
              'Exactly one y for every x? The arrow diagram, table and graph tell you straight away whether a relation is a function.',
            ),
            grades: [6, 10],
            kmk: ['M-L3', 'M-K4', 'M-K1', 'M-K5'],
            keywords: L(
              ['Funktion', 'Zuordnung', 'eindeutig', 'Pfeildiagramm', 'Wertetabelle', 'Graph', 'senkrechter Linientest', 'Vertikalentest', 'Definitionsmenge', 'Wertemenge', 'Funktionsgraph', 'Umkehrung', 'Kreis', 'Treppenfunktion'],
              ['function', 'relation', 'mapping', 'unique', 'arrow diagram', 'table of values', 'graph', 'vertical line test', 'domain', 'range', 'inverse', 'circle', 'step function'],
            ),
          },
          {
            id: 'funktionsplotter',
            status: 'ready',
            slug: L('funktionsplotter', 'function-plotter'),
            title: L('Funktionsplotter mit eigenen Termen', 'Function plotter with custom terms'),
            summary: L(
              'Bis zu drei eigene Funktionen gleichzeitig, mit Wertetabelle, Nullstellen und Schnittpunkten. Das Werkzeug für alles, was ein Graph sein kann.',
              'Up to three of your own functions at once, with a table of values, zeros and intersections. The tool for anything that can be a graph.',
            ),
            grades: [8, 13],
            uni: true,
            kmk: ['M-L3', 'M-K4', 'M-K5', 'M-K2'],
            keywords: L(
              ['Funktionsplotter', 'Funktionenplotter', 'Graph zeichnen', 'Term', 'Wertetabelle', 'Spur', 'Nullstelle', 'Schnittpunkt', 'Hochpunkt', 'Tiefpunkt', 'Extrempunkt', 'Polstelle', 'Definitionslücke', 'Asymptote', 'Funktionenschar', 'Parameter', 'Tangente', 'Sinus', 'Exponentialfunktion', 'Logarithmus', 'gebrochen-rational', 'ganzrational'],
              ['function plotter', 'graphing', 'expression', 'table of values', 'trace', 'zero', 'root', 'intersection', 'maximum', 'minimum', 'turning point', 'pole', 'asymptote', 'family of functions', 'parameter', 'tangent', 'sine', 'exponential', 'logarithm', 'rational function', 'polynomial'],
            ),
          },
        ]),
        topic('lineare-funktionen', L('Lineare Funktionen', 'Linear functions'), [
          {
            id: 'lineare-funktion',
            status: 'ready',
            slug: L('lineare-funktion', 'linear-function'),
            title: L('Lineare Funktion', 'Linear function'),
            summary: L(
              'Verändere Steigung und y-Achsenabschnitt einer Geraden, bestimme sie aus zwei Punkten oder einer Wertetabelle. Erkenne an Messreihen, was linear ist, rechne Nullstelle und Schnittpunkt Schritt für Schritt und lass ein Auto ein Fahrrad einholen. Übungsaufgaben gibt es auf zwei Niveaus.',
              'Change the slope and the y-intercept of a line, find it from two points or a table of values. Use measurements to see what is linear, calculate zeros and intersections step by step and let a car catch up with a bicycle. There are practice tasks on two levels.',
            ),
            grades: [7, 9],
            kmk: ['M-L3', 'M-K4', 'M-K5'],
            keywords: L(
              ['Gerade', 'Steigung', 'Steigungsdreieck', 'y-Achsenabschnitt', 'Nullstelle', 'Schnittpunkt', 'parallel', 'senkrecht', 'Steigung in Prozent', 'proportional', 'Wertetabelle'],
              ['line', 'slope', 'gradient', 'intercept', 'zero', 'intersection', 'parallel', 'perpendicular', 'slope in per cent', 'proportional', 'table of values'],
            ),
            thumb: 'line',
          },
        ]),
        topic('gebrochen-rationale', L('Gebrochen-rationale Funktionen', 'Rational functions'), [
          {
            id: 'hyperbel',
            status: 'ready',
            slug: L('hyperbel-asymptoten', 'hyperbola-asymptotes'),
            title: L('Hyperbeln und ihre Asymptoten', 'Hyperbolas and their asymptotes'),
            summary: L(
              'Die Hyperbel kommt ihren Asymptoten immer näher und berührt sie doch nie. Verschieben und Strecken zeigt, was die Parameter bewirken.',
              'The hyperbola gets ever closer to its asymptotes and yet never touches them. Shifting and stretching show what the parameters do.',
            ),
            grades: [7, 10],
            kmk: ['M-L3', 'M-K4', 'M-K5'],
            keywords: L(
              ['Hyperbel', 'Asymptote', 'Polstelle', 'Definitionslücke', 'Definitionsmenge', 'Wertemenge', 'indirekte Proportionalität', 'gebrochen-rationale Funktion', 'Kehrwertfunktion'],
              ['hyperbola', 'asymptote', 'pole', 'domain', 'range', 'inverse proportion', 'rational function', 'reciprocal function'],
            ),
          },
          {
            id: 'polstellen-asymptoten',
            status: 'ready',
            slug: L('polstellen-asymptoten', 'poles-asymptotes'),
            title: L('Polstellen und Asymptoten gebrochen-rationaler Funktionen', 'Poles and asymptotes of rational functions'),
            summary: L(
              'Nullstelle oder Polstelle, Lücke oder Sprung ins Unendliche? Zieht man am Bruchterm, verrät der Graph den Unterschied.',
              'A zero or a pole, a hole or a leap to infinity? Drag the terms of the fraction and the graph shows the difference.',
            ),
            grades: [10, 13],
            kmk: ['M-L3', 'M-K4', 'M-K5', 'M-K1'],
            keywords: L(
              ['gebrochen-rationale Funktion', 'Polstelle', 'Asymptote', 'senkrechte Asymptote', 'waagrechte Asymptote', 'schräge Asymptote', 'Definitionslücke', 'hebbare Lücke', 'Polynomdivision', 'Vorzeichenwechsel', 'Grenzwert', 'Kürzen', 'Näherungskurve', 'Vorzeichentabelle'],
              ['rational function', 'pole', 'asymptote', 'vertical asymptote', 'horizontal asymptote', 'oblique asymptote', 'removable discontinuity', 'polynomial division', 'sign change', 'limit', 'cancelling', 'approximating curve', 'sign chart'],
            ),
          },
        ]),
        topic('quadratische-funktionen', L('Quadratische Funktionen', 'Quadratic functions'), [
          {
            id: 'quadratische-funktion',
            status: 'ready',
            slug: L('quadratische-funktion', 'quadratic-function'),
            title: L('Quadratische Funktion', 'Quadratic function'),
            summary: L(
              'Strecke, spiegle und verschiebe Parabeln und lies Scheitelpunkt und Nullstellen ab. Mit Schnittpunkten von Parabel und Gerade, einer Wurfparabel und einem Spiel zum Nachstellen von Parabeln. Auch dabei: Nullstellen in drei Verfahren, Brückenbogen, Bremsweg und Übungsaufgaben auf zwei Niveaus.',
              'Stretch, reflect and shift parabolas and read off the vertex and the zeros. With intersections of parabola and line, a ball being thrown and a game for copying parabolas. Also included: zeros with three methods, a bridge arch, braking distances and exercises at two levels.',
            ),
            grades: [9, 10],
            kmk: ['M-L3', 'M-K4', 'M-K5'],
            keywords: L(
              ['Parabel', 'Scheitelpunkt', 'Scheitelpunktform', 'Normalparabel', 'Nullstellen', 'Diskriminante', 'Lösungsformel', 'Streckfaktor', 'pq-Formel', 'abc-Formel', 'quadratische Ergänzung', 'Bremsweg', 'Brückenbogen'],
              ['parabola', 'vertex', 'vertex form', 'zeros', 'roots', 'discriminant', 'quadratic formula', 'completing the square', 'braking distance', 'bridge arch'],
            ),
            thumb: 'parabola',
          },
          {
            id: 'parabel-drei-punkte',
            status: 'ready',
            slug: L('parabel-durch-drei-punkte', 'parabola-through-three-points'),
            title: L('Parabel durch drei Punkte', 'Parabola through three points'),
            summary: L(
              'Ziehe drei Punkte, und die passende Parabel geht immer durch alle drei. Die Gleichung wird Schritt für Schritt berechnet.',
              'Drag three points and the matching parabola always passes through all of them. The equation is worked out step by step.',
            ),
            grades: [9, 11],
            kmk: ['M-L3', 'M-K2', 'M-K3', 'M-K5'],
            keywords: L(
              ['Parabel', 'drei Punkte', 'lineares Gleichungssystem', 'Additionsverfahren', 'Einsetzen', 'Scheitelform', 'Nullstellenform', 'quadratische Funktion', 'Funktionsterm bestimmen'],
              ['parabola', 'three points', 'system of linear equations', 'elimination', 'substitution', 'vertex form', 'factored form', 'quadratic function', 'curve fitting'],
            ),
          },
          {
            id: 'extremwert-parabel',
            status: 'ready',
            slug: L('extremwertaufgaben-parabeln', 'optimisation-problems-parabolas'),
            title: L('Extremwertaufgaben mit Parabeln', 'Optimisation problems with parabolas'),
            summary: L(
              'Welches Gehege hat die größte Fläche? Bild und Graph zeigen das Maximum, erst durch Probieren, dann genau berechnet.',
              'Which enclosure has the largest area? Picture and graph show the maximum, first by trying, then by exact calculation.',
            ),
            grades: [9, 9],
            kmk: ['M-L3', 'M-K2', 'M-K3', 'M-K5'],
            keywords: L(
              ['Extremwertaufgabe', 'Maximum', 'Scheitelpunkt', 'quadratische Ergänzung', 'Scheitelform', 'Zielfunktion', 'Nebenbedingung', 'Definitionsbereich', 'Optimierung', 'Erlös'],
              ['optimisation problem', 'maximum', 'vertex', 'completing the square', 'vertex form', 'objective function', 'constraint', 'domain', 'optimization', 'revenue'],
            ),
          },
        ]),
        topic('potenzfunktionen', L('Potenzfunktionen', 'Power functions'), [
          {
            id: 'potenzfunktionen',
            status: 'ready',
            slug: L('potenzfunktionen', 'power-functions'),
            title: L('Potenzfunktionen y = a · xⁿ', 'Power functions y = a · xⁿ'),
            summary: L(
              'Gerade oder ungerade Hochzahl, positiv oder negativ: Mit jedem Exponenten verwandelt sich y = a · xⁿ, nur einige Punkte bleiben immer gleich.',
              'Even or odd, positive or negative: y = a · xⁿ changes with every exponent, and only a few points always stay the same.',
            ),
            grades: [9, 11],
            kmk: ['M-L3', 'M-K4', 'M-K5'],
            keywords: L(
              ['Potenzfunktion', 'Exponent', 'Parabel n-ter Ordnung', 'Hyperbel n-ter Ordnung', 'Achsensymmetrie', 'Punktsymmetrie', 'Monotonie', 'Wertemenge', 'Definitionsmenge', 'Asymptote', 'Polstelle', 'gemeinsame Punkte'],
              ['power function', 'exponent', 'parabola', 'hyperbola', 'even function', 'odd function', 'symmetry', 'monotonicity', 'range', 'domain', 'asymptote', 'pole'],
            ),
          },
        ]),
        topic('trigonometrische-funktionen', L('Trigonometrische Funktionen', 'Trigonometric functions'), [
          {
            id: 'einheitskreis',
            status: 'ready',
            slug: L('einheitskreis', 'unit-circle'),
            title: L('Einheitskreis', 'Unit circle'),
            summary: L(
              'Vom Dreieck zum Kreis: Sinus, Kosinus und Tangens, Bogenmaß, exakte Werte, Winkel über 360° und Steigungen – mit Symmetrien, Gleichungen und Übungen.',
              'From the triangle to the circle: sine, cosine and tangent, radians, exact values, angles beyond 360° and gradients – with symmetries, equations and exercises.',
            ),
            grades: [9, 10],
            kmk: ['M-L3', 'M-L4', 'M-K4'],
            keywords: L(
              ['Sinus', 'Kosinus', 'Tangens', 'Bogenmaß', 'Gradmaß', 'Winkel', 'Quadrant', 'Periode', 'exakte Werte', 'Steigung', 'negative Winkel', 'Bogenlänge'],
              ['sine', 'cosine', 'tangent', 'radians', 'degrees', 'angle', 'quadrant', 'period', 'exact values', 'gradient', 'negative angles', 'arc length'],
            ),
            thumb: 'unit-circle',
          },
          {
            id: 'sinusfunktion',
            status: 'ready',
            slug: L('sinusfunktion', 'sine-function'),
            title: L('Allgemeine Sinusfunktion', 'General sine function'),
            summary: L(
              'Amplitude, Periode und Verschiebung einer Sinuskurve verändern und anwenden: Riesenrad, Tageslänge, Ebbe und Flut, Term aus dem Graphen, Gleichungen lösen und Übungen.',
              'Change amplitude, period and shift of a sine curve and apply it: Ferris wheel, day length, tides, finding the term from a graph, solving equations and practice.',
            ),
            grades: [10, 11],
            kmk: ['M-L3', 'M-K3', 'M-K4'],
            keywords: L(
              ['Sinus', 'Kosinus', 'Amplitude', 'Periode', 'Phasenverschiebung', 'Schwingung', 'Bogenmaß', 'Riesenrad', 'Tageslänge', 'Gezeiten', 'Ebbe und Flut', 'trigonometrische Gleichung'],
              ['sine', 'cosine', 'amplitude', 'period', 'phase shift', 'oscillation', 'radians', 'Ferris wheel', 'day length', 'tides', 'trigonometric equation'],
            ),
            thumb: 'sine',
          },
        ]),
        topic('exponentialfunktionen', L('Exponentialfunktionen und Logarithmus', 'Exponential functions and logarithms'), [
          {
            id: 'logarithmus',
            status: 'ready',
            slug: L('logarithmus', 'logarithms'),
            title: L('Logarithmus als Umkehrung des Potenzierens', 'Logarithms as the inverse of exponentiation'),
            summary: L(
              'Der Logarithmus beantwortet die Frage: Hoch wie viel ergibt diese Zahl? Mit Graphen, Rechengesetzen und Exponentialgleichungen.',
              'The logarithm answers the question: to what power do I raise the base to get this number? With graphs, rules and exponential equations.',
            ),
            grades: [9, 12],
            kmk: ['M-L1', 'M-L3', 'M-K4', 'M-K5'],
            keywords: L(
              ['Logarithmus', 'Logarithmusfunktion', 'Umkehrfunktion', 'Basis', 'Exponentialgleichung', 'Basiswechsel', 'Produktregel', 'Quotientenregel', 'Potenzregel', 'Zehnerlogarithmus', 'natürlicher Logarithmus', 'lg', 'ln', 'Rechenschieber', 'Spiegelung an y = x'],
              ['logarithm', 'logarithmic function', 'inverse function', 'base', 'exponential equation', 'change of base', 'product rule', 'quotient rule', 'power rule', 'common logarithm', 'natural logarithm', 'lg', 'ln', 'slide rule', 'reflection in y = x'],
            ),
          },
          {
            id: 'exponentielles-wachstum',
            status: 'ready',
            slug: L('exponentielles-wachstum', 'exponential-growth'),
            title: L('Exponentielles Wachstum und Zerfall', 'Exponential growth and decay'),
            summary: L(
              'Seerosen, Zinseszins, Zerfall und gefaltetes Papier: Exponentielles Wachstum mit Wachstumsfaktor, Vergleich mit linearem Wachstum, Zielzeit mit dem Logarithmus, Messwerte anpassen und Üben.',
              'Water lilies, compound interest, decay and folded paper: exponential growth with its growth factor, compared with linear growth, finding the time with the logarithm, fitting measurements and practice.',
            ),
            grades: [10, 11],
            kmk: ['M-L3', 'M-K3', 'M-K4'],
            keywords: L(
              ['exponentielles Wachstum', 'Wachstumsfaktor', 'Verdopplungszeit', 'Halbwertszeit', 'Zinseszins', 'Zerfall', 'Exponentialfunktion', 'logarithmische Skala', 'Papier falten', 'Prozentrechnung', 'Exponentialgleichung', 'Logarithmus', 'linear oder exponentiell'],
              ['exponential growth', 'growth factor', 'doubling time', 'half-life', 'compound interest', 'decay', 'exponential function', 'logarithmic scale', 'paper folding', 'percentages', 'exponential equation', 'logarithm', 'linear or exponential'],
            ),
            thumb: 'growth',
          },
          {
            id: 'wachstumsmodelle',
            status: 'ready',
            slug: L('wachstumsmodelle', 'growth-models'),
            title: L('Wachstumsmodelle im Vergleich', 'Growth models compared'),
            summary: L(
              'Linear, exponentiell, beschränkt oder logistisch? Die vier Modelle nebeneinander – als Formel und Schritt für Schritt, mit Änderungsrate, Wendepunkt, Kennzeichen in der Wertetabelle und echten Messreihen zum Anpassen.',
              'Linear, exponential, bounded or logistic? The four models side by side – as a formula and step by step, with rate of change, inflection point, table characteristics and data series to fit.',
            ),
            grades: [10, 12],
            kmk: ['M-L4', 'M-K3', 'M-K4', 'M-K5'],
            keywords: L(
              ['Wachstumsmodelle', 'lineares Wachstum', 'exponentielles Wachstum', 'beschränktes Wachstum', 'begrenztes Wachstum', 'logistisches Wachstum', 'Sättigungsgrenze', 'Schranke', 'rekursiv', 'explizit', 'Wachstumsfaktor', 'Verdopplungszeit', 'Halbwertszeit', 'Wendepunkt', 'Änderungsrate', 'Differenzialgleichung', 'Modellieren', 'Messdaten', 'Regression'],
              ['growth models', 'linear growth', 'exponential growth', 'bounded growth', 'limited growth', 'logistic growth', 'carrying capacity', 'limit', 'recursive', 'explicit', 'growth factor', 'doubling time', 'half-life', 'inflection point', 'rate of change', 'differential equation', 'modelling', 'data', 'regression'],
            ),
          },
          {
            id: 'e-funktion',
            status: 'ready',
            slug: L('natuerliche-exponentialfunktion', 'natural-exponential-function'),
            title: L('Die natürliche Exponentialfunktion', 'The natural exponential function'),
            summary: L(
              'Warum ist die Zahl e so besonders? Bei der e-Funktion sind Graph und Ableitung genau gleich.',
              'Why is the number e so special? For the exponential function, the graph and its derivative are exactly the same.',
            ),
            grades: [11, 13],
            kmk: ['M-L3', 'M-K5', 'M-K4', 'M-K1'],
            keywords: L(
              ['e-Funktion', 'Exponentialfunktion', 'eulersche Zahl', 'e', 'Ableitung', 'Tangente', 'Steigungsdreieck', 'natürlicher Logarithmus', 'ln', 'Umkehrfunktion', 'Zinseszins', 'Grenzwert', 'Stammfunktion'],
              ['exponential function', 'natural exponential', "Euler's number", 'e', 'derivative', 'tangent', 'slope triangle', 'natural logarithm', 'ln', 'inverse function', 'compound interest', 'limit', 'antiderivative'],
            ),
          },
        ]),
        topic('ganzrationale', L('Ganzrationale Funktionen', 'Polynomial functions'), [
          {
            id: 'ganzrationale-funktionen',
            status: 'ready',
            slug: L('ganzrationale-funktionen', 'polynomial-functions'),
            title: L('Ganzrationale Funktionen: Nullstellen, Vielfachheit und Randverhalten', 'Polynomial functions: zeros, multiplicity and end behaviour'),
            summary: L(
              'Schneidet der Graph die x-Achse oder berührt er sie nur? Die Vielfachheit der Nullstelle entscheidet, der höchste Exponent das Verhalten weit draußen.',
              'Does the graph cross the x-axis or only touch it? The multiplicity of the zero decides, the highest power decides what happens far out.',
            ),
            grades: [10, 11],
            kmk: ['M-L3', 'M-K4', 'M-K5'],
            keywords: L(
              ['ganzrationale Funktion', 'Polynom', 'Nullstelle', 'Vielfachheit', 'Linearfaktor', 'Berührpunkt', 'Terrassenpunkt', 'Vorzeichenwechsel', 'Vorzeichentabelle', 'Randverhalten', 'Grad', 'Leitkoeffizient', 'Normalform', 'Ausmultiplizieren', 'y-Achsenabschnitt'],
              ['polynomial function', 'polynomial', 'zero', 'root', 'multiplicity', 'linear factor', 'touching point', 'terrace point', 'sign change', 'sign chart', 'end behaviour', 'degree', 'leading coefficient', 'expanded form', 'y-intercept'],
            ),
          },
        ]),
        topic('eigenschaften', L('Eigenschaften von Funktionen', 'Properties of functions'), [
          {
            id: 'transformationen',
            status: 'ready',
            slug: L('graphen-verschieben-strecken-spiegeln', 'shifting-stretching-reflecting-graphs'),
            title: L('Graphen verschieben, strecken und spiegeln', 'Shifting, stretching and reflecting graphs'),
            summary: L(
              'Verschieben, strecken, spiegeln: Jede Bewegung des Graphen hinterlässt eine Spur im Funktionsterm.',
              'Shift, stretch, reflect: every move of the graph leaves its mark in the function\'s equation.',
            ),
            grades: [10, 12],
            kmk: ['M-L3', 'M-K4'],
            keywords: L(
              ['Verschiebung', 'Streckung', 'Stauchung', 'Spiegelung', 'Transformation', 'Graph', 'Parameter', 'Grundfunktion', 'x-Richtung', 'y-Richtung', 'Asymptote', 'Reihenfolge', 'Definitionsmenge', 'Wertemenge'],
              ['shift', 'translation', 'stretch', 'compression', 'reflection', 'transformation', 'graph', 'parameter', 'basic function', 'order', 'domain', 'range'],
            ),
          },
          {
            id: 'folgen-reihen',
            status: 'ready',
            slug: L('folgen-und-reihen-grenzwert', 'sequences-and-series-limit'),
            title: L('Folgen und Reihen: Grenzwert und Summe', 'Sequences and series: limit and sum'),
            summary: L(
              'Kommen die Glieder einer Folge einer Zahl beliebig nahe? Ein Streifen um den Grenzwert zeigt es. Teilsummen verraten, ob eine unendliche Summe einen Wert hat.',
              'Do the terms of a sequence get close to a number? A strip around the limit shows it. Partial sums reveal whether an infinite sum has a value.',
            ),
            grades: [10, 12],
            kmk: ['M-L4', 'M-K2', 'M-K4', 'M-K5'],
            keywords: L(
              ['Folge', 'Zahlenfolge', 'Folgenglied', 'arithmetische Folge', 'geometrische Folge', 'explizit', 'rekursiv', 'Fibonacci', 'Grenzwert', 'Konvergenz', 'Divergenz', 'ε-Umgebung', 'Nullfolge', 'Eulersche Zahl', 'Reihe', 'Teilsumme', 'geometrische Reihe', 'harmonische Reihe', 'Gaußsche Summenformel', 'unendliche Summe', 'periodische Dezimalzahl', 'Koch-Kurve', 'Sparplan', 'Kredit'],
              ['sequence', 'term', 'arithmetic sequence', 'geometric sequence', 'explicit', 'recursive', 'Fibonacci', 'limit', 'convergence', 'divergence', 'ε-neighbourhood', 'null sequence', "Euler's number", 'series', 'partial sum', 'geometric series', 'harmonic series', "Gauss's sum formula", 'infinite sum', 'recurring decimal', 'Koch curve', 'savings plan', 'loan'],
            ),
          },
          {
            id: 'grenzverhalten',
            status: 'ready',
            slug: L('grenzverhalten-asymptoten', 'limits-and-asymptotes'),
            title: L('Grenzverhalten und Asymptoten', 'Limits and asymptotes'),
            summary: L(
              'Was passiert mit einem Graphen, wenn x sehr groß wird? Ein Punkt läuft nach außen, und eine Lupe zeigt, wie nah er der Asymptote kommt.',
              'What happens to a graph when x gets very large? A point runs outwards and a magnifier shows how close it gets to the asymptote.',
            ),
            grades: [10, 12],
            kmk: ['M-L3', 'M-K1', 'M-K4'],
            keywords: L(
              ['Grenzwert', 'Grenzverhalten', 'Asymptote', 'waagrechte Asymptote', 'unendlich', 'Limes', 'ε-Schlauch', 'ε-Streifen', 'Gradregel', 'Annäherung', 'Wertetabelle', 'gebrochen-rationale Funktion'],
              ['limit', 'end behaviour', 'asymptote', 'horizontal asymptote', 'infinity', 'epsilon strip', 'approach', 'table of values', 'rational function'],
            ),
          },
          {
            id: 'umkehrfunktion',
            status: 'ready',
            slug: L('umkehrfunktion', 'inverse-function'),
            title: L('Umkehrfunktionen: Spiegeln an y = x', 'Inverse functions: reflecting in y = x'),
            summary: L(
              'Den Graphen an y = x spiegeln, und die Umkehrfunktion ist da. Das klappt nur, wenn kein Funktionswert zweimal vorkommt.',
              'Reflect the graph in y = x and the inverse function appears. It only works if no function value occurs twice.',
            ),
            grades: [10, 12],
            kmk: ['M-L3', 'M-K4', 'M-K5', 'M-K1'],
            keywords: L(
              ['Umkehrfunktion', 'umkehrbar', 'Spiegelung', 'Winkelhalbierende', 'y = x', 'Wurzelfunktion', 'Logarithmus', 'ln', 'Monotonie', 'streng monoton', 'Definitionsmenge', 'Wertemenge', 'Ableitung der Umkehrfunktion', 'senkrechte Tangente', 'arcsin'],
              ['inverse function', 'invertible', 'reflection', 'y = x', 'square root', 'logarithm', 'ln', 'monotonic', 'strictly monotonic', 'domain', 'range', 'derivative of the inverse', 'vertical tangent', 'arcsin'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'stochastik',
      slug: L('daten-und-zufall', 'data-and-chance'),
      title: L('Daten und Zufall', 'Data and chance'),
      // Viele suchen nach dem Fachwort: „Stochastik“ findet alle Simulationen dieses Bereichs
      searchAliases: L('Stochastik Statistik Wahrscheinlichkeitsrechnung', 'stochastics statistics probability'),
      description: L(
        'Daten darstellen und kritisch lesen, Zufallsexperimente tausendfach wiederholen und Verteilungen entstehen sehen.',
        'Display and critically read data, repeat random experiments thousands of times and watch distributions emerge.',
      ),
      kmk: ['M-L5', 'M-K3', 'M-K4'],
      topics: [
        topic('zaehlen', L('Zählen', 'Counting'), [
          {
            id: 'zaehlprinzip',
            status: 'ready',
            slug: L('zaehlprinzip-baumdiagramm', 'counting-principle-tree-diagram'),
            title: L('Zählprinzip und Baumdiagramm', 'Counting principle and tree diagrams'),
            summary: L(
              'Wie viele Outfits oder Eiskombinationen gibt es? Ein Baumdiagramm wächst Stufe für Stufe, und du siehst, warum man die Möglichkeiten multipliziert.',
              'How many outfits or ice cream combinations are there? A tree diagram grows step by step and shows why you multiply the options.',
            ),
            grades: [5, 13],
            kmk: ['M-L5', 'M-L1', 'M-K2', 'M-K4'],
            keywords: L(
              ['Zählprinzip', 'Produktregel', 'Baumdiagramm', 'Kombinatorik', 'systematisches Abzählen', 'mit Wiederholung', 'ohne Wiederholung', 'Fakultät', 'Reihenfolge', 'PIN'],
              ['counting principle', 'product rule', 'tree diagram', 'combinatorics', 'systematic counting', 'with repetition', 'without repetition', 'factorial', 'order', 'PIN'],
            ),
          },
        ]),
        topic('daten', L('Daten auswerten', 'Analysing data'), [
          {
            id: 'diagramme',
            status: 'ready',
            slug: L('diagramme-lesen-und-pruefen', 'reading-charts-critically'),
            title: L('Diagramme lesen und kritisch prüfen', 'Reading charts critically'),
            summary: L(
              'Stelle dieselben Daten als Säulen-, Linien-, Kreisdiagramm und mehr dar und entdecke, wie Diagramme täuschen können.',
              'Show the same data as bar, line and pie charts and more, and discover how charts can mislead.',
            ),
            grades: [5, 11],
            kmk: ['M-L5', 'M-K6', 'M-K4', 'M-K1'],
            keywords: L(
              ['Diagramm', 'Säulendiagramm', 'Balkendiagramm', 'Kreisdiagramm', 'Liniendiagramm', 'Piktogramm', 'Streifendiagramm', 'Strichliste', 'Anteil', 'Prozent', 'Mittelpunktswinkel', 'abgeschnittene Achse', 'Täuschung', 'Daten'],
              ['chart', 'column chart', 'bar chart', 'pie chart', 'line chart', 'pictogram', 'strip chart', 'tally chart', 'share', 'percent', 'central angle', 'truncated axis', 'misleading graphs', 'data'],
            ),
          },
          {
            id: 'boxplot',
            status: 'ready',
            slug: L('mittelwert-median-boxplot', 'mean-median-box-plot'),
            title: L('Mittelwert, Median und Boxplot', 'Mean, median and box plots'),
            summary: L(
              'Ein Ausreißer zieht den Mittelwert weg, der Median bleibt fast stehen. Ziehen an einzelnen Datenpunkten zeigt, wie robust welcher Wert ist.',
              'One outlier pulls the mean away while the median barely moves. Dragging single data points shows which value is how robust.',
            ),
            grades: [6, 13],
            kmk: ['M-L5', 'M-K4', 'M-K1', 'M-K6'],
            keywords: L(
              ['Boxplot', 'Median', 'Zentralwert', 'Mittelwert', 'arithmetisches Mittel', 'Quartil', 'Quartilsabstand', 'Spannweite', 'Minimum', 'Maximum', 'Rangliste', 'Ausreißer', 'Kenngrößen', 'Daten vergleichen'],
              ['box plot', 'box-and-whisker plot', 'median', 'mean', 'average', 'quartile', 'interquartile range', 'range', 'minimum', 'maximum', 'ordered list', 'outlier', 'summary statistics', 'comparing data'],
            ),
          },
        ]),
        topic('wahrscheinlichkeit', L('Wahrscheinlichkeit', 'Probability'), [
          {
            id: 'gesetz-grosse-zahlen',
            status: 'ready',
            slug: L('gesetz-der-grossen-zahlen', 'law-of-large-numbers'),
            title: L('Gesetz der großen Zahlen', 'Law of large numbers'),
            summary: L(
              'Wirf eine Münze, einen Würfel oder einen Reißnagel tausendmal: Die relative Häufigkeit pendelt sich bei der Wahrscheinlichkeit ein. Prüfe, ob die Münze ein Gedächtnis hat, ob eine Folge echt ist oder ein Würfel gezinkt, und übe in zwei Niveaus.',
              'Toss a coin, a die or a drawing pin a thousand times: the relative frequency settles down at the probability. Test whether the coin has a memory, whether a sequence is real or a die loaded, and practise at two levels.',
            ),
            grades: [6, 13],
            kmk: ['M-L5', 'M-K3', 'M-K4'],
            keywords: L(
              ['relative Häufigkeit', 'absolute Häufigkeit', 'Wahrscheinlichkeit', 'Zufallsexperiment', 'Würfel', 'Münze', 'Reißnagel', 'empirisches Gesetz der großen Zahlen', 'Spielerfehlschluss', 'Augensumme', 'gezinkter Würfel'],
              ['relative frequency', 'absolute frequency', 'probability', 'random experiment', 'die', 'coin', 'drawing pin', 'law of large numbers', 'gambler’s fallacy', 'sum of two dice', 'loaded die'],
            ),
            thumb: 'frequency',
          },
          {
            id: 'monte-carlo-pi',
            status: 'ready',
            slug: L('monte-carlo-pi', 'monte-carlo-pi'),
            title: L('Monte-Carlo-Methode: π mit Zufall bestimmen', 'Monte Carlo method: estimating π by chance'),
            summary: L(
              'Zufällige Punkte fallen auf ein Quadrat mit einem Kreis darin. Aus dem Anteil im Kreis lässt sich π schätzen. Auch fallende Nadeln (Buffon) verraten π, ein Teich wird mit Punkten ausgemessen, und 200 Versuche zeigen, wie genau eine Schätzung ist. Mit Übungsaufgaben.',
              'Random points fall on a square with a circle inside. From the share inside the circle you can estimate π. Falling needles (Buffon) also reveal π, a pond is measured with points, and 200 trials show how accurate an estimate is. With practice tasks.',
            ),
            grades: [7, 10],
            kmk: ['M-L5', 'M-L2', 'M-K3'],
            keywords: L(
              ['Monte-Carlo', 'Kreiszahl', 'Pi', 'Simulation', 'Zufallszahlen', 'Flächenverhältnis', 'Kreisfläche', 'Buffon', 'Nadelproblem', 'Flächen schätzen', 'Genauigkeit', 'Zufallspunkte'],
              ['Monte Carlo', 'pi', 'simulation', 'random numbers', 'area ratio', 'circle area', 'Buffon', 'needle problem', 'estimating areas', 'accuracy', 'random points'],
            ),
            thumb: 'monte-carlo',
          },
          {
            id: 'baumdiagramm',
            status: 'ready',
            slug: L('baumdiagramm-pfadregeln', 'tree-diagram-path-rules'),
            title: L('Mehrstufige Zufallsexperimente und Pfadregeln', 'Multi-stage experiments and path rules'),
            summary: L(
              'Ziehe Kugeln aus einer Urne, mit oder ohne Zurücklegen. Das Baumdiagramm und die Pfadregeln zeigen, wie man Wahrscheinlichkeiten berechnet.',
              'Draw balls from an urn, with or without replacement. The tree diagram and the path rules show how to calculate probabilities.',
            ),
            grades: [8, 13],
            kmk: ['M-L5', 'M-K4', 'M-K3', 'M-K2'],
            keywords: L(
              ['Baumdiagramm', 'Pfadregel', 'Produktregel', 'Summenregel', 'Urnenmodell', 'mit Zurücklegen', 'ohne Zurücklegen', 'mehrstufiges Zufallsexperiment', 'Ereignis', 'Gegenereignis', 'Simulation', 'relative Häufigkeit'],
              ['tree diagram', 'path rule', 'product rule', 'sum rule', 'urn model', 'with replacement', 'without replacement', 'multi-stage experiment', 'event', 'complement', 'simulation', 'relative frequency'],
            ),
          },
          {
            id: 'geburtstagsproblem',
            status: 'ready',
            slug: L('geburtstagsproblem', 'birthday-problem'),
            title: L('Geburtstagsproblem simulieren', 'Simulating the birthday problem'),
            summary: L(
              'Wie wahrscheinlich ist es, dass zwei in der Klasse am selben Tag Geburtstag haben? Schon ab 23 Personen ist es wahrscheinlicher als nicht.',
              'How likely is it that two people in a class share a birthday? From just 23 people on, it is more likely than not.',
            ),
            grades: [8, 13],
            kmk: ['M-L5', 'M-K3', 'M-K2', 'M-K1'],
            keywords: L(
              ['Geburtstagsproblem', 'Geburtstagsparadoxon', 'Gegenereignis', 'Simulation', 'Pfadregel', 'Laplace', 'relative Häufigkeit', 'Wahrscheinlichkeit', '23 Personen', 'Paare', 'Schubfachprinzip', 'Gesetz der großen Zahlen'],
              ['birthday problem', 'birthday paradox', 'complement', 'simulation', 'path rule', 'Laplace', 'relative frequency', 'probability', '23 people', 'pairs', 'pigeonhole principle', 'law of large numbers'],
            ),
          },
        ]),
        topic('verknuepfte-ereignisse', L('Verknüpfte Ereignisse und bedingte Wahrscheinlichkeit', 'Combined events and conditional probability'), [
          {
            id: 'vierfeldertafel',
            status: 'ready',
            slug: L('vierfeldertafel-mengendiagramm', 'two-way-table-venn-diagram'),
            title: L('Vierfeldertafel und Mengendiagramm', 'Two-way tables and Venn diagrams'),
            summary: L(
              'Vierfeldertafel, Mengendiagramm und Baumdiagramm zeigen dieselben Daten und hängen zusammen. Wer eins verändert, sieht die anderen mitlaufen.',
              'A two-way table, a Venn diagram and a tree diagram show the same data and are linked. Change one and the others follow.',
            ),
            grades: [8, 13],
            kmk: ['M-L5', 'M-K4', 'M-K1'],
            keywords: L(
              ['Vierfeldertafel', 'Mengendiagramm', 'Venn-Diagramm', 'Schnittmenge', 'Vereinigungsmenge', 'Gegenereignis', 'Additionssatz', 'Baumdiagramm', 'umgekehrter Baum', 'bedingte Wahrscheinlichkeit', 'Unabhängigkeit', 'Randsumme', 'Einheitsquadrat', 'natürliche Häufigkeiten'],
              ['two-way table', 'contingency table', 'Venn diagram', 'intersection', 'union', 'complement', 'addition rule', 'tree diagram', 'reversed tree', 'conditional probability', 'independence', 'marginal total', 'unit square', 'natural frequencies'],
            ),
          },
          {
            id: 'ziegenproblem',
            status: 'ready',
            slug: L('ziegenproblem', 'monty-hall-problem'),
            title: L('Ziegenproblem', 'Monty Hall problem'),
            summary: L(
              'Spiele selbst oder simuliere tausende Spiele: Lohnt es sich, die Tür zu wechseln? Alle Fälle, 100 Türen und andere Spielregeln zeigen, warum die Antwort von der Moderation abhängt.',
              'Play yourself or simulate thousands of games: is it worth switching doors? All cases, 100 doors and changed rules show why the answer depends on the host.',
            ),
            grades: [9, 12],
            kmk: ['M-L5', 'M-K2', 'M-K3'],
            keywords: L(
              ['Ziegenproblem', 'Monty-Hall-Problem', 'Drei-Türen-Problem', 'bedingte Wahrscheinlichkeit', 'Simulation', 'Baumdiagramm', 'Wechseln', '100 Türen', 'Schachtelparadoxon', 'Bertrand', 'drei Gefangene'],
              ['Monty Hall problem', 'three doors', 'goat', 'conditional probability', 'simulation', 'tree diagram', 'switch', '100 doors', 'Bertrand’s box paradox', 'three prisoners'],
            ),
            thumb: 'doors',
          },
          {
            id: 'bedingte-wahrscheinlichkeit',
            status: 'ready',
            slug: L('bedingte-wahrscheinlichkeit-medizinische-tests', 'conditional-probability-medical-tests'),
            title: L('Bedingte Wahrscheinlichkeit am Beispiel medizinischer Tests', 'Conditional probability with medical tests'),
            summary: L(
              'Ein medizinischer Test ist positiv, aber wie wahrscheinlich ist man wirklich krank? 1000 Personen zeigen, warum die Antwort oft überrascht.',
              'A medical test is positive, but how likely is it that you are really ill? 1000 people show why the answer is often surprising.',
            ),
            grades: [9, 13],
            kmk: ['M-L5', 'M-K3', 'M-K4', 'M-K1'],
            keywords: L(
              ['bedingte Wahrscheinlichkeit', 'Satz von Bayes', 'Sensitivität', 'Spezifität', 'Prävalenz', 'Vorhersagewert', 'falsch positiv', 'falsch negativ', 'Basisrate', 'natürliche Häufigkeiten', 'umgekehrter Baum', 'medizinischer Test', 'Schnelltest'],
              ['conditional probability', 'Bayes’ theorem', 'sensitivity', 'specificity', 'prevalence', 'predictive value', 'false positive', 'false negative', 'base rate fallacy', 'natural frequencies', 'reversed tree', 'medical test', 'rapid test'],
            ),
          },
        ]),
        topic('verteilungen', L('Wahrscheinlichkeitsverteilungen und Testen', 'Probability distributions and testing'), [
          {
            id: 'galtonbrett',
            status: 'ready',
            slug: L('galtonbrett', 'galton-board'),
            title: L('Galtonbrett', 'Galton board'),
            summary: L(
              'An jedem Nagel links oder rechts, rein zufällig. Trotzdem türmen sich die Kugeln jedes Mal zur selben Glockenform auf. Übungsaufgaben fragen nach der Zahl der Wege und der Wahrscheinlichkeit für ein Fach.',
              'Left or right at every pin, purely by chance. Yet every time the balls pile up into the same bell shape. Practice tasks ask for the number of paths and the probability of a bin.',
            ),
            grades: [9, 12],
            kmk: ['M-L5', 'M-K3', 'M-K4'],
            keywords: L(
              ['Galtonbrett', 'Binomialverteilung', 'Bernoulli-Kette', 'Pascal’sches Dreieck', 'Binomialkoeffizient', 'Normalverteilung', 'Erwartungswert', 'Standardabweichung', 'n über k', 'höchstens', 'mindestens', 'Sigma-Umgebung', 'Münzwurf', 'Zufallsversuch'],
              ['Galton board', 'binomial distribution', 'Bernoulli trials', 'Pascal’s triangle', 'binomial coefficient', 'normal distribution', 'expected value', 'standard deviation', 'n choose k', 'at most', 'at least', 'sigma interval', 'coin toss', 'random experiment'],
            ),
            thumb: 'galton',
          },
          {
            id: 'binomialverteilung',
            status: 'ready',
            slug: L('binomialverteilung', 'binomial-distribution'),
            title: L('Binomialverteilung', 'Binomial distribution'),
            summary: L(
              'Das Histogramm der Binomialverteilung: Wähle einen Bereich und lies die Wahrscheinlichkeit direkt ab.',
              'The histogram of the binomial distribution: choose a range and read off the probability directly.',
            ),
            grades: [11, 13],
            kmk: ['M-L5', 'M-K4', 'M-K5'],
            keywords: L(
              ['Binomialverteilung', 'Bernoulli-Kette', 'Bernoulli-Experiment', 'Binomialkoeffizient', 'kumulierte Verteilungsfunktion', 'Treppenfunktion', 'Erwartungswert', 'Standardabweichung', 'Sigma-Umgebung', 'Trefferwahrscheinlichkeit', 'höchstens', 'mindestens'],
              ['binomial distribution', 'Bernoulli chain', 'Bernoulli trial', 'binomial coefficient', 'cumulative distribution function', 'step function', 'expected value', 'standard deviation', 'sigma interval', 'probability of success', 'at most', 'at least'],
            ),
          },
          {
            id: 'signifikanztest',
            status: 'ready',
            slug: L('signifikanztest', 'significance-test'),
            title: L('Einseitiger Signifikanztest: Fehler 1. und 2. Art', 'One-sided significance test: type I and II errors'),
            summary: L(
              'Ein Test entscheidet zwischen zwei Vermutungen. Farbige Flächen zeigen, wie oft er sich irren kann.',
              'A test decides between two hypotheses. Coloured areas show how often it can be wrong.',
            ),
            grades: [12, 13],
            kmk: ['M-L5', 'M-K1', 'M-K3', 'M-K4'],
            keywords: L(
              ['Signifikanztest', 'Hypothesentest', 'Nullhypothese', 'Gegenhypothese', 'Signifikanzniveau', 'Ablehnungsbereich', 'Annahmebereich', 'kritischer Wert', 'Entscheidungsregel', 'Fehler 1. Art', 'Fehler 2. Art', 'Irrtumswahrscheinlichkeit', 'Gütefunktion', 'Binomialverteilung'],
              ['significance test', 'hypothesis test', 'null hypothesis', 'alternative hypothesis', 'significance level', 'critical region', 'acceptance region', 'critical value', 'decision rule', 'type I error', 'type II error', 'power', 'power curve', 'binomial distribution'],
            ),
          },
          {
            id: 'normalverteilung',
            status: 'ready',
            slug: L('normalverteilung', 'normal-distribution'),
            title: L('Normalverteilung', 'Normal distribution'),
            summary: L(
              'Wie viele Flaschen sind zu leicht befüllt? Unter der Glockenkurve ist jede Wahrscheinlichkeit eine Fläche, mit den Sigma-Regeln als Faustregel.',
              'How many bottles are underfilled? Under the bell curve every probability is an area, with the sigma rules as a rule of thumb.',
            ),
            grades: [12, 13],
            uni: true,
            kmk: ['M-L5', 'M-K3', 'M-K4', 'M-K5'],
            keywords: L(
              ['Normalverteilung', 'Gauß', 'Glockenkurve', 'Dichtefunktion', 'Verteilungsfunktion', 'Erwartungswert', 'Standardabweichung', 'Sigma-Regeln', 'Standardisierung', 'z-Wert', 'Quantil', 'z-Tabelle', 'Wendestelle', 'Toleranz', 'Qualitätskontrolle', 'stetige Zufallsgröße', 'Binomialverteilung', 'Näherung', 'Stetigkeitskorrektur', 'Laplace-Bedingung', 'Stichprobe', 'Histogramm'],
              ['normal distribution', 'Gaussian', 'bell curve', 'density', 'distribution function', 'mean', 'standard deviation', 'sigma rules', 'z-score', 'quantile', 'z table', 'point of inflection', 'tolerance', 'quality control', 'continuous random variable', 'binomial distribution', 'approximation', 'continuity correction', 'Laplace condition', 'sample', 'histogram'],
            ),
          },
          {
            id: 'verteilungen',
            status: 'ready',
            slug: L('poisson-hypergeometrische-exponentialverteilung', 'poisson-hypergeometric-exponential'),
            title: L('Weitere Verteilungen: Poisson, hypergeometrisch, exponentiell', 'More distributions: Poisson, hypergeometric, exponential'),
            summary: L(
              'Anrufe pro Minute, Lotto, Warten auf die erste Sechs oder auf den nächsten Zerfall: Vier Verteilungen neben der Binomialverteilung – zählen, ziehen, warten und entscheiden, welche passt.',
              'Calls per minute, a lottery, waiting for the first six or the next decay: four distributions beyond the binomial – count, draw, wait and decide which one fits.',
            ),
            grades: [12, 13],
            kmk: ['M-L5', 'M-K3', 'M-K4', 'M-K5'],
            keywords: L(
              ['Poisson-Verteilung', 'seltene Ereignisse', 'Näherung', 'Binomialverteilung', 'hypergeometrische Verteilung', 'Ziehen ohne Zurücklegen', 'Lotto', 'Qualitätskontrolle', 'Exponentialverteilung', 'Wartezeit', 'Lebensdauer', 'geometrische Verteilung', 'erster Treffer', 'Halbwertszeit', 'Dichte', 'Verteilungsfunktion', 'Erwartungswert', 'stetige Zufallsgröße', 'Gedächtnislosigkeit'],
              ['Poisson distribution', 'rare events', 'approximation', 'binomial distribution', 'hypergeometric distribution', 'drawing without replacement', 'lottery', 'quality control', 'exponential distribution', 'waiting time', 'lifetime', 'geometric distribution', 'first success', 'half-life', 'density', 'distribution function', 'expected value', 'continuous random variable', 'memorylessness'],
            ),
          },
          {
            id: 'konfidenzintervall',
            status: 'ready',
            slug: L('prognose-konfidenzintervall', 'prediction-confidence-interval'),
            title: L('Prognose- und Konfidenzintervalle', 'Prediction and confidence intervals'),
            summary: L(
              'Viele Stichproben ziehen und zusehen, wie die Intervalle das wahre p treffen oder verfehlen – mit Prognoseintervall, Konfidenzellipse und dem nötigen Stichprobenumfang für eine Umfrage.',
              'Draw many samples and watch the intervals hit or miss the true p. Plus the prediction interval, the confidence ellipse and the sample size needed for a poll.',
            ),
            grades: [12, 13],
            kmk: ['M-L5', 'M-K1', 'M-K3', 'M-K5'],
            keywords: L(
              ['Konfidenzintervall', 'Vertrauensintervall', 'Prognoseintervall', 'Sicherheitswahrscheinlichkeit', 'Konfidenzniveau', 'Sigma-Regeln', 'relative Häufigkeit', 'Schätzen', 'beurteilende Statistik', 'Konfidenzellipse', 'Stichprobenumfang', 'Umfrage', 'Fehlerschranke', 'Laplace-Bedingung', 'Überdeckungswahrscheinlichkeit', 'Wilson-Intervall'],
              ['confidence interval', 'prediction interval', 'confidence level', 'sigma rules', 'relative frequency', 'estimation', 'inferential statistics', 'confidence ellipse', 'sample size', 'poll', 'margin of error', 'coverage probability', 'Wilson interval'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'analysis',
      slug: L('analysis', 'calculus'),
      title: L('Analysis', 'Calculus'),
      description: L(
        'Ableitung und Integral anschaulich: von der Sekante zur Tangente, von Rechtecksummen zur Fläche und vom Graphen zur Stammfunktion.',
        'Derivatives and integrals made visual: from secant to tangent, from rectangle sums to area and from a graph to its antiderivative.',
      ),
      kmk: ['M-L3', 'M-L2', 'M-K1', 'M-K4'],
      topics: [
        topic('differenzialrechnung', L('Differenzialrechnung', 'Differential calculus'), [
          {
            id: 'sekante-tangente',
            status: 'ready',
            slug: L('sekante-tangente', 'secant-to-tangent'),
            title: L('Von der Sekante zur Tangente', 'From secant to tangent'),
            summary: L(
              'Lass einen Punkt Q auf P zulaufen: Aus der Sekante wird die Tangente und aus der mittleren Steigung die Ableitung. Mit h-Methode als Fläche, Lupe, Grenzwerten von links und rechts, Tangente und Normale, Auto, Bergstrecke und Aufgaben.',
              'Let a point Q move towards P: the secant becomes the tangent, and the average slope becomes the derivative. With first principles as an area, a magnifier, limits from both sides, tangent and normal, a car, a hill ride and exercises.',
            ),
            grades: [10, 11],
            kmk: ['M-L3', 'M-K4', 'M-K5'],
            keywords: L(
              ['Sekante', 'Tangente', 'Differenzenquotient', 'Differentialquotient', 'Ableitung', 'Steigung', 'Grenzwert', 'h-Methode', 'lokale Änderungsrate', 'Normale', 'Tangentengleichung', 'Differenzierbarkeit', 'Steigungswinkel'],
              ['secant', 'tangent', 'difference quotient', 'derivative', 'slope', 'limit', 'rate of change', 'normal', 'tangent equation', 'differentiability', 'angle of slope'],
            ),
            thumb: 'secant',
          },
          {
            id: 'ableitungsfunktion',
            status: 'ready',
            slug: L('ableitungsfunktion-grafisch', 'derivative-function-graphically'),
            title: L('Ableitungsfunktion grafisch', 'The derivative function graphically'),
            summary: L(
              'Eine Tangente gleitet am Graphen entlang und zeichnet dabei die Steigung als neuen Graphen: die Ableitungsfunktion.',
              'A tangent slides along the graph and draws its slope as a new graph: the derivative function.',
            ),
            grades: [10, 12],
            kmk: ['M-L3', 'M-K4', 'M-K1', 'M-K5', 'M-K3'],
            keywords: L(
              ['Ableitung', 'Ableitungsfunktion', 'Tangente', 'Sekante', 'Differenzenquotient', 'Steigungsdreieck', 'grafisches Ableiten', 'Monotonie', 'Extremstelle', 'Wendestelle', 'Sattelpunkt', 'zweite Ableitung', 'Krümmung', 'Differenzierbarkeit', 'Faktorregel', 'Summenregel', 'Potenzregel', 'Produktregel', 'Kettenregel', 'Geschwindigkeit', 'Grenzkosten', 'Sinus', 'Kosinus'],
              ['derivative', 'derivative function', 'tangent', 'secant', 'difference quotient', 'slope triangle', 'graphical differentiation', 'monotonicity', 'extremum', 'inflection point', 'saddle point', 'second derivative', 'curvature', 'differentiability', 'constant multiple rule', 'sum rule', 'power rule', 'product rule', 'chain rule', 'velocity', 'marginal cost', 'sine', 'cosine'],
            ),
          },
          {
            id: 'newton-verfahren',
            status: 'ready',
            slug: L('newton-verfahren', 'newtons-method'),
            title: L('Newton-Verfahren', 'Newton’s method'),
            summary: L(
              'Finde eine Nullstelle näherungsweise mit Tangenten. Jeder Schritt bringt dich näher, aber manchmal geht es auch schief.',
              'Approximate a zero with tangent lines. Each step gets you closer, but sometimes it goes wrong.',
            ),
            grades: [10, 12],
            kmk: ['M-L3', 'M-L1', 'M-K2', 'M-K5'],
            keywords: L(
              ['Newton-Verfahren', 'Nullstelle', 'Näherungsverfahren', 'Iteration', 'Tangente', 'Steigungsdreieck', 'Ableitung', 'Startwert', 'quadratische Konvergenz', 'Heron-Verfahren', 'Wurzel 2', 'Einzugsbereich'],
              ['Newton’s method', 'Newton-Raphson', 'zero', 'root', 'iteration', 'tangent', 'slope triangle', 'derivative', 'starting value', 'quadratic convergence', 'Heron’s method', 'basin of attraction'],
            ),
          },
          {
            id: 'kurvendiskussion',
            status: 'ready',
            slug: L('monotonie-extrem-wendestellen', 'monotonicity-extrema-inflection'),
            title: L('Monotonie, Extrem- und Wendestellen', 'Monotonicity, extrema and inflection points'),
            summary: L(
              'Untersuche einen Graphen Schritt für Schritt: Nullstellen, Hoch- und Tiefpunkte, Wendepunkte und wo er steigt oder fällt.',
              'Analyse a graph step by step: zeros, maximum and minimum points, inflection points and where it rises or falls.',
            ),
            grades: [10, 12],
            kmk: ['M-L3', 'M-K5', 'M-K1', 'M-K4'],
            keywords: L(
              ['Kurvendiskussion', 'Funktionsuntersuchung', 'Monotonie', 'Extremstelle', 'Hochpunkt', 'Tiefpunkt', 'Terrassenpunkt', 'Wendepunkt', 'notwendige Bedingung', 'hinreichende Bedingung', 'Vorzeichenwechsel', 'Vorzeichentabelle', 'Krümmung', 'Symmetrie', 'Tangente', 'f″-Kriterium'],
              ['curve sketching', 'monotonicity', 'extremum', 'maximum', 'minimum', 'terrace point', 'inflection point', 'necessary condition', 'sufficient condition', 'sign change', 'sign chart', 'concavity', 'symmetry', 'tangent', 'second-derivative test'],
            ),
          },
          {
            id: 'ableitungsregeln',
            status: 'ready',
            slug: L('ableitungsregeln-werkstatt', 'differentiation-rules-workshop'),
            title: L('Ableitungsregeln: die Werkstatt', 'Differentiation rules: the workshop'),
            summary: L(
              'Term eingeben, Regel erkennen: Produkt, Quotient oder Kette werden farbig in ihre Teile zerlegt und Schritt für Schritt abgeleitet. Der Graph zeigt, dass die Steigung passt – und du kannst deine eigene Ableitung prüfen.',
              'Enter a term, spot the rule: products, quotients and chains are split into coloured parts and differentiated step by step. The graph shows that the slope fits – and you can check your own derivative.',
            ),
            grades: [10, 13],
            kmk: ['M-L3', 'M-K5', 'M-K1', 'M-K4'],
            keywords: L(
              ['Ableitungsregeln', 'Summenregel', 'Faktorregel', 'Potenzregel', 'Produktregel', 'Quotientenregel', 'Kettenregel', 'innere Ableitung', 'äußere Funktion', 'innere Funktion', 'Ableitung von sin', 'Ableitung von cos', 'e-Funktion ableiten', 'ln ableiten', 'Wurzel ableiten', 'Tangente', 'Steigung', 'Ableitung prüfen', 'Termeingabe'],
              ['differentiation rules', 'sum rule', 'constant multiple rule', 'power rule', 'product rule', 'quotient rule', 'chain rule', 'inner derivative', 'outer function', 'inner function', 'derivative of sin', 'derivative of cos', 'derivative of exp', 'derivative of ln', 'derivative of a root', 'tangent', 'slope', 'check a derivative', 'term input'],
            ),
          },
          {
            id: 'extremwertprobleme',
            status: 'ready',
            slug: L('extremwertprobleme', 'optimisation-problems'),
            title: L('Extremwertprobleme', 'Optimisation problems'),
            summary: L(
              'Welche Schachtel fasst am meisten, welche Dose braucht am wenigsten Blech? An fünf Alltagsproblemen findest du mit der Ableitung das Optimum.',
              'Which box holds the most, which can uses the least metal? Five everyday problems show how to find the best solution with the derivative.',
            ),
            grades: [11, 13],
            kmk: ['M-L3', 'M-K3', 'M-K2', 'M-K5'],
            keywords: L(
              ['Extremwertproblem', 'Optimierung', 'Zielfunktion', 'Nebenbedingung', 'Definitionsbereich', 'Ableitung', 'Schachtel', 'Dose', 'Oberfläche', 'Volumen', 'Randwerte', 'Kegel', 'Strahlensatz', 'Rettungsschwimmer', 'Brechungsgesetz', 'Newton-Verfahren'],
              ['optimisation', 'optimization', 'objective function', 'constraint', 'domain', 'derivative', 'box', 'can', 'surface area', 'volume', 'boundary values', 'cone', 'intercept theorem', 'lifeguard', 'law of refraction', "Newton's method"],
            ),
          },
        ]),
        topic('funktionsuntersuchung', L('Funktionenscharen und Stammfunktionen', 'Families of functions and antiderivatives'), [
          {
            id: 'funktionenscharen',
            status: 'ready',
            slug: L('funktionenscharen', 'families-of-functions'),
            title: L('Funktionenscharen', 'Families of functions'),
            summary: L(
              'Ein Parameter, unendlich viele Graphen. Wohin wandern die Hochpunkte, wenn k wächst? Auf einer eigenen Kurve, der Ortskurve.',
              'One parameter, infinitely many graphs. Where do the maxima go as k grows? Along a curve of their own, the locus.',
            ),
            grades: [11, 13],
            kmk: ['M-L3', 'M-K5', 'M-K1', 'M-K2'],
            keywords: L(
              ['Funktionenschar', 'Kurvenschar', 'Parameter', 'Ortskurve', 'Extrempunkte', 'Wendepunkte', 'gemeinsamer Punkt', 'Fallunterscheidung', 'e-Funktion', 'ganzrationale Funktion'],
              ['family of functions', 'family of curves', 'parameter', 'locus', 'extrema', 'points of inflection', 'common point', 'case analysis', 'exponential function', 'polynomial'],
            ),
          },
          {
            id: 'stammfunktion-grafisch',
            status: 'ready',
            slug: L('stammfunktion-grafisch', 'antiderivative-graphically'),
            title: L('Vom Graphen zur Stammfunktion', 'From a graph to its antiderivative'),
            summary: L(
              'Die Höhe eines Graphen wird zur Steigung eines neuen: Wer Kontostände kennt, versteht die Stammfunktion schneller als gedacht.',
              'The height of one graph becomes the slope of another. If you understand bank balances, the antiderivative comes quicker than you think.',
            ),
            grades: [11, 13],
            kmk: ['M-L3', 'M-K4', 'M-K1', 'M-K5'],
            keywords: L(
              ['Stammfunktion', 'grafisches Aufleiten', 'grafisches Integrieren', 'Integrationskonstante', 'Kurvenschar', 'Richtungsfeld', 'Anfangswertproblem', 'Anfangswert', 'orientierte Fläche', 'Flächenbilanz', 'Monotonie', 'Extremstelle', 'Wendestelle', 'Terrassenpunkt', 'Vorzeichentabelle', 'Änderungsrate', 'Bestand'],
              ['antiderivative', 'graphical integration', 'constant of integration', 'family of curves', 'slope field', 'initial value problem', 'signed area', 'monotonicity', 'extremum', 'inflection point', 'saddle point', 'sign chart', 'rate of change', 'accumulation'],
            ),
          },
        ]),
        topic('integralrechnung', L('Integralrechnung', 'Integral calculus'), [
          {
            id: 'ober-untersummen',
            status: 'ready',
            slug: L('ober-und-untersummen', 'riemann-sums'),
            title: L('Integral als Flächenbilanz (Rechtecksummen)', 'The integral as signed area (rectangle sums)'),
            summary: L(
              'Fülle die Fläche unter einem Graphen mit Rechtecken. Je mehr Rechtecke, desto genauer wird der Wert des Integrals. Stapele, was zwischen Ober- und Untersumme fehlt, und rechne den Grenzwert Schritt für Schritt aus. Ein Becken, eine Autofahrt und ein See zeigen, wozu das gut ist. Übungsaufgaben gibt es auf zwei Niveaus.',
              'Fill the area under a graph with rectangles. The more rectangles, the more precisely you get the value of the integral. Stack what is missing between upper and lower sum and work out the limit step by step. A tank, a car journey and a lake show what this is good for. Plus practice tasks on two levels.',
            ),
            grades: [11, 13],
            kmk: ['M-L2', 'M-L3', 'M-K4'],
            keywords: L(
              ['Integral', 'Untersumme', 'Obersumme', 'Rechtecksumme', 'Flächenbilanz', 'Riemann-Summe', 'Trapezregel', 'Grenzwert', 'Summenformel', 'Mittelsumme'],
              ['integral', 'lower sum', 'upper sum', 'Riemann sum', 'signed area', 'trapezoidal rule', 'limit', 'sum of squares', 'midpoint sum'],
            ),
            thumb: 'riemann',
          },
          {
            id: 'hauptsatz',
            status: 'ready',
            slug: L('hauptsatz', 'fundamental-theorem'),
            title: L('Integralfunktion und Hauptsatz', 'Integral function and fundamental theorem'),
            summary: L(
              'Die Fläche unter einem Graphen wächst mit. Ihre Änderungsrate ist genau die Funktion selbst: Das ist der Hauptsatz.',
              'The area under a graph grows as you move along. Its rate of change is exactly the function itself: this is the fundamental theorem.',
            ),
            grades: [11, 13],
            uni: true,
            kmk: ['M-L3', 'M-L2', 'M-K1', 'M-K5'],
            keywords: L(
              ['Hauptsatz der Differential- und Integralrechnung', 'Integralfunktion', 'Stammfunktion', 'bestimmtes Integral', 'Flächenbilanz', 'untere Grenze', 'Differenzenquotient', 'F(b) − F(a)', 'Riemann-Summe', 'Wendestelle', 'Änderungsrate', 'Bestand', 'Grenzkosten'],
              ['fundamental theorem of calculus', 'integral function', 'antiderivative', 'definite integral', 'signed area', 'lower limit', 'difference quotient', 'Riemann sum', 'point of inflection', 'rate of change', 'accumulation', 'marginal cost'],
            ),
          },
          {
            id: 'integrationsregeln',
            status: 'ready',
            slug: L('integrationsregeln-werkstatt', 'integration-rules-workshop'),
            title: L('Integrationsregeln: die Werkstatt', 'Integration rules: the workshop'),
            summary: L(
              'Term eingeben und Stammfunktion finden: Potenz-, Summen- und Faktorregel, lineare Substitution, Substitution und partielle Integration Schritt für Schritt – mit Formansatz, Probe durch Ableiten und der Fläche F(b) − F(a) im Graphen.',
              'Enter a term and find an antiderivative: power, sum and constant multiple rule, linear substitution, substitution and integration by parts step by step – with an ansatz, a check by differentiating and the area F(b) − F(a) in the graph.',
            ),
            grades: [11, 13],
            kmk: ['M-L3', 'M-K5', 'M-K1', 'M-K4'],
            keywords: L(
              ['Integrationsregeln', 'Stammfunktion', 'unbestimmtes Integral', 'bestimmtes Integral', 'Integrationskonstante', 'Potenzregel', 'Summenregel', 'Faktorregel', 'lineare Substitution', 'Substitution', 'partielle Integration', 'logarithmische Integration', 'Formansatz', 'Koeffizientenvergleich', 'Hauptsatz', 'F(b) − F(a)', 'Probe durch Ableiten', 'ln|x|'],
              ['integration rules', 'antiderivative', 'indefinite integral', 'definite integral', 'constant of integration', 'power rule', 'sum rule', 'constant multiple rule', 'linear substitution', 'substitution', 'integration by parts', 'logarithmic integration', 'ansatz', 'comparing coefficients', 'fundamental theorem', 'F(b) − F(a)', 'check by differentiating', 'ln|x|'],
            ),
          },
          {
            id: 'aenderungsrate',
            status: 'ready',
            slug: L('integral-gesamtaenderung', 'integral-total-change'),
            title: L('Integral als Gesamtänderung: von der Geschwindigkeit zum Weg', 'The integral as total change: from velocity to distance'),
            summary: L(
              'Aus der Geschwindigkeit eines Autos wird der zurückgelegte Weg: Die Fläche unter der Kurve zeigt die Gesamtänderung.',
              'From the speed of a car you get the distance travelled: the area under the curve shows the total change.',
            ),
            grades: [11, 13],
            kmk: ['M-L3', 'M-L2', 'M-K3', 'M-K4'],
            keywords: L(
              ['Integral', 'Änderungsrate', 'Gesamtänderung', 'Rekonstruktion', 'Bestand', 'Geschwindigkeit', 'Weg', 'Zufluss', 'Rechtecksumme', 'Mittelsumme', 'zurückgelegter Weg', 'Modellieren'],
              ['integral', 'rate of change', 'total change', 'reconstruction', 'amount', 'velocity', 'distance', 'inflow', 'Riemann sum', 'midpoint sum', 'distance travelled', 'modelling'],
            ),
          },
          {
            id: 'rotationskoerper',
            status: 'ready',
            slug: L('rotationskoerper', 'solids-of-revolution'),
            title: L('Rotationskörper', 'Solids of revolution'),
            summary: L(
              'Die Fläche unter einem Graphen dreht sich um die x-Achse und wird zu einem Körper. Sein Volumen wird mit Scheiben berechnet.',
              'The area under a graph rotates about the x-axis and becomes a solid. Its volume is calculated with thin discs.',
            ),
            grades: [11, 13],
            kmk: ['M-L2', 'M-L3', 'M-L4', 'M-K4'],
            keywords: L(
              ['Rotationskörper', 'Rotationsvolumen', 'Integral', 'Scheibenmethode', 'Querschnitt', 'Kugel', 'Kegel', 'Paraboloid', 'Gabriels Horn', 'Volumen'],
              ['solid of revolution', 'volume of revolution', 'integral', 'disc method', 'cross-section', 'sphere', 'cone', 'paraboloid', 'Gabriel’s horn', 'volume'],
            ),
          },
          {
            id: 'uneigentliche-integrale',
            status: 'ready',
            slug: L('uneigentliche-integrale', 'improper-integrals'),
            title: L('Uneigentliche Integrale', 'Improper integrals'),
            summary: L(
              'Eine Fläche ohne Ende kann endlich sein: unter 1/x² ist es genau 1, unter 1/x wächst sie ohne Grenze. Offene Grenzen, Polstellen, beide Seiten, Gabriels Horn, Anwendungen und Übungsaufgaben.',
              'A region without end can have a finite size: under 1/x² it is exactly 1, under 1/x it grows without bound. Open limits, poles, both sides, Gabriel’s horn, applications and practice tasks.',
            ),
            grades: [12, 13],
            kmk: ['M-L2', 'M-L4', 'M-K2', 'M-K5'],
            keywords: L(
              ['uneigentliches Integral', 'unbeschränktes Intervall', 'Polstelle', 'Grenzwert', 'konvergent', 'divergent', 'Fläche ins Unendliche', '1/x²', '1/x', 'Exponentialfunktion', 'Stammfunktion', 'Gabriels Horn', 'Mantelfläche', 'Vergleichskriterium', 'Exponentialverteilung', 'Fluchtgeschwindigkeit', 'Wartezeit'],
              ['improper integral', 'unbounded interval', 'pole', 'limit', 'convergent', 'divergent', 'area to infinity', '1/x²', '1/x', 'exponential function', 'antiderivative', 'Gabriel’s horn', 'surface area', 'comparison test', 'exponential distribution', 'escape velocity', 'waiting time'],
            ),
          },
        ]),
        topic('differenzialgleichungen', L('Differenzialgleichungen', 'Differential equations'), [
          {
            id: 'richtungsfeld',
            status: 'ready',
            slug: L('richtungsfeld-differenzialgleichungen', 'direction-field-differential-equations'),
            title: L('Richtungsfeld und Differenzialgleichungen', 'Direction fields and differential equations'),
            summary: L(
              'Das Richtungsfeld fließt: Startpunkt ziehen und die Lösungskurve folgt. Euler, Heun und Runge-Kutta im Vergleich zur exakten Lösung – für Wachstum, Zerfall, logistisches Wachstum und Schwingungen.',
              'The direction field flows: drag the start point and the solution curve follows. Euler, Heun and Runge–Kutta compared with the exact solution – for growth, decay, logistic growth and oscillations.',
            ),
            grades: [12, 13],
            kmk: ['M-L3', 'M-L4', 'M-K3', 'M-K5'],
            keywords: L(
              ['Differenzialgleichung', 'Differentialgleichung', 'DGL', 'Richtungsfeld', 'Steigungsfeld', 'Anfangswertproblem', 'Lösungskurve', 'Euler-Verfahren', 'Heun-Verfahren', 'Runge-Kutta', 'Schrittweite', 'exponentielles Wachstum', 'beschränktes Wachstum', 'logistisches Wachstum', 'Abkühlung', 'Schwingung', 'Dämpfung', 'Phasenebene', 'Isokline', 'Trennung der Variablen'],
              ['differential equation', 'ODE', 'direction field', 'slope field', 'initial value problem', 'solution curve', 'Euler method', 'Heun method', 'Runge–Kutta', 'step size', 'exponential growth', 'bounded growth', 'logistic growth', 'cooling', 'oscillation', 'damping', 'phase plane', 'isocline', 'separation of variables'],
            ),
          },
          {
            id: 'dynamische-systeme',
            status: 'ready',
            slug: L('dynamische-systeme-chaos-fraktale', 'dynamical-systems-chaos-fractals'),
            title: L('Dynamische Systeme, Chaos und Fraktale', 'Dynamical systems, chaos and fractals'),
            summary: L(
              'Hasen und Füchse schwingen im Wechsel. Eine einfache Wachstumsformel wird ab einem bestimmten Faktor unvorhersagbar, und Fraktale wiederholen sich im Kleinen.',
              'Hares and foxes oscillate in turn. A simple growth formula becomes unpredictable beyond a certain factor, and fractals repeat themselves on a small scale.',
            ),
            grades: [12, 13],
            kmk: ['M-L4', 'M-K3', 'M-K5'],
            keywords: L(
              ['dynamisches System', 'Räuber-Beute-Modell', 'Lotka-Volterra', 'Phasendiagramm', 'Richtungsfeld', 'Gleichgewicht', 'logistische Folge', 'logistische Gleichung', 'Spinnwebdiagramm', 'Feigenbaum-Diagramm', 'Periodenverdopplung', 'Chaos', 'Empfindlichkeit', 'Fraktal', 'Koch-Schneeflocke', 'Sierpinski-Dreieck', 'Cantor-Menge', 'Selbstähnlichkeit', 'fraktale Dimension', 'Küstenlänge', 'Mandelbrot-Menge'],
              ['dynamical system', 'predator-prey model', 'Lotka-Volterra', 'phase diagram', 'direction field', 'equilibrium', 'logistic map', 'logistic equation', 'cobweb diagram', 'Feigenbaum diagram', 'period doubling', 'chaos', 'sensitivity', 'fractal', 'Koch snowflake', 'Sierpinski triangle', 'Cantor set', 'self-similarity', 'fractal dimension', 'coastline length', 'Mandelbrot set'],
            ),
          },
        ]),
        topic('weiterfuehrend', L('Weiterführend (Hochschule)', 'Further topics (university)'), [
          {
            id: 'funktionen-zwei-variablen',
            status: 'ready',
            slug: L('funktionen-zwei-veraenderliche', 'functions-of-two-variables'),
            title: L('Funktionen mit zwei Veränderlichen', 'Functions of two variables'),
            summary: L(
              'Hängt ein Wert von x und y ab, ist sein Graph eine Fläche im Raum. Höhenlinien, Schnittkurven, partielle Ableitungen, Gradient, Tangentialebene und Sattelpunkte zum Drehen und Ausprobieren.',
              'If a value depends on x and y, its graph is a surface in space. Contour lines, sections, partial derivatives, gradient, tangent plane and saddle points to rotate and explore.',
            ),
            grades: [12, 13],
            kmk: ['M-L4', 'M-L3', 'M-K4', 'M-K5'],
            keywords: L(
              ['Funktion mit zwei Veränderlichen', 'Fläche im Raum', 'Höhenlinien', 'Richtungsableitung', 'Tangentialebene', 'Nebenbedingung', 'Schnittkurve', 'partielle Ableitung', 'Gradient', 'Sattelpunkt', 'Paraboloid', 'Hochpunkt', 'Tiefpunkt', 'Tangente', '3D'],
              ['function of two variables', 'surface in space', 'contour lines', 'directional derivative', 'tangent plane', 'constraint', 'section curve', 'partial derivative', 'gradient', 'saddle point', 'paraboloid', 'maximum', 'minimum', 'tangent', '3D'],
            ),
          },
          {
            id: 'taylor-polynome',
            status: 'ready',
            slug: L('taylorpolynome', 'taylor-polynomials'),
            title: L('Taylorpolynome', 'Taylor polynomials'),
            summary: L(
              'Summand für Summand schmiegt sich ein Polynom an eine Funktion wie sin x an. Ziemlich genau so rechnet ein Taschenrechner.',
              'Term by term a polynomial hugs a function such as sin x ever more closely. That is pretty much how a calculator does it.',
            ),
            grades: [12, 14],
            uni: true,
            kmk: ['M-L3', 'M-L1', 'M-K4', 'M-K5'],
            keywords: L(
              ['Taylorpolynom', 'Taylorreihe', 'Näherungspolynom', 'Entwicklungsstelle', 'Konvergenzradius', 'Restglied', 'Lagrange-Restglied', 'Fehlerabschätzung', 'Potenzreihe', 'geometrische Reihe', 'Ableitung', 'Fakultät', 'Kleinwinkelnäherung', 'Partialsumme', 'Schmiegparabel', 'Pendel', 'Konvergenzintervall'],
              ['Taylor polynomial', 'Taylor series', 'approximation', 'centre', 'radius of convergence', 'remainder', 'Lagrange remainder', 'error bound', 'power series', 'geometric series', 'derivative', 'factorial', 'small-angle approximation', 'partial sum', 'osculating parabola', 'pendulum', 'interval of convergence'],
            ),
          },
          {
            id: 'fourier-reihen',
            status: 'ready',
            slug: L('fourier-reihen', 'fourier-series'),
            title: L('Fourier-Reihen', 'Fourier series'),
            summary: L(
              'Rechteck, Sägezahn und andere Formen entstehen aus vielen Sinusschwingungen. Auf Wunsch kannst du sie auch anhören.',
              'Square, sawtooth and other waves are built from many sine waves. You can also listen to them.',
            ),
            grades: [13, 14],
            uni: true,
            kmk: ['M-L3', 'M-K4', 'M-K3', 'M-K5', 'M-K1'],
            keywords: L(
              ['Fourier-Reihe', 'Fourier-Koeffizienten', 'Oberschwingung', 'Harmonische', 'Rechtecksignal', 'Sägezahn', 'Pulsweitenmodulation', 'Gleichrichter', 'Amplitudenspektrum', 'Phasenspektrum', 'Zeigerdiagramm', 'Epizykel', 'Parseval', 'Gibbs-Phänomen', 'Fejér', 'Klangfarbe', 'periodische Funktion', 'Signalverarbeitung'],
              ['Fourier series', 'Fourier coefficients', 'harmonic', 'overtone', 'square wave', 'sawtooth', 'pulse-width modulation', 'rectifier', 'amplitude spectrum', 'phase spectrum', 'phasor', 'epicycles', 'Parseval', 'Gibbs phenomenon', 'Fejér', 'timbre', 'periodic function', 'signal processing'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'vektoren',
      slug: L('analytische-geometrie', 'vectors-and-linear-algebra'),
      title: L('Analytische Geometrie', 'Analytic geometry'),
      description: L(
        'Punkte, Vektoren, Geraden, Ebenen und Kugeln im Raum – drehbar in 3D, mit Lagebeziehungen und Abständen.',
        'Points, vectors, lines, planes and spheres in space – rotatable in 3D, with relative positions and distances.',
      ),
      kmk: ['M-L4', 'M-K4', 'M-K5'],
      topics: [
        topic('vektoren-raum', L('Vektoren im Raum', 'Vectors in space'), [
          {
            id: 'koordinaten-3d',
            status: 'ready',
            slug: L('raeumliches-koordinatensystem', '3d-coordinate-system'),
            title: L('Punkte und Körper im räumlichen Koordinatensystem', 'Points and solids in 3D coordinates'),
            summary: L(
              'Setze Punkte im räumlichen Koordinatensystem, drehe die Ansicht und berechne Abstände mit dem Satz des Pythagoras.',
              'Place points in 3D coordinates, rotate the view and calculate distances with Pythagoras\' theorem.',
            ),
            grades: [10, 12],
            kmk: ['M-L4', 'M-K4', 'M-K5'],
            keywords: L(
              ['räumliches Koordinatensystem', 'Koordinaten', 'Punkt im Raum', 'x₁x₂-Ebene', 'Koordinatenebene', 'Oktant', 'Projektion', 'Quader', 'Eckpunkte', 'Raumdiagonale', 'Abstand vom Ursprung', 'Schrägbild'],
              ['3D coordinate system', 'coordinates', 'point in space', 'coordinate plane', 'octant', 'projection', 'cuboid', 'corners', 'space diagonal', 'distance from the origin'],
            ),
          },
          {
            id: 'vektoren-3d',
            status: 'ready',
            slug: L('vektoren-addieren-vervielfachen', 'adding-and-scaling-vectors'),
            title: L('Vektoren addieren und vervielfachen (3D)', 'Adding and scaling vectors (3D)'),
            summary: L(
              'Ziehe Vektorpfeile im Raum, addiere sie und vervielfache sie. Die Rechnung steht daneben in Spaltenschreibweise.',
              'Drag vector arrows in space, add them and multiply them by numbers. The calculation is shown alongside in column form.',
            ),
            grades: [10, 12],
            kmk: ['M-L4', 'M-K4', 'M-K5'],
            keywords: L(
              ['Vektor', 'Vektoraddition', 'Vektorsubtraktion', 'Gegenvektor', 'Vielfaches', 'S-Multiplikation', 'Linearkombination', 'Verbindungsvektor', 'Ortsvektor', 'Mittelpunkt', 'Betrag', 'Parallelogramm', 'kollinear'],
              ['vector', 'vector addition', 'vector subtraction', 'opposite vector', 'scalar multiple', 'linear combination', 'connecting vector', 'position vector', 'midpoint', 'magnitude', 'parallelogram', 'collinear'],
            ),
          },
          {
            id: 'skalar-vektorprodukt',
            status: 'ready',
            slug: L('skalarprodukt-vektorprodukt', 'dot-and-cross-product'),
            title: L('Skalarprodukt und Vektorprodukt', 'Dot product and cross product'),
            summary: L(
              'Das Skalarprodukt verrät den Winkel zwischen zwei Vektoren, das Vektorprodukt einen senkrechten Vektor und eine Fläche.',
              'The dot product tells you the angle between two vectors; the cross product gives a perpendicular vector and an area.',
            ),
            grades: [10, 12],
            kmk: ['M-L4', 'M-L2', 'M-K4', 'M-K5'],
            keywords: L(
              ['Skalarprodukt', 'Vektorprodukt', 'Kreuzprodukt', 'Spatprodukt', 'Winkel zwischen Vektoren', 'orthogonal', 'senkrecht', 'Projektion', 'Normalenvektor', 'Parallelogrammfläche', 'Dreiecksfläche', 'Spat', 'Volumen', 'Rechte-Hand-Regel'],
              ['dot product', 'scalar product', 'cross product', 'vector product', 'triple product', 'angle between vectors', 'orthogonal', 'perpendicular', 'projection', 'normal vector', 'area of a parallelogram', 'triangle area', 'parallelepiped', 'volume', 'right-hand rule'],
            ),
          },
        ]),
        topic('gleichungssysteme', L('Lineare Gleichungssysteme', 'Systems of linear equations'), [
          {
            id: 'gauss-verfahren',
            status: 'ready',
            slug: L('gauss-verfahren', 'gaussian-elimination'),
            title: L('Gauß-Verfahren: Schritt für Schritt zur Stufenform', 'Gaussian elimination: step by step to row echelon form'),
            summary: L(
              'Gleichungssystem eingeben und Zeile für Zeile umformen – vorgemacht oder selbst. Eindeutige, keine oder unendlich viele Lösungen, dazu die Gleichungen als Ebenen, die sich bei jeder Umformung drehen.',
              'Enter a system and transform it row by row – shown or by yourself. Unique, no or infinitely many solutions, with the equations as planes that turn at every step.',
            ),
            grades: [10, 13],
            kmk: ['M-L2', 'M-L4', 'M-K5', 'M-K4'],
            keywords: L(
              ['Gauß-Verfahren', 'Gaußalgorithmus', 'lineares Gleichungssystem', 'LGS', 'Stufenform', 'Dreiecksform', 'erweiterte Koeffizientenmatrix', 'Zeilenumformung', 'Additionsverfahren', 'Rückwärtseinsetzen', 'Gauß-Jordan', 'Rang', 'Lösungsmenge', 'keine Lösung', 'unendlich viele Lösungen', 'Parameter', 'überbestimmt', 'unterbestimmt', 'Schnitt von Ebenen'],
              ['Gaussian elimination', 'system of linear equations', 'row echelon form', 'triangular form', 'augmented matrix', 'row operation', 'elimination', 'back substitution', 'Gauss–Jordan', 'rank', 'solution set', 'no solution', 'infinitely many solutions', 'parameter', 'overdetermined', 'underdetermined', 'intersection of planes'],
            ),
          },
        ]),
        topic('geraden-ebenen', L('Geraden, Ebenen und Kugeln', 'Lines, planes and spheres'), [
          {
            id: 'geraden-ebenen',
            status: 'ready',
            slug: L('geraden-ebenen-raum', 'lines-and-planes-in-space'),
            title: L('Geraden und Ebenen im Raum', 'Lines and planes in space'),
            summary: L(
              'Ein Punkt läuft auf einer Geraden durch den Raum, zwei Vektoren spannen eine Ebene auf. Parameter-, Normalen- und Koordinatenform zeigen dasselbe.',
              'A point travels along a line through space, two vectors span a plane. Parametric, normal and coordinate forms all describe the same thing.',
            ),
            grades: [11, 13],
            kmk: ['M-L4', 'M-K4', 'M-K5'],
            keywords: L(
              ['Gerade', 'Geradengleichung', 'Parameterform', 'Stützvektor', 'Richtungsvektor', 'Spurpunkt', 'Punktprobe', 'Ebene', 'Spannvektor', 'Normalenvektor', 'Normalenform', 'Koordinatenform', 'Spurgerade', 'Spurdreieck', 'Achsenabschnitt', 'Vektorprodukt'],
              ['line', 'equation of a line', 'parametric form', 'position vector', 'direction vector', 'trace point', 'point test', 'plane', 'spanning vector', 'normal vector', 'normal form', 'coordinate form', 'trace line', 'trace triangle', 'intercept', 'cross product'],
            ),
          },
          {
            id: 'lage-abstaende',
            status: 'ready',
            slug: L('lagebeziehungen-abstaende', 'relative-positions-distances'),
            title: L('Lagebeziehungen und Abstände im Raum', 'Relative positions and distances in space'),
            summary: L(
              'Schneiden sich die Geraden, laufen sie parallel oder aneinander vorbei? Im drehbaren 3D-Raum werden Schnittpunkte, Winkel und Abstände sichtbar.',
              'Do the lines meet, run parallel or pass each other by? In a 3D space you can turn, intersections, angles and distances become visible.',
            ),
            grades: [11, 13],
            kmk: ['M-L4', 'M-K1', 'M-K4', 'M-K5'],
            keywords: L(
              ['Lagebeziehung', 'windschief', 'parallel', 'identisch', 'Schnittpunkt', 'Durchstoßpunkt', 'Schnittgerade', 'Schnittwinkel', 'Abstand', 'Hesse-Normalform', 'Lotfußpunkt', 'Lot', 'Spiegelpunkt', 'Normalenvektor', 'Koordinatenform'],
              ['relative position', 'skew lines', 'parallel', 'identical', 'point of intersection', 'line of intersection', 'angle of intersection', 'distance', 'Hesse normal form', 'foot of the perpendicular', 'perpendicular', 'mirror point', 'normal vector', 'coordinate form'],
            ),
          },
          {
            id: 'kugeln',
            status: 'ready',
            slug: L('kugeln-geraden-ebenen', 'spheres-lines-planes'),
            title: L('Kugeln, Geraden und Ebenen', 'Spheres, lines and planes'),
            summary: L(
              'Eine Ebene schneidet die Kugel in einem Kreis, berührt sie in einem Punkt oder verfehlt sie ganz. Kugelgleichung und Tangentialebene inklusive. Auch dabei: Breitenkreise der Erde, Sicht vom Satelliten, zwei Kugeln und Übungsaufgaben auf zwei Niveaus.',
              'A plane cuts the sphere in a circle, touches it at a point or misses it entirely. Including the equation of the sphere and the tangent plane. Also included: circles of latitude, the view from a satellite, two spheres and exercises at two levels.',
            ),
            grades: [13, 13],
            kmk: ['M-L4', 'M-K4', 'M-K5'],
            keywords: L(
              ['Kugel', 'Kugelgleichung', 'Mittelpunkt', 'Radius', 'Punktprobe', 'Schnittkreis', 'Kugel und Ebene', 'Kugel und Gerade', 'Sekante', 'Tangente', 'Passante', 'Diskriminante', 'Tangentialebene', 'Berührpunkt', 'Abstand Punkt Ebene', 'Großkreis', 'quadratische Ergänzung', 'Breitenkreis', 'Satellit', 'GPS', 'zwei Kugeln'],
              ['sphere', 'equation of a sphere', 'centre', 'radius', 'point test', 'circle of intersection', 'sphere and plane', 'sphere and line', 'secant', 'tangent', 'passing line', 'discriminant', 'tangent plane', 'point of contact', 'distance point plane', 'great circle', 'completing the square', 'circle of latitude', 'satellite', 'GPS', 'two spheres'],
            ),
          },
        ]),
        topic('uebergangsprozesse', L('Matrizen und Übergangsprozesse', 'Matrices and transition processes'), [
          {
            id: 'uebergangsmatrizen',
            status: 'ready',
            slug: L('uebergangsmatrizen-markov-ketten', 'transition-matrices-markov-chains'),
            title: L('Übergangsmatrizen und Markov-Ketten', 'Transition matrices and Markov chains'),
            summary: L(
              'Kunden wechseln den Anbieter, Wetter schlägt um, Käfer legen Eier: Ein Graph und eine Matrix sagen, wie es Schritt für Schritt weitergeht – und wohin es auf lange Sicht läuft.',
              'Customers switch providers, the weather changes, beetles lay eggs: a graph and a matrix tell how things go on step by step – and where they head in the long run.',
            ),
            grades: [11, 13],
            kmk: ['M-L3', 'M-L5', 'M-K3', 'M-K4', 'M-K5'],
            keywords: L(
              ['Übergangsmatrix', 'Markov-Kette', 'Übergangsgraph', 'Zustandsgraph', 'Zustandsvektor', 'Verteilung', 'stochastische Matrix', 'Spaltensumme', 'Matrixpotenz', 'Matrixmultiplikation', 'Fixvektor', 'stabile Verteilung', 'stationäre Verteilung', 'Grenzmatrix', 'absorbierender Zustand', 'Populationsmatrix', 'Leslie-Matrix', 'Zyklus', 'inverse Matrix', 'Wählerwanderung', 'Kundenwanderung', 'Langzeitverhalten'],
              ['transition matrix', 'Markov chain', 'transition graph', 'state graph', 'state vector', 'distribution', 'stochastic matrix', 'column sum', 'matrix power', 'matrix multiplication', 'fixed vector', 'stable distribution', 'stationary distribution', 'limit matrix', 'absorbing state', 'population matrix', 'Leslie matrix', 'cycle', 'inverse matrix', 'voter migration', 'customer migration', 'long-term behaviour'],
            ),
          },
        ]),
        topic('matrizen', L('Matrizen (Hochschule)', 'Matrices (university)'), [
          {
            id: 'matrix-abbildungen',
            status: 'ready',
            slug: L('matrizen-lineare-abbildungen', 'matrices-linear-maps'),
            title: L('Matrizen als lineare Abbildungen', 'Matrices as linear maps'),
            summary: L(
              'Zwei Pfeile bestimmen alles: Wohin sie zeigen, dorthin dreht, streckt oder spiegelt die Matrix das ganze Gitter.',
              'Two arrows decide everything: wherever they point, the matrix rotates, stretches or reflects the whole grid.',
            ),
            grades: [12, 14],
            uni: true,
            kmk: ['M-L4', 'M-L3', 'M-K4', 'M-K5'],
            keywords: L(
              ['Matrix', 'lineare Abbildung', 'Determinante', 'Eigenwert', 'Eigenvektor', 'Drehung', 'Spiegelung', 'Scherung', 'Projektion', 'Einheitsvektor', 'lineare Algebra', 'Matrixprodukt', 'Verkettung', 'inverse Matrix', 'charakteristisches Polynom', 'Übergangsmatrix', 'stationäre Verteilung', 'Fixvektor'],
              ['matrix', 'linear map', 'determinant', 'eigenvalue', 'eigenvector', 'rotation', 'reflection', 'shear', 'projection', 'unit vector', 'linear algebra', 'matrix product', 'composition', 'inverse matrix', 'characteristic polynomial', 'transition matrix', 'stationary distribution', 'fixed vector'],
            ),
          },
        ]),
      ],
    }),
  ],
};
