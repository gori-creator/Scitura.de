/**
 * Programme der Ansichten in der Lehrsprache. Gezeigt und ausgeführt wird
 * derselbe Text; die Darstellung rechnet nichts selbst.
 */
import type { Value } from '../../../sim-core/info';

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

/** Was ist an der Funktion falsch? */
export type Fault = 'ok' | 'ohne' | 'gleich';
export const FAULTS: readonly { value: Fault; label: Txt }[] = [
  { value: 'ok', label: txt('richtig', 'correct') },
  { value: 'ohne', label: txt('ohne Abbruchbedingung', 'no base case') },
  { value: 'gleich', label: txt('Aufruf wird nicht kleiner', 'call does not get smaller') },
];

export interface Input {
  n: number;
  a: number;
  b: number;
  word: string;
  z: number;
}

export interface Program {
  id: string;
  label: Txt;
  /** Ein Satz: Was rechnet die Funktion, wie wird das Problem kleiner? */
  idea: Txt;
  /** Welche Eingaben braucht sie? */
  needs: readonly ('n' | 'ab' | 'word' | 'z')[];
  /** Lässt sich ein Fehler einbauen? */
  faults: boolean;
  source: (x: Input, fault: Fault) => string;
  /** Womit wartet ein Aufruf auf den nächsten (Text in der Lehrsprache)? */
  waits: (args: readonly Value[], next: string) => string;
}

const lines = (...l: (string | null)[]) => l.filter((x) => x !== null).join('\n');
/** Grundform mit einer Angabe n: Abbruchbedingung und verkleinerter Aufruf. */
const simple =
  (name: string, base: [string, string], step: (call: string) => string) =>
  (x: Input, fault: Fault): string =>
    lines(`def ${name}(n):`, fault === 'ohne' ? null : `    if ${base[0]}:`, fault === 'ohne' ? null : `        return ${base[1]}`, `    return ${step(`${name}(${fault === 'gleich' ? 'n' : 'n - 1'})`)}`, '', `print(${name}(${x.n}))`);

