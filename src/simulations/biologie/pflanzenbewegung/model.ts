/** Rechenmodelle „Pflanzen bewegen sich“. Alle Zahlen sind Modellwerte, ohne Zeichnen. */

export const MODES = ['licht', 'spitze', 'schwer', 'gelenk', 'falle', 'ranke', 'ueben'] as const;

/* ---------- Krümmung zum Licht ---------- */
/** Dicke des Sprosses in mm */
export const THICK = 2;
/** Länge der Streckungszone vor dem Wachstum in mm */
export const ZONE = 10;
/** mittlerer Zuwachs in mm je Stunde */
export const RATE = 0.6;
/** nach so vielen Stunden zeigt der Spross zum Licht */
export const T_FULL = 6;
export const T_MAX = 8;

/** Winkel in Grad = Längenunterschied / Dicke (Bogenmaß) */
export const bendAngle = (diff: number, thick = THICK): number => ((diff / thick) * 180) / Math.PI;
/** Längenunterschied in mm zu einem Winkel in Grad */
export const lengthDiff = (deg: number, thick = THICK): number => ((deg * Math.PI) / 180) * thick;

export interface Growth {
  /** Krümmung in Grad, positiv nach rechts */
  angle: number;
  /** Zuwachs der linken und der rechten Seite in mm */
  left: number;
  right: number;
  /** Unterschied beider Seiten in mm (nie negativ) */
  diff: number;
}

/** Licht aus Richtung `w` (Grad, 0 = von oben, positiv = von rechts) nach `t` Stunden */
export function growth(w: number, t: number): Growth {
  const angle = w * Math.max(0, Math.min(1, t / T_FULL));
  const diff = lengthDiff(Math.abs(angle));
  const mean = RATE * t;
  // Die Seite zum Licht (rechts bei w > 0) streckt sich weniger
  const s = Math.sign(angle);
  return { angle, left: mean + (s * diff) / 2, right: mean - (s * diff) / 2, diff };
}

/** Anteil auf der dunklen Seite aus zwei Messwerten */
export const darkShare = (dark: number, light: number): number => dark / (dark + light);
export const WENT = { dark: 57, light: 27 } as const;

/* ---------- Versuche mit der Spitze ---------- */
export type Bend = 'links' | 'gerade' | 'rechts';
export const BENDS: readonly Bend[] = ['links', 'gerade', 'rechts'];
/** Ergebnis der Versuche 1 bis 6; Licht von rechts, Versuch 6 im Dunkeln */
export const RESULTS: readonly Bend[] = ['rechts', 'gerade', 'gerade', 'rechts', 'gerade', 'links'];
export const result = (v: number): Bend => RESULTS[Math.max(1, Math.min(6, Math.round(v))) - 1]!;

/* ---------- Schwerkraft ---------- */
/** Winkel, um den sich die Spitze dreht, damit sie wieder nach oben (Spross) bzw. unten (Wurzel) zeigt */
export const gravityBend = (tilt: number, rotating: boolean): number => (rotating ? 0 : -tilt);

/* ---------- Venusfliegenfalle ---------- */
/** größter Abstand zweier Reize in s, bei dem die Falle zuklappt (Modellwert) */
export const WINDOW = 30;
/** ab diesem Signal beginnt die Verdauung */
export const DIGEST = 5;
export const N_TOUCH = 8;

export type Trap = 'offen' | 'gemerkt' | 'vergessen' | 'zu' | 'verdaut';

/** `n` Reize im gleichen Abstand `dt` (Sekunden) */
export function trap(n: number, dt: number): Trap {
  if (n <= 0) return 'offen';
  if (n === 1) return 'gemerkt';
  if (dt > WINDOW) return 'vergessen';
  return n >= DIGEST ? 'verdaut' : 'zu';
}
export const closed = (s: Trap): boolean => s === 'zu' || s === 'verdaut';
/** Stand des Zählwerks (höchstens `DIGEST`): zu lange Pausen lassen den ersten Reiz verfallen */
export const counted = (n: number, dt: number): number => (n <= 0 ? 0 : n >= 2 && dt > WINDOW ? 1 : Math.min(n, DIGEST));

/* ---------- Tulpe ---------- */
/** Öffnung der Blüte von 0 (zu) bis 1 (offen) */
export const opening = (temp: number): number => Math.max(0, Math.min(1, (temp - 8) / 12));

/* ---------- Ranke ---------- */
/** Radius des Suchkreises in cm */
export const REACH = 6;
export const touches = (x: number): boolean => x <= REACH;
