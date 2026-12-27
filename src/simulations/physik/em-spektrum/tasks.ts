/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { joinThousands } from '../../../sim-core';
import { TARGETS, type Loc, type RegionId, type TargetId } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;
export const MAX_TASK = 999;
/** Gerundete Konstanten, die in den Aufgabentexten stehen. */
const C = 3e8;
const HC = 1240;

export type TaskKind = 'freq' | 'region' | 'lambda' | 'photon' | 'time' | 'dipole' | 'energy' | 'ionize' | 'myth' | 'mod' | 'echo' | 'shield';

/** Reihenfolge, in der die Arten mit der Aufgabennummer wechseln. */
export const KINDS: readonly TaskKind[] = ['freq', 'region', 'lambda', 'photon', 'time', 'dipole', 'energy', 'ionize', 'myth', 'mod', 'echo', 'shield'];

export const LEVELS: Record<TaskKind, 'basic' | 'advanced'> = {
  freq: 'basic',
  region: 'basic',
  lambda: 'basic',
  time: 'basic',
  energy: 'basic',
  myth: 'basic',
  photon: 'advanced',
  dipole: 'advanced',
  ionize: 'advanced',
  mod: 'advanced',
  echo: 'advanced',
  shield: 'advanced',
};

/** Angaben für die Skizze; enthält nie die gesuchte Größe. */
export type Sketch =
  | { type: 'wave'; given: Loc; ask: Loc }
  | { type: 'band' }
  | { type: 'distance'; to: Loc; given: Loc; ask: Loc; round: boolean }
  | { type: 'rod'; given: Loc; ask: Loc }
  | { type: 'photon'; given: Loc; ask: Loc }
  | { type: 'sources'; a: Loc; b: Loc }
  | { type: 'atom' }
  | { type: 'vacuum' }
  | { type: 'signal'; form: 'am' | 'fm' }
  | { type: 'shield'; source: Loc };

export interface SpecTask {
  kind: TaskKind;
  level: 'basic' | 'advanced';
  text: Loc;
  /** bei Auswahlaufgaben die Nummer ab 1, sonst die gesuchte Zahl */
  answer: number;
  /** zulässige relative Abweichung (0 = genau) */
  tol: number;
  choices: Loc[] | null;
  unit: string;
  solution: Loc;
  /** Passende Fotos, die die Lösung nicht verraten. */
  photos: ImageKey[];
  sketch: Sketch;
}

type Body = Omit<SpecTask, 'kind' | 'level'>;
type Rand = () => number;

function rng(seed: number): Rand {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T>(xs: readonly T[], r: Rand): T => xs[Math.floor(r() * xs.length)]!;

/** Zahl mit Dezimalkomma (de) bzw. Punkt (en). */
export function numText(x: number, lang: 'de' | 'en', d = 2): string {
  const s = String(Math.round(x * 10 ** d) / 10 ** d);
  return lang === 'de' ? s.replace('.', ',') : s;
}

const t = (de: string, en: string): Loc => ({ de, en });
const same = (s: string): Loc => t(s, s);
/** Zweisprachiger Text aus einer Funktion; `n` formatiert in der jeweiligen Sprache. */
const both = (f: (lang: 'de' | 'en', n: (x: number, d?: number) => string) => string): Loc => ({
  de: f('de', (x, d) => numText(x, 'de', d)),
  en: f('en', (x, d) => numText(x, 'en', d)),
});

const REGION_NAMES: Record<RegionId, Loc> = {
  radio: t('Radiowellen', 'radio waves'),
  micro: t('Mikrowellen', 'microwaves'),
  ir: t('Infrarot', 'infrared'),
  visible: t('sichtbares Licht', 'visible light'),
  uv: t('Ultraviolett', 'ultraviolet'),
  xray: t('Röntgenstrahlung', 'X-rays'),
  gamma: t('Gammastrahlung', 'gamma rays'),
};

/** Zahlenaufgabe. */
function num(text: Loc, answer: number, unit: string, solution: Loc, photos: ImageKey[], sketch: Sketch, tol = 0.02): Body {
  return { text, answer, tol, choices: null, unit, solution, photos, sketch };
}

/** Auswahlaufgabe; `right` ist die richtige Möglichkeit, die Reihenfolge wird gemischt. */
function choose(text: Loc, right: Loc, wrong: Loc[], solution: Loc, photos: ImageKey[], sketch: Sketch, r: Rand): Body {
  const choices = [right, ...wrong];
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [choices[i], choices[j]] = [choices[j]!, choices[i]!];
  }
  return { text, answer: choices.indexOf(right) + 1, tol: 0, choices, unit: '', solution, photos, sketch };
}

