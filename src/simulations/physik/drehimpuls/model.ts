/**
 * Rechenmodell zu Drehbewegungen: Größen der geradlinigen Bewegung und der Drehung,
 * Trägheitsmomente, Drehmoment, Drehimpulserhaltung, Drehstoß, Rollen, Präzession
 * und Drehimpuls bei Kepler-Bahnen. Reine Funktionen ohne Zeichencode.
 *
 * Einheiten überall in SI: m, kg, s, rad, N, N·m, J.
 */

/** Fallbeschleunigung (Standardwert der Schule, m/s²). */
export const G = 9.81;
/** Gravitationsparameter der Sonne G·M in m³/s² (IAU 2015, nominell). */
export const MU_SUN = 1.3271244e20;
/** Astronomische Einheit in m (IAU 2012, exakt). */
export const AU = 1.495978707e11;
/** Julianisches Jahr in s. */
export const YEAR = 365.25 * 86400;

export const TAU = 2 * Math.PI;
export const rad = (deg: number): number => (deg * Math.PI) / 180;
export const deg = (r: number): number => (r * 180) / Math.PI;
/** Umdrehungen je Sekunde → Winkelgeschwindigkeit in rad/s. */
export const omegaOf = (rps: number): number => TAU * rps;
/** Winkelgeschwindigkeit in rad/s → Umdrehungen je Sekunde. */
export const rpsOf = (omega: number): number => omega / TAU;

/** Sinnvoll runden: drei gültige Ziffern, also so, wie die Anzeige den Wert zeigt. */
export function round3(x: number): number {
  if (x === 0 || !Number.isFinite(x)) return 0;
  const f = 10 ** (2 - Math.floor(Math.log10(Math.abs(x))));
  return Math.round(x * f) / f;
}

/**
 * Nachkommastellen, mit denen eine Bilanz angezeigt wird: drei gültige Ziffern
 * des größten Betrags, für alle Posten gleich.
 */
export function balanceDecimals(...values: number[]): number {
  const max = Math.max(...values.map(Math.abs));
  if (max < 1e-12) return 0;
  return Math.max(0, Math.min(6, 2 - Math.floor(Math.log10(max))));
}

export const roundTo = (x: number, decimals: number): number => {
  const f = 10 ** decimals;
  return Math.round(x * f) / f;
};

/**
 * Posten einer Bilanz so runden, dass `Anfang + Zufuhr = Ende` mit den angezeigten
 * Zahlen aufgeht: Der mittlere Posten ist die Differenz der gerundeten Werte. Eine
 * Stelle mehr als sonst hält ihn nah am genauen Wert (83,3 J statt 84 J).
 */
export function balance(start: number, end: number): { start: number; change: number; end: number; decimals: number } {
  const decimals = Math.min(6, balanceDecimals(start, end) + 1);
  const s = roundTo(start, decimals);
  const e = roundTo(end, decimals);
  return { start: s, change: roundTo(e - s, decimals), end: e, decimals };
}

/* ---------------- Geradlinig und Drehung ---------------- */

export interface Motion {
  /** Beschleunigung a bzw. Winkelbeschleunigung α. */
  acc: number;
  /** Geschwindigkeit v bzw. ω. */
  vel: number;
  /** Weg s bzw. Drehwinkel φ. */
  path: number;
  /** Impuls p bzw. Drehimpuls L. */
  momentum: number;
  /** Bewegungs- bzw. Rotationsenergie. */
  energy: number;
  /** Arbeit W = F·s bzw. M·φ. */
  work: number;
}

/**
 * Gleichmäßig beschleunigt aus der Ruhe. `inertia` ist Masse oder Trägheitsmoment,
 * `drive` die Kraft oder das Drehmoment. Beide Bewegungen folgen denselben Formeln.
 */
export function accelerate(inertia: number, drive: number, t: number): Motion {
  const acc = drive / inertia;
  const vel = acc * t;
  const path = 0.5 * acc * t * t;
  return { acc, vel, path, momentum: inertia * vel, energy: 0.5 * inertia * vel * vel, work: drive * path };
}

/* ---------------- Trägheitsmomente ---------------- */

/** Stange der Länge l um ihre Mitte: J = m·l²/12. */
export const rodInertia = (mass: number, length: number): number => (mass * length * length) / 12;

/** Punktmasse im Abstand r von der Achse. */
export const pointInertia = (mass: number, r: number): number => mass * r * r;

