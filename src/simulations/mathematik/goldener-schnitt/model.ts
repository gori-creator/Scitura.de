/**
 * Rechenlogik zum goldenen Schnitt (ohne Zeichnen): Streckenteilung,
 * Konstruktionen mit Zirkel und Lineal, Rechtecke und Quadrate, Spiralen,
 * Fünfeck, Fibonacci-Folgen, Blattstellung und Nachmessen.
 */

export type Pt = [number, number];

export const PHI = (1 + Math.sqrt(5)) / 2;
/** Kehrwert 1/φ = φ − 1 */
export const INV = PHI - 1;
/** Goldener Winkel in Grad: der kleinere der beiden Teile des Vollwinkels. */
export const GOLDEN_ANGLE = 360 * (1 - INV);

export const dist = (a: Pt, b: Pt): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/* ---------------- Strecke teilen ---------------- */

export interface Division {
  /** Länge links und rechts vom Teilpunkt */
  left: number;
  right: number;
  /** größerer und kleinerer Teil */
  major: number;
  minor: number;
  /** Major : Minor */
  ab: number;
  /** Ganzes : Major */
  whole: number;
}

/** Teilung einer Strecke der Länge `len` beim Anteil `t` (0 < t < 1). */
export function division(len: number, t: number): Division {
  const u = Math.min(0.999, Math.max(0.001, t));
  const left = len * u;
  const right = len - left;
  const major = Math.max(left, right);
  const minor = Math.min(left, right);
  return { left, right, major, minor, ab: major / minor, whole: len / major };
}

/** Sind die beiden Verhältnisse gleich (mit Messtoleranz)? */
export const isGolden = (d: Division, tol = 0.01): boolean => Math.abs(d.ab - d.whole) < tol;

/** Teile eines Ganzen im goldenen Schnitt. */
export const goldenParts = (len: number): { major: number; minor: number } => ({ major: len * INV, minor: len * (1 - INV) });

/* ---------------- Konstruktionen ---------------- */

/** Ein Schritt: was neu gezeichnet wird. */
export interface ArcSpec {
  c: Pt;
  r: number;
  /** Winkel in Radiant, gegen den Uhrzeigersinn */
  from: number;
  to: number;
}

export interface Construction {
  A: Pt;
  B: Pt;
  M: Pt;
  C: Pt;
  D: Pt;
  T: Pt;
  E: Pt;
  arcs: Record<string, ArcSpec>;
}

const angle = (c: Pt, p: Pt): number => Math.atan2(p[1] - c[1], p[0] - c[0]);

/**
 * Innere Teilung: Lot in B mit BC = AB/2, Kreis um C durch B schneidet AC in D,
 * Kreis um A durch D schneidet AB in T. Dann gilt AT : TB = φ.
 */
export function innerConstruction(len: number): Construction {
  const A: Pt = [0, 0];
  const B: Pt = [len, 0];
  const M: Pt = [len / 2, 0];
  const C: Pt = [len, len / 2];
  const AC = dist(A, C);
  const D = lerp(A, C, (AC - len / 2) / AC);
  const T: Pt = [dist(A, D), 0];
  return {
    A,
    B,
    M,
    C,
    D,
    T,
    E: T,
    arcs: {
      cd: { c: C, r: len / 2, from: angle(C, D) + 2 * Math.PI - 0.06, to: 1.5 * Math.PI + 0.06 },
      at: { c: A, r: dist(A, D), from: -0.08, to: angle(A, D) + 0.08 },
    },
  };
}

/**
 * Äußere Teilung: M Mitte von AB, Lot in B mit BC = AB, Kreis um M durch C
 * schneidet die Verlängerung von AB in E. Dann gilt AB : BE = φ und AE : AB = φ.
 */
export function outerConstruction(len: number): Construction {
  const A: Pt = [0, 0];
  const B: Pt = [len, 0];
  const M: Pt = [len / 2, 0];
  const C: Pt = [len, len];
  const r = dist(M, C);
  const E: Pt = [M[0] + r, 0];
  return { A, B, M, C, D: C, T: B, E, arcs: { ce: { c: M, r, from: -0.06, to: angle(M, C) + 0.06 } } };
}

export const CONSTRUCTION_STEPS = 5;

/* ---------------- Rechtecke und Quadrate ---------------- */

