/**
 * Beispielprogramme (Ansichten „Programm schreiben“ und „Schritt für Schritt“)
 * und Übungen mit Testfällen (Ansicht „Testen“).
 *
 * Bezeichner im Code sind englisch, Erklärungen zweisprachig. Jede Übung hat
 * ein Startprogramm mit einem typischen Fehler und eine Musterlösung; der Test
 * prüft, dass die Musterlösung alle Fälle besteht und das Startprogramm nicht.
 */
import type { Txt } from '../../../sim-core/info';

const L = (de: string, en: string): Txt => ({ de, en });

export interface Example {
  id: string;
  title: Txt;
  /** Was das Beispiel zeigt (ein Satz). */
  idea: Txt;
  code: string;
  /** Aufruf nach dem Programm (leer: keiner). */
  call: string;
  /** Bildschlüssel der Kachel (docs/BILDER.md). */
  image: string;
}

export const EXAMPLES: Example[] = [
  {
    id: 'variablen',
    title: L('Variablen und Zuweisung', 'Variables and assignment'),
    idea: L('Eine Zuweisung rechnet rechts und speichert links. b merkt sich den Wert, nicht die Rechnung.', 'An assignment computes the right side and stores it on the left. b keeps the value, not the calculation.'),
    code: 'a = 3\nb = a + 1\na = 10\nprint(a, b)\n# Tausch mit Hilfsvariable\ntemp = a\na = b\nb = temp\nprint(a, b)',
    call: '',
    image: 'variablen',
  },
  {
    id: 'summe',
    title: L('Summe mit while', 'Sum with while'),
    idea: L('Zähler und Summe ändern sich in jedem Durchlauf; die Bedingung wird vor jedem Durchlauf geprüft.', 'Counter and sum change in every pass; the condition is checked before every pass.'),
    code: 'n = 5\ni = 1\ns = 0\nwhile i <= n:\n    s = s + i\n    i = i + 1\nprint(s)',
    call: '',
    image: 'variablen',
  },
  {
    id: 'quadrate',
    title: L('Quadratzahlen mit for', 'Square numbers with for'),
    idea: L('range(1, 6) liefert 1, 2, 3, 4, 5 – die obere Grenze gehört nicht dazu.', 'range(1, 6) gives 1, 2, 3, 4, 5 – the upper limit is not included.'),
    code: 'for i in range(1, 6):\n    print(i, i * i)',
    call: '',
    image: 'variablen',
  },
  {
    id: 'noten',
    title: L('Notenstufen mit if, elif, else', 'Grades with if, elif, else'),
    idea: L('Die Bedingungen werden der Reihe nach geprüft; nur der erste zutreffende Zweig läuft.', 'The conditions are checked in order; only the first matching branch runs.'),
    code: 'points = 37\nif points >= 45:\n    grade = 1\nelif points >= 38:\n    grade = 2\nelif points >= 30:\n    grade = 3\nelse:\n    grade = 4\nprint("Note", grade)',
    call: '',
    image: 'variablen',
  },
  {
    id: 'maximum',
    title: L('Maximum einer Liste', 'Maximum of a list'),
    idea: L('Die Liste wird einmal durchlaufen; best merkt sich den größten bisher gesehenen Wert.', 'The list is traversed once; best remembers the largest value seen so far.'),
    code: 'numbers = [4, 9, 2, 7, 5]\nbest = numbers[0]\nfor x in numbers:\n    if x > best:\n        best = x\nprint("Maximum:", best)',
    call: '',
    image: 'liste',
  },
  {
    id: 'vokale',
    title: L('Vokale zählen (Zeichenkette)', 'Counting vowels (string)'),
    idea: L('Eine Zeichenkette lässt sich Zeichen für Zeichen durchlaufen; in prüft, ob ein Zeichen in einem Text vorkommt.', 'A string can be traversed character by character; in checks whether a character occurs in a text.'),
    code: 'word = "Informatik"\ncount = 0\nfor ch in word:\n    if ch.lower() in "aeiou":\n        count = count + 1\nprint(count, "Vokale")\nfirst = word[0]\nlast = word[len(word) - 1]\nprint(first, last)',
    call: '',
    image: 'text',
  },
  {
    id: 'funktion',
    title: L('Funktion mit Rückgabe', 'Function with return value'),
    idea: L('def legt die Funktion fest; erst der Aufruf führt sie aus. return gibt den Wert an die Aufrufstelle zurück.', 'def defines the function; only the call runs it. return gives the value back to the place of the call.'),
    code: 'def area(width, height):\n    a = width * height\n    return a\n\ndef total_area(rooms):\n    s = 0\n    for r in rooms:\n        s = s + area(r[0], r[1])\n    return s\n\nprint(area(3, 4))\nprint(total_area([[3, 4], [2, 5]]))',
    call: '',
    image: 'funktion',
  },
  {
    id: 'rekursion',
    title: L('Rekursion: factorial', 'Recursion: factorial'),
    idea: L('Die Funktion ruft sich selbst mit kleinerem n auf, bis die Abbruchbedingung n <= 1 gilt; dann wird der Stapel abgebaut.', 'The function calls itself with a smaller n until the base case n <= 1 holds; then the stack unwinds.'),
    code: 'def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\n\nprint(factorial(4))',
    call: '',
    image: 'rekursion',
  },
  {
    id: 'ggt',
    title: L('Euclidean algorithm (ggT)', 'Euclidean algorithm (gcd)'),
    idea: L('Solange b nicht 0 ist, wird (a, b) durch (b, a % b) ersetzt. Am Ende ist a der größte gemeinsame Teiler.', 'As long as b is not 0, (a, b) is replaced by (b, a % b). At the end a is the greatest common divisor.'),
    code: 'def gcd(a, b):\n    while b != 0:\n        r = a % b\n        a = b\n        b = r\n    return a\n\nprint(gcd(48, 18))',
    call: '',
    image: 'funktion',
  },
  {
    id: 'primzahlen',
    title: L('Primzahlen bis 30', 'Prime numbers up to 30'),
    idea: L('Verschachtelte Schleifen: Für jede Zahl werden mögliche Teiler geprüft; break beendet die innere Schleife vorzeitig.', 'Nested loops: possible divisors are checked for every number; break ends the inner loop early.'),
    code: 'primes = []\nfor n in range(2, 31):\n    prime = True\n    for d in range(2, n):\n        if n % d == 0:\n            prime = False\n            break\n    if prime:\n        primes.append(n)\nprint(primes)\nprint(len(primes), "Primzahlen")',
    call: '',
    image: 'liste',
  },
  {
    id: 'fehler',
    title: L('Fehler lesen: Index außerhalb', 'Reading errors: index out of range'),
    idea: L(
      'Der Index beginnt bei 0: Eine Liste mit 3 Elementen hat die Indizes 0, 1, 2. Die Meldung nennt Zeile und gültigen Bereich.',
      'The index starts at 0: a list with 3 elements has the indices 0, 1, 2. The message names the line and the valid range.',
    ),
    code: 'marks = [2, 1, 3]\ntotal = 0\nfor i in range(1, len(marks) + 1):\n    total = total + marks[i]\nprint(total / len(marks))',
    call: '',
    image: 'fehler',
  },
  {
    id: 'endlos',
    title: L('Endlosschleife', 'Infinite loop'),
    idea: L('Die Bedingung ändert sich nie, weil i im Körper nicht erhöht wird. Die Simulation hält nach 10000 Schritten an.', 'The condition never changes because i is not increased in the body. The simulation stops after 10000 steps.'),
    code: 'i = 0\ns = 0\nwhile i < 5:\n    s = s + i\nprint(s)',
    call: '',
    image: 'fehler',
  },
  {
    id: 'aufruf',
    title: L('Aufruf nach dem Programm', 'Call after the program'),
    idea: L('Das Programm legt nur Funktionen fest; der Aufruf darunter wird danach ausgewertet und sein Wert angezeigt.', 'The program only defines functions; the call below is evaluated afterwards and its value is shown.'),
    code: 'def max_value(numbers):\n    best = numbers[0]\n    for x in numbers:\n        if x > best:\n            best = x\n    return best',
    call: 'max_value([3, 7, 2])',
    image: 'funktion',
  },
];