export const PROGRAMS: readonly Program[] = [
  {
    id: 'fakt',
    label: txt('Fakultät n!', 'Factorial n!'),
    idea: txt('n! ist n mal (n − 1)!. So wird die Aufgabe bei jedem Aufruf um 1 kleiner.', 'n! is n times (n − 1)!. So with every call the task gets smaller by 1.'),
    needs: ['n'],
    faults: true,
    source: simple('factorial', ['n <= 1', '1'], (c) => `n * ${c}`),
    waits: ([n], next) => `${n} * ${next}`,
  },
  {
    id: 'summe',
    label: txt('Summe 1 + … + n', 'Sum 1 + … + n'),
    idea: txt('Die Summe bis n ist n plus die Summe bis n − 1.', 'The sum up to n is n plus the sum up to n − 1.'),
    needs: ['n'],
    faults: true,
    source: simple('sum_to', ['n == 0', '0'], (c) => `n + ${c}`),
    waits: ([n], next) => `${n} + ${next}`,
  },
  {
    id: 'potenz',
    label: txt('Zweierpotenz 2ⁿ', 'Power of two 2ⁿ'),
    idea: txt('2ⁿ ist 2 mal 2ⁿ⁻¹.', '2ⁿ is 2 times 2ⁿ⁻¹.'),
    needs: ['n'],
    faults: true,
    source: simple('power', ['n == 0', '1'], (c) => `2 * ${c}`),
    waits: (_, next) => `2 * ${next}`,
  },
  {
    id: 'welle',
    label: txt('Ausgabe davor und danach', 'Output before and after'),
    idea: txt('Zeilen vor dem Aufruf laufen auf dem Hinweg, Zeilen danach erst auf dem Rückweg.', 'Lines before the call run on the way down, lines after it only on the way back.'),
    needs: ['n'],
    faults: true,
    source: (x, fault) =>
      lines('def wave(n):', fault === 'ohne' ? null : '    if n == 0:', fault === 'ohne' ? null : '        return', '    print("down", n)', `    wave(${fault === 'gleich' ? 'n' : 'n - 1'})`, '    print("up", n)', '', `wave(${x.n})`),
    waits: ([n], next) => `${next}, print("up", ${n})`,
  },
  {
    id: 'ggt',
    label: txt('Euclidean Algorithm (ggT)', 'Euclidean Algorithm (gcd)'),
    idea: txt('Der ggT von a und b ist auch der ggT von b und dem Rest a % b.', 'The gcd of a and b is also the gcd of b and the remainder a % b.'),
    needs: ['ab'],
    faults: false,
    source: (x) => lines('def gcd(a, b):', '    if b == 0:', '        return a', '    return gcd(b, a % b)', '', `print(gcd(${x.a}, ${x.b}))`),
    waits: (_, next) => next,
  },
  {
    id: 'quer',
    label: txt('Quersumme', 'Digit sum'),
    idea: txt('Letzte Ziffer (n % 10) plus Quersumme vom Rest der Zahl (n // 10).', 'Last digit (n % 10) plus the digit sum of the rest of the number (n // 10).'),
    needs: ['z'],
    faults: false,
    source: (x) => lines('def digit_sum(n):', '    if n < 10:', '        return n', '    return n % 10 + digit_sum(n // 10)', '', `print(digit_sum(${x.z}))`),
    waits: ([n], next) => `${Number(n) % 10} + ${next}`,
  },
  {
    id: 'wort',
    label: txt('Wort umdrehen', 'Reverse a word'),
    idea: txt('Erst den Rest ab Stelle i + 1 umdrehen, dann den Buchstaben an Stelle i anhängen.', 'First reverse the rest from position i + 1, then append the letter at position i.'),
    needs: ['word'],
    faults: false,
    source: (x) => lines('def reverse(s, i):', '    if i == len(s):', '        return ""', '    return reverse(s, i + 1) + s[i]', '', `print(reverse("${x.word}", 0))`),
    // Das ganze Wort steht schon links im Kasten, hier genügt s
    waits: ([s, i], next) => `${next.replace(/^reverse\('[^']*'/, 'reverse(s')} + '${String(s)[Number(i)] ?? ''}'`,
  },
];
export const programOf = (id: string): Program => PROGRAMS.find((p) => p.id === id) ?? PROGRAMS[0]!;

/** Nur Buchstaben, höchstens acht; leer wird zum Beispielwort. */
export const cleanWord = (s: string): string => (s.match(/\p{L}/gu) ?? []).join('').slice(0, 8) || 'REGAL';

/* ------------------------------------------------------------------ */
/* Aufrufbaum                                                           */
/* ------------------------------------------------------------------ */

