/**
 * Rechenlogik der Korrosion: Rostversuch im Zeitraffer, Teilchen im
 * Wassertropfen (Sauerstoff- und Säurekorrosion), Kontaktkorrosion zweier
 * Metalle, Schutzverfahren über Jahre und die Opferanode nach Faraday.
 *
 * Stoffdaten, Kontaktpaare und Faraday-Rechnung kommen aus dem Kern
 * (`data/corrosion.ts`, `calc/corrosion.ts`). Geschwindigkeiten im
 * Rostversuch und die Faktoren der Schutzverfahren sind **Modellannahmen**
 * bzw. **Richtwerte** (Steckbrief `docs/chemie/steckbriefe/korrosion.md`).
 */

import {
  ACID_CORROSION,
  anodeMass,
  contactPair,
  CORROSION_METALS,
  corrosionEnvironment,
  corrosionMetal,
  dissolvedMass,
  formulaText,
  hydrogenPotential,
  metalPotential,
  OXYGEN_CORROSION,
  oxygenPotential,
  penetrationRate,
  protectionCurrent,
  rustFromIron,
  theoreticalCapacity,
  type ContactPair,
  type CorrosionMetalId,
  type EnvironmentId,
} from '../../../sim-core/chem';
import { L, type Lang, type Localized } from './util';

export { ACID_CORROSION, CORROSION_METALS, corrosionMetal, OXYGEN_CORROSION, contactPair, type ContactPair, type CorrosionMetalId };

/* ------------------------------------------------------------------ */
/* Rostversuch                                                         */
/* ------------------------------------------------------------------ */

export type TubeId = 'dry' | 'boiled' | 'tap' | 'salt' | 'copper' | 'magnesium';
export const TUBE_IDS: readonly TubeId[] = ['dry', 'boiled', 'tap', 'salt', 'copper', 'magnesium'];

export interface Tube {
  id: TubeId;
  name: Localized;
  /** Was im Glas ist. */
  content: Localized;
  /** Wasser im Glas: keins, abgekocht (fast ohne O₂), Leitungswasser oder Salzwasser. */
  water: 'none' | 'boiled' | 'tap' | 'salt';
  /** Ölschicht auf dem Wasser (kein Sauerstoff von oben). */
  oil: boolean;
  /** Trockenmittel (Calciumchlorid) im Glas. */
  dryer: boolean;
  /** Zweites Metall am Nagel. */
  contact?: 'cu' | 'mg';
  /** Geschwindigkeit der Rostbildung in 1/Tag (Modellannahme, nur Reihenfolge belastbar). */
  rate: number;
  /** Beobachtung nach zwei Wochen. */
  result: Localized;
  /** Erklärung. */
  reason: Localized;
}

