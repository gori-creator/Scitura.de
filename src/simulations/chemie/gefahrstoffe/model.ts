/**
 * Gefahrstoffe und Kennzeichnung: Rechenlogik und Daten ohne Zeichnen.
 *
 * Drei Teile:
 *  1. Kennzeichnung: Stoffe mit GHS-Piktogrammen, Signalwort, H-Sätzen.
 *  2. Giftigkeit: LD50 (oral, Ratte) hochrechnen und auf einer Log-Skala einordnen.
 *  3. Explosion: Gasvolumen aus einem Feststoff (Airbag), Leistung = Energie : Zeit,
 *     Oberfläche beim Zerteilen.
 *
 * Quellen der Werte (Einzelheiten und Vorbehalte: docs/chemie/steckbriefe/gefahrstoffe.md):
 *  - Einstufung: CLP-Verordnung (EG) Nr. 1272/2008, Anhang VI, und GESTIS-Stoffdatenbank.
 *  - LD50: Sicherheitsdatenblätter (Merck/Sigma-Aldrich), GESTIS; je nach Quelle um bis zum Faktor 2 verschieden.
 *  - Dichte NaN₃: CRC Handbook. TNT-Äquivalent: Definition 1 g TNT = 4 184 J.
 * Keine Herstellung, keine Mengen- oder Mischungsangaben für Sprengstoffe.
 */
import { GAS_CONSTANT, molarMass, P_STANDARD, T_STANDARD, type GhsCode } from '../../../sim-core/chem';

export interface Localized {
  de: string;
  en: string;
}
const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* 1. Kennzeichnung                                                    */
/* ------------------------------------------------------------------ */

export type Signal = 'none' | 'warning' | 'danger';

export const SIGNAL_NAME: Record<Signal, Localized> = {
  none: L('kein Signalwort', 'no signal word'),
  warning: L('Achtung', 'Warning'),
  danger: L('Gefahr', 'Danger'),
};

export type SubstanceId = 'kochsalz' | 'essig' | 'spiritus' | 'aceton' | 'benzin' | 'propan' | 'abfluss' | 'hcl37' | 'h2o2-3' | 'h2o2-30' | 'methanol' | 'kno3';

export interface Substance {
  id: SubstanceId;
  name: Localized;
  /** wo man dem Stoff begegnet */
  where: Localized;
  /** richtige Piktogramme (leer = nicht gekennzeichnet) */
  pictograms: readonly GhsCode[];
  signal: Signal;
  /** Gefahrenhinweise in einfacher Sprache */
  hazards: readonly { code: string; text: Localized; short: Localized }[];
  /** Hinweis zur Einstufung (Konzentration, Hersteller …) */
  note?: Localized;
}

