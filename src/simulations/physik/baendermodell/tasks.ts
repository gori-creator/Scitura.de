/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom, joinThousands } from '../../../sim-core';
import { sup } from './common';
import { ALPHA_CU, cutoffNm, fermi, K_B, MATERIALS, photonEnergy, sciParts, sigDecimals, SUPERS, toSig, type MaterialId, type SuperId } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export interface Txt {
  de: string;
  en: string;
}

export type Figure =
  | { type: 'atoms'; N: number }
  | { type: 'bands'; kind: 'half' | 'overlap' | 'gap'; gap: number }
  | { type: 'step'; T: number }
  | { type: 'photon'; gap: number; nm: number }
  | { type: 'field' }
  | { type: 'heat'; to: number }
  | { type: 'emit'; gap: number }
  | { type: 'wire'; T: number };

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antwortmöglichkeiten; ohne sie wird eine Zahl erwartet. */
  options?: Txt[];
  /** Nummer der richtigen Antwort (ab 0) bzw. die Zahl. */
  answer: number;
  /** Zulässige Abweichung bei Zahlen. */
  tol: number;
  unit: string;
  solution: Txt;
  photos: ImageKey[];
  figure?: Figure;
}

type Body = Omit<Task, 'n' | 'kind' | 'level' | 'unit' | 'tol'> & { unit?: string; tol?: number };
type Rand = () => number;

const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;
const both = (f: (l: 'de' | 'en') => string): Txt => ({ de: f('de'), en: f('en') });
const nf = (x: number, l: 'de' | 'en', digits = 3): string => formatNumber(x, l, { decimals: digits });
/** Zahl mit `n` gültigen Ziffern. */
const sig = (x: number, l: 'de' | 'en', n = 3): string => formatNumber(toSig(x, n), l, { decimals: sigDecimals(x, n) });
/** Feste Nachkommastellen. */
const fx = (x: number, l: 'de' | 'en', d: number): string => {
  const s = x.toFixed(d).replace('-', '−');
  return l === 'de' ? s.replace('.', ',') : s;
};
const sci = (x: number, l: 'de' | 'en'): string => {
  const { m, e } = sciParts(x, 3);
  return e >= -2 && e <= 3 ? sig(x, l) : `${sig(m, l)} · 10${sup(e)}`;
};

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

/** Zahlenantwort: drei gültige Ziffern, 1,5 % Spielraum. */
const numeric = (value: number): { answer: number; tol: number } => ({ answer: toSig(value), tol: Math.abs(toSig(value)) * 0.015 });
const T = (de: string, en: string): Txt => ({ de, en });

/* ---------------- Grundlagen ---------------- */

function levelTask(rand: Rand, round: number): Body {
  const N = pick([4, 5, 6, 8, 10, 12, 16, 20, 24, 30], rand);
  const spin = round % 2 === 1;
  return {
    question: spin
      ? both((l) =>
          l === 'de'
            ? `${N} gleiche Atome bilden eine Kette. Ein Niveau der Atome spaltet zu einem Band auf. Wie viele Elektronen passen (mit Spin) höchstens in dieses Band?`
            : `${N} identical atoms form a chain. One atomic level splits into a band. How many electrons (counting spin) fit into this band at most?`,
        )
      : both((l) =>
          l === 'de'
            ? `${N} gleiche Atome bilden eine Kette. Ein Niveau der Atome spaltet auf. Aus wie vielen Niveaus besteht das entstehende Band?`
            : `${N} identical atoms form a chain. One atomic level splits. How many levels make up the resulting band?`,
        ),
    answer: spin ? 2 * N : N,
    tol: 0,
    solution: spin
      ? both((l) => (l === 'de' ? `${N} Niveaus, jedes mit zwei Elektronen entgegengesetzten Spins: 2 · ${N} = ${2 * N}.` : `${N} levels, each with two electrons of opposite spin: 2 · ${N} = ${2 * N}.`))
      : both((l) => (l === 'de' ? `Aus jedem Atomniveau werden bei N Atomen N Niveaus, hier also ${N}.` : `With N atoms each atomic level becomes N levels, here ${N}.`)),
    photos: ['wafer', 'chip', 'spule'],
    figure: { type: 'atoms', N },
  };
}

