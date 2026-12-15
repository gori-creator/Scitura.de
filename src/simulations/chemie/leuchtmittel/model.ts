/**
 * Rechenlogik „Leuchtmittel“ (Nr. 98, Welle 6, schlank): Vergleich von
 * Glühlampe, Halogenlampe, Leuchtstofflampe und LED bei gleichem Lichtstrom
 * (Leistung, Lichtausbeute, Lebensdauer, Energie und CO₂ im Jahr), Spektren
 * (Planck für Temperaturstrahler, vereinfachte Linien und Banden für
 * Leuchtstofflampe und LED), Augenempfindlichkeit V(λ) als Gauß-Näherung,
 * Wiensches Verschiebungsgesetz, Photonenenergie und LED-Farbe aus der
 * Bandlücke.
 *
 * Lampenwerte sind typische Handelswerte (806 lm), gerundet. Prüfwerte von
 * Hand im Steckbrief `docs/chemie/steckbriefe/leuchtmittel.md`.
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
/** Wiensche Konstante in nm·K */
export const WIEN = 2.8978e6;
/** photometrisches Strahlungsäquivalent in lm/W */
export const KM = 683;
/** sichtbarer Bereich in nm */
export const VIS_MIN = 380;
export const VIS_MAX = 780;

const H = 6.62607015e-34;
const C = 2.99792458e8;
const K = 1.380649e-23;

/** Photonenenergie in eV */
export function photonEnergy(nm: number): number {
  return HC / nm;
}

/** Wellenlänge in nm aus Energie in eV */
export function wavelengthFromEnergy(ev: number): number {
  return HC / ev;
}

/** Maximum der Planck-Kurve (Wellenlängendarstellung) in nm */
export function wienPeak(kelvin: number): number {
  return WIEN / kelvin;
}

/** spektrale Strahldichte nach Planck (W·sr⁻¹·m⁻³), λ in nm */
export function planck(nm: number, kelvin: number): number {
  const l = nm * 1e-9;
  return (2 * H * C * C) / Math.pow(l, 5) / (Math.exp((H * C) / (l * K * kelvin)) - 1);
}

/** Augenempfindlichkeit für Tagsehen V(λ), Gauß-Näherung (0..~1) */
export function eyeSensitivity(nm: number): number {
  const x = nm / 1000;
  return 1.019 * Math.exp(-285.4 * (x - 0.559) * (x - 0.559));
}

/* ------------------------------------------------------------------ */
/* Spektren                                                            */
/* ------------------------------------------------------------------ */

export type SpectrumId = 'gluehlampe' | 'halogen' | 'sonne' | 'leuchtstoff' | 'ledweiss' | 'ledrot' | 'ledgruen' | 'ledblau';

interface Peak {
  nm: number;
  sigma: number;
  weight: number;
}

const g = (x: number, p: Peak) => p.weight * Math.exp(-0.5 * ((x - p.nm) / p.sigma) ** 2);

/** Quecksilber: UV-Linie 254 nm und sichtbare Linien (NIST, gerundet) */
export const HG_LINES = [254, 405, 436, 546, 578];

const PEAKS: Record<'leuchtstoff' | 'ledweiss' | 'ledrot' | 'ledgruen' | 'ledblau', Peak[]> = {
  // Leuchtstofflampe: sichtbare Hg-Linien + Leuchtstoffbanden (Dreibanden), UV wird im Leuchtstoff umgewandelt
  leuchtstoff: [
    { nm: 405, sigma: 4, weight: 0.1 },
    { nm: 436, sigma: 4, weight: 0.3 },
    { nm: 546, sigma: 4, weight: 0.5 },
    { nm: 578, sigma: 4, weight: 0.2 },
    { nm: 450, sigma: 12, weight: 0.6 },
    { nm: 545, sigma: 10, weight: 0.9 },
    { nm: 611, sigma: 8, weight: 1.0 },
  ],
  ledweiss: [
    { nm: 450, sigma: 10, weight: 1.0 },
    { nm: 565, sigma: 45, weight: 1.6 },
  ],
  ledrot: [{ nm: 629, sigma: 9, weight: 1 }],
  ledgruen: [{ nm: 525, sigma: 14, weight: 1 }],
  ledblau: [{ nm: 456, sigma: 10, weight: 1 }],
};

