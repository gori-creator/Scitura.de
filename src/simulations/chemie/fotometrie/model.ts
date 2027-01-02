/**
 * Fotometrie: Absorptionsspektren, Lambert-Beer-Gesetz, Transmission und
 * Kalibriergerade. Reine Rechenlogik.
 */
import { joinThousands } from '../../../sim-core';

type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

export interface Dye {
  id: string;
  name: Loc;
  /** Absorptionsmaximum in nm */
  lmax: number;
  /** molarer Extinktionskoeffizient am Maximum in L/(mol·cm) (Richtwert) */
  eps: number;
  /** Breite der Bande (Standardabweichung) in nm */
  w: number;
  /** Nebenbande (Lage, relative Höhe) */
  side?: [number, number];
  /** breite, schwache Flanke (Lage, relative Höhe, Breite in nm); bestimmt die sichtbare Farbe mit */
  tail?: [number, number, number];
  /** Konzentration der Stammlösung in mol/L */
  stock: number;
  /** Einheit für die Anzeige der Konzentration */
  unit: 'mmol/L' | 'µmol/L';
  /** Farbe der Lösung (Anzeige) */
  color: string;
  colorName: Loc;
  absorbs: Loc;
}

export const DYES: Dye[] = [
  { id: 'kmno4', name: L('Kaliumpermanganat', 'potassium permanganate'), lmax: 525, eps: 2400, w: 28, side: [550, 0.75], stock: 0.5e-3, unit: 'mmol/L', color: '#8e2a8f', colorName: L('violett', 'violet'), absorbs: L('Grün', 'green') },
  { id: 'kupfer', name: L('Tetraamminkupfer(II)-Ionen', 'tetraamminecopper(II) ions'), lmax: 600, eps: 52, w: 60, stock: 25e-3, unit: 'mmol/L', color: '#2f5fd0', colorName: L('tiefblau', 'deep blue'), absorbs: L('Orange', 'orange') },
  { id: 'mblau', name: L('Methylenblau', 'methylene blue'), lmax: 664, eps: 74000, w: 22, side: [612, 0.45], tail: [585, 0.2, 50], stock: 20e-6, unit: 'µmol/L', color: '#1f6fb8', colorName: L('blau', 'blue'), absorbs: L('Rot', 'red') },
  { id: 'tartrazin', name: L('Tartrazin (E 102)', 'tartrazine (E 102)'), lmax: 427, eps: 27000, w: 38, stock: 50e-6, unit: 'µmol/L', color: '#e8c21a', colorName: L('gelb', 'yellow'), absorbs: L('Blau', 'blue') },
];

export const dyeById = (id: string): Dye => DYES.find((d) => d.id === id) ?? DYES[0]!;

/** molarer Extinktionskoeffizient bei λ (Gauß-Banden) */
export function epsilon(d: Dye, lambda: number): number {
  const g = (c: number, w: number) => Math.exp(-0.5 * ((lambda - c) / w) ** 2);
  let v = g(d.lmax, d.w);
  if (d.side) v = Math.max(v, d.side[1] * g(d.side[0], d.w));
  // weiches Maximum: kein Knick am Übergang, am Hauptmaximum praktisch unverändert
  if (d.tail) v = (v ** 10 + (d.tail[1] * g(d.tail[0], d.tail[2])) ** 10) ** 0.1;
  return d.eps * v;
}

/** Extinktion (Absorbanz) E = ε · c · d */
export const extinction = (eps: number, c: number, d: number): number => eps * c * d;
/** Transmission T = I/I₀ = 10^(−E) */
export const transmission = (E: number): number => 10 ** -E;
export const extinctionFromT = (T: number): number => -Math.log10(T);
/** Konzentration aus E: c = E / (ε · d) */
export const concentration = (E: number, eps: number, d: number): number => E / (eps * d);

/** Faktor für die Anzeige der Konzentration in der Einheit des Farbstoffs */
export const unitFactor = (d: Dye): number => (d.unit === 'mmol/L' ? 1e3 : 1e6);

