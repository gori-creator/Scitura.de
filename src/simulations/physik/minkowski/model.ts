/**
 * Spezielle Relativitätstheorie in einer Raumdimension: Lorentz-Transformation, Intervall,
 * Weltlinien, Eigenzeit, Gleichzeitigkeit und Zwillinge.
 *
 * Alle Größen sind so gewählt, dass c = 1 gilt: x und ct haben dieselbe Einheit
 * (Lichtsekunden, Lichtjahre oder 300 m, dem Lichtweg in 1 µs). Geschwindigkeiten sind β = v/c.
 * Modellgrenzen: nur eine Raumrichtung, keine Gravitation, Uhren und Maßstäbe sind ideal.
 */

/** Lichtgeschwindigkeit in m/s (exakt, SI-Definition des Meters). */
export const C_M_PER_S = 299_792_458;

export interface Vec {
  x: number;
  ct: number;
}

export function gamma(beta: number): number {
  return 1 / Math.sqrt(1 - beta * beta);
}

/** Lorentz-Transformation eines Ereignisses ins System, das sich mit β nach rechts bewegt. */
export function lorentz(x: number, ct: number, beta: number): Vec {
  const g = gamma(beta);
  return { x: g * (x - beta * ct), ct: g * (ct - beta * x) };
}

/** Rücktransformation (von S′ nach S). */
export function inverseLorentz(x: number, ct: number, beta: number): Vec {
  return lorentz(x, ct, -beta);
}

/** Raumzeit-Intervall s² = (ct)² − x², in allen Inertialsystemen gleich. */
export function interval(x: number, ct: number): number {
  return ct * ct - x * x;
}

export type Separation = 'zeit' | 'licht' | 'raum';

/** Art des Abstands zweier Ereignisse (Δx, Δct). */
export function classify(dx: number, dct: number): Separation {
  const s2 = interval(dx, dct);
  if (Math.abs(s2) < 1e-9) return 'licht';
  return s2 > 0 ? 'zeit' : 'raum';
}

/** Eigenzeit (zeitartig) bzw. Eigenabstand (raumartig) als Betrag √|s²|. */
export function properMagnitude(dx: number, dct: number): number {
  return Math.sqrt(Math.abs(interval(dx, dct)));
}

/** Relativistische Geschwindigkeitsaddition (in Einheiten von c). */
export function addVelocities(u: number, v: number): number {
  return (u + v) / (1 + u * v);
}

/**
 * Länge, die eine Einheit auf den Achsen von S′ im Diagramm von S hat
 * (im Verhältnis zur Einheit auf den Achsen von S). Der Punkt ct′ = 1 liegt bei
 * (x, ct) = (γβ, γ), sein Abstand vom Ursprung ist γ·√(1 + β²) = √((1+β²)/(1−β²)).
 */
export function unitLength(beta: number): number {
  return Math.sqrt((1 + beta * beta) / (1 - beta * beta));
}

/** Winkel der gekippten Achsen gegen die Achsen von S in Grad: tan α = β. */
export function axisAngle(beta: number): number {
  return (Math.atan(Math.abs(beta)) * 180) / Math.PI;
}

/** Punkt auf der x′-Achse (x′ = a) bzw. ct′-Achse (ct′ = a), in Koordinaten von S. */
export const onXPrime = (a: number, beta: number): Vec => inverseLorentz(a, 0, beta);
export const onTPrime = (a: number, beta: number): Vec => inverseLorentz(0, a, beta);

/** Punkte der Einheitshyperbel x² − (ct)² = ∓k² (Parameter ist die Rapidität). */
export function hyperbola(k: number, kind: 'space' | 'time', from: number, to: number, n = 60): Vec[] {
  const pts: Vec[] = [];
  for (let i = 0; i <= n; i++) {
    const a = from + ((to - from) * i) / n;
    pts.push(kind === 'space' ? { x: k * Math.cosh(a), ct: k * Math.sinh(a) } : { x: k * Math.sinh(a), ct: k * Math.cosh(a) });
  }
  return pts;
}

/**
 * Falsches Ablesen: Fußpunkt des Lots vom Ereignis auf eine gekippte Achse, als Papierlänge
 * in Einheiten von S′ umgerechnet. Zum Vergleich mit dem richtigen (parallelen) Ablesen.
 */
export function perpendicularReading(e: Vec, beta: number): Vec {
  const n = Math.hypot(1, beta);
  const k = unitLength(beta);
  // Richtungsvektoren der x′- und der ct′-Achse (im Bild): (1, β)/n und (β, 1)/n.
  return { x: (e.x + e.ct * beta) / n / k, ct: (e.x * beta + e.ct) / n / k };
}

/* ---------------- Weltlinien ---------------- */

export type Motion = 'ruhe' | 'gleich' | 'licht' | 'umkehr' | 'anfahr';

