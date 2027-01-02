/**
 * Rechenlogik für „Metallbindung“: Elektronengasmodell (Atomrümpfe und freie
 * Elektronen, Ladungsbilanz), elektrische Leitung (Drift, Temperatur,
 * Stöße), Wärmeleitung (Ausbreitung längs eines Drahts), Verformung (Gleiten
 * von Schichten, Vergleich mit dem Ionengitter, Legierung), Metallvergleich
 * und die Übungsaufgaben.
 *
 * Tabellenwerte kommen aus dem Chemie-Kern: Ionen und Ionenradien
 * (`elements.ts`, Shannon), Schmelztemperatur und Dichte
 * (`data/element-properties.ts`), spezifischer Widerstand, Temperaturkoeffizient,
 * Wärmeleitfähigkeit, Metallradius und Gittertyp (`data/metals.ts`, Richtwerte
 * nach CRC und Greenwood/Earnshaw).
 */

import { formatNumber, seededRandom } from '../../../sim-core';
import { coordinationNumber, electricalConductivity, elementBySymbol, elementProperties, mainGroup, metalData, resistivityAt, type Element, type MetalData } from '../../../sim-core/chem';
import { L, type Lang, type Localized } from './util';

export type Level = 'basic' | 'adv';

/** Feste Stofffarben (nur hier); alles andere kommt aus dem Theme. */
export const SUBSTANCE_COLORS = {
  /** Kupfer, rotbraun glänzend */
  copper: '#c8794a',
  /** Silber, hell */
  silver: '#d9dee3',
  /** Gold */
  gold: '#e3bf4f',
  /** Aluminium, matt silbergrau */
  aluminium: '#bcc3ca',
  /** Eisen, dunkelgrau */
  iron: '#7f868d',
  /** Blei, blaugrau */
  lead: '#6f7782',
  /** leuchtende Lampe */
  lamp: '#ffd54a',
  /** glühendes Metall */
  glow: '#ff7a2a',
  /** Flamme am heißen Ende */
  flame: '#ff9a3c',
  /** Kochsalz im Vergleich */
  salt: '#e8edf2',
  /** Glanzlicht auf Metall */
  shine: '#ffffff',
  /** Schatten auf Metall */
  shade: '#000000',
} as const;

/** Glanzfarbe eines Metalls für Proben und Balken. */
export function metalColor(symbol: string): string {
  switch (symbol) {
    case 'Cu':
      return SUBSTANCE_COLORS.copper;
    case 'Au':
      return SUBSTANCE_COLORS.gold;
    case 'Fe':
    case 'Ni':
    case 'W':
    case 'Pt':
      return SUBSTANCE_COLORS.iron;
    case 'Pb':
    case 'Sn':
    case 'Zn':
      return SUBSTANCE_COLORS.lead;
    case 'Al':
    case 'Mg':
      return SUBSTANCE_COLORS.aluminium;
    default:
      return SUBSTANCE_COLORS.silver;
  }
}

/* ------------------------------------------------------------------ */
/* Schreibweise                                                        */
/* ------------------------------------------------------------------ */

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const sup = (n: number) => String(n).replace(/\d/g, (d) => SUP[Number(d)]!);

/** Ladung als Hochzahl: +1 → „⁺“, −2 → „²⁻“, 0 → „“. */
export function chargeSup(q: number): string {
  if (q === 0) return '';
  return (Math.abs(q) === 1 ? '' : sup(Math.abs(q))) + (q > 0 ? '⁺' : '⁻');
}

/** Ladung als Text mit echtem Minuszeichen, z. B. „+1“, „−2“, „0“. */
export function signed(q: number): string {
  return q > 0 ? `+${q}` : q < 0 ? `−${-q}` : '0';
}

/** Formel mit tiefgestellten Ziffern. */
export function subscript(f: string): string {
  return f.replace(/\d/g, (d) => SUB[Number(d)]!);
}

/** Ion als Text, z. B. „Na⁺“, „Al³⁺“. */
export function ionText(formula: string, charge: number): string {
  return subscript(formula) + chargeSup(charge);
}

/** Zahl mit Dezimalkomma (DE) bzw. -punkt (EN). */
export const num = (x: number, lang: Lang, decimals = 0, fixed = false) => formatNumber(x, lang, { decimals, fixed });

/** Temperatur in °C mit echtem Minus. */
export function celsiusText(c: number, lang: Lang, decimals = 0): string {
  return `${c < 0 ? '−' : ''}${num(Math.abs(c), lang, decimals)} °C`;
}

/* ------------------------------------------------------------------ */
/* Elektronengasmodell                                                 */
/* ------------------------------------------------------------------ */

export interface ModelMetal {
  id: string;
  element: Element;
  /** Valenzelektronen = abgegebene Elektronen je Atom */
  valence: number;
  /** Ionenradius des Rumpfs (Shannon) in pm */
  coreRadius: number;
  /** Metallradius (KZ 12) in pm */
  metallicRadius: number;
  data: MetalData;
  meltingPoint: number;
  density: number;
}

/** Hauptgruppenmetalle für das Modell (Valenzelektronen = Gruppennummer). */
export const MODEL_METAL_IDS = ['Li', 'Na', 'K', 'Mg', 'Ca', 'Al'] as const;

function buildModelMetal(id: string): ModelMetal {
  const element = elementBySymbol(id)!;
  const valence = mainGroup(element)!;
  const ion = element.ions.find((i) => i.charge === valence && i.radius)!;
  const data = metalData(id)!;
  const props = elementProperties(element.z)!;
  return { id, element, valence, coreRadius: ion.radius!, metallicRadius: data.metallicRadius, data, meltingPoint: props.meltingPoint!, density: props.density! };
}

export const MODEL_METALS: readonly ModelMetal[] = MODEL_METAL_IDS.map(buildModelMetal);

/** Metall für das Modell (Standard: Natrium). */
export function modelMetal(id: string): ModelMetal {
  return MODEL_METALS.find((m) => m.id === id) ?? MODEL_METALS[1]!;
}

