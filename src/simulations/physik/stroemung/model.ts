/**
 * Strömungsphysik: Konstanten und alle Formeln der Simulation (ohne Anzeige).
 *
 * Quellen der Stoffwerte: übliche Schulbuch- und Tabellenwerte bei rund 20 °C. Die Werte
 * der Zähigkeit von Öl, Glyzerin und Honig sowie alle c_W- und c_A-Werte sind Richtwerte
 * (Entwurf, nicht an einer Primärquelle nachgeschlagen).
 */

/** Fallbeschleunigung in m/s². */
export const G = 9.81;
/** Dichte von Wasser in kg/m³ (gerundet). */
export const RHO_WATER = 1000;
/** Dichte der Luft in Bodennähe in kg/m³. */
export const RHO_AIR = 1.2;
/** Normaler Luftdruck in Pa. */
export const P_ATM = 101325;
/** Dampfdruck von Wasser bei 20 °C in Pa (Tabellenwert etwa 2,34 kPa). */
export const P_VAPOR = 2340;

/* ------------------------------------------------------------------ */
/* Rohr: Kontinuität                                                   */
/* ------------------------------------------------------------------ */

/** Querschnittsfläche eines runden Rohrs mit dem Durchmesser d (m) in m². */
export const area = (d: number): number => (Math.PI * d * d) / 4;

/** Durchmesser der Engstelle: A₂ = ratio · A₁ → d₂ = d₁·√ratio. */
export const narrowDiameter = (d1: number, ratio: number): number => d1 * Math.sqrt(ratio);

/** Kontinuitätsgleichung A₁·v₁ = A₂·v₂ → v₂. `ratio` = A₂/A₁. */
export const continuity = (v1: number, ratio: number): number => v1 / ratio;

/** Volumenstrom Q = A·v in m³/s. */
export const volumeFlow = (d: number, v: number): number => area(d) * v;

/** Zeit, um `litres` Liter zu füllen, bei Q in m³/s. */
export const fillTime = (litres: number, q: number): number => (q > 0 ? litres / 1000 / q : Infinity);

/** Glatter Querschnittsverlauf längs u ∈ [0, 1]: A(u)/A₁, Engstelle in der Mitte. */
export function areaRatioAt(u: number, ratio: number): number {
  const s = (x: number) => 0.5 * (1 + Math.tanh(x));
  const k = 45;
  const narrow = s(k * (u - 0.36)) * (1 - s(k * (u - 0.64)));
  return 1 - (1 - ratio) * narrow;
}

/* ------------------------------------------------------------------ */
/* Bernoulli und Verluste                                              */
/* ------------------------------------------------------------------ */

/** Höhe, die zur Geschwindigkeit gehört (Geschwindigkeitshöhe v²/2g) in m. */
export const speedHead = (v: number): number => (v * v) / (2 * G);

/** Druckabfall ohne Reibung im waagerechten Rohr: p₁ − p₂ = ½ρ(v₂² − v₁²). */
export const bernoulliDrop = (v1: number, v2: number, rho = RHO_WATER): number => 0.5 * rho * (v2 * v2 - v1 * v1);

/** Reynolds-Zahl Re = v·d/ν. */
export const reynolds = (v: number, d: number, nu: number): number => (v * d) / nu;

/**
 * Rohrreibungszahl: laminar λ = 64/Re, turbulent (glattes Rohr) nach Blasius
 * λ = 0,3164/Re^0,25 (gültig etwa bis Re = 100 000). Im Übergangsbereich wird zwischen
 * beiden gemischt – dort ist der wirkliche Wert nicht vorhersagbar.
 */
export function frictionFactor(re: number): number {
  if (re <= 0) return 0;
  const lam = 64 / re;
  const turb = 0.3164 / Math.pow(re, 0.25);
  if (re < 2300) return lam;
  if (re > 4000) return turb;
  const k = (re - 2300) / 1700;
  return (1 - k) * lam + k * turb;
}

/** Verlusthöhe nach Darcy-Weisbach: h = λ · L/d · v²/2g. */
export function lossHead(length: number, d: number, v: number, nu: number): number {
  if (v <= 0) return 0;
  return frictionFactor(reynolds(v, d, nu)) * (length / d) * speedHead(v);
}

/** Länge jedes der drei Abschnitte zwischen Einlauf, Engstelle und Auslauf in m. */
export const SECTION = 0.5;

export interface VenturiInput {
  /** Durchmesser des weiten Rohrs in m. */
  d: number;
  /** A₂/A₁. */
  ratio: number;
  v1: number;
  /** Wasserstand im ersten Steigrohr über der Rohrachse in m. */
  h1: number;
  friction: boolean;
}

