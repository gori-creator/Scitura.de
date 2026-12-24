/**
 * Rechenlogik zum Standardmodell: Elementarteilchen, Hadronen aus Quarks,
 * Wechselwirkungen, Erhaltungssätze, Beta-Zerfall und Spuren im Detektor.
 *
 * Zahlenwerte: gerundet nach Particle Data Group (PDG 2024), aus dem Gedächtnis
 * übernommen und nicht gegen die Quelle geprüft (Entwurf), ebenso Lebensdauern,
 * Halbwertszeiten, Zerfallsenergien und Entdeckungsjahre. Quarkmassen sind
 * schemaabhängig (hier gerundete MS-bar-Werte, Top aus direkten Messungen).
 * Neutrinomassen: nur eine obere Schranke. Relative Stärken der Wechselwirkungen
 * sind Größenordnungen (Entwurf).
 */

export interface Bi {
  de: string;
  en: string;
}
const L = (de: string, en: string): Bi => ({ de, en });

/* ------------------------------------------------------------------ */
/* Konstanten                                                           */
/* ------------------------------------------------------------------ */

/** Lichtgeschwindigkeit in m/s (exakt). */
export const C = 299792458;
/** ħ·c in MeV·fm (CODATA 2018: 197,3269804). */
export const HBARC = 197.3269804;
export const ME = 0.511;
export const MP = 938.272;
export const MN = 939.565;
export const MPI = 139.57;
export const MPI0 = 134.977;
export const MMU = 105.658;
export const MTAU = 1776.93;
export const MLAMBDA = 1115.683;
/** Masse des W- und Z-Bosons in MeV. */
export const MW = 80369;
export const MZ = 91188;
export const MH = 125200;
/** Konstanten für den Vergleich Schwerkraft/Coulombkraft zweier Protonen. */
export const G_NEWTON = 6.6743e-11;
export const K_COULOMB = 8.9875517923e9;
export const E_CHARGE = 1.602176634e-19;
export const M_PROTON_KG = 1.67262192369e-27;

/* ------------------------------------------------------------------ */
/* Elementarteilchen                                                    */
/* ------------------------------------------------------------------ */

export type Cls = 'quark' | 'lepton' | 'boson' | 'higgs';
export type Force = 'st' | 'em' | 'sw';

export interface Particle {
  id: string;
  sym: string;
  /** Symbol des Antiteilchens. */
  asym: string;
  name: Bi;
  cls: Cls;
  /** Generation 1–3, Bosonen 0. */
  gen: number;
  /** Ladung in Dritteln der Elementarladung. */
  q3: number;
  /** Masse in MeV/c² (0 masselos, bei Neutrinos obere Schranke). */
  mass: number;
  forces: readonly Force[];
  /** Spin als Text. */
  spin: string;
  /** Teilchen ist sein eigenes Antiteilchen. */
  self?: boolean;
  /** Lebensdauer in Sekunden; `null` stabil bzw. nicht sinnvoll. */
  life: number | null;
  /** Entdeckt oder nachgewiesen. */
  found: Bi;
  /** Wo es eine Rolle spielt. */
  role: Bi;
}

export const NU_LIMIT = 0.45e-6; // MeV (KATRIN 2025: m_ν < 0,45 eV)

const ALL: readonly Force[] = ['st', 'em', 'sw'];
const LEP: readonly Force[] = ['em', 'sw'];
const NEU: readonly Force[] = ['sw'];