export const TUBES: readonly Tube[] = [
  {
    id: 'dry',
    name: L('trockene Luft', 'dry air'),
    content: L('Nagel über Calciumchlorid, Glas verschlossen', 'nail above calcium chloride, tube closed'),
    water: 'none',
    oil: false,
    dryer: true,
    rate: 0,
    result: L('kein Rost', 'no rust'),
    reason: L('Sauerstoff ist da, aber kein Wasser: Ohne Elektrolyt kein Lokalelement.', 'Oxygen is there, but no water: without an electrolyte there is no local cell.'),
  },
  {
    id: 'boiled',
    name: L('abgekochtes Wasser + Öl', 'boiled water + oil'),
    content: L('Nagel in abgekochtem Wasser, Ölschicht darüber', 'nail in boiled water, layer of oil on top'),
    water: 'boiled',
    oil: true,
    dryer: false,
    rate: 0.006,
    result: L('kaum Rost', 'hardly any rust'),
    reason: L(
      'Wasser ist da, aber fast kein Sauerstoff: Abkochen vertreibt ihn, das Öl hält neuen fern.',
      'Water is there, but almost no oxygen: boiling drives it out, the oil keeps new oxygen away.',
    ),
  },
  {
    id: 'tap',
    name: L('Leitungswasser + Luft', 'tap water + air'),
    content: L('Nagel halb in Leitungswasser, Glas offen', 'nail half in tap water, tube open'),
    water: 'tap',
    oil: false,
    dryer: false,
    rate: 0.07,
    result: L('Rost, vor allem unter Wasser nahe der Oberfläche', 'rust, mainly under water near the surface'),
    reason: L('Wasser und Sauerstoff sind da: Eisen wird oxidiert, Sauerstoff reduziert.', 'Water and oxygen are present: iron is oxidised, oxygen is reduced.'),
  },
  {
    id: 'salt',
    name: L('Salzwasser + Luft', 'salt water + air'),
    content: L('Nagel halb in Kochsalzlösung, Glas offen', 'nail half in salt solution, tube open'),
    water: 'salt',
    oil: false,
    dryer: false,
    rate: 0.16,
    result: L('viel Rost', 'a lot of rust'),
    reason: L('Die Ionen des Salzes machen das Wasser gut leitfähig: Das Lokalelement arbeitet schneller.', 'The ions of the salt make the water a good conductor: the local cell works faster.'),
  },
  {
    id: 'copper',
    name: L('mit Kupferdraht', 'with copper wire'),
    content: L('Nagel mit Kupferdraht umwickelt, in Salzwasser', 'nail wrapped in copper wire, in salt water'),
    water: 'salt',
    oil: false,
    dryer: false,
    contact: 'cu',
    rate: 0.32,
    result: L('sehr viel Rost', 'a great deal of rust'),
    reason: L(
      'Eisen ist unedler als Kupfer und wird zur Anode; am Kupfer wird Sauerstoff reduziert. Das Eisen löst sich schneller.',
      'Iron is less noble than copper and becomes the anode; oxygen is reduced at the copper. The iron dissolves faster.',
    ),
  },
  {
    id: 'magnesium',
    name: L('mit Magnesiumband', 'with magnesium ribbon'),
    content: L('Nagel mit Magnesiumband umwickelt, in Salzwasser', 'nail wrapped in magnesium ribbon, in salt water'),
    water: 'salt',
    oil: false,
    dryer: false,
    contact: 'mg',
    rate: 0,
    result: L('Nagel blank, Magnesium angegriffen', 'nail stays bright, magnesium is attacked'),
    reason: L(
      'Magnesium ist unedler als Eisen und wird zur Anode: Es opfert sich, das Eisen bleibt geschützt.',
      'Magnesium is less noble than iron and becomes the anode: it sacrifices itself, the iron stays protected.',
    ),
  },
];

export function tube(id: string): Tube {
  return TUBES.find((t) => t.id === id) ?? TUBES[2]!;
}

/** Rostmenge 0 … 1 nach `days` Tagen (sättigend, Modellannahme). */
export function rustAt(id: TubeId, days: number): number {
  const k = tube(id).rate;
  return 1 - Math.exp(-k * Math.max(0, days));
}

/** Abtrag des Magnesiumbands 0 … 1 (nur im Glas mit Magnesium). */
export function magnesiumLossAt(days: number): number {
  return 1 - Math.exp(-0.09 * Math.max(0, days));
}

/** Gläser nach der Rostmenge sortiert (am meisten zuerst). */
export function rankTubes(days: number): TubeId[] {
  return [...TUBE_IDS].sort((a, b) => rustAt(b, days) - rustAt(a, days));
}

/** Eisenwolle im umgedrehten Reagenzglas: Anteil des verbrauchten Sauerstoffs nach `days` Tagen. */
export function woolOxygenUsed(days: number): number {
  return 1 - Math.exp(-Math.max(0, days) / 1.6);
}

/** Sauerstoffanteil der Luft (Volumen). */
export const AIR_OXYGEN = 0.2095;

/** Steighöhe des Wassers als Anteil des Luftvolumens im Glas. */
export function woolWaterRise(days: number): number {
  return AIR_OXYGEN * woolOxygenUsed(days);
}

/* ------------------------------------------------------------------ */
/* Wassertropfen: Teilchen                                             */
/* ------------------------------------------------------------------ */

export type DropEnv = 'neutral' | 'salt' | 'acid';

export type ParticleKind = 'fe' | 'fe2' | 'e' | 'o2' | 'h2o' | 'oh' | 'feoh2' | 'feooh' | 'hplus' | 'h2' | 'na' | 'cl';

export interface Particle {
  kind: ParticleKind;
  /** Waagerecht: −1 (linker Rand des Tropfens) … 1 (rechter Rand). */
  u: number;
  /** Senkrecht: 0 = Metalloberfläche, 1 = Tropfenkuppe; negativ = im Metall. */
  v: number;
  alpha: number;
}

