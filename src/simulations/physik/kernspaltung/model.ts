/**
 * Kernspaltung und Kernfusion: Bindungsenergie pro Nukleon (Messwerte nach AME2020,
 * dazu das Tröpfchenmodell nach Weizsäcker), Massendefekt, Energie bei Spaltung und Fusion,
 * Kettenreaktion mit Vermehrungsfaktor k.
 */

/** Koeffizienten des Tröpfchenmodells in MeV (übliche Lehrbuchwerte). */
const AV = 15.75;
const AS = 17.8;
const AC = 0.711;
const AA = 23.7;
const AP = 11.18;

/** Bindungsenergie in MeV nach der Weizsäcker-Formel. */
export function bindingEnergy(A: number, Z: number): number {
  const N = A - Z;
  let pair = 0;
  if (Z % 2 === 0 && N % 2 === 0) pair = AP / Math.sqrt(A);
  else if (Z % 2 === 1 && N % 2 === 1) pair = -AP / Math.sqrt(A);
  return AV * A - AS * A ** (2 / 3) - (AC * Z * (Z - 1)) / A ** (1 / 3) - (AA * (A - 2 * Z) ** 2) / A + pair;
}

/** Stabilste Protonenzahl zu A (aus der Formel, gerundet). */
export function stableZ(A: number): number {
  return Math.round(A / (2 + (AC / (2 * AA)) * A ** (2 / 3)));
}

/** Bindungsenergie pro Nukleon (MeV) für den stabilsten Kern mit A Nukleonen. */
export function bindingPerNucleon(A: number): number {
  if (A < 2) return 0;
  return bindingEnergy(A, stableZ(A)) / A;
}

/**
 * Gemessene Bindungsenergien pro Nukleon (MeV) für leichte Kerne, bei denen
 * das Tröpfchenmodell versagt.
 */
export const LIGHT: Record<number, number> = { 1: 0, 2: 1.112, 3: 2.827, 4: 7.074, 6: 5.332, 7: 5.606, 9: 6.463, 12: 7.68, 16: 7.976 };

/** Gemessener Kern mit Bindungsenergie pro Nukleon (MeV, AME2020, gerundet). */
export interface Measured {
  sym: string;
  A: number;
  Z: number;
  b: number;
}

/** Stützstellen der gemessenen Kurve, nach der Massenzahl geordnet. */
export const MEASURED: readonly Measured[] = [
  { sym: 'H', A: 2, Z: 1, b: 1.112 },
  { sym: 'H', A: 3, Z: 1, b: 2.827 },
  { sym: 'He', A: 4, Z: 2, b: 7.074 },
  { sym: 'Li', A: 6, Z: 3, b: 5.332 },
  { sym: 'Li', A: 7, Z: 3, b: 5.606 },
  { sym: 'Be', A: 9, Z: 4, b: 6.463 },
  { sym: 'B', A: 11, Z: 5, b: 6.928 },
  { sym: 'C', A: 12, Z: 6, b: 7.68 },
  { sym: 'N', A: 14, Z: 7, b: 7.476 },
  { sym: 'O', A: 16, Z: 8, b: 7.976 },
  { sym: 'Ne', A: 20, Z: 10, b: 8.032 },
  { sym: 'Mg', A: 24, Z: 12, b: 8.261 },
  { sym: 'Si', A: 28, Z: 14, b: 8.448 },
  { sym: 'S', A: 32, Z: 16, b: 8.493 },
  { sym: 'Ca', A: 40, Z: 20, b: 8.551 },
  { sym: 'Fe', A: 56, Z: 26, b: 8.79 },
  { sym: 'Ni', A: 62, Z: 28, b: 8.795 },
  { sym: 'Kr', A: 84, Z: 36, b: 8.717 },
  { sym: 'Zr', A: 90, Z: 40, b: 8.71 },
  { sym: 'Sn', A: 120, Z: 50, b: 8.504 },
  { sym: 'Xe', A: 132, Z: 54, b: 8.428 },
  { sym: 'Ce', A: 140, Z: 58, b: 8.376 },
  { sym: 'Nd', A: 144, Z: 60, b: 8.327 },
  { sym: 'W', A: 184, Z: 74, b: 8.005 },
  { sym: 'Au', A: 197, Z: 79, b: 7.916 },
  { sym: 'Pb', A: 208, Z: 82, b: 7.867 },
  { sym: 'Th', A: 232, Z: 90, b: 7.615 },
  { sym: 'U', A: 235, Z: 92, b: 7.591 },
  { sym: 'U', A: 238, Z: 92, b: 7.57 },
  { sym: 'Pu', A: 239, Z: 94, b: 7.56 },
];

