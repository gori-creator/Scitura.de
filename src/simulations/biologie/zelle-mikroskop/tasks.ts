/**
 * Übungsaufgaben „Zellen unter dem Mikroskop“: 10 Arten auf zwei Niveaus
 * (1–6 Grundlagen, 7–10 vertieft). Zahlen und Reihenfolgen hängen
 * reproduzierbar von der Aufgabennummer ab.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { CELL_NAMES, CELL_TYPES, SIZES, cellSizeFromField, fieldDiameterMm, imageScale, part, totalMagnification, type CellType, type DetailId, type Localized, type Objective } from './model';

export const TASK_COUNT = 10;

export type Picture = { kind: 'organelle'; id: DetailId } | { kind: 'cell'; type: CellType } | { kind: 'field'; count: number; mm: number };

export interface QuizTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Localized;
  options: Localized[] | null;
  answer: number;
  tolerance: number;
  unit: string;
  solution: Localized;
  picture?: Picture;
}

const L = (de: string, en: string): Localized => ({ de, en });
const de = (v: number, d = 0) => v.toFixed(d).replace('.', ',');
/** Text mit Zahlen in beiden Sprachen */
const N = (deText: (n: (v: number, d?: number) => string) => string, enText: (n: (v: number, d?: number) => string) => string): Localized => ({ de: deText(de), en: enText((v, d = 0) => v.toFixed(d)) });