export const SUBSTANCES: readonly Substance[] = [
  {
    id: 'kochsalz',
    name: L('Kochsalz (Natriumchlorid)', 'Table salt (sodium chloride)'),
    where: L('Küche', 'kitchen'),
    pictograms: [],
    signal: 'none',
    hazards: [],
    note: L('Nicht eingestuft. „Nicht gekennzeichnet“ heißt nicht „beliebig viel“: Auch Salz hat einen LD50.', 'Not classified. “Not labelled” does not mean “any amount”: salt has an LD50 too.'),
  },
  {
    id: 'essig',
    name: L('Speiseessig (5 % Essigsäure)', 'Table vinegar (5 % acetic acid)'),
    where: L('Küche', 'kitchen'),
    pictograms: [],
    signal: 'none',
    hazards: [],
    note: L('Unter 10 % Essigsäure ist die Lösung nicht eingestuft; Essigessenz mit 25 % ist es dagegen.', 'Below 10 % acetic acid the solution is not classified; vinegar essence with 25 % is.'),
  },
  {
    id: 'spiritus',
    name: L('Brennspiritus (vergällter Ethanol)', 'Methylated spirits (denatured ethanol)'),
    where: L('Haushalt, Spiritusbrenner', 'household, spirit burner'),
    pictograms: ['GHS02', 'GHS07'],
    signal: 'danger',
    hazards: [
      { code: 'H225', text: L('Flüssigkeit und Dampf leicht entzündbar', 'Highly flammable liquid and vapour'), short: L('leicht entzündbar', 'highly flammable') },
      { code: 'H319', text: L('Verursacht schwere Augenreizung', 'Causes serious eye irritation'), short: L('reizt die Augen', 'eye irritation') },
    ],
    note: L('Bei Gemischen entscheidet der Hersteller über die genaue Kennzeichnung; üblich sind Flamme und Ausrufezeichen.', 'For mixtures the manufacturer decides the exact labelling; flame and exclamation mark are usual.'),
  },
  {
    id: 'aceton',
    name: L('Aceton (Nagellackentferner)', 'Acetone (nail polish remover)'),
    where: L('Haushalt, Labor', 'household, lab'),
    pictograms: ['GHS02', 'GHS07'],
    signal: 'danger',
    hazards: [
      { code: 'H225', text: L('Flüssigkeit und Dampf leicht entzündbar', 'Highly flammable liquid and vapour'), short: L('leicht entzündbar', 'highly flammable') },
      { code: 'H319', text: L('Verursacht schwere Augenreizung', 'Causes serious eye irritation'), short: L('reizt die Augen', 'eye irritation') },
      { code: 'H336', text: L('Kann Schläfrigkeit und Benommenheit verursachen', 'May cause drowsiness or dizziness'), short: L('macht benommen', 'drowsiness') },
    ],
  },
  {
    id: 'benzin',
    name: L('Benzin (Ottokraftstoff)', 'Petrol (gasoline)'),
    where: L('Tankstelle, Rasenmäher', 'filling station, lawn mower'),
    pictograms: ['GHS02', 'GHS07', 'GHS08', 'GHS09'],
    signal: 'danger',
    hazards: [
      { code: 'H224', text: L('Flüssigkeit und Dampf extrem entzündbar', 'Extremely flammable liquid and vapour'), short: L('extrem entzündbar', 'extremely flammable') },
      { code: 'H304', text: L('Kann bei Verschlucken tödlich sein, wenn es in die Atemwege gelangt', 'May be fatal if swallowed and enters airways'), short: L('tödlich in den Atemwegen', 'fatal in airways') },
      { code: 'H315, H336', text: L('Verursacht Hautreizung; kann Benommenheit verursachen', 'Causes skin irritation; may cause drowsiness or dizziness'), short: L('reizt die Haut, macht benommen', 'skin irritation, drowsiness') },
      { code: 'H340, H350', text: L('Kann genetische Defekte und Krebs verursachen', 'May cause genetic defects and cancer'), short: L('Erbgut, Krebs', 'genetic defects, cancer') },
      { code: 'H411', text: L('Giftig für Wasserorganismen, mit langfristiger Wirkung', 'Toxic to aquatic life with long-lasting effects'), short: L('giftig für Wasserlebewesen', 'toxic to aquatic life') },
    ],
    note: L('Vier Piktogramme: ein Stoff kann mehrere Gefahren zugleich haben.', 'Four pictograms: one substance can have several hazards at once.'),
  },
  {
    id: 'propan',
    name: L('Propan (Campinggas)', 'Propane (camping gas)'),
    where: L('Gaskartusche, Gasgrill', 'gas cartridge, barbecue'),
    pictograms: ['GHS02', 'GHS04'],
    signal: 'danger',
    hazards: [
      { code: 'H220', text: L('Extrem entzündbares Gas', 'Extremely flammable gas'), short: L('extrem entzündbar', 'extremely flammable') },
      { code: 'H280', text: L('Enthält Gas unter Druck; kann bei Erwärmung explodieren', 'Contains gas under pressure; may explode if heated'), short: L('Gas unter Druck', 'gas under pressure') },
    ],
  },
  {
    id: 'abfluss',
    name: L('Abflussreiniger (Natriumhydroxid)', 'Drain cleaner (sodium hydroxide)'),
    where: L('Haushalt', 'household'),
    pictograms: ['GHS05'],
    signal: 'danger',
    hazards: [
      { code: 'H290', text: L('Kann gegenüber Metallen korrosiv sein', 'May be corrosive to metals'), short: L('greift Metalle an', 'corrosive to metals') },
      { code: 'H314', text: L('Verursacht schwere Verätzungen der Haut und schwere Augenschäden', 'Causes severe skin burns and serious eye damage'), short: L('verätzt Haut und Augen', 'severe burns') },
    ],
  },
  {
    id: 'hcl37',
    name: L('Salzsäure 37 % (konzentriert)', 'Hydrochloric acid 37 % (concentrated)'),
    where: L('Labor', 'lab'),
    pictograms: ['GHS05', 'GHS07'],
    signal: 'danger',
    hazards: [
      { code: 'H314', text: L('Verursacht schwere Verätzungen der Haut und schwere Augenschäden', 'Causes severe skin burns and serious eye damage'), short: L('verätzt Haut und Augen', 'severe burns') },
      { code: 'H335', text: L('Kann die Atemwege reizen', 'May cause respiratory irritation'), short: L('reizt die Atemwege', 'respiratory irritation') },
    ],
    note: L('Verdünnte Salzsäure ist weniger stark gekennzeichnet: Die Kennzeichnung hängt von der Konzentration ab.', 'Dilute hydrochloric acid is labelled less strictly: the labelling depends on the concentration.'),
  },
  {
    id: 'h2o2-3',
    name: L('Wasserstoffperoxid 3 % (Haushalt)', 'Hydrogen peroxide 3 % (household)'),
    where: L('Apotheke, Haarbleiche', 'pharmacy, hair bleach'),
    pictograms: [],
    signal: 'none',
    hazards: [],
    note: L('Unter 5 % nicht eingestuft. Dieselbe Verbindung wie die 30-prozentige Lösung, aber verdünnt.', 'Below 5 % not classified. The same compound as the 30 % solution, but diluted.'),
  },
  {
    id: 'h2o2-30',
    name: L('Wasserstoffperoxid 30 % (Labor)', 'Hydrogen peroxide 30 % (lab)'),
    where: L('Labor', 'lab'),
    pictograms: ['GHS05', 'GHS07'],
    signal: 'danger',
    hazards: [
      { code: 'H302', text: L('Gesundheitsschädlich bei Verschlucken', 'Harmful if swallowed'), short: L('schädlich beim Verschlucken', 'harmful if swallowed') },
      { code: 'H318', text: L('Verursacht schwere Augenschäden', 'Causes serious eye damage'), short: L('schwere Augenschäden', 'serious eye damage') },
    ],
    note: L('Bei 30 % schädigt die Lösung vor allem die Augen schwer (Ätzwirkung); ab etwa 50 % verätzt sie auch die Haut und wirkt brandfördernd.', 'At 30 % the solution mainly causes serious eye damage (corrosion pictogram); from about 50 % it also burns the skin and is oxidising.'),
  },
  {
    id: 'methanol',
    name: L('Methanol (Labor)', 'Methanol (lab)'),
    where: L('Labor', 'lab'),
    pictograms: ['GHS02', 'GHS06', 'GHS08'],
    signal: 'danger',
    hazards: [
      { code: 'H225', text: L('Flüssigkeit und Dampf leicht entzündbar', 'Highly flammable liquid and vapour'), short: L('leicht entzündbar', 'highly flammable') },
      { code: 'H301, H311, H331', text: L('Giftig bei Verschlucken, Hautkontakt und Einatmen', 'Toxic if swallowed, on skin contact and if inhaled'), short: L('giftig', 'toxic') },
      { code: 'H370', text: L('Schädigt die Organe (Sehnerv, Zentralnervensystem)', 'Causes damage to organs (optic nerve, central nervous system)'), short: L('schädigt Organe', 'damages organs') },
    ],
    note: L('Methanol ist kein Trinkalkohol: schon kleine Mengen können erblinden lassen.', 'Methanol is not drinking alcohol: even small amounts can cause blindness.'),
  },
  {
    id: 'kno3',
    name: L('Kaliumnitrat (Salpeter)', 'Potassium nitrate (saltpetre)'),
    where: L('Labor, Dünger, Pökelsalz', 'lab, fertiliser, curing salt'),
    pictograms: ['GHS03'],
    signal: 'warning',
    hazards: [{ code: 'H272', text: L('Kann Brand verstärken; Oxidationsmittel', 'May intensify fire; oxidiser'), short: L('verstärkt Brände', 'intensifies fire') }],
    note: L('Das Signalwort „Achtung“ ist die schwächere Stufe.', 'The signal word “Warning” is the weaker level.'),
  },
];

