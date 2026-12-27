/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Automaten wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus dem Modell.
 */
import { Formatter, seededRandom } from '../../../sim-core';
import { words } from '../../../sim-core/info';
import {
  DRINK_KEYS,
  drinkLabels,
  drinks,
  EPS,
  inputWord,
  ledger,
  LIGHT,
  lightLabels,
  MACHINES,
  minimalMealy,
  money,
  outputWord,
  PRICES,
  randomMealy,
  runMealy,
  setOutput,
  txt,
  zName,
  type Labels,
  type Lang,
  type Machine,
  type Mealy,
  type Txt,
} from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export interface MealyTask {
  n: number;
  /** Art der Aufgabe 1 … TASK_COUNT. */
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort (0-basiert), sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
  /** Diagramm neben der Aufgabe. */
  show: { m: Mealy; labels: (lang: Lang, fmt: Formatter) => Labels } | null;
  /** Bild, wenn es kein Diagramm gibt. */
  picture: ImageKey;
}

const DE = new Formatter('de');
const EN = new Formatter('en');
const both = (f: (lang: Lang, fmt: Formatter) => string): Txt => txt(f('de', DE), f('en', EN));
const same = (s: string): Txt => txt(s, s);

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Mischt Antworten; die erste ist die richtige. Doppelte fallen weg, höchstens vier. */
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const seen = new Set<string>();
  const unique = items.filter((t) => !seen.has(t.de) && seen.add(t.de)).slice(0, 4);
  const options = shuffle(unique, rand);
  return { options, answer: options.indexOf(unique[0]!) };
}

const plain = (m: Mealy): MealyTask['show'] => ({ m, labels: () => ({ inputs: [...m.d.alphabet], outputs: ['0', '1'], states: [] }) });

/** Weg als Text: z0 –1/0→ z1. */
export function pathText(m: Mealy, w: string): string {
  const r = runMealy(m, w);
  return [...w].reduce((s, c, i) => `${s} –${c}/${r.outs[i] ?? EPS}→ ${zName(r.path[i + 1]!)}`, zName(r.path[0]!));
}

/** Münzfolge, die mindestens ein Getränk liefert. */
function coins(rand: () => number, len: number): string {
  return Array.from({ length: len }, () => DRINK_KEYS[Math.floor(rand() * 3)]).join('');
}
const coinList = (w: string, price: number, lang: Lang, fmt: Formatter) => [...w].map((c) => drinkLabels(drinks(price), lang, fmt).inputs[DRINK_KEYS.indexOf(c)]).join(', ');

/** Einwürfe mit ihren Ausgaben: 50 ct / ε → 2 € / G + R 1 €. */
function coinSteps(w: string, price: number, lang: Lang, fmt: Formatter): string {
  const a = drinks(price);
  const l = drinkLabels(a, lang, fmt);
  return runMealy(a.m, w)
    .outs.map((o, i) => `${l.inputs[DRINK_KEYS.indexOf(w[i]!)]} / ${o === null ? EPS : l.outputs[o]}`)
    .join(' → ');
}