export const SPECTRA: Record<SpectrumId, { name: Localized; kelvin?: number }> = {
  gluehlampe: { name: L('Glühlampe', 'incandescent lamp'), kelvin: 2700 },
  halogen: { name: L('Halogenlampe', 'halogen lamp'), kelvin: 3000 },
  sonne: { name: L('Sonne', 'sun'), kelvin: 5800 },
  leuchtstoff: { name: L('Leuchtstofflampe', 'fluorescent lamp') },
  ledweiss: { name: L('LED weiß', 'white LED') },
  ledrot: { name: L('LED rot', 'red LED') },
  ledgruen: { name: L('LED grün', 'green LED') },
  ledblau: { name: L('LED blau', 'blue LED') },
};

export function isThermal(id: SpectrumId): boolean {
  return SPECTRA[id].kelvin !== undefined;
}

/**
 * Spektrum (relative Einheiten) bei λ in nm. Temperaturstrahler mit eigener
 * Temperatur (kelvin überschreibt den Standardwert).
 */
export function spectrum(id: SpectrumId, nm: number, kelvin?: number): number {
  const t = kelvin ?? SPECTRA[id].kelvin;
  if (t !== undefined) return planck(nm, t);
  let s = 0;
  for (const p of PEAKS[id as keyof typeof PEAKS]) s += g(nm, p);
  return s;
}

/** Integral (Summe mit Schritt 1 nm) über [a, b] */
function integrate(f: (nm: number) => number, a: number, b: number): number {
  let s = 0;
  for (let x = a; x <= b; x += 1) s += f(x);
  return s;
}

/** Anteil der Strahlung im sichtbaren Bereich eines Temperaturstrahlers (0..1) */
export function visibleFraction(kelvin: number): number {
  const tot = integrate((x) => planck(x, kelvin), 100, 30000);
  return integrate((x) => planck(x, kelvin), VIS_MIN, VIS_MAX) / tot;
}

/** Lichtausbeute der gesamten Strahlung eines Temperaturstrahlers in lm/W */
export function thermalEfficacy(kelvin: number): number {
  const tot = integrate((x) => planck(x, kelvin), 100, 30000);
  return (KM * integrate((x) => planck(x, kelvin) * eyeSensitivity(x), VIS_MIN, VIS_MAX)) / tot;
}

/** Lichtausbeute des sichtbaren Teils eines Spektrums in lm/W (Strahlung) */
export function visibleEfficacy(id: SpectrumId, kelvin?: number): number {
  const vis = integrate((x) => spectrum(id, x, kelvin), VIS_MIN, VIS_MAX);
  return (KM * integrate((x) => spectrum(id, x, kelvin) * eyeSensitivity(x), VIS_MIN, VIS_MAX)) / vis;
}

/* ------------------------------------------------------------------ */
/* Lampen                                                              */
/* ------------------------------------------------------------------ */

export type LampId = 'gluehlampe' | 'halogen' | 'leuchtstoff' | 'led';

export interface Lamp {
  id: LampId;
  name: Localized;
  /** elektrische Leistung in W */
  watt: number;
  /** Lebensdauer in h */
  life: number;
  /** Art der Lichterzeugung */
  kind: 'thermal' | 'gas' | 'semiconductor';
  spectrum: SpectrumId;
  mercury: boolean;
}

/** Lichtstrom aller Lampen in lm (Ersatz für 60-W-Glühlampe) */
export const LUMEN = 806;

export const LAMPS: Record<LampId, Lamp> = {
  gluehlampe: { id: 'gluehlampe', name: L('Glühlampe', 'incandescent lamp'), watt: 60, life: 1000, kind: 'thermal', spectrum: 'gluehlampe', mercury: false },
  halogen: { id: 'halogen', name: L('Halogenlampe', 'halogen lamp'), watt: 52, life: 2000, kind: 'thermal', spectrum: 'halogen', mercury: false },
  leuchtstoff: { id: 'leuchtstoff', name: L('Leuchtstofflampe', 'fluorescent lamp'), watt: 14, life: 10000, kind: 'gas', spectrum: 'leuchtstoff', mercury: true },
  led: { id: 'led', name: L('LED-Lampe', 'LED lamp'), watt: 8, life: 15000, kind: 'semiconductor', spectrum: 'ledweiss', mercury: false },
};