export const SUBSTANCE_IDS: readonly SubstanceId[] = SUBSTANCES.map((s) => s.id);

export function substance(id: string): Substance {
  return SUBSTANCES.find((s) => s.id === id) ?? SUBSTANCES[0]!;
}

export function isSubstance(id: unknown): id is SubstanceId {
  return SUBSTANCES.some((s) => s.id === id);
}

/** Bedeutung der neun Piktogramme in einfacher Sprache (Beispiele ohne Anleitungen). */
export const PICTOGRAM_MEANING: Record<GhsCode, { meaning: Localized; example: Localized }> = {
  GHS01: { meaning: L('Explosionsgefährlich', 'Explosive'), example: L('Sprengstoffe, Munition, Feuerwerkssätze (nicht frei erhältlich)', 'explosives, ammunition, pyrotechnic mixtures (not freely available)') },
  GHS02: { meaning: L('Entzündbar: fängt leicht Feuer', 'Flammable: catches fire easily'), example: L('Spiritus, Benzin, Aceton, Propan', 'methylated spirits, petrol, acetone, propane') },
  GHS03: { meaning: L('Brandfördernd: verstärkt einen Brand', 'Oxidising: intensifies a fire'), example: L('Kaliumnitrat, Wasserstoffperoxid in hoher Konzentration', 'potassium nitrate, concentrated hydrogen peroxide') },
  GHS04: { meaning: L('Gas unter Druck: kann beim Erhitzen platzen', 'Gas under pressure: may burst when heated'), example: L('Gasflaschen, Campinggas, Spraydosen', 'gas cylinders, camping gas, aerosol cans') },
  GHS05: { meaning: L('Ätzend: zerstört Haut, Augen und Metalle', 'Corrosive: destroys skin, eyes and metals'), example: L('Abflussreiniger, konzentrierte Säuren und Laugen', 'drain cleaner, concentrated acids and alkalis') },
  GHS06: { meaning: L('Giftig: schon kleine Mengen sind lebensgefährlich', 'Toxic: even small amounts can be fatal'), example: L('Methanol, Cyanide, Pflanzenschutzmittel', 'methanol, cyanides, pesticides') },
  GHS07: { meaning: L('Reizend oder gesundheitsschädlich', 'Irritant or harmful'), example: L('Aceton, Spiritus, Reiniger', 'acetone, methylated spirits, cleaners') },
  GHS08: { meaning: L('Gesundheitsgefahr: schwere Langzeitschäden', 'Health hazard: serious long-term damage'), example: L('Benzin (Krebs), Methanol (Organschäden)', 'petrol (cancer), methanol (organ damage)') },
  GHS09: { meaning: L('Umweltgefährlich: schadet Wasserlebewesen', 'Environmental hazard: harms aquatic life'), example: L('Benzin, Heizöl, viele Pflanzenschutzmittel', 'petrol, heating oil, many pesticides') },
};

