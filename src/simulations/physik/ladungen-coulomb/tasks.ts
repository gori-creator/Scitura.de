/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom } from '../../../sim-core';
import { coulomb, E_CHARGE, rubCharge, stormDistance, type Material } from './model';

export type Loc = { de: string; en: string };
export type TaskKind = 'sign' | 'F' | 'rub' | 'r2' | 'skop' | 'Fr' | 'balloon' | 'count' | 'storm' | 'q3' | 'thunder' | 'induct';

/** Reihenfolge: abwechselnd Grundniveau und erhöhtes Niveau. */
export const KINDS: readonly TaskKind[] = ['sign', 'F', 'rub', 'r2', 'skop', 'Fr', 'balloon', 'count', 'storm', 'q3', 'thunder', 'induct'];
const BASIC: readonly TaskKind[] = ['sign', 'rub', 'skop', 'balloon', 'storm', 'thunder'];

/** Angaben für die Skizze zur Aufgabe (ohne die Lösung). */
export interface Sketch {
  q1?: number;
  q2?: number;
  r?: number;
  F?: number;
  factor?: number;
  seconds?: number;
  rod?: Material;
  cloth?: Material;
  sign?: 1 | -1;
}

export interface ChargeTask {
  kind: TaskKind;
  level: 'basic' | 'advanced';
  text: Loc;
  /** Zahl in `unit` bzw. Nummer der richtigen Antwort (ab 1). */
  answer: number;
  /** zulässige relative Abweichung (0 = genau) */
  tol: number;
  unit: string;
  choices: Loc[] | null;
  solution: Loc;
  sketch: Sketch;
}

type Body = Omit<ChargeTask, 'kind' | 'level'>;
type Rand = () => number;
type Lang = 'de' | 'en';

const pick = <T>(xs: readonly T[], r: Rand): T => xs[Math.floor(r() * xs.length)]!;
const txt = (de: string, en: string): Loc => ({ de, en });
const both = (f: (l: Lang) => string): Loc => ({ de: f('de'), en: f('en') });
const NB = '\u00A0';

/** Zahl mit höchstens d Nachkommastellen; Komma bzw. Punkt je Sprache. */
const n = (x: number, l: Lang, d = 2): string => formatNumber(Math.round(x * 10 ** d) / 10 ** d, l, { decimals: d });

function shuffle<T>(list: readonly T[], r: Rand): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const number = (answer: number, unit: string, text: Loc, solution: Loc, sketch: Sketch, tol = 0.02): Body => ({ answer, unit, text, solution, sketch, tol, choices: null });

interface Concept {
  q: Loc;
  right: Loc;
  wrong: Loc[];
  why: Loc;
  sketch?: Sketch;
}

function concept(c: Concept, r: Rand): Body {
  const options = shuffle([c.right, ...c.wrong], r);
  return { text: c.q, choices: options, answer: options.indexOf(c.right) + 1, tol: 0, unit: '', solution: c.why, sketch: c.sketch ?? {} };
}

const REPEL = txt('sie stoßen sich ab', 'they repel');
const ATTRACT = txt('sie ziehen sich an', 'they attract');
const NOTHING = txt('es wirkt keine Kraft', 'no force acts');

const word = (s: 1 | -1, l: Lang) => (s > 0 ? (l === 'de' ? 'positiv' : 'positive') : l === 'de' ? 'negativ' : 'negative');

function sign(r: Rand): Body {
  const a = pick([1, -1] as const, r);
  const b = pick([1, -1] as const, r);
  const same = a === b;
  return concept(
    {
      q: both((l) =>
        l === 'de'
          ? `Zwei Kugeln sind geladen: die linke ${word(a, l)}, die rechte ${word(b, l)}. Was passiert?`
          : `Two spheres are charged: the left one ${word(a, l)}, the right one ${word(b, l)}. What happens?`,
      ),
      right: same ? REPEL : ATTRACT,
      wrong: [same ? ATTRACT : REPEL, NOTHING],
      why: same ? txt('Gleichnamige Ladungen stoßen sich ab.', 'Like charges repel.') : txt('Ungleichnamige Ladungen ziehen sich an.', 'Unlike charges attract.'),
      sketch: { q1: a, q2: b },
    },
    r,
  );
}

