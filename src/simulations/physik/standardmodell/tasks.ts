/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom, joinThousands } from '../../../sim-core';
import { BARYONS, C, combine, flightDistance, HBARC, MESONS, MMU, pairKinetic, PAIR_THRESHOLD, particle, trackRadius, yukawaRange, type QuarkId } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;
export const MAX_TASK = 999;

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

export interface TaskPhoto {
  key: ImageKey;
  caption: Txt;
}

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antwortmöglichkeiten; ohne sie wird eine Zahl erwartet. */
  options?: Txt[];
  /** Nummer der richtigen Antwort (ab 0) bzw. die Zahl. */
  answer: number;
  unit?: string;
  solution: Txt;
  photos: TaskPhoto[];
}

type Body = Omit<Task, 'n' | 'kind' | 'level'>;
type Rand = () => number;

const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;
const both = (f: (l: 'de' | 'en') => string): Txt => ({ de: f('de'), en: f('en') });
const fx = (x: number, digits: number, l: 'de' | 'en'): string => formatNumber(x, l, { decimals: digits, fixed: true });
const nf = (x: number, digits: number, l: 'de' | 'en'): string => formatNumber(x, l, { decimals: digits });
const photo = (key: ImageKey, de: string, en: string): TaskPhoto => ({ key, caption: txt(de, en) });
export const round2 = (x: number): number => Math.round((x + Number.EPSILON) * 100) / 100;

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

function choice(correct: Txt, wrong: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = shuffle([correct, ...wrong.slice(0, 3)], rand);
  return { options, answer: options.indexOf(correct) };
}

interface Concept {
  q: Txt;
  right: Txt;
  wrong: [Txt, Txt, Txt];
  why: Txt;
}

const conceptBody = (list: readonly Concept[], rand: Rand, round: number, photos: TaskPhoto[]): Body => {
  const c = list[round % list.length]!;
  return { question: c.q, ...choice(c.right, c.wrong, rand), solution: c.why, photos };
};

/* ---------------- Grundniveau ---------------- */

/** Hadronen für die Ladungs- und Inhaltsaufgaben: Inhalt und Symbol. */
const HADRONS: readonly { q: QuarkId[]; sym: string; name: Txt }[] = [
  { q: ['u', 'u', 'd'], sym: 'p', name: txt('Proton', 'proton') },
  { q: ['u', 'd', 'd'], sym: 'n', name: txt('Neutron', 'neutron') },
  { q: ['u', 'u', 'u'], sym: 'Δ⁺⁺', name: txt('Δ⁺⁺-Baryon', 'Δ⁺⁺ baryon') },
  { q: ['s', 's', 's'], sym: 'Ω⁻', name: txt('Ω⁻-Baryon', 'Ω⁻ baryon') },
  { q: ['u', 's', 's'], sym: 'Ξ⁰', name: txt('Ξ⁰-Baryon', 'Ξ⁰ baryon') },
  { q: ['d', 'd', 's'], sym: 'Σ⁻', name: txt('Σ⁻-Baryon', 'Σ⁻ baryon') },
  { q: ['u', 'u', 's'], sym: 'Σ⁺', name: txt('Σ⁺-Baryon', 'Σ⁺ baryon') },
  { q: ['u', 'db'], sym: 'π⁺', name: txt('Pion π⁺', 'pion π⁺') },
  { q: ['d', 'ub'], sym: 'π⁻', name: txt('Pion π⁻', 'pion π⁻') },
  { q: ['u', 'sb'], sym: 'K⁺', name: txt('Kaon K⁺', 'kaon K⁺') },
  { q: ['d', 'sb'], sym: 'K⁰', name: txt('Kaon K⁰', 'kaon K⁰') },
  { q: ['c', 'db'], sym: 'D⁺', name: txt('D⁺-Meson', 'D⁺ meson') },
  { q: ['u', 'bb'], sym: 'B⁺', name: txt('B⁺-Meson', 'B⁺ meson') },
];

const quarkText = (q: readonly QuarkId[]): string => q.map((x) => (x.length === 2 ? particle(x[0]!).asym : x)).join(' ');
const signed = (x: number): string => (x > 0 ? `+${x}` : String(x).replace('-', '−'));

