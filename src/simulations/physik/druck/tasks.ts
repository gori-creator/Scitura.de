/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { joinThousands } from '../../../sim-core';
import { barometerHeight, BLOOD_RHO, bloodPressureAt, G, hemisphereForce, MMHG, strawHeight } from './physics';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;
export const MAX_TASK = 999;

export type Loc = { de: string; en: string };
export type TaskKind = 'pFA' | 'depth' | 'hyd' | 'unit' | 'Fpa' | 'depthInv' | 'paradox' | 'hydwork' | 'hemi' | 'straw' | 'compare' | 'blood';

/** Reihenfolge, in der die Arten mit der Aufgabennummer wechseln. */
export const KINDS: readonly TaskKind[] = ['pFA', 'depth', 'hyd', 'unit', 'Fpa', 'depthInv', 'paradox', 'hydwork', 'hemi', 'straw', 'compare', 'blood'];

export const LEVELS: Record<TaskKind, 'basic' | 'advanced'> = {
  pFA: 'basic',
  unit: 'basic',
  depth: 'basic',
  Fpa: 'basic',
  compare: 'basic',
  paradox: 'basic',
  hyd: 'advanced',
  hydwork: 'advanced',
  depthInv: 'advanced',
  hemi: 'advanced',
  straw: 'advanced',
  blood: 'advanced',
};

/** Angaben für die Skizze; enthält nie die gesuchte Größe. */
export type Sketch =
  | { type: 'block'; blocks: { name: string; F: string; A: string }[] }
  | { type: 'piston'; p: string; A: string }
  | { type: 'press'; left: string[]; right: string[] }
  | { type: 'water'; depth: string; note: Loc }
  | { type: 'vessels'; heights: number[]; labels: string[] }
  | { type: 'gauge'; value: string; ask: string }
  | { type: 'hemi'; r: string }
  | { type: 'straw'; dp: string }
  | { type: 'column'; heart: string; dh: string };

export interface PressureTask {
  kind: TaskKind;
  level: 'basic' | 'advanced';
  text: Loc;
  /** bei Auswahlaufgaben die Nummer ab 1, sonst die gesuchte Zahl */
  answer: number;
  /** zulässige relative Abweichung (0 = genau) */
  tol: number;
  choices: Loc[] | null;
  unit: string;
  solution: Loc;
  /** Passende Fotos, die die Lösung nicht verraten. */
  photos: ImageKey[];
  sketch: Sketch;
}

type Body = Omit<PressureTask, 'kind' | 'level'>;
type Rand = () => number;

function rng(seed: number): Rand {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T>(xs: readonly T[], r: Rand): T => xs[Math.floor(r() * xs.length)]!;
const round = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d;
const de = (x: number, d = 2) => round(x, d).toString().replace('.', ',');
const en = (x: number, d = 2) => round(x, d).toString();
/** Geschütztes Leerzeichen zwischen Zahl und Einheit. */
const NB = '\u00a0';
const t = (d: string, e: string): Loc => ({ de: d, en: e });
/** Zweisprachiger Text aus einer Funktion; `n` formatiert in der jeweiligen Sprache. */
const both = (f: (lang: 'de' | 'en', n: (x: number, d?: number) => string) => string): Loc => ({ de: f('de', de), en: f('en', en) });

function num(text: Loc, answer: number, unit: string, solution: Loc, photos: ImageKey[], sketch: Sketch, tol = 0.02): Body {
  return { text, answer, tol, choices: null, unit, solution, photos, sketch };
}

function choice(q: Loc, right: Loc, wrong: Loc[], why: Loc, photos: ImageKey[], sketch: Sketch, r: Rand): Body {
  const choices = [right, ...wrong];
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [choices[i], choices[j]] = [choices[j]!, choices[i]!];
  }
  return { text: q, answer: choices.indexOf(right) + 1, tol: 0, choices, unit: '', solution: why, photos, sketch };
}

/* ---------------- Grundniveau ---------------- */