const RUB_NAMES: Record<Material, Loc> = {
  hair: txt('Haaren', 'hair'),
  glass: txt('Glas', 'glass'),
  wool: txt('Wolle', 'wool'),
  silk: txt('Seide', 'silk'),
  paper: txt('Papier', 'paper'),
  wood: txt('Holz', 'wood'),
  amber: txt('Bernstein', 'amber'),
  rubber: txt('Gummi', 'rubber'),
  pvc: txt('Kunststoff', 'plastic'),
};

function rub(r: Rand): Body {
  const [a, b] = pick(
    [
      ['pvc', 'wool'],
      ['glass', 'silk'],
      ['rubber', 'hair'],
      ['amber', 'wool'],
    ] as [Material, Material][],
    r,
  );
  const negative = rubCharge(a, b, 1).a < 0;
  const move = negative
    ? txt('Elektronen gehen auf den Stab über.', 'Electrons move onto the rod.')
    : txt('Elektronen gehen vom Stab auf das Tuch über.', 'Electrons move from the rod to the cloth.');
  return concept(
    {
      q: both((l) =>
        l === 'de'
          ? `Ein Stab aus ${RUB_NAMES[a].de} wird mit einem Tuch aus ${RUB_NAMES[b].de} gerieben. Wie sind Stab und Tuch danach geladen?`
          : `A ${RUB_NAMES[a].en} rod is rubbed with a cloth of ${RUB_NAMES[b].en}. How are rod and cloth charged afterwards?`,
      ),
      right: negative ? txt('Stab negativ, Tuch positiv', 'rod negative, cloth positive') : txt('Stab positiv, Tuch negativ', 'rod positive, cloth negative'),
      wrong: [
        negative ? txt('Stab positiv, Tuch negativ', 'rod positive, cloth negative') : txt('Stab negativ, Tuch positiv', 'rod negative, cloth positive'),
        txt('beide gleichnamig geladen', 'both with the same sign'),
        txt('nur der Stab ist geladen, das Tuch bleibt neutral', 'only the rod is charged, the cloth stays neutral'),
      ],
      why: both((l) => `${move[l]} ${l === 'de' ? 'Die Ladung wird nur getrennt: Beide Körper tragen gleich viel mit entgegengesetztem Vorzeichen.' : 'The charge is only separated: both bodies carry the same amount with opposite signs.'}`),
      sketch: { rod: a, cloth: b },
    },
    r,
  );
}

const SKOP: readonly Concept[] = [
  {
    q: txt(
      'Ein negativ geladenes Elektroskop: Man hält einen negativ geladenen Stab in die Nähe der Kugel, ohne sie zu berühren. Was machen die Blättchen?',
      'A negatively charged electroscope: a negatively charged rod is held close to the knob without touching it. What do the leaves do?',
    ),
    right: txt('sie spreizen sich weiter', 'they spread further'),
    wrong: [txt('sie klappen etwas zusammen', 'they close up somewhat'), txt('sie bleiben genau gleich', 'they stay exactly the same')],
    why: txt(
      'Der Stab drängt Elektronen aus der Kugel nach unten. In den Blättchen ist mehr negative Ladung, sie stoßen sich stärker ab.',
      'The rod pushes electrons from the knob downwards. The leaves hold more negative charge and repel more strongly.',
    ),
  },
  {
    q: txt(
      'Ein negativ geladenes Elektroskop: Man nähert einen positiv geladenen Stab der Kugel, ohne sie zu berühren. Was machen die Blättchen zunächst?',
      'A negatively charged electroscope: a positively charged rod approaches the knob without touching. What do the leaves do at first?',
    ),
    right: txt('sie klappen etwas zusammen', 'they close up somewhat'),
    wrong: [txt('sie spreizen sich weiter', 'they spread further'), txt('sie bleiben genau gleich', 'they stay exactly the same')],
    why: txt(
      'Der Stab zieht Elektronen aus den Blättchen in die Kugel. In den Blättchen ist weniger Ladung, die Abstoßung wird kleiner. So bestimmt man das Vorzeichen.',
      'The rod pulls electrons from the leaves into the knob. Less charge stays in the leaves, the repulsion gets weaker. This is how the sign is found.',
    ),
  },
  {
    q: txt(
      'Die Blättchen eines Elektroskops spreizen sich. Was weiß man allein daraus?',
      'The leaves of an electroscope are spread. What does this alone tell you?',
    ),
    right: txt('es ist Ladung da, das Vorzeichen bleibt offen', 'there is charge, the sign remains open'),
    wrong: [txt('das Elektroskop ist positiv geladen', 'the electroscope is positively charged'), txt('das Elektroskop ist negativ geladen', 'the electroscope is negatively charged')],
    why: txt(
      'Gleichnamige Ladungen stoßen sich immer ab, ob positiv oder negativ. Erst ein Stab bekannter Ladung in der Nähe verrät das Vorzeichen.',
      'Like charges always repel, positive or negative. Only a rod of known charge held nearby reveals the sign.',
    ),
  },
];

