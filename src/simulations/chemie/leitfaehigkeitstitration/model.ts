/**
 * Rechenlogik der Leitfähigkeitstitration (Konduktometrie).
 *
 * Für jedes zugegebene Volumen wird die Zusammensetzung der Lösung exakt
 * bestimmt: Stoffmengen aus Probe und Maßlösung, Fällung schwer löslicher
 * Salze über das Löslichkeitsprodukt, pH aus der Ladungsbilanz (Chemie-Kern)
 * und daraus die Konzentration jedes Ions. Die Leitfähigkeit folgt aus
 * κ = Σ c_i · λ_i (Kohlrausch, Ionenleitfähigkeiten bei unendlicher Verdünnung).
 */
import {
  acidById,
  conductivityContributions,
  molarIonConductivity,
  pKw,
  solvePH,
  SOLUBILITY,
  speciesFractions,
  type AcidComponent,
} from '../../../sim-core/chem';

export type Loc = { de: string; en: string };

/* ------------------------------------------------------------------ */
/* Systeme                                                             */
/* ------------------------------------------------------------------ */

export type SystemId = 'hcl-naoh' | 'ac-naoh' | 'mix-naoh' | 'naoh-hcl' | 'hcl-nh3' | 'ac-nh3' | 'baoh-h2so4' | 'nacl-agno3';

/** Ein Säure-Base-System in einem Bestandteil (Konzentration in mol/L). */
interface AcidPart {
  id: 'acetic' | 'nh4' | 'h2so4';
  c: number;
}

/** Bestandteile einer Lösung: Säure-Base-Systeme und Zuschauer-Ionen. */
export interface Part {
  acids: AcidPart[];
  ions: { ion: string; c: number }[];
}

export interface SystemDef {
  id: SystemId;
  name: Loc;
  sample: Loc;
  titrant: Loc;
  /** Formeln für die Anzeige (Unicode). */
  sampleFormula: string;
  titrantFormula: string;
  /** Zusammensetzung der Probe bei c (und c2 für das Gemisch). */
  samplePart(c: number, c2: number): Part;
  /** Zusammensetzung der Maßlösung bei c. */
  titrantPart(c: number): Part;
  /** Kumulierte Äquivalente (mol/L der Probe) bis zu jedem Äquivalenzpunkt. */
  equivalents(c: number, c2: number): number[];
  /** Fällung: Kation (Zuschauer) und Anion (Zuschauer oder Säureform). */
  precip?: { salt: 'BaSO4' | 'AgCl'; cation: string; anion: string; anionAcid?: { id: AcidPart['id']; form: number } };
  /** Ionengleichung(en), Unicode für die Anzeige. */
  equations: string[];
  /** Dieselben Gleichungen in Eingabeschreibweise (Test auf Ausgleich). */
  equationsAscii: string[];
  /** Erklärung des Kurvenverlaufs: vor und nach dem (letzten) Äquivalenzpunkt. */
  before: Loc;
  after: Loc;
  /** Kurzform der Kurve: 'V', 'rise', 'fall-flat', 'rise-flat', 'two', 'zero', 'flat-rise'. */
  shape: 'V' | 'rise' | 'two' | 'fall-flat' | 'rise-flat' | 'zero' | 'flat-rise';
}

const P = (acids: AcidPart[], ions: { ion: string; c: number }[]): Part => ({ acids, ions });