/** Größen des Metallstücks: Spalten × Reihen. */
export const PIECE_SIZES: readonly [number, number][] = [
  [4, 3],
  [5, 4],
  [6, 4],
];

export function pieceSize(n: number): [number, number] {
  const i = Math.max(1, Math.min(PIECE_SIZES.length, Math.round(Number(n) || 2)));
  return PIECE_SIZES[i - 1]!;
}

export interface ChargeBalance {
  cores: number;
  coreCharge: number;
  electrons: number;
  total: number;
}

/** Ladungsbilanz eines Stücks mit `atoms` Atomen: Rümpfe × Ladung = Elektronen. */
export function chargeBalance(m: ModelMetal, atoms: number): ChargeBalance {
  const cores = Math.max(0, Math.round(atoms));
  const coreCharge = cores * m.valence;
  const electrons = cores * m.valence;
  return { cores, coreCharge, electrons, total: coreCharge - electrons };
}

/**
 * Lage der Atomrümpfe in einer Schicht (normiert 0 … 1): in versetzten Reihen
 * wie in einer dichtesten Packung (jede zweite Reihe um eine halbe Teilung
 * verschoben).
 */
export function corePositions(cols: number, rows: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  const w = cols + 0.5;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const off = r % 2 === 1 ? 0.5 : 0;
      out.push({ x: (c + 0.5 + off) / w, y: (r + 0.5) / rows });
    }
  }
  return out;
}

/** Index der Rümpfe neben Rumpf `i` (Abstand ≤ eine Teilung). */
export function coreNeighbours(cols: number, rows: number, i: number): number[] {
  const pos = corePositions(cols, rows);
  const p = pos[i];
  if (!p) return [];
  const w = cols + 0.5;
  const out: number[] = [];
  pos.forEach((q, j) => {
    if (j === i) return;
    const dx = (q.x - p.x) * w;
    const dy = (q.y - p.y) * rows;
    if (Math.hypot(dx, dy * 0.866) <= 1.05) out.push(j);
  });
  return out;
}

/** Kleiner Hash für deterministische Zufallswerte je Teilchen. */
export function hash01(i: number, k: number): number {
  let h = (i * 374761393 + k * 668265263) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  h = h ^ (h >>> 16);
  return ((h >>> 0) % 100000) / 100000;
}

const frac = (x: number) => x - Math.floor(x);
/** Spiegeln in [0, 1] (Elektron prallt am Rand zurück). */
const reflect = (x: number) => {
  const f = frac(x / 2) * 2;
  return f <= 1 ? f : 2 - f;
};

/**
 * Lage von Elektron `i` zur Zeit `t` (normiert 0 … 1): ungeordnete Bewegung
 * (Überlagerung von Schwingungen mit zufälligen Phasen) plus Drift in
 * x-Richtung. Mit Drift läuft das Elektron am rechten Rand hinaus und links
 * wieder herein (geschlossener Stromkreis).
 */
export function electronAt(i: number, t: number, drift = 0, wander = 1): { x: number; y: number } {
  const x0 = hash01(i, 1);
  const y0 = hash01(i, 2);
  const w1 = 0.35 + hash01(i, 3) * 0.5;
  const w2 = 0.6 + hash01(i, 4) * 0.7;
  const p1 = hash01(i, 5) * 6.283;
  const p2 = hash01(i, 6) * 6.283;
  const a = 0.16 * wander;
  const dx = a * (Math.sin(w1 * t + p1) + 0.6 * Math.sin(w2 * 1.3 * t + p2));
  const dy = a * (Math.cos(w2 * t + p2) + 0.6 * Math.sin(w1 * 1.7 * t + p1));
  const x = drift !== 0 ? frac(x0 + dx + drift * t) : reflect(x0 + dx + 1);
  return { x, y: reflect(y0 + dy + 1) };
}

/* ------------------------------------------------------------------ */
/* Leitung                                                             */
/* ------------------------------------------------------------------ */

/** Metalle für den Draht (alle mit Temperaturkoeffizient). */
export const WIRE_METAL_IDS = ['Ag', 'Cu', 'Au', 'Al', 'W', 'Fe'] as const;

export const T_MIN = -100;
export const T_MAX = 500;

/** Bezug: Kupfer bei 20 °C. */
export const REFERENCE = { symbol: 'Cu', celsius: 20 } as const;

export interface WireState {
  symbol: string;
  celsius: number;
  /** spezifischer Widerstand in nΩ·m */
  rho: number;
  /** Leitfähigkeit in MS/m */
  sigma: number;
  /** Stromstärke im Vergleich zu Kupfer bei 20 °C (gleicher Draht, gleiche Spannung) */
  relCurrent: number;
  /** Schwingungsweite der Rümpfe relativ zu 20 °C (∝ √T in K) */
  vibration: number;
  /** Stöße je Sekunde in der Zeichnung (∝ ρ) */
  collisionRate: number;
}

export function wireMetal(id: string): MetalData {
  return metalData((WIRE_METAL_IDS as readonly string[]).includes(id) ? id : 'Cu')!;
}

export function wireState(id: string, celsius: number): WireState {
  const m = wireMetal(id);
  const c = Math.max(T_MIN, Math.min(T_MAX, celsius));
  const rho = resistivityAt(m.symbol, c);
  const sigma = electricalConductivity(m.symbol, c);
  const ref = resistivityAt(REFERENCE.symbol, REFERENCE.celsius);
  return {
    symbol: m.symbol,
    celsius: c,
    rho,
    sigma,
    relCurrent: ref / rho,
    vibration: Math.sqrt((c + 273.15) / 293.15),
    collisionRate: 2.2 * (rho / ref),
  };
}

/** Driftgeschwindigkeit in der Zeichnung (Breite je Sekunde), stark übertrieben. */
export function driftSpeed(state: WireState, on: boolean): number {
  return on ? 0.06 * Math.min(1.6, state.relCurrent) : 0;
}

/** Helligkeit der Lampe 0 … 1 (wächst mit dem Quadrat der Stromstärke, gedeckelt). */
export function lampBrightness(state: WireState, on: boolean): number {
  if (!on) return 0;
  return Math.max(0, Math.min(1, 0.92 * state.relCurrent * state.relCurrent));
}

