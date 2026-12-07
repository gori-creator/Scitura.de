/**
 * Lösen und Diffusion: Teilchenmodell für das Lösen eines Feststoffs und die Diffusion
 * (Mischen ohne Rühren), Löslichkeit in g je 100 g Wasser, Aufgaben.
 *
 * Teilchen sind harte Scheiben mit elastischen Stößen; die Temperatur hält ein Thermostat.
 * Ein Teilchen des Kristalls löst sich, wenn es am Rand liegt und von einem Wasserteilchen
 * hart genug getroffen wird. Daraus folgen von selbst: wärmer → schneller, Pulver (mehr
 * Oberfläche) → schneller, Rühren → schneller und gleichmäßig verteilt.
 *
 * Löslichkeiten: gerundete Lehrbuchwerte nach CRC Handbook of Chemistry and Physics
 * („Aqueous solubility of inorganic compounds at various temperatures“) und für Saccharose
 * nach Lehrbuchtabellen; in g Stoff je 100 g Wasser.
 */

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/** Reproduzierbare Zufallszahlen (Mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* Löslichkeit                                                         */
/* ------------------------------------------------------------------ */

export type SoluteId = 'kochsalz' | 'zucker' | 'kno3' | 'caoh2';

export interface Solute {
  id: SoluteId;
  name: Loc;
  formula: string;
  /** Löslichkeit in g je 100 g Wasser bei 0, 10, …, 100 °C */
  table: readonly number[];
}

export const SOLUTES: readonly Solute[] = [
  { id: 'kochsalz', name: L('Kochsalz', 'Table salt'), formula: 'NaCl', table: [35.7, 35.8, 35.9, 36.1, 36.4, 36.7, 37.1, 37.5, 38.0, 38.5, 39.2] },
  { id: 'zucker', name: L('Zucker', 'Sugar'), formula: 'C₁₂H₂₂O₁₁', table: [179, 190, 204, 220, 238, 260, 287, 320, 362, 415, 487] },
  { id: 'kno3', name: L('Kaliumnitrat', 'Potassium nitrate'), formula: 'KNO₃', table: [13.3, 20.9, 31.6, 45.8, 63.9, 85.5, 110, 138, 169, 202, 246] },
  { id: 'caoh2', name: L('Calciumhydroxid', 'Calcium hydroxide'), formula: 'Ca(OH)₂', table: [0.189, 0.182, 0.173, 0.16, 0.141, 0.128, 0.121, 0.106, 0.094, 0.086, 0.076] },
];

export function soluteById(id: string): Solute {
  return SOLUTES.find((s) => s.id === id) ?? SOLUTES[0]!;
}

/** Löslichkeit in g je 100 g Wasser bei T (°C, 0 … 100), linear zwischen den Tabellenwerten. */
export function solubility(id: string, T: number): number {
  const tab = soluteById(id).table;
  const x = Math.max(0, Math.min(100, T)) / 10;
  const i = Math.min(9, Math.floor(x));
  return tab[i]! + (tab[i + 1]! - tab[i]!) * (x - i);
}

/** Temperatur (°C), bei der m g je 100 g Wasser gerade gesättigt sind (nur steigende Kurven); null außerhalb 0 … 100 °C. */
export function saturationTemperature(id: string, m: number): number | null {
  const tab = soluteById(id).table;
  if (m < tab[0]! || m > tab[10]!) return null;
  for (let i = 0; i < 10; i++) {
    const a = tab[i]!;
    const b = tab[i + 1]!;
    if (m >= a && m <= b) return 10 * i + (b > a ? (10 * (m - a)) / (b - a) : 0);
  }
  return null;
}

export interface SolutionState {
  /** gelöst in g */
  dissolved: number;
  /** Bodensatz in g */
  residue: number;
  saturated: boolean;
  /** Masse der Lösung (Wasser + gelöst) in g */
  solutionMass: number;
  /** Masse von allem (Wasser + Stoff) in g – bleibt beim Lösen gleich */
  totalMass: number;
  /** Massenanteil des gelösten Stoffes in der Lösung (0 … 1) */
  w: number;
}

/** Was passiert, wenn man m g Stoff in water g Wasser bei T gibt. */
export function dissolve(id: string, T: number, m: number, water = 100): SolutionState {
  const max = (solubility(id, T) * water) / 100;
  const dissolved = Math.min(Math.max(0, m), max);
  const residue = Math.max(0, m - dissolved);
  const solutionMass = water + dissolved;
  return {
    dissolved,
    residue,
    saturated: m >= max - 1e-9,
    solutionMass,
    totalMass: water + Math.max(0, m),
    w: solutionMass > 0 ? dissolved / solutionMass : 0,
  };
}