export interface LabelCheck {
  /** richtig gewählt */
  hit: GhsCode[];
  /** gewählt, aber falsch */
  wrong: GhsCode[];
  /** nicht gewählt, aber nötig */
  missed: GhsCode[];
  /** alles richtig (Piktogramme und Signalwort) */
  perfect: boolean;
  signalOk: boolean;
}

/** Vergleicht die Auswahl der Schülerin oder des Schülers mit der Einstufung. */
export function checkLabel(id: string, chosen: readonly GhsCode[], signal: Signal): LabelCheck {
  const s = substance(id);
  const hit = chosen.filter((c) => s.pictograms.includes(c));
  const wrong = chosen.filter((c) => !s.pictograms.includes(c));
  const missed = s.pictograms.filter((c) => !chosen.includes(c));
  const signalOk = signal === s.signal;
  return { hit, wrong, missed, signalOk, perfect: wrong.length === 0 && missed.length === 0 && signalOk };
}

/* ------------------------------------------------------------------ */
/* 2. Giftigkeit (LD50)                                                */
/* ------------------------------------------------------------------ */

export type ToxId = 'zucker' | 'kochsalz' | 'ethanol' | 'paracetamol' | 'aspirin' | 'koffein' | 'nikotin' | 'vitc';

export interface Tox {
  id: ToxId;
  name: Localized;
  /** LD50 oral, Ratte, mg je kg Körpermasse */
  ld50: number;
  /** Spanne in den Quellen (mg/kg), falls angegeben */
  range?: readonly [number, number];
  /**
   * Kategorie auf Etiketten (CLP Anhang VI bzw. Sicherheitsdatenblätter), falls sie von der
   * Kategorie abweicht, die der gezeigte Einzelwert rechnerisch ergäbe: Die Einstufung stützt
   * sich auf mehrere Studien, die LD50-Angaben streuen.
   */
  labelCat?: number;
  /** Alltagseinheit: Masse in mg und Name; nur wo sinnvoll */
  unit?: { mg: number; one: Localized; many: Localized };
}