/** Gemessener Kern mit genau dieser Massenzahl (oder undefined). */
export function measuredAt(A: number): Measured | undefined {
  return MEASURED.find((m) => m.A === A);
}

/** Bindungsenergie pro Nukleon zum Zeichnen: zwischen den Messwerten linear verbunden. */
export function curve(A: number): number {
  const first = MEASURED[0]!;
  const last = MEASURED[MEASURED.length - 1]!;
  if (A <= first.A) return A < first.A ? 0 : first.b;
  for (let i = 1; i < MEASURED.length; i++) {
    const p = MEASURED[i - 1]!;
    const q = MEASURED[i]!;
    if (A <= q.A) return p.b + ((A - p.A) / (q.A - p.A)) * (q.b - p.b);
  }
  return last.b;
}

/** Massenüberschuss Δ in MeV; mit den Atommassen der AME2020 (massround.mas20) verglichen. */
export const MASS_EXCESS: Readonly<Record<string, number>> = {
  n: 8.0713,
  p: 7.289,
  'U-235': 40.919,
  'Ba-141': -79.732,
  'Kr-92': -68.769,
  'Xe-140': -72.986,
  'Sr-94': -78.846,
  'Cs-137': -86.546,
  'Rb-97': -58.519,
  'Te-134': -82.534,
  'Zr-100': -76.373,
};

/** Bindungsenergie (MeV) aus dem gemessenen Massenüberschuss: B = Z·Δp + N·Δn − Δ. */
export function measuredBinding(sym: string, A: number, Z: number): number {
  return Z * MASS_EXCESS.p! + (A - Z) * MASS_EXCESS.n! - MASS_EXCESS[`${sym}-${A}`]!;
}

/** Sofort frei werdende Energie bei U-235 + n → Ba-141 + Kr-92 + 3 n (MeV). */
export function fissionEnergy(): number {
  return channelEnergy(CHANNELS[0]!);
}

/** Energie bei der Fusion D + T → He-4 + n aus gemessenen Bindungsenergien (MeV). */
export function fusionEnergy(): number {
  return 4 * LIGHT[4]! - 2 * LIGHT[2]! - 3 * LIGHT[3]!;
}

/** Erwartete Zahl der Neutronen nach g Generationen: N_g = N₀ · k^g. */
export function chain(N0: number, k: number, g: number): number {
  return N0 * k ** g;
}

/**
 * Vermehrungsfaktor k: Jede Spaltung setzt im Mittel ν Neutronen frei; jedes
 * davon spaltet mit Wahrscheinlichkeit p einen weiteren Kern (abhängig von
 * Anreicherung, Moderator, Steuerstäben und Entweichen).
 */
export function multiplication(nu: number, p: number): number {
  return nu * p;
}

/* ------------------------------------------------------------------ */
/* Ein Spaltungsereignis: mögliche Spaltprodukte                       */
/* ------------------------------------------------------------------ */

export interface Nuclide {
  sym: string;
  A: number;
  Z: number;
}

export interface FissionChannel {
  id: string;
  a: Nuclide;
  b: Nuclide;
  /** freigesetzte Neutronen */
  n: number;
}

