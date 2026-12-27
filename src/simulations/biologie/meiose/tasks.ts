/**
 * Übungsaufgaben: 14 Arten auf zwei Niveaus, fest über die Nummer erzeugt.
 * Bildaufgaben zeigen die Zellansicht (`pictures`: Zeitpunkte), beim Ordnen wird
 * die Reihenfolge als Ziffernfolge geantwortet.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import type { BiText } from '../../../sim-core/bio';
import { combinations } from './model';

const L = (de: string, en: string): BiText => ({ de, en });

export interface QuizTask {
  level: 'basic' | 'advanced';
  question: BiText;
  options?: BiText[];
  /** Nummer der richtigen Auswahl (ab 0), Zahl, oder beim Ordnen die Ziffernfolge */
  answer: number;
  order?: string;
  unit?: string;
  tolerance?: number;
  solution: BiText;
  /** Zellbilder (Zeitpunkte `t`) */
  pictures?: number[];
  /** Schmuckbild unter Rechenaufgaben (Zeitpunkt `t`), verrät die Antwort nicht */
  figure?: number;
}

export const TASK_COUNT = 14;

const PHASES: { t: number; name: BiText; why: BiText }[] = [
  { t: 22, name: L('Prophase I', 'Prophase I'), why: L('Homologe Chromosomen liegen gepaart, es findet Crossing-over statt.', 'Homologous chromosomes are paired and crossing over takes place.') },
  { t: 33, name: L('Metaphase I', 'Metaphase I'), why: L('Chromosomenpaare liegen sich in der Zellmitte gegenüber.', 'Pairs of chromosomes lie opposite each other in the middle of the cell.') },
  { t: 43, name: L('Anaphase I', 'Anaphase I'), why: L('Ganze Chromosomen aus je zwei Chromatiden werden getrennt.', 'Whole chromosomes of two chromatids each are separated.') },
  { t: 70, name: L('Metaphase II', 'Metaphase II'), why: L('In zwei Zellen liegen die Chromosomen einzeln in einer Ebene.', 'In two cells the chromosomes line up individually.') },
  { t: 78, name: L('Anaphase II', 'Anaphase II'), why: L('In zwei Zellen trennen sich die Schwesterchromatiden.', 'In two cells the sister chromatids separate.') },
];

/** Schmuckbild je Aufgabenart */
const FIGURE: Partial<Record<number, number>> = { 1: 2, 3: 2, 5: 33, 7: 2, 8: 2, 9: 2, 10: 2, 11: 100, 13: 2 };

export function makeTask(n: number): QuizTask {
  const task = buildTask(n);
  const figure = FIGURE[(Math.max(1, Math.round(n)) - 1) % TASK_COUNT];
  return figure === undefined ? task : { ...task, figure };
}

