/**
 * Farben: Zerlegung weißen Lichts am Prisma (Dispersion), additive und
 * subtraktive Farbmischung, Farbfilter (Absorption und Transmission).
 */

/** Brechzahl von Kronglas nach Cauchy, λ in nm. */
export function refractiveIndex(lambdaNm: number): number {
  return 1.5046 + 4200 / (lambdaNm * lambdaNm);
}

/**
 * Gesamtablenkung (rad) eines Strahls durch ein Prisma mit brechendem Winkel
 * `apex` (rad) bei Einfallswinkel `alpha1` (rad) an der ersten Fläche.
 * Liefert NaN bei Totalreflexion an der zweiten Fläche.
 */
export function prismDeviation(n: number, apex: number, alpha1: number): number {
  const beta1 = Math.asin(Math.sin(alpha1) / n);
  const beta2 = apex - beta1;
  const s = n * Math.sin(beta2);
  if (Math.abs(s) > 1) return Number.NaN;
  const alpha2 = Math.asin(s);
  return alpha1 + alpha2 - apex;
}

export type Rgb = readonly [number, number, number];

/** Additive Mischung dreier Lichter (Anteile 0…1), begrenzt auf 1. */
export function additiveMix(r: number, g: number, b: number): Rgb {
  const c = (v: number) => Math.max(0, Math.min(1, v));
  return [c(r), c(g), c(b)];
}

/**
 * Subtraktive Mischung: weißes Licht durch Filter Cyan, Magenta, Gelb
 * (Stärke 0…1). Cyan schluckt Rot, Magenta schluckt Grün, Gelb schluckt Blau.
 */
export function subtractiveMix(c: number, m: number, y: number): Rgb {
  const k = (v: number) => 1 - Math.max(0, Math.min(1, v));
  return [k(c), k(m), k(y)];
}

export type ColorName = 'black' | 'white' | 'grey' | 'red' | 'orange' | 'yellow' | 'green' | 'cyan' | 'blue' | 'magenta';

/** Ungefährer Farbname für eine Lichtfarbe (Anteile 0…1). */
export function colorName([r, g, b]: Rgb): ColorName {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max < 0.12) return 'black';
  const sat = (max - min) / max;
  if (sat < 0.15) return max > 0.85 ? 'white' : 'grey';
  // Farbton in Grad (HSV)
  let h: number;
  if (max === r) h = (60 * ((g - b) / (max - min)) + 360) % 360;
  else if (max === g) h = 60 * ((b - r) / (max - min)) + 120;
  else h = 60 * ((r - g) / (max - min)) + 240;
  if (h < 20 || h >= 330) return 'red';
  if (h < 45) return 'orange';
  if (h < 70) return 'yellow';
  if (h < 160) return 'green';
  if (h < 200) return 'cyan';
  if (h < 265) return 'blue';
  return 'magenta';
}

export type FilterId = 'none' | 'red' | 'green' | 'blue' | 'cyan' | 'magenta' | 'yellow';

/** Durchlässigkeit eines idealisierten Farbfilters für die Wellenlänge λ (nm). */
export function filterPasses(filter: FilterId, lambdaNm: number): boolean {
  const R = lambdaNm >= 600;
  const G = lambdaNm >= 495 && lambdaNm < 600;
  const B = lambdaNm < 495;
  switch (filter) {
    case 'none':
      return true;
    case 'red':
      return R;
    case 'green':
      return G;
    case 'blue':
      return B;
    case 'cyan':
      return G || B;
    case 'magenta':
      return R || B;
    case 'yellow':
      return R || G;
  }
}

/** Spektralfarbe (sRGB, 0–255) für eine Wellenlänge in nm (380–780). */
export function wavelengthToRgb(l: number): [number, number, number] {
  let r = 0;
  let g = 0;
  let b = 0;
  if (l < 440) {
    r = -(l - 440) / 60;
    b = 1;
  } else if (l < 490) {
    g = (l - 440) / 50;
    b = 1;
  } else if (l < 510) {
    g = 1;
    b = -(l - 510) / 20;
  } else if (l < 580) {
    r = (l - 510) / 70;
    g = 1;
  } else if (l < 645) {
    r = 1;
    g = -(l - 645) / 65;
  } else r = 1;
  let k = 1;
  if (l < 420) k = 0.3 + (0.7 * (l - 380)) / 40;
  else if (l > 700) k = 0.3 + (0.7 * (780 - l)) / 80;
  const c = (v: number) => Math.round(255 * Math.pow(Math.max(0, Math.min(1, v * k)), 0.8));
  return [c(r), c(g), c(b)];
}

