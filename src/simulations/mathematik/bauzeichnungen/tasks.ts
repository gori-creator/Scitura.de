/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Fragen wechseln mit der Aufgabennummer
 * (reproduzierbar).
 */
import { formatNumber, seededRandom } from '../../../sim-core';
import { L, type Lang, type Txt } from './common';
import {
  body, cubeCount, FRONT, frontProfile, inReality, leftSide, onPaper, percentFromDeg, degFromPercent, projectLines, roof,
  sameViews, sideProfile, TOP, GRID, TOP_HEIGHT, type BodyId, type Heights, type Projection, type RoofId, type Solid,
} from './model';
import type { Sketch } from './sketch';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;
export const BASIC = 6;
export const MAX_TASK = 999;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl */
  answer: number;
  /** Verlangte Nachkommastellen der Zahlantwort */
  decimals: number;
  unit: string;
  solution: Txt;
  tiles: [ImageKey, ImageKey];
  /** Bild zur Aufgabe; verrät die Lösung nicht */
  sketch: Sketch;
}

type Rand = () => number;
type Draft = Pick<Task, 'question' | 'answer' | 'solution' | 'tiles' | 'sketch'> & Partial<Task>;
type Maker = (rand: Rand, round: number) => Draft;

const int = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
const pick = <T>(rand: Rand, list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;
function shuffle<T>(rand: Rand, list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
const num = (x: number, lang: Lang, d = 4) => formatNumber(x, lang, { decimals: d });
/** Text mit Zahlen in beiden Sprachen. */
const t = (f: (n: (x: number, d?: number) => string) => [string, string]): Txt => ({ de: f((x, d) => num(x, 'de', d))[0], en: f((x, d) => num(x, 'en', d))[1] });
const round = (x: number, d: number): number => Math.round(x * 10 ** d + Math.sign(x) * 1e-7) / 10 ** d;
const LETTERS = ['A', 'B', 'C'];

/* ---------------- Ansichten eines Körpers ---------------- */

export type ViewKind = 'front' | 'side' | 'top';
export const VIEW_NAMES: Record<ViewKind, Txt> = {
  front: L('den Aufriss (Vorderansicht)', 'the front view'),
  side: L('den Seitenriss (Seitenansicht von links)', 'the side view from the left'),
  top: L('den Grundriss (Draufsicht)', 'the plan (top view)'),
};
export const projectionOf = (kind: ViewKind, s: Solid): Projection => (kind === 'front' ? FRONT : kind === 'top' ? TOP : leftSide(Math.max(...s.v.map((p) => p[1]))));

/** Körper und Maße der Zuordnungsaufgabe: so gewählt, dass die drei Bilder verschieden sind. */
export const VIEW_BODIES: readonly { id: BodyId; a: number; b: number; h: number; d: number }[] = [
  { id: 'haus', a: 10, b: 8, h: 2, d: 4 },
  { id: 'pult', a: 8, b: 6, h: 3, d: 3 },
  { id: 'stufe', a: 8, b: 5, h: 6, d: 0 },
  { id: 'nut', a: 9, b: 6, h: 4, d: 0 },
  { id: 'winkel', a: 9, b: 7, h: 4, d: 0 },
  { id: 'walm', a: 11, b: 6, h: 3, d: 3 },
];

/** Vergleichbares Bild einer Ansicht: alle Strecken, gerundet und sortiert. */
export function viewSignature(s: Solid, kind: ViewKind): string {
  const lines = projectLines(s, projectionOf(kind, s));
  const us = lines.flatMap((l) => [l.a[0], l.b[0]]);
  const vs = lines.flatMap((l) => [l.a[1], l.b[1]]);
  const u0 = Math.min(...us);
  const v0 = Math.min(...vs);
  const r = (x: number) => Math.round(x * 100) / 100;
  return [
    ...new Set(
      lines.map((l) => {
        const a = `${r(l.a[0] - u0)},${r(l.a[1] - v0)}`;
        const b = `${r(l.b[0] - u0)},${r(l.b[1] - v0)}`;
        return `${[a, b].sort().join(' ')}${l.hidden ? ' h' : ''}`;
      }),
    ),
  ]
    .sort()
    .join(';');
}

const viewTask: Maker = (rand, r) => {
  const c = VIEW_BODIES[(r + int(rand, 0, 2)) % VIEW_BODIES.length]!;
  const order = shuffle(rand, ['front', 'side', 'top'] as const);
  const want = pick(rand, ['front', 'side', 'top'] as const);
  const answer = order.indexOf(want);
  const why: Record<ViewKind, Txt> = {
    front: L('Er zeigt Länge und Höhe, der Blick geht von vorn (Pfeil im Bild).', 'It shows length and height, looking from the front (arrow in the picture).'),
    side: L('Er zeigt Breite und Höhe; die Vorderseite liegt darin rechts.', 'It shows width and height; the front of the solid is on the right.'),
    top: L('Er zeigt Länge und Breite von oben, ohne die Höhe.', 'It shows length and width from above, without the height.'),
  };
  return {
    question: L(`Welche Zeichnung zeigt ${VIEW_NAMES[want].de}?`, `Which drawing shows ${VIEW_NAMES[want].en}?`),
    options: LETTERS.map((x) => L(`Zeichnung ${x}`, `Drawing ${x}`)),
    answer,
    solution: L(`Zeichnung ${LETTERS[answer]}. ${why[want].de}`, `Drawing ${LETTERS[answer]}. ${why[want].en}`),
    tiles: ['satteldach', 'bauplan'],
    sketch: { type: 'views', ...c, order },
  };
};

/* ---------------- Maßstab und Flächen ---------------- */

const planToReal: Maker = (rand) => {
  const scale = pick(rand, [50, 100, 200]);
  const cm = scale === 50 ? int(rand, 4, 24) : int(rand, 3, 18) + pick(rand, [0, 0.5]);
  const x = round(inReality(cm, scale), 3);
  return {
    question: t((n) => [`Auf einem Plan im Maßstab 1 : ${scale} ist eine Wand ${n(cm)} cm lang. Wie lang ist sie in Wirklichkeit (in m)?`, `On a plan at scale 1 : ${scale} a wall is ${n(cm)} cm long. How long is it in reality (in m)?`]),
    answer: x,
    decimals: 3,
    unit: 'm',
    solution: t((n) => [`1 cm im Plan sind ${n(scale / 100)} m. Also ${n(cm)} · ${n(scale / 100)} m = ${n(x)} m.`, `1 cm on the plan is ${n(scale / 100)} m. So ${n(cm)} · ${n(scale / 100)} m = ${n(x)} m.`]),
    tiles: ['lineal', 'ziegelwand'],
    sketch: { type: 'ruler', cm, scale },
  };
};

const realToPlan: Maker = (rand) => {
  const scale = pick(rand, [50, 100]);
  const m = int(rand, 2, 12) + pick(rand, [0, 0.5]);
  const x = round(onPaper(m, scale), 3);
  const what = pick(rand, [L('Ein Zimmer ist', 'A room is'), L('Eine Hauswand ist', 'A house wall is'), L('Ein Flur ist', 'A hallway is')]);
  return {
    question: t((n) => [`${what.de} ${n(m)} m lang. Wie lang zeichnest du diese Strecke im Maßstab 1 : ${scale} (in cm)?`, `${what.en} ${n(m)} m long. How long do you draw this length at scale 1 : ${scale} (in cm)?`]),
    answer: x,
    decimals: 3,
    unit: 'cm',
    solution: t((n) => [`${n(m)} m = ${n(m * 100)} cm. Geteilt durch ${scale} ergibt das ${n(x)} cm.`, `${n(m)} m = ${n(m * 100)} cm. Divided by ${scale} this is ${n(x)} cm.`]),
    tiles: ['zollstock', 'haustuer'],
    sketch: { type: 'wall', m, scale },
  };
};

const roomTask: Maker = (rand) => {
  const scale = pick(rand, [50, 100]);
  const w = int(rand, 5, 12);
  const d = int(rand, 4, 9);
  const real = [inReality(w, scale), inReality(d, scale)] as const;
  const x = round(real[0] * real[1], 4);
  return {
    question: t((n) => [`Ein Zimmer ist im Plan 1 : ${scale} ein Rechteck von ${w} cm × ${d} cm. Wie groß ist seine Fläche in Wirklichkeit (in m²)?`, `In a plan at 1 : ${scale} a room is a rectangle of ${w} cm × ${d} cm. What is its real area (in m²)?`]),
    answer: x,
    decimals: 4,
    unit: 'm²',
    solution: t((n) => [`Seiten: ${n(real[0])} m und ${n(real[1])} m. Fläche ${n(real[0])} · ${n(real[1])} = ${n(x)} m². Erst die Längen umrechnen, dann multiplizieren.`, `Sides: ${n(real[0])} m and ${n(real[1])} m. Area ${n(real[0])} · ${n(real[1])} = ${n(x)} m². Convert the lengths first, then multiply.`]),
    tiles: ['bett', 'sofa'],
    sketch: { type: 'room', w, d, scale },
  };
};

/* ---------------- Würfel ---------------- */

export function randomHeights(rand: Rand, fill = 0.75): Heights {
  const h: Heights = Array.from({ length: GRID }, () => Array.from({ length: GRID }, () => (rand() < fill ? int(rand, 1, TOP_HEIGHT) : 0)));
  if (!cubeCount(h)) h[1]![1] = 2;
  return h;
}

const cubeTask: Maker = (rand) => {
  const h = randomHeights(rand);
  const x = cubeCount(h);
  const rows = h.map((row) => row.join(' + ')).join(') + (');
  return {
    question: L('Der Bauplan zeigt, wie viele Würfel in jedem Feld übereinanderstehen. Wie viele Würfel sind es zusammen?', 'The building plan shows how many cubes are stacked on each square. How many cubes are there in total?'),
    answer: x,
    solution: L(`Zeilenweise addieren: (${rows}) = ${x}.`, `Add row by row: (${rows}) = ${x}.`),
    tiles: ['wuerfelstapel', 'bausteine'],
    sketch: { type: 'cubeplan', h },
  };
};

/* ---------------- Schrägbild ---------------- */

const obliqueTask: Maker = (rand) => {
  const a = int(rand, 3, 12);
  const k = pick(rand, [0.5, 0.5, 0.5, 0.7]);
  const x = round(a * k, 3);
  return {
    question: t((n) => [`Ein Würfel mit ${a} cm Kantenlänge wird als Schrägbild gezeichnet (α = 45°, k = ${n(k)}). Wie lang zeichnest du die nach hinten laufenden Kanten (in cm)?`, `A cube with edge length ${a} cm is drawn obliquely (α = 45°, k = ${n(k)}). How long do you draw the edges running backwards (in cm)?`]),
    answer: x,
    decimals: 2,
    unit: 'cm',
    solution: t((n) => [`Tiefenkanten werden mit k verkürzt: ${a} cm · ${n(k)} = ${n(x)} cm. Vorderkanten bleiben ${a} cm lang.`, `Depth edges are shortened by k: ${a} cm · ${n(k)} = ${n(x)} cm. Front edges stay ${a} cm long.`]),
    tiles: ['holzkiste', 'geodreieck'],
    sketch: { type: 'oblique', a },
  };
};

/* ---------------- Erhöht ---------------- */

/** Aufriss- oder Seitenrissbild eines Würfelkörpers: Höhen der drei Spalten. */
const profileTask: Maker = (rand) => {
  const want = pick(rand, ['front', 'side'] as const);
  let h: Heights;
  let right: number[];
  let choices: number[][];
  do {
    h = randomHeights(rand, 0.85);
    right = want === 'front' ? frontProfile(h) : sideProfile(h);
    const other = want === 'front' ? sideProfile(h) : frontProfile(h);
    const wrong = [other, [...right].reverse(), right.map((x) => Math.max(1, x - 1)), right.map((x, i) => (i === 1 ? (x % TOP_HEIGHT) + 1 : x))];
    const distinct = [...new Map(wrong.map((w) => [w.join(), w])).values()].filter((w) => w.join() !== right.join());
    choices = distinct.length >= 2 ? [right, ...shuffle(rand, distinct).slice(0, 2)] : [];
  } while (!choices!.length);
  const order = shuffle(rand, choices!);
  const answer = order.indexOf(choices![0]!);
  const name = want === 'front' ? L('den Aufriss (Blick von vorn)', 'the front view') : L('den Seitenriss (Blick von links)', 'the side view from the left');
  return {
    question: L(`Welche Zeichnung zeigt ${name.de} zu diesem Bauplan?`, `Which drawing shows ${name.en} of this building plan?`),
    options: LETTERS.map((x) => L(`Zeichnung ${x}`, `Drawing ${x}`)),
    answer,
    solution: L(
      `Zeichnung ${LETTERS[answer]}: ${want === 'front' ? 'In jeder Spalte zählt der höchste Turm, von links nach rechts' : 'In jeder Reihe zählt der höchste Turm; links im Bild liegt die hintere Reihe'}: ${right.join(', ')}.`,
      `Drawing ${LETTERS[answer]}: ${want === 'front' ? 'in each column the highest tower counts, from left to right' : 'in each row the highest tower counts; the back row is on the left'}: ${right.join(', ')}.`,
    ),
    tiles: ['modellhaus', 'wuerfelstapel'],
    sketch: { type: 'profiles', h, order },
  };
};

const slopeTask: Maker = (rand) => {
  const [run, d, s] = pick(rand, [[3, 4, 5], [4, 3, 5], [2.4, 1.8, 3], [6, 2.5, 6.5], [4, 2, 4.47], [3.5, 2, 4.03], [3, 2, 3.61], [5, 3, 5.83], [4.5, 2.5, 5.15], [3, 3, 4.24]] as const);
  return {
    question: t((n) => [`Ein Satteldach: Das Haus ist ${n(2 * run)} m breit, der First liegt ${n(d)} m über der Traufe in der Mitte. Wie lang ist die Dachschräge s (in m, zwei Stellen)?`, `A gable roof: the house is ${n(2 * run)} m wide, the ridge is ${n(d)} m above the eaves in the middle. How long is the sloping length s (in m, two decimals)?`]),
    answer: s,
    decimals: 2,
    unit: 'm',
    solution: t((n) => [`Rechtwinkliges Dreieck mit den Katheten ${n(run)} m (halbe Breite) und ${n(d)} m: $s = \\r{${n(run)}^2 + ${n(d)}^2}$ ≈ ${n(s, 2)} m.`, `Right triangle with legs ${n(run)} m (half width) and ${n(d)} m: $s = \\r{${n(run)}^2 + ${n(d)}^2}$ ≈ ${n(s, 2)} m.`]),
    tiles: ['dachstuhl', 'seitenhaus'],
    sketch: { type: 'gable', run, rise: d },
  };
};

const roofAreaTask: Maker = (rand, r) => {
  const kind: RoofId = (['sattel', 'pult', 'walm'] as const)[(r + int(rand, 0, 2)) % 3]!;
  const a = int(rand, 9, 14);
  const b = int(rand, 5, 8);
  const beta = pick(rand, [20, 25, 30, 35, 40, 45, 50]);
  const x = round(roof(kind, a, b, beta).real, 1);
  const name = { sattel: L('Satteldach', 'gable roof'), pult: L('Pultdach', 'shed roof'), walm: L('Walmdach', 'hip roof') }[kind];
  return {
    question: t((n) => [`Ein ${name.de} ohne Überstand steht auf einem Haus von ${a} m × ${b} m; alle Flächen sind ${beta}° geneigt. Wie groß ist die ganze Dachfläche (in m², eine Stelle)?`, `A ${name.en} without overhang sits on a house of ${a} m × ${b} m; every surface is pitched at ${beta}°. What is the total roof surface (in m², one decimal)?`]),
    answer: x,
    decimals: 1,
    unit: 'm²',
    solution: t((n) => [`Bei überall gleicher Neigung ist die Dachfläche Grundfläche : cos ${beta}°: ${n(a * b)} m² : cos ${beta}° ≈ ${n(x, 1)} m².`, `With the same pitch everywhere the roof surface is ground area : cos ${beta}°: ${n(a * b)} m² : cos ${beta}° ≈ ${n(x, 1)} m².`]),
    tiles: [kind === 'sattel' ? 'satteldach' : kind === 'pult' ? 'pultdach' : 'walmdach', 'dachziegel'],
    sketch: { type: 'roofplan', kind, a, b, beta },
  };
};

const gradeTask: Maker = (rand, r) => {
  const toPercent = (r + int(rand, 0, 1)) % 2 === 0;
  if (toPercent) {
    const beta = pick(rand, [10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
    const x = round(percentFromDeg(beta), 1);
    return {
      question: L(`Ein Dach ist ${beta}° gegen die Waagerechte geneigt. Wie groß ist die Neigung in Prozent (eine Stelle)?`, `A roof is pitched at ${beta}° to the horizontal. What is the pitch in percent (one decimal)?`),
      answer: x,
      decimals: 1,
      unit: '%',
      solution: t((n) => [`Prozent = 100 · tan β = 100 · tan ${beta}° ≈ ${n(x, 1)} %.`, `Percent = 100 · tan β = 100 · tan ${beta}° ≈ ${n(x, 1)} %.`]),
      tiles: ['dachziegel', 'geodreieck'],
      sketch: { type: 'grade', beta, percent: null },
    };
  }
  const percent = pick(rand, [25, 40, 50, 60, 70, 75, 80, 100, 120, 150]);
  const x = round(degFromPercent(percent), 1);
  return {
    question: L(`Ein Dach hat ${percent} % Neigung. Wie groß ist der Winkel gegen die Waagerechte (in Grad, eine Stelle)?`, `A roof has a pitch of ${percent} %. What is the angle to the horizontal (in degrees, one decimal)?`),
    answer: x,
    decimals: 1,
    unit: '°',
    solution: t((n) => [`tan β = ${percent} : 100 = ${n(percent / 100)}, also β ≈ ${n(x, 1)}°. (100 % sind 45°.)`, `tan β = ${percent} : 100 = ${n(percent / 100)}, so β ≈ ${n(x, 1)}°. (100 % is 45°.)`]),
    tiles: ['kirchturm', 'geodreieck'],
    sketch: { type: 'grade', beta: null, percent },
  };
};

const stairTask: Maker = (rand, r) => {
  const [storey, steps] = pick(rand, [[280, 16], [272, 16], [300, 17], [260, 15], [288, 18], [255, 15]] as const);
  const s = storey / steps;
  if ((r + int(rand, 0, 1)) % 2 === 0) {
    const x = round(s, 1);
    return {
      question: L(`Eine gerade Treppe überwindet ${storey} cm mit ${steps} gleich hohen Stufen. Wie hoch ist eine Stufe (Steigung s, in cm, eine Stelle)?`, `A straight flight climbs ${storey} cm with ${steps} equal steps. How high is one step (rise s, in cm, one decimal)?`),
      answer: x,
      decimals: 1,
      unit: 'cm',
      solution: t((n) => [`s = ${storey} cm : ${steps} ≈ ${n(x, 1)} cm.`, `s = ${storey} cm : ${steps} ≈ ${n(x, 1)} cm.`]),
      tiles: ['holztreppe', 'treppenhaus'],
      sketch: { type: 'stairs', storey, steps },
    };
  }
  const x = round(63 - 2 * s, 1);
  return {
    question: L(`${storey} cm Höhe werden mit ${steps} Stufen überwunden. Wie tief wäre der Auftritt a nach der Faustregel 2s + a = 63 cm (in cm, eine Stelle)?`, `${storey} cm of height are climbed with ${steps} steps. How deep would the going a be by the rule of thumb 2s + a = 63 cm (in cm, one decimal)?`),
    answer: x,
    decimals: 1,
    unit: 'cm',
    solution: t((n) => [`s = ${storey} : ${steps} ≈ ${n(s, 2)} cm, also a = 63 − 2s ≈ ${n(x, 1)} cm.`, `s = ${storey} : ${steps} ≈ ${n(s, 2)} cm, so a = 63 − 2s ≈ ${n(x, 1)} cm.`]),
    tiles: ['treppe', 'holztreppe'],
    sketch: { type: 'stairs', storey, steps },
  };
};

const minMaxTask: Maker = (rand, r) => {
  let h: Heights;
  let all: Heights[];
  do {
    h = randomHeights(rand, 0.8);
    all = sameViews(h);
  } while (all.length < 2);
  const most = (r + int(rand, 0, 1)) % 2 === 0;
  const counts = all.map(cubeCount);
  const x = most ? Math.max(...counts) : Math.min(...counts);
  return {
    question: most
      ? L('Aufriss, Seitenriss und Grundriss sind gegeben. Wie viele Würfel kann ein Körper mit diesen Ansichten höchstens haben?', 'Front view, side view and plan are given. How many cubes can a solid with these views have at most?')
      : L('Aufriss, Seitenriss und Grundriss sind gegeben. Wie viele Würfel braucht ein Körper mit diesen Ansichten mindestens?', 'Front view, side view and plan are given. How many cubes does a solid with these views need at least?'),
    answer: x,
    solution: most
      ? L(`Höchstens ${x}: In jedem Feld des Grundrisses steht so viel, wie Spalte und Reihe zulassen. Insgesamt gibt es ${all.length} passende Körper (von ${Math.min(...counts)} bis ${Math.max(...counts)} Würfeln).`, `At most ${x}: every square of the plan is filled as high as its column and row allow. There are ${all.length} matching solids (from ${Math.min(...counts)} to ${Math.max(...counts)} cubes).`)
      : L(`Mindestens ${x}: Jede Höhe aus dem Aufriss muss in ihrer Spalte wenigstens einmal vorkommen, jede Höhe aus dem Seitenriss in ihrer Reihe. In den übrigen belegten Feldern reicht ein Würfel. Es gibt ${all.length} passende Körper (von ${Math.min(...counts)} bis ${Math.max(...counts)} Würfeln).`, `At least ${x}: every height of the front view must appear at least once in its column, every height of the side view in its row. One cube is enough on the other occupied squares. There are ${all.length} matching solids (from ${Math.min(...counts)} to ${Math.max(...counts)} cubes).`),
    tiles: ['wuerfelstapel', 'modellhaus'],
    sketch: { type: 'threeviews', h },
  };
};

const MAKERS: readonly Maker[] = [viewTask, planToReal, realToPlan, roomTask, cubeTask, obliqueTask, profileTask, slopeTask, roofAreaTask, gradeTask, stairTask, minMaxTask];

/** Aufgabe Nr. `n` (1–999); gleiche Nummer, gleiche Aufgabe. */
export function makeTask(n: number): Task {
  const nr = Math.max(1, Math.min(MAX_TASK, Math.round(n) || 1));
  const kind = ((nr - 1) % TASK_COUNT) + 1;
  const r = Math.floor((nr - 1) / TASK_COUNT);
  const rand = seededRandom(nr * 7919 + 17);
  const draft = MAKERS[kind - 1]!(rand, r);
  return { n: nr, kind, level: kind <= BASIC ? 'basic' : 'advanced', options: null, decimals: 0, unit: '', ...draft };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

/** Eingabe lesen: Komma oder Punkt, echtes oder getipptes Minus, Einheit erlaubt. */
export function parseNumber(input: string): number | null {
  const s = input
    .trim()
    .replace(/−/g, '-')
    .replace(/\s*(m²|m2|qm|cm²|cm|m|°|%|Grad|Würfel|cubes)\s*$/u, '')
    .replace(/\s/g, '')
    .replace(/,/g, '.');
  if (!/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: Task, input: string): Verdict {
  const x = parseNumber(input);
  if (x === null) return 'invalid';
  if (task.options) return Number.isInteger(x) && x >= 1 && x <= task.options.length ? (x - 1 === task.answer ? 'ok' : 'wrong') : 'invalid';
  // Ganze Antworten exakt, sonst halbe Einheit der letzten verlangten Stelle
  const tol = task.decimals === 0 ? 1e-6 : 0.51 * 10 ** -task.decimals;
  return Math.abs(x - task.answer) <= tol ? 'ok' : 'wrong';
}

/** Nur für die Skizzen: der Körper einer Zuordnungsaufgabe. */
export const viewSolid = (s: { id: BodyId; a: number; b: number; h: number; d: number }): Solid => body(s.id, s.a, s.b, s.h, s.d);
