/**
 * Wirkungen des elektrischen Stroms (Wärme, Licht, Magnetismus, Chemie),
 * Schmelzsicherung und Gefahren für den Menschen.
 */

export type Device = 'lampe' | 'heiz' | 'spule' | 'wasser';

/** Widerstände der Geräte in Ohm (vereinfachte Schulwerte). */
export const R_DEVICE: Record<Device, number> = {
  lampe: 12,
  heiz: 4,
  spule: 6,
  wasser: 20,
};

/** Widerstand der Zuleitungen bei Kurzschluss (Ω). */
export const R_SHORT = 0.1;
/** Innenwiderstand der Quelle (Ω). */
export const R_INNER = 0.3;

/**
 * Stromstärke im Kreis in A (I = U : R). Im Normalbetrieb zählt nur der Widerstand
 * des Geräts (Leitungen und Quelle vernachlässigt); beim Kurzschluss bleiben nur
 * die Widerstände von Brücke und Quelle übrig.
 */
export function current(U: number, device: Device, short: boolean): number {
  return U / (short ? R_SHORT + R_INNER : R_DEVICE[device]);
}

/** Leistung im Gerät in W: P = U · I (bei Kurzschluss 0: der Strom fließt am Gerät vorbei). */
export function power(U: number, device: Device, short: boolean): number {
  if (short) return 0;
  return U * current(U, device, false);
}

/** Brennt die Schmelzsicherung durch? */
export function fuseBlows(I: number, rating: number): boolean {
  return I > rating;
}

/* ------------------------------------------------------------------ */
/* Gefahr für den Menschen                                             */
/* ------------------------------------------------------------------ */

/** Körperwiderstand Hand–Fuß in Ω: trockene Haut etwa 3000 Ω, nasse etwa 1000 Ω. */
export function bodyResistance(wet: boolean): number {
  return wet ? 1000 : 3000;
}

/** Körperstrom in mA. */
export function bodyCurrent(U: number, wet: boolean): number {
  return (U / bodyResistance(wet)) * 1000;
}

export type Danger = 'none' | 'tingle' | 'cramp' | 'deadly';

/** Grobe Einteilung der Wirkung von Wechselstrom auf den Körper (Richtwerte). */
export function danger(mA: number): Danger {
  if (mA < 1) return 'none';
  if (mA < 10) return 'tingle';
  if (mA < 50) return 'cramp';
  return 'deadly';
}

/** FI-Schutzschalter: löst bei Fehlerstrom ab 30 mA aus. */
export const RCD_LIMIT = 30;

/* ------------------------------------------------------------------ */
/* Haushalt: Leistung, Sicherung, Kosten                               */
/* ------------------------------------------------------------------ */

export type HomeDevice = 'kocher' | 'foehn' | 'toaster' | 'heizer' | 'lampe' | 'laden';

/** Typische Leistungen in W. */
export const HOME_POWER: Record<HomeDevice, number> = {
  kocher: 2000,
  foehn: 1800,
  toaster: 900,
  heizer: 2000,
  lampe: 10,
  laden: 20,
};

export const MAINS = 230;
/** Leitungsschutzschalter eines Stromkreises im Haus (A). */
export const BREAKER = 16;
/** Strompreis in Euro pro kWh (Richtwert). */
export const PRICE_KWH = 0.35;

/** Gesamtstrom in A: I = P / U, die Leistungen der eingeschalteten Geräte addieren sich. */
export function householdCurrent(on: readonly HomeDevice[]): number {
  return on.reduce((s, d) => s + HOME_POWER[d], 0) / MAINS;
}

/** Kosten in Euro für eine Leistung P (W) über eine Zahl von Stunden. */
export function cost(P: number, hours: number, price = PRICE_KWH): number {
  return (P / 1000) * hours * price;
}

/* ------------------------------------------------------------------ */
/* Schutzmaßnahmen bei einem defekten Gerät                            */
/* ------------------------------------------------------------------ */

export interface FaultOutcome {
  /** Strom durch den Körper in mA (nur, solange nichts abschaltet) */
  bodyMA: number;
  /** Schmelzsicherung bzw. Leitungsschutzschalter löst aus */
  breaker: boolean;
  /** FI-Schalter löst aus */
  rcd: boolean;
  /** Ist die Person in Gefahr? */
  danger: Danger;
}