function chargeTask(rand: Rand, round: number): Body {
  const h = HADRONS[(round * 5 + Math.floor(rand() * 3) * 3) % HADRONS.length]!;
  const charge = combine(h.q).q3 / 3;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Teilchen besteht aus den Quarks ${quarkText(h.q)} (ein Strich bedeutet Antiquark). Welche Ladung hat es, in Vielfachen der Elementarladung e?`
        : `A particle consists of the quarks ${quarkText(h.q)} (a bar means antiquark). What is its charge in multiples of the elementary charge e?`,
    ),
    answer: charge,
    unit: 'e',
    solution: both((l) => (l === 'de' ? `Ladungen addieren (u, c: +2/3; d, s, b: −1/3; Antiquarks mit umgekehrtem Vorzeichen): ${signed(charge)} e. Es ist das ${h.name.de}.` : `Add the charges (u, c: +2/3; d, s, b: −1/3; antiquarks with opposite sign): ${signed(charge)} e. It is the ${h.name.en}.`)),
    photos: [photo('wasser', 'Materie aus Quarks', 'matter made of quarks'), photo('blasenkammer', 'Spuren', 'tracks'), photo('lupe', 'genau hinsehen', 'look closely')],
  };
}

function contentTask(rand: Rand, round: number): Body {
  const list = HADRONS.filter((h) => h.q.length === 3 || ['π⁺', 'π⁻', 'K⁺', 'K⁰'].includes(h.sym));
  const h = list[(round * 3 + Math.floor(rand() * 2) * 4) % list.length]!;
  const right = quarkText(h.q);
  const wrongPool = list
    .filter((x) => x.sym !== h.sym && x.q.length === h.q.length)
    .map((x) => quarkText(x.q))
    .filter((t) => t !== right);
  const wrong = shuffle(wrongPool, rand).slice(0, 3);
  return {
    question: both((l) => (l === 'de' ? `Aus welchen Quarks besteht das Teilchen ${h.sym} (${h.name.de})?` : `Which quarks make up the particle ${h.sym} (${h.name.en})?`)),
    ...choice(txt(right, right), wrong.map((w) => txt(w, w)), rand),
    solution: both((l) => (l === 'de' ? `${h.sym} = ${right}. ${h.q.length === 3 ? 'Baryonen bestehen aus drei Quarks.' : 'Mesonen bestehen aus Quark und Antiquark.'}` : `${h.sym} = ${right}. ${h.q.length === 3 ? 'Baryons consist of three quarks.' : 'Mesons consist of a quark and an antiquark.'}`)),
    photos: [photo('tunnel', 'Beschleuniger', 'accelerator'), photo('detektor', 'Detektor', 'detector'), photo('atmosphaere', 'Höhenstrahlung', 'cosmic rays')],
  };
}

const FAMILY_CONCEPTS: Concept[] = [
  {
    q: txt('Welches Teilchen ist KEIN Elementarteilchen?', 'Which particle is NOT elementary?'),
    right: txt('das Proton', 'the proton'),
    wrong: [txt('das Elektron', 'the electron'), txt('das Myon', 'the muon'), txt('das Photon', 'the photon')],
    why: txt('Das Proton besteht aus den Quarks u, u und d. Die anderen sind nach heutigem Wissen nicht zusammengesetzt.', 'The proton is made of the quarks u, u and d. As far as we know, the others have no parts.'),
  },
  {
    q: txt('Zu welcher Familie von Teilchen gehört das Myon?', 'Which family of particles does the muon belong to?'),
    right: txt('zu den Leptonen', 'the leptons'),
    wrong: [txt('zu den Quarks', 'the quarks'), txt('zu den Austauschteilchen', 'the force carriers'), txt('zu den Mesonen', 'the mesons')],
    why: txt('Das Myon ist ein schwerer Verwandter des Elektrons (zweite Generation der Leptonen).', 'The muon is a heavier relative of the electron (second generation of leptons).'),
  },
  {
    q: txt('Woraus besteht fast alle Materie im Alltag?', 'What is almost all everyday matter made of?'),
    right: txt('aus u-Quarks, d-Quarks und Elektronen', 'from u quarks, d quarks and electrons'),
    wrong: [txt('aus Teilchen aller drei Generationen', 'from particles of all three generations'), txt('aus Myonen und Neutrinos', 'from muons and neutrinos'), txt('aus Photonen und Gluonen allein', 'from photons and gluons alone')],
    why: txt('Schwerere Teilchen der 2. und 3. Generation zerfallen rasch.', 'Heavier particles of the 2nd and 3rd generation decay quickly.'),
  },
  {
    q: txt('Was gilt für ein Antiteilchen?', 'What is true for an antiparticle?'),
    right: txt('gleiche Masse, entgegengesetzte Ladung', 'same mass, opposite charge'),
    wrong: [txt('entgegengesetzte Masse, gleiche Ladung', 'opposite mass, same charge'), txt('halbe Masse, gleiche Ladung', 'half the mass, same charge'), txt('es gibt nur Antiteilchen von Quarks', 'only quarks have antiparticles')],
    why: txt('Beispiel: Das Positron hat die Masse des Elektrons und die Ladung +e.', 'Example: the positron has the mass of the electron and charge +e.'),
  },
];
const familyTask = (rand: Rand, round: number): Body => conceptBody(FAMILY_CONCEPTS, rand, round, [photo('apfel', 'Alltagsmaterie', 'everyday matter'), photo('sonne', 'Sonne', 'Sun'), photo('pet', 'PET-Untersuchung', 'PET scan')]);

const FORCE_CONCEPTS: Concept[] = [
  {
    q: txt('Welches Austauschteilchen vermittelt die starke Wechselwirkung?', 'Which particle mediates the strong interaction?'),
    right: txt('das Gluon', 'the gluon'),
    wrong: [txt('das Photon', 'the photon'), txt('das W-Boson', 'the W boson'), txt('das Higgs-Boson', 'the Higgs boson')],
    why: txt('Gluonen tragen selbst Farbladung und binden Quarks aneinander.', 'Gluons carry colour charge themselves and bind quarks together.'),
  },
  {
    q: txt('Welche Wechselwirkung steckt hinter dem Beta-Zerfall?', 'Which interaction is behind beta decay?'),
    right: txt('die schwache', 'the weak one'),
    wrong: [txt('die starke', 'the strong one'), txt('die elektromagnetische', 'the electromagnetic one'), txt('die Gravitation', 'gravity')],
    why: txt('Nur sie kann ein d-Quark in ein u-Quark verwandeln (über ein W-Boson).', 'Only this one can turn a d quark into a u quark (via a W boson).'),
  },
  {
    q: txt('Ein Neutrino fliegt durch die Erde. Welche Wechselwirkung des Standardmodells kann es treffen?', 'A neutrino flies through the Earth. Which interaction of the Standard Model can affect it?'),
    right: txt('nur die schwache', 'only the weak one'),
    wrong: [txt('nur die elektromagnetische', 'only the electromagnetic one'), txt('nur die starke', 'only the strong one'), txt('keine einzige', 'none at all')],
    why: txt('Es hat weder Ladung noch Farbe; die schwache Wechselwirkung reicht nur sehr kurz, deshalb fliegt es meist hindurch.', 'It has neither charge nor colour; the weak interaction has a very short range, so it mostly passes through.'),
  },
  {
    q: txt('Welche Wechselwirkung gehört NICHT zum Standardmodell?', 'Which interaction is NOT part of the Standard Model?'),
    right: txt('die Gravitation', 'gravity'),
    wrong: [txt('die starke', 'the strong one'), txt('die schwache', 'the weak one'), txt('die elektromagnetische', 'the electromagnetic one')],
    why: txt('Eine Quantentheorie der Schwerkraft, die ins Modell passt, gibt es bisher nicht.', 'There is no quantum theory of gravity that fits into the model yet.'),
  },
];
const forceTask = (rand: Rand, round: number): Body => conceptBody(FORCE_CONCEPTS, rand, round, [photo('erde', 'Erde', 'Earth'), photo('reaktor', 'Reaktor', 'reactor'), photo('magnet', 'Magnet', 'magnet')]);

interface Breach {
  eq: string;
  right: Txt;
  why: Txt;
}
const Q_NAMES = {
  q: txt('die elektrische Ladung', 'electric charge'),
  b: txt('die Baryonenzahl', 'baryon number'),
  le: txt('die Elektron-Leptonenzahl', 'electron lepton number'),
  lm: txt('die Myon-Leptonenzahl', 'muon lepton number'),
  e: txt('die Energie', 'energy'),
};
const BREACHES: readonly Breach[] = [
  { eq: 'n → p + e⁻', right: Q_NAMES.le, why: txt('Vorher Lₑ = 0, nachher +1. Es fehlt das Antineutrino.', 'Before Lₑ = 0, after +1. The antineutrino is missing.') },
  { eq: 'n → p + γ', right: Q_NAMES.q, why: txt('Vorher Ladung 0, nachher +1.', 'Before charge 0, after +1.') },
  { eq: 'p → π⁺ + γ', right: Q_NAMES.b, why: txt('Vorher B = 1, nachher 0.', 'Before B = 1, after 0.') },
  { eq: 'ν_e + n → p + μ⁻', right: Q_NAMES.le, why: txt('Vorher Lₑ = 1, nachher 0 (die Myon-Zahl ändert sich ebenfalls).', 'Before Lₑ = 1, after 0 (the muon number changes too).') },
  { eq: 'ν_μ + p → μ⁺ + n', right: Q_NAMES.lm, why: txt('Vorher Lμ = +1, nachher −1 (μ⁺ zählt −1).', 'Before Lμ = +1, after −1 (μ⁺ counts −1).') },
  { eq: 'p → n + e⁺ + ν_e (freies Proton)', right: Q_NAMES.e, why: txt('Neutron und Positron sind zusammen schwerer als das Proton.', 'Neutron plus positron are heavier than the proton.') },
  { eq: 'e⁻ + p → n + e⁺', right: Q_NAMES.q, why: txt('Vorher Ladung 0, nachher +1.', 'Before charge 0, after +1.') },
];

function breachTask(rand: Rand, round: number): Body {
  const b = BREACHES[(round * 2 + Math.floor(rand() * 2)) % BREACHES.length]!;
  const eqEn = b.eq.replace('(freies Proton)', '(free proton)');
  // Bei ν_e + n → p + μ⁻ (Lₑ und Lμ) und e⁻ + p → n + e⁺ (Q und Lₑ) sind zwei Größen verletzt: nur eine anbieten.
  const banned = b.eq.startsWith('ν_e + n') ? [Q_NAMES.lm] : b.eq.startsWith('e⁻ + p') ? [Q_NAMES.le] : [];
  const pool = Object.values(Q_NAMES).filter((x) => x !== b.right && !banned.includes(x));
  return {
    question: both((l) => (l === 'de' ? `Warum ist ${b.eq} nicht möglich? Welche Erhaltung wird verletzt?` : `Why is ${eqEn} impossible? Which conservation law is broken?`)),
    ...choice(b.right, shuffle(pool, rand), rand),
    solution: b.why,
    photos: [photo('blasenkammer', 'Reaktion', 'reaction'), photo('zaehlrohr', 'Zählrohr', 'counter'), photo('neutrinotank', 'Detektor', 'detector')],
  };
}

function pairTask(rand: Rand, round: number): Body {
  const E = [1.5, 2, 2.5, 3, 4, 5, 6, 8, 10][(round + Math.floor(rand() * 4)) % 9]!;
  const Ek = pairKinetic(E);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Photon mit ${nf(E, 1, l)} MeV erzeugt neben einem Atomkern ein Elektron-Positron-Paar (m_e·c² = 0,511 MeV). Wie viel Bewegungsenergie in MeV erhält jedes der beiden Teilchen, wenn sie sich gleich teilen?`
        : `A photon of ${nf(E, 1, l)} MeV produces an electron–positron pair next to a nucleus (m_e·c² = 0.511 MeV). How much kinetic energy in MeV does each of the two particles get if they share equally?`,
    ),
    answer: round2(Ek),
    unit: 'MeV',
    solution: both((l) => (l === 'de' ? `Zuerst die Ruheenergie beider Teilchen abziehen, dann teilen: (${nf(E, 1, l)} − ${fx(PAIR_THRESHOLD, 3, l)}) MeV / 2 ≈ ${fx(Ek, 2, l)} MeV.` : `Subtract the rest energy of both particles, then share: (${nf(E, 1, l)} − ${fx(PAIR_THRESHOLD, 3, l)}) MeV / 2 ≈ ${fx(Ek, 2, l)} MeV.`)),
    photos: [photo('nebelkammer', 'Nebelkammer', 'cloud chamber'), photo('pet', 'PET: der umgekehrte Vorgang', 'PET: the reverse process'), photo('bleiblock', 'Blei: viele Atomkerne', 'lead: many nuclei')],
  };
}

