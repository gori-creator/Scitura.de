/**
 * Rechenlogik „Kalk und Carbonate“ (Nr. 84): technischer Kalkkreislauf
 * (Brennen, Löschen, Abbinden), Kalkwasser als Nachweis für
 * Kohlenstoffdioxid, Carbonate und Hydrogencarbonate mit Säure oder beim
 * Erhitzen, Wasserhärte (Kalkrand, Seifentest, Kesselstein).
 *
 * Alle Werte von Hand nachgerechnet im Steckbrief
 * `docs/chemie/steckbriefe/kalk.md` (Abschnitt „Prüfwerte“).
 */

export interface Localized {
  de: string;
  en: string;
}

const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Molare Massen und Gasvolumen                                        */
/* ------------------------------------------------------------------ */

/** Molare Massen der Elemente in g/mol (gerundet, wie im Steckbrief) */
export const ATOM = { Ca: 40.08, C: 12.01, O: 16.0, H: 1.008, Na: 22.99 } as const;

/** Molare Massen der Stoffe in g/mol */
export const MOLAR = {
  CaCO3: ATOM.Ca + ATOM.C + 3 * ATOM.O,
  CaO: ATOM.Ca + ATOM.O,
  CO2: ATOM.C + 2 * ATOM.O,
  H2O: 2 * ATOM.H + ATOM.O,
  CaOH2: ATOM.Ca + 2 * (ATOM.O + ATOM.H),
  NaHCO3: ATOM.Na + ATOM.H + ATOM.C + 3 * ATOM.O,
  Na2CO3: 2 * ATOM.Na + ATOM.C + 3 * ATOM.O,
} as const;

/** Molares Gasvolumen bei 20 °C und Normaldruck in L/mol (= mL/mmol) */
export const VM = 24.0;

/** Stoffmenge in mmol → Gasvolumen in mL */
export const gasMl = (mmol: number): number => mmol * VM;

/* ------------------------------------------------------------------ */
/* Kalkkreislauf                                                       */
/* ------------------------------------------------------------------ */

/** Schritte: 0 Kalkstein, 1 gebrannt (Branntkalk), 2 gelöscht (Löschkalk), 3 abgebunden (wieder Kalkstein) */
export type CycleStep = 0 | 1 | 2 | 3;
export const CYCLE_STEPS: readonly CycleStep[] = [0, 1, 2, 3];
export const isCycleStep = (n: unknown): n is CycleStep => n === 0 || n === 1 || n === 2 || n === 3;

/** Enthalpien in kJ/mol (Steckbrief): Brennen endotherm, Löschen exotherm */
export const H_BURN = 178;
export const H_SLAKE = -65;
/** Temperatur im Kalkofen (°C) */
export const KILN_T = 900;

export const STEP_SOLID: Record<CycleStep, Localized> = {
  0: L('Kalkstein', 'limestone'),
  1: L('Branntkalk', 'quicklime'),
  2: L('Löschkalk', 'slaked lime'),
  3: L('Kalkstein (im Mörtel)', 'limestone (in the mortar)'),
};

export const STEP_FORMULA: Record<CycleStep, string> = {
  0: 'CaCO₃',
  1: 'CaO',
  2: 'Ca(OH)₂',
  3: 'CaCO₃',
};

/** Name des Schritts, der zu `step` führt (1 Brennen, 2 Löschen, 3 Abbinden) */
export const STEP_ACTION: Record<1 | 2 | 3, Localized> = {
  1: L('Brennen', 'Burning'),
  2: L('Löschen', 'Slaking'),
  3: L('Abbinden', 'Setting'),
};

export const STEP_WORD_EQ: Record<1 | 2 | 3, Localized> = {
  1: L('Kalkstein → Branntkalk + Kohlenstoffdioxid', 'limestone → quicklime + carbon dioxide'),
  2: L('Branntkalk + Wasser → Löschkalk', 'quicklime + water → slaked lime'),
  3: L('Löschkalk + Kohlenstoffdioxid → Kalkstein + Wasser', 'slaked lime + carbon dioxide → limestone + water'),
};

export const STEP_EQ: Record<1 | 2 | 3, string> = {
  1: 'CaCO₃ → CaO + CO₂',
  2: 'CaO + H₂O → Ca(OH)₂',
  3: 'Ca(OH)₂ + CO₂ → CaCO₃ + H₂O',
};