export interface Square {
  x: number;
  y: number;
  s: number;
  /** Seite, von der das Quadrat abgeschnitten wurde */
  side: 'left' | 'top' | 'right' | 'bottom';
  /** Viertelkreis: Mittelpunkt, Winkel (Radiant) von `from` nach `to` */
  cx: number;
  cy: number;
  from: number;
  to: number;
}

export interface Rest {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Cutting {
  squares: Square[];
  /** Rest nach jedem Schnitt */
  rests: Rest[];
  /** Seitenverhältnis lang : kurz des Ausgangsrechtecks und jedes Rests */
  ratios: number[];
  /** `true`, wenn nichts mehr übrig bleibt (rationales Seitenverhältnis) */
  done: boolean;
}

const EPS = 1e-9;
export const aspect = (w: number, h: number): number => Math.max(w, h) / Math.min(w, h);

/**
 * Schneidet von einem Rechteck [0, w] × [0, h] (y nach unten) immer das größte
 * Quadrat ab. Querschnitte wechseln zwischen links und rechts, Längsschnitte
 * zwischen oben und unten; im goldenen Rechteck entsteht so die bekannte Spirale.
 */
export function cutSquares(w: number, h: number, depth: number): Cutting {
  let x = 0;
  let y = 0;
  let wide = 0;
  let tall = 0;
  const squares: Square[] = [];
  const rests: Rest[] = [];
  const ratios = [aspect(w, h)];
  const P = Math.PI;
  let done = false;
  for (let k = 0; k < depth; k++) {
    if (w < EPS || h < EPS) {
      done = true;
      break;
    }
    if (w >= h - EPS) {
      const s = h;
      if (wide % 2 === 0) {
        squares.push({ x, y, s, side: 'left', cx: x + s, cy: y + s, from: P, to: 1.5 * P });
        x += s;
      } else {
        squares.push({ x: x + w - s, y, s, side: 'right', cx: x + w - s, cy: y, from: 0, to: P / 2 });
      }
      w -= s;
      wide++;
    } else {
      const s = w;
      if (tall % 2 === 0) {
        squares.push({ x, y, s, side: 'top', cx: x, cy: y + s, from: 1.5 * P, to: 2 * P });
        y += s;
      } else {
        squares.push({ x, y: y + h - s, s, side: 'bottom', cx: x + s, cy: y + h - s, from: P / 2, to: P });
      }
      h -= s;
      tall++;
    }
    if (w < EPS || h < EPS) done = true;
    else {
      rests.push({ x, y, w, h });
      ratios.push(aspect(w, h));
    }
    if (done) break;
  }
  return { squares, rests, ratios, done };
}

export const RATIOS = {
  gold: { w: PHI, h: 1 },
  a4: { w: 297, h: 210 },
  v169: { w: 16, h: 9 },
  v43: { w: 4, h: 3 },
  v32: { w: 3, h: 2 },
} as const;
export type RatioId = keyof typeof RATIOS;

/** Punkt eines Viertelkreises (y nach unten, Winkel wie auf dem Bildschirm). */
export const arcPoint = (q: Pick<Square, 'cx' | 'cy' | 's'>, a: number): Pt => [q.cx + q.s * Math.cos(a), q.cy + q.s * Math.sin(a)];

/**
 * Logarithmische goldene Spirale zum goldenen Rechteck: Sie geht durch die
 * Anfangspunkte aller Viertelkreise, wird mit jeder Vierteldrehung um den Faktor
 * 1/φ kleiner und läuft auf den Punkt `o` zu.
 */
export function logSpiral(): { o: Pt; start: Pt; points: (turns: number, steps?: number) => Pt[] } {
  const sq = cutSquares(PHI, 1, 3).squares;
  // Anfang der Viertelkreise 1 und 2; die Drehstreckung bildet Punkt k auf k+1 ab.
  const p0 = arcPoint(sq[0]!, sq[0]!.from);
  const p1 = arcPoint(sq[1]!, sq[1]!.from);
  // c = i/φ als komplexe Zahl (Drehung um 90° im Bildschirmsinn, Stauchung 1/φ)
  const cr = 0;
  const ci = INV;
  // o = (p1 − c·p0) / (1 − c)
  const nx = p1[0] - (cr * p0[0] - ci * p0[1]);
  const ny = p1[1] - (cr * p0[1] + ci * p0[0]);
  const dr = 1 - cr;
  const di = -ci;
  const den = dr * dr + di * di;
  const o: Pt = [(nx * dr + ny * di) / den, (ny * dr - nx * di) / den];
  const rx = p0[0] - o[0];
  const ry = p0[1] - o[1];
  return {
    o,
    start: p0,
    points: (turns, steps = 24) => {
      const out: Pt[] = [];
      const n = Math.max(1, Math.round(turns * 4 * steps));
      for (let i = 0; i <= n; i++) {
        const q = i / steps; // Vierteldrehungen
        const a = (q * Math.PI) / 2;
        const f = INV ** q;
        out.push([o[0] + f * (rx * Math.cos(a) - ry * Math.sin(a)), o[1] + f * (rx * Math.sin(a) + ry * Math.cos(a))]);
      }
      return out;
    },
  };
}

/** Wachstum der goldenen Spirale je voller Umdrehung. */
export const SPIRAL_PER_TURN = PHI ** 4;

/* ---------------- Fünfeck ---------------- */

export interface Pentagon {
  /** Ecken, die erste oben, im Uhrzeigersinn (y nach unten) */
  v: Pt[];
  /** Ecken des inneren Fünfecks (Schnittpunkte der Diagonalen), gegenüber der Ecke mit gleichem Index */
  inner: Pt[];
  side: number;
  diagonal: number;
}

const circle = (r: number, deg: number): Pt => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];

