/**
 * Aufgaben der Stufen 1 (leicht) und 2 (schwerer) in „Üben“. Aufgabennummer und
 * Art hängen fest zusammen; jede Lösung folgt aus den Zahlen der Aufgabe.
 * Stufe 0 (frühere Reihe) bleibt `fractionTask` in `model.ts`.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { FAIR_CASES, isQuarter } from './fair';
import { fractionTask, gcd, parseFraction, parseMixed, reduce, selectedCount } from './model';

export interface Txt {
  de: string;
  en: string;
}

export const TASK_TYPES = ['read', 'color', 'part', 'whole', 'share', 'toMixed', 'toImproper', 'equal', 'line', 'time', 'error', 'missing', 'word'] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export type Picture =
  | { k: 'pieces'; shape: 'pizza' | 'strip' | 'choco'; n: number; filled: number }
  | { k: 'cups'; n: number; filled: number }
  | { k: 'color'; shape: 'pizza' | 'strip'; n: number }
  /** Streifen in n Teilen, z markiert; Beschriftung oben (Ganzes) und unten (Gesuchtes) */
  | { k: 'strip'; n: number; z: number; top: Txt; bottom: Txt }
  | { k: 'share'; m: number; kids: number }
  | { k: 'wholes'; wholes: number; n: number; rest: number }
  | { k: 'line'; n: number; pos: number; wholes: number }
  | { k: 'clock'; z: number; n: number }
  | { k: 'fair'; nr: number };

export interface Task {
  type: TaskType | 'classicRead' | 'classicColor';
  input: 'frac' | 'mixed' | 'number' | 'choice' | 'color';
  question: Txt;
  /** Zahl: Sollwert bzw. Nummer der Antwort ab 1; Brüche: Zähler/Nenner */
  answer: number;
  frac?: { z: number; n: number };
  options?: Txt[];
  solution: Txt[];
  hint: Txt;
  picture: Picture;
  unit?: Txt;
}

const T = (de: string, en: string = de): Txt => ({ de, en });
type Rnd = () => number;
const int = (r: Rnd, a: number, b: number): number => a + Math.floor(r() * (b - a + 1));
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
/** gekürzter echter Bruch mit Nenner aus der Liste */
function proper(r: Rnd, ns: readonly number[]): { z: number; n: number } {
  const n = pick(r, ns);
  let z = int(r, 1, n - 1);
  while (gcd(z, n) > 1) z = int(r, 1, n - 1);
  return { z, n };
}

function choice(r: Rnd, right: Txt, wrong: Txt[]): { options: Txt[]; answer: number } {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { options: all, answer: all.indexOf(right) + 1 };
}

const fracTask = (z: number, n: number) => ({ input: 'frac' as const, answer: z / n, frac: { z, n } });
const PIZZA_STRIP = ['pizza', 'strip'] as const;

