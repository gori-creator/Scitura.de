/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { seededRandom } from '../../../sim-core';
import { amplitudeFactor, angleForShare, brewster, chain, cinemaEye, malus } from './model';
import type { ImageKey } from './tiles';

export type Loc = { de: string; en: string };
type Lang = 'de' | 'en';
export type TaskKind = 'malus' | 'amplitude' | 'crossed' | 'angle' | 'wave' | 'chain' | 'brewster' | 'glare' | 'lcd' | 'sky' | 'glasses' | 'ghost';

/** Reihenfolge der Aufgabenarten: abwechselnd Grundniveau und erhöhtes Niveau. */
export const KINDS: readonly TaskKind[] = ['malus', 'amplitude', 'crossed', 'angle', 'wave', 'chain', 'brewster', 'glare', 'lcd', 'sky', 'glasses', 'ghost'];

/** Skizze zur Aufgabe; sie zeigt nur, was im Aufgabentext steht, nie das Ergebnis. */
export type Sketch =
  | { type: 'filters'; angles: readonly number[]; unpolarised: boolean; unknownLast?: boolean; glass?: boolean }
  | { type: 'brewster' }
  | { type: 'reflect' }
  | { type: 'rope'; wave: 'light' | 'sound' | 'radio' | 'rope' | 'spring' }
  | { type: 'lcd'; on: boolean }
  | { type: 'sky' }
  | { type: 'head'; tilt: number }
  | { type: 'glasses' };

export interface PolTask {
  kind: TaskKind;
  level: 'basic' | 'advanced';
  text: Loc;
  /** Zahl in `unit` bzw. Nummer der richtigen Antwort (ab 1). */
  answer: number;
  /** zulässige absolute Abweichung (0 = genau) */
  tol: number;
  unit: string;
  choices: Loc[] | null;
  solution: Loc;
  photos: ImageKey[];
  sketch: Sketch;
}

type Body = Omit<PolTask, 'kind' | 'level'>;
type Rand = () => number;

const pick = <T>(xs: readonly T[], r: Rand): T => xs[Math.floor(r() * xs.length)]!;
const txt = (de: string, en: string): Loc => ({ de, en });
const both = (f: (l: Lang) => string): Loc => ({ de: f('de'), en: f('en') });

/** Zahl mit Dezimalkomma (de) bzw. Punkt (en), ohne überflüssige Nullen. */
export function numText(x: number, lang: Lang, d = 1): string {
  const s = String(Math.round(x * 10 ** d) / 10 ** d);
  return lang === 'de' ? s.replace('.', ',') : s;
}

function shuffle<T>(list: readonly T[], r: Rand): T[] {
  const out = [...list];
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
  photos: ImageKey[];
  sketch: Sketch;
}

function concept(c: Concept, r: Rand): Body {
  const options = shuffle([c.right, ...c.wrong], r);
  return { text: c.q, choices: options, answer: options.indexOf(c.right) + 1, tol: 0, unit: '', solution: c.why, photos: c.photos, sketch: c.sketch };
}

const DARK = txt('Dunkelheit (ideale Filter)', 'darkness (ideal filters)');
const HALF = txt('die halbe Helligkeit des Lichts hinter dem ersten Filter', 'half the brightness behind the first filter');
const QUARTER = txt('ein Viertel der Helligkeit hinter dem ersten Filter', 'a quarter of the brightness behind the first filter');
const FULL = txt('die volle Helligkeit hinter dem ersten Filter', 'the full brightness behind the first filter');