/* ---------------- Erhöhtes Niveau ---------------- */

interface Decay {
  eq: string;
  from: [string, number];
  to: [string, number][];
}
const DECAYS: readonly Decay[] = [
  { eq: 'n → p + e⁻ + ν̄_e', from: ['n', 939.565], to: [['p', 938.272], ['e⁻', 0.511]] },
  { eq: 'μ⁻ → e⁻ + ν̄_e + ν_μ', from: ['μ', 105.658], to: [['e⁻', 0.511]] },
  { eq: 'π⁺ → μ⁺ + ν_μ', from: ['π⁺', 139.57], to: [['μ⁺', 105.658]] },
  { eq: 'Λ⁰ → p + π⁻', from: ['Λ⁰', 1115.683], to: [['p', 938.272], ['π⁻', 139.57]] },
  { eq: 'τ⁻ → π⁻ + ν_τ', from: ['τ', 1776.93], to: [['π⁻', 139.57]] },
  { eq: 'π⁰ → γ + γ', from: ['π⁰', 134.977], to: [] },
  { eq: 'K⁺ → μ⁺ + ν_μ', from: ['K⁺', 493.677], to: [['μ⁺', 105.658]] },
];

function qTask(rand: Rand, round: number): Body {
  const d = DECAYS[(round * 3 + Math.floor(rand() * 2)) % DECAYS.length]!;
  const q = d.from[1] - d.to.reduce((a, x) => a + x[1], 0);
  return {
    question: both((l) => {
      const masses = [d.from, ...d.to].map(([s, m]) => `${s}: ${fx(m, 3, l)} MeV`).join('; ');
      return l === 'de'
        ? `Wie viel Energie in MeV wird beim Zerfall ${d.eq} als Bewegungsenergie frei? Ruheenergien: ${masses}. Neutrinomassen und Photonen: 0.`
        : `How much energy in MeV is released as kinetic energy in the decay ${d.eq}? Rest energies: ${masses}. Neutrino masses and photons: 0.`;
    }),
    answer: round2(q),
    unit: 'MeV',
    solution: both((l) => (l === 'de' ? `Ruheenergie vorher minus Ruheenergien nachher: Q ≈ ${fx(q, 2, l)} MeV.` : `Rest energy before minus rest energies after: Q ≈ ${fx(q, 2, l)} MeV.`)),
    photos: [photo('zaehlrohr', 'Zerfälle zählen', 'count decays'), photo('detektor', 'Detektor', 'detector'), photo('uranerz', 'radioaktiv', 'radioactive')],
  };
}

