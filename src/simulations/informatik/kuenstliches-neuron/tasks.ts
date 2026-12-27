/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar);
 * Lösungen rechnet derselbe Kern aus wie in den Ansichten. Bei zwei Arten
 * stellt man das Neuron selbst ein, die Antwort ist die Liste seiner Werte.
 */
import { seededRandom } from '../../../sim-core';
import { learnNeuronFrom, neuronOutput, separableByLine, tidy, weightedSum, type Neuron, type NeuronExample } from '../../../sim-core/info';
import { casesOf, SCENES, sceneOf, setOf, txt, type PointSet, type Txt } from './data';
import { neuronOf, parseSetting, settingText, wrongCases } from './model';

export const TASK_COUNT = 12;

export interface TuneGoal {
  inputs: readonly Txt[];
  rows: readonly NeuronExample[];
  /** Musterlösung als Kurztext. */
  model: string;
}
export interface NeuronTask {
  n: number;
  /** Art der Aufgabe 1 … TASK_COUNT. */
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Neuron, das gezeichnet wird, mit Eingaben. */
  sketch: { n: Neuron; x: readonly number[] } | null;
  /** Kleine Diagramme A, B, C. */
  planes: readonly PointSet[] | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  tune: TuneGoal | null;
  solution: Txt;
}

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}
/** Zahl für beide Sprachen, mit echtem Minuszeichen. */
export const num = (x: number): Txt => {
  const s = String(tidy(x)).replace('-', '−');
  return txt(s.replace('.', ','), s);
};
const both = (f: (lang: 'de' | 'en') => string): Txt => txt(f('de'), f('en'));
const inTerm = (x: number, lang: 'de' | 'en') => (x < 0 ? `(${num(x)[lang]})` : num(x)[lang]);
const terms = (n: Pick<Neuron, 'w'>, x: readonly number[], lang: 'de' | 'en') => n.w.map((w, i) => `${i ? inTerm(w, lang) : num(w)[lang]} · ${num(x[i]!)[lang]}`).join(' + ');
const values = (n: Neuron, lang: 'de' | 'en') => [...n.w.map((w, i) => `w${'₁₂₃'[i]} = ${num(w)[lang]}`), `S = ${num(n.s)[lang]}`].join(', ');

