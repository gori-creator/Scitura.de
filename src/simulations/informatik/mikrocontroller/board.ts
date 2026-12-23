/**
 * Virtueller Mikrocontroller: 5 × 5 Leuchtdioden, zwei Taster, Lichtsensor,
 * Temperatursensor und ein Lüftermotor. Ein Programm der Lehrsprache läuft
 * einmal vollständig (rein, testbar); je Zeitpunkt entsteht ein Bild.
 */
import { customError, Interpreter, isNumeric, LangError, numOf, parseProgram, repr, UserFunc, type Builtin, type Program, type Value } from '../../../sim-core/info';

/** Zeitpunkte je Durchlauf. */
export const TICKS = 24;
/** Schrittgrenze: Ein Programm ohne `wait` bleibt sonst ewig in der Schleife. */
export const MAX_STEPS = 3000;

/** Umgebung: Was die Sensoren und Taster zu jedem Zeitpunkt melden. */
export interface Env {
  a: readonly boolean[];
  b: readonly boolean[];
  /** Lichtsensor, 0 (dunkel) bis 255 (hell). */
  light: readonly number[];
  /** Temperatur in °C. */
  temp: readonly number[];
}
export interface VarRow {
  name: string;
  value: string;
}
/** Zustand des Boards während eines Zeitpunkts. */
export interface Frame {
  t: number;
  leds: boolean[];
  /** Motorleistung in Prozent. */
  motor: number;
  vars: VarRow[];
  /** Ausgaben mit `print` bis hierher. */
  output: string[];
  /** Zeile, in der das Programm wartet (0 = Programm zu Ende). */
  line: number;
}
export interface Run {
  frames: Frame[];
  error: LangError | null;
  /** Zeitpunkt, zu dem das Programm zu Ende war oder stehen blieb; `null` = lief bis zum Schluss. */
  ended: number | null;
  /** Schleife ohne `wait`: Die Zeit kommt nicht voran. */
  stuck: boolean;
  /** Zeitpunkte der `print`-Ausgaben. */
  printed: { t: number; text: string }[];
}

const pic = (rows: string): boolean[] => [...rows.replace(/\s/g, '')].map((c) => c === '#');
export const HEART = pic('.#.#. ##### ##### .###. ..#..');
export const SUN = pic('#.#.# .###. ##### .###. #.#.#');
export const MOON = pic('..##. .##.. .##.. .##.. ..##.');
export const DARK = pic('..... ..... ..... ..... .....');
const DIGITS = [
  '.##. #..# #..# #..# .##.',
  '..#. .##. ..#. ..#. .###',
  '###. ...# .##. #... ####',
  '###. ...# .##. ...# ###.',
  '..## .#.# ##### ...# ...#',
  '#### #... ###. ...# ###.',
  '.##. #... ###. #..# .##.',
  '#### ...# ..#. .#.. .#..',
  '.##. #..# .##. #..# .##.',
  '.##. #..# .### ...# .##.',
];
/** Ziffer als LED-Bild; schmale Ziffern bekommen links eine leere Spalte. */
export function digit(n: number): boolean[] {
  return DIGITS[n]!.split(' ').flatMap((row) => [...row.padStart(5, '.')].map((c) => c === '#'));
}
export const lit = (leds: readonly boolean[]): number => leds.filter(Boolean).length;
/** Name eines bekannten Bilds, sonst `null`. */
export function pictureName(leds: readonly boolean[]): string | null {
  const same = (p: readonly boolean[]) => p.every((x, i) => x === leds[i]);
  if (same(DARK)) return 'dark';
  if (same(HEART)) return 'heart';
  if (same(SUN)) return 'sun';
  if (same(MOON)) return 'moon';
  for (let n = 0; n < 10; n++) if (same(digit(n))) return String(n);
  return null;
}

export const OUTPUTS = ['show_heart', 'show_sun', 'show_moon', 'show_number', 'led', 'clear', 'motor', 'wait'] as const;
export const INPUTS = ['button_a', 'button_b', 'light', 'temperature'] as const;

/** Beendet das Programm, wenn die Zeit um ist. */
const TIME_UP = 'zeit-um';

export function readProgram(source: string): { program: Program | null; error: LangError | null } {
  try {
    return { program: parseProgram(source), error: null };
  } catch (e) {
    if (e instanceof LangError) return { program: null, error: e };
    throw e;
  }
}

const whole = (v: Value, name: string, lo: number, hi: number): number => {
  const n = isNumeric(v) ? numOf(v) : NaN;
  if (!Number.isInteger(n) || n < lo || n > hi) throw customError(`${name} braucht eine ganze Zahl von ${lo} bis ${hi}, bekommt aber ${repr(v)}.`, `${name} needs a whole number from ${lo} to ${hi}, but gets ${repr(v)}.`);
  return n;
};

export function runBoard(program: Program, env: Env): Run {
  let t = 0;
  let leds = [...DARK];
  let motor = 0;
  let over = false;
  const frames: Frame[] = [];
  const printed: Run['printed'] = [];
  let it: Interpreter;
  const vars = (): VarRow[] => [...it.globals].filter(([, v]) => !(v instanceof UserFunc)).map(([name, v]) => ({ name, value: repr(v) }));
  const record = (line: number) => {
    frames.push({ t, leds: [...leds], motor, vars: vars(), output: [...it.output], line });
    t++;
  };
  const make = (name: string, args: number, fn: (args: Value[]) => Value): Builtin => ({ kind: 'builtin', name, min: args, max: args, fn });
  const show = (name: string, p: readonly boolean[]) =>
    make(name, 0, () => {
      leds = [...p];
      return null;
    });
  const builtins: Builtin[] = [
    show('show_heart', HEART),
    show('show_sun', SUN),
    show('show_moon', MOON),
    show('clear', DARK),
    make('show_number', 1, ([v]) => {
      const n = isNumeric(v!) ? numOf(v!) : NaN;
      if (!Number.isInteger(n) || n < 0 || n > 9)
        throw customError(
          `Das LED-Feld zeigt nur ganze Zahlen von 0 bis 9, nicht ${repr(v!)}. Größere Zahlen gibst du mit print aus.`,
          `The LED field only shows whole numbers from 0 to 9, not ${repr(v!)}. Output bigger numbers with print.`,
        );
      leds = digit(n);
      return null;
    }),
    make('led', 2, ([x, y]) => {
      leds[whole(y!, 'led', 0, 4) * 5 + whole(x!, 'led', 0, 4)] = true;
      return null;
    }),
    make('motor', 1, ([v]) => {
      motor = whole(v!, 'motor', 0, 100);
      return null;
    }),
    make('wait', 1, ([v]) => {
      const n = whole(v!, 'wait', 1, TICKS);
      for (let k = 0; k < n; k++) {
        record(it.line);
        if (t >= TICKS) {
          over = true;
          throw customError(TIME_UP, TIME_UP);
        }
      }
      return null;
    }),
    make('button_a', 0, () => env.a[t]!),
    make('button_b', 0, () => env.b[t]!),
    make('light', 0, () => env.light[t]!),
    make('temperature', 0, () => env.temp[t]!),
  ];
  it = new Interpreter(program, {
    builtins,
    maxSteps: MAX_STEPS,
    onEvent: (e) => {
      if (e.k === 'print') printed.push({ t, text: e.text });
    },
  });
  const res = it.run();
  const error = over ? null : res.error;
  const stuck = error?.kind === 'limit';
  const ended = over ? null : t;
  // Nach dem Ende bleiben LEDs und Motor, wie sie sind
  while (t < TICKS) record(error ? error.line : 0);
  return { frames, error, ended, stuck, printed };
}
