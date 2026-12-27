/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { txt, type Txt } from './data';
import type { Cls } from './model';

export const TASK_COUNT = 12;

export interface GridPoint {
  x: number;
  y: number;
  label: string;
  c?: Cls;
}
export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Raster mit beschrifteten Punkten und dem neuen Punkt (`?`). */
  grid: { size: number; points: GridPoint[]; query: { x: number; y: number } } | null;
  /** Tabelle: Kopfzeile und Zeilen. */
  table: { heads: Txt[]; rows: Txt[][] } | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}

export const CLASS_WORDS: readonly Txt[] = [txt('Apfel', 'apple'), txt('Orange', 'orange'), txt('Zitrone', 'lemon')];
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
/** Zahl für beide Sprachen (Komma bzw. Punkt), mit echtem Minuszeichen. */
export const num = (x: number): Txt => {
  const s = String(Number(x.toFixed(6))).replace('-', '−');
  return txt(s.replace('.', ','), s);
};
const both = (f: (l: 'de' | 'en') => string): Txt => txt(f('de'), f('en'));

export interface Fact {
  q: Txt;
  /** Die erste Antwort ist die richtige. */
  items: readonly [Txt, Txt, Txt];
  why: Txt;
}
export const BASIC_FACTS: readonly Fact[] = [
  {
    q: txt('Was tut k-Nearest Neighbors beim „Lernen“?', 'What does k-nearest neighbours do when it “learns”?'),
    items: [
      txt('Es merkt sich die Beispiele mit ihrer Klasse.', 'It remembers the examples with their classes.'),
      txt('Es berechnet Gewichte, die die Beispiele ersetzen.', 'It calculates weights that replace the examples.'),
      txt('Es schreibt sich Wenn-dann-Regeln auf.', 'It writes down if-then rules.'),
    ],
    why: txt('Beim Einlernen wird nichts berechnet. Alle Beispiele bleiben gespeichert.', 'Nothing is calculated while learning. All examples stay stored.'),
  },
  {
    q: txt('Wann wird bei k-Nearest Neighbors am meisten gerechnet?', 'When does k-nearest neighbours calculate the most?'),
    items: [
      txt('Wenn ein neues Objekt eingeordnet wird.', 'When a new object is classified.'),
      txt('Wenn die Beispiele gespeichert werden.', 'When the examples are stored.'),
      txt('Gar nicht, die Klasse wird nachgeschlagen.', 'Not at all, the class is looked up.'),
    ],
    why: txt('Erst beim Einordnen wird der Abstand zu jedem gemerkten Beispiel berechnet.', 'Only when classifying is the distance to every stored example calculated.'),
  },
  {
    q: txt('Wofür steht k?', 'What does k stand for?'),
    items: [
      txt('Die Zahl der nächsten Nachbarn, die abstimmen.', 'The number of nearest neighbours that vote.'),
      txt('Die Zahl der Klassen.', 'The number of classes.'),
      txt('Die Zahl der gespeicherten Beispiele.', 'The number of stored examples.'),
    ],
    why: txt('Bei drei Klassen kann k trotzdem 1, 5 oder 9 sein. Die Zahl der Gruppen ist k bei k-Means, das ist ein anderes Verfahren.', 'With three classes k can still be 1, 5 or 9. In k-means k is the number of groups, which is a different method.'),
  },
  {
    q: txt('Die Simulation ordnet ein neues Ding als „Zitrone“ ein. Was heißt das?', 'The simulation classifies a new thing as “lemon”. What does that mean?'),
    items: [
      txt('Die meisten seiner k nächsten Nachbarn sind als Zitrone beschriftet.', 'Most of its k nearest neighbours are labelled lemon.'),
      txt('Das Programm weiß, was eine Zitrone ist.', 'The program knows what a lemon is.'),
      txt('Das Ding ist sicher eine Zitrone.', 'The thing is certainly a lemon.'),
    ],
    why: txt('Verglichen werden nur Zahlen, hier Masse und Durchmesser. Andere Dinge mit ähnlichen Zahlen werden genauso eingeordnet.', 'Only numbers are compared, here mass and diameter. Other things with similar numbers are classified in the same way.'),
  },
];
export const DEEP_FACTS: readonly Fact[] = [
  {
    q: txt('Ist ein größeres k immer besser?', 'Is a larger k always better?'),
    items: [
      txt('Nein. Sehr großes k übersieht kleine Klassen.', 'No. A very large k overlooks small classes.'),
      txt('Ja, mehr Stimmen machen jede Entscheidung genauer.', 'Yes, more votes make every decision more accurate.'),
      txt('Ja, solange k ungerade ist.', 'Yes, as long as k is odd.'),
    ],
    why: txt('Ist k so groß wie die Zahl der Beispiele, gewinnt immer die häufigste Klasse.', 'If k equals the number of examples, the most frequent class always wins.'),
  },
  {
    q: txt('Warum normiert man die Merkmale?', 'Why are features normalised?'),
    items: [
      txt('Sonst bestimmt das Merkmal mit den größten Zahlen die Abstände.', 'Otherwise the feature with the largest numbers determines the distances.'),
      txt('Damit die Klassen gleich groß werden.', 'So that the classes become equally large.'),
      txt('Damit k kleiner sein kann.', 'So that k can be smaller.'),
    ],
    why: txt('1 g und 1 cm sind nicht gleich viel. Nach dem Normieren zählen beide Merkmale in vergleichbarer Weise.', '1 g and 1 cm are not the same amount. After normalising both features count in a comparable way.'),
  },
  {
    q: txt('Womit sollte man k wählen?', 'What should you use to choose k?'),
    items: [
      txt('Mit eigenen Validierungsdaten; die Testdaten bleiben bis zum Schluss unbenutzt.', 'With separate validation data; the test data stay unused until the end.'),
      txt('Mit den Trainingsdaten, weil k = 1 dort keinen Fehler macht.', 'With the training data, because k = 1 makes no mistake there.'),
      txt('Mit den Testdaten, weil diese neu sind.', 'With the test data, because they are new.'),
    ],
    why: txt('Auf den Trainingsdaten gewinnt immer k = 1. Wer nach dem Testfehler wählt, passt k an die Testdaten an.', 'On the training data k = 1 always wins. Choosing by the test error adapts k to the test data.'),
  },
  {
    q: txt('Ein neuronales Netz und kNN wurden mit denselben Daten gefüttert. Die Zahl der Beispiele wird verzehnfacht. Was stimmt?', 'A neural network and kNN were given the same data. The number of examples is multiplied by ten. What is true?'),
    items: [
      txt('kNN braucht beim Einordnen zehnmal so viele Abstände; das fertige Netz rechnet gleich viel.', 'kNN needs ten times as many distances to classify; the finished network calculates the same amount.'),
      txt('Beide brauchen beim Einordnen zehnmal so lange.', 'Both take ten times as long to classify.'),
      txt('kNN wird schneller, weil die Nachbarn näher liegen.', 'kNN becomes faster because the neighbours are closer.'),
    ],
    why: txt('kNN vergleicht mit jedem gemerkten Beispiel. Beim Netz hängt der Aufwand beim Einordnen nur von seiner Größe ab.', 'kNN compares with every stored example. For the network the effort of classifying only depends on its size.'),
  },
];