const BALLOON: readonly Concept[] = [
  {
    q: txt(
      'Ein geriebener Luftballon bleibt an einer ungeladenen Wand kleben. Warum?',
      'A rubbed balloon sticks to an uncharged wall. Why?',
    ),
    right: txt('In den Molekülen der Wand verschieben sich die Ladungen ein wenig.', 'The charges in the wall’s molecules shift slightly.'),
    wrong: [txt('Die Wand ist schon vorher entgegengesetzt geladen.', 'The wall already has the opposite charge.'), txt('Der Ballon ist magnetisch geworden.', 'The balloon has become magnetic.')],
    why: txt(
      'Polarisation: Die zugewandte Seite der Moleküle wird entgegengesetzt geladen. Sie ist dem Ballon näher als die abgewandte, deshalb überwiegt die Anziehung.',
      'Polarisation: the near side of the molecules gets the opposite charge. It is closer to the balloon than the far side, so attraction wins.',
    ),
  },
  {
    q: txt('Ein geladener Kamm zieht kleine Papierschnipsel an. Warum geht das, obwohl Papier ungeladen ist?', 'A charged comb attracts small scraps of paper. Why, although paper is uncharged?'),
    right: txt('Auch ein neutraler Körper enthält beide Ladungen; sie verschieben sich.', 'A neutral body also contains both charges; they shift.'),
    wrong: [txt('Papier nimmt sofort Elektronen aus der Luft auf.', 'Paper immediately takes electrons from the air.'), txt('Neutrale Körper enthalten keine Ladungen, nur Schwerkraft wirkt.', 'Neutral bodies contain no charges, only gravity acts.')],
    why: txt(
      'Neutral heißt: gleich viel positive wie negative Ladung, nicht gar keine. Im Isolator verschieben sie sich in jedem Molekül ein wenig.',
      'Neutral means as much positive as negative charge, not none at all. In an insulator they shift slightly within each molecule.',
    ),
  },
  {
    q: txt('Man bringt den geladenen Kamm näher an die Schnipsel. Wie ändert sich die Anziehung?', 'The charged comb is brought closer to the scraps. How does the attraction change?'),
    right: txt('sie wird viel stärker', 'it gets much stronger'),
    wrong: [txt('sie bleibt gleich', 'it stays the same'), txt('sie wird schwächer', 'it gets weaker')],
    why: txt(
      'Näher heißt stärkeres Feld und stärkere Verschiebung: Beides verstärkt die Anziehung. Sie wächst daher viel schneller als bei zwei festen Ladungen.',
      'Closer means a stronger field and a larger shift: both increase the attraction. It therefore grows much faster than between two fixed charges.',
    ),
  },
];

