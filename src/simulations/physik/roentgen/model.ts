/**
 * Röntgenstrahlung: Röhre (Energiebilanz), Bremsspektrum (Kramers), Duane-Hunt-Grenze,
 * charakteristische Linien, Moseley-Näherung, Bragg-Reflexion, Schwächung in Material
 * und Compton-Streuung. Nur Rechenlogik, keine Zeichnung.
 *
 * Quellen:
 *  - h, c, e: exakte SI-Werte (SI seit 2019). m_e·c², Compton-Wellenlänge, Rydberg-Energie: CODATA.
 *  - Linienenergien (Kα1, Kβ1) und K-Kanten: X-Ray Data Booklet, Tab. 1-1/1-2 (LBNL).
 *  - Massenschwächungskoeffizienten und Dichten: NIST XAAMDI (Hubbell & Seltzer),
 *    Knochen und Weichteilgewebe nach ICRU-44.
 *  - Gitterabstände: Gitterkonstanten von LiF, NaCl, KBr aus Tabellenwerken.
 * ENTWURF: Die Messwerte (Linien, Kanten, Schwächungskoeffizienten, Gitterabstände)
 * und die Faustformel zum Wirkungsgrad sind aus dem Fachwissen übernommen und konnten
 * beim Bau nicht an einer erreichbaren Quelle nachgeschlagen werden.
 */

/* ---------------- Naturkonstanten ---------------- */

export const H_PLANCK = 6.62607015e-34;
export const C_LIGHT = 299792458;
export const E_CHARGE = 1.602176634e-19;
/** h·c in keV·pm (= 1239,842 eV·nm). */
export const HC = (H_PLANCK * C_LIGHT) / E_CHARGE / 1e-9;
/** Ruheenergie des Elektrons in keV. */
export const ME_C2 = 510.999;
/** Compton-Wellenlänge des Elektrons h/(m_e·c) in pm. */
export const LAMBDA_C = 2.42631;
/** Rydberg-Energie in eV. */
export const RYDBERG = 13.605693;

const DEG = Math.PI / 180;

