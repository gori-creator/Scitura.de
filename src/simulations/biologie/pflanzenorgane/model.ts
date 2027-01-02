/** Rechnungen „Wurzel, Spross, Blatt“: fehlende Organe, Wurzelhaare, Farbwasser, Verdunstung. */

const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));

/* ---------- Was fehlt der Pflanze? ---------- */
export const ORGANS = ['keins', 'wurzel', 'spross', 'blatt'] as const;
export type Lost = (typeof ORGANS)[number];
/** Nachschub nach t Tagen als Anteil der gesunden Pflanze (Modell) */
export function supply(lost: Lost, t: number): { water: number; minerals: number; sugar: number } {
  if (lost === 'wurzel') return { water: 0, minerals: 0, sugar: Math.exp(-t / 2) };
  if (lost === 'spross') return { water: 0, minerals: 0, sugar: Math.exp(-t / 1.2) };
  if (lost === 'blatt') return { water: 0.1, minerals: 0.1, sugar: 0.05 };
  return { water: 1, minerals: 1, sugar: 1 };
}
/** Welke 0 … 1 */
export const wilt = (lost: Lost, t: number): number => (lost === 'wurzel' ? 1 - Math.exp(-t / 2) : lost === 'spross' ? 1 - Math.exp(-t / 1.2) : 0);

/* ---------- Wurzelhaare ---------- */
/** Oberfläche in mm²: Stück 10 mm lang, 0,5 mm dick; ein Haar 1 mm lang, 0,01 mm dick */
export const ROOT = Math.PI * 0.5 * 10;
export const HAIR = Math.PI * 0.01 * 1;
export const surface = (n: number): number => ROOT + n * HAIR;

/* ---------- Gefärbtes Wasser ---------- */
export const STALK = 20;
/** so tief steht die Stange im Wasser; bis dort füllen sich die Leitungen von allein */
export const LEVEL = 8;
/** Höhe der Farbe in cm nach t Stunden (Modell) */
export const rise = (t: number, leaves: boolean): number => Math.min(LEVEL, LEVEL * t) + (leaves ? 0.6 : 0.08) * t;
/** wie weit die Blätter gefärbt sind, 0 … 1 */
export const tinted = (t: number, leaves: boolean): number => (leaves ? clamp((rise(t, true) - STALK) / 2, 0, 1) : 0);

/* ---------- Sog ---------- */
/** auch geschlossen entweicht etwas Wasser durch die Wachsschicht */
export const SHUT = 0.05;
/** Weg der Luftblase in mm je Minute */
export const suction = (leaves: number, open: number, humidity: number, wind: number): number => 4 * leaves * open * (1 - humidity / 100) * (1 + 0.5 * wind);

/* ---------- Gewebe ---------- */
export const CUTS = ['wurzel', 'spross', 'blatt', 'baum'] as const;
export type Cut = (typeof CUTS)[number];
