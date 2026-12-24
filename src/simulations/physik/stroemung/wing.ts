/**
 * Tragflügel: Potentialströmung um ein Joukowski-Profil mit Kutta-Bedingung (2D,
 * reibungsfrei), daraus Druckverteilung, Auftriebsbeiwert und die Impulsbilanz der
 * nach unten gelenkten Luft.
 *
 * Modellannahmen (Entwurf): Echte Profile erreichen wegen der Reibung nur etwa drei Viertel
 * des idealen Beiwerts (`REAL`). Der Abriss ab `STALL_DEG` ist vereinfacht nachgebildet.
 */
import { G, RHO_AIR } from './model';

export type C = [number, number];
const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const sub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const div = (a: C, b: C): C => {
  const d = b[0] * b[0] + b[1] * b[1];
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
};
const expi = (t: number): C => [Math.cos(t), Math.sin(t)];
const abs2 = (a: C) => a[0] * a[0] + a[1] * a[1];

export const DEG = Math.PI / 180;
export const STALL_DEG = 15;
export const REAL = 0.75;

export interface Airfoil {
  /** Mittelpunkt des Kreises in der ζ-Ebene (−Dicke, Wölbung). */
  mu: C;
  R: number;
  /** Winkel, der die Hinterkante bei ζ = 1 festlegt. */
  beta: number;
}

/** Joukowski-Profil mit Dicke `eps` und Wölbung `f`. */
export function airfoil(eps: number, f: number): Airfoil {
  return { mu: [-eps, f], R: Math.hypot(1 + eps, f), beta: Math.atan2(f, 1 + eps) };
}

/** Gewölbtes und symmetrisches Profil gleicher Dicke. */
export const CAMBERED = airfoil(0.1, 0.08);
export const SYMMETRIC = airfoil(0.1, 0);

/** Abbildung z = ζ + 1/ζ. */
export const joukowski = (z: C): C => add(z, div([1, 0], z));

/** Umkehrung der Abbildung: Zweig außerhalb des Kreises. */
export function inverse(z: C, A: Airfoil): C {
  const w = sub(mul(z, z), [4, 0]);
  const r = Math.sqrt(Math.hypot(w[0], w[1]));
  const t = Math.atan2(w[1], w[0]) / 2;
  const s: C = [r * Math.cos(t), r * Math.sin(t)];
  const a: C = [(z[0] + s[0]) / 2, (z[1] + s[1]) / 2];
  const b: C = [(z[0] - s[0]) / 2, (z[1] - s[1]) / 2];
  return abs2(sub(a, A.mu)) >= abs2(sub(b, A.mu)) ? a : b;
}

/** Zirkulation nach der Kutta-Bedingung (Anströmung 1, Anstellwinkel α in rad). */
export const circulation = (A: Airfoil, alpha: number): number => 4 * Math.PI * A.R * Math.sin(alpha + A.beta);

/** dW/dζ der Strömung um den Kreis (mit Zirkulation), Anströmung 1. */
function dWdZeta(zeta: C, A: Airfoil, alpha: number): C {
  const q = sub(zeta, A.mu);
  const t1: C = [Math.cos(alpha), -Math.sin(alpha)];
  const t2 = div(mul([A.R * A.R, 0], expi(alpha)), mul(q, q));
  const t3 = div([0, circulation(A, alpha) / (2 * Math.PI)], q);
  return add(sub(t1, t2), t3);
}

const dzdZeta = (zeta: C): C => sub([1, 0], div([1, 0], mul(zeta, zeta)));

/** Geschwindigkeit in der Flügelebene (vx, vy) an der Stelle ζ, Anströmung 1. */
export function velocityAt(zeta: C, A: Airfoil, alpha: number): C {
  const w = div(dWdZeta(zeta, A, alpha), dzdZeta(zeta));
  return [w[0], -w[1]];
}

/** Bewegung in der ζ-Ebene: dζ/dt = conj(dW/dζ) / |dz/dζ|². */
export function zetaRate(zeta: C, A: Airfoil, alpha: number): C {
  const dW = dWdZeta(zeta, A, alpha);
  const m = Math.max(abs2(dzdZeta(zeta)), 1e-3);
  return [dW[0] / m, -dW[1] / m];
}

/** Punkt wieder knapp vor den Kreis schieben (Teilchen dürfen nicht ins Profil). */
export function pushOut(zeta: C, A: Airfoil): C {
  const dx = zeta[0] - A.mu[0];
  const dy = zeta[1] - A.mu[1];
  const r = Math.hypot(dx, dy);
  if (r >= A.R * 1.002) return zeta;
  const k = (A.R * 1.002) / Math.max(r, 1e-9);
  return [A.mu[0] + dx * k, A.mu[1] + dy * k];
}

