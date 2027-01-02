/**
 * Rechenlogik der Säure-Base-Titration.
 *
 * Exakt gerechnet wird mit dem Chemie-Kern (`titrationPH`: Ladungsbilanz ohne
 * Näherungen, 25 °C). Hier stehen die Proben, der Aufbau der Titration, die
 * Auswertung (Äquivalenzpunkte, Halbäquivalenzpunkt, Indikatorumschlag),
 * die Schulnäherungen mit ihren Grenzen, die Teilchen-Lupe und die Übungsaufgaben.
 */
import {
  acidById,
  bufferCapacity,
  component,
  mixtureAt,
  indicatorBaseFraction,
  INDICATORS,
  speciesFractions,
  titrationPH,
  type AcidData,
  type Indicator,
  type TitrationSetup,
} from '../../../sim-core/chem';

type Loc = { de: string; en: string };

export type SampleId = 'hcl' | 'acetic' | 'formic' | 'nh3' | 'naoh' | 'h3po4' | 'oxalic' | 'na2co3';

export interface Sample {
  id: SampleId;
  name: Loc;
  /** Formel für die Anzeige (Unicode). */
  formula: string;
  /** 'acid': mit Natronlauge titriert, 'base': mit Salzsäure. */
  kind: 'acid' | 'base';
  /** Säure-Base-System aus der Kerntabelle (fehlt bei HCl und NaOH). */
  acid?: AcidData;
  /** Äquivalenzpunkte, die man in der Kurve sieht, als Vielfache von n(Probe)/c(Maßlösung). */
  visibleEq: number[];
  /** Alle Stufen (auch unsichtbare), als Vielfache. */
  allEq: number[];
  /** Säure stark (vollständig protolysiert)? */
  strong: boolean;
  /** Reaktionsgleichung(en) der Neutralisation, Unicode für die Anzeige. */
  equations: string[];
  /** Dieselben Gleichungen in Eingabeschreibweise (für den Test auf Ausgleich). */
  equationsAscii: string[];
}

function acid(id: string): AcidData {
  const a = acidById(id);
  if (!a) throw new Error(`Säure ${id} fehlt in der Kerntabelle`);
  return a;
}

export const SAMPLES: Record<SampleId, Sample> = {
  hcl: {
    id: 'hcl',
    name: { de: 'Salzsäure', en: 'hydrochloric acid' },
    formula: 'HCl',
    kind: 'acid',
    visibleEq: [1],
    allEq: [1],
    strong: true,
    equations: ['H₃O⁺ + OH⁻ → 2 H₂O'],
    equationsAscii: ['H3O+ + OH- -> 2 H2O'],
  },
  acetic: {
    id: 'acetic',
    name: { de: 'Essigsäure', en: 'acetic acid' },
    formula: 'CH₃COOH',
    kind: 'acid',
    acid: acid('acetic'),
    visibleEq: [1],
    allEq: [1],
    strong: false,
    equations: ['CH₃COOH + OH⁻ → CH₃COO⁻ + H₂O'],
    equationsAscii: ['CH3COOH + OH- -> CH3COO- + H2O'],
  },
  formic: {
    id: 'formic',
    name: { de: 'Ameisensäure', en: 'formic acid' },
    formula: 'HCOOH',
    kind: 'acid',
    acid: acid('formic'),
    visibleEq: [1],
    allEq: [1],
    strong: false,
    equations: ['HCOOH + OH⁻ → HCOO⁻ + H₂O'],
    equationsAscii: ['HCOOH + OH- -> HCOO- + H2O'],
  },
  nh3: {
    id: 'nh3',
    name: { de: 'Ammoniak-Lösung', en: 'ammonia solution' },
    formula: 'NH₃',
    kind: 'base',
    acid: acid('nh4'),
    visibleEq: [1],
    allEq: [1],
    strong: false,
    equations: ['NH₃ + H₃O⁺ → NH₄⁺ + H₂O'],
    equationsAscii: ['NH3 + H3O+ -> NH4+ + H2O'],
  },
  naoh: {
    id: 'naoh',
    name: { de: 'Natronlauge', en: 'sodium hydroxide solution' },
    formula: 'NaOH',
    kind: 'base',
    visibleEq: [1],
    allEq: [1],
    strong: true,
    equations: ['OH⁻ + H₃O⁺ → 2 H₂O'],
    equationsAscii: ['OH- + H3O+ -> 2 H2O'],
  },
  h3po4: {
    id: 'h3po4',
    name: { de: 'Phosphorsäure', en: 'phosphoric acid' },
    formula: 'H₃PO₄',
    kind: 'acid',
    acid: acid('h3po4'),
    // 3. Stufe (pKs 12,32) zu schwach: kein Sprung
    visibleEq: [1, 2],
    allEq: [1, 2, 3],
    strong: false,
    equations: ['H₃PO₄ + OH⁻ → H₂PO₄⁻ + H₂O', 'H₂PO₄⁻ + OH⁻ → HPO₄²⁻ + H₂O'],
    equationsAscii: ['H3PO4 + OH- -> H2PO4- + H2O', 'H2PO4- + OH- -> HPO4^2- + H2O'],
  },
  oxalic: {
    id: 'oxalic',
    name: { de: 'Oxalsäure', en: 'oxalic acid' },
    formula: 'H₂C₂O₄',
    kind: 'acid',
    acid: acid('oxalic'),
    // pKs 1,25 und 3,81 liegen zu nah beieinander: nur ein Sprung nach beiden Protonen
    visibleEq: [2],
    allEq: [1, 2],
    strong: false,
    equations: ['H₂C₂O₄ + 2 OH⁻ → C₂O₄²⁻ + 2 H₂O'],
    equationsAscii: ['H2C2O4 + 2 OH- -> C2O4^2- + 2 H2O'],
  },
  na2co3: {
    id: 'na2co3',
    name: { de: 'Natriumcarbonat-Lösung (Soda)', en: 'sodium carbonate solution (soda)' },
    formula: 'Na₂CO₃',
    kind: 'base',
    acid: acid('h2co3'),
    visibleEq: [1, 2],
    allEq: [1, 2],
    strong: false,
    equations: ['CO₃²⁻ + H₃O⁺ → HCO₃⁻ + H₂O', 'HCO₃⁻ + H₃O⁺ → H₂CO₃ + H₂O'],
    equationsAscii: ['CO3^2- + H3O+ -> HCO3- + H2O', 'HCO3- + H3O+ -> H2CO3 + H2O'],
  },
};

export const SAMPLE_IDS = Object.keys(SAMPLES) as SampleId[];
export const POLY_IDS: SampleId[] = ['h3po4', 'oxalic', 'na2co3'];

