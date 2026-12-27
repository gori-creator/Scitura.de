/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 * Bei zwei Arten baut man selbst ein Netz, die Antwort ist „n₁ n₂“.
 */
import { seededRandom } from '../../../sim-core';
import { networkSize, tidy } from '../../../sim-core/info';
import { setOf, txt, type Txt } from './data';
import { netName, sizesOf, startCourse, trainTo } from './model';

export const TASK_COUNT = 12;
export const CURVE_EPOCHS = 60;

/** Netz selbst bauen: gesuchte Zahl der Werte und der versteckten Neuronen. */
export interface BuildGoal {
  size: number;
  neurons: number | null;
  layers: 1 | 2;
  /** Musterlösung. */
  model: readonly [number, number];
}
export interface NetTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Ein Neuron mit zwei Eingaben und Bias. */
  neuron: { w: readonly number[]; x: readonly number[]; b: number } | null;
  /** Netzbild mit diesen Schichten. */
  sizes: readonly number[] | null;
  /** Drei Fehlerkurven A, B, C. */
  curves: readonly (readonly number[])[] | null;
  /** Tabelle: Kopfzeile und Zeilen. */
  table: { heads: Txt[]; rows: string[][] } | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  build: BuildGoal | null;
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
function choice(items: readonly Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}
/** Zahl für beide Sprachen, mit echtem Minuszeichen. */
export const num = (x: number): Txt => {
  const s = String(tidy(x)).replace('-', '−');
  return txt(s.replace('.', ','), s);
};
const both = (f: (l: 'de' | 'en') => string): Txt => txt(f('de'), f('en'));
const inTerm = (x: number, l: 'de' | 'en') => (x < 0 ? `(${num(x)[l]})` : num(x)[l]);

