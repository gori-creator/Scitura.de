/**
 * Aufgaben der Ansicht „Üben“: je sieben Arten in zwei Stufen. Nummer und Art
 * hängen fest zusammen; jede Lösung wird aus den Zahlen der Aufgabe berechnet.
 */
import { formatNumber, joinThousands, seededRandom } from '../../../sim-core';

export interface Txt {
  de: string;
  en: string;
}

export type TaskType =
  | 'estimate'
  | 'expected'
  | 'percent'
  | 'count'
  | 'pond'
  | 'method'
  | 'ratio'
  | 'figure'
  | 'needle'
  | 'precision'
  | 'condition'
  | 'error'
  | 'combine'
  | 'ball';

export const BASIC_TYPES: readonly TaskType[] = ['estimate', 'expected', 'percent', 'count', 'pond', 'method', 'ratio'];
export const ADVANCED_TYPES: readonly TaskType[] = ['figure', 'needle', 'precision', 'condition', 'error', 'combine', 'ball'];

/** Skizze zu den Angaben; „?“ steht für das Gesuchte. */
export type Sketch =
  | { kind: 'quarter'; n: number; k: number | null; exact?: boolean; caption: Txt }
  | { kind: 'pond'; w: number; h: number; share: number; caption: Txt }
  | { kind: 'figure'; shape: 'triangle' | 'parabola' | 'circle'; side: number; caption: Txt }
  | { kind: 'needle'; l: number; d: number; share: number; caption: Txt }
  | { kind: 'widths'; from: number; to: number; caption: Txt }
  | { kind: 'clusters'; good: boolean; caption: Txt }
  | { kind: 'fullcircle'; caption: Txt }
  | { kind: 'ball'; caption: Txt };

export interface Task {
  type: TaskType;
  level: 1 | 2;
  question: Txt;
  /** Sollwert; bei Auswahlaufgaben die Nummer ab 1. */
  answer: number;
  tolerance: number;
  unit: Txt;
  options?: Txt[];
  solution: Txt[];
  hint: Txt;
  sketch: Sketch;
}

const T = (de: string, en: string): Txt => ({ de, en });
const num = (x: number, d = 2): Txt => T(formatNumber(x, 'de', { decimals: d }), formatNumber(x, 'en', { decimals: d }));
const fix = (x: number, d = 2): Txt => T(formatNumber(x, 'de', { decimals: d, fixed: true }), formatNumber(x, 'en', { decimals: d, fixed: true }));
const NONE = T('', '');

type Rnd = () => number;
const pick = <X>(r: Rnd, list: readonly X[]): X => list[Math.floor(r() * list.length)]!;
const round = (x: number, d: number) => Math.round(x * 10 ** d + 1e-9) / 10 ** d;
/** Trefferzahl nahe am Erwartungswert p·n (mit etwas Streuung). */
const near = (r: Rnd, n: number, p: number) => Math.max(1, Math.min(n - 1, Math.round(p * n + (r() - 0.5) * 2 * Math.sqrt(n * p * (1 - p)))));

function choices(r: Rnd, right: Txt, wrong: readonly Txt[]) {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { options: all, answer: all.indexOf(right) + 1, tolerance: 0, unit: NONE };
}

type Built = Omit<Task, 'type' | 'level'>;