export interface CycleState {
  /** Stoffmenge Calcium in mol (bleibt im ganzen Kreis gleich) */
  n: number;
  /** Masse des Feststoffs in g */
  solid: number;
  /** im letzten Schritt abgegebenes Kohlenstoffdioxid (g, nur Schritt 1) */
  co2Out: number;
  /** im letzten Schritt aufgenommenes Kohlenstoffdioxid (g, nur Schritt 3) */
  co2In: number;
  /** im letzten Schritt aufgenommenes Wasser (g, nur Schritt 2) */
  waterIn: number;
  /** im letzten Schritt abgegebenes Wasser (g, nur Schritt 3) */
  waterOut: number;
  /** Energie des letzten Schritts in kJ (+ aufgenommen, − abgegeben) */
  energy: number;
}

/** Zustand im Kalkkreislauf nach `step`, ausgehend von `m0` g Kalkstein. */
export function cycleState(step: CycleStep, m0 = 100): CycleState {
  const n = m0 / MOLAR.CaCO3;
  const base = { n, co2Out: 0, co2In: 0, waterIn: 0, waterOut: 0, energy: 0 };
  if (step === 0) return { ...base, solid: m0 };
  if (step === 1) return { ...base, solid: n * MOLAR.CaO, co2Out: n * MOLAR.CO2, energy: n * H_BURN };
  if (step === 2) return { ...base, solid: n * MOLAR.CaOH2, waterIn: n * MOLAR.H2O, energy: n * H_SLAKE };
  return { ...base, solid: n * MOLAR.CaCO3, co2In: n * MOLAR.CO2, waterOut: n * MOLAR.H2O };
}

/** Wie ändert sich die Masse des Feststoffs im Schritt zu `step`? */
export type MassChange = 'leichter' | 'gleich' | 'schwerer';
export const MASS_CHANGES: readonly MassChange[] = ['leichter', 'gleich', 'schwerer'];

export function massChange(step: 1 | 2 | 3): MassChange {
  const a = cycleState((step - 1) as CycleStep).solid;
  const b = cycleState(step).solid;
  if (Math.abs(b - a) < 1e-9) return 'gleich';
  return b < a ? 'leichter' : 'schwerer';
}

/** Temperatur beim Löschen: Wie heiß wird es? (Vermutung) */
export type HeatChange = 'heiss' | 'gleich' | 'kalt';
export const HEAT_CHANGES: readonly HeatChange[] = ['heiss', 'gleich', 'kalt'];
export const SLAKE_HEAT: HeatChange = H_SLAKE < 0 ? 'heiss' : 'kalt';

/**
 * Temperatur des Breis beim Löschen im Zeitraffer (°C, Anschauung): steigt
 * vom Raum (20 °C) bis zum Sieden (100 °C); dort verdampft Wasser.
 */
export function slakeTemp(f: number): number {
  const x = clamp(f, 0, 1);
  return 20 + 80 * (1 - Math.pow(1 - x, 2.2));
}

/* ------------------------------------------------------------------ */
/* Kalkwasser                                                          */
/* ------------------------------------------------------------------ */

/** Löslichkeit von Calciumhydroxid bei 20 °C in g/L */
export const LIME_SOL = 1.7;
/** Volumen Kalkwasser im Reagenzglas (mL) */
export const LIME_ML = 10;
/** Calciumhydroxid im Reagenzglas (mmol) */
export const LIME_MMOL = (LIME_SOL * LIME_ML) / MOLAR.CaOH2;

export type GasId = 'luft' | 'atem' | 'co2' | 'o2';
export const GASES: readonly GasId[] = ['luft', 'atem', 'co2', 'o2'];
export const isGas = (s: unknown): s is GasId => (GASES as readonly unknown[]).includes(s);

export interface GasInfo {
  name: Localized;
  /** Volumenanteil Kohlenstoffdioxid */
  co2: number;
  /** Gas je Portion („Gas einleiten“) in mL */
  portion: number;
  /** Wie kommt das Gas ins Glas? */
  how: Localized;
}

export const GAS: Record<GasId, GasInfo> = {
  luft: { name: L('Luft', 'Air'), co2: 0.0004, portion: 500, how: L('mit der Pumpe', 'with a pump') },
  atem: { name: L('Ausatemluft', 'Exhaled air'), co2: 0.04, portion: 50, how: L('kurz durch den Strohhalm pusten', 'a short puff through a straw') },
  co2: { name: L('Kohlenstoffdioxid', 'Carbon dioxide'), co2: 1, portion: 2, how: L('Blasen aus dem Gasentwickler', 'bubbles from the gas generator') },
  o2: { name: L('Sauerstoff', 'Oxygen'), co2: 0, portion: 50, how: L('aus der Gasflasche', 'from the gas cylinder') },
};