const KINDS = {
  half: T('Metall: ein Band nur halb gefüllt', 'Metal: a band only half filled'),
  overlap: T('Metall: gefülltes und leeres Band überlappen', 'Metal: a filled and an empty band overlap'),
  semi: T('Halbleiter: kleine Lücke über vollem Band', 'Semiconductor: small gap above a full band'),
  iso: T('Isolator: große Lücke über vollem Band', 'Insulator: large gap above a full band'),
};

function classTask(rand: Rand, round: number): Body {
  const order = ['half', 'overlap', 'semi', 'iso'] as const;
  const which = order[(round + Math.floor(rand() * 4)) % 4]!;
  const gap = which === 'semi' ? pick([0.66, 1.12, 1.42], rand) : which === 'iso' ? pick([5.47, 9], rand) : 0;
  const answer = KINDS[which];
  const rest = order.filter((k) => k !== which).map((k) => KINDS[k]);
  return {
    question: T('Welcher Stoffart gehört dieses Bänderschema (0 K)?', 'Which kind of material does this band diagram (0 K) show?'),
    ...choice(answer, rest, rand),
    solution: both((l) => {
      if (which === 'half') return l === 'de' ? 'Das Band ist nur zur Hälfte gefüllt: Direkt über den besetzten Plätzen liegen freie.' : 'The band is only half full: free places lie directly above the occupied ones.';
      if (which === 'overlap') return l === 'de' ? 'Die Bänder überlappen: Elektronen finden freie Plätze im oberen Band.' : 'The bands overlap: electrons find free places in the upper band.';
      const g = fx(gap, l, 2);
      return l === 'de'
        ? `Volles Valenzband, leeres Leitungsband, E_g = ${g} eV. Die Grenze von 4 eV zwischen Halbleiter und Isolator ist eine Vereinbarung.`
        : `Full valence band, empty conduction band, E_g = ${g} eV. The 4 eV boundary between semiconductor and insulator is a convention.`;
    }),
    photos: ['kupfer', 'wafer', 'diamant'],
    figure: { type: 'bands', kind: which === 'half' || which === 'overlap' ? which : 'gap', gap },
  };
}

const CONCEPTS: readonly { q: Txt; right: Txt; wrong: Txt[]; why: Txt; photos: ImageKey[] }[] = [
  {
    q: T('Magnesium hat zwei Elektronen im äußersten Niveau. Ein daraus gebildetes Band wäre voll. Warum leitet Magnesium trotzdem?', 'Magnesium has two electrons in its outermost level. A band formed from it would be full. Why does magnesium conduct anyway?'),
    right: T('Das volle Band überlappt mit dem nächsten, leeren Band', 'The full band overlaps with the next, empty band'),
    wrong: [
      T('Magnesium-Atome geben ihre Elektronen an die Luft ab', 'Magnesium atoms give their electrons to the air'),
      T('Volle Bänder leiten am besten', 'Full bands conduct best'),
      T('Die Bandlücke ist sehr groß', 'The band gap is very large'),
    ],
    why: T('Durch die Überlappung liegen direkt über den obersten besetzten Zuständen freie Zustände. Das ist eine Eigenschaft des Festkörpers, nicht des einzelnen Atoms.', 'Because of the overlap there are free states directly above the highest occupied ones. This is a property of the solid, not of a single atom.'),
    photos: ['magnesium', 'spule', 'kupfer'],
  },
  {
    q: T('Diamant ist ein Isolator. Was stimmt?', 'Diamond is an insulator. What is true?'),
    right: T('Das Valenzband ist voll, die Lücke zum Leitungsband ist sehr groß', 'The valence band is full, the gap to the conduction band is very large'),
    wrong: [
      T('Diamant enthält keine Elektronen', 'Diamond contains no electrons'),
      T('Seine Elektronen sind alle im Leitungsband', 'All its electrons are in the conduction band'),
      T('Die Bänder überlappen sich stark', 'The bands overlap strongly'),
    ],
    why: T('Auch Diamant hat viele Elektronen. Ein volles Band trägt aber keinen Strom, und kaum eines schafft bei Raumtemperatur die Lücke von 5,47 eV.', 'Diamond has many electrons too. A full band carries no current, and hardly any electron overcomes the 5.47 eV gap at room temperature.'),
    photos: ['diamant', 'quarz', 'wafer'],
  },
  {
    q: T('Warum leitet ein Metalldraht schlechter, wenn man ihn erwärmt?', 'Why does a metal wire conduct worse when heated?'),
    right: T('Die Atomrümpfe schwingen stärker und streuen die Elektronen öfter', 'The ion cores vibrate more and scatter the electrons more often'),
    wrong: [
      T('Er verliert beim Erwärmen Elektronen', 'It loses electrons when heated'),
      T('Aus dem Metall wird ein Isolator', 'The metal turns into an insulator'),
      T('Die Elektronen werden schwerer', 'The electrons get heavier'),
    ],
    why: T('Die Zahl der Leitungselektronen bleibt praktisch gleich. Die Stöße mit den Gitterschwingungen werden häufiger.', 'The number of conduction electrons stays practically the same. Collisions with lattice vibrations become more frequent.'),
    photos: ['mast', 'toaster', 'gluehlampe'],
  },
];