/** Schnittpunkt der Geraden ab und cd. */
export function intersect(a: Pt, b: Pt, c: Pt, d: Pt): Pt {
  const den = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]);
  const t = ((a[0] - c[0]) * (c[1] - d[1]) - (a[1] - c[1]) * (c[0] - d[0])) / den;
  return lerp(a, b, t);
}

/** Regelmäßiges Fünfeck mit Umkreisradius `r` um den Ursprung. */
export function pentagon(r = 1): Pentagon {
  const v = [0, 1, 2, 3, 4].map((i) => circle(r, -90 + 72 * i));
  // innerer Punkt i liegt gegenüber von Ecke i: Schnitt der Diagonalen (i+1, i+3) und (i+4, i+2)
  const inner = [0, 1, 2, 3, 4].map((i) => intersect(v[(i + 1) % 5]!, v[(i + 3) % 5]!, v[(i + 4) % 5]!, v[(i + 2) % 5]!));
  return { v, inner, side: dist(v[0]!, v[1]!), diagonal: dist(v[0]!, v[2]!) };
}

/** Innenwinkel bei `b` im Dreieck a-b-c in Grad. */
export function angleAt(a: Pt, b: Pt, c: Pt): number {
  const u: Pt = [a[0] - b[0], a[1] - b[1]];
  const w: Pt = [c[0] - b[0], c[1] - b[1]];
  return (Math.acos((u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w))) * 180) / Math.PI;
}

/**
 * Goldene Dreiecke: gleichschenklig mit 36° an der Spitze. Die Winkelhalbierende
 * eines Basiswinkels schneidet ein kleineres goldenes Dreieck ab.
 * Liefert die Ecken (Spitze, Basis links, Basis rechts) und die Teilpunkte.
 */
export function goldenTriangles(depth: number, base = 1): { tri: [Pt, Pt, Pt]; d: Pt }[] {
  const h = (base * PHI) * Math.cos((18 * Math.PI) / 180);
  let top: Pt = [0, -h];
  let l: Pt = [-base / 2, 0];
  let r: Pt = [base / 2, 0];
  const out: { tri: [Pt, Pt, Pt]; d: Pt }[] = [];
  for (let k = 0; k < depth; k++) {
    // Winkelhalbierende von l trifft den Schenkel top-r in d mit top-d = base (= l-r)
    const d = lerp(r, top, dist(l, r) / PHI / dist(r, top));
    out.push({ tri: [top, l, r], d });
    // neues goldenes Dreieck: Spitze l, Basis r-d
    [top, l, r] = [l, r, d];
  }
  return out;
}

/* ---------------- Fibonacci ---------------- */

/** Folge mit F(1) = a, F(2) = b und jedem weiteren Glied als Summe der zwei davor. */
export function fibonacci(n: number, a = 1, b = 1): number[] {
  const f = [a, b];
  while (f.length < n) f.push(f[f.length - 1]! + f[f.length - 2]!);
  return f.slice(0, Math.max(0, n));
}