function pFA(r: Rand): Body {
  const F = pick([600, 700, 800, 900], r);
  const A = pick([0.02, 0.03, 0.04, 0.2, 0.3], r);
  const p = F / A;
  return num(
    both((l, n) =>
      l === 'de'
        ? `Eine Person (Gewichtskraft ${n(F)}${NB}N) steht auf einer Fläche von ${n(A)}${NB}m². Wie groß ist der Druck in Pa?`
        : `A person (weight ${n(F)}${NB}N) stands on an area of ${n(A)}${NB}m². What is the pressure in Pa?`,
    ),
    p,
    'Pa',
    both((l, n) => (l === 'de' ? `p = F : A = ${n(F)}${NB}N : ${n(A)}${NB}m² ≈ ${n(p, 0)}${NB}Pa` : `p = F / A = ${n(F)}${NB}N / ${n(A)}${NB}m² ≈ ${n(p, 0)}${NB}Pa`)),
    A > 0.1 ? ['ski', 'snowshoe'] : ['trainer', 'heel'],
    { type: 'block', blocks: [{ name: '', F: `F = ${F}${NB}N`, A: `A = ${de(A)}${NB}m²` }] },
  );
}

function fpa(r: Rand): Body {
  const p = pick([2, 2.5, 3, 6, 8], r);
  const A = pick([0.01, 0.02, 0.05], r);
  const F = p * 1e5 * A;
  return num(
    both((l, n) =>
      l === 'de'
        ? `In einem Zylinder herrscht ein Überdruck von ${n(p)}${NB}bar (gegenüber der Luft außen). Welche Kraft (in N) wirkt auf einen Kolben mit ${n(A)}${NB}m²? (1${NB}bar = 100\u202f000${NB}Pa)`
        : `A cylinder has a gauge pressure of ${n(p)}${NB}bar (above the outside air). What force (in N) acts on a piston of ${n(A)}${NB}m²? (1${NB}bar = 100\u202f000${NB}Pa)`,
    ),
    F,
    'N',
    both((l, n) => `F = p · A = ${n(p * 1e5, 0)}${NB}Pa · ${n(A)}${NB}m² = ${n(F, 0)}${NB}N`),
    ['airpump', 'pump', 'gauge'],
    { type: 'piston', p: `p = ${de(p)}${NB}bar`, A: `A = ${de(A)}${NB}m²` },
  );
}

function unit(r: Rand): Body {
  const v = pick([1013, 950, 1020, 870, 300], r);
  return num(
    both((l, n) => (l === 'de' ? `Rechne ${n(v)}${NB}hPa in bar um.` : `Convert ${n(v)}${NB}hPa to bar.`)),
    v / 1000,
    'bar',
    both((l, n) =>
      l === 'de'
        ? `1${NB}hPa = 100${NB}Pa und 1${NB}bar = 100\u202f000${NB}Pa = 1000${NB}hPa, also ${n(v)}${NB}hPa = ${n(v / 1000, 3)}${NB}bar`
        : `1${NB}hPa = 100${NB}Pa and 1${NB}bar = 100\u202f000${NB}Pa = 1000${NB}hPa, so ${n(v)}${NB}hPa = ${n(v / 1000, 3)}${NB}bar`,
    ),
    ['aneroid', 'gauge'],
    { type: 'gauge', value: `${v}${NB}hPa`, ask: `?${NB}bar` },
    0.005,
  );
}

function depth(r: Rand, g: number): Body {
  const h = pick([5, 10, 15, 20, 30], r);
  const p = (1000 * g * h) / 1e5;
  return num(
    both((l, n) =>
      l === 'de'
        ? `Wie groß ist der Schweredruck des Wassers in ${n(h)}${NB}m Tiefe, in bar? (ρ = 1000${NB}kg/m³, g = 9,81${NB}m/s², ohne Luftdruck)`
        : `What is the water pressure at a depth of ${n(h)}${NB}m, in bar? (ρ = 1000${NB}kg/m³, g = 9.81${NB}m/s², without air pressure)`,
    ),
    p,
    'bar',
    both((l, n) =>
      l === 'de'
        ? `p = ρ · g · h = 1000 · 9,81 · ${n(h)}${NB}Pa ≈ ${n(p * 1e5, 0)}${NB}Pa ≈ ${n(p)}${NB}bar (der Luftdruck kommt noch dazu)`
        : `p = ρ · g · h = 1000 · 9.81 · ${n(h)}${NB}Pa ≈ ${n(p * 1e5, 0)}${NB}Pa ≈ ${n(p)}${NB}bar (air pressure comes on top)`,
    ),
    ['rov', 'sub', 'depthGauge'],
    { type: 'water', depth: `h = ${de(h)}${NB}m`, note: t('nur Wasser', 'water only') },
  );
}

