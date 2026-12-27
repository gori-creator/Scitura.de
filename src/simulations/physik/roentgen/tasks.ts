/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom, joinThousands } from '../../../sim-core';
import { braggAngle, comptonLambda, comptonShift, CRYSTALS, E_CHARGE, ELEMENTS, HC, lambdaMin, lambdaOf, ANODES, efficiency, LAMBDA_C, moseleyZ, muOf, transmission, halfValue, type Energy } from './model';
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
const nf = (x: number, digits: number, l: 'de' | 'en') => formatNumber(x, l, { decimals: digits });
/** Feste Nachkommastellen (Nullen bleiben stehen). */
const fx = (x: number, digits: number, l: 'de' | 'en') => formatNumber(x, l, { decimals: digits, fixed: true });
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

function energyTask(rand: Rand, round: number): Body {
  const U = 20 + ((round * 7 + Math.floor(rand() * 5) * 10) % 130);
  const E = (U * 1000 * E_CHARGE) / 1e-15;
  return {
    question: both((l) =>
      l === 'de'
        ? `Elektronen werden mit U = ${U} kV beschleunigt. Welche Energie hat ein Elektron beim Aufprall, in 10⁻¹⁵ J? (e = 1,602·10⁻¹⁹ C)`
        : `Electrons are accelerated with U = ${U} kV. What energy does one electron have on impact, in 10⁻¹⁵ J? (e = 1.602·10⁻¹⁹ C)`,
    ),
    answer: round2(E),
    solution: both((l) => (l === 'de' ? `E = e·U = 1,602·10⁻¹⁹ C · ${U}·10³ V ≈ ${fx(E, 2, l)}·10⁻¹⁵ J (= ${U} keV).` : `E = e·U = 1.602·10⁻¹⁹ C · ${U}·10³ V ≈ ${fx(E, 2, l)}·10⁻¹⁵ J (= ${U} keV).`)),
    photos: [photo('geraet', 'Röntgengerät', 'X-ray machine'), photo('gluehlampe', 'Glühdraht', 'glowing wire'), photo('roehre', 'Röntgenröhre', 'X-ray tube')],
  };
}

function cutoffTask(rand: Rand, round: number): Body {
  const U = [20, 25, 30, 40, 50, 60, 80, 100, 120, 150][(round + Math.floor(rand() * 3)) % 10]!;
  const lm = lambdaMin(U);
  return {
    question: both((l) =>
      l === 'de'
        ? `Eine Röntgenröhre arbeitet mit U = ${U} kV. Wie groß ist die kurzwellige Grenze λ_min in pm? (h·c ≈ 1239,84 keV·pm)`
        : `An X-ray tube runs at U = ${U} kV. What is the short-wavelength limit λ_min in pm? (h·c ≈ 1239.84 keV·pm)`,
    ),
    answer: round2(lm),
    unit: 'pm',
    solution: both((l) => (l === 'de' ? `λ_min = h·c/(e·U) = 1239,84 keV·pm / ${U} keV ≈ ${fx(lm, 2, l)} pm.` : `λ_min = h·c/(e·U) = 1239.84 keV·pm / ${U} keV ≈ ${fx(lm, 2, l)} pm.`)),
    photos: [photo('zaehlrohr', 'Zählrohr', 'counter'), photo('geraet', 'Röntgengerät', 'X-ray machine'), photo('lif', 'Kristall', 'crystal')],
  };
}

