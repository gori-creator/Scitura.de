/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Fragen wechseln mit der Aufgabennummer
 * (reproduzierbar).
 */
import { formatNumber, seededRandom, joinThousands } from '../../../sim-core';
import { L, type Lang, type Txt } from './common';
import { counts, DUAL_OF, faceKinds, measures, PLATONIC_IDS, platonic, SCHLAEFLI, solid, interiorAngle, type ArchId, type PlatonicId, type SolidId } from './model';
import { ARCH_NAMES, NAMES, POLYGON } from './names';
import { catalog } from './nets';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;
export const BASIC = 6;
export const MAX_TASK = 999;

export type Sketch =
  | { type: 'solid'; id: SolidId; n?: number; label?: Txt }
  | { type: 'net'; id: PlatonicId; nr: number }
  | { type: 'angle'; p: number; q: number };

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Gegebene Größen (Formelzeilen) */
  figure: Txt[] | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl */
  answer: number;
  /** Verlangte Nachkommastellen der Zahlantwort */
  decimals: number;
  unit: string;
  solution: Txt;
  tiles: [ImageKey, ImageKey];
  /** Bild zur Aufgabe; verrät die Lösung nicht */
  sketch: Sketch | null;
}

type Rand = () => number;
type Draft = Pick<Task, 'question' | 'answer' | 'solution' | 'tiles'> & Partial<Task>;
type Maker = (rand: Rand, round: number) => Draft;

const int = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
const pick = <T>(rand: Rand, list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;
const shuffle = <T>(rand: Rand, list: readonly T[]): T[] => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};
const t = (f: (n: (x: number, d?: number) => string, lang: Lang) => string): Txt => ({
  de: f((x, d = 0) => formatNumber(x, 'de', { decimals: d, fixed: d > 0 }), 'de'),
  en: f((x, d = 0) => formatNumber(x, 'en', { decimals: d, fixed: d > 0 }), 'en'),
});

/** Auswahlaufgabe: richtige Antwort an zufälliger Stelle. */
function choose(rand: Rand, right: Txt, wrong: readonly Txt[]): { options: Txt[]; answer: number } {
  const options = shuffle(rand, [right, ...wrong]);
  return { options, answer: options.indexOf(right) };
}

const WHAT = { e: ['Ecken', 'vertices'], k: ['Kanten', 'edges'], f: ['Flächen', 'faces'] } as const;
const nameOf = (id: PlatonicId): Txt => NAMES[id];
/** „das Tetraeder“, „der Würfel“ … */
const art = (id: PlatonicId): string => (id === 'hexa' ? 'der' : 'das');
const dat = (id: PlatonicId): string => (id === 'hexa' ? 'beim Würfel' : `beim ${NAMES[id].de}`);
const lower = (id: PlatonicId): string => NAMES[id].en.toLowerCase();

/* ---------------- Grundniveau ---------------- */

const count: Maker = (rand, r) => {
  const id = PLATONIC_IDS[(r + int(rand, 0, 4)) % 5]!;
  const what = pick(rand, ['e', 'k', 'f'] as const);
  const c = counts(platonic(id));
  return {
    question: t((_, l) => (l === 'de' ? `Wie viele ${WHAT[what][0]} hat ${art(id)} ${NAMES[id].de}?` : `How many ${WHAT[what][1]} does the ${lower(id)} have?`)),
    answer: c[what],
    solution: t((_, l) => (l === 'de' ? `${NAMES[id].de}: ${c.f} Flächen, ${c.e} Ecken, ${c.k} Kanten. Probe: ${c.e} − ${c.k} + ${c.f} = 2.` : `${NAMES[id].en}: ${c.f} faces, ${c.e} vertices, ${c.k} edges. Check: ${c.e} − ${c.k} + ${c.f} = 2.`)),
    sketch: { type: 'solid', id },
    tiles: ['holzkoerper', 'papiermodell'],
  };
};