export const PARTICLES: readonly Particle[] = [
  { id: 'u', sym: 'u', asym: 'ū', name: L('Up-Quark', 'up quark'), cls: 'quark', gen: 1, q3: 2, mass: 2.2, forces: ALL, spin: '1/2', life: null, found: L('1968 am SLAC im Proton nachgewiesen', 'seen inside the proton at SLAC in 1968'), role: L('Baustein von Proton und Neutron', 'building block of proton and neutron') },
  { id: 'c', sym: 'c', asym: 'c̄', name: L('Charm-Quark', 'charm quark'), cls: 'quark', gen: 2, q3: 2, mass: 1270, forces: ALL, spin: '1/2', life: null, found: L('1974 als J/ψ-Teilchen entdeckt', 'found in 1974 as the J/ψ particle'), role: L('in Beschleunigern erzeugt', 'produced in accelerators') },
  { id: 't', sym: 't', asym: 't̄', name: L('Top-Quark', 'top quark'), cls: 'quark', gen: 3, q3: 2, mass: 173000, forces: ALL, spin: '1/2', life: 5e-25, found: L('1995 am Fermilab entdeckt', 'discovered at Fermilab in 1995'), role: L('schwerstes Teilchen; zerfällt, bevor es Hadronen bildet', 'heaviest particle; decays before it forms hadrons') },
  { id: 'd', sym: 'd', asym: 'd̄', name: L('Down-Quark', 'down quark'), cls: 'quark', gen: 1, q3: -1, mass: 4.7, forces: ALL, spin: '1/2', life: null, found: L('1968 am SLAC im Proton nachgewiesen', 'seen inside the proton at SLAC in 1968'), role: L('Baustein von Proton und Neutron', 'building block of proton and neutron') },
  { id: 's', sym: 's', asym: 's̄', name: L('Strange-Quark', 'strange quark'), cls: 'quark', gen: 2, q3: -1, mass: 93, forces: ALL, spin: '1/2', life: null, found: L('1964 im Quarkmodell vorgeschlagen', 'proposed in the quark model in 1964'), role: L('in Kaonen der Höhenstrahlung', 'in kaons from cosmic rays') },
  { id: 'b', sym: 'b', asym: 'b̄', name: L('Bottom-Quark', 'bottom quark'), cls: 'quark', gen: 3, q3: -1, mass: 4180, forces: ALL, spin: '1/2', life: null, found: L('1977 am Fermilab entdeckt', 'discovered at Fermilab in 1977'), role: L('in Beschleunigern erzeugt', 'produced in accelerators') },
  { id: 'e', sym: 'e⁻', asym: 'e⁺', name: L('Elektron', 'electron'), cls: 'lepton', gen: 1, q3: -3, mass: ME, forces: LEP, spin: '1/2', life: null, found: L('1897 von J. J. Thomson entdeckt', 'discovered by J. J. Thomson in 1897'), role: L('Hülle aller Atome, Strom', 'shell of all atoms, electric current') },
  { id: 'mu', sym: 'μ⁻', asym: 'μ⁺', name: L('Myon', 'muon'), cls: 'lepton', gen: 2, q3: -3, mass: MMU, forces: LEP, spin: '1/2', life: 2.197e-6, found: L('1936 in der Höhenstrahlung entdeckt', 'discovered in cosmic rays in 1936'), role: L('erreicht aus 15 km Höhe den Boden', 'reaches the ground from 15 km up') },
  { id: 'tau', sym: 'τ⁻', asym: 'τ⁺', name: L('Tauon', 'tau'), cls: 'lepton', gen: 3, q3: -3, mass: MTAU, forces: LEP, spin: '1/2', life: 2.9e-13, found: L('1975 am SLAC entdeckt', 'discovered at SLAC in 1975'), role: L('in Beschleunigern erzeugt', 'produced in accelerators') },
  { id: 've', sym: 'ν_e', asym: 'ν̄_e', name: L('Elektron-Neutrino', 'electron neutrino'), cls: 'lepton', gen: 1, q3: 0, mass: NU_LIMIT, forces: NEU, spin: '1/2', life: null, found: L('1956 an einem Kernreaktor nachgewiesen', 'detected at a nuclear reactor in 1956'), role: L('aus der Sonne und aus Reaktoren', 'from the Sun and from reactors') },
  { id: 'vmu', sym: 'ν_μ', asym: 'ν̄_μ', name: L('Myon-Neutrino', 'muon neutrino'), cls: 'lepton', gen: 2, q3: 0, mass: NU_LIMIT, forces: NEU, spin: '1/2', life: null, found: L('1962 an einem Beschleuniger nachgewiesen', 'detected at an accelerator in 1962'), role: L('entsteht beim Pion-Zerfall', 'created in pion decay') },
  { id: 'vtau', sym: 'ν_τ', asym: 'ν̄_τ', name: L('Tau-Neutrino', 'tau neutrino'), cls: 'lepton', gen: 3, q3: 0, mass: NU_LIMIT, forces: NEU, spin: '1/2', life: null, found: L('2000 im DONUT-Experiment nachgewiesen', 'detected by the DONUT experiment in 2000'), role: L('entsteht mit Tauonen', 'produced together with taus') },
  { id: 'g', sym: 'g', asym: 'g', name: L('Gluon', 'gluon'), cls: 'boson', gen: 0, q3: 0, mass: 0, forces: ['st'], spin: '1', self: true, life: null, found: L('1979 am DESY nachgewiesen', 'evidence found at DESY in 1979'), role: L('hält Quarks zusammen', 'holds quarks together') },
  { id: 'gamma', sym: 'γ', asym: 'γ', name: L('Photon', 'photon'), cls: 'boson', gen: 0, q3: 0, mass: 0, forces: ['em'], spin: '1', self: true, life: null, found: L('1905 gedeutet, 1923 im Compton-Effekt bestätigt', 'interpreted in 1905, confirmed by the Compton effect in 1923'), role: L('Licht, Funk, Röntgenstrahlung', 'light, radio, X-rays') },
  { id: 'Z', sym: 'Z⁰', asym: 'Z⁰', name: L('Z-Boson', 'Z boson'), cls: 'boson', gen: 0, q3: 0, mass: MZ, forces: ['sw'], spin: '1', self: true, life: 2.6e-25, found: L('1983 am CERN entdeckt', 'discovered at CERN in 1983'), role: L('schwache Wechselwirkung ohne Ladungsübertrag', 'weak interaction without charge transfer') },
  { id: 'W', sym: 'W⁺', asym: 'W⁻', name: L('W-Boson', 'W boson'), cls: 'boson', gen: 0, q3: 3, mass: MW, forces: ['em', 'sw'], spin: '1', life: 3.1e-25, found: L('1983 am CERN entdeckt', 'discovered at CERN in 1983'), role: L('vermittelt den Beta-Zerfall', 'mediates beta decay') },
  { id: 'H', sym: 'H', asym: 'H', name: L('Higgs-Boson', 'Higgs boson'), cls: 'higgs', gen: 0, q3: 0, mass: MH, forces: ['sw'], spin: '0', self: true, life: 1.6e-22, found: L('2012 am CERN entdeckt', 'discovered at CERN in 2012'), role: L('Anregung des Higgs-Feldes', 'excitation of the Higgs field') },
];

export const PARTICLE_IDS = PARTICLES.map((p) => p.id);

export function particle(id: string): Particle {
  return PARTICLES.find((p) => p.id === id) ?? PARTICLES[0]!;
}

/** Ladung als Bruch: „+2/3“, „−1“, „0“. */
export function charge3Text(q3: number): string {
  if (q3 === 0) return '0';
  const sign = q3 > 0 ? '+' : '−';
  const a = Math.abs(q3);
  return a % 3 === 0 ? `${sign}${a / 3}` : `${sign}${a}/3`;
}

/** Masse in passender Einheit; `num` formatiert sprachrichtig. */
export function massText(m: number, num: (x: number, d: number) => string): string {
  if (m === 0) return '0';
  if (m < 0.001) return `< ${num(m * 1e6, 2)} eV/c²`;
  if (m < 1) return `${num(m, 3)} MeV/c²`;
  if (m < 1000) return `${num(m, m < 100 ? 1 : 0)} MeV/c²`;
  if (m < 100000) return `${num(m / 1000, m < 10000 ? 2 : 1)} GeV/c²`;
  return `${num(m / 1000, 0)} GeV/c²`;
}