const RANGE_CASES: readonly { name: Txt; m: number; unit: '10⁻¹⁸ m' | 'fm' }[] = [
  { name: txt('W-Bosons', 'W boson'), m: 80369, unit: '10⁻¹⁸ m' },
  { name: txt('Z-Bosons', 'Z boson'), m: 91188, unit: '10⁻¹⁸ m' },
  { name: txt('geladenen Pions', 'charged pion'), m: 139.57, unit: 'fm' },
  { name: txt('neutralen Pions', 'neutral pion'), m: 134.977, unit: 'fm' },
];

function rangeTask(rand: Rand, round: number): Body {
  const c = RANGE_CASES[(round + Math.floor(rand() * 2) * 2) % RANGE_CASES.length]!;
  const r = yukawaRange(c.m) / (c.unit === 'fm' ? 1e-15 : 1e-18);
  return {
    question: both((l) =>
      l === 'de'
        ? `Schätze die Reichweite eines Austausches des ${c.name.de} (m·c² = ${nf(c.m, 3, l)} MeV) in ${c.unit}. Nutze die Unschärferelation; ħ·c = ${nf(HBARC, 2, l)} MeV·fm, 1 fm = 10⁻¹⁵ m.`
        : `Estimate the range of an exchange of the ${c.name.en} (m·c² = ${nf(c.m, 3, l)} MeV) in ${c.unit}. Use the uncertainty principle; ħ·c = ${nf(HBARC, 2, l)} MeV·fm, 1 fm = 10⁻¹⁵ m.`,
    ),
    answer: round2(r),
    unit: c.unit,
    solution: both((l) => (l === 'de' ? `r ≈ ħ·c/(m·c²) = ${nf(HBARC, 2, l)} MeV·fm / ${nf(c.m, 3, l)} MeV ≈ ${fx(r, 2, l)} ${c.unit}.` : `r ≈ ħ·c/(m·c²) = ${nf(HBARC, 2, l)} MeV·fm / ${nf(c.m, 3, l)} MeV ≈ ${fx(r, 2, l)} ${c.unit}.`)),
    photos: [photo('tunnel', 'Beschleuniger', 'accelerator'), photo('uranerz', 'Atomkerne', 'nuclei'), photo('stadion', 'Größenvergleich: Kern und Atom', 'size comparison')],
  };
}

