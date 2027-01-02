/**
 * Rechnungen „Vom Einzeller zum Vielzeller“: Tropfen Heuaufguss, Pantoffeltierchen,
 * Amöbe, Zellverbände, Oberfläche und Volumen, Organisationsebenen.
 */

/* ---------- Tropfen Heuaufguss ---------- */
/** Ausschnitt des Tropfens in µm */
export const DROP = { w: 3000, h: 2000 } as const;
/** Durchmesser des Sehfelds in µm */
export const FIELD = 800;
export const CREATURES = ['pantoffeltierchen', 'amoebe', 'euglena', 'kieselalgen'] as const;
export type Creature = (typeof CREATURES)[number];
export const KEY: Record<Creature, string> = { pantoffeltierchen: 'p', amoebe: 'a', euglena: 'e', kieselalgen: 'k' };
/** übliche Länge in µm */
export const LENGTH: Record<Creature, number> = { pantoffeltierchen: 200, amoebe: 425, euglena: 50, kieselalgen: 110 };
/** ab welchem Tag die Lebewesen im Aufguss auftreten (Richtwerte) */
export const DAYS = ['2', '7', '14', '21'] as const;
export type Day = (typeof DAYS)[number];
export const FROM_DAY: Record<Creature, number> = { euglena: 7, pantoffeltierchen: 14, amoebe: 14, kieselalgen: 21 };
export interface Swimmer {
  kind: Creature;
  x: number;
  y: number;
}
export const SWIMMERS: readonly Swimmer[] = [
  { kind: 'pantoffeltierchen', x: 1500, y: 1000 },
  { kind: 'euglena', x: 620, y: 520 },
  { kind: 'amoebe', x: 2380, y: 560 },
  { kind: 'kieselalgen', x: 2250, y: 1560 },
  { kind: 'euglena', x: 1560, y: 380 },
  { kind: 'pantoffeltierchen', x: 640, y: 1480 },
  { kind: 'kieselalgen', x: 1160, y: 1620 },
  { kind: 'amoebe', x: 1020, y: 960 },
];
export const present = (s: Swimmer, day: number): boolean => FROM_DAY[s.kind] <= day;
/** Ort und Richtung zur Zeit t (s): Schwimmer pendeln um ihren Platz, Amöbe und Kieselalgen bleiben fast liegen */
export function swim(s: Swimmer, t: number): { x: number; y: number; a: number } {
  const [rx, ry, w] = s.kind === 'pantoffeltierchen' ? [130, 70, 0.7] : s.kind === 'euglena' ? [60, 35, 0.9] : s.kind === 'amoebe' ? [10, 8, 0.1] : [0, 0, 0];
  const q = t * w + s.x / 300;
  return { x: s.x + rx * Math.cos(q), y: s.y + ry * Math.sin(q), a: w > 0.5 ? Math.atan2(ry * Math.cos(q), -rx * Math.sin(q)) : s.y / 300 };
}
/** Lebewesen nahe der Mitte des Sehfelds */
export function centred(x: number, y: number, day: number, t: number): number | null {
  let best: number | null = null;
  let near = FIELD * 0.3;
  SWIMMERS.forEach((s, i) => {
    if (!present(s, day)) return;
    const p = swim(s, t);
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < near) {
      near = d;
      best = i;
    }
  });
  return best;
}

