/**
 * Wärmekraftmaschine, Wärmepumpe und Entropie: die ganze Rechnung ohne Zeichencode.
 *
 * Einheiten: Temperaturen ϑ in °C oder T in K, Energie in J, Volumen in Litern,
 * Druck in bar. Alle Kreisprozesse rechnen mit einem idealen Gas ohne Reibung.
 */

/** Universelle Gaskonstante in J/(mol·K), CODATA 2018 (gerundet). */
export const R = 8.314462618;
/** Nullpunkt der Celsiusskala in Kelvin (Definition). */
export const ZERO_C = 273.15;
/** Adiabatenexponent κ = c_p/c_V von Luft (zweiatomige Gase). */
export const KAPPA = 1.4;
/** Molare Wärmekapazität bei konstantem Volumen, c_V = R/(κ − 1), in J/(mol·K). */
export const CV = R / (KAPPA - 1);
/** Spezifische Wärmekapazität von Wasser in kJ/(kg·K) (Richtwert bei 15 °C). */
export const C_WATER = 4.19;

/** Auf `digits` Nachkommastellen runden (wie die Anzeige). */
export const roundTo = (x: number, digits: number): number => Math.round(x * 10 ** digits + Math.sign(x) * 1e-7) / 10 ** digits;

export const toKelvin = (c: number): number => c + ZERO_C;

/* ------------------------------------------------------------------ */
/* Wirkungsgrad und Energiefluss                                       */
/* ------------------------------------------------------------------ */

/** Höchster Wirkungsgrad einer Maschine zwischen zwei Temperaturen in Kelvin (Carnot). */
export function carnotEfficiency(tHot: number, tCold: number): number {
  return tHot > tCold && tCold > 0 ? 1 - tCold / tHot : 0;
}

/** Dieselbe Formel mit °C eingesetzt: die typische Falschrechnung (nur zum Zeigen). */
export function wrongCelsiusEfficiency(hotC: number, coldC: number): number {
  return hotC === 0 ? 0 : 1 - coldC / hotC;
}

export interface EngineFlow {
  qh: number;
  work: number;
  qc: number;
  eta: number;
  /** Grenze nach Carnot. */
  limit: number;
  /** Nutzt eine wirkliche Maschine mehr als erlaubt, ist sie nicht möglich. */
  possible: boolean;
  /** Entropiebilanz der beiden Reservoire in J/K je Einheit der Energie. */
  entropy: number;
}

/**
 * Energiefluss einer Maschine mit der Wärme `qh` und dem Wirkungsgrad `eta` (0…1)
 * zwischen den Temperaturen `hotC` und `coldC` in °C.
 */
export function engineFlow(qh: number, eta: number, hotC: number, coldC: number): EngineFlow {
  const th = toKelvin(hotC);
  const tc = toKelvin(coldC);
  const work = eta * qh;
  const qc = qh - work;
  const limit = carnotEfficiency(th, tc);
  return { qh, work, qc, eta, limit, possible: th > tc && eta <= limit + 1e-9, entropy: qc / tc - qh / th };
}

/**
 * Erwärmung eines Flusses durch die Abwärmeleistung `powerMW` bei `flow` m³/s
 * Durchfluss: ΔT = P / (ṁ · c). 1 m³ Wasser = 1000 kg.
 */
export function riverWarming(powerMW: number, flow: number): number {
  return flow > 0 ? (powerMW * 1000) / (flow * 1000 * C_WATER) : 0;
}

export interface Cogeneration {
  power: number;
  heat: number;
  lost: number;
  total: number;
}

/**
 * Kraft-Wärme-Kopplung: Vom Rest Q_h − W wird der Anteil `use` (0…1) als
 * Fernwärme verkauft, der Rest geht verloren.
 */
export function cogeneration(qh: number, eta: number, use: number): Cogeneration {
  const power = eta * qh;
  const heat = (qh - power) * use;
  return { power, heat, lost: qh - power - heat, total: qh > 0 ? (power + heat) / qh : 0 };
}

/* ------------------------------------------------------------------ */
/* Beispielmaschinen (gerundete Richtwerte, Entwurf)                   */
/* ------------------------------------------------------------------ */