export interface Venturi {
  v2: number;
  /** Wasserstände in den drei Steigrohren (m), negativ = Unterdruck. */
  h: [number, number, number];
  /** Geschwindigkeitshöhen (m). */
  head: [number, number, number];
  /** Gesamthöhe h + v²/2g je Messstelle. */
  total: [number, number, number];
  /** Drücke als Überdruck in Pa. */
  p: [number, number, number];
  /** Absoluter Druck in der Engstelle unter dem Dampfdruck: Das Wasser verdampft. */
  cavitation: boolean;
}

/** Drei Steigrohre: vor, in und hinter der Engstelle. */
export function venturi(s: VenturiInput): Venturi {
  const nu = 1.0e-6;
  const v2 = continuity(s.v1, s.ratio);
  const d2 = narrowDiameter(s.d, s.ratio);
  const loss = (len: number, d: number, v: number) => (s.friction ? lossHead(len, d, v, nu) : 0);
  // Messstellen in der Mitte der drei Abschnitte: je ein halber Abschnitt davor und danach
  const l12 = loss(SECTION / 2, s.d, s.v1) + loss(SECTION / 2, d2, v2);
  const l23 = loss(SECTION / 2, d2, v2) + loss(SECTION / 2, s.d, s.v1);
  const h1 = s.h1;
  const h2 = h1 - (speedHead(v2) - speedHead(s.v1)) - l12;
  const h3 = h1 - l12 - l23;
  const h: [number, number, number] = [h1, h2, h3];
  const head: [number, number, number] = [speedHead(s.v1), speedHead(v2), speedHead(s.v1)];
  return {
    v2,
    h,
    head,
    total: [h1 + head[0], h2 + head[1], h3 + head[2]],
    p: [RHO_WATER * G * h1, RHO_WATER * G * h2, RHO_WATER * G * h3],
    cavitation: P_ATM + RHO_WATER * G * h2 < P_VAPOR,
  };
}

/** Venturi-Messung: aus dem Höhenunterschied Δh die Geschwindigkeit im weiten Rohr. */
export function venturiSpeed(dh: number, ratio: number): number {
  if (dh <= 0 || ratio >= 1) return 0;
  return Math.sqrt((2 * G * dh) / (1 / (ratio * ratio) - 1));
}

/* ------------------------------------------------------------------ */
/* Ausfluss (Torricelli)                                               */
/* ------------------------------------------------------------------ */

/** Geschwindigkeitsbeiwert eines scharfkantigen Lochs (Richtwert). */
export const PHI = 0.97;
/** Ausflusszahl für den Volumenstrom (Einschnürung und Reibung, Richtwert). */
export const MU = 0.62;

/** Ausflussgeschwindigkeit nach Torricelli: v = √(2gh). */
export const torricelli = (h: number): number => (h > 0 ? Math.sqrt(2 * G * h) : 0);

/** Fallzeit aus der Höhe y (m). */
export const fallTime = (y: number): number => (y > 0 ? Math.sqrt((2 * y) / G) : 0);

/** Wurfweite eines waagerechten Strahls: Loch in der Höhe y, Wasserspiegel in der Höhe top. */
export function range(top: number, y: number, real = false): number {
  const v = torricelli(top - y) * (real ? PHI : 1);
  return v * fallTime(y);
}

/** Volumenstrom durch ein Loch (Durchmesser dl) bei der Druckhöhe h. */
export const outflow = (dl: number, h: number): number => MU * area(dl) * torricelli(h);

/**
 * Zeit, bis der Wasserspiegel eines zylindrischen Behälters von h0 (über dem Loch) auf 0
 * gefallen ist: t = (A_B / (μ·A_L)) · √(2h0/g).
 */
export function emptyTime(h0: number, dTank: number, dHole: number): number {
  if (h0 <= 0) return 0;
  return (area(dTank) / (MU * area(dHole))) * Math.sqrt((2 * h0) / G);
}

/** Spiegelhöhe über dem Loch nach der Zeit t beim Leerlaufen. */
export function headAt(t: number, h0: number, dTank: number, dHole: number): number {
  const k = (MU * area(dHole)) / area(dTank);
  const root = Math.sqrt(h0) - k * Math.sqrt(G / 2) * t;
  return root > 0 ? root * root : 0;
}

/* ------------------------------------------------------------------ */
/* Luftwiderstand                                                      */
/* ------------------------------------------------------------------ */

export type BodyId = 'aufrecht' | 'renn' | 'auto' | 'lkw' | 'schirm' | 'kugel' | 'platte' | 'strom';

export interface DragBody {
  /** Widerstandsbeiwert (Richtwert, Entwurf). */
  cw: number;
  /** Stirnfläche in m². */
  a: number;
  /** Masse in kg (für Rollwiderstand und Fall). */
  m: number;
  /** Rollwiderstandszahl (0 = ohne Räder). */
  cr: number;
}