export interface RodSystem {
  rod: number;
  a: number;
  b: number;
  total: number;
}

/** Stange (Länge 2 m) mit zwei verschiebbaren Massen. */
export function rodSystem(rodMass: number, ma: number, ra: number, mb: number, rb: number, length = 2): RodSystem {
  const rod = rodInertia(rodMass, length);
  const a = pointInertia(ma, ra);
  const b = pointInertia(mb, rb);
  return { rod, a, b, total: rod + a + b };
}

export type BodyId = 'ring' | 'zylinder' | 'kugel' | 'hohlkugel' | 'stab';

export const BODY_IDS: readonly BodyId[] = ['ring', 'zylinder', 'kugel', 'hohlkugel', 'stab'];

/**
 * Faktor k in J_S = k·m·R² bei Drehung um die Symmetrieachse durch den Schwerpunkt.
 * Ring (dünn) 1, Vollzylinder ½, Vollkugel 2/5, Hohlkugel (dünn) 2/3. Der Stab hat die
 * halbe Länge R, also l = 2R und J = m·l²/12 = m·R²/3 (Achse quer durch die Mitte).
 */
export const BODY_K: Record<BodyId, number> = { ring: 1, zylinder: 0.5, kugel: 0.4, hohlkugel: 2 / 3, stab: 1 / 3 };

export const bodyInertia = (id: BodyId, mass: number, radius: number): number => BODY_K[id] * mass * radius * radius;

/** Satz von Steiner: J = J_S + m·d² (d = Abstand der Achse vom Schwerpunkt). */
export const steiner = (js: number, mass: number, d: number): number => js + mass * d * d;

/** Tür als dünne Platte um die Kante: J = m·b²/3. */
export const doorInertia = (mass: number, width: number): number => (mass * width * width) / 3;

/* ---------------- Drehmoment ---------------- */

/** Betrag des Drehmoments r × F. β ist der Winkel zwischen r und F in Grad. */
export function torque(r: number, force: number, beta: number): number {
  return r * force * Math.sin(rad(beta));
}

/** Hebelarm: senkrechter Abstand der Wirkungslinie von der Achse. */
export const leverArm = (r: number, beta: number): number => r * Math.sin(rad(beta));

/* ---------------- Drehstuhl ---------------- */

/** Trägheitsmoment von Person und Stuhl ohne Hanteln (Modellwert, kg·m²). */
export const J_BODY = 1.5;

/** Zwei Hanteln der Masse m im Abstand r von der Achse. */
export const chairInertia = (m: number, r: number): number => J_BODY + 2 * pointInertia(m, r);

export interface Spin {
  j1: number;
  j2: number;
  w1: number;
  w2: number;
  /** Drehimpuls, vorher und nachher gleich. */
  L: number;
  e1: number;
  e2: number;
  /** Arbeit der Arme = E₂ − E₁. */
  work: number;
}

/** Arme von r1 nach r2 bewegen, ohne äußeres Drehmoment. */
export function pirouette(m: number, r1: number, r2: number, w1: number): Spin {
  const j1 = chairInertia(m, r1);
  const j2 = chairInertia(m, r2);
  const L = j1 * w1;
  const w2 = L / j2;
  const e1 = 0.5 * j1 * w1 * w1;
  const e2 = 0.5 * j2 * w2 * w2;
  return { j1, j2, w1, w2, L, e1, e2, work: e2 - e1 };
}

/** Falsche Vorstellung zum Vergleich: ω₂, wenn die Rotationsenergie gleich bliebe. */
export function omegaIfEnergyKept(j1: number, w1: number, j2: number): number {
  return w1 * Math.sqrt(j1 / j2);
}

/**
 * Kraft, mit der ein Arm seine Hantel beim Abstand r halten muss (Zentripetalkraft m·ω²·r);
 * ω folgt aus der Drehimpulserhaltung.
 */
export function holdForce(m: number, L: number, r: number): number {
  const w = L / chairInertia(m, r);
  return m * w * w * r;
}

/* ---------------- Drehstoß ---------------- */

export interface Collision {
  j1: number;
  j2: number;
  L1: number;
  L2: number;
  /** Gesamter Drehimpuls, vorher und nachher. */
  L: number;
  /** Gemeinsame Winkelgeschwindigkeit. */
  w: number;
  e1: number;
  e2: number;
  after: number;
  /** In Wärme umgewandelt. */
  heat: number;
}