const SHARE_CASES: readonly string[] = ['uud', 'udd', 'uds', 'sss', 'c|c', 'u|b'];

function shareTask(rand: Rand, round: number): Body {
  const key = SHARE_CASES[(round + Math.floor(rand() * 2) * 3) % SHARE_CASES.length]!;
  const meson = key.includes('|');
  const hit = meson ? MESONS[key]! : BARYONS[key]!;
  const quarks: QuarkId[] = meson ? [key[0] as QuarkId, `${key[2]}b` as QuarkId] : ([...key] as QuarkId[]);
  const h = combine(quarks);
  const pct = (h.quarkSum / hit.mass) * 100;
  return {
    question: both((l) => {
      const masses = quarks.map((q) => `${quarkText([q])}: ${nf(particle(q[0]!).mass, 1, l)} MeV`).join('; ');
      return l === 'de'
        ? `Das Teilchen ${hit.sym} hat die Masse ${nf(hit.mass, 1, l)} MeV/c². Seine Quarks haben die Ruhemassen ${masses}. Welchen Prozentanteil der Teilchenmasse machen die Quarkmassen aus?`
        : `The particle ${hit.sym} has mass ${nf(hit.mass, 1, l)} MeV/c². Its quarks have the rest masses ${masses}. What percentage of the particle mass do the quark masses make up?`;
    }),
    answer: round2(pct),
    unit: '%',
    solution: both((l) => (l === 'de' ? `${nf(h.quarkSum, 1, l)} MeV / ${nf(hit.mass, 1, l)} MeV ≈ ${fx(pct, 2, l)} %. Der Rest ist Bewegungs- und Bindungsenergie (starke Wechselwirkung).` : `${nf(h.quarkSum, 1, l)} MeV / ${nf(hit.mass, 1, l)} MeV ≈ ${fx(pct, 2, l)} %. The rest is motion and binding energy (strong interaction).`)),
    photos: [photo('waage', 'Masse vergleichen', 'compare masses'), photo('wasser', 'Masse der Materie', 'mass of matter'), photo('detektor', 'Detektor', 'detector')],
  };
}

