/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom, joinThousands } from '../../../sim-core';
import { distinguishability, HENE, indexFromFringes, intensity1, marked, rad, swapThickness, visibility } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export interface Txt {
  de: string;
  en: string;
}

export type Figure =
  | { type: 'setup'; bs2: boolean; rotator?: boolean; obstacle?: boolean; plate?: boolean; cells?: boolean; filter?: boolean }
  | { type: 'fringe'; v: number };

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
const tx = (de: string, en: string): Txt => ({ de, en });

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

interface Concept {
  q: Txt;
  right: Txt;
  wrong: Txt[];
  why: Txt;
  photos: ImageKey[];
  figure?: Figure;
}

function concept(list: readonly Concept[], rand: Rand, round: number): Body {
  const item = list[round % list.length]!;
  const options = shuffle([item.right, ...item.wrong], rand);
  return { question: item.q, options, answer: options.indexOf(item.right), solution: item.why, photos: item.photos, figure: item.figure };
}

/* ---------------- Grundniveau ---------------- */

function outputTask(rand: Rand): Body {
  const deg = pick([0, 45, 60, 90, 120, 135, 180, 270, 300], rand);
  const second = rand() < 0.4;
  const share = second ? 1 - intensity1(rad(deg)) : intensity1(rad(deg));
  const value = Math.round(share * 1000) / 10;
  const det = second ? 'D2' : 'D1';
  const f = second ? 'sin²(Δφ/2)' : 'cos²(Δφ/2)';
  return {
    question: both((l) =>
      l === 'de'
        ? `Die Phasenverschiebung zwischen den Wegen ist Δφ = ${deg}°. Wie viel Prozent des Lichts kommen am Detektor ${det} an?`
        : `The phase shift between the paths is Δφ = ${deg}°. What percentage of the light arrives at detector ${det}?`,
    ),
    answer: value,
    tol: 0.5,
    unit: '%',
    solution: both((l) => `${det}: ${f} = ${f.slice(0, 3)}²(${nf(deg / 2, l, 1)}°) ≈ ${nf(value, l, 1)} %.`),
    photos: ['detektor', 'laser', 'aufbau'],
    figure: { type: 'setup', bs2: true, plate: true },
  };
}

function phaseTask(rand: Rand): Body {
  const lam = pick([480, 600, 720], rand);
  const [num, den] = pick([[1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4]] as const, rand);
  const ds = (lam * num) / den;
  const value = (360 * num) / den;
  return {
    question: both((l) =>
      l === 'de'
        ? `Licht der Wellenlänge λ = ${lam} nm läuft im oberen Weg um Δs = ${nf(ds, l)} nm weiter als im unteren. Wie groß ist die Phasenverschiebung Δφ in Grad?`
        : `Light of wavelength λ = ${lam} nm travels Δs = ${nf(ds, l)} nm further in the upper path than in the lower one. What is the phase shift Δφ in degrees?`,
    ),
    answer: value,
    tol: 0.5,
    unit: '°',
    solution: both((l) => `Δφ = 360° · Δs/λ = 360° · ${nf(ds, l)}/${lam} = ${value}°.`),
    photos: ['plaettchen', 'uhr', 'seife'],
    figure: { type: 'setup', bs2: true, plate: true },
  };
}

