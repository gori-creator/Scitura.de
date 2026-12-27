/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Beispiele wechseln mit der Aufgabennummer
 * (reproduzierbar); Lösungen rechnet derselbe Kern aus wie in den Ansichten.
 * Bei zwei Arten baut man den Baum selbst, die Antwort ist sein Kurztext.
 */
import { seededRandom } from '../../../sim-core';
import { answerQuestion, isPureNode, mixOf, rateQuestion, treeLeaves, treePredict, treeQuestionCount, type DecisionNode, type TreeQuestion } from '../../../sim-core/info';
import { DATASETS, dataSet, txt, type DataItem, type DataSet, type Txt } from './datasets';
import { decodeTree, learn, limitsFor } from './model';

export const TASK_COUNT = 12;

export interface BuildGoal {
  /** Datensatz mit genau den Beispielen und Merkmalen der Aufgabe. */
  ds: DataSet;
  maxQuestions: number;
  /** Musterlösung als Kurztext. */
  model: string;
  /** Aufteilung der Fragen vorab zeigen? */
  preview: boolean;
}
export interface TreeTask {
  n: number;
  /** Art der Aufgabe 1 … TASK_COUNT. */
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Baum, der gezeigt wird, mit seinem Datensatz. */
  tree: { ds: DataSet; root: DecisionNode } | null;
  /** Beispiele, die als Tabelle gezeigt werden. */
  table: DataSet | null;
  /** Fehler je Tiefe als Tabelle (Tiefe 1, 2, …). */
  errors: { train: number[]; test: number[] } | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  /** Erlaubte Abweichung bei Dezimalzahlen. */
  tolerance: number;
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
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}
/** Dezimalzahl für beide Sprachen, höchstens `digits` Stellen. */
export const dec = (x: number, digits = 3): Txt => {
  const s = String(Number(x.toFixed(digits)));
  return txt(s.replace('.', ','), s);
};

interface Fact {
  q: Txt;
  /** Die erste Antwort ist die richtige. */
  items: [Txt, Txt, Txt];
  why: Txt;
}