function radiusTask(rand: Rand, round: number): Body {
  const p = [2, 5, 10, 20, 40, 100][(round + Math.floor(rand() * 3)) % 6]!;
  const B = pick([2, 3, 3.8, 4] as const, rand);
  const r = trackRadius(p, B, 1);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Myon mit dem Impuls ${p} GeV/c fliegt senkrecht zu einem Magnetfeld von ${nf(B, 1, l)} T. Welchen Bahnradius in m hat seine Spur? (c = 2,998·10⁸ m/s)`
        : `A muon with momentum ${p} GeV/c flies perpendicular to a magnetic field of ${nf(B, 1, l)} T. What is the radius of its track in m? (c = 2.998·10⁸ m/s)`,
    ),
    answer: round2(r),
    unit: 'm',
    solution: both((l) => (l === 'de' ? `Aus Lorentzkraft = Zentripetalkraft: r = p/(e·B). Mit p in GeV/c: r ≈ p/(0,2998·B) = ${p}/(0,2998·${nf(B, 1, l)}) m ≈ ${fx(r, 2, l)} m.` : `From Lorentz force = centripetal force: r = p/(e·B). With p in GeV/c: r ≈ p/(0.2998·B) = ${p}/(0.2998·${nf(B, 1, l)}) m ≈ ${fx(r, 2, l)} m.`)),
    photos: [photo('dipol', 'Magnet', 'magnet'), photo('silizium', 'Spurdetektor', 'tracker'), photo('fadenstrahl', 'Kreisbahn im Schulversuch', 'circle in a school tube')],
  };
}

function flightTask(rand: Rand, round: number): Body {
  const p = [1, 2, 3, 5, 10][(round + Math.floor(rand() * 3)) % 5]!;
  const d = flightDistance(p * 1000, MMU, 2.197e-6) / 1000;
  const gamma = Math.sqrt(1 + ((p * 1000) / MMU) ** 2);
  const bg = (p * 1000) / MMU;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Myon (m·c² = 105,66 MeV, mittlere Lebensdauer in Ruhe 2,197 µs) hat den Impuls ${p} GeV/c. Wie weit fliegt es im Mittel, bevor es zerfällt, in km? (c = 2,998·10⁸ m/s)`
        : `A muon (m·c² = 105.66 MeV, mean life at rest 2.197 µs) has momentum ${p} GeV/c. How far does it fly on average before decaying, in km? (c = 2.998·10⁸ m/s)`,
    ),
    answer: round2(d),
    unit: 'km',
    solution: both((l) => (l === 'de' ? `β·γ = p·c/(m·c²) ≈ ${fx(bg, 2, l)} (γ ≈ ${fx(gamma, 2, l)}). Weg = β·γ·c·τ = ${fx(bg, 2, l)} · ${fx((C * 2.197e-6) / 1000, 3, l)} km ≈ ${fx(d, 2, l)} km.` : `β·γ = p·c/(m·c²) ≈ ${fx(bg, 2, l)} (γ ≈ ${fx(gamma, 2, l)}). Distance = β·γ·c·τ = ${fx(bg, 2, l)} · ${fx((C * 2.197e-6) / 1000, 3, l)} km ≈ ${fx(d, 2, l)} km.`)),
    photos: [photo('atmosphaere', 'Atmosphäre', 'atmosphere'), photo('berg', 'Berg', 'mountain'), photo('flugzeug', 'Flugzeug', 'aircraft')],
  };
}

