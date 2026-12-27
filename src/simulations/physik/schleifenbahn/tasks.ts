/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom, sigDecimals, joinThousands } from '../../../sim-core';
import { EARTH_T, maxElongation, PLANETS, synodic, siderealFromSynodic, stationaryAngle, VENUS_ARCSEC_1AU, type ConfigId } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export interface Txt {
  de: string;
  en: string;
}

export type Figure = { type: 'config'; inner: boolean; config: ConfigId };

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
const nf = (x: number, l: 'de' | 'en', digits = 6): string => formatNumber(x, l, { decimals: digits });

/** Runden auf drei gültige Ziffern. */
export function toSig(x: number, digits = 3): number {
  return x === 0 ? 0 : Number(x.toPrecision(digits));
}
/** Zahl mit drei gültigen Ziffern. */
const sig = (x: number, l: 'de' | 'en'): string => {
  const v = toSig(x);
  return formatNumber(v, l, { decimals: Math.max(0, sigDecimals(v, 3)), fixed: true });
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

interface Concept {
  q: Txt;
  right: Txt;
  wrong: Txt[];
  why: Txt;
}
const t = (de: string, en: string): Txt => ({ de, en });

function concept(list: readonly Concept[], photos: ImageKey[]): (rand: Rand, round: number) => Body {
  return (rand, round) => {
    const c = list[(round + Math.floor(rand() * list.length)) % list.length]!;
    return { question: c.q, ...choice(c.right, c.wrong, rand), solution: c.why, photos };
  };
}

/* ---------------- Grundniveau ---------------- */

interface Body1 {
  /** Name in beiden Sprachen (mit Artikelform, die in jeden Satz passt). */
  name: Txt;
  a: number;
  T: number;
  image: ImageKey;
}

const named = (id: keyof typeof PLANETS, de: string, en: string, image: ImageKey): Body1 => ({ name: { de, en }, a: PLANETS[id].a, T: PLANETS[id].T, image });

const OUTER: readonly Body1[] = [
  named('mars', 'Mars', 'Mars', 'mars'),
  named('jupiter', 'Jupiter', 'Jupiter', 'jupiter'),
  named('saturn', 'Saturn', 'Saturn', 'saturn'),
  named('uranus', 'Uranus', 'Uranus', 'sternwarte'),
  named('neptun', 'Neptun', 'Neptune', 'sternwarte'),
  // Asteroiden: gerundete Bahnwerte (NASA/JPL)
  { name: { de: 'der Asteroid Vesta', en: 'the asteroid Vesta' }, a: 2.362, T: 1325.8, image: 'fernglas' },
  { name: { de: 'der Zwergplanet Ceres', en: 'the dwarf planet Ceres' }, a: 2.766, T: 1680.5, image: 'teleskop' },
];
const INNER: readonly Body1[] = [named('merkur', 'Merkur', 'Mercury', 'merkur'), named('venus', 'Venus', 'Venus', 'venus')];

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

function angleTask(rand: Rand): Body {
  const b = pick([...OUTER, ...INNER], rand);
  const value = 360 / b.T;
  return {
    question: both((l) =>
      l === 'de'
        ? `${cap(b.name.de)} umläuft die Sonne einmal in ${nf(b.T, l)} Tagen. Um welchen Winkel rückt er dabei im Mittel pro Tag auf seiner Bahn weiter (in Grad)?`
        : `${cap(b.name.en)} orbits the Sun once in ${nf(b.T, l)} days. By which angle does it advance on its orbit per day on average (in degrees)?`,
    ),
    ...numeric(value),
    unit: '°',
    solution: both((l) => `360° / ${nf(b.T, l)} ≈ ${sig(value, l)}°${l === 'de' ? ' pro Tag' : ' per day'}.`),
    photos: [b.image, 'wanduhr', 'orrery'],
  };
}

const WHY: readonly Concept[] = [
  {
    q: t('Warum scheint Mars um die Opposition herum am Himmel rückwärts zu laufen?', 'Why does Mars seem to move backwards in the sky around opposition?'),
    right: t('Die schnellere Erde überholt ihn, die Blickrichtung dreht zurück', 'The faster Earth overtakes it, so the line of sight swings back'),
    wrong: [t('Mars kehrt auf seiner Bahn kurz um', 'Mars briefly turns round on its orbit'), t('Die Sonne zieht Mars zurück', 'The Sun pulls Mars back'), t('Die Sterne bewegen sich vorwärts', 'The stars move forwards')],
    why: t('Beide laufen immer im gleichen Sinn um die Sonne. Nur die Richtung von der Erde zum Mars dreht vorübergehend zurück.', 'Both always orbit the Sun in the same sense. Only the direction from Earth to Mars swings back for a while.'),
  },
  {
    q: t('Ein Auto überholt auf der Autobahn ein langsameres Auto. Wie bewegt sich das langsamere vor fernen Bergen gesehen, während des Überholens?', 'A car overtakes a slower car on the motorway. Seen against distant mountains, how does the slower car move while being overtaken?'),
    right: t('Es scheint zurückzubleiben, also rückwärts zu wandern', 'It seems to fall behind, drifting backwards'),
    wrong: [t('Es scheint stillzustehen', 'It seems to stand still'), t('Es scheint schneller nach vorn zu laufen', 'It seems to move forward faster'), t('Es verschwindet hinter den Bergen', 'It disappears behind the mountains')],
    why: t('Genauso ist es bei der Erde, die einen äußeren Planeten überholt: Entscheidend ist die Bewegung relativ zum Beobachter.', 'The same happens when Earth overtakes an outer planet: what counts is motion relative to the observer.'),
  },
  {
    q: t('Wann ist ein innerer Planet wie Venus rückläufig?', 'When is an inner planet like Venus in retrograde motion?'),
    right: t('Um die untere Konjunktion, wenn sie die Erde überholt', 'Around inferior conjunction, when it overtakes Earth'),
    wrong: [t('Um die Opposition', 'Around opposition'), t('Um die obere Konjunktion', 'Around superior conjunction'), t('Bei größter Elongation das ganze Jahr', 'At greatest elongation all year')],
    why: t('Venus ist innen schneller; beim Überholen zwischen Sonne und Erde dreht die Blickrichtung zurück. In Opposition kann sie nie stehen.', 'Venus is faster on the inside; while passing between Sun and Earth the line of sight swings back. It can never be in opposition.'),
  },
];

const CONFIG_NAMES: Record<ConfigId, Txt> = {
  opposition: t('Opposition', 'Opposition'),
  konjunktion: t('Konjunktion', 'Conjunction'),
  oquad: t('östliche Quadratur', 'eastern quadrature'),
  wquad: t('westliche Quadratur', 'western quadrature'),
  unten: t('untere Konjunktion', 'inferior conjunction'),
  oben: t('obere Konjunktion', 'superior conjunction'),
  oelong: t('größte östliche Elongation', 'greatest eastern elongation'),
  welong: t('größte westliche Elongation', 'greatest western elongation'),
};

function configTask(rand: Rand): Body {
  const inner = rand() < 0.45;
  const config: ConfigId = inner ? pick(['unten', 'oben', 'oelong'] as const, rand) : pick(['opposition', 'konjunktion', 'oquad'] as const, rand);
  const others: ConfigId[] = inner ? ['unten', 'oben', 'oelong', 'opposition'] : ['opposition', 'konjunktion', 'oquad', 'unten'];
  return {
    question: t(
      'Das Bild zeigt die Draufsicht (Sonne in der Mitte, Erde unten, Umlauf gegen den Uhrzeigersinn). Wie heißt die Stellung des Planeten?',
      'The picture shows the view from above (Sun in the centre, Earth at the bottom, orbits counterclockwise). What is this position of the planet called?',
    ),
    ...choice(CONFIG_NAMES[config], others.filter((c) => c !== config).map((c) => CONFIG_NAMES[c]), rand),
    solution: both((l) => cap(CONFIG_NAMES[config][l]) + '.'),
    photos: ['orrery', 'armillar', 'globus'],
    figure: { type: 'config', inner, config },
  };
}

function visibilityTask(rand: Rand): Body {
  const kind = pick(['abend', 'morgen', 'nacht', 'unsichtbar'] as const, rand);
  const e = kind === 'nacht' ? pick([165, 170, 175, 180], rand) : kind === 'unsichtbar' ? pick([2, 4, 6, 8], rand) : pick([30, 35, 40, 45], rand);
  const side: Txt = kind === 'morgen' ? t('westlich', 'west') : t('östlich', 'east');
  const answers: Record<typeof kind, Txt> = {
    abend: t('nach Sonnenuntergang am Abendhimmel', 'after sunset in the evening sky'),
    morgen: t('vor Sonnenaufgang am Morgenhimmel', 'before sunrise in the morning sky'),
    nacht: t('die ganze Nacht', 'all night long'),
    unsichtbar: t('praktisch gar nicht, er geht im Sonnenlicht unter', 'practically not at all, it is lost in the Sun’s glare'),
  };
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Planet steht am Himmel ${e}° ${e === 180 ? 'von der Sonne entfernt' : `${side.de} der Sonne`}. Wann kann man ihn sehen?`
        : `A planet is ${e}° ${e === 180 ? 'away from the Sun' : `${side.en} of the Sun`} in the sky. When can it be seen?`,
    ),
    ...choice(answers[kind], (Object.keys(answers) as (typeof kind)[]).filter((k) => k !== kind).map((k) => answers[k]), rand),
    solution: both((l) =>
      kind === 'abend'
        ? l === 'de'
          ? 'Östlich der Sonne geht er nach ihr unter: Abendhimmel.'
          : 'East of the Sun it sets after the Sun: evening sky.'
        : kind === 'morgen'
          ? l === 'de'
            ? 'Westlich der Sonne geht er vor ihr auf: Morgenhimmel.'
            : 'West of the Sun it rises before the Sun: morning sky.'
          : kind === 'nacht'
            ? l === 'de'
              ? 'Er steht der Sonne gegenüber: Er geht auf, wenn sie untergeht.'
              : 'It is opposite the Sun: it rises as the Sun sets.'
            : l === 'de'
              ? 'So nahe an der Sonne ist der Himmel noch zu hell.'
              : 'So close to the Sun the sky is still too bright.',
    ),
    photos: ['fernglas', 'sterne', 'kompass'],
  };
}

function distanceTask(rand: Rand): Body {
  const b = pick(OUTER, rand);
  const au = 149.6;
  const value = (b.a - 1) * au;
  return {
    question: both((l) =>
      l === 'de'
        ? `${cap(b.name.de)} hat den Bahnradius ${nf(b.a, l)} AE (1 AE = ${nf(au, l)} Millionen km). Wie weit ist er bei der Opposition von der Erde entfernt (in Millionen km, Kreisbahnen)?`
        : `${cap(b.name.en)} has an orbit of radius ${nf(b.a, l)} AU (1 AU = ${nf(au, l)} million km). How far is it from Earth at opposition (in million km, circular orbits)?`,
    ),
    ...numeric(value),
    unit: 'Mio. km',
    solution: both((l) => `(${nf(b.a, l)} − 1) · ${nf(au, l)} ${l === 'de' ? 'Mio.' : 'million'} km ≈ ${sig(value, l)} ${l === 'de' ? 'Mio.' : 'million'} km.`),
    photos: [b.image, 'lineal', 'satellit'],
  };
}

const MODELS: readonly Concept[] = [
  {
    q: t('Wie erklärt das geozentrische Weltbild die Schleifen der Planeten?', 'How does the geocentric world view explain the planets’ loops?'),
    right: t('Mit Kreisen auf Kreisen: Deferent und Epizykel', 'With circles on circles: deferent and epicycle'),
    wrong: [t('Gar nicht, Schleifen waren unbekannt', 'Not at all, loops were unknown'), t('Die Sterne drehen sich vor und zurück', 'The stars turn back and forth'), t('Die Erde läuft um die Sonne', 'Earth orbits the Sun')],
    why: t('Der Planet läuft auf einem Epizykel, dessen Mittelpunkt auf dem Deferenten um die Erde wandert. So entstehen Rückwärtsabschnitte.', 'The planet moves on an epicycle whose centre travels on the deferent around Earth. That produces backward stretches.'),
  },
  {
    q: t('Welche Beobachtung mit dem Fernrohr widerspricht dem einfachen ptolemäischen Modell für die Venus?', 'Which telescope observation contradicts the simple Ptolemaic model for Venus?'),
    right: t('Venus zeigt alle Phasen bis fast voll', 'Venus shows all phases up to nearly full'),
    wrong: [t('Venus bleibt in der Nähe der Sonne', 'Venus stays close to the Sun'), t('Venus ist manchmal rückläufig', 'Venus is sometimes retrograde'), t('Venus ist sehr hell', 'Venus is very bright')],
    why: t('Liegt Venus immer zwischen Erde und Sonne, sieht man höchstens eine Sichel. Galilei beobachtete 1610 auch mehr als halb beleuchtete Venus.', 'If Venus always lies between Earth and Sun, at most a crescent is visible. Galileo also saw Venus more than half lit in 1610.'),
  },
  {
    q: t('Was ist der Vorzug des heliozentrischen Modells bei den Schleifen?', 'What is the advantage of the heliocentric model for the loops?'),
    right: t('Sie ergeben sich von selbst aus den Umläufen, ohne Zusatzkreise', 'They follow by themselves from the orbits, without extra circles'),
    wrong: [t('Die Schleifen verschwinden ganz', 'The loops disappear entirely'), t('Die Planeten bewegen sich dann rückwärts', 'The planets then move backwards'), t('Es gibt dann keine Bahnneigung', 'There is then no orbital inclination')],
    why: t('Mit ähnlich genauen Vorhersagen war nicht die Rechnung das Argument, sondern die Einfachheit und spätere Beobachtungen.', 'With similar predictive accuracy the argument was not the calculation but simplicity and later observations.'),
  },
];

/* ---------------- Erhöhtes Niveau ---------------- */

function synodicTask(rand: Rand): Body {
  const b = pick(OUTER, rand);
  const value = synodic({ T: b.T } as (typeof PLANETS)['mars']);
  return {
    question: both((l) =>
      l === 'de'
        ? `Die Erde umläuft die Sonne in ${nf(EARTH_T, l)} d, ${b.name.de} in ${nf(b.T, l)} d. Nach wie vielen Tagen steht er wieder in Opposition (Kreisbahnen)?`
        : `Earth orbits the Sun in ${nf(EARTH_T, l)} d, ${b.name.en} in ${nf(b.T, l)} d. After how many days is it in opposition again (circular orbits)?`,
    ),
    ...numeric(value),
    unit: 'd',
    solution: both((l) => `1/S = 1/${nf(EARTH_T, l)} − 1/${nf(b.T, l)} ⇒ S ≈ ${sig(value, l)} d.`),
    photos: [b.image, 'sanduhr', 'stadion'],
  };
}

function siderealTask(rand: Rand): Body {
  const inner = rand() < 0.4;
  const b = pick(inner ? INNER : OUTER, rand);
  const S = Math.round(synodic({ T: b.T } as (typeof PLANETS)['mars']) * 10) / 10;
  const value = siderealFromSynodic(S, inner);
  return {
    question: both((l) =>
      l === 'de'
        ? `${inner ? 'Ein innerer' : 'Ein äußerer'} Planet kommt alle ${nf(S, l)} d wieder in dieselbe Stellung zur Sonne (Erde: ${nf(EARTH_T, l)} d). Wie lange braucht er für einen Umlauf um die Sonne (in d)?`
        : `An ${inner ? 'inner' : 'outer'} planet returns to the same position relative to the Sun every ${nf(S, l)} d (Earth: ${nf(EARTH_T, l)} d). How long does one orbit around the Sun take (in d)?`,
    ),
    ...numeric(value),
    unit: 'd',
    solution: both((l) => `1/T = 1/${nf(EARTH_T, l)} ${inner ? '+' : '−'} 1/${nf(S, l)} ⇒ T ≈ ${sig(value, l)} d.`),
    photos: ['stoppuhr', 'karussell', 'orrery'],
  };
}

function elongationTask(rand: Rand): Body {
  const a = pick([0.33, 0.39, 0.47, 0.55, 0.62, 0.68, 0.72, 0.77, 0.82], rand);
  const value = maxElongation({ a } as (typeof PLANETS)['venus']);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein gedachter Planet läuft innerhalb der Erdbahn auf einem Kreis mit ${nf(a, l)} AE. Wie weit kann er sich höchstens von der Sonne entfernen, von der Erde aus gesehen (in Grad)?`
        : `An imagined planet orbits inside Earth’s orbit on a circle of ${nf(a, l)} AU. What is its greatest possible angular distance from the Sun as seen from Earth (in degrees)?`,
    ),
    ...numeric(value),
    unit: '°',
    solution: both((l) => `${l === 'de' ? 'Am größten ist der Winkel, wenn die Sichtlinie die Bahn berührt: ' : 'The angle is greatest when the line of sight touches the orbit: '}sin e = ${nf(a, l)} ⇒ e ≈ ${sig(value, l)}°.`),
    photos: ['venus', 'lineal', 'kompass'],
  };
}