export const SYSTEMS: Record<SystemId, SystemDef> = {
  'hcl-naoh': {
    id: 'hcl-naoh',
    name: { de: 'Salzsäure mit Natronlauge', en: 'Hydrochloric acid with sodium hydroxide' },
    sample: { de: 'Salzsäure', en: 'hydrochloric acid' },
    titrant: { de: 'Natronlauge', en: 'sodium hydroxide solution' },
    sampleFormula: 'HCl',
    titrantFormula: 'NaOH',
    samplePart: (c) => P([], [{ ion: 'H+', c }, { ion: 'Cl-', c }]),
    titrantPart: (c) => P([], [{ ion: 'Na+', c }, { ion: 'OH-', c }]),
    equivalents: (c) => [c],
    equations: ['H₃O⁺ + Cl⁻ + Na⁺ + OH⁻ → Na⁺ + Cl⁻ + 2 H₂O'],
    equationsAscii: ['H3O+ + Cl- + Na+ + OH- -> Na+ + Cl- + 2 H2O'],
    before: {
      de: 'Jedes zugegebene OH⁻ nimmt ein H₃O⁺ weg, dafür kommt ein Na⁺ dazu. H₃O⁺ leitet etwa siebenmal so gut wie Na⁺ – die Leitfähigkeit sinkt stark.',
      en: 'Each OH⁻ added removes one H₃O⁺, and one Na⁺ comes in instead. H₃O⁺ conducts about seven times as well as Na⁺ – the conductivity falls steeply.',
    },
    after: {
      de: 'Nach dem Äquivalenzpunkt reagiert nichts mehr: Na⁺ und das gut leitende OH⁻ bleiben in der Lösung – die Leitfähigkeit steigt wieder.',
      en: 'After the equivalence point nothing reacts any more: Na⁺ and the well-conducting OH⁻ stay in solution – the conductivity rises again.',
    },
    shape: 'V',
  },
  'ac-naoh': {
    id: 'ac-naoh',
    name: { de: 'Essigsäure mit Natronlauge', en: 'Acetic acid with sodium hydroxide' },
    sample: { de: 'Essigsäure', en: 'acetic acid' },
    titrant: { de: 'Natronlauge', en: 'sodium hydroxide solution' },
    sampleFormula: 'CH₃COOH',
    titrantFormula: 'NaOH',
    samplePart: (c) => P([{ id: 'acetic', c }], []),
    titrantPart: (c) => P([], [{ ion: 'Na+', c }, { ion: 'OH-', c }]),
    equivalents: (c) => [c],
    equations: ['CH₃COOH + Na⁺ + OH⁻ → CH₃COO⁻ + Na⁺ + H₂O'],
    equationsAscii: ['CH3COOH + Na+ + OH- -> CH3COO- + Na+ + H2O'],
    before: {
      de: 'Essigsäure ist kaum protolysiert: am Anfang wenige Ionen. Die Neutralisation bildet Na⁺ und CH₃COO⁻ – die Leitfähigkeit steigt langsam (ganz am Anfang sinkt sie kurz, weil die wenigen H₃O⁺ verschwinden).',
      en: 'Acetic acid is hardly protolysed: few ions at the start. The neutralisation forms Na⁺ and CH₃COO⁻ – the conductivity rises slowly (at the very start it dips briefly as the few H₃O⁺ disappear).',
    },
    after: {
      de: 'Nach dem Äquivalenzpunkt kommen Na⁺ und OH⁻ dazu. OH⁻ leitet gut – die Kurve wird deutlich steiler.',
      en: 'After the equivalence point Na⁺ and OH⁻ are added. OH⁻ conducts well – the curve becomes clearly steeper.',
    },
    shape: 'rise',
  },
  'mix-naoh': {
    id: 'mix-naoh',
    name: { de: 'Salzsäure + Essigsäure mit Natronlauge', en: 'Hydrochloric + acetic acid with sodium hydroxide' },
    sample: { de: 'Gemisch aus Salzsäure und Essigsäure', en: 'mixture of hydrochloric and acetic acid' },
    titrant: { de: 'Natronlauge', en: 'sodium hydroxide solution' },
    sampleFormula: 'HCl + CH₃COOH',
    titrantFormula: 'NaOH',
    samplePart: (c, c2) => P([{ id: 'acetic', c: c2 }], [{ ion: 'H+', c }, { ion: 'Cl-', c }]),
    titrantPart: (c) => P([], [{ ion: 'Na+', c }, { ion: 'OH-', c }]),
    equivalents: (c, c2) => [c, c + c2],
    equations: ['H₃O⁺ + OH⁻ → 2 H₂O', 'CH₃COOH + OH⁻ → CH₃COO⁻ + H₂O'],
    equationsAscii: ['H3O+ + OH- -> 2 H2O', 'CH3COOH + OH- -> CH3COO- + H2O'],
    before: {
      de: 'Zuerst reagiert die starke Säure: H₃O⁺ wird durch Na⁺ ersetzt, die Leitfähigkeit sinkt. Erst danach reagiert die Essigsäure: Na⁺ und CH₃COO⁻ entstehen, die Leitfähigkeit steigt langsam.',
      en: 'The strong acid reacts first: H₃O⁺ is replaced by Na⁺, the conductivity falls. Only then does the acetic acid react: Na⁺ and CH₃COO⁻ form, the conductivity rises slowly.',
    },
    after: {
      de: 'Nach dem zweiten Äquivalenzpunkt kommt OH⁻ dazu – steiler Anstieg. Aus den zwei Knicken liest man beide Säuren getrennt ab.',
      en: 'After the second equivalence point OH⁻ is added – steep rise. The two kinks give both acids separately.',
    },
    shape: 'two',
  },
  'naoh-hcl': {
    id: 'naoh-hcl',
    name: { de: 'Natronlauge mit Salzsäure', en: 'Sodium hydroxide with hydrochloric acid' },
    sample: { de: 'Natronlauge', en: 'sodium hydroxide solution' },
    titrant: { de: 'Salzsäure', en: 'hydrochloric acid' },
    sampleFormula: 'NaOH',
    titrantFormula: 'HCl',
    samplePart: (c) => P([], [{ ion: 'Na+', c }, { ion: 'OH-', c }]),
    titrantPart: (c) => P([], [{ ion: 'H+', c }, { ion: 'Cl-', c }]),
    equivalents: (c) => [c],
    equations: ['Na⁺ + OH⁻ + H₃O⁺ + Cl⁻ → Na⁺ + Cl⁻ + 2 H₂O'],
    equationsAscii: ['Na+ + OH- + H3O+ + Cl- -> Na+ + Cl- + 2 H2O'],
    before: {
      de: 'OH⁻ wird durch Cl⁻ ersetzt. Cl⁻ leitet schlechter als OH⁻ – die Leitfähigkeit sinkt, aber weniger stark als bei Salzsäure mit Natronlauge.',
      en: 'OH⁻ is replaced by Cl⁻. Cl⁻ conducts less well than OH⁻ – the conductivity falls, but less steeply than for hydrochloric acid with sodium hydroxide.',
    },
    after: {
      de: 'Nach dem Äquivalenzpunkt bleiben H₃O⁺ und Cl⁻ übrig. H₃O⁺ leitet am besten – sehr steiler Anstieg.',
      en: 'After the equivalence point H₃O⁺ and Cl⁻ remain. H₃O⁺ conducts best – very steep rise.',
    },
    shape: 'V',
  },
  'hcl-nh3': {
    id: 'hcl-nh3',
    name: { de: 'Salzsäure mit Ammoniak-Lösung', en: 'Hydrochloric acid with ammonia solution' },
    sample: { de: 'Salzsäure', en: 'hydrochloric acid' },
    titrant: { de: 'Ammoniak-Lösung', en: 'ammonia solution' },
    sampleFormula: 'HCl',
    titrantFormula: 'NH₃',
    samplePart: (c) => P([], [{ ion: 'H+', c }, { ion: 'Cl-', c }]),
    titrantPart: (c) => P([{ id: 'nh4', c }], []),
    equivalents: (c) => [c],
    equations: ['H₃O⁺ + Cl⁻ + NH₃ → NH₄⁺ + Cl⁻ + H₂O'],
    equationsAscii: ['H3O+ + Cl- + NH3 -> NH4+ + Cl- + H2O'],
    before: {
      de: 'H₃O⁺ wird durch NH₄⁺ ersetzt. NH₄⁺ leitet viel schlechter – die Leitfähigkeit sinkt.',
      en: 'H₃O⁺ is replaced by NH₄⁺. NH₄⁺ conducts much less well – the conductivity falls.',
    },
    after: {
      de: 'Nach dem Äquivalenzpunkt kommt Ammoniak dazu, das als schwache Base fast keine Ionen bildet – die Kurve bleibt nahezu waagerecht.',
      en: 'After the equivalence point ammonia is added; as a weak base it forms hardly any ions – the curve stays almost flat.',
    },
    shape: 'fall-flat',
  },
  'ac-nh3': {
    id: 'ac-nh3',
    name: { de: 'Essigsäure mit Ammoniak-Lösung', en: 'Acetic acid with ammonia solution' },
    sample: { de: 'Essigsäure', en: 'acetic acid' },
    titrant: { de: 'Ammoniak-Lösung', en: 'ammonia solution' },
    sampleFormula: 'CH₃COOH',
    titrantFormula: 'NH₃',
    samplePart: (c) => P([{ id: 'acetic', c }], []),
    titrantPart: (c) => P([{ id: 'nh4', c }], []),
    equivalents: (c) => [c],
    equations: ['CH₃COOH + NH₃ → CH₃COO⁻ + NH₄⁺'],
    equationsAscii: ['CH3COOH + NH3 -> CH3COO- + NH4+'],
    before: {
      de: 'Aus zwei schwachen Elektrolyten entstehen Ionen: NH₄⁺ und CH₃COO⁻. Die Leitfähigkeit steigt fast linear.',
      en: 'Ions form from two weak electrolytes: NH₄⁺ and CH₃COO⁻. The conductivity rises almost linearly.',
    },
    after: {
      de: 'Nach dem Äquivalenzpunkt bildet weiteres Ammoniak kaum Ionen – die Kurve wird waagerecht. Der Knick ist scharf, obwohl Säure und Base schwach sind; eine pH-Titration gäbe hier keinen brauchbaren Sprung.',
      en: 'After the equivalence point further ammonia forms hardly any ions – the curve levels off. The kink is sharp although acid and base are weak; a pH titration would give no usable jump here.',
    },
    shape: 'rise-flat',
  },
  'baoh-h2so4': {
    id: 'baoh-h2so4',
    name: { de: 'Bariumhydroxid mit Schwefelsäure', en: 'Barium hydroxide with sulfuric acid' },
    sample: { de: 'Barytwasser (Bariumhydroxid-Lösung)', en: 'baryta water (barium hydroxide solution)' },
    titrant: { de: 'Schwefelsäure', en: 'sulfuric acid' },
    sampleFormula: 'Ba(OH)₂',
    titrantFormula: 'H₂SO₄',
    samplePart: (c) => P([], [{ ion: 'Ba^2+', c }, { ion: 'OH-', c: 2 * c }]),
    titrantPart: (c) => P([{ id: 'h2so4', c }], []),
    equivalents: (c) => [c],
    precip: { salt: 'BaSO4', cation: 'Ba^2+', anion: 'SO4^2-', anionAcid: { id: 'h2so4', form: 2 } },
    equations: ['Ba²⁺(aq) + 2 OH⁻(aq) + 2 H₃O⁺(aq) + SO₄²⁻(aq) → BaSO₄(s) + 4 H₂O(l)'],
    equationsAscii: ['Ba^2+(aq) + 2 OH-(aq) + 2 H3O+(aq) + SO4^2-(aq) -> BaSO4(s) + 4 H2O(l)'],
    before: {
      de: 'Alle Ionen verschwinden zugleich: Ba²⁺ und SO₄²⁻ fallen als weißes BaSO₄ aus, OH⁻ und H₃O⁺ werden zu Wasser. Am Äquivalenzpunkt ist die Lösung fast ionenfrei – die Leitfähigkeit sinkt fast auf null.',
      en: 'All ions disappear together: Ba²⁺ and SO₄²⁻ precipitate as white BaSO₄, OH⁻ and H₃O⁺ form water. At the equivalence point the solution is almost free of ions – the conductivity falls almost to zero.',
    },
    after: {
      de: 'Danach bleibt die zugegebene Schwefelsäure gelöst: H₃O⁺ und SO₄²⁻ – steiler Anstieg. Mit mehr Säure bildet sich zunehmend HSO₄⁻, der Ast wird etwas flacher; der Schnittpunkt der Geraden liegt deshalb ein wenig vor dem Äquivalenzpunkt.',
      en: 'After that the added sulfuric acid stays dissolved: H₃O⁺ and SO₄²⁻ – steep rise. With more acid, HSO₄⁻ forms increasingly and the branch flattens a little; so the lines cross slightly before the equivalence point.',
    },
    shape: 'zero',
  },
  'nacl-agno3': {
    id: 'nacl-agno3',
    name: { de: 'Natriumchlorid mit Silbernitrat (Fällung)', en: 'Sodium chloride with silver nitrate (precipitation)' },
    sample: { de: 'Natriumchlorid-Lösung', en: 'sodium chloride solution' },
    titrant: { de: 'Silbernitrat-Lösung', en: 'silver nitrate solution' },
    sampleFormula: 'NaCl',
    titrantFormula: 'AgNO₃',
    samplePart: (c) => P([], [{ ion: 'Na+', c }, { ion: 'Cl-', c }]),
    titrantPart: (c) => P([], [{ ion: 'Ag+', c }, { ion: 'NO3-', c }]),
    equivalents: (c) => [c],
    precip: { salt: 'AgCl', cation: 'Ag+', anion: 'Cl-' },
    equations: ['Ag⁺(aq) + Cl⁻(aq) → AgCl(s)'],
    equationsAscii: ['Ag+(aq) + Cl-(aq) -> AgCl(s)'],
    before: {
      de: 'Ag⁺ fällt mit Cl⁻ als AgCl aus, dafür bleibt NO₃⁻ in der Lösung. NO₃⁻ leitet fast so gut wie Cl⁻ – die Kurve ist nahezu waagerecht, leicht fallend.',
      en: 'Ag⁺ precipitates with Cl⁻ as AgCl, and NO₃⁻ stays in solution instead. NO₃⁻ conducts almost as well as Cl⁻ – the curve is almost flat, falling slightly.',
    },
    after: {
      de: 'Nach dem Äquivalenzpunkt bleiben Ag⁺ und NO₃⁻ gelöst – die Leitfähigkeit steigt.',
      en: 'After the equivalence point Ag⁺ and NO₃⁻ stay dissolved – the conductivity rises.',
    },
    shape: 'flat-rise',
  },
};