interface Fact {
  q: Txt;
  /** Die erste Antwort ist die richtige. */
  items: [Txt, Txt, Txt];
  why: Txt;
}
const WORDS: Fact[] = [
  {
    q: txt('Wann ändern sich beim Lernen die Gewichte?', 'When do the weights change during learning?'),
    items: [txt('Nur wenn die Ausgabe falsch war.', 'Only if the output was wrong.'), txt('Bei jedem Beispiel.', 'With every example.'), txt('Nur wenn die Ausgabe richtig war.', 'Only if the output was correct.')],
    why: txt('Der Fehler ist Soll minus Ausgabe. Stimmt die Ausgabe, ist er 0, und nichts ändert sich.', 'The error is target minus output. If the output is correct, it is 0 and nothing changes.'),
  },
  {
    q: txt('Was bewirkt ein negatives Gewicht?', 'What does a negative weight do?'),
    items: [txt('Diese Eingabe macht die Summe kleiner.', 'This input makes the sum smaller.'), txt('Diese Eingabe wird nicht beachtet.', 'This input is ignored.'), txt('Die Ausgabe ist immer 0.', 'The output is always 0.')],
    why: txt('Eingabe 1 mal negatives Gewicht wird abgezogen: Die Eingabe bremst. Nicht beachtet wird sie bei Gewicht 0.', 'Input 1 times a negative weight is subtracted: the input slows things down. It is ignored if the weight is 0.'),
  },
  {
    q: txt('Der Schwellenwert wird größer. Was passiert mit der Ausgabe?', 'The threshold gets larger. What happens to the output?'),
    items: [txt('Sie ist seltener 1, denn die Summe muss größer sein.', 'It is 1 less often because the sum has to be larger.'), txt('Sie ist häufiger 1.', 'It is 1 more often.'), txt('Sie ändert sich nie.', 'It never changes.')],
    why: txt('Ausgabe 1 gibt es erst, wenn die Summe den Schwellenwert erreicht.', 'The output is 1 only when the sum reaches the threshold.'),
  },
  {
    q: txt('Was tut ein künstliches Neuron?', 'What does an artificial neuron do?'),
    items: [
      txt('Es multipliziert, addiert und vergleicht Zahlen.', 'It multiplies, adds and compares numbers.'),
      txt('Es denkt über die Eingaben nach.', 'It thinks about the inputs.'),
      txt('Es fragt Menschen nach der Antwort.', 'It asks people for the answer.'),
    ],
    why: txt('Ein künstliches Neuron ist ein kleiner Rechenschritt. Der Name erinnert nur an Nervenzellen.', 'An artificial neuron is a small calculation. Only its name recalls nerve cells.'),
  },
];
const DEEP: Fact[] = [
  {
    q: txt('Warum kann ein einzelnes Neuron XOR nicht lernen?', 'Why can a single neuron not learn XOR?'),
    items: [txt('Keine Gerade trennt die beiden Gruppen.', 'No line separates the two groups.'), txt('Es bekommt zu wenige Runden.', 'It gets too few rounds.'), txt('XOR hat keine Regel.', 'XOR has no rule.')],
    why: txt('Ein Neuron teilt die Ebene mit einer Geraden. Bei XOR liegen gleiche Ausgaben über Kreuz.', 'A neuron divides the plane with one line. With XOR, equal outputs lie crosswise.'),
  },
  {
    q: txt('Wohin verschiebt sich die Trenngerade, wenn nur S wächst (w₁ und w₂ positiv)?', 'Where does the dividing line move if only S grows (w₁ and w₂ positive)?'),
    items: [txt('Parallel nach rechts oben.', 'Parallel to the upper right.'), txt('Sie dreht sich um den Ursprung.', 'It rotates around the origin.'), txt('Parallel nach links unten.', 'Parallel to the lower left.')],
    why: txt('Die Gewichte bestimmen die Richtung, der Schwellenwert den Abstand vom Ursprung.', 'The weights set the direction, the threshold sets the distance from the origin.'),
  },
  {
    q: txt('Warum nimmt man in großen Netzen meist keine Stufenfunktion?', 'Why do large networks usually not use the step function?'),
    items: [
      txt('Ihre Steigung ist fast überall 0; daraus lässt sich keine Richtung zum Lernen ablesen.', 'Its slope is 0 almost everywhere, so it gives no direction for learning.'),
      txt('Sie ist zu schwer zu berechnen.', 'It is too hard to compute.'),
      txt('Sie liefert Zahlen über 1.', 'It gives numbers above 1.'),
    ],
    why: txt('Bei Gradient Descent zeigt die Steigung, wie sich eine kleine Änderung auswirkt. Bei Sigmoid und ReLU gibt es sie.', 'In gradient descent the slope shows the effect of a small change. Sigmoid and ReLU have one.'),
  },
  {
    q: txt('Was gilt für die Lernregel, wenn eine Gerade die Gruppen trennt?', 'What is true of the learning rule if a line separates the groups?'),
    items: [
      txt('Sie findet nach endlich vielen Änderungen eine trennende Gerade.', 'It finds a separating line after finitely many changes.'),
      txt('Sie findet immer die Gerade mit dem größten Abstand.', 'It always finds the line with the largest distance.'),
      txt('Sie braucht immer genau eine Runde.', 'It always needs exactly one round.'),
    ],
    why: txt(
      'Das ist ein bewiesener Satz über das Perzeptron. Welche der vielen Geraden herauskommt, hängt vom Start und der Reihenfolge ab.',
      'This is a proven theorem about the perceptron. Which of the many lines results depends on the start and the order.',
    ),
  },
];
export const taskFacts = { WORDS, DEEP };

const cases2 = (id: string) => setOf(id).rows;
const EASY: TuneGoal[] = [
  { inputs: [txt('x₁', 'x₁'), txt('x₂', 'x₂')], rows: cases2('und'), model: '1 1 1.5' },
  { inputs: [txt('x₁', 'x₁'), txt('x₂', 'x₂')], rows: cases2('oder'), model: '1 1 0.5' },
  { inputs: [txt('x₁', 'x₁'), txt('x₂', 'x₂')], rows: cases2('und').map((r) => ({ ...r, t: r.id === '10' ? 1 : 0 })), model: '1 -1 0.5' },
];
const EASY_WORDS: Txt[] = [
  txt('Stelle das Neuron so ein, dass es UND berechnet: Ausgabe 1 nur, wenn beide Eingaben 1 sind.', 'Set the neuron so that it computes AND: output 1 only if both inputs are 1.'),
  txt('Stelle das Neuron so ein, dass es ODER berechnet: Ausgabe 1, wenn mindestens eine Eingabe 1 ist.', 'Set the neuron so that it computes OR: output 1 if at least one input is 1.'),
  txt('Stelle das Neuron so ein, dass es „x₁, aber nicht x₂“ berechnet.', 'Set the neuron so that it computes “x₁ but not x₂”.'),
];
export const tuneGoals: { EASY: TuneGoal[]; HARD: TuneGoal[] } = {
  EASY,
  HARD: ['stimmen', 'alarm', 'schirm', 'licht'].map((id) => {
    const s = sceneOf(id);
    return { inputs: s.inputs, rows: casesOf(s), model: s.model.join(' ') };
  }),
};

