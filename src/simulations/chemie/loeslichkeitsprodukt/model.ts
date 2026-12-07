/**
 * Löslichkeitsgleichgewicht und Löslichkeitsprodukt: Rechenlogik.
 *
 * Salz AmBn(s) ⇌ m A(aq) + n B(aq), K_L = c(A)^m · c(B)^n (Konzentrationen in mol/L).
 * Löslichkeit in reinem Wasser, mit gleichionigem Zusatz, Ionenprodukt Q beim Mischen
 * und ausgefällte Stoffmenge. Werte aus der Tabelle im Chemie-Kern (25 °C).
 * Protolyse der Ionen (z. B. CO₃²⁻ + H₂O) und Aktivitäten werden nicht berücksichtigt.
 */
import { formulaText, molarMass, SOLUBILITY, solubilityInWater, type SolubilityData } from '../../../sim-core/chem';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Volumen der Lösung in L. */
export const V = 0.1;

// ---------------------------------------------------------------------------
// Salze
// ---------------------------------------------------------------------------

export interface Salt {
  id: string;
  data: SolubilityData;
  name: Loc;
  /** Unicode-Formeln */
  formula: string;
  cation: string;
  anion: string;
  m: number;
  n: number;
  Ksp: number;
  M: number;
  /** Farbe des Feststoffs (Stoffeigenschaft, nicht Thema) */
  color: string;
  /** gleichioniger Zusatz: Stoff, der das Anion bzw. Kation liefert */
  anionSource: string;
  cationSource: string;
  note?: Loc;
}

const WHITE = '#f4f4f0';
const META: Record<string, { name: Loc; color: string; anionSource: string; cationSource: string; note?: Loc }> = {
  AgCl: { name: L('Silberchlorid', 'Silver chloride'), color: WHITE, anionSource: 'NaCl', cationSource: 'AgNO₃', note: L('Nachweis von Chloridionen mit Silbernitrat.', 'Test for chloride ions with silver nitrate.') },
  AgBr: { name: L('Silberbromid', 'Silver bromide'), color: '#efe6b0', anionSource: 'NaBr', cationSource: 'AgNO₃', note: L('Blassgelb; lichtempfindlich (Fotografie).', 'Pale yellow; light-sensitive (photography).') },
  AgI: { name: L('Silberiodid', 'Silver iodide'), color: '#f0dc6a', anionSource: 'KI', cationSource: 'AgNO₃' },
  Ag2CrO4: { name: L('Silberchromat', 'Silver chromate'), color: '#a3402a', anionSource: 'K₂CrO₄', cationSource: 'AgNO₃', note: L('Rotbraun; Indikator bei der Fällungstitration nach Mohr.', 'Red-brown; indicator in the Mohr precipitation titration.') },
  BaSO4: { name: L('Bariumsulfat', 'Barium sulfate'), color: WHITE, anionSource: 'Na₂SO₄', cationSource: 'BaCl₂', note: L('Nachweis von Sulfationen; Röntgenkontrastmittel, weil es kaum löslich ist.', 'Test for sulfate ions; X-ray contrast agent because it hardly dissolves.') },
  CaSO4: { name: L('Calciumsulfat (Gips)', 'Calcium sulfate (gypsum)'), color: WHITE, anionSource: 'Na₂SO₄', cationSource: 'CaCl₂' },
  CaCO3: { name: L('Calciumcarbonat (Kalk)', 'Calcium carbonate (limestone)'), color: WHITE, anionSource: 'Na₂CO₃', cationSource: 'CaCl₂', note: L('Kalkwasserprobe, Kesselstein, Tropfsteine.', 'Limewater test, scale, stalactites.') },
  CaF2: { name: L('Calciumfluorid (Flussspat)', 'Calcium fluoride (fluorite)'), color: WHITE, anionSource: 'NaF', cationSource: 'CaCl₂' },
  'Ca(OH)2': { name: L('Calciumhydroxid', 'Calcium hydroxide'), color: WHITE, anionSource: 'NaOH', cationSource: 'CaCl₂', note: L('Gesättigte Lösung = Kalkwasser.', 'Saturated solution = limewater.') },
  'Mg(OH)2': { name: L('Magnesiumhydroxid', 'Magnesium hydroxide'), color: WHITE, anionSource: 'NaOH', cationSource: 'MgCl₂' },
  PbI2: { name: L('Bleiiodid', 'Lead iodide'), color: '#f2c400', anionSource: 'KI', cationSource: 'Pb(NO₃)₂', note: L('Leuchtend gelb („Goldregen“).', 'Bright yellow ("golden rain").') },
  PbCl2: { name: L('Bleichlorid', 'Lead chloride'), color: WHITE, anionSource: 'NaCl', cationSource: 'Pb(NO₃)₂' },
};