interface Fact {
  q: Txt;
  /** Die erste Antwort ist die richtige. */
  items: readonly [Txt, Txt, Txt];
  why: Txt;
}
const WORDS: readonly Fact[] = [
  {
    q: txt('Wo steckt nach dem Training das „Gelernte“ in einem neuronalen Netz?', 'After training, where is what was “learned” stored in a neural network?'),
    items: [
      txt('In den Zahlen für Gewichte und Bias.', 'In the numbers for weights and bias.'),
      txt('In einer Liste mit Wenn-dann-Regeln.', 'In a list of if-then rules.'),
      txt('In einem Text, den jemand geschrieben hat.', 'In a text that somebody wrote.'),
    ],
    why: txt('Training ändert nur Zahlen. Niemand schreibt auf, was ein einzelnes Neuron tun soll.', 'Training only changes numbers. Nobody writes down what a single neuron should do.'),
  },
  {
    q: txt('Wozu gibt es Testpunkte, die beim Training nicht vorkommen?', 'Why are there test points that are not used in training?'),
    items: [
      txt('Sie zeigen, ob das Netz auch bei neuen Daten passt.', 'They show whether the network also fits new data.'),
      txt('Mit ihnen läuft das Training schneller.', 'They make training faster.'),
      txt('Sie ersetzen falsche Trainingspunkte.', 'They replace wrong training points.'),
    ],
    why: txt('Bei den Trainingspunkten kann ein Netz gut sein, obwohl es sie nur nachbildet. Neue Daten decken das auf.', 'A network can do well on the training points although it only copies them. New data reveal that.'),
  },
  {
    q: txt('Was ist eine Epoche?', 'What is an epoch?'),
    items: [txt('Ein Durchgang durch alle Trainingspunkte.', 'One pass through all training points.'), txt('Eine Schicht des Netzes.', 'A layer of the network.'), txt('Ein falsch eingeordneter Punkt.', 'A wrongly sorted point.')],
    why: txt('Nach einer Epoche war jeder Trainingspunkt einmal dran. Meist braucht man viele Epochen.', 'After one epoch every training point has been used once. Usually many epochs are needed.'),
  },
  {
    q: txt('Warum startet das Training mit zufälligen Gewichten?', 'Why does training start with random weights?'),
    items: [
      txt('Sonst rechnen alle Neuronen einer Schicht dasselbe und ändern sich gleich.', 'Otherwise all neurons of a layer compute the same and change in the same way.'),
      txt('Weil der Computer die Aufgabe nicht kennt.', 'Because the computer does not know the task.'),
      txt('Damit das Ergebnis immer gleich ist.', 'So that the result is always the same.'),
    ],
    why: txt('Gleiche Startwerte ergeben gleiche Änderungen. Erst Unterschiede lassen die Neuronen verschiedene Grenzen bilden.', 'Equal starting values give equal changes. Only differences let the neurons form different borders.'),
  },
];
const DEEP: readonly Fact[] = [
  {
    q: txt('Woran erkennst du Überanpassung?', 'How do you recognise overfitting?'),
    items: [
      txt('Der Trainingsfehler sinkt weiter, der Testfehler steigt.', 'The training error keeps falling, the test error rises.'),
      txt('Beide Fehler sinken gleich schnell.', 'Both errors fall equally fast.'),
      txt('Beide Fehler bleiben von Anfang an gleich.', 'Both errors stay the same from the start.'),
    ],
    why: txt('Das Netz passt sich dann auch an Zufälle und Fehler in den Trainingsdaten an.', 'The network then also adapts to chance and mistakes in the training data.'),
  },
  {
    q: txt('Was berechnet Backpropagation?', 'What does backpropagation compute?'),
    items: [
      txt('Die Steigung des Fehlers für jedes Gewicht, von hinten nach vorn.', 'The slope of the error for every weight, from back to front.'),
      txt('Die beste Zahl der Schichten.', 'The best number of layers.'),
      txt('Die Reihenfolge der Trainingspunkte.', 'The order of the training points.'),
    ],
    why: txt(
      'Mit der Kettenregel nutzt jede Schicht Zwischenergebnisse der nächsten. Den Schritt selbst macht dann Gradient Descent.',
      'With the chain rule each layer uses intermediate results of the next one. Gradient descent then takes the step.',
    ),
  },
  {
    q: txt('Ein Netz hat keine versteckte Schicht. Welche Grenze kann es ziehen?', 'A network has no hidden layer. Which border can it draw?'),
    items: [txt('Nur eine Gerade.', 'Only a straight line.'), txt('Einen Kreis.', 'A circle.'), txt('Jede beliebige Kurve.', 'Any curve.')],
    why: txt('Die Ausgabe ist 0,5, wenn die Summe 0 ist. Das ist bei zwei Eingaben die Gleichung einer Geraden.', 'The output is 0.5 if the sum is 0. With two inputs this is the equation of a line.'),
  },
  {
    q: txt('Wie wählt man Einstellungen wie die Lernrate fair aus?', 'How do you choose settings such as the learning rate fairly?'),
    items: [
      txt('Mit eigenen Validierungsdaten; die Testdaten bleiben bis zum Schluss unbenutzt.', 'With separate validation data; the test data stay unused until the end.'),
      txt('Man nimmt die Einstellung mit dem kleinsten Testfehler.', 'Take the setting with the smallest test error.'),
      txt('Man nimmt die Einstellung mit dem kleinsten Trainingsfehler.', 'Take the setting with the smallest training error.'),
    ],
    why: txt('Wer nach dem Testfehler auswählt, passt die Einstellung an die Testdaten an. Dann sind sie nicht mehr neu.', 'If you choose by the test error, you adapt the setting to the test data. Then they are no longer new.'),
  },
];
export const taskFacts = { WORDS, DEEP };