export const PARTICLE_INFO: Record<ParticleKind, { Fe: number; O: number; H: number; charge: number }> = {
  fe: { Fe: 1, O: 0, H: 0, charge: 0 },
  fe2: { Fe: 1, O: 0, H: 0, charge: 2 },
  e: { Fe: 0, O: 0, H: 0, charge: -1 },
  o2: { Fe: 0, O: 2, H: 0, charge: 0 },
  h2o: { Fe: 0, O: 1, H: 2, charge: 0 },
  oh: { Fe: 0, O: 1, H: 1, charge: -1 },
  feoh2: { Fe: 1, O: 2, H: 2, charge: 0 },
  feooh: { Fe: 1, O: 2, H: 1, charge: 0 },
  hplus: { Fe: 0, O: 0, H: 1, charge: 1 },
  h2: { Fe: 0, O: 0, H: 2, charge: 0 },
  na: { Fe: 0, O: 0, H: 0, charge: 1 },
  cl: { Fe: 0, O: 0, H: 0, charge: -1 },
};

/** Zeitpunkte im Zyklus (0 … 1) der Sauerstoffkorrosion. */
export const T_OXIDATION = 0.12;
export const T_REDUCTION = 0.38;
export const T_PRECIPITATE = 0.62;
export const T_RUST = 0.84;

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const seg = (s: number, a: number, b: number) => clamp01((s - a) / (b - a));
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
const ease = (f: number) => f * f * (3 - 2 * f);

/** Lage der vier Eisenatome in der Mitte (Anode) und der Rostring. */
const ANODE_U = [-0.21, -0.07, 0.07, 0.21];
const RING_U = [-0.64, -0.38, 0.38, 0.64];
/** Kathode am Rand: zwei Stellen links und rechts. */
const CATHODE_U = [-0.82, 0.82];

/**
 * Teilchen der Sauerstoffkorrosion zum Zeitpunkt s (0 … 1). Ein Zyklus ist
 * ein Formelumsatz 4 Fe + 3 O₂ + 2 H₂O → 4 FeO(OH): 4 Fe geben 8 e⁻ ab,
 * 2 O₂ + 4 H₂O nehmen sie am Rand auf (8 OH⁻), Fe²⁺ und OH⁻ fallen als
 * Fe(OH)₂ aus, das dritte O₂ oxidiert es zu FeO(OH) und gibt 2 H₂O frei.
 * Atome und Ladungen bleiben zu jedem Zeitpunkt erhalten (Test).
 */
