/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom } from '../../../sim-core';
import { addVelocities, classify, gamma, lorentz, movingLength, round, twins, unitLength, type Vec } from './model';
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

/** Kleines Diagramm zur Aufgabe; es zeigt nur die Angaben, nicht die Lösung. */
export interface Figure {
  range: { x0: number; x1: number; t0: number; t1: number };
  lines: { a: Vec; b: Vec; tone: 'main' | 'light'; label?: string }[];
  points: { p: Vec; label: string }[];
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
  figure?: Figure;
}

type Body = Omit<Task, 'n' | 'kind' | 'level'>;
type Rand = () => number;

const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;
const both = (f: (l: 'de' | 'en') => string): Txt => ({ de: f('de'), en: f('en') });
const nf = (x: number, digits: number, l: 'de' | 'en') => formatNumber(x, l, { decimals: digits });
/** Zahl für Rechnungen: negative Werte geklammert. */
const br = (x: number, l: 'de' | 'en') => (x < 0 ? `(${nf(x, 2, l)})` : nf(x, 2, l));
const photo = (key: ImageKey, de: string, en: string): TaskPhoto => ({ key, caption: txt(de, en) });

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

function conceptBody(list: readonly Concept[], rand: Rand, round_: number, photos: TaskPhoto[]): Body {
  const c = list[round_ % list.length]!;
  return { question: c.q, ...choice(c.right, c.wrong, rand), solution: c.why, photos };
}

/* ---------------- Grundniveau ---------------- */

/** Geschwindigkeit aus einer Weltlinie im Diagramm ablesen. */
function speedTask(rand: Rand): Body {
  const [ct, x] = pick([[5, 1], [5, 2], [5, 3], [5, 4], [4, 1], [4, 2], [4, 3], [5, -2], [5, -3], [4, -1]] as const, rand);
  const beta = x / ct;
  return {
    question: both((l) =>
      l === 'de'
        ? `Die Weltlinie im Diagramm geht durch den Ursprung und durch P. Wie groß ist β = v/c? Bewegung nach links zählt negativ.`
        : `The world line in the diagram passes through the origin and through P. What is β = v/c? Motion to the left counts as negative.`,
    ),
    answer: round(beta, 2),
    unit: 'c',
    solution: both((l) => (l === 'de' ? `P liegt bei x = ${nf(x, 2, l)} Ls und ct = ${ct} Ls: β = x/ct = ${br(x, l)}/${ct} = ${nf(beta, 2, l)}.` : `P is at x = ${nf(x, 2, l)} ls and ct = ${ct} ls: β = x/ct = ${br(x, l)}/${ct} = ${nf(beta, 2, l)}.`)),
    photos: [photo('auto', 'bewegtes Objekt', 'moving object'), photo('stoppuhr', 'Zeit', 'time'), photo('lineal', 'Weg', 'distance')],
    figure: {
      range: { x0: -4.5, x1: 4.5, t0: 0, t1: 6 },
      lines: [
        { a: { x: 0, ct: 0 }, b: { x: beta * 6, ct: 6 }, tone: 'main' },
        { a: { x: 0, ct: 0 }, b: { x: 6, ct: 6 }, tone: 'light' },
      ],
      points: [{ p: { x, ct }, label: 'P' }],
    },
  };
}

