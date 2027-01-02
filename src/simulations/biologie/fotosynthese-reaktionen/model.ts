/**
 * Die Reaktionen der Fotosynthese: Bilanzen der Lichtreaktionen und des Calvin-Zyklus,
 * Weg des markierten Sauerstoffs, nachgebildete Farbstoffkurven und ein C3/C4-Modell.
 */

/* ---------- Lichtreaktionen (nichtzyklischer Elektronentransport) ---------- */

export interface LightBalance {
  /** Elektronen vom Wasser zum NADP⁺ */
  electrons: number;
  /** aufgenommene Lichtquanten (je Elektron eines an jedem Fotosystem) */
  photons: number;
  water: number;
  o2: number;
  nadph: number;
  /** zusätzliche Protonen im Innenraum: aus der Wasserspaltung und vom Elektronentransport */
  hWater: number;
  hPump: number;
  /** ATP, das diese Protonen ergeben (14 H⁺ je 3 ATP, Modellwert) */
  atp: number;
}

/** Stand nach `steps` Schritten; je Schritt wird ein Wassermolekül gespalten (2 Elektronen) */
export function lightBalance(steps: number, light = true, poison = false): LightBalance {
  const s = light && !poison ? Math.max(0, Math.round(steps)) : 0;
  return { electrons: 2 * s, photons: 4 * s, water: s, o2: Math.floor(s / 2), nadph: s, hWater: 2 * s, hPump: 4 * s, atp: (6 * s * 3) / 14 };
}

/* ---------- Calvin-Zyklus ---------- */

export interface CalvinBalance {
  turns: number;
  co2: number;
  /** ATP gesamt, davon für Reduktion und Rückbildung */
  atp: number;
  atpReduce: number;
  atpRegen: number;
  nadph: number;
  /** G3P, die den Zyklus verlassen haben */
  g3p: number;
  /** C-Atome, die noch auf das nächste G3P warten */
  waiting: number;
}

export function calvinBalance(turns: number, light = true): CalvinBalance {
  const n = light ? Math.max(0, Math.round(turns)) : 0;
  return { turns: n, co2: n, atp: 3 * n, atpReduce: 2 * n, atpRegen: n, nadph: 2 * n, g3p: Math.floor(n / 3), waiting: n % 3 };
}

/** Moleküle und C-Atome bei drei Umdrehungen, an den Stationen des Kreises */
export const CYCLE = {
  rubp: { count: 3, c: 5 },
  co2: { count: 3, c: 1 },
  pga: { count: 6, c: 3 },
  g3p: { count: 6, c: 3 },
  out: { count: 1, c: 3 },
  back: { count: 5, c: 3 },
} as const;

/** Bedarf je Molekül Glucose */
export const perGlucose = (glucose = 1): CalvinBalance => calvinBalance(6 * glucose);

/* ---------- Markierter Sauerstoff ---------- */

export type Marked = 'wasser' | 'co2';
export type OSource = 'wasser' | 'co2';
export type OTarget = 'o2' | 'zucker' | 'neuwasser';

/**
 * 6 CO₂ + 12 H₂O → C₆H₁₂O₆ + 6 O₂ + 6 H₂O: wohin die Sauerstoffatome gehen.
 * Der Sauerstoff des Gases stammt ganz aus dem Wasser.
 */
export const OXYGEN_FLOW: readonly { from: OSource; to: OTarget; atoms: number }[] = [
  { from: 'wasser', to: 'o2', atoms: 12 },
  { from: 'co2', to: 'zucker', atoms: 6 },
  { from: 'co2', to: 'neuwasser', atoms: 6 },
];
export const markedIn = (m: Marked, to: OTarget): number => OXYGEN_FLOW.filter((f) => f.from === m && f.to === to).reduce((s, f) => s + f.atoms, 0);
/** Masse von O₂ mit ¹⁶O oder ¹⁸O */
export const o2Mass = (m: Marked): number => (markedIn(m, 'o2') ? 36 : 32);

/* ---------- Farbstoffe ---------- */

export type Pigment = 'a' | 'b' | 'car';
export const PIGMENTS: readonly Pigment[] = ['a', 'b', 'car'];
export const NM_MIN = 400;
export const NM_MAX = 700;

/** Glockenkurven [Lage in nm, Höhe, Breite]; nachgebildet, keine Messdaten */
const PEAKS: Record<Pigment, readonly (readonly [number, number, number])[]> = {
  a: [[430, 1, 17], [615, 0.12, 20], [662, 0.8, 13]],
  b: [[453, 1, 17], [595, 0.08, 18], [642, 0.55, 13]],
  car: [[425, 0.4, 18], [450, 0.75, 20], [480, 0.6, 15]],
};
export const absorb = (p: Pigment, nm: number): number => Math.min(1, PEAKS[p].reduce((s, [m, h, w]) => s + h * Math.exp(-(((nm - m) / w) ** 2) / 2), 0));

const raw = (nm: number): number => 0.5 * absorb('a', nm) + 0.35 * absorb('b', nm) + 0.25 * absorb('car', nm);
const RAW_MAX = Math.max(...Array.from({ length: NM_MAX - NM_MIN + 1 }, (_, i) => raw(NM_MIN + i)));
/** Wirkung auf die Sauerstoffbildung (0 … 1); auch grünes Licht wirkt ein wenig */
export const action = (nm: number): number => 0.12 + (0.88 * raw(nm)) / RAW_MAX;

export type Band = 'carotin' | 'chla' | 'chlb' | 'xantho';
/** Laufhöhe als Anteil der Laufmittelfront (Papier, unpolares Laufmittel; Modellwerte) */
export const RF: Readonly<Record<Band, number>> = { carotin: 0.93, chla: 0.6, chlb: 0.43, xantho: 0.27 };

/* ---------- C3 und C4 ---------- */

export type Plant = 'c3' | 'c4';
export const T_MIN = 10;
export const T_MAX = 45;
const OPT: Record<Plant, { t: number; max: number; cold: number; warm: number; k: number }> = {
  c3: { t: 25, max: 100, cold: 14, warm: 9, k: 0.5 },
  c4: { t: 35, max: 130, cold: 14, warm: 8, k: 0.12 },
};

/** CO₂-Aufnahme bei viel Licht in Modelleinheiten; `open` = Öffnung der Spalten in Prozent */
export function uptake(p: Plant, t: number, open: number): number {
  const o = OPT[p];
  const w = t < o.t ? o.cold : o.warm;
  const x = Math.min(100, Math.max(0, open)) / 100;
  return o.max * Math.exp(-(((t - o.t) / w) ** 2)) * ((x / (x + o.k)) * (1 + o.k));
}

/** Wasser in g je g Trockenmasse (Richtwertbereiche); null, wenn die Spalten zu sind */
export function waterPerGram(p: Plant, t: number, open: number): number | null {
  if (open <= 0) return null;
  const u = (Math.min(100, open) / 100 + (Math.min(T_MAX, Math.max(T_MIN, t)) - T_MIN) / (T_MAX - T_MIN)) / 2;
  return p === 'c3' ? 450 + 450 * u : 250 + 100 * u;
}

/** ATP je fixiertem CO₂ */
export const ATP_PER_CO2: Readonly<Record<Plant, number>> = { c3: 3, c4: 5 };
