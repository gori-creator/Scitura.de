/**
 * Aufgaben der Ansicht „Üben“: 12 Arten in zwei Niveaus. Die Art hängt an der
 * Nummer (Nr. 1 → Art 1, Nr. 13 wieder Art 1 mit anderen Zahlen). Jede Lösung
 * wird aus den Zahlen der Aufgabe berechnet.
 */
import { seededRandom } from '../../../sim-core';
import { inHalfPlane, makeTask, numText, REL_SYMBOL, solve, termText, type IneqTask, type Loc, type Rel } from './model';
import type { ImageKey } from './tiles';

export type Level = 'basic' | 'adv';

/** Skizze neben der Aufgabe; sie zeigt nur, was in der Frage steht. */
export type Figure =
  | { kind: 'none' }
  | { kind: 'term'; text: string; sub?: Loc }
  | { kind: 'ray'; at: number; closed: boolean; left: boolean }
  | { kind: 'line'; marks: number[] }
  | { kind: 'halfplane'; m: number; n: number; px: number; py: number };

export interface QuizTask {
  type: number;
  level: Level;
  question: Loc;
  /** Zahlenfeld: Sollwert; Auswahl: Nummer der Antwort ab 1 */
  answer: number;
  tol: number;
  choices: Loc[] | null;
  solution: Loc;
  /** Vorgehen (verrät die Lösung nicht) */
  tip: Loc;
  photos: ImageKey[];
  figure: Figure;
}

export const MAX_TASK = 999;
export const TASK_TYPES = 12;
export const BASIC_TYPES = 6;

const L = (de: string, en: string): Loc => ({ de, en });
const RELS: Rel[] = ['lt', 'le', 'gt', 'ge'];
type Rnd = () => number;
const int = (r: Rnd, lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
const nz = (r: Rnd, lo: number, hi: number): number => {
  let x = 0;
  while (x === 0) x = int(r, lo, hi);
  return x;
};
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
function shuffle<X>(r: Rnd, list: X[]): X[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [list[i], list[j]] = [list[j]!, list[i]!];
  }
  return list;
}
const de = (x: number) => numText(x, 'de');
const en = (x: number) => numText(x, 'en');
/** Zahl, negative in Klammern. */
const parDe = (x: number) => (x < 0 ? `(${de(x)})` : de(x));
const parEn = (x: number) => (x < 0 ? `(${en(x)})` : en(x));
const ineqText = (a: number, b: number, rel: Rel, c: number, d: number): Loc =>
  L(`${termText(a, b, 'de')} ${REL_SYMBOL[rel]} ${termText(c, d, 'de')}`, `${termText(a, b, 'en')} ${REL_SYMBOL[rel]} ${termText(c, d, 'en')}`);

type Built = Omit<QuizTask, 'type' | 'level'>;

/** Aufgabe aus model.ts übernehmen (sechs Grundarten); `v` wählt die Zahlen. */
const core = (v: number, index: number): IneqTask => makeTask(6 * v + index + 1);
const fromCore = (t: IneqTask, tip: Loc, figure: Figure, photos: ImageKey[]): Built => ({
  question: t.text,
  answer: t.answer,
  tol: t.tol,
  choices: t.choices,
  solution: t.solution,
  tip,
  figure,
  photos,
});

/** 1: Ist x eine Lösung? */
function testTask(v: number): Built {
  const t = core(v, 2);
  const m = /x = (\S+) eine Lösung von (.+)\?/.exec(t.text.de)!;
  return fromCore(t, L('Setze die Zahl für x ein und rechne beide Seiten aus.', 'Substitute the number for x and calculate both sides.'), { kind: 'term', text: m[2]!, sub: L(`x = ${m[1]}`, `x = ${m[1]!.replace(',', '.')}`) }, []);
}

/** 2: Zahlenstrahl lesen. */
function lineTask(v: number): Built {
  const t = core(v, 5);
  const at = Number(t.choices![0]!.de.split(' ').pop()!.replace('−', '-'));
  const closed = t.text.de.includes('gefüllter');
  const left = t.text.de.includes('nach links');
  return fromCore(t, L('Offener Kreis: die Zahl gehört nicht dazu. Gefüllter Kreis: sie gehört dazu.', 'Hollow circle: the number is not included. Filled circle: it is included.'), { kind: 'ray', at, closed, left }, []);
}