export const EXAMPLE_IDS = EXAMPLES.map((e) => e.id);

export function exampleById(id: string): Example {
  return EXAMPLES.find((e) => e.id === id) ?? EXAMPLES[0]!;
}

/* ------------------------------------------------------------------ */
/* Übungen mit Testfällen                                              */
/* ------------------------------------------------------------------ */

export interface TestCase {
  /** Aufruf, z. B. `sum_to(4)`. */
  call: string;
  /** Erwarteter Rückgabewert in Python-Schreibweise (`repr`), z. B. `10`, `'cba'`, `True`. */
  expect: string;
}

export interface Exercise {
  id: string;
  title: Txt;
  task: Txt;
  /** Hinweis, der nach einem Fehlversuch hilft. */
  hint: Txt;
  /** Name der Funktion, die getestet wird. */
  fn: string;
  starter: string;
  solution: string;
  tests: TestCase[];
  level: 'basic' | 'advanced';
}

export const EXERCISES: Exercise[] = [
  {
    id: 'double',
    title: L('Verdoppeln', 'Double'),
    task: L('double(n) soll das Doppelte von n zurückgeben.', 'double(n) should return twice n.'),
    hint: L('print zeigt den Wert nur an. Die Testfälle prüfen, was die Funktion mit return zurückgibt.', 'print only shows the value. The test cases check what the function gives back with return.'),
    fn: 'double',
    starter: 'def double(n):\n    print(n * 2)',
    solution: 'def double(n):\n    return n * 2',
    tests: [
      { call: 'double(3)', expect: '6' },
      { call: 'double(0)', expect: '0' },
      { call: 'double(-4)', expect: '-8' },
    ],
    level: 'basic',
  },
  {
    id: 'sum_to',
    title: L('Summe bis n', 'Sum up to n'),
    task: L('sum_to(n) soll 1 + 2 + … + n zurückgeben (für n = 0 die Zahl 0).', 'sum_to(n) should return 1 + 2 + … + n (0 for n = 0).'),
    hint: L('range(1, n) endet bei n − 1. Die obere Grenze gehört nicht dazu.', 'range(1, n) stops at n − 1. The upper limit is not included.'),
    fn: 'sum_to',
    starter: 'def sum_to(n):\n    s = 0\n    for i in range(1, n):\n        s = s + i\n    return s',
    solution: 'def sum_to(n):\n    s = 0\n    for i in range(1, n + 1):\n        s = s + i\n    return s',
    tests: [
      { call: 'sum_to(4)', expect: '10' },
      { call: 'sum_to(1)', expect: '1' },
      { call: 'sum_to(0)', expect: '0' },
      { call: 'sum_to(10)', expect: '55' },
    ],
    level: 'basic',
  },
  {
    id: 'max_value',
    title: L('Größter Wert', 'Largest value'),
    task: L('max_value(numbers) soll den größten Wert einer nicht leeren Liste zurückgeben (ohne max).', 'max_value(numbers) should return the largest value of a non-empty list (without max).'),
    hint: L('Mit best = 0 klappt es nur, wenn eine Zahl größer als 0 ist. Beginne mit dem ersten Element.', 'With best = 0 it only works if some number is greater than 0. Start with the first element.'),
    fn: 'max_value',
    starter: 'def max_value(numbers):\n    best = 0\n    for x in numbers:\n        if x > best:\n            best = x\n    return best',
    solution: 'def max_value(numbers):\n    best = numbers[0]\n    for x in numbers:\n        if x > best:\n            best = x\n    return best',
    tests: [
      { call: 'max_value([3, 7, 2])', expect: '7' },
      { call: 'max_value([-5, -2, -9])', expect: '-2' },
      { call: 'max_value([4])', expect: '4' },
    ],
    level: 'basic',
  },
  {
    id: 'is_even',
    title: L('Gerade Zahl?', 'Even number?'),
    task: L('is_even(n) soll True zurückgeben, wenn n gerade ist, sonst False.', 'is_even(n) should return True if n is even, otherwise False.'),
    hint: L('n % 2 ist der Rest beim Teilen durch 2. Gerade heißt: Rest 0.', 'n % 2 is the remainder when dividing by 2. Even means: remainder 0.'),
    fn: 'is_even',
    starter: 'def is_even(n):\n    return n % 2 == 1',
    solution: 'def is_even(n):\n    return n % 2 == 0',
    tests: [
      { call: 'is_even(4)', expect: 'True' },
      { call: 'is_even(7)', expect: 'False' },
      { call: 'is_even(0)', expect: 'True' },
      { call: 'is_even(-3)', expect: 'False' },
    ],
    level: 'basic',
  },
  {
    id: 'count_char',
    title: L('Zeichen zählen', 'Counting a character'),
    task: L('count_char(text, ch) soll zählen, wie oft das Zeichen ch im Text vorkommt (Groß- und Kleinschreibung zählt).', 'count_char(text, ch) should count how often the character ch occurs in the text (case matters).'),
    hint: L('Die Zählvariable muss vor der Schleife auf 0 gesetzt werden, nicht darin.', 'The counter has to be set to 0 before the loop, not inside it.'),
    fn: 'count_char',
    starter: 'def count_char(text, ch):\n    for c in text:\n        n = 0\n        if c == ch:\n            n = n + 1\n    return n',
    solution: 'def count_char(text, ch):\n    n = 0\n    for c in text:\n        if c == ch:\n            n = n + 1\n    return n',
    tests: [
      { call: 'count_char("banana", "a")', expect: '3' },
      { call: 'count_char("Aal", "a")', expect: '1' },
      { call: 'count_char("abc", "x")', expect: '0' },
      { call: 'count_char("", "x")', expect: '0' },
    ],
    level: 'basic',
  },
  {
    id: 'grade',
    title: L('Notenstufe', 'Grade'),
    task: L('grade(points) soll bei mindestens 45 Punkten 1, ab 38 die 2, ab 30 die 3 und sonst 4 zurückgeben.', 'grade(points) should return 1 for at least 45 points, 2 from 38, 3 from 30 and 4 otherwise.'),
    hint: L('Die Zweige werden von oben geprüft. Steht die schwächste Bedingung oben, trifft sie fast immer zu.', 'The branches are checked from the top. If the weakest condition is on top, it is true almost every time.'),
    fn: 'grade',
    starter: 'def grade(points):\n    if points >= 30:\n        return 3\n    elif points >= 38:\n        return 2\n    elif points >= 45:\n        return 1\n    else:\n        return 4',
    solution: 'def grade(points):\n    if points >= 45:\n        return 1\n    elif points >= 38:\n        return 2\n    elif points >= 30:\n        return 3\n    else:\n        return 4',
    tests: [
      { call: 'grade(50)', expect: '1' },
      { call: 'grade(38)', expect: '2' },
      { call: 'grade(30)', expect: '3' },
      { call: 'grade(12)', expect: '4' },
    ],
    level: 'basic',
  },
  {
    id: 'reverse',
    title: L('Text umdrehen', 'Reversing a text'),
    task: L('reverse(text) soll den Text rückwärts zurückgeben.', 'reverse(text) should return the text backwards.'),
    hint: L('result = result + ch hängt hinten an. Zum Umdrehen muss das neue Zeichen vorne stehen.', 'result = result + ch appends at the end. To reverse, the new character has to go in front.'),
    fn: 'reverse',
    starter: 'def reverse(text):\n    result = ""\n    for ch in text:\n        result = result + ch\n    return result',
    solution: 'def reverse(text):\n    result = ""\n    for ch in text:\n        result = ch + result\n    return result',
    tests: [
      { call: 'reverse("abc")', expect: "'cba'" },
      { call: 'reverse("otto")', expect: "'otto'" },
      { call: 'reverse("")', expect: "''" },
    ],
    level: 'advanced',
  },
  {
    id: 'average',
    title: L('Durchschnitt', 'Average'),
    task: L('average(numbers) soll den Durchschnitt einer nicht leeren Liste als Kommazahl zurückgeben.', 'average(numbers) should return the mean of a non-empty list as a decimal number.'),
    hint: L('// rundet ab. Für den Durchschnitt braucht man die normale Division /.', '// rounds down. The mean needs ordinary division /.'),
    fn: 'average',
    starter: 'def average(numbers):\n    s = 0\n    for x in numbers:\n        s = s + x\n    return s // len(numbers)',
    solution: 'def average(numbers):\n    s = 0\n    for x in numbers:\n        s = s + x\n    return s / len(numbers)',
    tests: [
      { call: 'average([2, 4])', expect: '3.0' },
      { call: 'average([1, 2])', expect: '1.5' },
      { call: 'average([5])', expect: '5.0' },
    ],
    level: 'advanced',
  },
  {
    id: 'factorial',
    title: L('Fakultät (rekursiv)', 'Factorial (recursive)'),
    task: L('factorial(n) soll n! = 1 · 2 · … · n rekursiv berechnen; 0! = 1.', 'factorial(n) should compute n! = 1 · 2 · … · n recursively; 0! = 1.'),
    hint: L('Ohne Abbruchbedingung ruft sich die Funktion immer weiter auf, bis die Aufruftiefe erreicht ist.', 'Without a base case the function keeps calling itself until the call depth limit is reached.'),
    fn: 'factorial',
    starter: 'def factorial(n):\n    return n * factorial(n - 1)',
    solution: 'def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)',
    tests: [
      { call: 'factorial(5)', expect: '120' },
      { call: 'factorial(1)', expect: '1' },
      { call: 'factorial(0)', expect: '1' },
    ],
    level: 'advanced',
  },
  {
    id: 'is_prime',
    title: L('Primzahltest', 'Prime test'),
    task: L('is_prime(n) soll True zurückgeben, wenn n eine Primzahl ist (genau zwei Teiler: 1 und n).', 'is_prime(n) should return True if n is a prime number (exactly two divisors: 1 and n).'),
    hint: L('1 ist keine Primzahl: Sie hat nur einen Teiler. Prüfe diesen Randfall zuerst.', '1 is not a prime number: it has only one divisor. Check this edge case first.'),
    fn: 'is_prime',
    starter: 'def is_prime(n):\n    for d in range(2, n):\n        if n % d == 0:\n            return False\n    return True',
    solution: 'def is_prime(n):\n    if n < 2:\n        return False\n    for d in range(2, n):\n        if n % d == 0:\n            return False\n    return True',
    tests: [
      { call: 'is_prime(13)', expect: 'True' },
      { call: 'is_prime(9)', expect: 'False' },
      { call: 'is_prime(2)', expect: 'True' },
      { call: 'is_prime(1)', expect: 'False' },
    ],
    level: 'advanced',
  },
  {
    id: 'count_vowels',
    title: L('Vokale zählen', 'Counting vowels'),
    task: L('count_vowels(text) soll die Vokale a, e, i, o, u zählen – groß und klein.', 'count_vowels(text) should count the vowels a, e, i, o, u – upper and lower case.'),
    hint: L('"I" ist nicht in "aeiou". Mit ch.lower() wird jedes Zeichen vorher klein.', '"I" is not in "aeiou". ch.lower() turns every character into lower case first.'),
    fn: 'count_vowels',
    starter: 'def count_vowels(text):\n    n = 0\n    for ch in text:\n        if ch in "aeiou":\n            n = n + 1\n    return n',
    solution: 'def count_vowels(text):\n    n = 0\n    for ch in text:\n        if ch.lower() in "aeiou":\n            n = n + 1\n    return n',
    tests: [
      { call: 'count_vowels("Informatik")', expect: '4' },
      { call: 'count_vowels("xyz")', expect: '0' },
      { call: 'count_vowels("AEIOU")', expect: '5' },
    ],
    level: 'advanced',
  },
  {
    id: 'index_of',
    title: L('Linear Search', 'Linear Search'),
    task: L('index_of(numbers, x) soll den Index des ersten Vorkommens von x zurückgeben, sonst −1 (Index ab 0).', 'index_of(numbers, x) should return the index of the first occurrence of x, otherwise −1 (index from 0).'),
    hint: L('return -1 gehört hinter die Schleife: Erst wenn alle Elemente geprüft sind, steht fest, dass x fehlt.', 'return -1 belongs after the loop: only when all elements are checked is it certain that x is missing.'),
    fn: 'index_of',
    starter: 'def index_of(numbers, x):\n    for i in range(len(numbers)):\n        if numbers[i] == x:\n            return i\n        else:\n            return -1',
    solution: 'def index_of(numbers, x):\n    for i in range(len(numbers)):\n        if numbers[i] == x:\n            return i\n    return -1',
    tests: [
      { call: 'index_of([4, 8, 15], 4)', expect: '0' },
      { call: 'index_of([4, 8, 15], 15)', expect: '2' },
      { call: 'index_of([4, 8, 15], 7)', expect: '-1' },
      { call: 'index_of([], 7)', expect: '-1' },
    ],
    level: 'advanced',
  },
];

export const EXERCISE_IDS = EXERCISES.map((e) => e.id);

export function exerciseById(id: string): Exercise {
  return EXERCISES.find((e) => e.id === id) ?? EXERCISES[0]!;
}
