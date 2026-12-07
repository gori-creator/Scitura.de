/**
 * Rechnen mit Batterien und Akkus: Kapazität aus den Faraday-Gesetzen,
 * Energie, Reihen- und Parallelschaltung, Klemmenspannung mit
 * Innenwiderstand, Kapazität bei hohem Strom (Peukert, Modellannahme),
 * Entlade- und Ladekurven aus Ruhespannungs-Stützpunkten und die
 * Säuredichte des Bleiakkus.
 *
 * Einheiten: Spannung V, Strom A, Ladung Ah (1 Ah = 3600 C), Energie Wh,
 * Masse g, Molmasse g/mol.
 */
import { FARADAY } from '../constants';
import { LEAD_ACID_DENSITY } from '../data/batteries';

/** Theoretische spezifische Kapazität in mAh/g: z·F/M (1 mAh = 3,6 C). */
export function specificCapacity(molarMass: number, z: number): number {
  return (z * FARADAY) / molarMass / 3.6;
}

/** Ladung in Ah, die n mol eines Stoffs mit z Elektronen je Formeleinheit liefern. */
export function chargeAh(n: number, z: number): number {
  return (n * z * FARADAY) / 3600;
}

/** Masse in g, die für eine Kapazität (Ah) mindestens nötig ist. */
export function massForCapacity(ah: number, molarMass: number, z: number): number {
  return (ah * 3600 * molarMass) / (z * FARADAY);
}

/** Energie in Wh aus Spannung und Ladung (Ah). */
export function energyWh(voltage: number, ah: number): number {
  return voltage * ah;
}

/** Laufzeit in Stunden bei konstantem Strom. */
export function runtimeHours(ah: number, current: number): number {
  return current > 0 ? ah / current : Infinity;
}

export interface CellPack {
  /** Spannung in V. */
  voltage: number;
  /** Kapazität in Ah. */
  capacity: number;
  /** Innenwiderstand in Ω. */
  resistance: number;
  /** Energie in Wh. */
  energy: number;
  /** Zahl der Zellen. */
  cells: number;
}

/**
 * Zellen in s Reihen zu je p parallelen Zellen („sSpP“): Spannungen addieren
 * sich in Reihe, Kapazitäten parallel; Innenwiderstand s·R/p.
 */
export function cellPack(cell: { voltage: number; capacity: number; resistance: number }, series: number, parallel: number): CellPack {
  const s = Math.max(1, Math.round(series));
  const p = Math.max(1, Math.round(parallel));
  const voltage = s * cell.voltage;
  const capacity = p * cell.capacity;
  return { voltage, capacity, resistance: (s * cell.resistance) / p, energy: voltage * capacity, cells: s * p };
}

/** Klemmenspannung: U = U₀ − I·Rᵢ (I > 0 beim Entladen, I < 0 beim Laden). */
export function terminalVoltage(u0: number, current: number, resistance: number): number {
  return u0 - current * resistance;
}

/**
 * Entnehmbare Kapazität bei einem Strom über dem Nennstrom nach Peukert:
 * C(I) = C · (I_N / I)^(k − 1). Unterhalb des Nennstroms bleibt C
 * (Modellannahme, keine Zunahme über den Nennwert).
 */
export function peukertCapacity(capacity: number, ratedCurrent: number, current: number, exponent: number): number {
  if (current <= ratedCurrent || exponent <= 1) return capacity;
  return capacity * Math.pow(ratedCurrent / current, exponent - 1);
}

/** Lineare Interpolation in Stützpunkten [x, y] (x aufsteigend), außerhalb festgehalten. */
export function interpolate(points: readonly (readonly [number, number])[], x: number): number {
  if (points.length === 0) return NaN;
  const first = points[0]!;
  const last = points[points.length - 1]!;
  if (x <= first[0]) return first[1];
  if (x >= last[0]) return last[1];
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i]!;
    const [x0, y0] = points[i - 1]!;
    if (x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  return last[1];
}

export interface CurvePoint {
  /** Entnommene (bzw. geladene) Ladung in Ah. */
  q: number;
  /** Ladezustand 0 … 1. */
  soc: number;
  /** Klemmenspannung in V. */
  u: number;
}

export interface DischargeOptions {
  /** Ruhespannung über dem Ladezustand. */
  ocv: readonly (readonly [number, number])[];
  /** Entnehmbare Kapazität in Ah (z. B. aus `peukertCapacity`). */
  capacity: number;
  current: number;
  resistance: number;
  /** Entladeschlussspannung. */
  cutoff: number;
  /** Ladezustand am Anfang (Standard 1). */
  start?: number;
  /** Zahl der Schritte (Standard 120). */
  steps?: number;
}

/** Klemmenspannung bei einem Ladezustand während der Entladung. */
export function dischargeVoltage(o: Pick<DischargeOptions, 'ocv' | 'current' | 'resistance'>, soc: number): number {
  return terminalVoltage(interpolate(o.ocv, soc), o.current, o.resistance);
}