const RAY_CONCEPTS: Concept[] = [
  {
    q: txt('Wie entsteht die Bremsstrahlung?', 'How does bremsstrahlung arise?'),
    right: txt('Elektronen werden im Feld der Atomkerne abgebremst und geben dabei Photonen ab.', 'Electrons are slowed in the field of the nuclei and emit photons.'),
    wrong: [txt('Ein Elektron fällt in eine Lücke der K-Schale.', 'An electron falls into a hole in the K shell.'), txt('Die Anode zerfällt radioaktiv.', 'The anode decays radioactively.'), txt('Das Vakuum in der Röhre leuchtet.', 'The vacuum in the tube glows.')],
    why: txt('Die abgegebene Energie kann jeden Wert bis e·U annehmen: ein kontinuierliches Spektrum.', 'The emitted energy can take any value up to e·U: a continuous spectrum.'),
  },
  {
    q: txt('Wodurch entstehen die scharfen Linien im Spektrum?', 'What causes the sharp lines in the spectrum?'),
    right: txt('Ein äußeres Elektron füllt eine Lücke in einer inneren Schale und sendet ein Photon fester Energie aus.', 'An outer electron fills a hole in an inner shell and emits a photon of fixed energy.'),
    wrong: [txt('Die Beschleunigungsspannung schwankt.', 'The accelerating voltage fluctuates.'), txt('Die Röhre wird zu heiß.', 'The tube gets too hot.'), txt('Elektronen prallen elastisch ab.', 'Electrons bounce off elastically.')],
    why: txt('Die Energie ist die Differenz zweier Schalen und damit für jedes Element typisch.', 'The energy is the difference of two shells and therefore typical of each element.'),
  },
  {
    q: txt('Was verrät die Lage der Kα-Linie?', 'What does the position of the Kα line tell you?'),
    right: txt('das Anodenmaterial', 'the anode material'),
    wrong: [txt('die Höhe der Beschleunigungsspannung', 'the accelerating voltage'), txt('den Anodenstrom', 'the anode current'), txt('die Temperatur der Kathode', 'the cathode temperature')],
    why: txt('Die Linienenergie hängt von der Ordnungszahl ab (Moseley).', 'The line energy depends on the atomic number (Moseley).'),
  },
];
const rayTask = (rand: Rand, round: number): Body => conceptBody(RAY_CONCEPTS, rand, round, [photo('kupfer', 'Kupfer', 'copper'), photo('wolfram', 'Wolfram', 'tungsten'), photo('zaehlgeraet', 'messen', 'measure')]);

function braggTask(rand: Rand, round: number): Body {
  const c = pick([CRYSTALS.lif, CRYSTALS.nacl, CRYSTALS.kbr], rand);
  const th = pick([5, 8, 10, 12, 15, 18, 20] as const, rand) + (round % 2) * 0.5;
  const lam = 2 * c.d * Math.sin((th * Math.PI) / 180);
  return {
    question: both((l) =>
      l === 'de'
        ? `Am ${c.formula}-Kristall (d = ${fx(c.d, 1, l)} pm) wird unter dem Glanzwinkel θ = ${fx(th, 1, l)}° ein Maximum erster Ordnung gemessen. Welche Wellenlänge in pm ist das?`
        : `At the ${c.formula} crystal (d = ${fx(c.d, 1, l)} pm) a first-order maximum is measured at the glancing angle θ = ${fx(th, 1, l)}°. What wavelength in pm is this?`,
    ),
    answer: round2(lam),
    unit: 'pm',
    solution: both((l) => (l === 'de' ? `n·λ = 2d·sin θ → λ = 2·${fx(c.d, 1, l)} pm · sin ${fx(th, 1, l)}° ≈ ${fx(lam, 2, l)} pm.` : `n·λ = 2d·sin θ → λ = 2·${fx(c.d, 1, l)} pm · sin ${fx(th, 1, l)}° ≈ ${fx(lam, 2, l)} pm.`)),
    photos: [photo('salz', 'Salzkristall', 'salt crystal'), photo('zaehlrohr', 'Zählrohr', 'counter'), photo('lif', 'Kristall', 'crystal')],
  };
}

function halfTask(rand: Rand, round: number): Body {
  const E = pick([40, 60, 80, 100] as const, rand) as Energy;
  const n = 2 + ((round + Math.floor(rand() * 2)) % 3);
  const h = round2(halfValue(muOf('tissue', E)));
  const d = round2(n * h);
  return {
    question: both((l) =>
      l === 'de'
        ? `Für ${E} keV ist die Halbwertsdicke von Weichteilgewebe ${fx(h, 2, l)} cm. Wie dick muss eine Gewebeschicht sein, damit nur 1/${2 ** n} der Strahlung durchkommt (in cm)?`
        : `For ${E} keV the half-value layer of soft tissue is ${fx(h, 2, l)} cm. How thick must a tissue layer be so that only 1/${2 ** n} of the radiation gets through (in cm)?`,
    ),
    answer: d,
    unit: 'cm',
    solution: both((l) => (l === 'de' ? `1/${2 ** n} = (1/2)^${n}: ${n} Halbwertsdicken, also ${n}·${fx(h, 2, l)} cm = ${fx(d, 2, l)} cm.` : `1/${2 ** n} = (1/2)^${n}: ${n} half-value layers, so ${n}·${fx(h, 2, l)} cm = ${fx(d, 2, l)} cm.`)),
    photos: [photo('wasser', 'Wasser ≈ Gewebe', 'water ≈ tissue'), photo('bleiblock', 'Blei', 'lead'), photo('knochen', 'Knochen', 'bone')],
  };
}

