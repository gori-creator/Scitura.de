/**
 * Aufgaben der Ansicht „Üben“: 12 Arten in zwei Niveaus. Nummer und Art hängen
 * fest zusammen (Nr. 1 → Art 1, Nr. 13 wieder Art 1 mit anderen Zahlen). Jede
 * Lösung wird mit `model.ts` aus den Zahlen der Aufgabe berechnet.
 */
import { seededRandom } from '../../../sim-core';
import { isFeasible, solve, solveInteger, value, vertices, type Constraint, type Pt } from './model';
import { T, type Txt } from './stories';
import type { ImageKey } from './tiles';

export type Level = 'basic' | 'adv';
export type Verdict = 'ok' | 'no' | 'invalid';

export interface Figure {
  cons: Constraint[];
  /** nur eine Halbebene färben (Art „Welche Ungleichung?“) */
  shade?: boolean;
  mark?: Pt[];
  xmax: number;
  ymax: number;
  /** schon in der Frage zeigen (sonst erst mit der Lösung) */
  inQuestion?: boolean;
}

export interface Task {
  type: number;
  level: Level;
  question: Txt;
  /** Zahlenfeld: Sollwert; Auswahlaufgabe: Nummer der Antwort ab 1 */
  answer: number;
  tolerance: number;
  unit: string;
  options?: Txt[];
  solution: Txt;
  /** Vorgehen (verrät die Lösung nicht) */
  tip: Txt;
  tiles: readonly ImageKey[];
  figure?: Figure;
}

export const MAX_TASK = 999;
export const TASK_TYPES = 12;
export const BASIC_TYPES: readonly number[] = [0, 1, 2, 3, 4, 5];

/** Zahl ohne unnötige Nullen, mit echtem Minus. */
export const num = (x: number, lang: 'de' | 'en'): string => {
  let s = (Math.round(x * 100) / 100).toString();
  if (lang === 'de') s = s.replace('.', ',');
  return s.replace('-', '−');
};

const lin = (a: number, b: number): string => {
  const part = (k: number, name: string) => `${k < 0 ? '−' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}${name}`;
  if (!a) return part(b, 'y');
  if (!b) return part(a, 'x');
  return `${part(a, 'x')} ${b < 0 ? '−' : '+'} ${part(Math.abs(b), 'y')}`;
};
const ineq = (k: Constraint): string => `${lin(k.a, k.b)} ${k.ge ? '≥' : '≤'} ${k.c}`;
const pt = (p: Pt, lang: 'de' | 'en') => `(${num(p[0], lang)} | ${num(p[1], lang)})`;

type Rnd = () => number;
const int = (r: Rnd, lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;

function shuffle<X>(r: Rnd, list: X[]): X[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [list[i], list[j]] = [list[j]!, list[i]!];
  }
  return list;
}
/** Antworten mischen; die richtige steht danach an Stelle `answer` (ab 1). */
function choose(r: Rnd, right: Txt, wrong: readonly Txt[]) {
  const all = shuffle(r, [right, ...wrong]);
  return { options: all, answer: all.indexOf(right) + 1, tolerance: 0, unit: '' };
}
const numeric = (x: number, unit = '') => ({ answer: Math.round(x * 100) / 100, tolerance: 0.051, unit });

/** Zwei Bedingungen mit ganzzahligen Ecken; (vx | vy) ist ihr Schnittpunkt. */
function system(r: Rnd): { cons: Constraint[]; vx: number; vy: number } {
  for (;;) {
    const a = pick(r, [2, 3]);
    const b = pick(r, [2, 3]);
    const vx = int(r, 2, 6);
    const vy = int(r, 2, 6);
    const c1 = a * vx + vy;
    const c2 = vx + b * vy;
    if (c1 % a === 0 && c2 % b === 0) return { cons: [{ a, b: 1, c: c1 }, { a: 1, b, c: c2 }], vx, vy };
  }
}
const extent = (cons: readonly Constraint[], extra = 1) => {
  const vs = vertices(cons).map((v) => v.pt);
  return { xmax: Math.ceil(Math.max(4, ...vs.map((v) => v[0])) + extra), ymax: Math.ceil(Math.max(4, ...vs.map((v) => v[1])) + extra) };
};