const PHOTON_CONCEPTS: Concept[] = [
  {
    q: tx('Eine Quelle schickt einzelne Photonen nacheinander ins Interferometer. Was registrieren die Detektoren D1 und D2?', 'A source sends single photons one after another into the interferometer. What do detectors D1 and D2 register?'),
    right: tx('Jedes Photon löst genau an einem Detektor einen Klick aus', 'Each photon causes a click at exactly one detector'),
    wrong: [
      tx('Jeder Detektor bekommt ein halbes Photon', 'Each detector receives half a photon'),
      tx('Beide Detektoren klicken gleichzeitig mit halber Energie', 'Both detectors click at once with half the energy'),
      tx('Einzelne Photonen erreichen nie einen Detektor', 'Single photons never reach a detector'),
    ],
    why: tx('Photonen werden nur als Ganzes nachgewiesen; die Wahrscheinlichkeiten für D1 und D2 folgen aus der Phase.', 'Photons are only detected as a whole; the probabilities for D1 and D2 follow from the phase.'),
    photos: ['quelle', 'detektor', 'zaehler'],
    figure: { type: 'setup', bs2: true },
  },
  {
    q: tx('Gleiche Weglängen, die Photonen kommen einzeln und mit großem Abstand. Wie verteilen sie sich?', 'Equal path lengths, the photons arrive one at a time and far apart. How are they distributed?'),
    right: tx('Alle gehen nach D1, wie bei viel Licht', 'All go to D1, just as with bright light'),
    wrong: [
      tx('Halb und halb, weil ein Photon allein nicht interferiert', 'Half and half, since a lone photon cannot interfere'),
      tx('Alle gehen nach D2', 'All go to D2'),
      tx('Es ist nur bei Lichtpulsen vorhersagbar', 'It is predictable only for light pulses'),
    ],
    why: tx('Die Interferenz entsteht aus beiden Wegen eines einzigen Photons; Photonen brauchen einander nicht.', 'Interference arises from both paths of a single photon; photons do not need each other.'),
    photos: ['quelle', 'zaehler', 'wuerfel'],
    figure: { type: 'setup', bs2: true },
  },
  {
    q: tx('„Das Photon entscheidet sich schon am ersten Strahlteiler für einen Weg.“ Was spricht dagegen?', '“The photon already chooses one path at the first beam splitter.” What speaks against this?'),
    right: tx('Dann müsste es bei gleichen Wegen halb D1, halb D2 sein', 'Then equal paths would give half D1 and half D2'),
    wrong: [
      tx('Dann gäbe es zu wenige Photonen', 'Then there would be too few photons'),
      tx('Dann wäre die Lichtgeschwindigkeit größer', 'Then the speed of light would be larger'),
      tx('Nichts, die Aussage ist gesichert', 'Nothing, the statement is established'),
    ],
    why: tx('Gemessen wird bei gleichen Wegen nur D1. Das passt nicht zu einem vorab gewählten Weg. Was „wirklich“ unterwegs ist, ist eine Deutungsfrage.', 'For equal paths only D1 is measured. That does not fit a path chosen in advance. What “really” happens in between is a matter of interpretation.'),
    photos: ['labyrinth', 'muenze', 'teiler'],
    figure: { type: 'setup', bs2: true },
  },
];

function photonTask(rand: Rand, round: number): Body {
  return concept(PHOTON_CONCEPTS, rand, round);
}

function energyTask(rand: Rand): Body {
  const p0 = pick([2, 4, 5, 8], rand);
  const share = pick([0.1, 0.25, 0.4, 0.6, 0.75], rand);
  const p2 = Math.round(p0 * share * 100) / 100;
  const value = Math.round((p0 - p2) * 100) / 100;
  return {
    question: both((l) =>
      l === 'de'
        ? `In ein verlustfreies Interferometer fällt Laserlicht mit ${p0} mW. An D2 werden ${nf(p2, l, 2)} mW gemessen. Welche Leistung kommt an D1 an?`
        : `Laser light of ${p0} mW enters a lossless interferometer. ${nf(p2, l, 2)} mW are measured at D2. What power arrives at D1?`,
    ),
    answer: value,
    tol: 0.02,
    unit: 'mW',
    solution: both((l) => `I₁ = I₀ − I₂ = ${p0} mW − ${nf(p2, l, 2)} mW = ${nf(value, l, 2)} mW. ${l === 'de' ? 'Energie geht nicht verloren.' : 'No energy is lost.'}`),
    photos: ['laser', 'detektor', 'leuchte'],
  };
}

function countTask(rand: Rand): Body {
  const n = pick([200, 400, 800, 1200, 2000], rand);
  const deg = pick([0, 60, 90, 120, 180], rand);
  const p = intensity1(rad(deg));
  const value = Math.round(n * p);
  return {
    question: both((l) =>
      l === 'de'
        ? `${n} einzelne Photonen durchlaufen das Interferometer mit Δφ = ${deg}°. Wie viele Klicks erwartet man im Mittel an D1?`
        : `${n} single photons pass through the interferometer with Δφ = ${deg}°. How many clicks does one expect on average at D1?`,
    ),
    answer: value,
    tol: 0.5,
    solution: both((l) => `N · cos²(Δφ/2) = ${n} · ${nf(p, l, 2)} = ${value}. ${l === 'de' ? 'Ein einzelner Versuch schwankt um diesen Wert.' : 'A single run fluctuates around this value.'}`),
    photos: ['zaehler', 'quelle', 'wuerfel'],
    figure: { type: 'setup', bs2: true, plate: true },
  };
}

