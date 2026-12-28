/**
 * Rechenlogik „Natürliche Selektion“ ohne Zeichnen.
 * Falterfarbe: ein Gen, Allel D (dunkel) dominant über d (hell). Genotypen nach Hardy-Weinberg,
 * Auslese nach der sichtbaren Farbe, nächste Generation aus den Überlebenden.
 */
export type Rand = () => number;

export const GENS = 40;
export const FORM_GENS = 10;

/** Anteil dunkler Tiere bei Häufigkeit p des dunklen Allels */
export const darkShare = (p: number): number => 1 - (1 - p) * (1 - p);

/** Häufigkeit des dunklen Allels in der nächsten Generation; Überleben hell wL, dunkel wD */
export function nextP(p: number, wL: number, wD: number): number {
  const q = 1 - p;
  const mean = wD * (1 - q * q) + wL * q * q;
  return mean > 0 ? (wD * p) / mean : p;
}

/** zufällige Ziehung von 2N Allelen */
export function draw(p: number, N: number, rand: Rand): number {
  if (p <= 0 || p >= 1) return p;
  let k = 0;
  for (let i = 0; i < 2 * N; i++) if (rand() < p) k++;
  return k / (2 * N);
}

export interface Course {
  p0: number;
  wL: number;
  wD: number;
  /** ab dieser Generation sind die Überlebenswerte vertauscht; 0 = nie */
  change: number;
  /** Zahl der Tiere; 0 = sehr groß, ohne Zufall */
  N: number;
}

/** Häufigkeit des dunklen Allels in den Generationen 0…GENS */
export function course(c: Course, rand: Rand): number[] {
  const out = [c.p0];
  for (let g = 0; g < GENS; g++) {
    const swap = c.change > 0 && g >= c.change;
    let p = nextP(out[g]!, swap ? c.wD : c.wL, swap ? c.wL : c.wD);
    if (c.N > 0) p = draw(p, c.N, rand);
    out.push(p);
  }
  return out;
}

/** Wert zwischen zwei Generationen (für die Bewegung) */
export function at(list: readonly number[], x: number): number {
  const i = Math.max(0, Math.min(list.length - 1, Math.floor(x)));
  const j = Math.min(list.length - 1, i + 1);
  return list[i]! + (list[j]! - list[i]!) * (x - i);
}

/** sechs Populationen ohne Vorteil, nur Zufall */
export const ISLANDS = 6;
export function drift(N: number, rand: Rand): number[][] {
  return Array.from({ length: ISLANDS }, () => course({ p0: 0.5, wL: 1, wD: 1, change: 0, N }, rand));
}

/* ---------- Räuber spielen ---------- */
export const HUNT_N = 30;
export const HUNT_EAT = 15;
export interface Moth {
  /** Zahl der dunklen Allele: 0 = hell, 1 oder 2 = dunkel */
  d: 0 | 1 | 2;
  x: number;
  y: number;
  rot: number;
  eaten: boolean;
}
export const isDark = (m: Pick<Moth, 'd'>): boolean => m.d > 0;

function place(genes: readonly (0 | 1 | 2)[], rand: Rand): Moth[] {
  // Plätze auf einem 5 × 6-Raster, leicht verschoben und gemischt
  const slots = Array.from({ length: HUNT_N }, (_, i) => i);
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [slots[i], slots[j]] = [slots[j]!, slots[i]!];
  }
  return genes.map((d, i) => {
    const s = slots[i]!;
    return { d, x: ((s % 5) + 0.5 + (rand() - 0.5) * 0.3) / 5, y: (Math.floor(s / 5) + 0.5 + (rand() - 0.5) * 0.28) / 6, rot: (rand() - 0.5) * 1.5, eaten: false };
  });
}

/** Start: 15 helle und 15 dunkle Falter (dunkles Allel 30 %) */
export function firstMoths(rand: Rand): Moth[] {
  return place(
    Array.from({ length: HUNT_N }, (_, i) => (i < 15 ? 0 : i < 27 ? 1 : 2) as 0 | 1 | 2),
    rand,
  );
}

