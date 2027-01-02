/**
 * Rechenlogik „Ohr und Hören“: Ort des Tons in der Hörschnecke (Greenwood), Hörgrenze,
 * Lärmdosis, Laufzeitunterschied am Kopf und Auslenkung der Gallertkuppel im Bogengang.
 * Ohne Zeichnen. Alle Zahlen sind gerundete Lehrbuch- oder Modellwerte.
 */

export const PART_IDS = ['ohrmuschel', 'gehoergang', 'trommelfell', 'hammer', 'amboss', 'steigbuegel', 'fenster', 'schnecke', 'nerv', 'bogen', 'trompete'] as const;
export type PartId = (typeof PART_IDS)[number];
export type Region = 'aussen' | 'mittel' | 'innen';
export const REGION: Record<PartId, Region> = {
  ohrmuschel: 'aussen',
  gehoergang: 'aussen',
  trommelfell: 'mittel',
  hammer: 'mittel',
  amboss: 'mittel',
  steigbuegel: 'mittel',
  fenster: 'innen',
  schnecke: 'innen',
  nerv: 'innen',
  bogen: 'innen',
  trompete: 'mittel',
};

/* ---------- Hörschnecke ---------- */

export const HZ_MIN = 20;
export const HZ_MAX = 20000;
/** Länge der Basilarmembran in mm (Lehrbuch: etwa 32 bis 35 mm) */
export const MEMBRANE_MM = 33;

/** Greenwood: Frequenz am Ort `x` (0 = Spitze, 1 = am Steigbügel) */
export const freqAt = (x: number): number => 165.4 * (10 ** (2.1 * x) - 0.88);
/** Ort (0 = Spitze, 1 = am Steigbügel), an dem ein Ton der Frequenz `f` am stärksten wirkt */
export const placeOf = (f: number): number => Math.max(0, Math.min(1, Math.log10(f / 165.4 + 0.88) / 2.1));
/** Abstand des Orts vom Steigbügel (Anfang der Schnecke) in mm */
export const mmFromBase = (f: number): number => (1 - placeOf(f)) * MEMBRANE_MM;

/** Grober Modellwert der oberen Hörgrenze nach Alter; die Werte streuen von Mensch zu Mensch stark. */
export const upperLimit = (age: number): number => Math.min(HZ_MAX, Math.max(8000, 22000 - 200 * age));
export const audible = (f: number, age: number): boolean => f >= HZ_MIN && f <= upperLimit(age);

/* ---------- Druckverstärkung im Mittelohr ---------- */

export const AREA_RATIO = 17;
export const LEVER_RATIO = 1.3;
export const PRESSURE_GAIN = AREA_RATIO * LEVER_RATIO;

/* ---------- Lärm ---------- */

export const LIMIT_DB = 85;
export const LIMIT_MIN = 480;
/** Dämpfung durch Gehörschutz im Modell (echte Werte hängen vom Produkt und vom Sitz ab) */
export const PLUG_DB = 20;

export const SOURCES = ['gespraech', 'strasse', 'kopfhoerer', 'konzert', 'hammer'] as const;
export type Source = (typeof SOURCES)[number];
/** Richtwerte am Ohr in dB(A); sie hängen stark vom Abstand und von der Einstellung ab */
export const LEVEL: Record<Source, number> = { gespraech: 60, strasse: 80, kopfhoerer: 94, konzert: 100, hammer: 103 };

/** Zeit je Tag in Minuten, nach der die Tagesdosis erreicht ist: 3 dB mehr halbieren sie */
export const allowedMinutes = (db: number): number => LIMIT_MIN * 2 ** ((LIMIT_DB - db) / 3);
/** Tagesdosis, 1 = 100 % */
export const dose = (db: number, minutes: number): number => minutes / allowedMinutes(db);
export const heardLevel = (q: Source, plugs: boolean): number => LEVEL[q] - (plugs ? PLUG_DB : 0);
/** Anteil geschädigter Haarzellen im Bild (reines Schaubild, keine Vorhersage) */
export const damageShown = (d: number): number => (d <= 1 ? 0 : Math.min(0.6, Math.log2(d) / 8 + 0.06));

/* ---------- Richtungshören ---------- */

export const HEAD_R = 0.0875;
export const SOUND_C = 343;
/**
 * Laufzeitunterschied in Sekunden für die Richtung `w` in Grad (0 = vorn, +90 = rechts,
 * ±180 = hinten). Positiv: Das rechte Ohr hört zuerst. Vorn und hinten sind gleich.
 */
export function timeDifference(w: number): number {
  const s = Math.sin((w * Math.PI) / 180);
  const side = Math.asin(Math.max(-1, Math.min(1, s)));
  return (HEAD_R / SOUND_C) * (side + Math.sin(side));
}

/* ---------- Gleichgewicht ---------- */

export const MOVES = ['ruhe', 'start', 'dauer', 'stopp', 'neigen'] as const;
export type Move = (typeof MOVES)[number];
/** Ablauf in Sekunden: Ruhe, Drehung beginnt bei T0, wird bei T1 angehalten */
export const SPIN_END = 24;
export const T0 = 2;
export const T1 = 16;
const RAMP = 1;
/** Zeitkonstante, mit der die Gallertkuppel zurückfedert (Modellwert) */
export const CUPULA_TAU = 4;

/** Drehgeschwindigkeit des Kopfes, 0 bis 1 */
export function headSpeed(t: number): number {
  const up = Math.max(0, Math.min(1, (t - T0) / RAMP));
  const down = Math.max(0, Math.min(1, (t - T1) / RAMP));
  return up - down;
}
/**
 * Auslenkung der Gallertkuppel (Modell, −1 bis 1): Jede Änderung der Drehung lenkt sie aus,
 * danach federt sie zurück. Positiv: gegen die Drehrichtung.
 */
export function cupula(t: number): number {
  const step = 0.02;
  let c = 0;
  let prev = headSpeed(0);
  for (let u = step; u <= t + 1e-9; u += step) {
    const now = headSpeed(u);
    c += now - prev - (c * step) / CUPULA_TAU;
    prev = now;
  }
  return c;
}
/** Zeitpunkt, der für eine Phase gezeigt wird (stehendes Bild) und Bereich der Schleife */
export const PHASE: Record<Exclude<Move, 'neigen'>, { from: number; to: number; still: number }> = {
  ruhe: { from: 0, to: T0, still: 1 },
  start: { from: T0 - 0.5, to: T0 + 3.5, still: T0 + RAMP },
  dauer: { from: 9, to: T1 - 0.5, still: 14 },
  stopp: { from: T1 - 0.5, to: T1 + 4.5, still: T1 + RAMP },
};
/** Wohin man sich im Modell zu drehen glaubt: 1 = Drehrichtung, −1 = Gegenrichtung, 0 = gar nicht */
export function felt(t: number): -1 | 0 | 1 {
  const c = cupula(t);
  return c > 0.2 ? 1 : c < -0.2 ? -1 : 0;
}