/* ------------------------------------------------------------------ */
/* Hadronen                                                             */
/* ------------------------------------------------------------------ */

export type QuarkId = 'u' | 'd' | 's' | 'c' | 'b' | 't' | 'ub' | 'db' | 'sb' | 'cb' | 'bb' | 'tb';
export const QUARK_IDS: readonly QuarkId[] = ['u', 'd', 's', 'c', 'b', 't', 'ub', 'db', 'sb', 'cb', 'bb', 'tb'];

export const flavour = (q: QuarkId): string => q[0]!;
export const isAnti = (q: QuarkId): boolean => q.length === 2;
export const quarkSymbol = (q: QuarkId): string => (isAnti(q) ? particle(flavour(q)).asym : particle(q).sym);
export const quarkQ3 = (q: QuarkId): number => (isAnti(q) ? -1 : 1) * particle(flavour(q)).q3;
/** Ruhemasse des (Anti-)Quarks in MeV/c². */
export const quarkMass = (q: QuarkId): number => particle(flavour(q)).mass;

export type HadronKind = 'none' | 'single' | 'baryon' | 'antibaryon' | 'meson' | 'invalid' | 'top';

interface Listed {
  sym: string;
  /** Masse in MeV/c². */
  mass: number;
  /** Lebensdauer in s (Größenordnung). */
  life: number | null;
  note?: Bi;
}

const n = (sym: string, mass: number, life: number | null, note?: Bi): Listed => ({ sym, mass, life, note });

/** Baryonen nach sortiertem Quarkinhalt (leichtester Zustand). */
export const BARYONS: Record<string, Listed> = {
  uud: n('p', MP, null, L('Proton, stabil; auch Δ⁺ hat diesen Inhalt.', 'Proton, stable; Δ⁺ has the same content.')),
  udd: n('n', MN, 878, L('Neutron; ein freies zerfällt (mittlere Lebensdauer etwa 15 Minuten).', 'Neutron; a free one decays (mean life about 15 minutes).')),
  uuu: n('Δ⁺⁺', 1232, 6e-24),
  ddd: n('Δ⁻', 1232, 6e-24),
  uds: n('Λ⁰', MLAMBDA, 2.6e-10, L('Auch das schwerere Σ⁰ hat diesen Inhalt.', 'The heavier Σ⁰ has the same content.')),
  uus: n('Σ⁺', 1189.4, 8.0e-11),
  dds: n('Σ⁻', 1197.4, 1.5e-10),
  uss: n('Ξ⁰', 1314.9, 2.9e-10),
  dss: n('Ξ⁻', 1321.7, 1.6e-10),
  sss: n('Ω⁻', 1672.5, 8.2e-11, L('1964 gefunden, vom Quarkmodell vorhergesagt.', 'Found in 1964 after the quark model predicted it.')),
  udc: n('Λc⁺', 2286.5, 2.0e-13),
  udb: n('Λb⁰', 5619.6, 1.5e-12),
  uuc: n('Σc⁺⁺', 2454, null),
  usc: n('Ξc⁺', 2467.7, 4.5e-13),
  dsc: n('Ξc⁰', 2470.4, 1.5e-13),
  ssc: n('Ωc⁰', 2695.2, 2.7e-13),
};

/** Mesonen: „Quark|Antiquark“. */
export const MESONS: Record<string, Listed> = {
  'u|d': n('π⁺', MPI, 2.6e-8),
  'd|u': n('π⁻', MPI, 2.6e-8),
  'u|u': n('π⁰', MPI0, 8.4e-17, L('Überlagerung aus u ū und d d̄.', 'A superposition of u ū and d d̄.')),
  'd|d': n('π⁰', MPI0, 8.4e-17, L('Überlagerung aus u ū und d d̄.', 'A superposition of u ū and d d̄.')),
  'u|s': n('K⁺', 493.7, 1.24e-8),
  's|u': n('K⁻', 493.7, 1.24e-8),
  'd|s': n('K⁰', 497.6, null),
  's|d': n('K̄⁰', 497.6, null),
  's|s': n('φ', 1019.5, 1.5e-22),
  'c|c': n('J/ψ', 3096.9, 7e-21, L('1974 entdeckt: Charm-Quark und Antiquark.', 'Found in 1974: charm quark with its antiquark.')),
  'c|u': n('D⁰', 1864.8, 4.1e-13),
  'u|c': n('D̄⁰', 1864.8, 4.1e-13),
  'c|d': n('D⁺', 1869.7, 1.0e-12),
  'd|c': n('D⁻', 1869.7, 1.0e-12),
  'c|s': n('Ds⁺', 1968.4, 5.0e-13),
  's|c': n('Ds⁻', 1968.4, 5.0e-13),
  'u|b': n('B⁺', 5279.3, 1.6e-12),
  'b|u': n('B⁻', 5279.3, 1.6e-12),
  'd|b': n('B⁰', 5279.7, 1.5e-12),
  'b|d': n('B̄⁰', 5279.7, 1.5e-12),
  's|b': n('Bs⁰', 5366.9, 1.5e-12),
  'b|s': n('B̄s⁰', 5366.9, 1.5e-12),
  'c|b': n('Bc⁺', 6274.5, 5.1e-13),
  'b|c': n('Bc⁻', 6274.5, 5.1e-13),
  'b|b': n('Υ', 9460.4, 1.2e-20),
};

const ORDER = 'udscbt';
export const sortFlavours = (list: readonly string[]): string => [...list].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).join('');