/** Fehlerkurven für „zu klein“, „passend“ und „zu groß“ aus echten Trainingsläufen. */
export const CURVE_RATES = [0.01, 1, 30] as const;
let curveCache: number[][] | null = null;
export function rateCurves(): number[][] {
  curveCache ??= CURVE_RATES.map((rate) => {
    const c = startCourse({ set: setOf('kekse'), n1: 4, n2: 0, kind: 'tanh', rate, seed: 1 });
    trainTo(c, CURVE_EPOCHS);
    return c.train;
  });
  return curveCache;
}
const RATE_WORDS: readonly Txt[] = [txt('viel zu klein', 'far too small'), txt('passend', 'suitable'), txt('viel zu groß', 'far too large')];
const RATE_WHY: readonly Txt[] = [
  txt('Bei winzigen Schritten sinkt der Fehler kaum.', 'With tiny steps the error hardly falls.'),
  txt('Der Fehler sinkt zügig und bleibt klein.', 'The error falls quickly and stays small.'),
  txt('Zu große Schritte springen über gute Werte hinweg; der Fehler bleibt groß oder zackt.', 'Steps that are too large jump over good values; the error stays large or zigzags.'),
];

/** Aufgabe Nr. `n` (1 … 999); die Art wechselt der Reihe nach. */
export function makeTask(n: number): NetTask {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const rand = seededRandom(n * 5279 + 31);
  const int = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
  const base = { n, kind, level: (kind <= 6 ? 'basic' : 'advanced') as NetTask['level'], neuron: null, sizes: null, curves: null, table: null, options: null, answer: 0, build: null };
  const fact = (f: Fact): NetTask => ({ ...base, question: f.q, ...choice(f.items, rand), solution: f.why });
  const count = (sizes: readonly number[], l: 'de' | 'en') =>
    sizes
      .slice(1)
      .map((m, k) => `${m} · (${sizes[k]} + 1)`)
      .join(' + ') + ` = ${networkSize(sizes)}. ${l === 'de' ? 'Die + 1 steht für den Bias.' : 'The + 1 stands for the bias.'}`;

  switch (kind) {
    case 1: {
      const w = [int(1, 6) / 2, -int(1, 6) / 2];
      const x = [int(-2, 2), int(1, 2)];
      const b = int(-3, 3) / 2;
      const z = tidy(w[0]! * x[0]! + w[1]! * x[1]! + b);
      return {
        ...base,
        neuron: { w, x, b },
        question: txt('Berechne die Summe z dieses Neurons, mit Bias.', 'Calculate the sum z of this neuron, including the bias.'),
        answer: z,
        solution: both((l) => `z = ${num(w[0]!)[l]} · ${inTerm(x[0]!, l)} + ${inTerm(w[1]!, l)} · ${inTerm(x[1]!, l)} + ${inTerm(b, l)} = ${num(z)[l]}`),
      };
    }
    case 2: {
      const sizes = [2, int(2, 6), 1];
      return {
        ...base,
        sizes,
        question: both((l) =>
          l === 'de'
            ? `Ein Netz hat 2 Eingaben, ${sizes[1]} versteckte Neuronen und 1 Ausgabe-Neuron. Wie viele Verbindungen (Gewichte) hat es? Den Bias zählst du nicht mit.`
            : `A network has 2 inputs, ${sizes[1]} hidden neurons and 1 output neuron. How many connections (weights) does it have? Do not count the bias.`,
        ),
        answer: 3 * sizes[1]!,
        solution: both(() => `2 · ${sizes[1]} + ${sizes[1]} · 1 = ${3 * sizes[1]!}`),
      };
    }
    case 3:
      return fact(WORDS[(round * 2) % WORDS.length]!);
    case 4: {
      const ask = [2, 0, 1][round % 3]!;
      const order = shuffle([0, 1, 2], rand);
      const k = order.indexOf(ask);
      return {
        ...base,
        curves: order.map((i) => rateCurves()[i]!),
        question: both((l) =>
          l === 'de'
            ? `Dreimal dasselbe Netz, nur die Lernrate ist verschieden. Bei welcher Fehlerkurve ist sie ${RATE_WORDS[ask]!.de}?`
            : `The same network three times, only the learning rate differs. For which error curve is it ${RATE_WORDS[ask]!.en}?`,
        ),
        options: ['A', 'B', 'C'].map((c) => txt(c, c)),
        answer: k,
        solution: both((l) => `${'ABC'[k]}. ${RATE_WHY[ask]![l]}`),
      };
    }
    case 5:
      return fact(WORDS[(round * 2 + 1) % WORDS.length]!);
    case 6: {
      const n1 = [3, 5, 2, 6, 4][round % 5]!;
      const size = networkSize([2, n1, 1]);
      return {
        ...base,
        build: { size, neurons: null, layers: 1, model: [n1, 0] },
        question: both((l) =>
          l === 'de' ? `Baue ein Netz mit genau einer versteckten Schicht, das zusammen ${size} Gewichte und Bias-Werte hat.` : `Build a network with exactly one hidden layer that has ${size} weights and bias values in total.`,
        ),
        solution: both((l) => `${netName([2, n1, 1])}: ${count([2, n1, 1], l)}`),
      };
    }
    case 7: {
      const w = int(-15, 15) / 10;
      const rate = [0.1, 0.5, 2][int(0, 2)]!;
      const slope = (int(1, 8) / 10) * (int(0, 1) ? 1 : -1);
      const next = tidy(w - rate * slope);
      return {
        ...base,
        question: both((l) =>
          l === 'de'
            ? `Gradient Descent: Ein Gewicht ist ${num(w).de}, die Steigung des Fehlers dort ${num(slope).de}, die Lernrate ${num(rate).de}. Wie groß ist das neue Gewicht?`
            : `Gradient descent: a weight is ${num(w).en}, the slope of the error there is ${num(slope).en}, the learning rate ${num(rate).en}. What is the new weight?`,
        ),
        answer: next,
        solution: both(
          (l) =>
            `${num(w)[l]} − ${num(rate)[l]} · ${inTerm(slope, l)} = ${num(next)[l]}. ${l === 'de' ? (slope > 0 ? 'Positive Steigung: Das Gewicht wird kleiner.' : 'Negative Steigung: Das Gewicht wird größer.') : slope > 0 ? 'Positive slope: the weight becomes smaller.' : 'Negative slope: the weight becomes larger.'}`,
        ),
      };
    }
    case 8: {
      const sizes = [2, int(2, 5), int(2, 5), 1];
      return {
        ...base,
        sizes,
        question: both((l) => (l === 'de' ? `Wie viele Gewichte und Bias-Werte hat das Netz ${netName(sizes)} zusammen?` : `How many weights and bias values does the network ${netName(sizes)} have in total?`)),
        answer: networkSize(sizes),
        solution: both((l) => count(sizes, l)),
      };
    }
    case 9: {
      const rows = Array.from({ length: 2 }, (_, i) => ({ y: int(1, 9) / 10, t: (i + round) % 2 }));
      const mse = tidy(rows.reduce((s, q) => s + (q.y - q.t) ** 2, 0) / 2);
      return {
        ...base,
        table: { heads: [txt('Punkt', 'point'), txt('Ausgabe', 'output'), txt('Soll', 'target')], rows: rows.map((q, i) => [`P${i + 1}`, `n:${q.y}`, String(q.t)]) },
        question: txt('Berechne den mittleren quadratischen Fehler dieser zwei Punkte.', 'Calculate the mean squared error of these two points.'),
        answer: mse,
        solution: both((l) => `(${rows.map((q) => `(${num(q.y)[l]} − ${q.t})²`).join(' + ')}) ${l === 'de' ? ':' : '÷'} 2 = (${rows.map((q) => num((q.y - q.t) ** 2)[l]).join(' + ')}) ${l === 'de' ? ':' : '÷'} 2 = ${num(mse)[l]}`),
      };
    }
    case 10: {
      // Früh aufhören: Epoche mit dem kleinsten Testfehler
      const low = int(1, 3);
      const epochs = [10, 30, 100, 300, 1000];
      let test = 0.2 + int(0, 4) / 100;
      const min = test;
      const tests = epochs.map(() => 0);
      for (let i = low; i < 5; i++) {
        tests[i] = test;
        test += int(2, 5) / 100;
      }
      test = min;
      for (let i = low - 1; i >= 0; i--) tests[i] = test += int(3, 6) / 100;
      let train = 0.24;
      const rows = epochs.map((e, i) => {
        train = Math.max(0.01, train - int(3, 6) / 100);
        return [String(e), `n:${tidy(train)}`, `n:${tidy(tests[i]!)}`];
      });
      return {
        ...base,
        table: { heads: [txt('Epoche', 'epoch'), txt('Trainingsfehler', 'training error'), txt('Testfehler', 'test error')], rows },
        question: txt('Nach welcher Epoche passt dieses Netz am besten zu neuen Daten?', 'After which epoch does this network fit new data best?'),
        answer: epochs[low]!,
        solution: both((l) =>
          l === 'de'
            ? `Nach Epoche ${epochs[low]}: Dort ist der Testfehler am kleinsten. Danach sinkt nur noch der Trainingsfehler.`
            : `After epoch ${epochs[low]}: there the test error is smallest. After that only the training error keeps falling.`,
        ),
      };
    }
    case 11:
      return fact(DEEP[round % DEEP.length]!);
    default: {
      const model = (
        [
          [4, 2],
          [3, 3],
          [5, 2],
          [2, 4],
        ] as const
      )[round % 4]!;
      const sizes = sizesOf(model[0], model[1]);
      const size = networkSize(sizes);
      const neurons = model[0] + model[1];
      return {
        ...base,
        build: { size, neurons, layers: 2, model },
        question: both((l) =>
          l === 'de'
            ? `Baue ein Netz mit zwei versteckten Schichten und zusammen ${neurons} versteckten Neuronen, das ${size} Gewichte und Bias-Werte hat.`
            : `Build a network with two hidden layers and ${neurons} hidden neurons in total that has ${size} weights and bias values.`,
        ),
        solution: both((l) => `${l === 'de' ? 'z. B.' : 'e.g.'} ${netName(sizes)}: ${count(sizes, l)}`),
      };
    }
  }
}