function compare(r: Rand): Body {
  const variant = pick([0, 1, 2], r);
  if (variant === 1) {
    return choice(
      t('Eine Kraft bleibt gleich, die Auflagefläche wird halb so groß. Was passiert mit dem Druck?', 'A force stays the same and the contact area is halved. What happens to the pressure?'),
      t('Er wird doppelt so groß.', 'It doubles.'),
      [t('Er bleibt gleich.', 'It stays the same.'), t('Er wird halb so groß.', 'It halves.')],
      t('p = F : A. Gleiche Kraft auf halber Fläche ergibt den doppelten Druck.', 'p = F / A. The same force on half the area gives twice the pressure.'),
      ['pin', 'knife'],
      { type: 'block', blocks: [{ name: '1', F: 'F', A: 'A' }, { name: '2', F: 'F', A: 'A : 2' }] },
      r,
    );
  }
  if (variant === 2) {
    return choice(
      t('Du drückst eine Reißzwecke in die Pinnwand. Warum dringt die Spitze ein, der Kopf aber nicht in deinen Daumen?', 'You push a drawing pin into a board. Why does the point go in, but the head not into your thumb?'),
      t('Dieselbe Kraft wirkt auf sehr verschieden große Flächen; an der Spitze ist der Druck viel größer.', 'The same force acts on very different areas; at the point the pressure is far larger.'),
      [t('An der Spitze wirkt eine viel größere Kraft als am Kopf.', 'A much larger force acts at the point than at the head.'), t('An der Spitze ist der Druck kleiner, weil sie schmal ist.', 'The pressure at the point is smaller because it is narrow.')],
      t('Kraft und Druck sind verschieden: Die Kraft ist (fast) gleich, die Fläche der Spitze aber winzig.', 'Force and pressure differ: the force is (almost) the same, but the area of the point is tiny.'),
      ['pin', 'knife'],
      { type: 'block', blocks: [{ name: '', F: 'F', A: 'A' }] },
      r,
    );
  }
  const FA = pick([400, 500, 600], r);
  const AA = pick([0.01, 0.02], r);
  const k = pick([2, 3], r);
  const m = pick([0.5, 1, 1.5], r);
  const FB = FA * m * k;
  const AB = AA * k;
  const pA = FA / AA;
  const pB = FB / AB;
  const opts = [t('Unter A.', 'Under A.'), t('Unter B.', 'Under B.'), t('Beide gleich groß.', 'Both the same.')] as const;
  const right = Math.abs(pA - pB) < 1e-6 ? 2 : pA > pB ? 0 : 1;
  return choice(
    both((l, n) =>
      l === 'de'
        ? `A drückt mit ${n(FA)}${NB}N auf ${n(AA)}${NB}m², B mit ${n(FB, 0)}${NB}N auf ${n(AB)}${NB}m². Wo ist der Druck größer?`
        : `A pushes with ${n(FA)}${NB}N on ${n(AA)}${NB}m², B with ${n(FB, 0)}${NB}N on ${n(AB)}${NB}m². Where is the pressure greater?`,
    ),
    opts[right],
    opts.filter((_, i) => i !== right) as Loc[],
    both((l, n) => (l === 'de' ? `A: ${n(pA, 0)}${NB}Pa, B: ${n(pB, 0)}${NB}Pa. Die größere Kraft allein sagt noch nichts.` : `A: ${n(pA, 0)}${NB}Pa, B: ${n(pB, 0)}${NB}Pa. The larger force alone tells nothing.`)),
    ['trainer', 'snowshoe'],
    { type: 'block', blocks: [{ name: 'A', F: `${FA}${NB}N`, A: `${de(AA)}${NB}m²` }, { name: 'B', F: `${Math.round(FB)}${NB}N`, A: `${de(AB)}${NB}m²` }] },
    r,
  );
}

