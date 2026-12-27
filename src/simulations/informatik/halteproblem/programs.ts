/**
 * Die Beispielprogramme in der Lehrsprache und ihre Ausführung mit
 * Schrittgrenze. Ausgeführt wird mit dem Interpreter des Informatik-Kerns
 * (eigener Parser, kein `eval`). Gedacht wird mit unbegrenztem Speicher.
 */
import { Interpreter, parseProgram, txt, type Step, type TraceEvent, type Txt, type Value } from '../../../sim-core/info';
import type { ImageKey } from './tiles';

/** Was über das Programm bekannt ist. */
export type Truth = 'halts' | 'forever' | 'unknown';

export type ProgramId = 'countdown' | 'straight' | 'square' | 'euler' | 'collatz' | 'perfect' | 'odd' | 'swap' | 'digits' | 'skip' | 'grow';

export interface ProgramDef {
  id: ProgramId;
  title: Txt;
  /** Kurzname für Tabellen. */
  short: Txt;
  lines: readonly string[];
  truth: Truth;
  /** Woran man die Antwort erkennt: ausführen, gleicher Zustand, Invariante oder offen. */
  method: 'run' | 'state' | 'invariant' | 'open';
  proof: Txt;
  /** Variable, deren Verlauf gezeichnet wird. */
  watch: string;
  image: ImageKey;
}

