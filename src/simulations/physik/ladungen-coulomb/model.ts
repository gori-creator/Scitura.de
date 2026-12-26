/**
 * Elektrische Ladungen: Reibungselektrizität, Elektroskop und das
 * Coulomb’sche Gesetz F = k · Q₁ · Q₂ / r².
 */

/** Coulomb-Konstante k = 1/(4π ε₀) in N m²/C² */
export const K = 8.9875517923e9;
export const E_CHARGE = 1.602176634e-19;

/** Coulombkraft in N (positiv: Abstoßung, negativ: Anziehung). */
export function coulomb(q1: number, q2: number, r: number): number {
  return (K * q1 * q2) / (r * r);
}

/**
 * Reibungselektrizität (vereinfacht): Beim Reiben gehen Elektronen vom Stoff
 * mit der kleineren „Elektronenaffinität“ auf den anderen über. Reihenfolge
 * nach der triboelektrischen Reihe (von „gibt leicht Elektronen ab“ zu
 * „nimmt leicht Elektronen auf“).
 */
export const TRIBO = ['hair', 'glass', 'wool', 'silk', 'paper', 'wood', 'amber', 'rubber', 'pvc'] as const;
export type Material = (typeof TRIBO)[number];

/** Ladung nach dem Reiben (in Elementarladungen, Vorzeichen) für Stoff a gegen Stoff b. */
export function rubCharge(a: Material, b: Material, electrons: number): { a: number; b: number } {
  const ia = TRIBO.indexOf(a);
  const ib = TRIBO.indexOf(b);
  if (ia === ib) return { a: 0, b: 0 };
  // Wer weiter links steht, gibt Elektronen ab und wird positiv
  const n = electrons;
  return ia < ib ? { a: n, b: -n } : { a: -n, b: n };
}

/** Ausschlag eines Elektroskops (Winkel in rad) – vereinfacht ∝ √|Q|, begrenzt auf 60°. */
export function electroscopeAngle(q: number, qMax: number): number {
  return Math.min(Math.PI / 3, (Math.PI / 3) * Math.sqrt(Math.abs(q) / qMax));
}

/* ------------------------------------------------------------------ */
/* Influenz                                                            */
/* ------------------------------------------------------------------ */

/**
 * Influenz (vereinfacht): Ein geladener Stab im Abstand d (m) verschiebt in
 * einer ungeladenen Metallkugel Ladung. Der verschobene Anteil wächst mit
 * der Stabladung und fällt mit dem Abstand wie 1/d²; höchstens so viel, wie
 * der Stab trägt. Liefert die getrennte Ladung (gleiches Vorzeichen wie
 * der Stab, auf der abgewandten Seite).
 */
export function inducedCharge(qRod: number, d: number, d0 = 0.05): number {
  const f = Math.min(1, (d0 / Math.max(d, d0)) ** 2);
  return qRod * 0.8 * f;
}

/* ------------------------------------------------------------------ */
/* Feld von Punktladungen                                              */
/* ------------------------------------------------------------------ */

export interface PointCharge {
  x: number;
  y: number;
  q: number;
}

/** Elektrisches Feld (Richtung und Betrag in beliebigen Einheiten, k · q / r²). */
export function fieldAt(x: number, y: number, charges: readonly PointCharge[]): [number, number] {
  let ex = 0;
  let ey = 0;
  for (const c of charges) {
    const dx = x - c.x;
    const dy = y - c.y;
    const r2 = dx * dx + dy * dy;
    if (r2 < 1e-12) continue;
    const r = Math.sqrt(r2);
    const e = c.q / r2;
    ex += (e * dx) / r;
    ey += (e * dy) / r;
  }
  return [ex, ey];
}

/**
 * Feldlinie ab einem Startpunkt in Feldrichtung (dir = +1) oder dagegen (−1),
 * mit fester Schrittweite. Bricht nahe einer Ladung oder außerhalb der Box ab.
 */
