/**
 * Aufgaben der Ansicht „Üben“: 12 Arten in zwei Niveaus. Nummer und Art hängen
 * fest zusammen (Nr. 1 → Art 1, Nr. 13 wieder Art 1 mit anderen Zahlen). Jede
 * Lösung wird aus den Zahlen der Aufgabe mit `model.ts` berechnet.
 */
import { seededRandom } from '../../../sim-core';
import { balanceAfter, bracketText, expandBracket, makeDrill, makeExpr, product, productSign, sumText } from './model';
import type { ImageKey } from './tiles';

export type Level = 'basic' | 'adv';
export type Verdict = 'ok' | 'no' | 'invalid';
export interface Txt {
  de: string;
  en: string;
}
const T = (de: string, en: string): Txt => ({ de, en });

/** Skizze neben der Aufgabe; sie zeigt nur, was in der Frage steht. */
export type Figure =
  | { kind: 'tafel'; op: '·' | ':' }
  | { kind: 'line'; marks: number[] }
  | { kind: 'scale'; unit: string; marks: number[] }
  | { kind: 'cards'; values: number[]; unit: string; cross: boolean }
  | { kind: 'signs'; parts: string[] }
  | { kind: 'term'; text: string }
  | { kind: 'chips'; pos: number; neg: number };

export interface Task {
  type: number;
  level: Level;
  question: Txt;
  /** Zahlenfeld: Sollwert; Auswahlaufgabe: Nummer der Antwort ab 1 */
  answer: number;
  unit: string;
  options?: Txt[];
  solution: Txt;
  /** Vorgehen (verrät die Lösung nicht) */
  tip: Txt;
  tiles: readonly ImageKey[];
  figure: Figure;
}

export const MAX_TASK = 999;
export const TASK_TYPES = 12;
export const BASIC_TYPES: readonly number[] = [0, 1, 2, 3, 4, 5];

/** Zahl mit echtem Minus. */
export const num = (x: number): string => (x < 0 ? `−${-x}` : String(x || 0));
const par = (x: number): string => (x < 0 ? `(${num(x)})` : num(x));
const signed = (x: number): string => (x > 0 ? `+${x}` : num(x));
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n: number): string => String(n).replace(/\d/g, (d) => SUP[Number(d)]!);

type Rnd = () => number;
const int = (r: Rnd, lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
const nz = (r: Rnd, lo: number, hi: number): number => {
  let v = 0;
  while (v === 0) v = int(r, lo, hi);
  return v;
};
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
function shuffle<X>(r: Rnd, list: X[]): X[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [list[i], list[j]] = [list[j]!, list[i]!];
  }
  return list;
}

type Built = Omit<Task, 'type' | 'level' | 'tip'>;
type Builder = (r: Rnd, k: number) => Built;

/** 1: Vorzeichen des Ergebnisses ohne Rechnen. */
const signTask: Builder = (r) => {
  const div = r() < 0.4;
  const zero = !div && r() < 0.12;
  const a = zero ? 0 : nz(r, -40, 40);
  const b = nz(r, -9, 9);
  const x = div ? a * b : a;
  const term = `${num(x)} ${div ? ':' : '·'} ${par(b)}`;
  const s = div ? productSign([x, b]) : productSign([a, b]);
  return {
    question: T(`Welches Vorzeichen hat das Ergebnis von ${term}? Du musst nicht ausrechnen.`, `What is the sign of the result of ${term}? You do not need to calculate.`),
    options: [T('positiv (+)', 'positive (+)'), T('negativ (−)', 'negative (−)'), T('keines, das Ergebnis ist 0', 'none, the result is 0')],
    answer: s > 0 ? 1 : s < 0 ? 2 : 3,
    unit: '',
    solution:
      s === 0
        ? T('Ein Faktor ist 0, also ist auch das Produkt 0. Die 0 hat kein Vorzeichen.', 'One factor is 0, so the product is 0. Zero has no sign.')
        : T(`${s > 0 ? 'Gleiche Vorzeichen ergeben plus.' : 'Verschiedene Vorzeichen ergeben minus.'}`, `${s > 0 ? 'Same signs give plus.' : 'Different signs give minus.'}`),
    tiles: ['plaettchen', 'sanduhr'],
    figure: { kind: 'tafel', op: div ? ':' : '·' },
  };
};