/** Liest „n₁ n₂“; `null`, wenn die Eingabe nicht passt. */
export function parseBuild(s: string): [number, number] | null {
  const m = /^([0-8]) ([0-8])$/.exec(s.trim());
  return m ? [Number(m[1]), Number(m[2])] : null;
}
export type BuildProblem = 'layers' | 'neurons' | 'size' | null;
/** Was am eigenen Netz noch nicht passt. */
export function judgeBuild(g: BuildGoal, [n1, n2]: readonly [number, number]): BuildProblem {
  if (!n1 || (g.layers === 2) !== n2 > 0) return 'layers';
  if (g.neurons !== null && n1 + n2 !== g.neurons) return 'neurons';
  return networkSize(sizesOf(n1, n2)) === g.size ? null : 'size';
}
export type Verdict = 'ok' | 'wrong' | 'invalid';
/** Prüft die Eingabe: bei Auswahl die Nummer ab 1, beim Bauen „n₁ n₂“, sonst eine Zahl. */
export function checkTask(task: NetTask, input: string): Verdict {
  if (task.build) {
    const b = parseBuild(input);
    return b ? (judgeBuild(task.build, b) ? 'wrong' : 'ok') : 'invalid';
  }
  const t = input.trim().replace(/−/g, '-').replace(',', '.');
  if (!/^-?\d{1,5}(\.\d{1,8})?$/.test(t)) return 'invalid';
  const x = Number(t);
  if (!task.options) return Math.abs(x - task.answer) < 1e-6 ? 'ok' : 'wrong';
  if (!Number.isInteger(x) || x < 1 || x > task.options.length) return 'invalid';
  return x - 1 === task.answer ? 'ok' : 'wrong';
}