/* ------------------------------------------------------------------ */
/* Teilchen                                                            */
/* ------------------------------------------------------------------ */

export interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  /** 0 Wasser, 1 gelöster Stoff, 2 Farbstoff/Brom, 3 Luft */
  kind: number;
  /** im Kristall gebunden (bewegt sich nicht) */
  fixed: boolean;
  /** Gitterplatz im Kristall */
  cell?: { i: number; j: number; b: number };
}

export const KIND_WATER = 0;
export const KIND_SOLUTE = 1;
export const KIND_DYE = 2;
export const KIND_AIR = 3;

/** Breite und Höhe des Teilchenkastens in Modelleinheiten */
export const BOX_W = 300;
export const BOX_H = 200;

export interface MixerOptions {
  width: number;
  height: number;
  /** Temperatur in °C */
  T: number;
  seed: number;
  /** mittlere Geschwindigkeit je Komponente bei 20 °C (Modelleinheiten/s) */
  speed: number;
  /** Trennwand bei x (null = keine) */
  barrier?: number | null;
}

/**
 * Kristall: Ein Randteilchen löst sich bei einem Stoß mit der Wahrscheinlichkeit
 * P0 · exp(−A · (293 K / T − 1)) (nach Arrhenius; bei 80 °C etwa 2,5-mal so oft wie bei 20 °C).
 */
export const DETACH_P0 = 0.035;
export const DETACH_A = 5.4;

export function detachProbability(T: number): number {
  return Math.min(1, DETACH_P0 * Math.exp(-DETACH_A * (293.15 / Math.max(1, T + 273.15) - 1)));
}

export class Mixer {
  readonly bodies: Body[] = [];
  readonly width: number;
  readonly height: number;
  barrier: number | null;
  /** Temperatur in °C (Ziel des Thermostats) */
  T: number;
  /** Rühren 0 … 1 */
  stir = 0;
  time = 0;
  private readonly speed: number;
  readonly random: () => number;
  private occupied = new Set<string>();

  constructor(o: MixerOptions) {
    this.width = o.width;
    this.height = o.height;
    this.T = o.T;
    this.speed = o.speed;
    this.barrier = o.barrier ?? null;
    this.random = rng(o.seed);
  }

  /** Standardabweichung einer Geschwindigkeitskomponente bei T. */
  sigma(T = this.T): number {
    return this.speed * Math.sqrt(Math.max(1, T + 273.15) / 293.15);
  }