function paradox(r: Rand): Body {
  const variant = pick([0, 1], r);
  const h = pick([20, 30, 50], r);
  if (variant === 0) {
    return choice(
      both((l, n) =>
        l === 'de'
          ? `Eine dünne Röhre, ein Eimer und eine breite Schüssel sind alle ${n(h)}${NB}cm hoch mit Wasser gefüllt. Wo ist der Wasserdruck am Boden am größten?`
          : `A thin tube, a bucket and a wide bowl are all filled with water to ${n(h)}${NB}cm. Where is the water pressure at the bottom greatest?`,
      ),
      t('In allen drei gleich groß.', 'The same in all three.'),
      [t('In der Schüssel, weil am meisten Wasser darin ist.', 'In the bowl, because it holds the most water.'), t('In der Röhre, weil sie so schmal ist.', 'In the tube, because it is so narrow.')],
      t('Nur die Höhe zählt: p = ρ · g · h. Form und Wassermenge spielen keine Rolle.', 'Only the height counts: p = ρ · g · h. Shape and amount of water do not matter.'),
      ['beaker', 'cylinder'],
      { type: 'vessels', heights: [h, h, h], labels: [`${h}${NB}cm`, '', ''] },
      r,
    );
  }
  const tall = h + 20;
  return choice(
    both((l, n) =>
      l === 'de'
        ? `Eine dünne Röhre ist ${n(tall)}${NB}cm hoch, ein breiter Eimer ${n(h)}${NB}cm hoch mit Wasser gefüllt. Wo ist der Druck am Boden größer?`
        : `A thin tube is filled with water to ${n(tall)}${NB}cm, a wide bucket to ${n(h)}${NB}cm. Where is the pressure at the bottom greater?`,
    ),
    t('In der Röhre.', 'In the tube.'),
    [t('Im Eimer, weil er viel mehr Wasser enthält.', 'In the bucket, because it holds much more water.'), t('Beide gleich.', 'Both the same.')],
    t('Die höhere Wassersäule gewinnt, auch wenn sie viel weniger Wasser enthält.', 'The taller column wins, even though it holds far less water.'),
    ['beaker', 'cylinder'],
    { type: 'vessels', heights: [tall, h], labels: [`${tall}${NB}cm`, `${h}${NB}cm`] },
    r,
  );
}

/* ---------------- Erhöhtes Niveau ---------------- */

function hyd(r: Rand): Body {
  const F1 = pick([50, 100, 150, 200], r);
  const A1 = pick([2, 4, 5], r);
  const k = pick([20, 25, 40, 50], r);
  const A2 = A1 * k;
  const F2 = F1 * k;
  return num(
    both((l, n) =>
      l === 'de'
        ? `Hydraulische Presse: kleiner Kolben ${n(A1)}${NB}cm², großer Kolben ${n(A2)}${NB}cm². Am kleinen Kolben drückt man mit ${n(F1)}${NB}N. Welche Kraft (in N) wirkt am großen Kolben?`
        : `Hydraulic press: small piston ${n(A1)}${NB}cm², large piston ${n(A2)}${NB}cm². You push the small piston with ${n(F1)}${NB}N. What force (in N) acts on the large piston?`,
    ),
    F2,
    'N',
    both((l, n) => (l === 'de' ? `Gleicher Druck: F₂ = F₁ · A₂ : A₁ = ${n(F1)}${NB}N · ${n(k)} = ${n(F2)}${NB}N` : `Same pressure: F₂ = F₁ · A₂ / A₁ = ${n(F1)}${NB}N · ${n(k)} = ${n(F2)}${NB}N`)),
    ['jack', 'digger', 'syringes'],
    { type: 'press', left: [`${de(A1)}${NB}cm²`, `${F1}${NB}N`], right: [`${de(A2)}${NB}cm²`, `?${NB}N`] },
  );
}