function conceptTask(rand: Rand, round: number): Body {
  const c = CONCEPTS[(round + Math.floor(rand() * 2)) % CONCEPTS.length]!;
  return { question: c.q, ...choice(c.right, c.wrong, rand), solution: c.why, photos: c.photos };
}

const GAPS: readonly MaterialId[] = ['ge', 'si', 'gaas', 'sic', 'diamant'];

function cutoffTask(rand: Rand, round: number): Body {
  const id = GAPS[(round + Math.floor(rand() * 2)) % GAPS.length]!;
  const m = MATERIALS[id];
  const value = cutoffNm(m.gap);
  return {
    question: both((l) =>
      l === 'de'
        ? `${m.name.de} hat eine Bandlücke von ${fx(m.gap, l, 2)} eV. Ab welcher Wellenlänge (in nm) kann Licht diesen reinen Kristall durchdringen? (h·c = 1240 eV·nm)`
        : `${m.name.en[0]!.toUpperCase() + m.name.en.slice(1)} has a band gap of ${fx(m.gap, l, 2)} eV. From which wavelength (in nm) on can light pass through the pure crystal? (h·c = 1240 eV·nm)`,
    ),
    ...numeric(value),
    unit: 'nm',
    solution: both((l) => `λ_g = h·c / E_g = 1240 eV·nm / ${fx(m.gap, l, 2)} eV ≈ ${sig(value, l)} nm.`),
    photos: id === 'sic' ? ['siliciumcarbid', 'chip', 'prisma'] : id === 'diamant' ? ['diamant', 'quarz', 'prisma'] : ['wafer', 'prisma', 'solarzelle'],
    figure: { type: 'photon', gap: m.gap, nm: 0 },
  };
}

function absorbTask(rand: Rand, round: number): Body {
  const m = MATERIALS[pick(GAPS, rand)];
  const lg = cutoffNm(m.gap);
  const eat = (round + Math.floor(rand() * 2)) % 2 === 0;
  const nm = Math.round((eat ? lg * pick([0.55, 0.7, 0.85], rand) : lg * pick([1.2, 1.4, 1.7], rand)) / 10) * 10;
  const e = photonEnergy(nm);
  const gapText = (l: 'de' | 'en') => fx(m.gap, l, 2);
  const opts = {
    eatOk: T('Es wird geschluckt, weil die Photonenenergie größer als die Bandlücke ist', 'It is absorbed because the photon energy is larger than the band gap'),
    passOk: T('Es geht hindurch, weil die Photonenenergie kleiner als die Bandlücke ist', 'It passes through because the photon energy is smaller than the band gap'),
    eatBad: T('Es wird geschluckt, weil die Photonenenergie kleiner als die Bandlücke ist', 'It is absorbed because the photon energy is smaller than the band gap'),
    passBad: T('Es geht hindurch, weil die Photonenenergie größer als die Bandlücke ist', 'It passes through because the photon energy is larger than the band gap'),
  };
  const right = eat ? opts.eatOk : opts.passOk;
  const wrong = eat ? [opts.passOk, opts.eatBad, opts.passBad] : [opts.eatOk, opts.eatBad, opts.passBad];
  return {
    question: both((l) =>
      l === 'de'
        ? `Licht mit λ = ${nm} nm trifft auf ${m.name.de} (E_g = ${gapText(l)} eV). Was passiert? (h·c = 1240 eV·nm)`
        : `Light with λ = ${nm} nm hits ${m.name.en} (E_g = ${gapText(l)} eV). What happens? (h·c = 1240 eV·nm)`,
    ),
    ...choice(right, wrong, rand),
    solution: both((l) =>
      l === 'de'
        ? `E = h·c/λ ≈ ${fx(e, l, 2)} eV ist ${eat ? 'größer' : 'kleiner'} als E_g = ${gapText(l)} eV.`
        : `E = h·c/λ ≈ ${fx(e, l, 2)} eV is ${eat ? 'larger' : 'smaller'} than E_g = ${gapText(l)} eV.`,
    ),
    photos: ['prisma', m.id === 'diamant' ? 'diamant' : m.id === 'sic' ? 'siliciumcarbid' : 'wafer', 'sonnencreme'],
    figure: { type: 'photon', gap: m.gap, nm },
  };
}