/** Aufgabe Nr. `n` (1 … 999); die Art wechselt der Reihe nach. */
export function makeTask(n: number): NeuronTask {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const rand = seededRandom(n * 6271 + 17);
  const int = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
  const base = { n, kind, level: (kind <= 6 ? 'basic' : 'advanced') as NeuronTask['level'], sketch: null, planes: null, options: null, answer: 0, tune: null };
  const fact = (f: Fact): NeuronTask => ({ ...base, question: f.q, ...choice(f.items, rand), solution: f.why });
  const nonZero = (lo: number, hi: number): number => {
    let x = 0;
    while (!x) x = int(lo, hi);
    return x;
  };

  switch (kind) {
    case 1: {
      const nn = neuronOf(int(1, 4), nonZero(-3, 3), int(1, 3), int(1, 4));
      const x = [1, int(0, 1), int(0, 1)];
      const sum = weightedSum(nn, x);
      return {
        ...base,
        sketch: { n: nn, x },
        question: txt('Berechne die gewichtete Summe dieses Neurons.', 'Calculate the weighted sum of this neuron.'),
        answer: sum,
        solution: both((l) => `${l === 'de' ? 'Summe' : 'Sum'} = ${terms(nn, x, l)} = ${num(sum)[l]}`),
      };
    }
    case 2: {
      // Alltagsfall: Ausgabe vorhersagen
      const s = SCENES[round % SCENES.length]!;
      const nn = neuronOf(...s.model);
      const rows = casesOf(s);
      const x = rows[int(1, 7)]!.x;
      const out = neuronOutput(nn, x);
      const facts = (l: 'de' | 'en') => s.inputs.map((q, i) => `${q[l]}: ${x[i]}`).join('; ');
      const sum = weightedSum(nn, x);
      return {
        ...base,
        sketch: { n: nn, x },
        question: both((l) => (l === 'de' ? `${s.label.de}: ${facts('de')}. Was gibt das Neuron aus?` : `${s.label.en}: ${facts('en')}. What does the neuron output?`)),
        options: [both((l) => `0: ${s.off[l]}`), both((l) => `1: ${s.on[l]}`)],
        answer: out,
        solution: both((l) => `${l === 'de' ? 'Summe' : 'Sum'}: ${terms(nn, x, l)} = ${num(sum)[l]}. ${num(sum)[l]} ${sum >= nn.s ? '≥' : '<'} ${num(nn.s)[l]}, ${l === 'de' ? 'also Ausgabe' : 'so the output is'} ${out}.`),
      };
    }
    case 3: {
      const w = int(1, 3);
      const list: [Txt, number][] = [
        [txt('UND: beide Eingaben müssen 1 sein', 'AND: both inputs must be 1'), w * 1.5],
        [txt('ODER: mindestens eine Eingabe ist 1', 'OR: at least one input is 1'), w * 0.5],
        [txt('Die Ausgabe ist immer 0', 'The output is always 0'), w * 2.5],
      ];
      const k = int(0, 2);
      const nn = neuronOf(w, w, list[k]![1]);
      const right = list[k]![0];
      return {
        ...base,
        question: both((l) => (l === 'de' ? `Ein Neuron hat ${values(nn, 'de')}. Welche Regel berechnet es?` : `A neuron has ${values(nn, 'en')}. Which rule does it compute?`)),
        ...choice([right, ...list.filter((_, i) => i !== k).map((q) => q[0])], rand),
        solution: both(
          (l) =>
            `${l === 'de' ? 'Mögliche Summen' : 'Possible sums'}: 0, ${num(w)[l]}, ${num(2 * w)[l]}. ${l === 'de' ? `Der Schwellenwert ${num(nn.s).de} wird ${k === 0 ? 'nur mit beiden Eingaben' : k === 1 ? 'schon mit einer Eingabe' : 'nie'} erreicht.` : `The threshold ${num(nn.s).en} is ${k === 0 ? 'reached only with both inputs' : k === 1 ? 'already reached with one input' : 'never reached'}.`}`,
        ),
      };
    }
    case 4: {
      // Richtung der Änderung
      const t = int(0, 1) as 0 | 1;
      const fits = round % 3 === 2;
      const out = fits ? t : 1 - t;
      const items: Txt[] = [txt('w₁ wird größer.', 'w₁ becomes larger.'), txt('w₁ wird kleiner.', 'w₁ becomes smaller.'), txt('w₁ bleibt gleich.', 'w₁ stays the same.')];
      const k = t > out ? 0 : t < out ? 1 : 2;
      return {
        ...base,
        question: both((l) =>
          l === 'de'
            ? `Lernregel: Die Eingabe x₁ ist 1. Das Neuron gibt ${out} aus, gewünscht ist ${t}. Was passiert mit dem Gewicht w₁?`
            : `Learning rule: input x₁ is 1. The neuron outputs ${out}, the target is ${t}. What happens to the weight w₁?`,
        ),
        options: items,
        answer: k,
        solution: both(
          (l) =>
            `${l === 'de' ? 'Fehler' : 'Error'} = ${t} − ${out} = ${num(t - out)[l]}. ${l === 'de' ? (k === 2 ? 'Ohne Fehler ändert sich nichts.' : `Zum Gewicht kommt Lernrate · ${inTerm(t - out, 'de')} · 1 dazu.`) : k === 2 ? 'Without an error nothing changes.' : `Rate · ${inTerm(t - out, 'en')} · 1 is added to the weight.`}`,
        ),
      };
    }
    case 5:
      return fact(WORDS[round % WORDS.length]!);
    case 6: {
      const k = round % EASY.length;
      return { ...base, tune: EASY[k]!, question: EASY_WORDS[k]!, solution: tuneHint(EASY[k]!) };
    }
    case 7: {
      const rate = [0.5, 0.1, 1][int(0, 2)]!;
      const nn = neuronOf(int(-2, 2) / 2, int(-2, 2) / 2, int(-2, 2) / 2);
      const x = [int(2, 9) / 10, int(1, 9) / 10];
      const out = neuronOutput(nn, x);
      const row: NeuronExample = { id: 'q', x, t: out ? 0 : 1 };
      const { error, after } = learnNeuronFrom(nn, row, rate);
      return {
        ...base,
        question: both((l) =>
          l === 'de'
            ? `Lernregel mit Lernrate ${num(rate).de}: w₁ = ${num(nn.w[0]!).de}, Eingabe x₁ = ${num(x[0]!).de}. Die Ausgabe ist ${out}, gewünscht ist ${row.t}. Wie groß ist das neue w₁?`
            : `Learning rule with rate ${num(rate).en}: w₁ = ${num(nn.w[0]!).en}, input x₁ = ${num(x[0]!).en}. The output is ${out}, the target is ${row.t}. What is the new w₁?`,
        ),
        answer: after.w[0]!,
        solution: both((l) => `${l === 'de' ? 'Neues' : 'New'} w₁ = ${num(nn.w[0]!)[l]} + ${num(rate)[l]} · ${inTerm(error, l)} · ${num(x[0]!)[l]} = ${num(after.w[0]!)[l]}`),
      };
    }
    case 8: {
      const nn = { w: [int(1, 4), nonZero(-3, 3)] };
      const x = [int(1, 9) / 10, int(1, 9) / 10];
      const s = weightedSum(nn, x);
      return {
        ...base,
        question: both((l) =>
          l === 'de'
            ? `Ein Neuron hat w₁ = ${num(nn.w[0]!).de} und w₂ = ${num(nn.w[1]!).de}. Bei welchem Schwellenwert liegt der Punkt (${num(x[0]!).de} | ${num(x[1]!).de}) genau auf der Trenngeraden?`
            : `A neuron has w₁ = ${num(nn.w[0]!).en} and w₂ = ${num(nn.w[1]!).en}. For which threshold does the point (${num(x[0]!).en} | ${num(x[1]!).en}) lie exactly on the dividing line?`,
        ),
        answer: s,
        solution: both((l) => `${l === 'de' ? 'Auf der Geraden ist die Summe gleich S' : 'On the line the sum equals S'}: S = ${terms(nn, x, l)} = ${num(s)[l]}`),
      };
    }
    case 9: {
      const b = [1, 2, 4, 5][int(0, 3)]!;
      const at = int(1, 9) / 10;
      const nn = neuronOf(int(1, 4), b, b * at);
      return {
        ...base,
        question: both((l) => (l === 'de' ? `Trenngerade mit ${values(nn, 'de')}. Bei welchem x₂ schneidet sie die x₂-Achse?` : `Dividing line with ${values(nn, 'en')}. At which x₂ does it cross the x₂ axis?`)),
        answer: at,
        solution: both((l) => `${l === 'de' ? 'Auf der x₂-Achse ist x₁ = 0, also' : 'On the x₂ axis x₁ = 0, so'} ${num(b)[l]} · x₂ = ${num(nn.s)[l]}, x₂ = ${num(nn.s)[l]} ${l === 'de' ? ':' : '÷'} ${num(b)[l]} = ${num(at)[l]}`),
      };
    }
    case 10: {
      const good = shuffle(['und', 'oder', 'nund', 'tomaten', 'pflanze'], rand).slice(0, 2);
      const list = shuffle([round % 2 ? 'ausreisser' : 'xor', ...good], rand).map(setOf);
      const k = list.findIndex((s) => !separableByLine(s.rows));
      return {
        ...base,
        planes: list,
        question: txt('Welche Punktmenge kann ein einzelnes Neuron nicht fehlerfrei trennen?', 'Which set of points can a single neuron not separate without mistakes?'),
        options: ['A', 'B', 'C'].map((c) => txt(c, c)),
        answer: k,
        solution: both((l) => (l === 'de' ? `Bei ${'ABC'[k]} trennt keine Gerade die Rauten von den Kreisen. Bei den anderen geht es.` : `In ${'ABC'[k]} no line separates the diamonds from the circles. In the others it works.`)),
      };
    }
    case 11:
      return fact(DEEP[round % DEEP.length]!);
    default: {
      const k = round % tuneGoals.HARD.length;
      const goal = tuneGoals.HARD[k]!;
      const s = sceneOf(['stimmen', 'alarm', 'schirm', 'licht'][k]!);
      return { ...base, tune: goal, question: both((l) => `${s.label[l]}: ${s.goal[l]} ${l === 'de' ? 'Stelle das Neuron ein.' : 'Set the neuron.'}`), solution: tuneHint(goal) };
    }
  }
}
function tuneHint(g: TuneGoal): Txt {
  const n = parseSetting(g.model, g.inputs.length)!;
  return both((l) =>
    l === 'de'
      ? `Zum Beispiel ${values(n, 'de')}. Bremsende Eingaben brauchen ein negatives Gewicht; S liegt über allen Summen, die 0 ergeben sollen.`
      : `For example ${values(n, 'en')}. Inputs that hold back need a negative weight; S lies above all sums that should give 0.`,
  );
}