/** Farbe des Lichts einer Wellenlänge (Näherung für die Anzeige) */
export function wavelengthColor(l: number): [number, number, number] {
  let r = 0;
  let g = 0;
  let b = 0;
  if (l < 440) [r, g, b] = [(440 - l) / 60, 0, 1];
  else if (l < 490) [r, g, b] = [0, (l - 440) / 50, 1];
  else if (l < 510) [r, g, b] = [0, 1, (510 - l) / 20];
  else if (l < 580) [r, g, b] = [(l - 510) / 70, 1, 0];
  else if (l < 645) [r, g, b] = [1, (645 - l) / 65, 0];
  else [r, g, b] = [1, 0, 0];
  const f = l < 420 ? 0.3 + (0.7 * (l - 380)) / 40 : l > 680 ? 0.3 + (0.7 * (750 - l)) / 70 : 1;
  return [Math.round(255 * r * f), Math.round(255 * g * f), Math.round(255 * b * f)];
}

/* ---------- Kalibrierung ---------- */

export const STANDARDS = [0, 20, 40, 60, 80, 100];
/** unbekannte Proben in % der Stammlösung */
export const SAMPLES = [37, 62, 18, 81, 49];

/** kleine, feste Messabweichung je Standard (deterministisch) */
const NOISE = [0.003, -0.006, 0.008, -0.004, 0.006, -0.007, 0.005, -0.003];

/** Streulichtanteil des Geräts: begrenzt messbare Extinktionen */
export const STRAY = 0.003;

/** gemessene (scheinbare) Extinktion mit Streulicht: weicht bei großem E nach unten ab */
export function apparent(E: number): number {
  return -Math.log10((10 ** -E + STRAY) / (1 + STRAY));
}

/** Messwert eines Standards/einer Probe (Prozent der Stammlösung) mit kleiner fester Abweichung */
export function measured(d: Dye, eps: number, pct: number, cuvette: number, k: number): number {
  const c = (d.stock * pct) / 100;
  return Math.max(0, apparent(extinction(eps, c, cuvette)) + (pct > 0 ? NOISE[k % NOISE.length]! : 0));
}

export interface Fit {
  slope: number;
  intercept: number;
  r2: number;
}

/** lineare Regression y = m·x + b */
export function linearFit(xs: number[], ys: number[]): Fit {
  const n = xs.length;
  const mx = xs.reduce((s, v) => s + v, 0) / n;
  const my = ys.reduce((s, v) => s + v, 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i]! - mx) * (ys[i]! - my);
    sxx += (xs[i]! - mx) ** 2;
    syy += (ys[i]! - my) ** 2;
  }
  const slope = sxy / sxx;
  return { slope, intercept: my - slope * mx, r2: syy > 0 ? (sxy * sxy) / (sxx * syy) : 1 };
}

/* ---------- Farbvergleich (Kolorimetrie mit dem Auge) ---------- */

/**
 * CIE-1931-Normspektralwertfunktionen, analytische Näherung nach
 * Wyman, Sloan und Shirley (2013): Summe zweiseitiger Gauß-Kurven.
 */
function lobe(l: number, mu: number, s1: number, s2: number): number {
  const s = l < mu ? s1 : s2;
  return Math.exp(-0.5 * ((l - mu) / s) ** 2);
}
export function cmf(l: number): [number, number, number] {
  return [
    1.056 * lobe(l, 599.8, 37.9, 31.0) + 0.362 * lobe(l, 442.0, 16.0, 26.7) - 0.065 * lobe(l, 501.1, 20.4, 26.2),
    0.821 * lobe(l, 568.8, 46.9, 40.5) + 0.286 * lobe(l, 530.9, 16.3, 31.1),
    1.217 * lobe(l, 437.0, 11.8, 36.0) + 0.681 * lobe(l, 459.0, 26.0, 13.8),
  ];
}