/** Zwei Scheiben auf gemeinsamer Achse haften aneinander (unelastischer Drehstoß). */
export function discCollision(j1: number, w1: number, j2: number, w2: number): Collision {
  const L1 = j1 * w1;
  const L2 = j2 * w2;
  const w = (L1 + L2) / (j1 + j2);
  const e1 = 0.5 * j1 * w1 * w1;
  const e2 = 0.5 * j2 * w2 * w2;
  const after = 0.5 * (j1 + j2) * w * w;
  return { j1, j2, L1, L2, L: L1 + L2, w, e1, e2, after, heat: e1 + e2 - after };
}

/**
 * Person läuft mit v auf den Rand eines Karussells (Scheibe, Radius R) und springt auf.
 * β ist der Winkel zwischen Laufrichtung und Radius: 90° heißt tangential.
 * Vom Drehlager kommt kein Drehmoment um die Achse, L bleibt erhalten; die Kraft des
 * Lagers ändert aber den Impuls.
 */
export function carouselJump(mk: number, radius: number, w0: number, mp: number, v: number, beta: number): Collision {
  const jk = 0.5 * mk * radius * radius;
  const jp = mp * radius * radius;
  const L1 = jk * w0;
  const L2 = mp * v * radius * Math.sin(rad(beta));
  const w = (L1 + L2) / (jk + jp);
  const e1 = 0.5 * jk * w0 * w0;
  const e2 = 0.5 * mp * v * v;
  const after = 0.5 * (jk + jp) * w * w;
  return { j1: jk, j2: jp, L1, L2, L: L1 + L2, w, e1, e2, after, heat: e1 + e2 - after };
}

/* ---------------- Rollen ---------------- */

export type RollerId = 'kiste' | 'kugel' | 'zylinder' | 'hohlkugel' | 'ring';

export const ROLLERS: readonly RollerId[] = ['kiste', 'kugel', 'zylinder', 'hohlkugel', 'ring'];

/** k = J/(m·r²) beim Rollen; die Kiste dreht sich nicht. */
export const ROLL_K: Record<RollerId, number> = { kiste: 0, kugel: 0.4, zylinder: 0.5, hohlkugel: 2 / 3, ring: 1 };

/** Länge der Rampe in m. */
export const RAMP = 2;

export interface Roll {
  k: number;
  /** Rollt der Körper ohne zu gleiten? */
  rolls: boolean;
  /** Beschleunigung des Schwerpunkts. */
  a: number;
  /** α_rot · R in m/s² (beim Rollen gleich a, beim Gleiten kleiner). */
  rim: number;
  /** Kleinste Haftreibungszahl, bei der noch gerollt wird. */
  muMin: number;
}

/**
 * Bewegung auf der schiefen Ebene mit Neigung `alpha` (Grad). Rollen ohne Gleiten:
 * a = g·sin α / (1 + k), nötig ist μ ≥ tan α · k/(1 + k). Sonst gleitet der Körper mit
 * der Reibungszahl μ. Die Kiste gleitet reibungsfrei.
 */
export function roll(id: RollerId, alpha: number, mu: number, g = G): Roll {
  const k = ROLL_K[id];
  const s = Math.sin(rad(alpha));
  const c = Math.cos(rad(alpha));
  if (k === 0) return { k, rolls: false, a: g * s, rim: 0, muMin: 0 };
  const muMin = (Math.tan(rad(alpha)) * k) / (1 + k);
  if (mu >= muMin - 1e-12) {
    const a = (g * s) / (1 + k);
    return { k, rolls: true, a, rim: a, muMin };
  }
  return { k, rolls: false, a: g * (s - mu * c), rim: (mu * g * c) / k, muMin };
}

/** Zeit für die Strecke s aus der Ruhe. */
export const rollTime = (a: number, s = RAMP): number => Math.sqrt((2 * s) / a);

export interface RollState {
  /** Zurückgelegter Weg (höchstens die Rampenlänge). */
  s: number;
  v: number;
  /** Drehgeschwindigkeit mal Radius. */
  rimSpeed: number;
  done: boolean;
}

export function rollAt(r: Roll, t: number, length = RAMP): RollState {
  const end = rollTime(r.a, length);
  const tt = Math.min(t, end);
  return { s: Math.min(length, 0.5 * r.a * tt * tt), v: r.a * tt, rimSpeed: r.rim * tt, done: t >= end };
}

