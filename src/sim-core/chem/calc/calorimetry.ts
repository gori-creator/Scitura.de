/**
 * Kalorimetrie: Temperaturverlauf eines Kalorimeters mit Wärmeverlust
 * (Newtonsches Abkühlungsgesetz), Ausgleichsgeraden durch Vor- und
 * Nachperiode, Extrapolation von ΔT auf den Zeitpunkt der Zugabe,
 * Kalorimeterkonstante aus dem Mischversuch und Mischtemperatur.
 *
 * Schulmodell: Die Wärme der Reaktion wird mit einer Zeitkonstante τ frei
 * (exponentiell abklingende Wärmeleistung), das Kalorimeter tauscht Wärme
 * mit der Umgebung proportional zur Temperaturdifferenz aus (Konstante k).
 * Rühren, Verdunstung und die Wärmekapazität des Thermometers sind nicht
 * eigens modelliert.
 */

/** Ein Messpunkt: Zeit in s, Temperatur in °C. */
export interface TemperatureSample {
  t: number;
  T: number;
}

export interface CalorimeterRunOptions {
  /** Temperatur des Kalorimeterinhalts zu Beginn (°C). */
  T0: number;
  /** Raumtemperatur (°C). */
  ambient: number;
  /**
   * Temperaturänderung ohne Wärmeverlust (K): Q/(m·c + C_K) mit Q > 0 für
   * exotherme Vorgänge (Wärme ans Wasser), negativ für endotherme.
   */
  adiabaticDeltaT: number;
  /** Abkühlkonstante k in 1/s (0 = ideal isoliert). */
  k: number;
  /** Zeitpunkt der Zugabe (s). */
  tAdd: number;
  /** Zeitkonstante der Wärmefreisetzung in s (0 = sofort). */
  tau: number;
}

/**
 * Temperatur zur Zeit t (s) als geschlossene Lösung von
 * dT/dt = −k·(T − T_U) + P(t), P(t) = ΔT_ad/τ · e^(−(t − t_Z)/τ) nach der Zugabe.
 */
export function calorimeterTemperature(o: CalorimeterRunOptions, t: number): number {
  const k = Math.max(0, o.k);
  const u0 = o.T0 - o.ambient;
  if (t <= o.tAdd) return o.ambient + u0 * Math.exp(-k * t);
  const s = t - o.tAdd;
  const uA = u0 * Math.exp(-k * o.tAdd);
  const decay = Math.exp(-k * s);
  let gain: number;
  if (o.tau <= 0) {
    gain = o.adiabaticDeltaT * decay;
  } else {
    const r = 1 / o.tau;
    if (Math.abs(k - r) < 1e-9) gain = o.adiabaticDeltaT * r * s * decay;
    else gain = ((o.adiabaticDeltaT * r) / (k - r)) * (Math.exp(-r * s) - decay);
  }
  return o.ambient + uA * decay + gain;
}

/** Messreihe: Temperatur alle `interval` s von 0 bis `duration` s (einschließlich). */
export function calorimeterRun(o: CalorimeterRunOptions, duration: number, interval: number): TemperatureSample[] {
  const out: TemperatureSample[] = [];
  const n = Math.floor(duration / interval + 1e-9);
  for (let i = 0; i <= n; i++) {
    const t = i * interval;
    out.push({ t, T: calorimeterTemperature(o, t) });
  }
  return out;
}

/** Freigesetzter Anteil der Reaktionswärme bis zur Zeit t (0 … 1). */
export function heatReleased(o: Pick<CalorimeterRunOptions, 'tAdd' | 'tau'>, t: number): number {
  if (t <= o.tAdd) return 0;
  if (o.tau <= 0) return 1;
  return 1 - Math.exp(-(t - o.tAdd) / o.tau);
}

/** Ausgleichsgerade T = a + b·t (kleinste Quadrate). */
export interface FitLine {
  /** Achsenabschnitt in °C (bei t = 0). */
  a: number;
  /** Steigung in K/s. */
  b: number;
  /** Anzahl der Punkte. */
  n: number;
}