/* ------------------------------------------------------------------ */
/* Körperfarben                                                        */
/* ------------------------------------------------------------------ */

export type ObjectId = 'apple' | 'leaf' | 'banana' | 'sky' | 'paper' | 'coal';
export type LightId = 'white' | 'red' | 'green' | 'blue' | 'yellow' | 'sodium';

/** Wie viel Rot, Grün und Blau ein Gegenstand zurückwirft (idealisiert, 0…1). */
export const REFLECT: Record<ObjectId, Rgb> = {
  apple: [0.9, 0.08, 0.06],
  leaf: [0.1, 0.75, 0.12],
  banana: [0.92, 0.85, 0.1],
  sky: [0.06, 0.4, 0.9],
  paper: [0.92, 0.92, 0.92],
  coal: [0.04, 0.04, 0.04],
};

/** Zusammensetzung der Lampen (R, G, B). Natriumdampf: fast nur gelbes Licht um 589 nm. */
export const LIGHTS: Record<LightId, Rgb> = {
  white: [1, 1, 1],
  red: [1, 0, 0],
  green: [0, 1, 0],
  blue: [0, 0, 1],
  yellow: [1, 1, 0],
  sodium: [1, 0.75, 0],
};

/** Gesehene Farbe eines Gegenstands: Licht mal Rückstrahlung, kanalweise. */
export function objectColor(light: Rgb, refl: Rgb): Rgb {
  return [light[0] * refl[0], light[1] * refl[1], light[2] * refl[2]];
}

/**
 * Gesehene Farbe unter einer bestimmten Lampe. Natriumdampflicht ist fast einfarbig
 * (589 nm, zwischen dem Grün- und dem Rotbereich, näher am Rot): Jeder Gegenstand wirft
 * nur dieses eine Gelb zurück, mehr oder weniger hell. Deshalb sieht unter ihr alles
 * gelb, grau oder schwarz aus, auch ein grünes Blatt.
 */
export function objectColorUnder(light: LightId, refl: Rgb): Rgb {
  if (light !== 'sodium') return objectColor(LIGHTS[light], refl);
  const k = 0.65 * refl[0] + 0.35 * refl[1];
  const L = LIGHTS.sodium;
  return [L[0] * k, L[1] * k, L[2] * k];
}

/* ------------------------------------------------------------------ */
/* Farbensehen: drei Zapfenarten                                       */
/* ------------------------------------------------------------------ */

/** Empfindlichkeit der S-, M- und L-Zapfen (vereinfacht als Glockenkurven, Maximum 1). */
export function coneResponse(lambdaNm: number): Rgb {
  const gauss = (mu: number, sigma: number) => Math.exp(-((lambdaNm - mu) ** 2) / (2 * sigma * sigma));
  return [gauss(564, 50), gauss(534, 42), gauss(420, 28)];
}

/** Wellenlängen, mit denen die drei Leuchtpunkte eines Bildschirms (R, G, B) vereinfacht leuchten. */
export const PRIMARY_NM: readonly [number, number, number] = [610, 545, 450];

/** Zapfenreiz durch eine Mischung der drei Bildschirmfarben (Anteile 0…1). */
export function coneFromMix(r: number, g: number, b: number): Rgb {
  const cr = coneResponse(PRIMARY_NM[0]);
  const cg = coneResponse(PRIMARY_NM[1]);
  const cb = coneResponse(PRIMARY_NM[2]);
  return [r * cr[0] + g * cg[0] + b * cb[0], r * cr[1] + g * cg[1] + b * cb[1], r * cr[2] + g * cg[2] + b * cb[2]];
}

/** Farbbereich einer Wellenlänge (sichtbares Licht 380–780 nm). */
export function spectralName(lambdaNm: number): ColorName | 'uv' | 'ir' {
  if (lambdaNm < 380) return 'uv';
  if (lambdaNm > 780) return 'ir';
  if (lambdaNm < 450) return 'blue';
  if (lambdaNm < 495) return 'cyan';
  if (lambdaNm < 570) return 'green';
  if (lambdaNm < 590) return 'yellow';
  if (lambdaNm < 620) return 'orange';
  return 'red';
}