type Built = Omit<Task, 'type'>;
const builders: Record<TaskType, (r: Rnd, hard: boolean) => Built> = {
  read: (r, hard) => {
    const n = hard ? int(r, 7, 12) : int(r, 2, 6);
    const z = int(r, 1, n - 1);
    return {
      ...fracTask(z, n),
      question: T('Welcher Bruch ist gefärbt?', 'Which fraction is coloured?'),
      solution: [T(`Es sind ${n} gleich große Teile.`, `There are ${n} equal parts.`), T(`${z} sind gefärbt: ${z}/${n}`, `${z} are coloured: ${z}/${n}`)],
      hint: T('Unten steht: alle Teile. Oben steht: die gefärbten.', 'Below: all parts. Above: the coloured ones.'),
      picture: { k: 'pieces', shape: pick(r, PIZZA_STRIP), n, filled: z },
    };
  },
  color: (r, hard) => {
    const t = proper(r, hard ? [2, 3, 4, 5, 6] : [2, 3, 4, 5, 6, 8]);
    const m = hard ? int(r, 2, Math.floor(12 / t.n)) : 1;
    const pieces = t.n * m;
    return {
      input: 'color',
      answer: t.z * m,
      frac: t,
      question: T(`Färbe ${t.z}/${t.n}. Tippe auf die Teile.`, `Colour ${t.z}/${t.n}. Tap the parts.`),
      solution: [T(`${pieces} Teile : ${t.n} = ${m} für 1/${t.n}`, `${pieces} parts ÷ ${t.n} = ${m} for 1/${t.n}`), T(`Färbe ${t.z} · ${m} = ${t.z * m} Teile.`, `Colour ${t.z} × ${m} = ${t.z * m} parts.`)],
      hint: T(`Teile die ${pieces} Teile in ${t.n} gleiche Gruppen.`, `Split the ${pieces} parts into ${t.n} equal groups.`),
      picture: { k: 'color', shape: pick(r, PIZZA_STRIP), n: pieces },
    };
  },
  part: (r, hard) => {
    const q = hard
      ? pick(r, [
          { w: 60, de: 'Minuten', en: 'minutes', ns: [3, 4, 5, 6, 10, 12] },
          { w: 200, de: 'g', en: 'g', ns: [4, 5, 8, 10] },
          { w: 2000, de: 'm', en: 'm', ns: [4, 5, 8, 10] },
          { w: 80, de: '€', en: '€', ns: [4, 5, 8, 10] },
        ])
      : pick(r, [
          { w: 12, de: 'Eiern', en: 'eggs', ns: [2, 3, 4, 6] },
          { w: 24, de: 'Kindern', en: 'children', ns: [2, 3, 4, 6, 8] },
          { w: 20, de: 'Murmeln', en: 'marbles', ns: [2, 4, 5] },
        ]);
    const t = proper(r, q.ns);
    const one = q.w / t.n;
    return {
      input: 'number',
      answer: one * t.z,
      unit: T(q.de === 'Eiern' ? 'Eier' : q.de === 'Kindern' ? 'Kinder' : q.de, q.en),
      question: T(`Wie viel sind ${t.z}/${t.n} von ${q.w} ${q.de}?`, `What is ${t.z}/${t.n} of ${q.w} ${q.en}?`),
      solution: [T(`${q.w} : ${t.n} = ${one}`, `${q.w} ÷ ${t.n} = ${one}`), T(`${one} · ${t.z} = ${one * t.z}`, `${one} × ${t.z} = ${one * t.z}`)],
      hint: T('Erst durch den Nenner teilen, dann mal den Zähler.', 'First divide by the denominator, then times the numerator.'),
      picture: { k: 'strip', n: t.n, z: t.z, top: T(`${q.w} ${q.de === 'Eiern' ? 'Eier' : q.de === 'Kindern' ? 'Kinder' : q.de}`, `${q.w} ${q.en}`), bottom: T('?') },
    };
  },
  whole: (r, hard) => {
    const t = proper(r, hard ? [5, 6, 8, 10] : [2, 3, 4, 5]);
    const each = hard ? int(r, 3, 9) : int(r, 2, 5);
    const have = t.z * each;
    return {
      input: 'number',
      answer: each * t.n,
      question: T(`${t.z}/${t.n} von meinen Murmeln sind ${have}. Wie viele habe ich?`, `${t.z}/${t.n} of my marbles are ${have}. How many do I have?`),
      solution: [T(`1/${t.n} sind ${have} : ${t.z} = ${each}`, `1/${t.n} is ${have} ÷ ${t.z} = ${each}`), T(`Alle: ${each} · ${t.n} = ${each * t.n}`, `All: ${each} × ${t.n} = ${each * t.n}`)],
      hint: T('Erst 1 Teil ausrechnen, dann das Ganze.', 'First find 1 part, then the whole.'),
      picture: { k: 'strip', n: t.n, z: t.z, top: T('Ganzes: ?', 'Whole: ?'), bottom: T(`gefärbt: ${have}`, `coloured: ${have}`) },
    };
  },
  share: (r, hard) => {
    const kids = hard ? int(r, 3, 6) : int(r, 2, 5);
    const m = hard ? int(r, kids + 1, 6 + (kids > 5 ? 1 : 0)) : int(r, 1, kids - 1);
    return {
      ...fracTask(m, kids),
      question: T(`${m} ${m === 1 ? 'Pizza' : 'Pizzen'} für ${kids} Kinder. Wie viel bekommt jedes Kind?`, `${m} ${m === 1 ? 'pizza' : 'pizzas'} for ${kids} children. How much does each child get?`),
      solution: [T(`Jede Pizza in ${kids} Teile schneiden.`, `Cut every pizza into ${kids} parts.`), T(`${m} : ${kids} = ${m}/${kids}`, `${m} ÷ ${kids} = ${m}/${kids}`)],
      hint: T(`Schneide jede Pizza in ${kids} Stücke.`, `Cut each pizza into ${kids} slices.`),
      picture: { k: 'share', m, kids },
    };
  },
  toMixed: (r, hard) => {
    const n = hard ? int(r, 3, 9) : int(r, 2, 4);
    const w = hard ? int(r, 2, 3) : 1;
    const rest = int(r, 1, n - 1);
    const z = w * n + rest;
    return {
      input: 'mixed',
      answer: z / n,
      frac: { z, n },
      question: T(`Schreibe ${z}/${n} als gemischte Zahl (z. B. 1 1/2).`, `Write ${z}/${n} as a mixed number (e.g. 1 1/2).`),
      solution: [T(`${z} : ${n} = ${w} Rest ${rest}`, `${z} ÷ ${n} = ${w} remainder ${rest}`), T(`${z}/${n} = ${w} ${rest}/${n}`, `${z}/${n} = ${w} ${rest}/${n}`)],
      hint: T(`Wie oft passen ${n} in ${z}?`, `How often does ${n} fit into ${z}?`),
      picture: { k: 'wholes', wholes: 0, n, rest: z },
    };
  },
  toImproper: (r, hard) => {
    const n = hard ? int(r, 3, 9) : int(r, 2, 4);
    const w = hard ? int(r, 2, 3) : 1;
    const rest = int(r, 1, n - 1);
    const z = w * n + rest;
    return {
      ...fracTask(z, n),
      question: T(`Schreibe ${w} ${rest}/${n} als einen Bruch.`, `Write ${w} ${rest}/${n} as one fraction.`),
      solution: [T(`${w} Ganze = ${w * n}/${n}`, `${w} wholes = ${w * n}/${n}`), T(`${w * n}/${n} + ${rest}/${n} = ${z}/${n}`)],
      hint: T(`1 Ganzes = ${n}/${n}`, `1 whole = ${n}/${n}`),
      picture: { k: 'wholes', wholes: w, n, rest },
    };
  },
  equal: (r, hard) => {
    const nr = pick(r, hard ? [2, 5, 6, 7, 9, 12, 15, 16] : [1, 3, 4, 8, 10, 11, 13, 14]);
    const c = FAIR_CASES[nr - 1]!;
    const yes = isQuarter(c);
    return {
      input: 'choice',
      options: [T('Ja', 'Yes'), T('Nein', 'No')],
      answer: yes ? 1 : 2,
      question: T('Ist die Farbfläche genau ein Viertel?', 'Is the coloured part exactly a quarter?'),
      solution: [yes ? T('Ja.', 'Yes.') : T('Nein.', 'No.'), c.why],
      hint: T('Passt die Farbfläche genau 4-mal in die Figur?', 'Does the coloured piece fit exactly 4 times into the figure?'),
      picture: { k: 'fair', nr },
    };
  },
  line: (r, hard) => {
    const n = hard ? int(r, 3, 8) : int(r, 2, 5);
    const wholes = hard ? 3 : 1;
    let pos = int(r, 1, wholes * n - 1);
    while (hard && pos % n === 0) pos = int(r, 1, wholes * n - 1);
    return {
      ...fracTask(pos, n),
      question: T('Welche Zahl zeigt der Pfeil? Schreibe sie als Bruch.', 'Which number does the arrow show? Write it as a fraction.'),
      solution: [T(`1 Ganzes hat ${n} gleiche Schritte.`, `1 whole has ${n} equal steps.`), T(`${pos} Schritte: ${pos}/${n}`, `${pos} steps: ${pos}/${n}`)],
      hint: T('Zähle die Schritte zwischen 0 und 1.', 'Count the steps between 0 and 1.'),
      picture: { k: 'line', n, pos, wholes },
    };
  },
  time: (r, hard) => {
    const t = hard ? proper(r, [3, 5, 6, 10, 12]) : pick(r, [{ z: 1, n: 4 }, { z: 1, n: 2 }, { z: 3, n: 4 }]);
    const one = 60 / t.n;
    return {
      input: 'number',
      answer: one * t.z,
      unit: T('Minuten', 'minutes'),
      question: T(`Wie viele Minuten sind ${t.z}/${t.n} Stunde?`, `How many minutes is ${t.z}/${t.n} of an hour?`),
      solution: [T('1 Stunde = 60 Minuten', '1 hour = 60 minutes'), T(`60 : ${t.n} = ${one}, dann ${one} · ${t.z} = ${one * t.z}`, `60 ÷ ${t.n} = ${one}, then ${one} × ${t.z} = ${one * t.z}`)],
      hint: T('Eine Stunde hat 60 Minuten.', 'One hour has 60 minutes.'),
      picture: { k: 'clock', z: t.z, n: t.n },
    };
  },
  error: (r, hard) => {
    const z = int(r, 2, 3);
    const rest = z + int(r, 1, 2);
    const n = z + rest;
    const cases = hard
      ? [
          {
            q: T('Ali sagt: „Die Hälfte ist immer gleich viel.“ Stimmt das?', 'Ali says: “A half is always the same amount.” Is that right?'),
            right: T('Nein, es kommt auf das Ganze an.', 'No, it depends on the whole.'),
            wrong: [T('Ja, 1/2 ist immer 1/2.', 'Yes, 1/2 is always 1/2.'), T('Ja, aber nur bei Pizza.', 'Yes, but only for pizza.')],
            why: T('Die Hälfte einer kleinen Pizza ist weniger als die Hälfte einer großen.', 'Half of a small pizza is less than half of a big one.'),
            picture: { k: 'strip', n: 2, z: 1, top: T('klein oder groß?', 'small or big?'), bottom: T('?') } as Picture,
          },
          {
            q: T('Mia sagt: „Ein Bruch ist immer kleiner als 1.“ Stimmt das?', 'Mia says: “A fraction is always less than 1.” Is that right?'),
            right: T('Nein, 5/4 ist mehr als 1.', 'No, 5/4 is more than 1.'),
            wrong: [T('Ja, immer.', 'Yes, always.'), T('Ja, außer bei 1/1.', 'Yes, except for 1/1.')],
            why: T('5/4 sind 1 Ganzes und 1/4.', '5/4 is 1 whole and 1/4.'),
            picture: { k: 'wholes', wholes: 0, n: 4, rest: 5 } as Picture,
          },
          {
            q: T('Tom rechnet 3/4 von 20 so: 20 · 3 = 60. Was stimmt?', 'Tom works out 3/4 of 20 as 20 × 3 = 60. What is right?'),
            right: T('Er muss auch durch 4 teilen: 15.', 'He must also divide by 4: 15.'),
            wrong: [T('60 ist richtig.', '60 is right.'), T('Er muss durch 3 teilen.', 'He must divide by 3.')],
            why: T('20 : 4 = 5 und 5 · 3 = 15.', '20 ÷ 4 = 5 and 5 × 3 = 15.'),
            picture: { k: 'strip', n: 4, z: 3, top: T('20'), bottom: T('?') } as Picture,
          },
        ]
      : [
          {
            q: T(`Ben hat ${z} Teile gefärbt und ${rest} nicht. Er sagt: „Das ist ${z}/${rest}.“ Was stimmt?`, `Ben coloured ${z} parts and left ${rest}. He says: “That is ${z}/${rest}.” What is right?`),
            right: T(`Es ist ${z}/${n}.`, `It is ${z}/${n}.`),
            wrong: [T(`Es ist ${z}/${rest}.`, `It is ${z}/${rest}.`), T(`Es ist ${rest}/${z}.`, `It is ${rest}/${z}.`)],
            why: T(`Unten stehen ALLE Teile: ${z} + ${rest} = ${n}.`, `Below are ALL parts: ${z} + ${rest} = ${n}.`),
            picture: { k: 'pieces', shape: 'strip', n, filled: z } as Picture,
          },
          {
            q: T('Lea sagt: „1/8 ist größer als 1/4, weil 8 größer ist.“ Was stimmt?', 'Lea says: “1/8 is bigger than 1/4 because 8 is bigger.” What is right?'),
            right: T('1/4 ist größer.', '1/4 is bigger.'),
            wrong: [T('1/8 ist größer.', '1/8 is bigger.'), T('Beide sind gleich.', 'Both are equal.')],
            why: T('Mehr Teile heißt: jedes Teil ist kleiner.', 'More parts means: each part is smaller.'),
            picture: { k: 'strip', n: 8, z: 1, top: T('1/8 … oder 1/4?', '1/8 … or 1/4?'), bottom: T('?') } as Picture,
          },
          {
            q: T('Jan schneidet eine Pizza in 4 ungleiche Stücke. Er sagt: „Jedes ist 1/4.“ Was stimmt?', 'Jan cuts a pizza into 4 unequal slices. He says: “Each is 1/4.” What is right?'),
            right: T('Falsch: Die Stücke müssen gleich groß sein.', 'Wrong: the slices must be equal.'),
            wrong: [T('Richtig: Es sind 4 Stücke.', 'Right: there are 4 slices.'), T('Richtig, wenn er Hunger hat.', 'Right, if he is hungry.')],
            why: T('Nur gleich große Teile sind Viertel.', 'Only equal parts are quarters.'),
            picture: { k: 'fair', nr: 13 } as Picture,
          },
        ];
    const c = pick(r, cases);
    return { input: 'choice', ...choice(r, c.right, c.wrong), question: c.q, solution: [c.why], hint: T('Denk an: gleich große Teile und das Ganze.', 'Think of equal parts and the whole.'), picture: c.picture };
  },
  missing: (r, hard) => {
    const n = hard ? int(r, 5, 12) : int(r, 3, 6);
    const goal = hard ? 2 : 1;
    let z = int(r, 1, goal * n - 1);
    while (hard && z <= n) z = int(r, 1, goal * n - 1);
    const rest = goal * n - z;
    return {
      ...fracTask(rest, n),
      question: hard ? T(`Du hast ${z}/${n} Liter Saft. Wie viel fehlt bis 2 Liter?`, `You have ${z}/${n} litres of juice. How much is missing to make 2 litres?`) : T(`${z}/${n} der Schokolade ist weg. Wie viel ist noch da?`, `${z}/${n} of the chocolate is gone. How much is left?`),
      solution: [T(`${goal} = ${goal * n}/${n}`), T(`${goal * n}/${n} − ${z}/${n} = ${rest}/${n}`)],
      hint: T(`Schreibe ${goal} als Bruch mit Nenner ${n}.`, `Write ${goal} as a fraction with denominator ${n}.`),
      picture: hard ? { k: 'cups', n, filled: z } : { k: 'pieces', shape: 'choco', n, filled: rest },
    };
  },
  word: (r, hard) => {
    if (!hard) {
      const t = proper(r, [2, 4, 5]);
      const w = 20;
      const res = (w / t.n) * t.z;
      return {
        input: 'number',
        answer: res,
        unit: T('Kinder', 'children'),
        question: T(`In der Klasse sind ${w} Kinder. ${t.z}/${t.n} kommen mit dem Rad. Wie viele sind das?`, `There are ${w} children in the class. ${t.z}/${t.n} come by bike. How many are that?`),
        solution: [T(`${w} : ${t.n} = ${w / t.n}`, `${w} ÷ ${t.n} = ${w / t.n}`), T(`${w / t.n} · ${t.z} = ${res}`, `${w / t.n} × ${t.z} = ${res}`)],
        hint: T(`Teile die Klasse in ${t.n} gleiche Gruppen.`, `Split the class into ${t.n} equal groups.`),
        picture: { k: 'strip', n: t.n, z: t.z, top: T(`${w} Kinder`, `${w} children`), bottom: T('?') },
      };
    }
    const t = proper(r, [3, 4, 5, 6]);
    const w = t.n * int(r, 4, 9);
    const spent = (w / t.n) * t.z;
    return {
      input: 'number',
      answer: w - spent,
      unit: T('€', '€'),
      question: T(`Nele hat ${w} €. Sie gibt ${t.z}/${t.n} davon aus. Wie viel Geld bleibt übrig?`, `Nele has €${w}. She spends ${t.z}/${t.n} of it. How much is left?`),
      solution: [T(`${w} : ${t.n} · ${t.z} = ${spent} € ausgegeben`, `${w} ÷ ${t.n} × ${t.z} = €${spent} spent`), T(`${w} € − ${spent} € = ${w - spent} €`, `€${w} − €${spent} = €${w - spent}`)],
      hint: T('Erst den ausgegebenen Teil, dann abziehen.', 'First the spent part, then subtract.'),
      picture: { k: 'strip', n: t.n, z: t.z, top: T(`${w} €`, `€${w}`), bottom: T('Rest: ?', 'left: ?') },
    };
  },
};