/** 3: kleinste oder größte ganze Zahl (offen oder geschlossen). */
function edgeTask(v: number, r: Rnd): Built {
  const rel = RELS[v % 4]!;
  const half = r() < 0.25 ? 0.5 : 0;
  const at = int(r, -8, 8) + half;
  const up = rel === 'gt' || rel === 'ge';
  const answer = rel === 'gt' ? Math.floor(at) + 1 : rel === 'ge' ? Math.ceil(at) : rel === 'lt' ? Math.ceil(at) - 1 : Math.floor(at);
  const cond = `x ${REL_SYMBOL[rel]} `;
  const strict = rel === 'gt' || rel === 'lt';
  return {
    question: L(`Welche ist die ${up ? 'kleinste' : 'größte'} ganze Zahl mit ${cond}${de(at)}?`, `What is the ${up ? 'smallest' : 'largest'} integer with ${cond}${en(at)}?`),
    answer: answer || 0,
    tol: 0,
    choices: null,
    solution: L(
      `${strict ? `Bei ${REL_SYMBOL[rel]} gehört ${de(at)} selbst nicht dazu` : `Bei ${REL_SYMBOL[rel]} gehört ${de(at)} selbst dazu`}. Die ${up ? 'kleinste' : 'größte'} ganze Zahl ist ${de(answer)}.`,
      `${strict ? `With ${REL_SYMBOL[rel]} the number ${en(at)} itself is not included` : `With ${REL_SYMBOL[rel]} the number ${en(at)} itself is included`}. The ${up ? 'smallest' : 'largest'} integer is ${en(answer)}.`,
    ),
    tip: L('Prüfe zuerst, ob die Grenze selbst dazugehört.', 'First check whether the boundary itself is included.'),
    figure: { kind: 'line', marks: [at] },
    photos: [],
  };
}

/** 4: ganze Zahlen zwischen zwei Grenzen zählen. */
function countTask(v: number): Built {
  const t = core(v, 3);
  const nums = [...t.text.de.matchAll(/−?\d+/g)].map((m) => Number(m[0].replace('−', '-')));
  return fromCore(t, L('Schreibe die Zahlen der Reihe nach auf. Achte an beiden Enden auf < und ≤.', 'List the numbers in order. At both ends, watch for < and ≤.'), { kind: 'line', marks: [nums[0]!, nums[1]!] }, []);
}

/** 5: Bei welcher Umformung dreht sich das Zeichen um? */
function whichTask(v: number, r: Rnd): Built {
  const a = int(r, 2, 6);
  const b = int(r, 2, 9);
  const k = int(r, 2, 5);
  const div = v % 2 === 1;
  const right = div ? L(`durch (−${k}) teilen`, `divide by (−${k})`) : L(`mit (−${k}) multiplizieren`, `multiply by (−${k})`);
  const wrong = [
    L(`${b} subtrahieren`, `subtract ${b}`),
    L(`(−${a}) addieren`, `add (−${a})`),
    L(`(−${b}) subtrahieren`, `subtract (−${b})`),
    div ? L(`durch ${k} teilen`, `divide by ${k}`) : L(`mit ${k} multiplizieren`, `multiply by ${k}`),
  ];
  const choices = shuffle(r, [right, ...shuffle(r, wrong).slice(0, 3)]);
  return {
    question: L('Bei welchem Schritt muss man das Zeichen einer Ungleichung umdrehen?', 'With which step must you reverse the sign of an inequality?'),
    answer: choices.indexOf(right) + 1,
    tol: 0,
    choices,
    solution: L(
      `Nur beim Multiplizieren oder Dividieren mit einer negativen Zahl. Addieren und Subtrahieren verschiebt beide Seiten gleich, die Reihenfolge bleibt.`,
      `Only when multiplying or dividing by a negative number. Adding and subtracting shifts both sides equally, so the order stays.`,
    ),
    tip: L('Probiere jeden Schritt an 1 < 2 aus.', 'Try each step on 1 < 2.'),
    figure: { kind: 'term', text: '1 < 2' },
    photos: [],
  };
}