export const SALTS: Salt[] = Object.keys(META).map((id) => {
  const d = SOLUBILITY.find((x) => x.formula === id)!;
  const meta = META[id]!;
  return {
    id,
    data: d,
    name: meta.name,
    formula: formulaText(d.formula),
    cation: formulaText(d.cation.formula),
    anion: formulaText(d.anion.formula),
    m: d.cation.count,
    n: d.anion.count,
    Ksp: d.Ksp,
    M: molarMass(d.formula),
    color: meta.color,
    anionSource: meta.anionSource,
    cationSource: meta.cationSource,
    note: meta.note,
  };
});

export function saltById(id: string): Salt {
  return SALTS.find((s) => s.id === id) ?? SALTS[0]!;
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (k: number) => (k === 1 ? '' : SUP[k]!);

/** K_L-Ausdruck, z. B. „c(Ag⁺)² · c(CrO₄²⁻)“. */
export function kspExpression(s: Salt): string {
  return `c(${s.cation})${sup(s.m)} · c(${s.anion})${sup(s.n)}`;
}

/** Einheit von K_L, z. B. „mol²/L²“. */
export function kspUnit(s: Salt): string {
  const k = s.m + s.n;
  return `mol${sup(k)}/L${sup(k)}`;
}

/** Lösungsgleichgewicht als Text. */
export function equation(s: Salt): string {
  const c = (k: number, f: string) => (k === 1 ? f : `${k} ${f}`);
  return `${s.formula}(s) ⇌ ${c(s.m, s.cation)}(aq) + ${c(s.n, s.anion)}(aq)`;
}

export function pKsp(s: Salt): number {
  return -Math.log10(s.Ksp);
}

/** Löslichkeit in reinem Wasser (mol/L). */
export function solubility(s: Salt): number {
  return solubilityInWater(s.data);
}

/** Löslichkeit in mg je 100 mL (bzw. g/L · 100). */
export function solubilityMg(s: Salt): number {
  return solubility(s) * V * s.M * 1000;
}

/** Ionenprodukt Q. */
export function ionProduct(s: Salt, cCat: number, cAn: number): number {
  return cCat ** s.m * cAn ** s.n;
}

// ---------------------------------------------------------------------------
// Auflösen einer Portion
// ---------------------------------------------------------------------------

export interface Dissolved {
  /** eingesetzte Stoffmenge c₀ = n/V in mol/L */
  c0: number;
  /** gelöste Formeleinheiten in mol/L */
  cs: number;
  cCat: number;
  cAn: number;
  saturated: boolean;
  /** ungelöster Bodenkörper in mg */
  solidMg: number;
  /** gelöster Anteil (0 … 1) */
  fraction: number;
}

export function dissolve(s: Salt, mg: number): Dissolved {
  const c0 = mg / 1000 / s.M / V;
  const sw = solubility(s);
  const cs = Math.min(c0, sw);
  const saturated = c0 > sw * (1 + 1e-12);
  return {
    c0,
    cs,
    cCat: s.m * cs,
    cAn: s.n * cs,
    saturated,
    solidMg: saturated ? (c0 - sw) * V * s.M * 1000 : 0,
    fraction: c0 > 0 ? cs / c0 : 1,
  };
}

// ---------------------------------------------------------------------------
// Gleichioniger Zusatz
// ---------------------------------------------------------------------------

/**
 * Löslichkeit s (mol/L) bei Zusatz von a mol/L Kation bzw. b mol/L Anion:
 * (m·s + a)^m · (n·s + b)^n = K_L. Bisektion über lg s.
 */
export function solubilityWith(s: Salt, a: number, b: number): number {
  const sw = solubility(s);
  if (a <= 0 && b <= 0) return sw;
  const f = (x: number) => s.m * Math.log(s.m * x + a) + s.n * Math.log(s.n * x + b) - Math.log(s.Ksp);
  let lo = Math.log10(sw) - 40;
  let hi = Math.log10(sw);
  if (f(10 ** lo) > 0) return 0;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (f(10 ** mid) > 0) hi = mid;
    else lo = mid;
    if (hi - lo < 1e-12) break;
  }
  return 10 ** ((lo + hi) / 2);
}