function hydwork(r: Rand): Body {
  const k = pick([10, 20, 25, 40], r);
  const s1 = pick([20, 30, 40], r);
  if (pick([0, 1, 1], r) === 0) {
    return choice(
      t('Eine hydraulische Presse macht aus 100\u00a0N am kleinen Kolben 2000\u00a0N am großen. Was gilt für die Arbeit (ohne Reibung)?', 'A hydraulic press turns 100\u00a0N on the small piston into 2000\u00a0N on the large one. What holds for the work (without friction)?'),
      t('Die Arbeit ist auf beiden Seiten gleich; der große Kolben bewegt sich viel weniger weit.', 'The work is the same on both sides; the large piston moves far less.'),
      [t('Am großen Kolben wird 20-mal so viel Arbeit verrichtet.', 'Twenty times as much work is done at the large piston.'), t('Am großen Kolben wird weniger Arbeit verrichtet, deshalb spart man Energie.', 'Less work is done at the large piston, so energy is saved.')],
      t('F₁ · s₁ = F₂ · s₂: 20-fache Kraft, ein Zwanzigstel des Weges.', 'F₁ · s₁ = F₂ · s₂: twenty times the force, one twentieth of the distance.'),
      ['jack', 'digger'],
      { type: 'press', left: [`100${NB}N`], right: [`2000${NB}N`] },
      r,
    );
  }
  const s2 = s1 / k;
  return num(
    both((l, n) =>
      l === 'de'
        ? `Der große Kolben hat die ${n(k)}-fache Fläche des kleinen. Der kleine wird ${n(s1)}${NB}cm hineingedrückt. Wie weit (in cm) hebt sich der große?`
        : `The large piston has ${n(k)} times the area of the small one. The small one is pushed in by ${n(s1)}${NB}cm. How far (in cm) does the large one rise?`,
    ),
    s2,
    'cm',
    both((l, n) =>
      l === 'de'
        ? `Das verdrängte Volumen ist gleich: s₂ = s₁ : ${n(k)} = ${n(s1)}${NB}cm : ${n(k)} = ${n(s2, 3)}${NB}cm. Die Arbeit bleibt gleich.`
        : `The displaced volume is the same: s₂ = s₁ / ${n(k)} = ${n(s1)}${NB}cm / ${n(k)} = ${n(s2, 3)}${NB}cm. The work stays the same.`,
    ),
    ['jack', 'syringes'],
    { type: 'press', left: [`A`, `${s1}${NB}cm`], right: [`${k} · A`, `?${NB}cm`] },
  );
}

function depthInv(r: Rand, g: number): Body {
  if (pick([0, 0, 1], r) === 1) {
    const pa = pick([1013, 1000, 980, 1030], r);
    const h = barometerHeight(pa, 1000, g);
    return num(
      both((l, n) =>
        l === 'de'
          ? `Wie hoch (in m) wäre die Säule eines Wasserbarometers bei ${n(pa)}${NB}hPa Luftdruck? (ρ = 1000${NB}kg/m³, g = 9,81${NB}m/s²)`
          : `How tall (in m) would the column of a water barometer be at an air pressure of ${n(pa)}${NB}hPa? (ρ = 1000${NB}kg/m³, g = 9.81${NB}m/s²)`,
      ),
      h,
      'm',
      both((l, n) =>
        l === 'de'
          ? `h = p : (ρ · g) = ${n(pa * 100, 0)}${NB}Pa : (1000 · 9,81) ≈ ${n(h)}${NB}m. Darum nimmt man Quecksilber.`
          : `h = p / (ρ · g) = ${n(pa * 100, 0)}${NB}Pa / (1000 · 9.81) ≈ ${n(h)}${NB}m. That is why mercury is used.`,
      ),
      ['aneroid', 'cylinder'],
      { type: 'gauge', value: `${pa}${NB}hPa`, ask: `h = ?` },
    );
  }
  const pTot = pick([2, 3, 4, 5], r);
  const h = ((pTot - 1) * 1e5) / (1000 * g);
  return num(
    both((l, n) =>
      l === 'de'
        ? `Ein Taucher misst insgesamt ${n(pTot)}${NB}bar (Luftdruck 1${NB}bar eingerechnet). In welcher Tiefe (in m) ist er ungefähr? (ρ = 1000${NB}kg/m³, g = 9,81${NB}m/s²)`
        : `A diver measures ${n(pTot)}${NB}bar in total (including 1${NB}bar of air pressure). At about what depth (in m) is the diver? (ρ = 1000${NB}kg/m³, g = 9.81${NB}m/s²)`,
    ),
    h,
    'm',
    both((l, n) =>
      l === 'de'
        ? `Wasserdruck: ${n(pTot)}${NB}bar − 1${NB}bar = ${n(pTot - 1)}${NB}bar = ${n((pTot - 1) * 1e5, 0)}${NB}Pa; h = p : (ρ · g) ≈ ${n(h, 1)}${NB}m`
        : `Water pressure: ${n(pTot)}${NB}bar − 1${NB}bar = ${n(pTot - 1)}${NB}bar = ${n((pTot - 1) * 1e5, 0)}${NB}Pa; h = p / (ρ · g) ≈ ${n(h, 1)}${NB}m`,
    ),
    ['depthGauge', 'sub'],
    { type: 'water', depth: 'h = ?', note: { de: `gesamt ${pTot}${NB}bar`, en: `total ${pTot}${NB}bar` } },
    0.03,
  );
}

