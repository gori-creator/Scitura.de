/** Algorithmen der Ansichten „Drei Darstellungen“ und „Ausführen“. */
import { txt, type Txt } from '../../../sim-core/info';
import type { Lang } from './common';

export interface Algo {
  key: string;
  name: Txt;
  about: Txt;
  /** Namen der Eingaben (eine oder zwei). */
  inputs: readonly string[];
  /** Passende Eingaben beim Wechsel zu diesem Algorithmus. */
  start: readonly [number, number];
  code: string;
}

export const MIN_IN = 0;
export const MAX_IN = 30;

const ALGOS_LIST = [
  {
    key: 'rechteck',
    name: txt('Rechteck', 'Rectangle'),
    about: txt('Umfang und Fläche eines Rechtecks', 'Perimeter and area of a rectangle'),
    inputs: ['a', 'b'],
    start: [12, 8],
    code: `u = 2 * (a + b)
f = a * b
print(u)
print(f)`,
  },
  {
    key: 'fahrkarte',
    name: txt('Fahrkarte', 'Ticket'),
    about: txt('Preis einer Fahrkarte in Euro nach dem Alter', 'Price of a ticket in euros by age'),
    inputs: ['alter'],
    start: [12, 8],
    code: `if alter < 14:
    preis = 2
else:
    preis = 3
print(preis)`,
  },
  {
    key: 'heizung',
    name: txt('Heizung', 'Heating'),
    about: txt('Welche Stufe h passt zur Temperatur?', 'Which level h suits the temperature?'),
    inputs: ['grad'],
    start: [12, 8],
    code: `if grad < 10:
    h = 5
elif grad < 18:
    h = 3
else:
    h = 1
print(h)`,
  },
  {
    key: 'countdown',
    name: txt('Countdown', 'Countdown'),
    about: txt('Rückwärts zählen bis zum Start', 'Counting down to the launch'),
    inputs: ['n'],
    start: [4, 8],
    code: `while n > 0:
    print(n)
    n = n - 1
print("Start")`,
  },
  {
    key: 'summe',
    name: txt('Summe', 'Sum'),
    about: txt('Alle Zahlen von 1 bis n addieren', 'Adding all numbers from 1 to n'),
    inputs: ['n'],
    start: [5, 8],
    code: `s = 0
for i in range(1, n + 1):
    s = s + i
print(s)`,
  },
  {
    key: 'vielfache',
    name: txt('Vielfache zählen', 'Counting multiples'),
    about: txt('Wie viele Zahlen von 1 bis n sind durch k teilbar?', 'How many numbers from 1 to n are divisible by k?'),
    inputs: ['n', 'k'],
    start: [7, 3],
    code: `z = 0
for i in range(1, n + 1):
    if i % k == 0:
        z = z + 1
print(z)`,
  },
  {
    key: 'euclid',
    name: txt('Euclidean Algorithm', 'Euclidean algorithm'),
    about: txt('Größter gemeinsamer Teiler von a und b', 'Greatest common divisor of a and b'),
    inputs: ['a', 'b'],
    start: [12, 8],
    code: `while b != 0:
    r = a % b
    a = b
    b = r
print(a)`,
  },
  {
    key: 'collatz',
    name: txt('Collatz-Folge', 'Collatz sequence'),
    about: txt('Gerade Zahl halbieren, ungerade mal 3 plus 1: Schritte bis zur 1', 'Halve an even number, triple an odd one and add 1: steps until 1'),
    inputs: ['n'],
    start: [6, 8],
    code: `z = 0
while n > 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
    z = z + 1
print(z)`,
  },
] as const satisfies readonly Algo[];
export const ALGOS: readonly Algo[] = ALGOS_LIST;
export const algoOf = (key: string): Algo => ALGOS.find((a) => a.key === key) ?? ALGOS[0]!;

const WORDS: readonly (readonly [RegExp, string])[] = [
  [/# Eingabe:/g, '# input:'],
  [/\balter\b/g, 'age'],
  [/\bpreis\b/g, 'price'],
  [/\bgrad\b/g, 'temp'],
  [/\btag\b/g, 'day'],
  [/"gerade"/g, '"even"'],
  [/"ungerade"/g, '"odd"'],
];
export const codeIn = (source: string, lang: Lang): string => (lang === 'de' ? source : WORDS.reduce((s, [de, en]) => s.replace(de, en), source));

/** Pseudocode mit Eingabezeile, wie ihn die Ansichten zeigen. */
export const sourceOf = (a: Pick<Algo, 'inputs' | 'code'>, lang: Lang): string => codeIn(`# Eingabe: ${a.inputs.join(', ')}\n${a.code}`, lang);
/** Lauffähige Fassung: Die Eingabezeile wird zur Zuweisung, die Zeilennummern bleiben gleich. */
export const runnable = (shown: string, values: readonly number[]): string => {
  const [first = '', ...rest] = shown.split('\n');
  const names = first.replace(/^#[^:]*:\s*/, '').split(', ');
  return [`${names.join(', ')} = ${values.slice(0, names.length).join(', ')}`, ...rest].join('\n');
};