/** Legt die erste Antwort als richtige an und mischt. */
function choice(items: readonly Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}

/** Aufgabe Nr. `n` (1 … 999); die Art wechselt der Reihe nach. */
export function makeTask(n: number): Task {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const rand = seededRandom(n * 6961 + 17);
  const int = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
  const base = { n, kind, level: (kind <= 6 ? 'basic' : 'advanced') as Task['level'], grid: null, table: null, options: null, answer: 0 };
  const fact = (f: Fact): Task => ({ ...base, question: f.q, ...choice(f.items, rand), solution: f.why });
  const point = (x: number, y: number, label: string, c?: Cls): GridPoint => ({ x, y, label, c });
  const classOptions = (right: Cls) => ({ options: [...CLASS_WORDS], answer: right });

  switch (kind) {
    case 1: {
      const [a, b, c] = (
        [
          [3, 4, 5],
          [6, 8, 10],
          [5, 12, 13],
          [8, 6, 10],
          [4, 3, 5],
        ] as const
      )[round % 5]!;
      const x = int(1, 13 - a);
      const y = int(1, 13 - b);
      return {
        ...base,
        grid: { size: 14, points: [point(x + a, y + b, 'P')], query: { x, y } },
        question: both((l) =>
          l === 'de' ? `Berechne den euklidischen Abstand zwischen dem neuen Punkt (${x}\u00a0|\u00a0${y}) und P\u00a0(${x + a}\u00a0|\u00a0${y + b}).` : `Calculate the Euclidean distance between the new point (${x}\u00a0|\u00a0${y}) and P\u00a0(${x + a}\u00a0|\u00a0${y + b}).`,
        ),
        answer: c,
        solution: both(() => `d = √(${a}² + ${b}²) = √${a * a + b * b} = ${c}`),
      };
    }
    case 2: {
      const a = int(2, 7);
      const b = int(2, 7);
      const x = int(1, 11 - a);
      const y = int(1, 11 - b);
      return {
        ...base,
        grid: { size: 12, points: [point(x + a, y + b, 'P')], query: { x, y } },
        question: both((l) =>
          l === 'de' ? `Stadtplan mit Straßenraster: Berechne den Manhattan-Abstand zwischen (${x}\u00a0|\u00a0${y}) und P\u00a0(${x + a}\u00a0|\u00a0${y + b}).` : `Street grid: calculate the Manhattan distance between (${x}\u00a0|\u00a0${y}) and P\u00a0(${x + a}\u00a0|\u00a0${y + b}).`,
        ),
        answer: a + b,
        solution: both(() => `d = |${x + a} − ${x}| + |${y + b} − ${y}| = ${a} + ${b} = ${a + b}`),
      };
    }
    case 3: {
      const winner = int(0, 2) as Cls;
      const other = ((winner + 1 + int(0, 1)) % 3) as Cls;
      // Die drei nächsten: zweimal die Gewinnerklasse, einmal eine andere
      const near = shuffle([winner, winner, other], rand);
      const far = [other, other, ((other + 1) % 3) as Cls];
      const ds = [1 + int(0, 3) / 10, 1.6 + int(0, 3) / 10, 2.2 + int(0, 3) / 10, 3 + int(0, 4) / 10, 3.6 + int(0, 4) / 10, 4.2 + int(0, 4) / 10];
      const rows = [...near, ...far].map((c, i) => ({ c: c as Cls, d: ds[i]! }));
      const order = shuffle([0, 1, 2, 3, 4, 5], rand);
      return {
        ...base,
        table: { heads: [txt('Punkt', 'point'), txt('Klasse', 'class'), txt('Abstand', 'distance')], rows: order.map((i, k) => [txt(LETTERS[k]!, LETTERS[k]!), CLASS_WORDS[rows[i]!.c]!, num(rows[i]!.d)]) },
        question: txt('k = 3. Welche Klasse bekommt der neue Punkt?', 'k = 3. Which class does the new point get?'),
        ...classOptions(winner),
        solution: both((l) =>
          l === 'de'
            ? `Die drei kleinsten Abstände haben die Klassen ${near.map((c) => CLASS_WORDS[c]!.de).join(', ')}. Mehrheit: ${CLASS_WORDS[winner]!.de}.`
            : `The three smallest distances belong to ${near.map((c) => CLASS_WORDS[c]!.en).join(', ')}. Majority: ${CLASS_WORDS[winner]!.en}.`,
        ),
      };
    }
    case 4: {
      const q = { x: int(4, 6), y: int(4, 6) };
      // Vier Punkte mit verschiedenen Abständen
      const offsets = shuffle(
        [
          [1, 1],
          [2, 1],
          [2, 2],
          [3, 1],
          [0, 3],
          [3, 2],
        ] as const,
        rand,
      ).slice(0, 4);
      const pts = offsets.map(([a, b], i) => point(q.x + (i % 2 ? -a : a), q.y + (i < 2 ? b : -b), LETTERS[i]!));
      const d = offsets.map(([a, b]) => a * a + b * b);
      const best = d.indexOf(Math.min(...d));
      return {
        ...base,
        grid: { size: 10, points: pts, query: q },
        question: txt('Welcher Punkt ist der nächste Nachbar des neuen Punkts (euklidisch)?', 'Which point is the nearest neighbour of the new point (Euclidean)?'),
        options: pts.map((p) => txt(p.label, p.label)),
        answer: best,
        solution: both((l) => `${pts.map((p, i) => `${p.label}: d² = ${d[i]}`).join(', ')}. ${l === 'de' ? 'Am kleinsten bei' : 'Smallest for'} ${pts[best]!.label}.`),
      };
    }
    case 5: {
      const examples = [12, 20, 25, 30, 40, 50, 60, 80, 100, 150][int(0, 9)]!;
      const queries = int(2, 9);
      return {
        ...base,
        question: both((l) =>
          l === 'de'
            ? `Es sind ${examples} Beispiele gespeichert. ${queries} neue Früchte sollen eingeordnet werden. Wie viele Abstände werden berechnet?`
            : `${examples} examples are stored. ${queries} new fruits are to be classified. How many distances are calculated?`,
        ),
        answer: examples * queries,
        solution: both((l) => (l === 'de' ? `Je Frucht ein Abstand zu jedem Beispiel: ${queries} · ${examples} = ${examples * queries}.` : `For each fruit one distance to every example: ${queries} · ${examples} = ${examples * queries}.`)),
      };
    }
    case 6:
      return fact(BASIC_FACTS[round % BASIC_FACTS.length]!);
    case 7: {
      // Gleichstand bei k = 4: zwei gegen zwei
      const a = int(0, 2) as Cls;
      const b = ((a + 1 + int(0, 1)) % 3) as Cls;
      const near = shuffle([a, a, b, b], rand) as Cls[];
      const first = near[0]!;
      const rest = ((3 - a - b) % 3) as Cls;
      const rows = [...near, rest, rest].map((c, i) => ({ c, d: 1 + i * 0.6 + int(0, 4) / 10 }));
      const order = shuffle([0, 1, 2, 3, 4, 5], rand);
      return {
        ...base,
        table: { heads: [txt('Punkt', 'point'), txt('Klasse', 'class'), txt('Abstand', 'distance')], rows: order.map((i, k) => [txt(LETTERS[k]!, LETTERS[k]!), CLASS_WORDS[rows[i]!.c]!, num(rows[i]!.d)]) },
        question: txt('k = 4. Bei Stimmengleichheit entscheidet der nächste Nachbar der gleichauf liegenden Klassen. Welche Klasse?', 'k = 4. In a tie the nearest neighbour of the tied classes decides. Which class?'),
        ...classOptions(first),
        solution: both((l) =>
          l === 'de'
            ? `Die vier nächsten: 2-mal ${CLASS_WORDS[a]!.de} und 2-mal ${CLASS_WORDS[b]!.de}. Den kleinsten Abstand hat ${CLASS_WORDS[first]!.de}.`
            : `The four nearest: ${CLASS_WORDS[a]!.en} twice and ${CLASS_WORDS[b]!.en} twice. The smallest distance belongs to ${CLASS_WORDS[first]!.en}.`,
        ),
      };
    }
    case 8: {
      const lo = [50, 100, 0][round % 3]!;
      const span = [200, 250, 500][round % 3]!;
      const step = int(1, 9);
      const v = lo + (span / 10) * step;
      return {
        ...base,
        question: both((l) =>
          l === 'de'
            ? `Normieren auf 0 bis 10: Die Massen liegen zwischen ${lo}\u00a0g und ${lo + span}\u00a0g. Welchen Wert bekommt eine Frucht mit ${num(v).de}\u00a0g?`
            : `Normalise to 0–10: the masses range from ${lo}\u00a0g to ${lo + span}\u00a0g. Which value does a fruit of ${num(v).en}\u00a0g get?`,
        ),
        answer: step,
        solution: both((l) => `(${num(v)[l]} − ${lo}) ${l === 'de' ? ':' : '÷'} ${span} · 10 = ${step}`),
      };
    }
    case 9: {
      // P ist in Gramm näher, Q in Kilogramm
      const dmP = int(10, 20) / 10;
      const dmQ = int(1, 4) / 10;
      const gP = int(2, 6) * 2;
      const gQ = gP + int(2, 8) * 5;
      const flip = int(0, 1) === 1;
      const names = flip ? ['Q', 'P'] : ['P', 'Q'];
      const [near, far] = [names[0]!, names[1]!];
      const rows = [
        [txt(near, near), num(gP), num(dmP)],
        [txt(far, far), num(gQ), num(dmQ)],
      ];
      if (flip) rows.reverse();
      const kg = (g: number) => num(g / 1000);
      const d = (g: number, c: number) => Math.sqrt((g / 1000) ** 2 + c ** 2);
      return {
        ...base,
        table: { heads: [txt('Punkt', 'point'), txt('Δ Masse in g', 'Δ mass in g'), txt('Δ Durchm. in cm', 'Δ diam. in cm')], rows },
        question: txt('Welcher Punkt ist näher, wenn die Masse in Kilogramm statt in Gramm eingesetzt wird (euklidisch)?', 'Which point is nearer if the mass is used in kilograms instead of grams (Euclidean)?'),
        options: [txt('P', 'P'), txt('Q', 'Q')],
        answer: ['P', 'Q'].indexOf(far),
        solution: both((l) =>
          l === 'de'
            ? `In kg: ${near}: √(${kg(gP).de}² + ${num(dmP).de}²) ≈ ${num(Math.round(d(gP, dmP) * 100) / 100).de}; ${far}: √(${kg(gQ).de}² + ${num(dmQ).de}²) ≈ ${num(Math.round(d(gQ, dmQ) * 100) / 100).de}. In g wäre ${near} näher gewesen.`
            : `In kg: ${near}: √(${kg(gP).en}² + ${num(dmP).en}²) ≈ ${num(Math.round(d(gP, dmP) * 100) / 100).en}; ${far}: √(${kg(gQ).en}² + ${num(dmQ).en}²) ≈ ${num(Math.round(d(gQ, dmQ) * 100) / 100).en}. In g ${near} would have been nearer.`,
        ),
      };
    }
    case 10: {
      const ks = [1, 3, 5, 7, 15];
      const bestAt = int(1, 3);
      const min = int(1, 3);
      const errors = ks.map((_, i) => min + (i === bestAt ? 0 : Math.abs(i - bestAt) + int(0, 1)));
      return {
        ...base,
        table: { heads: [txt('k', 'k'), txt('Fehler auf 20 Validierungsdaten', 'Errors on 20 validation examples')], rows: ks.map((k, i) => [num(k), num(errors[i]!)]) },
        question: txt('Welches k aus der Tabelle wählst du?', 'Which k from the table do you choose?'),
        answer: ks[bestAt]!,
        solution: both((l) =>
          l === 'de' ? `k = ${ks[bestAt]} hat mit ${errors[bestAt]} die wenigsten Fehler.` : `k = ${ks[bestAt]} has the fewest errors: ${errors[bestAt]}.`,
        ),
      };
    }
    case 11: {
      const big = int(0, 2) as Cls;
      const counts = [0, 1, 2].map((c) => (c === big ? 12 + int(0, 4) : 4 + int(0, 5)));
      const total = counts.reduce((a, b) => a + b, 0);
      return {
        ...base,
        table: { heads: [txt('Klasse', 'class'), txt('Beispiele', 'examples')], rows: counts.map((m, c) => [CLASS_WORDS[c]!, num(m)]) },
        question: both((l) =>
          l === 'de' ? `k = ${total} (alle Beispiele stimmen ab). Welche Klasse bekommt jeder neue Punkt?` : `k = ${total} (all examples vote). Which class does every new point get?`,
        ),
        ...classOptions(big),
        solution: both((l) =>
          l === 'de'
            ? `Alle ${total} stimmen ab, egal wo der Punkt liegt. ${CLASS_WORDS[big]!.de} hat mit ${counts[big]} die meisten Stimmen.`
            : `All ${total} vote, wherever the point is. The most votes go to ${CLASS_WORDS[big]!.en}: ${counts[big]}.`,
        ),
      };
    }
    default:
      return fact(DEEP_FACTS[round % DEEP_FACTS.length]!);
  }
}

export type Verdict = 'ok' | 'wrong' | 'invalid';
/** Prüft die Eingabe: bei Auswahl die Nummer ab 1, sonst eine Zahl. */
export function checkTask(task: Task, input: string): Verdict {
  input = joinThousands(input, task.answer);
  const t = input.trim().replace(/−/g, '-').replace(',', '.');
  if (!/^-?\d{1,6}(\.\d{1,8})?$/.test(t)) return 'invalid';
  const x = Number(t);
  if (!task.options) return Math.abs(x - task.answer) < 1e-6 ? 'ok' : 'wrong';
  if (!Number.isInteger(x) || x < 1 || x > task.options.length) return 'invalid';
  return x - 1 === task.answer ? 'ok' : 'wrong';
}