export const PROGRAMS: readonly ProgramDef[] = [
  {
    id: 'countdown',
    title: txt('Herunterzählen', 'Counting down'),
    short: txt('Countdown', 'Countdown'),
    lines: ['n = 10', 'while n > 0:', '    n = n - 3', 'print(n)'],
    truth: 'halts',
    method: 'run',
    proof: txt('n wird in jedem Durchlauf um 3 kleiner. Eine ganze Zahl kann nicht endlos kleiner werden und dabei größer als 0 bleiben: 10, 7, 4, 1, −2.', 'n drops by 3 in every pass. An integer cannot keep shrinking and stay above 0: 10, 7, 4, 1, −2.'),
    watch: 'n',
    image: 'sanduhr',
  },
  {
    id: 'straight',
    title: txt('Ohne Schleife', 'No loop'),
    short: txt('Ohne Schleife', 'No loop'),
    lines: ['a = 3', 'b = a * a', 'print(b + 1)'],
    truth: 'halts',
    method: 'run',
    proof: txt('Ohne Schleife und ohne Aufruf läuft jede Zeile höchstens einmal. So ein Programm hält immer.', 'Without loops or calls every line runs at most once. Such a program always halts.'),
    watch: 'b',
    image: 'domino',
  },
  {
    id: 'square',
    title: txt('Quadratzahl suchen', 'Searching for a square'),
    short: txt('x² endet auf 444', 'x² ends in 444'),
    lines: ['x = 0', 'while x * x % 1000 != 444:', '    x = x + 1', 'print(x)'],
    truth: 'halts',
    method: 'run',
    proof: txt('Bei x = 38 ist x² = 1444, die Suche endet. Ob eine Suche je etwas findet, sieht man dem Programm nicht an.', 'At x = 38 we get x² = 1444 and the search ends. The program text does not tell whether a search ever finds anything.'),
    watch: 'x',
    image: 'lupe',
  },
  {
    id: 'euler',
    title: txt('Eulers Primzahlformel', 'Euler’s prime formula'),
    short: txt('n² + n + 41', 'n² + n + 41'),
    lines: ['n = 0', 'prime = True', 'while prime:', '    n = n + 1', '    z = n * n + n + 41', '    d = 2', '    while d * d <= z and z % d != 0:', '        d = d + 1', '    prime = d * d > z', 'print(n)'],
    truth: 'halts',
    method: 'run',
    proof: txt('Für n = 1 bis 39 ist n² + n + 41 eine Primzahl. Erst bei n = 40 kommt 1681 = 41 · 41, und das Programm hält.', 'For n = 1 to 39 the value n² + n + 41 is prime. Only n = 40 gives 1681 = 41 · 41, and the program halts.'),
    watch: 'n',
    image: 'schluessel',
  },
  {
    id: 'collatz',
    title: txt('Collatz ab 27', 'Collatz from 27'),
    short: txt('Collatz 27', 'Collatz 27'),
    lines: ['n = 27', 'steps = 0', 'while n != 1:', '    if n % 2 == 0:', '        n = n // 2', '    else:', '        n = 3 * n + 1', '    steps = steps + 1', 'print(steps)'],
    truth: 'halts',
    method: 'run',
    proof: txt('Für den Start 27 wurde es ausgerechnet: Nach 111 Rechenschritten steht n bei 1. Ob das für jede Startzahl gelingt, ist offen.', 'For the start 27 it has been computed: after 111 operations n is 1. Whether this works for every start is open.'),
    watch: 'n',
    image: 'hagel',
  },
  {
    id: 'perfect',
    title: txt('Vollkommene Zahl nach 6', 'Perfect number after 6'),
    short: txt('vollkommen > 6', 'perfect > 6'),
    lines: ['n = 6', 'found = False', 'while not found:', '    n = n + 1', '    s = 0', '    for d in range(1, n):', '        if n % d == 0:', '            s = s + d', '    found = s == n', 'print(n)'],
    truth: 'halts',
    method: 'run',
    proof: txt('28 = 1 + 2 + 4 + 7 + 14 ist vollkommen: die Summe ihrer echten Teiler. Dort hält das Programm.', '28 = 1 + 2 + 4 + 7 + 14 is perfect: the sum of its proper divisors. The program halts there.'),
    watch: 'n',
    image: 'zaehler',
  },
  {
    id: 'odd',
    title: txt('Ungerade vollkommene Zahl', 'Odd perfect number'),
    short: txt('ungerade vollkommen', 'odd perfect'),
    lines: ['n = 1', 'found = False', 'while not found:', '    n = n + 2', '    s = 0', '    for d in range(1, n):', '        if n % d == 0:', '            s = s + d', '    found = s == n', 'print(n)'],
    truth: 'unknown',
    method: 'open',
    proof: txt('Ob es eine ungerade vollkommene Zahl gibt, weiß bis heute niemand. Deshalb weiß auch niemand, ob dieses Programm hält.', 'Nobody knows whether an odd perfect number exists. So nobody knows whether this program halts.'),
    watch: 'n',
    image: 'buch',
  },
  {
    id: 'swap',
    title: txt('Hin und her', 'Back and forth'),
    short: txt('x = 3 − x', 'x = 3 − x'),
    lines: ['x = 1', 'while x > 0:', '    x = 3 - x', 'print(x)'],
    truth: 'forever',
    method: 'state',
    proof: txt('x wechselt zwischen 1 und 2. An derselben Zeile steht wieder derselbe Wert, also wiederholt sich von da an alles für immer.', 'x alternates between 1 and 2. The same line sees the same value again, so from then on everything repeats forever.'),
    watch: 'x',
    image: 'moebius',
  },
  {
    id: 'digits',
    title: txt('Letzte Ziffer verdoppeln', 'Doubling the last digit'),
    short: txt('Endziffer · 2', 'last digit · 2'),
    lines: ['x = 1', 'while x != 0:', '    x = x * 2 % 10', 'print(x)'],
    truth: 'forever',
    method: 'state',
    proof: txt('x nimmt 1, 2, 4, 8, 6 und dann wieder 2 an. Es gibt nur zehn mögliche Werte, einer kehrt wieder, und 0 ist nicht dabei.', 'x takes 1, 2, 4, 8, 6 and then 2 again. There are only ten possible values, one returns, and 0 is not among them.'),
    watch: 'x',
    image: 'hamsterrad',
  },
  {
    id: 'skip',
    title: txt('Zehn überspringen', 'Skipping ten'),
    short: txt('an 10 vorbei', 'past 10'),
    lines: ['x = 1', 'while x != 10:', '    x = x + 2', 'print(x)'],
    truth: 'forever',
    method: 'invariant',
    proof: txt('x ist am Anfang ungerade, und ungerade plus 2 bleibt ungerade. 10 ist gerade, also ist die Bedingung x != 10 immer wahr.', 'x starts odd, and odd plus 2 stays odd. 10 is even, so the condition x != 10 is always true.'),
    watch: 'x',
    image: 'endlostreppe',
  },
  {
    id: 'grow',
    title: txt('Immer größer', 'Ever larger'),
    short: txt('x wächst', 'x grows'),
    lines: ['x = 1', 'while x > 0:', '    x = x + 1', 'print(x)'],
    truth: 'forever',
    method: 'invariant',
    proof: txt('x beginnt bei 1 und wird nur größer. Also gilt immer x > 0. Kein Zustand kehrt wieder; der Beweis braucht die Überlegung, nicht das Warten.', 'x starts at 1 and only grows. So x > 0 always holds. No state returns; the proof needs reasoning, not waiting.'),
    watch: 'x',
    image: 'treppe',
  },
];

