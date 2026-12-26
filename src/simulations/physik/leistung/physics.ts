/**
 * Mechanische Arbeit und Leistung beim Treppensteigen und Vergleich mit
 * typischen Leistungen von Geräten und Maschinen.
 */

export const G = 9.81;
/** 1 PS in Watt. */
export const PS = 735.5;

/** Hubarbeit W = m·g·h in J. */
export function work(m: number, h: number): number {
  return m * G * h;
}

/** Leistung P = W/t in W. */
export function power(m: number, h: number, t: number): number {
  return work(m, h) / t;
}

export interface Reference {
  id: string;
  /** Leistung in W. */
  P: number;
  de: string;
  en: string;
}

/** Typische Leistungen zum Vergleich (gerundete Richtwerte). */
export const REFERENCES: readonly Reference[] = [
  { id: 'handy', P: 5, de: 'Handy laden', en: 'charging a phone' },
  { id: 'led', P: 10, de: 'LED-Lampe', en: 'LED lamp' },
  { id: 'dauer', P: 100, de: 'Mensch, stundenlang', en: 'human, for hours' },
  { id: 'pferd', P: 736, de: 'Pferd (1 PS)', en: 'horse (1 hp)' },
  { id: 'koch', P: 2000, de: 'Wasserkocher', en: 'kettle' },
  { id: 'auto', P: 100000, de: 'Auto', en: 'car' },
  { id: 'ice', P: 8000000, de: 'ICE-Zug', en: 'high-speed train' },
];

/* ------------------------------------------------------------------ */
/* Heben mit einem Motor                                               */
/* ------------------------------------------------------------------ */

/** Zeit in s, die ein Motor der Leistung P (W) braucht, um m (kg) um h (m) zu heben. */
export function liftTime(m: number, h: number, P: number): number {
  return work(m, h) / P;
}

/** Hubgeschwindigkeit v = P/(m·g) in m/s (aus P = F·v). */
export function liftSpeed(m: number, P: number): number {
  return P / (m * G);
}

/* ------------------------------------------------------------------ */
/* Energie im Haushalt                                                 */
/* ------------------------------------------------------------------ */

export type DeviceId = 'led' | 'handy' | 'laptop' | 'tv' | 'staub' | 'kocher' | 'wasch';

export interface Device {
  id: DeviceId;
  P: number;
  de: string;
  en: string;
}

/** Leistungsaufnahme als Richtwerte; echte Geräte weichen ab (Typenschild). */
export const DEVICES: Record<DeviceId, Device> = {
  led: { id: 'led', P: 10, de: 'LED-Lampe', en: 'LED lamp' },
  handy: { id: 'handy', P: 15, de: 'Handy laden', en: 'charging a phone' },
  laptop: { id: 'laptop', P: 50, de: 'Laptop', en: 'laptop' },
  tv: { id: 'tv', P: 100, de: 'Fernseher', en: 'TV' },
  staub: { id: 'staub', P: 700, de: 'Staubsauger', en: 'vacuum cleaner' },
  kocher: { id: 'kocher', P: 2000, de: 'Wasserkocher', en: 'kettle' },
  wasch: { id: 'wasch', P: 2200, de: 'Waschmaschine (Heizen)', en: 'washing machine (heating)' },
};

/** Strompreis in € pro kWh (Richtwert). */
export const PRICE_KWH = 0.35;
/** Höhe eines Stockwerks in m. */
export const FLOOR_H = 3;

/** Energie E = P·t in J (t in Minuten). */
export function energyJ(P: number, minutes: number): number {
  return P * minutes * 60;
}

/** Energie in kWh. */
export function toKWh(J: number): number {
  return J / 3.6e6;
}

/** Wie viele Stockwerke müsste eine Person der Masse m hochsteigen, um die Energie E aufzubringen? */
export function floorsFor(J: number, m: number): number {
  return J / work(m, FLOOR_H);
}