/**
 * Ein Draht berührt innen das Metallgehäuse (Körperschluss). Mit Schutzleiter
 * fließt ein großer Fehlerstrom zur Erde – die Sicherung löst sofort aus.
 * Ohne Schutzleiter liegt das Gehäuse unter Spannung; wer es berührt, wird
 * durchströmt (Körper und Schuhe/Boden zusammen etwa 2000 Ω). Ein FI-Schalter
 * erkennt den Fehlerstrom ab 30 mA und schaltet in Sekundenbruchteilen ab.
 */
export function faultOutcome(pe: boolean, rcd: boolean, touching: boolean): FaultOutcome {
  if (pe) return { bodyMA: 0, breaker: true, rcd, danger: 'none' };
  const mA = touching ? (MAINS / 2000) * 1000 : 0;
  const trips = rcd && mA >= RCD_LIMIT;
  return { bodyMA: mA, breaker: false, rcd: trips, danger: trips ? 'tingle' : danger(mA) };
}

/* ------------------------------------------------------------------ */
/* Vogel auf der Leitung                                               */
/* ------------------------------------------------------------------ */

export type Contact = 'eins' | 'zwei' | 'boden';

/**
 * Spannung, die am Körper anliegt: Ein Vogel auf nur einem Seil überbrückt
 * wenige Zentimeter Seil (Widerstand fast null) – praktisch 0 V. Wer zwei
 * Leiter berührt, bekommt die Spannung zwischen ihnen; wer einen Leiter und
 * die Erde berührt, die Spannung gegen Erde.
 */
export function contactVoltage(c: Contact, lineCurrent = 200, gapM = 0.05, ohmPerM = 1e-4): number {
  if (c === 'eins') return lineCurrent * gapM * ohmPerM;
  if (c === 'zwei') return 400;
  return MAINS;
}

/* ------------------------------------------------------------------ */
/* Wärme in der Leitung und Energie im Haushalt                        */
/* ------------------------------------------------------------------ */

/** Spezifischer Widerstand von Kupfer bei 20 °C in Ω·m (Richtwert 1,7 bis 1,8 · 10⁻⁸). */
export const RHO_CU = 1.78e-8;

/** Widerstand einer Leitung aus Hin- und Rückleiter (Länge in m, Querschnitt in mm²). */
export function cableResistance(length = 10, areaMm2 = 1.5): number {
  return (RHO_CU * 2 * length) / (areaMm2 * 1e-6);
}

/** Wärmeleistung in einem Widerstand: P = R · I². */
export function heatPower(I: number, R: number): number {
  return R * I * I;
}

/** Wärme in J: Q = R · I² · t (t in s). */
export function heat(I: number, R: number, seconds: number): number {
  return heatPower(I, R) * seconds;
}

/** Energie in kWh: E = P · t (P in W, t in h). */
export function energyKWh(P: number, hours: number): number {
  return (P / 1000) * hours;
}

export type DayDevice = 'kocher' | 'foehn' | 'toaster' | 'heizer' | 'lampe' | 'laden' | 'kuehl';

/**
 * Beispiel für einen Tag: Leistung in W und Laufzeit in Stunden (Richtwerte).
 * Der Kühlschrank läuft immer, sein Verdichter aber nur zeitweise – im Mittel etwa 17 W
 * (rund 150 kWh im Jahr).
 */
export const FRIDGE_W = 17;

export function dayUse(kettleMin: number, ledHours: number): { id: DayDevice; P: number; hours: number }[] {
  return [
    { id: 'kocher', P: HOME_POWER.kocher, hours: kettleMin / 60 },
    { id: 'foehn', P: HOME_POWER.foehn, hours: 5 / 60 },
    { id: 'toaster', P: HOME_POWER.toaster, hours: 6 / 60 },
    { id: 'heizer', P: HOME_POWER.heizer, hours: 1 },
    { id: 'kuehl', P: FRIDGE_W, hours: 24 },
    { id: 'lampe', P: HOME_POWER.lampe, hours: ledHours },
    { id: 'laden', P: HOME_POWER.laden, hours: 2 },
  ];
}