function hemi(r: Rand): Body {
  const rr = pick([0.1, 0.2, 0.25], r);
  const F = hemisphereForce(rr, 0, 1000);
  return num(
    both((l, n) =>
      l === 'de'
        ? `Zwei Halbkugeln mit ${n(rr * 100, 0)}${NB}cm Radius werden luftleer gepumpt. Mit welcher Kraft (in N) drückt der Luftdruck (1000${NB}hPa) sie zusammen? Maßgeblich ist die Kreisfläche π · r².`
        : `Two hemispheres of radius ${n(rr * 100, 0)}${NB}cm are pumped empty. With what force (in N) does the air pressure (1000${NB}hPa) press them together? The circle area π · r² counts.`,
    ),
    F,
    'N',
    both((l, n) =>
      l === 'de'
        ? `A = π · (${n(rr)}${NB}m)² ≈ ${n(Math.PI * rr * rr, 4)}${NB}m²; F = p · A = 100\u202f000${NB}Pa · A ≈ ${n(F, 0)}${NB}N`
        : `A = π · (${n(rr)}${NB}m)² ≈ ${n(Math.PI * rr * rr, 4)}${NB}m²; F = p · A = 100\u202f000${NB}Pa · A ≈ ${n(F, 0)}${NB}N`,
    ),
    ['hemispheres', 'suction', 'airpump'],
    { type: 'hemi', r: `r = ${Math.round(rr * 100)}${NB}cm` },
  );
}

function straw(r: Rand, g: number): Body {
  const dp = pick([20, 40, 50, 80, 100], r);
  if (pick([0, 1, 1], r) === 0) {
    return choice(
      t('Du trinkst mit einem Strohhalm. Was bringt die Flüssigkeit im Halm nach oben?', 'You drink through a straw. What moves the liquid up in the straw?'),
      t('Der Luftdruck außen drückt sie hoch, weil im Mund weniger Druck herrscht.', 'The outside air pressure pushes it up because the pressure in the mouth is lower.'),
      [t('Der Unterdruck im Mund zieht (saugt) sie hoch.', 'The underpressure in your mouth pulls (sucks) it up.'), t('Die Flüssigkeit steigt von allein, weil der Halm eng ist.', 'The liquid rises by itself because the straw is narrow.')],
      t('Ein Unterdruck kann nicht ziehen. Auf dem Mond ohne Luft ginge das Trinken so nicht.', 'Underpressure cannot pull. On the Moon without air you could not drink this way.'),
      ['handpump', 'glass'],
      { type: 'straw', dp: '' },
      r,
    );
  }
  const h = strawHeight(dp, 1000, g) * 100;
  return num(
    both((l, n) =>
      l === 'de'
        ? `Beim Saugen am Strohhalm sinkt der Druck im Mund um ${n(dp)}${NB}hPa unter den Luftdruck. Wie hoch (in cm) drückt der Luftdruck das Wasser im Halm höchstens?`
        : `When sucking on a straw the pressure in the mouth drops ${n(dp)}${NB}hPa below air pressure. How high (in cm) can the air pressure push the water up the straw at most?`,
    ),
    h,
    'cm',
    both((l, n) =>
      l === 'de'
        ? `h = Δp : (ρ · g) = ${n(dp * 100)}${NB}Pa : (1000 · 9,81) ≈ ${n(h / 100)}${NB}m ≈ ${n(h, 0)}${NB}cm`
        : `h = Δp / (ρ · g) = ${n(dp * 100)}${NB}Pa / (1000 · 9.81) ≈ ${n(h / 100)}${NB}m ≈ ${n(h, 0)}${NB}cm`,
    ),
    ['handpump', 'glass'],
    { type: 'straw', dp: `Δp = ${dp}${NB}hPa` },
  );
}