/** Näherung für großen Zusatz: s ≈ (K_L / c_Zusatz^k)^(1/j) / j. */
export function solubilityApprox(s: Salt, ion: 'cation' | 'anion', c: number): number {
  if (ion === 'anion') return (s.Ksp / c ** s.n) ** (1 / s.m) / s.m;
  return (s.Ksp / c ** s.m) ** (1 / s.n) / s.n;
}

// ---------------------------------------------------------------------------
// Fällung beim Mischen
// ---------------------------------------------------------------------------

export interface Precipitation {
  Q: number;
  precipitates: boolean;
  /** ausgefallene Formeleinheiten in mol/L */
  x: number;
  /** Restkonzentrationen */
  cCat: number;
  cAn: number;
  /** ausgefallene Masse in mg (in V) */
  mg: number;
}

export function precipitate(s: Salt, cCat: number, cAn: number): Precipitation {
  const Q = ionProduct(s, cCat, cAn);
  if (Q <= s.Ksp) return { Q, precipitates: false, x: 0, cCat, cAn, mg: 0 };
  // Bisektion über lg des Rests des begrenzenden Ions (vermeidet Auslöschung bei winzigen Resten)
  const catLimits = cCat / s.m <= cAn / s.n;
  const cl = catLimits ? cCat : cAn;
  const kl = catLimits ? s.m : s.n;
  const co = catLimits ? cAn : cCat;
  const ko = catLimits ? s.n : s.m;
  const at = (lr: number) => {
    const r = 10 ** lr;
    const x = (cl - r) / kl;
    const other = co - ko * x;
    return { r, x, other };
  };
  // f > 0: Q noch zu groß (zu wenig ausgefallen)
  const f = (lr: number) => {
    const { r, other } = at(lr);
    return kl * Math.log(r) + ko * Math.log(Math.max(other, 1e-300)) - Math.log(s.Ksp);
  };
  let lo = Math.log10(cl) - 300;
  let hi = Math.log10(cl);
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) > 0) hi = mid;
    else lo = mid;
  }
  const { r, x, other } = at((lo + hi) / 2);
  const rCat = catLimits ? r : other;
  const rAn = catLimits ? other : r;
  return { Q, precipitates: true, x, cCat: rCat, cAn: rAn, mg: x * V * s.M * 1000 };
}

/** Grenzlinie im lg-c-Diagramm: lg c(Anion) = (lg K_L − m · lg c(Kation)) / n. */
export function boundaryLgAnion(s: Salt, lgCat: number): number {
  return (Math.log10(s.Ksp) - s.m * lgCat) / s.n;
}

// ---------------------------------------------------------------------------
// Zahlformat
// ---------------------------------------------------------------------------

function sciText(x: number, d: number, lang: 'de' | 'en'): string {
  if (x === 0) return '0';
  let e = Math.floor(Math.log10(Math.abs(x)));
  let mnt = x / 10 ** e;
  if (Math.abs(Number(mnt.toFixed(d))) >= 10) {
    mnt /= 10;
    e += 1;
  }
  const ex = String(e)
    .split('')
    .map((ch) => (ch === '-' ? '⁻' : SUP[Number(ch)]!))
    .join('');
  const ms = mnt.toFixed(d);
  return `${lang === 'de' ? ms.replace('.', ',') : ms} · 10${ex}`;
}
/** Zahl wie in Tabellen: Zehnerpotenz für kleine/große Werte. */
export function fmt(lang: 'de' | 'en', x: number, d = 2): string {
  const a = Math.abs(x);
  const s = a !== 0 && (a < 0.01 || a >= 1e5) ? sciText(x, d, lang) : x.toFixed(d);
  return lang === 'de' ? s.replace('.', ',').replace('-', '−') : s.replace('-', '−');
}
export const de = (x: number, d = 2) => fmt('de', x, d);
export const en = (x: number, d = 2) => fmt('en', x, d);