/* ---------- Pantoffeltierchen ---------- */
export const BEAT = 10;
/** Sekunden zwischen zwei Entleerungen; salt: gelöste Stoffe außen in % des Inneren; null: Stillstand */
export const beatTime = (salt: number): number | null => (salt >= 100 ? null : BEAT / (1 - salt / 100));
/** Weg in der Schwimmrinne (Anteile der Breite und Höhe), Dauer eines Durchgangs in s */
export const LAP = 9;
export const STONE = 0.62;
export function track(t: number, stone: boolean): { x: number; y: number; a: number; act: 'vor' | 'zurueck' | 'drehen' } {
  const u = ((t % LAP) + LAP) % LAP;
  if (!stone) return { x: -0.15 + (1.3 * u) / LAP, y: 0.55, a: 0, act: 'vor' };
  const hit = STONE - 0.19;
  if (u < 3) return { x: -0.15 + ((hit + 0.15) * u) / 3, y: 0.55, a: 0, act: 'vor' };
  if (u < 4.2) return { x: hit - (0.13 * (u - 3)) / 1.2, y: 0.55, a: 0, act: 'zurueck' };
  const turn = -0.62;
  if (u < 5.2) return { x: hit - 0.13, y: 0.55, a: turn * (u - 4.2), act: 'drehen' };
  // schräg nach oben, dann waagerecht weiter
  const s = u - 5.2;
  if (s < 1) return { x: hit - 0.13 + 0.17 * s, y: 0.55 - 0.37 * s, a: turn * (1 - Math.max(0, s - 0.7) / 0.3), act: 'vor' };
  return { x: hit + 0.04 + ((1.15 - hit - 0.04) * (s - 1)) / (LAP - 6.2), y: 0.18, a: 0, act: 'vor' };
}

/* ---------- Amöbe ---------- */
export const PHASES = ['reiz', 'fliessen', 'umschliessen', 'verdauen'] as const;
export type Phase = (typeof PHASES)[number];
/** Ablauf 0 … 100 */
export const phaseOf = (t: number): Phase => (t < 12 ? 'reiz' : t < 50 ? 'fliessen' : t < 72 ? 'umschliessen' : 'verdauen');
const ramp = (t: number, a: number, b: number): number => Math.min(1, Math.max(0, (t - a) / (b - a)));
export const reach = (t: number): number => ramp(t, 12, 50);
export const wrapAround = (t: number): number => ramp(t, 50, 72);
export const digest = (t: number): number => ramp(t, 72, 100);

/* ---------- Zellverbände ---------- */
export const COLONIES = ['chlamydomonas', 'gonium', 'eudorina', 'volvox'] as const;
export type Colony = (typeof COLONIES)[number];
/** allein: ja, nein oder umstritten */
export const COLONY: Record<Colony, { cells: readonly [number, number]; types: number; alone: 'ja' | 'nein' | 'offen' }> = {
  chlamydomonas: { cells: [1, 1], types: 1, alone: 'ja' },
  gonium: { cells: [4, 16], types: 1, alone: 'ja' },
  eudorina: { cells: [16, 64], types: 1, alone: 'offen' },
  volvox: { cells: [2000, 4000], types: 2, alone: 'nein' },
};

/* ---------- Oberfläche und Volumen ---------- */
export const EDGE_MAX = 10;
export const volume = (k: number): number => k ** 3;
export const surface = (k: number, cut: boolean): number => (cut ? 6 * k ** 3 : 6 * k * k);
export const ratio = (k: number, cut: boolean): number => surface(k, cut) / volume(k);

/* ---------- Ebenen ---------- */
/** richtige Reihenfolge, von klein nach groß */
export const LEVELS5 = ['z', 'g', 'o', 's', 'l'] as const;
export type Level5 = (typeof LEVELS5)[number];
export const SHUFFLED: readonly Level5[] = ['o', 'l', 'z', 's', 'g'];
export const EXAMPLES = ['mensch', 'pflanze'] as const;
export type Example = (typeof EXAMPLES)[number];
/** Zahl der von Anfang an richtig gewählten Ebenen */
export function rightSteps(state: string): number {
  let n = 0;
  while (n < state.length && state[n] === LEVELS5[n]) n++;
  return n;
}
/** nächster Stand nach dem Antippen; ein schon gewähltes Bild wird mit allem danach zurückgenommen */
export function tapLevel(state: string, k: string): string {
  const i = state.indexOf(k);
  return i >= 0 ? state.slice(0, i) : state.length < LEVELS5.length ? state + k : state;
}