/* ------------------------------------------------------------------ */
/* Wasserkraft                                                         */
/* ------------------------------------------------------------------ */

/** Dichte von Wasser in kg/m³. */
export const RHO_WATER = 1000;
/** Wirkungsgrad von Turbine und Generator (Richtwert). */
export const ETA_HYDRO = 0.85;
/** Mittlere Dauerleistung eines Haushalts in W (rund 3500 kWh im Jahr). */
export const HOUSEHOLD_W = 400;

/** Elektrische Leistung eines Wasserkraftwerks: P = η·ρ·Q·g·h (Q in m³/s). */
export function hydroPower(Q: number, h: number, eta = ETA_HYDRO): number {
  return eta * RHO_WATER * Q * G * h;
}

/* ------------------------------------------------------------------ */
/* Fahrrad: P = F · v                                                  */
/* ------------------------------------------------------------------ */

/** Rollwiderstandsbeiwert, Luftdichte und Stirnfläche · c_w (Richtwerte für ein Stadtrad). */
export const BIKE = { cr: 0.006, rho: 1.2, cda: 0.5 } as const;

/** Kräfte (N) beim Radfahren mit Masse m (kg), Steigung s (in %) und Tempo v (m/s). */
export function bikeForces(m: number, slopePct: number, v: number): { hang: number; roll: number; air: number; total: number } {
  const th = Math.atan(slopePct / 100);
  const hang = m * G * Math.sin(th);
  const roll = BIKE.cr * m * G * Math.cos(th);
  const air = 0.5 * BIKE.rho * BIKE.cda * v * v;
  return { hang, roll, air, total: hang + roll + air };
}

/** Benötigte Leistung (W) am Pedal: P = F · v. */
export function bikePower(m: number, slopePct: number, v: number): number {
  return bikeForces(m, slopePct, v).total * v;
}

/** Höchsttempo (m/s) bei gegebener Leistung (Bisektion). */
export function bikeSpeedFor(P: number, m: number, slopePct: number): number {
  let lo = 0;
  let hi = 30;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (bikePower(m, slopePct, mid) > P) hi = mid;
    else lo = mid;
  }
  return lo;
}

/* ------------------------------------------------------------------ */
/* Wirkungsgrad                                                        */
/* ------------------------------------------------------------------ */

export type EffId = 'gluehlampe' | 'led' | 'motor' | 'auto' | 'kohle' | 'solar' | 'mensch';

/** Typische Wirkungsgrade (Richtwerte) mit Art der Nutzenergie. */
export const EFFICIENCY: Record<EffId, { eta: number; de: string; en: string; useDe: string; useEn: string }> = {
  gluehlampe: { eta: 0.05, de: 'Eine Glühlampe', en: 'an incandescent bulb', useDe: 'Licht', useEn: 'light' },
  led: { eta: 0.4, de: 'Eine LED-Lampe', en: 'an LED lamp', useDe: 'Licht', useEn: 'light' },
  motor: { eta: 0.9, de: 'Ein Elektromotor', en: 'an electric motor', useDe: 'Bewegung', useEn: 'motion' },
  auto: { eta: 0.3, de: 'Ein Benzinmotor', en: 'a petrol engine', useDe: 'Bewegung', useEn: 'motion' },
  kohle: { eta: 0.4, de: 'Ein Kohlekraftwerk', en: 'a coal power plant', useDe: 'Strom', useEn: 'electricity' },
  solar: { eta: 0.2, de: 'Eine Solarzelle', en: 'a solar cell', useDe: 'Strom', useEn: 'electricity' },
  mensch: { eta: 0.25, de: 'Der Mensch (Muskeln)', en: 'the human body (muscles)', useDe: 'Bewegung', useEn: 'motion' },
};

/** Nutzleistung und Verlust (W) bei Eingangsleistung P_in. */
export function efficiencySplit(id: EffId, Pin: number): { use: number; loss: number } {
  const use = EFFICIENCY[id].eta * Pin;
  return { use, loss: Pin - use };
}