const MODEL_CONCEPTS: Concept[] = [
  {
    q: txt('Warum ist die Protonmasse viel größer als die Summe der Quarkmassen?', 'Why is the proton mass far larger than the sum of the quark masses?'),
    right: txt('Der größte Teil stammt aus Bewegungs- und Feldenergie der starken Wechselwirkung (E = mc²).', 'Most of it comes from motion and field energy of the strong interaction (E = mc²).'),
    wrong: [txt('Das Higgs-Feld gibt Protonen zusätzliche Masse.', 'The Higgs field gives protons extra mass.'), txt('Im Proton stecken noch unbekannte schwere Quarks.', 'The proton hides unknown heavy quarks.'), txt('Gluonen sind sehr schwere Teilchen.', 'Gluons are very heavy particles.')],
    why: txt('Das Higgs-Feld erklärt die Masse der Quarks und Leptonen, nicht die der Hadronen; Gluonen sind masselos.', 'The Higgs field explains the masses of quarks and leptons, not of hadrons; gluons are massless.'),
  },
  {
    q: txt('Was bedeutet „Farbladung“ eines Quarks?', 'What does the “colour charge” of a quark mean?'),
    right: txt('eine Ladungsart der starken Wechselwirkung, mit drei Sorten', 'a kind of charge of the strong interaction with three types'),
    wrong: [txt('die Farbe, in der das Quark leuchtet', 'the colour in which the quark glows'), txt('eine Sorte elektrischer Ladung', 'a kind of electric charge'), txt('die Wellenlänge seiner Strahlung', 'the wavelength of its radiation')],
    why: txt('Die Namen rot, grün, blau sind nur Bezeichnungen; Hadronen sind farbneutral.', 'The names red, green and blue are just labels; hadrons are colour neutral.'),
  },
  {
    q: txt('Was zeigen Neutrinooszillationen?', 'What do neutrino oscillations show?'),
    right: txt('Neutrinos haben eine Masse, und die Familien-Leptonenzahlen sind nicht streng erhalten.', 'Neutrinos have mass, and the family lepton numbers are not strictly conserved.'),
    wrong: [txt('Neutrinos sind geladen.', 'Neutrinos are charged.'), txt('Neutrinos spüren die starke Wechselwirkung.', 'Neutrinos feel the strong interaction.'), txt('Die Gesamtenergie ist nicht erhalten.', 'Total energy is not conserved.')],
    why: txt('Ein Neutrino kann unterwegs die Sorte wechseln. Das verlangt eine Masse und geht über die Schulfassung des Modells hinaus.', 'A neutrino can change type on its way. That requires a mass and goes beyond the school version of the model.'),
  },
  {
    q: txt('Beim Beta-Zerfall tritt ein W-Boson auf, obwohl es rund 80 GeV wiegt. Warum geht das?', 'A W boson appears in beta decay although it weighs about 80 GeV. How is that possible?'),
    right: txt('Es ist nur ein virtueller Zwischenzustand, der unmessbar kurz besteht.', 'It is only a virtual intermediate state that exists too briefly to be observed.'),
    wrong: [txt('Die Energie wird aus der Umgebung geholt und nie zurückgegeben.', 'The energy is taken from the surroundings and never returned.'), txt('Das Neutron wiegt in Wirklichkeit 80 GeV.', 'The neutron actually weighs 80 GeV.'), txt('Die Energieerhaltung gilt im Atomkern nicht.', 'Energy conservation does not hold in nuclei.')],
    why: txt('Die Unschärferelation erlaubt ein virtuelles W nur für winzige Zeiten; am Anfang und Ende ist die Energie erhalten.', 'The uncertainty principle allows a virtual W only for tiny times; energy is conserved between start and end.'),
  },
  {
    q: txt('Warum sieht man nie ein einzelnes Quark?', 'Why do we never see a single quark?'),
    right: txt('Beim Auseinanderziehen wird so viel Energie gespeichert, dass neue Quark-Antiquark-Paare entstehen.', 'Pulling quarks apart stores so much energy that new quark–antiquark pairs are created.'),
    wrong: [txt('Quarks sind zu klein für jedes Mikroskop.', 'Quarks are too small for any microscope.'), txt('Sie zerfallen sofort in Elektronen.', 'They decay into electrons at once.'), txt('Sie sind nur eine mathematische Hilfe und existieren nicht.', 'They are only a mathematical tool and do not exist.')],
    why: txt('Das nennt man Einschluss (Confinement). Streuversuche zeigen dennoch, dass Protonen Teile enthalten.', 'This is called confinement. Scattering experiments still show that protons have parts.'),
  },
];
const modelTask = (rand: Rand, round: number): Body => conceptBody(MODEL_CONCEPTS, rand, round, [photo('goldfolie', 'Streuversuch', 'scattering experiment'), photo('tunnel', 'Beschleuniger', 'accelerator'), photo('neutrinotank', 'Neutrinodetektor', 'neutrino detector')]);