export interface Hadron {
  kind: HadronKind;
  q3: number;
  /** Baryonenzahl in Dritteln. */
  b3: number;
  /** Strangeness (s zählt −1, s̄ +1). */
  s: number;
  /** Charm (c +1, c̄ −1). */
  c: number;
  /** Bottomness (b −1, b̄ +1). */
  bot: number;
  /** Symbol oder `null`, wenn hier nicht aufgeführt. */
  sym: string | null;
  mass: number | null;
  life: number | null;
  note?: Bi;
  /** Summe der Ruhemassen der (Anti-)Quarks in MeV/c². */
  quarkSum: number;
}

export function combine(qs: readonly QuarkId[]): Hadron {
  const q3 = qs.reduce((a, q) => a + quarkQ3(q), 0);
  const anti = qs.filter(isAnti).length;
  const quarks = qs.length - anti;
  const count = (f: string): number => qs.filter((q) => flavour(q) === f && !isAnti(q)).length - qs.filter((q) => flavour(q) === f && isAnti(q)).length;
  const base = {
    q3,
    b3: quarks - anti,
    s: -count('s'),
    c: count('c'),
    bot: -count('b'),
    sym: null as string | null,
    mass: null as number | null,
    life: null as number | null,
    quarkSum: qs.reduce((a, q) => a + quarkMass(q), 0),
  };
  if (qs.length === 0) return { ...base, kind: 'none' };
  if (qs.length === 1) return { ...base, kind: 'single' };
  const kind: HadronKind | null = qs.length === 3 && anti === 0 ? 'baryon' : qs.length === 3 && anti === 3 ? 'antibaryon' : qs.length === 2 && anti === 1 ? 'meson' : null;
  if (!kind) return { ...base, kind: 'invalid' };
  if (qs.some((q) => flavour(q) === 't')) return { ...base, kind: 'top' };
  let hit: Listed | undefined;
  if (kind === 'meson') {
    const q = qs.find((x) => !isAnti(x))!;
    const a = qs.find(isAnti)!;
    hit = MESONS[`${flavour(q)}|${flavour(a)}`];
  } else {
    hit = BARYONS[sortFlavours(qs.map(flavour))];
    if (hit && kind === 'antibaryon') hit = { ...hit, sym: ANTI_BARYON[hit.sym] ?? `anti-${hit.sym}`, note: undefined };
  }
  if (!hit) return { ...base, kind };
  return { ...base, kind, sym: hit.sym, mass: hit.mass, life: hit.life, note: hit.note };
}

const ANTI_BARYON: Record<string, string> = { p: 'p̄', n: 'n̄', 'Λ⁰': 'Λ̄⁰', 'Ω⁻': 'Ω̄⁺', 'Δ⁺⁺': 'Δ̄⁻⁻', 'Δ⁻': 'Δ̄⁺' };

/** Anteil der Quark-Ruhemassen an der Hadronmasse (0 bis 1); `null` ohne Listenwert. */
export function quarkShare(h: Hadron): number | null {
  return h.mass ? h.quarkSum / h.mass : null;
}

/* ------------------------------------------------------------------ */
/* Wechselwirkungen                                                     */
/* ------------------------------------------------------------------ */

export type ForceId = Force | 'gr';
export const FORCE_IDS: readonly ForceId[] = ['st', 'em', 'sw', 'gr'];

export interface Interaction {
  id: ForceId;
  name: Bi;
  carrier: Bi;
  /** Austauschteilchen-Masse in MeV (0 = masselos). */
  carrierMass: number;
  range: Bi;
  /** Relative Stärke als Zehnerpotenz (Größenordnung, Entwurf). */
  strength: number;
  inModel: boolean;
  role: Bi;
}

export const INTERACTIONS: Record<ForceId, Interaction> = {
  st: {
    id: 'st',
    name: L('starke Wechselwirkung', 'strong interaction'),
    carrier: L('8 Gluonen', '8 gluons'),
    carrierMass: 0,
    range: L('rund 10⁻¹⁵ m (Einschluss)', 'about 10⁻¹⁵ m (confinement)'),
    strength: 0,
    inModel: true,
    role: L('bindet Quarks zu Hadronen, hält Atomkerne zusammen', 'binds quarks into hadrons and holds nuclei together'),
  },
  em: {
    id: 'em',
    name: L('elektromagnetische Wechselwirkung', 'electromagnetic interaction'),
    carrier: L('Photon γ', 'photon γ'),
    carrierMass: 0,
    range: L('unendlich (Abnahme mit 1/r²)', 'infinite (falls off as 1/r²)'),
    strength: -2,
    inModel: true,
    role: L('Atome, Chemie, Licht, Reibung', 'atoms, chemistry, light, friction'),
  },
  sw: {
    id: 'sw',
    name: L('schwache Wechselwirkung', 'weak interaction'),
    carrier: L('W⁺, W⁻, Z⁰', 'W⁺, W⁻, Z⁰'),
    carrierMass: MW,
    range: L('rund 10⁻¹⁸ m', 'about 10⁻¹⁸ m'),
    strength: -5,
    inModel: true,
    role: L('Beta-Zerfall, Fusion in der Sonne', 'beta decay, fusion in the Sun'),
  },
  gr: {
    id: 'gr',
    name: L('Gravitation', 'gravity'),
    carrier: L('nicht im Standardmodell', 'not in the Standard Model'),
    carrierMass: 0,
    range: L('unendlich (Abnahme mit 1/r²)', 'infinite (falls off as 1/r²)'),
    strength: -39,
    inModel: false,
    role: L('Planeten, Fallen, Galaxien', 'planets, falling, galaxies'),
  },
};

/** Reichweite eines Austausches in m: r ≈ ħ·c / (m·c²) (Yukawa). Masselos: Infinity. */
export function yukawaRange(massMeV: number): number {
  return massMeV > 0 ? (HBARC / massMeV) * 1e-15 : Infinity;
}

/** Dämpfungsfaktor e^(−r/λ) im Abstand r (m); masselose Teilchen: 1. */
export function damping(massMeV: number, r: number): number {
  const lam = yukawaRange(massMeV);
  return Number.isFinite(lam) ? Math.exp(-r / lam) : 1;
}