function durationTask(rand: Rand): Body {
  const b = pick(OUTER.slice(0, 3), rand);
  const delta = Math.round(stationaryAngle(b.a) * 10) / 10;
  // Mit den angezeigten (gerundeten) Winkeln rechnen, damit die Lösung nachvollziehbar ist
  const round4 = (x: number) => Math.round(x * 1e4) / 1e4;
  const wRel = round4(360 / EARTH_T) - round4(360 / b.T);
  const value = (2 * delta) / wRel;
  return {
    question: both((l) =>
      l === 'de'
        ? `${cap(b.name.de)} bleibt stehen, wenn der Winkel Erde–Sonne–Planet ${nf(delta, l)}° beträgt, und zwar vor und nach der Opposition. Die Erde dreht sich pro Tag um ${nf(360 / EARTH_T, l, 4)}°, der Planet um ${nf(360 / b.T, l, 4)}° weiter. Wie lange ist er rückläufig (in d)?`
        : `${cap(b.name.en)} stands still when the angle Earth–Sun–planet is ${nf(delta, l)}°, both before and after opposition. Earth advances ${nf(360 / EARTH_T, l, 4)}° per day, the planet ${nf(360 / b.T, l, 4)}°. How long is it in retrograde (in d)?`,
    ),
    ...numeric(value),
    unit: 'd',
    solution: both((l) => `2 · ${nf(delta, l)}° / (${nf(360 / EARTH_T, l, 4)} − ${nf(360 / b.T, l, 4)})°${l === 'de' ? ' pro Tag' : ' per day'} ≈ ${sig(value, l)} d.`),
    photos: [b.image, 'stoppuhr', 'teleskop'],
  };
}