/** höchste Zahl an Portionen (Einstieg / vertieft) */
export const GAS_MAX_SIMPLE = 3;
export const GAS_MAX = 12;

/** Kohlenstoffdioxid nach `presses` Portionen (mL) */
export const co2After = (gas: GasId, presses: number): number => GAS[gas].co2 * GAS[gas].portion * Math.max(0, presses);

export interface LimeState {
  /** eingeleitetes Kohlenstoffdioxid (mmol) */
  co2: number;
  /** ausgefallenes Calciumcarbonat (mmol) */
  solid: number;
  /** gelöstes Calciumhydrogencarbonat (mmol) */
  hydrogen: number;
  /** Trübung 0…1 (Anteil des Calciums als Niederschlag) */
  turbid: number;
  /** größte Trübung bisher 0…1 */
  maxTurbid: number;
}

/**
 * Kalkwasser nach `co2Ml` mL Kohlenstoffdioxid: erst fällt Calciumcarbonat
 * aus (Ca(OH)₂ + CO₂ → CaCO₃ + H₂O), danach löst weiteres Gas den
 * Niederschlag als Hydrogencarbonat (CaCO₃ + CO₂ + H₂O → Ca(HCO₃)₂).
 */
export function limeState(co2Ml: number, ca = LIME_MMOL): LimeState {
  const co2 = Math.max(0, co2Ml) / VM;
  const first = Math.min(co2, ca);
  const second = Math.min(Math.max(0, co2 - ca), first);
  const solid = first - second;
  return { co2, solid, hydrogen: second, turbid: ca > 0 ? solid / ca : 0, maxTurbid: ca > 0 ? first / ca : 0 };
}

/** mL Kohlenstoffdioxid bis zur stärksten Trübung bzw. bis es wieder klar ist */
export const LIME_FULL_ML = gasMl(LIME_MMOL);
export const LIME_CLEAR_ML = 2 * LIME_FULL_ML;

/** Wird das Kalkwasser (sichtbar) trüb? Ab 25 % Niederschlag. */
export const TURBID_MIN = 0.25;
export type LimeGuess = 'trueb' | 'klar' | 'farbe';
export const LIME_GUESSES: readonly LimeGuess[] = ['trueb', 'klar', 'farbe'];
export const limeRight = (s: LimeState): LimeGuess => (s.maxTurbid >= TURBID_MIN ? 'trueb' : 'klar');

/* ------------------------------------------------------------------ */
/* Carbonate mit Säure oder Hitze                                      */
/* ------------------------------------------------------------------ */

export type SampleId = 'marmor' | 'eierschale' | 'natron' | 'soda' | 'sand' | 'salz';
export const SAMPLES: readonly SampleId[] = ['marmor', 'eierschale', 'natron', 'soda', 'sand', 'salz'];
export const isSample = (s: unknown): s is SampleId => (SAMPLES as readonly unknown[]).includes(s);

export type Kind = 'carbonat' | 'hydrogencarbonat' | 'keins';

export interface SampleInfo {
  name: Localized;
  /** Hauptbestandteil */
  substance: Localized;
  formula: string;
  kind: Kind;
  /** molare Masse des Carbonats (g/mol), 0 ohne */
  molar: number;
  /** Massenanteil Carbonat */
  purity: number;
  /** H⁺ je Formeleinheit bis zum Kohlenstoffdioxid */
  protons: number;
  /** Stück (langsamer) oder Pulver */
  lump: boolean;
  /** Bild-Schlüssel */
  image?: string;
}

