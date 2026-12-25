/**
 * Aufgaben der Ansicht „Üben“: 12 Arten in zwei Niveaus. Aufgabennummer und
 * Art hängen fest zusammen (Nr. 1 → Art 1, Nr. 13 wieder Art 1 mit anderen
 * Zahlen). Jede Lösung wird aus denselben Werten berechnet, die in der Aufgabe
 * stehen; die Skizze zeigt nur diese Werte.
 */
import { seededRandom } from '../../../sim-core';
import { FIB_SIDES, puzzle, tangram } from './model';
import type { ImageKey } from './tiles';

export interface Txt {
  de: string;
  en: string;
}
export type Level = 'basic' | 'adv';
export type Verdict = 'ok' | 'no' | 'invalid';

/** Was die Skizze zeigt; Beschriftungen sind genau die Werte der Aufgabe. */
export type Sketch =
  | { kind: 'bars'; a: number; b: number; labelA: string; labelB: string }
  | { kind: 'lines'; left: number; right: number; labelLeft: string; labelRight: string }
  | { kind: 'square'; side: string; mark: number }
  | { kind: 'rect'; wide: number; high: number; w: string; h: string }
  | { kind: 'slope'; b: number; h: number; labelB: string; labelH: string }
  | { kind: 'cubes'; steps: number }
  | { kind: 'picture'; image: ImageKey };

export interface Task {
  /** Art 0 … 11 */
  type: number;
  level: Level;
  question: Txt;
  /** Zahlenfeld: Sollwert in der angezeigten Einheit, erlaubte Abweichung */
  answer: number;
  tolerance: number;
  /** Nachkommastellen der gesuchten Zahl */
  places: number;
  /** Einheit hinter dem Eingabefeld */
  unit: Txt;
  /** Antippbare Antworten (dann ist `answer` die Nummer ab 1) */
  options?: Txt[];
  solution: Txt;
  tiles: [ImageKey, ImageKey];
  sketch: Sketch;
}

export const MAX_TASK = 999;
export const TASK_TYPES = 12;
/** Arten im Grundniveau (die übrigen sind erhöht). */
export const BASIC_TYPES: readonly number[] = [0, 1, 2, 3, 4, 5];

const T = (de: string, en: string): Txt => ({ de, en });

export const num = (x: number, d: number, lang: 'de' | 'en'): string => {
  let s = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d);
  if (lang === 'de') s = s.replace('.', ',');
  return s.replace('-', '−');
};
const both = (x: number, d: number): [string, string] => [num(x, d, 'de'), num(x, d, 'en')];
/** „=“ nur, wenn der gerundete Wert genau ist, sonst „≈“. */
export const eq = (x: number, d: number): '=' | '≈' => (Math.abs(Math.round(x * 10 ** d) / 10 ** d - x) < 1e-9 ? '=' : '≈');