  private gauss(): number {
    const u = Math.max(1e-12, this.random());
    const v = this.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  /** Bewegliches Teilchen hinzufügen. */
  add(x: number, y: number, r: number, kind: number): Body {
    const s = this.sigma();
    const b: Body = { x, y, vx: this.gauss() * s, vy: this.gauss() * s, r, kind, fixed: false };
    this.bodies.push(b);
    return b;
  }

  /** Teilchen eines Kristalls (fest) auf Gitterplatz (i, j) von Block b. */
  addFixed(x: number, y: number, r: number, kind: number, cell: { i: number; j: number; b: number }): Body {
    const b: Body = { x, y, vx: 0, vy: 0, r, kind, fixed: true, cell };
    this.bodies.push(b);
    this.occupied.add(key(cell));
    return b;
  }

  /** Liegt das Kristallteilchen am Rand (mindestens ein Nachbarplatz frei)? */
  exposed(b: Body): boolean {
    if (!b.fixed || !b.cell) return false;
    const { i, j } = b.cell;
    return (
      !this.occupied.has(key({ i: i + 1, j, b: b.cell.b })) ||
      !this.occupied.has(key({ i: i - 1, j, b: b.cell.b })) ||
      !this.occupied.has(key({ i, j: j + 1, b: b.cell.b })) ||
      !this.occupied.has(key({ i, j: j - 1, b: b.cell.b }))
    );
  }

  /** Teilchen aus dem Kristall lösen. */
  release(b: Body, vx: number, vy: number): void {
    if (!b.fixed) return;
    b.fixed = false;
    if (b.cell) this.occupied.delete(key(b.cell));
    b.cell = undefined;
    b.vx = vx;
    b.vy = vy;
  }

  /** Anteil der Teilchen einer Sorte, die schon gelöst (beweglich) sind. */
  freeFraction(kind: number): number {
    let all = 0;
    let free = 0;
    for (const b of this.bodies)
      if (b.kind === kind) {
        all++;
        if (!b.fixed) free++;
      }
    return all ? free / all : 0;
  }

  /** Anteil der beweglichen Teilchen einer Sorte rechts von x. */
  fractionRight(kind: number, x = this.width / 2): number {
    let all = 0;
    let right = 0;
    for (const b of this.bodies)
      if (b.kind === kind) {
        all++;
        if (b.x > x) right++;
      }
    return all ? right / all : 0;
  }

  step(dt: number): void {
    if (!(dt > 0)) return;
    let vmax = 0;
    let rmin = Infinity;
    for (const b of this.bodies) {
      if (b.fixed) continue;
      vmax = Math.max(vmax, Math.hypot(b.vx, b.vy));
      rmin = Math.min(rmin, b.r);
    }
    if (!Number.isFinite(rmin)) rmin = 5;
    const n = Math.min(40, Math.max(1, Math.ceil((vmax * dt) / (0.5 * rmin))));
    const h = dt / n;
    for (let k = 0; k < n; k++) this.substep(h);
    this.thermostat(dt);
    this.time += dt;
  }

  private substep(h: number): void {
    const W = this.width;
    const H = this.height;
    const bx = this.barrier;
    const cx = W / 2;
    const cy = H / 2;
    const swirl = this.stir * this.sigma() * 4;
    for (const b of this.bodies) {
      if (b.fixed) continue;
      if (swirl > 0) {
        // Rührer: Strömung im Kreis um die Mitte
        const dx = b.x - cx;
        const dy = b.y - cy;
        const d = Math.hypot(dx / W, dy / H) || 1;
        const k = (swirl * h * 3) / Math.max(0.15, d * 4);
        b.vx += (-dy / H) * k;
        b.vy += (dx / W) * k;
      }
      const left = bx !== null && b.x < bx;
      b.x += b.vx * h;
      b.y += b.vy * h;
      if (b.x < b.r) {
        b.x = 2 * b.r - b.x;
        b.vx = Math.abs(b.vx);
      } else if (b.x > W - b.r) {
        b.x = 2 * (W - b.r) - b.x;
        b.vx = -Math.abs(b.vx);
      }
      if (b.y < b.r) {
        b.y = 2 * b.r - b.y;
        b.vy = Math.abs(b.vy);
      } else if (b.y > H - b.r) {
        b.y = 2 * (H - b.r) - b.y;
        b.vy = -Math.abs(b.vy);
      }
      if (bx !== null) {
        if (left && b.x > bx - b.r) {
          b.x = 2 * (bx - b.r) - b.x;
          b.vx = -Math.abs(b.vx);
        } else if (!left && b.x < bx + b.r) {
          b.x = 2 * (bx + b.r) - b.x;
          b.vx = Math.abs(b.vx);
        }
      }
    }
    this.collide();
  }

  private collide(): void {
    const list = this.bodies;
    let rmax = 0;
    for (const b of list) rmax = Math.max(rmax, b.r);
    const cell = Math.max(1, 2 * rmax);
    const cols = Math.max(1, Math.ceil(this.width / cell));
    const rows = Math.max(1, Math.ceil(this.height / cell));
    const grid = new Map<number, number[]>();
    const cellOf = (b: Body) => {
      const x = Math.min(cols - 1, Math.max(0, Math.floor(b.x / cell)));
      const y = Math.min(rows - 1, Math.max(0, Math.floor(b.y / cell)));
      return [x, y] as const;
    };
    list.forEach((b, i) => {
      const [x, y] = cellOf(b);
      const k = y * cols + x;
      const bucket = grid.get(k);
      if (bucket) bucket.push(i);
      else grid.set(k, [i]);
    });
    list.forEach((a, i) => {
      const [x0, y0] = cellOf(a);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const x = x0 + dx;
          const y = y0 + dy;
          if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
          const bucket = grid.get(y * cols + x);
          if (!bucket) continue;
          for (const j of bucket) if (j > i) this.resolve(a, list[j]!);
        }
      }
    });
  }

  private resolve(a: Body, b: Body): void {
    if (a.fixed && b.fixed) return;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d2 = dx * dx + dy * dy;
    const min = a.r + b.r;
    if (d2 >= min * min || d2 === 0) return;
    const d = Math.sqrt(d2);
    const nx = dx / d;
    const ny = dy / d;
    const overlap = min - d;
    if (a.fixed || b.fixed) {
      // Stoß an den Kristall: das bewegliche Teilchen prallt ab
      const m = a.fixed ? b : a;
      const f = a.fixed ? a : b;
      const sgn = a.fixed ? 1 : -1; // Normale zeigt vom Kristall weg
      m.x += sgn * nx * overlap;
      m.y += sgn * ny * overlap;
      const vn = (m.vx * nx + m.vy * ny) * sgn;
      if (vn >= 0) return;
      m.vx -= 2 * vn * nx * sgn;
      m.vy -= 2 * vn * ny * sgn;
      if (f.kind === KIND_SOLUTE && m.kind === KIND_WATER && this.exposed(f) && this.random() < detachProbability(this.T)) {
        const s = this.sigma();
        this.release(f, -sgn * nx * s * 0.8 + this.gauss() * s * 0.4, -sgn * ny * s * 0.8 + this.gauss() * s * 0.4);
      }
      return;
    }
    a.x -= nx * overlap * 0.5;
    a.y -= ny * overlap * 0.5;
    b.x += nx * overlap * 0.5;
    b.y += ny * overlap * 0.5;
    const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (vn >= 0) return;
    a.vx += vn * nx;
    a.vy += vn * ny;
    b.vx -= vn * nx;
    b.vy -= vn * ny;
  }

  /** Thermostat: mittlere Bewegungsenergie langsam auf die Zieltemperatur ziehen. */
  private thermostat(dt: number): void {
    let sum = 0;
    let n = 0;
    for (const b of this.bodies) {
      if (b.fixed) continue;
      sum += b.vx * b.vx + b.vy * b.vy;
      n++;
    }
    if (!n || sum <= 0) return;
    const target = 2 * this.sigma() ** 2;
    const now = sum / n;
    const f = Math.sqrt(1 + (target / now - 1) * Math.min(1, dt / 0.25));
    for (const b of this.bodies) {
      if (b.fixed) continue;
      b.vx *= f;
      b.vy *= f;
    }
  }
}