export function oxygenParticles(s: number): Particle[] {
  s = ((s % 1) + 1) % 1;
  const out: Particle[] = [];
  const fadeEnd = s > 0.94 ? clamp01((1 - s) / 0.06) : 1;
  // Eisen → Fe²⁺ + 2 e⁻
  ANODE_U.forEach((u, i) => {
    if (s < T_OXIDATION) out.push({ kind: 'fe', u, v: -0.04, alpha: 1 });
    else if (s < T_PRECIPITATE) {
      // Fe²⁺ wandert vom Anodenbereich zum Ring
      const side = u < 0 ? -1 : 1;
      const f = ease(seg(s, T_REDUCTION, T_PRECIPITATE));
      out.push({ kind: 'fe2', u: mix(u, RING_U[i]! + side * -0.03, f), v: mix(0.1, 0.22, seg(s, T_OXIDATION, T_REDUCTION)), alpha: 1 });
    }
  });
  // Elektronen: 8 Stück wandern im Metall von der Mitte zum Rand
  if (s >= T_OXIDATION && s < T_REDUCTION) {
    const f = ease(seg(s, T_OXIDATION, T_REDUCTION));
    for (let i = 0; i < 8; i++) {
      const side = i < 4 ? -1 : 1;
      const start = ANODE_U[i % 4]!;
      out.push({ kind: 'e', u: mix(start, CATHODE_U[side < 0 ? 0 : 1]! + (i % 4) * 0.025 * -side, f), v: -0.1 - (i % 2) * 0.05, alpha: 1 });
    }
  }
  // Sauerstoff: 2 O₂ sinken zum Rand, das dritte wartet über dem Ring
  CATHODE_U.forEach((u) => {
    if (s < T_REDUCTION) out.push({ kind: 'o2', u: u * 0.92, v: mix(0.7, 0.1, ease(seg(s, 0, T_REDUCTION))), alpha: 1 });
  });
  if (s < T_RUST) out.push({ kind: 'o2', u: 0, v: mix(0.95, 0.35, ease(seg(s, T_PRECIPITATE, T_RUST))), alpha: 1 });
  // Wasser am Rand (4 H₂O) bis zur Reduktion
  if (s < T_REDUCTION) CATHODE_U.forEach((u) => [0, 1].forEach((k) => out.push({ kind: 'h2o', u: u * (0.84 - k * 0.1), v: 0.18 + k * 0.12, alpha: 1 })));
  // OH⁻: 8 Stück entstehen am Rand und wandern nach innen
  if (s >= T_REDUCTION && s < T_PRECIPITATE) {
    const f = ease(seg(s, T_REDUCTION, T_PRECIPITATE));
    for (let i = 0; i < 8; i++) {
      const side = i < 4 ? -1 : 1;
      const target = RING_U[side < 0 ? i % 2 : 2 + (i % 2)]!;
      out.push({ kind: 'oh', u: mix(side * (0.9 - (i % 4) * 0.08), target + side * 0.02 * (i % 2), f), v: mix(0.07 + (i % 4) * 0.07, 0.12 + (i % 2) * 0.16, f), alpha: 1 });
    }
  }
  // Fe(OH)₂ am Ring, dann FeO(OH)
  if (s >= T_PRECIPITATE) {
    RING_U.forEach((u, i) => {
      if (s < T_RUST) out.push({ kind: 'feoh2', u, v: 0.2 + (i % 2) * 0.04, alpha: 1 });
      else out.push({ kind: 'feooh', u, v: mix(0.22, 0.05, ease(seg(s, T_RUST, 0.96))), alpha: fadeEnd });
    });
  }
  // zwei H₂O werden beim Oxidieren frei
  if (s >= T_RUST) [-0.2, 0.2].forEach((u) => out.push({ kind: 'h2o', u, v: mix(0.3, 0.6, seg(s, T_RUST, 1)), alpha: fadeEnd }));
  return out;
}

/**
 * Säurekorrosion: 2 Fe + 4 H⁺ → 2 Fe²⁺ + 2 H₂. Die Elektronen bleiben im
 * Metall und werden dort von H⁺ aufgenommen; Wasserstoff steigt als Bläschen auf.
 */
export function acidParticles(s: number): Particle[] {
  s = ((s % 1) + 1) % 1;
  const out: Particle[] = [];
  const fe = [-0.15, 0.15];
  const site = [-0.55, 0.55];
  const fadeEnd = s > 0.94 ? clamp01((1 - s) / 0.06) : 1;
  fe.forEach((u) => {
    if (s < T_OXIDATION) out.push({ kind: 'fe', u, v: -0.04, alpha: 1 });
    else out.push({ kind: 'fe2', u: mix(u, u * 1.6, seg(s, T_OXIDATION, 1)), v: mix(0.1, 0.55, ease(seg(s, T_OXIDATION, 1))), alpha: fadeEnd });
  });
  // 4 Elektronen laufen im Metall zu zwei Stellen, an denen H⁺ ankommt
  if (s >= T_OXIDATION && s < 0.45) {
    const f = ease(seg(s, T_OXIDATION, 0.45));
    for (let i = 0; i < 4; i++) out.push({ kind: 'e', u: mix(fe[i < 2 ? 0 : 1]!, site[i < 2 ? 0 : 1]! + (i % 2) * 0.04, f), v: -0.1 - (i % 2) * 0.05, alpha: 1 });
  }
  // 4 H⁺ kommen von oben an die Oberfläche
  if (s < 0.45) for (let i = 0; i < 4; i++) out.push({ kind: 'hplus', u: site[i < 2 ? 0 : 1]! + ((i % 2) - 0.5) * 0.12, v: mix(0.75, 0.05, ease(seg(s, 0, 0.45))), alpha: 1 });
  // 2 H₂ steigen als Bläschen auf
  if (s >= 0.45) site.forEach((u) => out.push({ kind: 'h2', u, v: mix(0.04, 1.05, ease(seg(s, 0.45, 1))), alpha: fadeEnd }));
  return out;
}