// ---------------------------------------------------------------------------
// Aufgaben
// ---------------------------------------------------------------------------

export type TaskKind = 'expr' | 'sFromK' | 'kFromS' | 'mass' | 'compare' | 'common' | 'sFromK2' | 'q' | 'qPrecip' | 'commonCalc' | 'unit' | 'mohr';
export const TASK_KINDS: TaskKind[] = ['expr', 'sFromK', 'kFromS', 'mass', 'compare', 'common', 'sFromK2', 'q', 'qPrecip', 'commonCalc', 'unit', 'mohr'];

export interface SolTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  answer: number;
  unit: string;
  tol: number;
  solution: Loc;
  choices?: Loc[];
}

function shuffled(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  const order = all.map((_, i) => i).sort(() => r() - 0.5);
  return { choices: order.map((i) => all[i]!), answer: order.indexOf(0) + 1 };
}
const same = (s: string): Loc => L(s, s);
/** Name ohne Klammerzusatz („Calciumsulfat (Gips)“ → „Calciumsulfat“). */
const short = (x: Salt): Loc => L(x.name.de.replace(/ \(.*\)$/, ''), x.name.en.replace(/ \(.*\)$/, ''));
const AB = ['AgCl', 'AgBr', 'BaSO4', 'CaCO3', 'CaSO4'];
const AB2 = ['CaF2', 'Mg(OH)2', 'PbI2', 'Ca(OH)2', 'Ag2CrO4'];