const BEHAVIOUR: readonly { q: Txt; right: Txt; why: Txt; photos: ImageKey[] }[] = [
  {
    q: T('Ein Kupferkabel wird warm. Wie ändert sich sein Widerstand?', 'A copper cable gets warm. How does its resistance change?'),
    right: T('Er steigt', 'It rises'),
    why: T('Metall: gleich viele Elektronen, aber mehr Stöße mit dem schwingenden Gitter.', 'Metal: same number of electrons, but more collisions with the vibrating lattice.'),
    photos: ['spule', 'mast', 'toaster'],
  },
  {
    q: T('Ein Stück reines Silizium wird von 300 K auf 350 K erwärmt. Wie ändert sich sein Widerstand?', 'A piece of pure silicon is heated from 300 K to 350 K. How does its resistance change?'),
    right: T('Er sinkt', 'It falls'),
    why: T('Halbleiter: Es entstehen viele zusätzliche Elektron-Loch-Paare. Das überwiegt die häufigeren Stöße bei Weitem.', 'Semiconductor: many extra electron-hole pairs appear. That by far outweighs the more frequent collisions.'),
    photos: ['wafer', 'chip', 'heizplatte'],
  },
  {
    q: T('Ein NTC-Fühler steckt in einer Tasse heißen Tee. Wie ändert sich sein Widerstand gegenüber dem in kaltem Wasser?', 'An NTC sensor is in a cup of hot tea. How does its resistance differ from that in cold water?'),
    right: T('Er ist kleiner', 'It is smaller'),
    why: T('NTC heißt „negativer Temperaturbeiwert“: Warm hat er weniger Widerstand.', 'NTC means “negative temperature coefficient”: when warm it has less resistance.'),
    photos: ['fieberthermometer', 'heizplatte', 'thermometer'],
  },
  {
    q: T('Ein Blei-Draht wird von 20 K auf 5 K abgekühlt (Sprungtemperatur 7,2 K). Was geschieht mit dem Widerstand?', 'A lead wire is cooled from 20 K to 5 K (critical temperature 7.2 K). What happens to its resistance?'),
    right: T('Er wird null', 'It becomes zero'),
    why: T('Unterhalb der Sprungtemperatur ist Blei supraleitend, der Gleichstromwiderstand ist null.', 'Below the critical temperature lead is superconducting; its direct-current resistance is zero.'),
    photos: ['stickstoff', 'supraleiterkabel', 'beschleuniger'],
  },
];
const ANSWERS = [T('Er steigt', 'It rises'), T('Er sinkt', 'It falls'), T('Er ist kleiner', 'It is smaller'), T('Er wird null', 'It becomes zero'), T('Er bleibt gleich', 'It stays the same'), T('Er ist größer', 'It is larger')];

function behaviourTask(rand: Rand, round: number): Body {
  const b = BEHAVIOUR[(round + Math.floor(rand() * 2)) % BEHAVIOUR.length]!;
  // „sinkt“ und „ist kleiner“ bedeuten dasselbe und dürfen nicht gemeinsam erscheinen
  const same = (a: Txt) => (a.de === 'Er sinkt' || a.de === 'Er ist kleiner' ? 'down' : a.de === 'Er steigt' || a.de === 'Er ist größer' ? 'up' : a.de);
  const rest = shuffle(ANSWERS, rand).filter((a, i, all) => same(a) !== same(b.right) && all.findIndex((x) => same(x) === same(a)) === i);
  return { question: b.q, ...choice(b.right, rest, rand), solution: b.why, photos: b.photos };
}

/* ---------------- Vertiefung ---------------- */

