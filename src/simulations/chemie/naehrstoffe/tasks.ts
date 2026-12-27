/**
 * Übungsaufgaben „Nährstoffe nachweisen“: 12 Arten, die ersten sechs auf
 * grundlegendem, die anderen auf erhöhtem Niveau. Zahlen und Lebensmittel
 * wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { joinThousands } from '../../../sim-core';
import { energy, FOOD, fatLevel, KJ_PER_G, KJ_PER_KCAL, levelSign, positive, rng, signature, starchLevel, TEST_KINDS, testLevel, type FoodId, type Localized } from './model';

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

/** k verschiedene Einträge aus items */
function sample<T>(items: readonly T[], k: number, rand: () => number): T[] {
  const pool = [...items];
  const out: T[] = [];
  while (out.length < k && pool.length) out.push(pool.splice(Math.floor(rand() * pool.length) % pool.length, 1)[0]!);
  return out;
}

const de = (v: number, d = 0) => v.toFixed(d).replace('.', ',').replace('-', '−');
const en = (v: number, d = 0) => v.toFixed(d).replace('-', '−');
/** Zahl mit Dezimalstelle nur, wenn nötig */
const nn = (f: (v: number, d?: number) => string, v: number) => f(v, Math.abs(v - Math.round(v)) > 1e-9 ? 1 : 0);
/** Text mit Zahlen in beiden Sprachen */
const T = (deText: (n: (v: number, d?: number) => string) => string, enText: (n: (v: number, d?: number) => string) => string): Localized => ({ de: deText(de), en: enText(en) });

const name = (id: FoodId) => FOOD[id].short;