/** Name der Maßlösung. */
export function titrantName(s: Sample): Loc {
  return s.kind === 'acid' ? { de: 'Natronlauge', en: 'sodium hydroxide solution' } : { de: 'Salzsäure', en: 'hydrochloric acid' };
}
export function titrantFormula(s: Sample): string {
  return s.kind === 'acid' ? 'NaOH' : 'HCl';
}

/** Einstellungen einer Titration (Volumina in mL, Konzentrationen in mol/L). */
export interface TitrationParams {
  sample: SampleId;
  /** Konzentration der Probe vor dem Verdünnen. */
  cs: number;
  /** Volumen der Probe (Pipette). */
  vs: number;
  /** Konzentration der Maßlösung. */
  ct: number;
  /** Zusätzlich in den Kolben gegebenes Wasser. */
  water?: number;
}

/** Aufbau für den Kern: Probe (nach Verdünnung) und Maßlösung. */
export function buildSetup(p: TitrationParams): TitrationSetup {
  const s = SAMPLES[p.sample];
  const water = p.water ?? 0;
  const volumeML = p.vs + water;
  const c = (p.cs * p.vs) / volumeML;
  const titrant = { spectatorCharge: s.kind === 'acid' ? p.ct : -p.ct };
  switch (p.sample) {
    case 'hcl':
      return { sample: { components: [], spectatorCharge: -c, volumeML }, titrant };
    case 'naoh':
      return { sample: { components: [], spectatorCharge: c, volumeML }, titrant };
    case 'nh3':
      // NH₃-Lösung = System NH₄⁺/NH₃ ohne Gegenion: die Ladungsbilanz liefert den basischen pH
      return { sample: { components: [component(s.acid!, c)], volumeML }, titrant };
    case 'na2co3':
      // Na₂CO₃: System H₂CO₃/HCO₃⁻/CO₃²⁻ mit 2 Na⁺ je Formeleinheit
      return { sample: { components: [component(s.acid!, c)], spectatorCharge: 2 * c, volumeML }, titrant };
    default:
      return { sample: { components: [component(s.acid!, c)], volumeML }, titrant };
  }
}

/** Stoffmenge der Probe in mmol. */
export function sampleMmol(p: TitrationParams): number {
  return p.cs * p.vs;
}

/** Äquivalenzvolumina (mL) der sichtbaren Sprünge. */
export function eqVolumes(p: TitrationParams): number[] {
  return SAMPLES[p.sample].visibleEq.map((k) => (k * sampleMmol(p)) / p.ct);
}

/** Alle Äquivalenzvolumina (auch ohne Sprung, z. B. 3. Stufe Phosphorsäure). */
export function allEqVolumes(p: TitrationParams): number[] {
  return SAMPLES[p.sample].allEq.map((k) => (k * sampleMmol(p)) / p.ct);
}

/** Letztes sichtbares Äquivalenzvolumen. */
export function mainEq(p: TitrationParams): number {
  const v = eqVolumes(p);
  return v[v.length - 1]!;
}

/** pH nach Zugabe von v mL Maßlösung (exakt). */
export function phAt(p: TitrationParams, v: number): number {
  return titrationPH(buildSetup(p), Math.max(0, v));
}

/** Kurve von 0 bis maxV mit n Schritten. */
export function curve(p: TitrationParams, maxV: number, n = 300): [number, number][] {
  const setup = buildSetup(p);
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const v = (maxV * i) / n;
    pts.push([v, titrationPH(setup, v)]);
  }
  return pts;
}

/** Sinnvoller Bereich der Volumenachse: bis etwa 1,6-faches letztes Äquivalenzvolumen, höchstens 50 mL (Bürette). */
export function axisMax(p: TitrationParams): number {
  const v = mainEq(p) * 1.6;
  const steps = [5, 10, 15, 20, 25, 30, 40, 50];
  return steps.find((s) => s >= v) ?? 50;
}

/** Steigung dpH/dV (pH je mL) bei v, zentrale Differenz. */
export function slopeAt(p: TitrationParams, v: number, h = 0.02): number {
  const setup = buildSetup(p);
  const a = Math.max(0, v - h);
  const b = v + h;
  return (titrationPH(setup, b) - titrationPH(setup, a)) / (b - a);
}

/**
 * Volumen, bei dem der pH einen Zielwert erreicht (Bisektion; die Kurve ist
 * monoton). `null`, wenn der Wert im Bereich 0 … maxV nicht erreicht wird.
 */
export function volumeAtPH(p: TitrationParams, target: number, maxV: number): number | null {
  const setup = buildSetup(p);
  const rising = SAMPLES[p.sample].kind === 'acid';
  const f = (v: number) => (titrationPH(setup, v) - target) * (rising ? 1 : -1);
  if (f(0) >= 0) return 0;
  if (f(maxV) < 0) return null;
  let lo = 0;
  let hi = maxV;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) < 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Halbäquivalenzpunkt (erste Stufe) und pH dort; bei starken Proben `null`. */
export function halfEq(p: TitrationParams): { v: number; pH: number } | null {
  const s = SAMPLES[p.sample];
  if (s.strong) return null;
  const v = (0.5 * sampleMmol(p)) / p.ct;
  return { v, pH: phAt(p, v) };
}

/** pKs, der am Halbäquivalenzpunkt abgelesen wird (bei Basen der pKs der korrespondierenden Säure). */
export function halfEqPKa(s: Sample): number | null {
  if (!s.acid) return null;
  // Carbonat mit Salzsäure: erste Stufe ist HCO₃⁻/CO₃²⁻ (pKs2)
  if (s.id === 'na2co3') return s.acid.pKa[1]!;
  return s.acid.pKa[0]!;
}

/** Messwert mit Streuung (σ = 0,03 pH), reproduzierbar je Volumen. */
export function measuredPH(p: TitrationParams, v: number, scatter: boolean): number {
  const exact = phAt(p, v);
  if (!scatter) return exact;
  return exact + 0.03 * gauss(Math.round(v * 1000) * 7919 + p.sample.length * 31 + Math.round(p.cs * 1000));
}

/** Normalverteilte Zahl aus einem ganzzahligen Startwert (Box-Muller). */
function gauss(seed: number): number {
  const r = rng(seed);
  const u = Math.max(1e-9, r());
  const w = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w);
}

/* ------------------------------------------------------------------ */
/* Tangentenverfahren                                                  */
/* ------------------------------------------------------------------ */