/** Umkehrzeitpunkt der Weltlinie „hin und zurück“. */
export const TURN_CT = 3;
/** Beschleunigung der „anfahrenden“ Weltlinie in 1/(Einheit), siehe `positionAt`. */
export const ACCEL = 0.4;

/**
 * Ort eines Objekts zur Zeit ct (ct ≥ 0). `beta` ist die Geschwindigkeit der gleichförmigen
 * und der umkehrenden Bewegung; „licht“ läuft mit c nach rechts bei β ≥ 0, sonst nach links.
 * „anfahr“ ist die gleichmäßig beschleunigte Bewegung x = x₀ + (√(1 + (a·ct)²) − 1)/a
 * (Hyperbel, die Geschwindigkeit bleibt stets unter c).
 */
export function positionAt(kind: Motion, x0: number, beta: number, ct: number): number {
  switch (kind) {
    case 'ruhe':
      return x0;
    case 'gleich':
      return x0 + beta * ct;
    case 'licht':
      return x0 + (beta < 0 ? -1 : 1) * ct;
    case 'umkehr':
      return x0 + beta * (ct <= TURN_CT ? ct : 2 * TURN_CT - ct);
    case 'anfahr': {
      const s = beta < 0 ? -1 : 1;
      return x0 + (s * (Math.sqrt(1 + (ACCEL * ct) ** 2) - 1)) / ACCEL;
    }
  }
}

/** Momentangeschwindigkeit β(ct). Am Umkehrpunkt gilt die Geschwindigkeit davor. */
export function velocityAt(kind: Motion, beta: number, ct: number): number {
  switch (kind) {
    case 'ruhe':
      return 0;
    case 'gleich':
      return beta;
    case 'licht':
      return beta < 0 ? -1 : 1;
    case 'umkehr':
      return ct <= TURN_CT ? beta : -beta;
    case 'anfahr':
      return ((beta < 0 ? -1 : 1) * ACCEL * ct) / Math.sqrt(1 + (ACCEL * ct) ** 2);
  }
}

/** Eigenzeit (in Längeneinheiten, c·τ) entlang der Weltlinie von ct = 0 bis `ct`. */
export function properTime(kind: Motion, beta: number, ct: number): number {
  switch (kind) {
    case 'ruhe':
      return ct;
    case 'licht':
      return 0;
    case 'gleich':
    case 'umkehr':
      return ct * Math.sqrt(1 - beta * beta);
    case 'anfahr':
      // ∫√(1 − v²) dt = arsinh(a·ct)/a
      return Math.asinh(ACCEL * ct) / ACCEL;
  }
}

/* ---------------- Gleichzeitigkeit im Zug ---------------- */

export interface Strike {
  /** Vorderes oder hinteres Zugende. */
  end: 'vorn' | 'hinten';
  /** Einschlag in S (Bahnsteig). */
  s: Vec;
  /** Derselbe Einschlag in S′ (Zug). */
  z: Vec;
  /** Ankunft des Lichts beim Beobachter am Bahnsteig (x = 0) und in der Zugmitte, ct in S. */
  atPlatform: number;
  atTrain: number;
}

/**
 * Zwei Blitze an den Zugenden. `inTrain = false`: gleichzeitig im Bahnsteigsystem S;
 * `inTrain = true`: gleichzeitig im Zugsystem S′. `l0` ist die Ruhelänge des Zugs.
 */
export function strikes(beta: number, l0: number, inTrain: boolean): [Strike, Strike] {
  const g = gamma(beta);
  const make = (end: 'vorn' | 'hinten'): Strike => {
    const sign = end === 'vorn' ? 1 : -1;
    // Ereignis im jeweiligen „gleichzeitigen“ System bei Zeit 0.
    const s: Vec = inTrain ? inverseLorentz((sign * l0) / 2, 0, beta) : { x: (sign * l0) / (2 * g), ct: 0 };
    const z = lorentz(s.x, s.ct, beta);
    // Licht läuft zur Zugmitte x = β·ct bzw. zum Bahnsteigbeobachter x = 0.
    const atTrain = sign > 0 ? (s.x + s.ct) / (1 + beta) : (s.ct - s.x) / (1 - beta);
    const atPlatform = s.ct + Math.abs(s.x);
    return { end, s, z, atPlatform, atTrain };
  };
  return [make('hinten'), make('vorn')];
}

/** Zeitdifferenz Δct = ct(vorn) − ct(hinten) in S bzw. S′. */
export function strikeDifference(beta: number, l0: number, inTrain: boolean): { s: number; z: number } {
  const [back, front] = strikes(beta, l0, inTrain);
  return { s: front.s.ct - back.s.ct, z: front.z.ct - back.z.ct };
}

/* ---------------- Dilatation und Kontraktion ---------------- */

/** Ablesewerte einer Uhr (Eigenzeit τ), die in S′ ruht (`moving`) oder in S. */
export function clockReading(beta: number, tau: number, moving: boolean): { s: number; z: number; event: Vec } {
  const event = moving ? onTPrime(tau, beta) : { x: 0, ct: tau };
  const z = lorentz(event.x, event.ct, beta);
  return { s: event.ct, z: z.ct, event };
}

