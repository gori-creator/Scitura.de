/** Modell „Gehirn und Lernen“: Bereiche, Reflex und bewusste Reaktion, Fall-Lineal, Merkspanne, Vergessen, Verbindungen. */

/* ---------- Bereiche ---------- */
export const AREAS = ['stirn', 'scheitel', 'schlaefen', 'hinterhaupt', 'kleinhirn', 'stamm'] as const;
export type Area = (typeof AREAS)[number];
export const ACTS = ['lesen', 'musik', 'schuss', 'fuehlen', 'rad', 'planen', 'atmen'] as const;
export type Act = (typeof ACTS)[number];
export const AREA_OF: Record<Act, Area> = { lesen: 'hinterhaupt', musik: 'schlaefen', schuss: 'stirn', fuehlen: 'scheitel', rad: 'kleinhirn', planen: 'stirn', atmen: 'stamm' };

/* ---------- Reflex und Reaktion ---------- */
export const WAYS = ['reflex', 'bewusst'] as const;
export type Way = (typeof WAYS)[number];
export type StepKey = 'sinn' | 'hin' | 'mark' | 'hirn' | 'zurueck' | 'muskel';
/** Dauer der Abschnitte in ms; die Aufteilung ist ein Modell, die Summen sind Richtwerte */
export const STEPS: Record<Way, readonly { k: StepKey; ms: number }[]> = {
  reflex: [
    { k: 'sinn', ms: 4 },
    { k: 'hin', ms: 8 },
    { k: 'mark', ms: 2 },
    { k: 'zurueck', ms: 8 },
    { k: 'muskel', ms: 8 },
  ],
  bewusst: [
    { k: 'sinn', ms: 40 },
    { k: 'hin', ms: 10 },
    { k: 'hirn', ms: 90 },
    { k: 'zurueck', ms: 20 },
    { k: 'muskel', ms: 20 },
  ],
};
export const total = (w: Way): number => STEPS[w].reduce((s, x) => s + x.ms, 0);
/** Abschnitt und Anteil darin zur Zeit t; nach dem Ende null */
export function at(w: Way, t: number): { i: number; u: number } | null {
  let s = 0;
  const list = STEPS[w];
  for (let i = 0; i < list.length; i++) {
    if (t < s + list[i]!.ms) return { i, u: (t - s) / list[i]!.ms };
    s += list[i]!.ms;
  }
  return null;
}
export const T_END = 200;

/* ---------- Fall-Lineal ---------- */
export const G = 9.81;
/** Reaktionszeit in ms aus der Fallstrecke in cm */
export const reaction = (s: number): number => Math.sqrt((2 * s) / 100 / G) * 1000;
export const fallen = (ms: number): number => (G / 2) * (ms / 1000) ** 2 * 100;
export const RULER = 40;

/* ---------- Merkspanne ---------- */
/** feste Ziffernfolge zur Nummer, nie zweimal dieselbe Ziffer hintereinander */
export function digits(round: number, n: number): string {
  let s = '';
  let x = (round * 7919 + n * 131 + 17) % 233280;
  while (s.length < n) {
    x = (x * 9301 + 49297) % 233280;
    const d = String(Math.floor((x / 233280) * 10));
    if (d !== s.at(-1)) s += d;
  }
  return s;
}
export const chunks = (n: number, grouped: boolean): number => (grouped ? Math.ceil(n / 3) : n);
/** Richtwert für Stücke im Arbeitsgedächtnis (Cowan 2001) */
export const SLOTS = 4;

/* ---------- Vergessen ---------- */
/** Ebbinghaus (1885): ersparter Anteil beim erneuten Lernen sinnloser Silben, t in Tagen */
export const savings = (days: number): number => {
  const m = Math.max(1, days * 1440);
  return 1.84 / (Math.log10(m) ** 1.25 + 1.84);
};
export const DAYS = 30;
/** um welchen Faktor eine Wiederholung das Vergessen verlangsamt (Modell): gleich danach wenig, nach Tagen viel */
export const gain = (gap: number): number => 1.6 + 6.4 * Math.min(1, gap / 4);
export const repeats = (n: number, gap: number): number[] => Array.from({ length: n }, (_, i) => (i + 1) * gap);
/** Anteil, der am Tag `day` noch gekonnt wird; n Wiederholungen im Abstand gap */
export function known(day: number, n: number, gap: number): number {
  let last = 0;
  let q = 1;
  for (const d of repeats(n, gap)) {
    if (d > day) break;
    q *= gain(gap);
    last = d;
  }
  return savings((day - last) / q);
}

/* ---------- Verbindungen ---------- */
/** Stärke einer Synapse (1 = vorher) nach u Übungen und p Wochen Pause (Modell) */
export const strength = (u: number, p = 0): number => 1 + 2 * (1 - Math.exp(-u / 6)) * (0.35 + 0.65 * Math.exp(-p / 5));
export const receptors = (s: number): number => Math.round(4 * s);