export const taskType = (q: number): TaskType => TASK_TYPES[(q - 1) % TASK_TYPES.length]!;

/** Aufgabe Nr. q in Stufe 0 (frühere Reihe), 1 oder 2. */
export function makeTask(q: number, level: 0 | 1 | 2): Task {
  if (level === 0) {
    const t = fractionTask(q, seededRandom(q * 7919 + 53));
    const g = reduce(t.count, t.pieces);
    if (t.kind === 'read')
      return {
        type: 'classicRead',
        ...fracTask(t.count, t.pieces),
        question: T('Welcher Bruchteil ist gefärbt?', 'What fraction is coloured?'),
        solution: [T(`${t.count} von ${t.pieces} Teilen: ${t.count}/${t.pieces}`, `${t.count} of ${t.pieces} parts: ${t.count}/${t.pieces}`), ...(g.n < t.pieces ? [T(`gekürzt: ${g.z}/${g.n}`, `reduced: ${g.z}/${g.n}`)] : [])],
        hint: T('Zähle alle Teile (Nenner) und die gefärbten (Zähler).', 'Count all parts (denominator) and the coloured ones (numerator).'),
        picture: { k: 'pieces', shape: t.shape, n: t.pieces, filled: t.count },
      };
    const m = t.pieces / t.target.n;
    return {
      type: 'classicColor',
      input: 'color',
      answer: t.count,
      frac: t.target,
      question: T(`Färbe ${t.target.z}/${t.target.n} ein.`, `Colour in ${t.target.z}/${t.target.n}.`),
      solution: [T(`${t.count} von ${t.pieces} Teilen = ${t.target.z}/${t.target.n}`, `${t.count} of ${t.pieces} parts = ${t.target.z}/${t.target.n}`)],
      hint: m === 1 ? T(`Jedes Teil ist 1/${t.target.n}.`, `Each part is 1/${t.target.n}.`) : T(`${t.pieces} Teile sind ${t.target.n} Gruppen zu je ${m}.`, `${t.pieces} parts are ${t.target.n} groups of ${m}.`),
      picture: { k: 'color', shape: t.shape, n: t.pieces },
    };
  }
  const type = taskType(q);
  const rand = seededRandom(q * 7919 + 53 + level * 100003);
  rand();
  return { type, ...builders[type](rand, level === 2) };
}

