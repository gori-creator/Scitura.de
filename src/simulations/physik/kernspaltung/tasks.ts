/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { seededRandom, joinThousands } from '../../../sim-core';
import { chain, CHANNELS, coalEquivalent, massDefect, measuredAt, U_MEV, uraniumHeat, WASTE } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;
export const MAX_TASK = 999;

export type Loc = { de: string; en: string };
export type TaskKind = 'neutrons' | 'protons' | 'k' | 'state' | 'moderator' | 'halflife' | 'mass' | 'binding' | 'chain' | 'energy' | 'rods' | 'fusion';

export interface NuclearTask {
  kind: TaskKind;
  level: 'basic' | 'advanced';
  text: Loc;
  /** bei Auswahlaufgaben die Nummer ab 1, sonst die gesuchte Zahl */
  answer: number;
  /** zulässige relative Abweichung (0 = genau) */
  tol: number;
  choices: Loc[] | null;
  /** Einheit der Zahl (leer bei reinen Zahlen) */
  unit: string;
  solution: Loc;
  /** Passende Fotos, die die Lösung nicht verraten. */
  photos: ImageKey[];
}

type Body = Omit<NuclearTask, 'kind' | 'level'>;
type Rand = () => number;
type L2 = 'de' | 'en';

const pick = <T>(xs: readonly T[], r: Rand): T => xs[Math.floor(r() * xs.length)]!;

/** Zahl mit Dezimalkomma (de) bzw. Punkt (en), Minus als „−“. */
export function numText(x: number, lang: L2, d = 2): string {
  const s = String(Math.round(x * 10 ** d) / 10 ** d).replace('-', '−');
  return lang === 'de' ? s.replace('.', ',') : s;
}

/** Zweisprachiger Text aus einer Funktion; `n` formatiert Zahlen in der jeweiligen Sprache. */
const both = (f: (l: L2, n: (x: number, d?: number) => string) => string): Loc => ({
  de: f('de', (x, d) => numText(x, 'de', d)),
  en: f('en', (x, d) => numText(x, 'en', d)),
});

/** Geschütztes Leerzeichen zwischen Zahl und Einheit. */
const NB = '\u00a0';

function shuffle<T>(xs: readonly T[], r: Rand): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

interface Concept {
  q: Loc;
  right: Loc;
  wrong: Loc[];
  why: Loc;
}
const t = (de: string, en: string): Loc => ({ de, en });

function conceptBody(c: Concept, r: Rand, photos: ImageKey[]): Body {
  const choices = shuffle([c.right, ...c.wrong], r);
  return { text: c.q, answer: choices.indexOf(c.right) + 1, tol: 0, choices, unit: '', solution: c.why, photos };
}

function numberBody(text: Loc, answer: number, unit: string, solution: Loc, photos: ImageKey[], tol = 0.01): Body {
  return { text, answer, tol, choices: null, unit, solution, photos };
}

/* ---------------- Grundniveau ---------------- */

function neutrons(r: Rand): Body {
  const c = pick(CHANNELS, r);
  return numberBody(
    both((l) =>
      l === 'de'
        ? `U-235 + n → ${c.a.sym}-${c.a.A} + ${c.b.sym}-${c.b.A} + ? n. Wie viele Neutronen werden frei?`
        : `U-235 + n → ${c.a.sym}-${c.a.A} + ${c.b.sym}-${c.b.A} + ? n. How many neutrons are released?`,
    ),
    c.n,
    '',
    both((l) =>
      l === 'de'
        ? `235 + 1 = 236 Nukleonen. 236 − ${c.a.A} − ${c.b.A} = ${c.n}. Die Zahl der Nukleonen bleibt erhalten.`
        : `235 + 1 = 236 nucleons. 236 − ${c.a.A} − ${c.b.A} = ${c.n}. The number of nucleons is conserved.`,
    ),
    ['uranerz', 'pellets', 'brennstab'],
    0,
  );
}