const STORM: readonly Concept[] = [
  {
    q: txt('Wo bist du bei Gewitter am sichersten?', 'Where are you safest in a thunderstorm?'),
    right: txt('in einem Auto mit geschlossener Metallkarosserie', 'in a car with a closed metal body'),
    wrong: [txt('unter einem einzeln stehenden Baum', 'under a single tree'), txt('auf einer freien Wiese im Stehen', 'standing in an open meadow')],
    why: txt(
      'Der Strom fließt außen über die Metallhülle (Faraday’scher Käfig). Dabei nichts aus Metall berühren. Auch feste Gebäude mit Blitzschutz sind gut.',
      'The current flows around the metal body (Faraday cage). Do not touch metal parts. Solid buildings with lightning protection are good too.',
    ),
  },
  {
    q: txt('Wozu dient ein Blitzableiter?', 'What is a lightning rod for?'),
    right: txt('Er fängt den Blitz ab und leitet den Strom außen in die Erde.', 'It catches the strike and leads the current outside into the earth.'),
    wrong: [txt('Er verhindert, dass es blitzt.', 'It prevents lightning.'), txt('Er lädt die Gewitterwolke auf.', 'It charges the thundercloud.')],
    why: txt(
      'Er bietet dem Blitz einen hohen Einschlagpunkt und einen guten Weg zur Erdung. So geht der Strom nicht durch Mauern und Leitungen.',
      'It gives the strike a high point to hit and a good path to earth, so the current does not run through walls and wires.',
    ),
  },
  {
    q: txt('Du bist draußen, weit und breit kein Gebäude. Was ist richtig?', 'You are outside with no building anywhere near. What is right?'),
    right: txt('mit geschlossenen Füßen in die Hocke gehen, fern von Bäumen und Masten', 'crouch with feet together, away from trees and masts'),
    wrong: [txt('flach auf den Boden legen', 'lie flat on the ground'), txt('unter dem nächsten hohen Baum warten', 'wait under the nearest tall tree')],
    why: txt(
      'Klein machen und die Füße zusammen halten, damit zwischen ihnen kaum Spannung liegt. Liegen ist schlecht, Bäume ziehen Einschläge an.',
      'Make yourself small and keep your feet together so that little voltage lies between them. Lying flat is bad, trees attract strikes.',
    ),
  },
];

const INDUCT: readonly { sign: 1 | -1; earth: boolean }[] = [
  { sign: -1, earth: true },
  { sign: 1, earth: true },
  { sign: -1, earth: false },
  { sign: 1, earth: false },
];

function induct(r: Rand): Body {
  const v = pick(INDUCT, r);
  const rodNeg = v.sign < 0;
  const result = !v.earth ? txt('neutral', 'neutral') : rodNeg ? txt('positiv geladen', 'positively charged') : txt('negativ geladen', 'negatively charged');
  const all = [txt('neutral', 'neutral'), txt('positiv geladen', 'positively charged'), txt('negativ geladen', 'negatively charged')];
  return concept(
    {
      q: both((l) =>
        l === 'de'
          ? `Ein ${word(v.sign, l)} geladener Stab wird nah an eine neutrale Metallkugel gehalten. ${v.earth ? 'Die Kugel wird kurz geerdet, danach nimmt man den Stab weg.' : 'Danach nimmt man den Stab wieder weg, ohne zu erden.'} Wie ist die Kugel jetzt geladen?`
          : `A ${word(v.sign, l)} rod is held close to a neutral metal sphere. ${v.earth ? 'The sphere is earthed briefly, then the rod is removed.' : 'Then the rod is removed again without earthing.'} How is the sphere charged now?`,
      ),
      right: result,
      wrong: all.filter((o) => o.de !== result.de),
      why: !v.earth
        ? txt('Ohne Erden verteilen sich die Ladungen wieder: Die Kugel ist neutral wie vorher.', 'Without earthing the charges spread again: the sphere is neutral as before.')
        : rodNeg
          ? txt('Beim Erden fließen die weggedrückten Elektronen ab. Es fehlen Elektronen: Die Kugel ist positiv.', 'While earthed, the pushed-away electrons flow off. Electrons are missing: the sphere is positive.')
          : txt('Beim Erden fließen Elektronen aus der Erde nach. Es sind Elektronen zu viel: Die Kugel ist negativ.', 'While earthed, electrons flow in from the earth. There are extra electrons: the sphere is negative.'),
      sketch: { sign: v.sign },
    },
    r,
  );
}

function forceTask(r: Rand): Body {
  const q1 = pick([1, 2, 3, 4], r);
  const q2 = pick([1, 2, 5], r);
  const rc = pick([10, 20, 30, 40], r);
  const F = coulomb(q1 * 1e-6, q2 * 1e-6, rc / 100);
  return number(
    F,
    'N',
    both((l) =>
      l === 'de'
        ? `Zwei Punktladungen mit ${n(q1, l)}${NB}µC und ${n(q2, l)}${NB}µC sind ${n(rc, l)}${NB}cm voneinander entfernt. Wie groß ist die Kraft zwischen ihnen? (k${NB}≈${NB}8,99${NB}·${NB}10⁹${NB}N${NB}m²/C²)`
        : `Two point charges of ${n(q1, l)}${NB}µC and ${n(q2, l)}${NB}µC are ${n(rc, l)}${NB}cm apart. How large is the force between them? (k${NB}≈${NB}8.99${NB}·${NB}10⁹${NB}N${NB}m²/C²)`,
    ),
    both((l) =>
      l === 'de'
        ? `F = k · Q₁ · Q₂ : r² = 8,99 · 10⁹ · ${n(q1, l)} · 10⁻⁶ · ${n(q2, l)} · 10⁻⁶ : (${n(rc / 100, l)})² N ≈ ${n(F, l, 3)}${NB}N`
        : `F = k · Q₁ · Q₂ / r² = 8.99 · 10⁹ · ${n(q1, l)} · 10⁻⁶ · ${n(q2, l)} · 10⁻⁶ / (${n(rc / 100, l)})² N ≈ ${n(F, l, 3)}${NB}N`,
    ),
    { q1, q2, r: rc },
  );
}