/** Ausgleichsgerade durch Messpunkte; bei einem Punkt waagerecht, ohne Punkte null. */
export function fitLine(points: readonly TemperatureSample[]): FitLine | null {
  const n = points.length;
  if (n === 0) return null;
  let st = 0;
  let sT = 0;
  for (const p of points) {
    st += p.t;
    sT += p.T;
  }
  const mt = st / n;
  const mT = sT / n;
  let sxx = 0;
  let sxy = 0;
  for (const p of points) {
    sxx += (p.t - mt) ** 2;
    sxy += (p.t - mt) * (p.T - mT);
  }
  const b = sxx > 0 ? sxy / sxx : 0;
  return { a: mT - b * mt, b, n };
}

/** Wert einer Ausgleichsgerade bei t. */
export function lineAt(l: FitLine, t: number): number {
  return l.a + l.b * t;
}

export interface ExtrapolationResult {
  /** Gerade durch die Vorperiode (t ≤ t_Z). */
  pre: FitLine;
  /** Gerade durch die Nachperiode (t ≥ postStart). */
  post: FitLine;
  /** Temperatur der Vorperiode beim Zugabezeitpunkt. */
  before: number;
  /** Auf den Zugabezeitpunkt zurückgerechnete Temperatur der Nachperiode. */
  after: number;
  /** Extrapoliertes ΔT = after − before. */
  dT: number;
  /** Abgelesenes ΔT: Extremwert nach der Zugabe minus Anfangstemperatur (Vorperiode). */
  read: number;
}

/**
 * ΔT durch Extrapolation (Schulverfahren): Geraden durch die Messpunkte der
 * Vorperiode (t ≤ tAdd) und der Nachperiode (t ≥ postStart), beide auf den
 * Zugabezeitpunkt gerechnet. `read` ist das abgelesene ΔT (Maximum bzw. Minimum
 * nach der Zugabe minus Temperatur der Vorperiode). Null, wenn eine Periode leer ist.
 */
export function extrapolatedDeltaT(samples: readonly TemperatureSample[], tAdd: number, postStart: number): ExtrapolationResult | null {
  const pre = fitLine(samples.filter((p) => p.t <= tAdd));
  const post = fitLine(samples.filter((p) => p.t >= postStart));
  const after = samples.filter((p) => p.t > tAdd);
  if (!pre || !post || after.length === 0) return null;
  const before = lineAt(pre, tAdd);
  const atAdd = lineAt(post, tAdd);
  const dT = atAdd - before;
  let ext = after[0]!.T;
  for (const p of after) ext = dT >= 0 ? Math.max(ext, p.T) : Math.min(ext, p.T);
  return { pre, post, before, after: atAdd, dT, read: ext - before };
}

/**
 * Kalorimeterkonstante C_K in J/K aus dem Mischversuch: warmes Wasser
 * (mHot, THot) wird in kaltes Wasser (mCold, TCold) im Kalorimeter gegossen,
 * gemessen wird die Mischtemperatur Tmix. Die vom warmen Wasser abgegebene Wärme
 * erwärmt das kalte Wasser und das Kalorimeter:
 * C_K = mHot·c·(THot − Tmix)/(Tmix − TCold) − mCold·c. Massen in g, c in J/(g·K).
 */
export function calorimeterConstantFromMixing(mHot: number, THot: number, mCold: number, TCold: number, Tmix: number, c: number): number {
  return (mHot * c * (THot - Tmix)) / (Tmix - TCold) - mCold * c;
}

/**
 * Mischtemperatur in °C, wenn warmes Wasser (mHot, THot) in kaltes Wasser
 * (mCold, TCold) gegossen wird, das mit dem Kalorimeter (C_K in J/K) die
 * Temperatur TCold hat; ohne Wärmeverlust.
 */
export function mixingTemperature(mHot: number, THot: number, mCold: number, TCold: number, c: number, CK = 0): number {
  const hot = mHot * c;
  const cold = mCold * c + CK;
  return (hot * THot + cold * TCold) / (hot + cold);
}

/** Temperaturänderung in K, wenn das Kalorimeter die Wärme Q (kJ) aufnimmt: ΔT = Q/(m·c + C_K). */
export function temperatureChangeFromHeat(heatKJ: number, massG: number, specificHeat: number, calorimeterConstant = 0): number {
  return (heatKJ * 1000) / (massG * specificHeat + calorimeterConstant);
}