/** Lebensmittel mit Brennwert (ohne Wasser) */
const ENERGY_FOODS: FoodId[] = ['kartoffel', 'brot', 'nudeln', 'haferflocken', 'apfel', 'banane', 'zucker', 'honig', 'gummibaerchen', 'milch', 'butter', 'nuesse', 'chips', 'kaese', 'schokolade'];

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): QuizTask {
  const num = Math.max(1, Math.round(n));
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rand = rng(num * 53 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): QuizTask => {
    const s = shuffled(opts, correct, rand);
    return { n: num, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): QuizTask => ({ n: num, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1: {
      const v = pick([0, 1, 2], rand);
      const nutrient = [L('Stärke', 'starch'), L('Fett', 'fat'), L('Traubenzucker', 'glucose')][v]!;
      const opts = [L('Iod-Kaliumiodid-Lösung', 'iodine solution'), L('Fettfleckprobe auf Papier', 'grease-spot test on paper'), L('Traubenzucker-Teststreifen', 'glucose test strip'), L('Kalkwasser', 'limewater')];
      const why = [
        L('Iod-Kaliumiodid-Lösung färbt Stärke blauschwarz.', 'Iodine solution turns starch blue-black.'),
        L('Fett hinterlässt auf Papier einen durchscheinenden Fleck, der beim Trocknen bleibt.', 'Fat leaves a see-through spot on paper that stays after drying.'),
        L('Der Teststreifen wird grün, wenn Traubenzucker in der Probe ist.', 'The test strip turns green if there is glucose in the sample.'),
      ][v]!;
      return choice(L(`Mit welcher Probe weist man ${nutrient.de} nach?`, `Which test detects ${nutrient.en}?`), opts, v, L(`${opts[v]!.de}. ${why.de} Kalkwasser weist Kohlenstoffdioxid nach.`, `${opts[v]!.en}. ${why.en} Limewater detects carbon dioxide.`));
    }
    case 2: {
      const withStarch = rand() < 0.6;
      const id = withStarch ? pick(['kartoffel', 'brot', 'nudeln', 'haferflocken', 'chips'] as FoodId[], rand) : pick(['apfel', 'zucker', 'butter', 'kaese', 'honig'] as FoodId[], rand);
      const opts = [L('Sie wird blauschwarz.', 'It turns blue-black.'), L('Sie bleibt braun.', 'It stays brown.'), L('Sie wird grün.', 'It turns green.'), L('Sie wird farblos.', 'It turns colourless.')];
      const correct = starchLevel(id) > 0 ? 0 : 1;
      return choice(
        L(`Du gibst einen Tropfen der braunen Iod-Kaliumiodid-Lösung auf ${name(id).de}. Was beobachtest du?`, `You put a drop of the brown iodine solution on ${name(id).en}. What do you see?`),
        opts,
        correct,
        correct === 0
          ? L(`${name(id).de.charAt(0).toUpperCase() + name(id).de.slice(1)} enthält Stärke (${de(FOOD[id].starch, 0)} g in 100 g). Die Lösung wird blauschwarz.`, `${name(id).en.charAt(0).toUpperCase() + name(id).en.slice(1)} contains starch (${en(FOOD[id].starch, 0)} g in 100 g). The solution turns blue-black.`)
          : L(`In ${name(id).de} ist keine Stärke. Die Lösung bleibt braun.`, `There is no starch in ${name(id).en}. The solution stays brown.`),
      );
    }
    case 3: {
      const opts = [
        L('Auch Wasser macht einen Fleck. Er verschwindet beim Trocknen, ein Fettfleck bleibt.', 'Water makes a spot too. It disappears when drying, a fat spot stays.'),
        L('Fett wird erst beim Trocknen gebildet.', 'Fat only forms while drying.'),
        L('Damit das Papier nicht reißt.', 'So that the paper does not tear.'),
        L('Beim Trocknen wird aus Zucker Fett.', 'While drying, sugar turns into fat.'),
      ];
      return choice(L('Bei der Fettfleckprobe lässt man das Papier erst trocknen. Warum?', 'In the grease-spot test you let the paper dry first. Why?'), opts, 0, L('Wasser verdunstet, Fett nicht. Nur der Fleck, der nach dem Trocknen bleibt und Licht durchlässt, zeigt Fett an.', 'Water evaporates, fat does not. Only the spot that remains after drying and lets light through shows fat.'));
    }
    case 4: {
      const fatty = pick(['butter', 'oel', 'nuesse', 'chips', 'kaese', 'schokolade'] as FoodId[], rand);
      const lean = sample(['apfel', 'gurke', 'zucker', 'honig', 'kartoffel', 'apfelsaft', 'wasser', 'gummibaerchen'] as FoodId[], 3, rand);
      const ids = [fatty, ...lean];
      return choice(
        L('Welches Lebensmittel hinterlässt nach dem Trocknen einen durchscheinenden Fleck?', 'Which food leaves a see-through spot after drying?'),
        ids.map((i) => L(cap(name(i).de), cap(name(i).en))),
        0,
        L(`${cap(name(fatty).de)} enthält viel Fett (${de(FOOD[fatty].fat, 0)} g in 100 g). Die anderen enthalten kaum Fett; ihr nasser Fleck verschwindet.`, `${cap(name(fatty).en)} contains a lot of fat (${en(FOOD[fatty].fat, 0)} g in 100 g). The others hardly contain fat; their wet spot disappears.`),
      );
    }
    case 5: {
      if (rand() < 0.5) {
        const opts = [L('Traubenzucker', 'glucose'), L('Haushaltszucker', 'table sugar'), L('Stärke', 'starch'), L('Milchzucker', 'milk sugar')];
        return choice(L('Welcher Stoff färbt den Traubenzucker-Teststreifen grün?', 'Which substance turns the glucose test strip green?'), opts, 0, L('Nur Traubenzucker. Haushaltszucker und Milchzucker sind Doppelzucker, Stärke ist eine lange Kette – sie passen nicht in das „Schloss“ des Streifens.', 'Only glucose. Table sugar and milk sugar are double sugars, starch is a long chain – they do not fit the “lock” of the strip.'));
      }
      const yes = pick(['honig', 'traubenzucker', 'apfelsaft', 'apfel'] as FoodId[], rand);
      const no = sample(['zucker', 'milch', 'brot', 'butter', 'schokolade', 'kartoffel'] as FoodId[], 3, rand);
      return choice(
        L('Bei welchem Lebensmittel wird der Traubenzucker-Teststreifen grün?', 'For which food does the glucose test strip turn green?'),
        [yes, ...no].map((i) => L(cap(name(i).de), cap(name(i).en))),
        0,
        L(`${cap(name(yes).de)} enthält Traubenzucker. Bei ${no.map((i) => name(i).de).join(', ')} bleibt der Streifen gelb – auch wenn manches davon süß schmeckt.`, `${cap(name(yes).en)} contains glucose. With ${no.map((i) => name(i).en).join(', ')} the strip stays yellow – even if some of them taste sweet.`),
      );
    }
    case 6: {
      const ids = sample(ENERGY_FOODS, 4, rand);
      let best = 0;
      ids.forEach((id, i) => {
        if (energy(id).kj > energy(ids[best]!).kj) best = i;
      });
      const b = ids[best]!;
      return choice(
        L('Welches Lebensmittel liefert je 100 g die meiste Energie?', 'Which food gives the most energy per 100 g?'),
        ids.map((i) => L(cap(name(i).de), cap(name(i).en))),
        best,
        L(
          `${cap(name(b).de)}: ${de(Math.round(energy(b).kj))} kJ je 100 g. ${fatLevel(b) === 2 ? 'Viel Fett bedeutet viel Energie: 1 g Fett liefert 37 kJ, 1 g Zucker nur 17 kJ.' : 'Es enthält die meisten Nährstoffe und wenig Wasser.'}`,
          `${cap(name(b).en)}: ${en(Math.round(energy(b).kj))} kJ per 100 g. ${fatLevel(b) === 2 ? 'A lot of fat means a lot of energy: 1 g of fat gives 37 kJ, 1 g of sugar only 17 kJ.' : 'It contains the most nutrients and little water.'}`,
        ),
      );
    }
    case 7: {
      const id = pick(ENERGY_FOODS, rand);
      const f = FOOD[id];
      const e = energy(id);
      return numeric(
        T(
          (x) => `100 g ${name(id).de} enthalten ${nn(x, f.fat)} g Fett, ${nn(x, f.carbs)} g Kohlenhydrate und ${nn(x, f.protein)} g Eiweiß. Berechne den Brennwert in kJ (Fett 37 kJ/g, Kohlenhydrate und Eiweiß je 17 kJ/g).`,
          (x) => `100 g of ${name(id).en} contain ${nn(x, f.fat)} g fat, ${nn(x, f.carbs)} g carbohydrates and ${nn(x, f.protein)} g protein. Calculate the energy value in kJ (fat 37 kJ/g, carbohydrates and protein 17 kJ/g each).`,
        ),
        Math.round(e.kj),
        Math.max(3, Math.round(e.kj * 0.02)),
        'kJ',
        T(
          (x) => `${nn(x, f.fat)} · 37 + ${nn(x, f.carbs)} · 17 + ${nn(x, f.protein)} · 17 = ${x(e.fat, 0)} + ${x(e.carbs, 0)} + ${x(e.protein, 0)} ≈ ${x(Math.round(e.kj))} kJ.`,
          (x) => `${nn(x, f.fat)} · 37 + ${nn(x, f.carbs)} · 17 + ${nn(x, f.protein)} · 17 = ${x(e.fat, 0)} + ${x(e.carbs, 0)} + ${x(e.protein, 0)} ≈ ${x(Math.round(e.kj))} kJ.`,
        ),
      );
    }
    case 8: {
      const id = pick(['schokolade', 'chips', 'nuesse', 'gummibaerchen', 'brot', 'kaese'] as FoodId[], rand);
      const per100 = Math.round(energy(id).kj / 10) * 10;
      const m = pick([20, 25, 30, 40, 50, 60, 75], rand);
      const ans = (per100 * m) / 100;
      return numeric(
        T((x) => `${cap(name(id).de)} hat einen Brennwert von ${x(per100)} kJ je 100 g. Wie viel Energie liefert eine Portion von ${x(m)} g?`, (x) => `${cap(name(id).en)} has an energy value of ${x(per100)} kJ per 100 g. How much energy does a portion of ${x(m)} g give?`),
        ans,
        Math.max(2, ans * 0.02),
        'kJ',
        T((x) => `${x(per100)} kJ · ${x(m)} g / 100 g = ${x(ans, ans % 1 ? 1 : 0)} kJ.`, (x) => `${x(per100)} kJ · ${x(m)} g / 100 g = ${x(ans, ans % 1 ? 1 : 0)} kJ.`),
      );
    }
    case 9: {
      const m = pick([5, 10, 15, 20, 30], rand);
      const ans = (m * KJ_PER_G.fat) / KJ_PER_G.carbs;
      return numeric(
        T((x) => `Wie viel Gramm Zucker liefern so viel Energie wie ${x(m)} g Fett? (Fett 37 kJ/g, Zucker 17 kJ/g)`, (x) => `How many grams of sugar give as much energy as ${x(m)} g of fat? (fat 37 kJ/g, sugar 17 kJ/g)`),
        ans,
        0.6,
        'g',
        T((x) => `${x(m)} g · 37 kJ/g = ${x(m * 37)} kJ; ${x(m * 37)} kJ / 17 kJ/g ≈ ${x(ans, 1)} g. Fett liefert je Gramm gut doppelt so viel Energie.`, (x) => `${x(m)} g · 37 kJ/g = ${x(m * 37)} kJ; ${x(m * 37)} kJ / 17 kJ/g ≈ ${x(ans, 1)} g. Per gram, fat gives more than twice as much energy.`),
      );
    }
    case 10: {
      const id = pick(['schokolade', 'chips', 'nuesse', 'kaese', 'milch', 'haferflocken', 'butter'] as FoodId[], rand);
      const e = energy(id);
      const share = (e.fat / e.kj) * 100;
      return numeric(
        T(
          (x) => `100 g ${name(id).de} liefern ${x(Math.round(e.kj))} kJ, davon stammen ${x(Math.round(e.fat))} kJ aus Fett. Wie viel Prozent der Energie kommen aus Fett?`,
          (x) => `100 g of ${name(id).en} give ${x(Math.round(e.kj))} kJ, of which ${x(Math.round(e.fat))} kJ come from fat. What percentage of the energy comes from fat?`,
        ),
        (Math.round(e.fat) / Math.round(e.kj)) * 100,
        1,
        '%',
        T((x) => `${x(Math.round(e.fat))} / ${x(Math.round(e.kj))} · 100 % ≈ ${x(share, 0)} %.`, (x) => `${x(Math.round(e.fat))} / ${x(Math.round(e.kj))} · 100 % ≈ ${x(share, 0)} %.`),
      );
    }
    case 11: {
      const kj = pick([420, 840, 1000, 1260, 2100, 8400], rand);
      const ans = kj / KJ_PER_KCAL;
      return numeric(
        T((x) => `Auf einer Verpackung steht ${x(kj)} kJ. Wie viele Kilokalorien sind das? (1 kcal = 4,184 kJ)`, (x) => `A packet says ${x(kj)} kJ. How many kilocalories is that? (1 kcal = 4.184 kJ)`),
        ans,
        Math.max(2, ans * 0.01),
        'kcal',
        T((x) => `${x(kj)} kJ / 4,184 ≈ ${x(ans, 0)} kcal.`, (x) => `${x(kj)} kJ / 4.184 ≈ ${x(ans, 0)} kcal.`),
      );
    }
    default: {
      const pool: FoodId[] = ['kartoffel', 'apfel', 'butter', 'chips', 'honig', 'milch', 'banane', 'kaese', 'traubenzucker', 'zucker'];
      const id = pick(pool, rand);
      const others: FoodId[] = [];
      for (const o of sample(pool, pool.length, rand)) {
        if (o !== id && signature(o) !== signature(id) && !others.some((x) => signature(x) === signature(o))) others.push(o);
        if (others.length === 3) break;
      }
      const row = TEST_KINDS.map((k) => levelSign(testLevel(k, id))).join(' / ');
      const pos = TEST_KINDS.filter((k) => positive(k, id));
      const words = { staerke: L('Stärke', 'starch'), fett: L('Fett', 'fat'), zucker: L('Traubenzucker', 'glucose') };
      const found = pos.length ? L(pos.map((k) => words[k].de).join(' und '), pos.map((k) => words[k].en).join(' and ')) : L('nichts davon', 'none of them');
      return choice(
        L(`Eine unbekannte Probe zeigt: Stärke / Fett / Traubenzucker = ${row}. Welches Lebensmittel kann es sein?`, `An unknown sample shows: starch / fat / glucose = ${row}. Which food can it be?`),
        [id, ...others].map((i) => L(cap(name(i).de), cap(name(i).en))),
        0,
        L(`Die Probe enthält ${found.de}. Das passt zu ${name(id).de}.`, `The sample contains ${found.en}. That matches ${name(id).en}.`),
      );
    }
  }
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  raw = joinThousands(raw, task.answer);
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit.replace(/\s+/g, ''), '');
  s = s.replace(/(kcal|kJ|g|%)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