function diameterTask(rand: Rand): Body {
  const d = pick([0.3, 0.35, 0.4, 0.5, 0.6, 0.72, 0.9, 1.1, 1.4, 1.7], rand);
  const at1 = Math.round(VENUS_ARCSEC_1AU * 10) / 10;
  const value = at1 / d;
  return {
    question: both((l) =>
      l === 'de'
        ? `In 1 AE Entfernung erscheint die Venus unter einem Winkel von ${nf(at1, l)}″. Unter welchem Winkel erscheint sie in ${nf(d, l)} AE Entfernung (in Bogensekunden)?`
        : `At a distance of 1 AU Venus appears ${nf(at1, l)}″ wide. How wide does it appear at ${nf(d, l)} AU (in arcseconds)?`,
    ),
    ...numeric(value),
    unit: '″',
    solution: both((l) => `${nf(at1, l)}″ · ${l === 'de' ? '1 AE' : '1 AU'} / ${nf(d, l)} ${l === 'de' ? 'AE' : 'AU'} ≈ ${sig(value, l)}″.`),
    photos: ['venus', 'altfernrohr', 'kamera'],
  };
}

const SHAPES: readonly Concept[] = [
  {
    q: t('Ein Planet läuft genau in der Ebene der Erdbahn. Was sieht man während der Rückläufigkeit?', 'A planet moves exactly in the plane of Earth’s orbit. What is seen during retrograde motion?'),
    right: t('Er läuft auf derselben Linie hin und zurück, ohne Schleife', 'It moves back and forth along the same line, without a loop'),
    wrong: [t('Er ist nicht rückläufig', 'It is not retrograde at all'), t('Er zieht eine besonders große Schleife', 'It traces an especially large loop'), t('Er springt über die Ekliptik', 'It jumps across the ecliptic')],
    why: t('Die Rückwärtsbewegung kommt vom Überholen. Die Breite, die die Schleife öffnet, kommt erst von der Bahnneigung.', 'The backward motion comes from overtaking. The latitude that opens the loop only comes from the inclination.'),
  },
  {
    q: t('Wovon hängt ab, ob sich eine Schleife oder ein S-förmiger Bogen zeigt?', 'What decides whether a loop or an S-shaped arc appears?'),
    right: t('Von der Lage der Opposition zum Knoten der Planetenbahn', 'Where opposition lies relative to the node of the planet’s orbit'),
    wrong: [t('Von der Farbe des Planeten', 'The colour of the planet'), t('Von der Tageszeit der Beobachtung', 'The time of day of the observation'), t('Von der Masse der Sonne', 'The mass of the Sun')],
    why: t('Nahe am Knoten wechselt die Breite das Vorzeichen: S-Bogen. Weit weg davon bleibt sie auf einer Seite: Schleife.', 'Near the node the latitude changes sign: S-shape. Far from it the latitude stays on one side: loop.'),
  },
  {
    q: t('Was zeigt die synodische Umlaufzeit an?', 'What does the synodic period tell you?'),
    right: t('Die Zeit bis zur gleichen Stellung von Sonne, Erde und Planet', 'The time until Sun, Earth and planet are in the same arrangement again'),
    wrong: [t('Die Umlaufzeit um die Sonne', 'The orbital period around the Sun'), t('Die Dauer der Rückläufigkeit', 'The duration of retrograde motion'), t('Die Drehzeit um die eigene Achse', 'The rotation period about its own axis')],
    why: t('Weil sich die Erde mitbewegt, unterscheidet sich die synodische von der siderischen Umlaufzeit.', 'Since Earth moves too, the synodic period differs from the sidereal one.'),
  },
];

const MAKERS: ((rand: Rand, round: number) => Body)[] = [
  angleTask,
  concept(WHY, ['karussell', 'orrery', 'teleskop']),
  configTask,
  visibilityTask,
  distanceTask,
  concept(MODELS, ['armillar', 'altfernrohr', 'sternwarte']),
  synodicTask,
  siderealTask,
  elongationTask,
  durationTask,
  diameterTask,
  concept(SHAPES, ['sterne', 'globus', 'marsboden']),
];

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
