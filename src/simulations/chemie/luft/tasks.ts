/**
 * Übungsaufgaben „Luft und ihre Bestandteile“: 12 Arten, die ersten sechs
 * auf grundlegendem, die anderen auf erhöhtem Niveau. Zahlen wechseln mit
 * der Aufgabennummer (reproduzierbar).
 */
import { AIR, AIR_DENSITY, breath, burnTime, CANDLE_LIMIT, CANDLE_RATE, EXHALED, rng, type Localized } from './model';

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
/** Zahl mit Tausenderpunkt (DE) bzw. -komma (EN) */
const big = (v: number, lang: 'de' | 'en') => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'de' ? '.' : ',');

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
    case 1:
      return choice(
        L('Woraus besteht Luft zum größten Teil?', 'What is most of the air made of?'),
        [L('Stickstoff', 'nitrogen'), L('Sauerstoff', 'oxygen'), L('Kohlenstoffdioxid', 'carbon dioxide'), L('Wasserdampf', 'water vapour')],
        0,
        L('Stickstoff: etwa vier Fünftel (78 %). Sauerstoff ist nur etwa ein Fünftel (21 %).', 'Nitrogen: about four fifths (78%). Oxygen is only about one fifth (21%).'),
      );
    case 2:
      return choice(
        L('In welchem Gas flammt ein glimmender Holzspan hell auf?', 'In which gas does a glowing splint burst into flame?'),
        [L('Sauerstoff', 'oxygen'), L('Stickstoff', 'nitrogen'), L('Kohlenstoffdioxid', 'carbon dioxide'), L('Luft', 'air')],
        0,
        L('In Sauerstoff. In Luft glimmt er nur weiter, in Stickstoff und Kohlenstoffdioxid erlischt er.', 'In oxygen. In air it only keeps glowing, in nitrogen and carbon dioxide it goes out.'),
      );
    case 3:
      return choice(
        L('Kalkwasser wird milchig-trüb. Welches Gas ist hineingekommen?', 'Limewater turns milky. Which gas got in?'),
        [L('Kohlenstoffdioxid', 'carbon dioxide'), L('Sauerstoff', 'oxygen'), L('Stickstoff', 'nitrogen'), L('Argon', 'argon')],
        0,
        L('Kohlenstoffdioxid bildet mit dem gelösten Kalk winzige Kalk-Körnchen. Sie trüben das Wasser.', 'Carbon dioxide forms tiny grains of chalk with the dissolved lime. They make the water cloudy.'),
      );
    case 4:
      return choice(
        L('Eine Kerze brennt unter einem umgedrehten Glas und geht nach kurzer Zeit aus. Warum?', 'A candle burns under an upside-down glass and goes out after a short time. Why?'),
        [
          L('Der Sauerstoff im Glas wird weniger, und frische Luft kommt nicht nach.', 'The oxygen in the glass decreases and no fresh air gets in.'),
          L('Der ganze Sauerstoff ist verbraucht.', 'All the oxygen has been used up.'),
          L('Das Glas wird zu heiß.', 'The glass gets too hot.'),
          L('Der Stickstoff löscht die Flamme sofort.', 'The nitrogen puts the flame out at once.'),
        ],
        0,
        L('Die Flamme geht schon bei etwa 16 % Sauerstoff aus. Im Glas bleibt also noch viel Sauerstoff.', 'The flame already goes out at about 16% oxygen. So a lot of oxygen stays in the glass.'),
      );
    case 5:
      return choice(
        L('Wie viel Sauerstoff enthält die Luft, die du ausatmest, ungefähr?', 'About how much oxygen is in the air you breathe out?'),
        [L('etwa 16 %', 'about 16%'), L('0 %', '0%'), L('etwa 4 %', 'about 4%'), L('etwa 21 %', 'about 21%')],
        0,
        L('Etwa 16 %. Der Körper behält nur einen Teil. 4 % ist der Anteil an Kohlenstoffdioxid.', 'About 16%. The body keeps only part of it. 4% is the share of carbon dioxide.'),
      );
    case 6: {
      const v = pick([0, 1, 2], rand);
      const q = [
        L('Der glimmende Span erlischt. Kalkwasser wird milchig. Welches Gas ist im Zylinder?', 'The glowing splint goes out. Limewater turns milky. Which gas is in the jar?'),
        L('Der glimmende Span erlischt. Kalkwasser bleibt klar. Welches Gas ist im Zylinder?', 'The glowing splint goes out. Limewater stays clear. Which gas is in the jar?'),
        L('Der glimmende Span flammt hell auf. Kalkwasser bleibt klar. Welches Gas ist im Zylinder?', 'The glowing splint bursts into flame. Limewater stays clear. Which gas is in the jar?'),
      ][v]!;
      const opts = [L('Kohlenstoffdioxid', 'carbon dioxide'), L('Stickstoff', 'nitrogen'), L('Sauerstoff', 'oxygen'), L('Luft', 'air')];
      const sol = [
        L('Kein Sauerstoff (Span erlischt) und Kohlenstoffdioxid (Kalkwasser trüb).', 'No oxygen (splint goes out) and carbon dioxide (limewater cloudy).'),
        L('Kein Sauerstoff und kein Kohlenstoffdioxid: Stickstoff.', 'No oxygen and no carbon dioxide: nitrogen.'),
        L('Nur in Sauerstoff flammt der Span auf.', 'Only in oxygen does the splint burst into flame.'),
      ][v]!;
      return choice(q, opts, v, sol);
    }
    case 7: {
      const vol = pick([2, 5, 10, 20, 50], rand);
      const ans = (vol * AIR.o2) / 100;
      return numeric(
        T((x) => `Ein Gefäß enthält ${x(vol)} L Luft. Wie viel Liter Sauerstoff sind darin? (Luft: 20,95 % Sauerstoff)`, (x) => `A container holds ${x(vol)} L of air. How many litres of oxygen are in it? (Air: 20.95% oxygen)`),
        ans,
        Math.max(0.02, ans * 0.02),
        'L',
        T((x) => `${x(vol)} L · 0,2095 = ${x(ans, 2)} L Sauerstoff.`, (x) => `${x(vol)} L · 0.2095 = ${x(ans, 2)} L of oxygen.`),
      );
    }
    case 8: {
      const vol = pick([0.5, 1, 1.5, 2, 3], rand);
      const ans = burnTime(vol);
      return numeric(
        T(
          (x) => `Eine Kerze verbraucht ${x(CANDLE_RATE, 1)} L Sauerstoff pro Minute und geht bei ${x(CANDLE_LIMIT)} % Sauerstoff aus. Wie viele Sekunden brennt sie unter einem Glas mit ${x(vol, vol % 1 ? 1 : 0)} L Luft (20,95 % Sauerstoff)?`,
          (x) => `A candle uses ${x(CANDLE_RATE, 1)} L of oxygen per minute and goes out at ${x(CANDLE_LIMIT)}% oxygen. For how many seconds does it burn under a glass with ${x(vol, vol % 1 ? 1 : 0)} L of air (20.95% oxygen)?`,
        ),
        ans,
        Math.max(1, ans * 0.04),
        's',
        T(
          (x) => `Verbrauchbar: (20,95 % − 16 %) · ${x(vol, vol % 1 ? 1 : 0)} L = ${x(((AIR.o2 - CANDLE_LIMIT) / 100) * vol, 3)} L. Zeit: ${x(((AIR.o2 - CANDLE_LIMIT) / 100) * vol, 3)} L : 0,2 L/min = ${x(ans / 60, 3)} min ≈ ${x(ans, 1)} s.`,
          (x) => `Usable: (20.95% − 16%) · ${x(vol, vol % 1 ? 1 : 0)} L = ${x(((AIR.o2 - CANDLE_LIMIT) / 100) * vol, 3)} L. Time: ${x(((AIR.o2 - CANDLE_LIMIT) / 100) * vol, 3)} L ÷ 0.2 L/min = ${x(ans / 60, 3)} min ≈ ${x(ans, 1)} s.`,
        ),
      );
    }
    case 9: {
      const n0 = pick([200, 300, 500, 1000, 2000], rand);
      const ans = (n0 * 78) / 100;
      return numeric(
        T((x) => `Stell dir ${x(n0)} Teilchen Luft vor. Wie viele davon sind Stickstoff-Teilchen? (Stickstoff: 78 %)`, (x) => `Imagine ${x(n0)} particles of air. How many of them are nitrogen particles? (Nitrogen: 78%)`),
        ans,
        Math.max(1, ans * 0.01),
        '',
        T((x) => `${x(n0)} · 0,78 = ${x(ans)} Stickstoff-Teilchen.`, (x) => `${x(n0)} · 0.78 = ${x(ans)} nitrogen particles.`),
      );
    }
    case 10: {
      const vol = pick([0.4, 0.5, 0.6, 0.8, 1], rand);
      const ans = breath(15, vol).o2PerBreathML;
      return numeric(
        T((x) => `Bei einem Atemzug atmest du ${x(vol, 1)} L Luft ein (21 % Sauerstoff) und wieder aus (16 % Sauerstoff). Wie viele Milliliter Sauerstoff behält dein Körper?`, (x) => `In one breath you take in ${x(vol, 1)} L of air (21% oxygen) and breathe it out again (16% oxygen). How many millilitres of oxygen does your body keep?`),
        ans,
        Math.max(1, ans * 0.03),
        'mL',
        T((x) => `${x(vol, 1)} L · (0,21 − 0,16) = ${x(vol * 0.05, 3)} L = ${x(ans)} mL.`, (x) => `${x(vol, 1)} L · (0.21 − 0.16) = ${x(vol * 0.05, 3)} L = ${x(ans)} mL.`),
      );
    }
    case 11: {
      const per = pick([12, 15, 18, 20, 30], rand);
      const vol = pick([0.5, 0.5, 0.6, 1], rand);
      const ans = breath(per, vol).co2PerMin;
      return numeric(
        T((x) => `Du atmest ${x(per)}-mal pro Minute je ${x(vol, 1)} L aus. Die Ausatemluft enthält ${x(EXHALED.co2)} % Kohlenstoffdioxid. Wie viel Liter Kohlenstoffdioxid atmest du pro Minute aus?`, (x) => `You breathe out ${x(per)} times per minute, ${x(vol, 1)} L each time. Exhaled air contains ${x(EXHALED.co2)}% carbon dioxide. How many litres of carbon dioxide do you breathe out per minute?`),
        ans,
        Math.max(0.01, ans * 0.03),
        'L',
        T((x) => `${x(per)} · ${x(vol, 1)} L = ${x(per * vol, 1)} L Luft; · 0,04 = ${x(ans, 2)} L Kohlenstoffdioxid.`, (x) => `${x(per)} · ${x(vol, 1)} L = ${x(per * vol, 1)} L of air; · 0.04 = ${x(ans, 2)} L of carbon dioxide.`),
      );
    }
    default: {
      const [a, b, c] = pick([[8, 6, 3], [9, 7, 3], [10, 8, 3], [7, 6, 2.5], [12, 8, 3.5]] as const, rand);
      const m3 = a * b * c;
      const ans = (m3 * 1000 * AIR_DENSITY) / 1000;
      return numeric(
        L(
          `Ein Klassenzimmer ist ${de(a)} m lang, ${de(b)} m breit und ${de(c, c % 1 ? 1 : 0)} m hoch. Welche Masse hat die Luft darin? (1 L Luft wiegt etwa 1,2 g; 1 m³ = 1000 L)`,
          `A classroom is ${en(a)} m long, ${en(b)} m wide and ${en(c, c % 1 ? 1 : 0)} m high. What is the mass of the air in it? (1 L of air weighs about 1.2 g; 1 m³ = 1000 L)`,
        ),
        ans,
        Math.max(1, ans * 0.02),
        'kg',
        L(
          `${de(a)} · ${de(b)} · ${de(c, c % 1 ? 1 : 0)} = ${de(m3, m3 % 1 ? 1 : 0)} m³ = ${big(m3 * 1000, 'de')} L; · 1,2 g = ${big(m3 * 1200, 'de')} g ≈ ${de(ans, 0)} kg.`,
          `${en(a)} · ${en(b)} · ${en(c, c % 1 ? 1 : 0)} = ${en(m3, m3 % 1 ? 1 : 0)} m³ = ${big(m3 * 1000, 'en')} L; · 1.2 g = ${big(m3 * 1200, 'en')} g ≈ ${en(ans, 0)} kg.`,
        ),
      );
    }
  }
}

export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit, '');
  s = s.replace(/(mL|kg|L|s|g|%)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