/** Ein Zeitschritt mit dem Mittelpunktverfahren. */
export function advance(zeta: C, A: Airfoil, alpha: number, dt: number): C {
  const k1 = zetaRate(zeta, A, alpha);
  const mid = pushOut([zeta[0] + (k1[0] * dt) / 2, zeta[1] + (k1[1] * dt) / 2], A);
  const k2 = zetaRate(mid, A, alpha);
  return pushOut([zeta[0] + k2[0] * dt, zeta[1] + k2[1] * dt], A);
}

/** Profilumriss in der Flügelebene (n Punkte). */
export function outline(A: Airfoil, n = 120): C[] {
  const pts: C[] = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * 2 * Math.PI;
    pts.push(joukowski(add(A.mu, [A.R * Math.cos(t), A.R * Math.sin(t)])));
  }
  return pts;
}

/** Vorderste und hinterste Stelle des Profils und seine Länge (Profiltiefe). */
export function chord(A: Airfoil): { min: number; max: number; length: number } {
  const xs = outline(A, 360).map((p) => p[0]);
  const min = Math.min(...xs);
  const max = Math.max(...xs);
  return { min, max, length: max - min };
}

/** Flügelebene → Anzeige: Drehung um −α, damit die Luft waagerecht anströmt. */
export function toDisplay(z: C, alpha: number): C {
  return [z[0] * Math.cos(alpha) + z[1] * Math.sin(alpha), -z[0] * Math.sin(alpha) + z[1] * Math.cos(alpha)];
}
export function fromDisplay(p: C, alpha: number): C {
  return [p[0] * Math.cos(alpha) - p[1] * Math.sin(alpha), p[0] * Math.sin(alpha) + p[1] * Math.cos(alpha)];
}

/** Auftriebsbeiwert der reibungsfreien Theorie: c_A = 2Γ/c. */
export const liftCoefficientIdeal = (A: Airfoil, alpha: number): number => (2 * circulation(A, alpha)) / chord(A).length;

/** Vereinfachter Auftriebsbeiwert des echten Flügels mit Strömungsabriss (Winkel in Grad). */
export function liftCoefficient(A: Airfoil, alphaDeg: number): number {
  if (alphaDeg <= STALL_DEG) return REAL * liftCoefficientIdeal(A, alphaDeg * DEG);
  const peak = REAL * liftCoefficientIdeal(A, STALL_DEG * DEG);
  const k = Math.min(1, (alphaDeg - STALL_DEG) / 8);
  return peak * (1 - 0.45 * k);
}

/** Auftriebskraft F = ½·ρ·v²·S·c_A. */
export const liftForce = (cA: number, v: number, s: number, rho = RHO_AIR): number => 0.5 * rho * v * v * s * cA;

/** Geschwindigkeit, bei der der Flügel mit diesem Beiwert die Masse m trägt. */
export function liftOffSpeed(m: number, s: number, cA: number, rho = RHO_AIR): number {
  return cA > 0 ? Math.sqrt((2 * m * G) / (rho * s * cA)) : Infinity;
}

export interface Downwash {
  /** Spannweite in m. */
  span: number;
  /** Masse der umgelenkten Luft je Sekunde in kg/s. */
  massFlow: number;
  /** Abwärtsgeschwindigkeit weit hinter dem Flügel in m/s. */
  w: number;
  /** Winkel des Abwinds in Grad. */
  angle: number;
  /** Kraft aus der Impulsbilanz ṁ·w in N (gleich ½ρv²S·c_A). */
  force: number;
}

/**
 * Impulsbilanz für einen Flügel mit elliptischer Auftriebsverteilung (Traglinientheorie):
 * Eine Luftröhre mit der Spannweite als Durchmesser, ṁ = ρ·v·π·b²/4, wird mit
 * w = 2·v·c_A/(π·Λ) nach unten gelenkt. Damit ist ṁ·w genau die Auftriebskraft.
 */
export function downwash(cA: number, v: number, s: number, aspect: number, rho = RHO_AIR): Downwash {
  const span = Math.sqrt(aspect * s);
  const massFlow = (rho * v * Math.PI * span * span) / 4;
  const w = (2 * v * cA) / (Math.PI * aspect);
  return { span, massFlow, w, angle: v > 0 ? Math.atan(w / v) / DEG : 0, force: massFlow * w };
}