export const SAMPLE: Record<SampleId, SampleInfo> = {
  marmor: { name: L('Marmor', 'Marble'), substance: L('Calciumcarbonat', 'calcium carbonate'), formula: 'CaCO₃', kind: 'carbonat', molar: MOLAR.CaCO3, purity: 1, protons: 2, lump: true, image: 'marmor' },
  eierschale: { name: L('Eierschale', 'Eggshell'), substance: L('Calciumcarbonat', 'calcium carbonate'), formula: 'CaCO₃', kind: 'carbonat', molar: MOLAR.CaCO3, purity: 0.95, protons: 2, lump: true, image: 'eierschale' },
  natron: { name: L('Natron', 'Baking soda'), substance: L('Natriumhydrogencarbonat', 'sodium hydrogencarbonate'), formula: 'NaHCO₃', kind: 'hydrogencarbonat', molar: MOLAR.NaHCO3, purity: 1, protons: 1, lump: false, image: 'natron' },
  soda: { name: L('Soda', 'Washing soda'), substance: L('Natriumcarbonat', 'sodium carbonate'), formula: 'Na₂CO₃', kind: 'carbonat', molar: MOLAR.Na2CO3, purity: 1, protons: 2, lump: false, image: 'soda' },
  sand: { name: L('Sand', 'Sand'), substance: L('Quarz (Siliciumdioxid)', 'quartz (silicon dioxide)'), formula: 'SiO₂', kind: 'keins', molar: 0, purity: 0, protons: 0, lump: false, image: 'sand' },
  salz: { name: L('Kochsalz', 'Table salt'), substance: L('Natriumchlorid', 'sodium chloride'), formula: 'NaCl', kind: 'keins', molar: 0, purity: 0, protons: 0, lump: false, image: 'kochsalz' },
};

/** Haushaltsessig: 5 g Essigsäure je 100 mL → 50 / 60,05 mol/L */
export const VINEGAR = 50 / 60.05;

export type TreatId = 'hcl' | 'essig' | 'heat';
export const TREATS: readonly TreatId[] = ['hcl', 'essig', 'heat'];
export const isTreat = (s: unknown): s is TreatId => (TREATS as readonly unknown[]).includes(s);

export interface TreatInfo {
  name: Localized;
  short: Localized;
  /** Konzentration der Säure (mol/L), 0 beim Erhitzen */
  conc: number;
  /** relative Geschwindigkeit der Bläschen */
  speed: number;
}

export const TREAT: Record<TreatId, TreatInfo> = {
  hcl: { name: L('verdünnte Salzsäure', 'dilute hydrochloric acid'), short: L('Salzsäure', 'Hydrochloric acid'), conc: 1, speed: 1 },
  essig: { name: L('Haushaltsessig (5 %)', 'household vinegar (5 %)'), short: L('Essig', 'Vinegar'), conc: VINEGAR, speed: 0.45 },
  heat: { name: L('Erhitzen', 'Heating'), short: L('Erhitzen', 'Heat'), conc: 0, speed: 0.6 },
};

/** Masse der Probe (g) */
export const SAMPLE_G = 1;
/** Säure je Portion (mL) */
export const ACID_PORTION = 5;
/** höchste Zahl an Portionen bzw. Heizschritten */
export const ACID_MAX = 8;
/** Heizschritte, bis Natron ganz zerfallen ist */
export const HEAT_STEPS = 4;

/** Stoffmenge Carbonat bzw. Hydrogencarbonat in der Probe (mmol) */
export const carbMmol = (id: SampleId, g = SAMPLE_G): number => (SAMPLE[id].molar > 0 ? (1000 * g * SAMPLE[id].purity) / SAMPLE[id].molar : 0);

/** Reagiert die Probe mit dieser Behandlung (entsteht Gas)? */
export function reacts(id: SampleId, t: TreatId): boolean {
  if (SAMPLE[id].kind === 'keins') return false;
  if (t === 'heat') return SAMPLE[id].kind === 'hydrogencarbonat';
  return true;
}

/** Kohlenstoffdioxid höchstens (mmol), wenn genug Säure bzw. Hitze da ist */
export function co2Max(id: SampleId, t: TreatId, g = SAMPLE_G): number {
  if (!reacts(id, t)) return 0;
  const n = carbMmol(id, g);
  return t === 'heat' ? n / 2 : n;
}

/** Säure, bis alles reagiert hat (mL) */
export function acidNeeded(id: SampleId, t: TreatId, g = SAMPLE_G): number {
  if (t === 'heat' || !reacts(id, t)) return 0;
  return (carbMmol(id, g) * SAMPLE[id].protons) / TREAT[t].conc;
}

export interface FizzState {
  /** Säure bzw. Heizschritte */
  presses: number;
  /** Kohlenstoffdioxid (mmol) */
  co2: number;
  /** Gasvolumen (mL) */
  ml: number;
  /** Anteil der Probe, der reagiert hat */
  used: number;
  /** schäumt gerade (es kam in der letzten Portion Gas dazu) */
  fizz: boolean;
  /** Säure im Überschuss */
  excess: boolean;
}