/** 2: Addieren und Subtrahieren mit Vorzeichen. */
const addTask: Builder = (r) => {
  const a = nz(r, -15, 15);
  const op = r() < 0.5 ? '+' : '−';
  const b = a > 0 && r() < 0.7 ? -int(r, 1, 15) : nz(r, -15, 15);
  const res = op === '+' ? a + b : a - b;
  const t = op === '+' ? b : -b;
  const term = `${par(a)} ${op} ${par(b)}`;
  const short = `${num(a)} ${t < 0 ? '−' : '+'} ${Math.abs(t)}`;
  return {
    question: T(`Berechne ${term}.`, `Calculate ${term}.`),
    answer: res || 0,
    unit: '',
    solution: T(`Rechen- und Vorzeichen zusammenfassen: ${term} = ${short} = ${num(res)}.`, `Combine operation and sign: ${term} = ${short} = ${num(res)}.`),
    tiles: ['plaettchen', 'frosch'],
    figure: { kind: 'line', marks: [a] },
  };
};

/** 3: Multiplizieren und Dividieren (Kopfrechnen). */
const mulTask: Builder = (r, k) => {
  const d = makeDrill(10 * k + (r() < 0.5 ? 1 : 2));
  return {
    question: T(`Berechne ${d.task}.`, `Calculate ${d.task}.`),
    answer: d.answer,
    unit: '',
    solution: T(
      `Erst die Beträge rechnen, dann das Vorzeichen: ${d.task} = ${num(d.answer)}.`,
      `First calculate with the sizes, then set the sign: ${d.task} = ${num(d.answer)}.`,
    ),
    tiles: ['muenzen', 'preisschild'],
    figure: { kind: 'tafel', op: d.task.includes(':') ? ':' : '·' },
  };
};

/** 4: Temperaturänderung zwischen zwei Messungen. */
const tempTask: Builder = (r) => {
  const a = int(r, -12, 6);
  let b = int(r, -12, 14);
  if (b === a) b = a + 5;
  const d = b - a;
  return {
    question: T(
      `Morgens zeigt das Thermometer ${num(a)} °C, am Nachmittag ${num(b)} °C. Gib die Änderung mit Vorzeichen an (+ für wärmer, − für kälter).`,
      `In the morning the thermometer shows ${num(a)} °C, in the afternoon ${num(b)} °C. Give the change with its sign (+ for warmer, − for colder).`,
    ),
    answer: d,
    unit: '°C',
    solution: T(`Änderung = nachher − vorher = ${num(b)} − ${par(a)} = ${signed(d)} °C.`, `Change = after − before = ${num(b)} − ${par(a)} = ${signed(d)} °C.`),
    tiles: ['fensterthermometer', 'schneefeld'],
    figure: { kind: 'scale', unit: '°C', marks: [a, b] },
  };
};

/** 5: Rechenzeichen und Vorzeichen auseinanderhalten. */
const roleTask: Builder = (r) => {
  const a = int(r, 2, 12);
  const b = int(r, 2, 12);
  const sa = r() < 0.6 ? '−' : '+';
  const op = r() < 0.6 ? '−' : '+';
  const sb = r() < 0.6 ? '−' : '+';
  const parts = [sa, String(a), op, '(', sb, String(b), ')'];
  const ask = int(r, 0, 2);
  const wanted = [
    T('das Vorzeichen der ersten Zahl', 'the sign of the first number'),
    T('das Rechenzeichen', 'the operation sign'),
    T('das Vorzeichen der zweiten Zahl', 'the sign of the second number'),
  ][ask]!;
  const term = `${sa}${a} ${op} (${sb}${b})`;
  return {
    question: T(`In ${term} sind die Zeichen nummeriert. Welches ist ${wanted.de}?`, `In ${term} the signs are numbered. Which one is ${wanted.en}?`),
    options: [T('Zeichen 1', 'sign 1'), T('Zeichen 2', 'sign 2'), T('Zeichen 3', 'sign 3')],
    answer: ask + 1,
    unit: '',
    solution: T(
      'Zeichen 1 gehört zur ersten Zahl, Zeichen 2 sagt, was gerechnet wird, Zeichen 3 gehört zur zweiten Zahl (in der Klammer).',
      'Sign 1 belongs to the first number, sign 2 says what is calculated, sign 3 belongs to the second number (in the bracket).',
    ),
    tiles: ['plaettchen', 'preisschild'],
    figure: { kind: 'signs', parts },
  };
};