export const SYSTEM_IDS = Object.keys(SYSTEMS) as SystemId[];

/* ------------------------------------------------------------------ */
/* Säure-Base-Systeme: Formen und ihre Ionen                           */
/* ------------------------------------------------------------------ */

/** Formen jedes Systems (Index = abgegebene Protonen): Ionenschlüssel oder Molekülname. */
const FORMS: Record<AcidPart['id'], { key: string; ion: boolean }[]> = {
  acetic: [
    { key: 'CH3COOH', ion: false },
    { key: 'CH3COO-', ion: true },
  ],
  nh4: [
    { key: 'NH4+', ion: true },
    { key: 'NH3', ion: false },
  ],
  h2so4: [
    { key: 'H2SO4', ion: false },
    { key: 'HSO4-', ion: true },
    { key: 'SO4^2-', ion: true },
  ],
};

function acidComponent(part: AcidPart): AcidComponent {
  const a = acidById(part.id);
  if (!a) throw new Error(`Säure ${part.id} fehlt`);
  return { pKa: a.pKa, charge: a.charge, c: part.c };
}

/** Ladung eines Ionenschlüssels („SO4^2-“ → −2, „Na+“ → +1). */
export function ionCharge(key: string): number {
  const m = /(\^(\d+))?([+-])$/.exec(key);
  if (!m) return 0;
  return (m[3] === '+' ? 1 : -1) * (m[2] ? Number(m[2]) : 1);
}

/** Anzeige-Schreibweise: „SO4^2-“ → „SO₄²⁻“. */
export function pretty(key: string): string {
  const sub: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
  const sup: Record<string, string> = { '2': '²', '3': '³', '+': '⁺', '-': '⁻' };
  if (key === 'H+') return 'H₃O⁺';
  const m = /^(.*?)((\^\d+)?[+-])?$/.exec(key)!;
  const body = m[1]!.replace(/\d/g, (d) => sub[d]!);
  const charge = (m[2] ?? '').replace('^', '').replace(/./g, (c) => sup[c] ?? c);
  return body + charge;
}

/* ------------------------------------------------------------------ */
/* Zustand der Lösung                                                  */
/* ------------------------------------------------------------------ */

export interface CondParams {
  sys: SystemId;
  /** Konzentration der Probe (HCl im Gemisch) in mol/L. */
  cs: number;
  /** Konzentration der Essigsäure im Gemisch in mol/L. */
  c2: number;
  /** Volumen der Probe (Pipette) in mL. */
  vs: number;
  /** zugegebenes Wasser in mL. */
  aq: number;
  /** Konzentration der Maßlösung in mol/L. */
  ct: number;
}

export interface IonState {
  ion: string;
  c: number;
  /** Beitrag zur Leitfähigkeit in mS/cm. */
  kappa: number;
}

export interface SolutionState {
  pH: number;
  /** Gesamtvolumen in mL. */
  volume: number;
  ions: IonState[];
  /** ungeladene gelöste Teilchen (Säure- und Basenmoleküle). */
  molecules: { key: string; c: number }[];
  /** Niederschlag: Salz und Stoffmenge in mmol (0, wenn keiner). */
  precipitate: { salt: string; mmol: number } | null;
  /** Leitfähigkeit κ in mS/cm. */
  kappa: number;
}

/** Ausgangsvolumen in der Vorlage (Probe + Wasser) in mL. */
export function startVolume(p: CondParams): number {
  return p.vs + p.aq;
}

/** Stoffmengen nach Zugabe von v mL in mol/L der Mischung, vor Reaktion. */
function mixed(p: CondParams, v: number): { acids: AcidPart[]; ions: Map<string, number>; volume: number } {
  const sys = SYSTEMS[p.sys];
  const volume = startVolume(p) + v;
  const fs = p.vs / volume;
  const ft = v / volume;
  const sp = sys.samplePart(p.cs, p.c2);
  const tp = sys.titrantPart(p.ct);
  const ions = new Map<string, number>();
  const acids = new Map<AcidPart['id'], number>();
  for (const [part, f] of [
    [sp, fs],
    [tp, ft],
  ] as const) {
    for (const x of part.ions) ions.set(x.ion, (ions.get(x.ion) ?? 0) + x.c * f);
    for (const a of part.acids) acids.set(a.id, (acids.get(a.id) ?? 0) + a.c * f);
  }
  return { acids: [...acids].map(([id, c]) => ({ id, c })), ions, volume };
}

/**
 * Lösung ohne Fällung: H⁺ und OH⁻ der Bestandteile gehen nicht als Zuschauer
 * ein, sondern als Ladung der starken Säure bzw. Base (Cl⁻ bzw. Na⁺ bleiben).
 */
function solve(acids: AcidPart[], ions: Map<string, number>): { pH: number; spectators: Map<string, number> } {
  const spectators = new Map<string, number>();
  let charge = 0;
  for (const [ion, c] of ions) {
    if (ion === 'H+' || ion === 'OH-') continue;
    spectators.set(ion, c);
    charge += ionCharge(ion) * c;
  }
  // starke Säure/Base: H⁺/OH⁻ der Zutaten sind über die Ladungsbilanz erfasst
  const pH = solvePH({ components: acids.map(acidComponent), spectatorCharge: charge });
  return { pH, spectators };
}

function kspOf(salt: string): number {
  const d = SOLUBILITY.find((s) => s.formula === salt);
  if (!d) throw new Error(`K_L für ${salt} fehlt`);
  return d.Ksp;
}

const cache = new Map<string, SolutionState>();

/** Zustand der Lösung nach Zugabe von v mL Maßlösung (zwischengespeichert). */
export function stateAt(p: CondParams, v: number): SolutionState {
  const key = `${p.sys}|${p.cs}|${p.c2}|${p.vs}|${p.aq}|${p.ct}|${v}`;
  const hit = cache.get(key);
  if (hit) return hit;
  if (cache.size > 20000) cache.clear();
  const s = computeState(p, v);
  cache.set(key, s);
  return s;
}