/** 30 Nachkommen: je zwei zufällige Eltern unter den Überlebenden, je ein zufälliges Allel */
export function offspring(moths: readonly Moth[], rand: Rand): Moth[] {
  const alive = moths.filter((m) => !m.eaten);
  const gene = (m: Moth): number => (rand() < m.d / 2 ? 1 : 0);
  const pick = (): Moth => alive[Math.floor(rand() * alive.length) % alive.length]!;
  return place(
    Array.from({ length: HUNT_N }, () => {
      const a = pick();
      let b = pick();
      for (let k = 0; k < 8 && b === a && alive.length > 1; k++) b = pick();
      return (gene(a) + gene(b)) as 0 | 1 | 2;
    }),
    rand,
  );
}

/** Ein Vogel findet auffällige Falter viermal so leicht wie getarnte. Liefert den nächsten Falter. */
export function birdPick(moths: readonly Moth[], darkBark: boolean, rand: Rand): number {
  const w: number[] = moths.map((m) => (m.eaten ? 0 : isDark(m) === darkBark ? 1 : 4));
  let r = rand() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < w.length; i++) {
    r -= w[i]!;
    if (w[i]! > 0 && r <= 0) return i;
  }
  return moths.findIndex((m) => !m.eaten);
}

/* ---------- Antibiotikum ---------- */
export const CELLS = 160;
export type Phase = 1 | 2 | 3;
/** Zellen in der Schale am Ende einer Phase; das Mittel tötet hier alle empfindlichen Zellen */
export function dish(resistant: number, drug: boolean, phase: Phase): { res: number; sens: number } {
  const sens = CELLS - resistant;
  if (!drug || phase === 1) return { res: resistant, sens };
  if (phase === 2) return { res: resistant, sens: 0 };
  return { res: resistant > 0 ? CELLS : 0, sens: 0 };
}

/* ---------- Formen der Selektion: Schnabelhöhe in mm ---------- */
export type Form = 'stab' | 'richt' | 'auf';
export const FORMS: readonly Form[] = ['stab', 'richt', 'auf'];
export const Z0 = 5;
export const Z1 = 15;
export const ZN = 200;
export const Z_MEAN = 10;
export const zAt = (i: number): number => Z0 + ((Z1 - Z0) * i) / ZN;

/** Überleben je Schnabelhöhe, als Verhältnis (nur Unterschiede zählen) */
export function fitness(f: Form, st: number, z: number): number {
  const d = z - Z_MEAN;
  if (f === 'richt') return Math.exp(0.1 * st * d);
  if (f === 'stab') return Math.exp(-(d * d * st) / 24);
  return 1 - 0.18 * st * Math.exp((-d * d) / 1.4);
}

/** Verteilung (Dichte, Summe · Schritt = 1) nach n Generationen; Start: Mittel 10 mm, Streuung 1 mm */
export function distribution(f: Form, st: number, n: number): number[] {
  const out: number[] = [];
  let sum = 0;
  for (let i = 0; i <= ZN; i++) {
    const z = zAt(i);
    const d = Math.exp(-((z - Z_MEAN) ** 2) / 2) * fitness(f, st, z) ** n;
    out.push(d);
    sum += d;
  }
  const step = (Z1 - Z0) / ZN;
  return out.map((d) => d / (sum * step));
}

export function stats(d: readonly number[]): { mean: number; sd: number; small: number; mid: number; big: number } {
  const step = (Z1 - Z0) / ZN;
  let mean = 0;
  d.forEach((x, i) => (mean += x * zAt(i) * step));
  let v = 0;
  let small = 0;
  let big = 0;
  d.forEach((x, i) => {
    const z = zAt(i);
    v += x * (z - mean) ** 2 * step;
    if (z < 9.3 - 1e-9) small += x * step;
    else if (z > 10.7 + 1e-9) big += x * step;
  });
  return { mean, sd: Math.sqrt(v), small, big, mid: 1 - small - big };
}
