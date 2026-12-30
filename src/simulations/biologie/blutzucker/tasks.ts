/**
 * Übungsaufgaben „Blutzucker“: sechs Arten je Niveau, zusammen zwölf.
 * Zahlen und falsche Antworten wechseln mit der Aufgabennummer.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { bloodGlucose, BRAIN_GRAMS_PER_HOUR, CUBE_GRAMS, drinkCurve, mmol, twoHour, TYPES, type Typ } from './model';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind = 'hormon' | 'rezeptor' | 'ablauf' | 'umrechnen' | 'speicher' | 'aussage' | 'blut' | 'gehirn' | 'regelkreis' | 'typ' | 'zweistunden' | 'kurve';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['hormon', 'ablauf', 'umrechnen', 'rezeptor', 'speicher', 'aussage'],
  erhoeht: ['blut', 'regelkreis', 'kurve', 'gehirn', 'typ', 'zweistunden'],
};

export interface SugarTask {
  n: number;
  level: Level;
  kind: TaskKind;
  question: Loc;
  choices: Loc[] | null;
  /** Nummer der richtigen Antwort (ab 1) oder Zahlenwert */
  answer: number;
  tol: number;
  unit?: string;
  solution: Loc;
  /** Kurven zum Bild: Reihenfolge der drei Fälle unter A, B, C */
  figure?: Typ[];
  /** Ausgangswerte, mit denen Tests die Lösung nachrechnen */
  data: Record<string, number | string>;
}

const L = (de: string, en: string): Loc => ({ de, en });
type Rand = () => number;
const pick = <A>(r: Rand, a: readonly A[]): A => a[Math.floor(r() * a.length) % a.length]!;

