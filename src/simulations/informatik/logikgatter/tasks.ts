/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die
 * anderen auf erhöhtem Niveau. Die Werte wechseln mit der Aufgabennummer
 * (reproduzierbar, `seededRandom`); jede Lösung kommt aus den Funktionen des
 * Modells und des Kerns.
 */
import { seededRandom } from '../../../sim-core';
import {
  buildCircuit,
  dnf,
  evaluate,
  expression,
  gateTable,
  gateValue,
  minimize,
  outputColumn,
  outputsOf,
  rowIndex,
  rowInputs,
  termSize,
  termsTable,
  termsText,
  termText,
  type Circuit,
  type GateType,
  type Term,
} from '../../../sim-core/info';
import { GATES, gateCalc, gateInfo, NAND_GOALS, tableCode, type Contacts, type Txt } from './model';

export const TASK_COUNT = 12;

const T = (de: string, en: string): Txt => ({ de, en });

/** Material über der Frage. */
export type Material =
  | { type: 'circuit'; circuit: Circuit; inputs: (0 | 1)[] | null }
  | { type: 'table'; n: number; table: (0 | 1)[]; mark: number | null }
  | { type: 'contacts'; net: Contacts }
  | { type: 'formula'; lines: string[] }
  | { type: 'story'; text: Txt; image: string };

export interface GateTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  material: Material;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Antworten in Schreibmaschinenschrift. */
  monoOptions?: boolean;
  /** Bei Auswahl: Index der richtigen Antwort; sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}

function pick<X>(rand: () => number, items: readonly X[]): X {
  return items[Math.floor(rand() * items.length)]!;
}

function shuffle<X>(items: readonly X[], rand: () => number): { items: X[]; answer: number } {
  const idx = items.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return { items: idx.map((i) => items[i]!), answer: idx.indexOf(0) };
}

const LAMP: Txt[] = [T('Die Lampe bleibt aus (0).', 'The lamp stays off (0).'), T('Die Lampe leuchtet (1).', 'The lamp is on (1).')];
const NAMES = ['A', 'B', 'C', 'D'];
const setting = (ins: readonly number[]) => ins.map((v, i) => `${NAMES[i]} = ${v}`).join(', ');

/** Zwei-Eingang-Gatter ohne NICHT. */
const TWO: readonly GateType[] = ['and', 'or', 'xor', 'nand', 'nor', 'xnor'];

/** Zufällige kleine Schaltung mit drei Schaltern: (A ? B) ? C, Teile auch verneint. */
export function smallCircuit(rand: () => number, withNot: boolean): Circuit {
  const g1 = pick(rand, ['and', 'or', 'xor', 'nor'] as const);
  const g2 = pick(
    rand,
    (['and', 'or', 'nand', 'xor'] as const).filter((g) => g !== g1),
  );
  if (withNot) {
    return buildCircuit([
      ['in', 0, 1],
      ['in', 0, 5],
      ['in', 0, 9],
      ['out', 19, 5, 6],
      [g1, 6, 2, 0, 1],
      ['not', 6, 9, 2],
      [g2, 13, 4, 4, 5],
    ]);
  }
  return buildCircuit([
    ['in', 0, 1],
    ['in', 0, 5],
    ['in', 0, 9],
    ['out', 19, 5, 5],
    [g1, 6, 2, 0, 1],
    [g2, 13, 4, 4, 2],
  ]);
}

/** Rechenweg durch die Schaltung (jedes Gatter eine Rechnung). */
export function trace(c: Circuit, inputs: readonly number[]): string {
  const v = evaluate(c, inputs);
  return c.nodes
    .flatMap((n, i) =>
      n.type === 'in' || n.type === 'out'
        ? []
        : [
            gateCalc(
              n.type,
              n.src.map((s) => (s === null ? null : v[s]!)),
              v[i]!,
            ),
          ],
    )
    .join('; ');
}

/** Umformungen zu einem Satz: Schritte mit „=“ vorn setzen die Zeile davor fort. */
const joinSteps = (steps: readonly string[]): string => steps.join('; ').replaceAll('; = ', ' = ');

/** Tafel mit drei Eingängen, deren Vereinfachung wirklich kürzer ist. */
function shrinkable(rand: () => number): (0 | 1)[] {
  for (;;) {
    const t = Array.from({ length: 8 }, () => (rand() < 0.45 ? 1 : 0)) as (0 | 1)[];
    const ones = t.filter(Boolean).length;
    const m = minimize(t);
    if (ones >= 3 && ones <= 5 && m.length <= 2 && m.length < ones && m.reduce((a, x) => a + termSize(x), 0) >= 2) return t;
  }
}