/** Schwerkraft durch Coulombkraft zweier Protonen (vom Abstand unabhängig). */
export function gravityOverCoulomb(): number {
  return (G_NEWTON * M_PROTON_KG ** 2) / (K_COULOMB * E_CHARGE ** 2);
}

/** Wer wechselwirkt wie (für die Übersicht der Teilchenpaare). */
export type Probe = 'e' | 'nu' | 'u' | 'p' | 'n' | 'gamma';
export const PROBES: readonly Probe[] = ['e', 'nu', 'u', 'p', 'n', 'gamma'];

export const PROBE_FORCES: Record<Probe, Record<ForceId, boolean>> = {
  e: { st: false, em: true, sw: true, gr: true },
  nu: { st: false, em: false, sw: true, gr: true },
  u: { st: true, em: true, sw: true, gr: true },
  p: { st: true, em: true, sw: true, gr: true },
  n: { st: true, em: true, sw: true, gr: true },
  gamma: { st: false, em: true, sw: false, gr: true },
};

export const PROBE_NAMES: Record<Probe, Bi> = {
  e: L('Elektron', 'electron'),
  nu: L('Neutrino', 'neutrino'),
  u: L('Up-Quark', 'up quark'),
  p: L('Proton', 'proton'),
  n: L('Neutron', 'neutron'),
  gamma: L('Photon', 'photon'),
};

export const PROBE_NOTES: Record<Probe, Bi> = {
  e: L('Geladen, aber ohne Farbladung: keine starke Wechselwirkung.', 'Charged but without colour charge: no strong interaction.'),
  nu: L('Keine Ladung, keine Farbe: nur schwach (und Schwerkraft). Deshalb so schwer nachzuweisen.', 'No charge, no colour: only weak (and gravity). That is why it is so hard to detect.'),
  u: L('Trägt Farbe und Ladung: alle drei Wechselwirkungen des Modells.', 'Carries colour and charge: all three interactions of the model.'),
  p: L('Besteht aus Quarks: stark und elektromagnetisch.', 'Made of quarks: strong and electromagnetic.'),
  n: L('Gesamtladung null, aber geladene Quarks: nur über sein magnetisches Moment elektromagnetisch.', 'Total charge zero but charged quarks: electromagnetic only through its magnetic moment.'),
  gamma: L('Wechselwirkt nur mit geladenen Teilchen, trägt selbst keine Ladung.', 'Couples to charged particles only and carries no charge itself.'),
};

/* ------------------------------------------------------------------ */
/* Erhaltungssätze                                                      */
/* ------------------------------------------------------------------ */

export interface Species {
  sym: string;
  name: Bi;
  q: number;
  /** Baryonenzahl. */
  b: number;
  le: number;
  lm: number;
  lt: number;
  s: number;
  mass: number;
}

const sp = (sym: string, de: string, en: string, q: number, b: number, le: number, lm: number, lt: number, s: number, mass: number): Species => ({ sym, name: L(de, en), q, b, le, lm, lt, s, mass });

export const SPECIES = {
  p: sp('p', 'Proton', 'proton', 1, 1, 0, 0, 0, 0, MP),
  pbar: sp('p̄', 'Antiproton', 'antiproton', -1, -1, 0, 0, 0, 0, MP),
  n: sp('n', 'Neutron', 'neutron', 0, 1, 0, 0, 0, 0, MN),
  lambda: sp('Λ⁰', 'Lambda', 'lambda', 0, 1, 0, 0, 0, -1, MLAMBDA),
  em: sp('e⁻', 'Elektron', 'electron', -1, 0, 1, 0, 0, 0, ME),
  ep: sp('e⁺', 'Positron', 'positron', 1, 0, -1, 0, 0, 0, ME),
  mum: sp('μ⁻', 'Myon', 'muon', -1, 0, 0, 1, 0, 0, MMU),
  mup: sp('μ⁺', 'Antimyon', 'antimuon', 1, 0, 0, -1, 0, 0, MMU),
  taum: sp('τ⁻', 'Tauon', 'tau', -1, 0, 0, 0, 1, 0, MTAU),
  ve: sp('ν_e', 'Elektron-Neutrino', 'electron neutrino', 0, 0, 1, 0, 0, 0, 0),
  veb: sp('ν̄_e', 'Antineutrino', 'antineutrino', 0, 0, -1, 0, 0, 0, 0),
  vm: sp('ν_μ', 'Myon-Neutrino', 'muon neutrino', 0, 0, 0, 1, 0, 0, 0),
  vt: sp('ν_τ', 'Tau-Neutrino', 'tau neutrino', 0, 0, 0, 0, 1, 0, 0),
  pip: sp('π⁺', 'Pion', 'pion', 1, 0, 0, 0, 0, 0, MPI),
  pim: sp('π⁻', 'Pion', 'pion', -1, 0, 0, 0, 0, 0, MPI),
  pi0: sp('π⁰', 'Pion', 'pion', 0, 0, 0, 0, 0, 0, MPI0),
  gam: sp('γ', 'Photon', 'photon', 0, 0, 0, 0, 0, 0, 0),
} as const;

export type SpeciesId = keyof typeof SPECIES;

export interface Reaction {
  id: string;
  in: readonly SpeciesId[];
  out: readonly SpeciesId[];
  /** Wechselwirkung, wenn erlaubt. */
  force: Force | 'none';
  title: Bi;
  note: Bi;
  /** Nur mit einem Stoßpartner möglich (Impulserhaltung). */
  needsPartner?: boolean;
  /** Neutrinooszillation: verletzt im Schulmodell die Familienzahl, wird aber beobachtet. */
  oscillation?: boolean;
}

const rx = (id: string, i: SpeciesId[], o: SpeciesId[], force: Force | 'none', title: Bi, note: Bi, extra: Partial<Reaction> = {}): Reaction => ({ id, in: i, out: o, force, title, note, ...extra });