/**
 * Ergänzende Fehlerfunktion (Abramowitz/Stegun 7.1.26, Fehler < 1,5·10⁻⁷).
 */
export function erfc(x: number): number {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * z);
  const y = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-z * z);
  return x >= 0 ? y : 2 - y;
}

/** Temperaturleitzahl von Kupfer in der Modellzeit (Drahtlänge 1 je Sekunde²); nur für die Darstellung. */
export const HEAT_D = 0.03;

/** Wärmeleitfähigkeit relativ zu Kupfer. */
export function relThermal(id: string): number {
  return wireMetal(id).thermalConductivity / metalData('Cu')!.thermalConductivity;
}

/**
 * Erwärmung längs des Drahts (0 = kalt, 1 = so heiß wie die Flamme) an der
 * Stelle `x` (0 … 1, Flamme bei 0) nach `seconds` Sekunden. Modellannahme:
 * halbunendlicher Stab, Lösung T ∝ erfc(x / (2√(D·t))); D wächst nur mit der
 * Wärmeleitfähigkeit (Wärmekapazität und Dichte vereinfacht gleich).
 */
export function heatAt(id: string, x: number, seconds: number): number {
  if (seconds <= 0) return x <= 0 ? 1 : 0;
  const d = HEAT_D * relThermal(id);
  return Math.max(0, Math.min(1, erfc(Math.max(0, x) / (2 * Math.sqrt(d * seconds)))));
}

/** Zeit, bis die Stelle `x` die Erwärmung `level` erreicht (Sekunden). */
export function heatTime(id: string, x: number, level = 0.5): number {
  // erfc(u) = level → u per Bisektion
  let lo = 0;
  let hi = 4;
  for (let k = 0; k < 60; k++) {
    const mid = (lo + hi) / 2;
    if (erfc(mid) > level) lo = mid;
    else hi = mid;
  }
  const u = (lo + hi) / 2;
  const d = HEAT_D * relThermal(id);
  return (x / (2 * u)) ** 2 / d;
}

/* ------------------------------------------------------------------ */
/* Verformung                                                          */
/* ------------------------------------------------------------------ */

export const SLAB_COLS = 8;
export const SLAB_ROWS = 5;
/** Die Gleitebene liegt zwischen Reihe SLIP_ROW − 1 und SLIP_ROW (von oben gezählt). */
export const SLIP_ROW = 2;
export const ALLOY_MAX = 20;

/** Ionen im Salz-Schnitt: +1 / −1 im Schachbrett. */
export function saltCharge(col: number, row: number): 1 | -1 {
  return (col + row) % 2 === 0 ? 1 : -1;
}

/**
 * Nach dem Verschieben der oberen Reihen um `shift` Teilungen: Wie viele
 * Paare gleichnamiger Ionen liegen über der Gleitebene direkt übereinander?
 */
export function likeChargesAfterShift(shift: number): number {
  const s = Math.round(shift);
  let n = 0;
  for (let c = 0; c < SLAB_COLS; c++) {
    const upper = c - s;
    if (upper < 0 || upper >= SLAB_COLS) continue;
    if (saltCharge(upper, SLIP_ROW - 1) === saltCharge(c, SLIP_ROW)) n += 1;
  }
  return n;
}