/**
 * Länge eines bewegten Stabs mit Ruhelänge l0. Die Kontraktion ist symmetrisch:
 * Ob er in S′ oder in S ruht, das jeweils andere System misst l0/γ.
 */
export function movingLength(beta: number, l0: number): number {
  return l0 / gamma(beta);
}

/* ---------------- Kausalität ---------------- */

/** β, bei dem zwei Ereignisse (Δx, Δct) gleichzeitig werden; nur raumartig möglich. */
export function simultaneityBeta(dx: number, dct: number): number | null {
  if (classify(dx, dct) !== 'raum') return null;
  return dct / dx;
}

/** Δct′ = γ(Δct − β·Δx). */
export function deltaPrime(dx: number, dct: number, beta: number): Vec {
  return lorentz(dx, dct, beta);
}

/** Kann A eine Ursache von B sein? Nur wenn B im Vorwärts-Lichtkegel von A liegt. */
export function canCause(dx: number, dct: number): boolean {
  return dct > 0 && classify(dx, dct) !== 'raum';
}

/* ---------------- Zwillinge ---------------- */

export interface Twins {
  /** Umkehrpunkt. */
  turn: Vec;
  /** Gesamtzeit auf der Erde in Jahren. */
  earth: number;
  /** Eigenzeit der Reisenden in Jahren. */
  ship: number;
  /** Zeit auf der Erde, die die Reisende „gerade jetzt“ kurz vor bzw. nach der Umkehr meint. */
  nowBefore: number;
  nowAfter: number;
}

/** Hin und zurück mit gleichem Tempo bis zur Entfernung d (in Lichtjahren). */
export function twins(beta: number, d: number): Twins {
  const half = d / beta;
  const earth = 2 * half;
  return {
    turn: { x: d, ct: half },
    earth,
    ship: earth / gamma(beta),
    nowBefore: half - beta * d,
    nowAfter: half + beta * d,
  };
}

/** Weltlinie der Reisenden: Ort zur Erdzeit ct. */
export function shipX(beta: number, d: number, ct: number): number {
  const half = d / beta;
  if (ct <= 0) return 0;
  if (ct >= 2 * half) return 0;
  return ct <= half ? beta * ct : d - beta * (ct - half);
}

/** Eigenzeit der Reisenden zur Erdzeit ct. */
export function shipAge(beta: number, d: number, ct: number): number {
  const earth = (2 * d) / beta;
  return Math.min(earth, Math.max(0, ct)) / gamma(beta);
}

/** Lichtsignal: vom Absende- zum Empfangsereignis. */
export interface Signal {
  from: Vec;
  to: Vec;
}

/** Jahressignale der Erde an das Schiff (je eines zum Ende jedes Erdjahres). */
export function earthSignals(beta: number, d: number): Signal[] {
  const t = twins(beta, d);
  const out: Signal[] = [];
  for (let k = 1; k <= Math.floor(t.earth + 1e-9); k++) {
    // Signal x = ct − k trifft die Weltlinie des Schiffs.
    const outbound = { x: (beta * k) / (1 - beta), ct: k / (1 - beta) };
    let to: Vec;
    if (outbound.ct <= t.turn.ct + 1e-9) to = outbound;
    else {
      // Rückflug: x = d − β(ct − half) und x = ct − k.
      const ct = (d + beta * t.turn.ct + k) / (1 + beta);
      to = { x: ct - k, ct };
    }
    out.push({ from: { x: 0, ct: k }, to });
  }
  return out;
}

/** Jahressignale des Schiffs an die Erde (je eines zum Ende jedes Bordjahres). */
export function shipSignals(beta: number, d: number): Signal[] {
  const t = twins(beta, d);
  const g = gamma(beta);
  const out: Signal[] = [];
  for (let k = 1; k <= Math.floor(t.ship + 1e-9); k++) {
    const ct = k * g;
    const x = shipX(beta, d, ct);
    out.push({ from: { x, ct }, to: { x: 0, ct: ct + x } });
  }
  return out;
}

/** Wie viele Erdsignale kommen auf dem Hinflug (bis zur Umkehr) und danach an? */
export function signalCount(beta: number, d: number): { outbound: number; inbound: number } {
  const t = twins(beta, d);
  const all = earthSignals(beta, d);
  const outbound = all.filter((s) => s.to.ct <= t.turn.ct + 1e-9).length;
  return { outbound, inbound: all.length - outbound };
}

/** Doppler-Faktor √((1 − β)/(1 + β)) für eine sich entfernende Quelle. */
export function doppler(beta: number): number {
  return Math.sqrt((1 - beta) / (1 + beta));
}

/* ---------------- Rundung ---------------- */

export const round = (x: number, digits: number): number => {
  const f = 10 ** digits;
  return Math.round((x + Math.sign(x) * 1e-9) * f) / f || 0;
};