export function fieldLine(
  x0: number,
  y0: number,
  charges: readonly PointCharge[],
  dir: 1 | -1,
  step: number,
  maxSteps: number,
  box: { x0: number; y0: number; x1: number; y1: number },
  stopR: number,
): [number, number][] {
  const pts: [number, number][] = [[x0, y0]];
  let x = x0;
  let y = y0;
  for (let i = 0; i < maxSteps; i++) {
    // Mittelpunktsverfahren mit normierter Richtung
    const [ax, ay] = fieldAt(x, y, charges);
    const na = Math.hypot(ax, ay) || 1;
    const mx = x + (dir * step * ax) / na / 2;
    const my = y + (dir * step * ay) / na / 2;
    const [bx, by] = fieldAt(mx, my, charges);
    const nb = Math.hypot(bx, by) || 1;
    x += (dir * step * bx) / nb;
    y += (dir * step * by) / nb;
    pts.push([x, y]);
    if (x < box.x0 || x > box.x1 || y < box.y0 || y > box.y1) break;
    if (charges.some((c) => Math.hypot(x - c.x, y - c.y) < stopR)) break;
  }
  return pts;
}

/* ------------------------------------------------------------------ */
/* Atom: elektrische Kraft und Gravitation                            */
/* ------------------------------------------------------------------ */

export const G_GRAV = 6.674e-11;
export const M_E = 9.109e-31;
export const M_P = 1.6726e-27;

/** Gravitationskraft F = G · m₁ · m₂ / r² in N. */
export function gravity(m1: number, m2: number, r: number): number {
  return (G_GRAV * m1 * m2) / (r * r);
}

/** Verhältnis elektrische Kraft zu Gravitation zwischen Elektron und Proton (unabhängig von r). */
export function electricToGravity(): number {
  return (K * E_CHARGE * E_CHARGE) / (G_GRAV * M_E * M_P);
}

/* ------------------------------------------------------------------ */
/* Luftballon und Papierschnipsel                                      */
/* ------------------------------------------------------------------ */

/**
 * Anziehung eines geladenen Körpers auf einen ungeladenen Papierschnipsel im
 * Verhältnis zu dessen Gewichtskraft (Modell: influzierter Dipol, F ∝ Q²/d⁵,
 * so normiert, dass 10 nC in 2 cm Abstand gerade das Gewicht tragen).
 */
export function scrapLiftRatio(qNanoC: number, dCm: number): number {
  return ((qNanoC / 10) ** 2 * 2 ** 5) / dCm ** 5;
}

/** Ausrichtung der Moleküle in der Wand (0…1) bei Abstand d (cm) und Ladung Q (nC). */
export function polarization(qNanoC: number, dCm: number): number {
  return Math.min(1, (qNanoC / 10) * (2 / dCm) ** 2);
}

/* ------------------------------------------------------------------ */
/* Gewitter                                                            */
/* ------------------------------------------------------------------ */

/** Durchschlagfeldstärke trockener Luft in V/m (Richtwert). */
export const BREAKDOWN = 3e6;

/**
 * Feldstärke am Boden unter einer Gewitterwolke (Ladung Q in C, Höhe h in m):
 * Punktladung mit Spiegelladung im Boden, E = 2·k·Q / h².
 */
export function groundField(Q: number, h: number): number {
  return (2 * K * Q) / (h * h);
}

/** Feldverstärkung an Spitzen (Richtwerte): flaches Dach, Baum, Blitzableiter. */
export const TIP_FACTOR = { dach: 5, baum: 30, stab: 80 } as const;
export type Tip = keyof typeof TIP_FACTOR;

/** Wo schlägt der Blitz ein? Die Stelle mit dem größten Feld, falls es die Durchschlagfeldstärke erreicht. */
export function strike(Q: number, h: number, rod: boolean): { target: Tip | null; field: number } {
  const E = groundField(Q, h);
  const tips: Tip[] = rod ? ['dach', 'baum', 'stab'] : ['dach', 'baum'];
  let best: Tip = 'dach';
  for (const t of tips) if (TIP_FACTOR[t] > TIP_FACTOR[best]) best = t;
  const field = E * TIP_FACTOR[best];
  return { target: field >= BREAKDOWN ? best : null, field };
}

/* ------------------------------------------------------------------ */
/* Ladungsbuchhaltung: Reiben, Berühren, Erden                         */
/* ------------------------------------------------------------------ */

/**
 * Überschussladung von Stab, Tuch, Elektroskop und Erde in Ladungszeichen
 * (jedes steht für sehr viele Elementarladungen). Die Summe ist immer null:
 * Ladung wird getrennt und verschoben, nie erzeugt.
 */
export interface Ledger {
  rod: number;
  cloth: number;
  scope: number;
  earth: number;
}

export const EMPTY_LEDGER: Ledger = { rod: 0, cloth: 0, scope: 0, earth: 0 };
/** Elektronen (Zeichen) je Reiben und größte Ladung des Stabs. */
export const PER_RUB = 3;
export const MAX_ROD = 18;

