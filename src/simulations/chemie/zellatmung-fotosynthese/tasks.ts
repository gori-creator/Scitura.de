/**
 * Übungsaufgaben „Zellatmung und Fotosynthese“: 10 Arten, die ersten sechs
 * auf grundlegendem, die anderen auf erhöhtem Niveau. Zahlen wechseln mit
 * der Aufgabennummer (reproduzierbar).
 */
import { bubbleRate, rng, type Localized } from './model';

export const TASK_COUNT = 10;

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

/** Aufgabe Nummer n (nach 10 beginnt die Reihe mit neuen Zahlen von vorn) */
export function makeTask(n: number): QuizTask {
  const num = Math.max(1, Math.round(n));
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rand = rng(num * 71 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): QuizTask => {
    const s = shuffled(opts, correct, rand);
    return { n: num, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): QuizTask => ({ n: num, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1:
      return choice(
        L('Was entsteht bei der Fotosynthese neben Traubenzucker?', 'What forms in photosynthesis besides glucose?'),
        [L('Sauerstoff', 'oxygen'), L('Kohlenstoffdioxid', 'carbon dioxide'), L('Stickstoff', 'nitrogen'), L('Wasserstoff', 'hydrogen')],
        0,
        L('Sauerstoff: Kohlenstoffdioxid + Wasser → Traubenzucker + Sauerstoff (mit Licht).', 'Oxygen: carbon dioxide + water → glucose + oxygen (with light).'),
      );
    case 2:
      return choice(
        L('Mit Kalkwasser weist man ein Gas nach. Welches?', 'Limewater is used to detect a gas. Which one?'),
        [L('Kohlenstoffdioxid (Kalkwasser wird trüb)', 'carbon dioxide (limewater turns cloudy)'), L('Sauerstoff (Kalkwasser wird blau)', 'oxygen (limewater turns blue)'), L('Wasserstoff (Kalkwasser sprudelt)', 'hydrogen (limewater fizzes)'), L('Stickstoff (Kalkwasser wird rot)', 'nitrogen (limewater turns red)')],
        0,
        L('Kohlenstoffdioxid bildet mit Kalkwasser feine Kalkkörnchen: Es wird milchig-trüb.', 'Carbon dioxide forms fine grains of chalk with limewater: it turns milky.'),
      );
    case 3:
      return choice(
        L('Wo läuft die Fotosynthese in der Pflanzenzelle ab?', 'Where does photosynthesis take place in the plant cell?'),
        [L('in den Chloroplasten (grüne Zellteile)', 'in the chloroplasts (green cell parts)'), L('im Zellkern', 'in the nucleus'), L('in allen Zellen ohne Chloroplasten', 'in all cells without chloroplasts'), L('in der Zellwand', 'in the cell wall')],
        0,
        L('Nur grüne Zellteile (Chloroplasten) haben den grünen Farbstoff, der das Licht aufnimmt.', 'Only green cell parts (chloroplasts) have the green pigment that absorbs the light.'),
      );
    case 4:
      return choice(
        L('Wann atmen Pflanzen (Zellatmung)?', 'When do plants respire (cellular respiration)?'),
        [L('Tag und Nacht, in allen Zellen', 'day and night, in all cells'), L('nur nachts', 'only at night'), L('nur bei Licht', 'only in light'), L('gar nicht, sie machen nur Fotosynthese', 'not at all, they only do photosynthesis')],
        0,
        L('Zellatmung läuft in allen lebenden Zellen, auch in Pflanzen, immer. Bei Licht überwiegt nur die Fotosynthese.', 'Cellular respiration runs in all living cells, plants too, all the time. In light only photosynthesis wins.'),
      );
    case 5:
      return choice(
        L('Die Lampe wird bei der Wasserpest weiter weggestellt. Was passiert mit den Gasbläschen pro Minute?', 'The lamp is moved further away from the waterweed. What happens to the gas bubbles per minute?'),
        [L('Es werden weniger.', 'There are fewer.'), L('Es werden mehr.', 'There are more.'), L('Es bleibt gleich viel.', 'It stays the same.'), L('Es entstehen nur noch Bläschen im Dunkeln.', 'Bubbles only form in the dark.')],
        0,
        L('Weniger Licht am Blatt, weniger Fotosynthese, weniger Sauerstoffbläschen.', 'Less light on the leaf, less photosynthesis, fewer oxygen bubbles.'),
      );
    case 6:
      return choice(
        L('Eine Maus sitzt ruhig. Wohin geht die Energie des Traubenzuckers bei der Zellatmung?', 'A mouse sits still. Where does the energy of the glucose go in cellular respiration?'),
        [L('fast ganz in Wärme', 'almost entirely into heat'), L('ganz in Bewegung', 'entirely into movement'), L('ins Licht', 'into light'), L('Sie geht verloren.', 'It is lost.')],
        0,
        L('In Ruhe wird die Energie zu Wärme und hält den Körper warm. Energie geht nie verloren, sie wird umgewandelt.', 'At rest the energy becomes heat and keeps the body warm. Energy is never lost, it is converted.'),
      );
    case 7: {
      const k = pick([1, 2, 3, 4], rand);
      const foto = rand() < 0.5;
      const ans = 6 * k;
      return numeric(
        foto
          ? T((x) => `Bei der Fotosynthese entstehen ${x(k)} Traubenzucker-Teilchen (C₆H₁₂O₆). Wie viele Kohlenstoffdioxid-Teilchen (CO₂) werden dafür gebraucht?`, (x) => `Photosynthesis forms ${x(k)} glucose particles (C₆H₁₂O₆). How many carbon dioxide particles (CO₂) are needed?`)
          : T((x) => `Bei der Zellatmung werden ${x(k)} Traubenzucker-Teilchen (C₆H₁₂O₆) umgesetzt. Wie viele Sauerstoff-Teilchen (O₂) werden dafür gebraucht?`, (x) => `In cellular respiration ${x(k)} glucose particles (C₆H₁₂O₆) are used. How many oxygen particles (O₂) are needed?`),
        ans,
        0,
        '',
        foto
          ? T((x) => `Je Traubenzucker-Teilchen 6 CO₂: ${x(k)} · 6 = ${x(ans)}. (6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂)`, (x) => `6 CO₂ per glucose particle: ${x(k)} · 6 = ${x(ans)}. (6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂)`)
          : T((x) => `Je Traubenzucker-Teilchen 6 O₂: ${x(k)} · 6 = ${x(ans)}. (C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O)`, (x) => `6 O₂ per glucose particle: ${x(k)} · 6 = ${x(ans)}. (C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O)`),
      );
    }
    case 8: {
      const p = pick([100, 80, 60], rand);
      const d = pick([20, 30, 40, 50, 60, 80], rand);
      const ans = bubbleRate(p, d);
      const i = (p / 100) * (20 / d) ** 2;
      return numeric(
        T(
          (x) => `Im Modell der Wasserpest gilt: Bläschen pro Minute = 60 · I / (I + 0,5) mit I = Lichtstärke · (20 cm : Abstand)². Wie viele Bläschen pro Minute (ganze Zahl) bei ${x(p)} % Lichtstärke und ${x(d)} cm Abstand?`,
          (x) => `In the waterweed model: bubbles per minute = 60 · I / (I + 0.5) with I = light level · (20 cm : distance)². How many bubbles per minute (whole number) at ${x(p)}% light level and ${x(d)} cm distance?`,
        ),
        ans,
        1,
        '',
        T((x) => `I = ${x(p / 100, 2)} · (20 : ${x(d)})² = ${x(i, 3)}; 60 · ${x(i, 3)} : (${x(i, 3)} + 0,5) = ${x(ans, 1)} ≈ ${x(Math.round(ans))}.`, (x) => `I = ${x(p / 100, 2)} · (20 : ${x(d)})² = ${x(i, 3)}; 60 · ${x(i, 3)} : (${x(i, 3)} + 0.5) = ${x(ans, 1)} ≈ ${x(Math.round(ans))}.`),
      );
    }
    case 9: {
      const m = pick([5, 10, 20, 30], rand);
      const pc = pick([10, 20, 25], rand);
      const chem = m * 15.6;
      const ans = (chem * pc) / 100;
      return numeric(
        T((x) => `1 g Traubenzucker enthält etwa 15,6 kJ. Ein Tier setzt ${x(m)} g um. ${x(pc)} % der Energie gehen in Bewegung. Wie viel kJ sind das?`, (x) => `1 g of glucose contains about 15.6 kJ. An animal uses ${x(m)} g. ${x(pc)}% of the energy goes into movement. How many kJ is that?`),
        ans,
        Math.max(0.5, ans * 0.02),
        'kJ',
        T((x) => `${x(m)} g · 15,6 kJ/g = ${x(chem, 1)} kJ; davon ${x(pc)} % = ${x(ans, 1)} kJ. Der Rest (${x(chem - ans, 1)} kJ) wird Wärme.`, (x) => `${x(m)} g · 15.6 kJ/g = ${x(chem, 1)} kJ; ${x(pc)}% of that = ${x(ans, 1)} kJ. The rest (${x(chem - ans, 1)} kJ) becomes heat.`),
      );
    }
    default: {
      const ex = pick([3, 4, 5], rand);
      const ans = ex / 0.04;
      return numeric(
        T((x) => `Die Ausatemluft enthält ${x(ex)} % Kohlenstoffdioxid, die Zimmerluft 0,04 %. Wie oft so viel Kohlenstoffdioxid ist in der Ausatemluft?`, (x) => `Exhaled air contains ${x(ex)}% carbon dioxide, room air 0.04%. How many times as much carbon dioxide is in the exhaled air?`),
        ans,
        0.5,
        'mal',
        T((x) => `${x(ex)} : 0,04 = ${x(ans)}. Das Kohlenstoffdioxid stammt aus der Zellatmung des Körpers.`, (x) => `${x(ex)} : 0.04 = ${x(ans)}. The carbon dioxide comes from the body's cellular respiration.`),
      );
    }
  }
}

export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = raw.trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit, '');
  s = s.replace(/(kJ|mal|%)$/i, '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