const builders: Record<TaskType, (r: Rnd, nr: number) => Built> = {
  estimate: (r) => {
    const n = pick(r, [200, 400, 500, 1000, 2000]);
    const k = near(r, n, Math.PI / 4);
    const got = (4 * k) / n;
    return {
      question: T(`Von ${num(n).de} Zufallspunkten im Quadrat liegen ${num(k).de} im Viertelkreis. Schätze π. Runde auf zwei Nachkommastellen.`, `Of ${num(n).en} random points in the square, ${num(k).en} lie in the quarter circle. Estimate π. Round to two decimal places.`),
      answer: round(got, 2),
      tolerance: 0.006,
      unit: NONE,
      solution: [T('π ≈ 4 · Treffer : alle', 'π ≈ 4 × hits ÷ all'), T(`π ≈ 4 · ${num(k).de} : ${num(n).de}`, `π ≈ 4 × ${num(k).en} ÷ ${num(n).en}`), T(`π ≈ ${fix(got).de}`, `π ≈ ${fix(got).en}`)],
      hint: T('Der Anteil im Kreis ist ungefähr π : 4.', 'The share inside the circle is about π ÷ 4.'),
      sketch: { kind: 'quarter', n, k, caption: T(`${num(k).de} von ${num(n).de} im Kreis, π = ?`, `${num(k).en} of ${num(n).en} inside, π = ?`) },
    };
  },
  expected: (r) => {
    const n = pick(r, [200, 500, 800, 1000, 2000, 4000]);
    const got = (n * 3.14) / 4;
    return {
      question: T(`${num(n).de} Punkte fallen zufällig auf das Quadrat. Wie viele davon erwartest du im Viertelkreis? Rechne mit π ≈ 3,14 und runde auf eine ganze Zahl.`, `${num(n).en} points fall at random on the square. How many do you expect in the quarter circle? Use π ≈ 3.14 and round to a whole number.`),
      answer: round(got, 0),
      tolerance: 1,
      unit: T('Punkte', 'points'),
      solution: [T('Anteil im Kreis: π : 4', 'share inside: π ÷ 4'), T(`${num(n).de} · 3,14 : 4 = ${num(got, 1).de}`, `${num(n).en} × 3.14 ÷ 4 = ${num(got, 1).en}`), T(`also etwa ${num(round(got, 0)).de} Punkte`, `so about ${num(round(got, 0)).en} points`)],
      hint: T('Etwa 78,5 % der Punkte landen im Kreis.', 'About 78.5 % of the points land inside.'),
      sketch: { kind: 'quarter', n, k: null, caption: T(`${num(n).de} Punkte, davon ? im Kreis`, `${num(n).en} points, ? inside`) },
    };
  },
  percent: (r) => {
    const n = pick(r, [200, 250, 400, 500, 800]);
    const k = near(r, n, pick(r, [0.15, 0.3, 0.45, 0.6]));
    const got = (k / n) * 100;
    return {
      question: T(`Auf eine Wiese mit Teich fallen ${n} Zufallspunkte. ${k} liegen im Wasser. Wie groß ist der Anteil im Wasser in Prozent? Runde auf eine Nachkommastelle.`, `${n} random points fall on a meadow with a pond. ${k} are in the water. What is the share in the water in percent? Round to one decimal place.`),
      answer: round(got, 1),
      tolerance: 0.06,
      unit: T('%', '%'),
      solution: [T('Anteil = Treffer : alle', 'share = hits ÷ all'), T(`${k} : ${n} = ${num(k / n, 4).de}`, `${k} ÷ ${n} = ${num(k / n, 4).en}`), T(`also ${num(got, 1).de} %`, `so ${num(got, 1).en} %`)],
      hint: T('Teile die Treffer durch alle Punkte und rechne in Prozent um.', 'Divide the hits by all points and convert to percent.'),
      sketch: { kind: 'pond', w: 100, h: 80, share: k / n, caption: T(`${k} von ${n} im Wasser, Anteil = ?`, `${k} of ${n} in water, share = ?`) },
    };
  },
  count: (r) => {
    const n = pick(r, [20, 24, 25, 30]);
    const k = Math.round(n * pick(r, [0.7, 0.75, 0.8, 0.85]));
    const got = (4 * k) / n;
    return {
      question: T('Zähle im Bild: Wie viele Punkte sind rund (im Kreis) und wie viele sind es insgesamt? Welchen Schätzwert für π ergibt das? Runde auf zwei Nachkommastellen.', 'Count in the picture: how many points are round (in the circle) and how many are there altogether? Which estimate of π does this give? Round to two decimal places.'),
      answer: round(got, 2),
      tolerance: 0.006,
      unit: NONE,
      solution: [T(`Im Kreis: ${k}, insgesamt: ${n}`, `inside: ${k}, altogether: ${n}`), T(`π ≈ 4 · ${k} : ${n} = ${fix(got).de}`, `π ≈ 4 × ${k} ÷ ${n} = ${fix(got).en}`)],
      hint: T('Kreise liegen im Viertelkreis, Quadrate außerhalb.', 'Circles are inside the quarter circle, squares outside.'),
      sketch: { kind: 'quarter', n, k, exact: true, caption: T('Rund = im Kreis, eckig = außerhalb', 'round = inside, square = outside') },
    };
  },
  pond: (r) => {
    const [w, h] = pick(r, [[100, 80], [50, 40], [60, 50], [120, 80], [40, 30]] as const);
    const n = pick(r, [200, 400, 500, 1000]);
    const k = near(r, n, pick(r, [0.15, 0.25, 0.35]));
    const got = (k / n) * w * h;
    return {
      question: T(`Eine Wiese ist ${w} m lang und ${h} m breit. Von ${num(n).de} Zufallspunkten liegen ${k} im Teich. Wie groß ist der Teich ungefähr in m²? Runde auf eine ganze Zahl.`, `A meadow is ${w} m long and ${h} m wide. Of ${num(n).en} random points, ${k} are in the pond. About how large is the pond in m²? Round to a whole number.`),
      answer: round(got, 0),
      tolerance: 1,
      unit: T('m²', 'm²'),
      solution: [T(`Wiese: ${w} m · ${h} m = ${num(w * h).de} m²`, `meadow: ${w} m × ${h} m = ${num(w * h).en} m²`), T(`Teich ≈ ${k} : ${num(n).de} · ${num(w * h).de} m²`, `pond ≈ ${k} ÷ ${num(n).en} × ${num(w * h).en} m²`), T(`≈ ${num(got, 0).de} m²`, `≈ ${num(got, 0).en} m²`)],
      hint: T('Anteil im Teich mal Fläche der Wiese.', 'Share in the pond times the area of the meadow.'),
      sketch: { kind: 'pond', w, h, share: k / n, caption: T(`${k} von ${num(n).de} im Teich, Fläche = ?`, `${k} of ${num(n).en} in the pond, area = ?`) },
    };
  },
  method: (r) => {
    const n = pick(r, [300, 600, 1200]);
    const k = near(r, n, Math.PI / 4);
    return {
      question: T(`Von ${num(n).de} Punkten liegen ${k} im Viertelkreis. Welche Rechnung liefert einen Schätzwert für π?`, `Of ${num(n).en} points, ${k} lie in the quarter circle. Which calculation gives an estimate of π?`),
      ...choices(r, T(`4 · ${k} : ${num(n).de}`, `4 × ${k} ÷ ${num(n).en}`), [T(`${k} : ${num(n).de}`, `${k} ÷ ${num(n).en}`), T(`4 · ${num(n).de} : ${k}`, `4 × ${num(n).en} ÷ ${k}`), T(`${num(n).de} : (4 · ${k})`, `${num(n).en} ÷ (4 × ${k})`)]),
      solution: [T('Anteil k : n ≈ π : 4, also π ≈ 4 · k : n.', 'Share k ÷ n ≈ π ÷ 4, so π ≈ 4 × k ÷ n.'), T(`Richtig: 4 · ${k} : ${num(n).de}`, `Correct: 4 × ${k} ÷ ${num(n).en}`)],
      hint: T('π ist etwas mehr als 3. Welche Rechnung kommt da hin?', 'π is a bit more than 3. Which calculation gets there?'),
      sketch: { kind: 'quarter', n, k, caption: T(`${k} von ${num(n).de} im Kreis`, `${k} of ${num(n).en} inside`) },
    };
  },
  ratio: (r) => {
    const items = [
      {
        q: T('Warum multipliziert man den Anteil der Punkte im Viertelkreis mit 4?', 'Why do you multiply the share of points in the quarter circle by 4?'),
        full: false,
        right: T('Weil Viertelkreis : Quadrat = π : 4 ist', 'Because quarter circle : square = π : 4'),
        wrong: [T('Weil das Quadrat vier Ecken hat', 'Because the square has four corners'), T('Weil der Kreis 3 Viertel füllt', 'Because the circle fills 3 quarters')],
      },
      {
        q: T('Ein Kreis mit Radius 1 liegt in einem Quadrat mit Seite 2. Welcher Anteil der Fläche gehört zum Kreis?', 'A circle of radius 1 lies in a square of side 2. Which share of the area belongs to the circle?'),
        full: true,
        right: T('π : 4, also etwa 78,5 %', 'π : 4, about 78.5 %'),
        wrong: [T('Genau 3 : 4, also 75 %', 'Exactly 3 : 4, i.e. 75 %'), T('π : 2, also etwa 157 %', 'π : 2, about 157 %')],
      },
      {
        q: T('„Der Kreis füllt drei Viertel des Quadrats, also ist π = 3.“ Was stimmt?', '“The circle fills three quarters of the square, so π = 3.” What is correct?'),
        full: true,
        right: T('Er füllt etwas mehr, etwa 78,5 %', 'It fills a bit more, about 78.5 %'),
        wrong: [T('Das stimmt genau', 'That is exactly right'), T('Er füllt nur die Hälfte, also π = 2', 'It fills only half, so π = 2')],
      },
    ];
    const m = pick(r, items);
    return {
      question: m.q,
      ...choices(r, m.right, m.wrong),
      solution: [T('Kreisfläche π · r², Quadratfläche (2r)² = 4r², also Verhältnis π : 4 ≈ 0,785.', 'Circle area π × r², square area (2r)² = 4r², so the ratio is π : 4 ≈ 0.785.'), T(`Richtig: „${m.right.de}“`, `Correct: “${m.right.en}”`)],
      hint: T('Vergleiche die Fläche des Kreises mit der Fläche des Quadrats.', 'Compare the area of the circle with that of the square.'),
      sketch: m.full ? { kind: 'fullcircle', caption: T('Kreis mit r = 1 im Quadrat', 'circle with r = 1 in a square') } : { kind: 'quarter', n: 200, k: null, caption: T('Viertelkreis und Quadrat', 'quarter circle and square') },
    };
  },
  figure: (r) => {
    const shape = pick(r, ['triangle', 'parabola', 'circle'] as const);
    const side = pick(r, [4, 6, 8, 10, 20]);
    const n = pick(r, [200, 500, 1000]);
    const p = shape === 'triangle' ? 0.5 : shape === 'parabola' ? 1 / 3 : Math.PI / 4;
    const k = near(r, n, p);
    const got = (k / n) * side * side;
    return {
      question: T(`In einem Quadrat mit ${side} cm Seitenlänge liegt eine Figur. Von ${num(n).de} Zufallspunkten liegen ${k} in der Figur. Wie groß ist die Figur ungefähr in cm²? Runde auf eine Nachkommastelle.`, `A figure lies in a square with side ${side} cm. Of ${num(n).en} random points, ${k} are in the figure. About how large is the figure in cm²? Round to one decimal place.`),
      answer: round(got, 1),
      tolerance: 0.06,
      unit: T('cm²', 'cm²'),
      solution: [T(`Quadrat: ${side} · ${side} = ${num(side * side).de} cm²`, `square: ${side} × ${side} = ${num(side * side).en} cm²`), T(`A ≈ ${k} : ${num(n).de} · ${num(side * side).de} ≈ ${num(got, 1).de} cm²`, `A ≈ ${k} ÷ ${num(n).en} × ${num(side * side).en} ≈ ${num(got, 1).en} cm²`)],
      hint: T('Anteil in der Figur mal Fläche des Quadrats.', 'Share in the figure times the area of the square.'),
      sketch: { kind: 'figure', shape, side, caption: T(`${k} von ${num(n).de} in der Figur, A = ?`, `${k} of ${num(n).en} in the figure, A = ?`) },
    };
  },
  needle: (r) => {
    const d = pick(r, [4, 5, 6, 8]);
    const l = pick(r, [d, d, d / 2, d - 1].filter((x) => x > 0));
    const n = pick(r, [100, 200, 500, 1000]);
    const k = near(r, n, (2 * l) / (Math.PI * d));
    const got = (2 * l * n) / (k * d);
    return {
      question: T(`Nadeln der Länge ${num(l).de} cm fallen auf Linien im Abstand ${d} cm. Von ${num(n).de} Nadeln kreuzen ${k} eine Linie. Schätze π mit π ≈ 2 · l · n : (k · d). Runde auf zwei Nachkommastellen.`, `Needles of length ${num(l).en} cm fall on lines ${d} cm apart. Of ${num(n).en} needles, ${k} cross a line. Estimate π with π ≈ 2 × l × n ÷ (k × d). Round to two decimal places.`),
      answer: round(got, 2),
      tolerance: 0.011,
      unit: NONE,
      solution: [T(`π ≈ 2 · ${num(l).de} · ${num(n).de} : (${k} · ${d})`, `π ≈ 2 × ${num(l).en} × ${num(n).en} ÷ (${k} × ${d})`), T(`π ≈ ${fix(got).de}`, `π ≈ ${fix(got).en}`)],
      hint: T('Setze l, d, n und k in die Formel ein.', 'Put l, d, n and k into the formula.'),
      sketch: { kind: 'needle', l, d, share: k / n, caption: T(`${k} von ${num(n).de} kreuzen, π = ?`, `${k} of ${num(n).en} cross, π = ?`) },
    };
  },
  precision: (r) => {
    const n = pick(r, [100, 500, 1000, 2000]);
    const f = pick(r, [2, 3, 5, 10]);
    return {
      question: T(`Mit ${num(n).de} Punkten hat die Schätzung einen bestimmten typischen Fehler. Wie viele Punkte braucht man ungefähr, damit dieser Fehler nur noch ${f === 2 ? 'halb' : f === 3 ? 'ein Drittel' : f === 5 ? 'ein Fünftel' : 'ein Zehntel'} so groß ist?`, `With ${num(n).en} points the typical error has a certain size. About how many points do you need so that the typical error is only ${f === 2 ? 'half' : f === 3 ? 'one third' : f === 5 ? 'one fifth' : 'one tenth'} as large?`),
      answer: n * f * f,
      tolerance: 0,
      unit: T('Punkte', 'points'),
      solution: [T(`Der Fehler sinkt wie 1 : √n. Für ${f}-mal kleiner braucht man ${f} · ${f} = ${f * f}-mal so viele Punkte.`, `The error falls like 1 ÷ √n. For ${f} times smaller you need ${f} × ${f} = ${f * f} times as many points.`), T(`${num(n).de} · ${f * f} = ${num(n * f * f).de}`, `${num(n).en} × ${f * f} = ${num(n * f * f).en}`)],
      hint: T('Doppelt so genau braucht viermal so viele Punkte.', 'Twice as accurate needs four times as many points.'),
      sketch: { kind: 'widths', from: n, to: f, caption: T(`Fehler ${f}-mal kleiner, n = ?`, `error ${f} times smaller, n = ?`) },
    };
  },
  condition: (r) => {
    const items = [
      {
        q: T('Welcher Versuch liefert einen guten Schätzwert für π?', 'Which experiment gives a good estimate of π?'),
        right: T('Punkte, die überall gleich wahrscheinlich landen', 'Points that are equally likely to land anywhere'),
        wrong: [T('Punkte, die oft nah an der Mitte landen', 'Points that often land near the middle'), T('Punkte, die man selbst gleichmäßig setzt, aber nur im Kreis', 'Points you place yourself, but only inside the circle')],
      },
      {
        q: T('Beim Werfen auf die Scheibe zielt Ben immer auf die Mitte. Warum schätzt er π damit falsch?', 'Ben always aims at the centre when throwing at the board. Why does this give a wrong estimate of π?'),
        right: T('Die Punkte sind nicht gleichmäßig verteilt', 'The points are not evenly distributed'),
        wrong: [T('Er wirft zu selten', 'He throws too rarely'), T('Die Mitte zählt doppelt', 'The centre counts twice')],
      },
      {
        q: T('Regen fällt auf ein Quadrat mit Viertelkreis, aber ein Dach hält die obere Hälfte trocken. Was passiert?', 'Rain falls on a square with a quarter circle, but a roof keeps the upper half dry. What happens?'),
        right: T('Die Schätzung ist falsch, nicht jede Stelle wird getroffen', 'The estimate is wrong: not every spot can be hit'),
        wrong: [T('Nichts, der Anteil bleibt gleich', 'Nothing, the share stays the same'), T('Man braucht nur länger zu warten', 'You just have to wait longer')],
      },
    ];
    const m = pick(r, items);
    return {
      question: m.q,
      ...choices(r, m.right, m.wrong),
      solution: [T('Nur wenn jede Stelle der Fläche gleich wahrscheinlich getroffen wird, ist der Anteil gleich dem Flächenverhältnis.', 'Only if every spot of the area is equally likely to be hit does the share equal the area ratio.'), T(`Richtig: „${m.right.de}“`, `Correct: “${m.right.en}”`)],
      hint: T('Denk an „Raster oder Zufall?“.', 'Think of “Grid or chance?”.'),
      sketch: { kind: 'clusters', good: false, caption: T('Gleichmäßig oder nicht?', 'Evenly spread or not?') },
    };
  },
  error: (r, nr) => {
    const items = [
      {
        q: T('„Mit genug Punkten kommt genau π heraus.“ Was stimmt?', '“With enough points you get exactly π.” What is correct?'),
        right: T('Der Wert kommt π nur näher, bleibt aber ein Zufallswert', 'The value only gets closer to π and stays random'),
        wrong: [T('Ja, ab einer Million Punkten', 'Yes, from a million points'), T('Ja, wenn man immer neu startet', 'Yes, if you keep restarting')],
      },
      {
        q: T('„Doppelt so viele Punkte, doppelt so genau.“ Was stimmt?', '“Twice as many points, twice as accurate.” What is correct?'),
        right: T('Man braucht etwa 4-mal so viele Punkte für halben Fehler', 'You need about 4 times as many points to halve the error'),
        wrong: [T('Das stimmt genau', 'That is exactly right'), T('Man braucht 8-mal so viele Punkte', 'You need 8 times as many points')],
      },
      {
        q: T('„Wer mehr Punkte setzt, ist in jedem Einzelfall näher an π.“ Was stimmt?', '“Whoever uses more points is closer to π every single time.” What is correct?'),
        right: T('Nur im Mittel; einmal kann auch die kleine Reihe näher sein', 'Only on average; the small run can be closer once'),
        wrong: [T('Das stimmt immer', 'That is always true'), T('Die kleine Reihe ist immer näher', 'The small run is always closer')],
      },
      {
        q: T('„Zufallspunkte müssen gleichmäßig verteilt aussehen.“ Was stimmt?', '“Random points must look evenly spread.” What is correct?'),
        right: T('Zufall hat Lücken und Haufen, obwohl jede Stelle gleich wahrscheinlich ist', 'Chance has gaps and clumps although every spot is equally likely'),
        wrong: [T('Ja, sonst ist es kein Zufall', 'Yes, otherwise it is not chance'), T('Ja, wie bei einem Gitter', 'Yes, like a grid')],
      },
      {
        q: T('„Der Kreis füllt drei Viertel des Quadrats, also ist π = 3.“ Was stimmt?', '“The circle fills three quarters of the square, so π = 3.” What is correct?'),
        right: T('Er füllt π : 4 ≈ 78,5 %, etwas mehr als drei Viertel', 'It fills π : 4 ≈ 78.5 %, a bit more than three quarters'),
        wrong: [T('Das stimmt genau', 'That is exactly right'), T('Er füllt nur 50 %', 'It fills only 50 %')],
      },
    ];
    // Der Reihe nach, damit alle fünf Aussagen vorkommen
    const m = items[Math.floor((nr - 1) / 7) % items.length]!;
    return {
      question: m.q,
      ...choices(r, m.right, m.wrong),
      solution: [T(`Richtig: „${m.right.de}“`, `Correct: “${m.right.en}”`)],
      hint: T('Denk daran, dass der Zufall immer schwankt.', 'Remember that chance always fluctuates.'),
      sketch: { kind: 'clusters', good: true, caption: T('Zufallspunkte', 'random points') },
    };
  },
  combine: (r) => {
    const m = pick(r, [4, 5, 10, 20, 25]);
    const n = pick(r, [100, 200, 500]);
    const k = near(r, m * n, Math.PI / 4);
    const got = (4 * k) / (m * n);
    return {
      question: T(`${m} Gruppen setzen je ${n} Punkte. Zusammen liegen ${num(k).de} Punkte im Viertelkreis. Welchen Schätzwert für π ergibt das? Runde auf zwei Nachkommastellen.`, `${m} groups place ${n} points each. Altogether ${num(k).en} points lie in the quarter circle. Which estimate of π does this give? Round to two decimal places.`),
      answer: round(got, 2),
      tolerance: 0.006,
      unit: NONE,
      solution: [T(`Alle Punkte: ${m} · ${n} = ${num(m * n).de}`, `all points: ${m} × ${n} = ${num(m * n).en}`), T(`π ≈ 4 · ${num(k).de} : ${num(m * n).de} ≈ ${fix(got).de}`, `π ≈ 4 × ${num(k).en} ÷ ${num(m * n).en} ≈ ${fix(got).en}`)],
      hint: T('Zuerst alle Punkte der Gruppen zusammenzählen.', 'First add up all points of the groups.'),
      sketch: { kind: 'quarter', n: m * n, k, caption: T(`${m} Gruppen: ${num(k).de} im Kreis`, `${m} groups: ${num(k).en} inside`) },
    };
  },
  ball: (r) => {
    const n = pick(r, [300, 600, 1200, 3000]);
    const k = near(r, n, Math.PI / 6);
    const got = (6 * k) / n;
    return {
      question: T(`Von ${num(n).de} Zufallspunkten im Würfel liegen ${num(k).de} in der Kugel. Die Kugel füllt π : 6 des Würfels. Schätze π. Runde auf zwei Nachkommastellen.`, `Of ${num(n).en} random points in the cube, ${num(k).en} lie in the ball. The ball fills π ÷ 6 of the cube. Estimate π. Round to two decimal places.`),
      answer: round(got, 2),
      tolerance: 0.006,
      unit: NONE,
      solution: [T(`π ≈ 6 · ${num(k).de} : ${num(n).de}`, `π ≈ 6 × ${num(k).en} ÷ ${num(n).en}`), T(`π ≈ ${fix(got).de}`, `π ≈ ${fix(got).en}`)],
      hint: T('Anteil k : n ≈ π : 6.', 'Share k ÷ n ≈ π ÷ 6.'),
      sketch: { kind: 'ball', caption: T(`${num(k).de} von ${num(n).de} in der Kugel`, `${num(k).en} of ${num(n).en} in the ball`) },
    };
  },
};

/** Aufgabe Nr. q der Stufe 1 oder 2. */
export function makeTask(q: number, level: 1 | 2): Task {
  const nr = Math.max(1, Math.min(999, Math.round(q) || 1));
  const list = level === 1 ? BASIC_TYPES : ADVANCED_TYPES;
  const type = list[(nr - 1) % list.length]!;
  const r = seededRandom(nr * 92821 + level * 17);
  r();
  return { type, level, ...builders[type](r, nr) };
}

export interface Verdict {
  ok: boolean;
  got: number | null;
}

export function parseNumber(text: string): number | null {
  const m = text.replace(/\s/g, '').match(/[-−]?\d+(?:[.,]\d+)?/);
  return m ? Number(m[0].replace('−', '-').replace(',', '.')) : null;
}

export function checkTask(task: Task, raw: string): Verdict {
  const got = parseNumber(joinThousands(raw, task.answer));
  if (got === null) return { ok: false, got: null };
  return { ok: Math.abs(got - task.answer) <= task.tolerance + 1e-9, got };
}