const TUBE_CONCEPTS: Concept[] = [
  {
    q: txt('Die Heizung der Kathode wird stärker, die Spannung bleibt gleich. Was ändert sich im Spektrum?', 'Cathode heating is increased, the voltage stays. What changes in the spectrum?'),
    right: txt('Alle Intensitäten werden größer, λ_min bleibt gleich.', 'All intensities increase, λ_min stays the same.'),
    wrong: [txt('λ_min wird kleiner.', 'λ_min becomes smaller.'), txt('Die K-Linien verschieben sich.', 'The K lines move.'), txt('Die Strahlung wird härter.', 'The radiation becomes harder.')],
    why: txt('Mehr Heizung heißt mehr Elektronen, nicht schnellere.', 'More heating means more electrons, not faster ones.'),
  },
  {
    q: txt('Die Beschleunigungsspannung wird erhöht. Was geschieht mit der kurzwelligen Grenze?', 'The accelerating voltage is increased. What happens to the short-wavelength limit?'),
    right: txt('Sie verschiebt sich zu kleineren Wellenlängen.', 'It moves to shorter wavelengths.'),
    wrong: [txt('Sie verschiebt sich zu größeren Wellenlängen.', 'It moves to longer wavelengths.'), txt('Sie bleibt gleich.', 'It stays the same.'), txt('Sie verschwindet.', 'It disappears.')],
    why: txt('λ_min = h·c/(e·U): größere Spannung, kleinere Grenze.', 'λ_min = h·c/(e·U): larger voltage, smaller limit.'),
  },
  {
    q: txt('Wohin geht der größte Teil der elektrischen Leistung einer Röntgenröhre?', 'Where does most of the electrical power of an X-ray tube go?'),
    right: txt('in Wärme in der Anode', 'into heat in the anode'),
    wrong: [txt('in Röntgenstrahlung', 'into X-radiation'), txt('in sichtbares Licht', 'into visible light'), txt('zurück in die Stromquelle', 'back into the power supply')],
    why: txt('Der Wirkungsgrad liegt nur bei etwa 1 %. Deshalb drehen sich Anoden oder werden gekühlt.', 'The efficiency is only about 1 %. That is why anodes rotate or are cooled.'),
  },
  {
    q: txt('Warum ist die Röhre luftleer?', 'Why is the tube evacuated?'),
    right: txt('Damit die Elektronen die Anode ohne Stöße mit Gasteilchen erreichen.', 'So that the electrons reach the anode without collisions with gas particles.'),
    wrong: [txt('Damit keine Strahlung entsteht.', 'So that no radiation is produced.'), txt('Damit die Anode kalt bleibt.', 'So that the anode stays cold.'), txt('Damit die Spannung sinkt.', 'So that the voltage drops.')],
    why: txt('Stöße mit Gas würden den Elektronen Energie nehmen.', 'Collisions with gas would take energy away from the electrons.'),
  },
];
const tubeTask = (rand: Rand, round: number): Body => conceptBody(TUBE_CONCEPTS, rand, round, [photo('gluehlampe', 'Glühdraht', 'glowing wire'), photo('geraet', 'Röntgengerät', 'X-ray machine'), photo('drehanode', 'Drehanode', 'rotating anode')]);

/* ---------------- Erhöhtes Niveau ---------------- */

function angleTask(rand: Rand, round: number): Body {
  const a = pick([ANODES.cu, ANODES.mo, ANODES.ag], rand);
  const c = pick([CRYSTALS.lif, CRYSTALS.nacl], rand);
  const n = 1 + (round % 2);
  const lam = lambdaOf(a.Ka);
  const th = braggAngle(lam, c.d, n)!;
  const lamShown = fx(lam, 2, 'de');
  return {
    question: both((l) =>
      l === 'de'
        ? `Die Kα-Linie der Anode (${a.symbol}) hat λ = ${lamShown} pm. Unter welchem Glanzwinkel θ erscheint die ${n}. Ordnung am ${c.formula}-Kristall (d = ${fx(c.d, 1, l)} pm)? Antwort in Grad.`
        : `The Kα line of the ${a.symbol} anode has λ = ${fx(lam, 2, l)} pm. At which glancing angle θ does order ${n} appear at the ${c.formula} crystal (d = ${fx(c.d, 1, l)} pm)? Answer in degrees.`,
    ),
    answer: round2(th),
    unit: '°',
    solution: both((l) => (l === 'de' ? `sin θ = n·λ/(2d) = ${n}·${fx(lam, 2, l)}/(2·${fx(c.d, 1, l)}) → θ ≈ ${fx(th, 2, l)}°.` : `sin θ = n·λ/(2d) = ${n}·${fx(lam, 2, l)}/(2·${fx(c.d, 1, l)}) → θ ≈ ${fx(th, 2, l)}°.`)),
    photos: [photo('lif', 'Kristall', 'crystal'), photo('zaehlrohr', 'Zählrohr', 'counter'), photo('salz', 'Salzkristall', 'salt crystal')],
  };
}

