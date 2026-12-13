/**
 * Übungsaufgaben „Rotkohlsaft als Anzeiger“: 12 Arten, die ersten sechs auf
 * grundlegendem, die anderen auf erhöhtem Niveau. Zahlen und Stoffe wechseln
 * mit der Aufgabennummer (reproduzierbar).
 */
import { ACID_MMOL_PER_ML, cabbageHue, dilutedPH, HUE_NAME, kindOf, KIND_NAME, NATRON_PER_ML, rng, SAMPLE, sampleKind, waterFor, type Hue, type Kind, type Localized, type SampleId } from './model';

export const TASK_COUNT = 12;

export interface QuizTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Localized;
  options: Localized[] | null;
  answer: number;
  tolerance?: number;
  unit?: string;
  solution: Localized;
}

const L = (de: string, en: string): Localized => ({ de, en });

function shuffled<T>(items: readonly T[], correct: number, rand: () => number): { items: T[]; answer: number } {
  const idx = items.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return { items: idx.map((i) => items[i]!), answer: idx.indexOf(correct) };
}

const pick = <T,>(items: readonly T[], rand: () => number): T => items[Math.floor(rand() * items.length) % items.length]!;

const de = (v: number, d = 0) => v.toFixed(d).replace('.', ',').replace('-', '−');
const en = (v: number, d = 0) => v.toFixed(d).replace('-', '−');
/** Text mit Zahlen in beiden Sprachen */
const T = (deText: (n: (v: number, d?: number) => string) => string, enText: (n: (v: number, d?: number) => string) => string): Localized => ({ de: deText(de), en: enText(en) });

const KIND_OPTS: Kind[] = ['sauer', 'neutral', 'alkalisch'];
const kindOpts = (): Localized[] => KIND_OPTS.map((k) => KIND_NAME[k]);