function distanceTask(r: Rand): Body {
  const f = pick([2, 3, 4], r);
  const F0 = pick([36, 72, 144], r);
  const F = F0 / (f * f);
  return number(
    F,
    'N',
    both((l) => {
      const how = l === 'de' ? ['verdoppelt', 'verdreifacht', 'vervierfacht'] : ['doubled', 'tripled', 'quadrupled'];
      return l === 'de'
        ? `Zwei Ladungen stoßen sich mit ${n(F0, l)}${NB}N ab. Der Abstand wird ${how[f - 2]}. Wie groß ist die Kraft jetzt?`
        : `Two charges repel with ${n(F0, l)}${NB}N. The distance is ${how[f - 2]}. How large is the force now?`;
    }),
    both((l) =>
      l === 'de'
        ? `F ist proportional zu 1/r²: ${f}-facher Abstand, Kraft durch ${f * f}: ${n(F0, l)}${NB}N : ${f * f} = ${n(F, l)}${NB}N`
        : `F is proportional to 1/r²: ${f} times the distance, force divided by ${f * f}: ${n(F0, l)}${NB}N / ${f * f} = ${n(F, l)}${NB}N`,
    ),
    { factor: f, F: F0 },
    0.01,
  );
}

function radiusTask(r: Rand): Body {
  const q = pick([2, 3, 5], r);
  const F = pick([0.9, 3.6, 8.1], r);
  const rr = Math.sqrt(coulomb(q * 1e-6, q * 1e-6, 1) / F);
  return number(
    rr * 100,
    'cm',
    both((l) =>
      l === 'de'
        ? `Zwei gleiche Ladungen von je ${n(q, l)}${NB}µC stoßen sich mit ${n(F, l)}${NB}N ab. Wie weit sind sie voneinander entfernt? (k${NB}≈${NB}8,99${NB}·${NB}10⁹${NB}N${NB}m²/C²)`
        : `Two equal charges of ${n(q, l)}${NB}µC each repel with ${n(F, l)}${NB}N. How far apart are they? (k${NB}≈${NB}8.99${NB}·${NB}10⁹${NB}N${NB}m²/C²)`,
    ),
    both((l) =>
      l === 'de'
        ? `r = √(k · Q² : F) = √(8,99 · 10⁹ · (${n(q, l)} · 10⁻⁶)² : ${n(F, l)}) m ≈ ${n(rr * 100, l, 1)}${NB}cm`
        : `r = √(k · Q² / F) = √(8.99 · 10⁹ · (${n(q, l)} · 10⁻⁶)² / ${n(F, l)}) m ≈ ${n(rr * 100, l, 1)}${NB}cm`,
    ),
    { q1: q, q2: q, F },
  );
}

function countTask(r: Rand): Body {
  const nE = pick([1, 2, 5], r);
  const exp = pick([10, 11, 12], r);
  const Q = nE * 10 ** exp * E_CHARGE;
  const sup = ['¹⁰', '¹¹', '¹²'][exp - 10]!;
  return number(
    Q * 1e9,
    'nC',
    both((l) =>
      l === 'de'
        ? `Ein Stab hat ${n(nE, l)}${NB}·${NB}10${sup} Elektronen zu viel. Wie groß ist der Betrag seiner Ladung? (e${NB}≈${NB}1,602${NB}·${NB}10⁻¹⁹${NB}C)`
        : `A rod has ${n(nE, l)}${NB}·${NB}10${sup} excess electrons. What is the size of its charge? (e${NB}≈${NB}1.602${NB}·${NB}10⁻¹⁹${NB}C)`,
    ),
    both((l) =>
      l === 'de'
        ? `Q = N · e = ${n(nE, l)} · 10${sup} · 1,602 · 10⁻¹⁹${NB}C ≈ ${n(Q * 1e9, l, 1)}${NB}nC (negativ geladen)`
        : `Q = N · e = ${n(nE, l)} · 10${sup} · 1.602 · 10⁻¹⁹${NB}C ≈ ${n(Q * 1e9, l, 1)}${NB}nC (negative charge)`,
    ),
    { sign: -1 },
  );
}