const WORDS: Fact[] = [
  {
    q: txt('Wozu braucht man Testdaten?', 'What do you need test data for?'),
    items: [
      txt('Um zu prüfen, ob der Baum bei neuen Beispielen richtig liegt.', 'To check whether the tree is right for new examples.'),
      txt('Damit der Baum schneller lernt.', 'So that the tree learns faster.'),
      txt('Um die Trainingsdaten zu verbessern.', 'To improve the training data.'),
    ],
    why: txt('Testdaten hat der Baum beim Lernen nie gesehen. Nur so merkt man, ob er mehr kann als auswendig lernen.', 'The tree never saw the test data while learning. Only then can you tell whether it does more than memorise.'),
  },
  {
    q: txt('Was ist bei den Tieren die Beschriftung (das Label)?', 'What is the label in the animal data?'),
    items: [txt('„Säugetier“, „Vogel“ oder „Fisch“', '“mammal”, “bird” or “fish”'), txt('„hat Federn“', '“has feathers”'), txt('der Name „Hund“', 'the name “dog”')],
    why: txt('Die Beschriftung ist die richtige Antwort, die der Baum lernen soll. „Hat Federn“ ist ein Merkmal.', 'The label is the correct answer the tree should learn. “Has feathers” is a feature.'),
  },
  {
    q: txt('Woher kennt ein gelernter Baum seine Fragen?', 'How does a learned tree get its questions?'),
    items: [
      txt('Das Verfahren wählt sie anhand der Trainingsdaten aus.', 'The method selects them using the training data.'),
      txt('Jemand tippt jede Regel einzeln ein.', 'Someone types in every rule.'),
      txt('Er sucht sie im Internet.', 'It looks them up on the internet.'),
    ],
    why: txt('Das Verfahren probiert alle Fragen aus und nimmt die beste. Mit anderen Beispielen entsteht ein anderer Baum.', 'The method tries all questions and takes the best one. Other examples give another tree.'),
  },
  {
    q: txt('Wann ist ein Ast fertig?', 'When is a branch finished?'),
    items: [
      txt('Wenn darin nur noch eine Klasse vorkommt.', 'When it contains only one class.'),
      txt('Wenn genau zwei Beispiele übrig sind.', 'When exactly two examples are left.'),
      txt('Wenn jedes Merkmal einmal gefragt wurde.', 'When every feature has been asked once.'),
    ],
    why: txt('Ist ein Ast sortenrein, bringt keine weitere Frage etwas.', 'Once a branch is pure, no further question helps.'),
  },
];
const DEEP: Fact[] = [
  {
    q: txt('Ein Baum macht bei den Trainingsdaten 0 Fehler, bei den Testdaten viele. Was ist passiert?', 'A tree makes 0 mistakes on training data but many on test data. What happened?'),
    items: [
      txt('Er hat Zufälle der Trainingsdaten mitgelernt (Überanpassung).', 'It learned chance details of the training data (overfitting).'),
      txt('Er hat zu wenige Fragen gestellt.', 'It asked too few questions.'),
      txt('Die Testdaten sind falsch beschriftet.', 'The test data are labelled wrongly.'),
    ],
    why: txt('Sehr tiefe Bäume passen sich einzelnen Ausreißern an. Diese Regeln gelten für neue Beispiele nicht.', 'Very deep trees adapt to single outliers. Those rules do not hold for new examples.'),
  },
  {
    q: txt('In den Trainingsdaten fehlen alle Vögel. Was sagt der Baum bei einer Amsel?', 'All birds are missing from the training data. What does the tree say about a blackbird?'),
    items: [txt('Säugetier oder Fisch, aber nie Vogel', 'mammal or fish, but never bird'), txt('Vogel, denn sie hat Federn', 'bird, because it has feathers'), txt('„unbekannt“', '“unknown”')],
    why: txt('Ein Baum kann nur Klassen vorhersagen, die in seinen Trainingsdaten vorkamen.', 'A tree can only predict classes that occurred in its training data.'),
  },
  {
    q: txt('Warum findet das Verfahren nicht immer den kleinsten Baum?', 'Why does the method not always find the smallest tree?'),
    items: [
      txt('Es sucht nur die beste nächste Frage und schaut nicht voraus.', 'It only looks for the best next question and does not look ahead.'),
      txt('Es wählt die Fragen zufällig.', 'It chooses the questions at random.'),
      txt('Es darf nur ein Merkmal benutzen.', 'It may use only one feature.'),
    ],
    why: txt('So ein Verfahren heißt greedy (gierig): Jeder Schritt ist für sich gut, das Ganze aber nicht immer am besten.', 'Such a method is called greedy: each step is good by itself, but the whole is not always the best.'),
  },
  {
    q: txt('Ein Baum soll über Bewerbungen entscheiden. Früher wurde eine Gruppe benachteiligt. Was droht?', 'A tree is to decide about job applications. A group was treated unfairly in the past. What is the risk?'),
    items: [
      txt('Er übernimmt die Benachteiligung aus den Daten.', 'It takes over the unfair treatment from the data.'),
      txt('Er gleicht die Benachteiligung von allein aus.', 'It corrects the unfair treatment by itself.'),
      txt('Keine: Rechnen ist immer gerecht.', 'None: calculating is always fair.'),
    ],
    why: txt(
      'Der Baum ahmt die alten Entscheidungen nach, auch die ungerechten. Darum müssen Menschen Daten und Ergebnisse prüfen.',
      'The tree imitates the old decisions, including the unfair ones. That is why people must check data and results.',
    ),
  },
];
export const taskFacts = { WORDS, DEEP };

/** „1 Birne“, „3 Birnen“ */
const fruits = (n: number, kind: 'apple' | 'pear', lang: 'de' | 'en'): string => {
  const [one, many] = kind === 'apple' ? (lang === 'de' ? ['Apfel', 'Äpfel'] : ['apple', 'apples']) : lang === 'de' ? ['Birne', 'Birnen'] : ['pear', 'pears'];
  return `${n} ${n === 1 ? one : many}`;
};

