/** Rechenmodelle „Bau der Biomembran“. Ohne Zeichnen; alle Zahlen außer den Literaturangaben sind Modellwerte. */
import { seededRandom } from '../../../sim-core';

/* ---------- Selbstorganisation ---------- */
export type Form = '1' | '2';
export type Medium = 'w' | 'oel';
export type Structure = 'mizelle' | 'doppel' | 'blaeschen' | 'invers';

export const N_MIN = 16;
export const N_MAX = 64;
/** ab dieser Zahl schließt sich im Modell das Stück Doppelschicht zum Bläschen */
export const VESICLE_FROM = 48;

export function structure(n: number, form: Form, medium: Medium): Structure {
  if (medium === 'oel') return 'invers';
  if (form === '1') return 'mizelle';
  return n >= VESICLE_FROM ? 'blaeschen' : 'doppel';
}

/** höchstens so viele Lipide je Kugel (Modell) */
export const PER_BALL = { mizelle: 16, invers: 14 } as const;

/** Lipide je Kugel, Summe genau n */
export function split(n: number, per: number): number[] {
  const k = Math.max(1, Math.ceil(n / per));
  return Array.from({ length: k }, (_, i) => Math.floor(n / k) + (i < n % k ? 1 : 0));
}

/** Abstand der Köpfe und Dicke der Schicht in Kopfradien */
export const SPACING = 2.05;
export const WALL = 4.6;

/** Bläschen: Lipide außen und innen, Radien in Kopfradien */
export function vesicle(n: number): { outer: number; inner: number; ro: number; ri: number } {
  const sum = (n * SPACING) / (2 * Math.PI);
  const ro = (sum + WALL) / 2;
  const outer = Math.round((ro * 2 * Math.PI) / SPACING);
  return { outer, inner: n - outer, ro, ri: ro - WALL };
}

/* ---------- Transport ---------- */
export const STUFFS = ['o2', 'co2', 'h2o', 'glc', 'na', 'k', 'pumpe'] as const;
export type Stuff = (typeof STUFFS)[number];
export type Route = 'lipid' | 'wasserkanal' | 'carrier' | 'kanal' | 'pumpe' | 'keiner';
export const PASSIVE = STUFFS.slice(0, 6) as readonly Exclude<Stuff, 'pumpe'>[];

/** typische Richtung des Gefälles (Teilchen außen und innen im Bild) */
export const TYPICAL: Record<Exclude<Stuff, 'pumpe'>, readonly [number, number]> = {
  o2: [12, 4],
  co2: [4, 12],
  h2o: [12, 8],
  glc: [12, 3],
  na: [12, 3],
  k: [3, 12],
};
export const COUNT_MAX = 14;

export function route(s: Stuff, proteins: boolean): Route {
  if (s === 'pumpe') return 'pumpe';
  if (s === 'o2' || s === 'co2') return 'lipid';
  if (s === 'h2o') return proteins ? 'wasserkanal' : 'lipid';
  if (!proteins) return 'keiner';
  return s === 'glc' ? 'carrier' : 'kanal';
}

/** Richtung des Nettotransports: 1 nach innen, −1 nach außen, 0 keiner */
export function net(s: Stuff, outside: number, inside: number, proteins: boolean): -1 | 0 | 1 {
  if (route(s, proteins) === 'keiner') return 0;
  return outside > inside ? 1 : outside < inside ? -1 : 0;
}

/** Durchlässigkeit der reinen Lipidschicht, nur als Rangfolge (4 = leicht, 0 = praktisch nicht) */
export const PERMEABILITY: Record<Exclude<Stuff, 'pumpe'>, number> = { o2: 4, co2: 4, h2o: 2, glc: 1, na: 0, k: 0 };

/** Natrium-Kalium-Pumpe: Ionen je gespaltenem ATP */
export const PUMP = { naOut: 3, kIn: 2, atp: 1 } as const;
export const PUMP_STEPS = 5;

/** Wo sind die Ionen der Pumpe im Schritt? */
export function pumpState(step: number): { open: 'innen' | 'aussen'; na: 'innen' | 'pumpe' | 'aussen'; k: 'aussen' | 'pumpe' | 'innen'; atp: 'atp' | 'p' | 'adp' } {
  switch (step) {
    case 0:
      return { open: 'innen', na: 'pumpe', k: 'aussen', atp: 'atp' };
    case 1:
      return { open: 'innen', na: 'pumpe', k: 'aussen', atp: 'p' };
    case 2:
      return { open: 'aussen', na: 'aussen', k: 'aussen', atp: 'p' };
    case 3:
      return { open: 'aussen', na: 'aussen', k: 'pumpe', atp: 'adp' };
    default:
      return { open: 'innen', na: 'aussen', k: 'innen', atp: 'adp' };
  }
}

