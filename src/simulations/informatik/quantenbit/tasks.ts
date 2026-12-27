/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, joinThousands, seededRandom } from '../../../sim-core';
import { BASIS_STATES, ENTANGLED, KET_ONE, KET_ZERO, PRODUCTS, same, txt, type Txt } from './data';
import { amplitudeCount, applyGate, applyPairOp, bobAfter, finalState, fromAngle, GATES, probabilities, type AliceAction, type Gate, type Pair, type Qubit } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export type Figure = { type: 'arrow'; state: Qubit } | { type: 'gates'; start: string; gates: Gate[] } | { type: 'pair'; state: Pair };

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antwortmöglichkeiten; ohne sie wird eine Zahl erwartet. */
  options?: Txt[];
  /** Nummer der richtigen Antwort (ab 0) bzw. die Zahl. */
  answer: number;
  solution: Txt;
  photo: ImageKey;
  figure?: Figure;
}

type Body = Omit<Task, 'n' | 'kind' | 'level'>;
type Rand = () => number;

const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;
const both = (f: (l: 'de' | 'en') => string): Txt => ({ de: f('de'), en: f('en') });
const nf = (x: number, digits: number, l: 'de' | 'en') => formatNumber(x, l, { decimals: digits });
const asPercent = (p: number): number => Math.round(p * 1000) / 10;

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

function choice(correct: Txt, wrong: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = shuffle([correct, ...wrong.slice(0, 3)], rand);
  return { options, answer: options.indexOf(correct) };
}

/** Text, der Dezimalzahlen in Zustandsnamen für Englisch mit Punkt schreibt. */
const named = (name: string): Txt => ({ de: name, en: name.replace(/(\d),(\d)/g, '$1.$2') });

const ANGLES = [0, 30, 45, 60, 90, 120, 135, 150, 180, -30, -45, -60] as const;

function angleTask(rand: Rand): Body {
  const deg = pick(ANGLES, rand);
  const q = fromAngle(deg);
  const p = asPercent(probabilities(q)[1]);
  return {
    question: both((l) =>
      l === 'de'
        ? `Der Pfeil eines Qubits steht bei ${nf(deg, 0, l)}° zur |0⟩-Richtung. Mit welcher Wahrscheinlichkeit (in Prozent) ergibt eine Messung die 1?`
        : `The arrow of a qubit is at ${nf(deg, 0, l)}° to the |0⟩ direction. With which probability (in percent) does a measurement give 1?`,
    ),
    answer: p,
    solution: both((l) => (l === 'de' ? `b = sin ${nf(deg, 0, l)}° = ${nf(q[1], 3, l)}; b² = ${nf(p, 1, l)} %.` : `b = sin ${nf(deg, 0, l)}° = ${nf(q[1], 3, l)}; b² = ${nf(p, 1, l)} %.`)),
    photo: 'kompass',
    figure: { type: 'arrow', state: q },
  };
}

const PAIRS: readonly [number, number][] = [
  [0.6, 0.8],
  [0.8, 0.6],
  [0.28, 0.96],
  [0.96, 0.28],
];