export const TOX: readonly Tox[] = [
  { id: 'zucker', name: L('Haushaltszucker (Saccharose)', 'Sugar (sucrose)'), ld50: 29700, unit: { mg: 3000, one: L('Zuckerwürfel', 'sugar cube'), many: L('Zuckerwürfeln', 'sugar cubes') } },
  { id: 'vitc', name: L('Vitamin C (Ascorbinsäure)', 'Vitamin C (ascorbic acid)'), ld50: 11900 },
  { id: 'ethanol', name: L('Ethanol (Trinkalkohol)', 'Ethanol (drinking alcohol)'), ld50: 7060 },
  { id: 'kochsalz', name: L('Kochsalz (Natriumchlorid)', 'Table salt (sodium chloride)'), ld50: 3000, unit: { mg: 6000, one: L('Teelöffel', 'teaspoon'), many: L('Teelöffeln', 'teaspoons') } },
  { id: 'paracetamol', name: L('Paracetamol', 'Paracetamol'), ld50: 1944 },
  { id: 'aspirin', name: L('Acetylsalicylsäure', 'Acetylsalicylic acid'), ld50: 200, labelCat: 4 },
  { id: 'koffein', name: L('Koffein', 'Caffeine'), ld50: 192, labelCat: 4, unit: { mg: 80, one: L('Tasse Kaffee', 'cup of coffee'), many: L('Tassen Kaffee', 'cups of coffee') } },
  { id: 'nikotin', name: L('Nikotin', 'Nicotine'), ld50: 55, range: [50, 65] },
];

export const TOX_IDS: readonly ToxId[] = TOX.map((t) => t.id);

export function tox(id: string): Tox {
  return TOX.find((t) => t.id === id) ?? TOX[0]!;
}

export function isTox(id: unknown): id is ToxId {
  return TOX.some((t) => t.id === id);
}

/** Auf die Körpermasse hochgerechnete Menge in mg (Rattenwert · Körpermasse). */
export function scaledDoseMg(ld50: number, bodyKg: number): number {
  return ld50 * bodyKg;
}

/** Grenzen der Kategorien für akute orale Toxizität (CLP), mg/kg: Kategorie 1 bis 4. */
export const CLP_ORAL_LIMITS: readonly { cat: number; limit: number }[] = [
  { cat: 1, limit: 5 },
  { cat: 2, limit: 50 },
  { cat: 3, limit: 300 },
  { cat: 4, limit: 2000 },
];

/** Kategorie nach den Grenzen (1 bis 4) oder 0 für „keine Einstufung als akut giftig“. */
export function clpOralCategory(ld50: number): number {
  for (const c of CLP_ORAL_LIMITS) if (ld50 <= c.limit) return c.cat;
  return 0;
}