export type TreeId = 'fib' | 'wege' | 'kette';
export interface TreeProgram {
  id: TreeId;
  label: Txt;
  idea: Txt;
  source: (n: number, m: number, memo: boolean) => string;
}
export const TREE_PROGRAMS: readonly TreeProgram[] = [
  {
    id: 'fib',
    label: txt('Fibonacci-Zahlen', 'Fibonacci numbers'),
    idea: txt('Jede Fibonacci-Zahl ist die Summe der beiden vorigen: 0, 1, 1, 2, 3, 5, 8, …', 'Each Fibonacci number is the sum of the two before it: 0, 1, 1, 2, 3, 5, 8, …'),
    source: (n, _, memo) =>
      memo
        ? lines(`memo = [-1] * ${n + 1}`, 'def fib(n):', '    if n < 2:', '        return n', '    if memo[n] == -1:', '        memo[n] = fib(n - 1) + fib(n - 2)', '    return memo[n]', '', `print(fib(${n}))`)
        : lines('def fib(n):', '    if n < 2:', '        return n', '    return fib(n - 1) + fib(n - 2)', '', `print(fib(${n}))`),
  },
  {
    id: 'wege',
    label: txt('Wege im Gitter', 'Paths in a grid'),
    idea: txt(
      'Wie viele kürzeste Wege führen a Felder nach rechts und b Felder nach oben? Der letzte Schritt kam von links oder von unten.',
      'How many shortest paths lead a squares right and b squares up? The last step came from the left or from below.',
    ),
    source: (a, b, memo) =>
      memo
        ? lines(
            'memo = []',
            `for i in range(${a + 1}):`,
            `    memo.append([-1] * ${b + 1})`,
            'def ways(a, b):',
            '    if a == 0 or b == 0:',
            '        return 1',
            '    if memo[a][b] == -1:',
            '        left = ways(a - 1, b)',
            '        memo[a][b] = left + ways(a, b - 1)',
            '    return memo[a][b]',
            '',
            `print(ways(${a}, ${b}))`,
          )
        : lines('def ways(a, b):', '    if a == 0 or b == 0:', '        return 1', '    return ways(a - 1, b) + ways(a, b - 1)', '', `print(ways(${a}, ${b}))`),
  },
  {
    id: 'kette',
    label: txt('Fakultät (nur ein Aufruf)', 'Factorial (one call only)'),
    idea: txt('Jeder Aufruf startet nur einen weiteren. Der Baum ist eine Kette, nichts wird doppelt berechnet.', 'Every call starts only one more. The tree is a chain, nothing is computed twice.'),
    source: (n) => simple('fact', ['n <= 1', '1'], (c) => `n * ${c}`)({ n, a: 0, b: 0, word: '', z: 0 }, 'ok'),
  },
];
export const treeProgramOf = (id: string): TreeProgram => TREE_PROGRAMS.find((p) => p.id === id) ?? TREE_PROGRAMS[0]!;

/* ------------------------------------------------------------------ */
/* Tower of Hanoi                                                       */
/* ------------------------------------------------------------------ */

export const hanoiSource = (n: number): string =>
  lines('def hanoi(n, a, b, c):', '    if n == 1:', '        move(1, a, b)', '        return', '    hanoi(n - 1, a, c, b)', '    move(n, a, b)', '    hanoi(n - 1, c, b, a)', '', `hanoi(${n}, "A", "C", "B")`);

/* ------------------------------------------------------------------ */
/* Rekursive Grafik                                                     */
/* ------------------------------------------------------------------ */

export type FigureId = 'baum' | 'koch' | 'flocke' | 'dreieck';
export interface Figure {
  id: FigureId;
  label: Txt;
  idea: Txt;
  maxDepth: number;
  source: (t: number, angle: number, factor: number) => string;
}
const KOCH = [
  'def koch(t, s):',
  '    if t == 0:',
  '        forward(s)',
  '        return',
  '    koch(t - 1, s / 3)',
  '    left(60)',
  '    koch(t - 1, s / 3)',
  '    right(120)',
  '    koch(t - 1, s / 3)',
  '    left(60)',
  '    koch(t - 1, s / 3)',
  '',
];
export const FIGURES: readonly Figure[] = [
  {
    id: 'baum',
    label: txt('Baum', 'Tree'),
    idea: txt('Ein Baum ist ein Ast mit zwei kleineren Bäumen an der Spitze.', 'A tree is a branch with two smaller trees at its tip.'),
    maxDepth: 9,
    source: (t, w, q) =>
      lines(
        `w = ${w}`,
        `q = ${q}`,
        'def tree(t, s):',
        '    if t == 0:',
        '        return',
        '    forward(s)',
        '    left(w)',
        '    tree(t - 1, s * q)',
        '    right(2 * w)',
        '    tree(t - 1, s * q)',
        '    left(w)',
        '    back(s)',
        '',
        `tree(${t}, 100)`,
      ),
  },
  {
    id: 'koch',
    label: txt('Koch-Kurve', 'Koch curve'),
    idea: txt('Jede Strecke wird durch vier Strecken mit einem Drittel der Länge ersetzt.', 'Every line is replaced by four lines with a third of the length.'),
    maxDepth: 5,
    source: (t) => lines(...KOCH, `koch(${t}, 81)`),
  },
  {
    id: 'flocke',
    label: txt('Koch-Schneeflocke', 'Koch snowflake'),
    idea: txt('Drei Koch-Kurven an den Seiten eines Dreiecks.', 'Three Koch curves on the sides of a triangle.'),
    maxDepth: 5,
    source: (t) => lines(...KOCH, 'for i in range(3):', `    koch(${t}, 81)`, '    right(120)'),
  },
  {
    id: 'dreieck',
    label: txt('Sierpinski-Dreieck', 'Sierpinski triangle'),
    idea: txt('Ein Dreieck besteht aus drei halb so großen Dreiecken in den Ecken.', 'A triangle consists of three triangles of half the size in the corners.'),
    maxDepth: 6,
    source: (t) =>
      lines(
        'def tri(t, s):',
        '    if t == 0:',
        '        for i in range(3):',
        '            forward(s)',
        '            left(120)',
        '        return',
        '    for i in range(3):',
        '        tri(t - 1, s / 2)',
        '        jump(s)',
        '        left(120)',
        '',
        `tri(${t}, 64)`,
      ),
  },
];
export const figureOf = (id: string): Figure => FIGURES.find((f) => f.id === id) ?? FIGURES[0]!;