const identify: Maker = (rand, r) => {
  const id = PLATONIC_IDS[(r + int(rand, 0, 4)) % 5]!;
  const [p, q] = SCHLAEFLI[id];
  const wrong = shuffle(rand, PLATONIC_IDS.filter((x) => x !== id)).slice(0, 3).map(nameOf);
  const shape = POLYGON[p]!;
  return {
    question: t((_, l) => (l === 'de' ? `An jeder Ecke eines platonischen Körpers stoßen ${q} ${shape.de} zusammen. Welcher Körper ist es?` : `At every vertex of a platonic solid ${q} ${shape.en} meet. Which solid is it?`)),
    ...choose(rand, NAMES[id], wrong),
    solution: t((_, l) => (l === 'de' ? `${q} ${shape.de} an jeder Ecke: ${NAMES[id].de} (${counts(platonic(id)).f} Flächen).` : `${q} ${shape.en} at every vertex: ${lower(id)} (${counts(platonic(id)).f} faces).`)),
    sketch: { type: 'angle', p, q },
    tiles: ['papiermodell', 'holzkoerper'],
  };
};

const vertexOption = (p: number, q: number): Txt => L(`${q} ${POLYGON[p]!.de}`, `${q} ${POLYGON[p]!.en}`);

const atVertex: Maker = (rand, r) => {
  const id = PLATONIC_IDS[(r + int(rand, 0, 4)) % 5]!;
  const [p, q] = SCHLAEFLI[id];
  const others = shuffle(rand, PLATONIC_IDS.filter((x) => x !== id)).slice(0, 3);
  return {
    question: t((_, l) => (l === 'de' ? `Was stößt ${dat(id)} an jeder Ecke zusammen?` : `What meets at every vertex of the ${lower(id)}?`)),
    ...choose(rand, vertexOption(p, q), others.map((x) => vertexOption(...SCHLAEFLI[x]))),
    solution: t((_, l) => (l === 'de' ? `${NAMES[id].de}: an jeder Ecke ${q} ${POLYGON[p]!.de}.` : `${NAMES[id].en}: ${q} ${POLYGON[p]!.en} at every vertex.`)),
    sketch: { type: 'solid', id },
    tiles: ['holzkoerper', 'papiermodell'],
  };
};

const angles: Maker = (rand) => {
  const [p, q] = pick(rand, [[3, 3], [3, 4], [3, 5], [3, 6], [4, 3], [4, 4], [5, 3], [6, 3]] as const);
  const sum = q * interiorAngle(p);
  return {
    question: t((_, l) => (l === 'de' ? `An einem Punkt liegen ${q} regelmäßige ${POLYGON[p]!.de} flach nebeneinander. Wie groß ist die Summe ihrer Winkel an diesem Punkt (in Grad)?` : `${q} regular ${POLYGON[p]!.en} lie flat side by side around a point. What is the sum of their angles at this point (in degrees)?`)),
    answer: sum,
    unit: '°',
    solution: t((n, l) => {
      const inner = `${n(interiorAngle(p))}°`;
      return l === 'de' ? `Ein Winkel ist ${inner}. ${q} · ${inner} = ${n(sum)}°.` : `One angle is ${inner}. ${q} · ${inner} = ${n(sum)}°.`;
    }),
    sketch: { type: 'angle', p, q },
    tiles: ['fliesen', 'karopapier'],
  };
};

const euler: Maker = (rand) => {
  const n = int(rand, 3, 8);
  const id = pick(rand, ['prisma', 'pyramide'] as const);
  const c = counts(solid(id, n));
  const missing = pick(rand, ['e', 'k', 'f'] as const);
  const known = (['e', 'k', 'f'] as const).filter((x) => x !== missing);
  const [a, b] = known as ['e' | 'k' | 'f', 'e' | 'k' | 'f'];
  const word = (x: 'e' | 'k' | 'f', l: Lang) => WHAT[x][l === 'de' ? 0 : 1];
  const rule = missing === 'e' ? 'e = 2 + k − f' : missing === 'k' ? 'k = e + f − 2' : 'f = 2 − e + k';
  const ruleEn = missing === 'e' ? 'v = 2 + e − f' : missing === 'k' ? 'e = v + f − 2' : 'f = 2 − v + e';
  return {
    question: t((_, l) => (l === 'de' ? `Ein konvexer Körper hat ${c[a]} ${word(a, l)} und ${c[b]} ${word(b, l)}. Wie viele ${word(missing, l)} hat er?` : `A convex solid has ${c[a]} ${word(a, l)} and ${c[b]} ${word(b, l)}. How many ${word(missing, l)} does it have?`)),
    answer: c[missing],
    solution: t((_, l) => (l === 'de' ? `Aus e − k + f = 2 folgt ${rule}: Ergebnis ${c[missing]}. (e = ${c.e}, k = ${c.k}, f = ${c.f})` : `From v − e + f = 2 follows ${ruleEn}: the result is ${c[missing]}. (v = ${c.e}, e = ${c.k}, f = ${c.f})`)),
    sketch: { type: 'solid', id, n },
    tiles: ['zelt', 'bausteine'],
  };
};