export const PROGRAM_IDS: readonly ProgramId[] = PROGRAMS.map((p) => p.id);
export const programById = (id: string): ProgramDef => PROGRAMS.find((p) => p.id === id) ?? PROGRAMS[0]!;

export const MIN_LIMIT = 10;
export const MAX_LIMIT = 20000;
export const clampLimit = (n: number): number => Math.max(MIN_LIMIT, Math.min(MAX_LIMIT, Math.round(Number.isFinite(n) ? n : MIN_LIMIT)));

export interface Snap {
  vars: readonly (readonly [string, number | boolean])[];
  output: readonly string[];
}

export interface Trace {
  /** Schritt 0 ist der Start, danach je ein Schritt. */
  steps: Step<Snap>[];
  halted: boolean;
  count: number;
  /** Erster wiederholter Zustand an einer Schleifenbedingung. */
  repeat: { at: number; of: number } | null;
}

const STOP = Symbol('stop');

const plain = (v: Value): number | boolean => (typeof v === 'boolean' ? v : Number(v));

function describe(e: TraceEvent, vars: Snap['vars']): Txt {
  if (e.k === 'cond') return txt(`Zeile ${e.line}: Bedingung ist ${e.value ? 'wahr (True)' : 'falsch (False)'}.`, `Line ${e.line}: the condition is ${e.value ? 'True' : 'False'}.`);
  if (e.k === 'for') return txt(`Zeile ${e.line}: nächster Durchlauf mit ${e.var} = ${String(e.value)}.`, `Line ${e.line}: next pass with ${e.var} = ${String(e.value)}.`);
  const list = vars.map(([k, v]) => `${k} = ${show(v)}`).join(', ');
  return txt(`Zeile ${e.line} ausgeführt: ${list}.`, `Line ${e.line} done: ${list}.`);
}

export const show = (v: number | boolean): string => (typeof v === 'boolean' ? (v ? 'True' : 'False') : String(v));

/** Führt ein Programm höchstens `limit` Schritte lang aus. */
export function trace(def: ProgramDef, limit: number): Trace {
  const max = Math.max(1, Math.min(MAX_LIMIT, Math.round(limit)));
  const steps: Step<Snap>[] = [{ state: { vars: [], output: [] }, line: 0, text: txt('Start: Noch ist keine Zeile ausgeführt.', 'Start: no line has run yet.'), counters: { steps: 0 } }];
  const seen = new Map<string, number>();
  const hasFor = def.lines.some((l) => l.trim().startsWith('for '));
  let repeat: Trace['repeat'] = null;
  let halted = true;
  const interp = new Interpreter(parseProgram(def.lines.join('\n')), {
    maxSteps: max * 4 + 100,
    onEvent: (e, it) => {
      if (e.k !== 'stmt' && e.k !== 'cond' && e.k !== 'for') return;
      if (steps.length > max) throw STOP;
      const vars = [...it.globals].map(([k, v]) => [k, plain(v)] as const);
      const k = steps.length;
      steps.push({ state: { vars, output: [...it.output] }, line: e.line, text: describe(e, vars), counters: { steps: k } });
      // Gleiche Zeile und gleiche Werte: Ab hier wiederholt sich alles (nur ohne `for`, dort gibt es verborgenen Zustand)
      if (!hasFor && !repeat && e.k === 'cond') {
        const key = `${e.line}|${vars.map((p) => p.join('=')).join(';')}`;
        const first = seen.get(key);
        if (first === undefined) seen.set(key, k);
        else repeat = { at: k, of: first };
      }
    },
  });
  try {
    const res = interp.run();
    if (!res.ok) halted = false;
  } catch (e) {
    if (e !== STOP) throw e;
    halted = false;
  }
  return { steps, halted, count: steps.length - 1, repeat };
}