const SLOPE: Concept[] = [
  {
    q: txt('Im Minkowski-Diagramm (waagerecht x, senkrecht ct): Welche Weltlinie gehört zum schnelleren Objekt?', 'In a Minkowski diagram (x horizontal, ct vertical): which world line belongs to the faster object?'),
    right: txt('die flachere, also die näher an der Lichtlinie', 'the flatter one, the one closer to the light line'),
    wrong: [txt('die steilere', 'the steeper one'), txt('die senkrechte', 'the vertical one'), txt('das hängt nur von der Länge auf dem Papier ab', 'it only depends on the length on paper')],
    why: txt('Die Neigung gegen die ct-Achse ist x pro ct, also β. Je flacher, desto mehr x pro ct.', 'The slope against the ct axis is x per ct, that is β. The flatter, the more x per ct.'),
  },
  {
    q: txt('Wie sieht die Weltlinie eines Lichtsignals aus, wenn x und ct gleich skaliert sind?', 'What does the world line of a light signal look like if x and ct use the same scale?'),
    right: txt('eine Gerade unter 45° zu den Achsen', 'a straight line at 45° to the axes'),
    wrong: [txt('eine waagerechte Gerade', 'a horizontal line'), txt('eine senkrechte Gerade', 'a vertical line'), txt('im bewegten System unter einem anderen Winkel', 'at a different angle in the moving frame')],
    why: txt('Licht legt in der Zeit ct die Strecke ct zurück, und das in jedem Inertialsystem.', 'Light covers the distance ct in time ct, and this in every inertial frame.'),
  },
  {
    q: txt('Kann eine Weltlinie eines Körpers flacher als die Lichtlinie sein?', 'Can the world line of a body be flatter than the light line?'),
    right: txt('Nein, dafür wäre eine Geschwindigkeit über c nötig.', 'No, that would require a speed above c.'),
    wrong: [txt('Ja, bei Beschleunigung.', 'Yes, during acceleration.'), txt('Ja, im bewegten Bezugssystem.', 'Yes, in the moving frame.'), txt('Ja, bei sehr kleinen Teilchen.', 'Yes, for very small particles.')],
    why: txt('Kein Körper erreicht c, erst recht nicht mehr. Die Weltlinie bleibt in jedem Punkt steiler als 45°.', 'No body reaches c, let alone more. The world line stays steeper than 45° at every point.'),
  },
];

const slopeTask = (rand: Rand, round_: number): Body => conceptBody(SLOPE, rand, round_, [photo('laser', 'Lichtsignal', 'light signal'), photo('flugzeug', 'schnell', 'fast'), photo('fahrrad', 'langsam', 'slow')]);

const AXES: Concept[] = [
  {
    q: txt('S′ bewegt sich mit β > 0 gegen S. Wie liegen seine Achsen im Diagramm von S?', 'S′ moves with β > 0 relative to S. How do its axes lie in the diagram of S?'),
    right: txt('beide zur Lichtlinie hin gekippt, gleich weit', 'both tilted towards the light line, by the same angle'),
    wrong: [txt('beide um denselben Winkel gedreht, weiter rechtwinklig', 'both rotated by the same angle, still at right angles'), txt('nur die ct′-Achse kippt', 'only the ct′ axis tilts'), txt('beide weg von der Lichtlinie', 'both away from the light line')],
    why: txt('x′-Achse: ct = βx, ct′-Achse: x = β·ct. Sie liegen spiegelbildlich zur Lichtlinie.', 'x′ axis: ct = βx, ct′ axis: x = β·ct. They are mirror images in the light line.'),
  },
  {
    q: txt('Wie liest man x′ eines Ereignisses im Diagramm von S ab?', 'How do you read off x′ of an event in the diagram of S?'),
    right: txt('parallel zur ct′-Achse bis zur x′-Achse', 'parallel to the ct′ axis down to the x′ axis'),
    wrong: [txt('mit dem Lot auf die x′-Achse', 'by dropping a perpendicular on the x′ axis'), txt('parallel zur x-Achse bis zur x′-Achse', 'parallel to the x axis to the x′ axis'), txt('parallel zur x′-Achse bis zur ct-Achse', 'parallel to the x′ axis to the ct axis')],
    why: txt('Ereignisse mit gleichem x′ liegen auf einer Parallele zur ct′-Achse.', 'Events with the same x′ lie on a parallel to the ct′ axis.'),
  },
  {
    q: txt('Zwei Ereignisse sind raumartig getrennt. Was kann ein anderes Inertialsystem ändern?', 'Two events are spacelike separated. What can another inertial frame change?'),
    right: txt('die zeitliche Reihenfolge', 'their order in time'),
    wrong: [txt('das Raumzeit-Intervall', 'the spacetime interval'), txt('die Art: Aus raumartig wird zeitartig.', 'the type: spacelike turns into timelike'), txt('die Lichtgeschwindigkeit', 'the speed of light')],
    why: txt('s² bleibt gleich, aber Δct′ kann das Vorzeichen wechseln. Ursache und Wirkung sind deshalb nicht möglich.', 's² stays the same but Δct′ can change its sign. So cause and effect are impossible.'),
  },
];

