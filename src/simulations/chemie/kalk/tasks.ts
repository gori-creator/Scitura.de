/**
 * Übungsaufgaben „Kalk und Carbonate“: 12 Arten, die ersten sechs auf
 * grundlegendem, die anderen auf erhöhtem Niveau. Zahlen wechseln mit der
 * Aufgabennummer (reproduzierbar). Rechenwerte wie im Modell.
 */
import { DH_MMOL, gasMl, MOLAR, rng, carbMmol, toDh, type Localized, type SampleId } from './model';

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

/** Branntkalk aus m g Kalkstein (g) */
export const quicklimeFrom = (m: number): number => (m * MOLAR.CaO) / MOLAR.CaCO3;
/** Kohlenstoffdioxid aus m g Kalkstein (g) */
export const co2From = (m: number): number => (m * MOLAR.CO2) / MOLAR.CaCO3;
/** Kohlenstoffdioxid aus 1 g Probe mit Säure (mL) */
export const gasFromGram = (id: SampleId): number => gasMl(carbMmol(id, 1));
/** Kesselstein aus V L Wasser mit c mmol/L (g) */
export const scaleGram = (c: number, liters: number): number => (c * liters * MOLAR.CaCO3) / 1000;

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): QuizTask {
  const num = Math.max(1, Math.round(n));
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rand = rng(num * 67 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): QuizTask => {
    const s = shuffled(opts, correct, rand);
    return { n: num, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): QuizTask => ({ n: num, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1:
      return choice(
        L('Kalkstein wird im Kalkofen gebrannt. Welches Gas entweicht?', 'Limestone is burnt in a lime kiln. Which gas escapes?'),
        [L('Kohlenstoffdioxid', 'carbon dioxide'), L('Sauerstoff', 'oxygen'), L('Wasserstoff', 'hydrogen'), L('Stickstoff', 'nitrogen')],
        0,
        L('Kalkstein zerfällt beim Brennen in Branntkalk und Kohlenstoffdioxid. Deshalb wird der Stein um fast die Hälfte leichter.', 'On burning, limestone breaks down into quicklime and carbon dioxide. That is why the stone gets almost half lighter.'),
      );
    case 2:
      return choice(
        L('Woran erkennst du Kohlenstoffdioxid?', 'How do you recognise carbon dioxide?'),
        [
          L('Kalkwasser wird milchig-trüb.', 'Limewater turns milky.'),
          L('Ein glimmender Span flammt auf.', 'A glowing splint relights.'),
          L('Es knallt an der Flamme.', 'It pops at a flame.'),
          L('Es riecht stechend.', 'It smells pungent.'),
        ],
        0,
        L('Kohlenstoffdioxid bildet mit Kalkwasser festen Kalk; das Wasser wird trüb. Der Glimmspan zeigt Sauerstoff, die Knallgasprobe Wasserstoff.', 'Carbon dioxide forms solid lime with limewater; the water turns cloudy. The glowing splint shows oxygen, the pop test hydrogen.'),
      );
    case 3:
      return choice(
        L('Warum wird Kalkmörtel an der Luft wieder hart?', 'Why does lime mortar harden again in the air?'),
        [
          L('Löschkalk nimmt Kohlenstoffdioxid aus der Luft auf und wird zu Kalkstein.', 'Slaked lime takes up carbon dioxide from the air and turns into limestone.'),
          L('Nur weil das Wasser verdunstet.', 'Only because the water evaporates.'),
          L('Weil der Sand schmilzt.', 'Because the sand melts.'),
          L('Weil Sauerstoff den Mörtel verbrennt.', 'Because oxygen burns the mortar.'),
        ],
        0,
        L('Mörtel trocknet zwar auch, hart wird er aber durch eine Reaktion: Löschkalk + Kohlenstoffdioxid → Kalkstein + Wasser.', 'Mortar does dry, but it hardens through a reaction: slaked lime + carbon dioxide → limestone + water.'),
      );
    case 4: {
      const none = pick(['Sand', 'Kochsalz'] as const, rand);
      return choice(
        L('Auf welche Probe tropfst du Säure, ohne dass es schäumt?', 'Which sample does not fizz when you drip acid on it?'),
        [none === 'Sand' ? L('Sand', 'sand') : L('Kochsalz', 'table salt'), L('Marmor', 'marble'), L('Natron', 'baking soda'), L('Eierschale', 'eggshell')],
        0,
        L(`${none} enthält kein Carbonat. Marmor, Eierschale (Calciumcarbonat) und Natron (Natriumhydrogencarbonat) geben mit Säure Kohlenstoffdioxid ab.`, `${none === 'Sand' ? 'Sand' : 'Table salt'} contains no carbonate. Marble, eggshell (calcium carbonate) and baking soda (sodium hydrogencarbonate) give off carbon dioxide with acid.`),
      );
    }
    case 5:
      return choice(
        L('Woher kommt der Kesselstein im Wasserkocher?', 'Where does the scale in a kettle come from?'),
        [
          L('Aus dem gelösten Kalk im Leitungswasser.', 'From the dissolved lime in tap water.'),
          L('Vom Metall des Kochers.', 'From the metal of the kettle.'),
          L('Aus der Luft.', 'From the air.'),
          L('Aus Schmutz an den Händen.', 'From dirt on your hands.'),
        ],
        0,
        L('Hartes Wasser enthält gelösten Kalk. Beim Kochen fällt er als fester Kesselstein aus. Je härter das Wasser, desto mehr.', 'Hard water contains dissolved lime. On boiling it is deposited as solid scale. The harder the water, the more.'),
      );
    case 6:
      return choice(
        L('Womit kannst du einen Wasserkocher entkalken?', 'What can you use to descale a kettle?'),
        [L('mit Essig oder Zitronensäure', 'with vinegar or citric acid'), L('mit Kochsalz', 'with table salt'), L('mit Speiseöl', 'with cooking oil'), L('mit Natron', 'with baking soda')],
        0,
        L('Säuren lösen Kalk unter Schäumen: Es entsteht Kohlenstoffdioxid und ein gelöstes Salz. Natron ist selbst ein Hydrogencarbonat und hilft nicht.', 'Acids dissolve lime with fizzing: carbon dioxide and a dissolved salt form. Baking soda is itself a hydrogencarbonate and does not help.'),
      );
    case 7: {
      const m = pick([50, 100, 200, 250, 500, 1000], rand);
      const a = quicklimeFrom(m);
      return numeric(
        T((n) => `Wie viel g Branntkalk entstehen beim Brennen von ${n(m)} g Kalkstein? (M(CaCO₃) = 100,09 g/mol, M(CaO) = 56,08 g/mol)`, (n) => `How many g of quicklime form when ${n(m)} g of limestone are burnt? (M(CaCO₃) = 100.09 g/mol, M(CaO) = 56.08 g/mol)`),
        a,
        Math.max(0.5, a * 0.01),
        'g',
        T((n) => `n = ${n(m)} g : 100,09 g/mol = ${n(m / MOLAR.CaCO3, 3)} mol. m(CaO) = ${n(m / MOLAR.CaCO3, 3)} mol · 56,08 g/mol ≈ ${n(a, 1)} g.`, (n) => `n = ${n(m)} g ÷ 100.09 g/mol = ${n(m / MOLAR.CaCO3, 3)} mol. m(CaO) = ${n(m / MOLAR.CaCO3, 3)} mol × 56.08 g/mol ≈ ${n(a, 1)} g.`),
      );
    }
    case 8: {
      const m = pick([10, 25, 50, 100, 250, 1000], rand);
      const a = co2From(m);
      return numeric(
        T((n) => `Wie viel g Kohlenstoffdioxid entweichen beim Brennen von ${n(m)} g Kalkstein?`, (n) => `How many g of carbon dioxide escape when ${n(m)} g of limestone are burnt?`),
        a,
        Math.max(0.2, a * 0.01),
        'g',
        T((n) => `CaCO₃ → CaO + CO₂. ${n(m)} g · 44,01 / 100,09 ≈ ${n(a, 1)} g. Der Stein wird um 44 % leichter.`, (n) => `CaCO₃ → CaO + CO₂. ${n(m)} g × 44.01 / 100.09 ≈ ${n(a, 1)} g. The stone gets 44 % lighter.`),
      );
    }
    case 9: {
      const id = pick(['marmor', 'natron', 'soda'] as const, rand);
      const name = id === 'marmor' ? L('Marmor (CaCO₃, 100,09 g/mol)', 'marble (CaCO₃, 100.09 g/mol)') : id === 'natron' ? L('Natron (NaHCO₃, 84,01 g/mol)', 'baking soda (NaHCO₃, 84.01 g/mol)') : L('Soda (Na₂CO₃, 105,99 g/mol)', 'washing soda (Na₂CO₃, 105.99 g/mol)');
      const a = gasFromGram(id);
      const M = id === 'marmor' ? MOLAR.CaCO3 : id === 'natron' ? MOLAR.NaHCO3 : MOLAR.Na2CO3;
      return numeric(
        T(() => `Wie viel mL Kohlenstoffdioxid entstehen aus 1 g ${name.de} mit genug Salzsäure? (24 L/mol)`, () => `How many mL of carbon dioxide form from 1 g of ${name.en} with enough hydrochloric acid? (24 L/mol)`),
        a,
        Math.max(3, a * 0.02),
        'mL',
        T((n) => `n = 1 g : ${n(M, 2)} g/mol = ${n(1000 / M, 2)} mmol. Je Formeleinheit 1 CO₂: V = ${n(1000 / M, 2)} mmol · 24 mL/mmol ≈ ${n(a, 0)} mL.`, (n) => `n = 1 g ÷ ${n(M, 2)} g/mol = ${n(1000 / M, 2)} mmol. One CO₂ per formula unit: V = ${n(1000 / M, 2)} mmol × 24 mL/mmol ≈ ${n(a, 0)} mL.`),
      );
    }
    case 10: {
      const c = pick([0.8, 1.2, 1.8, 2.4, 3.2, 4.0], rand);
      const a = toDh(c);
      return numeric(
        T((n) => `Leitungswasser enthält ${n(c, 1)} mmol/L Calcium (und Magnesium). Wie viel °dH sind das? (1 °dH = 0,178 mmol/L)`, (n) => `Tap water contains ${n(c, 1)} mmol/L calcium (and magnesium). How many °dH is that? (1 °dH = 0.178 mmol/L)`),
        a,
        0.3,
        '°dH',
        T((n) => `${n(c, 1)} : ${n(DH_MMOL, 3)} ≈ ${n(a, 1)} °dH. ${c < 1.5 ? 'Bereich weich' : c <= 2.5 ? 'Bereich mittel' : 'Bereich hart'}.`, (n) => `${n(c, 1)} ÷ ${n(DH_MMOL, 3)} ≈ ${n(a, 1)} °dH. ${c < 1.5 ? 'Range soft' : c <= 2.5 ? 'Range medium' : 'Range hard'}.`),
      );
    }
    case 11: {
      const c = pick([2.0, 2.5, 3.0, 3.2, 4.0], rand);
      const V = pick([100, 200, 365, 500], rand);
      const a = scaleGram(c, V);
      return numeric(
        T((n) => `Im Wasserkocher werden ${n(V)} L Wasser mit ${n(c, 1)} mmol/L Calcium gekocht. Wie viel g Kesselstein (CaCO₃) entstehen höchstens?`, (n) => `${n(V)} L of water with ${n(c, 1)} mmol/L calcium are boiled in a kettle. At most how many g of scale (CaCO₃) form?`),
        a,
        Math.max(0.5, a * 0.02),
        'g',
        T((n) => `n = ${n(c, 1)} mmol/L · ${n(V)} L = ${n(c * V, 0)} mmol. m = ${n(c * V, 0)} mmol · 100,09 mg/mmol ≈ ${n(a, 1)} g.`, (n) => `n = ${n(c, 1)} mmol/L × ${n(V)} L = ${n(c * V, 0)} mmol. m = ${n(c * V, 0)} mmol × 100.09 mg/mmol ≈ ${n(a, 1)} g.`),
      );
    }
    default: {
      const which = pick(['loeschen', 'abbinden', 'brennen'] as const, rand);
      if (which === 'loeschen')
        return choice(
          L('Welche Gleichung beschreibt das Löschen von Branntkalk?', 'Which equation describes slaking quicklime?'),
          [L('CaO + H₂O → Ca(OH)₂', 'CaO + H₂O → Ca(OH)₂'), L('CaCO₃ → CaO + CO₂', 'CaCO₃ → CaO + CO₂'), L('Ca(OH)₂ + CO₂ → CaCO₃ + H₂O', 'Ca(OH)₂ + CO₂ → CaCO₃ + H₂O'), L('CaO + CO₂ → CaCO₃', 'CaO + CO₂ → CaCO₃')],
          0,
          L('Löschen: Branntkalk (CaO) reagiert mit Wasser zu Löschkalk (Calciumhydroxid). Dabei wird es heiß.', 'Slaking: quicklime (CaO) reacts with water to form slaked lime (calcium hydroxide). It gets hot.'),
        );
      if (which === 'abbinden')
        return choice(
          L('Welche Gleichung beschreibt das Abbinden von Kalkmörtel?', 'Which equation describes the setting of lime mortar?'),
          [L('Ca(OH)₂ + CO₂ → CaCO₃ + H₂O', 'Ca(OH)₂ + CO₂ → CaCO₃ + H₂O'), L('CaO + H₂O → Ca(OH)₂', 'CaO + H₂O → Ca(OH)₂'), L('CaCO₃ → CaO + CO₂', 'CaCO₃ → CaO + CO₂'), L('Ca(OH)₂ → CaO + H₂O', 'Ca(OH)₂ → CaO + H₂O')],
          0,
          L('Abbinden: Löschkalk nimmt Kohlenstoffdioxid aus der Luft auf; es entsteht wieder Calciumcarbonat (Kalkstein) und Wasser.', 'Setting: slaked lime takes up carbon dioxide from the air; calcium carbonate (limestone) and water form again.'),
        );
      return choice(
        L('Welche Gleichung beschreibt das Brennen von Kalkstein?', 'Which equation describes burning limestone?'),
        [L('CaCO₃ → CaO + CO₂', 'CaCO₃ → CaO + CO₂'), L('CaO + H₂O → Ca(OH)₂', 'CaO + H₂O → Ca(OH)₂'), L('CaCO₃ + O₂ → CaO + CO₂ + O', 'CaCO₃ + O₂ → CaO + CO₂ + O'), L('Ca + CO₂ → CaCO₃', 'Ca + CO₂ → CaCO₃')],
        0,
        L('Brennen: Calciumcarbonat zerfällt bei etwa 900 °C in Calciumoxid (Branntkalk) und Kohlenstoffdioxid. Sauerstoff ist nicht beteiligt.', 'Burning: calcium carbonate breaks down at about 900 °C into calcium oxide (quicklime) and carbon dioxide. Oxygen is not involved.'),
      );
    }
  }
}

/** Antwort prüfen: Auswahl als Nummer, Zahl mit Toleranz */
export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit, '');
  s = s.replace(/(mL|ml|g|°dH|dH)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