function computeState(p: CondParams, v: number): SolutionState {
  const sys = SYSTEMS[p.sys];
  const m = mixed(p, Math.max(0, v));
  let acids = m.acids;
  const ions = new Map(m.ions);
  let precipitated = 0;
  if (sys.precip) {
    const pr = sys.precip;
    const K = kspOf(pr.salt);
    const cat = ions.get(pr.cation) ?? 0;
    if (pr.anionAcid) {
      // Anion als Säureform (Sulfat): Fällung und pH hängen zusammen → Bisektion
      const aa = pr.anionAcid;
      const total = acids.find((a) => a.id === aa.id)?.c ?? 0;
      const withPrecip = (x: number) => {
        const ac = acids.map((a) => (a.id === aa.id ? { ...a, c: a.c - x } : a));
        const io = new Map(ions);
        io.set(pr.cation, cat - x);
        const s = solve(ac, io);
        const pk = acidById(aa.id)!.pKa;
        const anion = speciesFractions(pk, s.pH)[aa.form]! * (total - x);
        return { f: (cat - x) * anion - K, ac, io };
      };
      const hi0 = Math.min(cat, total);
      if (hi0 > 0 && withPrecip(0).f > 0) {
        // Bisektion über den Rest r = hi0 − x auf logarithmischer Skala:
        // der Rest ist am Äquivalenzpunkt winzig, 26 Schritte genügen über 15 Zehnerpotenzen
        let lo = Math.log10(hi0) - 15;
        let hi = Math.log10(hi0);
        if (withPrecip(hi0 - 10 ** lo).f > 0) hi = lo;
        for (let i = 0; i < 26 && hi > lo; i++) {
          const mid = (lo + hi) / 2;
          // noch übersättigt: mehr fällt aus, der Rest ist kleiner
          if (withPrecip(hi0 - 10 ** mid).f > 0) hi = mid;
          else lo = mid;
        }
        precipitated = hi0 - 10 ** ((lo + hi) / 2);
        const r = withPrecip(precipitated);
        acids = r.ac;
        ions.clear();
        for (const [k, c] of r.io) ions.set(k, c);
      }
    } else {
      const an = ions.get(pr.anion) ?? 0;
      if (cat * an > K) {
        // (A − x)(C − x) = K
        precipitated = (cat + an - Math.sqrt((cat - an) ** 2 + 4 * K)) / 2;
        ions.set(pr.cation, cat - precipitated);
        ions.set(pr.anion, an - precipitated);
      }
    }
  }
  const { pH, spectators } = solve(acids, ions);
  const list: { ion: string; c: number }[] = [];
  list.push({ ion: 'H+', c: 10 ** -pH });
  list.push({ ion: 'OH-', c: 10 ** (pH - pKw(25)) });
  for (const [ion, c] of spectators) if (c > 0) list.push({ ion, c });
  const molecules: { key: string; c: number }[] = [];
  for (const a of acids) {
    const pk = acidById(a.id)!.pKa;
    speciesFractions(pk, pH).forEach((f, j) => {
      const form = FORMS[a.id][j]!;
      const c = f * a.c;
      if (form.ion) {
        const ex = list.find((x) => x.ion === form.key);
        if (ex) ex.c += c;
        else list.push({ ion: form.key, c });
      } else molecules.push({ key: form.key, c });
    });
  }
  const contrib = conductivityContributions(list);
  const ionStates = list.map((x, i) => ({ ion: x.ion, c: x.c, kappa: contrib[i]! }));
  return {
    pH,
    volume: m.volume,
    ions: ionStates,
    molecules,
    precipitate: sys.precip ? { salt: sys.precip.salt, mmol: precipitated * m.volume } : null,
    kappa: contrib.reduce((a, b) => a + b, 0),
  };
}

/** Leitfähigkeit κ in mS/cm nach v mL; mit `corrected` auf das Startvolumen umgerechnet. */
export function kappaAt(p: CondParams, v: number, corrected = false): number {
  const k = stateAt(p, v).kappa;
  return corrected ? dilutionCorrected(k, startVolume(p), v) : k;
}

/** Verdünnungskorrektur: κ' = κ · (V₀ + V) / V₀. */
export function dilutionCorrected(kappa: number, v0: number, v: number): number {
  return (kappa * (v0 + v)) / v0;
}

/** Äquivalenzvolumina in mL. */
export function eqVolumes(p: CondParams): number[] {
  return SYSTEMS[p.sys].equivalents(p.cs, p.c2).map((e) => (e * p.vs) / p.ct);
}

/** Letztes Äquivalenzvolumen. */
export function lastEq(p: CondParams): number {
  const e = eqVolumes(p);
  return e[e.length - 1]!;
}

/** Sinnvolles Ende der x-Achse: doppeltes letztes Äquivalenzvolumen, schön gerundet, höchstens 50 mL. */
export function axisMax(p: CondParams): number {
  const raw = Math.min(50, Math.max(2, lastEq(p) * 2));
  const steps = [2, 2.5, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50];
  return steps.find((s) => s >= raw - 1e-9) ?? 50;
}

/** Kurve (V, κ) mit n Abschnitten. */
export function curve(p: CondParams, maxV: number, n = 200, corrected = false): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const v = (maxV * i) / n;
    out.push([v, kappaAt(p, v, corrected)]);
  }
  return out;
}

/** Messabstand für die Messreihe: etwa 30 Punkte bis zum Achsenende. */
export function measureStep(maxV: number): number {
  const raw = maxV / 30;
  const steps = [0.1, 0.2, 0.25, 0.5, 1, 2, 2.5];
  return steps.find((s) => s >= raw - 1e-9) ?? 2.5;
}

/** Volumina der Messreihe bis v (mit Schrittweite) plus einzeln gemessene Werte. */
export function measurementVolumes(v: number, step: number, extra: Iterable<number> = []): number[] {
  const set = new Set<number>();
  for (let k = 0; k * step <= v + 1e-9; k++) set.add(Math.round(k * step * 100) / 100);
  for (const x of extra) if (x <= v + 1e-9) set.add(Math.round(x * 100) / 100);
  set.add(Math.round(v * 100) / 100);
  return [...set].sort((a, b) => a - b);
}

/** Messwert mit Streuung (±1,5 %, reproduzierbar je Volumen). */
export function measuredKappa(p: CondParams, v: number, scatter: boolean, corrected = false): number {
  const k = kappaAt(p, v, corrected);
  if (!scatter) return k;
  const r = rng(Math.round(v * 1000) + 17 * SYSTEM_IDS.indexOf(p.sys) + Math.round(p.cs * 1e4));
  return k * (1 + (r() - 0.5) * 0.03);
}

/* ------------------------------------------------------------------ */
/* Auswertung mit Ausgleichsgeraden                                    */
/* ------------------------------------------------------------------ */

export interface Line {
  m: number;
  b: number;
  from: number;
  to: number;
}

/** Ausgleichsgerade (kleinste Quadrate); null bei weniger als zwei Punkten. */
export function fitLine(points: readonly [number, number][]): { m: number; b: number } | null {
  const n = points.length;
  if (n < 2) return null;
  let sx = 0;
  let sy = 0;
  let sxx = 0;
  let sxy = 0;
  for (const [x, y] of points) {
    sx += x;
    sy += y;
    sxx += x * x;
    sxy += x * y;
  }
  const d = n * sxx - sx * sx;
  if (Math.abs(d) < 1e-12) return null;
  const m = (n * sxy - sx * sy) / d;
  return { m, b: (sy - m * sx) / n };
}

/** Schnittpunkt zweier Geraden; null bei (fast) parallelen. */
export function intersect(a: { m: number; b: number }, b: { m: number; b: number }): [number, number] | null {
  if (Math.abs(a.m - b.m) < 1e-9) return null;
  const x = (b.b - a.b) / (a.m - b.m);
  return [x, a.m * x + a.b];
}