/** Farbwerte X, Y, Z der durchscheinenden Lösung, bezogen auf weißes Licht (Weiß = 1, 1, 1) */
export function solutionXYZ(d: Dye, c: number, path: number): [number, number, number] {
  let X = 0;
  let Y = 0;
  let Z = 0;
  let Xw = 0;
  let Yw = 0;
  let Zw = 0;
  for (let l = 380; l <= 750; l += 5) {
    const [x, y, z] = cmf(l);
    const T = 10 ** -extinction(epsilon(d, l), c, path);
    X += T * x;
    Y += T * y;
    Z += T * z;
    Xw += x;
    Yw += y;
    Zw += z;
  }
  return [X / Xw, Y / Yw, Z / Zw];
}

/** Farbort im CIELAB-Raum (L*, a*, b*), Weiß ist L* = 100 */
export function toLab([x, y, z]: [number, number, number]): [number, number, number] {
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

/** Farbabstand ΔE (CIE 1976) */
export function deltaE(a: [number, number, number], b: [number, number, number]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

/** sRGB-Farbe (0–255) der Lösung vor einem weißen Leuchtschirm */
export function solutionRGB(d: Dye, c: number, path: number): [number, number, number] {
  const [rx, ry, rz] = solutionXYZ(d, c, path);
  // Weiß auf D65 abbilden, dann lineares sRGB
  const X = rx * 0.95047;
  const Y = ry;
  const Z = rz * 1.08883;
  let lin = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z];
  // außerhalb des Bildschirm-Farbraums: zum Grau gleicher Helligkeit hin entsättigen statt abschneiden
  const lo = Math.min(...lin);
  if (lo < 0) {
    const k = Y / (Y - lo);
    lin = lin.map((v) => Y + k * (v - Y));
  }
  const hi = Math.max(...lin);
  if (hi > 1) lin = lin.map((v) => v / hi);
  return lin.map((v) => {
    const u = Math.min(1, Math.max(0, v));
    const s = u <= 0.0031308 ? 12.92 * u : 1.055 * u ** (1 / 2.4) - 0.055;
    return Math.round(255 * s);
  }) as [number, number, number];
}

export const rgbHex = ([r, g, b]: [number, number, number]): string => `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;

/** Leuchtschirm hinter den Röhrchen (Stofffarbe Weiß) */
export const LIGHTBOX = '#fbfaf5';
/** Rand der Glasröhrchen (Stofffarbe Glas) */
export const GLASS_EDGE = '#6b7480';

/** Schichtdicke beim Blick von der Seite (Reagenzglas) und von oben (Nessler-Rohr), in cm */
export const PATH_SIDE = 1.5;
export const PATH_TOP = 10;

/** Farbabstand, den das Auge im direkten Vergleich gerade sicher erkennt (Richtwert) */
export const EYE_DE = 3;

/** Farbabstand einer Lösung (Prozent der Stammlösung) zu reinem Wasser */
export function deltaEWater(d: Dye, pct: number, path: number): number {
  return deltaE(toLab(solutionXYZ(d, (d.stock * pct) / 100, path)), [100, 0, 0]);
}

/** Farbabstand zweier Lösungen desselben Stoffs */
export function deltaEPair(d: Dye, pct1: number, pct2: number, path: number): number {
  const lab = (pct: number) => toLab(solutionXYZ(d, (d.stock * pct) / 100, path));
  return deltaE(lab(pct1), lab(pct2));
}

/**
 * Nachweisgrenze mit dem Auge: kleinste Konzentration (in % der Stammlösung),
 * deren Farbe sich gerade um EYE_DE von Wasser unterscheidet.
 */
export function eyeLimit(d: Dye, path: number): number {
  let lo = 0;
  let hi = 1000;
  if (deltaEWater(d, hi, path) < EYE_DE) return Infinity;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (deltaEWater(d, mid, path) >= EYE_DE) hi = mid;
    else lo = mid;
  }
  return hi;
}

/** Vergleichsreihe für den Farbvergleich (Prozent der Stammlösung) */
export const COLOR_STANDARDS = [0, 20, 40, 60, 80, 100];

/** Nachbarn der Probe in der Vergleichsreihe: [darunter, darüber] */
export function bracket(pct: number): [number, number] {
  let lo = COLOR_STANDARDS[0]!;
  let hi = COLOR_STANDARDS[COLOR_STANDARDS.length - 1]!;
  for (const s of COLOR_STANDARDS) {
    if (s <= pct) lo = s;
    if (s >= pct && s < hi) hi = s;
  }
  return [lo, hi];
}

/** Standard mit der ähnlichsten Farbe zur Probe */
export function closestStandard(d: Dye, pct: number, path: number): number {
  let best = COLOR_STANDARDS[0]!;
  let bd = Infinity;
  for (const s of COLOR_STANDARDS) {
    const e = deltaEPair(d, s, pct, path);
    if (e < bd) {
      bd = e;
      best = s;
    }
  }
  return best;
}

/* ---------- Aufgaben ---------- */

export type TaskKind = 'tToE' | 'eToT' | 'conc' | 'eps' | 'double' | 'lambda' | 'colour' | 'dilute' | 'linear' | 'unit' | 'calib' | 'blank' | 'eye' | 'nessler' | 'lod';
// neue Arten nur hinten anhängen: Die Nummern in den Aufgaben-Links bleiben so gleich
export const TASK_KINDS: TaskKind[] = ['colour', 'tToE', 'lambda', 'double', 'blank', 'eToT', 'conc', 'calib', 'eps', 'dilute', 'linear', 'unit', 'eye', 'nessler', 'lod'];

export interface PhotoTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  tol: number;
  solution: Loc;
}

const pick = <T>(r: () => number, a: readonly T[]): T => a[Math.floor(r() * a.length)]!;

function shuffled(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

const de = (x: number, d: number) => x.toFixed(d).replace('.', ',');
const en = (x: number, d: number) => x.toFixed(d);

export function makeTask(kind: TaskKind, r: () => number): PhotoTask {
  switch (kind) {
    case 'tToE': {
      const T = pick(r, [10, 50, 25, 1]);
      const E = extinctionFromT(T / 100);
      return { kind, level: 1, text: L(`Eine Probe lässt ${T} % des Lichts durch. Berechne die Extinktion auf zwei Nachkommastellen.`, `A sample transmits ${T} % of the light. Calculate the absorbance to two decimal places.`), answer: Math.round(E * 100) / 100, tol: 0.011, solution: L(`E = −lg(T) = −lg(${de(T / 100, 2)}) = ${de(E, 2)}.`, `A = −lg(T) = −lg(${en(T / 100, 2)}) = ${en(E, 2)}.`) };
    }
    case 'eToT': {
      const E = pick(r, [1, 2, 0.5, 0.3]);
      const T = transmission(E) * 100;
      return { kind, level: 1, text: L(`Die Extinktion beträgt ${de(E, 1)}. Wie viel Prozent des Lichts kommen durch (auf eine Nachkommastelle)?`, `The absorbance is ${en(E, 1)}. What percentage of the light gets through (to one decimal place)?`), answer: Math.round(T * 10) / 10, tol: 0.11, solution: L(`T = 10^(−E) = 10^(−${de(E, 1)}) = ${de(T / 100, 3)}, also ${de(T, 1)} %.`, `T = 10^(−A) = 10^(−${en(E, 1)}) = ${en(T / 100, 3)}, so ${en(T, 1)} %.`) };
    }
    case 'conc': {
      const E = pick(r, [0.6, 0.48, 0.72]);
      const c = concentration(E, 2400, 1) * 1e3;
      return { kind, level: 2, text: L(`Eine Kaliumpermanganat-Lösung hat bei 525 nm in einer 1-cm-Küvette die Extinktion ${de(E, 2)} (ε = 2400 L/(mol·cm)). Berechne c in mmol/L auf drei Nachkommastellen.`, `A potassium permanganate solution has an absorbance of ${en(E, 2)} at 525 nm in a 1 cm cuvette (ε = 2400 L/(mol·cm)). Calculate c in mmol/L to three decimal places.`), answer: Math.round(c * 1000) / 1000, tol: 0.0015, solution: L(`c = E/(ε·d) = ${de(E, 2)}/(2400 · 1) mol/L = ${de(c / 1000, 6)} mol/L = ${de(c, 3)} mmol/L.`, `c = A/(ε·d) = ${en(E, 2)}/(2400 · 1) mol/L = ${en(c / 1000, 6)} mol/L = ${en(c, 3)} mmol/L.`) };
    }
    case 'eps': {
      const E = pick(r, [0.74, 0.37, 1.11]);
      const cu = E / 0.74 * 10;
      return { kind, level: 2, text: L(`Methylenblau mit c = ${de(cu, 0)} µmol/L hat bei 664 nm in einer 1-cm-Küvette E = ${de(E, 2)}. Berechne ε in L/(mol·cm).`, `Methylene blue with c = ${en(cu, 0)} µmol/L has A = ${en(E, 2)} at 664 nm in a 1 cm cuvette. Calculate ε in L/(mol·cm).`), answer: 74000, tol: 200, solution: L(`ε = E/(c·d) = ${de(E, 2)}/(${de(cu, 0)} · 10⁻⁶ mol/L · 1 cm) = 74 000 L/(mol·cm).`, `ε = A/(c·d) = ${en(E, 2)}/(${en(cu, 0)} · 10⁻⁶ mol/L · 1 cm) = 74,000 L/(mol·cm).`) };
    }
    case 'double': {
      const x = shuffled(r, L('Die Extinktion verdoppelt sich.', 'The absorbance doubles.'), [L('Die Transmission verdoppelt sich.', 'The transmission doubles.'), L('Die Extinktion halbiert sich.', 'The absorbance halves.')]);
      return { kind, level: 1, text: L('Man verwendet statt einer 1-cm- eine 2-cm-Küvette. Was passiert?', 'A 2 cm cuvette is used instead of a 1 cm one. What happens?'), ...x, tol: 0, solution: L('E = ε · c · d: Doppelte Schichtdicke, doppelte Extinktion. Die Transmission wird dagegen quadriert (z. B. 50 % → 25 %).', 'A = ε · c · d: double the path length, double the absorbance. The transmission, however, is squared (e.g. 50 % → 25 %).') };
    }
    case 'lambda': {
      const x = shuffled(r, L('beim Absorptionsmaximum', 'at the absorption maximum'), [L('bei der Farbe der Lösung', 'at the colour of the solution'), L('bei 400 nm, weil dort die Energie am größten ist', 'at 400 nm because the energy is highest there')]);
      return { kind, level: 1, text: L('Bei welcher Wellenlänge misst man für eine Kalibriergerade am besten?', 'At which wavelength is it best to measure for a calibration line?'), ...x, tol: 0, solution: L('Beim Absorptionsmaximum: Dort ist ε am größten, die Messung am empfindlichsten, und kleine Schwankungen der Wellenlänge ändern E kaum.', 'At the absorption maximum: ε is largest there, the measurement is most sensitive, and small changes in wavelength hardly change A.') };
    }
    case 'colour': {
      const x = shuffled(r, L('violett', 'violet'), [L('grün', 'green'), L('gelb', 'yellow')]);
      return { kind, level: 1, text: L('Eine Lösung absorbiert vor allem grünes Licht (um 525 nm). Welche Farbe sieht man?', 'A solution absorbs mainly green light (around 525 nm). Which colour is seen?'), ...x, tol: 0, solution: L('Violett (Purpur): Man sieht die Komplementärfarbe des absorbierten Lichts. So sieht Kaliumpermanganat-Lösung aus.', 'Violet (purple): you see the complementary colour of the absorbed light. This is what potassium permanganate solution looks like.') };
    }
    case 'dilute': {
      const f = pick(r, [2, 4, 5]);
      const E = 1.2;
      return { kind, level: 1, text: L(`Eine Lösung hat E = 1,20. Man verdünnt sie auf das ${f}-Fache des Volumens. Welche Extinktion erwartest du (zwei Nachkommastellen)?`, `A solution has A = 1.20. It is diluted to ${f} times its volume. What absorbance do you expect (two decimal places)?`), answer: Math.round((E / f) * 100) / 100, tol: 0.011, solution: L(`E ist proportional zu c: 1,20 / ${f} = ${de(E / f, 2)}.`, `A is proportional to c: 1.20 / ${f} = ${en(E / f, 2)}.`) };
    }
    case 'linear': {
      const x = shuffled(r, L('Man verdünnt die Probe und misst erneut.', 'Dilute the sample and measure again.'), [L('Man verlängert die Kalibriergerade.', 'Extend the calibration line.'), L('Man nimmt eine dickere Küvette.', 'Use a thicker cuvette.')]);
      return { kind, level: 2, text: L('Eine Probe hat E = 2,5 – weit über dem höchsten Standard (E = 1,2). Was ist richtig?', 'A sample has A = 2.5 – far above the highest standard (A = 1.2). What is correct?'), ...x, tol: 0, solution: L('Verdünnen: Lambert-Beer gilt nur für verdünnte Lösungen, und bei hoher Extinktion kommt kaum Licht an (E = 2,5 heißt 0,3 % Transmission). Man misst im kalibrierten Bereich und rechnet die Verdünnung zurück.', 'Dilute: Beer–Lambert only holds for dilute solutions, and at high absorbance hardly any light arrives (A = 2.5 means 0.3 % transmission). Measure within the calibrated range and account for the dilution.') };
    }
    case 'unit': {
      const x = shuffled(r, L('keine Einheit', 'no unit'), [L('L/(mol·cm)', 'L/(mol·cm)'), L('Prozent', 'percent')]);
      return { kind, level: 1, text: L('Welche Einheit hat die Extinktion E?', 'What unit does the absorbance A have?'), ...x, tol: 0, solution: L('Keine: E = lg(I₀/I) ist der Logarithmus eines Verhältnisses. Darum hat ε die Einheit L/(mol·cm) – sie kürzt sich mit c und d weg.', 'None: A = lg(I₀/I) is the logarithm of a ratio. That is why ε has the unit L/(mol·cm) – it cancels with c and d.') };
    }
    case 'calib': {
      const m = pick(r, [0.012, 0.024, 0.006]);
      const E = pick(r, [0.42, 0.6, 0.36]);
      const c = E / m;
      return { kind, level: 2, text: L(`Die Kalibriergerade lautet E = ${de(m, 3)} · c (c in %). Eine Probe hat E = ${de(E, 2)}. Wie viel Prozent der Stammlösung enthält sie (auf ganze Zahlen)?`, `The calibration line is A = ${en(m, 3)} · c (c in %). A sample has A = ${en(E, 2)}. What percentage of the stock solution does it contain (to whole numbers)?`), answer: Math.round(c), tol: 1, solution: L(`c = E / ${de(m, 3)} = ${de(E, 2)} / ${de(m, 3)} = ${de(c, Number.isInteger(Math.round(c * 1e6) / 1e6) ? 0 : 1)} %.`, `c = A / ${en(m, 3)} = ${en(E, 2)} / ${en(m, 3)} = ${en(c, Number.isInteger(Math.round(c * 1e6) / 1e6) ? 0 : 1)} %.`) };
    }
    case 'eye': {
      const lo = pick(r, [20, 40, 60]);
      const hi = lo + 20;
      const x = shuffled(r, L(`zwischen ${lo} % und ${hi} %, also etwa ${lo + 10} %`, `between ${lo} % and ${hi} %, so about ${lo + 10} %`), [L(`genau ${lo} %`, `exactly ${lo} %`), L(`genau ${hi} %`, `exactly ${hi} %`)]);
      return { kind, level: 1, text: L(`Eine Probe wird mit einer Vergleichsreihe (0, 20, 40, 60, 80, 100 % der Stammlösung) verglichen. Sie ist kräftiger gefärbt als ${lo} %, aber heller als ${hi} %. Was gibt man an?`, `A sample is compared with a comparison series (0, 20, 40, 60, 80, 100 % of the stock solution). It is more strongly coloured than ${lo} % but paler than ${hi} %. What is the result?`), ...x, tol: 0, solution: L(`Die Probe liegt zwischen den beiden Röhrchen: etwa ${lo + 10} % ± 10 %. Genauer geht es mit dem Auge nur mit einer feineren Vergleichsreihe – oder mit dem Fotometer.`, `The sample lies between the two tubes: about ${lo + 10} % ± 10 %. A finer comparison series – or a photometer – gives a more precise result.`) };
    }
    case 'nessler': {
      const x = shuffled(r, L('Das Licht durchläuft mehr Lösung. Die Farbe wird kräftiger, die Nachweisgrenze sinkt.', 'The light passes through more solution. The colour gets stronger and the detection limit falls.'), [L('Von oben fällt mehr Licht ins Auge.', 'More light reaches the eye from above.'), L('Die Lösung wird dadurch konzentrierter.', 'This makes the solution more concentrated.')]);
      return { kind, level: 1, text: L('Warum schaut man beim Farbvergleich sehr verdünnter Lösungen von oben durch ein langes Rohr?', 'Why do you look down through a long tube when comparing the colours of very dilute solutions?'), ...x, tol: 0, solution: L('E = ε · c · d: Bei 10 cm statt 1,5 cm Schichtdicke ist die Extinktion fast 7-mal so groß. Eine schwache Färbung wird so sichtbar. Die Konzentration ändert sich dabei nicht.', 'A = ε · c · d: with a path of 10 cm instead of 1.5 cm the absorbance is almost 7 times larger, so a faint colour becomes visible. The concentration does not change.') };
    }
    case 'lod': {
      const side = pick(r, [6, 9, 12]);
      const top = (side * PATH_SIDE) / PATH_TOP;
      return { kind, level: 2, text: L(`Von der Seite (1,5 cm) erkennt man eine Lösung ab ${side} µmol/L. Ab welcher Konzentration erkennt man sie von oben durch 10 cm Lösung? (in µmol/L, eine Nachkommastelle)`, `From the side (1.5 cm) a solution is visible from ${side} µmol/L. From which concentration is it visible looking down through 10 cm? (in µmol/L, one decimal place)`), answer: Math.round(top * 10) / 10, tol: 0.11, solution: L(`Das Auge braucht etwa dieselbe Extinktion, also dasselbe c · d: c = ${side} µmol/L · 1,5 cm / 10 cm = ${de(top, 1)} µmol/L.`, `The eye needs about the same absorbance, i.e. the same c · d: c = ${side} µmol/L · 1.5 cm / 10 cm = ${en(top, 1)} µmol/L.`) };
    }
    case 'blank': {
      const x = shuffled(r, L('Damit Licht, das Küvette und Lösungsmittel schlucken, nicht mitgemessen wird (Nullabgleich).', 'So that light absorbed by the cuvette and solvent is not counted (zero calibration).'), [L('Damit das Gerät warm wird.', 'So that the device warms up.'), L('Damit man die Wellenlänge findet.', 'To find the wavelength.')]);
      return { kind, level: 1, text: L('Warum misst man zuerst eine Küvette mit reinem Wasser (Blindprobe)?', 'Why is a cuvette with pure water (blank) measured first?'), ...x, tol: 0, solution: L('Nullabgleich: Das Gerät setzt diese Intensität als I₀. Dann zeigt E nur, was der gelöste Stoff absorbiert – nicht Glas, Wasser oder Reflexionen.', 'Zero calibration: the device takes this intensity as I₀. Then A only shows what the dissolved substance absorbs – not glass, water or reflections.') };
    }
  }
}

export function taskFor(qn: number): PhotoTask {
  const n = Math.max(1, Math.round(qn));
  let seed = (n * 7919 + 77) % 2147483647;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return makeTask(TASK_KINDS[(n - 1) % TASK_KINDS.length]!, r);
}

export function checkTask(t: PhotoTask, raw: string): boolean | null {
  raw = joinThousands(raw, t.answer);
  const v = Number(raw.trim().replace('−', '-').replace(',', '.'));
  if (raw.trim() === '' || !Number.isFinite(v)) return null;
  return Math.abs(v - t.answer) <= t.tol + 1e-9;
}