function fermiTask(rand: Rand): Body {
  const temp = pick([300, 400, 600, 800], rand);
  const dE = pick([-0.1, -0.05, 0.05, 0.1, 0.15], rand);
  const kT = K_B * temp;
  const f = fermi(dE, temp);
  const value = Math.round(f * 1000) / 1000;
  return {
    question: both((l) =>
      l === 'de'
        ? `Bei T = ${temp} K ist kT = ${fx(kT, l, 4)} eV. Wie wahrscheinlich ist ein Zustand mit E − E_F = ${fx(dE, l, 2)} eV besetzt? (Zahl zwischen 0 und 1, drei Stellen)`
        : `At T = ${temp} K, kT = ${fx(kT, l, 4)} eV. How likely is a state with E − E_F = ${fx(dE, l, 2)} eV to be occupied? (number between 0 and 1, three decimals)`,
    ),
    answer: value,
    tol: 0.005,
    solution: both((l) => `f = 1 / (exp(x) + 1), x = (E − E_F)/(kT) = ${fx(dE / kT, l, 2)}, f ≈ ${fx(value, l, 3)}.`),
    photos: ['thermometer', 'heizplatte', 'wafer'],
    figure: { type: 'step', T: temp },
  };
}

function densityTask(rand: Rand, round: number): Body {
  const id: MaterialId = (round + Math.floor(rand() * 2)) % 2 === 0 ? 'si' : 'ge';
  const m = MATERIALS[id];
  const t2 = pick([320, 340, 360, 400], rand);
  const value = Math.pow(t2 / 300, 1.5) * Math.exp((m.gap / (2 * K_B)) * (1 / 300 - 1 / t2));
  return {
    question: both((l) =>
      l === 'de'
        ? `${m.name.de} (E_g = ${fx(m.gap, l, 2)} eV, als temperaturunabhängig angenommen) wird von 300 K auf ${t2} K erwärmt. Auf das Wievielfache wächst die Elektronendichte der Eigenleitung? Die Zustandsdichte wächst zusätzlich wie T hoch 1,5. (k = 8,617·10⁻⁵ eV/K)`
        : `${m.name.en[0]!.toUpperCase() + m.name.en.slice(1)} (E_g = ${fx(m.gap, l, 2)} eV, taken as independent of temperature) is heated from 300 K to ${t2} K. By which factor does the intrinsic electron density grow? The density of states also grows like T to the power 1.5. (k = 8.617·10⁻⁵ eV/K)`,
    ),
    ...numeric(value),
    unit: '',
    solution: both((l) => `n ∼ T¹·⁵ · exp(−E_g/(2kT)). ${l === 'de' ? 'Verhältnis' : 'Ratio'}: (${t2}/300)¹·⁵ · exp(E_g/(2k) · (1/300 − 1/${t2})) ≈ ${sig(value, l)}.`),
    photos: id === 'si' ? ['wafer', 'thermometer', 'chip'] : ['germanium', 'thermometer', 'chip'],
    figure: { type: 'heat', to: t2 },
  };
}