const MOSELEY_Z = [24, 26, 28, 30, 32, 34, 38, 40];

function moseleyTask(rand: Rand, round: number): Body {
  const Z = MOSELEY_Z[(round + Math.floor(rand() * 2) * 3) % MOSELEY_Z.length]!;
  const e = ELEMENTS.find((x) => x.Z === Z)!;
  const z = moseleyZ(e.Ka);
  return {
    question: both((l) =>
      l === 'de'
        ? `Eine unbekannte Probe sendet eine Kα-Linie mit E = ${fx(e.Ka, 3, l)} keV aus. Welche Ordnungszahl Z hat das Element? (Näherung E ≈ 13,6 eV·3/4·(Z − 1)²)`
        : `An unknown sample emits a Kα line with E = ${fx(e.Ka, 3, l)} keV. What is the atomic number Z of the element? (approximation E ≈ 13.6 eV·3/4·(Z − 1)²)`,
    ),
    answer: Z,
    solution: both((l) =>
      l === 'de'
        ? `(Z − 1)² = E/(13,6 eV·3/4) → Z ≈ ${fx(z, 1, l)}, also Z = ${Z} (${e.de}).`
        : `(Z − 1)² = E/(13.6 eV·3/4) → Z ≈ ${fx(z, 1, l)}, so Z = ${Z} (${e.en}).`,
    ),
    // Keine Fotos von Elementproben: sie würden die Lösung verraten oder in die Irre führen.
    photos: [photo('rfa', 'Probe untersuchen', 'examine the sample'), photo('lupe', 'genau hinsehen', 'look closely'), photo('zaehlgeraet', 'messen', 'measure')],
  };
}

function lawTask(rand: Rand, round: number): Body {
  const E = pick([40, 60, 80] as const, rand) as Energy;
  const m = (['tissue', 'bone', 'aluminium'] as const)[round % 3]!;
  const d = pick([0.5, 1, 2, 3] as const, rand);
  const mu = Number(muOf(m, E).toFixed(3));
  const T = transmission(mu, d) * 100;
  const names = { tissue: txt('Weichteilgewebe', 'soft tissue'), bone: txt('Knochen', 'bone'), aluminium: txt('Aluminium', 'aluminium') };
  return {
    question: both((l) =>
      l === 'de'
        ? `${names[m].de} hat bei ${E} keV den Schwächungskoeffizienten μ = ${fx(mu, 3, l)} 1/cm. Wie viel Prozent der Strahlung gehen durch ${fx(d, 1, l)} cm?`
        : `At ${E} keV ${names[m].en} has the attenuation coefficient μ = ${fx(mu, 3, l)} 1/cm. What percentage of the radiation passes through ${fx(d, 1, l)} cm?`,
    ),
    answer: round2(T),
    unit: '%',
    solution: both((l) => (l === 'de' ? `I/I₀ = e^(−μ·d) = e^(−${fx(mu, 3, l)}·${fx(d, 1, l)}) ≈ ${fx(T, 2, l)} %.` : `I/I₀ = e^(−μ·d) = e^(−${fx(mu, 3, l)}·${fx(d, 1, l)}) ≈ ${fx(T, 2, l)} %.`)),
    photos: [
      photo(m === 'aluminium' ? 'alu' : m === 'bone' ? 'knochen' : 'wasser', names[m].de, names[m].en),
      photo('kassette', 'Detektor', 'detector'),
      photo('bleiblock', 'Abschirmung', 'shielding'),
    ],
  };
}