const CROSSED: readonly Concept[] = [
  {
    q: txt('Zwei ideale Polarisationsfilter sind gekreuzt. Dazwischen wird eine klare Glasplatte gestellt. Was kommt hinter dem zweiten Filter an?', 'Two ideal polarising filters are crossed. A clear glass pane is put between them. What arrives behind the second filter?'),
    right: DARK,
    wrong: [HALF, QUARTER, FULL],
    why: txt('Klares Glas ändert die Schwingungsrichtung nicht. Das Licht trifft weiter unter 90° auf das zweite Filter.', 'Clear glass does not change the direction of oscillation. The light still meets the second filter at 90°.'),
    photos: ['film', 'glassstack'],
    sketch: { type: 'filters', angles: [0, 90], unpolarised: true, glass: true },
  },
  {
    q: txt('Zwei ideale Filter sind gekreuzt (0° und 90°). Dazwischen kommt ein drittes mit 45°. Was kommt jetzt an?', 'Two ideal filters are crossed (0° and 90°). A third one at 45° is put between them. What arrives now?'),
    right: QUARTER,
    wrong: [DARK, HALF, FULL],
    why: txt('cos² 45° · cos² 45° = 0,25: Jedes Filter lässt die Hälfte des Lichts davor durch.', 'cos² 45° · cos² 45° = 0.25: each filter passes half of the light in front of it.'),
    photos: ['film', 'lamp'],
    sketch: { type: 'filters', angles: [0, 45, 90], unpolarised: true },
  },
  {
    q: txt('Zwei ideale Filter sind gekreuzt (0° und 90°). Dazwischen kommt ein drittes mit 0°. Was kommt jetzt an?', 'Two ideal filters are crossed (0° and 90°). A third one at 0° is put between them. What arrives now?'),
    right: DARK,
    wrong: [HALF, QUARTER, FULL],
    why: txt('Das mittlere Filter dreht nichts. Zum letzten Filter bleiben es 90°, also cos² 90° = 0.', 'The middle filter rotates nothing. To the last filter it is still 90°, so cos² 90° = 0.'),
    photos: ['film', 'lamp'],
    sketch: { type: 'filters', angles: [0, 0, 90], unpolarised: true },
  },
];

const WAVES: readonly { w: Loc; yes: boolean; wave: 'light' | 'sound' | 'radio' | 'rope' | 'spring'; photo: ImageKey[] }[] = [
  { w: txt('Licht', 'light'), yes: true, wave: 'light', photo: ['lamp', 'film'] },
  { w: txt('Schall in Luft', 'sound in air'), yes: false, wave: 'sound', photo: ['speaker', 'fork'] },
  { w: txt('eine Radiowelle', 'a radio wave'), yes: true, wave: 'radio', photo: ['antenna', 'radio'] },
  { w: txt('eine Seilwelle, bei der das Seil quer ausgelenkt wird,', 'a wave on a rope displaced sideways'), yes: true, wave: 'rope', photo: ['rope'] },
  { w: txt('eine Stauchungswelle in einer langen Schraubenfeder', 'a compression wave in a long coil spring'), yes: false, wave: 'spring', photo: ['fork', 'speaker'] },
];

const GLASSES: readonly Concept[] = [
  {
    q: txt('Warum sieht man mit einer Polarisationsbrille in einen See hinein, mit einer gleich dunklen grauen Brille aber kaum besser?', 'Why can you see into a lake with polarising sunglasses but hardly better with equally dark grey ones?'),
    right: txt('die Polfilter schwächen die gespiegelte Blendung stärker als das Licht vom Grund', 'the polarisers weaken the reflected glare more than the light from the bottom'),
    wrong: [txt('die Polfilter sind dunkler als graue Gläser', 'polarisers are darker than grey lenses'), txt('die Polfilter machen das Wasser durchsichtiger', 'polarisers make the water more transparent'), txt('graue Gläser lassen die Blendung heller erscheinen', 'grey lenses make the glare brighter')],
    why: txt('Grau schwächt alles gleich. Das Polfilter sperrt vor allem die waagerechte Schwingung, die in der Spiegelung überwiegt.', 'Grey weakens everything equally. The polariser mainly blocks the horizontal oscillation that dominates the reflection.'),
    photos: ['glasses', 'fish'],
    sketch: { type: 'glasses' },
  },
  {
    q: txt('Welche Durchlassrichtung haben die Gläser einer Polarisations-Sonnenbrille gegen Spiegelungen auf Wasser?', 'Which transmission direction do polarising sunglasses against glare on water have?'),
    right: txt('senkrecht (von oben nach unten)', 'vertical'),
    wrong: [txt('waagerecht', 'horizontal'), txt('unter 45°', 'at 45°'), txt('die Richtung spielt keine Rolle', 'the direction does not matter')],
    why: txt('Die Spiegelung an waagerechten Flächen schwingt überwiegend waagerecht; senkrecht stehende Durchlassrichtung sperrt sie.', 'Reflections off horizontal surfaces oscillate mainly horizontally; a vertical transmission direction blocks them.'),
    photos: ['glasses', 'lake'],
    sketch: { type: 'glasses' },
  },
  {
    q: txt('Man hält eine Polarisationsbrille vor einen LCD-Bildschirm und dreht sie langsam. Was passiert?', 'You hold polarising sunglasses in front of an LCD screen and turn them slowly. What happens?'),
    right: txt('das Bild wird heller und dunkler', 'the image gets brighter and darker'),
    wrong: [txt('das Bild bleibt gleich hell', 'the image stays equally bright'), txt('das Bild wird seitenverkehrt', 'the image is mirrored'), txt('die Farben kehren sich dauerhaft um', 'the colours are inverted permanently')],
    why: txt('Der Bildschirm sendet polarisiertes Licht aus. Beim Drehen ändert sich der Winkel zur Durchlassrichtung (Gesetz von Malus).', 'The screen emits polarised light. Turning changes the angle to the transmission direction (Malus’s law).'),
    photos: ['monitor', 'glasses'],
    sketch: { type: 'glasses' },
  },
];