export interface TangentResult {
  /** gemeinsame Steigung der drei Parallelen (pH je mL) */
  m: number;
  /** Berührpunkt vor dem Sprung */
  a: [number, number];
  /** Berührpunkt nach dem Sprung */
  b: [number, number];
  /** Achsenabschnitte der Tangenten und der Mittelparallelen */
  ba: number;
  bb: number;
  bm: number;
  /** Schnitt der Mittelparallelen mit der Kurve: abgelesener Äquivalenzpunkt */
  v: number;
  pH: number;
}

/**
 * Tangentenverfahren am letzten sichtbaren Äquivalenzpunkt: Tangente vor dem
 * Sprung (bei `before` · V(ÄP)), dazu parallele Tangente nach dem Sprung,
 * Mittelparallele; ihr Schnittpunkt mit der Kurve ist der Äquivalenzpunkt.
 */
export function tangentMethod(p: TitrationParams, before = 0.85, maxV = axisMax(p)): TangentResult | null {
  const eqs = eqVolumes(p);
  const veq = eqs[eqs.length - 1]!;
  const prev = eqs.length > 1 ? eqs[eqs.length - 2]! : 0;
  const va = prev + (veq - prev) * before;
  const m = slopeAt(p, va);
  // Stelle nach dem Sprung mit gleicher Steigung: |Steigung| fällt dort monoton
  const f = (v: number) => Math.abs(slopeAt(p, v)) - Math.abs(m);
  let lo = veq;
  let hi = maxV;
  if (f(hi) > 0) return null;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) > 0) lo = mid;
    else hi = mid;
  }
  const vb = (lo + hi) / 2;
  const pa = phAt(p, va);
  const pb = phAt(p, vb);
  const ba = pa - m * va;
  const bb = pb - m * vb;
  const bm = (ba + bb) / 2;
  // Schnitt Mittelparallele/Kurve zwischen den Berührpunkten
  const sign = SAMPLES[p.sample].kind === 'acid' ? 1 : -1;
  const g = (v: number) => sign * (phAt(p, v) - (m * v + bm));
  let l = va;
  let h = vb;
  for (let i = 0; i < 60; i++) {
    const mid = (l + h) / 2;
    if (g(mid) < 0) l = mid;
    else h = mid;
  }
  const v = (l + h) / 2;
  return { m, a: [va, pa], b: [vb, pb], ba, bb, bm, v, pH: phAt(p, v) };
}

/* ------------------------------------------------------------------ */
/* Indikatoren                                                         */
/* ------------------------------------------------------------------ */

export const INDICATOR_IDS = INDICATORS.map((i) => i.id);

export function indicatorById(id: string): Indicator | null {
  return INDICATORS.find((i) => i.id === id) ?? null;
}

export interface IndicatorResult {
  /** Volumen, bei dem die Farbe umschlägt (pH = pKs des Indikators). */
  vChange: number | null;
  /** Nächster sichtbarer Äquivalenzpunkt. */
  vEq: number;
  /** Titrationsfehler in Prozent ((V_Umschlag − V_ÄP)/V_ÄP). */
  errorPct: number | null;
  /** Liegt der Umschlagbereich vollständig im Sprung (Steigung im Bereich groß)? */
  suitable: boolean;
}

/** Umschlag eines Indikators bei der Titration und Titrationsfehler. */
export function indicatorResult(p: TitrationParams, ind: Indicator, maxV = 50): IndicatorResult {
  const vChange = volumeAtPH(p, ind.pKa, maxV);
  const eqs = eqVolumes(p);
  let vEq = eqs[eqs.length - 1]!;
  if (vChange !== null) {
    vEq = eqs.reduce((best, v) => (Math.abs(v - vChange) < Math.abs(best - vChange) ? v : best), vEq);
  }
  const errorPct = vChange === null ? null : ((vChange - vEq) / vEq) * 100;
  return { vChange, vEq, errorPct, suitable: errorPct !== null && Math.abs(errorPct) <= 1 };
}

/** Indikatoren, die bei dieser Titration höchstens 1 % Fehler haben (am letzten sichtbaren Äquivalenzpunkt). */
export function suitableIndicators(p: TitrationParams): Indicator[] {
  const veq = mainEq(p);
  return INDICATORS.filter((ind) => {
    const r = indicatorResult(p, ind, Math.max(50, veq * 2));
    return r.suitable && Math.abs(r.vEq - veq) < 1e-9;
  });
}

/** Anteil der basischen Indikatorform bei v mL. */
export function indicatorFractionAt(p: TitrationParams, ind: Indicator, v: number): number {
  return indicatorBaseFraction(ind, phAt(p, v));
}

/* ------------------------------------------------------------------ */
/* Schulnäherungen                                                     */
/* ------------------------------------------------------------------ */

export interface Approx {
  /** Wo die Näherung gilt. */
  key: 'start' | 'half' | 'eq' | 'excess';
  v: number;
  /** Näherungswert. */
  pH: number;
  /** Exakter Wert (Kern). */
  exact: number;
  /** Formel mit eingesetzten Zahlen. */
  formula: Loc;
}

const lg = Math.log10;