/** Na⁺ und Cl⁻ im Salzwasser: wandern nur langsam mit, reagieren nicht. */
export function spectatorIons(s: number): Particle[] {
  const out: Particle[] = [];
  for (let i = 0; i < 3; i++) {
    const phase = s * Math.PI * 2 + i * 2.1;
    out.push({ kind: 'na', u: -0.35 + i * 0.45 + 0.05 * Math.sin(phase), v: 0.46 + 0.06 * Math.cos(phase), alpha: 0.85 });
    out.push({ kind: 'cl', u: -0.55 + i * 0.45 + 0.05 * Math.cos(phase), v: 0.6 + 0.05 * Math.sin(phase), alpha: 0.85 });
  }
  return out;
}

export function dropParticles(env: DropEnv, s: number): Particle[] {
  if (env === 'acid') return acidParticles(s);
  const list = oxygenParticles(s);
  return env === 'salt' ? [...list, ...spectatorIons(s)] : list;
}

/** Atome und Ladung einer Teilchenliste. */
export function particleBalance(list: readonly Particle[]): { Fe: number; O: number; H: number; charge: number } {
  const sum = { Fe: 0, O: 0, H: 0, charge: 0 };
  for (const p of list) {
    const i = PARTICLE_INFO[p.kind];
    sum.Fe += i.Fe;
    sum.O += i.O;
    sum.H += i.H;
    sum.charge += i.charge;
  }
  return sum;
}

/** Wie schnell der Tropfen arbeitet (Zyklen je Sekunde Animation, Modellannahme): Salz beschleunigt. */
export const DROP_SPEED: Record<DropEnv, number> = { neutral: 0.16, salt: 0.3, acid: 0.24 };

/** Farbe des Ferroxylindikators nach `cycles` Formelumsätzen: blau (Fe²⁺) und rosa (OH⁻), 0 … 1. */
export function indicatorLevel(env: DropEnv, cycles: number): { blue: number; pink: number; rust: number } {
  const c = Math.max(0, cycles);
  const grow = (k: number) => 1 - Math.exp(-c * k);
  if (env === 'acid') return { blue: grow(0.5), pink: 0, rust: 0 };
  return { blue: grow(0.35), pink: grow(0.35), rust: grow(env === 'salt' ? 0.18 : 0.1) };
}

/** Spannungen im Tropfen (V): Standardwerte und vertieft mit pH. */
export function dropVoltage(env: DropEnv, pH: number, advanced: boolean): { cathode: number; anode: number; U: number } {
  const anode = advanced ? metalPotential('fe', 1e-6) : -0.44;
  const cathode = env === 'acid' ? (advanced ? hydrogenPotential(pH) : 0) : advanced ? oxygenPotential(pH) : 0.4;
  return { cathode, anode, U: cathode - anode };
}

/** pH-Wert der Umgebungen im Tropfen. */
export const DROP_PH: Record<DropEnv, number> = { neutral: 7, salt: 7, acid: 1 };

/* ------------------------------------------------------------------ */
/* Kontaktkorrosion                                                    */
/* ------------------------------------------------------------------ */

/** Widerstand im Becherglas mit Salzwasser und Polarisation der Elektroden (Ω, Modellannahme). */
export const CONTACT_RESISTANCE = { electrolyte: 40, polarization: 60 };

export interface ContactState extends ContactPair {
  /** Strom in A. */
  current: number;
  /** Aufgelöste Masse der Anode in mg pro Stunde. */
  mgPerHour: number;
  /** Passive Anode (Aluminium): in Salzwasser bricht die Schicht auf. */
  passiveAnode: boolean;
}

export function contactState(a: string, b: string): ContactState {
  const pair = contactPair(a, b);
  const current = pair.same ? 0 : pair.voltage / (CONTACT_RESISTANCE.electrolyte + CONTACT_RESISTANCE.polarization);
  return {
    ...pair,
    current,
    mgPerHour: dissolvedMass(pair.anode.id, current, 3600) * 1000,
    passiveAnode: pair.anode.passive,
  };
}

/** Halbgleichung der Auflösung eines Metalls (Oxidation). */
export function dissolveEquation(id: string): string {
  const x = corrosionMetal(id);
  return `${x.symbol} → ${formulaText(x.ion)} + ${x.z} e⁻`;
}

/* ------------------------------------------------------------------ */
/* Schutzverfahren                                                     */
/* ------------------------------------------------------------------ */

export type ProtectionId = 'none' | 'paint' | 'paintx' | 'zinc' | 'tin' | 'anode' | 'current' | 'steel';
export const PROTECTION_IDS: readonly ProtectionId[] = ['none', 'paint', 'paintx', 'zinc', 'tin', 'anode', 'current', 'steel'];
export type SiteId = Extract<EnvironmentId, 'coast' | 'seawater'>;