/* ------------------------------------------------------------------ */
/* Treppenhaus (Ansicht „Treppe hochlaufen“)                           */
/* ------------------------------------------------------------------ */

/** Stufenhöhe und Auftritt einer Schultreppe in m (Schrittmaßregel 2 · 17 + 28 ≈ 62 cm). */
export const RISE = 0.17;
export const TREAD = 0.28;
/** Höchstens so viele Stufen je Lauf, dann folgt ein Wendepodest. */
export const MAX_PER_FLIGHT = 11;

/**
 * Stufen auf Läufe verteilen: so wenige Läufe wie möglich mit höchstens
 * `MAX_PER_FLIGHT` Stufen, alle gleich lang, nur der letzte darf kürzer sein.
 */
export function stairFlights(n: number): number[] {
  const steps = Math.max(1, Math.round(n));
  const count = Math.ceil(steps / MAX_PER_FLIGHT);
  const per = Math.ceil(steps / count);
  const flights: number[] = [];
  for (let left = steps; left > 0; left -= per) flights.push(Math.min(per, left));
  return flights;
}

/**
 * Wo steht die Person beim Fortschritt u (0…1)? Ein Lauf mit f Stufen hat die Positionen
 * j = 0 (unteres Podest) … f (oberes Podest). Je Stufe zwei Haltungen: „Fuß auf Stufe s,
 * Knie hoch“ (`lift`) und „vorderer Fuß setzt auf Stufe s + 2 auf“ (`land`, auf dem Podest
 * höchstens f). Zwischen zwei Läufen dreht sich die Person auf dem Podest (`turn`, so lange
 * wie eine Stufe). `z` ist die Höhe der Füße für die Kamera (stetig).
 */
export interface StairPose {
  kind: 'lift' | 'land' | 'turn' | 'top';
  flight: number;
  /** Stufe des Standbeins (lift) bzw. der Stufe, auf der der vordere Fuß aufsetzt (land). */
  j: number;
  /** Anteil der Drehung 0…1 (nur turn). */
  turn: number;
  /** Fortschritt innerhalb der aktuellen Stufe 0…1 (für die Wahl der Schrittpose). */
  phase: number;
  /** Stufe, auf der das Standbein steht (lift wie land). */
  stand: number;
  /** Höhe der Füße in m, stetig über den ganzen Weg. */
  z: number;
}

export function stairPose(flights: readonly number[], u: number): StairPose {
  const total = flights.reduce((a, b) => a + b, 0) + (flights.length - 1);
  let k = Math.min(1, Math.max(0, u)) * total;
  let base = 0;
  for (let f = 0; f < flights.length; f++) {
    const steps = flights[f]!;
    if (k < steps) {
      const s = Math.floor(k);
      const half = k - s >= 0.5;
      return { kind: half ? 'land' : 'lift', flight: f, j: half ? Math.min(s + 2, steps) : s, turn: 0, phase: k - s, stand: s, z: (base + k) * RISE };
    }
    k -= steps;
    base += steps;
    if (f < flights.length - 1) {
      if (k < 1) return { kind: 'turn', flight: f, j: steps, turn: k, phase: 0, stand: steps, z: base * RISE };
      k -= 1;
    }
  }
  const last = flights[flights.length - 1]!;
  return { kind: 'top', flight: flights.length - 1, j: last, turn: 1, phase: 0, stand: last, z: base * RISE };
}

/* ------------------------------------------------------------------ */
/* Treppe: gleiche Arbeit in anderer Zeit                              */
/* ------------------------------------------------------------------ */

export interface PaceRow {
  t: number;
  W: number;
  P: number;
}

/** Dieselbe Treppe in halber, gleicher und doppelter Zeit: Arbeit gleich, Leistung verschieden. */
export function paceRows(m: number, h: number, t: number): PaceRow[] {
  return [t / 2, t, 2 * t].map((tt) => ({ t: tt, W: work(m, h), P: power(m, h, tt) }));
}