const axesTask = (rand: Rand, round_: number): Body => conceptBody(AXES, rand, round_, [photo('station', 'ruhendes System', 'resting frame'), photo('rakete', 'bewegtes System', 'moving frame'), photo('uhr', 'gleiche Zeit?', 'same time?')]);

function classifyTask(rand: Rand, round_: number): Body {
  const kinds = [
    [pick([1, 2, 3] as const, rand), pick([4, 5, 6] as const, rand)],
    [pick([4, 5, 6] as const, rand), pick([1, 2, 3] as const, rand)],
    [3, 3],
  ] as const;
  const [dx, dct] = kinds[round_ % 3]!;
  const all = [txt('zeitartig', 'timelike'), txt('lichtartig', 'lightlike'), txt('raumartig', 'spacelike'), txt('das hängt vom Bezugssystem ab', 'it depends on the frame')];
  const kind = classify(dx, dct);
  const right = all[kind === 'zeit' ? 0 : kind === 'licht' ? 1 : 2]!;
  const s2 = dct * dct - dx * dx;
  return {
    question: both((l) => (l === 'de' ? `Zwischen den Ereignissen A und B liegen Δx = ${dx} Ls und Δct = ${dct} Ls. Von welcher Art ist der Abstand der beiden Ereignisse?` : `Between events A and B lie Δx = ${dx} ls and Δct = ${dct} ls. What kind of separation is it?`)),
    ...choice(right, all.filter((a) => a !== right), rand),
    solution: both((l) =>
      l === 'de'
        ? `s² = ${dct}² − ${dx}² = ${nf(s2, 0, l)}: ${s2 > 0 ? 'positiv, also zeitartig' : s2 < 0 ? 'negativ, also raumartig' : 'null, also lichtartig'}. Das gilt in jedem Inertialsystem.`
        : `s² = ${dct}² − ${dx}² = ${nf(s2, 0, l)}: ${s2 > 0 ? 'positive, so timelike' : s2 < 0 ? 'negative, so spacelike' : 'zero, so lightlike'}. This holds in every inertial frame.`,
    ),
    photos: [photo('blitz', 'Ereignis', 'event'), photo('signallampe', 'Lichtsignal', 'light signal'), photo('glasfaser', 'Signalweg', 'signal path')],
  };
}

const TRIPLES = [[5, 3, 4], [5, 4, 3], [13, 5, 12], [10, 8, 6], [13, 12, 5], [10, 6, 8], [17, 8, 15]] as const;

function properTask(rand: Rand): Body {
  const [dct, dx, tau] = pick(TRIPLES, rand);
  return {
    question: both((l) =>
      l === 'de'
        ? `Eine Uhr fliegt gleichförmig von A nach B. In S liegen die Ereignisse Δx = ${dx} Ls und Δct = ${dct} Ls auseinander. Wie viele Sekunden zeigt die mitfliegende Uhr zwischen A und B an?`
        : `A clock flies uniformly from A to B. In S the events are Δx = ${dx} ls and Δct = ${dct} ls apart. How many seconds does the travelling clock show between A and B?`,
    ),
    answer: tau,
    unit: 's',
    solution: both((l) => (l === 'de' ? `c·τ = √((Δct)² − (Δx)²) = √(${dct}² − ${dx}²) Ls = ${tau} Ls, also τ = ${tau} s.` : `c·τ = √((Δct)² − (Δx)²) = √(${dct}² − ${dx}²) ls = ${tau} ls, so τ = ${tau} s.`)),
    photos: [photo('stoppuhr', 'Eigenzeit', 'proper time'), photo('atomuhr', 'Uhr', 'clock'), photo('rakete', 'fliegt mit', 'travels along')],
  };
}