/**
 * Fenster für die Ausgleichsgeraden: je Abschnitt zwischen den
 * Äquivalenzpunkten die mittleren 70 % (Rundungen am Knick und am Anfang
 * schwacher Säuren bleiben außen vor), hinter dem letzten Punkt 15 bis 65 %
 * des Abstands bis zum Achsenende.
 */
export function fitWindows(eqs: readonly number[], maxV: number, sys: SystemId): [number, number][] {
  const bounds = [0, ...eqs, maxV];
  const out: [number, number][] = [];
  for (let i = 0; i < bounds.length - 1; i++) {
    const a = bounds[i]!;
    const b = bounds[i + 1]!;
    const span = b - a;
    const last = i === bounds.length - 2;
    // schwache Säure am Anfang: gekrümmter Beginn, erst ab 30 %
    const startShare = i === 0 && (sys === 'ac-naoh' || sys === 'ac-nh3') ? 0.3 : 0.15;
    // hinter dem letzten Punkt nur der Teil nahe am Knick: bei Schwefelsäure
    // krümmt sich der Ast später (HSO₄⁻ bildet sich zunehmend)
    out.push(last ? [a + span * 0.15, a + span * 0.65] : [a + span * startShare, b - span * 0.15]);
  }
  return out;
}

export interface FitResult {
  lines: (Line | null)[];
  /** Schnittpunkte benachbarter Geraden (geschätzte Äquivalenzpunkte). */
  crossings: ([number, number] | null)[];
}

/** Geraden durch die Messpunkte in jedem Fenster und ihre Schnittpunkte. */
export function fitBranches(points: readonly [number, number][], eqs: readonly number[], maxV: number, sys: SystemId): FitResult {
  const wins = fitWindows(eqs, maxV, sys);
  const bounds = [0, ...eqs, maxV];
  const lines = wins.map(([a, b], i) => {
    let inside = points.filter(([x]) => x >= a - 1e-9 && x <= b + 1e-9);
    // zu wenige Punkte im Fenster: den ganzen Abschnitt nehmen
    if (inside.length < 3) inside = points.filter(([x]) => x >= bounds[i]! + 1e-9 && x <= bounds[i + 1]! - 1e-9);
    const f = fitLine(inside);
    return f ? { ...f, from: a, to: b } : null;
  });
  const crossings: ([number, number] | null)[] = [];
  for (let i = 0; i < lines.length - 1; i++) {
    const l1 = lines[i];
    const l2 = lines[i + 1];
    crossings.push(l1 && l2 ? intersect(l1, l2) : null);
  }
  return { lines, crossings };
}

/** Konzentration der Probe aus dem Äquivalenzvolumen: c = c(Maßlösung) · V(ÄP) / V(Probe). */
export function concentrationFromEq(veq: number, ct: number, vs: number): number {
  return (ct * veq) / vs;
}

/* ------------------------------------------------------------------ */
/* Kohlrausch: molare Leitfähigkeit starker und schwacher Elektrolyte  */
/* ------------------------------------------------------------------ */

/**
 * Debye-Hückel-Onsager für 1:1-Elektrolyte in Wasser bei 25 °C:
 * Λ = Λ° − (A + B · Λ°) · √c mit A = 60,20 S·cm²·L^½/mol^{3/2}, B = 0,2289 L^½/mol^½.
 * Quelle: Atkins, Physikalische Chemie (Grenzgesetz); gilt gut bis etwa 0,01 mol/L.
 */
export const ONSAGER = { A: 60.2, B: 0.2289 };

export type ElectrolyteId = 'hcl' | 'kcl' | 'nacl' | 'acetic' | 'nh3';

export interface Electrolyte {
  id: ElectrolyteId;
  name: Loc;
  formula: string;
  cation: string;
  anion: string;
  /** Schwacher Elektrolyt: K der Protolyse (K_S bzw. K_B) in mol/L. */
  K?: number;
}

export const ELECTROLYTES: Record<ElectrolyteId, Electrolyte> = {
  hcl: { id: 'hcl', name: { de: 'Salzsäure', en: 'hydrochloric acid' }, formula: 'HCl', cation: 'H+', anion: 'Cl-' },
  kcl: { id: 'kcl', name: { de: 'Kaliumchlorid', en: 'potassium chloride' }, formula: 'KCl', cation: 'K+', anion: 'Cl-' },
  nacl: { id: 'nacl', name: { de: 'Natriumchlorid', en: 'sodium chloride' }, formula: 'NaCl', cation: 'Na+', anion: 'Cl-' },
  acetic: { id: 'acetic', name: { de: 'Essigsäure', en: 'acetic acid' }, formula: 'CH₃COOH', cation: 'H+', anion: 'CH3COO-', K: 10 ** -4.75 } /* pK_S 4,75 nach IQB-Formelsammlung */,
  nh3: { id: 'nh3', name: { de: 'Ammoniak', en: 'ammonia' }, formula: 'NH₃', cation: 'NH4+', anion: 'OH-', K: 10 ** -(13.995 - 9.25) },
};

export const ELECTROLYTE_IDS = Object.keys(ELECTROLYTES) as ElectrolyteId[];

/** Grenzleitfähigkeit Λ° = λ°(Kation) + λ°(Anion) in S·cm²/mol. */
export function limitingMolarConductivity(id: ElectrolyteId): number {
  const e = ELECTROLYTES[id];
  return molarIonConductivity(e.cation) + molarIonConductivity(e.anion);
}

/** Protolysegrad α nach Ostwald: K = α²·c / (1 − α); starke Elektrolyte α = 1. */
export function degreeOfProtolysis(id: ElectrolyteId, c: number): number {
  const K = ELECTROLYTES[id].K;
  if (K === undefined) return 1;
  return (-K + Math.sqrt(K * K + 4 * K * c)) / (2 * c);
}

/**
 * Molare Leitfähigkeit Λ = κ / c in S·cm²/mol. Starke Elektrolyte nach
 * Debye-Hückel-Onsager, schwache als α · Λ° (die Ionen sind dort so verdünnt,
 * dass ihre gegenseitige Bremsung keine Rolle spielt).
 */
export function molarConductivity(id: ElectrolyteId, c: number): number {
  const L0 = limitingMolarConductivity(id);
  if (ELECTROLYTES[id].K !== undefined) return degreeOfProtolysis(id, c) * L0;
  return Math.max(0, L0 - (ONSAGER.A + ONSAGER.B * L0) * Math.sqrt(c));
}

/** Kurve Λ über √c für c von cMin bis cMax (logarithmisch verteilt). */
export function kohlrauschCurve(id: ElectrolyteId, cMin = 1e-5, cMax = 0.1, n = 120): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const c = cMin * (cMax / cMin) ** (i / n);
    out.push([Math.sqrt(c), molarConductivity(id, c)]);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Teilchen-Lupe                                                       */
/* ------------------------------------------------------------------ */

export interface LensItem {
  key: string;
  label: string;
  count: number;
  charge: number;
  /** molare Ionenleitfähigkeit (0 bei Molekülen und Niederschlag). */
  lambda: number;
  kind: 'ion' | 'molecule' | 'solid';
}

/**
 * Teilchen für die Lupe: Anzahl proportional zur Konzentration, so dass die
 * Ionen der Probe am Anfang etwa `units` Teilchen ergeben. Wasser fehlt, H₃O⁺
 * und OH⁻ erscheinen erst ab einem merklichen Anteil.
 */