export function makeTask(n: number): QuizTask {
  const num = Math.max(1, Math.round(n));
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(num * 2657 + 13);
  const pick = <T,>(items: readonly T[]): T => items[Math.floor(rand() * items.length) % items.length]!;
  const shuffle = <T,>(items: readonly T[]): T[] => {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j]!, out[i]!];
    }
    return out;
  };
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  /** Die erste Antwort in `options` ist die richtige; danach wird gemischt. */
  const choice = (question: Localized, options: Localized[], solution: Localized, picture?: Picture): QuizTask => {
    const mixed = shuffle(options);
    return { n: num, kind, level, question, options: mixed, answer: mixed.indexOf(options[0]!), tolerance: 0, unit: '', solution, picture };
  };
  const numeric = (question: Localized, answer: number, unit: string, solution: Localized, tolerance = 0, picture?: Picture): QuizTask => ({ n: num, kind, level, question, options: null, answer, tolerance, unit, solution, picture });
  const name = (id: string): Localized => part(id)!.name;

  switch (kind) {
    case 1: {
      const pool: DetailId[] = ['nucleus', 'mitochondrion', 'chloroplast', 'vacuole'];
      const id = pick(pool);
      return choice(L('Welcher Zellbestandteil ist hier vergrößert dargestellt?', 'Which part of a cell is shown enlarged here?'), [name(id), ...pool.filter((x) => x !== id).map(name)], L(`${name(id).de}: ${part(id)!.task.de}`, `${name(id).en}: ${part(id)!.task.en}`), { kind: 'organelle', id });
    }
    case 2: {
      const pool = ['nucleus', 'mitochondrion', 'chloroplast', 'vacuole', 'membrane', 'wall'];
      const id = pick(pool);
      const task: Record<string, Localized> = {
        nucleus: L('Er enthält die Erbinformation und steuert die Zelle.', 'It holds the genetic information and controls the cell.'),
        mitochondrion: L('Hier läuft die Zellatmung ab: Energie wird nutzbar.', 'Cellular respiration happens here: energy becomes usable.'),
        chloroplast: L('Hier wird mit Licht Traubenzucker hergestellt.', 'Glucose is made here using light.'),
        vacuole: L('Sie ist mit Zellsaft gefüllt und hält die Pflanzenzelle prall.', 'It is filled with cell sap and keeps the plant cell firm.'),
        membrane: L('Sie bestimmt, welche Stoffe hinein- und hinausgelangen.', 'It controls which substances get in and out.'),
        wall: L('Sie ist eine feste Hülle außen und gibt der Zelle Halt.', 'It is a firm outer layer that gives the cell support.'),
      };
      return choice(L(`Gesucht: ${task[id]!.de}`, `Wanted: ${task[id]!.en}`), [name(id), ...shuffle(pool.filter((x) => x !== id)).slice(0, 3).map(name)], L(`Das ist: ${name(id).de}.`, `This is: ${name(id).en}.`));
    }
    case 3: {
      const type = pick(CELL_TYPES);
      const why: Record<CellType, Localized> = {
        tier: L('Zellkern, aber weder Zellwand noch Chloroplasten.', 'A nucleus, but no cell wall and no chloroplasts.'),
        pflanze: L('Zellwand, große Vakuole und Chloroplasten.', 'Cell wall, large vacuole and chloroplasts.'),
        bakterium: L('Kein Zellkern: Die DNA liegt frei im Zellplasma.', 'No nucleus: the DNA lies free in the cytoplasm.'),
      };
      return choice(
        L('Welcher Zelltyp ist abgebildet?', 'Which type of cell is shown?'),
        [CELL_NAMES[type], ...CELL_TYPES.filter((t) => t !== type).map((t) => CELL_NAMES[t]), L('Viruspartikel', 'virus particle')],
        L(`${CELL_NAMES[type].de}: ${why[type].de}`, `${CELL_NAMES[type].en}: ${why[type].en}`),
        { kind: 'cell', type },
      );
    }
    case 4: {
      const eye = pick([5, 10, 15]);
      const obj = pick([4, 10, 40, 100]);
      const ans = totalMagnification(obj, eye);
      return numeric(
        N((x) => `Okular ${x(eye)}×, Objektiv ${x(obj)}×. Wie groß ist die Gesamtvergrößerung?`, (x) => `Eyepiece ${x(eye)}×, objective ${x(obj)}×. What is the total magnification?`),
        ans,
        '×',
        N((x) => `Okular mal Objektiv: ${x(eye)} · ${x(obj)} = ${x(ans)}.`, (x) => `Eyepiece times objective: ${x(eye)} · ${x(obj)} = ${x(ans)}.`),
      );
    }
    case 5: {
      // gezeichnete Zellen quer durch das Sehfeld
      const [obj, count] = pick([[10, 6], [10, 9], [10, 4], [4, 9], [4, 15], [40, 3], [40, 5], [40, 9]] as const);
      const mm = fieldDiameterMm(obj);
      const ans = Math.round(cellSizeFromField(mm, count) * 1000);
      return numeric(
        N((x) => `Das Sehfeld ist ${x(mm, obj === 40 ? 2 : 1)} mm breit. ${x(count)} gleich lange Zellen liegen genau nebeneinander im Durchmesser. Wie lang ist eine Zelle in µm?`, (x) => `The field of view is ${x(mm, obj === 40 ? 2 : 1)} mm wide. ${x(count)} cells of equal length fit exactly across it. How long is one cell in µm?`),
        ans,
        'µm',
        N((x) => `${x(mm, obj === 40 ? 2 : 1)} mm = ${x(mm * 1000)} µm; ${x(mm * 1000)} µm : ${x(count)} = ${x(ans)} µm.`, (x) => `${x(mm, obj === 40 ? 2 : 1)} mm = ${x(mm * 1000)} µm; ${x(mm * 1000)} µm : ${x(count)} = ${x(ans)} µm.`),
        1,
        { kind: 'field', count, mm },
      );
    }
    case 6: {
      // Reihenfolge nach Größe, klar getrennte Beispiele (Mitochondrien fehlen: 0,5–10 µm überlappt mit Bakterium und Blutkörperchen)
      const groups = [['glucose', 'dna'], ['ribosom'], ['virus'], ['bakterium'], ['blut'], ['mund'], ['zwiebel']];
      const chosen = shuffle(groups.map((_, i) => i)).slice(0, 3).sort((a, b) => a - b);
      const items = chosen.map((i) => {
        const id = pick(groups[i]!);
        return SIZES.find((s) => s.id === id)!;
      });
      const order = (list: typeof items): Localized => L(list.map((s) => s.name.de.replace(/ \(.*\)/, '')).join(' < '), list.map((s) => s.name.en.replace(/ \(.*\)/, '')).join(' < '));
      const [a, b, c] = items as [typeof items[number], typeof items[number], typeof items[number]];
      return choice(
        L('Welche Reihenfolge stimmt bei typischen Größen (von klein nach groß)?', 'Which order is correct for typical sizes (from small to large)?'),
        [order([a, b, c]), order([c, b, a]), order([b, a, c]), order([a, c, b])],
        L(items.map((s) => `${s.name.de} ${s.size.de}`).join('; ') + '.', items.map((s) => `${s.name.en} ${s.size.en}`).join('; ') + '.'),
      );
    }
    case 7: {
      const cases: { q: Localized; obj: Objective; why: Localized }[] = [
        { q: L('Du legst ein neues Präparat ein und suchst eine passende Stelle. Womit beginnst du?', 'You put in a new slide and look for a good spot. What do you start with?'), obj: 4, why: L('Kleinste Vergrößerung zuerst: Das Sehfeld ist am größten und nichts stößt an.', 'Smallest magnification first: the field of view is largest and nothing bumps into the slide.') },
        { q: L('Du willst Bakterien in einem gefärbten Ausstrich erkennen.', 'You want to see bacteria in a stained smear.'), obj: 40, why: L('Bakterien sind nur 1–5 µm groß: stärkstes Objektiv.', 'Bacteria are only 1–5 µm: use the strongest objective.') },
        { q: L('Etwa 6 Zwiebelzellen (je 0,3 mm) sollen der Länge nach ins Sehfeld passen.', 'About 6 onion cells (0.3 mm each) should fit lengthwise into the field.'), obj: 10, why: L('6 · 0,3 mm = 1,8 mm: Das Sehfeld beim 10er-Objektiv.', '6 · 0.3 mm = 1.8 mm: the field of the 10× objective.') },
        { q: L('Das ganze Wasserpest-Blatt (etwa 2 mm breit) soll in seiner Breite sichtbar sein.', 'The whole width of a waterweed leaf (about 2 mm) should be visible.'), obj: 4, why: L('Nur beim 4er-Objektiv ist das Sehfeld (4,5 mm) breit genug.', 'Only the 4× field (4.5 mm) is wide enough.') },
      ];
      const c = pick(cases);
      const objs: Objective[] = [4, 10, 40];
      return { n: num, kind, level, question: c.q, options: objs.map((o) => L(`Objektiv ${o}×`, `${o}× objective`)), answer: objs.indexOf(c.obj), tolerance: 0, unit: '', solution: c.why };
    }
    case 8: {
      const questions: [Localized, Localized, Localized[], Localized][] = [
        [L('Welche Zellen haben einen Zellkern?', 'Which cells have a nucleus?'), L('Tier- und Pflanzenzellen', 'animal and plant cells'), [L('nur Tierzellen', 'only animal cells'), L('alle Zellen, auch Bakterien', 'all cells, including bacteria'), L('nur Bakterien', 'only bacteria')], L('Bakterien haben keinen Zellkern, ihre DNA liegt im Zellplasma.', 'Bacteria have no nucleus; their DNA lies in the cytoplasm.')],
        [L('Welche Zellen haben Mitochondrien?', 'Which cells have mitochondria?'), L('Tier- und Pflanzenzellen', 'animal and plant cells'), [L('nur Tierzellen', 'only animal cells'), L('nur Pflanzenzellen', 'only plant cells'), L('nur Bakterien', 'only bacteria')], L('Auch Pflanzen atmen und haben Mitochondrien.', 'Plants respire too and have mitochondria.')],
        [L('Welche Zellen haben Ribosomen?', 'Which cells have ribosomes?'), L('Tier-, Pflanzen- und Bakterienzellen', 'animal, plant and bacterial cells'), [L('nur Tierzellen', 'only animal cells'), L('nur Zellen mit Zellkern', 'only cells with a nucleus'), L('nur Bakterien', 'only bacteria')], L('Jede Zelle baut Proteine und braucht dafür Ribosomen.', 'Every cell builds proteins and needs ribosomes.')],
        [L('Welche Aussage zur Zellwand stimmt?', 'Which statement about the cell wall is correct?'), L('Pflanzen: Zellulose, Bakterien: Murein', 'plants: cellulose, bacteria: murein'), [L('Tierzellen haben eine dünne Zellwand', 'animal cells have a thin cell wall'), L('Pflanzen: Murein, Bakterien: Zellulose', 'plants: murein, bacteria: cellulose'), L('Nur Bakterien haben eine Zellwand', 'only bacteria have a cell wall')], L('Tierzellen haben keine Zellwand.', 'Animal cells have no cell wall.')],
        [L('Welche Zellen haben Chloroplasten?', 'Which cells have chloroplasts?'), L('nur grüne Pflanzenzellen', 'only green plant cells'), [L('alle Pflanzenzellen', 'all plant cells'), L('Pflanzen- und Tierzellen', 'plant and animal cells'), L('alle Zellen mit Zellwand', 'all cells with a cell wall')], L('Zwiebelhaut oder Wurzelzellen haben keine Chloroplasten.', 'Onion skin or root cells have no chloroplasts.')],
      ];
      const [q, right, wrong, why] = pick(questions);
      return choice(q, [right, ...wrong], why);
    }
    case 9: {
      const [mm, um] = pick([[60, 30], [45, 9], [80, 2], [50, 100], [30, 5], [90, 60]] as const);
      const ans = imageScale(mm, um);
      return numeric(
        N((x) => `Auf einer Zeichnung ist eine Zelle ${x(mm)} mm groß, in Wirklichkeit ${x(um)} µm. Wie groß ist der Abbildungsmaßstab (Zahl vor „: 1“)?`, (x) => `In a drawing a cell is ${x(mm)} mm large, in reality ${x(um)} µm. What is the image scale (number before “: 1”)?`),
        ans,
        ': 1',
        N((x) => `${x(mm)} mm = ${x(mm * 1000)} µm; ${x(mm * 1000)} µm : ${x(um)} µm = ${x(ans)} : 1.`, (x) => `${x(mm)} mm = ${x(mm * 1000)} µm; ${x(mm * 1000)} µm : ${x(um)} µm = ${x(ans)} : 1.`),
      );
    }
    default: {
      const [from, to] = pick([[4, 10], [4, 40], [10, 40]] as const);
      const d1 = Math.round(fieldDiameterMm(from) * 1000);
      const ans = Math.round(fieldDiameterMm(to) * 1000);
      return numeric(
        N((x) => `Mit dem Objektiv ${x(from)}× ist das Sehfeld ${x(d1)} µm breit. Wie breit ist es mit dem Objektiv ${x(to)}×, in µm?`, (x) => `With the ${x(from)}× objective the field of view is ${x(d1)} µm wide. How wide is it with the ${x(to)}× objective, in µm?`),
        ans,
        'µm',
        N((x) => `Die Vergrößerung steigt auf das ${x(to / from, (to / from) % 1 ? 1 : 0)}-Fache, das Sehfeld schrumpft entsprechend: ${x(d1)} : ${x(to / from, (to / from) % 1 ? 1 : 0)} = ${x(ans)} µm.`, (x) => `The magnification grows ${x(to / from, (to / from) % 1 ? 1 : 0)}-fold, so the field shrinks: ${x(d1)} : ${x(to / from, (to / from) % 1 ? 1 : 0)} = ${x(ans)} µm.`),
        1,
      );
    }
  }
}

export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = joinThousands(raw, task.answer).trim().replace(/\s+/g, '').replace('−', '-');
  s = s.replace(/(µm|um|mm|×|x|:1)$/i, '');
  // Tausenderpunkt in Eingaben wie „2.000“ oder „2,000“ entfernen
  s = s.replace(/^(\d{1,3})[.,](\d{3})$/, '$1$2').replace(',', '.');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= task.tolerance + 1e-9 ? 'ok' : 'wrong';
}