const netCheck: Maker = (rand, r) => {
  const id = (['hexa', 'okta', 'tetra'] as const)[(r + int(rand, 0, 1)) % 3]!;
  const cat = catalog(id);
  const want = rand() < 0.5;
  const list = cat.valid.map((v, i) => [v, i] as const).filter(([v]) => v === want);
  const i = list.length ? pick(rand, list)[1] : 0;
  const ok = cat.valid[i]!;
  const yes = L('Ja, es lässt sich zum Körper falten.', 'Yes, it folds into the solid.');
  const no = L('Nein, beim Falten liegen Flächen doppelt.', 'No, faces overlap when folding.');
  return {
    question: t((_, l) => (l === 'de' ? `Ist das ein Netz ${id === 'hexa' ? 'des Würfels' : `des ${NAMES[id].de}s`}?` : `Is this a net of the ${lower(id)}?`)),
    options: [yes, no],
    answer: ok ? 0 : 1,
    solution: ok
      ? L('Ja: Beim Falten kommt jede Fläche genau einmal vor.', 'Yes: when folded, every face appears exactly once.')
      : L('Nein: Beim Falten liegen Flächen doppelt, andere Stellen bleiben offen. Probiere es in der Ansicht „Netze“ aus.', 'No: when folded, faces overlap and other spots stay open. Try it in the “Nets” view.'),
    sketch: { type: 'net', id, nr: i + 1 },
    tiles: ['holzkoerper', 'karopapier'],
  };
};

/* ---------------- Erhöhtes Niveau ---------------- */

const SURFACE_FORMULA: Record<PlatonicId, string> = {
  tetra: '$O = \\r{3}·a^2$',
  hexa: '$O = 6·a^2$',
  okta: '$O = 2\\r{3}·a^2$',
  dodeka: '$O = 3\\r{25 + 10\\r{5}}·a^2$',
  ikosa: '$O = 5\\r{3}·a^2$',
};
const VOLUME_FORMULA: Record<PlatonicId, string> = {
  tetra: '$V = \\f{\\r{2}}{12}·a^3$',
  hexa: '$V = a^3$',
  okta: '$V = \\f{\\r{2}}{3}·a^3$',
  dodeka: '$V = \\f{15 + 7\\r{5}}{4}·a^3$',
  ikosa: '$V = \\f{5(3 + \\r{5})}{12}·a^3$',
};
const edgeLabel = (a: number): Txt => L(`Kante a = ${a} cm`, `edge a = ${a} cm`);