function buildTask(n: number): QuizTask {
  const num = Math.max(1, Math.round(n));
  const kind = (num - 1) % TASK_COUNT;
  const rand = seededRandom(num * 7919 + 3);
  const pick = <T>(a: readonly T[]): T => a[Math.floor(rand() * a.length)]!;
  const shuffle = <T>(a: readonly T[]): T[] => {
    const out = [...a];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j]!, out[i]!];
    }
    return out;
  };
  const choice = (level: QuizTask['level'], question: BiText, right: BiText, wrong: BiText[], solution: BiText, extra: Partial<QuizTask> = {}): QuizTask => {
    const options = shuffle([right, ...wrong]);
    return { level, question, options, answer: options.indexOf(right), solution, ...extra };
  };
  const numeric = (level: QuizTask['level'], question: BiText, answer: number, solution: BiText, unit?: string, tolerance = 0): QuizTask => ({ level, question, answer, solution, unit, tolerance });

  switch (kind) {
    case 0: {
      const phase = pick(PHASES);
      const others = shuffle(PHASES.filter((p) => p !== phase)).slice(0, 3);
      return choice('basic', L('Welche Phase der Meiose zeigt das Bild?', 'Which phase of meiosis does the picture show?'), phase.name, others.map((p) => p.name), L(`${phase.name.de}: ${phase.why.de}`, `${phase.name.en}: ${phase.why.en}`), { pictures: [phase.t] });
    }
    case 1:
      return choice(
        'basic',
        L('Was wird in der ersten Reifeteilung (Anaphase I) getrennt?', 'What is separated in the first meiotic division (anaphase I)?'),
        L('die homologen Chromosomen eines Paars', 'the homologous chromosomes of a pair'),
        [L('die Schwesterchromatiden', 'the sister chromatids'), L('die Gene auf einem Chromatid', 'the genes on one chromatid'), L('Zellkern und Zellplasma', 'nucleus and cytoplasm')],
        L('In der Meiose I trennen sich die homologen Chromosomen. Jedes besteht noch aus zwei Chromatiden.', 'In meiosis I the homologous chromosomes separate. Each still consists of two chromatids.'),
      );
    case 2: {
      let pictures = shuffle(PHASES.map((p) => p.t));
      if (pictures.every((t, i) => i === 0 || t > pictures[i - 1]!)) pictures = [...pictures.slice(1), pictures[0]!];
      const order = [...pictures].sort((a, b) => a - b).map((t) => pictures.indexOf(t) + 1).join('');
      return {
        level: 'basic',
        question: L('Ordne die Bilder: Tippe sie in der richtigen Reihenfolge an, beginnend mit der Prophase I.', 'Put the pictures in order: tap them in the right sequence, starting with prophase I.'),
        answer: Number(order),
        order,
        pictures,
        solution: L(`Prophase I, Metaphase I, Anaphase I, Metaphase II, Anaphase II: ${order.split('').join(', ')}.`, `Prophase I, metaphase I, anaphase I, metaphase II, anaphase II: ${order.split('').join(', ')}.`),
      };
    }
    case 3: {
      const d = pick([8, 16, 46, 38, 78, 24]);
      return numeric('basic', L(`Eine Vorläuferzelle hat 2n = ${d} Chromosomen. Wie viele Chromosomen hat eine Keimzelle?`, `A precursor cell has 2n = ${d} chromosomes. How many chromosomes does a gamete have?`), d / 2, L(`${d / 2}. Die Meiose halbiert den Satz: n = ${d / 2}. Bei der Befruchtung kommen wieder 2n zusammen.`, `${d / 2}. Meiosis halves the set: n = ${d / 2}. Fertilisation restores 2n.`));
    }
    case 4:
      return choice(
        'basic',
        L('Zwischen welchen Chromatiden findet Crossing-over statt?', 'Between which chromatids does crossing over take place?'),
        L('zwischen Nicht-Schwesterchromatiden homologer Chromosomen', 'between non-sister chromatids of homologous chromosomes'),
        [L('zwischen den beiden Schwesterchromatiden', 'between the two sister chromatids'), L('zwischen verschiedenen Chromosomenpaaren', 'between different chromosome pairs'), L('zwischen den beiden Tochterzellen', 'between the two daughter cells')],
        L('Ein väterliches und ein mütterliches Chromatid tauschen Stücke. Schwesterchromatiden sind gleich; ein Tausch zwischen ihnen ergäbe nichts Neues.', 'A paternal and a maternal chromatid exchange pieces. Sister chromatids are identical; an exchange between them would give nothing new.'),
      );
    case 5: {
      const pairs = pick([2, 3, 4, 5, 6, 10]);
      return numeric('basic', L(`Ein Lebewesen hat ${pairs} Chromosomenpaare. Wie viele verschiedene Keimzellen sind durch die Verteilung möglich (ohne Crossing-over)?`, `An organism has ${pairs} pairs of chromosomes. How many different gametes are possible through assortment alone (no crossing over)?`), combinations(pairs), L(`2 hoch ${pairs} = ${combinations(pairs)}. Bei jedem Paar gibt es 2 Möglichkeiten.`, `2 to the power of ${pairs} = ${combinations(pairs)}. There are 2 possibilities for each pair.`));
    }
    case 6: {
      const what = pick([
        ['Chromatiden', 'chromatids', 46, 'Jede Zelle hat 23 Chromosomen aus je 2 Chromatiden.', 'Each cell has 23 chromosomes of 2 chromatids each.'],
        ['Chromosomen', 'chromosomes', 23, 'Schon nach der Meiose I ist der Satz halbiert.', 'The set is already halved after meiosis I.'],
      ] as const);
      return numeric('advanced', L(`Mensch (2n = 46): Wie viele ${what[0]} hat jede Zelle nach der Meiose I?`, `Human (2n = 46): how many ${what[1]} does each cell have after meiosis I?`), what[2], L(`${what[2]}. ${what[3]}`, `${what[2]}. ${what[4]}`));
    }
    case 7:
      return numeric('basic', L('Wie viele befruchtungsfähige Eizellen entstehen aus einer Vorläuferzelle der Eizellbildung?', 'How many fertile egg cells arise from one precursor cell in egg formation?'), 1, L('1. Die anderen Zellen sind kleine Polkörperchen und gehen zugrunde. So bekommt die Eizelle fast das ganze Zellplasma.', '1. The other cells are small polar bodies and perish. This way the egg cell gets almost all the cytoplasm.'));
    case 8:
      return choice(
        'advanced',
        L('Warum halbiert die Meiose II den Chromosomensatz nicht noch einmal?', 'Why does meiosis II not halve the chromosome set again?'),
        L('Es werden nur die Schwesterchromatiden getrennt; jede Zelle behält n Chromosomen.', 'Only the sister chromatids separate; each cell keeps n chromosomes.'),
        [L('In der Meiose II trennen sich die homologen Chromosomen.', 'The homologous chromosomes separate in meiosis II.'), L('Vor der Meiose II wird die DNA noch einmal verdoppelt.', 'The DNA is copied again before meiosis II.'), L('Die Zellen teilen sich nicht wirklich.', 'The cells do not actually divide.')],
        L('Der Satz wurde in der Meiose I halbiert. Die Meiose II verteilt die Chromatiden, wie die Mitose.', 'The set was halved in meiosis I. Meiosis II distributes the chromatids, like mitosis.'),
      );
    case 9:
      return numeric('advanced', L('Ein Chromosomenpaar trennt sich in der Meiose I nicht. Wie viele der 4 Keimzellen haben n + 1 Chromosomen?', 'One pair of chromosomes fails to separate in meiosis I. How many of the 4 gametes have n + 1 chromosomes?'), 2, L('2. Alle vier sind betroffen: zweimal n + 1 und zweimal n − 1.', '2. All four are affected: two n + 1 and two n − 1.'));
    case 10:
      return numeric('advanced', L('In einer Zelle trennen sich in der Meiose II die Schwesterchromatiden eines Chromosoms nicht. Wie viele der 4 Keimzellen sind normal (n)?', 'In one cell the sister chromatids of one chromosome fail to separate in meiosis II. How many of the 4 gametes are normal (n)?'), 2, L('2. Die andere Zelle verläuft normal; aus der fehlerhaften entstehen n + 1 und n − 1.', '2. The other cell proceeds normally; the faulty one yields n + 1 and n − 1.'));
    case 11: {
      const [n1, n2] = pick([
        [23, 23],
        [23, 24],
        [23, 22],
      ] as const);
      return numeric('basic', L(`Eine Eizelle mit ${n1} Chromosomen wird von einem Spermium mit ${n2} Chromosomen befruchtet. Wie viele Chromosomen hat die Zygote?`, `An egg cell with ${n1} chromosomes is fertilised by a sperm with ${n2} chromosomes. How many chromosomes does the zygote have?`), n1 + n2, L(`${n1} + ${n2} = ${n1 + n2}.`, `${n1} + ${n2} = ${n1 + n2}.`));
    }
    case 12:
      return choice(
        'advanced',
        L('Welche Aussage vergleicht Mitose und Meiose richtig?', 'Which statement compares mitosis and meiosis correctly?'),
        L('Mitose ergibt 2 erbgleiche Zellen mit 2n, Meiose 4 verschiedene Zellen mit n.', 'Mitosis gives 2 identical cells with 2n, meiosis 4 different cells with n.'),
        [L('Meiose ist einfach zweimal Mitose.', 'Meiosis is simply mitosis twice.'), L('Beide halbieren den Chromosomensatz.', 'Both halve the chromosome set.'), L('Nur in der Mitose paaren sich homologe Chromosomen.', 'Homologous chromosomes pair only in mitosis.')],
        L('Die Meiose hat eine Teilung, die es in der Mitose nicht gibt: die Trennung homologer Chromosomen.', 'Meiosis has a division that mitosis lacks: the separation of homologous chromosomes.'),
      );
    default:
      return numeric('advanced', L('Bei einem Menschen ist das Chromosomenpaar 21 in der Eizellbildung nicht getrennt worden. Die Eizelle hat 24 Chromosomen, das Spermium 23. Wie viele Chromosomen hat die Zygote?', 'In a human, pair 21 failed to separate during egg formation. The egg cell has 24 chromosomes, the sperm 23. How many chromosomes does the zygote have?'), 47, L('47 = 24 + 23. Das Chromosom 21 ist dreifach vorhanden (Trisomie 21).', '47 = 24 + 23. Chromosome 21 is present three times (trisomy 21).'));
  }
}

export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = joinThousands(raw, task.answer).trim().replace(/\s+/g, '').replace(/−/g, '-').replace(',', '.');
  if (task.order) {
    if (!/^[1-9]+$/.test(s) || s.length !== task.order.length || new Set(s).size !== s.length) return 'invalid';
    return s === task.order ? 'ok' : 'wrong';
  }
  if (task.unit) s = s.replace(task.unit, '');
  if (!s) return 'invalid';
  const value = Number(s);
  if (!Number.isFinite(value)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(value) || value < 1 || value > task.options.length) return 'invalid';
    return value - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(value - task.answer) <= (task.tolerance ?? 0) + 1e-9 ? 'ok' : 'wrong';
}