/** 6: Höhe über und unter dem Meeresspiegel. */
const depthTask: Builder = (r) => {
  const start = -int(r, 5, 40);
  const up = r() < 0.5;
  const d = int(r, 3, 25);
  const end = start + (up ? d : -d);
  return {
    question: T(
      `Ein Tauchroboter ist in der Höhe ${num(start)} m (Meeresspiegel: 0 m). Er ${up ? 'steigt' : 'sinkt'} um ${d} m. In welcher Höhe ist er dann?`,
      `A diving robot is at the height ${num(start)} m (sea level: 0 m). It ${up ? 'rises' : 'sinks'} by ${d} m. At what height is it then?`,
    ),
    answer: end || 0,
    unit: 'm',
    solution: T(`${num(start)} ${up ? '+' : '−'} ${d} = ${num(end)}, also ${num(end)} m.`, `${num(start)} ${up ? '+' : '−'} ${d} = ${num(end)}, so ${num(end)} m.`),
    tiles: ['tauchroboter', 'meer'],
    figure: { kind: 'scale', unit: 'm', marks: [start] },
  };
};

/** 7: Guthaben und Schulden: Scheine dazu oder weg. */
const debtTask: Builder = (r) => {
  const st = nz(r, -8, 8) * 5;
  const k = nz(r, -5, 5);
  const w = -int(r, 2, 9) * (r() < 0.75 ? 1 : -1);
  const end = balanceAfter(st, k, w);
  const kind = w < 0 ? T('Schuldscheine', 'IOU notes') : T('Guthabenscheine', 'credit vouchers');
  const n = Math.abs(k);
  const de = n === 1 ? `Ein ${w < 0 ? 'Schuldschein' : 'Guthabenschein'} über ${Math.abs(w)} € wird ${k > 0 ? 'dazugelegt' : 'gestrichen'}.` : `${n} ${kind.de} über je ${Math.abs(w)} € werden ${k > 0 ? 'dazugelegt' : 'gestrichen'}.`;
  const en = n === 1 ? `One ${w < 0 ? 'IOU note' : 'credit voucher'} for €${Math.abs(w)} is ${k > 0 ? 'added' : 'cancelled'}.` : `${n} ${kind.en} for €${Math.abs(w)} each are ${k > 0 ? 'added' : 'cancelled'}.`;
  return {
    question: T(`Der Kontostand ist ${num(st)} €. ${de} Wie hoch ist der Kontostand danach?`, `The balance is €${num(st)}. ${en} What is the balance afterwards?`),
    answer: end,
    unit: '€',
    solution: T(`${num(st)} + ${par(k)} · ${par(w)} = ${num(st)} ${k * w < 0 ? '−' : '+'} ${Math.abs(k * w)} = ${num(end)} €.`, `${num(st)} + ${par(k)} · ${par(w)} = ${num(st)} ${k * w < 0 ? '−' : '+'} ${Math.abs(k * w)} = €${num(end)}.`),
    tiles: ['schuldschein', 'geldbeutel'],
    figure: { kind: 'cards', values: Array.from({ length: n }, () => w), unit: '€', cross: k < 0 },
  };
};