/** Zielfunktion, die an genau einer Ecke am größten ist. */
function goalFor(r: Rnd, cons: readonly Constraint[]): { p: number; q: number; best: Pt; z: number } {
  for (;;) {
    const p = int(r, 2, 9);
    const q = int(r, 2, 9);
    const s = solve(cons, p, q, 'max');
    if (s.status === 'point') return { p, q, best: s.best[0]!, z: s.value! };
  }
}

const cond = (cons: readonly Constraint[]) => `${cons.map(ineq).join(', ')}, x ≥ 0, y ≥ 0`;

type Builder = (r: Rnd) => Omit<Task, 'type' | 'level' | 'tip'>;

/* ---------------- Grundniveau ---------------- */

interface Thing {
  x: Txt;
  y: Txt;
  need: Txt;
  unit: Txt;
  tiles: readonly ImageKey[];
}
const THINGS: readonly Thing[] = [
  { x: T('einen Tisch', 'a table'), y: T('einen Stuhl', 'a chair'), need: T('Bretter', 'boards'), unit: T('x Tische und y Stühle', 'x tables and y chairs'), tiles: ['tisch', 'stuhl'] },
  { x: T('einen Kuchen', 'a cake'), y: T('ein Brot', 'a loaf'), need: T('kg Mehl', 'kg of flour'), unit: T('x Kuchen und y Brote', 'x cakes and y loaves'), tiles: ['kuchen', 'brot'] },
  { x: T('eine Kiste Saft', 'a crate of juice'), y: T('eine Kiste Wasser', 'a crate of water'), need: T('Plätze im Regal', 'places on the shelf'), unit: T('x Kisten Saft und y Kisten Wasser', 'x crates of juice and y crates of water'), tiles: ['kiste'] },
  { x: T('ein Muffinblech', 'a tray of muffins'), y: T('eine Kanne Limonade', 'a jug of lemonade'), need: T('Euro Zutaten', 'euros of ingredients'), unit: T('x Bleche und y Kannen', 'x trays and y jugs'), tiles: ['muffins', 'limokrug'] },
];

const translate: Builder = (r) => {
  const th = pick(r, THINGS);
  const a = int(r, 1, 3);
  let b = int(r, 2, 5);
  if (b === a) b++;
  const c = int(r, 12, 36);
  const least = r() < 0.4;
  const k: Constraint = { a, b, c, ge: least };
  const word = least ? T('mindestens', 'at least') : T('höchstens', 'at most');
  const right = T(ineq(k), ineq(k));
  const wrong = [
    { ...k, a: b, b: a },
    { ...k, ge: !least },
    { a: 1, b: 1, c, ge: least },
  ].map((w) => T(ineq(w), ineq(w)));
  return {
    question: T(
      `Es werden ${th.unit.de} geplant. Für ${th.x.de} braucht man ${a} ${th.need.de}, für ${th.y.de} ${b}. Zusammen sollen es ${word.de} ${c} ${th.need.de} sein. Welche Ungleichung passt?`,
      `The plan is for ${th.unit.en}. You need ${a} ${th.need.en} for ${th.x.en} and ${b} for ${th.y.en}. Together there should be ${word.en} ${c} ${th.need.en}. Which inequality fits?`,
    ),
    ...choose(r, right, wrong),
    solution: T(
      `x mal ${a} plus y mal ${b}, und „${word.de}“ heißt ${least ? '≥' : '≤'}: ${ineq(k)}.`,
      `x times ${a} plus y times ${b}, and “${word.en}” means ${least ? '≥' : '≤'}: ${ineq(k)}.`,
    ),
    tiles: th.tiles,
  };
};