/** Reihenfolge der Giftigkeit: kleinster LD50 zuerst. */
export function sortedByToxicity(): Tox[] {
  return [...TOX].sort((a, b) => a.ld50 - b.ld50);
}

/** Wie viele Alltagseinheiten entsprechen der Menge (nur für Stoffe mit `unit`). */
export function everydayCount(t: Tox, doseMg: number): number | null {
  return t.unit ? doseMg / t.unit.mg : null;
}

/** Position auf einer Log-Skala von `lo` bis `hi` (0 … 1). */
export function logPosition(value: number, lo: number, hi: number): number {
  const v = Math.max(lo, Math.min(hi, value));
  return (Math.log10(v) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo));
}

/** Menge mit passender Einheit: mg, g oder kg (Zahl und Einheit getrennt). */
export function amountUnit(mg: number): { value: number; unit: 'mg' | 'g' | 'kg' } {
  if (mg >= 1e6) return { value: mg / 1e6, unit: 'kg' };
  if (mg >= 1000) return { value: mg / 1000, unit: 'g' };
  return { value: mg, unit: 'mg' };
}

/* ------------------------------------------------------------------ */
/* 3. Explosion                                                        */
/* ------------------------------------------------------------------ */

/** Natriumazid: 2 NaN₃(s) → 2 Na(s) + 3 N₂(g), Treibsatz im Airbag. */
export const AIRBAG_EQUATION = '2 NaN3(s) -> 2 Na(s) + 3 N2(g)';
/** Dichte von Natriumazid, g/cm³ (CRC Handbook). */
export const DENSITY_NAN3 = 1.846;
/** Molare Masse von NaN₃ in g/mol. */
export const M_NAN3 = molarMass('NaN3');
/** Zeit, in der sich ein Airbag füllt, s (Richtwert). */
export const AIRBAG_TIME = 0.03;

export interface GasResult {
  /** Stoffmenge NaN₃ in mol */
  nSolid: number;
  /** Stoffmenge N₂ in mol */
  nGas: number;
  /** Volumen des Feststoffs in cm³ */
  vSolid: number;
  /** Volumen des Gases in L bei 1 bar und Temperatur */
  vGas: number;
  /** Molares Volumen in L/mol bei dieser Temperatur */
  vm: number;
  /** Volumen-Faktor Gas : Feststoff */
  factor: number;
  /** Kantenlängenverhältnis zweier Würfel mit diesen Volumina */
  edgeRatio: number;
}

/** Molares Volumen eines idealen Gases bei T (°C) und 1 bar in L/mol. */
export function molarVolumeAt(tC: number): number {
  return ((GAS_CONSTANT * (tC + 273.15)) / P_STANDARD) * 1000;
}

/** Gasbildung aus `massG` Gramm Natriumazid bei der Gastemperatur `tC` (°C). */
export function airbagGas(massG: number, tC: number): GasResult {
  const nSolid = massG / M_NAN3;
  const nGas = 1.5 * nSolid;
  const vm = molarVolumeAt(tC);
  const vGas = nGas * vm;
  const vSolid = massG / DENSITY_NAN3;
  const factor = (vGas * 1000) / vSolid;
  return { nSolid, nGas, vSolid, vGas, vm, factor, edgeRatio: Math.cbrt(factor) };
}

/** 25 °C entsprechen der Standardtemperatur der Tabellen. */
export const T_STANDARD_C = T_STANDARD - 273.15;

export type FuelId = 'benzin' | 'zucker' | 'tnt';

export interface Fuel {
  id: FuelId;
  name: Localized;
  /** Energie je kg in MJ */
  mjPerKg: number;
  /** woher der Wert stammt */
  source: Localized;
  /** Beispielzeit der Freisetzung als Zehnerpotenz in s (Annahme, im Text benannt) */
  typicalExp: number;
  typical: Localized;
}