/* ------------------------------------------------------------------ */
/* Was Sicherung und FI „sehen“                                        */
/* ------------------------------------------------------------------ */

export type Fault = 'defekt' | 'ueberlast' | 'beide';

export interface Currents {
  /** Strom im Außenleiter L in A */
  L: number;
  /** Strom im Neutralleiter N in A */
  N: number;
  /** Differenz L − N in mA: das misst der FI-Schalter */
  diffMA: number;
  /** Strom durch die berührende Person in mA */
  bodyMA: number;
  breaker: boolean;
  rcd: boolean;
}

/** Widerstand des Stromwegs durch einen Menschen samt Übergängen (Ω, Richtwert). */
export const R_PATH = 2000;

/**
 * Ströme in der Zuleitung einer Waschmaschine (normal etwa 2 A) bei drei Fällen:
 * Gehäuseschluss, Überlast (zu viele Geräte, 25 A) und Berühren beider Leiter,
 * während die Person gegen Erde isoliert steht. Im Moment vor dem Abschalten.
 */
export function supplyCurrents(fall: Fault, pe: boolean, rcdOn: boolean, faulty: boolean, touching: boolean): Currents {
  const load = 2;
  if (fall === 'ueberlast') return { L: 25, N: 25, diffMA: 0, bodyMA: 0, breaker: 25 > BREAKER, rcd: false };
  if (fall === 'beide') {
    const body = touching ? MAINS / R_PATH : 0;
    return { L: load + body, N: load + body, diffMA: 0, bodyMA: body * 1000, breaker: false, rcd: false };
  }
  if (!faulty) return { L: load, N: load, diffMA: 0, bodyMA: 0, breaker: false, rcd: false };
  if (pe) {
    // Fehlerstrom über den Schutzleiter: Schleifenwiderstand etwa 1 Ω (Richtwert)
    const leak = MAINS / 1;
    return { L: load + leak, N: load, diffMA: leak * 1000, bodyMA: 0, breaker: true, rcd: rcdOn };
  }
  const leak = touching ? MAINS / R_PATH : 0;
  const diff = leak * 1000;
  return { L: load + leak, N: load, diffMA: diff, bodyMA: diff, breaker: false, rcd: rcdOn && diff >= RCD_LIMIT };
}

export type Loc = { de: string; en: string };

/** Faraday-Konstante in C/mol */
export const FARADAY = 96485;

export type Metal = 'cu' | 'ag' | 'ni';

/** Molare Masse (g/mol), Ladungszahl der Ionen und Dichte (g/cm³) */
export const METAL: Record<Metal, { M: number; z: number; rho: number }> = {
  cu: { M: 63.55, z: 2, rho: 8.96 },
  ag: { M: 107.87, z: 1, rho: 10.49 },
  ni: { M: 58.69, z: 2, rho: 8.91 },
};

/** Abgeschiedene Masse in g bei Stromstärke I (A) und Zeit t (min): m = I·t·M / (z·F). */
export function platedMass(I: number, tMin: number, metal: Metal): number {
  const { M, z } = METAL[metal];
  return (I * tMin * 60 * M) / (z * FARADAY);
}

/** Schichtdicke in µm, wenn sich die Masse m (g) gleichmäßig auf die Fläche A (cm²) verteilt. */
export function layerThickness(m: number, metal: Metal, areaCm2: number): number {
  return (m / (METAL[metal].rho * areaCm2)) * 1e4;
}

/** Größte Haltekraft des Kranmagneten (N) im vereinfachten Modell */
export const CRANE_FMAX = 12000;
/** Windungen mal Stromstärke, bei der der Eisenkern merklich sättigt */
export const CRANE_NI0 = 2000;

/**
 * Haltekraft eines Lasthebemagneten in N (vereinfachtes Modell): wächst mit
 * Windungszahl · Stromstärke, flacht ab, wenn das Eisen gesättigt ist.
 */
export function holdForce(N: number, I: number): number {
  return CRANE_FMAX * (1 - Math.exp(-(N * I) / CRANE_NI0));
}

export { checkTask, makeTask, type CurrentTask, type TaskKind } from './tasks';