/* ---------- Beweglichkeit ---------- */
export const T_MINUTES = 60;

const sig = (x: number): number => 1 / (1 + Math.exp(-x));

/**
 * Beweglichkeit 0…1 (Modell). `ung`: Anteil ungesättigter Fettsäureschwänze in %.
 * Cholesterin verbreitert den Übergang und dämpft bei Wärme.
 */
export function mobility(temp: number, ung: number, chol: boolean): number {
  const tm = 15 - (ung - 50) / 5;
  const s = sig((temp - tm) / (chol ? 8 : 3));
  return chol ? 0.75 * s : s;
}

/**
 * Zeitkonstante der Vermischung in Minuten; bei 37 °C, 50 % und Cholesterin 17 min.
 * Hoch 3: unter etwa 15 °C passiert kaum etwas (Frye und Edidin), Werte gewählt.
 */
export function tau(temp: number, ung: number, chol: boolean): number {
  return 17 * (mobility(37, 50, true) / mobility(temp, ung, chol)) ** 3;
}

/** Anteil der Durchmischung 0…1 nach `minutes` Minuten */
export const mixing = (minutes: number, temp: number, ung: number, chol: boolean): number => 1 - Math.exp(-minutes / tau(temp, ung, chol));

/** mittlerer Weg in µm nach t Sekunden (Diffusion in der Fläche, D = 1 µm²/s) */
export const way = (seconds: number, d = 1): number => Math.sqrt(4 * d * seconds);

export const PROTEINS_PER_CELL = 24;

/** Plätze der Proteine in der Kreisfläche (Radius 1): Start in der eigenen Hälfte, Ziel irgendwo. */
export function proteinPlaces(): { side: 0 | 1; x0: number; y0: number; x1: number; y1: number }[] {
  const r = seededRandom(411);
  // Sonnenblumenmuster: gleichmäßig, ohne Überdeckung
  const spot = (i: number, n: number) => {
    const rad = Math.sqrt((i + 0.5) / n);
    const a = i * 2.399963;
    return { x: rad * Math.cos(a), y: rad * Math.sin(a) };
  };
  const n = 2 * PROTEINS_PER_CELL;
  const all = Array.from({ length: n }, (_, i) => spot(i, n));
  const start = [...all].sort((a, b) => a.x - b.x);
  const goal = [...all];
  for (let i = goal.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [goal[i], goal[j]] = [goal[j]!, goal[i]!];
  }
  return start.map((s, i) => ({ side: i < PROTEINS_PER_CELL ? 0 : 1, x0: s.x, y0: s.y, x1: goal[i]!.x, y1: goal[i]!.y }));
}

/* ---------- Rote Bete ---------- */
export const BETE_T = { min: 20, max: 80 } as const;
/** Farbaustritt 0…1 (Modellkurve, Werte gewählt) */
export const leak = (temp: number): number => 1 / (1 + Math.exp((58 - temp) / 4));
/** Temperaturen, die dem Foto des Versuchs zugeordnet sind (Modellwerte) */
export const PHOTO_T = [40, 52, 60, 70] as const;

/** gemessene Temperaturen aus dem Text „20.40.60“ */
export function points(text: string): number[] {
  const out = new Set<number>();
  for (const p of text.split('.')) {
    const x = Number(p);
    if (p !== '' && Number.isInteger(x) && x >= BETE_T.min && x <= BETE_T.max) out.add(x);
  }
  return [...out].sort((a, b) => a - b);
}
export const MAX_POINTS = 8;
export function addPoint(text: string, temp: number): string {
  const p = points(text);
  if (p.includes(temp)) return p.join('.');
  return points([...p.slice(-(MAX_POINTS - 1)), temp].join('.')).join('.');
}

/* ---------- Membranmodelle ---------- */
export const YEARS = ['1925', '1935', '1972'] as const;
export type Year = (typeof YEARS)[number];
export const FINDINGS = ['film', 'spannung', 'gefrier', 'wasser', 'misch'] as const;
export type Finding = (typeof FINDINGS)[number];
export type Verdict = 'ja' | 'nein' | 'offen';

/** Urteil: Befund (Zeile) gegen Modell */
export const FITS: Record<Finding, Record<Year, Verdict>> = {
  film: { '1925': 'ja', '1935': 'ja', '1972': 'ja' },
  spannung: { '1925': 'nein', '1935': 'ja', '1972': 'ja' },
  gefrier: { '1925': 'nein', '1935': 'nein', '1972': 'ja' },
  wasser: { '1925': 'nein', '1935': 'nein', '1972': 'ja' },
  misch: { '1925': 'offen', '1935': 'offen', '1972': 'ja' },
};