export interface SurfacePoint {
  /** Ort in Profiltiefe 0 (Vorderkante) … 1 (Hinterkante). */
  x: number;
  cp: number;
}

export interface Pressure {
  upper: SurfacePoint[];
  lower: SurfacePoint[];
  /** Kraftbeiwert senkrecht zur Anströmung aus der Druckverteilung (reibungsfrei). */
  cl: number;
}

/**
 * Druckbeiwert c_p = 1 − (V/U)² längs der Oberfläche (Bernoulli) und die daraus
 * aufintegrierte Auftriebszahl. Stützstellen liegen in der Mitte der Segmente, damit die
 * Hinterkante (0/0 in der Abbildung) nie getroffen wird.
 */
export function pressure(A: Airfoil, alpha: number, n = 360): Pressure {
  const c = chord(A);
  const te = -A.beta;
  let cn: C = [0, 0];
  const upper: SurfacePoint[] = [];
  const lower: SurfacePoint[] = [];
  let leading = 0;
  let minX = Infinity;
  const at = (t: number): C => add(A.mu, [A.R * Math.cos(t), A.R * Math.sin(t)]);
  const pts: { x: number; cp: number }[] = [];
  for (let i = 0; i < n; i++) {
    const t0 = te + (i / n) * 2 * Math.PI;
    const t1 = te + ((i + 1) / n) * 2 * Math.PI;
    const za = joukowski(at(t0));
    const zb = joukowski(at(t1));
    const zm = at((t0 + t1) / 2);
    const v = velocityAt(zm, A, alpha);
    const cp = 1 - abs2(v);
    const x = (joukowski(zm)[0] - c.min) / c.length;
    if (x < minX) {
      minX = x;
      leading = i;
    }
    pts.push({ x, cp });
    // Randnormale nach außen mal Länge: (Δy, −Δx) beim Umlauf gegen den Uhrzeigersinn
    cn = [cn[0] - cp * (zb[1] - za[1]), cn[1] + cp * (zb[0] - za[0])];
  }
  for (let i = 0; i <= leading; i++) upper.push(pts[i]!);
  for (let i = leading; i < n; i++) lower.push(pts[i]!);
  upper.reverse();
  // Kraft = −∮ cp n ds, projiziert auf die Richtung senkrecht zur Anströmung
  const lift = (cn[0] * -Math.sin(alpha) + cn[1] * Math.cos(alpha)) / c.length;
  return { upper, lower, cl: lift };
}

export interface Transit {
  /** Laufzeit vom Start bis hinter den Flügel (in Profiltiefen je Anströmgeschwindigkeit). */
  top: number;
  bottom: number;
}

/**
 * Laufzeit zweier Teilchen, die gemeinsam knapp über und knapp unter dem Staupunktstrom
 * vor dem Flügel starten, bis sie eine Profiltiefe hinter der Hinterkante sind. Widerlegt die
 * Regel „oben und unten treffen sich gleichzeitig wieder“.
 */
export function transit(A: Airfoil, alpha: number, offset = 0.03): Transit {
  const c = chord(A);
  const start = -c.length;
  const end = c.length * 0.75;
  // Staustromlinie: Teilchen knapp davor in Anzeigekoordinaten rückwärts suchen
  const stag = stagnationLine(A, alpha, start);
  const time = (side: 1 | -1): number => {
    let z = inverse(fromDisplay([start, stag + side * offset], alpha), A);
    z = pushOut(z, A);
    let t = 0;
    const dt = 0.005;
    for (let i = 0; i < 6000; i++) {
      z = advance(z, A, alpha, dt);
      t += dt;
      if (toDisplay(joukowski(z), alpha)[0] >= end) break;
    }
    return t / c.length;
  };
  return { top: time(1), bottom: time(-1) };
}

/** Höhe (Anzeige) der Stromlinie, die am Staupunkt endet, an der Stelle x = start. */
export function stagnationLine(A: Airfoil, alpha: number, start: number): number {
  let lo = -2;
  let hi = 2;
  for (let k = 0; k < 40; k++) {
    const mid = (lo + hi) / 2;
    let z = pushOut(inverse(fromDisplay([start, mid], alpha), A), A);
    let above = false;
    for (let i = 0; i < 4000; i++) {
      z = advance(z, A, alpha, 0.01);
      const d = toDisplay(joukowski(z), alpha);
      if (d[0] > 0) {
        const te = toDisplay(joukowski([1, 0]), alpha);
        const mean = te[1] * ((d[0] - 0) / Math.max(te[0], 1e-6));
        above = d[1] > mean;
        break;
      }
    }
    if (above) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}