export const FUELS: readonly Fuel[] = [
  {
    id: 'benzin',
    name: L('Benzin', 'Petrol'),
    mjPerKg: 43,
    source: L('Heizwert, Richtwert', 'net calorific value, rule of thumb'),
    typicalExp: 2,
    typical: L('Annahme: 1 kg Benzin brennt in einer Wanne etwa 100 s', 'Assumption: 1 kg of petrol burns in a tray in about 100 s'),
  },
  {
    id: 'zucker',
    name: L('Haushaltszucker', 'Sugar'),
    mjPerKg: 17,
    source: L('Brennwert 17 kJ/g (Nährwertkennzeichnung)', 'energy value 17 kJ/g (nutrition labelling)'),
    typicalExp: 3,
    typical: L('Annahme: der Körper setzt die Energie über Stunden frei', 'Assumption: the body releases the energy over hours'),
  },
  {
    id: 'tnt',
    name: L('Sprengstoff (TNT-Vergleichswert)', 'Explosive (TNT reference value)'),
    mjPerKg: 4.184,
    source: L('Definition des TNT-Äquivalents: 4,184 MJ/kg', 'definition of the TNT equivalent: 4.184 MJ/kg'),
    typicalExp: -5,
    typical: L('Größenordnung: eine Detonation läuft in etwa 10 µs durch einen Block von 10 cm (Wellengeschwindigkeit rund 7 km/s)', 'Order of magnitude: a detonation runs through a 10 cm block in about 10 µs (wave speed about 7 km/s)'),
  },
];

export function fuel(id: string): Fuel {
  return FUELS.find((f) => f.id === id) ?? FUELS[0]!;
}

export function isFuel(id: unknown): id is FuelId {
  return FUELS.some((f) => f.id === id);
}

/** Energie von `kg` Kilogramm in Joule. */
export function energyJ(f: Fuel, kg = 1): number {
  return f.mjPerKg * 1e6 * kg;
}

/** Leistung P = E : t in Watt. */
export function powerW(f: Fuel, timeS: number, kg = 1): number {
  return energyJ(f, kg) / timeS;
}

/** Zeit aus dem Zehnerpotenz-Regler. */
export function timeFromExp(exp: number): number {
  return Math.pow(10, exp);
}

/** Vergleichsleistungen für die Log-Skala (W): Größenordnungen aus dem Alltag. */
export const POWER_REFS: readonly { w: number; name: Localized }[] = [
  { w: 60, name: L('Glühlampe', 'light bulb') },
  { w: 2000, name: L('Wasserkocher', 'kettle') },
  { w: 1e5, name: L('Pkw-Motor', 'car engine') },
  { w: 1e9, name: L('Kraftwerksblock', 'power plant unit') },
];

/** Zerteilung eines Würfels: Kante 10 mm, geteilt durch 10^k. */
export interface DustResult {
  /** Kantenlänge der kleinen Würfel in mm */
  edgeMm: number;
  /** Anzahl der kleinen Würfel */
  count: number;
  /** Gesamtoberfläche in cm² */
  areaCm2: number;
  /** Vielfaches der Oberfläche des ganzen Würfels */
  factor: number;
}

export const CUBE_EDGE_MM = 10;

export function dust(k: number): DustResult {
  const edgeMm = CUBE_EDGE_MM / Math.pow(10, k);
  const count = Math.pow(10, 3 * k);
  const areaCm2 = (count * 6 * edgeMm * edgeMm) / 100;
  return { edgeMm, count, areaCm2, factor: areaCm2 / 6 };
}

/** Zufallszahlen aus einer Saat (reproduzierbar für Bildtests und Aufgaben). */
export function rng(seed: number): () => number {
  let s = (Math.abs(Math.round(seed)) * 2654435761) % 4294967296 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** Pseudozufall 0 … 1 aus einer Zahl. */
export function hash01(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Auswahl einer Piktogramm-Nummer 1…9 → Code. */
export function ghsFromIndex(i: number): GhsCode {
  return `GHS0${i}` as GhsCode;
}

/** Zeichenkette der gewählten Piktogramme („0100100…“) → Codes. */
export function chosenCodes(flags: readonly boolean[]): GhsCode[] {
  return flags.map((f, i) => (f ? ghsFromIndex(i + 1) : null)).filter((c): c is GhsCode => c !== null);
}