export interface Protection {
  id: ProtectionId;
  name: Localized;
  /** Nur im Elektrolyten möglich (Meerwasser, Erdreich). */
  needsWater: boolean;
  /** Kurze Erklärung. */
  how: Localized;
}

export const PROTECTIONS: readonly Protection[] = [
  { id: 'none', name: L('ungeschützt', 'unprotected'), needsWater: false, how: L('Blanker Stahl: Er rostet gleichmäßig.', 'Bare steel: it rusts evenly.') },
  {
    id: 'paint',
    name: L('Lack', 'paint'),
    needsWater: false,
    how: L('Der Lack hält Wasser und Sauerstoff fern, solange er dicht ist.', 'The paint keeps water and oxygen away as long as it is intact.'),
  },
  {
    id: 'paintx',
    name: L('Lack mit Kratzer', 'paint with scratch'),
    needsWater: false,
    how: L('Am Kratzer rostet der Stahl; der Rost kriecht unter den Lack.', 'At the scratch the steel rusts; the rust creeps under the paint.'),
  },
  {
    id: 'zinc',
    name: L('verzinkt, Kratzer', 'galvanised, scratch'),
    needsWater: false,
    how: L('Zink ist unedler: Am Kratzer löst sich Zink, der Stahl bleibt blank.', 'Zinc is less noble: at the scratch zinc dissolves, the steel stays bright.'),
  },
  {
    id: 'tin',
    name: L('verzinnt, Kratzer', 'tin-plated, scratch'),
    needsWater: false,
    how: L(
      'Zinn ist edler: Am Kratzer wird der Stahl zur Anode und rostet schneller als ohne Zinn.',
      'Tin is more noble: at the scratch the steel becomes the anode and rusts faster than without tin.',
    ),
  },
  {
    id: 'anode',
    name: L('Opferanode (Zink)', 'sacrificial anode (zinc)'),
    needsWater: true,
    how: L('Ein Zinkblock ist leitend mit dem Stahl verbunden und löst sich statt des Stahls.', 'A zinc block is connected to the steel and dissolves instead of the steel.'),
  },
  {
    id: 'current',
    name: L('Fremdstrom', 'impressed current'),
    needsWater: true,
    how: L('Ein Netzgerät drückt Elektronen in den Stahl; er wird zur Kathode.', 'A power supply pushes electrons into the steel; it becomes the cathode.'),
  },
  {
    id: 'steel',
    name: L('Edelstahl', 'stainless steel'),
    needsWater: false,
    how: L('Chrom im Stahl bildet eine dünne, dichte Oxidschicht (Passivierung).', 'Chromium in the steel forms a thin, dense oxide layer (passivation).'),
  },
];

export function protection(id: string): Protection {
  return PROTECTIONS.find((x) => x.id === id) ?? PROTECTIONS[0]!;
}

/** Bauteil und Schichten (Richtwerte). */
export const PLATE = {
  /** Dicke des Stahlblechs in µm. */
  steel: 2000,
  /** Lackschicht in µm und Jahre, bis sie undicht wird. */
  paint: 250,
  paintLife: { coast: 12, seawater: 6 } as Record<SiteId, number>,
  /** Zinkschicht (Feuerverzinken) in µm. */
  zinc: 85,
  /** Zinnschicht in µm. */
  tin: 2,
  /** Zink frisst sich am Kratzer etwas schneller ab (Faktor, Modellannahme). */
  zincScratch: 1.3,
  /** Stahl am Kratzer im verzinnten Blech: Faktor gegenüber blankem Stahl (Modellannahme). */
  tinScratch: 3,
  /** Rost kriecht unter den Lack: Faktor am Kratzer (Modellannahme). */
  paintScratch: 1.5,
  /** Edelstahl: Abtrag in µm pro Jahr (Richtwert). */
  stainless: { coast: 0.1, seawater: 1 } as Record<SiteId, number>,
  /** Fläche des Blechs im Wasser in m² und Masse der Opferanode in kg. */
  area: 1,
  anodeKg: 10,
  /** Fremdstrom: Spannung des Netzgeräts in V (Richtwert). */
  supplyVoltage: 2,
};