function dilationTask(rand: Rand): Body {
  const [beta, tau] = pick([[0.6, 4], [0.6, 8], [0.6, 12], [0.8, 3], [0.8, 6], [0.8, 9], [0.8, 12]] as const, rand);
  const t = gamma(beta) * tau;
  return {
    question: both((l) =>
      l === 'de'
        ? `Eine Uhr bewegt sich mit ${nf(beta, 2, l)} c an uns vorbei. Sie zeigt an, dass ${tau} s vergangen sind. Wie viele Sekunden sind für uns vergangen?`
        : `A clock moves past us at ${nf(beta, 2, l)} c. It shows that ${tau} s have passed. How many seconds have passed for us?`,
    ),
    answer: round(t, 2),
    unit: 's',
    solution: both((l) => (l === 'de' ? `γ = 1/√(1 − ${nf(beta, 2, l)}²) = ${nf(gamma(beta), 3, l)}; t = γ·τ = ${nf(t, 2, l)} s.` : `γ = 1/√(1 − ${nf(beta, 2, l)}²) = ${nf(gamma(beta), 3, l)}; t = γ·τ = ${nf(t, 2, l)} s.`)),
    photos: [photo('uhr', 'unsere Uhr', 'our clock'), photo('atomuhr', 'bewegte Uhr', 'moving clock'), photo('ring', 'schnelle Teilchen', 'fast particles')],
  };
}

/* ---------------- erhöhtes Niveau ---------------- */

function transformTask(which: 'x' | 't') {
  return (rand: Rand): Body => {
    const beta = pick([0.6, 0.8, -0.6, 0.5] as const, rand);
    const x = pick([1, 2, 3, 4, 5] as const, rand);
    const ct = pick([2, 3, 4, 5, 6] as const, rand);
    const e = lorentz(x, ct, beta);
    const value = which === 'x' ? e.x : e.ct;
    const name = which === 'x' ? 'x′' : 'ct′';
    const inner = (l: 'de' | 'en') => (which === 'x' ? `${x} − ${br(beta, l)}·${ct}` : `${ct} − ${br(beta, l)}·${x}`);
    return {
      question: both((l) =>
        l === 'de'
          ? `Ein Ereignis hat in S die Koordinaten x = ${x} Ls und ct = ${ct} Ls. S′ bewegt sich mit β = ${nf(beta, 2, l)} gegen S. Wie groß ist ${name} in Ls?`
          : `An event has coordinates x = ${x} ls and ct = ${ct} ls in S. S′ moves with β = ${nf(beta, 2, l)} relative to S. What is ${name} in ls?`,
      ),
      answer: round(value, 2),
      unit: 'Ls',
      solution: both((l) => `γ = ${nf(gamma(beta), 3, l)}; ${name} = γ·(${inner(l)}) = ${nf(value, 2, l)} Ls.`),
      photos: [photo('station', 'System S', 'frame S'), photo('rakete', 'System S′', 'frame S′'), photo('schuessel', 'Funkverbindung', 'radio link')],
      figure: {
        range: { x0: -1, x1: 7, t0: -1, t1: 7 },
        lines: [
          { a: { x: -7, ct: -7 * beta }, b: { x: 7, ct: 7 * beta }, tone: 'main', label: 'x′' },
          { a: { x: 0, ct: 0 }, b: { x: 7 * beta, ct: 7 }, tone: 'main', label: 'ct′' },
          { a: { x: 0, ct: 0 }, b: { x: 7, ct: 7 }, tone: 'light' },
        ],
        points: [{ p: { x, ct }, label: 'E' }],
      },
    };
  };
}