/** 6: Randpunkt: welches Zeichen gehört zu „höchstens“, „mehr als“ …? */
function wordSignTask(v: number, r: Rnd): Built {
  const limit = int(r, 3, 60);
  const cases: { q: Loc; rel: Rel; photo: ImageKey }[] = [
    { q: L(`In den Aufzug dürfen höchstens ${limit} Personen. x ist die Zahl der Personen.`, `At most ${limit} people may use the lift. x is the number of people.`), rel: 'le', photo: 'aufzug' },
    { q: L(`Für eine Fahrt braucht man mindestens ${limit} Münzen. x ist die Zahl der Münzen.`, `A ride needs at least ${limit} coins. x is the number of coins.`), rel: 'ge', photo: 'muenzen' },
    { q: L(`Der Akku des Handys hält weniger als ${limit} Stunden. x ist die Dauer in Stunden.`, `The phone battery lasts less than ${limit} hours. x is the time in hours.`), rel: 'lt', photo: 'handy' },
    { q: L(`Im Sparschwein sind mehr als ${limit} €. x ist der Betrag in Euro.`, `There is more than €${limit} in the piggy bank. x is the amount in euros.`), rel: 'gt', photo: 'sparschwein' },
  ];
  const item = cases[v % 4]!;
  const choices = RELS.map((q) => L(`x ${REL_SYMBOL[q]} ${limit}`, `x ${REL_SYMBOL[q]} ${limit}`));
  const incl = item.rel === 'le' || item.rel === 'ge';
  return {
    question: L(`${item.q.de} Welche Ungleichung passt?`, `${item.q.en} Which inequality fits?`),
    answer: RELS.indexOf(item.rel) + 1,
    tol: 0,
    choices,
    solution: L(
      `x ${REL_SYMBOL[item.rel]} ${limit}: Die Zahl ${limit} selbst ${incl ? 'ist erlaubt' : 'ist nicht erlaubt'}.`,
      `x ${REL_SYMBOL[item.rel]} ${limit}: the number ${limit} itself ${incl ? 'is allowed' : 'is not allowed'}.`,
    ),
    tip: L('Überlege: Ist genau diese Zahl noch erlaubt?', 'Ask yourself: is exactly this number still allowed?'),
    figure: { kind: 'line', marks: [limit] },
    photos: [item.photo],
  };
}

/** 7: Welches Zeichen steht am Ende (negativer Faktor)? */
function flipTask(v: number): Built {
  const t = core(v, 1);
  const ineq = /Löse (.+)\. Welches/.exec(t.text.de)![1]!;
  return fromCore(t, L('Bringe x nach links, die Zahlen nach rechts. Achte beim Teilen auf das Vorzeichen.', 'Move x to the left and the numbers to the right. When dividing, watch the sign.'), { kind: 'term', text: ineq }, []);
}

/** 8: x auf beiden Seiten lösen. */
function solveTask(v: number, r: Rnd): Built {
  const a = nz(r, -5, 5);
  let c = nz(r, -4, 4);
  if (c === a) c = a > 0 ? a - 7 : a + 7;
  const x0 = int(r, -8, 8);
  const b = int(r, -9, 9);
  const d = (a - c) * x0 + b;
  const rel = RELS[v % 4]!;
  const sol = solve(a, b, c, d, rel);
  const sr = sol.kind === 'bound' ? sol.rel : rel;
  const k = a - c;
  const ineq = ineqText(a, b, rel, c, d);
  return {
    question: L(`Löse ${ineq.de}. Mit welcher Zahl wird x am Ende verglichen?`, `Solve ${ineq.en}. Which number is x compared with at the end?`),
    answer: x0 || 0,
    tol: 0.01,
    choices: null,
    solution: L(
      `${termText(k, 0, 'de')} ${REL_SYMBOL[rel]} ${de(d - b)}; durch ${parDe(k)} teilen: x ${REL_SYMBOL[sr]} ${de(x0)}${k < 0 ? ' (Zeichen umgedreht)' : ''}.`,
      `${termText(k, 0, 'en')} ${REL_SYMBOL[rel]} ${en(d - b)}; divide by ${parEn(k)}: x ${REL_SYMBOL[sr]} ${en(x0)}${k < 0 ? ' (sign reversed)' : ''}.`,
    ),
    tip: L('Erst alle x auf eine Seite, dann die Zahlen auf die andere.', 'First all x terms to one side, then the numbers to the other.'),
    figure: { kind: 'term', text: ineq.de },
    photos: [],
  };
}