export function makeTask(n: number): SolTask {
  const kind = TASK_KINDS[(n - 1) % TASK_KINDS.length]!;
  const r = rng(n * 4231 + 71);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
  switch (kind) {
    case 'expr': {
      const s = saltById(pick(AB2));
      const right = same(kspExpression(s));
      const wrong = [
        same(`c(${s.cation}) · c(${s.anion})`),
        same(`${s.m === 1 ? '' : s.m + ' '}c(${s.cation}) · ${s.n === 1 ? '' : s.n + ' '}c(${s.anion})`),
        same(`c(${s.cation})${sup(s.n)} · c(${s.anion})${sup(s.m)}`),
      ].filter((w, i, a) => w.de !== right.de && a.findIndex((x) => x.de === w.de) === i);
      const { choices, answer } = shuffled(r, right, wrong);
      return {
        kind,
        level: 1,
        text: L(`Wie lautet das Löslichkeitsprodukt von ${short(s).de} (${s.formula})? Gib die Nummer an.`, `What is the solubility product of ${short(s).en.toLowerCase()} (${s.formula})? Enter the number.`),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}): ${equation(s)}. Die Koeffizienten werden zu Exponenten: K_L = ${kspExpression(s)}.`,
          `(${answer}): ${equation(s)}. The coefficients become exponents: K_sp = ${kspExpression(s)}.`,
        ),
      };
    }
    case 'sFromK': {
      const s = saltById(pick(AB));
      const sw = solubility(s);
      return {
        kind,
        level: 1,
        text: L(
          `${short(s).de}: K_L = ${de(s.Ksp)} mol²/L². Berechne die Löslichkeit s in reinem Wasser in mol/L.`,
          `${short(s).en}: K_sp = ${en(s.Ksp)} mol²/L². Calculate the solubility s in pure water in mol/L.`,
        ),
        answer: sw,
        unit: 'mol/L',
        tol: 0.03,
        solution: L(`K_L = s · s = s², also s = √K_L = ${de(sw)} mol/L.`, `K_sp = s · s = s², so s = √K_sp = ${en(sw)} mol/L.`),
      };
    }
    case 'kFromS': {
      const s = saltById(pick(AB));
      const sw = Number(solubility(s).toPrecision(2));
      const K = sw * sw;
      return {
        kind,
        level: 1,
        text: L(
          `In 1 L gesättigter ${short(s).de}-Lösung sind ${de(sw)} mol ${s.formula} gelöst. Berechne K_L in mol²/L².`,
          `1 L of saturated ${short(s).en.toLowerCase()} solution contains ${en(sw)} mol of dissolved ${s.formula}. Calculate K_sp in mol²/L².`,
        ),
        answer: K,
        unit: 'mol²/L²',
        tol: 0.04,
        solution: L(`c(${s.cation}) = c(${s.anion}) = ${de(sw)} mol/L; K_L = (${de(sw)})² = ${de(K)} mol²/L².`, `c(${s.cation}) = c(${s.anion}) = ${en(sw)} mol/L; K_sp = (${en(sw)})² = ${en(K)} mol²/L².`),
      };
    }
    case 'mass': {
      const s = saltById(pick(['AgCl', 'BaSO4', 'CaCO3']));
      const sw = solubility(s);
      const mgL = sw * s.M * 1000;
      return {
        kind,
        level: 2,
        text: L(
          `Wie viel Milligramm ${short(s).de} (M = ${de(s.M)} g/mol) lösen sich in 1 L Wasser? K_L = ${de(s.Ksp)} mol²/L².`,
          `How many milligrams of ${short(s).en.toLowerCase()} (M = ${en(s.M)} g/mol) dissolve in 1 L of water? K_sp = ${en(s.Ksp)} mol²/L².`,
        ),
        answer: mgL,
        unit: 'mg',
        tol: 0.03,
        solution: L(`s = √K_L = ${de(sw)} mol/L; m = s · M · 1 L = ${de(mgL)} mg.`, `s = √K_sp = ${en(sw)} mol/L; m = s · M · 1 L = ${en(mgL)} mg.`),
      };
    }
    case 'compare': {
      const pairs = [
        ['AgCl', 'AgBr', 'AgI'],
        ['BaSO4', 'CaSO4', 'CaCO3'],
      ];
      const set = pick(pairs).map(saltById);
      const best = set.reduce((a, b) => (solubility(b) < solubility(a) ? b : a));
      const lab = (x: Salt): Loc => L(`${x.formula} (K_L = ${de(x.Ksp)})`, `${x.formula} (K_sp = ${en(x.Ksp)})`);
      const { choices, answer } = shuffled(
        r,
        lab(best),
        set.filter((x) => x !== best).map(lab),
      );
      return {
        kind,
        level: 1,
        text: L('Welches Salz ist am schwersten löslich? Gib die Nummer an.', 'Which salt is least soluble? Enter the number.'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}): Alle drei Salze sind vom Typ AB; dann bedeutet kleineres K_L auch kleinere Löslichkeit: ${best.formula}.`,
          `(${answer}): all three salts are of type AB; then a smaller K_sp also means lower solubility: ${best.formula}.`,
        ),
      };
    }
    case 'common': {
      const s = saltById(pick(['AgCl', 'BaSO4']));
      const { choices, answer } = shuffled(r, L('kleiner', 'smaller'), [L('größer', 'larger'), L('gleich', 'the same')]);
      return {
        kind,
        level: 1,
        text: L(
          `Zu einer gesättigten ${s.name.de}-Lösung mit Bodenkörper gibt man ${s.anionSource}. Wie ändert sich die Löslichkeit von ${s.formula}? Gib die Nummer an.`,
          `${s.anionSource} is added to a saturated ${s.name.en.toLowerCase()} solution with solid present. How does the solubility of ${s.formula} change? Enter the number.`,
        ),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}): Mehr ${s.anion} erhöht das Ionenprodukt über K_L. Das Gleichgewicht verschiebt sich nach links (Le Chatelier), es fällt ${s.formula} aus: Die Löslichkeit sinkt (gleichioniger Zusatz).`,
          `(${answer}): more ${s.anion} raises the ion product above K_sp. The equilibrium shifts to the left (Le Chatelier) and ${s.formula} precipitates: the solubility falls (common-ion effect).`,
        ),
      };
    }
    case 'sFromK2': {
      const s = saltById(pick(['CaF2', 'Mg(OH)2', 'PbI2']));
      const sw = solubility(s);
      return {
        kind,
        level: 2,
        text: L(
          `${short(s).de}: K_L = ${de(s.Ksp)} mol³/L³. Berechne die Löslichkeit s in reinem Wasser in mol/L.`,
          `${short(s).en}: K_sp = ${en(s.Ksp)} mol³/L³. Calculate the solubility s in pure water in mol/L.`,
        ),
        answer: sw,
        unit: 'mol/L',
        tol: 0.03,
        solution: L(
          `c(${s.cation}) = s, c(${s.anion}) = 2s. K_L = s · (2s)² = 4s³, also s = ∛(K_L/4) = ${de(sw)} mol/L.`,
          `c(${s.cation}) = s, c(${s.anion}) = 2s. K_sp = s · (2s)² = 4s³, so s = ∛(K_sp/4) = ${en(sw)} mol/L.`,
        ),
      };
    }
    case 'q': {
      const s = saltById('AgCl');
      const ca = pick([1e-3, 1e-4, 1e-5]);
      const cb = pick([1e-3, 1e-5, 1e-6]);
      const Q = ca * cb;
      const pr = Q > s.Ksp;
      return {
        kind,
        level: 1,
        text: L(
          `Nach dem Mischen ist c(Ag⁺) = ${de(ca)} mol/L und c(Cl⁻) = ${de(cb)} mol/L (K_L(AgCl) = ${de(s.Ksp)} mol²/L²). Fällt AgCl aus? Gib 1 für ja, 0 für nein ein.`,
          `After mixing, c(Ag⁺) = ${en(ca)} mol/L and c(Cl⁻) = ${en(cb)} mol/L (K_sp(AgCl) = ${en(s.Ksp)} mol²/L²). Does AgCl precipitate? Enter 1 for yes, 0 for no.`,
        ),
        answer: pr ? 1 : 0,
        unit: '',
        tol: 0,
        solution: L(
          `Q = ${de(ca)} · ${de(cb)} = ${de(Q)} mol²/L². ${pr ? 'Q > K_L: Es fällt AgCl aus.' : 'Q < K_L: Die Lösung ist ungesättigt, nichts fällt aus.'}`,
          `Q = ${en(ca)} · ${en(cb)} = ${en(Q)} mol²/L². ${pr ? 'Q > K_sp: AgCl precipitates.' : 'Q < K_sp: the solution is unsaturated, nothing precipitates.'}`,
        ),
      };
    }
    case 'qPrecip': {
      const s = saltById('BaSO4');
      const cb = pick([1e-3, 1e-4, 1e-2]);
      const cmin = s.Ksp / cb;
      return {
        kind,
        level: 2,
        text: L(
          `Eine Lösung enthält c(SO₄²⁻) = ${de(cb)} mol/L. Ab welcher Konzentration c(Ba²⁺) beginnt BaSO₄ auszufallen (K_L = ${de(s.Ksp)} mol²/L²)?`,
          `A solution contains c(SO₄²⁻) = ${en(cb)} mol/L. Above which concentration c(Ba²⁺) does BaSO₄ start to precipitate (K_sp = ${en(s.Ksp)} mol²/L²)?`,
        ),
        answer: cmin,
        unit: 'mol/L',
        tol: 0.03,
        solution: L(`Fällung beginnt bei Q = K_L: c(Ba²⁺) = K_L / c(SO₄²⁻) = ${de(cmin)} mol/L.`, `Precipitation starts at Q = K_sp: c(Ba²⁺) = K_sp / c(SO₄²⁻) = ${en(cmin)} mol/L.`),
      };
    }
    case 'commonCalc': {
      const s = saltById('AgCl');
      const c = pick([0.1, 0.01, 0.001]);
      const sc = s.Ksp / c;
      return {
        kind,
        level: 2,
        text: L(
          `Berechne die Löslichkeit von AgCl in Kochsalzlösung mit c(Cl⁻) = ${de(c)} mol/L (K_L = ${de(s.Ksp)} mol²/L²). Näherung: c(Cl⁻) ≈ ${de(c)} mol/L.`,
          `Calculate the solubility of AgCl in sodium chloride solution with c(Cl⁻) = ${en(c)} mol/L (K_sp = ${en(s.Ksp)} mol²/L²). Approximation: c(Cl⁻) ≈ ${en(c)} mol/L.`,
        ),
        answer: sc,
        unit: 'mol/L',
        tol: 0.03,
        solution: L(
          `s = c(Ag⁺) = K_L / c(Cl⁻) = ${de(sc)} mol/L – etwa ${de(solubility(s) / sc, 0)}-mal weniger als in reinem Wasser (${de(solubility(s))} mol/L).`,
          `s = c(Ag⁺) = K_sp / c(Cl⁻) = ${en(sc)} mol/L – about ${en(solubility(s) / sc, 0)} times less than in pure water (${en(solubility(s))} mol/L).`,
        ),
      };
    }
    case 'unit': {
      const s = saltById(pick(['Ag2CrO4', 'CaF2', 'PbI2']));
      return {
        kind,
        level: 2,
        text: L(
          `${s.formula}: K_L = ${de(s.Ksp)}. Welchen Exponenten hat „mol“ in der Einheit von K_L (mol^x/L^x)?`,
          `${s.formula}: K_sp = ${en(s.Ksp)}. Which exponent does "mol" have in the unit of K_sp (mol^x/L^x)?`,
        ),
        answer: s.m + s.n,
        unit: '',
        tol: 0,
        solution: L(`K_L = ${kspExpression(s)}: ${s.m + s.n} Konzentrationen werden multipliziert, Einheit ${kspUnit(s)}.`, `K_sp = ${kspExpression(s)}: ${s.m + s.n} concentrations are multiplied, unit ${kspUnit(s)}.`),
      };
    }
    case 'mohr': {
      const a = saltById('AgCl');
      const b = saltById('Ag2CrO4');
      const { choices, answer } = shuffled(r, same('Ag₂CrO₄'), [same('AgCl'), L('beide gleich', 'both the same')]);
      return {
        kind,
        level: 2,
        text: L(
          `K_L(AgCl) = ${de(a.Ksp)} mol²/L², K_L(Ag₂CrO₄) = ${de(b.Ksp)} mol³/L³. Welches Salz ist in reinem Wasser besser löslich (in mol/L)? Gib die Nummer an.`,
          `K_sp(AgCl) = ${en(a.Ksp)} mol²/L², K_sp(Ag₂CrO₄) = ${en(b.Ksp)} mol³/L³. Which salt is more soluble in pure water (in mol/L)? Enter the number.`,
        ),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}): s(AgCl) = √K_L = ${de(solubility(a))} mol/L, s(Ag₂CrO₄) = ∛(K_L/4) = ${de(solubility(b))} mol/L. Trotz kleinerem K_L ist Ag₂CrO₄ besser löslich – K_L-Werte verschiedener Salztypen darf man nicht direkt vergleichen.`,
          `(${answer}): s(AgCl) = √K_sp = ${en(solubility(a))} mol/L, s(Ag₂CrO₄) = ∛(K_sp/4) = ${en(solubility(b))} mol/L. Despite the smaller K_sp, Ag₂CrO₄ is more soluble – K_sp values of different salt types must not be compared directly.`,
        ),
      };
    }
  }
}

export function parseAnswer(input: string): number | null {
  let s = input.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/[·x×*]10\^?/i, 'e');
  if (/^10(\^-?|-)\d+$/.test(s)) s = s.replace(/^10\^?/, '1e');
  if (!s) return null;
  s = s.replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: SolTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.tol === 0) return Math.abs(x - task.answer) < 1e-9;
  return Math.abs(x - task.answer) <= Math.abs(task.answer) * task.tol + 1e-30;
}