/** Gas aus 1 mL Essig (mL), gerundet wie in der Aufgabe */
export const GAS_PER_ML = 20;
/** Natron, das 1 mL Essig verbraucht, gerundet wie in der Aufgabe (g) */
export const NATRON_PER_ML_TASK = 0.07;

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): QuizTask {
  const num = Math.max(1, Math.round(n));
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rand = rng(num * 61 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized, keepOrder = false): QuizTask => {
    if (keepOrder) return { n: num, kind, level, question, options: opts, answer: correct, solution };
    const s = shuffled(opts, correct, rand);
    return { n: num, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): QuizTask => ({ n: num, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1:
      return choice(
        L('Welche Farbe zeigt Rotkohlsaft in einer sauren Lösung?', 'What colour does red cabbage juice show in an acidic solution?'),
        [L('rot bis pink', 'red to pink'), L('violett', 'violet'), L('blau', 'blue'), L('grün bis gelb', 'green to yellow')],
        0,
        L('Sauer: rot bis pink. Neutral: violett. Alkalisch: blau, grün, sehr stark alkalisch gelb.', 'Acidic: red to pink. Neutral: violet. Alkaline: blue, green, very strongly alkaline yellow.'),
      );
    case 2: {
      const id = pick<SampleId>(['seife', 'natron', 'reiniger', 'essig', 'zitrone', 'salz'], rand);
      const s = SAMPLE[id];
      const k = sampleKind(id);
      const hue = HUE_NAME[cabbageHue(s.pH)];
      return choice(
        L(`Rotkohlsaft wird in ${s.name.de} ${hue.de}. Ist ${s.name.de} sauer, neutral oder alkalisch?`, `Red cabbage juice turns ${hue.en} in ${s.name.en.toLowerCase()}. Is it acidic, neutral or alkaline?`),
        kindOpts(),
        KIND_OPTS.indexOf(k),
        L(`${hue.de} bedeutet ${KIND_NAME[k].de}. ${s.name.de} ist ${KIND_NAME[k].de}.`, `${cap(hue.en)} means ${KIND_NAME[k].en}. ${s.name.en} is ${KIND_NAME[k].en}.`),
        true,
      );
    }
    case 3:
      return choice(
        L('Du gibst Rotkohlsaft zu einer farblosen Flüssigkeit. Die Farbe bleibt violett. Was weißt du jetzt?', 'You add red cabbage juice to a colourless liquid. The colour stays violet. What do you know now?'),
        [
          L('Die Flüssigkeit ist neutral.', 'The liquid is neutral.'),
          L('Die Flüssigkeit ist sauer.', 'The liquid is acidic.'),
          L('Die Flüssigkeit ist alkalisch.', 'The liquid is alkaline.'),
          L('Man kann nichts sagen.', 'You cannot tell anything.'),
        ],
        0,
        L('Violett ist die Farbe von Rotkohlsaft in neutralen Lösungen, z. B. in Wasser oder Salzwasser.', 'Violet is the colour of red cabbage juice in neutral solutions, e.g. in water or salt water.'),
      );
    case 4: {
      const set = pick<[SampleId, SampleId, SampleId]>(
        [
          ['zitrone', 'leitung', 'reiniger'],
          ['essig', 'salz', 'seife'],
          ['sprudel', 'dest', 'natron'],
        ],
        rand,
      );
      const a = SAMPLE[set[0]].name;
      const b = SAMPLE[set[1]].name;
      const c = SAMPLE[set[2]].name;
      const order = (x: Localized, y: Localized, z: Localized) => L(`${x.de} – ${y.de} – ${z.de}`, `${x.en} – ${y.en} – ${z.en}`);
      return choice(
        L(`Ordne von sauer nach alkalisch: ${b.de}, ${c.de}, ${a.de}.`, `Order from acidic to alkaline: ${b.en}, ${c.en}, ${a.en}.`),
        [order(a, b, c), order(c, b, a), order(b, a, c), order(a, c, b)],
        0,
        L(`${a.de} ist sauer, ${b.de} neutral, ${c.de} alkalisch.`, `${a.en} is acidic, ${b.en} neutral, ${c.en} alkaline.`),
      );
    }
    case 5:
      return choice(
        L('Warum prüft man im Labor nicht mit der Zunge, ob etwas sauer ist?', 'Why do you not test with your tongue in the lab whether something is acidic?'),
        [
          L('Manche Stoffe sind giftig oder ätzend – man sieht es ihnen nicht an.', 'Some substances are poisonous or corrosive – you cannot see it.'),
          L('Weil die Zunge nur süß schmecken kann.', 'Because the tongue can only taste sweet.'),
          L('Weil saure Stoffe keinen Geschmack haben.', 'Because acidic substances have no taste.'),
          L('Das darf man, wenn die Flüssigkeit farblos ist.', 'You may, if the liquid is colourless.'),
        ],
        0,
        L('Im Labor wird nie probiert. Viele gefährliche Flüssigkeiten sind farblos und sehen aus wie Wasser. Ein Anzeiger wie Rotkohlsaft zeigt es gefahrlos.', 'In the lab you never taste anything. Many dangerous liquids are colourless and look like water. An indicator such as red cabbage juice shows it safely.'),
      );
    case 6:
      return choice(
        L('In welcher Reihenfolge stellt man Rotkohlsaft her?', 'In which order do you make red cabbage juice?'),
        [
          L('schneiden – heißes Wasser darüber – ziehen lassen – abgießen', 'chop – pour hot water over it – let it steep – pour off'),
          L('abgießen – schneiden – ziehen lassen – heißes Wasser darüber', 'pour off – chop – let it steep – pour hot water over it'),
          L('heißes Wasser darüber – abgießen – schneiden – ziehen lassen', 'pour hot water over it – pour off – chop – let it steep'),
          L('ziehen lassen – schneiden – abgießen – heißes Wasser darüber', 'let it steep – chop – pour off – pour hot water over it'),
        ],
        0,
        L('Erst klein schneiden, dann heißes Wasser darüber (Lehrkraft), etwa 10 Minuten ziehen lassen und durch ein Sieb abgießen.', 'First chop it, then pour hot water over it (teacher), let it steep for about 10 minutes and pour it through a sieve.'),
      );
    case 7: {
      const z = pick([2, 4, 7, 9, 12], rand);
      const k = kindOf(z);
      return choice(
        T((x) => `Ein Teststreifen zeigt die Zahl ${x(z)}. Ist die Lösung sauer, neutral oder alkalisch?`, (x) => `A test strip shows the number ${x(z)}. Is the solution acidic, neutral or alkaline?`),
        kindOpts(),
        KIND_OPTS.indexOf(k),
        T((x) => `Unter 7 sauer, um 7 neutral, über 7 alkalisch. ${x(z)} ist ${KIND_NAME[k].de}.`, (x) => `Below 7 acidic, around 7 neutral, above 7 alkaline. ${x(z)} is ${KIND_NAME[k].en}.`),
        true,
      );
    }
    case 8: {
      const id = pick<SampleId>(['essig', 'zitrone', 'seife'], rand);
      const s = SAMPLE[id];
      const ans = dilutedPH(id, 1);
      const up = s.pH < 7;
      return numeric(
        T(
          (x) => `${s.name.de} hat die Zahl ${x(s.pH, 1)}. Bei jeder Verdünnung 1 : 10 rückt die Zahl um 0,5 zur 7 hin. Welche Zahl hat ${s.name.de} 1 : 10 verdünnt?`,
          (x) => `${s.name.en} has the number ${x(s.pH, 1)}. With each 1 : 10 dilution the number moves 0.5 towards 7. What number does ${s.name.en.toLowerCase()} diluted 1 : 10 have?`,
        ),
        ans,
        0.05,
        '',
        T(
          (x) => `${x(s.pH, 1)} ${up ? '+' : '−'} 0,5 = ${x(ans, 1)}. Immer noch ${KIND_NAME[kindOf(ans)].de}.`,
          (x) => `${x(s.pH, 1)} ${up ? '+' : '−'} 0.5 = ${x(ans, 1)}. Still ${KIND_NAME[kindOf(ans)].en}.`,
        ),
      );
    }
    case 9: {
      const m = pick([1, 2, 3.5], rand);
      const ans = m / NATRON_PER_ML_TASK;
      return numeric(
        T(
          (x) => `In einer Natronlösung sind ${x(m, m % 1 ? 1 : 0)} g Natron. 1 mL Essig verbraucht 0,07 g Natron. Nach wie viel mL Essig hört das Sprudeln auf?`,
          (x) => `A baking soda solution contains ${x(m, m % 1 ? 1 : 0)} g of baking soda. 1 mL of vinegar uses up 0.07 g of baking soda. After how many mL of vinegar does the fizzing stop?`,
        ),
        ans,
        Math.max(0.5, ans * 0.03),
        'mL',
        T((x) => `${x(m, m % 1 ? 1 : 0)} g : 0,07 g/mL ≈ ${x(ans, 1)} mL. Dann ist das Natron aufgebraucht, die Lösung wird pink.`, (x) => `${x(m, m % 1 ? 1 : 0)} g : 0.07 g/mL ≈ ${x(ans, 1)} mL. Then the baking soda is used up and the solution turns pink.`),
      );
    }
    case 10: {
      const z = pick([2, 7, 9, 11, 13], rand);
      const right = cabbageHue(z);
      const pool: Hue[] = ['red', 'violet', 'blue', 'green', 'yellow'];
      const opts = pool.map((h) => HUE_NAME[h]);
      return choice(
        T((x) => `Welche Farbe zeigt Rotkohlsaft bei der Zahl ${x(z)}?`, (x) => `What colour does red cabbage juice show at the number ${x(z)}?`),
        opts,
        pool.indexOf(right),
        L('Rotkohlsaft: rot (2) – pink (4) – violett (7) – blau (8–9) – grün (10–11) – gelb (13).', 'Red cabbage juice: red (2) – pink (4) – violet (7) – blue (8–9) – green (10–11) – yellow (13).'),
        true,
      );
    }
    case 11: {
      const v = pick([5, 10, 20], rand);
      const ans = waterFor(v, 1);
      return numeric(
        T((x) => `Du willst ${x(v)} mL Essig 1 : 10 verdünnen. Wie viel mL Wasser gibst du dazu?`, (x) => `You want to dilute ${x(v)} mL of vinegar 1 : 10. How many mL of water do you add?`),
        ans,
        0.5,
        'mL',
        T((x) => `1 : 10 heißt: Am Ende ist es zehnmal so viel. ${x(v)} mL · 10 = ${x(v * 10)} mL, also ${x(v * 10)} − ${x(v)} = ${x(ans)} mL Wasser.`, (x) => `1 : 10 means: in the end there is ten times as much. ${x(v)} mL · 10 = ${x(v * 10)} mL, so ${x(v * 10)} − ${x(v)} = ${x(ans)} mL of water.`),
      );
    }
    default: {
      const m = pick([5, 10, 15], rand);
      const ans = m * GAS_PER_ML;
      return numeric(
        T(
          (x) => `Essig tropft in Natronlösung. Solange Natron da ist, entstehen aus 1 mL Essig etwa 20 mL Gas. Wie viel mL Gas entstehen aus ${x(m)} mL Essig?`,
          (x) => `Vinegar drips into baking soda solution. As long as there is baking soda, 1 mL of vinegar gives about 20 mL of gas. How many mL of gas form from ${x(m)} mL of vinegar?`,
        ),
        ans,
        Math.max(2, ans * 0.03),
        'mL',
        T((x) => `${x(m)} · 20 mL = ${x(ans)} mL Kohlenstoffdioxid.`, (x) => `${x(m)} · 20 mL = ${x(ans)} mL of carbon dioxide.`),
      );
    }
  }
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit, '');
  s = s.replace(/(ml|mL)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}

/** Hilfswerte für Tests: Modellwerte hinter den gerundeten Aufgabenzahlen */
export const MODEL_GAS_PER_ML = ACID_MMOL_PER_ML * 24;
export const MODEL_NATRON_PER_ML = NATRON_PER_ML;