/* ------------------------------------------------------------------ */
/* Regenbogen                                                          */
/* ------------------------------------------------------------------ */

/** Brechzahl von Wasser (Näherung nach Cauchy), λ in nm. */
export function waterIndex(lambdaNm: number): number {
  return 1.3247 + 3300 / (lambdaNm * lambdaNm);
}

/**
 * Winkel (°) zwischen Sonnenrichtung und zurückkommendem Licht nach einer
 * Reflexion im Tropfen, für den Stoßparameter b (0…1, Abstand vom Mittelpunkt
 * relativ zum Radius): θ = 4β − 2α mit sin α = b, sin β = b/n.
 */
export function dropAngle(b: number, n: number): number {
  const a = Math.asin(b);
  const be = Math.asin(b / n);
  return ((4 * be - 2 * a) * 180) / Math.PI;
}

/** Regenbogenwinkel (°): größter Rückstreuwinkel, dort häufen sich die Strahlen. */
export function rainbowAngle(lambdaNm: number): number {
  const n = waterIndex(lambdaNm);
  // Maximum bei cos²α = (n² − 1)/3
  const a = Math.acos(Math.sqrt((n * n - 1) / 3));
  return dropAngle(Math.sin(a), n);
}

/* ------------------------------------------------------------------ */
/* Himmelsblau und Abendrot (Rayleigh-Streuung)                        */
/* ------------------------------------------------------------------ */

/** Relative Weglänge durch die Luft bei Sonnenhöhe h (°), begrenzt am Horizont. */
export function airMass(elevDeg: number): number {
  const h = Math.max(0.5, elevDeg);
  // Näherung nach Kasten und Young
  return 1 / (Math.sin((h * Math.PI) / 180) + 0.50572 * (h + 6.07995) ** -1.6364);
}

/** Durchgelassener Anteil bei Wellenlänge λ (nm) und Luftmasse m. */
export function transmission(lambdaNm: number, m: number): number {
  const tau = 0.1 * (550 / lambdaNm) ** 4;
  return Math.exp(-tau * m);
}

/** Farbe der Sonnenscheibe bzw. des Himmels (Rgb 0…1, auf das Maximum normiert). */
export function sunAndSky(elevDeg: number): { sun: Rgb; sky: Rgb; blueShare: number } {
  const m = airMass(elevDeg);
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let kr = 0;
  let kg = 0;
  let kb = 0;
  let blueSun = 0;
  let allSun = 0;
  // Weißabgleich: das unveränderte Spektrum soll Weiß ergeben
  let wr = 0;
  let wg = 0;
  let wb = 0;
  for (let l = 400; l <= 700; l += 10) {
    const [r, g, b] = wavelengthToRgb(l);
    wr += r;
    wg += g;
    wb += b;
  }
  for (let l = 400; l <= 700; l += 10) {
    const [r0, g0, b0] = wavelengthToRgb(l);
    const r = r0 / wr;
    const g = g0 / wg;
    const b = b0 / wb;
    const t = transmission(l, m);
    sr += r * t;
    sg += g * t;
    sb += b * t;
    // gestreutes Licht: ∝ 1/λ⁴, abgeschwächt auf dem Weg
    const sc = (550 / l) ** 4 * Math.sqrt(t);
    kr += r * sc;
    kg += g * sc;
    kb += b * sc;
    allSun += t;
    if (l < 500) blueSun += t;
  }
  const norm = (x: number, y: number, z: number): Rgb => {
    const mx = Math.max(x, y, z, 1e-9);
    return [x / mx, y / mx, z / mx];
  };
  return { sun: norm(sr, sg, sb), sky: norm(kr, kg, kb), blueShare: blueSun / allSun };
}

export type SpectralWord = 'uv' | 'violet' | 'blue' | 'cyan' | 'green' | 'yellow' | 'orange' | 'red' | 'ir';

/** Farbwort für die Anzeige (Richtwerte; die Grenzen zwischen den Farben sind fließend). */
export function spectralWord(lambdaNm: number): SpectralWord {
  if (lambdaNm < 380) return 'uv';
  if (lambdaNm > 780) return 'ir';
  if (lambdaNm < 450) return 'violet';
  if (lambdaNm < 485) return 'blue';
  if (lambdaNm < 500) return 'cyan';
  if (lambdaNm < 570) return 'green';
  if (lambdaNm < 590) return 'yellow';
  if (lambdaNm < 620) return 'orange';
  return 'red';
}