/** Schulnäherungen (pK_W = 14) für einprotonige Proben an vier Stellen der Kurve. */
export function approximations(p: TitrationParams): Approx[] {
  const s = SAMPLES[p.sample];
  if (s.allEq.length > 1) return [];
  const water = p.water ?? 0;
  const v0 = p.vs + water;
  const c0 = (p.cs * p.vs) / v0;
  const veq = mainEq(p);
  const n = sampleMmol(p);
  const out: Approx[] = [];
  const acidic = s.kind === 'acid';
  // Start
  if (s.strong) {
    const pH = acidic ? -lg(c0) : 14 + lg(c0);
    out.push({
      key: 'start',
      v: 0,
      pH,
      exact: phAt(p, 0),
      formula: acidic
        ? { de: `pH = −lg c = −lg ${de(c0, 4)} = ${de(pH)}`, en: `pH = −lg c = −lg ${en(c0, 4)} = ${en(pH)}` }
        : { de: `pH = 14 + lg c = 14 + lg ${de(c0, 4)} = ${de(pH)}`, en: `pH = 14 + lg c = 14 + lg ${en(c0, 4)} = ${en(pH)}` },
    });
  } else {
    const pKa = s.acid!.pKa[0]!;
    if (acidic) {
      const pH = 0.5 * (pKa - lg(c0));
      out.push({ key: 'start', v: 0, pH, exact: phAt(p, 0), formula: { de: `pH = ½ (pKs − lg c) = ½ (${de(pKa)} − lg ${de(c0, 4)}) = ${de(pH)}`, en: `pH = ½ (pKa − lg c) = ½ (${en(pKa)} − lg ${en(c0, 4)}) = ${en(pH)}` } });
    } else {
      const pKb = 14 - pKa;
      const pOH = 0.5 * (pKb - lg(c0));
      out.push({ key: 'start', v: 0, pH: 14 - pOH, exact: phAt(p, 0), formula: { de: `pOH = ½ (pKb − lg c) = ½ (${de(pKb)} − lg ${de(c0, 4)}) = ${de(pOH)} → pH = ${de(14 - pOH)}`, en: `pOH = ½ (pKb − lg c) = ½ (${en(pKb)} − lg ${en(c0, 4)}) = ${en(pOH)} → pH = ${en(14 - pOH)}` } });
    }
    // Halbäquivalenzpunkt
    out.push({ key: 'half', v: veq / 2, pH: pKa, exact: phAt(p, veq / 2), formula: { de: `pH = pKs = ${de(pKa)} (Henderson-Hasselbalch, c(HA) = c(A⁻))`, en: `pH = pKa = ${en(pKa)} (Henderson-Hasselbalch, c(HA) = c(A⁻))` } });
  }
  // Äquivalenzpunkt
  const cSalt = n / (v0 + veq);
  if (s.strong) {
    out.push({ key: 'eq', v: veq, pH: 7, exact: phAt(p, veq), formula: { de: 'pH = 7 (nur Wasser und Zuschauer-Ionen)', en: 'pH = 7 (only water and spectator ions)' } });
  } else {
    const pKa = s.acid!.pKa[0]!;
    if (acidic) {
      const pKb = 14 - pKa;
      const pOH = 0.5 * (pKb - lg(cSalt));
      out.push({ key: 'eq', v: veq, pH: 14 - pOH, exact: phAt(p, veq), formula: { de: `pOH = ½ (pKb − lg c(A⁻)) = ½ (${de(pKb)} − lg ${de(cSalt, 4)}) = ${de(pOH)} → pH = ${de(14 - pOH)}`, en: `pOH = ½ (pKb − lg c(A⁻)) = ½ (${en(pKb)} − lg ${en(cSalt, 4)}) = ${en(pOH)} → pH = ${en(14 - pOH)}` } });
    } else {
      const pH = 0.5 * (pKa - lg(cSalt));
      out.push({ key: 'eq', v: veq, pH, exact: phAt(p, veq), formula: { de: `pH = ½ (pKs − lg c(NH₄⁺)) = ½ (${de(pKa)} − lg ${de(cSalt, 4)}) = ${de(pH)}`, en: `pH = ½ (pKa − lg c(NH₄⁺)) = ½ (${en(pKa)} − lg ${en(cSalt, 4)}) = ${en(pH)}` } });
    }
  }
  // Überschuss: 1,5-faches Äquivalenzvolumen
  const vx = veq * 1.5;
  const cEx = (p.ct * (vx - veq)) / (v0 + vx);
  const pHx = acidic ? 14 + lg(cEx) : -lg(cEx);
  out.push({
    key: 'excess',
    v: vx,
    pH: pHx,
    exact: phAt(p, vx),
    formula: acidic
      ? { de: `c(OH⁻) = ${de(cEx, 4)} mol/L → pH = 14 + lg c(OH⁻) = ${de(pHx)}`, en: `c(OH⁻) = ${en(cEx, 4)} mol/L → pH = 14 + lg c(OH⁻) = ${en(pHx)}` }
      : { de: `c(H₃O⁺) = ${de(cEx, 4)} mol/L → pH = −lg c(H₃O⁺) = ${de(pHx)}`, en: `c(H₃O⁺) = ${en(cEx, 4)} mol/L → pH = −lg c(H₃O⁺) = ${en(pHx)}` },
  });
  return out;
}

/** Protolysegrad α der schwachen Säure in der Startlösung (für die Gültigkeit der Näherung). */
export function startDegree(p: TitrationParams): number | null {
  const s = SAMPLES[p.sample];
  if (s.strong || !s.acid) return null;
  const pH = phAt(p, 0);
  const f = speciesFractions(s.acid.pKa, pH);
  // Säure: Anteil der abgegebenen Form; Base: Anteil der protonierten Form
  return s.kind === 'acid' ? 1 - f[0]! : f[0]!;
}

/* ------------------------------------------------------------------ */
/* Verteilungsdiagramm und Teilchen-Lupe                               */
/* ------------------------------------------------------------------ */

/** Namen der Formen eines Systems, Index = abgegebene Protonen. */
export function speciesNames(s: Sample): string[] {
  switch (s.id) {
    case 'acetic':
      return ['CH₃COOH', 'CH₃COO⁻'];
    case 'formic':
      return ['HCOOH', 'HCOO⁻'];
    case 'nh3':
      return ['NH₄⁺', 'NH₃'];
    case 'h3po4':
      return ['H₃PO₄', 'H₂PO₄⁻', 'HPO₄²⁻', 'PO₄³⁻'];
    case 'oxalic':
      return ['H₂C₂O₄', 'HC₂O₄⁻', 'C₂O₄²⁻'];
    case 'na2co3':
      return ['H₂CO₃', 'HCO₃⁻', 'CO₃²⁻'];
    default:
      return [];
  }
}

/** Ladung je Form (Index = abgegebene Protonen). */
export function speciesCharges(s: Sample): number[] {
  if (!s.acid) return [];
  return s.acid.pKa.map((_, j) => s.acid!.charge - j).concat([s.acid.charge - s.acid.pKa.length]);
}

/** Stoffmengenanteile aller Formen bei v mL. */
export function fractionsAt(p: TitrationParams, v: number): number[] {
  const s = SAMPLES[p.sample];
  if (!s.acid) return [];
  return speciesFractions(s.acid.pKa, phAt(p, v));
}

export interface LensParticle {
  label: string;
  charge: number;
  /** Farbrolle: 'acid' (Probe, protoniert), 'base' (Probe, deprotoniert), 'h3o', 'oh', 'spectator', 'water'. */
  role: 'acid' | 'base' | 'mid' | 'h3o' | 'oh' | 'spectator';
  count: number;
}

/**
 * Teilchen-Lupe: Teilchenzahlen für eine Probe aus `units` Formeleinheiten.
 * Die Formen der Probe und die Zuschauer-Ionen stehen im richtigen Verhältnis;
 * H₃O⁺ und OH⁻ sind logarithmisch angedeutet (in Wirklichkeit meist viel seltener).
 */