export const LAMP_IDS = Object.keys(LAMPS) as LampId[];

/** Lichtausbeute in lm/W */
export function efficacy(id: LampId): number {
  return LUMEN / LAMPS[id].watt;
}

/** Anteil sichtbares Licht an der elektrischen Leistung (Modell, 0..1) */
export function lightShare(id: LampId): number {
  return efficacy(id) / visibleEfficacy(LAMPS[id].spectrum);
}

/** Energie im Jahr in kWh */
export function energyPerYear(id: LampId, hoursPerDay: number): number {
  return (LAMPS[id].watt * hoursPerDay * 365) / 1000;
}

/** CO₂ im Jahr in kg bei gCo2PerKwh */
export function co2PerYear(id: LampId, hoursPerDay: number, gCo2PerKwh: number): number {
  return (energyPerYear(id, hoursPerDay) * gCo2PerKwh) / 1000;
}

/** Lampe mit dem geringsten Verbrauch */
export function mostEfficient(): LampId {
  return LAMP_IDS.reduce((a, b) => (LAMPS[b].watt < LAMPS[a].watt ? b : a));
}

/** Verhältnis Leistung Glühlampe : Leistung einer Lampe */
export function powerRatio(id: LampId): number {
  return LAMPS.gluehlampe.watt / LAMPS[id].watt;
}

/* ------------------------------------------------------------------ */
/* Glühdraht und LED                                                   */
/* ------------------------------------------------------------------ */

/** Halogen-Kreisprozess, vereinfacht (Eingabe für Anzeige und Bilanztest) */
export const HALOGEN_EQ = 'W + 2 Br2 -> WBr4';

/** Schmelztemperatur von Wolfram in °C */
export const TUNGSTEN_MELT = 3422;

/** Drahttemperatur in K aus relativem Strom (0..1), Modell: 300 K … 3000 K, T ~ I^0,8 */
export function filamentKelvin(current: number): number {
  const c = Math.min(1, Math.max(0, current));
  return 300 + 2700 * Math.pow(c, 0.8);
}

/** Glühfarbe-Stufe aus der Temperatur (für die Anzeige) */
export function glowStage(kelvin: number): 'dark' | 'darkred' | 'red' | 'orange' | 'yellow' | 'white' {
  if (kelvin < 800) return 'dark';
  if (kelvin < 1000) return 'darkred';
  if (kelvin < 1300) return 'red';
  if (kelvin < 1900) return 'orange';
  if (kelvin < 2600) return 'yellow';
  return 'white';
}

export interface LedMaterial {
  name: string;
  gap: number;
}

/** Beispiele für LED-Halbleiter (Bandlücke ≈ Photonenenergie, gerundet) */
export const LED_MATERIALS: LedMaterial[] = [
  { name: 'AlGaInP', gap: 1.97 },
  { name: 'InGaN', gap: 2.36 },
  { name: 'InGaN', gap: 2.72 },
];

/** Farbname einer Wellenlänge im Sichtbaren */
export function colorName(nm: number): Localized {
  if (nm < VIS_MIN) return L('ultraviolett', 'ultraviolet');
  if (nm < 450) return L('violett', 'violet');
  if (nm < 490) return L('blau', 'blue');
  if (nm < 560) return L('grün', 'green');
  if (nm < 590) return L('gelb', 'yellow');
  if (nm < 625) return L('orange', 'orange');
  if (nm <= VIS_MAX) return L('rot', 'red');
  return L('infrarot', 'infrared');
}

/** Wellenlänge einer LED mit Bandlücke in eV */
export function ledWavelength(gap: number): number {
  return wavelengthFromEnergy(gap);
}

/** Energie, die im Leuchtstoff als Wärme bleibt, wenn ein UV-Photon (uv nm) ein sichtbares (vis nm) erzeugt, in eV */
export function phosphorLoss(uv: number, vis: number): number {
  return photonEnergy(uv) - photonEnergy(vis);
}