export const ENGINE_KINDS = ['kraftwerk', 'auto', 'dampf', 'fluss', 'fernwaerme', 'eigen'] as const;
export type EngineKind = (typeof ENGINE_KINDS)[number];

export interface EngineExample {
  hot: number;
  cold: number;
  /** wirklicher Wirkungsgrad in Prozent */
  eta: number;
  /** zugeführte Wärme je Sekunde bzw. je Zeitabschnitt */
  qh: number;
  unit: 'MW' | 'kW' | 'J';
}

export const ENGINE_EXAMPLES: Record<EngineKind, EngineExample> = {
  kraftwerk: { hot: 540, cold: 30, eta: 40, qh: 2500, unit: 'MW' },
  auto: { hot: 2000, cold: 20, eta: 30, qh: 100, unit: 'kW' },
  dampf: { hot: 180, cold: 100, eta: 6, qh: 200, unit: 'kW' },
  fluss: { hot: 300, cold: 25, eta: 34, qh: 3000, unit: 'MW' },
  fernwaerme: { hot: 540, cold: 100, eta: 30, qh: 500, unit: 'MW' },
  eigen: { hot: 327, cold: 27, eta: 30, qh: 1000, unit: 'J' },
};

/* ------------------------------------------------------------------ */
/* Viertaktmotor (idealisierter Otto-Prozess)                          */
/* ------------------------------------------------------------------ */

/** Hubraum eines Zylinders in Litern. */
export const STROKE_VOLUME = 0.5;
/** Ansaugzustand: 1 bar und 300 K. */
export const INTAKE_P = 1;
export const INTAKE_T = 300;

/**
 * Ablauf in sechs Abschnitten, jeder mit der Länge 1:
 * 0 Ansaugen, 1 Verdichten, 2 Zündung (Kolben steht), 3 Arbeiten,
 * 4 Auslassventil öffnet (Kolben steht), 5 Ausstoßen.
 */
export const OTTO_PHASES = 6;
/** Takt 1–4 zu jedem Abschnitt. */
export const STROKE_OF_PHASE = [1, 2, 3, 3, 4, 4] as const;
/** Beginn eines Takts im Ablauf. */
export const STROKE_START = [0, 1, 2, 5] as const;

export interface OttoCycle {
  r: number;
  /** zusätzliche Temperatur durch die Verbrennung in K */
  heat: number;
  vMin: number;
  vMax: number;
  /** Stoffmenge in mol */
  n: number;
  t: [number, number, number, number];
  p: [number, number, number, number];
  qIn: number;
  qOut: number;
  work: number;
  eta: number;
}

/**
 * Die vier Eckpunkte: 1 unten vor dem Verdichten, 2 oben vor der Zündung,
 * 3 oben nach der Zündung, 4 unten vor dem Öffnen des Auslassventils.
 */
export function ottoCycle(r: number, heat: number): OttoCycle {
  const vMin = STROKE_VOLUME / (r - 1);
  const vMax = vMin + STROKE_VOLUME;
  const n = (INTAKE_P * 1e5 * vMax * 1e-3) / (R * INTAKE_T);
  const t1 = INTAKE_T;
  const t2 = t1 * r ** (KAPPA - 1);
  const t3 = t2 + heat;
  const t4 = t3 * r ** (1 - KAPPA);
  const p1 = INTAKE_P;
  const p2 = p1 * r ** KAPPA;
  const p3 = (p2 * t3) / t2;
  const p4 = p3 * r ** -KAPPA;
  const qIn = n * CV * (t3 - t2);
  const qOut = n * CV * (t4 - t1);
  return { r, heat, vMin, vMax, n, t: [t1, t2, t3, t4], p: [p1, p2, p3, p4], qIn, qOut, work: qIn - qOut, eta: 1 - r ** (1 - KAPPA) };
}