/** Plätze der Fremdatome in der Legierung (fester Zufall, Anteil in %). */
export function alloySites(percent: number): number[] {
  const total = SLAB_COLS * SLAB_ROWS;
  const n = Math.round((Math.max(0, Math.min(ALLOY_MAX, percent)) / 100) * total);
  const rnd = seededRandom(4949);
  const order = Array.from({ length: total }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  // Die ersten Plätze liegen bewusst an der Gleitebene, damit schon wenige
  // Fremdatome wirken (Modell: Fremdatome sammeln sich an Störstellen).
  const plane = order.filter((k) => Math.floor(k / SLAB_COLS) === SLIP_ROW - 1 || Math.floor(k / SLAB_COLS) === SLIP_ROW);
  const rest = order.filter((k) => !plane.includes(k));
  return [...plane.slice(0, Math.ceil(n / 2)), ...rest].slice(0, n).sort((a, b) => a - b);
}

/** Fremdatome direkt an der Gleitebene. */
export function blockersOnPlane(sites: readonly number[]): number {
  return sites.filter((k) => {
    const r = Math.floor(k / SLAB_COLS);
    return r === SLIP_ROW - 1 || r === SLIP_ROW;
  }).length;
}

/**
 * Weg, den die oberen Schichten bei gleichem Schlag gleiten (in Teilungen).
 * Modellannahme (qualitativ): jedes Fremdatom an der Gleitebene halbiert
 * ungefähr den Rest; ohne Fremdatome eine volle Teilung.
 */
export function slipDistance(blockers: number): number {
  return blockers <= 0 ? 1 : Math.max(0.15, 1 / (1 + blockers));
}

/* ------------------------------------------------------------------ */
/* Eigenschaften                                                       */
/* ------------------------------------------------------------------ */

export type Property = 'el' | 'wl' | 'mp' | 'rho';
export const PROPERTIES: readonly Property[] = ['el', 'wl', 'mp', 'rho'];

export const PROPERTY_LABEL: Record<Property, Localized> = {
  el: L('Elektrische Leitfähigkeit', 'Electrical conductivity'),
  wl: L('Wärmeleitfähigkeit', 'Thermal conductivity'),
  mp: L('Schmelztemperatur', 'Melting point'),
  rho: L('Dichte', 'Density'),
};

export const PROPERTY_UNIT: Record<Property, string> = { el: 'MS/m', wl: 'W/(m·K)', mp: '°C', rho: 'g/cm³' };

/** Grenze Leicht-/Schwermetall in g/cm³ (übliche Schulgrenze). */
export const HEAVY_LIMIT = 5;

export const CHART_BASIC = ['Ag', 'Cu', 'Au', 'Al', 'Na', 'W', 'Fe', 'Pb'] as const;
export const CHART_ADV = ['Ag', 'Cu', 'Au', 'Al', 'Ca', 'Mg', 'Na', 'W', 'Zn', 'K', 'Fe', 'Pb'] as const;

export interface ChartMetal {
  symbol: string;
  element: Element;
  data: MetalData;
  /** MS/m bei 20 °C */
  el: number;
  wl: number;
  mp: number;
  rho: number;
  /** Valenzelektronen (nur Hauptgruppenmetalle), sonst null */
  valence: number | null;
  heavy: boolean;
}

function buildChartMetal(symbol: string): ChartMetal {
  const element = elementBySymbol(symbol)!;
  const data = metalData(symbol)!;
  const props = elementProperties(element.z)!;
  const g = mainGroup(element);
  return {
    symbol,
    element,
    data,
    el: electricalConductivity(symbol),
    wl: data.thermalConductivity,
    mp: props.meltingPoint!,
    rho: props.density!,
    valence: g !== null && g <= 3 ? g : null,
    heavy: props.density! >= HEAVY_LIMIT,
  };
}

const CHART_CACHE = new Map<string, ChartMetal>();
export function chartMetal(symbol: string): ChartMetal {
  let m = CHART_CACHE.get(symbol);
  if (!m) {
    m = buildChartMetal(metalData(symbol) ? symbol : 'Cu');
    CHART_CACHE.set(symbol, m);
  }
  return m;
}

/** Metalle im Diagramm, absteigend nach der gewählten Eigenschaft. */
export function chartMetals(level: Level, property: Property): ChartMetal[] {
  const ids = level === 'adv' ? CHART_ADV : CHART_BASIC;
  return ids.map(chartMetal).sort((a, b) => b[property] - a[property]);
}

export function propertyValue(m: ChartMetal, p: Property): number {
  return m[p];
}

/** Wert mit sinnvoller Rundung und Einheit. */
export function propertyText(m: ChartMetal, p: Property, lang: Lang): string {
  const v = m[p];
  if (p === 'mp') return celsiusText(Math.round(v), lang);
  if (p === 'rho') return `${num(v, lang, v < 10 ? 2 : 1, true)} g/cm³`;
  if (p === 'el') return `${num(v, lang, 1, true)} MS/m`;
  return `${num(v, lang, 0)} W/(m·K)`;
}

/** Verwendung und kurze Begründung je Metall. */
export const METAL_FACTS: Record<string, Localized> = {
  Ag: L('Bester elektrischer Leiter; Kontakte, Schmuck, Spiegel.', 'Best electrical conductor; contacts, jewellery, mirrors.'),
  Cu: L('Fast so gut wie Silber, aber viel billiger: Kabel und Leitungen.', 'Almost as good as silver but much cheaper: cables and wires.'),
  Au: L('Leitet gut und rostet nicht: Steckkontakte, Schmuck.', 'Conducts well and does not corrode: connector contacts, jewellery.'),
  Al: L('Leicht und gut leitend: Überlandleitungen, Flugzeuge, Folie.', 'Light and a good conductor: overhead lines, aircraft, foil.'),
  Ca: L('Unedles Leichtmetall; reagiert mit Wasser, kommt nur in Verbindungen vor.', 'Base light metal; reacts with water, found only in compounds.'),
  Mg: L('Sehr leicht: Leichtbau (Felgen, Gehäuse), Wunderkerzen.', 'Very light: lightweight construction (wheels, housings), sparklers.'),
  Na: L('So weich, dass man es schneiden kann; schmilzt unter 100 °C. Nur ein Valenzelektron je Atom.', 'So soft it can be cut with a knife; melts below 100 °C. Only one valence electron per atom.'),
  W: L('Höchste Schmelztemperatur aller Metalle: Glühwendel, Schweißelektroden.', 'Highest melting point of all metals: lamp filaments, welding electrodes.'),
  Zn: L('Schützt Eisen vor Rost (Verzinken); in Messing.', 'Protects iron from rust (galvanising); in brass.'),
  K: L('Sehr weich und leicht, reagiert heftig mit Wasser; ein Valenzelektron, großer Rumpf.', 'Very soft and light, reacts violently with water; one valence electron, large core.'),
  Fe: L('Wichtigstes Gebrauchsmetall (Stahl); leitet deutlich schlechter als Kupfer.', 'Most important structural metal (steel); conducts much worse than copper.'),
  Pb: L('Schwer und weich: Akkus, Strahlenschutz.', 'Heavy and soft: batteries, radiation shielding.'),
};

/** Schmelztemperatur gegen Valenzelektronen (Periode 3 und 4) für den Trend. */
export const TREND_ROWS: readonly { period: number; symbols: readonly string[] }[] = [
  { period: 3, symbols: ['Na', 'Mg', 'Al'] },
  { period: 4, symbols: ['K', 'Ca'] },
];

/* ------------------------------------------------------------------ */
/* Übung                                                               */
/* ------------------------------------------------------------------ */

export type MistakeKind = 'right' | 'sign' | 'neutral' | 'count' | 'ionic' | 'source' | 'cores' | 'brittle' | 'density' | 'kind' | 'value' | 'hot' | 'trend' | 'alloy' | 'heat' | 'balance';

export interface QuizOption {
  label: Localized;
  kind: MistakeKind;
}

export interface QuizTask {
  n: number;
  level: Level;
  text: Localized;
  options: QuizOption[];
  solution: Localized;
}

interface Built {
  text: Localized;
  right: Localized;
  wrong: QuizOption[];
  solution: Localized;
}

const pick = <T>(rnd: () => number, xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)]!;
const same = (s: string): Localized => ({ de: s, en: s });
export const numText = (x: number, lang: Lang) => formatNumber(Math.round(x), lang, { decimals: 0 });

function distinct(right: Localized, wrong: QuizOption[], spare: QuizOption[]): QuizOption[] {
  const seen = new Set([right.de]);
  const out: QuizOption[] = [];
  for (const w of [...wrong, ...spare]) {
    if (out.length === 3) break;
    if (seen.has(w.label.de)) continue;
    seen.add(w.label.de);
    out.push(w);
  }
  return out;
}