function sizeTask(rand: Rand, r: number, what: 'surface' | 'volume'): Draft {
  const id = PLATONIC_IDS[(r + int(rand, 0, 4)) % 5]!;
  const a = int(rand, 2, 9);
  const m = measures(id, a);
  const value = Math.round(m[what] * 10) / 10;
  const unit = what === 'surface' ? 'cm²' : 'cm³';
  const [wde, wen] = what === 'surface' ? ['die Oberfläche', 'surface area'] : ['das Volumen', 'volume'];
  const formula = (what === 'surface' ? SURFACE_FORMULA : VOLUME_FORMULA)[id];
  return {
    question: t((_, l) => (l === 'de' ? `Berechne ${wde} ${id === 'hexa' ? 'eines Würfels' : `eines ${NAMES[id].de}s`} mit der Kante a = ${a} cm. Runde auf eine Nachkommastelle.` : `Calculate the ${wen} of a ${lower(id)} with edge a = ${a} cm. Round to one decimal place.`)),
    figure: [L(formula, formula)],
    answer: value,
    decimals: 1,
    unit,
    solution: t((n) => `${formula}, a = ${a} cm: ≈ ${n(value, 1)} ${unit}.`),
    sketch: { type: 'solid', id, label: edgeLabel(a) },
    tiles: what === 'surface' ? ['faltschachtel', 'papiermodell'] : ['holzwuerfel', 'kupferwuerfel'],
  };
}
const area: Maker = (rand, r) => sizeTask(rand, r, 'surface');
const vol: Maker = (rand, r) => sizeTask(rand, r, 'volume');

const ARCH_FACES: Record<ArchId, number> = { fussball: 3, stumpftetra: 3, stumpfokta: 3, kubokta: 4 };
const archimedean: Maker = (rand, r) => {
  const id = (['fussball', 'stumpftetra', 'stumpfokta', 'kubokta'] as const)[(r + int(rand, 0, 3)) % 4]!;
  const p = solid(id);
  const kinds = [...faceKinds(p)].sort((a, b) => a[0] - b[0]);
  const c = counts(p);
  const deg = ARCH_FACES[id];
  const what = pick(rand, ['e', 'k'] as const);
  const list = (l: Lang) => kinds.map(([sides, num]) => `${num} ${POLYGON[sides]![l]}${l === 'de' ? 'n' : ''}`).join(l === 'de' ? ' und ' : ' and ');
  const sum = kinds.map(([sides, num]) => `${num}·${sides}`).join(' + ');
  const total = kinds.reduce((s, [sides, num]) => s + sides * num, 0);
  return {
    question: t((_, l) => (l === 'de' ? `Ein Körper besteht aus ${list(l)}. An jeder Ecke stoßen ${deg} Flächen zusammen. Wie viele ${WHAT[what][0]} hat er?` : `A solid consists of ${list(l)}. At every vertex ${deg} faces meet. How many ${WHAT[what][1]} does it have?`)),
    answer: c[what],
    solution: t((_, l) =>
      l === 'de'
        ? `Alle Flächen haben zusammen ${sum} = ${total} Ecken. ${what === 'e' ? `An jeder Körperecke liegen ${deg}: e = ${total} : ${deg} = ${c.e}.` : `Jede Kante gehört zu zwei Flächen: k = ${total} : 2 = ${c.k}.`}`
        : `All faces together have ${sum} = ${total} corners. ${what === 'e' ? `${deg} of them meet at each vertex: v = ${total} : ${deg} = ${c.e}.` : `Each edge belongs to two faces: e = ${total} : 2 = ${c.k}.`}`,
    ),
    sketch: { type: 'solid', id },
    tiles: id === 'fussball' ? ['fussball', 'lupe'] : ['bausteine', 'lupe'],
  };
};

const duality: Maker = (rand, r) => {
  const id = PLATONIC_IDS[(r + int(rand, 0, 4)) % 5]!;
  const d = DUAL_OF[id];
  if (rand() < 0.5) {
    const wrong = shuffle(rand, PLATONIC_IDS.filter((x) => x !== d)).slice(0, 3).map(nameOf);
    return {
      question: t((_, l) => (l === 'de' ? `Verbindet man die Flächenmitten ${id === 'hexa' ? 'eines Würfels' : `eines ${NAMES[id].de}s`}, welcher Körper entsteht?` : `Join the face centres of a ${lower(id)}. Which solid do you get?`)),
      ...choose(rand, NAMES[d], wrong),
      solution: t((_, l) => (l === 'de' ? `Es entsteht ein ${NAMES[d].de} (dualer Körper): So viele Ecken, wie ${art(id)} ${NAMES[id].de} Flächen hat.` : `You get a ${lower(d)} (the dual): as many vertices as the ${lower(id)} has faces.`)),
      sketch: { type: 'solid', id },
      tiles: ['holzkoerper', 'papiermodell'],
    };
  }
  const c = counts(platonic(id));
  const what = pick(rand, ['e', 'f'] as const);
  const answer = what === 'e' ? c.f : c.e;
  return {
    question: t((_, l) => (l === 'de' ? `Wie viele ${WHAT[what][0]} hat der duale Körper ${id === 'hexa' ? 'zum Würfel' : `zum ${NAMES[id].de}`}?` : `How many ${WHAT[what][1]} does the dual of the ${lower(id)} have?`)),
    answer,
    solution: t((_, l) => (l === 'de' ? `Beim dualen Körper tauschen Ecken und Flächen: ${art(id)} ${NAMES[id].de} hat ${c.f} Flächen und ${c.e} Ecken, also ist die gesuchte Zahl ${answer}.` : `In the dual, vertices and faces swap: the ${lower(id)} has ${c.f} faces and ${c.e} vertices, so the number is ${answer}.`)),
    sketch: { type: 'solid', id },
    tiles: ['holzkoerper', 'papiermodell'],
  };
};