export type Verdict = 'ok' | 'wrong' | 'invalid';
/** Erster falscher Fall einer eigenen Einstellung; `null`, wenn alles stimmt. */
export function judgeTune(g: TuneGoal, input: string): { row: NeuronExample; count: number } | null {
  const n = parseSetting(input, g.inputs.length);
  const bad = n ? wrongCases(n, g.rows) : [...g.rows];
  return bad.length ? { row: bad[0]!, count: bad.length } : null;
}
/** Prüft die Eingabe: bei Auswahl die Nummer ab 1, bei Einstellungen die Werte, sonst eine Zahl. */
export function checkTask(task: NeuronTask, input: string): Verdict {
  const s = input.trim();
  if (task.tune) return parseSetting(s, task.tune.inputs.length) ? (judgeTune(task.tune, s) ? 'wrong' : 'ok') : 'invalid';
  const t = s.replace(/−/g, '-').replace(',', '.');
  if (!/^-?\d{1,5}(\.\d{1,8})?$/.test(t)) return 'invalid';
  const x = Number(t);
  if (!task.options) return Math.abs(x - task.answer) < 1e-6 ? 'ok' : 'wrong';
  if (!Number.isInteger(x) || x < 1 || x > task.options.length) return 'invalid';
  return x - 1 === task.answer ? 'ok' : 'wrong';
}
export { settingText };