export const BODIES: Record<BodyId, DragBody> = {
  aufrecht: { cw: 1.1, a: 0.55, m: 90, cr: 0.005 },
  renn: { cw: 0.9, a: 0.36, m: 85, cr: 0.004 },
  auto: { cw: 0.3, a: 2.2, m: 1500, cr: 0.01 },
  lkw: { cw: 0.7, a: 9, m: 40000, cr: 0.006 },
  schirm: { cw: 1.33, a: 40, m: 90, cr: 0 },
  kugel: { cw: 0.45, a: 0.5, m: 90, cr: 0 },
  platte: { cw: 1.17, a: 0.5, m: 90, cr: 0 },
  strom: { cw: 0.08, a: 0.5, m: 90, cr: 0 },
};

export const BODY_IDS = Object.keys(BODIES) as BodyId[];
export const VEHICLES: readonly BodyId[] = ['aufrecht', 'renn', 'auto', 'lkw'];
export const SHAPES: readonly BodyId[] = ['platte', 'kugel', 'strom'];

/** Luftwiderstand F = ½·ρ·c_W·A·v²; das Vorzeichen folgt der Anströmung (Rückenwind: schiebt). */
export function dragForce(cw: number, a: number, vRel: number, rho = RHO_AIR): number {
  return 0.5 * rho * cw * a * vRel * Math.abs(vRel);
}

export interface Ride {
  drag: number;
  roll: number;
  force: number;
  /** Leistung zum Überwinden beider Widerstände in W. */
  power: number;
  /** Anströmgeschwindigkeit in m/s. */
  vRel: number;
}

/** Gleichmäßige Fahrt mit v (m/s) und Gegenwind w (m/s, negativ = Rückenwind). */
export function ride(body: BodyId, v: number, wind: number): Ride {
  const b = BODIES[body];
  const vRel = v + wind;
  const drag = dragForce(b.cw, b.a, vRel);
  const roll = v > 0 ? b.cr * b.m * G : 0;
  const force = drag + roll;
  return { drag, roll, force, power: force * v, vRel };
}

/** Endgeschwindigkeit beim Fallen: Gewichtskraft = Luftwiderstand. */
export function terminalSpeed(m: number, cw: number, a: number, rho = RHO_AIR): number {
  return Math.sqrt((2 * m * G) / (rho * cw * a));
}

/** Gleiche Endgeschwindigkeit wie ein Sprung ohne Reibung aus dieser Höhe: h = v²/2g. */
export const dropHeight = (v: number): number => speedHead(v);

/* ------------------------------------------------------------------ */
/* Laminar und turbulent                                               */
/* ------------------------------------------------------------------ */

export type FluidId = 'wasser' | 'luft' | 'oel' | 'glyzerin' | 'honig';

/** Kinematische Zähigkeit ν in m²/s und Dichte in kg/m³ bei etwa 20 °C (Richtwerte). */
export const FLUIDS: Record<FluidId, { nu: number; rho: number }> = {
  wasser: { nu: 1.0e-6, rho: 1000 },
  luft: { nu: 1.5e-5, rho: 1.2 },
  oel: { nu: 9e-5, rho: 915 },
  glyzerin: { nu: 1.1e-3, rho: 1260 },
  honig: { nu: 5e-3, rho: 1420 },
};
export const FLUID_IDS = Object.keys(FLUIDS) as FluidId[];

export type Regime = 'laminar' | 'transition' | 'turbulent';

export const RE_LAMINAR = 2300;
export const RE_TURBULENT = 4000;

/** Grobe Einteilung der Rohrströmung; die Grenzen sind ein Bereich, keine scharfe Schwelle. */
export function regime(re: number): Regime {
  if (re < RE_LAMINAR) return 'laminar';
  if (re <= RE_TURBULENT) return 'transition';
  return 'turbulent';
}

/**
 * Geschwindigkeit an der Stelle s ∈ [−1, 1] (Abstand von der Rohrachse / Radius),
 * geteilt durch den Mittelwert über den Querschnitt. Laminar: Parabel mit u_max = 2·v̄.
 * Turbulent: 1/7-Potenzgesetz mit u_max = 60/49·v̄. Im Übergang: Mittel aus beiden.
 */
export function profile(s: number, kind: Regime): number {
  const r = Math.min(1, Math.abs(s));
  const lam = 2 * (1 - r * r);
  const turb = (60 / 49) * Math.pow(1 - r, 1 / 7);
  if (kind === 'laminar') return lam;
  if (kind === 'turbulent') return turb;
  return (lam + turb) / 2;
}

/** Kritische Geschwindigkeit, bei der Re = 2300 erreicht ist. */
export const criticalSpeed = (d: number, nu: number): number => (RE_LAMINAR * nu) / d;

/** Druckverlust in Pa je Meter Rohr. */
export function pressureLossPerMetre(v: number, d: number, fluid: FluidId): number {
  const f = FLUIDS[fluid];
  return lossHead(1, d, v, f.nu) * f.rho * G;
}