const LCD: readonly Concept[] = [false, true].flatMap((on): Concept[] => [
  {
    q: on
      ? txt('Ein LCD-Bildpunkt liegt zwischen gekreuzten Filtern. Am Flüssigkristall liegt die volle Spannung. Ist der Bildpunkt hell oder dunkel?', 'An LCD pixel sits between crossed filters. The full voltage is applied to the liquid crystal. Is the pixel bright or dark?')
      : txt('Ein LCD-Bildpunkt liegt zwischen gekreuzten Filtern. Am Flüssigkristall liegt keine Spannung. Ist der Bildpunkt hell oder dunkel?', 'An LCD pixel sits between crossed filters. No voltage is applied to the liquid crystal. Is the pixel bright or dark?'),
    right: on ? txt('dunkel', 'dark') : txt('hell', 'bright'),
    wrong: [on ? txt('hell', 'bright') : txt('dunkel', 'dark')],
    why: on
      ? txt('Mit Spannung richten sich die Moleküle aus und drehen nicht mehr: Das zweite Filter sperrt.', 'With voltage the molecules line up and no longer twist: the second filter blocks.')
      : txt('Ohne Spannung dreht der Kristall die Schwingungsrichtung um 90°, das Licht passt durch das zweite Filter.', 'Without voltage the crystal twists the direction by 90°, so the light passes the second filter.'),
    photos: ['watch', 'phone'],
    sketch: { type: 'lcd', on },
  },
]);