/** Datensatz verkleinern: nur diese Beispiele und Merkmale. */
export function subset(ds: DataSet, rows: readonly string[], features: readonly string[]): DataSet {
  const cols = features.map((f) => ds.features.findIndex((q) => q.id === f));
  const cut = (r: DataItem): DataItem => ({ ...r, x: cols.map((c) => r.x[c]!) });
  return { ...ds, features: cols.map((c) => ds.features[c]!), train: rows.map((id) => cut([...ds.train, ...ds.test].find((r) => r.id === id)!)), test: [] };
}
const EASY: { ds: DataSet; maxQuestions: number; model: string }[] = [
  { ds: subset(dataSet('tiere'), ['hund', 'ente', 'hecht', 'fledermaus', 'spatz', 'karpfen'], ['wasser', 'fliegt', 'eier', 'federn']), maxQuestions: 2, model: 'd-c' },
  { ds: subset(dataSet('post'), ['m2', 'm6', 'm4', 'm8', 'm9', 'm12'], ['link', 'eile', 'gewinn']), maxQuestions: 1, model: 'c' },
  { ds: subset(dataSet('tiere'), ['delfin', 'pinguin', 'forelle', 'katze', 'strauss', 'goldfisch'], ['wasser', 'beine', 'federn', 'eier']), maxQuestions: 2, model: 'c-d' },
];
const HARD: { ds: DataSet; maxQuestions: number; model: string }[] = [
  { ds: dataSet('post'), maxQuestions: 3, model: 'a-b-d' },
  { ds: dataSet('wetter'), maxQuestions: 2, model: 'a25-b' },
];
export const buildGoals = { EASY, HARD };