const impossible: Maker = (rand) => {
  const bad = pick(rand, [[3, 6], [4, 4], [5, 4], [6, 3]] as const);
  const good = shuffle(rand, [[3, 3], [3, 4], [3, 5], [4, 3], [5, 3]] as const).slice(0, 3);
  const sum = bad[1] * interiorAngle(bad[0]);
  return {
    question: L('Aus welcher Anordnung kann keine Ecke eines konvexen Körpers entstehen?', 'Which arrangement cannot become a vertex of a convex solid?'),
    ...choose(rand, vertexOption(bad[0], bad[1]), good.map((x) => vertexOption(x[0], x[1]))),
    solution: t((n, l) => (l === 'de' ? `${bad[1]} ${POLYGON[bad[0]]!.de} ergeben ${n(sum)}° – nicht weniger als 360°. Die anderen Summen sind kleiner.` : `${bad[1]} ${POLYGON[bad[0]]!.en} give ${n(sum)}° – not less than 360°. The other sums are smaller.`)),
    tiles: ['papiermodell', 'holzkoerper'],
  };
};

interface Statement {
  q: Txt;
  right: Txt;
  wrong: [Txt, Txt, Txt];
  why: Txt;
  sketch: Sketch;
  tiles: [ImageKey, ImageKey];
}
export const STATEMENTS: readonly Statement[] = [
  {
    q: L('Ein Körper aus sechs gleichseitigen Dreiecken (Doppelpyramide): Welche Aussage stimmt?', 'A solid made of six equilateral triangles (double pyramid): which statement is true?'),
    right: L('Er ist nicht platonisch, weil nicht an jeder Ecke gleich viele Flächen zusammenstoßen.', 'It is not platonic because not every vertex has the same number of faces.'),
    wrong: [L('Er ist platonisch, weil alle Flächen gleich sind.', 'It is platonic because all faces are congruent.'), L('Er ist nicht konvex.', 'It is not convex.'), L('Er hat 6 Ecken.', 'It has 6 vertices.')],
    why: L('An zwei Ecken stoßen 3 Flächen zusammen, an drei Ecken 4. Er hat 5 Ecken.', 'At two vertices 3 faces meet, at three vertices 4. It has 5 vertices.'),
    sketch: { type: 'solid', id: 'doppel' },
    tiles: ['papiermodell', 'holzkoerper'],
  },
  {
    q: L('Ein quadratischer Rahmen mit Loch, alle Flächen sind Vierecke: Welche Aussage stimmt?', 'A square frame with a hole, all faces quadrilaterals: which statement is true?'),
    right: L('e − k + f = 0, denn der Körper hat ein Loch.', 'v − e + f = 0 because the solid has a hole.'),
    wrong: [L('e − k + f = 2, wie bei jedem Körper.', 'v − e + f = 2, as for every solid.'), L('Er ist konvex.', 'It is convex.'), L('Der Satz gilt nicht, weil die Flächen keine Dreiecke sind.', 'The formula fails because the faces are not triangles.')],
    why: L('16 Ecken, 32 Kanten, 16 Flächen: 16 − 32 + 16 = 0.', '16 vertices, 32 edges, 16 faces: 16 − 32 + 16 = 0.'),
    sketch: { type: 'solid', id: 'rahmen' },
    tiles: ['bausteine', 'papiermodell'],
  },
  {
    q: L('Der Körper eines klassischen Fußballs: Welche Aussage stimmt?', 'The solid of a classic football: which statement is true?'),
    right: L('Er ist archimedisch, nicht platonisch, weil er zwei Flächenarten hat.', 'It is archimedean, not platonic, because it has two kinds of faces.'),
    wrong: [L('Er ist der sechste platonische Körper.', 'It is the sixth platonic solid.'), L('Er hat 32 Ecken.', 'It has 32 vertices.'), L('An jeder Ecke stoßen 5 Flächen zusammen.', 'Five faces meet at every vertex.')],
    why: L('12 Fünfecke und 20 Sechsecke; 60 Ecken mit je 3 Flächen.', '12 pentagons and 20 hexagons; 60 vertices with 3 faces each.'),
    sketch: { type: 'solid', id: 'fussball' },
    tiles: ['fussball', 'holzkoerper'],
  },
  {
    q: L('Ein Ikosaeder, bei dem eine Spitze nach innen gedrückt ist: Welche Aussage stimmt?', 'An icosahedron with one tip pushed inwards: which statement is true?'),
    right: L('Es ist nicht platonisch, weil es nicht konvex ist.', 'It is not platonic because it is not convex.'),
    wrong: [L('Es ist platonisch, weil an jeder Ecke 5 Dreiecke zusammenstoßen.', 'It is platonic because 5 triangles meet at every vertex.'), L('Es hat jetzt 19 Flächen.', 'It now has 19 faces.'), L('e − k + f ist jetzt 0.', 'v − e + f is now 0.')],
    why: L('Zu einem platonischen Körper gehört auch „konvex“. Flächen und Kanten sind unverändert, also e − k + f = 2.', 'A platonic solid must also be convex. Faces and edges are unchanged, so v − e + f = 2.'),
    sketch: { type: 'solid', id: 'delle' },
    tiles: ['papiermodell', 'holzkoerper'],
  },
];