function protons(r: Rand): Body {
  const c = pick(CHANNELS, r);
  return numberBody(
    both((l) =>
      l === 'de'
        ? `Bei der Spaltung von Uran (92 Protonen) entsteht ${c.a.sym}-${c.a.A} mit ${c.a.Z} Protonen und ein zweiter Kern sowie ${c.n} Neutronen. Wie viele Protonen hat der zweite Kern?`
        : `Splitting uranium (92 protons) gives ${c.a.sym}-${c.a.A} with ${c.a.Z} protons, a second nucleus and ${c.n} neutrons. How many protons does the second nucleus have?`,
    ),
    c.b.Z,
    '',
    both((l) =>
      l === 'de'
        ? `Die Protonenzahl bleibt erhalten, Neutronen tragen keine Ladung: 92 − ${c.a.Z} = ${c.b.Z}.`
        : `The number of protons is conserved and neutrons carry no charge: 92 − ${c.a.Z} = ${c.b.Z}.`,
    ),
    ['uranerz', 'pellets', 'brennelement'],
    0,
  );
}

function kFactor(r: Rand): Body {
  const p = pick([0.3, 0.4, 0.44, 0.5, 0.6], r);
  const nu = 2.5;
  const k = nu * p;
  return numberBody(
    both((l, n) =>
      l === 'de'
        ? `Jede Spaltung setzt im Mittel 2,5 Neutronen frei. ${n(p * 100, 0)}${NB}% davon lösen eine neue Spaltung aus. Wie groß ist der Vermehrungsfaktor k?`
        : `Each fission releases 2.5 neutrons on average. ${n(p * 100, 0)}${NB}% of them cause a new fission. What is the multiplication factor k?`,
    ),
    k,
    '',
    both((_l, n) => `k = ${n(nu)} · ${n(p)} = ${n(k)}`),
    ['pellets', 'brennelement', 'reactor'],
    0.01,
  );
}

function state(r: Rand): Body {
  const k = pick([0.8, 0.95, 1, 1.25, 2], r);
  const choices = [
    t('Sie erlischt: unterkritisch.', 'It dies out: subcritical.'),
    t('Sie bleibt gleich: kritisch.', 'It stays constant: critical.'),
    t('Sie wächst an: überkritisch.', 'It grows: supercritical.'),
  ];
  return {
    text: both((l, n) => (l === 'de' ? `Ein Reaktor hat den Vermehrungsfaktor k = ${n(k)}. Wie verhält sich die Kettenreaktion?` : `A reactor has the multiplication factor k = ${n(k)}. How does the chain reaction behave?`)),
    answer: k < 1 ? 1 : k === 1 ? 2 : 3,
    tol: 0,
    choices,
    unit: '',
    solution: t('k < 1: je Generation weniger Neutronen. k = 1: gleich viele (Normalbetrieb). k > 1: immer mehr.', 'k < 1: fewer neutrons each generation. k = 1: the same number (normal operation). k > 1: more and more.'),
    photos: ['steuerstaebe', 'leitwarte', 'reactor'],
  };
}

