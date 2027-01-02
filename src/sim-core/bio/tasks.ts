/**
 * Bausteine für Übungsaufgaben der Biologie: Aufgabentyp, Zufallswahl, Auswahl- und
 * Zahlenaufgaben, Prüfen der Eingabe und die Regler, Knöpfe und Texte der Übungsansicht.
 */
import { seededRandom } from '../anim';
import { joinThousands } from '../answer';
import type { BiText } from './view';

export type Level = 'grund' | 'erhoeht';
export type Rand = () => number;

export interface BioTask<F = unknown> {
  n: number;
  level: Level;
  kind: string;
  question: BiText;
  choices: BiText[] | null;
  /** Nummer der richtigen Antwort (ab 1) oder Zahlenwert */
  answer: number;
  tol: number;
  unit?: string;
  solution: BiText;
  figure?: F;
  /** Ausgangswerte, mit denen Tests die Lösung nachrechnen */
  data: Record<string, number | string>;
}

export const pick = <T>(r: Rand, a: readonly T[]): T => a[Math.floor(r() * a.length) % a.length]!;

/** neue Reihenfolge (Fisher-Yates) */
export function mix<T>(r: Rand, items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Zahl in beiden Sprachen, ohne überflüssige Nullen */
export function num(x: number, lang: 'de' | 'en', digits = 1): string {
  const s = String(Number(x.toFixed(digits))).replace('-', '−');
  return lang === 'de' ? s.replace('.', ',') : s;
}

/** Was eine Aufgabenart zurückgibt; Nummer, Niveau und Art ergänzt `taskMaker` */
export type TaskBody<F> = Omit<BioTask<F>, 'n' | 'level' | 'kind'>;

export interface TaskTools<F> {
  r: Rand;
  /** wievielte Runde durch alle Arten (ab 0), zum Durchwechseln fester Listen */
  round: number;
  n: number;
  choice: (question: BiText, right: BiText, wrong: readonly BiText[], solution: BiText, data?: BioTask['data'], figure?: F) => TaskBody<F>;
  numeric: (question: BiText, answer: number, tol: number, unit: string, solution: BiText, data: BioTask['data'], figure?: F) => TaskBody<F>;
}

/** Baut `makeTask(nr, niveau)`: Die Arten kommen der Reihe nach, Zahlen und Reihenfolge hängen nur von der Nummer ab. */
export function taskMaker<K extends string, F = never>(kinds: Record<Level, readonly K[]>, build: (kind: K, t: TaskTools<F>) => TaskBody<F>): (n: number, level: Level) => BioTask<F> {
  return (n, level) => {
    const nn = Math.max(1, Math.round(n));
    const list = kinds[level];
    const kind = list[(nn - 1) % list.length]!;
    const r = seededRandom(nn * 7919 + (level === 'grund' ? 23 : 5003));
    const body = build(kind, {
      r,
      n: nn,
      round: Math.floor((nn - 1) / list.length),
      choice: (question, right, wrong, solution, data = {}, figure) => {
        const all = mix(r, [right, ...wrong]);
        return { question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
      },
      numeric: (question, answer, tol, unit, solution, data, figure) => ({ question, choices: null, answer, tol, unit, solution, data, figure }),
    });
    return { ...body, n: nn, level, kind };
  };
}

/** Prüft eine Eingabe (Komma oder Punkt, Einheit darf dahinter stehen, Tausendertrennung ist erlaubt); null = keine Zahl */
export function checkAnswer(t: Pick<BioTask, 'choices' | 'answer' | 'tol'>, raw: string): boolean | null {
  const m = /^(-?\d+(?:\.\d+)?)\s*([^\d\s.,].*)?$/.exec(joinThousands(raw, t.answer).trim().replace(/−/g, '-').replace(',', '.'));
  if (!m || (t.choices && m[2])) return null;
  const x = Number(m[1]);
  return t.choices ? x === t.answer : Math.abs(x - t.answer) <= t.tol + 1e-9;
}

const L = (de: string, en: string): BiText => ({ de, en });
const quiz = (v: Record<string, unknown>): boolean => v.mode === 'ueben';

/** Regler der Ansicht `ueben` (ans Ende von `params`) */
export const QUIZ_PARAMS = [
  {
    key: 'niv',
    type: 'choice',
    label: L('Niveau', 'Level'),
    options: [
      { value: 'grund', label: L('Grundniveau', 'Basic') },
      { value: 'erhoeht', label: L('erhöhtes Niveau', 'Advanced') },
    ],
    default: 'grund',
    visibleIf: quiz,
  },
  { key: 'nr', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: quiz },
  { key: 'antwort', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: quiz },
] as const;

export const QUIZ_ACTIONS = [
  { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: quiz },
  { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: quiz },
];

export const QUIZ_READOUT = { key: 'punkte', label: L('Punkte', 'Score') };

export const QUIZ_HINT = L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.');

const QUIZ_TEXTS = {
  qOk: ['Richtig!', 'Correct!'],
  qNo: ['Noch nicht.', 'Not yet.'],
  qBad: ['Bitte erst eine Antwort wählen oder eine Zahl eingeben.', 'Please choose an answer or enter a number first.'],
  qScore: ['{r} von {n} richtig', '{r} of {n} correct'],
} as const;

/** Texttabelle Schlüssel → [Deutsch, Englisch] in `strings` umwandeln, samt Texten der Übungsansicht */
export function bioStrings(texts: Record<string, readonly [string, string]>): { de: Record<string, string>; en: Record<string, string> } {
  const all: Record<string, readonly [string, string]> = { ...QUIZ_TEXTS, ...texts };
  const side = (i: 0 | 1) => Object.fromEntries(Object.entries(all).map(([k, t]) => [k, t[i]]));
  return { de: side(0), en: side(1) };
}