export interface Split {
  /** Freigesetzte Lageenergie m·g·s·sin α. */
  pot: number;
  trans: number;
  rot: number;
  heat: number;
}

/** Aufteilung der Energie nach der Zeit t. */
export function energySplit(id: RollerId, mass: number, alpha: number, mu: number, t: number, g = G): Split {
  const r = roll(id, alpha, mu, g);
  const at = rollAt(r, t);
  const pot = mass * g * at.s * Math.sin(rad(alpha));
  const trans = 0.5 * mass * at.v * at.v;
  const rot = 0.5 * ROLL_K[id] * mass * at.rimSpeed * at.rimSpeed;
  return { pot, trans, rot, heat: Math.max(0, pot - trans - rot) };
}

/* ---------------- Kreisel ---------------- */

export interface Precession {
  /** Trägheitsmoment der Felge (ganze Masse im Radkranz). */
  j: number;
  /** Eigendrehung in rad/s. */
  w: number;
  L: number;
  /** Drehmoment der Gewichtskraft um den Aufhängepunkt. */
  M: number;
  /** Präzession in rad/s; `null`, wenn sich das Rad nicht dreht. */
  omega: number | null;
  /** Umlaufzeit der Achse in s. */
  period: number | null;
  /** Gilt die Näherung Ω ≪ ω? (Ω/ω < 0,1) */
  valid: boolean;
}

export function precession(mass: number, radius: number, distance: number, rps: number, g = G): Precession {
  const j = mass * radius * radius;
  const w = omegaOf(rps);
  const L = j * w;
  const M = mass * g * distance;
  if (L <= 0) return { j, w, L, M, omega: null, period: null, valid: false };
  const omega = M / L;
  return { j, w, L, M, omega, period: TAU / omega, valid: omega / w < 0.1 };
}

/* ---------------- Komet und Vorbeiflug ---------------- */

export interface Orbit {
  /** Sonnennächste und -fernste Entfernung in AE. */
  rp: number;
  ra: number;
  /** Geschwindigkeiten dort in m/s. */
  vp: number;
  va: number;
  /** Umlaufzeit in Jahren. */
  years: number;
  /** Spezifischer Drehimpuls h = r × v in m²/s. */
  h: number;
}

export function orbit(a: number, e: number): Orbit {
  const am = a * AU;
  const k = MU_SUN / am;
  return {
    rp: a * (1 - e),
    ra: a * (1 + e),
    vp: Math.sqrt((k * (1 + e)) / (1 - e)),
    va: Math.sqrt((k * (1 - e)) / (1 + e)),
    years: (TAU * Math.sqrt(am ** 3 / MU_SUN)) / YEAR,
    h: Math.sqrt(MU_SUN * am * (1 - e * e)),
  };
}

/** Kepler-Gleichung M = E − e·sin E nach E (Newton). */
export function solveKepler(M: number, e: number): number {
  let E = e < 0.8 ? M : Math.PI;
  for (let i = 0; i < 60; i++) {
    const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= d;
    if (Math.abs(d) < 1e-13) break;
  }
  return E;
}

export interface OrbitPoint {
  /** Lage in AE, Sonne im Ursprung, Perihel rechts. */
  x: number;
  y: number;
  r: number;
  /** Bahngeschwindigkeit in m/s. */
  v: number;
  /** sin des Winkels zwischen r und v. */
  sin: number;
}

/** Ort nach dem Bruchteil `phase` (0…1) der Umlaufzeit, gerechnet ab dem Perihel. */
export function orbitAt(a: number, e: number, phase: number): OrbitPoint {
  const E = solveKepler(TAU * (phase - Math.floor(phase)), e);
  const x = a * (Math.cos(E) - e);
  const y = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const r = Math.hypot(x, y);
  const v = Math.sqrt(MU_SUN * (2 / (r * AU) - 1 / (a * AU)));
  const sin = orbit(a, e).h / (r * AU * v);
  return { x, y, r, v, sin: Math.min(1, sin) };
}

export interface Flyby {
  r: number;
  /** sin des Winkels zwischen Ortsvektor und Geschwindigkeit. */
  sin: number;
  L: number;
}

/** Teilchen mit v auf einer Geraden im Abstand b von O, an der Stelle x. */
export function flyby(mass: number, v: number, b: number, x: number): Flyby {
  const r = Math.hypot(x, b);
  const sin = r === 0 ? 0 : b / r;
  return { r, sin, L: mass * v * r * sin };
}