const PARTS: Concept[] = [
  {
    q: t('Wozu dient der Moderator im Reaktor?', 'What is the moderator in a reactor for?'),
    right: t('Er bremst schnelle Neutronen ab.', 'It slows down fast neutrons.'),
    wrong: [t('Er schirmt die Gammastrahlung ab.', 'It shields gamma radiation.'), t('Er schluckt die überschüssigen Neutronen.', 'It absorbs surplus neutrons.'), t('Er erzeugt neue Neutronen.', 'It creates new neutrons.')],
    why: t('Uran-235 wird von langsamen Neutronen viel leichter gespalten. Der Moderator bremst sie ab, ohne sie zu verschlucken.', 'Uranium-235 is split much more easily by slow neutrons. The moderator slows them down without swallowing them.'),
  },
  {
    q: t('Was tun die Steuerstäbe, wenn sie weiter in den Kern geschoben werden?', 'What do the control rods do when pushed further into the core?'),
    right: t('Sie fangen mehr Neutronen ein, k sinkt.', 'They capture more neutrons, k falls.'),
    wrong: [t('Sie bremsen Neutronen, k steigt.', 'They slow neutrons, k rises.'), t('Sie kühlen den Brennstoff.', 'They cool the fuel.'), t('Sie liefern zusätzliche Neutronen.', 'They supply extra neutrons.')],
    why: t('Steuerstäbe enthalten Stoffe, die Neutronen stark absorbieren (zum Beispiel Bor oder Cadmium).', 'Control rods contain materials that absorb neutrons strongly (for example boron or cadmium).'),
  },
  {
    q: t('Welches Wasser verlässt beim Druckwasserreaktor den Kühlturm als Schwade?', 'Which water leaves the cooling tower of a pressurised water reactor as a plume?'),
    right: t('Wasser aus dem Kühlkreislauf, getrennt vom Reaktorwasser.', 'Water of the cooling circuit, separate from the reactor water.'),
    wrong: [t('Das Wasser, das durch den Reaktorkern fließt.', 'The water that flows through the core.'), t('Der Dampf, der die Turbine antreibt.', 'The steam that drives the turbine.'), t('Rauchgas aus verbrauchtem Uran.', 'Flue gas from used uranium.')],
    why: t('Es gibt drei getrennte Kreisläufe. Im Kühlturm verdunstet nur Kühlwasser, das weder den Kern noch die Turbine berührt hat.', 'There are three separate circuits. The cooling tower only evaporates cooling water that has touched neither the core nor the turbine.'),
  },
  {
    q: t('Warum muss ein Kernreaktor nach dem Abschalten weiter gekühlt werden?', 'Why must a reactor still be cooled after shutdown?'),
    right: t('Die radioaktiven Zerfälle im Brennstoff erzeugen noch Wärme.', 'Radioactive decays in the fuel still produce heat.'),
    wrong: [t('Die Kettenreaktion läuft unverändert weiter.', 'The chain reaction continues unchanged.'), t('Die Steuerstäbe heizen sich elektrisch auf.', 'The control rods heat up electrically.'), t('Die Turbine dreht sich noch und heizt den Kern.', 'The turbine still spins and heats the core.')],
    why: t('Die Spaltprodukte zerfallen weiter. Kurz nach dem Abschalten sind das rund 6\u00a0% der Leistung, nach einem Tag noch weniger als 1\u00a0%.', 'The fission products keep decaying. Shortly after shutdown this is about 6\u00a0% of the power, after a day still under 1\u00a0%.'),
  },
];

const moderator = (r: Rand, round: number): Body => conceptBody(PARTS[round % PARTS.length]!, r, ['reactor', 'brennelement', 'kuehlturm']);

function halflife(r: Rand): Body {
  const w = pick([WASTE[1]!, WASTE[2]!], r);
  const k = pick([2, 3, 4, 5], r);
  const T = Math.round(w.T);
  const left = 100 / 2 ** k;
  return numberBody(
    both((l) =>
      l === 'de' ? `${w.name.de} hat eine Halbwertszeit von etwa ${T}${NB}Jahren. Wie viel Prozent sind nach ${k * T}${NB}Jahren noch übrig?` : `${w.name.en} has a half-life of about ${T}${NB}years. What percentage is left after ${k * T}${NB}years?`,
    ),
    left,
    '%',
    both((l, n) => (l === 'de' ? `${k * T} : ${T} = ${k} Halbwertszeiten: 100${NB}% · (½)` : `${k * T} / ${T} = ${k} half-lives: 100${NB}% · (½)`) + `${'⁰¹²³⁴⁵⁶⁷⁸⁹'[k]} = ${n(left)}${NB}%`),
    ['cask', 'becken', 'stollen'],
    0.01,
  );
}

/* ---------------- Erhöhtes Niveau ---------------- */