function trainTask(rand: Rand): Body {
  const beta = pick([0.5, 0.6, 0.8] as const, rand);
  const l0 = pick([2, 4, 6] as const, rand);
  const dt = beta * l0;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Zug (Ruhelänge ${nf(l0 * 300, 0, l)} m) fährt mit ${nf(beta, 2, l)} c. Am Bahnsteig schlagen zwei Blitze gleichzeitig an Zugspitze und Zugende ein. Um wie viele µs schlägt der vordere Blitz für die Zugleute früher ein? (Licht: 300 m je µs)`
        : `A train (rest length ${nf(l0 * 300, 0, l)} m) moves at ${nf(beta, 2, l)} c. On the platform two lightning strikes hit front and rear at the same time. By how many µs is the front strike earlier for the people on the train? (light: 300 m per µs)`,
    ),
    answer: round(dt, 2),
    unit: 'µs',
    solution: both((l) => (l === 'de' ? `Δt′ = β·L₀/c = ${nf(beta, 2, l)} · ${nf(l0 * 300, 0, l)} m / (300 m/µs) = ${nf(dt, 2, l)} µs.` : `Δt′ = β·L₀/c = ${nf(beta, 2, l)} · ${nf(l0 * 300, 0, l)} m / (300 m/µs) = ${nf(dt, 2, l)} µs.`)),
    photos: [photo('zug', 'Zug', 'train'), photo('blitz', 'Blitz', 'lightning'), photo('bahnhofsuhr', 'Bahnsteiguhr', 'platform clock')],
  };
}

function twinTask(rand: Rand): Body {
  const [beta, d] = pick([[0.6, 3], [0.6, 6], [0.8, 4], [0.8, 8], [0.6, 9], [0.8, 3]] as const, rand);
  const t = twins(beta, d);
  const diff = t.earth - t.ship;
  return {
    question: both((l) =>
      l === 'de'
        ? `Eine Zwillingsschwester fliegt mit ${nf(beta, 2, l)} c zu einem ${d} Lj entfernten Stern und sofort mit demselben Tempo zurück. Um wie viele Jahre ist sie beim Wiedersehen jünger als ihr Bruder auf der Erde?`
        : `A twin sister flies at ${nf(beta, 2, l)} c to a star ${d} ly away and returns at once at the same speed. By how many years is she younger than her brother on Earth when they meet again?`,
    ),
    answer: round(diff, 2),
    unit: 'a',
    solution: both((l) =>
      l === 'de'
        ? `Erde: 2·${d}/${nf(beta, 2, l)} = ${nf(t.earth, 2, l)} a. Sie: ${nf(t.earth, 2, l)} a · √(1 − ${nf(beta, 2, l)}²) = ${nf(t.ship, 2, l)} a. Differenz ${nf(diff, 2, l)} a.`
        : `Earth: 2·${d}/${nf(beta, 2, l)} = ${nf(t.earth, 2, l)} yr. She: ${nf(t.earth, 2, l)} yr · √(1 − ${nf(beta, 2, l)}²) = ${nf(t.ship, 2, l)} yr. Difference ${nf(diff, 2, l)} yr.`,
    ),
    photos: [photo('torte', 'Geburtstag', 'birthday'), photo('helm', 'Raumfahrerin', 'astronaut'), photo('sterne', 'ferner Stern', 'distant star')],
  };
}

function additionTask(rand: Rand): Body {
  const [u, v] = pick([[0.5, 0.5], [0.6, 0.6], [0.8, 0.8], [0.5, 0.8], [0.9, 0.5], [0.6, -0.5], [0.8, 0.2]] as const, rand);
  const w = addVelocities(u, v);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Raumschiff fliegt mit ${nf(v, 2, l)} c gegen die Erde${v < 0 ? ' (das Minus heißt: entgegengesetzt)' : ''}. Von ihm aus startet eine Sonde mit ${nf(u, 2, l)} c. Wie schnell ist sie von der Erde aus (in c, zwei Nachkommastellen)?`
        : `A spaceship moves at ${nf(v, 2, l)} c relative to Earth${v < 0 ? ' (the minus means: opposite direction)' : ''}. It launches a probe at ${nf(u, 2, l)} c. How fast is it as seen from Earth (in c, two decimals)?`,
    ),
    answer: round(w, 2),
    unit: 'c',
    solution: both((l) => `u = (u′ + v)/(1 + u′v) = (${br(u, l)} + ${br(v, l)})/(1 + ${br(u, l)}·${br(v, l)}) = ${nf(w, 2, l)} c.`),
    photos: [photo('rakete', 'Raumschiff', 'spaceship'), photo('sonde', 'Sonde', 'probe'), photo('erde', 'Erde', 'Earth')],
  };
}