export interface OttoState {
  phase: number;
  stroke: number;
  /** Fortschritt im Abschnitt 0…1 */
  f: number;
  /** Kurbelwinkel in Grad, 0 = oberer Totpunkt beim Ansaugen */
  angle: number;
  /** Kolbenstellung: 0 = oben (kleinstes Volumen), 1 = unten */
  piston: number;
  V: number;
  p: number;
  T: number;
  intake: boolean;
  exhaust: boolean;
  spark: boolean;
}

/** Kurbelwinkel (Grad) zu jedem Abschnitt; in 2 und 4 steht die Kurbel. */
function crankAngle(phase: number, f: number): number {
  const base = [0, 180, 360, 360, 540, 540];
  const span = [180, 180, 0, 180, 0, 180];
  return base[phase]! + span[phase]! * f;
}

/** Kolbenstellung aus dem Kurbelwinkel (sinusförmig, ohne Pleuelkorrektur). */
export const pistonAt = (angle: number): number => (1 - Math.cos((angle * Math.PI) / 180)) / 2;

/** Der Zustand des Zylinders an der Stelle `s` ∈ [0, 6] des Ablaufs. */
export function ottoState(c: OttoCycle, s: number): OttoState {
  const x = Math.min(OTTO_PHASES, Math.max(0, s));
  const phase = Math.min(OTTO_PHASES - 1, Math.floor(x));
  const f = x - phase;
  const angle = crankAngle(phase, f);
  const piston = pistonAt(angle);
  const V = c.vMin + STROKE_VOLUME * piston;
  const [t1, , t3] = c.t;
  const [p1, p2, p3, p4] = c.p;
  let p: number;
  let T: number;
  switch (phase) {
    case 1:
      p = p1 * (c.vMax / V) ** KAPPA;
      T = t1 * (c.vMax / V) ** (KAPPA - 1);
      break;
    case 2:
      T = c.t[1] + (t3 - c.t[1]) * f;
      p = p2 + (p3 - p2) * f;
      break;
    case 3:
      p = p3 * (c.vMin / V) ** KAPPA;
      T = t3 * (c.vMin / V) ** (KAPPA - 1);
      break;
    case 4:
      T = c.t[3] + (t1 - c.t[3]) * f;
      p = p4 + (p1 - p4) * f;
      break;
    default:
      p = p1;
      T = t1;
  }
  return {
    phase,
    stroke: STROKE_OF_PHASE[phase]!,
    f,
    angle,
    piston,
    V,
    p,
    T,
    intake: phase === 0,
    exhaust: phase === 4 || phase === 5,
    spark: phase === 2,
  };
}

/** Punkte der Kurve im p-V-Diagramm (ein vollständiger Umlauf ohne Stillstand). */
export function ottoCurve(c: OttoCycle, steps = 24): { V: number; p: number; phase: number }[] {
  const out: { V: number; p: number; phase: number }[] = [];
  for (let phase = 0; phase < OTTO_PHASES; phase++) {
    for (let i = 0; i <= steps; i++) {
      const s = ottoState(c, phase + (i / steps) * 0.999999);
      out.push({ V: s.V, p: s.p, phase });
    }
  }
  return out;
}

/** Typischer wirklicher Bestwert eines Ottomotors in Prozent (Richtwert, Entwurf). */
export const REAL_OTTO_PERCENT = 35;

/* ------------------------------------------------------------------ */
/* Stirling-Prozess (ideal) und Carnot zum Vergleich                   */
/* ------------------------------------------------------------------ */

/** Gas im Stirlingmotor: Stoffmenge in mol und kleines Volumen in Litern. */
export const STIRLING_N = 0.01;
export const STIRLING_V1 = 0.1;

export interface Stirling {
  th: number;
  tc: number;
  ratio: number;
  regen: number;
  v1: number;
  v2: number;
  /** Wärme beim isothermen Ausdehnen (J) */
  qIso: number;
  /** Wärme beim isothermen Verdichten (J) */
  qIsoCold: number;
  /** Wärme, die beim Aufheizen bei gleichem Volumen nötig ist (J) */
  qChange: number;
  /** davon aus dem heißen Reservoir (nicht aus dem Regenerator) */
  qExtra: number;
  qIn: number;
  qOut: number;
  work: number;
  eta: number;
  carnot: number;
}