function mass(r: Rand): Body {
  const id = pick(['dt', 'spaltung', 'sonne'] as const, r);
  const md = massDefect(id);
  const name = { dt: 'D + T → He-4 + n', spaltung: 'U-235 + n → Ba-141 + Kr-92 + 3 n', sonne: '4 p → He-4 + 2 e⁺' }[id];
  return numberBody(
    both((l, n) =>
      l === 'de'
        ? `Bei ${name} verschwinden ${n(md.dm, 4)}${NB}u Masse. Wie viel Energie in MeV wird frei? (1${NB}u entspricht 931,5${NB}MeV)`
        : `In ${name} a mass of ${n(md.dm, 4)}${NB}u disappears. How much energy in MeV is released? (1${NB}u corresponds to 931.5${NB}MeV)`,
    ),
    md.E,
    'MeV',
    both((_l, n) => `E = Δm · c² = ${n(md.dm, 4)} · ${n(U_MEV, 1)}${NB}MeV ≈ ${n(md.E, 1)}${NB}MeV`),
    id === 'sonne' ? ['sonne'] : id === 'dt' ? ['tokamak', 'stellarator'] : ['uranerz', 'pellets', 'brennelement'],
    0.02,
  );
}

function binding(r: Rand): Body {
  const [sym1, a1, sym2, a2] = pick(
    [
      ['Zr', 90, 'Ce', 140],
      ['Sn', 120, 'Sn', 120],
      ['Zr', 90, 'Nd', 144],
      ['Kr', 84, 'Nd', 144],
    ] as const,
    r,
  );
  const b0 = 7.6;
  const b1 = Math.round(measuredAt(a1)!.b * 10) / 10;
  const b2 = Math.round(measuredAt(a2)!.b * 10) / 10;
  const total = a1 + a2;
  const E = a1 * b1 + a2 * b2 - total * b0;
  return numberBody(
    both((l, n) =>
      l === 'de'
        ? `Ein schwerer Kern mit ${total} Nukleonen (${n(b0, 1)}${NB}MeV je Nukleon) spaltet sich in ${sym1}-${a1} (${n(b1, 1)}${NB}MeV je Nukleon) und ${sym2}-${a2} (${n(b2, 1)}${NB}MeV je Nukleon). Wie viel Energie in MeV wird frei?`
        : `A heavy nucleus with ${total} nucleons (${n(b0, 1)}${NB}MeV per nucleon) splits into ${sym1}-${a1} (${n(b1, 1)}${NB}MeV per nucleon) and ${sym2}-${a2} (${n(b2, 1)}${NB}MeV per nucleon). How much energy in MeV is released?`,
    ),
    E,
    'MeV',
    both((_l, n) => `E = ${a1} · ${n(b1, 1)} + ${a2} · ${n(b2, 1)} − ${total} · ${n(b0, 1)} = ${n(E, 0)}${NB}MeV`),
    ['reactor', 'uranerz', 'pellets'],
    0.03,
  );
}

function chainTask(r: Rand): Body {
  const k = pick([2, 3], r);
  const g = k === 2 ? pick([6, 8, 10, 12], r) : pick([4, 5, 6], r);
  const N = chain(1, k, g);
  return numberBody(
    both((l) =>
      l === 'de'
        ? `Eine Kettenreaktion startet mit einem Neutron (Generation 0), jede Generation hat ${k}-mal so viele wie die davor. Wie viele Neutronen sind es in Generation ${g}?`
        : `A chain reaction starts with one neutron (generation 0), each generation has ${k} times as many as the one before. How many neutrons are there in generation ${g}?`,
    ),
    N,
    '',
    both((l) => (l === 'de' ? `N = 1 · ${k} hoch ${g} = ${N}. Bei k > 1 wächst die Zahl exponentiell.` : `N = 1 · ${k} to the power ${g} = ${N}. For k > 1 the number grows exponentially.`)),
    ['pellets', 'brennelement', 'leitwarte'],
    0,
  );
}

