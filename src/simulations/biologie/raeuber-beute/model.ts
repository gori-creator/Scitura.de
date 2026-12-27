/**
 * Rechenlogik „Räuber und Beute“ ohne Zeichnen.
 * Kurven: Lotka-Volterra, Beute N' = r·N·(1 − N/K) − a·N·P, Räuber P' = e·a·N·P − m·P.
 * Lebensraum: dieselben Regeln mit einzelnen Tieren und Zufall.
 */
export type Rand = () => number;

/** aus vier gefressenen Hasen wird im Modell ein junger Fuchs */
export const EFF = 0.25;
export const STD = { r: 0.5, a: 0.02, m: 0.4 } as const;
export const YEARS = 60;
export const DT = 0.05;

export interface LV {
  r: number;
  a: number;
  m: number;
  /** Grenze durch die Nahrung; 0 = keine */
  K: number;
  n0: number;
  p0: number;
  /** ab Jahr `at` werden beide Arten zusätzlich mit der Rate d vermindert */
  d?: number;
  at?: number;
}
export interface Run {
  n: number[];
  p: number[];
}

/** Runge-Kutta mit festem Schritt */
export function run(o: LV, years = YEARS): Run {
  const n = [o.n0];
  const p = [o.p0];
  const steps = Math.round(years / DT);
  for (let i = 0; i < steps; i++) {
    const d = o.d && i * DT >= (o.at ?? 0) - 1e-9 ? o.d : 0;
    const f = (x: number, y: number): [number, number] => [o.r * x * (1 - (o.K ? x / o.K : 0)) - o.a * x * y - d * x, EFF * o.a * x * y - o.m * y - d * y];
    const x = n[i]!;
    const y = p[i]!;
    const [k1, l1] = f(x, y);
    const [k2, l2] = f(x + (DT / 2) * k1, y + (DT / 2) * l1);
    const [k3, l3] = f(x + (DT / 2) * k2, y + (DT / 2) * l2);
    const [k4, l4] = f(x + DT * k3, y + DT * l3);
    n.push(Math.max(0, x + (DT / 6) * (k1 + 2 * k2 + 2 * k3 + k4)));
    p.push(Math.max(0, y + (DT / 6) * (l1 + 2 * l2 + 2 * l3 + l4)));
  }
  return { n, p };
}

/** Gleichgewicht; ohne Nahrungsgrenze zugleich der Mittelwert über eine volle Periode */
export function balance(o: Pick<LV, 'r' | 'a' | 'm' | 'K'> & { d?: number }): { n: number; p: number } {
  const d = o.d ?? 0;
  const n = (o.m + d) / (EFF * o.a);
  if (o.K && n >= o.K * (1 - d / o.r)) return { n: o.K * Math.max(0, 1 - d / o.r), p: 0 };
  return { n, p: (o.r * (1 - (o.K ? n / o.K : 0)) - d) / o.a };
}

/** Wert zur Zeit t */
export function at(list: readonly number[], t: number): number {
  const x = Math.max(0, Math.min(list.length - 1, t / DT));
  const i = Math.floor(x);
  const j = Math.min(list.length - 1, i + 1);
  return list[i]! + (list[j]! - list[i]!) * (x - i);
}

/** Zeitpunkte der Gipfel, ab `from` */
export function peaks(list: readonly number[], from = 0): number[] {
  const out: number[] = [];
  for (let i = Math.max(1, Math.ceil(from / DT)); i < list.length - 1; i++) if (list[i]! > list[i - 1]! && list[i]! >= list[i + 1]!) out.push(i * DT);
  return out;
}

/* ---------- Lebensraum mit einzelnen Tieren ---------- */
export const WILD = { years: 40, hares: 40, foxes: 12, K: 160, hidden: 15 } as const;

export interface Animal {
  born: number;
  died: number;
  /** Zahl für Weg und Platz */
  seed: number;
  /** Hase: Fuchs, der ihn fängt */
  by?: number;
}
export interface Wild {
  hares: Animal[];
  foxes: Animal[];
  n: number[];
  p: number[];
}

function poisson(mean: number, rand: Rand): number {
  const end = Math.exp(-mean);
  let k = 0;
  let q = 1;
  do {
    k++;
    q *= rand();
  } while (q > end);
  return k - 1;
}

/**
 * Geburten, Tod und Fang als Zufallsereignisse in kleinen Zeitschritten. Mit Verstecken sind
 * 15 Hasen für Füchse nicht zu finden.
 */
export function wild(n0: number, p0: number, cover: boolean, rand: Rand): Wild {
  const a = STD.r / WILD.foxes;
  const young = STD.m / WILD.hares / a;
  const hares: Animal[] = [];
  const foxes: Animal[] = [];
  const add = (list: Animal[], t: number) => list.push({ born: t, died: Infinity, seed: rand() });
  for (let i = 0; i < n0; i++) add(hares, -1);
  for (let i = 0; i < p0; i++) add(foxes, -1);
  let H = hares.map((_, i) => i);
  let F = foxes.map((_, i) => i);
  const n = [n0];
  const p = [p0];
  const take = (list: number[]): number => list.splice(Math.floor(rand() * list.length) % list.length, 1)[0]!;
  for (let i = 0; i < Math.round(WILD.years / DT); i++) {
    const t = i * DT + rand() * DT;
    const grow = STD.r * H.length * (1 - H.length / WILD.K) * DT;
    if (grow > 0)
      for (let k = poisson(grow, rand); k > 0; k--) {
        add(hares, t);
        H.push(hares.length - 1);
      }
    else for (let k = Math.min(H.length, poisson(-grow, rand)); k > 0; k--) hares[take(H)]!.died = t;
    const free = Math.max(0, H.length - (cover ? WILD.hidden : 0));
    const caught = Math.min(free, poisson(a * F.length * free * DT, rand));
    for (let k = 0; k < caught; k++) {
      const h = hares[take(H)]!;
      h.died = t;
      h.by = F[Math.floor(rand() * F.length) % F.length]!;
      if (rand() < young) {
        add(foxes, t);
        F.push(foxes.length - 1);
      }
    }
    for (let k = Math.min(F.length, poisson(STD.m * F.length * DT, rand)); k > 0; k--) foxes[take(F)]!.died = t;
    H = [...H];
    F = [...F];
    n.push(H.length);
    p.push(F.length);
  }
  return { hares, foxes, n, p };
}

/* ---------- Luchs und Schneeschuhhase: vereinfachte Kurven, keine Messwerte ---------- */
const TOPS = [
  [4, 82],
  [14, 100],
  [23.5, 74],
  [33.5, 92],
] as const;
const bump = (x: number, w1: number, w2: number): number => Math.exp(-((x / (x < 0 ? w1 : w2)) ** 2));
export const hareIndex = (t: number): number => 7 + TOPS.reduce((s, [y, h]) => s + h * 0.92 * bump(t - y, 3, 2.3), 0);
export const lynxIndex = (t: number): number => 5 + TOPS.reduce((s, [y, h]) => s + h * 0.52 * bump(t - y - 1.6, 2.8, 2.5), 0);