function voltageTask(rand: Rand, round: number): Body {
  const lm = pick([12.4, 15, 20, 24.8, 31, 40, 50, 62] as const, rand) + (round % 3) * 0.5;
  const U = HC / lm;
  return {
    question: both((l) =>
      l === 'de'
        ? `Im Spektrum beginnt die Strahlung bei λ_min = ${fx(lm, 1, l)} pm. Mit welcher Spannung U in kV läuft die Röhre? (h·c ≈ 1239,84 keV·pm)`
        : `The spectrum starts at λ_min = ${fx(lm, 1, l)} pm. At which voltage U in kV does the tube run? (h·c ≈ 1239.84 keV·pm)`,
    ),
    answer: round2(U),
    unit: 'kV',
    solution: both((l) => (l === 'de' ? `U = h·c/(e·λ_min) = 1239,84 keV·pm / ${fx(lm, 1, l)} pm ≈ ${fx(U, 2, l)} keV, also ${fx(U, 2, l)} kV.` : `U = h·c/(e·λ_min) = 1239.84 keV·pm / ${fx(lm, 1, l)} pm ≈ ${fx(U, 2, l)} keV, so ${fx(U, 2, l)} kV.`)),
    photos: [photo('geraet', 'Röntgengerät', 'X-ray machine'), photo('zaehlgeraet', 'Zählen', 'counting'), photo('lif', 'Kristall', 'crystal')],
  };
}

function comptonTask(rand: Rand, round: number): Body {
  const l0 = pick([10, 15, 20, 25, 30, 50] as const, rand);
  const phi = [60, 90, 120, 180][(round + Math.floor(rand() * 2)) % 4]!;
  const l2 = comptonLambda(l0, phi);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Röntgenphoton mit λ = ${l0} pm wird an einem freien Elektron um φ = ${phi}° gestreut. Wie groß ist λ' in pm? (λ_C = ${fx(LAMBDA_C, 2, l)} pm)`
        : `An X-ray photon with λ = ${l0} pm is scattered by a free electron through φ = ${phi}°. What is λ' in pm? (λ_C = ${fx(LAMBDA_C, 2, l)} pm)`,
    ),
    answer: round2(l2),
    unit: 'pm',
    solution: both((l) => (l === 'de' ? `λ' = λ + λ_C·(1 − cos φ) = ${l0} + ${fx(comptonShift(phi), 2, l)} ≈ ${fx(l2, 2, l)} pm.` : `λ' = λ + λ_C·(1 − cos φ) = ${l0} + ${fx(comptonShift(phi), 2, l)} ≈ ${fx(l2, 2, l)} pm.`)),
    photos: [photo('graphit', 'Graphit', 'graphite'), photo('zaehlrohr', 'Zählrohr', 'counter'), photo('lupe', 'genau hinsehen', 'look closely')],
  };
}

function heatTask(rand: Rand, round: number): Body {
  const U = pick([50, 60, 80, 100, 120] as const, rand);
  const I = [5, 10, 20][(round + Math.floor(rand() * 2)) % 3]!;
  const eta = Number((efficiency(U, 74) * 100).toFixed(2));
  const P = U * I;
  const heat = P * (1 - eta / 100);
  return {
    question: both((l) =>
      l === 'de'
        ? `Eine Röhre mit Wolframanode läuft mit U = ${U} kV und I = ${I} mA. Ihr Wirkungsgrad ist ${fx(eta, 2, l)} %. Welche Leistung wird in der Anode zu Wärme (in W)?`
        : `A tube with a tungsten anode runs at U = ${U} kV and I = ${I} mA. Its efficiency is ${fx(eta, 2, l)} %. What power turns into heat in the anode (in W)?`,
    ),
    answer: round2(heat),
    unit: 'W',
    solution: both((l) =>
      l === 'de'
        ? `P = U·I = ${U} kV · ${I} mA = ${P} W. Wärme = P·(1 − η) = ${P} W · (1 − ${fx(eta / 100, 4, l)}) ≈ ${fx(heat, 2, l)} W.`
        : `P = U·I = ${U} kV · ${I} mA = ${P} W. Heat = P·(1 − η) = ${P} W · (1 − ${fx(eta / 100, 4, l)}) ≈ ${fx(heat, 2, l)} W.`,
    ),
    photos: [photo('wolfram', 'Wolfram', 'tungsten'), photo('kupfer', 'Kupferkühlung', 'copper cooling'), photo('drehanode', 'Drehanode', 'rotating anode')],
  };
}

const BUILDERS: ((rand: Rand, round: number) => Body)[] = [energyTask, cutoffTask, rayTask, braggTask, halfTask, tubeTask, angleTask, moseleyTask, lawTask, voltageTask, comptonTask, heatTask];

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
    .replace(/(pm|keV|kV|cm|%|°|W)$/i, '')
    .replace(',', '.')
    .replace('−', '-');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return 'invalid';
  const tolerance = Math.max(0.005, Math.abs(task.answer) * 0.005);
  return Math.abs(Number(t) - task.answer) <= tolerance + 1e-9 ? 'ok' : 'wrong';
}
