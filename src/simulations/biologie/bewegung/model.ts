/**
 * Muskeln und Gelenke: Maße des Arm-Modells, Muskellängen, Hebel am Unterarm,
 * Gelenkarten, Sarkomer. Alle Längen am Arm in cm, Winkel in Grad. Das Modell ist
 * vereinfacht: Oberarm senkrecht, Gewicht des Unterarms weggelassen.
 */

/* ---------- Arm ---------- */

/** Oberarm (Schulter bis Drehpunkt im Ellenbogen) */
export const UPPER = 31;
/** Abstand des Bizeps-Ansatzes an der Speiche vom Drehpunkt */
export const BICEPS_ARM = 4;
/** Last in der Hand: Abstand vom Drehpunkt */
export const HAND = 32;
/** Ellenhöcker: so weit ragt er hinter den Drehpunkt */
export const OLECRANON = 2.8;
/** Beugung im Ellenbogen: 0° gestreckt, 90° Unterarm waagerecht */
export const BEND_MIN = 0;
export const BEND_MAX = 140;
/** Ursprung des Bizeps (vorn an der Schulter) und des Trizeps (hinten), x nach vorn, y nach unten */
export const BICEPS_ORIGIN = { x: 1.6, y: -32 };
export const TRICEPS_ORIGIN = { x: -2.2, y: -31 };
/** Gesamtlänge der Sehnen an beiden Enden */
export const BICEPS_TENDON = 10;
export const TRICEPS_TENDON = 10;

const rad = (deg: number): number => (deg * Math.PI) / 180;

/** Richtung des Unterarms (Ellenbogen → Hand), y nach unten */
export const foreDir = (w: number): { x: number; y: number } => ({ x: Math.sin(rad(w)), y: Math.cos(rad(w)) });
/** senkrecht dazu, „oben“ beim waagerechten Unterarm */
export const foreUp = (w: number): { x: number; y: number } => ({ x: Math.cos(rad(w)), y: -Math.sin(rad(w)) });
/** Punkt am Unterarm: a entlang, b nach „oben“ */
export function forePoint(w: number, a: number, b = 0): { x: number; y: number } {
  const u = foreDir(w);
  const p = foreUp(w);
  return { x: a * u.x + b * p.x, y: a * u.y + b * p.y };
}

/** Länge von Ursprung bis Ansatz */
export function bicepsPath(w: number): number {
  const i = forePoint(w, BICEPS_ARM);
  return Math.hypot(i.x - BICEPS_ORIGIN.x, i.y - BICEPS_ORIGIN.y);
}
/** Der Trizeps läuft um das Gelenk herum: je Winkel etwa Radius · Bogenmaß länger */
export function tricepsPath(w: number): number {
  const straight = Math.hypot(forePoint(0, -OLECRANON).x - TRICEPS_ORIGIN.x, forePoint(0, -OLECRANON).y - TRICEPS_ORIGIN.y);
  return straight + OLECRANON * rad(w);
}
/** Länge des Muskelbauchs ohne Sehnen */
export const bicepsBelly = (w: number): number => bicepsPath(w) - BICEPS_TENDON;
export const tricepsBelly = (w: number): number => tricepsPath(w) - TRICEPS_TENDON;
/** Länge im Vergleich zur größten Länge (Bizeps: gestreckt, Trizeps: ganz gebeugt), 0 … 1 */
export const bicepsRatio = (w: number): number => bicepsBelly(w) / bicepsBelly(BEND_MIN);
export const tricepsRatio = (w: number): number => tricepsBelly(w) / tricepsBelly(BEND_MAX);

/** Volumen gleich: Querschnitt × 1 : Längenverhältnis */
export const areaFactor = (ratio: number): number => 1 / ratio;
/** Dicke × 1 : √Längenverhältnis */
export const thicknessFactor = (ratio: number): number => Math.sqrt(1 / ratio);

/* ---------- Welcher Muskel spannt sich an? ---------- */

export type MuscleMode = 'wechsel' | 'beuger' | 'strecker' | 'keiner';
export const MUSCLE_MODES: readonly MuscleMode[] = ['wechsel', 'beuger', 'strecker', 'keiner'];
export type Active = 'bizeps' | 'trizeps' | null;
/** Zielwinkel beim Abspielen; ohne Muskel zieht das Gewicht den Unterarm nach unten */
export const TARGET: Record<Exclude<MuscleMode, 'wechsel'>, number> = { beuger: 130, strecker: 0, keiner: 0 };
/** Winkelgrenzen im Wechsel */
export const SWING = { min: 10, max: 130 };

