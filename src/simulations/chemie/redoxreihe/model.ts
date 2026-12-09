/**
 * Rechenlogik „Redoxreihe der Metalle“: sechs Metalle (Mg, Al, Zn, Fe, Cu, Ag),
 * Metall in Salzlösung (Elektronenbilanz, Massen von Belag und Blech),
 * Metall in Salzsäure (Wasserstoffvolumen), Metall und Metalloxid
 * (Sauerstoffübertragung, Massen, Reaktionsenthalpie) und Versuchsmatrix.
 *
 * Die Reihenfolge kommt aus den Standardpotenzialen (HALF_CELLS); angezeigt wird
 * nur die Reihenfolge. Geschwindigkeiten sind Modellwerte.
 */
import { halfCellById, molarMass, molarVolume, T_ZERO_CELSIUS, thermoData, type AqueousTint } from '../../../sim-core/chem';

export type Localized = { de: string; en: string };
const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Metalle                                                             */
/* ------------------------------------------------------------------ */

export const METALS = ['mg', 'al', 'zn', 'fe', 'cu', 'ag'] as const;
export type MetalId = (typeof METALS)[number];

export interface MetalInfo {
  symbol: string;
  name: Localized;
  /** Ladung des Ions in der Lösung */
  z: number;
  /** Ion zum Anzeigen, z. B. „Cu²⁺“ */
  ion: string;
  /** Salz der Lösung (Formel im Format von formula.ts) und Name der Lösung */
  salt: string;
  solution: Localized;
  /** Farbe der Ionen in Lösung */
  tint: AqueousTint;
  /** Standardpotenzial (nur für Reihenfolge und Modellgeschwindigkeit, nicht angezeigt) */
  E0: number;
  /** molare Masse g/mol */
  M: number;
  /** Aussehen des Belags */
  coating: Localized;
}

const E = (id: string) => halfCellById(id)!.E0;

export const METAL: Record<MetalId, MetalInfo> = {
  mg: { symbol: 'Mg', name: L('Magnesium', 'magnesium'), z: 2, ion: 'Mg²⁺', salt: 'MgSO4', solution: L('Magnesiumsulfatlösung', 'magnesium sulfate solution'), tint: 'none', E0: E('mg'), M: molarMass('Mg'), coating: L('grauer Belag', 'grey coating') },
  al: { symbol: 'Al', name: L('Aluminium', 'aluminium'), z: 3, ion: 'Al³⁺', salt: 'Al2(SO4)3', solution: L('Aluminiumsulfatlösung', 'aluminium sulfate solution'), tint: 'none', E0: E('al'), M: molarMass('Al'), coating: L('grauer Belag', 'grey coating') },
  zn: { symbol: 'Zn', name: L('Zink', 'zinc'), z: 2, ion: 'Zn²⁺', salt: 'ZnSO4', solution: L('Zinksulfatlösung', 'zinc sulfate solution'), tint: 'none', E0: E('zn'), M: molarMass('Zn'), coating: L('dunkelgrauer Zinkbelag', 'dark grey zinc coating') },
  fe: { symbol: 'Fe', name: L('Eisen', 'iron'), z: 2, ion: 'Fe²⁺', salt: 'FeSO4', solution: L('Eisensulfatlösung', 'iron sulfate solution'), tint: 'paleGreen', E0: E('fe2'), M: molarMass('Fe'), coating: L('dunkler Eisenbelag', 'dark iron coating') },
  cu: { symbol: 'Cu', name: L('Kupfer', 'copper'), z: 2, ion: 'Cu²⁺', salt: 'CuSO4', solution: L('Kupfersulfatlösung', 'copper sulfate solution'), tint: 'blue', E0: E('cu'), M: molarMass('Cu'), coating: L('rotbrauner Kupferbelag', 'red-brown copper coating') },
  ag: { symbol: 'Ag', name: L('Silber', 'silver'), z: 1, ion: 'Ag⁺', salt: 'AgNO3', solution: L('Silbernitratlösung', 'silver nitrate solution'), tint: 'none', E0: E('ag'), M: molarMass('Ag'), coating: L('silbrig-graue Kristalle (Silberbaum)', 'silvery grey crystals (silver tree)') },
};

/** Standardpotenzial des Wasserstoffs (Bezug) */
export const E0_H = E('h');

export const isMetal = (s: string): s is MetalId => (METALS as readonly string[]).includes(s);

/** Platz in der Redoxreihe (0 = unedelstes) */
export function rank(id: MetalId): number {
  return METALS.indexOf(id);
}

/** Ist a edler als b? */
export function nobler(a: MetalId, b: MetalId): boolean {
  return METAL[a].E0 > METAL[b].E0;
}