/* ------------------------------------------------------------------ */
/* Energie: kWh und Laufzeit                                           */
/* ------------------------------------------------------------------ */

/** Energie in kWh bei Leistung P (W) und Laufzeit in Minuten. */
export function energyKWh(P: number, minutes: number): number {
  return (P / 1000) * (minutes / 60);
}

/** Laufzeit in Minuten, nach der ein Gerät der Leistung P (W) die Energie E (kWh) umgesetzt hat. */
export function minutesFor(kWh: number, P: number): number {
  return (kWh / (P / 1000)) * 60;
}

/** Vergleichsgerät für das Flächendiagramm: deutlich andere Leistung als das gewählte. */
export function referenceDevice(id: DeviceId): DeviceId {
  return id === 'tv' ? 'kocher' : 'tv';
}

/* ------------------------------------------------------------------ */
/* Wasserkraft: Bilanz                                                 */
/* ------------------------------------------------------------------ */

/** Je Sekunde freiwerdende Lageenergie (W), genutzter und in Wärme übergehender Anteil. */
export function hydroBalance(Q: number, h: number, eta = ETA_HYDRO): { input: number; output: number; loss: number } {
  const input = RHO_WATER * Q * G * h;
  const output = eta * input;
  return { input, output, loss: input - output };
}

/* ------------------------------------------------------------------ */
/* Wirkungsgradketten                                                  */
/* ------------------------------------------------------------------ */

/** Anteil, der im Stromnetz von der Leitung bis zur Steckdose ankommt (Richtwert, rund 5 % Netzverluste). */
export const ETA_GRID = 0.95;

export type ChainEnd = 'gluehlampe' | 'led' | 'motor';

export interface ChainStage {
  id: 'kohle' | 'netz' | ChainEnd;
  eta: number;
  /** Aufgenommene und weitergegebene Leistung der Stufe in W. */
  input: number;
  output: number;
}

/** Kohlekraftwerk → Stromnetz → Gerät: Wirkungsgrade multiplizieren sich. */
export function chain(end: ChainEnd, Pin: number): ChainStage[] {
  const steps: [ChainStage['id'], number][] = [
    ['kohle', EFFICIENCY.kohle.eta],
    ['netz', ETA_GRID],
    [end, EFFICIENCY[end].eta],
  ];
  let p = Pin;
  return steps.map(([id, eta]) => {
    const stage = { id, eta, input: p, output: p * eta };
    p = stage.output;
    return stage;
  });
}

/** Gesamtwirkungsgrad einer Kette. */
export const chainEta = (stages: readonly { eta: number }[]): number => stages.reduce((a, s) => a * s.eta, 1);

/**
 * Gerundete Aufteilung, die aufgeht: Nutzen und Verlust mit `d` Nachkommastellen,
 * die Summe entspricht genau der gerundeten Eingangsleistung.
 */
export function roundedSplit(input: number, use: number, d: number): { input: number; use: number; loss: number } {
  const k = 10 ** d;
  const i = Math.round(input * k);
  const u = Math.round(use * k);
  return { input: i / k, use: u / k, loss: (i - u) / k };
}

/* ------------------------------------------------------------------ */
/* Fahrrad: Vergleich verschiedener Tempi                              */
/* ------------------------------------------------------------------ */

/** Leistung bei halbem, gewähltem und doppeltem Tempo (km/h). */
export function bikeSpeedRows(m: number, slopePct: number, kmh: number): { kmh: number; air: number; P: number; Pair: number }[] {
  return [kmh / 2, kmh, 2 * kmh].map((s) => {
    const v = s / 3.6;
    const air = bikeForces(m, slopePct, v).air;
    return { kmh: s, air, P: bikePower(m, slopePct, v), Pair: air * v };
  });
}