function mix<A>(r: Rand, items: readonly A[]): A[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Zahl in beiden Sprachen, ohne überflüssige Nullen */
export function num(x: number, lang: 'de' | 'en', digits = 1): string {
  const s = String(Number(x.toFixed(digits))).replace('-', '−');
  return lang === 'de' ? s.replace('.', ',') : s;
}

interface Item {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
}

const HORMONE: readonly Item[] = [
  {
    q: L('Welches Hormon sorgt dafür, dass der Blutzucker sinkt?', 'Which hormone makes blood sugar fall?'),
    right: L('Insulin', 'Insulin'),
    wrong: [L('Glucagon', 'Glucagon'), L('Adrenalin', 'Adrenaline'), L('Thyroxin', 'Thyroxine')],
    why: L('Insulin lässt Muskel- und Fettzellen Glucose aufnehmen und die Leber Glykogen aufbauen.', 'Insulin lets muscle and fat cells take up glucose and the liver build glycogen.'),
  },
  {
    q: L('Welches Hormon lässt die Leber Glucose abgeben, wenn der Wert sinkt?', 'Which hormone makes the liver release glucose when the value falls?'),
    right: L('Glucagon', 'Glucagon'),
    wrong: [L('Insulin', 'Insulin'), L('Glykogen', 'Glycogen'), L('Thyroxin', 'Thyroxine')],
    why: L('Glucagon ist ein Hormon. Glykogen ist der Speicherstoff, den die Leber abbaut.', 'Glucagon is a hormone. Glycogen is the storage substance the liver breaks down.'),
  },
  {
    q: L('Wo wird Insulin gebildet?', 'Where is insulin made?'),
    right: L('in der Bauchspeicheldrüse', 'in the pancreas'),
    wrong: [L('in der Leber', 'in the liver'), L('in der Schilddrüse', 'in the thyroid gland'), L('in den Nebennieren', 'in the adrenal glands')],
    why: L('Die B-Zellen der Langerhans-Inseln in der Bauchspeicheldrüse bilden Insulin.', 'The B cells of the islets of Langerhans in the pancreas make insulin.'),
  },
];
const ORDER: readonly Item[] = [
  {
    q: L('Nach dem Essen steigt der Blutzucker. Was geschieht zuerst?', 'Blood sugar rises after a meal. What happens first?'),
    right: L('Die Bauchspeicheldrüse gibt Insulin ab.', 'The pancreas releases insulin.'),
    wrong: [L('Die Leber baut das Glykogen ab.', 'The liver breaks down glycogen.'), L('Die Bauchspeicheldrüse gibt Glucagon ab.', 'The pancreas releases glucagon.'), L('Das Gehirn hört auf, Glucose zu nutzen.', 'The brain stops using glucose.')],
    why: L('Der steigende Wert wird in der Bauchspeicheldrüse gemessen. Sie gibt Insulin ab.', 'The rising value is sensed in the pancreas. It releases insulin.'),
  },
  {
    q: L('Jemand hat lange nichts gegessen. Woher kommt die Glucose im Blut?', 'Someone has not eaten for a long time. Where does the glucose in the blood come from?'),
    right: L('Die Leber gibt Glucose ab.', 'The liver releases glucose.'),
    wrong: [L('Der Muskel gibt Glucose ab.', 'The muscle releases glucose.'), L('Das Gehirn gibt Glucose ab.', 'The brain releases glucose.'), L('Es kommt keine Glucose mehr ins Blut.', 'No more glucose enters the blood.')],
    why: L('Die Leber baut Glykogen ab und bildet Glucose neu. Muskelglykogen gelangt nicht als Glucose ins Blut.', 'The liver breaks down glycogen and makes new glucose. Muscle glycogen does not reach the blood as glucose.'),
  },
];
const RECEPTOR: readonly Item[] = [
  {
    q: L('Insulin erreicht über das Blut fast alle Gewebe. Welche Zellen antworten darauf?', 'Insulin reaches almost all tissues through the blood. Which cells respond to it?'),
    right: L('Zellen mit passendem Rezeptor', 'cells with a matching receptor'),
    wrong: [L('alle Zellen im ganzen Körper', 'all cells in the whole body'), L('nur Zellen neben der Drüse', 'only cells next to the gland'), L('nur Zellen mit einem Nerv', 'only cells connected to a nerve')],
    why: L('Ein Hormon wirkt nur dort, wo es an einen passenden Rezeptor binden kann.', 'A hormone acts only where it can bind to a matching receptor.'),
  },
  {
    q: L('Was geschieht in einer Muskelzelle, nachdem Insulin an den Rezeptor gebunden hat?', 'What happens in a muscle cell after insulin has bound to the receptor?'),
    right: L('Transporter gelangen in die Membran.', 'Transporters move into the membrane.'),
    wrong: [L('Insulin baut die Glucose sofort ab.', 'Insulin breaks down glucose at once.'), L('Die Zelle gibt Glucose ins Blut ab.', 'The cell releases glucose into blood.'), L('Die Membran wird für alles dicht.', 'The membrane closes to everything.')],
    why: L('Bläschen mit Glucosetransportern verschmelzen mit der Membran. Dann strömt Glucose ein.', 'Vesicles with glucose transporters fuse with the membrane. Then glucose flows in.'),
  },
];
const STORE: readonly Item[] = [
  {
    q: L('Was ist Glykogen?', 'What is glycogen?'),
    right: L('ein Speicherstoff aus Glucose', 'a storage substance made of glucose'),
    wrong: [L('ein Hormon aus den A-Zellen', 'a hormone from the A cells'), L('ein Rezeptor in der Membran', 'a receptor in the membrane'), L('ein Enzym aus dem Speichel', 'an enzyme from saliva')],
    why: L('Glykogen besteht aus vielen Glucose-Bausteinen. Glucagon ist dagegen ein Hormon.', 'Glycogen consists of many glucose units. Glucagon, in contrast, is a hormone.'),
  },
  {
    q: L('Welcher Speicher gibt Glucose ins Blut ab?', 'Which store releases glucose into the blood?'),
    right: L('das Glykogen der Leber', 'the glycogen of the liver'),
    wrong: [L('das Glykogen der Muskeln', 'the glycogen of the muscles'), L('das Glykogen des Gehirns', 'the glycogen of the brain'), L('die Glucose im Fettgewebe', 'the glucose in fat tissue')],
    why: L('Die Leber speichert etwa 100 g Glykogen und kann daraus Glucose abgeben. Die Muskeln brauchen ihr Glykogen selbst.', 'The liver stores about 100 g of glycogen and can release glucose from it. Muscles use their glycogen themselves.'),
  },
];
const STATEMENT: readonly Item[] = [
  {
    q: L('Welche Aussage stimmt?', 'Which statement is correct?'),
    right: L('Insulin und Glucagon sind Gegenspieler.', 'Insulin and glucagon act as opponents.'),
    wrong: [L('Insulin baut den Zucker im Blut selbst ab.', 'Insulin itself breaks down sugar in blood.'), L('Glucagon ist der Speicherstoff der Leber.', 'Glucagon is the storage substance of liver.'), L('Ohne Essen sinkt der Blutzucker auf null.', 'Without food blood sugar falls to zero.')],
    why: L('Insulin senkt den Blutzucker, Glucagon hebt ihn an.', 'Insulin lowers blood sugar, glucagon raises it.'),
  },
  {
    q: L('Welche Aussage stimmt?', 'Which statement is correct?'),
    right: L('Die Leber kann Glucose speichern und abgeben.', 'The liver can store and release glucose.'),
    wrong: [L('Hormone wirken auf alle Zellen genau gleich.', 'Hormones act on all cells in the same way.'), L('Das Gehirn braucht nur nach dem Essen Zucker.', 'The brain needs sugar only after meals.'), L('Typ-1-Diabetes kommt vom vielen Zuckeressen.', 'Type 1 diabetes is caused by eating sugar.')],
    why: L('Die Leber baut bei Insulin Glykogen auf und bei Glucagon wieder ab.', 'With insulin the liver builds glycogen, with glucagon it breaks it down again.'),
  },
];
const LOOP: readonly Item[] = [
  {
    q: L('Im Regelkreis des Blutzuckers: Was ist der Sollwert?', 'In the blood sugar control loop: what is the set point?'),
    right: L('der Bereich, den der Körper halten will', 'the range the body tries to keep'),
    wrong: [L('der Wert, den man gerade im Blut misst', 'the value measured in the blood right now'), L('die Menge an Insulin, die gerade wirkt', 'the amount of insulin acting right now'), L('die Zeit, bis die Mahlzeit verdaut ist', 'the time until the meal has been digested')],
    why: L('Sollwert ist der Zielbereich, Istwert der gemessene Wert. Weicht er ab, wird gegengesteuert.', 'The set point is the target range, the actual value is what is measured. A deviation is counteracted.'),
  },
  {
    q: L('Warum spricht man beim Blutzucker von negativer Rückkopplung?', 'Why is blood sugar regulation called negative feedback?'),
    right: L('Die Antwort wirkt der Abweichung entgegen.', 'The response counteracts the deviation.'),
    wrong: [L('Die Antwort verstärkt die Abweichung noch.', 'The response makes the deviation larger.'), L('Der Wert darf dabei niemals mehr steigen.', 'The value may never rise again.'), L('Die Hormone haben eine schlechte Wirkung.', 'The hormones have a harmful effect.')],
    why: L('Steigt der Wert, senkt Insulin ihn. Sinkt er, hebt Glucagon ihn.', 'If the value rises, insulin lowers it. If it falls, glucagon raises it.'),
  },
  {
    q: L('Welche Größe ist im Regelkreis eine Stellgröße?', 'Which quantity is a control variable that the pancreas adjusts?'),
    right: L('die Menge an Insulin im Blut', 'the amount of insulin in the blood'),
    wrong: [L('die Menge an Blut im Körper', 'the amount of blood in the body'), L('die Uhrzeit der letzten Mahlzeit', 'the time of the last meal'), L('die Größe der Bauchspeicheldrüse', 'the size of the pancreas')],
    why: L('Die Bauchspeicheldrüse stellt die Hormonmenge ein und beeinflusst so den Blutzucker.', 'The pancreas sets the amount of hormone and so affects blood sugar.'),
  },
];
const KIND_OF: readonly Item[] = [
  {
    q: L('Das Immunsystem hat die B-Zellen zerstört. Welche Störung ist das?', 'The immune system has destroyed the B cells. Which disorder is this?'),
    right: L('Diabetes Typ 1', 'type 1 diabetes'),
    wrong: [L('Diabetes Typ 2', 'type 2 diabetes'), L('gar kein Diabetes', 'no diabetes at all')],
    why: L('Bei Typ 1 fehlt Insulin, weil die B-Zellen zerstört sind.', 'In type 1 insulin is missing because the B cells are destroyed.'),
  },
  {
    q: L('Insulin ist vorhanden, die Zellen antworten aber schwächer. Welche Störung passt?', 'Insulin is present but the cells respond more weakly. Which disorder fits?'),
    right: L('Diabetes Typ 2', 'type 2 diabetes'),
    wrong: [L('Diabetes Typ 1', 'type 1 diabetes'), L('gar kein Diabetes', 'no diabetes at all')],
    why: L('Bei Typ 2 wirkt Insulin schlechter. Es gibt mehrere Ursachen, auch die Veranlagung.', 'In type 2 insulin acts less well. There are several causes, including genetic predisposition.'),
  },
];

export function makeTask(n: number, level: Level): SugarTask {
  const nn = Math.max(1, Math.round(n));
  const kinds = KINDS[level];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const round = Math.floor((nn - 1) / kinds.length);
  const r = seededRandom(nn * 7919 + (level === 'grund' ? 191 : 4421));
  const base = { n: nn, level, kind };
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: SugarTask['data'] = {}): SugarTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data };
  };
  const numeric = (question: Loc, answer: number, tol: number, unit: string, solution: Loc, data: SugarTask['data']): SugarTask => ({ ...base, question, choices: null, answer, tol, unit, solution, data });
  const item = (list: readonly Item[]): SugarTask => {
    const m = list[round % list.length]!;
    return choice(m.q, m.right, m.wrong, m.why, { item: round % list.length });
  };
  switch (kind) {
    case 'hormon':
      return item(HORMONE);
    case 'ablauf':
      return item(ORDER);
    case 'rezeptor':
      return item(RECEPTOR);
    case 'speicher':
      return item(STORE);
    case 'aussage':
      return item(STATEMENT);
    case 'regelkreis':
      return item(LOOP);
    case 'typ':
      return item(KIND_OF);
    case 'umrechnen': {
      const G = pick(r, [72, 90, 108, 126, 144, 162, 180] as const);
      const a = mmol(G);
      return numeric(
        L(`Ein Messgerät zeigt ${G} mg/dL. Es gilt: 18 mg/dL = 1 mmol/L. Wie viele mmol/L sind das?`, `A meter shows ${G} mg/dL. Use 18 mg/dL = 1 mmol/L. How many mmol/L is that?`),
        a,
        0.05,
        'mmol/L',
        L(`${G} : 18 = ${num(a, 'de')} mmol/L.`, `${G} ÷ 18 = ${num(a, 'en')} mmol/L.`),
        { G },
      );
    }
    case 'blut': {
      const [G, litres] = pick(r, [[90, 5], [80, 5], [100, 5], [90, 4], [120, 5]] as const);
      const g = bloodGlucose(G, litres);
      return numeric(
        L(`In ${litres} L Blut sind ${G} mg/dL Glucose. 1 L sind 10 dL. Wie viel Gramm Glucose sind das?`, `${litres} L of blood contain ${G} mg/dL of glucose. 1 L is 10 dL. How many grams of glucose is that?`),
        g,
        0.05,
        'g',
        L(`${litres * 10} dL · ${G} mg/dL = ${litres * 10 * G} mg = ${num(g, 'de')} g. Das sind etwa ${num(g / CUBE_GRAMS, 'de')} Stück Würfelzucker zu 3 g.`, `${litres * 10} dL · ${G} mg/dL = ${litres * 10 * G} mg = ${num(g, 'en')} g. That is about ${num(g / CUBE_GRAMS, 'en')} sugar cubes of 3 g.`),
        { G, litres },
      );
    }
    case 'gehirn': {
      const h = pick(r, [2, 3, 6, 8, 12] as const);
      return numeric(
        L(`Das Gehirn verbraucht etwa 5 g Glucose je Stunde. Wie viel Gramm sind das in ${h} Stunden?`, `The brain uses about 5 g of glucose per hour. How many grams is that in ${h} hours?`),
        h * BRAIN_GRAMS_PER_HOUR,
        0.01,
        'g',
        L(`${h} h · 5 g/h = ${h * 5} g. An einem ganzen Tag sind es etwa 120 g.`, `${h} h · 5 g/h = ${h * 5} g. Over a whole day it is about 120 g.`),
        { h },
      );
    }
    case 'zweistunden': {
      const G = pick(r, [95, 110, 125, 215, 240, 280] as const);
      const sign = twoHour(G) === 'zeichen';
      return {
        ...base,
        question: L(`Zwei Stunden nach einem Getränk mit 75 g Glucose werden ${G} mg/dL gemessen. Wie ist der Wert einzuordnen?`, `Two hours after a drink with 75 g of glucose, ${G} mg/dL is measured. How is the value classified?`),
        choices: [L('Zeichen für Diabetes, ärztlich prüfen', 'sign of diabetes, see a doctor'), L('unauffälliger Wert für diesen Test', 'normal value for this test')],
        answer: sign ? 1 : 2,
        tol: 0,
        solution: L(
          `Ab 200 mg/dL gilt der Wert als Zeichen für Diabetes, unter 140 mg/dL als unauffällig. ${G} mg/dL ist ${sign ? 'mindestens 200' : 'unter 140'}. Entscheiden kann nur eine ärztliche Untersuchung.`,
          `From 200 mg/dL the value counts as a sign of diabetes, below 140 mg/dL as normal. ${G} mg/dL is ${sign ? 'at least 200' : 'below 140'}. Only a medical examination can decide.`,
        ),
        data: { G },
      };
    }
    case 'kurve': {
      const order = mix(r, TYPES);
      const ask = TYPES[round % 3]!;
      const names = { ohne: L('ohne Störung', 'no disorder'), typ1: L('Typ 1 ohne Behandlung', 'untreated type 1'), typ2: L('Typ 2', 'type 2') };
      const why = {
        ohne: L('Sie steigt nur wenig und ist nach zwei Stunden fast wieder am Ausgangswert.', 'It rises only a little and is almost back to the start after two hours.'),
        typ1: L('Sie beginnt schon hoch, steigt am höchsten und bleibt hoch, weil Insulin fehlt.', 'It already starts high, rises the most and stays high because insulin is missing.'),
        typ2: L('Sie liegt dazwischen und sinkt langsam, weil Insulin schwächer wirkt.', 'It lies in between and falls slowly because insulin acts more weakly.'),
      };
      const letter = 'ABC'[order.indexOf(ask)]!;
      return {
        ...base,
        question: L(`Alle drei trinken dasselbe Zuckergetränk. Welche Kurve gehört zum Fall „${names[ask].de}“?`, `All three drink the same sugary drink. Which curve belongs to the case “${names[ask].en}”?`),
        choices: [L('Kurve A', 'curve A'), L('Kurve B', 'curve B'), L('Kurve C', 'curve C')],
        answer: order.indexOf(ask) + 1,
        tol: 0,
        solution: L(`Kurve ${letter}. ${why[ask].de}`, `Curve ${letter}. ${why[ask].en}`),
        figure: order,
        data: { ask, order: order.join(',') },
      };
    }
  }
}

/** Werte der Kurven im Bild (mg/dL), zum Zeichnen und Prüfen */
export const figureCurves = (order: readonly Typ[]) => order.map((t) => drinkCurve(t).G);

/** Prüft eine Eingabe; null = keine Zahl */
export function checkTask(t: SugarTask, raw: string): boolean | null {
  const s = joinThousands(raw, t.answer)
    .trim()
    .replace(/\s*(mmol\/l|mg\/dl|g)$/i, '')
    .replace(/−/g, '-')
    .replace(',', '.');
  if (!/^[-+]?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return t.choices ? x === t.answer : Math.abs(x - t.answer) <= t.tol + 1e-9;
}