export function stirling(th: number, tc: number, ratio: number, regen: number): Stirling {
  const v1 = STIRLING_V1;
  const v2 = v1 * ratio;
  const hot = Math.max(th, tc);
  const lnv = Math.log(ratio);
  const qIso = STIRLING_N * R * hot * lnv;
  const qIsoCold = STIRLING_N * R * tc * lnv;
  const qChange = STIRLING_N * CV * (hot - tc);
  const qExtra = (1 - regen) * qChange;
  const work = qIso - qIsoCold;
  const qIn = qIso + qExtra;
  return { th: hot, tc, ratio, regen, v1, v2, qIso, qIsoCold, qChange, qExtra, qIn, qOut: qIn - work, work, eta: qIn > 0 ? work / qIn : 0, carnot: carnotEfficiency(hot, tc) };
}

/** Namen der vier Abschnitte: 0 isotherm heiß, 1 isochor kühlen, 2 isotherm kalt, 3 isochor heizen. */
export type CyclePhase = 0 | 1 | 2 | 3;

export interface StirlingState {
  phase: CyclePhase;
  f: number;
  /** Volumen über dem heißen bzw. kalten Kolben in Litern */
  vHot: number;
  vCold: number;
  V: number;
  T: number;
  p: number;
  /** 0 = Gas ganz im heißen, 1 = ganz im kalten Zylinder */
  coldShare: number;
}

const phaseOf = (s: number): { phase: CyclePhase; f: number } => {
  const x = Math.min(4, Math.max(0, s));
  const phase = Math.min(3, Math.floor(x)) as CyclePhase;
  return { phase, f: x - phase };
};

/** Druck in bar für n mol bei T Kelvin und V Litern. */
export const pressureBar = (n: number, T: number, V: number): number => (n * R * T) / (V * 1e-3) / 1e5;

export function stirlingState(c: Stirling, s: number): StirlingState {
  const { phase, f } = phaseOf(s);
  let vHot: number;
  let vCold: number;
  let T: number;
  if (phase === 0) {
    vHot = c.v1 + (c.v2 - c.v1) * f;
    vCold = 0;
    T = c.th;
  } else if (phase === 1) {
    vHot = c.v2 * (1 - f);
    vCold = c.v2 * f;
    T = c.th + (c.tc - c.th) * f;
  } else if (phase === 2) {
    vHot = 0;
    vCold = c.v2 + (c.v1 - c.v2) * f;
    T = c.tc;
  } else {
    vHot = c.v1 * f;
    vCold = c.v1 * (1 - f);
    T = c.tc + (c.th - c.tc) * f;
  }
  const V = vHot + vCold;
  return { phase, f, vHot, vCold, V, T, p: pressureBar(STIRLING_N, T, V), coldShare: vCold / V };
}

export interface CarnotCycle {
  v: [number, number, number, number];
  qIn: number;
  qOut: number;
  work: number;
  eta: number;
}

/** Carnot-Prozess mit demselben Gas, derselben isothermen Ausdehnung V1 → V2 und denselben Temperaturen. */
export function carnotCycle(th: number, tc: number, ratio: number): CarnotCycle {
  const k = (Math.max(th, tc) / tc) ** (1 / (KAPPA - 1));
  const v1 = STIRLING_V1;
  const v2 = v1 * ratio;
  const hot = Math.max(th, tc);
  const qIn = STIRLING_N * R * hot * Math.log(ratio);
  const qOut = STIRLING_N * R * tc * Math.log(ratio);
  return { v: [v1, v2, v2 * k, v1 * k], qIn, qOut, work: qIn - qOut, eta: carnotEfficiency(hot, tc) };
}

export function carnotState(c: CarnotCycle, th: number, tc: number, s: number): { phase: CyclePhase; V: number; T: number; p: number } {
  const { phase, f } = phaseOf(s);
  const [v1, v2, v3, v4] = c.v;
  const hot = Math.max(th, tc);
  const geo = (a: number, b: number) => a * (b / a) ** f;
  const V = phase === 0 ? geo(v1, v2) : phase === 1 ? geo(v2, v3) : phase === 2 ? geo(v3, v4) : geo(v4, v1);
  const T = phase === 0 ? hot : phase === 2 ? tc : phase === 1 ? hot * (v2 / V) ** (KAPPA - 1) : tc * (v4 / V) ** (KAPPA - 1);
  return { phase, V, T, p: pressureBar(STIRLING_N, T, V) };
}