function energy(r: Rand): Body {
  const g = pick([1, 2, 5, 10], r);
  const J = uraniumHeat(g);
  const tonnes = coalEquivalent(J) / 1000;
  return numberBody(
    both((l, n) =>
      l === 'de'
        ? `${g}${NB}g Uran-235 werden vollständig gespalten: ${n(J / 1e12, 3)} · 10¹²${NB}J. Wie viele Tonnen Steinkohle (29${NB}MJ/kg) liefern dieselbe Wärme?`
        : `${g}${NB}g of uranium-235 are completely split: ${n(J / 1e12, 3)} · 10¹²${NB}J. How many tonnes of hard coal (29${NB}MJ/kg) give the same heat?`,
    ),
    tonnes,
    't',
    both((_l, n) => `m = ${n(J / 1e12, 3)} · 10¹²${NB}J : (29 · 10⁶${NB}J/kg) ≈ ${n(coalEquivalent(J), 0)}${NB}kg = ${n(tonnes, 2)}${NB}t`),
    ['pellets', 'wagon', 'kohlekraftwerk'],
    0.02,
  );
}

function rods(r: Rand): Body {
  const leak = pick([20, 25, 30, 40], r);
  const reach = 2.5 * (1 - leak / 100);
  const x = (1 - 1 / reach) * 100;
  return numberBody(
    both((l, n) =>
      l === 'de'
        ? `Jede Spaltung setzt im Mittel 2,5 Neutronen frei, ${leak}${NB}% entweichen. Wie viel Prozent der übrigen müssen die Steuerstäbe absorbieren, damit k = 1 ist (auf 1${NB}% gerundet)?`
        : `Each fission releases 2.5 neutrons on average, ${leak}${NB}% escape. What percentage of the rest must the control rods absorb for k = 1 (rounded to 1${NB}%)?`,
    ),
    Math.round(x),
    '%',
    both((l, n) =>
      l === 'de'
        ? `k = 2,5 · ${n(1 - leak / 100)} · (1 − x) = 1, also 1 − x = 1 : ${n(reach, 3)} ≈ ${n(1 / reach, 3)} und x ≈ ${n(x, 0)}${NB}%.`
        : `k = 2.5 · ${n(1 - leak / 100)} · (1 − x) = 1, so 1 − x = 1 / ${n(reach, 3)} ≈ ${n(1 / reach, 3)} and x ≈ ${n(x, 0)}${NB}%.`,
    ),
    ['steuerstaebe', 'brennelement', 'leitwarte'],
    0.03,
  );
}

