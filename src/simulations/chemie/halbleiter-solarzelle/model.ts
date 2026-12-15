/**
 * Rechenlogik „Halbleiter und Solarzelle“ (Nr. 97, Welle 6, schlank):
 * Bänderschema (Bandlücken bei 300 K), relativer Anteil angeregter
 * Elektronen, Leitfähigkeit von Metall und Halbleiter gegen Temperatur,
 * Photonenenergie und Grenzwellenlänge, Dotierung mit Valenzelektronen,
 * p-n-Übergang (Teilchenzahlen) und Solarzelle als ideale Diode
 * (Kennlinie, Punkt größter Leistung, Wirkungsgrad).
 *
 * Bandlücken: Lehrbuchwerte bei 300 K (Sze), gerundet. Prüfwerte von Hand im
 * Steckbrief `docs/chemie/steckbriefe/halbleiter-solarzelle.md`.
 */

export interface Localized {
  de: string;
  en: string;
}

const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Konstanten                                                          */
/* ------------------------------------------------------------------ */

/** h·c in eV·nm */
export const HC = 1239.84;
/** Boltzmann-Konstante in eV/K */
export const K_B = 8.617e-5;
/** Kelvin-Nullpunkt in °C */
export const T0 = 273.15;

/** Temperaturspannung U_T = k·T/e in V */
export function thermalVoltage(celsius: number): number {
  return K_B * (celsius + T0);
}

/** Photonenenergie in eV bei Wellenlänge in nm */
export function photonEnergy(nm: number): number {
  return HC / nm;
}

/** Grenzwellenlänge in nm für eine Bandlücke in eV (Infinity bei 0) */
export function cutoffWavelength(gap: number): number {
  return gap > 0 ? HC / gap : Infinity;
}

/* ------------------------------------------------------------------ */
/* Stoffe                                                              */
/* ------------------------------------------------------------------ */

export type MaterialId = 'cu' | 'si' | 'ge' | 'gaas' | 'sic' | 'diamant' | 'quarz';
export type MaterialClass = 'conductor' | 'semiconductor' | 'insulator';

export interface Material {
  id: MaterialId;
  name: Localized;
  /** Bandlücke bei 300 K in eV (0: Bänder überlappen) */
  gap: number;
  cls: MaterialClass;
  note: Localized;
}

export const MATERIALS: Record<MaterialId, Material> = {
  cu: { id: 'cu', name: L('Kupfer', 'copper'), gap: 0, cls: 'conductor', note: L('Bänder überlappen: viele freie Elektronen', 'bands overlap: many free electrons') },
  si: { id: 'si', name: L('Silicium', 'silicon'), gap: 1.12, cls: 'semiconductor', note: L('Grundstoff von Chips und Solarzellen', 'basis of chips and solar cells') },
  ge: { id: 'ge', name: L('Germanium', 'germanium'), gap: 0.66, cls: 'semiconductor', note: L('kleine Bandlücke, früher in Transistoren', 'small band gap, used in early transistors') },
  gaas: { id: 'gaas', name: L('Galliumarsenid', 'gallium arsenide'), gap: 1.42, cls: 'semiconductor', note: L('Solarzellen im Weltraum, Laserdioden', 'solar cells in space, laser diodes') },
  sic: { id: 'sic', name: L('Siliciumcarbid', 'silicon carbide'), gap: 3.26, cls: 'semiconductor', note: L('große Bandlücke, für hohe Spannungen', 'wide band gap, for high voltages') },
  diamant: { id: 'diamant', name: L('Diamant', 'diamond'), gap: 5.47, cls: 'insulator', note: L('sehr große Bandlücke: Isolator', 'very wide band gap: insulator') },
  quarz: { id: 'quarz', name: L('Quarzglas', 'fused quartz'), gap: 9, cls: 'insulator', note: L('Bandlücke etwa 9 eV: Isolator', 'band gap about 9 eV: insulator') },
};

export const MATERIAL_IDS = Object.keys(MATERIALS) as MaterialId[];

/** Bandlücke ab der ein Stoff als Isolator gilt (Schulgrenze, eV) */
export const INSULATOR_GAP = 4;

export function classify(gap: number): MaterialClass {
  if (gap <= 0) return 'conductor';
  return gap < INSULATOR_GAP ? 'semiconductor' : 'insulator';
}