function gapTask(rand: Rand): Body {
  const gap = pick([0.66, 1.12, 1.42], rand);
  const t2 = pick([330, 350, 400], rand);
  const ratio = toSig(Math.exp((gap / (2 * K_B)) * (1 / 300 - 1 / t2)));
  const value = (2 * K_B * Math.log(ratio)) / (1 / 300 - 1 / t2);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein reiner Halbleiter hat bei 300 K einen ${sig(ratio, l)}-mal so großen Widerstand wie bei ${t2} K. Wie groß ist seine Bandlücke (in eV)? Im Modell heben sich die T-Potenzen auf. (k = 8,617·10⁻⁵ eV/K)`
        : `A pure semiconductor has ${sig(ratio, l)} times the resistance at 300 K that it has at ${t2} K. How large is its band gap (in eV)? In the model the powers of T cancel. (k = 8.617·10⁻⁵ eV/K)`,
    ),
    ...numeric(value),
    unit: 'eV',
    solution: both((l) => `R ∼ exp(E_g/(2kT)) ⇒ E_g = 2k · ln(R₁/R₂) / (1/T₁ − 1/T₂) = ${fx(2 * K_B * 1e5, l, 3)}·10⁻⁵ · ln ${sig(ratio, l)} / (1/300 − 1/${t2}) eV ≈ ${sig(value, l)} eV.`),
    photos: ['messgeraet', 'heizplatte', 'wafer'],
    figure: { type: 'heat', to: t2 },
  };
}

const LED_GAPS: readonly [Txt, number][] = [
  [T('eine rote', 'a red'), 1.95],
  [T('eine gelbe', 'a yellow'), 2.1],
  [T('eine grüne', 'a green'), 2.34],
  [T('eine blaue', 'a blue'), 2.66],
  [T('eine Infrarot-', 'an infrared'), 1.42],
];

function photonTask(rand: Rand, round: number): Body {
  if (round % 2 === 0) {
    const [name, gap] = LED_GAPS[Math.floor(rand() * LED_GAPS.length)]!;
    const value = cutoffNm(gap);
    return {
      question: both((l) =>
        l === 'de'
          ? `Der Halbleiter ${name.de === 'eine Infrarot-' ? 'einer Infrarot-LED' : `${name.de.replace('eine ', 'einer ')}n LED`} hat eine Bandlücke von etwa ${fx(gap, l, 2)} eV. Welche Wellenlänge (in nm) hat das ausgesendete Licht ungefähr? (h·c = 1240 eV·nm)`
          : `The semiconductor of ${name.en} LED has a band gap of about ${fx(gap, l, 2)} eV. What is the approximate wavelength (in nm) of the emitted light? (h·c = 1240 eV·nm)`,
      ),
      ...numeric(value),
      unit: 'nm',
      solution: both((l) => `λ ≈ h·c / E_g = 1240 / ${fx(gap, l, 2)} nm ≈ ${sig(value, l)} nm.`),
      photos: ['ledfarben', 'fernbedienung', 'ledlampe'],
      figure: { type: 'emit', gap },
    };
  }
  const nm = pick([400, 500, 600, 700, 800, 900], rand);
  const value = photonEnergy(nm) - MATERIALS.si.gap;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Photon mit λ = ${nm} nm wird in Silizium (E_g = 1,12 eV) absorbiert. Wie viel Energie (in eV) wird als Wärme frei, wenn das Elektron zur Unterkante des Leitungsbandes fällt? (h·c = 1240 eV·nm)`
        : `A photon with λ = ${nm} nm is absorbed in silicon (E_g = 1.12 eV). How much energy (in eV) is released as heat when the electron falls to the bottom of the conduction band? (h·c = 1240 eV·nm)`,
    ),
    ...numeric(value),
    unit: 'eV',
    solution: both((l) => `E = 1240 / ${nm} eV = ${sig(photonEnergy(nm), l)} eV; E − E_g = ${sig(photonEnergy(nm), l)} eV − 1,12 eV ≈ ${sig(value, l)} eV.`.replace('1,12', l === 'de' ? '1,12' : '1.12')),
    photos: ['solarzelle', 'solarpanel', 'wafer'],
    figure: { type: 'photon', gap: 1.12, nm },
  };
}

const SC: readonly SuperId[] = ['hg', 'pb', 'nb', 'ybco'];