/** Reagiert Metall m mit den Ionen des Metalls n? (nur, wenn n edler ist) */
export function reacts(m: MetalId, n: MetalId): boolean {
  return m !== n && nobler(n, m);
}

/** Reagiert das Metall mit Salzsäure (steht es vor dem Wasserstoff)? */
export function reactsWithAcid(m: MetalId): boolean {
  return METAL[m].E0 < E0_H;
}

/* ------------------------------------------------------------------ */
/* Formeln und Gleichungen                                             */
/* ------------------------------------------------------------------ */

export function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

/** Koeffizient vor einem Teilchen („1“ wird weggelassen) */
export const coef = (k: number, s: string) => (k === 1 ? s : `${k} ${s}`);

/** Elektronen zum Anzeigen: „2 e⁻“, „e⁻“ */
export const electrons = (k: number) => coef(k, 'e⁻');

/** Redoxgleichung Metall m + Ionen von n: a M + b N^z+ → a M^z+ + b N; e = übertragene Elektronen */
export function saltEquation(m: MetalId, n: MetalId): { a: number; b: number; e: number } {
  const zm = METAL[m].z;
  const zn = METAL[n].z;
  const e = (zm * zn) / gcd(zm, zn);
  return { a: e / zm, b: e / zn, e };
}

export interface Equations {
  ox: string;
  red: string;
  redox: string;
  /** Elektronen je Formelumsatz */
  e: number;
}

/** Teilgleichungen und Redoxgleichung (Metall in Salzlösung) */
export function saltEquations(m: MetalId, n: MetalId, balanced: boolean): Equations {
  const M = METAL[m];
  const N = METAL[n];
  const q = balanced ? saltEquation(m, n) : { a: 1, b: 1, e: 0 };
  const ox = `${coef(q.a, M.symbol)} → ${coef(q.a, M.ion)} + ${electrons(q.a * M.z)}`;
  const red = `${coef(q.b, N.ion)} + ${electrons(q.b * N.z)} → ${coef(q.b, N.symbol)}`;
  const redox = `${coef(q.a, M.symbol)} + ${coef(q.b, N.ion)} → ${coef(q.a, M.ion)} + ${coef(q.b, N.symbol)}`;
  return { ox, red, redox, e: q.e };
}

/** Teilgleichungen mit Salzsäure: M + z H⁺ → M^z+ + z/2 H₂ (ganzzahlig) */
export function acidEquations(m: MetalId): Equations {
  const M = METAL[m];
  const a = M.z % 2 === 0 ? 1 : 2;
  const e = a * M.z;
  return {
    ox: `${coef(a, M.symbol)} → ${coef(a, M.ion)} + ${electrons(e)}`,
    red: `${coef(e, 'H⁺')} + ${electrons(e)} → ${coef(e / 2, 'H₂')}`,
    redox: `${coef(a, M.symbol)} + ${coef(e, 'H⁺')} → ${coef(a, M.ion)} + ${coef(e / 2, 'H₂')}`,
    e,
  };
}

/* ------------------------------------------------------------------ */
/* Metall in Salzlösung                                                */
/* ------------------------------------------------------------------ */

/** Ende der Zeitachse (min) */
export const SALT_T_MAX = 20;
/** Aluminium: Wartezeit, bis die Oxidschicht durchbrochen ist (min) */
export const AL_DELAY = 5;

/** Modell-Geschwindigkeitskonstante (1/min); wächst mit dem Abstand in der Reihe */
export function saltRate(m: MetalId, n: MetalId): number {
  if (!reacts(m, n)) return 0;
  const k = 0.2 * (METAL[n].E0 - METAL[m].E0);
  return m === 'al' ? k * 0.6 : k;
}

/** Umgesetzter Anteil nach t Minuten (0–1) */
export function saltProgress(m: MetalId, n: MetalId, t: number): number {
  const k = saltRate(m, n);
  if (k <= 0) return 0;
  const tt = m === 'al' ? t - AL_DELAY : t;
  return tt <= 0 ? 0 : 1 - Math.exp(-k * tt);
}

export interface SaltBalance {
  /** Stoffmenge Metall und Ionen am Anfang (mol) */
  nMetal: number;
  nIon: number;
  /** übertragene Elektronen (mol) bei vollständigem Umsatz bzw. beim Anteil u */
  eMax: number;
  e: number;
  /** gelöste Masse des Metalls, abgeschiedene Masse des edleren Metalls (g) */
  dissolved: number;
  deposited: number;
  /** Masse des Blechs mit Belag (g) */
  plate: number;
  /** Anteil der Ionen, die noch in Lösung sind */
  ionLeft: number;
  /** Anteil des Metalls, der noch da ist */
  metalLeft: number;
  /** Was begrenzt: das Metall oder die Lösung */
  limit: 'metal' | 'ion';
}