/** Fläche unter einer geschlossenen Kurve in J (Trapezregel; p in bar, V in L ergibt 100 J je bar·L). */
export function loopWork(points: readonly { V: number; p: number }[]): number {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i]!;
    const b = points[(i + 1) % points.length]!;
    sum += ((a.p + b.p) / 2) * (b.V - a.V);
  }
  return sum * 100;
}

export const stirlingCurve = (c: Stirling, steps = 40): StirlingState[] =>
  Array.from({ length: 4 * steps + 1 }, (_, i) => stirlingState(c, i / steps));

export const carnotCurve = (c: CarnotCycle, th: number, tc: number, steps = 40): { V: number; p: number }[] =>
  Array.from({ length: 4 * steps + 1 }, (_, i) => carnotState(c, th, tc, i / steps));

/* ------------------------------------------------------------------ */
/* Wärmepumpe und Kühlschrank                                          */
/* ------------------------------------------------------------------ */

export type Device = 'wp' | 'ks';

export interface PumpResult {
  /** ideale Leistungszahl (Carnot) */
  ideal: number;
  /** wirkliche Leistungszahl = Gütegrad · ideal */
  cop: number;
  /** Wärme an der heißen Seite, Arbeit, Wärme von der kalten Seite (W oder kW) */
  qh: number;
  work: number;
  qc: number;
  /** Stimmen die Temperaturen (heiße Seite wirklich heißer)? */
  valid: boolean;
}

/** Ideale Leistungszahl der Wärmepumpe: Nutzen ist die Wärme an der warmen Seite. */
export const idealCopHeating = (hotC: number, coldC: number): number =>
  hotC > coldC ? toKelvin(hotC) / (hotC - coldC) : 0;

/** Ideale Leistungszahl des Kühlschranks: Nutzen ist die Wärme aus dem Kalten. */
export const idealCopCooling = (hotC: number, coldC: number): number =>
  hotC > coldC ? toKelvin(coldC) / (hotC - coldC) : 0;

/** Wärmepumpe mit Heizleistung `heat` (kW). */
export function heatPump(sourceC: number, flowC: number, grade: number, heat: number): PumpResult {
  const ideal = idealCopHeating(flowC, sourceC);
  const cop = Math.max(1, grade * ideal);
  const valid = ideal > 0;
  const work = valid ? heat / cop : 0;
  return { ideal, cop: valid ? cop : 0, qh: valid ? heat : 0, work, qc: valid ? heat - work : 0, valid };
}

/** Kühlschrank, der die Leistung `cooling` (W) aus dem Innenraum holt. */
export function fridge(insideC: number, roomC: number, grade: number, cooling: number): PumpResult {
  const ideal = idealCopCooling(roomC, insideC);
  const cop = grade * ideal;
  const valid = ideal > 0 && cop > 0;
  const work = valid ? cooling / cop : 0;
  return { ideal, cop: valid ? cop : 0, qc: valid ? cooling : 0, work, qh: valid ? cooling + work : 0, valid };
}

/** Kurve ε über der Außentemperatur für die Wärmepumpe (ohne Werte bei kleiner Spreizung). */
export function copCurve(flowC: number, grade: number, from = -20, to = 20, step = 1): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let t = from; t <= to + 1e-9; t += step) if (flowC - t > 1) out.push({ x: t, y: Math.max(1, grade * idealCopHeating(flowC, t)) });
  return out;
}

/* ------------------------------------------------------------------ */
/* Zweiter Hauptsatz: Entropiebilanz                                   */
/* ------------------------------------------------------------------ */

export const PROCESSES = ['leitung', 'carnot', 'real', 'perfekt'] as const;
export type Process = (typeof PROCESSES)[number];