/** Einmal reiben: Elektronen wechseln zwischen Stab und Tuch (Richtung nach der Reihe). */
export function rubLedger(l: Ledger, rod: Material, cloth: Material): Ledger {
  const c = rubCharge(rod, cloth, PER_RUB);
  if (c.a === 0) return l;
  // Nur so viel, dass der Stab höchstens MAX_ROD trägt
  const step = Math.max(0, Math.min(PER_RUB, MAX_ROD - Math.sign(c.a) * l.rod));
  const d = Math.sign(c.a) * step;
  return { ...l, rod: l.rod + d, cloth: l.cloth - d };
}

/** Stab berührt das Elektroskop: etwa die Hälfte seiner Ladung geht über. */
export function touchLedger(l: Ledger): Ledger {
  const d = Math.sign(l.rod) * Math.floor(Math.abs(l.rod) / 2);
  return { ...l, rod: l.rod - d, scope: l.scope + d };
}

/** Alles erden: Die Ladungen fließen zur Erde (bzw. Elektronen von dort zurück). */
export function groundLedger(l: Ledger): Ledger {
  return { rod: 0, cloth: 0, scope: 0, earth: l.earth + l.rod + l.cloth + l.scope };
}

export const ledgerSum = (l: Ledger): number => l.rod + l.cloth + l.scope + l.earth;

/**
 * Elektroskop: Verteilung zwischen Kugel oben und Blättchen. Ein Stab in der
 * Nähe (ohne Berührung) drängt gleichnamige Ladung in die Blättchen und zieht
 * ungleichnamige in die Kugel (Influenz). Kugel + Blättchen = Gesamtladung.
 */
export function scopeParts(scope: number, nearRod: number): { knob: number; leaves: number } {
  const own = Math.trunc(scope / 2);
  const ind = Math.sign(nearRod) * Math.round(Math.abs(nearRod) / 2);
  return { leaves: own + ind, knob: scope - own - ind };
}

/* ------------------------------------------------------------------ */
/* Influenz: Teilchenbild                                              */
/* ------------------------------------------------------------------ */

/** Zahl der Atomrümpfe (und Elektronen der neutralen Kugel) im Teilchenbild. */
export const SITES = 10;

/**
 * Zustände: 0 Stab da · 1 geerdet, Stab da · 2 Stab weg nach dem Erden ·
 * 3 Stab weg ohne Erden.
 */
export type InductionState = 0 | 1 | 2 | 3;

/**
 * Elektronen je Rumpf, von der Stabseite (Index 0) zur abgewandten Seite.
 * `sign` ist das Vorzeichen des Stabs, `n` die Zahl verschobener Zeichen.
 * Die Rümpfe (je eine positive Ladung) bewegen sich nie.
 */
export function inductionSites(sign: 1 | -1, n: number, state: InductionState): number[] {
  const e = new Array<number>(SITES).fill(1);
  const k = Math.max(0, Math.min(SITES / 2, Math.round(n)));
  if (state === 0) {
    for (let i = 0; i < k; i++) {
      // negativer Stab: nah fehlen Elektronen, fern sind zusätzliche; positiv umgekehrt
      e[i] = sign < 0 ? 0 : 2;
      e[SITES - 1 - i] = sign < 0 ? 2 : 0;
    }
  } else if (state === 1) {
    // Die abgewandte Seite wird über die Erde neutral, die nahe Seite bleibt
    for (let i = 0; i < k; i++) e[i] = sign < 0 ? 0 : 2;
  } else if (state === 2) {
    // gleichmäßig verteilt
    for (let j = 0; j < k; j++) e[Math.floor(((j + 0.5) * SITES) / k)] = sign < 0 ? 0 : 2;
  }
  return e;
}

/** Überschussladung der Kugel in Zeichen (Rümpfe minus Elektronen). */
export const sphereNet = (sites: readonly number[]): number => sites.length - sites.reduce((a, b) => a + b, 0);

/* ------------------------------------------------------------------ */
/* Coulomb: Vergleich                                                  */
/* ------------------------------------------------------------------ */

export interface Variant {
  id: 'now' | 'q' | 'r' | 'qq';
  f1: number;
  f2: number;
  fr: number;
}