function blood(r: Rand, g: number): Body {
  const ph = pick([100, 110, 120, 130], r);
  const dh = pick([1, 1.2, 1.3], r);
  const pf = bloodPressureAt(ph, dh, g);
  return num(
    both((l, n) =>
      l === 'de'
        ? `Am Herzen beträgt der Blutdruck ${n(ph)}${NB}mmHg. Die Füße liegen beim Stehen ${n(dh, 1)}${NB}m tiefer. Wie groß ist der Blutdruck dort (in mmHg)? Blut: ρ = 1060${NB}kg/m³, 1${NB}mmHg ≈ 133${NB}Pa.`
        : `At the heart the blood pressure is ${n(ph)}${NB}mmHg. When standing, the feet are ${n(dh, 1)}${NB}m lower. What is the blood pressure there (in mmHg)? Blood: ρ = 1060${NB}kg/m³, 1${NB}mmHg ≈ 133${NB}Pa.`,
    ),
    pf,
    'mmHg',
    both((l, n) =>
      l === 'de'
        ? `Δp = ρ · g · h = 1060 · 9,81 · ${n(dh, 1)}${NB}Pa ≈ ${n(BLOOD_RHO * g * dh, 0)}${NB}Pa ≈ ${n((BLOOD_RHO * g * dh) / MMHG, 0)}${NB}mmHg; p ≈ ${n(pf, 0)}${NB}mmHg`
        : `Δp = ρ · g · h = 1060 · 9.81 · ${n(dh, 1)}${NB}Pa ≈ ${n(BLOOD_RHO * g * dh, 0)}${NB}Pa ≈ ${n((BLOOD_RHO * g * dh) / MMHG, 0)}${NB}mmHg; p ≈ ${n(pf, 0)}${NB}mmHg`,
    ),
    ['cuff', 'drip'],
    { type: 'column', heart: `${ph}${NB}mmHg`, dh: `${de(dh, 1)}${NB}m` },
  );
}

const BUILD: Record<TaskKind, (r: Rand, g: number) => Body> = {
  pFA: (r) => pFA(r),
  depth,
  hyd: (r) => hyd(r),
  unit: (r) => unit(r),
  Fpa: (r) => fpa(r),
  depthInv,
  paradox: (r) => paradox(r),
  hydwork: (r) => hydwork(r),
  hemi: (r) => hemi(r),
  straw,
  compare: (r) => compare(r),
  blood,
};

/** Übungsaufgabe Nummer n; die Arten wechseln reihum, Zahlen zufällig, aber fest je Nummer. */
export function makeTask(n: number, g = G): PressureTask {
  const m = Math.min(MAX_TASK, Math.max(1, Math.round(Number.isFinite(n) ? n : 1)));
  const kind = KINDS[(m - 1) % KINDS.length]!;
  return { kind, level: LEVELS[kind], ...BUILD[kind](rng(m * 131 + 7), g) };
}

/** Liest eine Zahl mit Komma oder Punkt (Tausenderpunkte im Deutschen werden nicht erkannt). */
export function parseAnswer(input: string): number | null {
  const s = input
    .trim()
    .replace(/\s/g, '')
    .replace('−', '-')
    .replace(',', '.')
    .replace(/[a-zA-Z/²³]+$/, '');
  if (!s || !/^-?\d*\.?\d+(e-?\d+)?$/.test(s)) return null;
  return Number(s);
}

export function checkTask(task: PressureTask, input: string): boolean | null {
  input = joinThousands(input, task.answer);
  const x = parseAnswer(input);
  if (x === null) return null;
  return Math.abs(x - task.answer) <= task.tol * Math.abs(task.answer) + 1e-9;
}