const BODY: Record<TaskKind, (r: Rand) => Body> = {
  malus(r) {
    const d = pick([30, 45, 60], r);
    const pc = malus(d) * 100;
    return {
      text: both((l) =>
        l === 'de'
          ? `Linear polarisiertes Licht trifft auf ein ideales Filter, dessen Durchlassrichtung um ${d}° gegen die Schwingungsrichtung gedreht ist. Wie viel Prozent der Intensität kommen durch?`
          : `Linearly polarised light hits an ideal filter whose transmission direction is turned by ${d}° against the oscillation. What percentage of the intensity gets through?`,
      ),
      answer: pc,
      tol: 1,
      unit: '%',
      choices: null,
      solution: both((l) => `cos²(${d}°) = ${numText(pc / 100, l, 2)} → ${numText(pc, l, 0)}\u00A0%`),
      photos: ['film', 'lamp'],
      sketch: { type: 'filters', angles: [d], unpolarised: false },
    };
  },
  amplitude(r) {
    const d = pick([30, 45, 60], r);
    const pc = amplitudeFactor(d) * 100;
    return {
      text: both((l) =>
        l === 'de'
          ? `Die Durchlassrichtung eines idealen Analysators ist um ${d}° gegen die Schwingung gedreht. Auf wie viel Prozent sinkt die Amplitude des elektrischen Feldes (nicht die Intensität)?`
          : `The transmission direction of an ideal analyser is turned by ${d}° against the oscillation. To what percentage does the amplitude of the electric field (not the intensity) drop?`,
      ),
      answer: pc,
      tol: 1,
      unit: '%',
      choices: null,
      solution: both((l) =>
        l === 'de'
          ? `E = E₀ · cos ${d}° ≈ ${numText(pc / 100, l, 3)} · E₀, also ${numText(pc, l)}\u00A0%. Die Intensität ist das Quadrat: ${numText(malus(d) * 100, l, 0)}\u00A0%.`
          : `E = E₀ · cos ${d}° ≈ ${numText(pc / 100, l, 3)} · E₀, so ${numText(pc, l)}\u00A0%. The intensity is the square: ${numText(malus(d) * 100, l, 0)}\u00A0%.`,
      ),
      photos: ['film', 'lamp'],
      sketch: { type: 'filters', angles: [d], unpolarised: false },
    };
  },
  crossed: (r) => concept(pick(CROSSED, r), r),
  angle(r) {
    const p = pick([75, 50, 25, 10], r);
    const d = angleForShare(p / 100);
    return {
      text: both((l) =>
        l === 'de'
          ? `Hinter einem idealen Analysator sollen nur ${p}\u00A0% der Intensität des linear polarisierten Lichts ankommen. Um wie viel Grad (zwischen 0° und 90°) muss er gegen die Schwingungsrichtung gedreht werden?`
          : `Only ${p}\u00A0% of the intensity of the linearly polarised light should arrive behind an ideal analyser. By how many degrees (between 0° and 90°) must it be turned against the oscillation?`,
      ),
      answer: d,
      tol: 0.6,
      unit: '°',
      choices: null,
      solution: both((l) => `cos² θ = ${numText(p / 100, l, 2)} → cos θ ≈ ${numText(Math.sqrt(p / 100), l, 3)} → θ ≈ ${numText(d, l)}°`),
      photos: ['camfilter'],
      sketch: { type: 'filters', angles: [0], unpolarised: false, unknownLast: true },
    };
  },
  wave(r) {
    const it = pick(WAVES, r);
    return concept(
      {
        q: both((l) => (l === 'de' ? `Lässt sich ${it.w.de} polarisieren?` : `Can ${it.w.en} be polarised?`)),
        right: it.yes ? txt('ja, es ist eine Querwelle', 'yes, it is a transverse wave') : txt('nein, es ist eine Längswelle', 'no, it is a longitudinal wave'),
        wrong: [it.yes ? txt('nein, es ist eine Längswelle', 'no, it is a longitudinal wave') : txt('ja, es ist eine Querwelle', 'yes, it is a transverse wave')],
        why: txt('Nur Querwellen haben eine Schwingungsrichtung quer zur Ausbreitung, die ein Filter oder Spalt auswählen kann.', 'Only transverse waves have a direction of oscillation across the direction of travel that a filter or slit can select.'),
        photos: it.photo,
        sketch: { type: 'rope', wave: it.wave },
      },
      r,
    );
  },
  chain(r) {
    const m = pick([30, 45, 60], r);
    const i = chain([0, m, 90]) * 100;
    return {
      text: both((l) =>
        l === 'de'
          ? `Unpolarisiertes Licht geht durch drei ideale Filter mit 0°, ${m}° und 90°. Wie viel Prozent der ursprünglichen Intensität kommen am Ende an?`
          : `Unpolarised light passes three ideal filters at 0°, ${m}° and 90°. What percentage of the original intensity arrives at the end?`,
      ),
      answer: i,
      tol: 0.5,
      unit: '%',
      choices: null,
      solution: both((l) => `0${l === 'de' ? ',' : '.'}5 · cos²(${m}°) · cos²(${90 - m}°) ≈ ${numText(i / 100, l, 3)} → ${numText(i, l)}\u00A0%`),
      photos: ['film', 'lamp'],
      sketch: { type: 'filters', angles: [0, m, 90], unpolarised: true },
    };
  },
  brewster(r) {
    const [name, n, photo]: [Loc, number, ImageKey] = pick(
      [
        [txt('Wasser', 'water'), 1.33, 'lake'],
        [txt('Glas', 'glass'), 1.5, 'window'],
        [txt('Diamant', 'diamond'), 2.42, 'glassstack'],
      ] as [Loc, number, ImageKey][],
      r,
    );
    const b = brewster(n);
    return {
      text: both((l) =>
        l === 'de'
          ? `Unter welchem Einfallswinkel ist das an ${name.de} (n\u00A0=\u00A0${numText(n, l, 2)}) gespiegelte Licht vollständig polarisiert?`
          : `At which angle of incidence is light reflected from ${name.en} (n\u00A0=\u00A0${numText(n, l, 2)}) completely polarised?`,
      ),
      answer: b,
      tol: 1,
      unit: '°',
      choices: null,
      solution: both((l) => `tan θ = n = ${numText(n, l, 2)} → θ ≈ ${numText(b, l)}°`),
      photos: [photo],
      sketch: { type: 'brewster' },
    };
  },
  glare(r) {
    const [rs, rp] = pick(
      [
        [4.5, 1.2],
        [7.8, 0.4],
        [12.4, 1.6],
        [9.0, 3.0],
        [20.0, 5.0],
      ] as [number, number][],
      r,
    );
    const share = (rp / (rs + rp)) * 100;
    return {
      text: both((l) =>
        l === 'de'
          ? `Von unpolarisiertem Licht spiegelt eine Fläche ${numText(rs, l)}\u00A0% des s-Anteils (waagerecht) und ${numText(rp, l)}\u00A0% des p-Anteils. Wie viel Prozent der Spiegelung lässt eine ideale Polarisationsbrille (Durchlass senkrecht, nur p) durch?`
          : `A surface reflects ${numText(rs, l)}\u00A0% of the s part (horizontal) and ${numText(rp, l)}\u00A0% of the p part of unpolarised light. What percentage of the reflection do ideal polarising sunglasses (vertical, p only) let through?`,
      ),
      answer: share,
      tol: 1,
      unit: '%',
      choices: null,
      solution: both((l) => `R_p / (R_s + R_p) = ${numText(rp, l)} / ${numText(rs + rp, l)} ≈ ${numText(share, l)}\u00A0%`),
      photos: ['glasses', 'wetroad'],
      sketch: { type: 'reflect' },
    };
  },
  lcd: (r) => concept(pick(LCD, r), r),
  sky(r) {
    const P = pick([50, 60, 70, 75], r);
    const pc = (1 - P / 100) * 50;
    return {
      text: both((l) =>
        l === 'de'
          ? `Das Himmelslicht an einer Stelle ist zu ${P}\u00A0% polarisiert. Ein Fotograf dreht sein ideales Polfilter in die dunkelste Stellung. Wie viel Prozent des Himmelslichts kommen noch durch?`
          : `The skylight at one spot is ${P}\u00A0% polarised. A photographer turns an ideal polarising filter to the darkest position. What percentage of the skylight still gets through?`,
      ),
      answer: pc,
      tol: 0.5,
      unit: '%',
      choices: null,
      solution: both((l) =>
        l === 'de'
          ? `Unpolarisiert sind ${100 - P}\u00A0%, davon kommt die Hälfte durch: ${numText(pc, l)}\u00A0%. Der polarisierte Anteil wird ganz gesperrt.`
          : `${100 - P}\u00A0% is unpolarised, half of it passes: ${numText(pc, l)}\u00A0%. The polarised part is blocked completely.`,
      ),
      photos: ['camera', 'clouds'],
      sketch: { type: 'sky' },
    };
  },
  glasses: (r) => concept(pick(GLASSES, r), r),
  ghost(r) {
    const a = pick([10, 15, 20, 30], r);
    const pc = cinemaEye(a).ghost * 100;
    return {
      text: both((l) =>
        l === 'de'
          ? `Im 3D-Kino sind die Bilder für das linke und das rechte Auge linear und senkrecht zueinander polarisiert. Jemand neigt den Kopf um ${a}°. Wie viel Prozent der Intensität des falschen Bildes kommen durch jedes Glas?`
          : `In a 3D cinema the images for the two eyes are linearly polarised at right angles. Someone tilts their head by ${a}°. What percentage of the intensity of the wrong image passes each lens?`,
      ),
      answer: pc,
      tol: 0.5,
      unit: '%',
      choices: null,
      solution: both((l) =>
        l === 'de'
          ? `Zum falschen Bild steht das Glas jetzt unter ${90 - a}°: cos²(${90 - a}°) = sin²(${a}°) ≈ ${numText(pc, l)}\u00A0%`
          : `The lens is now at ${90 - a}° to the wrong image: cos²(${90 - a}°) = sin²(${a}°) ≈ ${numText(pc, l)}\u00A0%`,
      ),
      photos: ['cinema', 'projector'],
      sketch: { type: 'head', tilt: a },
    };
  },
};

/** Übungsaufgabe Nummer n (gleiche Nummer → gleiche Aufgabe). */
export function makeTask(n: number): PolTask {
  const k = Math.max(1, Math.round(n) || 1);
  const kind = KINDS[(k - 1) % KINDS.length]!;
  const rand = seededRandom(k * 61 + 29);
  // erste Zufallswerte verwerfen, sonst hängen benachbarte Nummern zusammen
  rand();
  rand();
  return { kind, level: KINDS.indexOf(kind) % 2 === 0 ? 'basic' : 'advanced', ...BODY[kind](rand) };
}

/** Antwort prüfen: null bei unlesbarer Eingabe. */
export function checkTask(task: PolTask, input: string): boolean | null {
  const s = input
    .trim()
    .replace(/\s/g, '')
    .replace(',', '.')
    .replace(/[%°a-zA-Z]+$/, '');
  if (!/^\d*\.?\d+$/.test(s)) return null;
  const x = Number(s);
  return Math.abs(x - task.answer) <= task.tol + 1e-9;
}
