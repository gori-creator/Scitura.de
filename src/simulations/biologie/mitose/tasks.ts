/**
 * Übungsaufgaben: 14 Arten auf zwei Niveaus, fest über die Nummer erzeugt.
 * Bildaufgaben zeigen Zellen (`pictures`: Zeitpunkte der Zellansicht), beim
 * Ordnen wird die Reihenfolge als Ziffernfolge geantwortet.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import type { BiText } from '../../../sim-core/bio';
import { counts, cellsAfter, mitosisDuration } from './model';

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
  plant?: boolean;
  /** Schmuckbild unter Rechenaufgaben (Zeitpunkt `t`), verrät die Antwort nicht */
  figure?: number;
}

export const TASK_COUNT = 14;

/** Bild je Phase */
export const PICTURE_T = { inter: 6, pro: 42, meta: 55, ana: 67, telo: 82 } as const;

const PHASES: { t: number; name: BiText; why: BiText }[] = [
  { t: PICTURE_T.inter, name: L('Interphase', 'Interphase'), why: L('Es gibt eine Kernhülle und nur dünne DNA-Fäden.', 'There is a nuclear envelope and only thin DNA threads.') },
  { t: PICTURE_T.pro, name: L('Prophase', 'Prophase'), why: L('Die Chromosomen sind verdichtet, liegen aber noch ungeordnet.', 'The chromosomes are condensed but not yet arranged.') },
  { t: PICTURE_T.meta, name: L('Metaphase', 'Metaphase'), why: L('Die Chromosomen liegen in einer Ebene in der Zellmitte.', 'The chromosomes lie in one plane in the middle of the cell.') },
  { t: PICTURE_T.ana, name: L('Anaphase', 'Anaphase'), why: L('Die Chromatiden wandern getrennt zu den Polen.', 'The separated chromatids move to the poles.') },
  { t: PICTURE_T.telo, name: L('Telophase', 'Telophase'), why: L('Um beide Gruppen entsteht eine neue Kernhülle und die Zelle teilt sich.', 'A new nuclear envelope forms around both groups and the cell divides.') },
];