/** Endliche Zahl im Bereich, sonst `fallback` (schützt vor kaputten Links). */
export function bounded(x: unknown, min: number, max: number, fallback: number): number {
  const n = Number(x);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

/* ---------------- Anoden ---------------- */

export type AnodeId = 'cu' | 'mo' | 'ag' | 'w';

export interface Anode {
  id: AnodeId;
  symbol: string;
  Z: number;
  /** Kα1-Energie in keV. */
  Ka: number;
  /** Kβ1-Energie in keV. */
  Kb: number;
  /** Bindungsenergie der K-Schale in keV. */
  K: number;
}

export const ANODES: Record<AnodeId, Anode> = {
  cu: { id: 'cu', symbol: 'Cu', Z: 29, Ka: 8.048, Kb: 8.905, K: 8.979 },
  mo: { id: 'mo', symbol: 'Mo', Z: 42, Ka: 17.479, Kb: 19.608, K: 20.0 },
  ag: { id: 'ag', symbol: 'Ag', Z: 47, Ka: 22.163, Kb: 24.942, K: 25.514 },
  w: { id: 'w', symbol: 'W', Z: 74, Ka: 59.318, Kb: 67.244, K: 69.525 },
};

export const anodeOf = (id: unknown): Anode => ANODES[id as AnodeId] ?? ANODES.mo;

/** Anodenstrom je Heizstufe in mA (Beispielwerte, keine Kennlinie). */
export const HEATING: Record<string, number> = { off: 0, low: 5, mid: 10, high: 20 };
export const currentOf = (hz: unknown): number => HEATING[String(hz)] ?? HEATING.mid!;

/* ---------------- Elektron in der Röhre ---------------- */

/** Bewegungsenergie beim Aufprall in keV (Spannung in kV): E = e·U. */
export const electronEnergy = (U: number): number => U;

/** Geschwindigkeit als Bruchteil von c, relativistisch. */
export function betaRel(U: number): number {
  const g = 1 + U / ME_C2;
  return Math.sqrt(1 - 1 / (g * g));
}

/** Zum Vergleich: klassische Rechnung ½·m·v² = e·U (liegt zu hoch). */
export const betaClassic = (U: number): number => Math.sqrt((2 * U) / ME_C2);

/** Wirkungsgrad der Erzeugung von Bremsstrahlung: η ≈ 1,1·10⁻⁹ V⁻¹·Z·U (Faustformel, Entwurf). */
export const EFFICIENCY_K = 1.1e-9;
export const efficiency = (U: number, Z: number): number => EFFICIENCY_K * Z * U * 1000;

export interface PowerBalance {
  /** Zugeführte elektrische Leistung U·I in W. */
  input: number;
  /** Röntgenstrahlung in W. */
  xray: number;
  /** Wärme in der Anode in W. */
  heat: number;
  eta: number;
  /** Elektronen je Sekunde. */
  electrons: number;
}

/** Leistungsbilanz: U in kV, I in mA, also U·I direkt in Watt. */
export function powerBalance(U: number, I: number, Z: number): PowerBalance {
  const input = U * I;
  const eta = efficiency(U, Z);
  const xray = input * eta;
  return { input, xray, heat: input - xray, eta, electrons: (I * 1e-3) / E_CHARGE };
}

/* ---------------- Spektrum ---------------- */

/** Kurzwellige Grenze (Duane-Hunt): λ_min = h·c/(e·U), Ergebnis in pm. */
export const lambdaMin = (U: number): number => HC / U;
/** Wellenlänge in pm zu einer Photonenenergie in keV (und umgekehrt: dieselbe Formel). */
export const lambdaOf = (E: number): number => HC / E;
export const energyOf = (lambda: number): number => HC / lambda;

/**
 * Bremsspektrum nach Kramers je Wellenlänge (relativ):
 * I_λ ∝ Z·(1/λ_min − 1/λ)/λ². Das Maximum liegt bei 1,5·λ_min.
 */
export function bremsLambda(lambda: number, U: number, Z: number): number {
  const lm = lambdaMin(U);
  if (!(lambda > lm)) return 0;
  return (Z * (1 / lm - 1 / lambda)) / (lambda * lambda);
}

/** Dasselbe Spektrum je Energie (relativ): I_E ∝ Z·(E_max − E), eine Gerade. */
export function bremsEnergy(E: number, U: number, Z: number): number {
  return E > 0 && E < U ? Z * (U - E) : 0;
}

/** Gibt es die K-Linien? Erst wenn e·U über der Bindungsenergie der K-Schale liegt. */
export const hasLines = (U: number, a: Anode): boolean => U > a.K;

/** Stärke der Linien (schematisch): wächst oberhalb der Schwelle, gedeckelt. */
export function lineStrength(U: number, a: Anode): number {
  return hasLines(U, a) ? Math.min(U / a.K - 1, 1.5) : 0;
}

/** Halbe Breite der gezeichneten Linien: 1 % der Lage (nur zur Darstellung). */
const lineWidthOf = (x0: number): number => 0.01 * x0;
const bell = (x: number, x0: number): number => Math.exp(-((x - x0) ** 2) / (2 * lineWidthOf(x0) ** 2));

/** Höhe der Kα-Linie gegen das Maximum des Bremsspektrums (schematisch). */
const LINE_GAIN = 2.2;
/** Verhältnis Kβ zu Kα (schematisch). */
const KB_RATIO = 0.22;

/** Maximum des Kramers-Spektrums je Wellenlänge (liegt bei 1,5·λ_min). */
export function bremsPeak(U: number, Z: number): number {
  return bremsLambda(1.5 * lambdaMin(U), U, Z);
}

/** Gesamtspektrum je Wellenlänge inklusive Linien (relativ, Strom I in mA). */
export function spectrumLambda(lambda: number, U: number, a: Anode, I = 10): number {
  let v = bremsLambda(lambda, U, a.Z);
  const s = lineStrength(U, a);
  if (s > 0) {
    const h = LINE_GAIN * s * bremsPeak(U, a.Z);
    v += h * bell(lambda, lambdaOf(a.Ka)) + KB_RATIO * h * bell(lambda, lambdaOf(a.Kb));
  }
  return (v * I) / 10;
}

/** Gesamtspektrum je Energie inklusive Linien (relativ, Strom I in mA). */
export function spectrumEnergy(E: number, U: number, a: Anode, I = 10): number {
  let v = bremsEnergy(E, U, a.Z);
  const s = lineStrength(U, a);
  if (s > 0) {
    const h = LINE_GAIN * s * a.Z * (U / 2);
    v += h * bell(E, a.Ka) + KB_RATIO * h * bell(E, a.Kb);
  }
  return (v * I) / 10;
}

/** h aus einer gemessenen Grenzwellenlänge: h = e·U·λ_min/c (U in kV, λ in pm). */
export function planckFrom(U: number, lambdaPm: number): number {
  return (E_CHARGE * U * 1000 * lambdaPm * 1e-12) / C_LIGHT;
}

/* ---------------- Moseley ---------------- */

export interface Element {
  Z: number;
  symbol: string;
  de: string;
  en: string;
  /** Gemessene Kα1-Energie in keV. */
  Ka: number;
}

const el = (Z: number, symbol: string, de: string, en: string, Ka: number): Element => ({ Z, symbol, de, en, Ka });

export const ELEMENTS: readonly Element[] = [
  el(20, 'Ca', 'Calcium', 'calcium', 3.692),
  el(22, 'Ti', 'Titan', 'titanium', 4.511),
  el(24, 'Cr', 'Chrom', 'chromium', 5.415),
  el(25, 'Mn', 'Mangan', 'manganese', 5.899),
  el(26, 'Fe', 'Eisen', 'iron', 6.404),
  el(27, 'Co', 'Cobalt', 'cobalt', 6.93),
  el(28, 'Ni', 'Nickel', 'nickel', 7.478),
  el(29, 'Cu', 'Kupfer', 'copper', 8.048),
  el(30, 'Zn', 'Zink', 'zinc', 8.639),
  el(32, 'Ge', 'Germanium', 'germanium', 9.886),
  el(34, 'Se', 'Selen', 'selenium', 11.222),
  el(38, 'Sr', 'Strontium', 'strontium', 14.165),
  el(40, 'Zr', 'Zirconium', 'zirconium', 15.775),
  el(42, 'Mo', 'Molybdän', 'molybdenum', 17.479),
  el(47, 'Ag', 'Silber', 'silver', 22.163),
  el(50, 'Sn', 'Zinn', 'tin', 25.271),
  el(56, 'Ba', 'Barium', 'barium', 32.194),
  el(74, 'W', 'Wolfram', 'tungsten', 59.318),
  el(79, 'Au', 'Gold', 'gold', 68.804),
  el(82, 'Pb', 'Blei', 'lead', 74.969),
];

export const elementByZ = (Z: number): Element | undefined => ELEMENTS.find((e) => e.Z === Z);

/** Moseley-Näherung für Kα: E ≈ R_y·(1 − 1/4)·(Z − 1)², Ergebnis in keV. */
export const moseleyKa = (Z: number): number => (RYDBERG * 0.75 * (Z - 1) ** 2) / 1000;

/** Ordnungszahl aus der Kα-Energie nach derselben Näherung (nicht ganzzahlig). */
export const moseleyZ = (E: number): number => 1 + Math.sqrt((E * 1000) / (RYDBERG * 0.75));

/** Abweichung der Näherung vom Messwert in Prozent (negativ: Näherung zu klein). */
export const moseleyError = (e: Element): number => ((moseleyKa(e.Z) - e.Ka) / e.Ka) * 100;

/** Unbekannte Proben der Ansicht „Moseley“: Nummer 1…N wählt ein Element. */
export const PROBES: readonly number[] = [26, 29, 30, 38, 47, 24, 28, 56, 82, 40];
export const probeElement = (nr: number): Element => elementByZ(PROBES[(bounded(Math.floor(nr), 1, PROBES.length, 1) - 1) % PROBES.length]!)!;

/** Element mit der nächstliegenden gemessenen Kα-Energie. */
export function identify(E: number): Element {
  return ELEMENTS.reduce((best, e) => (Math.abs(e.Ka - E) < Math.abs(best.Ka - E) ? e : best), ELEMENTS[0]!);
}

/* ---------------- Bragg ---------------- */

export type CrystalId = 'lif' | 'nacl' | 'kbr';

export interface Crystal {
  id: CrystalId;
  formula: string;
  /** Abstand der (200)-Ebenen in pm. */
  d: number;
}

export const CRYSTALS: Record<CrystalId, Crystal> = {
  lif: { id: 'lif', formula: 'LiF', d: 201.4 },
  nacl: { id: 'nacl', formula: 'NaCl', d: 282.0 },
  kbr: { id: 'kbr', formula: 'KBr', d: 330.0 },
};

export const crystalOf = (id: unknown): Crystal => CRYSTALS[id as CrystalId] ?? CRYSTALS.lif;

/** Gangunterschied der an zwei Nachbarebenen reflektierten Wellen: Δs = 2d·sin θ (pm). */
export const pathDifference = (thetaDeg: number, d: number): number => 2 * d * Math.sin(thetaDeg * DEG);

/** Bragg-Bedingung nach λ: λ = 2d·sin θ / n. */
export const braggLambda = (thetaDeg: number, d: number, n = 1): number => pathDifference(thetaDeg, d) / n;

/** Glanzwinkel zu λ in Grad, `null` wenn n·λ > 2d. */
export function braggAngle(lambda: number, d: number, n = 1): number | null {
  const s = (n * lambda) / (2 * d);
  return s > 1 ? null : Math.asin(s) / DEG;
}

/** Relative Stärke der Ordnungen (schematisch). */
export const ORDER_WEIGHT: readonly number[] = [1, 0.3, 0.12];

/** Zählrate beim Drehkristall (relativ): Summe der Ordnungen 1 bis 3. */
export function counterRate(thetaDeg: number, d: number, U: number, a: Anode, I = 10): number {
  return ORDER_WEIGHT.reduce((s, w, i) => s + w * spectrumLambda(braggLambda(thetaDeg, d, i + 1), U, a, I), 0);
}

/** Amplitude der Summe zweier Wellen mit Gangunterschied Δs: |cos(π·Δs/λ)|. */
export const twoWaveAmplitude = (path: number, lambda: number): number => Math.abs(Math.cos((Math.PI * path) / lambda));

/* ---------------- Schwächung ---------------- */

/** Photonenenergien in keV, für die Werte vorliegen (keine Zwischenwerte). */
export const ENERGIES = [20, 30, 40, 50, 60, 80, 100, 150] as const;
export type Energy = (typeof ENERGIES)[number];
export const energyChoice = (x: unknown): Energy => (ENERGIES.includes(Number(x) as Energy) ? (Number(x) as Energy) : 60);

export type Material = 'air' | 'water' | 'tissue' | 'bone' | 'aluminium' | 'lead';

/** Dichte in g/cm³. */
export const DENSITY: Record<Material, number> = { air: 0.001205, water: 1.0, tissue: 1.06, bone: 1.92, aluminium: 2.699, lead: 11.35 };

/** Massenschwächungskoeffizient μ/ρ in cm²/g je Energie aus `ENERGIES`. */
export const MASS_ATT: Record<Material, readonly number[]> = {
  air: [0.7779, 0.3538, 0.2485, 0.208, 0.1875, 0.1662, 0.1541, 0.1356],
  water: [0.8096, 0.3756, 0.2683, 0.2269, 0.2059, 0.1837, 0.1707, 0.1505],
  tissue: [0.8205, 0.379, 0.2688, 0.2264, 0.2048, 0.1823, 0.1693, 0.1492],
  bone: [4.001, 1.331, 0.6655, 0.4242, 0.3148, 0.2229, 0.1855, 0.148],
  aluminium: [3.441, 1.128, 0.5685, 0.3681, 0.2778, 0.2018, 0.1704, 0.1378],
  lead: [86.36, 30.32, 14.36, 8.041, 5.021, 2.419, 5.549, 2.014],
};

/** Linearer Schwächungskoeffizient μ in 1/cm. */
export function muOf(m: Material, E: Energy): number {
  return MASS_ATT[m][ENERGIES.indexOf(E)]! * DENSITY[m];
}

/** Durchgelassener Anteil I/I₀ = e^(−μ·d), d in cm. */
export const transmission = (mu: number, d: number): number => Math.exp(-mu * d);

/** Halbwertsdicke in cm. */
export const halfValue = (mu: number): number => Math.LN2 / mu;

export type Obstacle = 'none' | 'al' | 'pb' | 'air';
export const OBSTACLE_MATERIAL: Record<Exclude<Obstacle, 'none'>, Material> = { al: 'aluminium', pb: 'lead', air: 'air' };

export interface Phantom {
  energy: Energy;
  /** Gesamtdicke (Weichteile, quer zum Strahl) in cm. */
  thickness: number;
  /** Knochendicke darin in cm. */
  bone: number;
  obstacle: Obstacle;
  /** Dicke des zusätzlichen Gegenstands in cm. */
  obstacleThickness: number;
}

/** Halbe Breite des Arms auf der Bildachse (Bereich −1…1) und Lagen der Teile. */
export const ARM_HALF = 0.75;
export const BONE_CENTERS = [-0.28, 0.28] as const;
export const BONE_HALF = 0.16;
export const OBSTACLE_RANGE = [0.5, 0.68] as const;

export interface Layer {
  material: Material;
  d: number;
}

/**
 * Schichten längs eines Strahls an der Bildposition x (−1…1): Weichteile (Kreisquerschnitt),
 * darin zwei Knochen und gegebenenfalls ein Gegenstand (Plättchen oder Lufteinschluss).
 */
export function layersAt(p: Phantom, x: number): Layer[] {
  if (Math.abs(x) >= ARM_HALF) return [];
  let tissue = p.thickness * Math.sqrt(1 - (x / ARM_HALF) ** 2);
  const out: Layer[] = [];
  let bone = 0;
  for (const c of BONE_CENTERS) {
    const u = (x - c) / BONE_HALF;
    if (Math.abs(u) < 1) bone += p.bone * Math.sqrt(1 - u * u);
  }
  bone = Math.min(bone, tissue);
  tissue -= bone;
  if (bone > 0) out.push({ material: 'bone', d: bone });
  const inObstacle = p.obstacle !== 'none' && x >= OBSTACLE_RANGE[0] && x <= OBSTACLE_RANGE[1];
  if (inObstacle) {
    const material = OBSTACLE_MATERIAL[p.obstacle as Exclude<Obstacle, 'none'>];
    // Lufteinschluss ersetzt Gewebe, Metallplättchen liegen zusätzlich auf dem Arm.
    const d = p.obstacle === 'air' ? Math.min(p.obstacleThickness, tissue) : p.obstacleThickness;
    if (p.obstacle === 'air') tissue -= d;
    out.push({ material, d });
  }
  if (tissue > 0) out.push({ material: 'tissue', d: tissue });
  return out;
}

/** Durchlass an der Bildposition x. */
export function imageAt(p: Phantom, x: number): number {
  return Math.exp(-layersAt(p, x).reduce((s, l) => s + muOf(l.material, p.energy) * l.d, 0));
}

export interface Contrast {
  tissue: number;
  bone: number;
  /** (I_Gewebe − I_Knochen)/I_Gewebe. */
  contrast: number;
}

/** Vergleich: Strahl nur durch Gewebe der Dicke D gegen Strahl mit Knochenanteil b. */
export function contrastOf(E: Energy, D: number, b: number): Contrast {
  const t = transmission(muOf('tissue', E), D);
  const part = Math.min(b, D);
  const bone = Math.exp(-(muOf('tissue', E) * (D - part) + muOf('bone', E) * part));
  return { tissue: t, bone, contrast: (t - bone) / t };
}

/* ---------------- Compton ---------------- */

/** λ' = λ + λ_C·(1 − cos φ), alles in pm. */
export const comptonShift = (phiDeg: number): number => LAMBDA_C * (1 - Math.cos(phiDeg * DEG));
export const comptonLambda = (lambda: number, phiDeg: number): number => lambda + comptonShift(phiDeg);

/** Energie des Rückstoßelektrons in keV. */
export const comptonElectron = (lambda: number, phiDeg: number): number => energyOf(lambda) - energyOf(comptonLambda(lambda, phiDeg));

/** Winkel des Rückstoßelektrons gegen die Einfallsrichtung (Impulserhaltung), in Grad. */
export function recoilAngle(lambda: number, phiDeg: number): number {
  const l2 = comptonLambda(lambda, phiDeg);
  const phi = phiDeg * DEG;
  const px = 1 / lambda - Math.cos(phi) / l2;
  const py = Math.sin(phi) / l2;
  return Math.atan2(py, px) / DEG;
}