function key(c: { i: number; j: number; b: number }): string {
  return `${c.b}:${c.i}:${c.j}`;
}

/* ------------------------------------------------------------------ */
/* Versuchsaufbauten                                                   */
/* ------------------------------------------------------------------ */

export type Grain = 'stueck' | 'pulver';
export type Medium = 'vakuum' | 'gas' | 'fluessig';

/** Radius der Teilchen beim Lösen */
export const R_SOLVE = 6;
/** Geschwindigkeitsskala beim Lösen (Flüssigkeit) */
const SPEED_LIQ = 40;

/** Dichte Packung (Sechseck-Gitter) in einem Rechteck; liefert Mittelpunkte. */
export function hexPoints(x0: number, y0: number, w: number, h: number, r: number, spacing: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  const dy = (spacing * Math.sqrt(3)) / 2;
  let row = 0;
  for (let y = y0 + r; y <= y0 + h - r + 1e-9; y += dy, row++) {
    const off = row % 2 ? spacing / 2 : 0;
    for (let x = x0 + r + off; x <= x0 + w - r + 1e-9; x += spacing) out.push({ x, y });
  }
  return out;
}

/** Kristallblöcke: Stück = ein Block 8 × 6, Pulver = vier Blöcke 4 × 3 (gleich viele Teilchen). */
export function crystalBlocks(grain: Grain): { cols: number; rows: number; x: number }[] {
  return grain === 'stueck'
    ? [{ cols: 8, rows: 6, x: 0.5 }]
    : [
        { cols: 4, rows: 3, x: 0.14 },
        { cols: 4, rows: 3, x: 0.38 },
        { cols: 4, rows: 3, x: 0.62 },
        { cols: 4, rows: 3, x: 0.86 },
      ];
}

export const SOLUTE_COUNT = 48;