const WHICH_CONCEPTS: Concept[] = [
  {
    q: tx('Im oberen Weg wird die Polarisation um 90° gedreht. Niemand misst die Polarisation. Was zeigen D1 und D2?', 'In the upper path the polarisation is rotated by 90°. Nobody measures the polarisation. What do D1 and D2 show?'),
    right: tx('Je 50 %, unabhängig von der Phase', '50 % each, independent of the phase'),
    wrong: [
      tx('Volle Interferenz, weil niemand hinschaut', 'Full interference, because nobody looks'),
      tx('Alles an D1', 'Everything at D1'),
      tx('Gar kein Licht', 'No light at all'),
    ],
    why: tx('Schon dass die Wege grundsätzlich unterscheidbar sind, zerstört die Interferenz; ein Beobachter ist nicht nötig.', 'The mere fact that the paths are distinguishable in principle destroys the interference; no observer is needed.'),
    photos: ['polhalter', 'auge', 'kamera'],
    figure: { type: 'setup', bs2: true, rotator: true },
  },
  {
    q: tx('Bei Δφ = 0 bleibt der Ausgang zu D2 dunkel. Wohin ist die Energie gegangen?', 'For Δφ = 0 the output towards D2 stays dark. Where did the energy go?'),
    right: tx('Sie kommt vollständig an D1 an', 'It arrives completely at D1'),
    wrong: [
      tx('Sie wurde bei der Auslöschung vernichtet', 'It was destroyed by the cancellation'),
      tx('Sie bleibt im zweiten Strahlteiler', 'It stays in the second beam splitter'),
      tx('Sie fließt zum Laser zurück', 'It flows back to the laser'),
    ],
    why: tx('Interferenz verteilt die Energie nur um: Was an einem Ausgang fehlt, kommt am anderen an.', 'Interference only redistributes energy: what is missing at one output arrives at the other.'),
    photos: ['detektor', 'teiler', 'seife'],
    figure: { type: 'setup', bs2: true },
  },
  {
    q: tx('Der zweite Strahlteiler wird entfernt. Was gilt für einen Klick an D1?', 'The second beam splitter is removed. What holds for a click at D1?'),
    right: tx('Er gehört zum oberen Weg; die Phase spielt keine Rolle', 'It belongs to the upper path; the phase plays no role'),
    wrong: [
      tx('Die Interferenz wird stärker', 'The interference gets stronger'),
      tx('Alle Photonen gehen an D1', 'All photons go to D1'),
      tx('Die Phase bestimmt weiter die Anteile', 'The phase still sets the shares'),
    ],
    why: tx('Ohne zweiten Strahlteiler läuft jeder Weg in seinen eigenen Detektor: je 50 %, keine Interferenz.', 'Without the second beam splitter each path ends in its own detector: 50 % each, no interference.'),
    photos: ['teiler', 'detektor', 'labyrinth'],
    figure: { type: 'setup', bs2: false },
  },
];

function whichTask(rand: Rand, round: number): Body {
  return concept(WHICH_CONCEPTS, rand, round);
}

/* ---------------- Erhöhtes Niveau ---------------- */