/** Zustand nach `presses` Portionen Säure bzw. Heizschritten. */
export function fizzState(id: SampleId, t: TreatId, presses: number, g = SAMPLE_G): FizzState {
  const p = Math.max(0, Math.round(presses));
  const max = co2Max(id, t, g);
  let co2 = 0;
  if (max > 0) {
    if (t === 'heat') co2 = max * Math.min(1, p / HEAT_STEPS);
    else co2 = Math.min(max, (TREAT[t].conc * ACID_PORTION * p) / SAMPLE[id].protons);
  }
  const prev = p > 0 ? (max > 0 ? (t === 'heat' ? max * Math.min(1, (p - 1) / HEAT_STEPS) : Math.min(max, (TREAT[t].conc * ACID_PORTION * (p - 1)) / SAMPLE[id].protons)) : 0) : 0;
  return {
    presses: p,
    co2,
    ml: gasMl(co2),
    used: max > 0 ? co2 / max : 0,
    fizz: co2 - prev > 1e-9,
    excess: t !== 'heat' && max > 0 && TREAT[t].conc * ACID_PORTION * p > max * SAMPLE[id].protons + 1e-9,
  };
}

/** Kalkwasser in der Vorlage: trüb, sobald Kohlenstoffdioxid ankommt (nur die ersten Blasen) */
export const receiverTurbid = (ml: number): number => clamp(ml / LIME_FULL_ML, 0, 1);

export type FizzGuess = 'ja' | 'nein';
export const FIZZ_GUESSES: readonly FizzGuess[] = ['ja', 'nein'];
export const fizzRight = (id: SampleId, t: TreatId): FizzGuess => (reacts(id, t) ? 'ja' : 'nein');

export const KIND_NAME: Record<Kind, Localized> = {
  carbonat: L('Carbonat', 'carbonate'),
  hydrogencarbonat: L('Hydrogencarbonat', 'hydrogencarbonate'),
  keins: L('kein Carbonat', 'no carbonate'),
};

/** Formelgleichung der Reaktion (vertieft) */
export function fizzEquation(id: SampleId, t: TreatId): string {
  if (!reacts(id, t)) return '';
  if (t === 'heat') return '2 NaHCO₃ → Na₂CO₃ + H₂O + CO₂';
  const acid = t === 'hcl' ? 'HCl' : 'CH₃COOH';
  const anion = t === 'hcl' ? 'Cl' : 'CH₃COO';
  if (id === 'natron') return `NaHCO₃ + ${acid} → Na${anion} + H₂O + CO₂`;
  if (id === 'soda') return `Na₂CO₃ + 2 ${acid} → 2 Na${anion} + H₂O + CO₂`;
  return t === 'hcl' ? 'CaCO₃ + 2 HCl → CaCl₂ + H₂O + CO₂' : 'CaCO₃ + 2 CH₃COOH → Ca(CH₃COO)₂ + H₂O + CO₂';
}

/* ------------------------------------------------------------------ */
/* Wasserhärte                                                         */
/* ------------------------------------------------------------------ */

export type WaterId = 'dest' | 'regen' | 'weich' | 'mittel' | 'hart' | 'mineral';
export const WATERS: readonly WaterId[] = ['dest', 'regen', 'weich', 'mittel', 'hart', 'mineral'];
export const isWater = (s: unknown): s is WaterId => (WATERS as readonly unknown[]).includes(s);

export interface WaterInfo {
  name: Localized;
  /** kurzer Name für die Kacheln */
  tile: Localized;
  /** Summe Calcium und Magnesium (mmol/L) */
  c: number;
}

export const WATER: Record<WaterId, WaterInfo> = {
  dest: { tile: L('destilliert', 'distilled'), name: L('destilliertes Wasser', 'distilled water'), c: 0 },
  regen: { tile: L('Regen', 'rain'), name: L('Regenwasser', 'rainwater'), c: 0.1 },
  weich: { tile: L('Leitung weich', 'tap, soft'), name: L('Leitungswasser (weich)', 'tap water (soft)'), c: 1.0 },
  mittel: { tile: L('Leitung mittel', 'tap, medium'), name: L('Leitungswasser (mittel)', 'tap water (medium)'), c: 2.0 },
  hart: { tile: L('Leitung hart', 'tap, hard'), name: L('Leitungswasser (hart)', 'tap water (hard)'), c: 3.2 },
  mineral: { tile: L('Mineralwasser', 'mineral water'), name: L('Mineralwasser (calciumreich)', 'mineral water (rich in calcium)'), c: 5.0 },
};