const MAKERS: Record<TaskKind, (r: Rand) => Body> = {
  freq(r) {
    const [lam, label] = pick(
      [
        [3, '3 m'],
        [0.12, '12 cm'],
        [300, '300 m'],
        [1.5, '1,5 m'],
        [0.6, '60 cm'],
      ] as [number, string][],
      r,
    );
    const mhz = C / lam / 1e6;
    const en = label.replace(',', '.');
    return num(
      t(`Eine Funkwelle hat die Wellenlänge ${label}. Wie groß ist ihre Frequenz in MHz? (c = 3 · 10⁸ m/s)`, `A radio signal has a wavelength of ${en}. What is its frequency in MHz? (c = 3 · 10⁸ m/s)`),
      mhz,
      'MHz',
      both((l, n) => (l === 'de' ? `f = c : λ = 3 · 10⁸ m/s : ${label} = ${n(mhz, 1)} MHz` : `f = c / λ = 3 · 10⁸ m/s / ${en} = ${n(mhz, 1)} MHz`)),
      ['radio'],
      { type: 'wave', given: t(`λ = ${label}`, `λ = ${en}`), ask: same('f = ?') },
    );
  },
  region(r) {
    const items: [Loc, RegionId, ImageKey][] = [
      [t('Eine Kamera macht nachts Menschen sichtbar, weil sie warm sind.', 'A camera makes people visible at night because they are warm.'), 'ir', 'thermal'],
      [t('Beim Zahnarzt entsteht eine Aufnahme, auf der man die Zahnwurzeln sieht.', 'The dentist takes a picture that shows the roots of the teeth.'), 'xray', 'camera'],
      [t('Sonnencreme schützt vor dieser Strahlung.', 'Sunscreen protects against this radiation.'), 'uv', 'cream'],
      [t('Ein Radargerät bestimmt mit Zentimeterwellen den Abstand eines Flugzeugs.', 'A radar set uses waves a few centimetres long to find the distance of an aeroplane.'), 'micro', 'plane'],
      [t('Ein Prisma zerlegt Sonnenlicht in alle Farben, die wir sehen.', 'A prism splits sunlight into all the colours we see.'), 'visible', 'prism'],
      [t('Ein Sender überträgt Musik auf 100 MHz.', 'A station broadcasts music at 100 MHz.'), 'radio', 'radio'],
    ];
    const [text, reg, photo] = pick(items, r);
    const opts: RegionId[] = ['radio', 'micro', 'ir', 'visible', 'uv', 'xray'];
    const name = REGION_NAMES[reg];
    return {
      text: t(`Welcher Bereich des Spektrums ist gemeint? „${text.de}“`, `Which part of the spectrum is meant? “${text.en}”`),
      answer: opts.indexOf(reg) + 1,
      tol: 0,
      choices: opts.map((o) => REGION_NAMES[o]),
      unit: '',
      solution: t(`${name.de}.`, `${name.en[0]!.toUpperCase()}${name.en.slice(1)}.`),
      photos: [photo],
      sketch: { type: 'band' },
    };
  },
  lambda(r) {
    const [f, de, en, photo] = pick(
      [
        [2.4e9, '2,4 GHz', '2.4 GHz', 'router'],
        [100e6, '100 MHz', '100 MHz', 'radio'],
        [5e9, '5 GHz', '5 GHz', 'router'],
        [900e6, '900 MHz', '900 MHz', 'phone'],
      ] as [number, string, string, ImageKey][],
      r,
    );
    const cm = (C / f) * 100;
    return num(
      t(`Wie lang ist eine Welle mit ${de} in cm? (c = 3 · 10⁸ m/s)`, `How long in cm is a wave at ${en}? (c = 3 · 10⁸ m/s)`),
      cm,
      'cm',
      both((l, n) => (l === 'de' ? `λ = c : f = ${n(cm / 100, 3)} m = ${n(cm, 1)} cm` : `λ = c / f = ${n(cm / 100, 3)} m = ${n(cm, 1)} cm`)),
      [photo],
      { type: 'wave', given: t(`f = ${de}`, `f = ${en}`), ask: same('λ = ?') },
    );
  },
  photon(r) {
    const [nm, photo] = pick(
      [
        [500, 'led'],
        [620, 'bulb'],
        [250, 'uvlamp'],
        [940, 'remote'],
      ] as [number, ImageKey][],
      r,
    );
    const eV = HC / nm;
    return num(
      t(`Wie viel Energie in eV hat ein Photon mit λ = ${nm} nm? (h · c ≈ 1240 eV · nm)`, `How much energy in eV does a photon with λ = ${nm} nm carry? (h · c ≈ 1240 eV · nm)`),
      eV,
      'eV',
      both((l, n) => `E = h · c ${l === 'de' ? ':' : '/'} λ ≈ 1240 eV · nm ${l === 'de' ? ':' : '/'} ${nm} nm ≈ ${n(eV, 2)} eV`),
      [photo],
      { type: 'photon', given: same(`λ = ${nm} nm`), ask: same('E = ?') },
    );
  },
  time(r) {
    const [id, photo, name] = pick(
      [
        ['mond', 'moon', t('den Mond (384 400 km)', 'the Moon (384 400 km)')],
        ['gps', 'gpssat', t('einen GPS-Satelliten (20 200 km)', 'a GPS satellite (20 200 km)')],
        ['geo', 'dish', t('einen Fernsehsatelliten (35 786 km)', 'a TV satellite (35 786 km)')],
        ['sonne', 'sun', t('die Sonne (149,6 Mio. km)', 'the Sun (149.6 million km)')],
      ] as [TargetId, ImageKey, Loc][],
      r,
    );
    const d = TARGETS[id].d;
    const s = d / C;
    return num(
      t(`Wie viele Sekunden braucht ein Funksignal, um ${name.de} zu erreichen? (c = 3 · 10⁸ m/s)`, `How many seconds does a radio signal take to reach ${name.en}? (c = 3 · 10⁸ m/s)`),
      s,
      's',
      both((l, n) => `t = s ${l === 'de' ? ':' : '/'} c ≈ ${n(s, s < 1 ? 3 : 1)} s`),
      [photo],
      { type: 'distance', to: TARGETS[id].name, given: t(`s = ${id === 'sonne' ? '149,6 Mio.' : id === 'mond' ? '384 400' : id === 'gps' ? '20 200' : '35 786'} km`, `s = ${id === 'sonne' ? '149.6 million' : id === 'mond' ? '384 400' : id === 'gps' ? '20 200' : '35 786'} km`), ask: same('t = ?'), round: false },
      0.03,
    );
  },
  dipole(r) {
    const mhz = pick([100, 150, 300, 500], r);
    const lam = C / (mhz * 1e6);
    const cm = (lam / 2) * 100;
    return num(
      t(`Wie lang in cm muss ein Halbwellendipol für ${mhz} MHz ungefähr sein? (c = 3 · 10⁸ m/s, ohne Verkürzung)`, `About how long in cm must a half-wave dipole be for ${mhz} MHz? (c = 3 · 10⁸ m/s, without shortening)`),
      cm,
      'cm',
      both((_, n) => `λ = ${n(lam, 2)} m, L = λ/2 = ${n(cm, 0)} cm`),
      ['yagi', 'dipolekit'],
      { type: 'rod', given: same(`f = ${mhz} MHz`), ask: same('L = ?') },
    );
  },
  energy(r) {
    const pairs: [RegionId, RegionId, ImageKey[]][] = [
      ['uv', 'ir', ['sun', 'remote']],
      ['xray', 'visible', ['xray', 'bulb']],
      ['micro', 'visible', ['mikro', 'led']],
      ['radio', 'uv', ['radio', 'uvlamp']],
    ];
    const [a, b, photos] = pick(pairs, r);
    const center: Record<RegionId, number> = { radio: 1, micro: 1e-2, ir: 1e-5, visible: 5.5e-7, uv: 2e-7, xray: 1e-10, gamma: 1e-12 };
    return {
      text: t(`Welche Strahlung hat die energiereicheren Photonen: ${REGION_NAMES[a].de} oder ${REGION_NAMES[b].de}?`, `Which radiation has the more energetic photons: ${REGION_NAMES[a].en} or ${REGION_NAMES[b].en}?`),
      answer: center[a] < center[b] ? 1 : 2,
      tol: 0,
      choices: [REGION_NAMES[a], REGION_NAMES[b]],
      unit: '',
      solution: t('Kürzere Wellenlänge heißt höhere Frequenz und damit mehr Energie pro Photon (E = h · f).', 'Shorter wavelength means higher frequency and so more energy per photon (E = h · f).'),
      photos,
      sketch: { type: 'sources', a: REGION_NAMES[a], b: REGION_NAMES[b] },
    };
  },
  ionize(r) {
    const harmless: Loc[] = [t('WLAN mit 2,4 GHz', 'Wi-Fi at 2.4 GHz'), t('grünes Licht mit 550 nm', 'green light at 550 nm'), t('UV-A mit 365 nm', 'UV-A at 365 nm'), t('Infrarot mit 940 nm', 'infrared at 940 nm'), t('UKW-Funk mit 100 MHz', 'FM radio at 100 MHz')];
    const hard: Loc[] = [t('Röntgenstrahlung mit 0,1 nm', 'X-rays at 0.1 nm'), t('Gammastrahlung mit 1 pm', 'gamma rays at 1 pm'), t('fernes UV mit 50 nm', 'far UV at 50 nm')];
    const right = pick(hard, r);
    const pool = [...harmless];
    const wrong = [0, 1, 2].map(() => pool.splice(Math.floor(r() * pool.length), 1)[0]!);
    return choose(
      t('Welche dieser Strahlungen ionisiert? (Grenze: etwa 10 eV pro Photon)', 'Which of these radiations is ionising? (limit: about 10 eV per photon)'),
      right,
      wrong,
      t(`Nur ${right.de}: E = h · c : λ liegt über 10 eV. Die anderen Photonen haben weniger.`, `Only ${right.en}: E = h · c / λ is above 10 eV. The other photons carry less.`),
      ['geiger'],
      { type: 'atom' },
      r,
    );
  },
  myth(r) {
    const sets: [Loc, Loc[], Loc, ImageKey][] = [
      [
        t('Radiowellen laufen auch durch den leeren Weltraum.', 'Radio waves also travel through empty space.'),
        [t('Radiowellen sind Schallwellen mit sehr hoher Frequenz.', 'Radio waves are sound waves of very high frequency.'), t('Radiowellen brauchen Luft, um sich auszubreiten.', 'Radio waves need air to spread.')],
        t('Elektromagnetische Wellen brauchen kein Medium; Schall dagegen schon.', 'Electromagnetic waves need no medium, sound does.'),
        'radio',
      ],
      [
        t('Im Vakuum sind Gammastrahlung und Radiowellen gleich schnell.', 'In a vacuum gamma rays and radio waves are equally fast.'),
        [t('Gammastrahlung ist schneller, weil ihre Wellenlänge kürzer ist.', 'Gamma rays are faster because their wavelength is shorter.'), t('Radiowellen sind schneller, weil ihre Wellenlänge größer ist.', 'Radio waves are faster because their wavelength is longer.')],
        t('Alle elektromagnetischen Wellen haben im Vakuum die Geschwindigkeit c; sie unterscheiden sich in λ und f.', 'All electromagnetic waves travel at c in a vacuum; they differ in λ and f.'),
        'stars',
      ],
      [
        t('Ein WLAN-Router ist nicht radioaktiv.', 'A Wi-Fi router is not radioactive.'),
        [t('Alles, was Strahlung aussendet, ist radioaktiv.', 'Everything that sends out radiation is radioactive.'), t('Nach dem Röntgen sendet der Körper weiter Strahlung aus.', 'After an X-ray the body keeps sending out radiation.')],
        t('Radioaktiv sind Stoffe mit instabilen Atomkernen. Der Router sendet nur Mikrowellen aus.', 'Substances with unstable atomic nuclei are radioactive. The router only sends out microwaves.'),
        'router',
      ],
      [
        t('Fensterglas lässt Licht durch, hält aber fast die ganze UV-B-Strahlung zurück.', 'Window glass lets light through but holds back almost all UV-B.'),
        [t('Glas lässt jede elektromagnetische Welle durch.', 'Glass lets every electromagnetic wave through.'), t('Glas hält außer Licht alle Wellen zurück.', 'Glass holds back every wave except light.')],
        t('Glas ist für Licht und Funk durchsichtig, für UV-B und Wärmestrahlung weitgehend nicht.', 'Glass is transparent to light and radio, largely not to UV-B and thermal radiation.'),
        'window',
      ],
      [
        t('Handystrahlung ionisiert nicht; sie kann Gewebe nur erwärmen.', 'Phone radiation does not ionise; it can only warm tissue.'),
        [t('Handystrahlung ionisiert, weil das Handy sehr viele Photonen sendet.', 'Phone radiation ionises because the phone sends very many photons.'), t('Mehr Sendeleistung macht aus Mikrowellen ionisierende Strahlung.', 'More transmitting power turns microwaves into ionising radiation.')],
        t('Zum Ionisieren zählt die Energie eines Photons, nicht die Zahl der Photonen.', 'For ionisation the energy of one photon counts, not the number of photons.'),
        'phone',
      ],
    ];
    const [right, wrong, why, photo] = pick(sets, r);
    return choose(t('Welche Aussage stimmt?', 'Which statement is true?'), right, wrong, why, [photo], { type: 'vacuum' }, r);
  },
  mod(r) {
    const form = pick(['am', 'fm'] as const, r);
    const right = form === 'am' ? t('Amplitudenmodulation (AM)', 'amplitude modulation (AM)') : t('Frequenzmodulation (FM)', 'frequency modulation (FM)');
    const other = form === 'am' ? t('Frequenzmodulation (FM)', 'frequency modulation (FM)') : t('Amplitudenmodulation (AM)', 'amplitude modulation (AM)');
    return choose(
      t('Die Skizze zeigt ein Funksignal mit aufgeprägtem Ton. Welche Modulation ist das?', 'The sketch shows a radio signal carrying audio. Which modulation is it?'),
      right,
      [other],
      form === 'am'
        ? t('Die Höhe der Schwingung schwankt, die Frequenz bleibt gleich: AM.', 'The height of the oscillation varies, the frequency stays the same: AM.')
        : t('Die Höhe bleibt gleich, die Schwingungen liegen mal dicht, mal weit: FM.', 'The height stays the same, the oscillations are now dense, now wide: FM.'),
      ['radio', 'speaker'],
      { type: 'signal', form },
      r,
    );
  },
  echo(r) {
    const us = pick([2, 10, 20, 100], r);
    const m = (C * us * 1e-6) / 2;
    return num(
      t(`Ein Radargerät empfängt das Echo eines Flugzeugs ${us} µs nach dem Senden. Wie weit ist das Flugzeug in m entfernt? (c = 3 · 10⁸ m/s)`, `A radar set receives the echo of an aeroplane ${us} µs after sending. How far away is the aeroplane in m? (c = 3 · 10⁸ m/s)`),
      m,
      'm',
      both((l, n) => (l === 'de' ? `Hin und zurück: s = c · t : 2 = 3 · 10⁸ m/s · ${us} µs : 2 = ${n(m, 0)} m` : `There and back: s = c · t / 2 = 3 · 10⁸ m/s · ${us} µs / 2 = ${n(m, 0)} m`)),
      ['radar', 'plane'],
      { type: 'distance', to: t('Flugzeug', 'aeroplane'), given: t(`Echo nach ${us} µs`, `echo after ${us} µs`), ask: same('s = ?'), round: true },
    );
  },
  shield(r) {
    const sets: [Loc, Loc, Loc[], Loc, ImageKey, Loc][] = [
      [
        t('Du willst im Sonnenschein hinaussehen, aber die UV-B-Strahlung abhalten. Was passt?', 'You want to look out into the sunshine but keep the UV-B out. What fits?'),
        t('eine Scheibe Fensterglas', 'a pane of window glass'),
        [t('ein Aluminiumblech', 'an aluminium sheet'), t('eine Bleiplatte', 'a lead plate')],
        t('Fensterglas ist für Licht durchsichtig, UV-B kommt kaum durch. Die Metalle halten auch das Licht ab.', 'Window glass is transparent to light while UV-B hardly gets through. The metals block the light as well.'),
        'sun',
        t('Sonne', 'Sun'),
      ],
      [
        t('Was schwächt Röntgenstrahlung am stärksten?', 'What weakens X-rays the most?'),
        t('5 mm Blei', '5 mm of lead'),
        [t('1 mm Aluminium', '1 mm of aluminium'), t('4 mm Fensterglas', '4 mm of window glass')],
        t('Blei hat eine sehr große Dichte und Ordnungszahl; schon wenige Millimeter halten fast alles zurück.', 'Lead has a very high density and atomic number; a few millimetres hold back almost everything.'),
        'xray',
        t('Röntgenröhre', 'X-ray tube'),
      ],
      [
        t('Womit kannst du Radiowellen von einem Empfänger fernhalten?', 'What keeps radio waves away from a receiver?'),
        t('mit einer geschlossenen Metallhülle', 'with a closed metal shell'),
        [t('mit einer Glasglocke', 'with a glass dome'), t('mit einem Karton', 'with a cardboard box')],
        t('Metall spiegelt Funkwellen und lässt im Inneren fast nichts übrig (Faraday-Käfig). Glas und Karton lassen sie durch.', 'Metal reflects radio waves and leaves almost nothing inside (Faraday cage). Glass and cardboard let them through.'),
        'radio',
        t('Sender', 'transmitter'),
      ],
    ];
    const [text, right, wrong, why, photo, source] = pick(sets, r);
    return choose(text, right, wrong, why, [photo], { type: 'shield', source }, r);
  },
};

/** Übungsaufgabe Nummer n (gleiche Nummer → gleiche Aufgabe). */
export function makeTask(n: number): SpecTask {
  const i = Math.max(1, Math.min(MAX_TASK, Math.round(Number.isFinite(n) ? n : 1)));
  const kind = KINDS[(i - 1) % TASK_COUNT]!;
  return { kind, level: LEVELS[kind], ...MAKERS[kind](rng(i * 53 + 17)) };
}

/** Antwort prüfen: null bei unlesbarer Eingabe. */
export function checkTask(task: SpecTask, input: string): boolean | null {
  input = joinThousands(input, task.answer);
  const s = input
    .trim()
    .replace(/\s/g, '')
    .replace(',', '.')
    .replace(/[a-zA-ZµΩ]+$/, '');
  if (!/^\d*\.?\d+$/.test(s)) return null;
  const x = Number(s);
  if (task.tol === 0) return x === task.answer;
  return Math.abs(x - task.answer) <= task.tol * Math.abs(task.answer) + 1e-9;
}