/**
 * Welcher Muskel ist angespannt? Im Wechsel entscheidet die Bewegungsrichtung
 * (`move` > 0 beugt); in Ruhe hält der Beuger eine Last.
 */
export function activeMuscle(mode: MuscleMode, move: number, w: number, load: number): Active {
  if (mode === 'beuger') return 'bizeps';
  if (mode === 'strecker') return 'trizeps';
  if (mode === 'keiner') return null;
  if (move > 0) return 'bizeps';
  if (move < 0) return 'trizeps';
  return load > 0 && w > 5 ? 'bizeps' : null;
}

/* ---------- Hebel ---------- */

/** Ortsfaktor in N/kg (gerundet) */
export const G = 10;
export const loadForce = (kg: number): number => kg * G;
/** Hebelarm der Last in cm: waagerechter Abstand vom Drehpunkt */
export const loadArm = (w: number): number => HAND * Math.sin(rad(w));
/** Muskelkraft senkrecht zum Unterarm: F_M · 4 cm = F_L · 32 cm · sin w */
export const muscleForce = (kg: number, w: number): number => (loadForce(kg) * loadArm(w)) / BICEPS_ARM;

/* ---------- Gelenke ---------- */

export type JointId = 'kugel' | 'scharnier' | 'sattel' | 'dreh';
export const JOINT_IDS: readonly JointId[] = ['kugel', 'scharnier', 'sattel', 'dreh'];
export const AXES: Record<JointId, number> = { kugel: 3, scharnier: 1, sattel: 2, dreh: 1 };

/* ---------- Kniegelenk und Skelett ---------- */

export type KneePart = 'kopf' | 'pfanne' | 'knorpel' | 'spalt' | 'kapsel' | 'band' | 'meniskus';
export const KNEE_PARTS: readonly KneePart[] = ['kopf', 'pfanne', 'knorpel', 'spalt', 'kapsel', 'band', 'meniskus'];

export type BoneId =
  | 'schaedel'
  | 'wirbel'
  | 'rippen'
  | 'brustbein'
  | 'schluessel'
  | 'schulterblatt'
  | 'oberarm'
  | 'speiche'
  | 'elle'
  | 'hand'
  | 'becken'
  | 'oberschenkel'
  | 'kniescheibe'
  | 'schienbein'
  | 'wadenbein'
  | 'fuss';
export const BONE_IDS: readonly BoneId[] = [
  'schaedel', 'wirbel', 'rippen', 'brustbein', 'schluessel', 'schulterblatt', 'oberarm', 'speiche',
  'elle', 'hand', 'becken', 'oberschenkel', 'kniescheibe', 'schienbein', 'wadenbein', 'fuss',
];
/** Aufgaben des Skeletts, die ein Knochen vor allem zeigt */
export type Duty = 'schutz' | 'stuetze' | 'bewegung';
export const DUTIES: Record<BoneId, readonly Duty[]> = {
  schaedel: ['schutz'],
  wirbel: ['stuetze', 'schutz', 'bewegung'],
  rippen: ['schutz'],
  brustbein: ['schutz'],
  schluessel: ['stuetze', 'bewegung'],
  schulterblatt: ['bewegung'],
  oberarm: ['bewegung'],
  speiche: ['bewegung'],
  elle: ['bewegung'],
  hand: ['bewegung'],
  becken: ['stuetze', 'schutz'],
  oberschenkel: ['stuetze', 'bewegung'],
  kniescheibe: ['schutz', 'bewegung'],
  schienbein: ['stuetze', 'bewegung'],
  wadenbein: ['bewegung'],
  fuss: ['stuetze', 'bewegung'],
};
/** Richtwerte für Erwachsene */
export const BONE_COUNT = 206;
export const MUSCLE_COUNT = 650;

/* ---------- Im Muskel: Sarkomer (µm) ---------- */

export const SARCOMERE = { rest: 2.2, short: 1.6, myosin: 1.6, actin: 1.0 };
/** Länge des Sarkomers bei Verkürzung k = 0 … 100 % */
export const sarcomereLength = (k: number): number => SARCOMERE.rest - (SARCOMERE.rest - SARCOMERE.short) * (Math.max(0, Math.min(100, k)) / 100);
/** Überlappung eines Aktinfilaments mit dem Myosin (je Seite) */
export function actinOverlap(length: number): number {
  const from = length / 2 - SARCOMERE.myosin / 2;
  const to = length / 2 + SARCOMERE.myosin / 2;
  return Math.max(0, Math.min(SARCOMERE.actin, to) - Math.max(0, from));
}
/** Lücke in der Mitte zwischen den Aktinenden (negativ: sie überlappen sich) */
export const actinGap = (length: number): number => length - 2 * SARCOMERE.actin;
export const LEVELS = 4;
