/**
 * Rechenlogik „Verbrennung und Oxidation“: Branddreieck und Löschen
 * (Sauerstoff unter dem Glas, Zündtemperatur, Fettbrand), Zerteilungsgrad
 * (Oberfläche, Brenndauer), Oxidbildung von Metallen und Nichtmetallen
 * (Gleichungen, Massen, Verhalten in Wasser) und Sauerstoffanteil der Luft im
 * Kolbenprober. Alle Zahlen sind gerundete Richtwerte für den Unterricht.
 */
import { molarMass, molarVolume, T_ZERO_CELSIUS } from '../../../sim-core/chem';

export type Localized = { de: string; en: string };
const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Luft                                                                */
/* ------------------------------------------------------------------ */

/** Zusammensetzung trockener Luft in Volumenprozent (gerundet) */
export const AIR: readonly { id: 'n2' | 'o2' | 'ar' | 'rest'; formula: string; share: number; name: Localized }[] = [
  { id: 'n2', formula: 'N2', share: 78.08, name: L('Stickstoff', 'nitrogen') },
  { id: 'o2', formula: 'O2', share: 20.95, name: L('Sauerstoff', 'oxygen') },
  { id: 'ar', formula: 'Ar', share: 0.93, name: L('Argon', 'argon') },
  { id: 'rest', formula: 'CO2', share: 0.04, name: L('Kohlenstoffdioxid und andere', 'carbon dioxide and others') },
];

/** Sauerstoffanteil der Luft, mit dem gerechnet wird (%) */
export const O2_AIR = 21;
/** Unter diesem Sauerstoffanteil erlischt die Flamme (%), Richtwert für eine Kerze */
export const O2_MIN = 16;

/* ------------------------------------------------------------------ */
/* Feuer und Löschen                                                   */
/* ------------------------------------------------------------------ */

export const FUELS = ['kerze', 'holz', 'papier', 'spiritus', 'oel'] as const;
export type FuelId = (typeof FUELS)[number];

export interface FuelInfo {
  name: Localized;
  /** Zündtemperatur (°C), Richtwert */
  tz: number;
  /** Sauerstoffverbrauch der Flamme (mL/s) */
  rate: number;
  /** Summenformel des Brennstoffs (Modellstoff) */
  formula: string;
  /** Name des Modellstoffs */
  model: Localized;
  /** Farbe des Brennstoffs */
  color: string;
}

export const FUEL: Record<FuelId, FuelInfo> = {
  kerze: { name: L('Kerze', 'candle'), tz: 250, rate: 4.3, formula: 'C25H52', model: L('Paraffin (Kerzenwachs)', 'paraffin (candle wax)'), color: '#f1e3c6' },
  holz: { name: L('Holzspan', 'wood splint'), tz: 300, rate: 8, formula: 'C6H10O5', model: L('Cellulose', 'cellulose'), color: '#c8975c' },
  papier: { name: L('Papier', 'paper'), tz: 230, rate: 10, formula: 'C6H10O5', model: L('Cellulose', 'cellulose'), color: '#f4f1e8' },
  spiritus: { name: L('Brennspiritus', 'methylated spirit'), tz: 400, rate: 6, formula: 'C2H6O', model: L('Ethanol', 'ethanol'), color: '#cfe8f7' },
  oel: { name: L('Speiseöl', 'cooking oil'), tz: 320, rate: 8, formula: 'C57H104O6', model: L('Ölsäureglycerinester (Triolein)', 'triolein'), color: '#e8c547' },
};

export type Measure = 'keine' | 'deckel' | 'wasser' | 'weg';
export const MEASURES: readonly Measure[] = ['keine', 'deckel', 'wasser', 'weg'];

/** Dauer, bis Wasser bzw. Entfernen die Flamme gelöscht hat (s) */
export const QUENCH_TIME = 1;
/** Dauer der Fettexplosion (s) */
export const BURST_TIME = 3;
/** Längste Beobachtungszeit (s) */
export const FIRE_T_MAX = 60;

/** Bedingungen des Branddreiecks */
export interface Triangle {
  fuel: boolean;
  oxygen: boolean;
  heat: boolean;
}

