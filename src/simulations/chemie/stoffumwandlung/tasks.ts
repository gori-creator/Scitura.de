/**
 * Übungsaufgaben „Stoffe verändern sich“: 12 Arten, die ersten sechs
 * auf grundlegendem, die anderen auf erhöhtem Niveau. Zahlen wechseln mit
 * der Aufgabennummer (reproduzierbar).
 */
import { candleProducts, carbonFromSugar, gasFromTablet, rng, rustFromIron, SALT_WATER_G, type Localized } from './model';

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

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): QuizTask {
  const num = Math.max(1, Math.round(n));
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rand = rng(num * 61 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): QuizTask => {
    const s = shuffled(opts, correct, rand);
    return { n: num, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): QuizTask => ({ n: num, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1: {
      const v = pick([0, 1, 2], rand);
      const right = [L('Eine Kerze brennt.', 'A candle burns.'), L('Ein Nagel rostet.', 'A nail rusts.'), L('Brot wird getoastet.', 'Bread is toasted.')][v]!;
      return choice(
        L('Bei welchem Vorgang entsteht ein neuer Stoff?', 'In which process does a new substance form?'),
        [right, L('Eis schmilzt.', 'Ice melts.'), L('Salz löst sich in Wasser.', 'Salt dissolves in water.'), L('Papier wird zerrissen.', 'Paper is torn.')],
        0,
        L('Nur dort entstehen neue Stoffe mit neuen Eigenschaften. Schmelzen, Lösen und Zerkleinern ändern den Stoff nicht.', 'Only there do new substances with new properties form. Melting, dissolving and cutting up do not change the substance.'),
      );
    }
    case 2:
      return choice(
        L('Was passiert beim Schmelzen von Eis?', 'What happens when ice melts?'),
        [
          L('Aus festem Wasser wird flüssiges Wasser – derselbe Stoff.', 'Solid water becomes liquid water – the same substance.'),
          L('Es entsteht ein neuer Stoff.', 'A new substance forms.'),
          L('Das Eis verschwindet, es bleibt weniger Masse.', 'The ice vanishes; less mass is left.'),
          L('Die Wasserteilchen werden größer.', 'The water particles get bigger.'),
        ],
        0,
        L('Nur der Zustand ändert sich. Im Gefrierfach wird das Wasser wieder zu Eis; die Masse bleibt gleich.', 'Only the state changes. In the freezer the water turns back into ice; the mass stays the same.'),
      );
    case 3:
      return choice(
        L('Woran erkennst du, dass beim Erhitzen von Zucker ein neuer Stoff entsteht?', 'How can you tell that a new substance forms when sugar is heated?'),
        [
          L('Er wird schwarz, riecht verbrannt und wird beim Abkühlen kein Zucker mehr.', 'It turns black, smells burnt and does not become sugar again on cooling.'),
          L('Er wird flüssig.', 'It turns liquid.'),
          L('Er wird warm.', 'It gets warm.'),
          L('Er glänzt.', 'It shines.'),
        ],
        0,
        L('Flüssig werden ist nur Schmelzen. Neue Farbe, neuer Geruch und kein Rückweg zeigen einen neuen Stoff.', 'Turning liquid is only melting. A new colour, a new smell and no way back show a new substance.'),
      );
    case 4:
      return choice(
        L('Wasser kocht und blubbert. Ist das eine chemische Reaktion?', 'Water boils and bubbles. Is that a chemical reaction?'),
        [
          L('Nein: Die Blasen sind Wasserdampf, also immer noch Wasser.', 'No: the bubbles are water vapour, so still water.'),
          L('Ja: Blasen zeigen immer eine Reaktion.', 'Yes: bubbles always show a reaction.'),
          L('Ja: Es wird heiß.', 'Yes: it gets hot.'),
          L('Ja: Das Wasser wird weniger.', 'Yes: the water gets less.'),
        ],
        0,
        L('Am kalten Deckel wird der Dampf wieder zu Wasser. Kein neuer Stoff: keine Reaktion.', 'On a cold lid the vapour turns back into water. No new substance: no reaction.'),
      );
    case 5:
      return choice(
        L('Was ist Rost?', 'What is rust?'),
        [
          L('Ein neuer Stoff aus Eisen und Sauerstoff (mit Wasser).', 'A new substance made from iron and oxygen (with water).'),
          L('Schmutz, der sich auf das Eisen legt.', 'Dirt that settles on the iron.'),
          L('Geschmolzenes Eisen.', 'Melted iron.'),
          L('Eisen, das leichter geworden ist.', 'Iron that has become lighter.'),
        ],
        0,
        L('Rost ist rotbraun, bröselig und kaum magnetisch – ein neuer Stoff. Die Eisenwolle wird beim Rosten schwerer.', 'Rust is red-brown, crumbly and hardly magnetic – a new substance. Steel wool gets heavier when it rusts.'),
      );
    case 6:
      return choice(
        L('Salz hat sich in Wasser gelöst. Wie bekommst du das Salz zurück?', 'Salt has dissolved in water. How do you get the salt back?'),
        [
          L('Das Wasser verdunsten lassen.', 'Let the water evaporate.'),
          L('Gar nicht: Es ist verschwunden.', 'Not at all: it has vanished.'),
          L('Durch ein Filterpapier gießen.', 'Pour it through filter paper.'),
          L('Das Salzwasser einfrieren.', 'Freeze the salt water.'),
        ],
        0,
        L('Beim Lösen bleibt das Salz derselbe Stoff. Verdunstet das Wasser, bleibt es zurück. Durch den Filter läuft es mit dem Wasser durch.', 'When dissolving, the salt stays the same substance. When the water evaporates it stays behind. It runs through the filter with the water.'),
      );
    case 7: {
      const m = pick([5, 10, 20, 50], rand);
      const ans = rustFromIron(m);
      return numeric(
        T((x) => `Eisenwolle mit ${x(m)} g rostet vollständig. Aus 1 g Eisen werden 1,43 g Rost. Wie schwer ist der Rost?`, (x) => `${x(m)} g of steel wool rusts completely. 1 g of iron gives 1.43 g of rust. How heavy is the rust?`),
        ans,
        Math.max(0.2, ans * 0.02),
        'g',
        T((x) => `${x(m)} g · 1,43 = ${x(ans, 1)} g. Schwerer, weil Sauerstoff aus der Luft dazukommt.`, (x) => `${x(m)} g · 1.43 = ${x(ans, 1)} g. Heavier, because oxygen from the air is added.`),
      );
    }
    case 8: {
      const m = pick([4, 5, 8], rand);
      const ans = gasFromTablet(m);
      return numeric(
        T((x) => `Eine Brausetablette wiegt ${x(m)} g. 22 % ihrer Masse entweichen im offenen Glas als Gas. Wie viel Gramm Gas entweichen?`, (x) => `A fizzy tablet weighs ${x(m)} g. 22% of its mass escapes from an open glass as gas. How many grams of gas escape?`),
        ans,
        Math.max(0.03, ans * 0.03),
        'g',
        T((x) => `${x(m)} g · 0,22 = ${x(ans, 2)} g Kohlenstoffdioxid.`, (x) => `${x(m)} g · 0.22 = ${x(ans, 2)} g of carbon dioxide.`),
      );
    }
    case 9: {
      const m = pick([5, 10, 15, 20, 30], rand);
      const w = pick([100, 150, 200, 250], rand);
      const ans = m + w;
      return numeric(
        T((x) => `${x(m)} g Salz werden in ${x(w)} g Wasser gelöst. Wie schwer ist das Salzwasser?`, (x) => `${x(m)} g of salt is dissolved in ${x(w)} g of water. How heavy is the salt water?`),
        ans,
        0.5,
        'g',
        T((x) => `${x(m)} g + ${x(w)} g = ${x(ans)} g. Beim Lösen geht keine Masse verloren.`, (x) => `${x(m)} g + ${x(w)} g = ${x(ans)} g. No mass is lost when dissolving.`),
      );
    }
    case 10: {
      const m = pick([10, 20, 50], rand);
      const ans = carbonFromSugar(m);
      return numeric(
        T((x) => `${x(m)} g Zucker werden so lange erhitzt, bis nur noch Kohle übrig ist. Zucker besteht zu 42 % aus Kohlenstoff. Wie viel Gramm Kohle bleiben höchstens?`, (x) => `${x(m)} g of sugar is heated until only charcoal is left. Sugar is 42% carbon. At most how many grams of charcoal remain?`),
        ans,
        Math.max(0.2, ans * 0.03),
        'g',
        T((x) => `${x(m)} g · 0,42 = ${x(ans, 1)} g. Der Rest entweicht als Wasserdampf.`, (x) => `${x(m)} g · 0.42 = ${x(ans, 1)} g. The rest escapes as water vapour.`),
      );
    }
    case 11: {
      const m = pick([1, 2, 5], rand);
      const ans = candleProducts(m).co2;
      return numeric(
        T((x) => `Aus 14 g Kerzenwachs entstehen 44 g Kohlenstoffdioxid. Wie viel Gramm Kohlenstoffdioxid entstehen aus ${x(m)} g Wachs?`, (x) => `14 g of candle wax gives 44 g of carbon dioxide. How many grams of carbon dioxide form from ${x(m)} g of wax?`),
        ans,
        Math.max(0.1, ans * 0.03),
        'g',
        T((x) => `${x(m)} g · 44 / 14 = ${x(ans, 1)} g. Mehr als das Wachs, weil Sauerstoff aus der Luft eingebaut wird.`, (x) => `${x(m)} g · 44 / 14 = ${x(ans, 1)} g. More than the wax, because oxygen from the air is built in.`),
      );
    }
    default: {
      const m = pick([15, 20, 25, 40], rand);
      return numeric(
        T((x) => `${x(m)} g Eis schmelzen in einer geschlossenen Dose. Wie viel Gramm Wasser sind danach in der Dose?`, (x) => `${x(m)} g of ice melts in a closed tin. How many grams of water are in the tin afterwards?`),
        m,
        0.5,
        'g',
        T((x) => `Immer noch ${x(m)} g: Beim Schmelzen bleibt die Masse gleich.`, (x) => `Still ${x(m)} g: the mass stays the same when melting.`),
      );
    }
  }
}

export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit, '');
  s = s.replace(/(kg|g)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}

/** Hilfswert für Tests: Wasser, in dem das Salz der Waage gelöst ist */
export const SCALE_WATER = SALT_WATER_G;