/** U-235 + n → U-236* → zwei Spaltprodukte + Neutronen (Nukleonen- und Ladungszahl bleiben erhalten). */
export const CHANNELS: readonly FissionChannel[] = [
  { id: 'baKr', a: { sym: 'Ba', A: 141, Z: 56 }, b: { sym: 'Kr', A: 92, Z: 36 }, n: 3 },
  { id: 'xeSr', a: { sym: 'Xe', A: 140, Z: 54 }, b: { sym: 'Sr', A: 94, Z: 38 }, n: 2 },
  { id: 'csRb', a: { sym: 'Cs', A: 137, Z: 55 }, b: { sym: 'Rb', A: 97, Z: 37 }, n: 2 },
  { id: 'teZr', a: { sym: 'Te', A: 134, Z: 52 }, b: { sym: 'Zr', A: 100, Z: 40 }, n: 2 },
];

/** Bilanz prüfen: 236 Nukleonen und 92 Protonen. */
export function channelBalanced(c: FissionChannel): boolean {
  return c.a.A + c.b.A + c.n === 236 && c.a.Z + c.b.Z === 92;
}

/**
 * Sofort frei werdende Energie eines Spaltkanals aus gemessenen Bindungsenergien (MeV);
 * freie Neutronen bringen keine Bindung mit. Mit den späteren Zerfällen der Bruchstücke sind es rund 200 MeV.
 */
export function channelEnergy(c: FissionChannel): number {
  return measuredBinding(c.a.sym, c.a.A, c.a.Z) + measuredBinding(c.b.sym, c.b.A, c.b.Z) - measuredBinding('U', 235, 92);
}

/* ------------------------------------------------------------------ */
/* Massendefekt und E = m·c²                                           */
/* ------------------------------------------------------------------ */

/** Atomare Masseneinheit in MeV/c². */
export const U_MEV = 931.494;

export type ReactionId = 'spaltung' | 'dt' | 'sonne';

/** Massen vor und nach der Reaktion in u (gemessene Werte, gerundet). */
export const REACTIONS: Record<ReactionId, { before: number; after: number; de: string; en: string }> = {
  spaltung: { before: 235.0439 + 1.00866, after: 140.9144 + 91.9262 + 3 * 1.00866, de: 'U-235 + n → Ba-141 + Kr-92 + 3 n', en: 'U-235 + n → Ba-141 + Kr-92 + 3 n' },
  dt: { before: 2.0141 + 3.01605, after: 4.0026 + 1.00866, de: 'D + T → He-4 + n', en: 'D + T → He-4 + n' },
  sonne: { before: 4 * 1.007276, after: 4.001506 + 2 * 0.000549, de: '4 p → He-4 + 2 e⁺ (Sonne)', en: '4 p → He-4 + 2 e⁺ (Sun)' },
};

/** Massendefekt Δm (u) und freigesetzte Energie (MeV) einer Reaktion. */
export function massDefect(id: ReactionId): { dm: number; E: number; share: number } {
  const r = REACTIONS[id];
  const dm = r.before - r.after;
  return { dm, E: dm * U_MEV, share: dm / r.before };
}

/* ------------------------------------------------------------------ */
/* Kraftwerk: Energie aus Uran im Vergleich                            */
/* ------------------------------------------------------------------ */

/** Avogadro-Konstante. */
export const NA = 6.02214076e23;
/** Energie je Spaltung in J (rund 200 MeV). */
export const E_FISSION_J = 200 * 1.602176634e-13;
/** Heizwert von Steinkohle in J/kg. */
export const COAL_J_PER_KG = 29e6;
/** Richtwert: kg CO₂ je kg Steinkohle (3,667 kg je kg Kohlenstoff bei rund 74 % Kohlenstoffanteil). */
export const CO2_PER_KG_COAL = 2.7;
/** Jahresverbrauch eines Haushalts in kWh (Strom). */
export const HOUSEHOLD_KWH = 3500;
/** Wirkungsgrad eines Kraftwerks (Wärme → Strom). */
export const PLANT_ETA = 0.33;

/** Wärme in J, wenn m Gramm U-235 vollständig gespalten werden. */
export function uraniumHeat(grams: number): number {
  return (grams / 235) * NA * E_FISSION_J;
}

/** Kohle in kg mit derselben Wärme. */
export function coalEquivalent(J: number): number {
  return J / COAL_J_PER_KG;
}

/** Haushaltsjahre Strom (bei Wirkungsgrad PLANT_ETA). */
export function householdYears(J: number): number {
  return (J * PLANT_ETA) / 3.6e6 / HOUSEHOLD_KWH;
}