export interface Balance {
  process: Process;
  reversed: boolean;
  /** vom heißen Reservoir abgegebene Wärme (J); negativ, wenn es Wärme aufnimmt */
  qHot: number;
  /** ins kalte Reservoir fließende Wärme (J); negativ, wenn es Wärme abgibt */
  qCold: number;
  /** abgegebene Arbeit (J); negativ, wenn Arbeit zugeführt wird */
  work: number;
  dsHot: number;
  dsCold: number;
  ds: number;
  /** 'no': verstößt gegen den 2. Hauptsatz; 'rev': umkehrbar; 'irr': nicht umkehrbar */
  verdict: 'no' | 'rev' | 'irr';
  /** Arbeit, die bei umkehrbarer Führung möglich gewesen wäre, aber nicht gewonnen wurde (J) */
  lost: number;
}

/** Anteil am Carnot-Wirkungsgrad, den die „wirkliche“ Maschine im Beispiel erreicht. */
export const REAL_SHARE = 0.6;

/**
 * Entropiebilanz für die Wärme `q` (J) zwischen den Reservoiren `hotC` und `coldC`.
 * `reversed` spielt den Vorgang rückwärts: Alle Ströme wechseln das Vorzeichen.
 */
export function entropyBalance(process: Process, q: number, hotC: number, coldC: number, reversed = false): Balance {
  const th = toKelvin(hotC);
  const tc = toKelvin(coldC);
  const eta = carnotEfficiency(th, tc);
  const work = process === 'leitung' ? 0 : process === 'carnot' ? eta * q : process === 'real' ? REAL_SHARE * eta * q : q;
  const sign = reversed ? -1 : 1;
  const qHot = sign * q;
  const qCold = sign * (q - work);
  const dsHot = -qHot / th;
  const dsCold = qCold / tc;
  const raw = dsHot + dsCold;
  const ds = Math.abs(raw) < 1e-9 ? 0 : raw;
  const lost = sign > 0 && ds > 0 ? tc * ds : 0;
  return { process, reversed, qHot, qCold, work: sign * work, dsHot, dsCold, ds, verdict: ds < 0 ? 'no' : ds === 0 ? 'rev' : 'irr', lost };
}

/* ------------------------------------------------------------------ */
/* Heizen im Vergleich                                                 */
/* ------------------------------------------------------------------ */

export const HEATERS = ['gas', 'strom', 'pumpe'] as const;
export type Heater = (typeof HEATERS)[number];

export interface Heating {
  kind: Heater;
  useful: number;
  /** Endenergie: Gas bzw. Strom (kWh) */
  end: number;
  /** aus der Umgebung geholte Wärme (kWh) */
  env: number;
  /** Verlust bei der Umwandlung im Haus (kWh) */
  loss: number;
  /** Primärenergie (kWh) */
  primary: number;
}

export interface HeatingInput {
  /** Nutzwärme im Jahr in kWh */
  demand: number;
  /** Nutzungsgrad des Gaskessels 0…1 */
  boiler: number;
  /** Jahresarbeitszahl der Wärmepumpe */
  jaz: number;
  /** Primärenergiefaktoren für Strom und Gas (Annahme) */
  pfPower: number;
  pfGas: number;
}

export function heating(i: HeatingInput): Record<Heater, Heating> {
  const make = (kind: Heater, end: number, env: number, factor: number): Heating => ({
    kind,
    useful: i.demand,
    end,
    env,
    loss: Math.max(0, end + env - i.demand),
    primary: end * factor,
  });
  return {
    gas: make('gas', i.demand / i.boiler, 0, i.pfGas),
    strom: make('strom', i.demand, 0, i.pfPower),
    pumpe: make('pumpe', i.demand / i.jaz, i.demand - i.demand / i.jaz, i.pfPower),
  };
}

/** Ab dieser Arbeitszahl braucht die Wärmepumpe weniger Primärenergie als der Gaskessel. */
export const breakEvenJaz = (i: Pick<HeatingInput, 'boiler' | 'pfPower' | 'pfGas'>): number => (i.pfPower * i.boiler) / i.pfGas;