const feasiblePoint: Builder = (r) => {
  const { cons } = system(r);
  const good: Pt[] = [];
  const bad: Pt[] = [];
  const max = 9;
  for (let x = 0; x <= max; x++) for (let y = 0; y <= max; y++) (isFeasible(cons, [x, y]) ? good : bad).push([x, y]);
  const right = pick(r, good.filter((p) => p[0] > 0 && p[1] > 0));
  const wrong = shuffle(r, bad.filter((p) => cons.some((k) => k.a * p[0] + k.b * p[1] <= k.c + 4))).slice(0, 3);
  return {
    question: T(`Die Bedingungen lauten ${cond(cons)}. Welcher Punkt erfüllt alle?`, `The constraints are ${cond(cons)}. Which point satisfies all of them?`),
    ...choose(r, T(pt(right, 'de'), pt(right, 'en')), wrong.map((p) => T(pt(p, 'de'), pt(p, 'en')))),
    solution: T(
      `Einsetzen: ${cons.map((k) => `${k.a} · ${right[0]} + ${k.b} · ${right[1]} = ${k.a * right[0] + k.b * right[1]} ≤ ${k.c}`).join(' und ')}. Bei ${pt(right, 'de')} stimmt alles.`,
      `Substitute: ${cons.map((k) => `${k.a} · ${right[0]} + ${k.b} · ${right[1]} = ${k.a * right[0] + k.b * right[1]} ≤ ${k.c}`).join(' and ')}. ${pt(right, 'en')} satisfies all.`,
    ),
    tiles: [],
    figure: { cons, mark: [right], ...extent(cons) },
  };
};

const objectiveValue: Builder = (r) => {
  const th = pick(r, THINGS);
  const p = int(r, 3, 12);
  const q = int(r, 3, 12);
  const x = int(r, 2, 9);
  const y = int(r, 2, 9);
  const z = p * x + q * y;
  return {
    question: T(
      `Für ${th.x.de} gibt es ${p} € Gewinn, für ${th.y.de} ${q} €. Wie groß ist der Gewinn z für den Punkt (${x} | ${y}), also ${th.unit.de.replace('x ', `${x} `).replace('y ', `${y} `)}?`,
      `The profit is ${p} € for ${th.x.en} and ${q} € for ${th.y.en}. What is the profit z at the point (${x} | ${y}), that is ${th.unit.en.replace('x ', `${x} `).replace('y ', `${y} `)}?`,
    ),
    ...numeric(z, '€'),
    solution: T(`z = ${p} · ${x} + ${q} · ${y} = ${z} €.`, `z = ${p} · ${x} + ${q} · ${y} = ${z} €.`),
    tiles: th.tiles,
  };
};

const intersection: Builder = (r) => {
  const { cons, vx, vy } = system(r);
  const [k, m] = cons as [Constraint, Constraint];
  const askY = r() < 0.5;
  const want = askY ? vy : vx;
  const axis = askY ? 'y' : 'x';
  return {
    question: T(
      `Die Geraden ${lin(k.a, k.b)} = ${k.c} und ${lin(m.a, m.b)} = ${m.c} schneiden sich in einer Ecke des Planungsgebiets. Wie groß ist die ${axis}-Koordinate dieses Schnittpunkts?`,
      `The lines ${lin(k.a, k.b)} = ${k.c} and ${lin(m.a, m.b)} = ${m.c} cross at a vertex of the region. What is the ${axis}-coordinate of this intersection?`,
    ),
    ...numeric(want),
    solution: T(
      `Aus der ersten Gleichung folgt y = ${k.c} − ${k.a}x. Einsetzen in die zweite ergibt x = ${vx}, dann y = ${vy}. Die ${axis}-Koordinate ist ${want}.`,
      `The first equation gives y = ${k.c} − ${k.a}x. Substituting into the second gives x = ${vx}, then y = ${vy}. The ${axis}-coordinate is ${want}.`,
    ),
    tiles: [],
    figure: { cons, mark: [[vx, vy]], ...extent(cons) },
  };
};