function glassTask(rand: Rand): Body {
  const n = pick([1.45, 1.5, 1.6, 1.8], rand);
  const lam = pick([450, 532, 633], rand);
  const value = Math.round(swapThickness(lam, n) * 1000) / 1000;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Glasplättchen (n = ${nf(n, l, 2)}) steht im oberen Weg. Bei λ = ${lam} nm sollen D1 und D2 gerade ihre Rollen tauschen (Δs = λ/2). Wie dick muss es mindestens sein (in µm)?`
        : `A glass plate (n = ${nf(n, l, 2)}) is in the upper path. At λ = ${lam} nm, D1 and D2 are to swap roles (Δs = λ/2). What is the minimum thickness (in µm)?`,
    ),
    answer: value,
    tol: 0.006,
    unit: 'µm',
    solution: both((l) => `(n − 1) · d = λ/2 → d = ${lam} nm / (2 · ${nf(n - 1, l, 2)}) ≈ ${nf(value, l, 3)} µm.`),
    photos: ['plaettchen', 'glasrohr', 'laser'],
    figure: { type: 'setup', bs2: true, plate: true },
  };
}

function gasTask(rand: Rand): Body {
  const fringes = pick([12, 18, 24, 33, 41], rand);
  const cm = pick([5, 8, 10, 15], rand);
  const value = Math.round(indexFromFringes(fringes, cm) * 1e4 * 1000) / 1000;
  return {
    question: both((l) =>
      l === 'de'
        ? `In eine leere Gaszelle der Länge ℓ = ${cm} cm strömt Gas ein. Dabei zählt man ${fringes} volle Perioden am Detektor (λ = ${HENE} nm). Wie groß ist (n − 1) in Einheiten 10⁻⁴?`
        : `Gas flows into an empty gas cell of length ℓ = ${cm} cm. One counts ${fringes} full periods at the detector (λ = ${HENE} nm). What is (n − 1) in units of 10⁻⁴?`,
    ),
    answer: value,
    tol: value * 0.01,
    unit: '· 10⁻⁴',
    solution: both((l) => `(n − 1) = N · λ/ℓ = ${fringes} · ${HENE} nm / ${cm} cm ≈ ${nf(value, l, 3)} · 10⁻⁴.`),
    photos: ['zelle', 'mano', 'pumpe'],
    figure: { type: 'setup', bs2: true, cells: true, plate: true },
  };
}

function markTask(rand: Rand, round: number): Body {
  const theta = pick([30, 45, 60, 75], rand);
  const askD = round % 2 === 1;
  const value = Math.round((askD ? distinguishability(theta) : visibility(theta)) * 1000) / 1000;
  return {
    question: both((l) =>
      l === 'de'
        ? `Im oberen Weg wird die Polarisation um θ = ${theta}° gedreht. Wie groß ist ${askD ? 'die Unterscheidbarkeit D der Wege' : 'der Kontrast V der Streifen'}?`
        : `In the upper path the polarisation is rotated by θ = ${theta}°. What is ${askD ? 'the distinguishability D of the paths' : 'the visibility V of the fringes'}?`,
    ),
    answer: value,
    tol: 0.006,
    solution: both((l) => `${askD ? 'D = sin' : 'V = |cos'} ${theta}°${askD ? '' : '|'} ≈ ${nf(value, l, 3)}; D² + V² = 1.`),
    photos: ['polhalter', 'brille', 'kino'],
    figure: { type: 'setup', bs2: true, rotator: true },
  };
}

function eraserTask(rand: Rand, round: number): Body {
  if (round % 2 === 1)
    return concept(
      [
        {
          q: tx('θ = 90°, dahinter ein Filter unter 45°. Die Interferenz kehrt zurück. Was gilt für alle Photonen zusammen (mit den vom Filter aufgehaltenen)?', 'θ = 90°, followed by a filter at 45°. Interference returns. What holds for all photons together (including those stopped by the filter)?'),
          right: tx('Die Interferenz erscheint nur in der Teilauswahl', 'Interference appears only in the selected subset'),
          wrong: [
            tx('Das Filter ändert rückwirkend den Weg am ersten Strahlteiler', 'The filter changes the path at the first splitter retroactively'),
            tx('Die Gesamtzahl zeigt nun volle Interferenz', 'The total now shows full interference'),
            tx('Das Filter erzeugt neue Photonen', 'The filter creates new photons'),
          ],
          why: tx('Der Radierer sortiert aus: Die Filter unter 45° und 135° ergeben entgegengesetzte Streifen, zusammen wieder flach.', 'The eraser sorts: the 45° and 135° filters give opposite fringes that add up to a flat line.'),
          photos: ['polhalter', 'kino', 'lcd'],
          figure: { type: 'setup', bs2: true, rotator: true, filter: true },
        },
      ],
      rand,
      0,
    );
  const deg = pick([0, 60, 90, 180], rand);
  const value = Math.round(marked(90, rad(deg), 45).d1 * 1000) / 10;
  return {
    question: both((l) =>
      l === 'de'
        ? `θ = 90°, hinter dem zweiten Strahlteiler steht ein Filter unter 45°, Δφ = ${deg}°. Wie viel Prozent aller eingesandten Photonen klicken an D1?`
        : `θ = 90°, a filter at 45° follows the second splitter, Δφ = ${deg}°. What percentage of all photons sent in clicks at D1?`,
    ),
    answer: value,
    tol: 0.5,
    unit: '%',
    solution: both((l) => `P(D1) = (1 + cos ${deg}°)/4 = ${nf(value, l, 1)} %. ${l === 'de' ? 'Die Hälfte aller Photonen hält das Filter auf.' : 'The filter stops half of all photons.'}`),
    photos: ['polhalter', 'brille', 'detektor'],
    figure: { type: 'setup', bs2: true, rotator: true, filter: true },
  };
}

function obstacleTask(rand: Rand): Body {
  const [what, value] = pick(
    [
      ['d2', 25],
      ['d1', 25],
      ['lost', 50],
      ['repeat', 33.3],
    ] as const,
    rand,
  );
  const ask = {
    d1: tx('Wie viel Prozent der Photonen klicken an D1?', 'What percentage of the photons clicks at D1?'),
    d2: tx('Wie viel Prozent der Photonen klicken an D2 und verraten so das Hindernis?', 'What percentage of the photons clicks at D2 and thereby reveals the obstacle?'),
    lost: tx('Wie viel Prozent der Photonen nimmt das Hindernis auf?', 'What percentage of the photons is absorbed by the obstacle?'),
    repeat: tx('Man schickt bei jedem D1-Klick ein weiteres Photon. Mit wie viel Prozent endet der Versuch mit D2 (Nachweis ohne Absorption)?', 'After every D1 click another photon is sent. With what percentage does the trial end with D2 (detection without absorption)?'),
  }[what];
  const why = {
    d1: tx('50 % erreichen BS2 nur über den unteren Weg; davon je die Hälfte an D1 und D2.', '50 % reach the second splitter only via the lower path; half of them go to D1 and half to D2.'),
    d2: tx('50 % erreichen BS2 über den unteren Weg, davon die Hälfte an D2: 25 %.', '50 % reach the second splitter via the lower path, half of these go to D2: 25 %.'),
    lost: tx('Der erste Strahlteiler schickt 50 % in den oberen Weg, dort steht das Hindernis.', 'The first splitter sends 50 % into the upper path, where the obstacle is.'),
    repeat: tx('P = 0,25 / (0,25 + 0,5) = 1/3.', 'P = 0.25 / (0.25 + 0.5) = 1/3.'),
  }[what];
  return {
    question: both((l) =>
      l === 'de' ? `Interferometer mit gleichen Wegen (ohne Hindernis nur D1). Im oberen Weg steht ein Hindernis. ${ask.de}` : `Interferometer with equal paths (without obstacle only D1). An obstacle is in the upper path. ${ask.en}`,
    ),
    answer: value,
    tol: 0.5,
    unit: '%',
    solution: why,
    photos: ['auge', 'kamera', 'detektor'],
    figure: { type: 'setup', bs2: true, obstacle: true },
  };
}

function lateTask(rand: Rand, round: number): Body {
  if (round % 2 === 1) {
    const half = pick([3, 4.5, 6], rand);
    const [share, frac] = pick([[75, 1 / 3], [50, 1 / 2], [25, 2 / 3]] as const, rand);
    const value = Math.round(half * frac * 100) / 100;
    return {
      question: both((l) =>
        l === 'de'
          ? `Ein Lichtmodulator hat die Halbwellenspannung U_π = ${nf(half, l, 1)} V (Δφ = 180° · U/U_π). Bei U = 0 kommt alles Licht an D1. Welche kleinste Spannung lässt noch ${share} % durch?`
          : `A light modulator has the half-wave voltage U_π = ${nf(half, l, 1)} V (Δφ = 180° · U/U_π). At U = 0 all light arrives at D1. Which smallest voltage still lets ${share} % through?`,
      ),
      answer: value,
      tol: 0.02,
      unit: 'V',
      solution: both((l) => `cos²(Δφ/2) = ${nf(share / 100, l, 2)} → Δφ = ${nf(frac * 180, l, 0)}° → U = ${nf(value, l, 2)} V.`),
      photos: ['modulator', 'faser', 'router'],
    };
  }
  return concept(
    [
      {
        q: tx('Verzögerte Wahl: Erst wenn das Photon schon unterwegs ist, wird entschieden, ob der zweite Strahlteiler eingesetzt wird. Was zeigen die Messungen?', 'Delayed choice: only once the photon is on its way is it decided whether the second splitter is inserted. What do the measurements show?'),
        right: tx('Das Ergebnis hängt nur von der Anordnung bei der Messung ab', 'The result depends only on the arrangement at the time of measurement'),
        wrong: [
          tx('Die Wahl ändert, welchen Weg das Photon früher nahm', 'The choice changes which path the photon took earlier'),
          tx('Nach später Wahl gibt es nie Interferenz', 'After a late choice there is never interference'),
          tx('Das Photon kehrt um', 'The photon turns back'),
        ],
        why: tx('Die Vorhersage ist für jeden Zeitpunkt der Wahl gleich. Daraus folgt nicht, dass etwas in die Vergangenheit wirkt.', 'The prediction is the same for any time of the choice. It does not follow that something acts into the past.'),
        photos: ['uhr', 'aufbau', 'teiler'],
        figure: { type: 'setup', bs2: true },
      },
    ],
    rand,
    0,
  );
}

const MAKERS: ((rand: Rand, round: number) => Body)[] = [outputTask, phaseTask, photonTask, energyTask, countTask, whichTask, glassTask, gasTask, markTask, eraserTask, obstacleTask, lateTask];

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