/** Zuckerkristall am Boden, ringsum Wasser. */
export function makeDissolve(grain: Grain, T: number, seed = 7): Mixer {
  const m = new Mixer({ width: BOX_W, height: BOX_H, T, seed, speed: SPEED_LIQ });
  const g = 2 * R_SOLVE;
  const solids: { x: number; y: number }[] = [];
  crystalBlocks(grain).forEach((blk, b) => {
    const x0 = BOX_W * blk.x - ((blk.cols - 1) * g) / 2;
    for (let j = 0; j < blk.rows; j++)
      for (let i = 0; i < blk.cols; i++) {
        const x = x0 + i * g;
        const y = BOX_H - R_SOLVE - j * g;
        m.addFixed(x, y, R_SOLVE, KIND_SOLUTE, { i, j, b });
        solids.push({ x, y });
      }
  });
  for (const q of hexPoints(0, 0, BOX_W, BOX_H, R_SOLVE, 2 * R_SOLVE * 1.32)) {
    if (solids.some((s) => (s.x - q.x) ** 2 + (s.y - q.y) ** 2 < (2 * R_SOLVE + 1) ** 2)) continue;
    m.add(q.x, q.y, R_SOLVE, KIND_WATER);
  }
  return m;
}

/** Diffusion: links Farbstoff bzw. Bromdampf, rechts Wasser bzw. Luft bzw. nichts; Trennwand in der Mitte. */
export function makeDiffusion(med: Medium, T: number, seed = 5): Mixer {
  const liquid = med === 'fluessig';
  const r = liquid ? 6 : 5;
  const m = new Mixer({ width: BOX_W, height: BOX_H, T, seed, speed: liquid ? SPEED_LIQ : 70, barrier: BOX_W / 2 });
  const half = BOX_W / 2;
  if (liquid) {
    for (const q of hexPoints(0, 0, half - 1, BOX_H, r, 2 * r * 1.3)) m.add(q.x, q.y, r, KIND_DYE);
    for (const q of hexPoints(half + 1, 0, half - 1, BOX_H, r, 2 * r * 1.3)) m.add(q.x, q.y, r, KIND_WATER);
    return m;
  }
  const n = 26;
  const pts = hexPoints(0, 0, half - 1, BOX_H, r, 2 * r * 2.2);
  pick(pts, n, m.random).forEach((q) => m.add(q.x, q.y, r, KIND_DYE));
  if (med === 'gas') {
    const air = hexPoints(half + 1, 0, half - 1, BOX_H, r, 2 * r * 1.75);
    for (const q of air) m.add(q.x, q.y, r, KIND_AIR);
    const extra = hexPoints(0, 0, half - 1, BOX_H, r, 2 * r * 1.75).filter((q) => !m.bodies.some((b) => (b.x - q.x) ** 2 + (b.y - q.y) ** 2 < (2 * r + 1) ** 2));
    pick(extra, Math.max(0, air.length - n), m.random).forEach((q) => m.add(q.x, q.y, r, KIND_AIR));
  }
  return m;
}

function pick<T>(xs: T[], n: number, r: () => number): T[] {
  const pool = [...xs];
  const out: T[] = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]!);
  return out;
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export type TaskKind =
  | 'readSol'
  | 'residue'
  | 'massSol'
  | 'warm'
  | 'melt'
  | 'diffOrder'
  | 'faster'
  | 'crystal'
  | 'minWater'
  | 'fraction'
  | 'satTemp'
  | 'dynamic';
export const TASK_KINDS: TaskKind[] = ['readSol', 'residue', 'massSol', 'warm', 'melt', 'diffOrder', 'faster', 'crystal', 'minWater', 'fraction', 'satTemp', 'dynamic'];

export interface SolveTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  answer: number;
  unit: string;
  /** absolute Toleranz */
  tol: number;
  solution: Loc;
  choices?: Loc[];
  /** Stoff, dessen Kurve im Bild hervorgehoben wird */
  solute: SoluteId;
}