const bestVertex: Builder = (r) => {
  const { cons } = system(r);
  const { p, q, best, z } = goalFor(r, cons);
  const vs = vertices(cons).map((v) => v.pt);
  const others = vs.filter((v) => Math.hypot(v[0] - best[0], v[1] - best[1]) > 1e-6);
  const list = vs.map((v) => `${p} · ${v[0]} + ${q} · ${v[1]} = ${value(p, q, v)}`).join('; ');
  return {
    question: T(`Das Vieleck hat die Ecken ${shuffle(r, [...vs]).map((v) => pt(v, 'de')).join(', ')}. In welcher ist z = ${lin(p, q)} am größten?`, `The polygon has the vertices ${shuffle(r, [...vs]).map((v) => pt(v, 'en')).join(', ')}. At which is z = ${lin(p, q)} largest?`),
    ...choose(r, T(pt(best, 'de'), pt(best, 'en')), others.map((v) => T(pt(v, 'de'), pt(v, 'en')))),
    solution: T(`Alle Ecken einsetzen: ${list}. Am größten ist z = ${z} in ${pt(best, 'de')}.`, `Put in all vertices: ${list}. The largest value is z = ${z} at ${pt(best, 'en')}.`),
    tiles: [],
    figure: { cons, inQuestion: true, mark: [best], ...extent(cons) },
  };
};

const halfPlane: Builder = (r) => {
  const a = int(r, 1, 3);
  let b = int(r, 1, 3);
  if (a === b) b = a === 3 ? 1 : a + 1;
  const c = a * b * int(r, 2, 3);
  const ge = r() < 0.5;
  const k: Constraint = { a, b, c, ge };
  const right = T(ineq(k), ineq(k));
  const wrong = [
    { ...k, ge: !ge },
    { ...k, a: b, b: a },
    { ...k, a: b, b: a, ge: !ge },
  ].map((w) => T(ineq(w), ineq(w)));
  const side = ge ? T('weg vom Ursprung', 'away from the origin') : T('zum Ursprung hin', 'towards the origin');
  return {
    question: T('Die gefärbte Fläche (nur x ≥ 0 und y ≥ 0) gehört zu welcher Ungleichung?', 'Which inequality belongs to the shaded area (only x ≥ 0 and y ≥ 0)?'),
    ...choose(r, right, wrong),
    solution: T(
      `Die Gerade geht durch (${c / a} | 0) und (0 | ${c / b}). Die Fläche liegt ${side.de}, also ${ineq(k)}.`,
      `The line passes through (${c / a} | 0) and (0 | ${c / b}). The area lies ${side.en}, so ${ineq(k)}.`,
    ),
    tiles: [],
    figure: { cons: [k], shade: true, inQuestion: true, xmax: Math.ceil(Math.max(c / a, c / b)) + 2, ymax: Math.ceil(Math.max(c / a, c / b)) + 2 },
  };
};

/* ---------------- erhöhtes Niveau ---------------- */

const maximum: Builder = (r) => {
  const { cons } = system(r);
  const { p, q, best, z } = goalFor(r, cons);
  return {
    question: T(`Gegeben: ${cond(cons)}. Wie groß ist das Maximum von z = ${lin(p, q)}?`, `Given: ${cond(cons)}. What is the maximum of z = ${lin(p, q)}?`),
    ...numeric(z),
    solution: T(`Die beste Ecke ist ${pt(best, 'de')}: z = ${p} · ${num(best[0], 'de')} + ${q} · ${num(best[1], 'de')} = ${num(z, 'de')}.`, `The best vertex is ${pt(best, 'en')}: z = ${p} · ${num(best[0], 'en')} + ${q} · ${num(best[1], 'en')} = ${num(z, 'en')}.`),
    tiles: [],
    figure: { cons, inQuestion: true, mark: [best], ...extent(cons) },
  };
};

const cheapMix: Builder = (r) => {
  for (;;) {
    const s = int(r, 5, 8);
    const d = int(r, 1, 3);
    const e = int(r, 1, 3);
    if (d + e >= s) continue;
    const cons: Constraint[] = [
      { a: 1, b: 1, c: s, ge: true },
      { a: 2, b: 1, c: s + d, ge: true },
      { a: 1, b: 3, c: s + 2 * e, ge: true },
    ];
    const p = int(r, 2, 6);
    const q = int(r, 2, 6);
    const sol = solve(cons, p, q, 'min');
    if (sol.status !== 'point') continue;
    const best = sol.best[0]!;
    return {
      question: T(
        `Eine erfundene Mischung besteht aus x kg Sorte A (${p} € je kg) und y kg Sorte B (${q} € je kg). Es muss gelten: ${cond(cons)}. Wie viel kostet die billigste Mischung?`,
        `A made-up mix has x kg of type A (${p} € per kg) and y kg of type B (${q} € per kg). It must hold: ${cond(cons)}. What does the cheapest mix cost?`,
      ),
      ...numeric(sol.value!, '€'),
      solution: T(
        `Das Minimum liegt in ${pt(best, 'de')}: z = ${p} · ${num(best[0], 'de')} + ${q} · ${num(best[1], 'de')} = ${num(sol.value!, 'de')} €.`,
        `The minimum is at ${pt(best, 'en')}: z = ${p} · ${num(best[0], 'en')} + ${q} · ${num(best[1], 'en')} = ${num(sol.value!, 'en')} €.`,
      ),
      tiles: ['futtersack', 'waage'],
      figure: { cons, inQuestion: true, mark: [best], ...extent(cons, 2) },
    };
  }
};

