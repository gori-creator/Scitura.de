/**
 * Ansicht „Wirkung“: typische Strahlungsarten, Stoffe und wie viel hindurchgeht.
 * Die Schwächung von Röntgen- und Gammastrahlung wird mit I = I₀ · e^(−µ · d) gerechnet
 * (µ: gerundete Richtwerte aus den NIST-Tabellen zur Photonenschwächung); die anderen
 * Angaben sind grobe, qualitative Richtwerte.
 */
import { C_LIGHT, photonEnergyEv } from './model';
import type { ImageKey } from './tiles';

export type RayId = 'radio' | 'micro' | 'ir' | 'light' | 'uv' | 'xray' | 'gamma';
export type MatId = 'luft' | 'glas' | 'wasser' | 'koerper' | 'alu' | 'blei';
/** 0 = geht kaum durch, 1 = teilweise, 2 = größtenteils. */
export type Pass = 0 | 1 | 2;

export interface Ray {
  /** Wellenlänge des Beispiels in m */
  lambda: number;
  name: [string, string];
  source: [string, string];
  photo: ImageKey;
  effect: [string, string];
}

const evToLambda = (eV: number): number => 1.239841984e-6 / eV;

export const RAYS: Record<RayId, Ray> = {
  radio: {
    lambda: C_LIGHT / 100e6,
    name: ['UKW-Funk', 'FM radio'],
    source: ['Sender, 100 MHz', 'transmitter, 100 MHz'],
    photo: 'tower',
    effect: ['kaum Wirkung; sehr starke Sender würden erwärmen', 'hardly any effect; very strong transmitters would heat'],
  },
  micro: {
    lambda: C_LIGHT / 2.45e9,
    name: ['Mikrowelle', 'microwave'],
    source: ['Herd oder WLAN, 2,45 GHz', 'oven or Wi-Fi, 2.45 GHz'],
    photo: 'mikro',
    effect: ['erwärmt wasserhaltiges Gewebe', 'heats tissue containing water'],
  },
  ir: {
    lambda: 10e-6,
    name: ['Wärmestrahlung', 'thermal radiation'],
    source: ['warme Körper, 10 µm', 'warm bodies, 10 µm'],
    photo: 'thermal',
    effect: ['erwärmt die Hautoberfläche', 'warms the surface of the skin'],
  },
  light: {
    lambda: 550e-9,
    name: ['grünes Licht', 'green light'],
    source: ['Lampe, 550 nm', 'lamp, 550 nm'],
    photo: 'led',
    effect: ['regt Sehzellen und Blattgrün an; sehr starkes Licht blendet und schädigt die Netzhaut', 'excites visual cells and chlorophyll; very strong light dazzles and harms the retina'],
  },
  uv: {
    lambda: 300e-9,
    name: ['UV-B', 'UV-B'],
    source: ['Sonne, 300 nm', 'Sun, 300 nm'],
    photo: 'sun',
    effect: ['verändert Moleküle der Erbsubstanz (ohne zu ionisieren): Sonnenbrand, Hautkrebs', 'alters molecules of the DNA (without ionising): sunburn, skin cancer'],
  },
  xray: {
    lambda: evToLambda(60e3),
    name: ['Röntgen', 'X-rays'],
    source: ['Röntgenröhre, 60 keV', 'X-ray tube, 60 keV'],
    photo: 'xray',
    effect: ['ionisiert; kann Erbgut schädigen (Dosis zählt)', 'ionises; can damage DNA (dose matters)'],
  },
  gamma: {
    lambda: evToLambda(662e3),
    name: ['Gamma', 'gamma'],
    source: ['Cäsium-137, 662 keV', 'caesium-137, 662 keV'],
    photo: 'geiger',
    effect: ['ionisiert, dringt tief ein', 'ionises, penetrates deeply'],
  },
};

export const RAY_ORDER: readonly RayId[] = ['radio', 'micro', 'ir', 'light', 'uv', 'xray', 'gamma'];

export interface Material {
  name: [string, string];
  /** Angenommene Dicke in cm (nur für Röntgen und Gamma) */
  d: number;
  /** Schwächungskoeffizient µ in 1/cm bei 60 keV und 662 keV */
  mu: { xray: number; gamma: number } | null;
  photo: ImageKey;
  /** Qualitative Werte für radio … uv */
  pass: Record<'radio' | 'micro' | 'ir' | 'light' | 'uv', Pass>;
}

export const MATERIALS: Record<MatId, Material> = {
  luft: { name: ['Atmosphäre', 'atmosphere'], d: 0, mu: null, photo: 'stars', pass: { radio: 2, micro: 2, ir: 1, light: 2, uv: 1 } },
  glas: { name: ['Fensterglas, 4 mm', 'window glass, 4 mm'], d: 0.4, mu: { xray: 0.64, gamma: 0.19 }, photo: 'window', pass: { radio: 2, micro: 2, ir: 0, light: 2, uv: 0 } },
  wasser: { name: ['klares Wasser, 10 cm', 'clear water, 10 cm'], d: 10, mu: { xray: 0.206, gamma: 0.086 }, photo: 'water', pass: { radio: 1, micro: 0, ir: 0, light: 2, uv: 2 } },
  koerper: { name: ['Körper, 20 cm Gewebe', 'body, 20 cm of tissue'], d: 20, mu: { xray: 0.206, gamma: 0.086 }, photo: 'thermal', pass: { radio: 1, micro: 0, ir: 0, light: 0, uv: 0 } },
  alu: { name: ['Aluminiumblech, 1 mm', 'aluminium sheet, 1 mm'], d: 0.1, mu: { xray: 0.75, gamma: 0.2 }, photo: 'alu', pass: { radio: 0, micro: 0, ir: 0, light: 0, uv: 0 } },
  blei: { name: ['Blei, 5 mm', 'lead, 5 mm'], d: 0.5, mu: { xray: 57, gamma: 1.25 }, photo: 'lead', pass: { radio: 0, micro: 0, ir: 0, light: 0, uv: 0 } },
};

export const MAT_ORDER: readonly MatId[] = ['glas', 'wasser', 'koerper', 'alu', 'blei', 'luft'];

/** Anteil, der hindurchgeht (nur Röntgen/Gamma): I / I₀ = e^(−µ · d). */
export function transmission(mat: MatId, ray: 'xray' | 'gamma'): number | null {
  const m = MATERIALS[mat];
  return m.mu ? Math.exp(-m.mu[ray] * m.d) : null;
}

/** Einteilung in drei Stufen; die Atmosphäre schluckt Röntgen und Gamma. */
export function passOf(mat: MatId, ray: RayId): Pass {
  if (ray !== 'xray' && ray !== 'gamma') return MATERIALS[mat].pass[ray];
  const t = transmission(mat, ray);
  if (t === null) return 0;
  return t >= 0.7 ? 2 : t >= 0.01 ? 1 : 0;
}

export const rayEnergy = (id: RayId): number => photonEnergyEv(RAYS[id].lambda);

/** Energie, die etwa für chemische Veränderungen an Molekülen nötig ist (Richtwert, eV). */
export const CHEM_RANGE_EV: readonly [number, number] = [3, 5];