function productTask(r: Rand): Body {
  const f1 = pick([2, 3], r);
  const f2 = pick([1, 2, 4], r);
  const F0 = pick([2, 4, 5], r);
  const F = F0 * f1 * f2;
  return number(
    F,
    'N',
    both((l) => {
      const two = f2 > 1 ? (l === 'de' ? ` und Q₂ ${f2}-mal so groß` : ` and Q₂ ${f2} times as large`) : '';
      return l === 'de'
        ? `Zwei Ladungen ziehen sich mit ${n(F0, l)}${NB}N an. Q₁ wird ${f1}-mal so groß${two}, der Abstand bleibt gleich. Wie groß ist die Kraft jetzt?`
        : `Two charges attract with ${n(F0, l)}${NB}N. Q₁ becomes ${f1} times as large${two}, the distance stays the same. How large is the force now?`;
    }),
    both((l) => (l === 'de' ? 'F ist proportional zu Q₁ · Q₂: ' : 'F is proportional to Q₁ · Q₂: ') + `${n(F0, l)}${NB}N · ${f1} · ${f2} = ${n(F, l)}${NB}N`),
    { F: F0, factor: f1 },
    0.01,
  );
}

function thunderTask(r: Rand): Body {
  const s = pick([3, 6, 9, 12, 15], r);
  const km = stormDistance(s);
  return number(
    km,
    'km',
    both((l) =>
      l === 'de'
        ? `Zwischen Blitz und Donner vergehen ${s}${NB}Sekunden. Wie weit ist der Blitz etwa entfernt? (Schall: 343${NB}m/s)`
        : `${s}${NB}seconds pass between lightning and thunder. About how far away is the strike? (sound: 343${NB}m/s)`,
    ),
    both((l) =>
      l === 'de'
        ? `Das Licht ist praktisch sofort da. s = v · t = 343${NB}m/s · ${s}${NB}s ≈ ${n(km, l, 1)}${NB}km. Faustregel: Sekunden durch 3 ergibt Kilometer.`
        : `Light arrives practically at once. s = v · t = 343${NB}m/s · ${s}${NB}s ≈ ${n(km, l, 1)}${NB}km. Rule of thumb: seconds divided by 3 gives kilometres.`,
    ),
    { seconds: s },
    0.04,
  );
}

const BUILD: Record<TaskKind, (r: Rand) => Body> = {
  sign,
  F: forceTask,
  rub,
  r2: distanceTask,
  skop: (r) => concept(pick(SKOP, r), r),
  Fr: radiusTask,
  balloon: (r) => concept(pick(BALLOON, r), r),
  count: countTask,
  storm: (r) => concept(pick(STORM, r), r),
  q3: productTask,
  thunder: thunderTask,
  induct,
};

/** Übungsaufgabe Nummer k; die Arten wechseln reihum, Zahlen zufällig, aber fest je Nummer. */
export function makeTask(k: number): ChargeTask {
  const i = (k - 1) % KINDS.length;
  const kind = KINDS[i < 0 ? i + KINDS.length : i]!;
  const rand = seededRandom(k * 157 + 3);
  return { kind, level: BASIC.includes(kind) ? 'basic' : 'advanced', ...BUILD[kind](rand) };
}

export function parseAnswer(input: string): number | null {
  const s = input
    .trim()
    .replace(/\s/g, '')
    .replace('−', '-')
    .replace(',', '.')
    .replace(/[a-zA-Zµ/²³°]+$/, '');
  if (!s || !/^-?\d*\.?\d+(e-?\d+)?$/.test(s)) return null;
  return Number(s);
}

export function checkTask(task: ChargeTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.tol === 0) return x === task.answer;
  return Math.abs(x - task.answer) <= task.tol * Math.abs(task.answer) + 1e-9;
}