/**
 * Massenbilanz: Blech (m g) aus Metall `m` in V mL Lösung der Ionen von `n`
 * (c mol/L); Anteil u des möglichen Umsatzes.
 */
export function saltBalance(m: MetalId, n: MetalId, mass: number, V: number, c: number, u = 1): SaltBalance {
  const M = METAL[m];
  const N = METAL[n];
  const nMetal = mass / M.M;
  const nIon = (c * V) / 1000;
  const ok = reacts(m, n);
  const eMetal = nMetal * M.z;
  const eIon = nIon * N.z;
  const eMax = ok ? Math.min(eMetal, eIon) : 0;
  const e = eMax * Math.max(0, Math.min(1, u));
  const dissolved = (e / M.z) * M.M;
  const deposited = (e / N.z) * N.M;
  return {
    nMetal,
    nIon,
    eMax,
    e,
    dissolved,
    deposited,
    plate: mass - dissolved + deposited,
    ionLeft: nIon > 0 ? 1 - e / eIon : 0,
    metalLeft: nMetal > 0 ? 1 - e / eMetal : 0,
    limit: eMetal <= eIon ? 'metal' : 'ion',
  };
}

/* ------------------------------------------------------------------ */
/* Versuchsmatrix                                                      */
/* ------------------------------------------------------------------ */

export const CELLS = METALS.length * METALS.length;

/** Zelle (Zeile = Metall, Spalte = Salzlösung) */
export const cellIndex = (m: number, n: number) => m * METALS.length + n;

/** Aufgedeckte Zellen aus dem Text-Parameter („0“/„1“ je Zelle) */
export function parseMatrix(s: string): boolean[] {
  return Array.from({ length: CELLS }, (_, i) => s[i] === '1');
}

export function matrixText(cells: readonly boolean[]): string {
  const s = cells.map((c) => (c ? '1' : '0')).join('');
  return s.includes('1') ? s : '';
}

export const ALL_CELLS = '1'.repeat(CELLS);

/** Zahl der beobachteten Reaktionen je Metall; null, wenn die Zeile noch nicht ganz aufgedeckt ist */
export function rowCounts(cells: readonly boolean[]): (number | null)[] {
  return METALS.map((m, i) => {
    let k = 0;
    for (let j = 0; j < METALS.length; j++) {
      if (i === j) continue;
      if (!cells[cellIndex(i, j)]) return null;
      if (reacts(m, METALS[j]!)) k++;
    }
    return k;
  });
}

/* ------------------------------------------------------------------ */
/* Metall in Salzsäure                                                 */
/* ------------------------------------------------------------------ */

/** Molares Volumen bei 20 °C und 1013 hPa (L/mol) */
export const VM20 = molarVolume(T_ZERO_CELSIUS + 20);
export const ACID_T_MAX = 180;
export const SYRINGE_CAP = 250;
/** Aluminium: Wartezeit in Säure (s) */
export const AL_ACID_DELAY = 40;

/** Modell-Geschwindigkeitskonstanten in Salzsäure (1/s) */
const ACID_K: Record<MetalId, number> = { mg: 0.12, al: 0.03, zn: 0.022, fe: 0.008, cu: 0, ag: 0 };

/** Wasserstoff bei vollständigem Umsatz (mL) aus m g Metall */
export function hydrogenVolume(m: MetalId, mass: number): number {
  if (!reactsWithAcid(m)) return 0;
  const M = METAL[m];
  return (mass / M.M) * (M.z / 2) * VM20 * 1000;
}

/** Umgesetzter Anteil nach t Sekunden */
export function acidProgress(m: MetalId, t: number): number {
  const k = ACID_K[m];
  if (!k) return 0;
  const tt = m === 'al' ? t - AL_ACID_DELAY : t;
  return tt <= 0 ? 0 : 1 - Math.exp(-k * tt);
}

/** Gasentwicklung relativ (0–1) zum Zeitpunkt t: Bläschen */
export function acidRate(m: MetalId, t: number): number {
  const k = ACID_K[m];
  if (!k) return 0;
  const tt = m === 'al' ? t - AL_ACID_DELAY : t;
  if (tt < 0) return 0;
  return Math.min(1, (k / ACID_K.mg) * 1.6 + 0.12) * Math.exp(-k * tt);
}

/* ------------------------------------------------------------------ */
/* Metall und Metalloxid                                               */
/* ------------------------------------------------------------------ */

export const OX_METALS = ['mg', 'al', 'zn', 'fe', 'cu'] as const;
export type OxMetalId = (typeof OX_METALS)[number];
export const OXIDES = ['cu', 'fe', 'zn', 'mg'] as const;
export type OxideId = (typeof OXIDES)[number];