/** Aussagen zu Mealy und Moore; die erste ist jeweils richtig. */
const THEORY: { q: Txt; a: [Txt, Txt, Txt, Txt]; why: Txt }[] = [
  {
    q: txt('Wovon hängt die Ausgabe eines Moore-Automaten ab?', 'What does the output of a Moore machine depend on?'),
    a: [txt('nur vom Zustand', 'only on the state'), txt('nur von der Eingabe', 'only on the input'), txt('von Zustand und Eingabe', 'on state and input'), txt('von allen bisherigen Ausgaben', 'on all previous outputs')],
    why: txt('Beim Moore-Automaten steht die Ausgabe am Zustand: λ(z).', 'In a Moore machine the output is attached to the state: λ(z).'),
  },
  {
    q: txt('Wovon hängt die Ausgabe eines Mealy-Automaten ab?', 'What does the output of a Mealy machine depend on?'),
    a: [txt('von Zustand und Eingabe', 'on state and input'), txt('nur vom Zustand', 'only on the state'), txt('nur von der Eingabe', 'only on the input'), txt('von der Zahl der Zustände', 'on the number of states')],
    why: txt('Beim Mealy-Automaten steht die Ausgabe am Übergang: λ(z, e).', 'In a Mealy machine the output is attached to the transition: λ(z, e).'),
  },
  {
    q: txt('Welche Aussage gilt für die Endzustände eines Mealy-Automaten?', 'Which statement is true about the accepting states of a Mealy machine?'),
    a: [txt('Er hat keine.', 'It has none.'), txt('Er hat genau einen.', 'It has exactly one.'), txt('Der Startzustand ist immer Endzustand.', 'The start state is always accepting.'), txt('Jeder Zustand mit Ausgabe ist Endzustand.', 'Every state with output is accepting.')],
    why: txt('Ein Mealy-Automat nimmt keine Wörter an und lehnt keine ab. Er übersetzt eine Eingabe in eine Ausgabe.', 'A Mealy machine does not accept or reject words. It translates an input into an output.'),
  },
  {
    q: txt('Was weiß ein endlicher Automat über die bisherigen Eingaben?', 'What does a finite automaton know about the inputs so far?'),
    a: [txt('nur, was im aktuellen Zustand steckt', 'only what is contained in the current state'), txt('die ganze Eingabefolge', 'the whole input sequence'), txt('immer die letzten beiden Zeichen', 'always the last two symbols'), txt('die Zahl aller Eingaben', 'the number of all inputs')],
    why: txt('Der Zustand ist das ganze Gedächtnis.', 'The state is the whole memory.'),
  },
];

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn). */
export function makeTask(n: number): MealyTask {
  const nn = Math.max(1, Math.round(Number.isFinite(n) ? n : 1));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 71 + kind * 113 + 3);
  rand();
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const base = { n: nn, kind, level, options: null, show: null as MealyTask['show'], picture: 'karten' as ImageKey };
  const bitsWord = (len: number) => Array.from({ length: len }, () => (rand() < 0.5 ? '0' : '1')).join('');
  const price = PRICES[(round + 1) % PRICES.length]!;
  const pick = (ids: string[]): Machine => {
    const list = MACHINES.filter((x) => ids.includes(x.id));
    return list[(round + Math.floor(rand() * list.length)) % list.length]!;
  };

  switch (kind) {
    case 1: {
      // Ausgabe der letzten Münze
      const a = drinks(price);
      const w = coins(rand, 2 + (round % 2));
      const l = ledger(a, w);
      const right = both((lang, fmt) => {
        const o = runMealy(a.m, w).outs[w.length - 1];
        return o === null || o === undefined ? EPS : drinkLabels(a, lang, fmt).outputs[o]!;
      });
      const others = shuffle([null, ...a.payouts.map((_, i) => i)], rand).map((o) => both((lang, fmt) => (o === null ? EPS : drinkLabels(a, lang, fmt).outputs[o]!)));
      return {
        ...base,
        ...choice([right, ...others], rand),
        picture: 'automat',
        question: both((lang, fmt) =>
          lang === 'de'
            ? `Ein Getränk kostet ${money(price, fmt)}. Du wirfst nacheinander ein: ${coinList(w, price, lang, fmt)}. Was gibt der Automat bei der letzten Münze aus? (G = Getränk, R = Rückgeld)`
            : `A drink costs ${money(price, fmt)}. You insert one after another: ${coinList(w, price, lang, fmt)}. What does the machine output on the last coin? (D = drink, R = change)`,
        ),
        solution: both((lang, fmt) =>
          lang === 'de'
            ? `${coinSteps(w, price, lang, fmt)}. Kontrolle: eingeworfen ${money(l.paid, fmt)} = ${l.drinks} × ${money(price, fmt)} + ${money(l.change, fmt)} Rückgeld + ${money(l.credit, fmt)} Guthaben.`
            : `${coinSteps(w, price, lang, fmt)}. Check: inserted ${money(l.paid, fmt)} = ${l.drinks} × ${money(price, fmt)} + ${money(l.change, fmt)} change + ${money(l.credit, fmt)} credit.`,
        ),
      };
    }
    case 2: {
      const x = pick(['paritaet', 'schieben', 'wechsel', 'doppelt']);
      const w = bitsWord(4);
      const right = outputWord(runMealy(x.m, w).outs, x.outputs);
      const wrong = shuffle(words(['0', '1'], 4).filter((s) => s.length === 4 && s !== right), rand).slice(0, 3);
      return {
        ...base,
        ...choice([right, ...wrong].map(same), rand),
        show: plain(x.m),
        question: txt(`Der Automat liest das Wort ${w}. Welches Ausgabewort entsteht?`, `The machine reads the word ${w}. Which output word is produced?`),
        solution: same(pathText(x.m, w)),
      };
    }
    case 3: {
      const m = randomMealy(nn);
      const w = bitsWord(4);
      const end = runMealy(m, w).path[4]!;
      return {
        ...base,
        ...choice([end, ...[0, 1, 2].filter((i) => i !== end)].map((i) => same(zName(i))), rand),
        show: plain(m),
        question: txt(`Start in z0. In welchem Zustand ist der Automat nach der Eingabe ${w}?`, `Start in z0. In which state is the machine after the input ${w}?`),
        solution: same(pathText(m, w)),
      };
    }
    case 4: {
      const m = randomMealy(nn);
      const q = Math.floor(rand() * 3);
      const k = Math.floor(rand() * 2);
      const to = m.d.delta[q]![k]!;
      const o = m.lambda[q]![k]!;
      const cell = (a: number, b: number) => same(`${zName(a)} / ${b}`);
      return {
        ...base,
        ...choice([cell(to, o), cell(to, 1 - o), cell((to + 1) % 3, o), cell((to + 2) % 3, 1 - o)], rand),
        show: plain(m),
        question: txt(`Was steht in der Automatentafel in Zeile ${zName(q)}, Spalte ${k}?`, `What is in the transition table in row ${zName(q)}, column ${k}?`),
        solution: txt(
          `Der Pfeil von ${zName(q)} mit ${k} führt nach ${zName(to)} und trägt die Ausgabe ${o}: δ = ${zName(to)}, λ = ${o}.`,
          `The arrow from ${zName(q)} with ${k} leads to ${zName(to)} and carries the output ${o}: δ = ${zName(to)}, λ = ${o}.`,
        ),
      };
    }
    case 5: {
      // Rückgeld in Cent
      const a = drinks(price);
      let w = coins(rand, 3);
      for (let t = 0; t < 30 && !ledger(a, w).change; t++) w = coins(rand, 3);
      const l = ledger(a, w);
      return {
        ...base,
        answer: l.change,
        picture: 'rueckgabe',
        question: both((lang, fmt) =>
          lang === 'de'
            ? `Ein Getränk kostet ${money(price, fmt)}. Münzen nacheinander: ${coinList(w, price, lang, fmt)}. Wie viel Cent Rückgeld gibt der Automat insgesamt zurück?`
            : `A drink costs ${money(price, fmt)}. Coins one after another: ${coinList(w, price, lang, fmt)}. How many cents of change does the machine return in total?`,
        ),
        solution: both((lang, fmt) =>
          lang === 'de'
            ? `${money(l.paid, fmt)} eingeworfen − ${l.drinks} × ${money(price, fmt)} − ${money(l.credit, fmt)} Guthaben = ${money(l.change, fmt)}${l.change < 100 ? '' : ` = ${l.change} ct`}.`
            : `${money(l.paid, fmt)} inserted − ${l.drinks} × ${money(price, fmt)} − ${money(l.credit, fmt)} credit = ${money(l.change, fmt)}${l.change < 100 ? '' : ` = ${l.change} ct`}.`,
        ),
      };
    }
    case 6: {
      // Ampel: letzte Ausgabe
      const w = ['TZ', 'TZZ', 'TZZZ', 'TZZZZ', 'TZZZZZ', 'TZZZZZZ', 'TTZ', 'ZT'][(round + Math.floor(rand() * 8)) % 8]!;
      const o = runMealy(LIGHT, w).outs[w.length - 1] ?? null;
      const name = (i: number | null) => both((lang) => (i === null ? EPS : lightLabels(lang).outputs[i]!));
      const others = shuffle([null, 0, 1, 2, 3, 4, 5, 6].filter((i) => i !== o), rand);
      const say = (lang: Lang) => [...w].map((c) => lightLabels(lang).inputs['TZ'.indexOf(c)]).join(', ');
      return {
        ...base,
        ...choice([o, ...others].map(name), rand),
        picture: 'ampel',
        question: txt(
          `Die Fußgängerampel steht im Grundzustand (Autos grün). Es folgen: ${say('de')}. Welche Ausgabe gibt es beim letzten Schritt? (A = Autos, F = Fußgänger)`,
          `The pedestrian lights are in the basic state (cars green). Then: ${say('en')}. What is output at the last step? (C = cars, P = pedestrians)`,
        ),
        solution: both((lang) => {
          const r = runMealy(LIGHT, w);
          const l = lightLabels(lang);
          return r.outs.map((x, i) => `${l.inputs['TZ'.indexOf(w[i]!)]} / ${x === null ? EPS : l.outputs[x]}`).join(' → ');
        }),
      };
    }
    case 7: {
      const list = MACHINES.filter((x) => x.id !== 'addierer' && x.id !== 'zweite');
      const x = list[(nn + round) % list.length]!;
      const others = shuffle(list.filter((y) => y !== x), rand);
      return {
        ...base,
        ...choice([x, ...others].map((y) => y.rule), rand),
        show: plain(x.m),
        question: txt('Was berechnet dieser Automat?', 'What does this machine compute?'),
        solution: txt(`${x.title.de}. ${x.hint.de}`, `${x.title.en}. ${x.hint.en}`),
      };
    }
    case 8: {
      const x = MACHINES[(round * 3 + 5) % MACHINES.length]!;
      const k = minimalMealy(x.m);
      return {
        ...base,
        answer: k,
        picture: 'baukasten',
        question: txt(
          `Wie viele Zustände braucht ein Mealy-Automat mindestens? Aufgabe: ${x.rule.de}`,
          `How many states does a Mealy machine need at least? Task: ${x.rule.en}`,
        ),
        solution: txt(`${k}. ${x.hint.de}`, `${k}. ${x.hint.en}`),
      };
    }
    case 9: {
      // Zahl der Getränke
      const a = drinks(price);
      const w = coins(rand, 5);
      const l = ledger(a, w);
      return {
        ...base,
        answer: l.drinks,
        picture: 'flasche',
        question: both((lang, fmt) =>
          lang === 'de'
            ? `Preis ${money(price, fmt)}, Münzen: ${coinList(w, price, lang, fmt)}. Wie viele Getränke kommen heraus? Zu viel Bezahltes wird sofort zurückgegeben.`
            : `Price ${money(price, fmt)}, coins: ${coinList(w, price, lang, fmt)}. How many drinks come out? Overpayment is returned at once.`,
        ),
        solution: both((lang, fmt) =>
          lang === 'de'
            ? `${l.drinks}. Kontrolle: ${money(l.paid, fmt)} = ${l.drinks} × ${money(price, fmt)} + ${money(l.change, fmt)} Rückgeld + ${money(l.credit, fmt)} Guthaben.`
            : `${l.drinks}. Check: ${money(l.paid, fmt)} = ${l.drinks} × ${money(price, fmt)} + ${money(l.change, fmt)} change + ${money(l.credit, fmt)} credit.`,
        ),
      };
    }
    case 10: {
      const t = THEORY[round % THEORY.length]!;
      return { ...base, ...choice(t.a, rand), picture: 'ampel', question: t.q, solution: t.why };
    }
    case 11: {
      // Welche Eingabe liefert dieses Ausgabewort?
      const x = pick(['schieben', 'wechsel', 'paritaet']);
      const w = bitsWord(4);
      const out = outputWord(runMealy(x.m, w).outs, x.outputs);
      const wrong = shuffle(
        words(['0', '1'], 4).filter((s) => s.length === 4 && outputWord(runMealy(x.m, s).outs, x.outputs) !== out),
        rand,
      ).slice(0, 3);
      return {
        ...base,
        ...choice([w, ...wrong].map(same), rand),
        show: plain(x.m),
        question: txt(`Der Automat hat ${out} ausgegeben. Welche dieser Eingaben passt dazu?`, `The machine has output ${out}. Which of these inputs fits?`),
        solution: same(pathText(x.m, w)),
      };
    }
    default: {
      // Einen falschen Übergang finden
      const x = pick(['paritaet', 'wechsel', 'doppelt', 'drei']);
      const q = Math.floor(rand() * x.m.d.states.length);
      const k = Math.floor(rand() * 2);
      const bad = setOutput(x.m, q, k, 1 - x.m.lambda[q]![k]!);
      const cell = (a: number, b: number) => txt(`Pfeil von ${zName(a)} mit ${b}`, `arrow from ${zName(a)} with ${b}`);
      const all = x.m.d.states.flatMap((_, i) => [0, 1].map((s) => [i, s] as const)).filter(([i, s]) => i !== q || s !== k);
      return {
        ...base,
        ...choice([cell(q, k), ...shuffle(all, rand).map(([i, s]) => cell(i, s))], rand),
        show: plain(bad),
        question: txt(`Gewollt ist: ${x.rule.de} Bei genau einem Pfeil ist die Ausgabe falsch. Bei welchem?`, `Intended: ${x.rule.en} The output is wrong on exactly one arrow. Which one?`),
        solution: txt(
          `Am Pfeil von ${zName(q)} mit ${k} muss ${x.m.lambda[q]![k]} stehen. Der Zustand bedeutet: ${x.states[q]!.de}.`,
          `The arrow from ${zName(q)} with ${k} must show ${x.m.lambda[q]![k]}. The state means: ${x.states[q]!.en}.`,
        ),
      };
    }
  }
}

export function checkTask(task: MealyTask, input: string): 'ok' | 'wrong' | 'invalid' {
  const s = input.trim().replace(/\s*(ct|cent)$/i, '');
  if (!/^\d{1,5}$/.test(s)) return 'invalid';
  const n = Number(s);
  if (task.options) {
    if (n < 1 || n > task.options.length) return 'invalid';
    return n - 1 === task.answer ? 'ok' : 'wrong';
  }
  return n === task.answer ? 'ok' : 'wrong';
}

/** Ausgabe eines Wortes mit Namen, für Tests und Anzeige. */
export const wordOutput = (x: Machine, w: string): string => `${inputWord(w, x.m.d.alphabet, x.inputs)} → ${outputWord(runMealy(x.m, w).outs, x.outputs)}`;