export const REACTIONS: readonly Reaction[] = [
  rx('beta', ['n'], ['p', 'em', 'veb'], 'sw', L('Beta-minus-Zerfall', 'beta-minus decay'), L('So zerfällt das freie Neutron.', 'This is how a free neutron decays.')),
  rx('noNu', ['n'], ['p', 'em'], 'none', L('Beta-Zerfall ohne Antineutrino?', 'beta decay without antineutrino?'), L('Ohne Antineutrino stimmt die Elektron-Leptonenzahl nicht. Das kontinuierliche Energiespektrum verrät den fehlenden Partner.', 'Without the antineutrino the electron lepton number fails. The continuous energy spectrum reveals the missing partner.')),
  rx('betaPlusFree', ['p'], ['n', 'ep', 've'], 'sw', L('Freies Proton zerfällt?', 'does a free proton decay?'), L('Ladung und Zahlen passen, aber Neutron und Positron sind schwerer als das Proton. Im Kern kann die Energie vom Tochterkern kommen.', 'Charge and numbers fit, but neutron and positron are heavier than the proton. Inside a nucleus the energy can come from the daughter nucleus.')),
  rx('pdecay', ['p'], ['ep', 'pi0'], 'none', L('Zerfall des Protons', 'proton decay'), L('Baryonenzahl und Elektron-Leptonenzahl gehen verloren. Trotz langer Suche wurde das nie beobachtet.', 'Baryon number and electron lepton number are lost. It has never been observed despite long searches.')),
  rx('mu', ['mum'], ['em', 'veb', 'vm'], 'sw', L('Myon-Zerfall', 'muon decay'), L('Jede Familie behält ihre Leptonenzahl.', 'Each family keeps its lepton number.')),
  rx('mugamma', ['mum'], ['em', 'gam'], 'none', L('Myon zu Elektron und Photon?', 'muon into electron and photon?'), L('Ladung und Energie passen, die Familienzahlen aber nicht. Noch nie beobachtet.', 'Charge and energy fit, the family numbers do not. Never observed.')),
  rx('pion', ['pip'], ['mup', 'vm'], 'sw', L('Pion-Zerfall', 'pion decay'), L('So entstehen die Myonen der Höhenstrahlung (dort auch mit π⁻).', 'This is how cosmic-ray muons are made (also from π⁻).')),
  rx('pi0', ['pi0'], ['gam', 'gam'], 'em', L('Pion in zwei Photonen', 'pion into two photons'), L('Sehr schnell, weil die elektromagnetische Wechselwirkung wirkt.', 'Very fast because the electromagnetic interaction acts.')),
  rx('pip', ['pim', 'p'], ['n', 'pi0'], 'st', L('Ladungsaustausch beim Pion', 'charge exchange of a pion'), L('Eine starke Reaktion mit Energiegewinn.', 'A strong reaction that releases energy.')),
  rx('pp', ['p', 'p'], ['p', 'p', 'p', 'pbar'], 'st', L('Antiproton erzeugen', 'making an antiproton'), L('Ein neues Proton-Antiproton-Paar entsteht aus Bewegungsenergie.', 'A new proton–antiproton pair is created from kinetic energy.')),
  rx('ibd', ['veb', 'p'], ['ep', 'n'], 'sw', L('Neutrino-Nachweis am Reaktor', 'detecting reactor neutrinos'), L('So wurde das Neutrino 1956 nachgewiesen.', 'This is how the neutrino was detected in 1956.')),
  rx('ibdWrong', ['ve', 'p'], ['ep', 'n'], 'none', L('Geht es auch mit dem Neutrino?', 'does it work with a neutrino too?'), L('Neutrino (Lₑ = +1) und Positron (Lₑ = −1) passen nicht zusammen.', 'Neutrino (Lₑ = +1) and positron (Lₑ = −1) do not match.')),
  rx('capture', ['mum', 'p'], ['n', 'vm'], 'sw', L('Myoneneinfang', 'muon capture'), L('Ein Kern fängt ein Myon ein.', 'A nucleus captures a muon.')),
  rx('pair', ['gam'], ['em', 'ep'], 'em', L('Paarbildung aus einem Photon', 'pair production from one photon'), L('Energie und Ladung passen ab 1,022 MeV. Den Impuls muss ein Atomkern aufnehmen.', 'Energy and charge fit from 1.022 MeV. A nucleus has to take up the momentum.'), { needsPartner: true }),
  rx('annih', ['em', 'ep'], ['gam', 'gam'], 'em', L('Vernichtung', 'annihilation'), L('Die PET-Untersuchung beruht darauf.', 'PET scans are based on it.')),
  rx('gammaN', ['n'], ['p', 'gam'], 'none', L('Neutron zu Proton und Photon?', 'neutron into proton and photon?'), L('Die Ladung ändert sich: ausgeschlossen.', 'The charge would change: impossible.')),
  rx('tau', ['taum'], ['pim', 'vt'], 'sw', L('Tauon-Zerfall', 'tau decay'), L('Das Tauon ist schwer genug, um in ein Pion zu zerfallen.', 'The tau is heavy enough to decay into a pion.')),
  rx('lambda', ['lambda'], ['p', 'pim'], 'sw', L('Lambda-Zerfall', 'lambda decay'), L('Die Strangeness ändert sich: nur schwache Wechselwirkung kann das.', 'Strangeness changes: only the weak interaction can do that.')),
  rx('osc', ['vm'], ['ve'], 'none', L('Neutrino wechselt die Sorte?', 'Does a neutrino change type?'), L('Im Standardmodell der Schule ist die Familienzahl erhalten. Neutrinooszillationen verletzen sie: Sie wurden beobachtet und zeigen, dass Neutrinos Masse haben.', 'In the school version of the Standard Model each family number is conserved. Neutrino oscillations break it: they are observed and show that neutrinos have mass.'), { oscillation: true }),
];