/** Aufgabe Nr. `n` (1 … 999); die Art wechselt der Reihe nach. */
export function makeTask(n: number): TreeTask {
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const rand = seededRandom(n * 7919 + 29);
  const int = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
  const base = { n, kind, level: (kind <= 6 ? 'basic' : 'advanced') as TreeTask['level'], tree: null, table: null, errors: null, options: null, answer: 0, tolerance: 0, build: null };
  const pick = <T>(list: readonly T[]): T => list[round % list.length]!;
  const fact = (f: Fact): TreeTask => ({ ...base, question: f.q, ...choice(f.items, rand), solution: f.why });
  const build = (g: { ds: DataSet; maxQuestions: number; model: string }, preview: boolean): TreeTask => {
    const k = g.maxQuestions;
    return {
      ...base,
      build: { ...g, preview },
      question: txt(
        `Baue einen Baum, der diese ${g.ds.train.length} Beispiele fehlerfrei trennt. Erlaubt ${k === 1 ? 'ist 1 Frage' : `sind höchstens ${k} Fragen`}.`,
        `Build a tree that separates these ${g.ds.train.length} examples without mistakes. You may use ${k === 1 ? '1 question' : `at most ${k} questions`}.`,
      ),
      solution: txt(
        'Die erste Frage soll möglichst viele Beispiele sauber abtrennen. Danach zählt nur noch der gemischte Ast.',
        'The first question should separate as many examples cleanly as possible. After that only the mixed branch matters.',
      ),
    };
  };

  switch (kind) {
    case 1: {
      // Neues Beispiel durch einen gelernten Baum schicken (vorhersagen, bevor man es ausprobiert)
      const ds = DATASETS[round % 3]!;
      const root = learn(ds).tree;
      const row = ds.test[(round * 2 + 2) % ds.test.length]!;
      const label = treePredict(root, row.x);
      const facts = (lang: 'de' | 'en') => ds.features.map((f, i) => `${f.short[lang]}: ${f.kind === 'number' ? `${row.x[i]} ${f.unit}` : row.x[i] ? (lang === 'de' ? 'ja' : 'yes') : lang === 'de' ? 'nein' : 'no'}`).join(', ');
      const right = label === row.label;
      return {
        ...base,
        tree: { ds, root },
        question: txt(`Neues Beispiel: ${row.name.de} (${facts('de')}). Was sagt der Baum voraus?`, `New example: ${row.name.en} (${facts('en')}). What does the tree predict?`),
        options: ds.classes.map((c) => c.one),
        answer: label,
        solution: txt(
          `Von oben den Antworten folgen: Man landet bei „${ds.classes[label]!.one.de}“. ${right ? 'Das stimmt auch.' : `Richtig wäre „${ds.classes[row.label]!.one.de}“: Hier irrt der Baum.`}`,
          `Follow the answers from the top: you end at “${ds.classes[label]!.one.en}”. ${right ? 'That is also correct.' : `Correct would be “${ds.classes[row.label]!.one.en}”: here the tree is wrong.`}`,
        ),
      };
    }
    case 2: {
      const all = pick([dataSet('tiere'), dataSet('post')]);
      const ds = { ...all, train: shuffle(all.train, rand).slice(0, 7) };
      const useful = ds.features.map((_, i) => i).filter((i) => new Set(ds.train.map((r) => r.x[i])).size > 1);
      const f = useful[int(0, useful.length - 1)]!;
      const q = ds.features[f]!;
      const yes = ds.train.filter((r) => r.x[f]);
      const names = (lang: 'de' | 'en') => yes.map((r) => r.name[lang]).join(', ');
      return {
        ...base,
        table: ds,
        question: txt(`Die erste Frage lautet: „${q.ask.de}?“ Wie viele Beispiele kommen in den Ja-Ast?`, `The first question is: “${q.ask.en}?” How many examples go into the yes branch?`),
        answer: yes.length,
        solution: txt(`Ja-Ast: ${names('de')}. Das ${yes.length === 1 ? 'ist 1 Beispiel' : `sind ${yes.length} Beispiele`}.`, `Yes branch: ${names('en')}. That is ${yes.length} ${yes.length === 1 ? 'example' : 'examples'}.`),
      };
    }
    case 3: {
      const total = [20, 10, 25, 50][int(0, 3)]!;
      const wrong = int(1, Math.floor(total * 0.4));
      const p = (100 * (total - wrong)) / total;
      return {
        ...base,
        question: txt(
          `Ein Baum ordnet ${total} Testbeispiele zu und macht dabei ${wrong} Fehler. Wie groß ist die Genauigkeit in Prozent?`,
          `A tree classifies ${total} test examples and makes ${wrong} ${wrong === 1 ? 'mistake' : 'mistakes'}. What is its accuracy in percent?`,
        ),
        answer: p,
        solution: txt(`Richtig sind ${total} − ${wrong} = ${total - wrong}. Genauigkeit: ${total - wrong} : ${total} = ${p} %.`, `Correct: ${total} − ${wrong} = ${total - wrong}. Accuracy: ${total - wrong} ÷ ${total} = ${p}%.`),
      };
    }
    case 4: {
      // 6 Äpfel und 6 Birnen: eine fast saubere, eine mittlere und eine nutzlose Frage
      const flip = rand() < 0.5;
      const pairs: [number, number][] = [
        [int(5, 6), int(0, 1)],
        [int(3, 4), 2],
        [3, 3],
      ];
      const part = (a: number, b: number, lang: 'de' | 'en') => [a ? fruits(a, 'apple', lang) : '', b ? fruits(b, 'pear', lang) : ''].filter(Boolean).join(', ');
      const items = pairs.map(([a, b]): Txt => {
        const [x, y] = flip ? [6 - a, 6 - b] : [a, b];
        return txt(`ja: ${part(x, y, 'de')} · nein: ${part(6 - x, 6 - y, 'de')}`, `yes: ${part(x, y, 'en')} · no: ${part(6 - x, 6 - y, 'en')}`);
      });
      return {
        ...base,
        question: txt(
          '6 Äpfel und 6 Birnen sollen getrennt werden. Drei Fragen teilen sie so auf. Welche ist die beste erste Frage?',
          '6 apples and 6 pears are to be separated. Three questions split them like this. Which is the best first question?',
        ),
        ...choice(items, rand),
        solution: txt(
          'Gut ist eine Frage, nach der in jedem Ast fast nur noch eine Sorte liegt. Eine Aufteilung 3 zu 3 in beiden Ästen bringt gar nichts.',
          'A good question leaves almost only one kind in each branch. A split of 3 to 3 in both branches gains nothing.',
        ),
      };
    }
    case 5:
      return fact(pick(WORDS));
    case 6:
      return build(pick(EASY), true);
    case 7: {
      const [a, b] = pick([
        [3, 1],
        [4, 1],
        [2, 2],
        [6, 2],
        [9, 1],
        [3, 2],
        [5, 0],
      ] as const);
      const s = a + b;
      const g = mixOf([a, b], 'gini');
      const [p, q] = [dec(a / s), dec(b / s)];
      return {
        ...base,
        question: txt(`In einem Ast liegen ${fruits(a, 'apple', 'de')} und ${fruits(b, 'pear', 'de')}. Berechne den Gini-Wert.`, `A branch contains ${fruits(a, 'apple', 'en')} and ${fruits(b, 'pear', 'en')}. Calculate the Gini value.`),
        answer: g,
        tolerance: 0.006,
        solution: txt(`Anteile ${p.de} und ${q.de}. Gini = 1 − ${p.de}² − ${q.de}² = ${dec(g).de}.`, `Shares ${p.en} and ${q.en}. Gini = 1 − ${p.en}² − ${q.en}² = ${dec(g).en}.`),
      };
    }
    case 8: {
      const [ya, yb, na, nb] = pick([
        [4, 0, 1, 3],
        [3, 1, 0, 4],
        [5, 0, 1, 4],
        [2, 2, 4, 0],
        [6, 2, 0, 2],
      ] as const);
      const [y, m] = [ya + yb, na + nb];
      const [gy, gn] = [mixOf([ya, yb], 'gini'), mixOf([na, nb], 'gini')];
      const after = (y * gy + m * gn) / (y + m);
      const sign = Math.abs(Number(dec(after).en) - after) < 1e-9 ? '=' : '≈';
      return {
        ...base,
        question: txt(
          `Nach einer Frage liegen im Ja-Ast ${fruits(ya, 'apple', 'de')} und ${fruits(yb, 'pear', 'de')} (Gini ${dec(gy).de}), im Nein-Ast ${fruits(na, 'apple', 'de')} und ${fruits(nb, 'pear', 'de')} (Gini ${dec(gn).de}). Wie groß ist der mittlere Gini-Wert, gewichtet nach der Größe der Äste?`,
          `After a question the yes branch has ${fruits(ya, 'apple', 'en')} and ${fruits(yb, 'pear', 'en')} (Gini ${dec(gy).en}), the no branch ${fruits(na, 'apple', 'en')} and ${fruits(nb, 'pear', 'en')} (Gini ${dec(gn).en}). What is the mean Gini value, weighted by the size of the branches?`,
        ),
        answer: after,
        tolerance: 0.006,
        solution: txt(`${y}/${y + m} · ${dec(gy).de} + ${m}/${y + m} · ${dec(gn).de} ${sign} ${dec(after).de}`, `${y}/${y + m} · ${dec(gy).en} + ${m}/${y + m} · ${dec(gn).en} ${sign} ${dec(after).en}`),
      };
    }
    case 9: {
      // Sechs Birnen und Äpfel nach Höhe; genau eine Grenze trennt sauber
      const low = Array.from({ length: 3 }, (_, i) => 60 + i * 4 + int(0, 2));
      const high = Array.from({ length: 3 }, (_, i) => 76 + i * 5 + int(0, 2));
      const values = [...low, ...high];
      const rows = values.map((h, i) => ({ id: String(i), x: [h], label: i < 3 ? 0 : 1 }));
      const limits = limitsFor(rows, 0);
      const by = (limit: number): TreeQuestion => ({ feature: 0, limit });
      const order = [...limits].sort((p, q) => rateQuestion(rows, 2, by(q), 'gini').gain - rateQuestion(rows, 2, by(p), 'gini').gain);
      const items = [order[0]!, order[1]!, order.at(-1)!].map((l): Txt => txt(`Höhe ≤ ${dec(l).de} mm?`, `Height ≤ ${dec(l).en} mm?`));
      const right = rows.filter((r) => answerQuestion(by(order[0]!), r.x)).length;
      return {
        ...base,
        question: txt(
          `Drei Äpfel sind ${low.join(', ')} mm hoch, drei Birnen ${high.join(', ')} mm. Welche Frage trennt am besten?`,
          `Three apples are ${low.join(', ')} mm high, three pears ${high.join(', ')} mm. Which question separates best?`,
        ),
        ...choice(items, rand),
        solution: txt(
          `Die Grenze liegt in der Mitte zwischen ${low[2]} und ${high[0]}. Dann sind ${right} Äpfel im Ja-Ast und 3 Birnen im Nein-Ast.`,
          `The limit lies halfway between ${low[2]} and ${high[0]}. Then ${right} apples are in the yes branch and 3 pears in the no branch.`,
        ),
      };
    }
    case 10: {
      const best = int(2, 4);
      const train = [14, 9, 6, 3, 1, 0].map((e) => Math.max(0, e - int(0, 1)));
      // Testfehler nie unter dem Trainingsfehler, Minimum eindeutig bei `best`
      const test = train.map((e, i) => (i + 1 === best ? e + 1 : i + 1 < best ? e + 2 + int(0, 1) : train[best - 1]! + 1 + 2 * (i + 1 - best) + int(0, 1)));
      return {
        ...base,
        errors: { train, test },
        question: txt('Die Tabelle zeigt die Fehler für Bäume mit Tiefe 1 bis 6. Welche Tiefe ist für neue Daten am besten?', 'The table shows the mistakes for trees of depth 1 to 6. Which depth is best for new data?'),
        answer: best,
        solution: txt(
          `Bei Tiefe ${best} sind die Testfehler am kleinsten (${test[best - 1]}). Danach sinken nur noch die Trainingsfehler: Der Baum lernt auswendig.`,
          `At depth ${best} the test mistakes are lowest (${test[best - 1]}). After that only the training mistakes fall: the tree memorises.`,
        ),
      };
    }
    case 11:
      return fact(pick(DEEP));
    default:
      return build(pick(HARD), false);
  }
}

