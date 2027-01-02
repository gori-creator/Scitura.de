/**
 * Übungsaufgaben „Kristalle“: 12 Arten, die ersten sechs auf grundlegendem,
 * die anderen auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer
 * (reproduzierbar). Löslichkeiten wie im Modell (Tabellenwerte).
 */
import { coolYield, dissolvedMax, evapYield, rng, solubility, waterAtStart, type Localized } from './model';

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

/** Löslichkeit von Kochsalz bei 20 °C, gerundet wie in den Aufgaben (g je 100 g Wasser) */
export const SALT_20 = 36;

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
        L('Was bedeutet „gesättigte Lösung“?', 'What does “saturated solution” mean?'),
        [
          L('Es löst sich nichts mehr, der Rest bleibt liegen.', 'Nothing more dissolves, the rest stays at the bottom.'),
          L('Die Lösung ist besonders sauber.', 'The solution is especially clean.'),
          L('Die Lösung ist sehr heiß.', 'The solution is very hot.'),
          L('Es ist noch gar nichts gelöst.', 'Nothing has dissolved yet.'),
        ],
        0,
        L('Gesättigt heißt: Das Wasser hat so viel gelöst, wie es kann. Was mehr dazukommt, bleibt als Bodensatz liegen.', 'Saturated means: the water has dissolved as much as it can. Anything added stays at the bottom.'),
      );
    case 2: {
      const which = pick(['salz', 'alaun'] as const, rand);
      return which === 'salz'
        ? choice(
            L('Welche Form haben Kochsalzkristalle?', 'What shape do table salt crystals have?'),
            [L('Würfel', 'cube'), L('Achtflächner', 'octahedron'), L('Kugel', 'sphere'), L('Sechseck-Stern', 'six-pointed star')],
            0,
            L('Kochsalz bildet Würfel. Unter der Lupe sieht man gerade Kanten und rechte Winkel.', 'Table salt forms cubes. Under a magnifier you can see straight edges and right angles.'),
          )
        : choice(
            L('Welche Form haben Alaunkristalle?', 'What shape do alum crystals have?'),
            [L('Achtflächner', 'octahedron'), L('Würfel', 'cube'), L('Kugel', 'sphere'), L('Säule', 'column')],
            0,
            L('Alaun bildet Achtflächner: zwei Pyramiden, Boden an Boden.', 'Alum forms octahedra: two pyramids joined at the base.'),
          );
    }
    case 3:
      return choice(
        L('Wie bekommst du das Salz aus Salzwasser zurück?', 'How do you get the salt back out of salt water?'),
        [
          L('Wasser verdunsten lassen', 'let the water evaporate'),
          L('durch einen Kaffeefilter gießen', 'pour it through a coffee filter'),
          L('lange umrühren', 'stir for a long time'),
          L('in den Kühlschrank stellen', 'put it in the fridge'),
        ],
        0,
        L('Das Wasser verdunstet, das Salz bleibt als Kristalle zurück. Durch den Filter geht gelöstes Salz einfach mit hindurch.', 'The water evaporates and the salt stays behind as crystals. Dissolved salt simply passes through a filter.'),
      );
    case 4:
      return choice(
        L('Du rührst lange, aber am Boden bleibt Zucker liegen. Warum?', 'You stir for a long time, but sugar stays at the bottom. Why?'),
        [
          L('Das Wasser kann nicht mehr Zucker lösen – die Lösung ist gesättigt.', 'The water cannot dissolve more sugar – the solution is saturated.'),
          L('Du hast nicht lange genug gerührt.', 'You did not stir long enough.'),
          L('Zucker löst sich gar nicht in Wasser.', 'Sugar does not dissolve in water at all.'),
          L('Der Zucker ist schmutzig.', 'The sugar is dirty.'),
        ],
        0,
        L('In 100 g Wasser löst sich nur eine bestimmte Menge Zucker (bei 20 °C etwa 200 g). Der Rest bleibt liegen. Warmes Wasser löst mehr.', 'Only a certain amount of sugar dissolves in 100 g of water (about 200 g at 20 °C). The rest stays at the bottom. Warm water dissolves more.'),
      );
    case 5:
      return choice(
        L('Du möchtest einen großen Alaunkristall. Wie lässt du die Lösung abkühlen?', 'You want one large alum crystal. How do you let the solution cool?'),
        [L('langsam, ohne zu rütteln', 'slowly, without shaking'), L('schnell im Eisbad', 'quickly in an ice bath'), L('mit viel Rühren', 'while stirring a lot'), L('ganz egal', 'it does not matter')],
        0,
        L('Langsam wachsen wenige große Kristalle. Schnell entstehen überall kleine Keime, und man bekommt viele kleine Kristalle.', 'Slowly, a few large crystals grow. Quickly, small seeds form everywhere and you get many small crystals.'),
      );
    case 6:
      return choice(
        L('Ein Kristall wird größer. Was passiert mit seinen Teilchen?', 'A crystal gets bigger. What happens to its particles?'),
        [
          L('Neue Teilchen reihen sich im gleichen Muster an.', 'New particles line up in the same pattern.'),
          L('Die Teilchen werden größer.', 'The particles get bigger.'),
          L('Die Teilchen schmelzen zusammen.', 'The particles melt together.'),
          L('Die Teilchen verschwinden.', 'The particles disappear.'),
        ],
        0,
        L('Die Teilchen bleiben gleich groß. Aus der Lösung lagern sich immer mehr Teilchen im gleichen Muster an, Schicht für Schicht.', 'The particles stay the same size. More and more particles from the solution attach in the same pattern, layer by layer.'),
      );
    case 7: {
      const t = pick([20, 40, 60, 80], rand);
      const ans = solubility('alaun', t);
      return numeric(
        T(
          (x) => `Tabelle Alaun (g je 100 g Wasser): 20 °C 5,9 · 40 °C 11,7 · 60 °C 24,8 · 80 °C 71. Wie viel g Alaun lösen sich bei ${x(t)} °C in 100 g Wasser?`,
          (x) => `Alum table (g per 100 g water): 20 °C 5.9 · 40 °C 11.7 · 60 °C 24.8 · 80 °C 71. How many g of alum dissolve in 100 g of water at ${x(t)} °C?`,
        ),
        ans,
        0.1,
        'g',
        T((x) => `Abgelesen: ${x(ans, 1)} g.`, (x) => `Read off: ${x(ans, 1)} g.`),
      );
    }
    case 8: {
      const [t1, t2] = pick(
        [
          [60, 20],
          [40, 20],
          [80, 40],
          [60, 40],
        ] as const,
        rand,
      );
      const ans = coolYield('alaun', t1, t2);
      const s1 = solubility('alaun', t1);
      const s2 = solubility('alaun', t2);
      return numeric(
        T(
          (x) =>
            `100 g Wasser sind bei ${x(t1)} °C mit Alaun gesättigt (${x(s1, 1)} g gelöst). Die Lösung kühlt auf ${x(t2)} °C ab; dort lösen sich nur ${x(s2, 1)} g. Wie viel g Alaun kristallisieren aus?`,
          (x) =>
            `100 g of water are saturated with alum at ${x(t1)} °C (${x(s1, 1)} g dissolved). The solution cools to ${x(t2)} °C, where only ${x(s2, 1)} g dissolve. How many g of alum crystallise?`,
        ),
        ans,
        0.1,
        'g',
        T((x) => `${x(s1, 1)} g − ${x(s2, 1)} g = ${x(ans, 1)} g.`, (x) => `${x(s1, 1)} g − ${x(s2, 1)} g = ${x(ans, 1)} g.`),
      );
    }
    case 9:
      return choice(
        L('Warum bekommt man beim Abkühlen viele Alaunkristalle, aber kaum Kochsalzkristalle?', 'Why does cooling give many alum crystals but hardly any salt crystals?'),
        [
          L('Bei Alaun hängt die Löslichkeit stark von der Temperatur ab, bei Kochsalz kaum.', 'Alum’s solubility depends strongly on temperature, table salt’s hardly at all.'),
          L('Kochsalz löst sich gar nicht in Wasser.', 'Table salt does not dissolve in water at all.'),
          L('Alaun ist schwerer als Kochsalz.', 'Alum is heavier than table salt.'),
          L('Kochsalz verdunstet beim Abkühlen.', 'Table salt evaporates while cooling.'),
        ],
        0,
        T(
          (x) => `Alaun: bei 60 °C ${x(solubility('alaun', 60), 1)} g, bei 20 °C nur ${x(solubility('alaun', 20), 1)} g. Kochsalz: ${x(solubility('salz', 60), 1)} g gegen ${x(solubility('salz', 20), 1)} g – fast gleich.`,
          (x) => `Alum: ${x(solubility('alaun', 60), 1)} g at 60 °C, only ${x(solubility('alaun', 20), 1)} g at 20 °C. Table salt: ${x(solubility('salz', 60), 1)} g versus ${x(solubility('salz', 20), 1)} g – almost the same.`,
        ),
      );
    case 10: {
      const m = pick([18, 27, 30], rand);
      const w = (m / SALT_20) * 100;
      const ans = 100 - w;
      return numeric(
        T(
          (x) => `In 100 g Wasser sind ${x(m)} g Kochsalz gelöst. Bei 20 °C halten 100 g Wasser höchstens ${SALT_20} g Kochsalz. Wie viel g Wasser müssen verdunsten, bis die ersten Kristalle entstehen?`,
          (x) => `${x(m)} g of table salt are dissolved in 100 g of water. At 20 °C, 100 g of water hold at most ${SALT_20} g of salt. How many g of water must evaporate before the first crystals form?`,
        ),
        ans,
        0.6,
        'g',
        T(
          (x) => `${x(m)} g Salz brauchen ${x(m)} : ${SALT_20} · 100 g = ${x(w, 1)} g Wasser. Es müssen also 100 − ${x(w, 1)} = ${x(ans, 1)} g verdunsten.`,
          (x) => `${x(m)} g of salt need ${x(m)} : ${SALT_20} · 100 g = ${x(w, 1)} g of water. So 100 − ${x(w, 1)} = ${x(ans, 1)} g must evaporate.`,
        ),
      );
    }
    case 11: {
      const m = pick([30, 36], rand);
      const left = pick([25, 50], rand);
      const held = (SALT_20 * left) / 100;
      const ans = Math.max(0, m - held);
      return numeric(
        T(
          (x) => `${x(m)} g Kochsalz waren in 100 g Wasser gelöst. Jetzt sind nur noch ${x(left)} g Wasser übrig (100 g Wasser halten ${SALT_20} g Salz). Wie viel g Salz liegen als Kristalle in der Schale?`,
          (x) => `${x(m)} g of table salt were dissolved in 100 g of water. Now only ${x(left)} g of water are left (100 g of water hold ${SALT_20} g of salt). How many g of salt lie in the dish as crystals?`,
        ),
        ans,
        0.2,
        'g',
        T(
          (x) => `${x(left)} g Wasser halten ${x(held, 1)} g gelöst. Kristalle: ${x(m)} − ${x(held, 1)} = ${x(ans, 1)} g.`,
          (x) => `${x(left)} g of water hold ${x(held, 1)} g in solution. Crystals: ${x(m)} − ${x(held, 1)} = ${x(ans, 1)} g.`,
        ),
      );
    }
    default: {
      const k = pick([2, 3], rand);
      const ans = k * k * k;
      return numeric(
        T(
          (x) => `Ein Salzwürfel hat ${x(k)}-mal so lange Kanten wie ein anderer. Wie viel mal so schwer ist er?`,
          (x) => `One salt cube has edges ${x(k)} times as long as another. How many times as heavy is it?`,
        ),
        ans,
        0,
        '',
        T(
          (x) => `Er ist ${x(k)}-mal so lang, so breit und so hoch: ${x(k)} · ${x(k)} · ${x(k)} = ${x(ans)}. Es passen ${x(ans)} kleine Würfel hinein.`,
          (x) => `It is ${x(k)} times as long, as wide and as high: ${x(k)} · ${x(k)} · ${x(k)} = ${x(ans)}. ${x(ans)} small cubes fit inside.`,
        ),
      );
    }
  }
}

export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit, '');
  s = s.replace(/(g|mal|x|×)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}

/** Hilfswerte für Tests: gerundete Aufgabenzahl gegen Modell */
export const MODEL_SALT_20 = solubility('salz', 20);
export const modelEvapStart = (m: number): number => 100 - waterAtStart('salz', m);
export const modelEvapYield = (m: number, w: number): number => evapYield('salz', m, w);
export const modelHeld = (w: number): number => dissolvedMax('salz', 20, w);