/* ------------------------------------------------------------------ */
/* Werte für Diagramme und Tabellen                                    */
/* ------------------------------------------------------------------ */

/** Brechender Winkel und Einfallswinkel des gezeichneten Prismas (°). */
export const APEX_DEG = 60;
export const INCIDENCE_DEG = 50;

/** Gesamtablenkung (°) des Lichts der Wellenlänge λ durch das gezeichnete Prisma. */
export function deviationDeg(lambdaNm: number, incidenceDeg = INCIDENCE_DEG, apexDeg = APEX_DEG): number {
  const rad = Math.PI / 180;
  return prismDeviation(refractiveIndex(lambdaNm), apexDeg * rad, incidenceDeg * rad) / rad;
}

/** Farben der Prismentabelle mit Beispielwellenlängen (nm). */
export const SPECTRAL_ROWS: readonly { id: 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'violet'; nm: number }[] = [
  { id: 'red', nm: 660 },
  { id: 'orange', nm: 605 },
  { id: 'yellow', nm: 580 },
  { id: 'green', nm: 530 },
  { id: 'blue', nm: 460 },
  { id: 'violet', nm: 410 },
];

/** Wie viel stärker λ1 (kurz) als λ2 (lang) an Luftmolekülen gestreut wird: (λ2/λ1)⁴. */
export function rayleighRatio(shortNm: number, longNm: number): number {
  return (longNm / shortNm) ** 4;
}

/** Optische Dicke der Luft bei senkrechtem Durchgang (Näherung: 0,1 bei 550 nm, ∝ 1/λ⁴). */
export function opticalDepth(lambdaNm: number): number {
  return 0.1 * (550 / lambdaNm) ** 4;
}

/**
 * Spektrum der Lampen eines Bildschirms oder Scheinwerfers: drei schmale Bänder um die
 * Grundfarben, Höhe = Anteil (0…1). Vereinfachung: echte Lampen haben breitere Bänder.
 */
export function mixSpectrum(lambdaNm: number, r: number, g: number, b: number): number {
  const band = (mu: number) => Math.exp(-((lambdaNm - mu) ** 2) / (2 * 14 * 14));
  return r * band(PRIMARY_NM[0]) + g * band(PRIMARY_NM[1]) + b * band(PRIMARY_NM[2]);
}

/** Bereich (R, G, B) einer Wellenlänge im idealen Modell der Filter. */
export function bandOf(lambdaNm: number): 0 | 1 | 2 {
  return lambdaNm >= 600 ? 0 : lambdaNm >= 495 ? 1 : 2;
}

/**
 * Durchlass hintereinanderliegender Filter Cyan, Magenta, Gelb (Stärke 0…1) bei λ:
 * Produkt der drei Einzeldurchlässe (ideales Stufenmodell).
 */
export function filterStack(lambdaNm: number, c: number, m: number, y: number): number {
  return subtractiveMix(c, m, y)[bandOf(lambdaNm)];
}

/** Durchlass eines idealen Farbfilters als (R, G, B). */
export function filterRgb(f: FilterId): Rgb {
  const pass = (l: number) => (filterPasses(f, l) ? 1 : 0);
  return [pass(650), pass(540), pass(450)];
}

/** Bildschirm-Mischung (R, G, B in 5-%-Schritten), die die Zapfen fast genauso reizt wie λ. */
export function matchMix(lambdaNm: number): Rgb {
  const target = coneResponse(lambdaNm);
  let best: Rgb = [0, 0, 0];
  let err = Infinity;
  for (let r = 0; r <= 20; r++)
    for (let g = 0; g <= 20; g++)
      for (let b = 0; b <= 20; b++) {
        const c = coneFromMix(r / 20, g / 20, b / 20);
        const e = (c[0] - target[0]) ** 2 + (c[1] - target[1]) ** 2 + (c[2] - target[2]) ** 2;
        if (e < err) {
          err = e;
          best = [r / 20, g / 20, b / 20];
        }
      }
  return best;
}

export { checkTask, makeTask, KINDS, MAX_TASK, type ColorTask, type TaskKind, type Loc } from './tasks';
