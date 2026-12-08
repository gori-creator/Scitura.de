/**
 * Fotometrie: Absorptionsspektren, Lambert-Beer-Gesetz, Transmission und
 * Kalibriergerade. Reine Rechenlogik.
 */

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
  { id: 'kupfer', name: L('Kupfertetrammin-Ionen', 'tetraamminecopper ions'), lmax: 600, eps: 52, w: 60, stock: 25e-3, unit: 'mmol/L', color: '#2f5fd0', colorName: L('tiefblau', 'deep blue'), absorbs: L('Orange', 'orange') },
  { id: 'mblau', name: L('Methylenblau', 'methylene blue'), lmax: 664, eps: 74000, w: 22, side: [612, 0.45], stock: 20e-6, unit: 'µmol/L', color: '#1f6fb8', colorName: L('blau', 'blue'), absorbs: L('Rot', 'red') },
  { id: 'tartrazin', name: L('Tartrazin (E 102)', 'tartrazine (E 102)'), lmax: 427, eps: 27000, w: 38, stock: 50e-6, unit: 'µmol/L', color: '#e8c21a', colorName: L('gelb', 'yellow'), absorbs: L('Blau', 'blue') },
];

export const dyeById = (id: string): Dye => DYES.find((d) => d.id === id) ?? DYES[0]!;

/** molarer Extinktionskoeffizient bei λ (Gauß-Banden) */
export function epsilon(d: Dye, lambda: number): number {
  const g = (c: number, w: number) => Math.exp(-0.5 * ((lambda - c) / w) ** 2);
  let v = g(d.lmax, d.w);
  if (d.side) v = Math.max(v, d.side[1] * g(d.side[0], d.w));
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

/* ---------- Aufgaben ---------- */

export type TaskKind = 'tToE' | 'eToT' | 'conc' | 'eps' | 'double' | 'lambda' | 'colour' | 'dilute' | 'linear' | 'unit' | 'calib' | 'blank';
export const TASK_KINDS: TaskKind[] = ['colour', 'tToE', 'lambda', 'double', 'blank', 'eToT', 'conc', 'calib', 'eps', 'dilute', 'linear', 'unit'];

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
      return { kind, level: 2, text: L(`Die Kalibriergerade lautet E = ${de(m, 3)} · c (c in %). Eine Probe hat E = ${de(E, 2)}. Wie viel Prozent der Stammlösung enthält sie (auf ganze Zahlen)?`, `The calibration line is A = ${en(m, 3)} · c (c in %). A sample has A = ${en(E, 2)}. What percentage of the stock solution does it contain (to whole numbers)?`), answer: Math.round(c), tol: 1, solution: L(`c = E / ${de(m, 3)} = ${de(E, 2)} / ${de(m, 3)} = ${de(c, 0)} %.`, `c = A / ${en(m, 3)} = ${en(E, 2)} / ${en(m, 3)} = ${en(c, 0)} %.`) };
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
  const v = Number(raw.trim().replace('−', '-').replace(',', '.'));
  if (raw.trim() === '' || !Number.isFinite(v)) return null;
  return Math.abs(v - t.answer) <= t.tol + 1e-9;
}