function superTask(rand: Rand, round: number): Body {
  if (round % 2 === 1)
    return {
      question: T('Ein Magnetfeld ist schon da, dann kühlt man ab. Was unterscheidet den Supraleiter von einem gedachten idealen Leiter ohne Widerstand?', 'A magnetic field is already present, then the sample is cooled. What distinguishes a superconductor from an imagined ideal conductor without resistance?'),
      ...choice(
        T('Der Supraleiter drängt das Feld hinaus, der ideale Leiter behält es', 'The superconductor expels the field, the ideal conductor keeps it'),
        [
          T('Nur der Supraleiter erwärmt sich im Feld', 'Only the superconductor warms up in the field'),
          T('Der ideale Leiter drängt das Feld hinaus, der Supraleiter behält es', 'The ideal conductor expels the field, the superconductor keeps it'),
          T('Es gibt gar keinen Unterschied', 'There is no difference at all'),
        ],
        rand,
      ),
      solution: T('Die Verdrängung des Feldes (Meißner-Ochsenfeld-Effekt) folgt nicht aus R = 0 allein.', 'The expulsion of the field (Meissner-Ochsenfeld effect) does not follow from R = 0 alone.'),
      photos: ['schwebeversuch', 'maglev', 'stabmagnet'],
      figure: { type: 'field' },
    };
  const s = SUPERS[pick(SC, rand)];
  const temp = s.id === 'ybco' ? pick([60, 77, 100, 150], rand) : pick([1, 3, 6, 8, 12, 20], rand);
  const sc = temp < s.tc;
  const right = sc ? T('Widerstand null und das Feld wird hinausgedrängt', 'Zero resistance and the field is expelled') : T('Normal leitend: mit Widerstand, das Feld geht hindurch', 'Normal conducting: with resistance, the field passes through');
  const wrong = [
    sc ? T('Normal leitend: mit Widerstand, das Feld geht hindurch', 'Normal conducting: with resistance, the field passes through') : T('Widerstand null und das Feld wird hinausgedrängt', 'Zero resistance and the field is expelled'),
    T('Widerstand null, aber das Feld geht ungehindert hindurch', 'Zero resistance, but the field passes through unhindered'),
    T('Sehr großer Widerstand, das Feld wird verstärkt', 'Very large resistance, the field is amplified'),
  ];
  return {
    question: both((l) =>
      l === 'de'
        ? `${s.name.de} hat die Sprungtemperatur T_c = ${nf(s.tc, l, 2)} K. Die Probe hat ${temp} K und liegt in einem schwachen Magnetfeld. Was gilt?`
        : `${s.name.en[0]!.toUpperCase() + s.name.en.slice(1)} has the critical temperature T_c = ${nf(s.tc, l, 2)} K. The sample is at ${temp} K in a weak magnetic field. What holds?`,
    ),
    ...choice(right, wrong, rand),
    solution: both((l) => (l === 'de' ? `${temp} K liegt ${sc ? 'unter' : 'über'} T_c = ${nf(s.tc, l, 2)} K.` : `${temp} K is ${sc ? 'below' : 'above'} T_c = ${nf(s.tc, l, 2)} K.`)),
    photos: ['beschleuniger', 'stickstoff', 'mrt'],
    figure: { type: 'field' },
  };
}

function wireTask(rand: Rand): Body {
  const r0 = pick([2, 5, 10, 20, 50], rand);
  const temp = pick([320, 350, 400, 450, 500], rand);
  const value = r0 * (1 + ALPHA_CU * (temp - 300));
  return {
    question: both((l) =>
      l === 'de'
        ? `Eine Kupferwicklung hat bei 300 K den Widerstand ${r0} Ω. Wie groß ist er bei ${temp} K (in Ω)? Der Temperaturbeiwert ist α = 0,0039 1/K.`
        : `A copper winding has a resistance of ${r0} Ω at 300 K. How large is it at ${temp} K (in Ω)? The temperature coefficient is α = 0.0039 1/K.`,
    ),
    ...numeric(value),
    unit: 'Ω',
    solution: both((l) => `R = R₃₀₀ · (1 + α·ΔT) = ${r0} Ω · (1 + ${l === 'de' ? '0,0039' : '0.0039'} · ${temp - 300}) ≈ ${sig(value, l)} Ω.`),
    photos: ['spule', 'toaster', 'netzgeraet'],
    figure: { type: 'wire', T: temp },
  };
}

const MAKERS: ((rand: Rand, round: number) => Body)[] = [levelTask, classTask, conceptTask, cutoffTask, absorbTask, behaviourTask, fermiTask, densityTask, gapTask, photonTask, superTask, wireTask];

export const taskNumber = (n: unknown): number => {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.max(1, Math.min(999, v)) : 1;
};

export function makeTask(input: unknown): Task {
  const n = taskNumber(input);
  const kind = (n - 1) % TASK_COUNT;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const rand = seededRandom(n * 7919);
  rand();
  const body = MAKERS[kind]!(rand, round);
  return { unit: '', tol: 0, ...body, n, kind, level: kind < 6 ? 'basic' : 'advanced' };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

/** Zahl mit Komma oder Punkt; alles andere ist ungültig. */
export function parseNumber(s: string): number | null {
  const t = s.trim().replace(',', '.').replace('−', '-');
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}

export function checkTask(task: Task, input: string): Verdict {
  input = joinThousands(input, task.answer);
  if (task.options) {
    const i = parseNumber(input);
    if (i === null || !Number.isInteger(i) || i < 1 || i > task.options.length) return 'invalid';
    return i - 1 === task.answer ? 'ok' : 'wrong';
  }
  const x = parseNumber(input);
  if (x === null) return 'invalid';
  return Math.abs(x - task.answer) <= task.tol + 1e-9 ? 'ok' : 'wrong';
}