/* ------------------------------------------------------------------ */

export type Verdict = 'ok' | 'wrong' | 'invalid';
export type Judgement = { why: 'mixed'; count: number } | { why: 'long'; used: number };

/** Selbst gebauten Baum prüfen; `null` heißt richtig. */
export function judgeBuild(goal: BuildGoal, code: string): Judgement | null {
  const root = decodeTree(code, goal.ds);
  const mixed = treeLeaves(root).filter((n) => !isPureNode(n)).length;
  if (mixed) return { why: 'mixed', count: mixed };
  const used = treeQuestionCount(root);
  return used > goal.maxQuestions ? { why: 'long', used } : null;
}

/** Antwort prüfen: Nummer, Zahl (mit Komma oder Punkt) oder Baum. */
export function checkTask(task: TreeTask, input: string): Verdict {
  const s = input.trim();
  if (task.build) return treeQuestionCount(decodeTree(s, task.build.ds)) === 0 ? 'invalid' : judgeBuild(task.build, s) ? 'wrong' : 'ok';
  const t = s.replace(/\s*%$/, '').replace(',', '.');
  if (!/^\d{0,5}(\.\d{1,18})?$/.test(t) || t === '') return 'invalid';
  const x = Number(t);
  if (!task.options) return Math.abs(x - task.answer) <= task.tolerance + 1e-9 ? 'ok' : 'wrong';
  if (!Number.isInteger(x) || x < 1 || x > task.options.length) return 'invalid';
  return x - 1 === task.answer ? 'ok' : 'wrong';
}