function amplitudeTask(rand: Rand, round: number): Body {
  const [x, y] = PAIRS[round % PAIRS.length]!;
  const a = rand() < 0.4 ? -x : x;
  const b = rand() < 0.4 ? -y : y;
  const bit = rand() < 0.5 ? 0 : 1;
  const value = bit ? b : a;
  const p = asPercent(value * value);
  const term = (l: 'de' | 'en') => `${a < 0 ? '−' : ''}${nf(Math.abs(a), 2, l)}·|0⟩ ${b < 0 ? '−' : '+'} ${nf(Math.abs(b), 2, l)}·|1⟩`;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Qubit hat den Zustand ${term(l)}. Mit welcher Wahrscheinlichkeit (in Prozent) ergibt die Messung ${bit}?`
        : `A qubit is in the state ${term(l)}. With which probability (in percent) does the measurement give ${bit}?`,
    ),
    answer: p,
    solution: both((l) =>
      l === 'de' ? `Quadrat der Amplitude von |${bit}⟩: ${nf(Math.abs(value), 2, l)}² = ${nf(p, 2, l)} %. Das Vorzeichen spielt dabei keine Rolle.` : `Square of the amplitude of |${bit}⟩: ${nf(Math.abs(value), 2, l)}² = ${nf(p, 2, l)} %. The sign does not matter here.`,
    ),
    photo: 'muenze',
    figure: { type: 'arrow', state: [a, b] },
  };
}

/** Kombinationen aus Ausgangszustand und Gatter, deren Ergebnis ohne Vorzeichenwechsel in der Liste steht. */
export const GATE_CASES: readonly (readonly [number, Gate, number])[] = BASIS_STATES.flatMap((s, i) =>
  GATES.flatMap((g) => {
    const r = applyGate(g, s.state);
    const j = BASIS_STATES.findIndex((t) => Math.abs(t.state[0] - r[0]) < 1e-9 && Math.abs(t.state[1] - r[1]) < 1e-9);
    return j >= 0 ? [[i, g, j] as const] : [];
  }),
);

function gateTask(rand: Rand, round: number): Body {
  const [i, g, j] = GATE_CASES[(round * 5 + Math.floor(rand() * 2)) % GATE_CASES.length]!;
  const from = BASIS_STATES[i]!;
  const opts = BASIS_STATES.map((s) => same(s.name));
  const order = shuffle([0, 1, 2, 3], rand);
  return {
    question: both((l) => (l === 'de' ? `Ein Qubit ist im Zustand ${from.name}. Welcher Zustand entsteht durch das Gatter ${g}?` : `A qubit is in the state ${from.name}. Which state results from the gate ${g}?`)),
    options: order.map((k) => opts[k]!),
    answer: order.indexOf(j),
    solution: both((l) =>
      l === 'de'
        ? `${g === 'X' ? 'X tauscht die Amplituden' : g === 'Z' ? 'Z dreht das Vorzeichen der |1⟩-Amplitude um' : 'H rechnet (a + b)/√2 und (a − b)/√2'}: Es entsteht ${BASIS_STATES[j]!.name}.`
        : `${g === 'X' ? 'X swaps the amplitudes' : g === 'Z' ? 'Z flips the sign of the |1⟩ amplitude' : 'H takes (a + b)/√2 and (a − b)/√2'}: the result is ${BASIS_STATES[j]!.name}.`,
    ),
    photo: 'schalter',
    figure: { type: 'gates', start: from.name, gates: [g] },
  };
}

function againTask(rand: Rand): Body {
  const bit = rand() < 0.5 ? 0 : 1;
  const state = rand() < 0.5 ? '(|0⟩ + |1⟩)/√2' : '(|0⟩ − |1⟩)/√2';
  const correct = txt(`Sicher wieder ${bit}`, `${bit} again, for certain`);
  return {
    question: txt(`Ein Qubit im Zustand ${state} wird gemessen, das Ergebnis ist ${bit}. Was liefert eine zweite Messung sofort danach?`, `A qubit in the state ${state} is measured and gives ${bit}. What does a second measurement immediately afterwards give?`),
    ...choice(
      correct,
      [txt(`Sicher ${1 - bit}`, `${1 - bit} for certain`), txt('Wieder zu je 50 % 0 oder 1', 'Again 0 or 1 with 50 % each'), txt('0 und 1 zugleich', '0 and 1 at once')],
      rand,
    ),
    solution: txt(`Die erste Messung macht den Zustand zu |${bit}⟩. Darum ist die zweite Messung sicher ${bit}.`, `The first measurement turns the state into |${bit}⟩. So the second measurement gives ${bit} for certain.`),
    photo: 'thermometer',
  };
}

function countTask(rand: Rand, round: number): Body {
  const n = pick([200, 400, 1000, 2000] as const, rand);
  const p = [0.25, 0.5, 0.75, 0.36, 0.64][(round + Math.floor(rand() * 2)) % 5]!;
  const pc = p * 100;
  return {
    question: both((l) =>
      l === 'de'
        ? `${nf(n, 0, l)} gleich vorbereitete Qubits liefern jeweils mit ${nf(pc, 0, l)} % Wahrscheinlichkeit die 1. Wie viele Einsen erwartet man ungefähr?`
        : `${nf(n, 0, l)} identically prepared qubits each give 1 with a probability of ${nf(pc, 0, l)} %. About how many ones do you expect?`,
    ),
    answer: Math.round(n * p),
    solution: both((l) => (l === 'de' ? `${nf(n, 0, l)} · ${nf(p, 2, l)} = ${nf(n * p, 0, l)}. Tatsächlich schwankt die Zahl etwas um diesen Wert.` : `${nf(n, 0, l)} · ${nf(p, 2, l)} = ${nf(n * p, 0, l)}. The actual number varies a little around it.`)),
    photo: 'wuerfel',
  };
}

interface Concept {
  q: Txt;
  right: Txt;
  wrong: Txt[];
  why: Txt;
}

export const CONCEPTS: Concept[] = [
  {
    q: txt('Was unterscheidet ein Qubit von einem klassischen Bit?', 'What makes a qubit different from a classical bit?'),
    right: txt('Es hat Amplituden für 0 und 1; eine Messung liefert aber nur eines davon.', 'It has amplitudes for 0 and 1, but a measurement gives only one of them.'),
    wrong: [txt('Eine Messung liefert 0 und 1 zugleich.', 'A measurement gives 0 and 1 at once.'), txt('Es kann drei Werte annehmen: 0, 1 und 2.', 'It can take three values: 0, 1 and 2.'), txt('Man kann es beliebig oft messen, ohne es zu ändern.', 'It can be measured any number of times without changing it.')],
    why: txt('Vor der Messung beschreiben Amplituden den Zustand, danach gibt es genau ein Ergebnis.', 'Before measuring, amplitudes describe the state; afterwards there is exactly one result.'),
  },
  {
    q: txt('Welche Bedingung erfüllen die Amplituden a und b eines Qubits?', 'Which condition do the amplitudes a and b of a qubit satisfy?'),
    right: txt('a² + b² = 1', 'a² + b² = 1'),
    wrong: [txt('a + b = 1', 'a + b = 1'), txt('a · b = 1', 'a · b = 1'), txt('a² − b² = 0', 'a² − b² = 0')],
    why: txt('a² und b² sind Wahrscheinlichkeiten, zusammen 100 %. Die Amplituden selbst dürfen negativ sein.', 'a² and b² are probabilities that add up to 100 %. The amplitudes themselves may be negative.'),
  },
  {
    q: txt('Was passiert bei zwei H-Gattern hintereinander auf |0⟩?', 'What happens with two H gates in a row on |0⟩?'),
    right: txt('Das Qubit ist wieder sicher |0⟩.', 'The qubit is |0⟩ again for certain.'),
    wrong: [txt('0 und 1 sind wieder je 50 % wahrscheinlich.', '0 and 1 are equally likely again.'), txt('Das Qubit ist sicher |1⟩.', 'The qubit is |1⟩ for certain.'), txt('Der Zustand geht dabei verloren.', 'The state gets lost.')],
    why: txt('Die Amplituden für |1⟩ löschen sich aus (Interferenz). Zwei Münzwürfe hätten das nicht.', 'The amplitudes for |1⟩ cancel (interference). Two coin tosses would not do this.'),
  },
  {
    q: txt('Wofür ist ein Quantencomputer nach heutigem Wissen besonders interessant?', 'For what is a quantum computer especially interesting according to present knowledge?'),
    right: txt('Für wenige besondere Aufgaben wie das Zerlegen großer Zahlen', 'For a few special tasks such as factoring large numbers'),
    wrong: [txt('Für jede Rechnung, weil er alles schneller rechnet', 'For every calculation because it is faster at everything'), txt('Zum Speichern großer Videodateien', 'For storing large video files'), txt('Zum Schreiben von Texten', 'For writing texts')],
    why: txt('Schnellere Verfahren sind nur für bestimmte Aufgaben bekannt.', 'Faster methods are known only for certain tasks.'),
  },
  {
    q: txt('Zwei Qubits sind verschränkt. Was kann Alice damit tun?', 'Two qubits are entangled. What can Alice do with this?'),
    right: txt('Keine Nachricht an Bob senden; nur beim Vergleich zeigen sich Zusammenhänge.', 'Send no message to Bob; the link only shows when results are compared.'),
    wrong: [txt('Bob sofort eine 1 schicken', 'Send Bob a 1 instantly'), txt('Bobs Messergebnis vorher aussuchen', 'Choose Bob’s result in advance'), txt('Bobs Qubit auslesen, ohne ihn zu fragen', 'Read Bob’s qubit without asking')],
    why: txt('Bobs Wahrscheinlichkeiten hängen nicht davon ab, was Alice tut.', 'Bob’s probabilities do not depend on what Alice does.'),
  },
  {
    q: txt('Warum ist das Pfeilbild auf dem Kreis nur ein Lernmodell?', 'Why is the arrow picture on the circle only a teaching model?'),
    right: txt('Die vollständige Beschreibung braucht komplexe Zahlen.', 'The full description needs complex numbers.'),
    wrong: [txt('Weil Qubits nur in Gedanken existieren', 'Because qubits exist only in the mind'), txt('Weil Wahrscheinlichkeiten bei Qubits nicht vorkommen', 'Because qubits have no probabilities'), txt('Weil ein Qubit nur 0 sein kann', 'Because a qubit can only be 0')],
    why: txt('Mit komplexen Amplituden braucht man die Bloch-Kugel; der reelle Kreis ist nur ein Ausschnitt.', 'With complex amplitudes one needs the Bloch sphere; the real circle is just a slice.'),
  },
];

function conceptTask(rand: Rand, round: number): Body {
  const c = CONCEPTS[round % CONCEPTS.length]!;
  return { question: c.q, ...choice(c.right, c.wrong, rand), solution: c.why, photo: (['chip', 'lupe', 'filter', 'server', 'brief', 'wellen'] as const)[round % CONCEPTS.length]! };
}

function circuitTask(rand: Rand, round: number): Body {
  const start = rand() < 0.5 ? KET_ZERO : KET_ONE;
  const length = 2 + (round % 3);
  const gates: Gate[] = Array.from({ length }, () => pick(GATES, rand));
  if (!gates.includes('H')) gates[Math.floor(rand() * length)] = 'H';
  const end = finalState(start.state, gates);
  const p = asPercent(probabilities(end)[1]);
  return {
    question: txt(`Auf ${start.name} wirken nacheinander die Gatter ${gates.join(', ')}. Mit welcher Wahrscheinlichkeit (in Prozent) ergibt die Messung dann 1?`, `The gates ${gates.join(', ')} act on ${start.name} one after another. With which probability (in percent) does the measurement then give 1?`),
    answer: p,
    solution: both((l) => {
      let q = start.state;
      const steps = gates.map((g) => {
        q = applyGate(g, q);
        return `${g}: (${nf(q[0], 3, l)} | ${nf(q[1], 3, l)})`;
      });
      return l === 'de' ? `Schritt für Schritt (Amplitude a | b): ${steps.join(', ')}. Also P(1) = ${nf(p, 1, l)} %.` : `Step by step (amplitude a | b): ${steps.join(', ')}. So P(1) = ${nf(p, 1, l)} %.`;
    }),
    photo: 'filter',
    figure: { type: 'gates', start: start.name, gates },
  };
}

function middleTask(rand: Rand, round: number): Body {
  const start = rand() < 0.5 ? 0 : 1;
  const measure = round % 2 === 0;
  const flip = round % 4 >= 2;
  const x = flip ? ', X' : '';
  // ohne Messung heben sich die beiden H auf; X kehrt das Ergebnis um
  let p0: number;
  if (measure) p0 = 0.5;
  else {
    const end = finalState(start ? [0, 1] : [1, 0], flip ? ['H', 'H', 'X'] : ['H', 'H']);
    p0 = probabilities(end)[0];
  }
  const p = asPercent(p0);
  const path = (l: 'de' | 'en') => (measure ? `|${start}⟩, H, ${l === 'de' ? 'messen' : 'measure'}, H${x}, ${l === 'de' ? 'messen' : 'measure'}` : `|${start}⟩, H, H${x}, ${l === 'de' ? 'messen' : 'measure'}`);
  return {
    question: both((l) => (l === 'de' ? `Ablauf: ${path(l)}. Mit welcher Wahrscheinlichkeit (in Prozent) ist das letzte Ergebnis 0?` : `Sequence: ${path(l)}. With which probability (in percent) is the last result 0?`)),
    answer: p,
    solution: measure
      ? txt('Die Messung in der Mitte macht den Zustand zu |0⟩ oder |1⟩. Das zweite H verteilt dann wieder 50:50.', 'The measurement in the middle turns the state into |0⟩ or |1⟩. The second H then splits 50:50 again.')
      : txt(`Die beiden H heben sich auf, der Zustand ist wieder |${start}⟩${flip ? `, X macht daraus |${1 - start}⟩` : ''}. Also ${p} % für 0.`, `The two H cancel, the state is |${start}⟩ again${flip ? `, X turns it into |${1 - start}⟩` : ''}. So ${p} % for 0.`),
    photo: 'luft',
  };
}

function entangledTask(rand: Rand, round: number): Body {
  const e = ENTANGLED[round % ENTANGLED.length]!;
  const wrong = shuffle(PRODUCTS, rand).slice(0, 3);
  const all = shuffle([e, ...wrong], rand);
  return {
    question: txt('Welcher dieser Zwei-Qubit-Zustände ist verschränkt (kein Produkt aus zwei einzelnen Qubits)?', 'Which of these two-qubit states is entangled (not a product of two single qubits)?'),
    options: all.map((s) => named(s.name)),
    answer: all.indexOf(e),
    solution: both((l) =>
      l === 'de'
        ? `Für die Amplituden c00, c01, c10, c11 ist c00·c11 − c01·c10 bei ${named(e.name)[l]} nicht 0, bei allen anderen ist es 0.`
        : `For the amplitudes c00, c01, c10, c11 the value c00·c11 − c01·c10 is not 0 for ${named(e.name)[l]}, for all others it is 0.`,
    ),
    photo: 'quantenchip',
  };
}

function cnotTask(rand: Rand, round: number): Body {
  const first = round % 3; // 0: nur CNOT, 1: X bei Alice vorher, 2: X bei Bob vorher
  const startBits = Math.floor(rand() * 4);
  let state: Pair = [0, 1, 2, 3].map((k) => (k === startBits ? 1 : 0)) as unknown as Pair;
  if (first === 1) state = applyPairOp('X1', state);
  if (first === 2) state = applyPairOp('X2', state);
  state = applyPairOp('CN', state);
  const end = state.findIndex((c) => c === 1);
  const names = ['|00⟩', '|01⟩', '|10⟩', '|11⟩'];
  const pre = (l: 'de' | 'en') => (first === 0 ? '' : first === 1 ? (l === 'de' ? 'zuerst X bei Alice, dann ' : 'first X for Alice, then ') : l === 'de' ? 'zuerst X bei Bob, dann ' : 'first X for Bob, then ');
  return {
    question: both((l) =>
      l === 'de' ? `Start ${names[startBits]} (erstes Bit Alice, zweites Bob): ${pre(l)}CNOT (Alice steuert). Welcher Zustand entsteht?` : `Start ${names[startBits]} (first bit Alice, second Bob): ${pre(l)}CNOT (Alice controls). Which state results?`,
    ),
    options: names.map(same),
    answer: end,
    solution: txt(`CNOT dreht Bobs Bit nur um, wenn Alices Bit 1 ist. Das Ergebnis ist ${names[end]}.`, `CNOT flips Bob’s bit only if Alice’s bit is 1. The result is ${names[end]}.`),
    photo: 'schalter',
    figure: { type: 'pair', state: [0, 1, 2, 3].map((k) => (k === startBits ? 1 : 0)) as unknown as Pair },
  };
}

function sizeTask(rand: Rand, round: number): Body {
  const n = 2 + ((round + Math.floor(rand() * 2)) % 11);
  const c = Number(amplitudeCount(n));
  return {
    question: txt(`Wie viele Amplituden braucht man, um ${n} Qubits vollständig zu beschreiben?`, `How many amplitudes are needed to describe ${n} qubits completely?`),
    answer: c,
    solution: txt(`2^${n} = ${c}. Gemessen erhält man trotzdem nur ${n} Bits.`, `2^${n} = ${c}. A measurement still gives only ${n} bits.`),
    photo: 'server',
  };
}

const BOB_STATES: { name: string; state: Pair }[] = [
  { name: ENTANGLED[0]!.name, state: ENTANGLED[0]!.state },
  { name: ENTANGLED[4]!.name, state: ENTANGLED[4]!.state },
  { name: ENTANGLED[2]!.name, state: ENTANGLED[2]!.state },
  { name: PRODUCTS[2]!.name, state: PRODUCTS[2]!.state },
];
const ACTION_TEXT: Record<AliceAction, Txt> = {
  nothing: txt('tut nichts', 'does nothing'),
  X: txt('wendet X auf ihr Qubit an', 'applies X to her qubit'),
  Z: txt('wendet Z auf ihr Qubit an', 'applies Z to her qubit'),
  H: txt('wendet H auf ihr Qubit an', 'applies H to her qubit'),
  measure: txt('misst ihr Qubit (Bob kennt das Ergebnis nicht)', 'measures her qubit (Bob does not know the result)'),
};

function bobTask(rand: Rand, round: number): Body {
  const s = BOB_STATES[round % BOB_STATES.length]!;
  const act = pick(['X', 'Z', 'H', 'measure'] as const, rand);
  const p = asPercent(bobAfter(s.state, act));
  const n = named(s.name);
  return {
    question: both((l) =>
      l === 'de' ? `Alice und Bob teilen ${n[l]}. Alice ${ACTION_TEXT[act][l]}. Mit welcher Wahrscheinlichkeit (in Prozent) misst Bob die 1?` : `Alice and Bob share ${n[l]}. Alice ${ACTION_TEXT[act][l]}. With which probability (in percent) does Bob measure 1?`,
    ),
    answer: p,
    solution: both((l) =>
      l === 'de' ? `Bobs Wahrscheinlichkeit für 1 ist c01² + c11² = ${nf(p, 1, l)} %, egal was Alice tut.` : `Bob’s probability for 1 is c01² + c11² = ${nf(p, 1, l)} %, whatever Alice does.`,
    ),
    photo: 'brief',
  };
}

const BUILDERS: ((rand: Rand, round: number) => Body)[] = [
  angleTask,
  amplitudeTask,
  gateTask,
  againTask,
  countTask,
  conceptTask,
  circuitTask,
  middleTask,
  entangledTask,
  cnotTask,
  sizeTask,
  bobTask,
];

export function makeTask(n: number): Task {
  const nr = Number.isFinite(n) ? Math.max(1, Math.min(999, Math.floor(n))) : 1;
  const kind = (nr - 1) % TASK_COUNT;
  const round = Math.floor((nr - 1) / TASK_COUNT);
  const rand = seededRandom(nr * 7907 + 101);
  rand();
  return { n: nr, kind, level: kind < 6 ? 'basic' : 'advanced', ...BUILDERS[kind]!(rand, round) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

export function checkTask(task: Task, answer: string): Verdict {
  answer = joinThousands(answer, task.answer);
  const s = String(answer).trim();
  if (task.options) {
    const i = /^\d$/.test(s) ? Number(s) - 1 : -1;
    if (i < 0 || i >= task.options.length) return 'invalid';
    return i === task.answer ? 'ok' : 'wrong';
  }
  const t = s.replace(/\s/g, '').replace('%', '').replace(',', '.').replace('−', '-');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return 'invalid';
  return Math.abs(Number(t) - task.answer) < 0.06 ? 'ok' : 'wrong';
}