const statements: Maker = (rand, r) => {
  const s = STATEMENTS[(r + int(rand, 0, 3)) % STATEMENTS.length]!;
  return { question: s.q, ...choose(rand, s.right, s.wrong), solution: s.why, sketch: s.sketch, tiles: s.tiles };
};

const MAKERS: readonly Maker[] = [count, identify, atVertex, angles, euler, netCheck, area, vol, archimedean, duality, impossible, statements];

export function makeTask(n: number): Task {
  const nr = Math.max(1, Math.min(MAX_TASK, Math.round(n) || 1));
  const kind = ((nr - 1) % TASK_COUNT) + 1;
  const r = Math.floor((nr - 1) / TASK_COUNT);
  const rand = seededRandom(nr * 7919 + 17);
  const draft = MAKERS[kind - 1]!(rand, r);
  return { n: nr, kind, level: kind <= BASIC ? 'basic' : 'advanced', figure: null, options: null, sketch: null, decimals: 0, unit: '', ...draft };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

/** Eingabe lesen: Komma oder Punkt, echtes oder getipptes Minus, Einheit erlaubt. */
export function parseNumber(input: string): number | null {
  const s = input
    .trim()
    .replace(/−/g, '-')
    .replace(/\s*(°|cm²|cm³|cm2|cm3|cm)\s*$/u, '')
    .replace(/\s/g, '')
    .replace(/,/g, '.');
  if (!/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: Task, input: string): Verdict {
  input = joinThousands(input, task.answer);
  const x = parseNumber(input);
  if (x === null) return 'invalid';
  if (task.options) return Number.isInteger(x) && x >= 1 && x <= task.options.length ? (x - 1 === task.answer ? 'ok' : 'wrong') : 'invalid';
  const tol = task.decimals === 0 ? 1e-6 : 0.51 * 10 ** -task.decimals;
  return Math.abs(x - task.answer) <= tol ? 'ok' : 'wrong';
}