/**
 * Relativer Anteil angeregter Elektronen (Modell): T^1,5 · e^(−E_g / (2kT)),
 * bezogen auf Silicium bei 25 °C (= 1). Für Leiter nicht sinnvoll (Infinity).
 */
export function relativeCarriers(gap: number, celsius: number): number {
  if (gap <= 0) return Infinity;
  const f = (g: number, c: number) => Math.pow(c + T0, 1.5) * Math.exp(-g / (2 * K_B * (c + T0)));
  return f(gap, celsius) / f(MATERIALS.si.gap, 25);
}

/** Temperaturbeiwert des Widerstands von Kupfer in 1/K */
export const ALPHA_CU = 0.0039;

/** Leitfähigkeit von Kupfer relativ zu 25 °C */
export function copperConductivity(celsius: number): number {
  return 1 / (1 + ALPHA_CU * (celsius - 25));
}

/** Zusätzliche Leitfähigkeit durch Licht (Modellwert, relativ zu Silicium bei 25 °C), sobald die Photonen die Bandlücke überwinden */
export const PHOTO_BOOST = 1000;

/** Zahl der Elektronen, die im Bild ins Leitungsband springen (0..max) */
export function excitedDots(gap: number, celsius: number, light: boolean, nm: number, max = 12): number {
  if (gap <= 0) return max;
  let n = Math.round(Math.min(max, Math.log10(1 + relativeCarriers(gap, celsius)) * 2));
  if (light && photonEnergy(nm) >= gap) n = Math.max(n, Math.min(max, n + 6));
  return Math.max(0, n);
}

/* ------------------------------------------------------------------ */
/* Photon in der Solarzelle                                            */
/* ------------------------------------------------------------------ */

export interface PhotonSplit {
  energy: number;
  /** nutzbar (Bandlücke) in eV, 0 wenn das Photon durchgeht */
  usable: number;
  /** als Wärme verloren in eV */
  heat: number;
  absorbed: boolean;
}

export function photonSplit(nm: number, gap = MATERIALS.si.gap): PhotonSplit {
  const energy = photonEnergy(nm);
  if (energy < gap) return { energy, usable: 0, heat: 0, absorbed: false };
  return { energy, usable: gap, heat: energy - gap, absorbed: true };
}

/* ------------------------------------------------------------------ */
/* Dotierung                                                           */
/* ------------------------------------------------------------------ */

export type Dopant = 'none' | 'p' | 'b';

export const VALENCE: Record<'si' | 'p' | 'b', number> = { si: 4, p: 5, b: 3 };

export interface DopingResult {
  type: 'intrinsic' | 'n' | 'p';
  freeElectrons: number;
  holes: number;
  /** Gesamtladung des Kristalls in e (immer 0) */
  charge: number;
}

/** Wirkung von count Dotieratomen im Siliciumgitter */
export function dope(dopant: Dopant, count: number): DopingResult {
  if (dopant === 'none' || count <= 0) return { type: 'intrinsic', freeElectrons: 0, holes: 0, charge: 0 };
  const extra = (VALENCE[dopant] - VALENCE.si) * count;
  // jedes Dotieratom bringt gleich viele Protonen mehr bzw. weniger mit
  const protonsExtra = extra;
  const charge = protonsExtra - extra;
  return extra > 0 ? { type: 'n', freeElectrons: extra, holes: 0, charge } : { type: 'p', freeElectrons: 0, holes: -extra, charge };
}

export interface Junction {
  /** freie Elektronen auf der n-Seite nach dem Zusammenfügen */
  electrons: number;
  /** Löcher auf der p-Seite nach dem Zusammenfügen */
  holes: number;
  /** rekombinierte Paare */
  recombined: number;
  /** feste positive Ionen in der Sperrschicht (n-Seite) */
  posIons: number;
  /** feste negative Ionen in der Sperrschicht (p-Seite) */
  negIons: number;
}

/**
 * p-n-Übergang mit gleich vielen Dotieratomen je Seite: Ein Teil der
 * Ladungsträger rekombiniert an der Grenze (Anteil share), bis das Feld
 * der festen Ionen weitere Wanderung bremst.
 */
export function junction(perSide: number, joined: boolean, share = 0.4): Junction {
  if (!joined) return { electrons: perSide, holes: perSide, recombined: 0, posIons: 0, negIons: 0 };
  const r = Math.round(perSide * share);
  return { electrons: perSide - r, holes: perSide - r, recombined: r, posIons: r, negIons: r };
}