const integerBest: Builder = (r) => {
  for (;;) {
    const cons: Constraint[] = [
      { a: int(r, 2, 4), b: 1, c: int(r, 11, 26) },
      { a: int(r, 1, 4), b: int(r, 2, 3), c: int(r, 14, 36) },
    ];
    const p = int(r, 3, 9);
    const q = int(r, 3, 9);
    const sol = solve(cons, p, q, 'max');
    if (sol.status !== 'point') continue;
    const best = sol.best[0]!;
    if (Number.isInteger(best[0]) && Number.isInteger(best[1])) continue;
    const whole = solveInteger(cons, p, q, 'max');
    const down: Pt = [Math.floor(best[0]), Math.floor(best[1])];
    if (whole.value! <= value(p, q, down) || whole.best.length > 1) continue;
    const w = whole.best[0]!;
    return {
      question: T(
        `Gegeben: ${cond(cons)}. Nur ganze Zahlen sind erlaubt (Stückzahlen). Wie groß ist der größte Wert von z = ${lin(p, q)}?`,
        `Given: ${cond(cons)}. Only whole numbers are allowed (numbers of items). What is the largest value of z = ${lin(p, q)}?`,
      ),
      ...numeric(whole.value!),
      solution: T(
        `Die beste Ecke (${num(Math.round(best[0] * 100) / 100, 'de')} | ${num(Math.round(best[1] * 100) / 100, 'de')}) ist nicht ganzzahlig. Abrunden gibt ${value(p, q, down)}, aber ${pt(w, 'de')} gibt ${whole.value}.`,
        `The best vertex (${num(Math.round(best[0] * 100) / 100, 'en')} | ${num(Math.round(best[1] * 100) / 100, 'en')}) is not whole. Rounding down gives ${value(p, q, down)}, but ${pt(w, 'en')} gives ${whole.value}.`,
      ),
      tiles: ['eierkarton'],
      figure: { cons, inQuestion: true, mark: [w], ...extent(cons) },
    };
  }
};

export const CASE_ANSWERS: readonly Txt[] = [
  T('genau eine optimale Ecke', 'exactly one optimal vertex'),
  T('eine ganze Kante ist optimal', 'a whole edge is optimal'),
  T('kein Maximum: z wird beliebig groß', 'no maximum: z grows without bound'),
  T('keine zulässigen Punkte', 'no feasible points'),
];

