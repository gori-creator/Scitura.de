/** Modell „Sinne und Wahrnehmung“: Reizweg, Warm-kalt-Versuch, Tastschwellen, Geschmack und Duft, Täuschungen, Tiere. */

/* ---------- vom Reiz zur Wahrnehmung ---------- */
export const SENSES = ['sehen', 'hoeren', 'riechen', 'schmecken', 'tasten', 'temperatur'] as const;
export type Sense = (typeof SENSES)[number];
/** Schritte: Reiz, Sinnesorgan mit Sinneszellen, Nerv, Gehirn, Wahrnehmung */
export const STEPS = 5;

/* ---------- drei Schüsseln ---------- */
/** Hauttemperatur der Hand vor dem Versuch (Modellwert) */
export const SKIN = 32;
/** Zeitkonstante der Anpassung in Sekunden (Modellwert) */
export const TAU = 60;
/** mittlere Schüssel */
export const MID = 25;
/** so lange liegen die Hände in den äußeren Schüsseln */
export const SWITCH = 120;
export const T_MAX = 180;
export const T_RANGE = [10, 40] as const;

/** an welche Temperatur sich die Haut nach `t` Sekunden angepasst hat (Bad `bath`) */
export function adapted(bath: number, t: number, from = SKIN): number {
  return bath + (from - bath) * Math.exp(-Math.max(0, t) / TAU);
}
/** Wassertemperatur, in der die Hand zum Zeitpunkt `t` liegt; `outer` ist die äußere Schüssel */
export const bathAt = (outer: number, t: number): number => (t < SWITCH ? outer : MID);
/** angepasste Temperatur der Hand zum Zeitpunkt `t` */
export function handTemp(outer: number, t: number): number {
  return t < SWITCH ? adapted(outer, t) : adapted(MID, t - SWITCH, adapted(outer, SWITCH));
}
/** empfundene Temperatur: Abweichung des Wassers von der angepassten Haut (Kelvin) */
export function felt(outer: number, t: number): number {
  return bathAt(outer, t) - handTemp(outer, t);
}
export type Feeling = 'kalt' | 'kuehl' | 'neutral' | 'lau' | 'warm';
export function feeling(d: number): Feeling {
  if (d < -8) return 'kalt';
  if (d < -2) return 'kuehl';
  if (d <= 2) return 'neutral';
  if (d <= 8) return 'lau';
  return 'warm';
}

/* ---------- Tastpunkte ---------- */
export const SITES = ['finger', 'hand', 'arm', 'ruecken'] as const;
export type Site = (typeof SITES)[number];
/** Richtwerte der Zweipunktschwelle in mm (Steckbrief) */
export const THRESHOLD: Record<Site, number> = { finger: 2, hand: 10, arm: 35, ruecken: 45 };
/** größter Abstand, der an der Stelle sinnvoll Platz hat */
export const D_MAX: Record<Site, number> = { finger: 15, hand: 60, arm: 60, ruecken: 60 };
export const distance = (site: Site, d: number): number => Math.max(1, Math.min(D_MAX[site], d));
/** gefühlte Spitzen im Modell */
export const felt2 = (site: Site, d: number): 1 | 2 => (distance(site, d) >= THRESHOLD[site] ? 2 : 1);

/* ---------- Schmecken und Riechen ---------- */
export const TASTES = ['suess', 'sauer', 'salzig', 'bitter', 'umami'] as const;
export type Taste = (typeof TASTES)[number];
export const PROBES = ['zucker', 'zitrone', 'salz', 'kaffee', 'kaese', 'minze', 'chili'] as const;
export type Probe = (typeof PROBES)[number];
export interface ProbeData {
  taste: readonly Taste[];
  /** Duftstoffe, die über den Rachen zur Nase gelangen */
  aroma: boolean;
  /** zusätzlich ein Hautsinn: Kühle oder Schärfe */
  skin: 'kuehl' | 'scharf' | null;
}
export const PROBE: Record<Probe, ProbeData> = {
  zucker: { taste: ['suess'], aroma: false, skin: null },
  zitrone: { taste: ['sauer'], aroma: true, skin: null },
  salz: { taste: ['salzig'], aroma: false, skin: null },
  kaffee: { taste: ['bitter'], aroma: true, skin: null },
  kaese: { taste: ['umami', 'salzig'], aroma: true, skin: null },
  minze: { taste: [], aroma: true, skin: 'kuehl' },
  chili: { taste: [], aroma: true, skin: 'scharf' },
};
/** was ankommt; bei zugehaltener Nase fehlt der Duft */
export function perceive(p: Probe, closed: boolean): ProbeData {
  const d = PROBE[p];
  return { taste: d.taste, aroma: d.aroma && !closed, skin: d.skin };
}

/* ---------- Täuschungen ---------- */
export const ILLUSIONS = ['lyer', 'grau', 'kreise'] as const;
export type Illusion = (typeof ILLUSIONS)[number];
/** die beiden Größen, die verglichen werden (Anteile der Zeichenbreite): gleich groß */
export const SAME = { lyer: 0.46, kreise: 0.06, grau: '#808080' } as const;

/* ---------- Tiere ---------- */
export const ANIMALS = ['fledermaus', 'hai', 'eule', 'hund', 'biene', 'schlange'] as const;
export type Animal = (typeof ANIMALS)[number];
export const SMELL_CELLS = { hund: 200, mensch: 10 } as const;
/** Lichtweg im Modell: Reize laufen über Nerven, Richtwert für Rechenaufgaben */
export const signalTime = (metres: number, speed: number): number => (metres / speed) * 1000;