export interface ProtectionState {
  /** Verbleibende Stahldicke in µm (an der schlimmsten Stelle). */
  steel: number;
  /** Verbleibende Schutzschicht in µm (Lack, Zink, Zinn) oder Anodenmasse in kg. */
  layer: number;
  /** Größe der Schicht am Anfang (für Balken). */
  layerStart: number;
  /** Einheit der Schicht. */
  layerUnit: 'um' | 'kg' | 'none';
  /** Stahl rostet gerade sichtbar. */
  rusting: boolean;
  /** Stahl ist durchgerostet. */
  through: boolean;
  /** Schutzstrom in A (Opferanode, Fremdstrom). */
  current: number;
  /** Elektrische Energie im Jahr in kWh (Fremdstrom). */
  energyPerYear: number;
  /** Methode passt nicht zur Umgebung (z. B. Opferanode an der Luft). */
  invalid: boolean;
}

/** Abtrag des Stahls pro Jahr am Standort (µm/a). */
export function steelRate(site: SiteId): number {
  return corrosionEnvironment(site).steel;
}

/**
 * Zustand des Blechs nach `years` Jahren. Rechnet mit linearen Abtragsraten
 * (Richtwerte) und einfachen Faktoren für Kratzer (Modellannahmen).
 */
export function protectionAt(id: ProtectionId, site: SiteId, years: number): ProtectionState {
  const t = Math.max(0, years);
  const env = corrosionEnvironment(site);
  const vSteel = env.steel;
  const base: ProtectionState = { steel: PLATE.steel, layer: 0, layerStart: 0, layerUnit: 'none', rusting: false, through: false, current: 0, energyPerYear: 0, invalid: false };
  const finish = (lossUm: number, s: ProtectionState): ProtectionState => {
    const steel = Math.max(0, PLATE.steel - lossUm);
    return { ...s, steel, rusting: lossUm > 0.5, through: steel <= 0 };
  };
  const prot = protection(id);
  if (prot.needsWater && !env.immersed) return { ...finish(vSteel * t, base), invalid: true };
  switch (id) {
    case 'none':
      return finish(vSteel * t, base);
    case 'paint':
    case 'paintx': {
      const life = id === 'paintx' ? 0 : PLATE.paintLife[site];
      const factor = id === 'paintx' ? PLATE.paintScratch : 1;
      const layer = id === 'paintx' ? PLATE.paint : Math.max(0, PLATE.paint * (1 - t / life));
      return finish(Math.max(0, t - life) * vSteel * factor, { ...base, layer, layerStart: PLATE.paint, layerUnit: 'um' });
    }
    case 'zinc': {
      const vZn = env.zinc * PLATE.zincScratch;
      const zincGone = PLATE.zinc / vZn;
      const layer = Math.max(0, PLATE.zinc - vZn * t);
      return finish(Math.max(0, t - zincGone) * vSteel, { ...base, layer, layerStart: PLATE.zinc, layerUnit: 'um' });
    }
    case 'tin':
      return finish(vSteel * PLATE.tinScratch * t, { ...base, layer: PLATE.tin, layerStart: PLATE.tin, layerUnit: 'um' });
    case 'anode': {
      const I = protectionCurrent(PLATE.area, env.protectBare);
      const perYear = anodeMass('zn', I, 1, true);
      const gone = PLATE.anodeKg / perYear;
      return finish(Math.max(0, t - gone) * vSteel, { ...base, layer: Math.max(0, PLATE.anodeKg - perYear * t), layerStart: PLATE.anodeKg, layerUnit: 'kg', current: t < gone ? I : 0 });
    }
    case 'current': {
      const I = protectionCurrent(PLATE.area, env.protectBare);
      return { ...finish(0, base), current: I, energyPerYear: (PLATE.supplyVoltage * I * 8766) / 1000 };
    }
    case 'steel':
      return finish(PLATE.stainless[site] * t, base);
  }
}

/** Jahre, bis das Blech durchgerostet ist (Infinity, wenn nie im betrachteten Modell). */
export function yearsToFailure(id: ProtectionId, site: SiteId): number {
  let lo = 0;
  let hi = 2000;
  if (!protectionAt(id, site, hi).through) return Infinity;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (protectionAt(id, site, mid).through) hi = mid;
    else lo = mid;
  }
  return hi;
}

/* ------------------------------------------------------------------ */
/* Opferanode und Abtrag (vertieft)                                    */
/* ------------------------------------------------------------------ */