const specialCase: Builder = (r) => {
  const which = int(r, 0, 3);
  const s = int(r, 3, 8);
  let cons: Constraint[];
  let p: number;
  let q: number;
  let why: Txt;
  if (which === 0) {
    const sys = system(r);
    cons = sys.cons;
    const g = goalFor(r, cons);
    p = g.p;
    q = g.q;
    why = T(`Nur die Ecke ${pt(g.best, 'de')} bringt den größten Wert.`, `Only the vertex ${pt(g.best, 'en')} gives the largest value.`);
  } else if (which === 1) {
    const m = int(r, 2, 4);
    cons = [
      { a: m, b: 1, c: m * s },
      { a: 1, b: 2, c: 2 * s },
    ];
    const f = int(r, 2, 4);
    p = m * f;
    q = f;
    why = T('Die Zielgerade ist parallel zur Randgeraden der ersten Bedingung.', 'The objective line is parallel to the boundary of the first constraint.');
  } else if (which === 2) {
    cons = [
      { a: 1, b: 1, c: s, ge: true },
      { a: -1, b: 1, c: int(r, 1, 4) },
    ];
    p = int(r, 2, 6);
    q = int(r, 2, 6);
    why = T('Das Gebiet ist nach rechts offen: x kann beliebig groß werden.', 'The region is open to the right: x can become as large as you like.');
  } else {
    cons = [
      { a: 1, b: 1, c: s },
      { a: 1, b: 1, c: s + int(r, 2, 5), ge: true },
    ];
    p = int(r, 2, 6);
    q = int(r, 2, 6);
    why = T('Die beiden Bedingungen widersprechen sich.', 'The two constraints contradict each other.');
  }
  const all = [...CASE_ANSWERS];
  return {
    question: T(`Gegeben: ${cond(cons)}. Was passiert beim Maximieren von z = ${lin(p, q)}?`, `Given: ${cond(cons)}. What happens when z = ${lin(p, q)} is maximised?`),
    options: all,
    answer: which + 1,
    tolerance: 0,
    unit: '',
    solution: T(`${why.de} Also: ${CASE_ANSWERS[which]!.de}.`, `${why.en} So: ${CASE_ANSWERS[which]!.en}.`),
    tiles: [],
    figure: { cons, xmax: 2 * s + 4, ymax: 2 * s + 4 },
  };
};

const redundant: Builder = (r) => {
  const { cons, vx, vy } = system(r);
  const [k, m] = cons as [Constraint, Constraint];
  const top = Math.max(vx + vy, k.c / k.a, m.c / m.b);
  const extra: Constraint = { a: 1, b: 1, c: Math.ceil(top) + int(r, 1, 3) };
  const all = [k, m, extra];
  const right = T(ineq(extra), ineq(extra));
  return {
    question: T(`Gegeben sind ${all.map(ineq).join(', ')} sowie x ≥ 0 und y ≥ 0. Eine dieser drei Bedingungen ist überflüssig. Welche?`, `Given are ${all.map(ineq).join(', ')} and x ≥ 0, y ≥ 0. One of these three constraints is redundant. Which?`),
    ...choose(r, right, [k, m].map((w) => T(ineq(w), ineq(w)))),
    solution: T(
      `In allen Punkten der ersten beiden Bedingungen ist x + y höchstens ${num(Math.round(top * 100) / 100, 'de')}. Deshalb ändert ${ineq(extra)} nichts.`,
      `At all points of the first two constraints x + y is at most ${num(Math.round(top * 100) / 100, 'en')}. So ${ineq(extra)} changes nothing.`,
    ),
    tiles: [],
    figure: { cons: all, ...extent(all) },
  };
};

const moreResource: Builder = (r) => {
  for (;;) {
    const { cons } = system(r);
    const g = goalFor(r, cons);
    const [k, m] = cons as [Constraint, Constraint];
    const delta = int(r, 1, 3);
    const which = int(r, 0, 1);
    const next = which === 0 ? [{ ...k, c: k.c + delta }, m] : [k, { ...m, c: m.c + delta }];
    const after = solve(next, g.p, g.q, 'max');
    const diff = after.value! - g.z;
    if (diff < 0.5 || Math.abs(diff * 10 - Math.round(diff * 10)) > 1e-6) continue;
    const old = which === 0 ? k : m;
    return {
      question: T(
        `Gegeben: ${cond(cons)}, Gewinn z = ${lin(g.p, g.q)} in €. Nun ist bei ${lin(old.a, old.b)} ≤ ${old.c} die rechte Seite ${old.c + delta} statt ${old.c}. Um wie viel Euro steigt der größte Gewinn?`,
        `Given: ${cond(cons)}, profit z = ${lin(g.p, g.q)} in €. Now ${lin(old.a, old.b)} ≤ ${old.c} has the right side ${old.c + delta} instead of ${old.c}. By how many euros does the maximum profit rise?`,
      ),
      ...numeric(diff, '€'),
      solution: T(
        `Vorher ${num(g.z, 'de')} € in ${pt(g.best, 'de')}, nachher ${num(after.value!, 'de')} € in ${pt(after.best[0]!.map((v) => Math.round(v * 100) / 100) as unknown as Pt, 'de')}. Der Gewinn steigt um ${num(diff, 'de')} €.`,
        `Before ${num(g.z, 'en')} € at ${pt(g.best, 'en')}, afterwards ${num(after.value!, 'en')} € at ${pt(after.best[0]!.map((v) => Math.round(v * 100) / 100) as unknown as Pt, 'en')}. The profit rises by ${num(diff, 'en')} €.`,
      ),
      tiles: ['muenzen', 'sparschwein'],
      figure: { cons: next, mark: [after.best[0]!], ...extent(next) },
    };
  }
};