function unitTask(rand: Rand, round_: number): Body {
  const beta = pick([0.3, 0.5, 0.6, 0.8] as const, rand);
  if (round_ % 2 === 0) {
    const k = unitLength(beta);
    return {
      question: both((l) =>
        l === 'de'
          ? `β = ${nf(beta, 2, l)}. Wie lang ist im Diagramm von S eine Einheit auf der ct′-Achse, gemessen in Einheiten von S?`
          : `β = ${nf(beta, 2, l)}. How long is one unit on the ct′ axis in the diagram of S, measured in units of S?`,
      ),
      answer: round(k, 2),
      solution: both((l) => `√((1 + β²)/(1 − β²)) = √((1 + ${nf(beta, 2, l)}²)/(1 − ${nf(beta, 2, l)}²)) = ${nf(k, 2, l)}.`),
      photos: [photo('lineal', 'Maßstab', 'ruler'), photo('teleskop', 'messen', 'measure'), photo('radioteleskop', 'Signale', 'signals')],
    };
  }
  const l0 = pick([5, 10, 20] as const, rand);
  const len = movingLength(beta, l0);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Stab hat die Ruhelänge ${l0} Ls und fliegt mit ${nf(beta, 2, l)} c an uns vorbei. Welche Länge messen wir (in Ls)?`
        : `A rod has rest length ${l0} ls and flies past us at ${nf(beta, 2, l)} c. What length do we measure (in ls)?`,
    ),
    answer: round(len, 2),
    unit: 'Ls',
    solution: both((l) => `L = L₀·√(1 − β²) = ${l0} · √(1 − ${nf(beta, 2, l)}²) = ${nf(len, 2, l)} Ls.`),
    photos: [photo('lineal', 'Maßstab', 'ruler'), photo('tunnel', 'bewegter Stab', 'moving rod'), photo('galaxie', 'weit weg', 'far away')],
  };
}

const BUILDERS: ((rand: Rand, round_: number) => Body)[] = [
  speedTask,
  slopeTask,
  axesTask,
  classifyTask,
  properTask,
  dilationTask,
  transformTask('x'),
  transformTask('t'),
  trainTask,
  twinTask,
  additionTask,
  unitTask,
];

export function makeTask(n: number): Task {
  const nr = Number.isFinite(n) ? Math.max(1, Math.min(MAX_TASK, Math.floor(n))) : 1;
  const kind = (nr - 1) % TASK_COUNT;
  const rnd = Math.floor((nr - 1) / TASK_COUNT);
  const rand = seededRandom(nr * 6151 + 73);
  rand();
  return { n: nr, kind, level: kind < 6 ? 'basic' : 'advanced', ...BUILDERS[kind]!(rand, rnd) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

export function checkTask(task: Task, answer: string): Verdict {
  const s = String(answer).trim();
  if (task.options) {
    const i = /^\d$/.test(s) ? Number(s) - 1 : -1;
    if (i < 0 || i >= task.options.length) return 'invalid';
    return i === task.answer ? 'ok' : 'wrong';
  }
  const t = s
    .replace(/\s/g, '')
    .replace(/(Ls|µs|c|s|a|yr|years|Jahre)$/i, '')
    .replace(',', '.')
    .replace('−', '-')
    .replace(/^\+/, '');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return 'invalid';
  const tolerance = Math.max(0.006, Math.abs(task.answer) * 0.005);
  return Math.abs(Number(t) - task.answer) <= tolerance + 1e-9 ? 'ok' : 'wrong';
}