/** 9: Sachaufgabe mit ganzzahliger Antwort. */
function wordTask(v: number): Built {
  const t = core(v, 4);
  const photos: ImageKey[] = t.text.de.includes('Aufzug') ? ['aufzug', 'kiste'] : t.text.de.includes('Fahrrad') ? ['fahrrad', 'sparschwein'] : ['handy'];
  return fromCore(t, L('Stelle die Ungleichung auf, löse sie und runde passend zur Frage.', 'Set up the inequality, solve it and round to suit the question.'), { kind: 'none' }, photos);
}

/** 10: sinnvolle Lösungsmenge (nicht negativ, ganze Zahlen). */
function senseTask(v: number, r: Rnd): Built {
  const price = pick(r, [6, 7, 8, 9]);
  const extra = pick(r, [3, 4, 5]);
  const max = int(r, 3, 6);
  const money = price * max + extra + int(r, 1, price - 1);
  const q = (money - extra) / price;
  const list = (n: number) => `{${Array.from({ length: n + 1 }, (_, i) => i).join('; ')}}`;
  const listEn = (n: number) => `{${Array.from({ length: n + 1 }, (_, i) => i).join(', ')}}`;
  const bound = Math.round(q * 100) / 100;
  const exact = Math.abs(bound - q) < 1e-9 ? '' : '≈ ';
  const right = L(list(max), listEn(max));
  const wrong = [
    exact ? L(`alle Zahlen bis ungefähr ${de(bound)}`, `all numbers up to about ${en(bound)}`) : L(`alle Zahlen x ≤ ${de(bound)}`, `all numbers x ≤ ${en(bound)}`),
    L(list(max + 1), listEn(max + 1)),
    L(`alle ganzen Zahlen x ≤ ${max}`, `all integers x ≤ ${max}`),
  ];
  const choices = shuffle(r, [right, ...wrong]);
  return {
    question: L(
      `Du hast ${money} €. Eine Kinokarte kostet ${price} €, Popcorn einmal ${extra} €. Du kaufst Popcorn und x Karten. Welche x sind sinnvolle Lösungen?`,
      `You have €${money}. A cinema ticket costs €${price}, popcorn once €${extra}. You buy popcorn and x tickets. Which x are sensible solutions?`,
    ),
    answer: choices.indexOf(right) + 1,
    tol: 0,
    choices,
    solution: L(
      `${price}x + ${extra} ≤ ${money}, also x ≤ ${money - extra}/${price} ${exact ? '≈' : '='} ${de(bound)}. Karten gibt es nur ganz und nicht negativ: ${list(max)}.`,
      `${price}x + ${extra} ≤ ${money}, so x ≤ ${money - extra}/${price} ${exact ? '≈' : '='} ${en(bound)}. Tickets come only whole and not negative: ${listEn(max)}.`,
    ),
    tip: L('Kann man halbe oder negative Karten kaufen?', 'Can you buy half or negative tickets?'),
    figure: { kind: 'term', text: `${price}x + ${extra} ≤ ${money}` },
    photos: ['kinokarten', 'muenzen'],
  };
}