export interface OxideInfo {
  /** Oxid des Metalls: M_xO_y */
  formula: string;
  x: number;
  y: number;
  name: Localized;
  /** Farbe des Pulvers (feste Stofffarbe) */
  color: string;
}

export const OXIDE: Record<OxMetalId, OxideInfo> = {
  mg: { formula: 'MgO', x: 1, y: 1, name: L('Magnesiumoxid', 'magnesium oxide'), color: '#f2f2ee' },
  al: { formula: 'Al2O3', x: 2, y: 3, name: L('Aluminiumoxid', 'aluminium oxide'), color: '#ecebe6' },
  zn: { formula: 'ZnO', x: 1, y: 1, name: L('Zinkoxid', 'zinc oxide'), color: '#f4f1e4' },
  fe: { formula: 'Fe2O3', x: 2, y: 3, name: L('Eisenoxid', 'iron oxide'), color: '#8a3324' },
  cu: { formula: 'CuO', x: 1, y: 1, name: L('Kupferoxid', 'copper oxide'), color: '#26221f' },
};

export const isOxMetal = (s: string): s is OxMetalId => (OX_METALS as readonly string[]).includes(s);
export const isOxide = (s: string): s is OxideId => (OXIDES as readonly string[]).includes(s);

/** Molare Masse des Oxids */
export const oxideMass = (id: OxMetalId) => molarMass(OXIDE[id].formula);

export interface OxideReaction {
  ok: boolean;
  /** p NaOb + q M → r MxOy + s N */
  p: number;
  q: number;
  r: number;
  s: number;
  /** Reaktionsenthalpie (kJ/mol Formelumsatz) */
  dH: number;
  /** Heftigkeit 0–1 (Enthalpie je übertragenem Sauerstoffatom) */
  glow: number;
}

/** Metall m mit dem Oxid des Metalls n */
export function oxideReaction(m: OxMetalId, n: OxideId): OxideReaction {
  const A = OXIDE[n];
  const B = OXIDE[m];
  const g = gcd(A.y, B.y);
  const p = B.y / g;
  const r = A.y / g;
  const q = r * B.x;
  const s = p * A.x;
  const ok = m !== n && nobler(n, m);
  const hf = (f: string) => thermoData(`${f}(s)`)!.dHf;
  const dH = r * hf(B.formula) - p * hf(A.formula);
  const perO = -dH / (p * A.y);
  return { ok, p, q, r, s, dH, glow: ok ? Math.max(0.15, Math.min(1, perO / 450)) : 0 };
}

/** Gleichung zum Anzeigen (Formeln mit tiefgestellten Ziffern) */
export function oxideEquation(m: OxMetalId, n: OxideId): string {
  const x = oxideReaction(m, n);
  return `${coef(x.p, sub(OXIDE[n].formula))} + ${coef(x.q, METAL[m].symbol)} → ${coef(x.r, sub(OXIDE[m].formula))} + ${coef(x.s, METAL[n].symbol)}`;
}

export interface OxideBalance {
  /** Stoffmenge des Oxids (mol) */
  nOx: number;
  /** benötigtes Metall, entstehendes Metall und neues Oxid (g) */
  metal: number;
  product: number;
  newOxide: number;
  /** freiwerdende Wärme (kJ) */
  heat: number;
}

/** Massen zu mOx g Oxid des Metalls n mit Metall m */
export function oxideBalance(m: OxMetalId, n: OxideId, mOx: number): OxideBalance {
  const x = oxideReaction(m, n);
  const nOx = mOx / oxideMass(n);
  return {
    nOx,
    metal: (nOx * x.q * METAL[m].M) / x.p,
    product: (nOx * x.s * METAL[n].M) / x.p,
    newOxide: (nOx * x.r * oxideMass(m)) / x.p,
    heat: (-x.dH * nOx) / x.p,
  };
}

/** Ablauf beim Erhitzen (s): Zünden bei OX_IGNITE, Reaktion bis OX_END */
export const OX_T_MAX = 12;
export const OX_IGNITE = 4;
export const OX_END = 7;

/** Umgesetzter Anteil nach t Sekunden Erhitzen */
export function oxideProgress(ok: boolean, t: number): number {
  if (!ok || t <= OX_IGNITE) return 0;
  return Math.min(1, (t - OX_IGNITE) / (OX_END - OX_IGNITE));
}

/* ------------------------------------------------------------------ */
/* Hilfen                                                              */
/* ------------------------------------------------------------------ */

/** Ziffern tiefstellen: „Al2O3“ → „Al₂O₃“ */
export function sub(s: string): string {
  return s.replace(/(\d)/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]!);
}

export function rng(seed: number): () => number {
  let s = Math.floor(seed * 2654435761) % 4294967296 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