/* ------------------------------------------------------------------ */
/* Solarzelle (ideale Diode)                                           */
/* ------------------------------------------------------------------ */

/** Zellfläche in cm² */
export const CELL_AREA = 100;
/** Kurzschlussstromdichte bei 1000 W/m² in A/cm² */
export const JSC = 0.04;
/** Leerlaufspannung bei 1000 W/m² und 25 °C in V */
export const VOC_REF = 0.68;
/** Temperaturbeiwert der Leerlaufspannung in V/K (Modell) */
export const VOC_TEMP = -0.002;

export interface CellState {
  /** Lichtstärke in W/m² */
  irradiance: number;
  /** Zelltemperatur in °C */
  celsius: number;
}

/** Lichtstrom (= Kurzschlussstrom) in A */
export function lightCurrent(s: CellState): number {
  return JSC * CELL_AREA * Math.max(0, s.irradiance) / 1000;
}

/** Sperrsättigungsstrom I_0 in A; so gewählt, dass U_L(1000 W/m², T) = VOC_REF + VOC_TEMP·(T − 25) */
export function saturationCurrent(celsius: number): number {
  const ut = thermalVoltage(celsius);
  const voc = VOC_REF + VOC_TEMP * (celsius - 25);
  return (JSC * CELL_AREA) / (Math.exp(voc / ut) - 1);
}

/** Strom in A bei Spannung U (V) */
export function cellCurrent(u: number, s: CellState): number {
  const ut = thermalVoltage(s.celsius);
  return lightCurrent(s) - saturationCurrent(s.celsius) * (Math.exp(u / ut) - 1);
}

/** Leerlaufspannung in V */
export function openCircuitVoltage(s: CellState): number {
  const il = lightCurrent(s);
  if (il <= 0) return 0;
  return thermalVoltage(s.celsius) * Math.log(il / saturationCurrent(s.celsius) + 1);
}

/** Arbeitspunkt mit Lastwiderstand R (Ω): Schnitt von I(U) mit U = R·I (Bisektion) */
export function operatingPoint(r: number, s: CellState): { u: number; i: number; p: number } {
  const voc = openCircuitVoltage(s);
  if (voc <= 0) return { u: 0, i: 0, p: 0 };
  if (r <= 0) {
    const i = lightCurrent(s);
    return { u: 0, i, p: 0 };
  }
  if (!Number.isFinite(r)) return { u: voc, i: 0, p: 0 };
  let lo = 0;
  let hi = voc;
  for (let k = 0; k < 80; k++) {
    const mid = (lo + hi) / 2;
    if (cellCurrent(mid, s) - mid / r > 0) lo = mid;
    else hi = mid;
  }
  const u = (lo + hi) / 2;
  const i = Math.max(0, cellCurrent(u, s));
  return { u, i, p: u * i };
}

/** Punkt größter Leistung (Goldener-Schnitt-Suche) */
export function maxPowerPoint(s: CellState): { u: number; i: number; p: number; r: number } {
  const voc = openCircuitVoltage(s);
  if (voc <= 0) return { u: 0, i: 0, p: 0, r: 0 };
  let a = 0;
  let b = voc;
  const g = (Math.sqrt(5) - 1) / 2;
  const pw = (u: number) => u * cellCurrent(u, s);
  for (let k = 0; k < 100; k++) {
    const c = b - g * (b - a);
    const d = a + g * (b - a);
    if (pw(c) > pw(d)) b = d;
    else a = c;
  }
  const u = (a + b) / 2;
  const i = cellCurrent(u, s);
  return { u, i, p: u * i, r: u / i };
}

/** Füllfaktor P_max / (U_L · I_K) */
export function fillFactor(s: CellState): number {
  const voc = openCircuitVoltage(s);
  const isc = lightCurrent(s);
  return voc > 0 && isc > 0 ? maxPowerPoint(s).p / (voc * isc) : 0;
}

/** eingestrahlte Leistung auf die Zelle in W */
export function incidentPower(irradiance: number): number {
  return (irradiance * CELL_AREA) / 1e4;
}

/** Wirkungsgrad (0..1) bei Leistung p (W) */
export function efficiency(p: number, irradiance: number): number {
  const pin = incidentPower(irradiance);
  return pin > 0 ? p / pin : 0;
}