/** 1 °dH = 10 mg CaO je Liter = 10 / 56,08 mmol/L */
export const DH_MMOL = 10 / MOLAR.CaO;
export const toDh = (mmol: number): number => mmol / DH_MMOL;
export const fromDh = (dh: number): number => dh * DH_MMOL;

export type HardRange = 'weich' | 'mittel' | 'hart';
export const HARD_RANGES: readonly HardRange[] = ['weich', 'mittel', 'hart'];
/** Grenzen (mmol/L) nach Wasch- und Reinigungsmittelgesetz */
export const SOFT_MAX = 1.5;
export const MEDIUM_MAX = 2.5;

export function hardRange(mmol: number): HardRange {
  if (mmol < SOFT_MAX) return 'weich';
  if (mmol <= MEDIUM_MAX) return 'mittel';
  return 'hart';
}

export const RANGE_NAME: Record<HardRange, Localized> = {
  weich: L('weich', 'soft'),
  mittel: L('mittel', 'medium'),
  hart: L('hart', 'hard'),
};

export type HardExp = 'eindampfen' | 'seife' | 'kocher';
export const HARD_EXPS: readonly HardExp[] = ['eindampfen', 'seife', 'kocher'];
export const isHardExp = (s: unknown): s is HardExp => (HARD_EXPS as readonly unknown[]).includes(s);

/** eingedampftes Volumen (mL) */
export const EVAP_ML = 100;

/** Kalkrand nach dem Eindampfen von `ml` mL (mg Calciumcarbonat) */
export const residueMg = (id: WaterId, ml = EVAP_ML): number => WATER[id].c * (ml / 1000) * MOLAR.CaCO3;

/** Kesselstein nach `liters` L (mg), wenn die ganze Härte Carbonathärte ist */
export const scaleMg = (id: WaterId, liters: number): number => WATER[id].c * Math.max(0, liters) * MOLAR.CaCO3;

/** Liter im Wasserkocher (Auswahl) */
export const KETTLE_LITERS = [1, 10, 100, 365] as const;
export type KettleL = (typeof KETTLE_LITERS)[number];
export const isKettleL = (n: unknown): n is KettleL => (KETTLE_LITERS as readonly unknown[]).includes(n);

/** Seifentest: Tropfen Seifenlösung je mmol/L Härte (10 mL Probe, Modell) */
export const SOAP_PER_MMOL = 4;
/** Tropfen je Portion „Seife dazu“ */
export const SOAP_PORTION = 2;
export const SOAP_MAX = 12;

/** Tropfen, bis ein bleibender Schaum entsteht */
export const soapDrops = (id: WaterId): number => 1 + Math.round(WATER[id].c * SOAP_PER_MMOL);

export interface SoapState {
  drops: number;
  /** Schaum 0…1 */
  foam: number;
  /** Flocken (Kalkseife) 0…1 */
  flakes: number;
}

export function soapState(id: WaterId, presses: number): SoapState {
  const drops = Math.max(0, Math.round(presses)) * SOAP_PORTION;
  const need = soapDrops(id);
  const bound = Math.min(drops, need - 1);
  const flakes = need > 1 ? clamp(bound / (need - 1), 0, 1) * clamp(WATER[id].c / 3, 0.25, 1) : 0;
  const foam = drops < need ? 0 : clamp(0.45 + 0.55 * ((drops - need) / 6 + 0.4), 0, 1);
  return { drops, foam, flakes };
}

export type HardGuess = 'viel' | 'etwas' | 'kein';
export const HARD_GUESSES: readonly HardGuess[] = ['viel', 'etwas', 'kein'];
export function hardRight(id: WaterId): HardGuess {
  const c = WATER[id].c;
  if (c > MEDIUM_MAX) return 'viel';
  if (c >= 0.5) return 'etwas';
  return 'kein';
}

/* ------------------------------------------------------------------ */
/* Hilfen                                                              */
/* ------------------------------------------------------------------ */

export function clamp(x: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, x));
}

/** sanfter Verlauf 0…1 */
export function ease(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

/** Pseudozufall aus einer ganzen Zahl (0…1), für Bläschen und Körner */
export function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Runden auf `d` Stellen */
export function round(x: number, d = 0): number {
  const f = 10 ** d;
  return Math.round(x * f) / f;
}

/** reproduzierbarer Zufall für die Aufgaben */
export function rng(seed: number): () => number {
  let s = (Math.abs(Math.round(seed)) * 2654435761) % 4294967296 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