export const BUILDERS: readonly Builder[] = [translate, feasiblePoint, objectiveValue, intersection, bestVertex, halfPlane, maximum, cheapMix, integerBest, specialCase, redundant, moreResource];

/** Vorgehen je Art. */
export const TIPS: readonly Txt[] = [
  T('Erst klären: Was zählen x und y? Dann: „höchstens“ heißt ≤, „mindestens“ heißt ≥.', 'First decide what x and y count. Then: “at most” means ≤, “at least” means ≥.'),
  T('Jeden Punkt in alle Ungleichungen einsetzen. Eine verletzte Bedingung genügt zum Ausschließen.', 'Put each point into all inequalities. One violated constraint is enough to rule it out.'),
  T('x und y in die Zielfunktion z einsetzen und ausrechnen.', 'Put x and y into the objective function z and calculate.'),
  T('Ein Gleichungssystem: eine Gleichung nach y umstellen und in die andere einsetzen.', 'A system of equations: solve one equation for y and put it into the other.'),
  T('In jede Ecke z ausrechnen und die Werte vergleichen.', 'Calculate z at every vertex and compare the values.'),
  T('Achsenschnittpunkte ablesen und den Ursprung als Probepunkt einsetzen.', 'Read off where the line meets the axes and test the origin.'),
  T('Gebiet skizzieren, alle Ecken berechnen und in z einsetzen.', 'Sketch the region, calculate all vertices and put them into z.'),
  T('Gebiet skizzieren. Beim Minimieren liegt die Zielgerade so nah am Ursprung wie möglich.', 'Sketch the region. When minimising, the objective line is as close to the origin as possible.'),
  T('Erst die beste Ecke suchen. Dann mehrere ganze Paare in der Nähe und entlang der Kanten prüfen.', 'Find the best vertex first. Then check several whole pairs nearby and along the edges.'),
  T('Gebiet skizzieren: Ist es leer? Ist es offen? Ist die Zielgerade parallel zu einer Kante?', 'Sketch the region: is it empty? Is it open? Is the objective line parallel to an edge?'),
  T('Welche Randgerade berührt das Gebiet nirgends? Skizziere die Geraden.', 'Which boundary line never touches the region? Sketch the lines.'),
  T('Größten Gewinn vorher und nachher berechnen und die Differenz bilden.', 'Calculate the maximum profit before and after and take the difference.'),
];

export function makeTask(n: number): Task {
  const k = Math.max(1, Math.min(MAX_TASK, Math.round(Number.isFinite(n) ? n : 1)));
  const type = (k - 1) % TASK_TYPES;
  const rnd = seededRandom(k * 733 + 19);
  rnd();
  return { type, level: BASIC_TYPES.includes(type) ? 'basic' : 'adv', tip: TIPS[type]!, ...BUILDERS[type]!(rnd) };
}

/** Zahl aus der Eingabe (Komma oder Punkt, echtes Minus, Einheit erlaubt). */
export function parseNumber(s: string): number | null {
  const t = s
    .trim()
    .replace(/\s*€$/, '')
    .replace('−', '-')
    .replace(',', '.')
    .trim();
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}

export function checkTask(task: Task, input: string): Verdict {
  const x = parseNumber(input);
  if (x === null) return 'invalid';
  if (task.options) return Number.isInteger(x) && x >= 1 && x <= task.options.length ? (x === task.answer ? 'ok' : 'no') : 'invalid';
  return Math.abs(x - task.answer) <= task.tolerance ? 'ok' : 'no';
}