export function lensParticles(p: TitrationParams, v: number, units = 12): LensParticle[] {
  const s = SAMPLES[p.sample];
  const pH = phAt(p, v);
  const n = sampleMmol(p);
  const added = (p.ct * v) / n; // zugegebene Maßlösung je Formeleinheit
  const out: LensParticle[] = [];
  if (s.acid) {
    const f = speciesFractions(s.acid.pKa, pH);
    const names = speciesNames(s);
    const charges = speciesCharges(s);
    const counts = largestRemainder(f, units);
    counts.forEach((c, j) => {
      if (c <= 0) return;
      const role: LensParticle['role'] = j === 0 ? 'acid' : j === f.length - 1 ? 'base' : 'mid';
      out.push({ label: names[j]!, charge: charges[j]!, role, count: c });
    });
  }
  if (s.id === 'hcl') out.push({ label: 'Cl⁻', charge: -1, role: 'spectator', count: units });
  if (s.id === 'naoh') out.push({ label: 'Na⁺', charge: 1, role: 'spectator', count: units });
  if (s.id === 'na2co3') out.push({ label: 'Na⁺', charge: 1, role: 'spectator', count: 2 * units });
  // Gegenionen der Maßlösung
  const tc = Math.round(added * units);
  if (tc > 0) out.push(s.kind === 'acid' ? { label: 'Na⁺', charge: 1, role: 'spectator', count: tc } : { label: 'Cl⁻', charge: -1, role: 'spectator', count: tc });
  // H₃O⁺ / OH⁻ logarithmisch: 1 Teilchen je pH-Stufe Abstand vom Neutralpunkt, höchstens 6
  const h = Math.max(0, Math.min(6, Math.round(6.5 - pH)));
  const oh = Math.max(0, Math.min(6, Math.round(pH - 7.5)));
  if (h > 0) out.push({ label: 'H₃O⁺', charge: 1, role: 'h3o', count: h });
  if (oh > 0) out.push({ label: 'OH⁻', charge: -1, role: 'oh', count: oh });
  return mergeSame(out);
}

function mergeSame(list: LensParticle[]): LensParticle[] {
  const out: LensParticle[] = [];
  for (const it of list) {
    const ex = out.find((o) => o.label === it.label);
    if (ex) ex.count += it.count;
    else out.push({ ...it });
  }
  return out;
}

/** Ganzzahlige Aufteilung von `total` nach Anteilen (Verfahren des größten Rests). */
export function largestRemainder(fractions: readonly number[], total: number): number[] {
  const raw = fractions.map((f) => f * total);
  const base = raw.map(Math.floor);
  let rest = total - base.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => ({ i, r: r - Math.floor(r) })).sort((a, b) => b.r - a.r);
  for (const o of order) {
    if (rest <= 0) break;
    base[o.i]! += 1;
    rest -= 1;
  }
  return base;
}

/* ------------------------------------------------------------------ */
/* Auswertung im Labor                                                 */
/* ------------------------------------------------------------------ */

/** Konzentration der Probe aus dem Äquivalenzvolumen: c(Probe) = k · c(Maßlösung) · V(ÄP) / V(Probe) mit k = 1/Stufenzahl. */
export function concentrationFromEq(veq: number, ct: number, vs: number, stage = 1): number {
  return (ct * veq) / (vs * stage);
}

/** Massenkonzentration Essigsäure im Essig (g/100 mL) aus c in mol/L (M = 60,05 g/mol). */
export function vinegarPercent(c: number): number {
  return (c * 60.05) / 10;
}

/* ------------------------------------------------------------------ */
/* Unbekannte Probe                                                    */
/* ------------------------------------------------------------------ */

/**
 * Konzentration einer „unbekannten“ Probe Nr. n (reproduzierbar): 0,040 bis
 * 0,160 mol/L auf drei Nachkommastellen, je Probe eine andere.
 */
export function unknownConc(n: number, sample: SampleId): number {
  const r = rng(n * 7349 + sample.length * 101 + sample.charCodeAt(0));
  return Math.round((0.04 + r() * 0.12) * 1000) / 1000;
}

/** Ergebnis der Schülerin prüfen: höchstens 3 % daneben. `null` bei unlesbarer Eingabe. */
export function checkUnknown(trueC: number, input: string): { ok: boolean; off: number } | null {
  const x = parseAnswer(input);
  if (x === null || x <= 0) return null;
  const off = (x - trueC) / trueC;
  return { ok: Math.abs(off) <= 0.03, off };
}

/* ------------------------------------------------------------------ */
/* Pufferkapazität                                                     */
/* ------------------------------------------------------------------ */

/**
 * Pufferkapazität β = dc(Base)/dpH der Lösung nach v mL (mol/L je pH-Einheit).
 * Groß am Halbäquivalenzpunkt (Puffer) und bei sehr saurer oder sehr basischer
 * Lösung (viel H₃O⁺ bzw. OH⁻), klein am Äquivalenzpunkt – dort springt der pH.
 */
export function bufferCapacityAt(p: TitrationParams, v: number): number {
  return bufferCapacity(mixtureAt(buildSetup(p), Math.max(0, v)));
}

/** Größe der Messtabelle: Volumina (mL), auf zwei Nachkommastellen, aufsteigend, ohne doppelte. */
export function measurementVolumes(v: number, extra: Iterable<number>, step = 1): number[] {
  const set = new Set<number>();
  for (let x = 0; x <= v + 1e-9; x += step) set.add(Math.round(x * 100) / 100);
  for (const x of extra) if (x <= v + 1e-9) set.add(Math.round(x * 100) / 100);
  set.add(Math.round(v * 100) / 100);
  return [...set].sort((a, b) => a - b);
}

/* ------------------------------------------------------------------ */
/* Üben                                                                */
/* ------------------------------------------------------------------ */

export type TaskKind =
  | 'conc'
  | 'veq'
  | 'phStrong'
  | 'indicator'
  | 'halfPH'
  | 'dilute'
  | 'phWeak'
  | 'phEq'
  | 'pkaHalf'
  | 'vinegar'
  | 'phosphor2'
  | 'excess';

export interface TitrationTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  answer: number;
  unit: string;
  /** relative Toleranz; bei pH-Werten absolute Toleranz `abs`. */
  tol: number;
  abs?: number;
  solution: Loc;
  /** Aufbau, den die Simulation zur Aufgabe zeigt (Kurve nach dem Prüfen). */
  setup: TitrationParams;
}

export const TASK_KINDS: TaskKind[] = ['conc', 'veq', 'phStrong', 'indicator', 'halfPH', 'dilute', 'phWeak', 'phEq', 'pkaHalf', 'vinegar', 'phosphor2', 'excess'];