export interface FireState {
  burning: boolean;
  /** Flammengröße relativ zur Kerze an der Luft (0 = aus) */
  flame: number;
  /** Sauerstoffanteil um die Flamme (%) */
  o2: number;
  /** Bedingungen erfüllt? */
  tri: Triangle;
  /** Fettexplosion läuft */
  burst: boolean;
  /** Zeitpunkt, an dem die Flamme erlischt (s) oder null */
  tOut: number | null;
  /** Wasser auf brennendes Öl: gefährlich */
  danger: boolean;
}

/** Flammengröße aus dem Sauerstoffanteil: 0 unter 16 %, 1 bei 21 %, größer in sauerstoffreicher Luft */
export function flameSize(o2: number): number {
  if (o2 < O2_MIN) return 0;
  return Math.min(2.2, Math.sqrt((o2 - O2_MIN + 0.5) / (O2_AIR - O2_MIN + 0.5)));
}

/** Zeit, bis die Flamme unter einem Glas mit V Litern erlischt (s) */
export function burnTime(fuel: FuelId, V: number, o2 = O2_AIR): number {
  if (o2 < O2_MIN) return 0;
  return (V * 1000 * ((o2 - O2_MIN) / 100)) / FUEL[fuel].rate;
}

/** Sauerstoffanteil unter dem Glas nach t Sekunden (%), linear bis zur Grenze */
export function o2UnderGlass(fuel: FuelId, V: number, o2: number, t: number): number {
  if (V <= 0 || o2 < O2_MIN) return o2;
  return Math.max(O2_MIN, o2 - (100 * FUEL[fuel].rate * t) / (V * 1000));
}

/**
 * Zustand des Feuers t Sekunden nach der Löschmaßnahme (bzw. nach dem
 * Anzünden bei „keine“).
 */
export function fireState(fuel: FuelId, o2: number, measure: Measure, V: number, t: number): FireState {
  const tri: Triangle = { fuel: true, oxygen: o2 >= O2_MIN, heat: true };
  if (!tri.oxygen) return { burning: false, flame: 0, o2, tri, burst: false, tOut: 0, danger: false };
  if (measure === 'deckel') {
    const vol = V > 0 ? V : 0.25;
    const tOut = burnTime(fuel, vol, o2);
    const x = o2UnderGlass(fuel, vol, o2, t);
    const burning = t < tOut;
    tri.oxygen = burning;
    // die Flamme wird kleiner, je weniger Sauerstoff bleibt
    return { burning, flame: burning ? Math.max(0.15, flameSize(x)) : 0, o2: x, tri, burst: false, tOut, danger: false };
  }
  if (measure === 'wasser') {
    if (fuel === 'oel') {
      // Wasser sinkt ins heiße Öl, verdampft schlagartig und reißt brennende Öltröpfchen mit
      const burst = t < BURST_TIME;
      return { burning: true, flame: burst ? 3.2 * (1 - (0.5 * t) / BURST_TIME) : flameSize(o2), o2, tri, burst, tOut: null, danger: true };
    }
    const burning = t < QUENCH_TIME;
    tri.heat = burning;
    return { burning, flame: burning ? flameSize(o2) * (1 - t / QUENCH_TIME) : 0, o2, tri, burst: false, tOut: QUENCH_TIME, danger: false };
  }
  if (measure === 'weg') {
    const burning = t < QUENCH_TIME / 2;
    tri.fuel = burning;
    return { burning, flame: burning ? flameSize(o2) * (1 - (2 * t) / QUENCH_TIME) : 0, o2, tri, burst: false, tOut: QUENCH_TIME / 2, danger: false };
  }
  return { burning: true, flame: flameSize(o2), o2, tri, burst: false, tOut: null, danger: false };
}

/** Welche Bedingung hebt eine Löschmaßnahme auf? */
export function removes(measure: Exclude<Measure, 'keine'>): keyof Triangle {
  return measure === 'deckel' ? 'oxygen' : measure === 'wasser' ? 'heat' : 'fuel';
}

/** Ende der Beobachtung für eine Löschmaßnahme (s) */
export function fireDuration(fuel: FuelId, o2: number, measure: Measure, V: number): number {
  if (measure === 'deckel') return Math.min(FIRE_T_MAX, Math.ceil(burnTime(fuel, V > 0 ? V : 0.25, o2) + 3));
  if (measure === 'wasser') return fuel === 'oel' ? BURST_TIME + 3 : QUENCH_TIME + 3;
  if (measure === 'weg') return QUENCH_TIME + 3;
  return 10;
}