const both = (f: (lang: Lang) => string): Localized => ({ de: f('de'), en: f('en') });

const TEMPLATES: { level: Level; build: (rnd: () => number) => Built }[] = [
  {
    // Ladung der Atomrümpfe
    level: 'basic',
    build: (rnd) => {
      const m = pick(rnd, MODEL_METALS);
      const s = m.id;
      return {
        text: L(`Welche Ladung haben die Atomrümpfe im Metall ${m.element.name.de} (${s})?`, `What charge do the atomic cores in ${m.element.name.en.toLowerCase()} metal (${s}) carry?`),
        right: same(ionText(s, m.valence)),
        wrong: distinct(
          same(ionText(s, m.valence)),
          [
            { label: same(ionText(s, -m.valence)), kind: 'sign' },
            { label: L(`${s} (ungeladen)`, `${s} (uncharged)`), kind: 'neutral' },
            { label: same(ionText(s, 8 - m.valence)), kind: 'count' },
          ],
          [
            { label: same(ionText(s, m.valence + 1)), kind: 'count' },
            { label: same(ionText(s, m.valence === 1 ? 2 : 1)), kind: 'count' },
          ],
        ),
        solution: L(
          `${m.element.name.de} steht in der ${m.valence}. Hauptgruppe: Jedes Atom gibt ${m.valence} Valenzelektron${m.valence > 1 ? 'en' : ''} ins Elektronengas ab, zurück bleibt der Rumpf ${ionText(s, m.valence)}.`,
          `${m.element.name.en} is in main group ${m.valence}: each atom releases ${m.valence} valence electron${m.valence > 1 ? 's' : ''} into the electron gas, leaving the core ${ionText(s, m.valence)}.`,
        ),
      };
    },
  },
  {
    // Zahl der Elektronen im Elektronengas
    level: 'basic',
    build: (rnd) => {
      const m = pick(
        rnd,
        MODEL_METALS.filter((x) => x.valence > 1),
      );
      const n = pick(rnd, [6, 8, 10, 12, 20]);
      const e = n * m.valence;
      const opt = (x: number): Localized => both((lang) => numText(x, lang));
      return {
        text: L(
          `Ein winziges Stück ${m.element.name.de} besteht aus ${n} Atomen. Wie viele Elektronen bilden das Elektronengas?`,
          `A tiny piece of ${m.element.name.en.toLowerCase()} consists of ${n} atoms. How many electrons form the electron gas?`,
        ),
        right: opt(e),
        wrong: distinct(
          opt(e),
          [
            { label: opt(n), kind: 'count' },
            { label: opt(m.valence), kind: 'count' },
            { label: opt(n * (8 - m.valence)), kind: 'count' },
          ],
          [
            { label: opt(e + n), kind: 'count' },
            { label: opt(n * m.element.z), kind: 'count' },
          ],
        ),
        solution: L(
          `Jedes ${m.element.name.de}-Atom gibt ${m.valence} Elektronen ab: ${n} · ${m.valence} = ${e}. Die ${n} Rümpfe tragen zusammen ${signed(e)}, das Stück ist neutral.`,
          `Each ${m.element.name.en.toLowerCase()} atom releases ${m.valence} electrons: ${n} · ${m.valence} = ${e}. The ${n} cores carry ${signed(e)} in total, the piece is neutral.`,
        ),
      };
    },
  },
  {
    // Warum leiten Metalle?
    level: 'basic',
    build: () => ({
      text: L('Warum leitet ein Kupferdraht den elektrischen Strom?', 'Why does a copper wire conduct electric current?'),
      right: L('Frei bewegliche Elektronen wandern bei Spannung gemeinsam zum Pluspol.', 'Freely moving electrons drift together towards the positive terminal when a voltage is applied.'),
      wrong: [
        { label: L('Kupfer-Ionen wandern wie in einer Salzlösung durch den Draht.', 'Copper ions move through the wire as in a salt solution.'), kind: 'ionic' },
        { label: L('Die Elektronen kommen erst aus der Batterie in den Draht.', 'The electrons only enter the wire from the battery.'), kind: 'source' },
        { label: L('Die Atomrümpfe rücken zum Minuspol vor.', 'The atomic cores move towards the negative terminal.'), kind: 'cores' },
      ],
      solution: L(
        'Im Metall sind die Valenzelektronen schon frei beweglich (Elektronengas). Ohne Spannung bewegen sie sich ungeordnet; mit Spannung driften alle zugleich in eine Richtung. Die Rümpfe bleiben an ihren Plätzen.',
        'In the metal the valence electrons are already free to move (electron gas). Without a voltage they move randomly; with a voltage they all drift in one direction at once. The cores stay in place.',
      ),
    }),
  },
  {
    // Verformbar oder spröde
    level: 'basic',
    build: () => ({
      text: L('Ein Eisenstück lässt sich schmieden, ein Kochsalzkristall zerspringt. Warum?', 'A piece of iron can be forged, a rock-salt crystal shatters. Why?'),
      right: L('Im Metall gleiten Schichten ab, das Elektronengas hält sie weiter zusammen.', 'In the metal, layers slide and the electron gas still holds them together.'),
      wrong: [
        { label: L('Eisenatome sind weicher als Ionen.', 'Iron atoms are softer than ions.'), kind: 'brittle' },
        { label: L('Im Eisen gibt es keine Anziehung zwischen den Teilchen.', 'In iron there is no attraction between the particles.'), kind: 'neutral' },
        { label: L('Im Salz gleiten die Schichten, im Metall nicht.', 'In the salt the layers slide, in the metal they do not.'), kind: 'brittle' },
      ],
      solution: L(
        'Verschiebt man im Salz eine Schicht um einen Ionenabstand, liegen gleich geladene Ionen übereinander und stoßen sich ab – der Kristall bricht. Im Metall sind alle Rümpfe gleich geladen und vom Elektronengas umgeben; nach dem Gleiten ist die Lage wie vorher.',
        'If a layer in the salt is shifted by one ion spacing, ions of the same charge lie on top of each other and repel – the crystal breaks. In the metal all cores carry the same charge and are surrounded by the electron gas; after sliding the situation is the same as before.',
      ),
    }),
  },
  {
    // Leicht- oder Schwermetall
    level: 'basic',
    build: (rnd) => {
      const m = chartMetal(pick(rnd, CHART_ADV));
      const light = L(`Leichtmetall (unter ${HEAVY_LIMIT} g/cm³)`, `light metal (below ${HEAVY_LIMIT} g/cm³)`);
      const heavy = L(`Schwermetall (ab ${HEAVY_LIMIT} g/cm³)`, `heavy metal (from ${HEAVY_LIMIT} g/cm³)`);
      const right = m.heavy ? heavy : light;
      return {
        text: both((lang) =>
          lang === 'de'
            ? `${m.element.name.de} hat die Dichte ${propertyText(m, 'rho', 'de')}. Wie ordnet man es ein?`
            : `${m.element.name.en} has a density of ${propertyText(m, 'rho', 'en')}. How is it classified?`,
        ),
        right,
        wrong: [
          { label: m.heavy ? light : heavy, kind: 'density' },
          { label: L('Halbmetall', 'semimetal'), kind: 'kind' },
          { label: L('Edelgas', 'noble gas'), kind: 'kind' },
        ],
        solution: both((lang) =>
          lang === 'de'
            ? `Die Grenze liegt bei ${HEAVY_LIMIT} g/cm³: ${m.element.name.de} (${propertyText(m, 'rho', 'de')}) ist ein ${m.heavy ? 'Schwermetall' : 'Leichtmetall'}.`
            : `The limit is ${HEAVY_LIMIT} g/cm³: ${m.element.name.en} (${propertyText(m, 'rho', 'en')}) is a ${m.heavy ? 'heavy' : 'light'} metal.`,
        ),
      };
    },
  },
  {
    // Bester Leiter
    level: 'basic',
    build: (rnd) => {
      const pool = [...CHART_BASIC].filter((s) => s !== 'Ag');
      const chosen: string[] = [];
      while (chosen.length < 4) {
        const s = pick(rnd, pool);
        if (!chosen.includes(s)) chosen.push(s);
      }
      const ms = chosen.map(chartMetal).sort((a, b) => b.el - a.el);
      const label = (m: ChartMetal): Localized => L(`${m.element.name.de} (${m.symbol})`, `${m.element.name.en} (${m.symbol})`);
      return {
        text: L(`Welches dieser Metalle leitet den elektrischen Strom am besten: ${chosen.join(', ')}?`, `Which of these metals conducts electric current best: ${chosen.join(', ')}?`),
        right: label(ms[0]!),
        wrong: ms.slice(1).map((m) => ({ label: label(m), kind: 'value' as const })),
        solution: both((lang) => `${lang === 'de' ? 'Leitfähigkeit bei 20 °C' : 'Conductivity at 20 °C'}: ${ms.map((m) => `${m.symbol} ${propertyText(m, 'el', lang)}`).join(' · ')}.`),
      };
    },
  },
  {
    // Widerstand bei höherer Temperatur
    level: 'adv',
    build: (rnd) => {
      const id = pick(rnd, ['Cu', 'Al', 'Fe', 'W'] as const);
      const m = wireMetal(id);
      const t = pick(rnd, [70, 120, 220, 320]);
      const rho = resistivityAt(id, t);
      const down = m.resistivity * (1 - m.alpha! * (t - 20));
      const nOhm = (x: number) => both((lang) => `${num(x, lang, 1, true)} nΩ·m`);
      const name = elementBySymbol(id)!.name;
      return {
        text: both((lang) =>
          lang === 'de'
            ? `Ein ${name.de}draht (ρ = ${num(m.resistivity, 'de', 1, true)} nΩ·m bei 20 °C, α = ${num(m.alpha!, 'de', 5)} 1/K) wird auf ${t} °C erwärmt. Welcher spezifische Widerstand ist zu erwarten?`
            : `${/^[AI]/.test(name.en) ? 'An' : 'A'} ${name.en.toLowerCase()} wire (ρ = ${num(m.resistivity, 'en', 1, true)} nΩ·m at 20 °C, α = ${num(m.alpha!, 'en', 5)} 1/K) is heated to ${t} °C. Which resistivity do you expect?`,
        ),
        right: nOhm(rho),
        wrong: distinct(
          nOhm(rho),
          [
            { label: nOhm(m.resistivity), kind: 'hot' },
            { label: nOhm(down), kind: 'hot' },
            { label: nOhm(m.resistivity * (1 + m.alpha! * t)), kind: 'value' },
          ],
          [{ label: nOhm(rho * 2), kind: 'value' }],
        ),
        solution: both((lang) => {
          const r = num(rho, lang, 1, true);
          return lang === 'de'
            ? `ρ = ρ₂₀ · (1 + α · ΔT) mit ΔT = ${t - 20} K: ρ ≈ ${r} nΩ·m. Heißer → Rümpfe schwingen stärker → mehr Stöße → größerer Widerstand.`
            : `ρ = ρ₂₀ · (1 + α · ΔT) with ΔT = ${t - 20} K: ρ ≈ ${r} nΩ·m. Hotter → cores vibrate more → more collisions → higher resistance.`;
        }),
      };
    },
  },
  {
    // Trend der Schmelztemperatur
    level: 'adv',
    build: (rnd) => {
      const [a, b] = pick(rnd, [
        ['Na', 'Mg'],
        ['Na', 'Al'],
        ['K', 'Ca'],
      ] as const);
      const lo = modelMetal(a);
      const hi = modelMetal(b);
      return {
        text: both((lang) =>
          lang === 'de'
            ? `Warum schmilzt ${hi.element.name.de} (${celsiusText(Math.round(hi.meltingPoint), 'de')}) viel höher als ${lo.element.name.de} (${celsiusText(Math.round(lo.meltingPoint), 'de')})?`
            : `Why does ${hi.element.name.en.toLowerCase()} (${celsiusText(Math.round(hi.meltingPoint), 'en')}) melt much higher than ${lo.element.name.en.toLowerCase()} (${celsiusText(Math.round(lo.meltingPoint), 'en')})?`,
        ),
        right: L(
          `Mehr Valenzelektronen je Atom (${hi.valence} statt ${lo.valence}) und kleinere, höher geladene Rümpfe: stärkere Anziehung.`,
          `More valence electrons per atom (${hi.valence} instead of ${lo.valence}) and smaller, more highly charged cores: stronger attraction.`,
        ),
        wrong: [
          { label: L(`${hi.element.name.de} hat größere Atome.`, `${hi.element.name.en} has larger atoms.`), kind: 'trend' },
          { label: L(`${hi.element.name.de} ist ein Schwermetall.`, `${hi.element.name.en} is a heavy metal.`), kind: 'density' },
          { label: L(`${lo.element.name.de} gibt mehr Elektronen ins Elektronengas.`, `${lo.element.name.en} releases more electrons into the electron gas.`), kind: 'count' },
        ],
        solution: L(
          `${hi.id}: ${hi.valence} Elektronen je Atom, Rumpf ${ionText(hi.id, hi.valence)} mit ${num(hi.coreRadius, 'de', 1)} pm; ${lo.id}: ${lo.valence}, Rumpf ${ionText(lo.id, lo.valence)} mit ${num(lo.coreRadius, 'de', 1)} pm. Höhere Ladung und kleinerer Abstand → stärkere Metallbindung.`,
          `${hi.id}: ${hi.valence} electrons per atom, core ${ionText(hi.id, hi.valence)} of ${num(hi.coreRadius, 'en', 1)} pm; ${lo.id}: ${lo.valence}, core ${ionText(lo.id, lo.valence)} of ${num(lo.coreRadius, 'en', 1)} pm. Higher charge and smaller distance → stronger metallic bond.`,
        ),
      };
    },
  },
  {
    // Legierung
    level: 'adv',
    build: () => ({
      text: L(
        'Messing (Kupfer mit Zink) ist härter als reines Kupfer. Wie erklärt das Teilchenmodell das?',
        'Brass (copper with zinc) is harder than pure copper. How does the particle model explain this?',
      ),
      right: L('Die anders großen Zinkatome stören die Schichten, sie gleiten schlechter.', 'The differently sized zinc atoms disturb the layers, so they slide less easily.'),
      wrong: [
        { label: L('Zink bindet die Elektronen fest, es gibt kein Elektronengas mehr.', 'Zinc binds the electrons tightly, there is no electron gas any more.'), kind: 'alloy' },
        { label: L('Messing ist ein Salz aus Kupfer- und Zink-Ionen.', 'Brass is a salt made of copper and zinc ions.'), kind: 'ionic' },
        { label: L('Zinkatome sind härter als Kupferatome.', 'Zinc atoms are harder than copper atoms.'), kind: 'brittle' },
      ],
      solution: L(
        'In einer Legierung sitzen Fremdatome anderer Größe im Gitter. An ihnen „verhaken“ sich die Schichten, das Gleiten wird behindert – das Metall wird härter, bleibt aber leitfähig.',
        'In an alloy, foreign atoms of a different size sit in the lattice. The layers “snag” on them, sliding is hindered – the metal becomes harder but stays conductive.',
      ),
    }),
  },
  {
    // Wärmeleitung
    level: 'adv',
    build: (rnd) => {
      const [a, b] = pick(rnd, [
        ['Ag', 'Fe'],
        ['Cu', 'Pb'],
        ['Al', 'Fe'],
      ] as const);
      const hi = chartMetal(a);
      const lo = chartMetal(b);
      return {
        text: both((lang) =>
          lang === 'de'
            ? `${hi.element.name.de} leitet Wärme besser (${propertyText(hi, 'wl', 'de')}) als ${lo.element.name.de} (${propertyText(lo, 'wl', 'de')}). Was erklärt das?`
            : `${hi.element.name.en} conducts heat better (${propertyText(hi, 'wl', 'en')}) than ${lo.element.name.en.toLowerCase()} (${propertyText(lo, 'wl', 'en')}). What explains this?`,
        ),
        right: L(
          `${hi.element.name.de} leitet auch den Strom besser – in Metallen tragen vor allem die freien Elektronen die Wärme weiter.`,
          `${hi.element.name.en} also conducts electricity better – in metals it is mainly the free electrons that carry heat.`,
        ),
        wrong: [
          { label: L(`${hi.element.name.de} hat die höhere Schmelztemperatur.`, `${hi.element.name.en} has the higher melting point.`), kind: 'heat' },
          { label: L(`${hi.element.name.de} hat die größere Dichte.`, `${hi.element.name.en} has the higher density.`), kind: 'density' },
          { label: L('Wärme wird in Metallen nur durch wandernde Rümpfe übertragen.', 'In metals heat is only carried by migrating cores.'), kind: 'cores' },
        ],
        solution: both(
          (lang) =>
            `${lang === 'de' ? 'Elektrische Leitfähigkeit' : 'Electrical conductivity'}: ${hi.symbol} ${propertyText(hi, 'el', lang)}, ${lo.symbol} ${propertyText(lo, 'el', lang)}. ${lang === 'de' ? 'Gute Stromleiter sind auch gute Wärmeleiter (Regel von Wiedemann und Franz).' : 'Good electrical conductors are also good heat conductors (Wiedemann–Franz rule).'}`,
        ),
      };
    },
  },
  {
    // Ladungsbilanz Aluminium
    level: 'adv',
    build: (rnd) => {
      const n = pick(rnd, [4, 5, 8, 10]);
      const q = 3 * n;
      return {
        text: L(
          `Ein Aluminiumstück aus ${n} Atomen: Welche Ladung tragen alle Rümpfe zusammen, welche das Elektronengas, und wie ist das Stück insgesamt geladen?`,
          `A piece of aluminium with ${n} atoms: what charge do all cores carry together, what charge does the electron gas carry, and what is the total charge?`,
        ),
        right: L(`${signed(q)} und ${signed(-q)}, insgesamt neutral`, `${signed(q)} and ${signed(-q)}, neutral in total`),
        wrong: distinct(
          L(`${signed(q)} und ${signed(-q)}, insgesamt neutral`, `${signed(q)} and ${signed(-q)}, neutral in total`),
          [
            { label: L(`${signed(n)} und ${signed(-n)}, insgesamt neutral`, `${signed(n)} and ${signed(-n)}, neutral in total`), kind: 'count' },
            { label: L(`${signed(q)} und ${signed(-n)}, insgesamt positiv`, `${signed(q)} and ${signed(-n)}, positive in total`), kind: 'balance' },
            { label: L(`${signed(-q)} und ${signed(q)}, insgesamt neutral`, `${signed(-q)} and ${signed(q)}, neutral in total`), kind: 'sign' },
          ],
          [],
        ),
        solution: L(
          `Al gibt je Atom 3 Elektronen ab: ${n} Rümpfe Al³⁺ tragen ${signed(q)}, das Elektronengas ${q} Elektronen, also ${signed(-q)}. Summe 0.`,
          `Al releases 3 electrons per atom: ${n} cores Al³⁺ carry ${signed(q)}, the electron gas holds ${q} electrons, i.e. ${signed(-q)}. Sum 0.`,
        ),
      };
    },
  },
];