function rng(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function round(x: number, d: number): number {
  const f = 10 ** d;
  return Math.round(x * f) / f;
}
const de = (x: number, d = 2) => round(x, d).toString().replace('.', ',').replace('-', '−');
const en = (x: number, d = 2) => round(x, d).toString().replace('-', '−');

/** Aufgabe Nr. n (wiederholt sich nach 12 Arten mit anderen Zahlen). */
export function makeTask(n: number): TitrationTask {
  const r = rng(n * 977 + 13);
  const pick = <T>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)]!;
  const kind = TASK_KINDS[(n - 1) % TASK_KINDS.length]!;
  const level: 1 | 2 = TASK_KINDS.indexOf(kind) < 6 ? 1 : 2;

  if (kind === 'conc') {
    const vs = pick([10, 20, 25]);
    const ct = pick([0.1, 0.2]);
    const veq = pick([8.4, 12.6, 15.2, 18.8, 22.4]);
    const c = concentrationFromEq(veq, ct, vs);
    const sample: SampleId = pick(['hcl', 'acetic']);
    const nm = SAMPLES[sample].name;
    return {
      kind,
      level,
      text: {
        de: `${de(vs)} mL ${nm.de} werden mit Natronlauge (c = ${de(ct)} mol/L) titriert. Der Äquivalenzpunkt liegt bei ${de(veq)} mL. Welche Konzentration (in mol/L) hat die Probe?`,
        en: `${en(vs)} mL of ${nm.en} are titrated with sodium hydroxide solution (c = ${en(ct)} mol/L). The equivalence point is at ${en(veq)} mL. What is the concentration of the sample (in mol/L)?`,
      },
      answer: c,
      unit: 'mol/L',
      tol: 0.02,
      solution: {
        de: `c(Probe) · V(Probe) = c(NaOH) · V(ÄP) → c = ${de(ct)} mol/L · ${de(veq)} mL / ${de(vs)} mL = ${de(c, 4)} mol/L`,
        en: `c(sample) · V(sample) = c(NaOH) · V(EP) → c = ${en(ct)} mol/L · ${en(veq)} mL / ${en(vs)} mL = ${en(c, 4)} mol/L`,
      },
      setup: { sample, cs: c, vs, ct },
    };
  }
  if (kind === 'veq') {
    const vs = pick([10, 20, 25]);
    const cs = pick([0.05, 0.1, 0.15]);
    const ct = pick([0.1, 0.2]);
    const v = (cs * vs) / ct;
    const sample: SampleId = pick(['formic', 'hcl', 'acetic']);
    const nm = SAMPLES[sample].name;
    return {
      kind,
      level,
      text: {
        de: `Wie viel Natronlauge (c = ${de(ct)} mol/L) braucht man bis zum Äquivalenzpunkt, wenn ${de(vs)} mL ${nm.de} mit c = ${de(cs)} mol/L vorgelegt werden? (in mL)`,
        en: `How much sodium hydroxide solution (c = ${en(ct)} mol/L) is needed to reach the equivalence point for ${en(vs)} mL of ${nm.en} with c = ${en(cs)} mol/L? (in mL)`,
      },
      answer: v,
      unit: 'mL',
      tol: 0.02,
      solution: {
        de: `V(ÄP) = c(Probe) · V(Probe) / c(NaOH) = ${de(cs)} · ${de(vs)} mL / ${de(ct)} = ${de(v, 2)} mL – bei starker und schwacher Säure gleich.`,
        en: `V(EP) = c(sample) · V(sample) / c(NaOH) = ${en(cs)} · ${en(vs)} mL / ${en(ct)} = ${en(v, 2)} mL – the same for strong and weak acids.`,
      },
      setup: { sample, cs, vs, ct },
    };
  }
  if (kind === 'phStrong') {
    const cs = pick([0.1, 0.01, 0.05, 0.2, 0.001]);
    const pH = -lg(cs);
    return {
      kind,
      level,
      text: { de: `Welchen pH-Wert hat Salzsäure mit c = ${de(cs, 3)} mol/L zu Beginn der Titration?`, en: `What is the pH of hydrochloric acid with c = ${en(cs, 3)} mol/L at the start of the titration?` },
      answer: pH,
      unit: '',
      tol: 0,
      abs: 0.05,
      solution: { de: `Starke Säure: c(H₃O⁺) = c(HCl). pH = −lg ${de(cs, 3)} = ${de(pH, 2)}`, en: `Strong acid: c(H₃O⁺) = c(HCl). pH = −lg ${en(cs, 3)} = ${en(pH, 2)}` },
      setup: { sample: 'hcl', cs, vs: 20, ct: Math.max(0.01, cs) },
    };
  }
  if (kind === 'indicator') {
    // ohne Ameisensäure: Dort (ÄP bei pH 8,2) passen Bromthymolblau und Phenolphthalein gleich gut
    const sample: SampleId = pick(['acetic', 'nh3', 'hcl', 'acetic']);
    const setup: TitrationParams = { sample, cs: 0.1, vs: 20, ct: 0.1 };
    // Auswahl: drei Indikatoren; richtig ist der mit dem kleinsten Titrationsfehler
    const options = ['methyl-red', 'bromothymol-blue', 'phenolphthalein'];
    const errs = options.map((id) => Math.abs(indicatorResult(setup, indicatorById(id)!).errorPct ?? 1e9));
    const good = errs.indexOf(Math.min(...errs)) + 1;
    const nm = SAMPLES[sample].name;
    return {
      kind,
      level,
      text: {
        de: `${nm.de.replace(/^./, (c) => c.toUpperCase())} (0,1 mol/L) wird mit ${titrantName(SAMPLES[sample]).de} (0,1 mol/L) titriert. Welcher Indikator passt am besten? 1 = Methylrot (4,2–6,2), 2 = Bromthymolblau (6,0–7,6), 3 = Phenolphthalein (8,2–10,0)`,
        en: `${nm.en.replace(/^./, (c) => c.toUpperCase())} (0.1 mol/L) is titrated with ${titrantName(SAMPLES[sample]).en} (0.1 mol/L). Which indicator fits best? 1 = methyl red (4.2–6.2), 2 = bromothymol blue (6.0–7.6), 3 = phenolphthalein (8.2–10.0)`,
      },
      answer: good,
      unit: '',
      tol: 0,
      solution: {
        de: `Der pH am Äquivalenzpunkt ist ${de(phAt(setup, mainEq(setup)), 1)}. Der Umschlagbereich muss im Sprung um diesen Wert liegen → Nr. ${good}.${sample === 'hcl' ? ' (Bei starker Säure ist der Sprung so groß, dass alle drei fast gleich gut sind; am genauesten ist Bromthymolblau.)' : ''}`,
        en: `The pH at the equivalence point is ${en(phAt(setup, mainEq(setup)), 1)}. The colour-change range must lie in the jump around this value → no. ${good}.${sample === 'hcl' ? ' (With a strong acid the jump is so large that all three are almost equally good; bromothymol blue is the most accurate.)' : ''}`,
      },
      setup,
    };
  }
  if (kind === 'halfPH') {
    const sample: SampleId = pick(['acetic', 'formic']);
    const pKa = SAMPLES[sample].acid!.pKa[0]!;
    const setup: TitrationParams = { sample, cs: 0.1, vs: 20, ct: 0.1 };
    return {
      kind,
      level,
      text: {
        de: `${SAMPLES[sample].name.de.replace(/^./, (c) => c.toUpperCase())} (pKs = ${de(pKa)}) wird mit Natronlauge titriert. Welchen pH-Wert hat die Lösung, wenn genau die Hälfte der Säure neutralisiert ist?`,
        en: `${SAMPLES[sample].name.en.replace(/^./, (c) => c.toUpperCase())} (pKa = ${en(pKa)}) is titrated with sodium hydroxide solution. What is the pH when exactly half of the acid has been neutralised?`,
      },
      answer: pKa,
      unit: '',
      tol: 0,
      abs: 0.05,
      solution: {
        de: `Am Halbäquivalenzpunkt ist c(HA) = c(A⁻). Henderson-Hasselbalch: pH = pKs + lg 1 = ${de(pKa)}`,
        en: `At the half-equivalence point c(HA) = c(A⁻). Henderson-Hasselbalch: pH = pKa + lg 1 = ${en(pKa)}`,
      },
      setup,
    };
  }
  if (kind === 'dilute') {
    const vs = pick([10, 20]);
    const cs = pick([0.1, 0.2]);
    const water = pick([20, 30, 50]);
    const ct = 0.1;
    const v = (cs * vs) / ct;
    return {
      kind,
      level,
      text: {
        de: `${de(vs)} mL Essigsäure (c = ${de(cs)} mol/L) werden mit ${de(water)} mL Wasser verdünnt und dann mit Natronlauge (c = ${de(ct)} mol/L) titriert. Bei wie viel mL liegt der Äquivalenzpunkt?`,
        en: `${en(vs)} mL of acetic acid (c = ${en(cs)} mol/L) are diluted with ${en(water)} mL of water and then titrated with sodium hydroxide solution (c = ${en(ct)} mol/L). At how many mL is the equivalence point?`,
      },
      answer: v,
      unit: 'mL',
      tol: 0.02,
      solution: {
        de: `Das Wasser ändert die Stoffmenge der Säure nicht: n = ${de(cs)} · ${de(vs)} mL = ${de(cs * vs, 2)} mmol → V(ÄP) = ${de(cs * vs, 2)} mmol / ${de(ct)} mol/L = ${de(v)} mL`,
        en: `The water does not change the amount of acid: n = ${en(cs)} · ${en(vs)} mL = ${en(cs * vs, 2)} mmol → V(EP) = ${en(cs * vs, 2)} mmol / ${en(ct)} mol/L = ${en(v)} mL`,
      },
      setup: { sample: 'acetic', cs, vs, ct, water },
    };
  }
  if (kind === 'phWeak') {
    const sample: SampleId = pick(['acetic', 'formic']);
    const cs = pick([0.1, 0.01, 0.2]);
    const pKa = SAMPLES[sample].acid!.pKa[0]!;
    const pH = 0.5 * (pKa - lg(cs));
    return {
      kind,
      level,
      text: {
        de: `Welchen pH-Wert hat ${SAMPLES[sample].name.de} mit c = ${de(cs)} mol/L (pKs = ${de(pKa)}) vor der Titration? (Näherung für schwache Säuren)`,
        en: `What is the pH of ${SAMPLES[sample].name.en} with c = ${en(cs)} mol/L (pKa = ${en(pKa)}) before the titration? (Approximation for weak acids)`,
      },
      answer: pH,
      unit: '',
      tol: 0,
      abs: 0.06,
      solution: { de: `pH = ½ (pKs − lg c) = ½ (${de(pKa)} − lg ${de(cs)}) = ${de(pH, 2)}`, en: `pH = ½ (pKa − lg c) = ½ (${en(pKa)} − lg ${en(cs)}) = ${en(pH, 2)}` },
      setup: { sample, cs, vs: 20, ct: 0.1 },
    };
  }
  if (kind === 'phEq') {
    const cs = pick([0.1, 0.2]);
    const vs = 20;
    const ct = cs;
    const cSalt = (cs * vs) / (vs + vs);
    const pKb = 14 - 4.75; // pK_S(Essigsäure) 4,75 nach IQB-Formelsammlung
    const pOH = 0.5 * (pKb - lg(cSalt));
    const pH = 14 - pOH;
    return {
      kind,
      level,
      text: {
        de: `${de(vs)} mL Essigsäure (c = ${de(cs)} mol/L, pKs = 4,75) werden mit Natronlauge gleicher Konzentration titriert. Welchen pH-Wert hat die Lösung am Äquivalenzpunkt?`,
        en: `${en(vs)} mL of acetic acid (c = ${en(cs)} mol/L, pKa = 4.75) are titrated with sodium hydroxide solution of the same concentration. What is the pH at the equivalence point?`,
      },
      answer: pH,
      unit: '',
      tol: 0,
      abs: 0.06,
      solution: {
        de: `Am ÄP liegt Acetat (Base) vor, verdünnt auf das doppelte Volumen: c(A⁻) = ${de(cSalt, 3)} mol/L. pKb = 14 − 4,75 = 9,25; pOH = ½ (9,25 − lg ${de(cSalt, 3)}) ≈ ${de(14 - Number(pH.toFixed(2)))} → pH ≈ ${de(Number(pH.toFixed(2)))} (nicht 7!)`,
        en: `At the EP there is acetate (a base), diluted to twice the volume: c(A⁻) = ${en(cSalt, 3)} mol/L. pKb = 14 − 4.75 = 9.25; pOH = ½ (9.25 − lg ${en(cSalt, 3)}) ≈ ${en(14 - Number(pH.toFixed(2)))} → pH ≈ ${en(Number(pH.toFixed(2)))} (not 7!)`,
      },
      setup: { sample: 'acetic', cs, vs, ct },
    };
  }
  if (kind === 'pkaHalf') {
    const veq = pick([12, 16, 18, 24]);
    const pKa = pick([3.75, 4.75, 4.2, 4.87]);
    return {
      kind,
      level,
      text: {
        de: `Bei der Titration einer unbekannten schwachen Säure liegt der Äquivalenzpunkt bei ${de(veq)} mL. Nach Zugabe von ${de(veq / 2)} mL zeigt das pH-Meter ${de(pKa)}. Wie groß ist der pKs-Wert der Säure?`,
        en: `In the titration of an unknown weak acid the equivalence point is at ${en(veq)} mL. After adding ${en(veq / 2)} mL the pH meter shows ${en(pKa)}. What is the pKa of the acid?`,
      },
      answer: pKa,
      unit: '',
      tol: 0,
      abs: 0.02,
      solution: {
        de: `${de(veq / 2)} mL ist genau die Hälfte von ${de(veq)} mL: Halbäquivalenzpunkt, c(HA) = c(A⁻), also pKs = pH = ${de(pKa)}`,
        en: `${en(veq / 2)} mL is exactly half of ${en(veq)} mL: half-equivalence point, c(HA) = c(A⁻), so pKa = pH = ${en(pKa)}`,
      },
      setup: { sample: pKa === 3.75 ? 'formic' : 'acetic', cs: (veq * 0.1) / 20, vs: 20, ct: 0.1 },
    };
  }
  if (kind === 'vinegar') {
    // Essig 1:10 verdünnt, 10 mL davon titriert
    const veq = pick([7.6, 8.3, 8.8, 9.2, 10.1]);
    const ct = 0.1;
    const cDiluted = concentrationFromEq(veq, ct, 10);
    const c = cDiluted * 10;
    const pct = vinegarPercent(c);
    return {
      kind,
      level,
      text: {
        de: `Speiseessig wird 1 : 10 verdünnt. 10 mL der Verdünnung verbrauchen ${de(veq)} mL Natronlauge (c = 0,1 mol/L). Wie viel Gramm Essigsäure enthalten 100 mL des unverdünnten Essigs? (M = 60,05 g/mol)`,
        en: `Vinegar is diluted 1 : 10. 10 mL of the dilution require ${en(veq)} mL of sodium hydroxide solution (c = 0.1 mol/L). How many grams of acetic acid do 100 mL of the undiluted vinegar contain? (M = 60.05 g/mol)`,
      },
      answer: pct,
      unit: 'g',
      tol: 0.03,
      solution: {
        de: `c(verdünnt) = 0,1 · ${de(veq)} / 10 = ${de(cDiluted, 4)} mol/L; unverdünnt ${de(c, 3)} mol/L. In 100 mL: ${de(c / 10, 4)} mol · 60,05 g/mol = ${de(pct, 2)} g`,
        en: `c(diluted) = 0.1 · ${en(veq)} / 10 = ${en(cDiluted, 4)} mol/L; undiluted ${en(c, 3)} mol/L. In 100 mL: ${en(c / 10, 4)} mol · 60.05 g/mol = ${en(pct, 2)} g`,
      },
      setup: { sample: 'acetic', cs: cDiluted, vs: 10, ct },
    };
  }
  if (kind === 'phosphor2') {
    const vs = pick([10, 20]);
    const cs = pick([0.05, 0.1]);
    const ct = 0.1;
    const v2 = (2 * cs * vs) / ct;
    return {
      kind,
      level,
      text: {
        de: `${de(vs)} mL Phosphorsäure (c = ${de(cs)} mol/L) werden mit Natronlauge (c = 0,1 mol/L) titriert. Bei wie viel mL liegt der zweite Äquivalenzpunkt?`,
        en: `${en(vs)} mL of phosphoric acid (c = ${en(cs)} mol/L) are titrated with sodium hydroxide solution (c = 0.1 mol/L). At how many mL is the second equivalence point?`,
      },
      answer: v2,
      unit: 'mL',
      tol: 0.02,
      solution: {
        de: `Bis zum 2. ÄP werden zwei Protonen je H₃PO₄ abgegeben: V = 2 · ${de(cs)} · ${de(vs)} mL / 0,1 = ${de(v2)} mL (der erste liegt bei ${de(v2 / 2)} mL)`,
        en: `Up to the 2nd EP two protons per H₃PO₄ are released: V = 2 · ${en(cs)} · ${en(vs)} mL / 0.1 = ${en(v2)} mL (the first is at ${en(v2 / 2)} mL)`,
      },
      setup: { sample: 'h3po4', cs, vs, ct },
    };
  }
  // excess
  const vs = 20;
  const cs = 0.1;
  const ct = 0.1;
  const v = pick([25, 30, 40]);
  const cOH = (ct * (v - 20)) / (vs + v);
  const pH = 14 + lg(cOH);
  return {
    kind: 'excess',
    level,
    text: {
      de: `20 mL Salzsäure (c = 0,1 mol/L) werden mit ${de(v)} mL Natronlauge (c = 0,1 mol/L) versetzt. Welchen pH-Wert hat die Lösung?`,
      en: `${en(v)} mL of sodium hydroxide solution (c = 0.1 mol/L) are added to 20 mL of hydrochloric acid (c = 0.1 mol/L). What is the pH of the solution?`,
    },
    answer: pH,
    unit: '',
    tol: 0,
    abs: 0.05,
    solution: {
      de: `Überschuss: ${de(v - 20)} mL · 0,1 mol/L = ${de((v - 20) * 0.1, 1)} mmol OH⁻ in ${de(vs + v)} mL → c(OH⁻) = ${de(cOH, 4)} mol/L; pH = 14 + lg c(OH⁻) = ${de(pH)}`,
      en: `Excess: ${en(v - 20)} mL · 0.1 mol/L = ${en((v - 20) * 0.1, 1)} mmol OH⁻ in ${en(vs + v)} mL → c(OH⁻) = ${en(cOH, 4)} mol/L; pH = 14 + lg c(OH⁻) = ${en(pH)}`,
    },
    setup: { sample: 'hcl', cs, vs, ct },
  };
}

/** Eingabe als Zahl lesen (Komma oder Punkt, Einheit am Ende erlaubt). */
export function parseAnswer(input: string): number | null {
  const s = input
    .trim()
    .replace(/\s/g, '')
    .replace('−', '-')
    .replace(',', '.')
    .replace(/(mol\/l|mol\/L|ml|mL|g|%)$/, '');
  if (!s || !/^-?\d*\.?\d+(e-?\d+)?$/.test(s)) return null;
  return Number(s);
}

/** Antwort prüfen: true/false, `null` bei unlesbarer Eingabe. */
export function checkTask(task: TitrationTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.abs !== undefined) return Math.abs(x - task.answer) <= task.abs + 1e-9;
  if (task.tol === 0) return x === task.answer;
  return Math.abs(x - task.answer) <= task.tol * Math.abs(task.answer) + 1e-9;
}