export const REACTION_IDS = REACTIONS.map((r) => r.id);
export const reaction = (id: string): Reaction => REACTIONS.find((r) => r.id === id) ?? REACTIONS[0]!;

export type Quantity = 'q' | 'b' | 'le' | 'lm' | 'lt';
export const QUANTITIES: readonly Quantity[] = ['q', 'b', 'le', 'lm', 'lt'];

export const QUANTITY_NAMES: Record<Quantity, Bi> = {
  q: L('Ladung Q', 'charge Q'),
  b: L('Baryonenzahl B', 'baryon number B'),
  le: L('Elektron-Zahl Lₑ', 'electron number Lₑ'),
  lm: L('Myon-Zahl Lμ', 'muon number Lμ'),
  lt: L('Tau-Zahl Lτ', 'tau number Lτ'),
};

export interface Balance {
  key: Quantity | 's';
  before: number;
  after: number;
  ok: boolean;
}

export type EnergyCase =
  | { kind: 'decay'; q: number }
  | { kind: 'collision'; q: number; threshold: number };

export type Verdict = 'allowed' | 'forbidden' | 'partner' | 'osc';

export interface Analysis {
  rows: Balance[];
  strangeness: Balance;
  energy: EnergyCase;
  verdict: Verdict;
  /** Verletzte Erhaltungsgrößen; „energy“ zusätzlich. */
  broken: (Quantity | 'energy')[];
}

const total = (list: readonly SpeciesId[], key: keyof Omit<Species, 'sym' | 'name'>): number => list.reduce((a, id) => a + SPECIES[id][key], 0);

export function energyOf(r: Reaction): EnergyCase {
  const before = total(r.in, 'mass');
  const after = total(r.out, 'mass');
  const q = before - after;
  if (r.in.length === 1) return { kind: 'decay', q };
  // Schwellenenergie beim Stoß auf ein ruhendes Ziel (zweites Teilchen).
  const target = SPECIES[r.in[1]!].mass;
  const threshold = q >= 0 ? 0 : (after ** 2 - before ** 2) / (2 * target);
  return { kind: 'collision', q, threshold };
}

export function analyse(r: Reaction): Analysis {
  const rows: Balance[] = QUANTITIES.map((key) => {
    const before = total(r.in, key);
    const after = total(r.out, key);
    return { key, before, after, ok: before === after };
  });
  const strangeness: Balance = { key: 's', before: total(r.in, 's'), after: total(r.out, 's'), ok: total(r.in, 's') === total(r.out, 's') };
  const energy = energyOf(r);
  const broken: (Quantity | 'energy')[] = rows.filter((x) => !x.ok).map((x) => x.key as Quantity);
  if (energy.kind === 'decay' && energy.q < 0 && !r.needsPartner && !r.oscillation) broken.push('energy');
  const verdict: Verdict = r.oscillation ? 'osc' : broken.length ? 'forbidden' : r.needsPartner ? 'partner' : 'allowed';
  return { rows, strangeness, energy, verdict, broken };
}

/* ------------------------------------------------------------------ */
/* Beta-Zerfall und Elektroneneinfang                                   */
/* ------------------------------------------------------------------ */

export type BetaId = 'n' | 'h3' | 'c14' | 'f18' | 'be7' | 'p';
export const BETA_IDS: readonly BetaId[] = ['n', 'h3', 'c14', 'f18', 'be7', 'p'];
export type BetaKind = 'bm' | 'bp' | 'ec';

export interface BetaCase {
  id: BetaId;
  kind: BetaKind;
  from: string;
  to: string;
  name: Bi;
  /** Energie aus den Atommassen (Q) in keV; bei n und p aus den Teilchenmassen. */
  qKeV: number | null;
  halfLife: Bi;
  use: Bi;
}

export const BETA_CASES: Record<BetaId, BetaCase> = {
  n: { id: 'n', kind: 'bm', from: 'n', to: 'p', name: L('freies Neutron', 'free neutron'), qKeV: null, halfLife: L('≈ 10 min', '≈ 10 min'), use: L('Neutronen aus Reaktoren', 'neutrons from reactors') },
  h3: { id: 'h3', kind: 'bm', from: '³H', to: '³He', name: L('Tritium', 'tritium'), qKeV: 18.6, halfLife: L('12,3 Jahre', '12.3 years'), use: L('Leuchtfarbe in Notausgang-Schildern', 'glow paint in exit signs') },
  c14: { id: 'c14', kind: 'bm', from: '¹⁴C', to: '¹⁴N', name: L('Kohlenstoff-14', 'carbon-14'), qKeV: 156.5, halfLife: L('5730 Jahre', '5730 years'), use: L('Altersbestimmung', 'radiocarbon dating') },
  f18: { id: 'f18', kind: 'bp', from: '¹⁸F', to: '¹⁸O', name: L('Fluor-18', 'fluorine-18'), qKeV: 1656, halfLife: L('110 min', '110 min'), use: L('PET-Untersuchung', 'PET scan') },
  be7: { id: 'be7', kind: 'ec', from: '⁷Be', to: '⁷Li', name: L('Beryllium-7', 'beryllium-7'), qKeV: 862, halfLife: L('53 Tage', '53 days'), use: L('entsteht in der Sonne und in der Atmosphäre', 'made in the Sun and the atmosphere') },
  p: { id: 'p', kind: 'bp', from: 'p', to: 'n', name: L('freies Proton (Gedankenversuch)', 'free proton (thought experiment)'), qKeV: null, halfLife: L('stabil', 'stable'), use: L('Wasserstoffkern', 'hydrogen nucleus') },
};

export interface BetaResult {
  /** Freiwerdende Energie in MeV für das Elektron bzw. Positron (β) oder das Neutrino (Einfang). */
  emax: number;
  possible: boolean;
  quarkFrom: 'u' | 'd';
  quarkTo: 'u' | 'd';
  boson: 'W⁻' | 'W⁺';
}