export type ObjectId = 'ship' | 'pipe';

export interface ProtectedObject {
  id: ObjectId;
  name: Localized;
  env: EnvironmentId;
  /** Typische Fläche in m² (Richtwert). */
  area: number;
  image: string;
}

export const OBJECTS: readonly ProtectedObject[] = [
  { id: 'ship', name: L('Schiffsrumpf', 'ship hull'), env: 'seawater', area: 500, image: 'ship' },
  { id: 'pipe', name: L('Rohrleitung im Boden', 'pipeline in the ground'), env: 'soil', area: 2000, image: 'pipe' },
];

export function protectedObject(id: string): ProtectedObject {
  return OBJECTS.find((o) => o.id === id) ?? OBJECTS[0]!;
}

export const ANODE_METALS: readonly CorrosionMetalId[] = ['zn', 'al', 'mg'];

export interface AnodeCalc {
  /** Schutzstromdichte in mA/m². */
  density: number;
  /** Schutzstrom in A. */
  current: number;
  /** Ladung in Ah über die Jahre. */
  charge: number;
  /** Masse theoretisch und praktisch in kg. */
  theoretical: number;
  practical: number;
  /** Ladung je kg theoretisch und praktisch. */
  capTheo: number;
  capPrac: number;
}

export function anodeCalc(obj: ObjectId, area: number, coated: boolean, metal: CorrosionMetalId, years: number): AnodeCalc {
  const env = corrosionEnvironment(protectedObject(obj).env);
  const density = coated ? env.protectCoated : env.protectBare;
  const current = protectionCurrent(area, density);
  const x = corrosionMetal(metal);
  return {
    density,
    current,
    charge: current * years * 8766,
    theoretical: anodeMass(metal, current, years),
    practical: anodeMass(metal, current, years, true),
    capTheo: theoreticalCapacity(metal),
    capPrac: x.anodeCapacity ?? theoreticalCapacity(metal),
  };
}

/** Abtrag (µm/Jahr) aller Metalle bei derselben Stromdichte (µA/cm²). */
export function ratesAt(microAmpPerCm2: number): { id: CorrosionMetalId; rate: number }[] {
  return CORROSION_METALS.map((x) => ({ id: x.id, rate: penetrationRate(x.id, microAmpPerCm2 * 1e-6) }));
}

/** Rostmengen für 1 g Eisen (für Aufgaben und Karten). */
export const RUST_PER_GRAM = rustFromIron(1);

/* ------------------------------------------------------------------ */
/* Texte                                                               */
/* ------------------------------------------------------------------ */

export function metalName(id: string, lang: Lang): string {
  return corrosionMetal(id).name[lang];
}

/** Stofffarben (Hex nur hier, wie bei den Aggregatzuständen). */
export const SUBSTANCE_COLORS = {
  /** Glanzlicht und Schatten auf Metall. */
  shine: '#ffffff',
  shade: '#000000',
  iron: '#8d939b',
  ironDark: '#5d636b',
  rust: '#a4522a',
  rustLight: '#c9783f',
  feoh2: '#6f8f63',
  fe2: '#9cc79a',
  water: '#3b8fd9',
  oil: '#d8b545',
  cacl2: '#eeeeea',
  prussian: '#244a9c',
  pink: '#e0408a',
  hydrogen: '#e9eef5',
  oxygen: '#e0483e',
  sodium: '#8e6cc9',
  chloride: '#58b368',
  paint: '#3f6f9f',
  zinc: '#b6c1cb',
  tin: '#d6dbe0',
  copper: '#c8733a',
  magnesium: '#d9d9d1',
  aluminium: '#c5cbd2',
  nickel: '#b3ad9c',
  stainless: '#aab4bf',
  soil: '#8a6a45',
  sea: '#2f6f9f',
};

/** Farbe eines Metalls. */
export function metalColor(id: string): string {
  const map: Record<CorrosionMetalId, string> = {
    fe: SUBSTANCE_COLORS.iron,
    zn: SUBSTANCE_COLORS.zinc,
    mg: SUBSTANCE_COLORS.magnesium,
    al: SUBSTANCE_COLORS.aluminium,
    cu: SUBSTANCE_COLORS.copper,
    sn: SUBSTANCE_COLORS.tin,
    ni: SUBSTANCE_COLORS.nickel,
  };
  return map[corrosionMetal(id).id];
}