/** 8: Fehlende Zahl (Umkehraufgabe). */
const gapTask: Builder = (r) => {
  const x = nz(r, -9, 9);
  let b = nz(r, -9, 9);
  const kind = int(r, 0, 2);
  if (x > 0 && b > 0) b = -b;
  let term: string;
  let why: Txt;
  if (kind === 0) {
    term = `□ · ${par(b)} = ${num(x * b)}`;
    why = T(`□ = ${num(x * b)} : ${par(b)} = ${num(x)}.`, `□ = ${num(x * b)} : ${par(b)} = ${num(x)}.`);
  } else if (kind === 1) {
    term = `${num(x * b)} : □ = ${num(b)}`;
    why = T(`□ = ${num(x * b)} : ${par(b)} = ${num(x)}, denn ${num(b)} · ${par(x)} = ${num(x * b)}.`, `□ = ${num(x * b)} : ${par(b)} = ${num(x)}, since ${num(b)} · ${par(x)} = ${num(x * b)}.`);
  } else {
    term = `□ − ${par(b)} = ${num(x - b)}`;
    why = T(`□ = ${num(x - b)} + ${par(b)} = ${num(x)}.`, `□ = ${num(x - b)} + ${par(b)} = ${num(x)}.`);
  }
  return {
    question: T(`Welche Zahl gehört in das Kästchen? ${term}`, `Which number goes into the box? ${term}`),
    answer: x,
    unit: '',
    solution: why,
    tiles: ['kontoauszug', 'muenzen'],
    figure: { kind: 'term', text: term },
  };
};

/** 9: Punkt vor Strich mit Vorzeichen. */
const orderTask: Builder = (_r, k) => {
  const e = makeExpr(k);
  const chain = e.steps.join(' = ');
  return {
    question: T(`Berechne ${e.steps[0]}.`, `Calculate ${e.steps[0]}.`),
    answer: e.value,
    unit: '',
    solution: T(chain, chain),
    tiles: ['kassenbon', 'preisschild'],
    figure: { kind: 'term', text: e.steps[0]! },
  };
};

/** 10: Klammern auflösen: richtige Zeile wählen. */
const bracketTask: Builder = (r) => {
  const k = -int(r, 1, 4);
  const t = [nz(r, -9, 9), nz(r, -9, 9), nz(r, -9, 9)];
  const good = expandBracket(k, t);
  // typische Fehler: nur den ersten Summanden, Vorzeichen nicht gedreht, Faktor nur auf zwei
  const wrong = [
    [good[0]!, t[1]!, t[2]!],
    t.map((x) => Math.abs(k) * x),
    [good[0]!, good[1]!, t[2]!],
    good.map((x) => -x),
    [good[0]!, -good[1]!, good[2]!],
  ];
  const right = sumText(good);
  const texts = [right, ...new Set(wrong.map(sumText).filter((s) => s !== right))].slice(0, 4);
  const opts = shuffle(r, [...texts]);
  const term = bracketText(k, t);
  return {
    question: T(`Löse die Klammer auf: ${term} = ?`, `Remove the bracket: ${term} = ?`),
    options: opts.map((s) => T(s, s)),
    answer: opts.indexOf(right) + 1,
    unit: '',
    solution: T(`Jeder Summand wird mit ${num(k)} multipliziert: ${right}.`, `Every term is multiplied by ${num(k)}: ${right}.`),
    tiles: ['geldbeutel', 'kassenbon'],
    figure: { kind: 'cards', values: t, unit: '', cross: false },
  };
};

/** 11: Potenzen und viele Faktoren. */
const powerTask: Builder = (r) => {
  const b = int(r, 2, 3);
  const e = int(r, 2, b === 2 ? 5 : 3);
  const kind = int(r, 0, 2);
  if (kind === 0) {
    const v = (-b) ** e;
    return {
      question: T(`Berechne (−${b})${sup(e)}.`, `Calculate (−${b})${sup(e)}.`),
      answer: v,
      unit: '',
      solution: T(
        `${e} Faktoren (−${b}), also ${e} Minuszeichen: ${e % 2 ? 'ungerade, negativ' : 'gerade, positiv'}. Ergebnis ${num(v)}.`,
        `${e} factors (−${b}), so ${e} minus signs: ${e % 2 ? 'odd, negative' : 'even, positive'}. Result ${num(v)}.`,
      ),
      tiles: ['eiswuerfel', 'sanduhr'],
      figure: { kind: 'tafel', op: '·' },
    };
  }
  if (kind === 1) {
    const v = -(b ** e);
    return {
      question: T(`Berechne −${b}${sup(e)}. Achtung: ohne Klammer.`, `Calculate −${b}${sup(e)}. Careful: no bracket.`),
      answer: v,
      unit: '',
      solution: T(`Die Hochzahl gehört nur zur ${b}: −${b}${sup(e)} = −(${b}${sup(e)}) = ${num(v)}.`, `The exponent belongs to ${b} only: −${b}${sup(e)} = −(${b}${sup(e)}) = ${num(v)}.`),
      tiles: ['eiswuerfel', 'sanduhr'],
      figure: { kind: 'tafel', op: '·' },
    };
  }
  const f = Array.from({ length: int(r, 3, 5) }, () => (r() < 0.65 ? -1 : 1) * int(r, 1, 3));
  if (!f.some((x) => x < 0)) f[0] = -f[0]!;
  const term = f.map((x, i) => (i ? par(x) : num(x))).join(' · ');
  const v = product(f);
  const k = f.filter((x) => x < 0).length;
  return {
    question: T(`Berechne ${term}.`, `Calculate ${term}.`),
    answer: v,
    unit: '',
    solution: T(`${k} ${k === 1 ? 'Minuszeichen' : 'Minuszeichen'}: ${k % 2 ? 'ungerade, also negativ' : 'gerade, also positiv'}. Ergebnis ${num(v)}.`, `${k} minus ${k === 1 ? 'sign' : 'signs'}: ${k % 2 ? 'odd, so negative' : 'even, so positive'}. Result ${num(v)}.`),
    tiles: ['eiswuerfel', 'muenzen'],
    figure: { kind: 'term', text: term },
  };
};