/**
 * Entladekurve U(Q) vom Startzustand bis zur Entladeschlussspannung. Der
 * letzte Punkt liegt genau auf der Entladeschlussspannung (oder bei
 * Ladezustand 0).
 */
export function dischargeCurve(o: DischargeOptions): CurvePoint[] {
  const start = Math.max(0, Math.min(1, o.start ?? 1));
  const steps = Math.max(4, Math.round(o.steps ?? 120));
  const pts: CurvePoint[] = [];
  // leere Zelle: nur der Startpunkt
  if (start <= 0) return [{ q: 0, soc: 0, u: dischargeVoltage(o, 0) }];
  let prev: CurvePoint | null = null;
  for (let i = 0; i <= steps; i++) {
    const soc = start * (1 - i / steps);
    const u = dischargeVoltage(o, soc);
    const p: CurvePoint = { q: (start - soc) * o.capacity, soc, u };
    if (u <= o.cutoff) {
      if (prev && prev.u > o.cutoff) {
        // Schnittpunkt mit der Entladeschlussspannung
        const f = (prev.u - o.cutoff) / (prev.u - u);
        const s2 = prev.soc + (soc - prev.soc) * f;
        pts.push({ q: (start - s2) * o.capacity, soc: s2, u: o.cutoff });
      } else if (!prev) pts.push(p);
      break;
    }
    pts.push(p);
    prev = p;
  }
  return pts;
}

/** Nutzbare Ladung (Ah) bis zur Entladeschlussspannung. */
export function usableCharge(o: DischargeOptions): number {
  const c = dischargeCurve(o);
  return c.length ? c[c.length - 1]!.q : 0;
}

/** Energie (Wh) unter einer Kurve U(Q) (Trapezregel). */
export function curveEnergy(points: readonly CurvePoint[]): number {
  let w = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    w += Math.abs(b.q - a.q) * (a.u + b.u) * 0.5;
  }
  return w;
}

/** Säuredichte des Bleiakkus (g/cm³) beim Ladezustand (linear, Richtwert). */
export function leadAcidDensity(soc: number): number {
  const s = Math.max(0, Math.min(1, soc));
  return LEAD_ACID_DENSITY.empty + s * (LEAD_ACID_DENSITY.full - LEAD_ACID_DENSITY.empty);
}

/** Ladezustand aus der Säuredichte (Umkehrung von `leadAcidDensity`). */
export function leadAcidSoc(density: number): number {
  return Math.max(0, Math.min(1, (density - LEAD_ACID_DENSITY.empty) / (LEAD_ACID_DENSITY.full - LEAD_ACID_DENSITY.empty)));
}

/** Ruhespannung einer Bleizelle nach der Faustregel U₀ ≈ ρ/(g/cm³) + 0,84 V (Richtwert). */
export function leadAcidRestVoltage(density: number): number {
  return density + 0.84;
}

export interface ChargeStep {
  /** Zeit in h. */
  t: number;
  soc: number;
  /** Ladestrom in A (positiv). */
  current: number;
  /** Klemmenspannung in V. */
  u: number;
  /** Phase: konstanter Strom oder konstante Spannung. */
  phase: 'cc' | 'cv';
}

/**
 * Laden mit konstantem Strom bis zur Ladeschlussspannung, danach mit
 * konstanter Spannung, bis der Strom unter `endCurrent` fällt (CC-CV, wie bei
 * Lithium-Ionen- und Bleiakkus). Einfaches Modell: U = U₀(soc) + I·Rᵢ;
 * in der CV-Phase I = (U_max − U₀)/Rᵢ.
 */
export function chargeCurve(o: {
  ocv: readonly (readonly [number, number])[];
  capacity: number;
  current: number;
  resistance: number;
  maxVoltage: number;
  endCurrent: number;
  start?: number;
  dt?: number;
  maxHours?: number;
}): ChargeStep[] {
  const dt = o.dt ?? 0.01;
  const maxH = o.maxHours ?? 12;
  let soc = Math.max(0, Math.min(1, o.start ?? 0));
  let t = 0;
  const out: ChargeStep[] = [];
  while (t <= maxH) {
    const u0 = interpolate(o.ocv, soc);
    let current = o.current;
    let phase: 'cc' | 'cv' = 'cc';
    if (u0 + current * o.resistance >= o.maxVoltage) {
      phase = 'cv';
      current = Math.max(0, (o.maxVoltage - u0) / o.resistance);
    }
    const u = phase === 'cv' ? o.maxVoltage : u0 + current * o.resistance;
    out.push({ t, soc, current, u, phase });
    if ((phase === 'cv' && current < o.endCurrent) || soc >= 1) break;
    soc = Math.min(1, soc + (current * dt) / o.capacity);
    t += dt;
  }
  return out;
}