/** 11: Sonderfälle: alle, keine oder ein Bereich. */
function specialTask(v: number, r: Rnd): Built {
  const a = nz(r, -4, 5);
  const b = int(r, -9, 9);
  const gap = int(r, 1, 7);
  const which = v % 3; // 0 alle, 1 keine, 2 Bereich
  const rel = pick(r, RELS);
  const less = rel === 'lt' || rel === 'le';
  let c = a;
  let d = b;
  if (which === 0) d = less ? b + gap : b - gap;
  else if (which === 1) d = less ? b - gap : b + gap;
  else {
    c = a + pick(r, [-2, -1, 1, 2]);
    d = b + gap;
  }
  const sol = solve(a, b, c, d, rel);
  const choices = [
    L('alle Zahlen', 'all numbers'),
    L('keine Zahl', 'no number'),
    L('nur ein Teil der Zahlen', 'only some of the numbers'),
    L('genau eine Zahl', 'exactly one number'),
  ];
  const ineq = ineqText(a, b, rel, c, d);
  const answer = sol.kind === 'all' ? 1 : sol.kind === 'none' ? 2 : 3;
  const rest = ineqText(0, b, rel, 0, d);
  const bound = sol.kind === 'bound' ? sol : null;
  return {
    question: L(`Welche Zahlen erfüllen ${ineq.de}?`, `Which numbers satisfy ${ineq.en}?`),
    answer,
    tol: 0,
    choices,
    solution: bound
      ? L(
          `Es bleibt ein x übrig: x ${REL_SYMBOL[bound.rel]} ${de(bound.x)}. Das ist ein Teil der Zahlen, und zwar unendlich viele.`,
          `An x remains: x ${REL_SYMBOL[bound.rel]} ${en(bound.x)}. That is some of the numbers, infinitely many.`,
        )
      : L(
          `Die x fallen weg: ${rest.de} ist ${answer === 1 ? 'immer wahr' : 'nie wahr'}.`,
          `The x terms cancel: ${rest.en} is ${answer === 1 ? 'always true' : 'never true'}.`,
        ),
    tip: L('Subtrahiere auf beiden Seiten den x-Term der rechten Seite.', 'Subtract the x term of the right side from both sides.'),
    figure: { kind: 'term', text: ineq.de },
    photos: [],
  };
}

/** 12: Punkt und Halbebene. */
function planeTask(v: number, r: Rnd): Built {
  const m = pick(r, [-2, -1, 1, 2, 3]);
  const n = int(r, -3, 3);
  const px = int(r, -2, 2);
  const onLine = v % 4 === 0;
  const py = Math.max(-6, Math.min(6, m * px + n + (onLine ? 0 : nz(r, -3, 3))));
  const rel = pick(r, RELS);
  const ok = inHalfPlane(m, n, rel, px, py);
  const right = m * px + n;
  const eq = L(`y ${REL_SYMBOL[rel]} ${termText(m, n, 'de')}`, `y ${REL_SYMBOL[rel]} ${termText(m, n, 'en')}`);
  return {
    question: L(`Gehört der Punkt (${de(px)} | ${de(py)}) zur Lösungsmenge von ${eq.de}?`, `Does the point (${en(px)} | ${en(py)}) belong to the solution set of ${eq.en}?`),
    answer: ok ? 1 : 2,
    tol: 0,
    choices: [L('ja', 'yes'), L('nein', 'no')],
    solution: L(
      `Einsetzen: ${de(py)} ${REL_SYMBOL[rel]} ${de(right)} ist ${ok ? 'wahr' : 'falsch'}.${py === right ? ' Der Punkt liegt auf der Geraden.' : ''}`,
      `Substitute: ${en(py)} ${REL_SYMBOL[rel]} ${en(right)} is ${ok ? 'true' : 'false'}.${py === right ? ' The point lies on the line.' : ''}`,
    ),
    tip: L('Setze x und y ein und prüfe die Aussage.', 'Substitute x and y and check the statement.'),
    figure: { kind: 'halfplane', m, n, px, py },
    photos: [],
  };
}

const BUILDERS: ((v: number, r: Rnd) => Built)[] = [testTask, lineTask, edgeTask, countTask, whichTask, wordSignTask, flipTask, solveTask, wordTask, senseTask, specialTask, planeTask];

export function makeQuiz(nr: number): QuizTask {
  const n = Math.max(1, Math.min(MAX_TASK, Math.round(nr) || 1));
  const type = (n - 1) % TASK_TYPES;
  const v = Math.floor((n - 1) / TASK_TYPES);
  return { type, level: type < BASIC_TYPES ? 'basic' : 'adv', ...BUILDERS[type]!(v, seededRandom(n * 7919 + 5)) };
}