type Rnd = () => number;
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
const int = (r: Rnd, lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
const round = (x: number, d: number): number => Math.round(x * 10 ** d) / 10 ** d;

const numeric = (value: number, places: number, unit: Txt) => ({ answer: round(value, places), places, tolerance: places === 0 ? 0 : 1.01 * 10 ** -places, unit });
const MM = T('mm', 'mm');
const PCT = T('%', '%');

/** Antworten mischen; die richtige steht danach an Stelle `answer` (ab 1). */
function choice(r: Rnd, right: Txt, wrong: readonly Txt[]) {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { options: all, answer: all.indexOf(right) + 1, tolerance: 0, places: 0, unit: T('', '') };
}

export function cap(s: string): string {
  return s[0]!.toUpperCase() + s.slice(1);
}

/* ---------------- die zwölf Arten ---------------- */

type Builder = (r: Rnd) => Omit<Task, 'type' | 'level'>;

/** 1: Unterschied zweier gemessener Längen. */
const difference: Builder = (r) => {
  const a = int(r, 40, 95);
  const d = int(r, 1, 18);
  const longer = r() < 0.5;
  const b = longer ? a + d : a - d;
  return {
    question: T(`Du misst bei einer Pfeilfigur: Strecke A ist ${a} mm lang, Strecke B ist ${b} mm lang. Um wie viele Millimeter unterscheiden sie sich?`, `You measure an arrow figure: segment A is ${a} mm long, segment B is ${b} mm long. By how many millimetres do they differ?`),
    ...numeric(d, 0, MM),
    solution: T(`${Math.max(a, b)} mm − ${Math.min(a, b)} mm = ${d} mm. ${longer ? 'B' : 'A'} ist länger.`, `${Math.max(a, b)} mm − ${Math.min(a, b)} mm = ${d} mm. ${longer ? 'B' : 'A'} is longer.`),
    tiles: ['lineal', 'bleistift'],
    sketch: { kind: 'bars', a, b, labelA: `A = ${a} mm`, labelB: `B = ${b} mm` },
  };
};

/** 2: Prozentuale Abweichung der eigenen Einstellung. */
const percentOff: Builder = (r) => {
  const a = pick(r, [40, 50, 60, 80, 100, 120]);
  const p = pick(r, [5, 10, 15, 20, 25, 30]);
  const over = r() < 0.6;
  const d = (a * p) / 100;
  const b = over ? a + d : a - d;
  const [bs, be] = both(b, b % 1 ? 1 : 0);
  return {
    question: T(`Strecke A ist ${a} mm lang. Du hast B so eingestellt, dass sie für dich gleich lang aussieht; nachgemessen ist B ${bs} mm lang. Um wie viel Prozent von A liegst du daneben? Gib nur den Betrag an.`, `Segment A is ${a} mm long. You set B so that it looks equally long; measured, B is ${be} mm long. By what percentage of A are you off? Give the size only.`),
    ...numeric(p, 0, PCT),
    solution: T(`Unterschied ${num(d, d % 1 ? 1 : 0, 'de')} mm; ${num(d, d % 1 ? 1 : 0, 'de')} : ${a} = ${num(p / 100, 2, 'de')} = ${p} %.`, `Difference ${num(d, d % 1 ? 1 : 0, 'en')} mm; ${num(d, d % 1 ? 1 : 0, 'en')} : ${a} = ${num(p / 100, 2, 'en')} = ${p} %.`),
    tiles: ['lineal', 'karopapier'],
    sketch: { kind: 'bars', a, b, labelA: `A = ${a} mm`, labelB: `B = ${bs} mm` },
  };
};

/** 3: Längen in verschiedenen Einheiten vergleichen. */
const units: Builder = (r) => {
  const a = int(r, 3, 12);
  const same = r() < 0.34;
  const bMm = same ? a * 10 : a * 10 + pick(r, [-6, -4, -2, 2, 4, 6]);
  const right = same ? T('Beide sind gleich lang', 'Both are equally long') : bMm > a * 10 ? T('B ist länger', 'B is longer') : T('A ist länger', 'A is longer');
  const all = [T('A ist länger', 'A is longer'), T('B ist länger', 'B is longer'), T('Beide sind gleich lang', 'Both are equally long')];
  return {
    question: T(`Zwei Strecken sehen verschieden lang aus. Nachgemessen: A = ${a} cm, B = ${bMm} mm. Was stimmt?`, `Two segments look different. Measured: A = ${a} cm, B = ${bMm} mm. What is true?`),
    ...choice(r, right, all.filter((o) => o.de !== right.de)),
    solution: T(`${a} cm = ${a * 10} mm, verglichen mit ${bMm} mm: ${right.de}.`, `${a} cm = ${a * 10} mm, compared with ${bMm} mm: ${right.en}.`),
    tiles: ['lineal', 'papier'],
    sketch: { kind: 'bars', a: a * 10, b: bMm, labelA: `A = ${a} cm`, labelB: `B = ${bMm} mm` },
  };
};

/** 4: Abstand an zwei Stellen → parallel oder nicht. */
const parallel: Builder = (r) => {
  const left = int(r, 14, 30);
  const kind = pick(r, ['same', 'open', 'close'] as const);
  const right = kind === 'same' ? left : kind === 'open' ? left + int(r, 2, 8) : left - int(r, 2, 8);
  const texts = [T('Sie sind parallel', 'They are parallel'), T('Sie laufen nach rechts auseinander', 'They diverge towards the right'), T('Sie laufen nach rechts zusammen', 'They converge towards the right')];
  const idx = kind === 'same' ? 0 : kind === 'open' ? 1 : 2;
  return {
    question: T(`Zwei gerade Linien werden senkrecht vermessen: links ${left} mm Abstand, rechts ${right} mm. Was gilt?`, `Two straight lines are measured at right angles: ${left} mm apart on the left, ${right} mm on the right. What holds?`),
    ...choice(r, texts[idx]!, texts.filter((_, i) => i !== idx)),
    solution: T(`${left} mm links, ${right} mm rechts: ${texts[idx]!.de}.`, `${left} mm left, ${right} mm right: ${texts[idx]!.en}.`),
    tiles: ['geodreieck', 'lineal'],
    sketch: { kind: 'lines', left, right, labelLeft: `${left} mm`, labelRight: `${right} mm` },
  };
};

const PIECES = ['großes Dreieck', 'mittleres Dreieck', 'kleines Dreieck', 'Quadrat', 'Parallelogramm'];
const PIECE_INDEX = [0, 2, 3, 4, 6];
const PIECES_EN = ['large triangle', 'medium triangle', 'small triangle', 'square', 'parallelogram'];

/** 5: Fläche eines Tangram-Teils. */
const pieceArea: Builder = (r) => {
  const k = int(r, 0, 4);
  const side = pick(r, [8, 12, 16]);
  const piece = tangram('quadrat')[PIECE_INDEX[k]!]!;
  const area = (side * side) / piece.part;
  return {
    question: T(`Ein Tangram liegt als Quadrat mit ${side} cm Seitenlänge. Welchen Flächeninhalt hat das Teil „${PIECES[k]}“?`, `A tangram forms a square of side ${side} cm. What is the area of the piece “${PIECES_EN[k]}”?`),
    ...numeric(area, 0, T('cm²', 'cm²')),
    solution: T(`Das Quadrat hat ${side * side} cm². Das Teil ist 1/${piece.part} davon: ${side * side} cm² : ${piece.part} = ${area} cm².`, `The square has ${side * side} cm². The piece is 1/${piece.part} of it: ${side * side} cm² : ${piece.part} = ${area} cm².`),
    tiles: ['tangram', 'schere'],
    sketch: { kind: 'square', side: `${side} cm`, mark: PIECE_INDEX[k]! },
  };
};

/** 6: Fläche einer umgelegten Figur. */
const keepArea: Builder = (r) => {
  const side = int(r, 3, 14) * 2;
  const shape = pick(r, [T('einem großen Dreieck', 'a large triangle'), T('einem Parallelogramm', 'a parallelogram'), T('einer anderen Figur', 'another shape')]);
  return {
    question: T(`Alle sieben Teile eines Tangram-Quadrats (Seite ${side} cm) werden zu ${shape.de} umgelegt. Wie groß ist der Flächeninhalt der neuen Figur?`, `All seven pieces of a tangram square (side ${side} cm) are rearranged into ${shape.en}. What is the area of the new shape?`),
    ...numeric(side * side, 0, T('cm²', 'cm²')),
    solution: T(`Umlegen ändert die Fläche nicht: ${side} cm · ${side} cm = ${side * side} cm².`, `Rearranging does not change the area: ${side} cm · ${side} cm = ${side * side} cm².`),
    tiles: ['tangram', 'papier'],
    sketch: { kind: 'square', side: `${side} cm`, mark: -1 },
  };
};

/** 7: Flächenunterschied beim verschwundenen Quadrat. */
const vanishing: Builder = (r) => {
  const s = pick(r, FIB_SIDES);
  const p = puzzle(s);
  const d = Math.abs(p.extra);
  return {
    question: T(`Ein Quadrat ${p.s} × ${p.s} wird zerschnitten und als Rechteck ${p.width} × ${p.height} gelegt. Wie viele Kästchen beträgt der Flächenunterschied? Gib nur den Betrag an.`, `A ${p.s} × ${p.s} square is cut and placed as a ${p.width} × ${p.height} rectangle. How many unit squares is the difference in area? Give the size only.`),
    ...numeric(d, 0, T('Kästchen', 'unit squares')),
    solution: T(`${p.s} · ${p.s} = ${p.squareArea}, ${p.width} · ${p.height} = ${p.rectArea}. Unterschied ${d} Kästchen (${p.extra > 0 ? 'ein Spalt' : 'eine Überlappung'}).`, `${p.s} · ${p.s} = ${p.squareArea}, ${p.width} · ${p.height} = ${p.rectArea}. Difference ${d} unit square (${p.extra > 0 ? 'a gap' : 'an overlap'}).`),
    tiles: ['karopapier', 'schere'],
    sketch: { kind: 'rect', wide: p.width, high: p.height, w: `${p.width}`, h: `${p.height}` },
  };
};

/** 8: Steigung als Dezimalzahl. */
const slope: Builder = (r) => {
  const b = pick(r, [5, 7, 8, 9, 11, 12, 13]);
  const h = int(r, 2, b - 2);
  const m = h / b;
  const [s, se] = both(m, 3);
  return {
    question: T(`Eine schräge Seite steigt um ${h} Kästchen, während sie ${b} Kästchen nach rechts läuft. Wie groß ist die Steigung? Runde auf drei Nachkommastellen.`, `A slanted side rises by ${h} units while running ${b} units to the right. What is its slope? Round to three decimal places.`),
    ...numeric(m, 3, T('', '')),
    solution: T(`Steigung = Höhe : Breite = ${h} : ${b} ${eq(m, 3)} ${s}.`, `slope = rise : run = ${h} : ${b} ${eq(m, 3)} ${se}.`),
    tiles: ['karopapier', 'bleistift'],
    sketch: { kind: 'slope', b, h, labelB: `${b}`, labelH: `${h}` },
  };
};

/** 9: Zwei Steigungen vergleichen: Spalt, Überlappung oder gerade Linie. */
const compareSlopes: Builder = (r) => {
  const kind = pick(r, ['gap', 'over', 'straight'] as const);
  const [b1, h1] = pick(r, [[8, 3], [5, 2], [13, 5], [7, 3]] as const);
  const k = int(r, 2, 3);
  const [b2, h2] = kind === 'straight' ? [b1 * k, h1 * k] : kind === 'gap' ? [b1 * 2 - 1, h1 * 2] : [b1 * 2 + 1, h1 * 2];
  const m1 = h1 / b1;
  const m2 = h2 / b2;
  const texts = [T('Nein, die zweite Strecke ist steiler: ein Knick', 'No, the second segment is steeper: a kink'), T('Nein, die zweite Strecke ist flacher: ein Knick', 'No, the second segment is flatter: a kink'), T('Ja, beide haben dieselbe Steigung', 'Yes, both have the same slope')];
  const idx = Math.abs(m2 - m1) < 1e-9 ? 2 : m2 > m1 ? 0 : 1;
  const [a, ae] = both(m1, 3);
  const [c, ce] = both(m2, 3);
  return {
    question: T(`Zuerst steigt eine Linie ${h1} auf ${b1} Kästchen, danach ${h2} auf ${b2}. Liegen beide Stücke auf einer Geraden?`, `First a line rises ${h1} over ${b1} units, then ${h2} over ${b2}. Do both pieces lie on one straight line?`),
    ...choice(r, texts[idx]!, texts.filter((_, i) => i !== idx)),
    solution: T(`${h1} : ${b1} ${eq(m1, 3)} ${a}, ${h2} : ${b2} ${eq(m2, 3)} ${c}. ${texts[idx]!.de}.`, `${h1} : ${b1} ${eq(m1, 3)} ${ae}, ${h2} : ${b2} ${eq(m2, 3)} ${ce}. ${texts[idx]!.en}.`),
    tiles: ['lineal', 'karopapier'],
    sketch: { kind: 'slope', b: b1, h: h1, labelB: `${b1}`, labelH: `${h1}` },
  };
};

/** 10: Vom Prozentwert der Täuschung zur geschätzten Länge. */
const perceived: Builder = (r) => {
  const a = int(r, 30, 120);
  const p = pick(r, [5, 10, 15, 20, 25]);
  const longer = r() < 0.5;
  const x = a * (1 + ((longer ? 1 : -1) * p) / 100);
  const [s, se] = both(x, 1);
  return {
    question: T(`Eine Strecke ist wirklich ${a} mm lang. Jemand schätzt sie um ${p} % ${longer ? 'zu lang' : 'zu kurz'}. Welche Länge hat er angegeben? Runde auf eine Nachkommastelle.`, `A segment is really ${a} mm long. Someone estimates it ${p} % too ${longer ? 'long' : 'short'}. What length did they give? Round to one decimal place.`),
    ...numeric(x, 1, MM),
    solution: T(`${p} % von ${a} mm sind ${num((a * p) / 100, 2, 'de')} mm; ${a} mm ${longer ? '+' : '−'} ${num((a * p) / 100, 2, 'de')} mm ${eq(x, 1)} ${s} mm.`, `${p} % of ${a} mm is ${num((a * p) / 100, 2, 'en')} mm; ${a} mm ${longer ? '+' : '−'} ${num((a * p) / 100, 2, 'en')} mm ${eq(x, 1)} ${se} mm.`),
    tiles: ['lineal', 'bleistift'],
    sketch: { kind: 'bars', a, b: a, labelA: `${a} mm`, labelB: '?' },
  };
};

/** 11: Abstand im Raum beim Würfelkörper. */
const spaceGap: Builder = (r) => {
  const n = int(r, 3, 9);
  const x = n * Math.sqrt(3);
  const [s, se] = both(x, 2);
  return {
    question: T(`Beim Würfelkörper liegen die Mitten der beiden Endwürfel in der Ecke (0|0|0) und bei (${n}|${n}|${n}). Wie weit sind sie im Raum voneinander entfernt (in Kantenlängen)? Runde auf zwei Nachkommastellen.`, `In the body of cubes the centres of the two end cubes are at (0|0|0) and (${n}|${n}|${n}). How far apart are they in space (in edge lengths)? Round to two decimal places.`),
    ...numeric(x, 2, T('', '')),
    solution: T(`Pythagoras zweimal: d² = ${n}² + ${n}² + ${n}² = 3 · ${n}², also d = ${n} · √3 ≈ ${s}. Im Bild aus der Sonderrichtung ist der Abstand 0.`, `Pythagoras twice: d² = ${n}² + ${n}² + ${n}² = 3 · ${n}², so d = ${n} · √3 ≈ ${se}. In the picture from the special direction it is 0.`),
    tiles: ['holz', 'wuerfel'],
    sketch: { kind: 'cubes', steps: n },
  };
};

export const MYTHS: readonly { q: Txt; right: Txt; wrong: readonly Txt[]; why: Txt; image: ImageKey }[] = [
  {
    q: T('Zwei Linien sehen schief aus. Was beweist am sichersten, ob sie parallel sind?', 'Two lines look slanted. What most reliably shows whether they are parallel?'),
    right: T('Den Abstand an zwei Stellen messen', 'Measure the gap at two places'),
    wrong: [T('Länger hinschauen', 'Look longer'), T('Die Mehrheit fragen', 'Ask the majority')],
    why: T('Parallele Geraden haben überall denselben Abstand.', 'Parallel lines have the same gap everywhere.'),
    image: 'geodreieck',
  },
  {
    q: T('Kann man die Teufelsgabel aus Holz bauen?', 'Can the devil’s fork be built from wood?'),
    right: T('Nein, die Zahl der Zinken passt nicht zusammen', 'No, the number of prongs does not match'),
    wrong: [T('Ja, mit dünnem Holz', 'Yes, with thin wood'), T('Ja, wenn man sie schief sägt', 'Yes, if sawn at a slant')],
    why: T('Links enden drei Zinken, rechts zwei; die Linien wechseln vom Rand zur Mitte.', 'Three prongs end on the left, two on the right; lines turn from edge into middle.'),
    image: 'bleistift',
  },
  {
    q: T('Beim Penrose-Dreieck sieht jede Ecke richtig aus. Warum geht das Ganze nicht?', 'Every corner of the Penrose triangle looks fine. Why does the whole not work?'),
    right: T('Die Ecken passen nicht zu einem Körper zusammen', 'The corners do not fit together into one body'),
    wrong: [T('Eine Ecke ist falsch gezeichnet', 'One corner is drawn wrongly'), T('Die Winkel sind zu spitz für Holz', 'The angles are too sharp for wood')],
    why: T('Nur aus einer Blickrichtung fallen die Enden aufeinander.', 'Only from one direction do the ends coincide.'),
    image: 'holz',
  },
  {
    q: T('64 Kästchen werden als 5 × 13 gelegt. Woher kommt das 65. Kästchen?', '64 squares are placed as 5 × 13. Where does the 65th come from?'),
    right: T('Aus einem schmalen Spalt in der Mitte', 'From a thin gap in the middle'),
    wrong: [T('Ein Kästchen wird beim Schneiden größer', 'One square gets bigger when cut'), T('Es entsteht wirklich neue Fläche', 'Real new area appears')],
    why: T('Die Steigungen 3/8 und 2/5 sind verschieden, die Diagonale ist geknickt.', 'The slopes 3/8 and 2/5 differ, so the diagonal is bent.'),
    image: 'karopapier',
  },
  {
    q: T('Du legst aus allen Tangram-Teilen eine neue Figur. Was bleibt gleich?', 'You make a new shape from all tangram pieces. What stays the same?'),
    right: T('Der Flächeninhalt', 'The area'),
    wrong: [T('Der Umfang', 'The perimeter'), T('Die Zahl der Ecken', 'The number of corners')],
    why: T('Die Teile überdecken sich nicht, also addieren sich ihre Flächen.', 'The pieces do not overlap, so their areas add up.'),
    image: 'tangram',
  },
  {
    q: T('Was sagt ein Necker-Würfel über den wirklichen Würfel?', 'What does a Necker cube say about the real cube?'),
    right: T('Die Zeichnung lässt offen, welche Fläche vorn liegt', 'The drawing leaves open which face is in front'),
    wrong: [T('Die große Fläche ist immer vorn', 'The large face is always in front'), T('Er ist ein Körper mit 7 Ecken', 'It is a solid with 7 corners')],
    why: T('Aus 12 Strecken in der Ebene folgt die Tiefe nicht.', 'Twelve segments in the plane do not fix the depth.'),
    image: 'wuerfel',
  },
  {
    q: T('Zwei Tischplatten sehen verschieden aus. Wie prüfst du, ob sie gleich sind?', 'Two table tops look different. How do you check whether they are the same?'),
    right: T('Eine abschneiden oder nachzeichnen und auf die andere legen', 'Trace one and lay it onto the other'),
    wrong: [T('Aus einer anderen Ecke ansehen', 'Look from another corner'), T('Nur die längste Seite ansehen', 'Look at the longest side only')],
    why: T('Deckungsgleiche Figuren lassen sich genau aufeinanderlegen.', 'Congruent shapes can be placed exactly on each other.'),
    image: 'tische',
  },
];

const myths: Builder = (r) => {
  const m = pick(r, MYTHS);
  return {
    question: m.q,
    ...choice(r, m.right, m.wrong),
    solution: T(`${m.right.de}. ${m.why.de}`, `${m.right.en}. ${m.why.en}`),
    tiles: [m.image, 'papier'],
    sketch: { kind: 'picture', image: m.image },
  };
};

const BUILDERS: readonly Builder[] = [difference, percentOff, units, parallel, pieceArea, keepArea, vanishing, slope, compareSlopes, perceived, spaceGap, myths];

export function makeTask(n: number): Task {
  const nr = Math.max(1, Math.min(MAX_TASK, Math.round(n) || 1));
  const type = (nr - 1) % TASK_TYPES;
  const r = seededRandom(nr * 104729 + 31);
  r();
  return { type, level: BASIC_TYPES.includes(type) ? 'basic' : 'adv', ...BUILDERS[type]!(r) };
}

/** Eingabe mit Komma oder Punkt, auch mit „%“, Einheit und Minuszeichen. */
export function parseAnswer(s: string): number | null {
  const t = s.replace(/%|cm²|cm|mm|Kästchen|unit squares/g, '').replace(/−/g, '-').replace(',', '.').trim();
  if (!/^-?(\d+(\.\d*)?|\.\d+)$/.test(t)) return null;
  return Number(t);
}

export function checkTask(task: Task, input: string): Verdict {
  const x = parseAnswer(input);
  if (x === null) return 'invalid';
  if (task.options) return x === task.answer ? 'ok' : 'no';
  return Math.abs(x - task.answer) <= task.tolerance + 1e-9 ? 'ok' : 'no';
}