/** Aussagen mit Begründung; typische Fehlvorstellungen stehen bei den falschen. */
export const STATEMENTS: { ok: boolean; s: Txt; why: Txt }[] = [
  { ok: true, s: T('Subtrahiert man eine negative Zahl, wird das Ergebnis größer.', 'Subtracting a negative number makes the result larger.'), why: T('5 − (−3) = 8: Eine Schuld wegnehmen macht reicher.', '5 − (−3) = 8: taking away a debt makes you richer.') },
  { ok: true, s: T('Das Produkt aus drei negativen Zahlen ist negativ.', 'The product of three negative numbers is negative.'), why: T('Drei Minuszeichen sind eine ungerade Anzahl.', 'Three minus signs are an odd number.') },
  { ok: true, s: T('Eine Zahl und ihre Gegenzahl ergeben zusammen 0.', 'A number and its opposite add up to 0.'), why: T('Zum Beispiel 4 + (−4) = 0.', 'For example 4 + (−4) = 0.') },
  { ok: true, s: T('(−6)² ist positiv, −6² ist negativ.', '(−6)² is positive, −6² is negative.'), why: T('(−6)² = 36, aber −6² = −36.', '(−6)² = 36, but −6² = −36.') },
  { ok: false, s: T('Zwei negative Zahlen addiert ergeben eine positive Zahl.', 'Adding two negative numbers gives a positive number.'), why: T('(−3) + (−4) = −7. „Minus mal minus ist plus“ gilt nur für Mal und Geteilt.', '(−3) + (−4) = −7. “Minus times minus is plus” only holds for multiplying and dividing.') },
  { ok: false, s: T('Subtrahieren macht eine Zahl immer kleiner.', 'Subtracting always makes a number smaller.'), why: T('2 − (−5) = 7.', '2 − (−5) = 7.') },
  { ok: false, s: T('Ein Term mit zwei Minuszeichen ist immer positiv.', 'A term with two minus signs is always positive.'), why: T('−3 − 4 = −7.', '−3 − 4 = −7.') },
  { ok: false, s: T('Teilt man 0 Euro auf 0 Personen auf, bekommt jede 0 Euro: 0 : 0 = 0.', 'Sharing 0 euros among 0 people gives each 0 euros: 0 : 0 = 0.'), why: T('Durch 0 darf man nicht teilen.', 'You must not divide by 0.') },
  { ok: false, s: T('−8 ist größer als −3, weil 8 größer als 3 ist.', '−8 is greater than −3 because 8 is greater than 3.'), why: T('−8 liegt auf der Zahlengeraden links von −3, ist also kleiner.', '−8 lies to the left of −3 on the number line, so it is smaller.') },
  { ok: false, s: T('Das Produkt zweier negativer Zahlen ist negativ.', 'The product of two negative numbers is negative.'), why: T('(−2) · (−5) = 10.', '(−2) · (−5) = 10.') },
];