const BUILDERS: ((rand: Rand, round: number) => Body)[] = [chargeTask, familyTask, contentTask, forceTask, breachTask, pairTask, qTask, rangeTask, shareTask, radiusTask, flightTask, modelTask];

export function makeTask(n: number): Task {
  const nr = Number.isFinite(n) ? Math.max(1, Math.min(MAX_TASK, Math.floor(n))) : 1;
  const kind = (nr - 1) % TASK_COUNT;
  const round = Math.floor((nr - 1) / TASK_COUNT);
  const rand = seededRandom(nr * 7919 + 101);
  rand();
  return { n: nr, kind, level: kind < 6 ? 'basic' : 'advanced', ...BUILDERS[kind]!(rand, round) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

export function checkTask(task: Task, answer: string): Verdict {
  answer = joinThousands(answer, task.answer);
  const s = String(answer).trim();
  if (task.options) {
    const i = /^\d$/.test(s) ? Number(s) - 1 : -1;
    if (i < 0 || i >= task.options.length) return 'invalid';
    return i === task.answer ? 'ok' : 'wrong';
  }
  const t = s
    .replace(/\s/g, '')
    .replace(/(MeV|GeV|km|fm|%|10⁻¹⁸m|m|e)$/i, '')
    .replace(',', '.')
    .replace('−', '-')
    .replace(/^\+/, '');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return 'invalid';
  const tolerance = task.unit === 'e' ? 0.001 : Math.max(0.006, Math.abs(task.answer) * 0.005);
  return Math.abs(Number(t) - task.answer) <= tolerance + 1e-9 ? 'ok' : 'wrong';
}