/* ------------------------------------------------------------------ */
/* Moderator: Neutronen abbremsen                                      */
/* ------------------------------------------------------------------ */

export type ModId = 'wasser' | 'graphit' | 'blei';

/** Massenzahl der Stoßpartner im Moderator (Wasser: Wasserstoff). */
export const MOD_A: Record<ModId, number> = { wasser: 1, graphit: 12, blei: 207 };

/** Startenergie eines Spaltneutrons und thermische Energie (eV). */
export const E_FAST = 2e6;
export const E_THERMAL = 0.025;

/**
 * Mittlerer logarithmischer Energieverlust je Stoß (ξ) bei Massenzahl A:
 * ξ = 1 + (A − 1)² / (2A) · ln((A − 1)/(A + 1)), für A = 1 genau 1.
 */
export function xi(A: number): number {
  if (A === 1) return 1;
  return 1 + ((A - 1) ** 2 / (2 * A)) * Math.log((A - 1) / (A + 1));
}

/** Mittlere Zahl der Stöße von E_FAST bis E_THERMAL. */
export function collisionsNeeded(A: number): number {
  return Math.log(E_FAST / E_THERMAL) / xi(A);
}

/** Energie nach n Stößen (mittlere Abnahme e^(−ξ) je Stoß). */
export function energyAfter(A: number, n: number): number {
  return E_FAST * Math.exp(-xi(A) * n);
}

/* ------------------------------------------------------------------ */
/* Abfall: radioaktive Spaltprodukte                                   */
/* ------------------------------------------------------------------ */

export interface WasteNuclide {
  id: string;
  name: { de: string; en: string };
  /** Halbwertszeit in Jahren */
  T: number;
}

export const WASTE: readonly WasteNuclide[] = [
  { id: 'i131', name: { de: 'Iod-131', en: 'iodine-131' }, T: 8.02 / 365.25 },
  { id: 'cs137', name: { de: 'Cäsium-137', en: 'caesium-137' }, T: 30.1 },
  { id: 'sr90', name: { de: 'Strontium-90', en: 'strontium-90' }, T: 28.8 },
  { id: 'pu239', name: { de: 'Plutonium-239', en: 'plutonium-239' }, T: 24100 },
];

/** Verbliebener Anteil nach t Jahren. */
export function remaining(T: number, t: number): number {
  return 0.5 ** (t / T);
}

/* ------------------------------------------------------------------ */
/* Druckwasserreaktor: Richtwerte eines großen Blocks                  */
/* ------------------------------------------------------------------ */

/** Gerundete Richtwerte: Wärmeleistung, elektrische Leistung, Kühlwasser-Zustände. */
export const PWR = {
  thermalMW: 3900,
  electricMW: 1300,
  /** Primärkreis: Druck in bar, Temperatur am Kern ein/aus in °C */
  primaryBar: 155,
  inC: 290,
  outC: 325,
  /** Sekundärkreis: Dampfdruck in bar */
  secondaryBar: 65,
  /** Anteil der Nachzerfallswärme unmittelbar nach dem Abschalten (Richtwert) */
  decayShare: 0.06,
} as const;

export interface PlantPower {
  /** Wärme aus dem Kern in MW */
  heat: number;
  /** elektrische Leistung in MW */
  electric: number;
  /** an die Kühlung abgegebene Wärme in MW */
  waste: number;
}

/** Leistungsbilanz im Betrieb oder kurz nach dem Abschalten (dann fließt die Wärme ganz in die Kühlung). */
export function plantPower(running: boolean): PlantPower {
  if (running) return { heat: PWR.thermalMW, electric: PWR.electricMW, waste: PWR.thermalMW - PWR.electricMW };
  const heat = Math.round(PWR.thermalMW * PWR.decayShare);
  return { heat, electric: 0, waste: heat };
}

/** Uran-235 in kg, das bei der Wärmeleistung an einem Tag gespalten wird. */
export function uraniumPerDay(thermalMW: number): number {
  return (thermalMW * 1e6 * 86400) / uraniumHeat(1000);
}