export function lensItems(p: CondParams, v: number, units = 12): LensItem[] {
  const s = stateAt(p, v);
  const ref = (p.vs * p.cs * (p.sys === 'mix-naoh' ? 1 + p.c2 / Math.max(p.cs, 1e-9) : 1)) / s.volume;
  const start = (p.vs * p.cs) / startVolume(p);
  const scale = units / Math.max(1e-9, Math.max(start, ref) * 2);
  const out: LensItem[] = [];
  for (const x of s.ions) {
    const n = Math.round(x.c * scale);
    if (n <= 0) continue;
    out.push({ key: x.ion, label: pretty(x.ion), count: Math.min(20, n), charge: ionCharge(x.ion), lambda: molarIonConductivity(x.ion), kind: 'ion' });
  }
  for (const m of s.molecules) {
    const n = Math.round(m.c * scale);
    if (n > 0) out.push({ key: m.key, label: pretty(m.key), count: Math.min(20, n), charge: 0, lambda: 0, kind: 'molecule' });
  }
  if (s.precipitate && s.precipitate.mmol > 0) {
    const n = Math.round((s.precipitate.mmol / s.volume) * scale);
    if (n > 0) out.push({ key: s.precipitate.salt, label: pretty(s.precipitate.salt), count: Math.min(20, n), charge: 0, lambda: 0, kind: 'solid' });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Unbekannte Probe                                                    */
/* ------------------------------------------------------------------ */

/** Konzentration der unbekannten Probe Nr. n: 0,040 bis 0,160 mol/L. */
export function unknownConc(n: number, sys: SystemId): number {
  const r = rng(n * 9173 + SYSTEM_IDS.indexOf(sys) * 211 + 5);
  return Math.round((0.04 + r() * 0.12) * 1000) / 1000;
}

/** Ergebnis prüfen: höchstens 3 % daneben; null bei unlesbarer Eingabe. */
export function checkUnknown(trueC: number, input: string): { ok: boolean; off: number } | null {
  const x = parseAnswer(input);
  if (x === null || x <= 0) return null;
  const off = (x - trueC) / trueC;
  return { ok: Math.abs(off) <= 0.03, off };
}

/* ------------------------------------------------------------------ */
/* Üben                                                                */
/* ------------------------------------------------------------------ */

export type TaskKind =
  | 'conc'
  | 'veq'
  | 'kappa0'
  | 'shape'
  | 'fastest'
  | 'lines'
  | 'kappaEq'
  | 'mixture'
  | 'baso4'
  | 'dilution'
  | 'chloride'
  | 'excess';

export interface CondTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  answer: number;
  unit: string;
  /** relative Toleranz (0 = genau). */
  tol: number;
  solution: Loc;
  /** Aufbau, dessen Kurve nach dem Prüfen gezeigt wird. */
  setup: CondParams;
  /** Bei „Welche Kurve?“: die drei angebotenen Kurvenformen in Reihenfolge. */
  choices?: SystemId[];
}

/** Die ersten sechs Arten sind Grundniveau, die übrigen erhöhtes Niveau. */
export const TASK_KINDS: TaskKind[] = ['conc', 'veq', 'kappa0', 'shape', 'fastest', 'lines', 'kappaEq', 'mixture', 'baso4', 'dilution', 'chloride', 'excess'];

export function rng(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function round(x: number, d: number): number {
  const f = 10 ** d;
  return Math.round(x * f) / f;
}
const de = (x: number, d = 2) => round(x, d).toString().replace('.', ',').replace('-', '−');
const en = (x: number, d = 2) => round(x, d).toString().replace('-', '−');
const lam = (ion: string) => molarIonConductivity(ion);

/** Aufgabe Nr. n: ungerade Nummern Grundniveau, gerade erhöhtes Niveau; die Zahlen wechseln. */
export function makeTask(n: number): CondTask {
  const r = rng(n * 977 + 3);
  const basic = TASK_KINDS.slice(0, 6);
  const adv = TASK_KINDS.slice(6);
  const idx = Math.floor((n - 1) / 2);
  const kind = n % 2 === 1 ? basic[idx % basic.length]! : adv[idx % adv.length]!;
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
  const base: CondParams = { sys: 'hcl-naoh', cs: 0.1, c2: 0.05, vs: 20, aq: 80, ct: 0.5 };

  switch (kind) {
    case 'conc': {
      const vs = pick([10, 20, 25]);
      const ct = pick([0.1, 0.5, 1]);
      const cs = pick([0.05, 0.08, 0.1, 0.12, 0.15]);
      const veq = (cs * vs) / ct;
      return {
        kind,
        level: 1,
        text: {
          de: `${vs} mL Salzsäure werden mit Natronlauge (c = ${de(ct)} mol/L) konduktometrisch titriert. Die beiden Geraden schneiden sich bei ${de(veq)} mL. Wie groß ist c(HCl) in mol/L?`,
          en: `${vs} mL of hydrochloric acid are titrated conductometrically with sodium hydroxide (c = ${en(ct)} mol/L). The two lines cross at ${en(veq)} mL. What is c(HCl) in mol/L?`,
        },
        answer: cs,
        unit: 'mol/L',
        tol: 0.02,
        solution: {
          de: `Am Schnittpunkt: n(NaOH) = n(HCl). c(HCl) = ${de(ct)} mol/L · ${de(veq)} mL / ${vs} mL = ${de(cs, 3)} mol/L`,
          en: `At the crossing: n(NaOH) = n(HCl). c(HCl) = ${en(ct)} mol/L · ${en(veq)} mL / ${vs} mL = ${en(cs, 3)} mol/L`,
        },
        setup: { ...base, cs, vs, ct, aq: 100 - vs },
      };
    }
    case 'veq': {
      const sys = pick<SystemId>(['ac-naoh', 'hcl-nh3', 'nacl-agno3']);
      const s = SYSTEMS[sys];
      const vs = pick([10, 20]);
      const cs = pick([0.05, 0.1, 0.2]);
      const ct = pick([0.5, 1]);
      const veq = (cs * vs) / ct;
      return {
        kind,
        level: 1,
        text: {
          de: `${vs} mL ${s.sample.de} (c = ${de(cs)} mol/L) werden mit ${s.titrant.de} (c = ${de(ct)} mol/L) titriert. Bei welchem Volumen in mL liegt der Knick der Leitfähigkeitskurve?`,
          en: `${vs} mL of ${s.sample.en} (c = ${en(cs)} mol/L) are titrated with ${s.titrant.en} (c = ${en(ct)} mol/L). At what volume in mL is the kink of the conductivity curve?`,
        },
        answer: veq,
        unit: 'mL',
        tol: 0.02,
        solution: {
          de: `Knick = Äquivalenzpunkt: V = c(Probe) · V(Probe) / c(Maßlösung) = ${de(cs)} · ${vs} / ${de(ct)} = ${de(veq)} mL`,
          en: `Kink = equivalence point: V = c(sample) · V(sample) / c(titrant) = ${en(cs)} · ${vs} / ${en(ct)} = ${en(veq)} mL`,
        },
        setup: { ...base, sys, cs, vs, ct, aq: 100 - vs },
      };
    }
    case 'kappa0': {
      const c = pick([0.001, 0.002, 0.005, 0.01]);
      const k = c * (lam('H+') + lam('Cl-'));
      return {
        kind,
        level: 1,
        text: {
          de: `Berechne die Leitfähigkeit von Salzsäure mit c = ${de(c, 3)} mol/L in mS/cm (Kohlrausch: κ = Σ c · λ; λ(H₃O⁺) = 349,65, λ(Cl⁻) = 76,31 S·cm²/mol).`,
          en: `Calculate the conductivity of hydrochloric acid with c = ${en(c, 3)} mol/L in mS/cm (Kohlrausch: κ = Σ c · λ; λ(H₃O⁺) = 349.65, λ(Cl⁻) = 76.31 S·cm²/mol).`,
        },
        answer: k,
        unit: 'mS/cm',
        tol: 0.02,
        solution: {
          de: `κ = ${de(c, 3)} mol/L · (349,65 + 76,31) S·cm²/mol = ${de(k, 3)} mS/cm (mit c in mol/L ergibt sich κ direkt in mS/cm)`,
          en: `κ = ${en(c, 3)} mol/L · (349.65 + 76.31) S·cm²/mol = ${en(k, 3)} mS/cm (with c in mol/L, κ comes out directly in mS/cm)`,
        },
        setup: { ...base, cs: c * 5, ct: c * 25 },
      };
    }
    case 'shape': {
      const order = pick<SystemId[]>([
        ['hcl-naoh', 'ac-naoh', 'hcl-nh3'],
        ['ac-naoh', 'hcl-nh3', 'hcl-naoh'],
        ['hcl-nh3', 'hcl-naoh', 'ac-naoh'],
        ['baoh-h2so4', 'ac-nh3', 'hcl-naoh'],
        ['ac-nh3', 'baoh-h2so4', 'nacl-agno3'],
        ['nacl-agno3', 'hcl-nh3', 'baoh-h2so4'],
      ]);
      const target = pick(order);
      const k = order.indexOf(target) + 1;
      const s = SYSTEMS[target];
      return {
        kind,
        level: 1,
        text: {
          de: `Welche der drei Kurven gehört zu „${s.name.de}“? Gib die Nummer ein.`,
          en: `Which of the three curves belongs to “${s.name.en}”? Enter the number.`,
        },
        answer: k,
        unit: '',
        tol: 0,
        solution: { de: `Kurve ${k}. ${s.before.de} ${s.after.de}`, en: `Curve ${k}. ${s.before.en} ${s.after.en}` },
        setup: { ...base, sys: target, ct: target === 'baoh-h2so4' ? 0.5 : 0.5, cs: 0.1 },
        choices: order,
      };
    }
    case 'fastest': {
      const sets: string[][] = [
        ['Na+', 'H+', 'Cl-'],
        ['OH-', 'K+', 'CH3COO-'],
        ['NH4+', 'Na+', 'NO3-'],
        ['Cl-', 'OH-', 'Na+'],
        ['CH3COO-', 'Cl-', 'Ag+'],
      ];
      const set = pick(sets);
      const best = set.reduce((a, b) => (lam(b) > lam(a) ? b : a));
      const k = set.indexOf(best) + 1;
      const list = set.map((x, i) => `${i + 1}: ${pretty(x)}`).join(', ');
      const vals = set.map((x) => `${pretty(x)} ${de(lam(x), 1)}`).join(', ');
      return {
        kind,
        level: 1,
        text: {
          de: `Welches Ion leitet bei gleicher Konzentration am besten? ${list}. Gib die Nummer ein.`,
          en: `Which ion conducts best at the same concentration? ${list}. Enter the number.`,
        },
        answer: k,
        unit: '',
        tol: 0,
        solution: {
          de: `Nr. ${k} (${pretty(best)}). Ionenleitfähigkeiten in S·cm²/mol: ${vals}. H₃O⁺ und OH⁻ sind besonders schnell, weil Protonen über Wasserstoffbrücken von Molekül zu Molekül weitergereicht werden (Grotthuss-Mechanismus).`,
          en: `No. ${k} (${pretty(best)}). Ionic conductivities in S·cm²/mol: ${set.map((x) => `${pretty(x)} ${en(lam(x), 1)}`).join(', ')}. H₃O⁺ and OH⁻ are especially fast because protons are passed on from molecule to molecule along hydrogen bonds (Grotthuss mechanism).`,
        },
        setup: base,
      };
    }
    case 'lines': {
      const a = pick([8, 9, 10, 12]);
      const steep = pick([2, 2.5, 3]);
      const veq = pick([2, 2.5, 3, 4]);
      // κ am Äquivalenzpunkt muss positiv bleiben
      const m1 = a - steep * veq > 0.5 ? steep : 1.5;
      const kEq = a - m1 * veq;
      const m2 = pick([0.8, 1, 1.2]);
      const b2 = kEq - m2 * veq;
      const b2De = b2 < 0 ? `(${de(b2)})` : de(b2);
      const b2En = b2 < 0 ? `(${en(b2)})` : en(b2);
      return {
        kind,
        level: 1,
        text: {
          de: `Die Ausgleichsgeraden einer Leitfähigkeitstitration lauten κ₁ = ${de(a)} − ${de(m1)} · V und κ₂ = ${de(b2)} + ${de(m2)} · V (κ in mS/cm, V in mL). Bei welchem Volumen liegt der Äquivalenzpunkt?`,
          en: `The fitted lines of a conductometric titration are κ₁ = ${en(a)} − ${en(m1)} · V and κ₂ = ${en(b2)} + ${en(m2)} · V (κ in mS/cm, V in mL). At what volume is the equivalence point?`,
        },
        answer: veq,
        unit: 'mL',
        tol: 0.02,
        solution: {
          de: `Gleichsetzen: ${de(a)} − ${de(m1)} V = ${de(b2)} + ${de(m2)} V → V = (${de(a)} − ${b2De}) / (${de(m1)} + ${de(m2)}) = ${de(veq)} mL`,
          en: `Set equal: ${en(a)} − ${en(m1)} V = ${en(b2)} + ${en(m2)} V → V = (${en(a)} − ${b2En}) / (${en(m1)} + ${en(m2)}) = ${en(veq)} mL`,
        },
        setup: { ...base, cs: (veq * base.ct) / base.vs },
      };
    }
    case 'kappaEq': {
      const vs = 20;
      const cs = pick([0.05, 0.1]);
      const ct = pick([0.5, 1]);
      const aq = pick([80, 180]);
      const veq = (cs * vs) / ct;
      const vt = vs + aq + veq;
      const c = (cs * vs) / vt;
      const k = c * (lam('Na+') + lam('Cl-'));
      return {
        kind,
        level: 2,
        text: {
          de: `${vs} mL Salzsäure (c = ${de(cs)} mol/L) werden mit ${aq} mL Wasser verdünnt und mit Natronlauge (c = ${de(ct)} mol/L) titriert. Berechne κ am Äquivalenzpunkt in mS/cm (λ(Na⁺) = 50,08, λ(Cl⁻) = 76,31 S·cm²/mol).`,
          en: `${vs} mL of hydrochloric acid (c = ${en(cs)} mol/L) are diluted with ${aq} mL of water and titrated with sodium hydroxide (c = ${en(ct)} mol/L). Calculate κ at the equivalence point in mS/cm (λ(Na⁺) = 50.08, λ(Cl⁻) = 76.31 S·cm²/mol).`,
        },
        answer: k,
        unit: 'mS/cm',
        tol: 0.03,
        solution: {
          de: `V(ÄP) = ${de(veq)} mL; Gesamtvolumen ${de(vt)} mL. Es liegt nur NaCl vor: c = ${de(cs * vs, 2)} mmol / ${de(vt)} mL = ${de(c, 5)} mol/L. κ = c · (50,08 + 76,31) = ${de(k, 3)} mS/cm (H₃O⁺ und OH⁻ bei pH 7 vernachlässigbar).`,
          en: `V(EP) = ${en(veq)} mL; total volume ${en(vt)} mL. Only NaCl is present: c = ${en(cs * vs, 2)} mmol / ${en(vt)} mL = ${en(c, 5)} mol/L. κ = c · (50.08 + 76.31) = ${en(k, 3)} mS/cm (H₃O⁺ and OH⁻ negligible at pH 7).`,
        },
        setup: { ...base, cs, ct, aq },
      };
    }
    case 'mixture': {
      const vs = 20;
      const ct = 0.5;
      const c1 = pick([0.05, 0.1]);
      const c2 = pick([0.05, 0.1, 0.15]);
      const v1 = (c1 * vs) / ct;
      const v2 = ((c1 + c2) * vs) / ct;
      return {
        kind,
        level: 2,
        text: {
          de: `${vs} mL eines Gemischs aus Salzsäure und Essigsäure werden mit Natronlauge (c = 0,5 mol/L) titriert. Die Kurve hat Knicke bei ${de(v1)} mL und ${de(v2)} mL. Wie groß ist c(Essigsäure) in mol/L?`,
          en: `${vs} mL of a mixture of hydrochloric and acetic acid are titrated with sodium hydroxide (c = 0.5 mol/L). The curve has kinks at ${en(v1)} mL and ${en(v2)} mL. What is c(acetic acid) in mol/L?`,
        },
        answer: c2,
        unit: 'mol/L',
        tol: 0.02,
        solution: {
          de: `Erster Knick: Salzsäure verbraucht. Zwischen den Knicken reagiert die Essigsäure: ΔV = ${de(v2 - v1)} mL → c = 0,5 · ${de(v2 - v1)} / ${vs} = ${de(c2, 3)} mol/L (c(HCl) = ${de(c1, 3)} mol/L).`,
          en: `First kink: hydrochloric acid used up. Between the kinks the acetic acid reacts: ΔV = ${en(v2 - v1)} mL → c = 0.5 · ${en(v2 - v1)} / ${vs} = ${en(c2, 3)} mol/L (c(HCl) = ${en(c1, 3)} mol/L).`,
        },
        setup: { ...base, sys: 'mix-naoh', cs: c1, c2, ct },
      };
    }
    case 'baso4': {
      const vs = pick([20, 50]);
      const cs = pick([0.02, 0.05]);
      const n = cs * vs;
      const m = n * 233.39;
      return {
        kind,
        level: 2,
        text: {
          de: `${vs} mL Barytwasser (c(Ba(OH)₂) = ${de(cs)} mol/L) werden mit Schwefelsäure bis zum Leitfähigkeitsminimum titriert. Wie viel mg BaSO₄ sind ausgefallen? (M = 233,39 g/mol)`,
          en: `${vs} mL of baryta water (c(Ba(OH)₂) = ${en(cs)} mol/L) are titrated with sulfuric acid to the conductivity minimum. How many mg of BaSO₄ have precipitated? (M = 233.39 g/mol)`,
        },
        answer: m,
        unit: 'mg',
        tol: 0.02,
        solution: {
          de: `n(BaSO₄) = n(Ba²⁺) = ${de(cs)} mol/L · ${vs} mL = ${de(n, 2)} mmol; m = ${de(n, 2)} mmol · 233,39 g/mol = ${de(m, 1)} mg`,
          en: `n(BaSO₄) = n(Ba²⁺) = ${en(cs)} mol/L · ${vs} mL = ${en(n, 2)} mmol; m = ${en(n, 2)} mmol · 233.39 g/mol = ${en(m, 1)} mg`,
        },
        setup: { ...base, sys: 'baoh-h2so4', cs, vs, aq: 100 - Math.min(vs, 100), ct: 0.5 },
      };
    }
    case 'dilution': {
      const v0 = pick([50, 100]);
      const v = pick([5, 10, 20]);
      const k = pick([2.4, 3.6, 4.8, 5.5]);
      const kc = (k * (v0 + v)) / v0;
      return {
        kind,
        level: 2,
        text: {
          de: `Vorgelegt sind ${v0} mL. Nach Zugabe von ${v} mL Maßlösung misst man κ = ${de(k)} mS/cm. Wie groß ist der verdünnungskorrigierte Wert κ' in mS/cm?`,
          en: `The beaker holds ${v0} mL at the start. After adding ${v} mL of titrant κ = ${en(k)} mS/cm is measured. What is the dilution-corrected value κ' in mS/cm?`,
        },
        answer: kc,
        unit: 'mS/cm',
        tol: 0.02,
        solution: {
          de: `κ' = κ · (V₀ + V) / V₀ = ${de(k)} · ${v0 + v} / ${v0} = ${de(kc, 3)} mS/cm. So werden die Äste wieder gerade.`,
          en: `κ' = κ · (V₀ + V) / V₀ = ${en(k)} · ${v0 + v} / ${v0} = ${en(kc, 3)} mS/cm. This makes the branches straight again.`,
        },
        setup: { ...base, aq: 0, ct: 0.1 },
      };
    }
    case 'chloride': {
      const vs = pick([50, 100]);
      const ct = pick([0.01, 0.02]);
      const veq = pick([4.2, 6.8, 8.5, 11.3]);
      const n = ct * veq;
      const mgL = ((n * 35.45) / vs) * 1000;
      return {
        kind,
        level: 2,
        text: {
          de: `${vs} mL Leitungswasser werden mit Silbernitrat-Lösung (c = ${de(ct)} mol/L) konduktometrisch titriert; der Knick liegt bei ${de(veq, 1)} mL. Wie groß ist die Massenkonzentration an Chlorid in mg/L? (M(Cl) = 35,45 g/mol)`,
          en: `${vs} mL of tap water are titrated conductometrically with silver nitrate solution (c = ${en(ct)} mol/L); the kink is at ${en(veq, 1)} mL. What is the mass concentration of chloride in mg/L? (M(Cl) = 35.45 g/mol)`,
        },
        answer: mgL,
        unit: 'mg/L',
        tol: 0.02,
        solution: {
          de: `n(Cl⁻) = n(Ag⁺) = ${de(ct)} mol/L · ${de(veq, 1)} mL = ${de(n, 4)} mmol; m = ${de(n * 35.45, 3)} mg in ${vs} mL → β = ${de(mgL, 1)} mg/L`,
          en: `n(Cl⁻) = n(Ag⁺) = ${en(ct)} mol/L · ${en(veq, 1)} mL = ${en(n, 4)} mmol; m = ${en(n * 35.45, 3)} mg in ${vs} mL → β = ${en(mgL, 1)} mg/L`,
        },
        setup: { ...base, sys: 'nacl-agno3', cs: n / vs, vs, aq: 0, ct },
      };
    }
    case 'excess':
    default: {
      const vs = 20;
      const cs = 0.1;
      const ct = 0.5;
      const aq = 80;
      const veq = (cs * vs) / ct;
      const v = veq + pick([1, 2, 3]);
      const vt = vs + aq + v;
      const cNa = (ct * v) / vt;
      const cCl = (cs * vs) / vt;
      const cOH = (ct * (v - veq)) / vt;
      const k = cNa * lam('Na+') + cCl * lam('Cl-') + cOH * lam('OH-');
      return {
        kind: 'excess',
        level: 2,
        text: {
          de: `20 mL Salzsäure (0,1 mol/L) + 80 mL Wasser werden mit Natronlauge (0,5 mol/L) titriert. Berechne κ nach Zugabe von ${de(v)} mL in mS/cm (λ: Na⁺ 50,08; Cl⁻ 76,31; OH⁻ 198 S·cm²/mol).`,
          en: `20 mL of hydrochloric acid (0.1 mol/L) + 80 mL of water are titrated with sodium hydroxide (0.5 mol/L). Calculate κ after adding ${en(v)} mL in mS/cm (λ: Na⁺ 50.08; Cl⁻ 76.31; OH⁻ 198 S·cm²/mol).`,
        },
        answer: k,
        unit: 'mS/cm',
        tol: 0.03,
        solution: {
          de: `V(ÄP) = 4 mL, Gesamtvolumen ${de(vt)} mL. c(Na⁺) = ${de(cNa, 4)}, c(Cl⁻) = ${de(cCl, 4)}, c(OH⁻) = ${de(cOH, 4)} mol/L. κ = ${de(cNa, 4)}·50,08 + ${de(cCl, 4)}·76,31 + ${de(cOH, 4)}·198 = ${de(k, 3)} mS/cm`,
          en: `V(EP) = 4 mL, total volume ${en(vt)} mL. c(Na⁺) = ${en(cNa, 4)}, c(Cl⁻) = ${en(cCl, 4)}, c(OH⁻) = ${en(cOH, 4)} mol/L. κ = ${en(cNa, 4)}·50.08 + ${en(cCl, 4)}·76.31 + ${en(cOH, 4)}·198 = ${en(k, 3)} mS/cm`,
        },
        setup: { ...base, cs, vs, aq, ct },
      };
    }
  }
}

/** Eingabe als Zahl lesen (Komma oder Punkt, Einheit am Ende erlaubt). */
export function parseAnswer(input: string): number | null {
  const s = input
    .trim()
    .replace(/\s/g, '')
    .replace('−', '-')
    .replace(',', '.')
    .replace(/(mol\/l|mol\/L|mS\/cm|mg\/L|mg\/l|ml|mL|mg|g)$/, '');
  if (!s || !/^-?\d*\.?\d+(e-?\d+)?$/.test(s)) return null;
  return Number(s);
}

/** Antwort prüfen: true/false, null bei unlesbarer Eingabe. */
export function checkTask(task: CondTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.tol === 0) return x === task.answer;
  return Math.abs(x - task.answer) <= task.tol * Math.abs(task.answer) + 1e-9;
}