function shuffled(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

/** Zahl mit Dezimalkomma (de) bzw. -punkt (en), höchstens d Nachkommastellen. */
export function num(lang: 'de' | 'en', x: number, d = 1): string {
  const s = String(Math.round(x * 10 ** d) / 10 ** d);
  const t = lang === 'de' ? s.replace('.', ',') : s;
  return t.replace('-', '−');
}

const TEMPS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

export function makeTask(n: number): SolveTask {
  const kind = TASK_KINDS[(n - 1) % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 29);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
  const de = (x: number, d = 1) => num('de', x, d);
  const en = (x: number, d = 1) => num('en', x, d);
  switch (kind) {
    case 'readSol': {
      const s = soluteById(pick(['kochsalz', 'zucker', 'kno3']));
      const T = pick(TEMPS.filter((t) => t % 20 === 0));
      const v = solubility(s.id, T);
      return {
        kind,
        level: 1,
        text: L(
          `Lies in der Ansicht „Löslichkeit“ ab: Wie viel Gramm ${s.name.de} lösen sich höchstens in 100 g Wasser bei ${T} °C?`,
          `Read off in the “Solubility” view: at most how many grams of ${s.name.en.toLowerCase()} dissolve in 100 g of water at ${T} °C?`,
        ),
        answer: v,
        unit: 'g',
        tol: Math.max(1, v * 0.03),
        solution: L(`Etwa ${de(v)} g. Mehr löst sich bei ${T} °C nicht: Die Lösung ist dann gesättigt.`, `About ${en(v)} g. No more dissolves at ${T} °C: the solution is then saturated.`),
        solute: s.id,
      };
    }
    case 'residue': {
      const s = soluteById(pick(['kochsalz', 'kno3']));
      const T = pick([20, 40]);
      const v = solubility(s.id, T);
      const m = Math.ceil(v / 10) * 10 + pick([10, 20, 30]);
      const rest = m - v;
      return {
        kind,
        level: 2,
        text: L(
          `Du gibst ${m} g ${s.name.de} in 100 g Wasser von ${T} °C und rührst lange. Wie viel Gramm bleiben als Bodensatz liegen? (Löslichkeit bei ${T} °C: ${de(v)} g je 100 g Wasser)`,
          `You put ${m} g of ${s.name.en.toLowerCase()} into 100 g of water at ${T} °C and stir for a long time. How many grams stay at the bottom? (Solubility at ${T} °C: ${en(v)} g per 100 g of water)`,
        ),
        answer: rest,
        unit: 'g',
        tol: 0.6,
        solution: L(`${m} g − ${de(v)} g = ${de(rest)} g bleiben ungelöst. Die Lösung darüber ist gesättigt.`, `${m} g − ${en(v)} g = ${en(rest)} g stay undissolved. The solution above is saturated.`),
        solute: s.id,
      };
    }
    case 'massSol': {
      const water = pick([150, 200, 250, 300]);
      const m = pick([10, 15, 20, 25, 30]);
      return {
        kind,
        level: 1,
        text: L(
          `${m} g Zucker werden in ${water} g Wasser vollständig gelöst. Der Zucker ist danach nicht mehr zu sehen. Wie schwer ist die Lösung?`,
          `${m} g of sugar are completely dissolved in ${water} g of water. Afterwards the sugar can no longer be seen. How heavy is the solution?`,
        ),
        answer: water + m,
        unit: 'g',
        tol: 0,
        solution: L(
          `${water} g + ${m} g = ${water + m} g. Beim Lösen geht nichts verloren: Die Zuckerteilchen sind nur so klein und so verteilt, dass man sie nicht mehr sieht.`,
          `${water} g + ${m} g = ${water + m} g. Nothing is lost when dissolving: the sugar particles are only so small and so spread out that you can no longer see them.`,
        ),
        solute: 'zucker',
      };
    }
    case 'warm': {
      const right = L('Die Wasserteilchen bewegen sich schneller und stoßen öfter und heftiger gegen den Zucker.', 'The water particles move faster and hit the sugar more often and harder.');
      const { choices, answer } = shuffled(r, right, [
        L('Der Zucker schmilzt im heißen Tee.', 'The sugar melts in the hot tea.'),
        L('Die Zuckerteilchen werden im Warmen kleiner.', 'The sugar particles get smaller when warm.'),
        L('Im heißen Tee ist weniger Wasser.', 'There is less water in hot tea.'),
      ]);
      return {
        kind,
        level: 1,
        text: L('Warum löst sich ein Stück Zucker in heißem Tee schneller als in kaltem?', 'Why does a sugar cube dissolve faster in hot tea than in cold tea?'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}) Je wärmer, desto schneller bewegen sich die Teilchen. Die Wasserteilchen lösen dann mehr Zuckerteilchen pro Sekunde aus dem Kristall.`,
          `(${answer}) The warmer it is, the faster the particles move. The water particles then knock more sugar particles out of the crystal per second.`,
        ),
        solute: 'zucker',
      };
    }
    case 'melt': {
      const right = L('Nein. Er löst sich: Wasserteilchen lösen die Zuckerteilchen heraus. Zucker schmilzt erst bei etwa 186 °C.', 'No. It dissolves: water particles pull the sugar particles out. Sugar only melts at about 186 °C.');
      const { choices, answer } = shuffled(r, right, [
        L('Ja, Wärme bringt den Zucker zum Schmelzen.', 'Yes, heat makes the sugar melt.'),
        L('Ja, aber nur, wenn man umrührt.', 'Yes, but only if you stir.'),
        L('Nein, der Zucker verschwindet einfach.', 'No, the sugar simply disappears.'),
      ]);
      return {
        kind,
        level: 1,
        text: L('Lea sagt: „Der Zucker schmilzt im Tee.“ Stimmt das?', 'Lea says: “The sugar melts in the tea.” Is that right?'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}) Schmelzen braucht die Schmelztemperatur, Lösen braucht ein Lösemittel. Der Zucker ist danach noch da – die Lösung schmeckt süß.`,
          `(${answer}) Melting needs the melting point, dissolving needs a solvent. The sugar is still there afterwards – the solution tastes sweet.`,
        ),
        solute: 'zucker',
      };
    }
    case 'diffOrder': {
      const right = L('Vakuum – Luft – Wasser', 'vacuum – air – water');
      const { choices, answer } = shuffled(r, right, [
        L('Wasser – Luft – Vakuum', 'water – air – vacuum'),
        L('Luft – Vakuum – Wasser', 'air – vacuum – water'),
        L('überall gleich schnell', 'equally fast everywhere'),
      ]);
      return {
        kind,
        level: 1,
        text: L(
          'Ein Farbstoff bzw. Bromdampf breitet sich ohne Rühren aus. Ordne von schnell nach langsam: im Vakuum, in Luft, in Wasser.',
          'A dye or bromine vapour spreads without stirring. Order from fast to slow: in a vacuum, in air, in water.',
        ),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}) Im Vakuum stößt nichts die Teilchen zurück. In Luft stoßen sie oft mit Luftteilchen zusammen, im Wasser liegen die Teilchen dicht an dicht – dort geht es am langsamsten.`,
          `(${answer}) In a vacuum nothing pushes the particles back. In air they often collide with air particles; in water the particles are packed tightly – that is slowest.`,
        ),
        solute: 'zucker',
      };
    }
    case 'faster': {
      const right = L('ein größeres Stück statt Pulver nehmen', 'using a bigger lump instead of powder');
      const { choices, answer } = shuffled(r, right, [
        L('umrühren', 'stirring'),
        L('das Wasser erwärmen', 'warming the water'),
        L('den Stoff zerkleinern', 'crushing the substance'),
      ]);
      return {
        kind,
        level: 1,
        text: L('Was beschleunigt das Lösen NICHT?', 'What does NOT speed up dissolving?'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}) Ein großes Stück hat weniger Oberfläche als Pulver aus gleich viel Stoff. Nur Teilchen an der Oberfläche können sich lösen.`,
          `(${answer}) A big lump has less surface than the same amount of powder. Only particles at the surface can dissolve.`,
        ),
        solute: 'zucker',
      };
    }
    case 'crystal': {
      const T1 = pick([60, 80]);
      const T2 = pick([10, 20]);
      const v1 = solubility('kno3', T1);
      const v2 = solubility('kno3', T2);
      return {
        kind,
        level: 2,
        text: L(
          `100 g Wasser von ${T1} °C sind mit Kaliumnitrat gesättigt (${de(v1)} g gelöst). Die Lösung kühlt auf ${T2} °C ab (Löslichkeit ${de(v2)} g). Wie viel Gramm Kaliumnitrat kristallisieren aus?`,
          `100 g of water at ${T1} °C are saturated with potassium nitrate (${en(v1)} g dissolved). The solution cools to ${T2} °C (solubility ${en(v2)} g). How many grams of potassium nitrate crystallise?`,
        ),
        answer: v1 - v2,
        unit: 'g',
        tol: 1,
        solution: L(
          `${de(v1)} g − ${de(v2)} g = ${de(v1 - v2)} g. Kalt passt weniger hinein; der Rest bildet Kristalle am Boden.`,
          `${en(v1)} g − ${en(v2)} g = ${en(v1 - v2)} g. Less fits in when cold; the rest forms crystals at the bottom.`,
        ),
        solute: 'kno3',
      };
    }
    case 'minWater': {
      const v = solubility('kochsalz', 20);
      const m = pick([18, 36, 54, 72, 90]);
      const w = (m / v) * 100;
      return {
        kind,
        level: 2,
        text: L(
          `Wie viel Gramm Wasser braucht man mindestens, um ${m} g Kochsalz bei 20 °C vollständig zu lösen? (Löslichkeit: ${de(v)} g je 100 g Wasser)`,
          `At least how many grams of water do you need to dissolve ${m} g of table salt completely at 20 °C? (Solubility: ${en(v)} g per 100 g of water)`,
        ),
        answer: w,
        unit: 'g',
        tol: Math.max(1, w * 0.01),
        solution: L(
          `${m} g : ${de(v)} g · 100 g ≈ ${de(w, 0)} g Wasser. Doppelt so viel Salz braucht doppelt so viel Wasser.`,
          `${m} g ÷ ${en(v)} g · 100 g ≈ ${en(w, 0)} g of water. Twice as much salt needs twice as much water.`,
        ),
        solute: 'kochsalz',
      };
    }
    case 'fraction': {
      const s = soluteById(pick(['kochsalz', 'kno3']));
      const T = s.id === 'kochsalz' ? 20 : pick([20, 40]);
      const v = solubility(s.id, T);
      const w = (v / (100 + v)) * 100;
      return {
        kind,
        level: 2,
        text: L(
          `Wie groß ist der Massenanteil (in %) von ${s.name.de} in einer gesättigten Lösung bei ${T} °C? (Löslichkeit: ${de(v)} g je 100 g Wasser)`,
          `What is the mass fraction (in %) of ${s.name.en.toLowerCase()} in a saturated solution at ${T} °C? (Solubility: ${en(v)} g per 100 g of water)`,
        ),
        answer: w,
        unit: '%',
        tol: 0.5,
        solution: L(
          `w = ${de(v)} g : (100 g + ${de(v)} g) = ${de(w)} %. Achtung: Die Lösung wiegt 100 g + ${de(v)} g, nicht 100 g.`,
          `w = ${en(v)} g ÷ (100 g + ${en(v)} g) = ${en(w)} %. Careful: the solution weighs 100 g + ${en(v)} g, not 100 g.`,
        ),
        solute: s.id,
      };
    }
    case 'satTemp': {
      const T = pick([20, 30, 40, 50, 60]);
      const v = solubility('kno3', T);
      return {
        kind,
        level: 2,
        text: L(
          `${de(v)} g Kaliumnitrat liegen in 100 g Wasser. Ab welcher Temperatur (°C) ist alles gelöst? Lies an der Löslichkeitskurve ab.`,
          `${en(v)} g of potassium nitrate are in 100 g of water. Above what temperature (°C) is everything dissolved? Read it off the solubility curve.`,
        ),
        answer: T,
        unit: '°C',
        tol: 2,
        solution: L(
          `Bei ${T} °C erreicht die Kurve von Kaliumnitrat ${de(v)} g. Darüber passt mehr hinein, darunter bleibt Bodensatz.`,
          `At ${T} °C the potassium nitrate curve reaches ${en(v)} g. Above it more fits in, below it some stays at the bottom.`,
        ),
        solute: 'kno3',
      };
    }
    case 'dynamic': {
      const right = L('Die Teilchen bewegen sich weiter, aber im Mittel gehen gleich viele nach links wie nach rechts.', 'The particles keep moving, but on average as many go left as go right.');
      const { choices, answer } = shuffled(r, right, [
        L('Alle Teilchen bleiben stehen.', 'All particles stop.'),
        L('Die Teilchen sammeln sich wieder auf einer Seite.', 'The particles gather on one side again.'),
        L('Die Farbstoffteilchen lösen sich auf.', 'The dye particles disappear.'),
      ]);
      return {
        kind,
        level: 2,
        text: L(
          'Nach einiger Zeit ist der Farbstoff überall gleich verteilt. Was passiert jetzt mit den Teilchen?',
          'After a while the dye is spread evenly everywhere. What happens to the particles now?',
        ),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}) Die Teilchenbewegung hört nie auf. Weil überall gleich viele Farbstoffteilchen sind, ändert sich die Verteilung aber nicht mehr.`,
          `(${answer}) Particle motion never stops. Because there are equally many dye particles everywhere, the distribution no longer changes.`,
        ),
        solute: 'zucker',
      };
    }
  }
  throw new Error('unknown task');
}

export function parseAnswer(input: string): number | null {
  let s = input.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/°C$|g$|%$/i, '');
  if (!s) return null;
  s = s.replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: SolveTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  return Math.abs(x - task.answer) <= task.tol + 1e-9;
}