/** Feste Aufgabe je Nummer; „Einstieg“ nur Grundaufgaben, „Vertieft“ alle im Wechsel. */
export function quizTask(n: number, level: Level): QuizTask {
  const pool = TEMPLATES.filter((t) => level === 'adv' || t.level === 'basic');
  const k = Math.max(1, Math.floor(n));
  const rnd = seededRandom(4949 + k * 7919 + (level === 'adv' ? 31 : 0));
  const tpl = pool[(k - 1) % pool.length]!;
  const b = tpl.build(rnd);
  const options: QuizOption[] = [{ label: b.right, kind: 'right' }, ...b.wrong];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [options[i], options[j]] = [options[j]!, options[i]!];
  }
  return { n: k, level: tpl.level, text: b.text, options, solution: b.solution };
}

export const QUIZ_TEMPLATE_COUNT = { basic: TEMPLATES.filter((t) => t.level === 'basic').length, all: TEMPLATES.length };

export const MISTAKE_TEXT: Record<MistakeKind, Localized> = {
  right: L('Richtig!', 'Correct!'),
  sign: L('Vorzeichen prüfen: Metallatome geben Elektronen ab, die Rümpfe sind positiv.', 'Check the sign: metal atoms give away electrons, the cores are positive.'),
  neutral: L('Die Atomrümpfe sind geladen; die Anziehung zum Elektronengas hält das Metall zusammen.', 'The cores are charged; the attraction to the electron gas holds the metal together.'),
  count: L('Zahl der Valenzelektronen = Hauptgruppe; Elektronen = Atome × Valenzelektronen.', 'Number of valence electrons = main group; electrons = atoms × valence electrons.'),
  ionic: L('Im Metall wandern keine Ionen – nur die Elektronen sind frei beweglich.', 'No ions move in a metal – only the electrons are free to move.'),
  source: L(
    'Die beweglichen Elektronen sind schon im Metall; die Spannung setzt sie nur in eine Richtung in Bewegung.',
    'The mobile electrons are already in the metal; the voltage only sets them moving in one direction.',
  ),
  cores: L('Die Atomrümpfe bleiben an ihren Gitterplätzen; sie schwingen nur.', 'The cores stay at their lattice sites; they only vibrate.'),
  brittle: L(
    'Es kommt auf die Teilchen an: Gleiche Ladungen übereinander stoßen sich ab, das Elektronengas verhindert das.',
    'It depends on the particles: like charges on top of each other repel, the electron gas prevents that.',
  ),
  density: L(`Leicht- und Schwermetalle trennt man an der Dichte ${HEAVY_LIMIT} g/cm³.`, `Light and heavy metals are separated at a density of ${HEAVY_LIMIT} g/cm³.`),
  kind: L('Das ist kein Metall – Metalle leiten, glänzen und lassen sich verformen.', 'That is not a metal – metals conduct, shine and can be deformed.'),
  value: L('Werte vergleichen: höhere Leitfähigkeit = kleinerer spezifischer Widerstand.', 'Compare the values: higher conductivity = smaller resistivity.'),
  hot: L('Heißer heißt: Rümpfe schwingen stärker, die Elektronen stoßen öfter – der Widerstand steigt.', 'Hotter means: cores vibrate more, electrons collide more often – the resistance rises.'),
  trend: L('Die Rümpfe werden nach rechts in der Periode kleiner und höher geladen.', 'Across a period the cores become smaller and more highly charged.'),
  alloy: L('Auch eine Legierung hat ein Elektronengas – sie leitet weiterhin.', 'An alloy also has an electron gas – it still conducts.'),
  heat: L('Die Schmelztemperatur sagt nichts darüber, wie schnell Wärme weitergeleitet wird.', 'The melting point says nothing about how fast heat is conducted.'),
  balance: L('Elektronen und Rumpfladungen gleichen sich genau aus – ein Metallstück ist neutral.', 'Electrons and core charges balance exactly – a piece of metal is neutral.'),
};

/** Packung als Text: kfz/hdp „dichteste Packung, 12 Nachbarn“, krz „8 Nachbarn“. */
export function latticeText(m: MetalData, lang: Lang): string {
  const cn = coordinationNumber(m.lattice);
  const name =
    m.lattice === 'kfz'
      ? L('kubisch dichteste Packung', 'cubic close packing')
      : m.lattice === 'hdp'
        ? L('hexagonal dichteste Packung', 'hexagonal close packing')
        : m.lattice === 'krz'
          ? L('kubisch-raumzentriert', 'body-centred cubic')
          : L('andere Packung', 'other packing');
  return cn === null ? name[lang] : `${name[lang]}, ${cn} ${lang === 'de' ? 'Nachbarn' : 'neighbours'}`;
}