/** Quotienten F(k+1) : F(k) für k = 1 … n−1. */
export function quotients(n: number, a = 1, b = 1): number[] {
  const f = fibonacci(n, a, b);
  return f.slice(1).map((x, i) => x / f[i]!);
}

/** Kettenbruch 1 + 1/(1 + 1/(1 + …)) mit `depth` Bruchstrichen als gekürzter Bruch. */
export function continued(depth: number): { p: number; q: number; value: number } {
  let p = 1;
  let q = 1;
  for (let i = 0; i < depth; i++) [p, q] = [p + q, p];
  return { p, q, value: p / q };
}

/* ---------------- Blattstellung ---------------- */

/** Kern k = 1 … n bei Winkelschritt `deg`; Abstand zur Mitte wächst mit √k (gleiche Fläche je Kern). */
export function phyllotaxis(n: number, deg: number): Pt[] {
  return Array.from({ length: n }, (_, i) => {
    const k = i + 1;
    const r = Math.sqrt(k);
    const a = (k * deg * Math.PI) / 180;
    return [r * Math.cos(a), r * Math.sin(a)] as Pt;
  });
}

export interface Spacing {
  /** kleinster Abstand zweier Kerne (Kernabstand 1 = Ring) */
  min: number;
  /** häufigste Nummerndifferenzen zum nächsten Nachbarn im äußeren Teil (die sichtbaren Spiralen) */
  arms: number[];
}

/** Wie dicht liegen die Kerne, und welche Spiralen sieht man außen? */
export function spacing(n: number, deg: number): Spacing {
  const p = phyllotaxis(n, deg);
  let min = Infinity;
  const count = new Map<number, number>();
  for (let i = 0; i < p.length; i++) {
    let best = Infinity;
    let diff = 0;
    for (let j = 0; j < p.length; j++) {
      if (i === j) continue;
      const d = dist(p[i]!, p[j]!);
      if (d < best) {
        best = d;
        diff = Math.abs(i - j);
      }
    }
    min = Math.min(min, best);
    if (i >= n * 0.6 && i < n * 0.9) count.set(diff, (count.get(diff) ?? 0) + 1);
  }
  const arms = [...count.entries()]
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .slice(0, 2)
    .map(([d]) => d)
    .sort((a, b) => a - b);
  return { min, arms };
}

export const isFibonacci = (k: number): boolean => fibonacci(30).includes(k);

/* ---------------- Nachmessen ---------------- */

export interface Measured {
  /** längere und kürzere Seite */
  long: number;
  short: number;
  unit: 'mm' | 'cm' | 'm';
  /** Nachkommastellen der angezeigten Längen */
  d: number;
  /** Literaturwert, nicht selbst nachprüfbar (als Entwurf gekennzeichnet) */
  draft?: boolean;
}

export const MEASURES = {
  karte: { long: 85.6, short: 53.98, unit: 'mm', d: 2 },
  a4: { long: 297, short: 210, unit: 'mm', d: 0 },
  breitbild: { long: 160, short: 90, unit: 'cm', d: 0 },
  monitor: { long: 48, short: 30, unit: 'cm', d: 0 },
  foto: { long: 150, short: 100, unit: 'mm', d: 0 },
  grundriss: { long: 69.5, short: 30.88, unit: 'm', d: 2, draft: true },
  front: { long: 30.88, short: 13.72, unit: 'm', d: 2, draft: true },
  giebel: { long: 30.88, short: 18, unit: 'm', d: 0, draft: true },
  pyramide: { long: 186.4, short: 115.2, unit: 'm', d: 1, draft: true },
} as const satisfies Record<string, Measured>;
export type MeasureId = keyof typeof MEASURES;

/** Abweichung eines Verhältnisses von φ in Prozent (mit Vorzeichen). */
export const deviation = (q: number): number => (100 * (q - PHI)) / PHI;

/** Spanne des Quotienten, wenn jede Länge um bis zu ±`percent` % daneben liegt. */
export function range(long: number, short: number, percent: number): { lo: number; hi: number } {
  const e = percent / 100;
  return { lo: (long * (1 - e)) / (short * (1 + e)), hi: (long * (1 + e)) / (short * Math.max(EPS, 1 - e)) };
}

/** Wachstum des Nautilus-Gehäuses je voller Umdrehung (Literaturwert, Entwurf). */
export const NAUTILUS_PER_TURN = 3;