/* ------------------------------------------------------------------ */
/* Rekursion und Iteration                                              */
/* ------------------------------------------------------------------ */

export interface Pair {
  id: string;
  label: Txt;
  max: number;
  recursive: (n: number) => string;
  loop: (n: number) => string;
  /** Variablen der Schleife, die die Tabelle zeigt. */
  vars: readonly string[];
  /** Was ist hier besser? */
  lesson: Txt;
}
const input = (n: number): Input => ({ n, a: 0, b: 0, word: '', z: 0 });
export const PAIRS: readonly Pair[] = [
  {
    id: 'fakt',
    label: txt('Fakultät n!', 'Factorial n!'),
    max: 10,
    recursive: (n) => programOf('fakt').source(input(n), 'ok'),
    loop: (n) => lines('def factorial(n):', '    result = 1', '    for i in range(1, n + 1):', '        result = result * i', '    return result', '', `print(factorial(${n}))`),
    vars: ['i', 'result'],
    lesson: txt('Etwa gleich viel Arbeit, aber die Rekursion braucht einen wachsenden Stapel.', 'About the same amount of work, but recursion needs a growing stack.'),
  },
  {
    id: 'summe',
    label: txt('Summe 1 + … + n', 'Sum 1 + … + n'),
    max: 10,
    recursive: (n) => programOf('summe').source(input(n), 'ok'),
    loop: (n) => lines('def sum_to(n):', '    result = 0', '    for i in range(1, n + 1):', '        result = result + i', '    return result', '', `print(sum_to(${n}))`),
    vars: ['i', 'result'],
    lesson: txt('Beide liefern dasselbe. Die Schleife merkt sich nur zwei Zahlen.', 'Both give the same. The loop only remembers two numbers.'),
  },
  {
    id: 'fib',
    label: txt('Fibonacci-Zahlen', 'Fibonacci numbers'),
    max: 8,
    recursive: (n) => treeProgramOf('fib').source(n, 0, false),
    loop: (n) => lines('def fib(n):', '    a = 0', '    b = 1', '    for i in range(n):', '        a, b = b, a + b', '    return a', '', `print(fib(${n}))`),
    vars: ['i', 'a', 'b'],
    lesson: txt('Die einfache Rekursion berechnet vieles doppelt. Die Schleife braucht nur n Durchläufe.', 'The simple recursion computes many things twice. The loop only needs n passes.'),
  },
];
export const pairOf = (id: string): Pair => PAIRS.find((p) => p.id === id) ?? PAIRS[0]!;