export function betaResult(id: BetaId): BetaResult {
  const c = BETA_CASES[id];
  let emax: number;
  if (id === 'n') emax = MN - MP - ME;
  else if (id === 'p') emax = MP - MN - ME;
  else if (c.kind === 'bp') emax = c.qKeV! / 1000 - 2 * ME;
  else emax = c.qKeV! / 1000;
  return {
    emax,
    possible: emax > 0,
    quarkFrom: c.kind === 'bm' ? 'd' : 'u',
    quarkTo: c.kind === 'bm' ? 'u' : 'd',
    boson: c.kind === 'bm' ? 'W⁻' : 'W⁺',
  };
}

/* ------------------------------------------------------------------ */
/* Detektor                                                             */
/* ------------------------------------------------------------------ */

export type Layer = 'spur' | 'em' | 'had' | 'muon';
export const LAYERS: readonly Layer[] = ['spur', 'em', 'had', 'muon'];
export type DetId = 'e' | 'ep' | 'mu' | 'gamma' | 'pip' | 'p' | 'n' | 'nu';
export const DET_IDS: readonly DetId[] = ['e', 'ep', 'mu', 'gamma', 'pip', 'p', 'n', 'nu'];

export type Signal = 'none' | 'track' | 'trace' | 'shower';

export interface DetParticle {
  id: DetId;
  sym: string;
  name: Bi;
  /** Ladung in Elementarladungen. */
  q: -1 | 0 | 1;
  /** Ruhemasse in MeV. */
  mass: number;
  /** Signal je Schicht. */
  hits: Record<Layer, Signal>;
  /** Schicht, in der die Spur endet; `null` fliegt durch. */
  stops: Layer | null;
}

const hit = (spur: Signal, em: Signal, had: Signal, muon: Signal): Record<Layer, Signal> => ({ spur, em, had, muon });

export const DETECTOR: Record<DetId, DetParticle> = {
  e: { id: 'e', sym: 'e⁻', name: L('Elektron', 'electron'), q: -1, mass: ME, hits: hit('track', 'shower', 'none', 'none'), stops: 'em' },
  ep: { id: 'ep', sym: 'e⁺', name: L('Positron', 'positron'), q: 1, mass: ME, hits: hit('track', 'shower', 'none', 'none'), stops: 'em' },
  mu: { id: 'mu', sym: 'μ⁻', name: L('Myon', 'muon'), q: -1, mass: MMU, hits: hit('track', 'trace', 'trace', 'track'), stops: null },
  gamma: { id: 'gamma', sym: 'γ', name: L('Photon', 'photon'), q: 0, mass: 0, hits: hit('none', 'shower', 'none', 'none'), stops: 'em' },
  pip: { id: 'pip', sym: 'π⁺', name: L('Pion', 'pion'), q: 1, mass: MPI, hits: hit('track', 'trace', 'shower', 'none'), stops: 'had' },
  p: { id: 'p', sym: 'p', name: L('Proton', 'proton'), q: 1, mass: MP, hits: hit('track', 'trace', 'shower', 'none'), stops: 'had' },
  n: { id: 'n', sym: 'n', name: L('Neutron', 'neutron'), q: 0, mass: MN, hits: hit('none', 'none', 'shower', 'none'), stops: 'had' },
  nu: { id: 'nu', sym: 'ν', name: L('Neutrino', 'neutrino'), q: 0, mass: 0, hits: hit('none', 'none', 'none', 'none'), stops: null },
};

/** Radius der Kreisbahn in Metern: r = p / (0,299792458 · |q| · B), p in GeV/c, B in T. */
export function trackRadius(pGeV: number, B: number, q: number): number {
  return q === 0 || B <= 0 ? Infinity : pGeV / ((C / 1e9) * Math.abs(q) * B);
}

/** Radius des Spurdetektors in Metern (vereinfacht). */
export const TRACKER_R = 1.1;

/** Versatz von der geraden Linie nach der Strecke `len` (senkrecht zum Start) in m; 0 bei gerader Bahn, `null` wenn die Bahn vorher umkehrt. */
export function sagitta(radius: number, len = TRACKER_R): number | null {
  if (!Number.isFinite(radius)) return 0;
  if (radius < len) return null;
  return radius - Math.sqrt(radius * radius - len * len);
}

/* ------------------------------------------------------------------ */
/* Paarbildung in der Blasenkammer                                      */
/* ------------------------------------------------------------------ */

/** Magnetfeld der Kammer in T. */
export const BUBBLE_B = 0.2;
/** Energieverlust in der Kammer in MeV je cm (schematisch, damit Spiralen entstehen). */
export const BUBBLE_LOSS = 0.06;
export const PAIR_THRESHOLD = 2 * ME;

/** Bewegungsenergie je Teilchen in MeV (gleich geteilt, Kernrückstoß vernachlässigt). */
export function pairKinetic(Egamma: number): number {
  return Math.max(0, (Egamma - PAIR_THRESHOLD) / 2);
}

/** Impuls·c in MeV aus Bewegungsenergie und Ruheenergie. */
export function momentumMeV(Ek: number, mass = ME): number {
  return Math.sqrt(Ek * Ek + 2 * Ek * mass);
}

/** Bahnradius in cm im Feld B (T), p·c in MeV. */
export function radiusCm(pc: number, B = BUBBLE_B): number {
  return (pc / (C / 1e6) / B) * 100;
}

/* ------------------------------------------------------------------ */
/* Relativistische Flugstrecke                                          */
/* ------------------------------------------------------------------ */

/** Mittlere Flugstrecke in m: β·γ·c·τ = (p/m)·c·τ (p und m in gleicher Einheit). */
export function flightDistance(p: number, mass: number, tau: number): number {
  return (p / mass) * C * tau;
}