/** Schmuckbild je Aufgabenart */
const FIGURE: Partial<Record<number, number>> = { 2: 96, 3: 18, 4: 96, 7: 55, 8: 55, 9: 96, 11: 18 };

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
      return choice('basic', L('Welche Phase zeigt das Bild?', 'Which phase does the picture show?'), phase.name, others.map((p) => p.name), L(`${phase.name.de}: ${phase.why.de}`, `${phase.name.en}: ${phase.why.en}`), { pictures: [phase.t], plant: rand() < 0.4 });
    }
    case 1: {
      let pictures = shuffle(PHASES.map((p) => p.t));
      if (pictures.every((t, i) => i === 0 || t > pictures[i - 1]!)) pictures = [...pictures.slice(1), pictures[0]!];
      const order = [...pictures].sort((a, b) => a - b).map((t) => pictures.indexOf(t) + 1).join('');
      return {
        level: 'basic',
        question: L('Ordne die Bilder: Tippe sie in der richtigen Reihenfolge an, beginnend mit der Interphase.', 'Put the pictures in order: tap them in the right sequence, starting with interphase.'),
        answer: Number(order),
        order,
        pictures,
        solution: L(`Interphase, Prophase, Metaphase, Anaphase, Telophase: ${order.split('').join(', ')}.`, `Interphase, prophase, metaphase, anaphase, telophase: ${order.split('').join(', ')}.`),
      };
    }
    case 2: {
      const [t, de, en] = pick([
        [55, 'Metaphase', 'metaphase'],
        [67, 'Anaphase', 'anaphase'],
        [6, 'G₁-Phase', 'G₁ phase'],
      ] as const);
      const ans = counts(t).chromosomes;
      return numeric('basic', L(`Eine Zelle hat 2n = 4. Wie viele Chromosomen zählt man in der ${de}?`, `A cell has 2n = 4. How many chromosomes are counted in ${en}?`), ans, L(`${ans}. Ab der Trennung in der Anaphase zählt jedes Chromatid als eigenes Chromosom, davor hat die Zelle 4 Chromosomen.`, `${ans}. From the separation in anaphase each chromatid counts as a chromosome; before that the cell has 4 chromosomes.`));
    }
    case 3: {
      const [t, de, en] = pick([
        [55, 'in der Metaphase', 'in metaphase'],
        [29, 'in der G₂-Phase', 'in G₂ phase'],
        [67, 'in der Anaphase', 'in anaphase'],
      ] as const);
      const ans = counts(t, 46).chromatids;
      const why =
        t === 67
          ? L('Die 92 Chromatiden sind jetzt getrennt und zählen als 92 Chromosomen.', 'The 92 chromatids are now separated and count as 92 chromosomes.')
          : L('Nach der S-Phase besteht jedes der 46 Chromosomen aus 2 Chromatiden.', 'After S phase each of the 46 chromosomes consists of 2 chromatids.');
      return numeric('advanced', L(`Eine menschliche Körperzelle hat 2n = 46. Wie viele Chromatiden hat sie ${de}?`, `A human body cell has 2n = 46. How many chromatids does it have ${en}?`), ans, L(`${ans}. ${why.de}`, `${ans}. ${why.en}`));
    }
    case 4: {
      const d = pick([8, 16, 46, 38, 78]);
      return numeric('basic', L(`Eine Zelle mit ${d} Chromosomen teilt sich durch Mitose. Wie viele Chromosomen hat jede Tochterzelle?`, `A cell with ${d} chromosomes divides by mitosis. How many chromosomes does each daughter cell have?`), d, L(`${d}. Jede Tochterzelle bekommt von jedem Chromosom ein Chromatid; die Zahl bleibt gleich.`, `${d}. Each daughter cell receives one chromatid of every chromosome; the number stays the same.`));
    }
    case 5:
      return choice('basic', L('Wann wird die DNA verdoppelt?', 'When is the DNA copied?'), L('in der S-Phase der Interphase', 'in the S phase of interphase'), [L('in der Prophase', 'in prophase'), L('in der Anaphase', 'in anaphase'), L('bei der Teilung der Zelle', 'when the cell splits')], L('In der S-Phase. In der Mitose werden die schon verdoppelten Chromatiden nur verteilt.', 'In S phase. Mitosis only distributes the chromatids that have already been copied.'));
    case 6:
      return choice('basic', L('Ein X-förmiges Chromosom in der Metaphase besteht aus …', 'An X-shaped chromosome in metaphase consists of …'), L('zwei gleichen Schwesterchromatiden', 'two identical sister chromatids'), [L('einem väterlichen und einem mütterlichen Chromosom', 'one paternal and one maternal chromosome'), L('zwei homologen Chromosomen', 'two homologous chromosomes'), L('zwei verschiedenen Genen', 'two different genes')], L('Es ist ein verdoppeltes Chromosom. Das homologe Chromosom liegt an einer anderen Stelle.', 'It is one copied chromosome. The homologous chromosome lies elsewhere.'));
    case 7: {
      const m = pick([1, 2, 3]);
      const total = 20;
      const ans = Math.round((m / total) * 1000) / 10;
      return numeric('advanced', L(`Ein Zellzyklus dauert ${total} h, die Mitose ${m} h. Wie viel Prozent der Zellen sind gerade in Mitose (gleichmäßig wachsende Kultur, Näherung)?`, `A cell cycle lasts ${total} h, mitosis ${m} h. What percentage of cells is in mitosis (steadily growing culture, approximation)?`), ans, L(`${m} : ${total} = ${ans} %. Der Anteil entspricht etwa dem Anteil an der Zeit.`, `${m} : ${total} = ${ans}%. The share roughly equals the share of time.`), '%', 0.5);
    }
    case 8: {
      const [cells, mit, cyc] = pick([
        [200, 16, 20],
        [500, 30, 20],
        [300, 24, 25],
        [400, 40, 24],
      ] as const);
      const ans = Math.round(mitosisDuration(mit, cells, cyc) * 100) / 100;
      return numeric('advanced', L(`Von ${cells} Zellen sind ${mit} in Mitose. Der Zellzyklus dauert ${cyc} h. Wie lange dauert die Mitose?`, `Of ${cells} cells, ${mit} are in mitosis. The cell cycle lasts ${cyc} h. How long does mitosis take?`), ans, L(`${mit} : ${cells} · ${cyc} h = ${String(ans).replace('.', ',')} h.`, `${mit} : ${cells} · ${cyc} h = ${ans} h.`), 'h', 0.05);
    }
    case 9: {
      const k = pick([3, 4, 5, 6, 10]);
      const ans = cellsAfter(k);
      return numeric('basic', L(`Aus einer Zelle: Wie viele Zellen gibt es nach ${k} Teilungsrunden (alle teilen sich, keine stirbt)?`, `Starting from one cell: how many cells are there after ${k} rounds of division (all divide, none dies)?`), ans, L(`2 hoch ${k} = ${ans}.`, `2 to the power of ${k} = ${ans}.`));
    }
    case 10:
      return choice('basic', L('Was gilt für die Teilung einer Pflanzenzelle?', 'What holds for the division of a plant cell?'), L('Eine Zellplatte entsteht in der Mitte, Centriolen fehlen.', 'A cell plate forms in the middle; there are no centrioles.'), [L('Die Zelle schnürt sich ein und hat Centriolen.', 'The cell pinches in and has centrioles.'), L('Die Chromosomen werden nicht verteilt.', 'The chromosomes are not distributed.'), L('Die Töchter haben halb so viele Chromosomen.', 'The daughters have half as many chromosomes.')], L('Die feste Zellwand verhindert das Einschnüren. Deshalb wächst eine Zellplatte, die zur neuen Wand wird.', 'The rigid cell wall prevents pinching. A cell plate grows instead and becomes the new wall.'));
    case 11: {
      const pg = pick([3, 6, 8, 5]);
      const [de, en, f] = pick([
        ['in der G₂-Phase', 'in G₂ phase', 2],
        ['in der Metaphase', 'in metaphase', 2],
        ['als Tochterzelle in der G₁-Phase', 'as a daughter cell in G₁ phase', 1],
      ] as const);
      return numeric('advanced', L(`Eine Zelle enthält in der G₁-Phase ${pg} pg DNA. Wie viel DNA enthält sie ${de}?`, `A cell contains ${pg} pg of DNA in G₁ phase. How much DNA does it contain ${en}?`), pg * f, L(`${pg * f} pg. Die S-Phase verdoppelt die DNA, erst die Teilung der Zelle halbiert sie wieder.`, `${pg * f} pg. S phase doubles the DNA; only the division of the cell halves it again.`), 'pg');
    }
    case 12:
      return choice('advanced', L('Was wird am Kontrollpunkt in der Metaphase geprüft?', 'What is checked at the checkpoint in metaphase?'), L('ob alle Chromosomen an der Spindel hängen', 'whether all chromosomes are attached to the spindle'), [L('ob die Zelle groß genug für die S-Phase ist', 'whether the cell is big enough for S phase'), L('ob die Zellplatte fertig ist', 'whether the cell plate is finished'), L('ob die DNA schon halbiert ist', 'whether the DNA has already been halved')], L('Erst wenn jedes Chromosom richtig an der Spindel hängt, trennen sich die Chromatiden.', 'Only when every chromosome is correctly attached do the chromatids separate.'));
    default:
      return choice('advanced', L('Warum sind die beiden Tochterzellen erbgleich?', 'Why are the two daughter cells genetically identical?'), L('Jede bekommt von jedem Chromosom eines der beiden gleichen Schwesterchromatiden.', 'Each receives one of the two identical sister chromatids of every chromosome.'), [L('Jede bekommt eines der beiden homologen Chromosomen.', 'Each receives one of the two homologous chromosomes.'), L('Die DNA wird nach der Teilung verdoppelt.', 'The DNA is copied after the division.'), L('Die Chromosomen werden zufällig verteilt.', 'The chromosomes are distributed at random.')], L('Nach der S-Phase sind die Schwesterchromatiden gleich (abgesehen von seltenen Kopierfehlern). In der Anaphase wird je eines zu jedem Pol gezogen.', 'After S phase sister chromatids are identical (apart from rare copying errors). In anaphase one is pulled in each direction.'));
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