/** Vergleichsfälle: jetzt, Q₁ verdoppelt, r verdoppelt, beide Ladungen verdoppelt. */
export const VARIANTS: readonly Variant[] = [
  { id: 'now', f1: 1, f2: 1, fr: 1 },
  { id: 'q', f1: 2, f2: 1, fr: 1 },
  { id: 'r', f1: 1, f2: 1, fr: 2 },
  { id: 'qq', f1: 2, f2: 2, fr: 1 },
];

/** Betrag der Kraft in N für einen Vergleichsfall (q in µC, r in cm). */
export function variantForce(q1: number, q2: number, rCm: number, v: Variant): number {
  return Math.abs(coulomb(q1 * v.f1 * 1e-6, q2 * v.f2 * 1e-6, (rCm * v.fr) / 100));
}

/* ------------------------------------------------------------------ */
/* Feld auf der Verbindungslinie, Feldlinien-Start                     */
/* ------------------------------------------------------------------ */

/** Abstand der beiden Ladungen in der Feld-Ansicht (cm), für Zahlenwerte. */
export const FIELD_D = 20;

/** Betrag der Feldstärke in V/m im Abstand x (cm) von Q₁ auf der Strecke zu Q₂ (q in µC). */
export function axisField(q1: number, q2: number, x: number, d = FIELD_D): number {
  const a = x / 100;
  const b = (d - x) / 100;
  return Math.abs((K * q1 * 1e-6) / (a * a) - (K * q2 * 1e-6) / (b * b));
}

/**
 * Ort auf der Geraden durch beide Ladungen, an dem das Feld null ist (cm ab
 * Q₁, Q₂ bei d). Gleiche Vorzeichen: dazwischen; ungleiche: außerhalb, auf
 * der Seite der kleineren Ladung. null, wenn es keinen gibt.
 */
export function neutralPoint(q1: number, q2: number, d = FIELD_D): number | null {
  if (q1 === 0 || q2 === 0) return null;
  const a = Math.sqrt(Math.abs(q1));
  const b = Math.sqrt(Math.abs(q2));
  if (q1 * q2 > 0) return (d * a) / (a + b);
  if (a === b) return null;
  return (d * a) / (a - b);
}

/** Feldlinien je µC im Bild. */
export const LINES_PER_UC = 4;

export interface Seed {
  /** Index der Ladung (0 oder 1). */
  c: 0 | 1;
  angle: number;
  /** +1: in Feldrichtung (von Plus aus), −1: rückwärts (von Minus aus). */
  dir: 1 | -1;
}

/**
 * Startpunkte der Feldlinien. Die Zahl ist zum Betrag der Ladung proportional.
 * Bei ungleichen Vorzeichen starten die Linien an der betragsmäßig größeren
 * Ladung (die übrigen laufen ins Unendliche), bei gleichen an beiden.
 */
export function fieldSeeds(q1: number, q2: number): Seed[] {
  const qs = [q1, q2] as const;
  const opposite = q1 * q2 < 0;
  const big = Math.abs(q2) > Math.abs(q1) ? 1 : 0;
  const out: Seed[] = [];
  qs.forEach((q, i) => {
    if (q === 0 || (opposite && i !== big)) return;
    const n = Math.max(1, Math.round(Math.abs(q) * LINES_PER_UC));
    for (let k = 0; k < n; k++) out.push({ c: i as 0 | 1, angle: (k / n) * Math.PI * 2 + 0.1, dir: q > 0 ? 1 : -1 });
  });
  return out;
}

/* ------------------------------------------------------------------ */
/* Atom und Donner                                                     */
/* ------------------------------------------------------------------ */

/** Ladungsradius des Protons in m (CODATA, etwa 0,84 fm). */
export const R_PROTON = 0.84e-15;
/** Bohr’scher Radius in pm (nur als Richtwert für den Abstand im Wasserstoffatom). */
export const A0_PM = 52.9;

/** Elektrische Kraft zwischen Elektron und Proton im Abstand r (pm), Betrag in N. */
export const atomElectric = (rPm: number): number => coulomb(E_CHARGE, E_CHARGE, rPm * 1e-12);
export const atomGravity = (rPm: number): number => gravity(M_E, M_P, rPm * 1e-12);

/** Schallgeschwindigkeit in Luft bei etwa 20 °C in m/s. */
export const SOUND = 343;
/** Entfernung eines Gewitters in km aus der Zeit zwischen Blitz und Donner. */
export const stormDistance = (seconds: number): number => (SOUND * seconds) / 1000;

export { checkTask, KINDS, makeTask, parseAnswer, type ChargeTask, type TaskKind } from './tasks';