const FUSION: Concept[] = [
  {
    q: t('Warum braucht die Fusion von Wasserstoffkernen extrem hohe Temperaturen?', 'Why does fusing hydrogen nuclei need extremely high temperatures?'),
    right: t('Die positiven Kerne stoßen sich ab und müssen sich sehr nah kommen.', 'The positive nuclei repel each other and must get very close.'),
    wrong: [t('Damit die Elektronen die Kerne anziehen.', 'So that electrons attract the nuclei.'), t('Weil Wasserstoff sonst nicht brennt.', 'Because otherwise hydrogen does not burn.'), t('Um die Kerne vorher zu spalten.', 'To split the nuclei beforehand.')],
    why: t('Nur sehr schnelle Kerne überwinden die elektrische Abstoßung so weit, dass die starke Kernkraft sie zusammenzieht.', 'Only very fast nuclei overcome the electric repulsion far enough for the strong force to pull them together.'),
  },
  {
    q: t('Warum lässt sich aus Eisen-56 weder durch Spaltung noch durch Fusion Energie gewinnen?', 'Why can no energy be gained from iron-56 by fission or fusion?'),
    right: t('Es liegt nahe am Maximum der Bindungsenergie je Nukleon.', 'It is close to the maximum of the binding energy per nucleon.'),
    wrong: [t('Eisen ist nicht radioaktiv.', 'Iron is not radioactive.'), t('Eisen hat keine Neutronen.', 'Iron has no neutrons.'), t('Eisen ist zu schwer, um Neutronen aufzunehmen.', 'Iron is too heavy to take up neutrons.')],
    why: t('Spaltung oder Fusion führen von dort nur zu lockerer gebundenen Kernen. Man müsste Energie hineinstecken.', 'From there fission or fusion lead only to less tightly bound nuclei. Energy would have to be put in.'),
  },
  {
    q: t('Wie hält man in einem Tokamak das heiße Plasma von den Wänden fern?', 'How is the hot plasma kept away from the walls in a tokamak?'),
    right: t('Mit starken Magnetfeldern.', 'With strong magnetic fields.'),
    wrong: [t('Mit dicken Wänden aus Blei.', 'With thick lead walls.'), t('Mit einem Wasserbecken im Inneren.', 'With a water pool inside.'), t('Durch die Schwerkraft wie in der Sonne.', 'By gravity as in the Sun.')],
    why: t('Plasma besteht aus geladenen Teilchen. Sie laufen auf Bahnen um die Magnetfeldlinien im ringförmigen Gefäß.', 'Plasma consists of charged particles. They spiral around the field lines in the ring-shaped vessel.'),
  },
  {
    q: t('Wie verhält sich die Masse der Produkte bei einer Reaktion, die Energie abgibt?', 'How does the mass of the products compare in a reaction that releases energy?'),
    right: t('Sie ist etwas kleiner als die Masse vorher.', 'It is slightly smaller than the mass before.'),
    wrong: [t('Sie ist genau gleich groß.', 'It is exactly the same.'), t('Sie ist etwas größer.', 'It is slightly larger.'), t('Sie ist null, alles wird zu Energie.', 'It is zero, everything turns into energy.')],
    why: t('Die Differenz Δm entspricht der abgegebenen Energie E = Δm · c². Bei der Spaltung sind das nur etwa 0,08\u00a0% der Masse.', 'The difference Δm corresponds to the released energy E = Δm · c². In fission this is only about 0.08\u00a0% of the mass.'),
  },
];

const fusion = (r: Rand, round: number): Body => conceptBody(FUSION[round % FUSION.length]!, r, ['sonne', 'tokamak', 'stellarator']);

const KINDS: readonly { kind: TaskKind; build: (r: Rand, round: number) => Body }[] = [
  { kind: 'neutrons', build: neutrons },
  { kind: 'protons', build: protons },
  { kind: 'k', build: kFactor },
  { kind: 'state', build: state },
  { kind: 'moderator', build: moderator },
  { kind: 'halflife', build: halflife },
  { kind: 'mass', build: mass },
  { kind: 'binding', build: binding },
  { kind: 'chain', build: chainTask },
  { kind: 'energy', build: energy },
  { kind: 'rods', build: rods },
  { kind: 'fusion', build: fusion },
];

/** Übungsaufgabe Nummer n (gleiche Nummer → gleiche Aufgabe). */
export function makeTask(n: number): NuclearTask {
  const nr = Number.isFinite(n) ? Math.max(1, Math.min(MAX_TASK, Math.floor(n))) : 1;
  const i = (nr - 1) % TASK_COUNT;
  const round = Math.floor((nr - 1) / TASK_COUNT);
  const rand = seededRandom(nr * 7919 + 37);
  rand();
  const { kind, build } = KINDS[i]!;
  return { kind, level: i < 6 ? 'basic' : 'advanced', ...build(rand, round) };
}

/** Antwort prüfen: null bei unlesbarer Eingabe. */
export function checkTask(task: NuclearTask, input: string): boolean | null {
  input = joinThousands(input, task.answer);
  const s = input
    .trim()
    .replace(/\s/g, '')
    .replace(/(MeV|%|t|u)$/i, '')
    .replace(',', '.');
  if (!/^\d+(\.\d+)?$|^\.\d+$/.test(s)) return null;
  const x = Number(s);
  if (task.tol === 0) return x === task.answer;
  return Math.abs(x - task.answer) <= task.tol * Math.abs(task.answer) + 1e-9;
}