export interface Verdict {
  ok: boolean;
  /** Eingabe fehlt oder ist nicht lesbar */
  empty: boolean;
}

export function checkTask(task: Task, raw: string, sel = 0): Verdict {
  const s = joinThousands(raw, task.answer).trim();
  const fail = { ok: false, empty: true };
  if (task.input === 'color') return { ok: selectedCount(sel, task.picture.k === 'color' ? task.picture.n : 0) === task.answer, empty: sel === 0 };
  if (task.input === 'number' || task.input === 'choice') {
    const m = s.match(/^(\d+)(?:\s*[^\d\s,./]+)?$/);
    return m ? { ok: Number(m[1]) === task.answer, empty: false } : fail;
  }
  const want = task.frac!;
  if (task.input === 'mixed') {
    const x = parseMixed(s);
    if (!x || (x.z === 0 && x.w === 0)) return fail;
    // verlangt ist die gemischte Schreibweise: Rest kleiner als der Nenner
    const form = x.z === 0 || (x.w > 0 && x.z < x.n);
    return { ok: form && (x.w * x.n + x.z) * want.n === want.z * x.n, empty: false };
  }
  const f = parseFraction(s);
  const x = f ? { w: 0, z: f.z, n: f.n } : parseMixed(s);
  if (!x) return fail;
  return { ok: (x.w * x.n + x.z) * want.n === want.z * x.n, empty: false };
}
