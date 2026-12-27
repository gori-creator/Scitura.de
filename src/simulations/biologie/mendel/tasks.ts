/**
 * Übungsaufgaben „Mendelsche Regeln“: 16 Arten, 1–8 grundlegend, 9–16 erhöht.
 * Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import type { BiText } from '../../../sim-core/bio';
import { binomial, MENDEL, probAllDominant } from './model';

export const TASK_COUNT = 16;

export interface QuizTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: BiText;
  options: BiText[] | null;
  answer: number;
  tolerance?: number;
  unit?: string;
  solution: BiText;
}

const L = (de: string, en: string): BiText => ({ de, en });
const de = (v: number, d = 0): string => v.toFixed(d).replace('.', ',').replace(/-/g, '−');
const en = (v: number, d = 0): string => v.toFixed(d).replace(/-/g, '−');
const T = (deText: (n: typeof de) => string, enText: (n: typeof en) => string): BiText => ({ de: deText(de), en: enText(en) });

export function makeTask(n: number): QuizTask {
  const num = Math.max(1, Math.round(n));
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(num * 97 + 13);
  const pick = <X,>(items: readonly X[]): X => items[Math.floor(rand() * items.length) % items.length]!;
  const level = kind <= 8 ? 'basic' : 'advanced';
  /** Die erste Option ist richtig; die Reihenfolge wird gemischt. */
  const choice = (question: BiText, options: BiText[], solution: BiText): QuizTask => {
    const order = options.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
    return { n: num, kind, level, question, options: order.map((i) => options[i]!), answer: order.indexOf(0), solution };
  };
  const numeric = (question: BiText, answer: number, tolerance: number, unit: string, solution: BiText): QuizTask => ({ n: num, kind, level, question, options: null, answer, tolerance, unit, solution });

  switch (kind) {
    case 1:
      return choice(
        L('Welcher Genotyp ist mischerbig (heterozygot)?', 'Which genotype is heterozygous?'),
        [L('Aa', 'Aa'), L('AA', 'AA'), L('aa', 'aa')],
        L('Aa hat zwei verschiedene Allele. AA und aa sind reinerbig.', 'Aa has two different alleles. AA and aa are homozygous.'),
      );
    case 2:
      return choice(
        L('Bei der Erbse ist rund (A) dominant über kantig (a). Wie sieht ein Samen mit Aa aus?', 'In peas round (A) is dominant over wrinkled (a). What does a seed with Aa look like?'),
        [L('rund', 'round'), L('kantig', 'wrinkled'), L('halb rund, halb kantig', 'half round, half wrinkled')],
        L('Dominant heißt: Bei Mischerbigen bestimmt A den Phänotyp. Das Allel a ist trotzdem vorhanden.', 'Dominant means: in heterozygotes A sets the phenotype. The allele a is still there.'),
      );
    case 3:
      return choice(
        L('Eine reinerbig lila Erbse (AA) wird mit einer reinerbig weißen (aa) gekreuzt. Was ist die F₁?', 'A homozygous purple pea (AA) is crossed with a homozygous white one (aa). What is the F₁?'),
        [L('alle Aa mit lila Blüten', 'all Aa with purple flowers'), L('halb AA, halb aa', 'half AA, half aa'), L('alle Aa mit hellvioletten Blüten', 'all Aa with pale purple flowers'), L('dreimal lila, einmal weiß', 'three purple, one white')],
        L('Uniformitätsregel: Jeder Nachkomme bekommt ein A und ein a. A ist dominant.', 'Law of uniformity: every offspring gets one A and one a. A is dominant.'),
      );
    case 4:
      return choice(
        L('Aa × Aa: Welches Verhältnis der Phänotypen (dominant : rezessiv) ist zu erwarten?', 'Aa × Aa: which ratio of phenotypes (dominant : recessive) is expected?'),
        [L('3 : 1', '3 : 1'), L('1 : 1', '1 : 1'), L('1 : 2 : 1', '1 : 2 : 1'), L('9 : 3 : 3 : 1', '9 : 3 : 3 : 1')],
        L('Spaltungsregel: AA, Aa, Aa, aa. Drei zeigen das dominante Merkmal, einer das rezessive.', 'Law of segregation: AA, Aa, Aa, aa. Three show the dominant trait, one the recessive one.'),
      );
    case 5:
      return choice(
        L('Welche Keimzellen bildet eine Pflanze mit dem Genotyp Aa?', 'Which gametes does a plant with genotype Aa make?'),
        [L('je zur Hälfte mit A und mit a', 'half with A and half with a'), L('nur mit A, weil A dominant ist', 'only with A, because A is dominant'), L('alle mit Aa', 'all with Aa'), L('nur mit a', 'only with a')],
        L('Bei der Meiose trennen sich die beiden Allele. Jede Keimzelle erhält eines von beiden.', 'In meiosis the two alleles separate. Each gamete receives one of them.'),
      );
    case 6:
      return choice(
        L('Eine Pflanze zeigt das dominante Merkmal. Womit kreuzt du sie, um AA von Aa zu unterscheiden?', 'A plant shows the dominant trait. What do you cross it with to tell AA from Aa?'),
        [L('mit einer reinerbig rezessiven Pflanze (aa)', 'with a homozygous recessive plant (aa)'), L('mit einer AA-Pflanze', 'with an AA plant'), L('mit einer zweiten unbekannten Pflanze', 'with a second unknown plant')],
        L('Testkreuzung mit aa: Taucht ein rezessiver Nachkomme auf, war die Pflanze Aa.', 'Test cross with aa: if a recessive offspring appears, the plant was Aa.'),
      );
    case 7:
      return choice(
        L('Wunderblume: rot (RR) × weiß (WW). Rot ist nicht dominant. Wie sieht die F₁ aus?', 'Four o’clock flower: red (RR) × white (WW). Red is not dominant. What does the F₁ look like?'),
        [L('alle rosa', 'all pink'), L('alle rot', 'all red'), L('rot und weiß gemischt', 'a mix of red and white'), L('alle weiß', 'all white')],
        L('Intermediär: RW sieht anders aus als beide Eltern. In der F₂ tauchen rot und weiß wieder auf (1 : 2 : 1).', 'Incomplete dominance: RW looks different from both parents. Red and white reappear in the F₂ (1 : 2 : 1).'),
      );
    case 8:
      return choice(
        L('Ein dominantes Allel ist in einer Population sehr selten. Was stimmt?', 'A dominant allele is very rare in a population. Which is right?'),
        [L('Es kann selten bleiben: dominant sagt nur, wie Mischerbige aussehen.', 'It can stay rare: dominant only describes how heterozygotes look.'), L('Es wird mit der Zeit häufig, weil es dominant ist.', 'It will become common because it is dominant.'), L('Dominant heißt immer häufig.', 'Dominant always means common.')],
        L('Dominant beschreibt nur den Phänotyp bei Mischerbigen, nicht die Häufigkeit.', 'Dominant only describes the phenotype of heterozygotes, not the frequency.'),
      );
    case 9: {
      const n = pick([40, 80, 120, 200, 400]);
      return numeric(
        T((x) => `Aa × Aa liefert ${x(n)} Samen. Wie viele mit dem rezessiven Merkmal erwartest du?`, (x) => `Aa × Aa gives ${x(n)} seeds. How many with the recessive trait do you expect?`),
        n / 4,
        0,
        '',
        T((x) => `Ein Viertel: ${x(n)} : 4 = ${x(n / 4)}. Das ist ein Erwartungswert; beim Ziehen streut die Zahl.`, (x) => `One quarter: ${x(n)} : 4 = ${x(n / 4)}. This is an expected value; actual draws scatter.`),
      );
    }
    case 10:
      return choice(
        L('Aa × Aa: Wie groß ist der Anteil mischerbiger Nachkommen unter allen?', 'Aa × Aa: what share of all offspring is heterozygous?'),
        [L('die Hälfte', 'one half'), L('ein Viertel', 'one quarter'), L('drei Viertel', 'three quarters'), L('alle', 'all')],
        L('Genotypen 1 : 2 : 1, also 2 von 4 Feldern sind Aa.', 'Genotypes 1 : 2 : 1, so 2 of 4 boxes are Aa.'),
      );
    case 11: {
      const k = pick([2, 3, 4]);
      const p = 100 * 0.75 ** k;
      return numeric(
        T((x) => `Aa × Aa: Wie groß ist die Wahrscheinlichkeit (in %), dass alle ${x(k)} Nachkommen das dominante Merkmal zeigen?`, (x) => `Aa × Aa: what is the probability (in %) that all ${x(k)} offspring show the dominant trait?`),
        p,
        0.5,
        '%',
        T((x) => `Je Nachkomme 3/4, unabhängig: (3/4)^${x(k)} = ${x(p, 1)} %.`, (x) => `3/4 for each offspring, independently: (3/4)^${x(k)} = ${x(p, 1)}%.`),
      );
    }
    case 12: {
      const p = 100 * binomial(4, 3, 0.75);
      return numeric(
        L('Aa × Aa, vier Nachkommen: Mit welcher Wahrscheinlichkeit (in %) sind es genau 3 dominante und 1 rezessiver?', 'Aa × Aa, four offspring: with what probability (in %) are exactly 3 dominant and 1 recessive?'),
        p,
        0.5,
        '%',
        T((x) => `4 · (3/4)³ · (1/4) = ${x(p, 1)} %. Das Verhältnis 3 : 1 ist also oft gar nicht da.`, (x) => `4 · (3/4)³ · (1/4) = ${x(p, 1)}%. So the ratio 3 : 1 is often not there at all.`),
      );
    }
    case 13: {
      const k = pick([1, 2, 3, 5]);
      const p = 100 * probAllDominant(k);
      return numeric(
        T((x) => `Testkreuzung einer Aa-Pflanze mit aa: Wahrscheinlichkeit (in %), dass alle ${x(k)} Nachkommen das dominante Merkmal zeigen?`, (x) => `Test cross of an Aa plant with aa: probability (in %) that all ${x(k)} offspring show the dominant trait?`),
        p,
        0.2,
        '%',
        T((x) => `(1/2)^${x(k)} = ${x(p, 2)} %. Deshalb braucht man viele Nachkommen, um AA zu vermuten.`, (x) => `(1/2)^${x(k)} = ${x(p, 2)}%. So many offspring are needed before you can suspect AA.`),
      );
    }
    case 14: {
      const k = pick([0, 1, 2, 3]);
      const share = [9, 3, 3, 1][k]!;
      const names = [L('gelb und rund', 'yellow and round'), L('gelb und kantig', 'yellow and wrinkled'), L('grün und rund', 'green and round'), L('grün und kantig', 'green and wrinkled')];
      const m = pick([16, 160, 320, 480]);
      return numeric(
        T((x) => `AaBb × AaBb (ungekoppelt), ${x(m)} Samen: Wie viele erwartest du ${names[k]!.de}?`, (x) => `AaBb × AaBb (unlinked), ${x(m)} seeds: how many do you expect to be ${names[k]!.en}?`),
        (m * share) / 16,
        0,
        '',
        T((x) => `Verhältnis 9 : 3 : 3 : 1, also ${x(share)}/16 von ${x(m)} = ${x((m * share) / 16)}.`, (x) => `Ratio 9 : 3 : 3 : 1, so ${x(share)}/16 of ${x(m)} = ${x((m * share) / 16)}.`),
      );
    }
    case 15: {
      const form = rand() < 0.5;
      const m = form ? MENDEL.form : MENDEL.farbe;
      return numeric(
        T(
          (x) => `Mendel zählte in der F₂ ${x(m.dom)} ${form ? 'runde' : 'gelbe'} und ${x(m.rez)} ${form ? 'kantige' : 'grüne'} Samen. Welche Zahl steht im Verhältnis „?: 1“ (zwei Nachkommastellen)?`,
          (x) => `In the F₂ Mendel counted ${x(m.dom)} ${form ? 'round' : 'yellow'} and ${x(m.rez)} ${form ? 'wrinkled' : 'green'} seeds. Which number goes in the ratio “?: 1” (two decimal places)?`,
        ),
        m.dom / m.rez,
        0.01,
        '',
        T((x) => `${x(m.dom)} : ${x(m.rez)} = ${x(m.dom / m.rez, 2)} : 1, sehr nahe an 3 : 1.`, (x) => `${x(m.dom)} : ${x(m.rez)} = ${x(m.dom / m.rez, 2)} : 1, very close to 3 : 1.`),
      );
    }
    default:
      return choice(
        L('AaBb × AaBb, die Gene sind vollständig gekoppelt (AB/ab, ohne Crossing-over). Welches Phänotypenverhältnis entsteht?', 'AaBb × AaBb, the genes are completely linked (AB/ab, no crossing over). Which phenotype ratio results?'),
        [L('3 : 1', '3 : 1'), L('9 : 3 : 3 : 1', '9 : 3 : 3 : 1'), L('1 : 1 : 1 : 1', '1 : 1 : 1 : 1'), L('1 : 2 : 1', '1 : 2 : 1')],
        L('Es gibt nur die Keimzellen AB und ab: AABB, AaBb, AaBb, aabb, also 3 gelb-rund : 1 grün-kantig.', 'There are only the gametes AB and ab: AABB, AaBb, AaBb, aabb, so 3 yellow-round : 1 green-wrinkled.'),
      );
  }
}

/** Antwort prüfen: 'invalid', wenn keine Zahl eingegeben wurde. */
export function checkTask(task: QuizTask, input: string): 'ok' | 'wrong' | 'invalid' {
  const raw = input.trim().replace(/%/g, '').replace(/−/g, '-').replace(',', '.').trim();
  if (!raw || !Number.isFinite(Number(raw))) return 'invalid';
  const value = Number(raw);
  if (task.options) {
    if (!Number.isInteger(value) || value < 1 || value > task.options.length) return 'invalid';
    return value - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(value - task.answer) <= (task.tolerance ?? 0) + 1e-9 ? 'ok' : 'wrong';
}