/** Term an einer Stelle verändern (falsche Antworten). */
function bend(t: Term, i: number): Term {
  return t.map((v, k) => (k === i && v !== null ? ((1 - v) as 0 | 1) : v));
}

export function makeTask(n: number): GateTask {
  const kind = ((Math.max(1, Math.floor(n)) - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(n * 7331 + 17);
  const level = kind <= 6 ? 'basic' : 'advanced';
  const base = { n, kind, level } as const;
  switch (kind) {
    case 1: {
      // Ausgang eines Gatters
      const t = pick(rand, TWO);
      const ins = rowInputs(Math.floor(rand() * 4), 2);
      const out = gateValue(t, ins) as 0 | 1;
      const c = buildCircuit([
        ['in', 0, 1],
        ['in', 0, 5],
        ['out', 13, 3, 3],
        [t, 6, 2, 0, 1],
      ]);
      const g = gateInfo(t);
      return {
        ...base,
        question: T(`Ein ${g.name.de}-Gatter bekommt ${setting(ins)}. Was macht die Lampe?`, `An ${g.name.en} gate gets ${setting(ins)}. What does the lamp do?`.replace('An NAND', 'A NAND').replace('An NOR', 'A NOR')),
        material: { type: 'circuit', circuit: c, inputs: ins },
        options: LAMP,
        answer: out,
        solution: T(`${g.rule.de} Hier: ${gateCalc(t, ins, out)}.`, `${g.rule.en} Here: ${gateCalc(t, ins, out)}.`),
      };
    }
    case 2: {
      // Gatter an der Tafel erkennen
      const t = pick(rand, TWO);
      const s = shuffle(
        [
          t,
          ...shuffle(
            TWO.filter((x) => x !== t),
            rand,
          ).items.slice(0, 3),
        ],
        rand,
      );
      const g = gateInfo(t);
      const tab = gateTable(t) as (0 | 1)[];
      return {
        ...base,
        question: T('Zu welchem Gatter gehört diese Wahrheitstafel?', 'Which gate does this truth table belong to?'),
        material: { type: 'table', n: 2, table: tab, mark: null },
        options: s.items.map((x) => gateInfo(x).name),
        answer: s.answer,
        solution: T(`${g.name.de}: ${g.rule.de}`, `${g.name.en}: ${g.rule.en}`),
      };
    }
    case 3: {
      // Gatter zum Alltagsbeispiel
      const g = pick(rand, GATES);
      const s = shuffle(
        [
          g,
          ...shuffle(
            GATES.filter((x) => x.type !== g.type),
            rand,
          ).items.slice(0, 3),
        ],
        rand,
      );
      const inp = (l: 'de' | 'en') => [`A\u00a0=\u00a0${g.a[l]}`, ...(g.b ? [`B\u00a0=\u00a0${g.b[l]}`] : []), `X\u00a0=\u00a0${g.x[l]}`].join(' · ');
      return {
        ...base,
        question: T(`Welches Gatter passt? ${inp('de')}`, `Which gate fits? ${inp('en')}`),
        material: { type: 'story', text: g.story, image: g.image },
        options: s.items.map((x) => x.name),
        answer: s.answer,
        solution: T(`${g.name.de}: ${g.rule.de}`, `${g.name.en}: ${g.rule.en}`),
      };
    }
    case 4: {
      // Zahl der Zeilen
      const k = pick(rand, [2, 3, 4, 5, 6]);
      return {
        ...base,
        question: T(`Eine Schaltung hat ${k} Schalter. Wie viele Zeilen hat ihre vollständige Wahrheitstafel?`, `A circuit has ${k} switches. How many rows does its complete truth table have?`),
        material: { type: 'formula', lines: [`${NAMES.slice(0, Math.min(3, k)).join(', ')}${k > 3 ? ', …' : ''}`] },
        options: null,
        answer: 1 << k,
        solution: T(`Jeder Schalter hat 2 Stellungen: ${Array.from({ length: k }, () => '2').join(' · ')} = ${1 << k} Zeilen.`, `Every switch has 2 positions: ${Array.from({ length: k }, () => '2').join(' · ')} = ${1 << k} rows.`),
      };
    }
    case 5: {
      // Ausgang einer kleinen Schaltung
      const c = smallCircuit(rand, rand() < 0.5);
      const ins = rowInputs(Math.floor(rand() * 8), 3);
      const out = evaluate(c, ins)[outputsOf(c)[0]!] as 0 | 1;
      return {
        ...base,
        question: T(`Verfolge das Signal: ${setting(ins)}. Was macht die Lampe?`, `Follow the signal: ${setting(ins)}. What does the lamp do?`),
        material: { type: 'circuit', circuit: c, inputs: ins },
        options: LAMP,
        answer: out,
        solution: T(`Gatter für Gatter von links nach rechts: ${trace(c, ins)}.`, `Gate by gate from left to right: ${trace(c, ins)}.`),
      };
    }
    case 6: {
      // Stromkreis zuordnen
      const g = pick(
        rand,
        GATES.filter((x) => x.type !== 'not'),
      );
      const s = shuffle(
        [
          g,
          ...shuffle(
            GATES.filter((x) => x.type !== g.type && x.type !== 'not'),
            rand,
          ).items.slice(0, 3),
        ],
        rand,
      );
      return {
        ...base,
        question: T('Welches Gatter verhält sich wie dieser Stromkreis? (1 = Schalter gedrückt)', 'Which gate behaves like this circuit? (1 = switch pressed)'),
        material: { type: 'contacts', net: g.contacts },
        options: s.items.map((x) => x.name),
        answer: s.answer,
        solution: T(`${g.name.de}. ${g.contactText.de}`, `${g.name.en}. ${g.contactText.en}`),
      };
    }
    case 7: {
      // Einsen in der Ergebnisspalte
      const c = smallCircuit(rand, rand() < 0.6);
      const col = outputColumn(c) as (0 | 1)[];
      const rows = col.flatMap((v, k) => (v ? [rowInputs(k, 3).join('')] : []));
      return {
        ...base,
        question: T('Bei wie vielen der 8 Schalterstellungen leuchtet die Lampe?', 'For how many of the 8 switch settings is the lamp on?'),
        material: { type: 'circuit', circuit: c, inputs: null },
        options: null,
        answer: rows.length,
        solution: T(
          `Formel: X = ${expression(c, 3)}. Eine 1 steht in den Zeilen (ABC) ${rows.join(', ') || '–'}: ${rows.length} Mal.`,
          `Formula: X = ${expression(c, 3)}. There is a 1 in the rows (ABC) ${rows.join(', ') || '–'}: ${rows.length} times.`,
        ),
      };
    }
    case 8: {
      // Zahl der UND-Terme der Normalform
      const t = Array.from({ length: 8 }, () => (rand() < 0.5 ? 1 : 0)) as (0 | 1)[];
      if (t.filter(Boolean).length < 2) t[3] = t[6] = 1;
      const d = dnf(t);
      return {
        ...base,
        question: T('Wie viele UND-Terme hat die disjunktive Normalform zu dieser Tafel?', 'How many AND terms does the disjunctive normal form of this table have?'),
        material: { type: 'table', n: 3, table: t, mark: null },
        options: null,
        answer: d.length,
        solution: T(`Jede Zeile mit Ergebnis 1 gibt genau einen UND-Term: ${d.length} Zeilen, also ${d.length} Terme.`, `Every row with result 1 gives exactly one AND term: ${d.length} rows, so ${d.length} terms.`),
      };
    }
    case 9: {
      // Term zu einer Zeile
      const k = 1 + Math.floor(rand() * 6);
      const term = rowInputs(k, 3) as Term;
      const s = shuffle([term, bend(term, 0), bend(term, 1), bend(term, 2)], rand);
      const t = Array.from({ length: 8 }, (_, i) => (i === k ? 1 : 0)) as (0 | 1)[];
      return {
        ...base,
        question: T('Welcher UND-Term ist genau in der markierten Zeile 1?', 'Which AND term is 1 in exactly the marked row?'),
        material: { type: 'table', n: 3, table: t, mark: k },
        options: s.items.map((x) => T(termText(x), termText(x))),
        monoOptions: true,
        answer: s.answer,
        solution: T(`In der Zeile gilt ${setting(rowInputs(k, 3))}. Eingänge mit 0 werden verneint: ${termText(term)}.`, `In this row ${setting(rowInputs(k, 3))}. Inputs with 0 are inverted: ${termText(term)}.`),
      };
    }
    case 10: {
      // De Morgan
      const and = rand() < 0.5;
      const [a, b] = pick(rand, [
        ['A', 'B'],
        ['B', 'C'],
        ['A', 'C'],
      ] as const);
      const left = and ? `¬(${a} ∧ ${b})` : `¬(${a} ∨ ${b})`;
      const right = and ? `¬${a} ∨ ¬${b}` : `¬${a} ∧ ¬${b}`;
      const s = shuffle([right, and ? `¬${a} ∧ ¬${b}` : `¬${a} ∨ ¬${b}`, and ? `${a} ∨ ${b}` : `${a} ∧ ${b}`, and ? `¬${a} ∨ ${b}` : `¬${a} ∧ ${b}`], rand);
      return {
        ...base,
        question: T(`Welcher Ausdruck hat dieselbe Wahrheitstafel wie ${left}?`, `Which expression has the same truth table as ${left}?`),
        material: { type: 'formula', lines: [`${left} = ?`] },
        options: s.items.map((x) => T(x, x)),
        monoOptions: true,
        answer: s.answer,
        solution: T(
          `Regel von De Morgan: Beim Auflösen der Klammer wird jeder Eingang verneint, und ${and ? 'aus UND wird ODER' : 'aus ODER wird UND'}: ${left} = ${right}.`,
          `De Morgan’s law: when you remove the brackets, every input is inverted and ${and ? 'AND becomes OR' : 'OR becomes AND'}: ${left} = ${right}.`,
        ),
      };
    }
    case 11: {
      // Vereinfachte Form
      const t = shrinkable(rand);
      const m = minimize(t);
      const good = termsText(m);
      const wrong: string[] = [];
      for (let k = 0; wrong.length < 3 && k < 90; k++) {
        const w = m.map((x) => [...x]) as Term[];
        const i = Math.floor(rand() * w.length);
        const set = w[i]!.flatMap((v, p) => (v !== null ? [p] : []));
        const p = pick(rand, set);
        if (rand() < 0.65 || termSize(w[i]!) < 2) w[i] = bend(w[i]!, p);
        else w[i]![p] = null;
        const txt = termsText(w);
        // möglichst nur Formeln, die sich selbst nicht weiter kürzen lassen
        const tidy = k > 40 || termsText(minimize(termsTable(w, 3))) === txt;
        if (tidy && tableCode(termsTable(w, 3)) !== tableCode(t) && !wrong.includes(txt)) wrong.push(txt);
      }
      const s = shuffle([good, ...wrong], rand);
      return {
        ...base,
        question: T('Welche vereinfachte Formel passt zu dieser Tafel?', 'Which simplified formula matches this table?'),
        material: { type: 'table', n: 3, table: t, mark: null },
        options: s.items.map((x) => T(x, x)),
        monoOptions: true,
        answer: s.answer,
        solution: T(
          `Im KV-Diagramm lassen sich die ${t.filter(Boolean).length} Einsen zu ${m.length === 1 ? 'einem Block' : `${m.length} Blöcken`} zusammenfassen: X = ${good}.`,
          `In the Karnaugh map the ${t.filter(Boolean).length} ones form ${m.length === 1 ? 'one block' : `${m.length} blocks`}: X = ${good}.`,
        ),
      };
    }
    default: {
      // NAND-Gatter zählen
      const g = pick(rand, NAND_GOALS);
      const k = g.solution.nodes.filter((x) => x.type === 'nand').length;
      const name = gateInfo(g.id).name;
      return {
        ...base,
        question: T(`Wie viele NAND-Gatter mit zwei Eingängen braucht man mindestens für ${name.de}?`, `How many two-input NAND gates do you need at least for ${name.en}?`),
        material: { type: 'formula', lines: [gateInfo(g.id).formula] },
        options: null,
        answer: k,
        solution: T(`${joinSteps(g.steps.map((x) => x.de))}. ${g.why.de} Das sind ${k} NAND.`, `${joinSteps(g.steps.map((x) => x.en))}. ${g.why.en} That makes ${k} NAND.`),
      };
    }
  }
}

export function parseAnswer(input: string): number | null {
  const raw = input.trim().replace(/\s/g, '').replace(',', '.');
  return /^\d+(\.\d+)?$/.test(raw) ? Number(raw) : null;
}

export function checkTask(task: GateTask, input: string): 'ok' | 'wrong' | 'invalid' {
  const v = parseAnswer(input);
  if (v === null) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return v === task.answer ? 'ok' : 'wrong';
}

/** Zeile der Tafel zur Schalterstellung (für die Anzeige). */
export const currentRow = (inputs: readonly number[], n: number): number => rowIndex(inputs.slice(0, n));