/* ------------------------------------------------------------------ */
/* Verbrennungsgleichungen der Brennstoffe                             */
/* ------------------------------------------------------------------ */

function atoms(formula: string): { C: number; H: number; O: number } {
  const get = (el: string) => {
    const m = formula.match(new RegExp(`${el}(\\d*)`));
    return m ? Number(m[1] || '1') : 0;
  };
  return { C: get('C'), H: get('H'), O: get('O') };
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** Vollständige Verbrennung CxHyOz + O₂ → CO₂ + H₂O mit kleinsten ganzen Koeffizienten */
export function fuelEquation(fuel: FuelId): string {
  const { C, H, O } = atoms(FUEL[fuel].formula);
  // je Molekül: C CO₂, H/2 H₂O, O₂ = (2C + H/2 − O)/2
  let k = 1;
  while ((((2 * C + H / 2 - O) * k) / 2) % 1 !== 0 || ((H / 2) * k) % 1 !== 0) k++;
  const parts = [k, ((2 * C + H / 2 - O) * k) / 2, C * k, (H / 2) * k];
  const d = parts.reduce((a, b) => gcd(a, b));
  const [a, o, c, h] = parts.map((x) => x / d) as [number, number, number, number];
  const n = (x: number, f: string) => (x === 1 ? f : `${x} ${f}`);
  return `${n(a, FUEL[fuel].formula)} + ${n(o, 'O2')} -> ${n(c, 'CO2')} + ${n(h, 'H2O')}`;
}

/* ------------------------------------------------------------------ */
/* Zerteilungsgrad                                                     */
/* ------------------------------------------------------------------ */

export type MaterialId = 'eisen' | 'holz';
export const MATERIALS: readonly MaterialId[] = ['eisen', 'holz'];
/** Kantenlängen der Stücke (cm) */
export const SIZES = [1, 0.1, 0.01, 0.001] as const;

/** Oberfläche (cm²) von 1 cm³ Stoff, zerteilt in Würfel der Kantenlänge a (cm) */
export function surface(a: number): number {
  return 6 / a;
}

/** Zahl der Würfel aus 1 cm³ */
export function pieces(a: number): number {
  return Math.round(Math.pow(1 / a, 3));
}

/** Mindestoberfläche (cm²), ab der die Verbrennung ohne Brenner weiterläuft */
export const SUSTAIN: Record<MaterialId, number> = { eisen: 300, holz: 3 };
/** Brenndauer von 1 cm³ in Stücken von 1 cm (s); kleinere Stücke proportional schneller */
export const BURN_1CM: Record<MaterialId, number> = { eisen: 1000, holz: 150 };

export type Behaviour = 'gluehen' | 'brennt' | 'funken' | 'verpuffung';

/** Was man in der Brennerflamme sieht */
export function behaviour(m: MaterialId, a: number): Behaviour {
  const S = surface(a);
  if (S < SUSTAIN[m]) return 'gluehen';
  if (S >= 6000) return m === 'eisen' ? 'funken' : 'verpuffung';
  return 'brennt';
}

/** Brenndauer von 1 cm³ (s) oder null, wenn der Stoff ohne Brenner nicht weiterbrennt */
export function burnDuration(m: MaterialId, a: number): number | null {
  if (surface(a) < SUSTAIN[m]) return null;
  return BURN_1CM[m] * a;
}

/** Anteil, der nach t Sekunden verbrannt ist (Glühen: nur außen, sehr wenig) */
export function burnedFraction(m: MaterialId, a: number, t: number): number {
  const d = burnDuration(m, a);
  if (d === null) return Math.min(0.02, (0.02 * t) / 10);
  return Math.min(1, t / d);
}

/** Anteil der Teilchen an der Oberfläche eines Würfels aus n × n × n Teilchen */
export function surfaceShare(n: number): number {
  if (n <= 2) return 1;
  return 1 - Math.pow(n - 2, 3) / Math.pow(n, 3);
}

/* ------------------------------------------------------------------ */
/* Oxide                                                               */
/* ------------------------------------------------------------------ */

export const ELEMENTS = ['mg', 'fe', 'cu', 'c', 's'] as const;
export type ElementId = (typeof ELEMENTS)[number];
export type WaterResult = 'alkalisch' | 'sauer' | 'unloeslich';

export interface ElementInfo {
  name: Localized;
  symbol: string;
  metal: boolean;
  /** Formel des Oxids */
  oxide: string;
  oxideName: Localized;
  equation: string;
  /** Lichterscheinung beim Verbrennen in Sauerstoff */
  sight: Localized;
  /** Aussehen des Produkts */
  product: Localized;
  /** Produkt ist ein Gas */
  gas: boolean;
  water: WaterResult;
  /** pH-Wert der Lösung (Richtwert) */
  ph: number;
  /** Farbe des Elements und des Oxids */
  color: string;
  oxideColor: string;
  /** Farbe der Flamme bzw. des Leuchtens */
  glow: string;
}

export const ELEMENT: Record<ElementId, ElementInfo> = {
  mg: {
    name: L('Magnesium', 'magnesium'),
    symbol: 'Mg',
    metal: true,
    oxide: 'MgO',
    oxideName: L('Magnesiumoxid', 'magnesium oxide'),
    equation: '2 Mg + O2 -> 2 MgO',
    sight: L('grell weißes Licht', 'dazzling white light'),
    product: L('weißes Pulver', 'white powder'),
    gas: false,
    water: 'alkalisch',
    ph: 10,
    color: '#b9bec4',
    oxideColor: '#f4f4f2',
    glow: '#ffffff',
  },
  fe: {
    name: L('Eisen (Eisenwolle)', 'iron (steel wool)'),
    symbol: 'Fe',
    metal: true,
    oxide: 'Fe3O4',
    oxideName: L('Eisenoxid (Fe₃O₄)', 'iron oxide (Fe₃O₄)'),
    equation: '3 Fe + 2 O2 -> Fe3O4',
    sight: L('helle, sprühende Funken', 'bright, spraying sparks'),
    product: L('schwarzblaue, spröde Masse', 'black-blue, brittle mass'),
    gas: false,
    water: 'unloeslich',
    ph: 7,
    color: '#8a8f96',
    oxideColor: '#2f3238',
    glow: '#ffb347',
  },
  cu: {
    name: L('Kupfer', 'copper'),
    symbol: 'Cu',
    metal: true,
    oxide: 'CuO',
    oxideName: L('Kupferoxid', 'copper oxide'),
    equation: '2 Cu + O2 -> 2 CuO',
    sight: L('glüht rot, ohne Flamme', 'glows red, no flame'),
    product: L('schwarzer Überzug', 'black coating'),
    gas: false,
    water: 'unloeslich',
    ph: 7,
    color: '#c8794a',
    oxideColor: '#2a2522',
    glow: '#ff6a3d',
  },
  c: {
    name: L('Kohlenstoff (Holzkohle)', 'carbon (charcoal)'),
    symbol: 'C',
    metal: false,
    oxide: 'CO2',
    oxideName: L('Kohlenstoffdioxid', 'carbon dioxide'),
    equation: 'C + O2 -> CO2',
    sight: L('glüht hell auf', 'glows brightly'),
    product: L('farbloses Gas, trübt Kalkwasser', 'colourless gas, turns limewater milky'),
    gas: true,
    water: 'sauer',
    ph: 5,
    color: '#3a3a3a',
    oxideColor: '#dfe6ea',
    glow: '#ff8c42',
  },
  s: {
    name: L('Schwefel', 'sulfur'),
    symbol: 'S',
    metal: false,
    oxide: 'SO2',
    oxideName: L('Schwefeldioxid', 'sulfur dioxide'),
    equation: 'S + O2 -> SO2',
    sight: L('blaue Flamme', 'blue flame'),
    product: L('farbloses, stechend riechendes Gas', 'colourless, pungent gas'),
    gas: true,
    water: 'sauer',
    ph: 3,
    color: '#e6d04a',
    oxideColor: '#e8eee0',
    glow: '#4f7bff',
  },
};

/** Stoffmengenverhältnis Element : Oxid aus der Gleichung */
function ratio(id: ElementId): { el: number; ox: number; o2: number } {
  const [left, right] = ELEMENT[id].equation.split(' -> ') as [string, string];
  const coef = (side: string, f: string) => {
    for (const part of side.split(' + ')) {
      const m = part.match(/^(\d+) (.+)$/);
      const k = m ? Number(m[1]) : 1;
      const formula = m ? m[2]! : part;
      if (formula === f) return k;
    }
    return 0;
  };
  return { el: coef(left, ELEMENT[id].symbol), ox: coef(right, ELEMENT[id].oxide), o2: coef(left, 'O2') };
}

export interface OxideBalance {
  /** Stoffmenge des Elements (mol) */
  n: number;
  /** Masse des Sauerstoffs (g) */
  o2: number;
  /** Masse des Oxids (g) */
  oxide: number;
  /** Volumen Sauerstoff bei 20 °C (L) */
  vO2: number;
}

/** Massenbilanz der Verbrennung von m g Element */
export function oxideBalance(id: ElementId, m: number): OxideBalance {
  const r = ratio(id);
  const n = m / molarMass(ELEMENT[id].symbol);
  const nOx = (n * r.ox) / r.el;
  const nO2 = (n * r.o2) / r.el;
  return { n, o2: nO2 * molarMass('O2'), oxide: nOx * molarMass(ELEMENT[id].oxide), vO2: nO2 * VM20 };
}

/** Farbe des Universalindikators beim pH-Wert (vereinfacht) */
export function indicatorColor(ph: number): string {
  if (ph <= 3) return '#e0453a';
  if (ph <= 5) return '#f08a24';
  if (ph < 6.5) return '#f2c430';
  if (ph <= 7.5) return '#5fae4e';
  if (ph <= 9) return '#3a8fb7';
  return '#5b4fb5';
}

/* ------------------------------------------------------------------ */
/* Kolbenprober                                                        */
/* ------------------------------------------------------------------ */

/** Molares Volumen bei 20 °C und 1013 hPa (L/mol) */
export const VM20 = molarVolume(T_ZERO_CELSIUS + 20);
/** Anteil des verbliebenen Sauerstoffs, den ein Hub über das glühende Kupfer bindet */
export const HUB_SHARE = 0.5;
/** Kupfer im Quarzrohr (g) */
export const CU_MASS = 1;
export const MAX_HUBS = 12;

/** Volumen im Kolbenprober nach n Hüben (mL, nach dem Abkühlen) */
export function syringeVolume(V0: number, n: number): number {
  return V0 * (1 - (O2_AIR / 100) * (1 - Math.pow(1 - HUB_SHARE, n)));
}

/** gebundener Sauerstoff nach n Hüben (mL) */
export function boundO2(V0: number, n: number): number {
  return V0 - syringeVolume(V0, n);
}

/** Sauerstoffanteil (%) aus Anfangs- und Endvolumen */
export function o2Share(V0: number, V1: number): number {
  return (100 * (V0 - V1)) / V0;
}

/** Masse Kupfer (g), die V mL Sauerstoff bei 20 °C zu CuO bindet */
export function copperFor(vO2mL: number): number {
  return ((2 * vO2mL) / 1000 / VM20) * molarMass('Cu');
}

/** Masse Kupferoxid (g) aus V mL Sauerstoff */
export function cuoFrom(vO2mL: number): number {
  return ((2 * vO2mL) / 1000 / VM20) * molarMass('CuO');
}

/** Sauerstoffanteil im Gas nach n Hüben (%) */
export function o2Left(n: number): number {
  const o = O2_AIR * Math.pow(1 - HUB_SHARE, n);
  return (100 * o) / (100 - O2_AIR + o);
}

/** Glimmspan im Gas: flammt auf (viel O₂), glimmt weiter (Luft) oder erlischt */
export function splint(o2: number): 'auf' | 'weiter' | 'aus' {
  if (o2 >= 30) return 'auf';
  if (o2 >= 12) return 'weiter';
  return 'aus';
}

/* ------------------------------------------------------------------ */
/* Zufall                                                              */
/* ------------------------------------------------------------------ */

export function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function rng(seed: number): () => number {
  let s = Math.floor(seed * 2654435761) % 4294967296 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