/** 12: Welche Aussage stimmt? */
const truthTask: Builder = (r) => {
  const good = pick(r, STATEMENTS.filter((s) => s.ok));
  const bad = shuffle(r, STATEMENTS.filter((s) => !s.ok)).slice(0, 2);
  const list = shuffle(r, [good, ...bad]);
  const answer = list.indexOf(good) + 1;
  return {
    question: T('Welche Aussage stimmt?', 'Which statement is true?'),
    options: list.map((s) => s.s),
    answer,
    unit: '',
    solution: T(`Aussage ${answer}: ${good.why.de} Falsch: ${bad.map((b) => b.why.de).join(' ')}`, `Statement ${answer}: ${good.why.en} Wrong: ${bad.map((b) => b.why.en).join(' ')}`),
    tiles: ['pinguin', 'eisberg'],
    figure: { kind: 'chips', pos: 0, neg: 0 },
  };
};

export const BUILDERS: readonly Builder[] = [signTask, addTask, mulTask, tempTask, roleTask, depthTask, debtTask, gapTask, orderTask, bracketTask, powerTask, truthTask];

/** Vorgehen je Art. */
export const TIPS: readonly Txt[] = [
  T('Zähle die Minuszeichen der beiden Zahlen. Gibt es eine 0?', 'Count the minus signs of the two numbers. Is there a 0?'),
  T('Erst Rechenzeichen und Vorzeichen zusammenfassen, dann auf der Zahlengeraden gehen.', 'First combine operation and sign, then move on the number line.'),
  T('Erst mit den Beträgen rechnen, dann das Vorzeichen bestimmen.', 'First calculate with the sizes, then decide the sign.'),
  T('Änderung = Wert nachher minus Wert vorher.', 'Change = value after minus value before.'),
  T('Ein Rechenzeichen steht zwischen zwei Zahlen. Ein Vorzeichen gehört zu einer Zahl.', 'An operation sign stands between two numbers. A number sign belongs to one number.'),
  T('Steigen heißt plus, sinken heißt minus.', 'Rising means plus, sinking means minus.'),
  T('Zahl der Scheine (weg: negativ) mal Wert eines Scheins (Schuld: negativ).', 'Number of notes (removed: negative) times value of one note (debt: negative).'),
  T('Rechne die Umkehraufgabe.', 'Work out the inverse calculation.'),
  T('Punkt vor Strich. Danach Rechen- und Vorzeichen zusammenfassen.', 'Multiply and divide first. Then combine operation and sign.'),
  T('Jeder Summand in der Klammer wird mit dem Faktor multipliziert, mit Vorzeichen.', 'Every term in the bracket is multiplied by the factor, sign included.'),
  T('Schreibe die Potenz als Produkt. Steht eine Klammer um die Basis?', 'Write the power as a product. Is there a bracket around the base?'),
  T('Prüfe jede Aussage mit einem Zahlenbeispiel.', 'Test every statement with an example.'),
];

export function makeTask(n: number): Task {
  const k = Math.max(1, Math.min(MAX_TASK, Math.round(Number.isFinite(n) ? n : 1)));
  const type = (k - 1) % TASK_TYPES;
  const rnd = seededRandom(k * 733 + 19);
  rnd();
  return { type, level: BASIC_TYPES.includes(type) ? 'basic' : 'adv', tip: TIPS[type]!, ...BUILDERS[type]!(rnd, k) };
}

/** Ganze Zahl aus der Eingabe (echtes Minus, „+“ und die Einheit erlaubt). */
export function parseAnswer(s: string): number | null {
  const t = s
    .trim()
    .replace(/(°C|€|m)$/, '')
    .replace(/\s/g, '')
    .replace('−', '-')
    .replace(/^\+/, '');
  return /^-?\d+$/.test(t) ? Number(t) || 0 : null;
}

export function checkTask(task: Task, input: string): Verdict {
  let x = parseAnswer(input);
  // Vorzeichenfrage: auch „+“ und „−“ gelten
  if (x === null && task.type === 0) x = input.trim() === '+' ? 1 : ['−', '-'].includes(input.trim()) ? 2 : null;
  if (x === null) return 'invalid';
  if (task.options) return x >= 1 && x <= task.options.length ? (x === task.answer ? 'ok' : 'no') : 'invalid';
  return x === task.answer ? 'ok' : 'no';
}
