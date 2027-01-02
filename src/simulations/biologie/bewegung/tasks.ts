/**
 * Übungsaufgaben „Muskeln und Gelenke“: neun Arten im Grundniveau, neun im erhöhten
 * Niveau. Zahlen, Bilder und falsche Antworten wechseln mit der Aufgabennummer.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { areaFactor, AXES, BICEPS_ARM, HAND, SARCOMERE, thicknessFactor, type BoneId, type JointId, type KneePart } from './model';
import { STRINGS, type TextKey } from './strings';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind =
  | 'knochen' | 'schutz' | 'gelenkart' | 'gelenkbild' | 'gelenkbeispiel' | 'teil' | 'muskel' | 'gegen' | 'sehne'
  | 'hebel' | 'last' | 'weg' | 'volumen' | 'sarkomer' | 'achsen' | 'folge' | 'gleiten' | 'aussage';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['knochen', 'gelenkart', 'muskel', 'teil', 'gegen', 'schutz', 'gelenkbild', 'sehne', 'gelenkbeispiel'],
  erhoeht: ['hebel', 'folge', 'volumen', 'gleiten', 'achsen', 'sarkomer', 'last', 'aussage', 'weg'],
};

export type TaskFigure =
  | { type: 'liste'; items: readonly Loc[] }
  | { type: 'knochen'; bone: BoneId }
  | { type: 'knie'; part: KneePart }
  | { type: 'gelenk'; joint: JointId }
  | { type: 'arm'; w: number; load: number; active: 'bizeps' | 'trizeps' | null; mark?: 'bizeps' | 'trizeps' }
  | { type: 'faser'; level: number };

export interface MoveTask {
  n: number;
  level: Level;
  kind: TaskKind;
  question: Loc;
  choices: Loc[] | null;
  /** Nummer der richtigen Antwort (ab 1) oder Zahlenwert */
  answer: number;
  tol: number;
  unit?: string;
  solution: Loc;
  figure?: TaskFigure;
  /** Ausgangswerte, mit denen Tests die Lösung nachrechnen */
  data: Record<string, number | string>;
}

const L = (de: string, en: string): Loc => ({ de, en });
const T = (k: TextKey): Loc => ({ de: STRINGS.de[k]!.replaceAll('-|', '').replaceAll('|', ' '), en: STRINGS.en[k]!.replaceAll('-|', '').replaceAll('|', ' ') });
type Rand = () => number;

function mix<A>(r: Rand, items: readonly A[]): A[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Zahl in beiden Sprachen, ohne überflüssige Nullen */
export function num(x: number, lang: 'de' | 'en', digits = 2): string {
  const s = String(Number(x.toFixed(digits))).replace('-', '−');
  return lang === 'de' ? s.replace('.', ',') : s;
}

/** Knochen, nach denen gefragt wird (deutlich zu erkennen) */
export const ASK_BONES: readonly BoneId[] = ['schaedel', 'wirbel', 'rippen', 'schluessel', 'schulterblatt', 'oberarm', 'speiche', 'elle', 'becken', 'oberschenkel', 'kniescheibe', 'schienbein', 'wadenbein', 'brustbein'];

interface Question {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
}

const PROTECT: readonly Question[] = [
  { q: L('Welche Knochen schützen vor allem das Gehirn?', 'Which bones mainly protect the brain?'), right: T('b_schaedel'), wrong: [T('b_rippen'), T('b_becken'), T('b_wirbel')], why: T('bx_schaedel') },
  { q: L('Welche Knochen bilden mit Brustbein und Wirbelsäule den Brustkorb?', 'Which bones form the rib cage with breastbone and spine?'), right: T('b_rippen'), wrong: [T('b_schaedel'), T('b_becken'), T('b_schluessel')], why: T('bx_rippen') },
  { q: L('Was schützt vor allem das Rückenmark?', 'What mainly protects the spinal cord?'), right: T('b_wirbel'), wrong: [T('b_rippen'), T('b_brustbein'), T('b_becken')], why: T('bx_wirbel') },
  { q: L('Welcher Knochen trägt den Rumpf und schützt Organe im Unterbauch?', 'Which bone carries the trunk and protects organs in the lower belly?'), right: T('b_becken'), wrong: [T('b_schaedel'), T('b_brustbein'), T('b_schulterblatt')], why: T('bx_becken') },
];

const EXAMPLES: readonly { ex: Loc; joint: JointId }[] = [
  { ex: L('das Schultergelenk', 'the shoulder joint'), joint: 'kugel' },
  { ex: L('das Hüftgelenk', 'the hip joint'), joint: 'kugel' },
  { ex: L('der Ellenbogen zwischen Oberarm und Elle', 'the elbow between upper arm and ulna'), joint: 'scharnier' },
  { ex: L('das mittlere Gelenk eines Fingers', 'the middle joint of a finger'), joint: 'scharnier' },
  { ex: L('das Gelenk am Daumen nahe dem Handgelenk', 'the joint of the thumb near the wrist'), joint: 'sattel' },
  { ex: L('die Verbindung von erstem und zweitem Halswirbel', 'the link of the first and second neck vertebra'), joint: 'dreh' },
];
const JOINT_NAME = (j: JointId): Loc => T(`j_${j}`);
const JOINTS: readonly JointId[] = ['kugel', 'scharnier', 'sattel', 'dreh'];
const EXAMPLE_OF: Record<JointId, Loc> = {
  kugel: L('Schultergelenk', 'shoulder joint'),
  scharnier: L('mittleres Fingergelenk', 'middle finger joint'),
  sattel: L('Daumen am Handgelenk', 'thumb at the wrist'),
  dreh: L('oberste Halswirbel', 'top neck vertebrae'),
};

const PARTS: readonly KneePart[] = ['kopf', 'pfanne', 'knorpel', 'kapsel', 'band', 'meniskus'];

const AGAINST: readonly Question[] = [
  {
    q: L('Du beugst den Arm. Was geschieht?', 'You bend your arm. What happens?'),
    right: L('Der Bizeps zieht, der Trizeps wird gedehnt.', 'The biceps pulls, the triceps is stretched.'),
    wrong: [L('Der Trizeps zieht, der Bizeps wird gedehnt.', 'The triceps pulls, the biceps is stretched.'), L('Der Trizeps schiebt, der Bizeps ruht aus.', 'The triceps pushes, the biceps rests.'), L('Beide Muskeln werden zugleich viel länger.', 'Both muscles get much longer at once.')],
    why: L('Der Bizeps ist der Beuger. Sein Gegenspieler, der Trizeps, wird dabei gedehnt.', 'The biceps is the flexor. Its antagonist, the triceps, is stretched.'),
  },
  {
    q: L('Du streckst den Arm gegen einen Widerstand. Was geschieht?', 'You stretch your arm against a resistance. What happens?'),
    right: L('Der Trizeps zieht am Ellenhöcker.', 'The triceps pulls on the tip of the elbow.'),
    wrong: [L('Der Bizeps schiebt den Unterarm weg.', 'The biceps pushes the forearm away.'), L('Der Bizeps zieht am Ellenhöcker.', 'The biceps pulls on the tip of the elbow.'), L('Die Sehnen ziehen sich allein zusammen.', 'The tendons contract on their own.')],
    why: L('Der Trizeps ist der Strecker. Muskeln ziehen, sie schieben nicht.', 'The triceps is the extensor. Muscles pull, they do not push.'),
  },
  {
    q: L('Warum braucht ein Gelenk meist zwei Gegenspieler?', 'Why does a joint usually need two antagonists?'),
    right: L('Ein Muskel kann nur ziehen, nicht schieben.', 'A muscle can only pull, not push.'),
    wrong: [L('Ein Muskel kann nur schieben, nicht ziehen.', 'A muscle can only push, not pull.'), L('Ein Muskel ist allein immer viel zu schwach.', 'One muscle alone is always far too weak.'), L('Zwei Muskeln brauchen weniger Gelenkschmiere.', 'Two muscles need less joint fluid.')],
    why: L('Für die Gegenrichtung braucht es einen zweiten Muskel oder eine äußere Kraft wie das Gewicht.', 'The opposite direction needs a second muscle or an outside force such as gravity.'),
  },
];

const TENDON: readonly Question[] = [
  {
    q: L('Was verbindet eine Sehne?', 'What does a tendon join?'),
    right: L('Muskel und Knochen', 'muscle and bone'),
    wrong: [L('Knochen und Knochen', 'bone and bone'), L('Muskel und Muskel', 'muscle and muscle'), L('Knorpel und Haut', 'cartilage and skin')],
    why: T('kx_band'),
  },
  {
    q: L('Was verbindet ein Band am Gelenk?', 'What does a ligament at a joint join?'),
    right: L('Knochen und Knochen', 'bone and bone'),
    wrong: [L('Muskel und Knochen', 'muscle and bone'), L('Muskel und Muskel', 'muscle and muscle'), L('Knorpel und Haut', 'cartilage and skin')],
    why: T('kx_band'),
  },
  {
    q: L('Was liegt im Gelenkspalt?', 'What is in the joint space?'),
    right: L('die Gelenkschmiere', 'the joint fluid'),
    wrong: [L('das Knochenmark', 'the bone marrow'), L('die Muskelfasern', 'the muscle fibres'), L('das Blutplasma', 'the blood plasma')],
    why: T('kx_spalt'),
  },
  {
    q: L('Wozu dient der Gelenkknorpel?', 'What is the joint cartilage for?'),
    right: L('Er verringert die Reibung.', 'It reduces friction.'),
    wrong: [L('Er zieht die Knochen an.', 'It pulls the bones.'), L('Er bildet rote Blutzellen.', 'It makes red blood cells.'), L('Er macht das Gelenk steif.', 'It makes the joint stiff.')],
    why: T('kx_knorpel'),
  },
];

const SLIDING: readonly Question[] = [
  {
    q: L('Ein Muskel verkürzt sich. Was geschieht mit Aktin und Myosin?', 'A muscle shortens. What happens to actin and myosin?'),
    right: L('Sie gleiten aneinander vorbei.', 'They slide past each other.'),
    wrong: [L('Beide werden selbst kürzer.', 'Both get shorter themselves.'), L('Sie rollen sich eng zusammen.', 'They curl up tightly.'), L('Das Myosin wird viel dicker.', 'The myosin gets much thicker.')],
    why: T('fSlide'),
  },
  {
    q: L('Ein Sarkomer wird kürzer. Was rückt näher zusammen?', 'A sarcomere gets shorter. What moves closer together?'),
    right: L('die beiden Z-Scheiben', 'the two Z discs'),
    wrong: [L('die Enden eines Myosins', 'the ends of one myosin'), L('die Enden eines Aktins', 'the ends of one actin'), L('die Zellkerne der Faser', 'the nuclei of the fibre')],
    why: L('Die Aktinfilamente hängen an den Z-Scheiben. Sie werden zur Mitte gezogen, ihre Länge bleibt gleich.', 'The actin filaments are fixed to the Z discs. They are pulled to the middle and keep their length.'),
  },
];

const STATEMENTS: readonly Question[] = [
  {
    q: L('Welche Aussage stimmt?', 'Which statement is correct?'),
    right: L('Gebrochene Knochen können wieder heilen.', 'Broken bones can heal again.'),
    wrong: [L('Knochen sind tot und enthalten kein Blut.', 'Bones are dead and contain no blood.'), L('Ein Muskel kann ziehen und auch schieben.', 'A muscle can pull and also push.'), L('Sehnen und Bänder sind genau dasselbe.', 'Tendons and ligaments are exactly the same.')],
    why: L('Knochen leben. Sie haben Blutgefäße und Zellen, die einen Bruch reparieren.', 'Bones are alive. They have blood vessels and cells that repair a break.'),
  },
  {
    q: L('Welche Aussage stimmt?', 'Which statement is correct?'),
    right: L('Angespannt wird ein Muskel kürzer und dicker.', 'A tensed muscle gets shorter and thicker.'),
    wrong: [L('Angespannt bekommt er viel mehr Volumen.', 'A tensed muscle gains much more volume.'), L('Angespannt wird er länger und viel dünner.', 'A tensed muscle gets longer and much thinner.'), L('Angespannt schiebt er den Knochen von sich.', 'A tensed muscle pushes the bone away.')],
    why: L('Die Form ändert sich, das Volumen bleibt fast gleich.', 'The shape changes, the volume stays almost the same.'),
  },
];

/** Hebel: Masse in kg, Abstand des Muskels und der Last in cm (ergeben glatte Kräfte) */
export const LEVERS: readonly (readonly [number, number, number])[] = [
  [2, BICEPS_ARM, HAND],
  [5, BICEPS_ARM, HAND],
  [3, BICEPS_ARM, HAND],
  [1, BICEPS_ARM, HAND],
  [4, 5, 35],
  [3, 5, 30],
  [2, 4, 36],
  [5, 6, 36],
];
const SHORTEN = [25, 20, 50] as const;

export function makeTask(n: number, level: Level): MoveTask {
  const nn = Math.max(1, Math.round(n));
  const kinds = KINDS[level];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const round = Math.floor((nn - 1) / kinds.length);
  const r = seededRandom(nn * 7919 + (level === 'grund' ? 41 : 6007));
  const base = { n: nn, level, kind };
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: MoveTask['data'] = {}, figure?: TaskFigure): MoveTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
  };
  const ask = (q: Question, data: MoveTask['data'] = {}): MoveTask => choice(q.q, q.right, q.wrong, q.why, data);
  const numeric = (question: Loc, answer: number, tol: number, unit: string, solution: Loc, data: MoveTask['data'], figure?: TaskFigure): MoveTask => ({ ...base, question, choices: null, answer, tol, unit, solution, data, figure });
  switch (kind) {
    case 'knochen': {
      // nur über die Runde zählen: 5 und 14 sind teilerfremd, so kommt jeder Knochen dran
      const bone = ASK_BONES[(round * 5 + 1) % ASK_BONES.length]!;
      const others = mix(r, ASK_BONES.filter((x) => x !== bone)).slice(0, 3);
      return choice(L('Welcher Knochen ist hervorgehoben?', 'Which bone is highlighted?'), T(`b_${bone}`), others.map((x) => T(`b_${x}`)), T(`bx_${bone}`), { bone }, { type: 'knochen', bone });
    }
    case 'schutz':
      return ask(PROTECT[round % PROTECT.length]!, { item: round % PROTECT.length });
    case 'gelenkart': {
      const e = EXAMPLES[(round * 5 + 2) % EXAMPLES.length]!;
      return choice(
        L(`Zu welcher Gelenkart gehört ${e.ex.de}?`, `Which kind of joint is ${e.ex.en}?`),
        JOINT_NAME(e.joint),
        JOINTS.filter((j) => j !== e.joint).map(JOINT_NAME),
        T(`gx_${e.joint}`),
        { joint: e.joint },
      );
    }
    case 'gelenkbild': {
      const j = JOINTS[(round * 3 + 1) % JOINTS.length]!;
      return choice(L('Welche Gelenkart zeigt das Bild?', 'Which kind of joint does the picture show?'), JOINT_NAME(j), JOINTS.filter((x) => x !== j).map(JOINT_NAME), T(`gx_${j}`), { joint: j }, { type: 'gelenk', joint: j });
    }
    case 'gelenkbeispiel': {
      const j = JOINTS[(round * 3 + 2) % JOINTS.length]!;
      return choice(
        L(`Welches Beispiel ist ein ${STRINGS.de[`j_${j}`]}?`, `Which example is a ${STRINGS.en[`j_${j}`]!.toLowerCase()}?`),
        EXAMPLE_OF[j],
        JOINTS.filter((x) => x !== j).map((x) => EXAMPLE_OF[x]),
        T(`gx_${j}`),
        { joint: j },
      );
    }
    case 'teil': {
      const part = PARTS[(round * 5 + 1) % PARTS.length]!;
      const others = mix(r, PARTS.filter((x) => x !== part)).slice(0, 3);
      return choice(L('Wie heißt der farbige Teil des Kniegelenks?', 'What is the coloured part of the knee joint called?'), T(`kp_${part}`), others.map((x) => T(`kp_${x}`)), T(`kx_${part}`), { part }, { type: 'knie', part });
    }
    case 'muskel': {
      const mark = (round + Math.floor(r() * 2)) % 2 ? 'trizeps' : 'bizeps';
      const w = [40, 90, 120][round % 3]!;
      const right = mark === 'bizeps' ? L('Bizeps, der Beuger', 'biceps, the flexor') : L('Trizeps, der Strecker', 'triceps, the extensor');
      const wrong = [
        mark === 'bizeps' ? L('Trizeps, der Strecker', 'triceps, the extensor') : L('Bizeps, der Beuger', 'biceps, the flexor'),
        mark === 'bizeps' ? L('Bizeps, der Strecker', 'biceps, the extensor') : L('Trizeps, der Beuger', 'triceps, the flexor'),
        mark === 'bizeps' ? L('Trizeps, der Beuger', 'triceps, the flexor') : L('Bizeps, der Strecker', 'biceps, the extensor'),
      ];
      const why = mark === 'bizeps' ? L('Der Muskel vorn am Oberarm ist der Bizeps. Er beugt den Arm.', 'The muscle at the front of the upper arm is the biceps. It bends the arm.') : L('Der Muskel hinten am Oberarm ist der Trizeps. Er streckt den Arm.', 'The muscle at the back of the upper arm is the triceps. It stretches the arm.');
      return choice(L('Welcher Muskel ist farbig, und was macht er?', 'Which muscle is coloured, and what does it do?'), right, wrong, why, { mark }, { type: 'arm', w, load: 0, active: null, mark });
    }
    case 'gegen':
      return ask(AGAINST[round % AGAINST.length]!, { item: round % AGAINST.length });
    case 'sehne':
      return ask(TENDON[round % TENDON.length]!, { item: round % TENDON.length });
    case 'hebel': {
      const [kg, a, b] = LEVERS[(round * 3 + Math.floor(r() * 2)) % LEVERS.length]!;
      const load = kg * 10;
      const res = (load * b) / a;
      return numeric(
        L(`Der Unterarm ist waagerecht. Der Bizeps zieht ${a} cm vor dem Gelenk, eine Last von ${kg} kg liegt ${b} cm davor. Wie groß ist die Kraft des Bizeps? (g = 10 N/kg, ohne Unterarm)`, `The forearm is horizontal. The biceps pulls ${a} cm in front of the joint, a load of ${kg} kg sits ${b} cm in front of it. How large is the biceps force? (g = 10 N/kg, without the forearm)`),
        res,
        0.51,
        'N',
        L(`F · ${a} cm = ${load} N · ${b} cm, also F = ${res} N.`, `F · ${a} cm = ${load} N · ${b} cm, so F = ${res} N.`),
        { kg, a, b },
        a === BICEPS_ARM && b === HAND ? { type: 'arm', w: 90, load: kg, active: 'bizeps' } : undefined,
      );
    }
    case 'last': {
      const kg = 1 + ((round * 2 + Math.floor(r() * 2)) % 5);
      const force = (kg * 10 * HAND) / BICEPS_ARM;
      return numeric(
        L(`Der Unterarm ist waagerecht. Der Bizeps zieht ${BICEPS_ARM} cm vor dem Gelenk mit ${force} N. Welche Masse hält die Hand ${HAND} cm vor dem Gelenk? (g = 10 N/kg, ohne Unterarm)`, `The forearm is horizontal. The biceps pulls ${BICEPS_ARM} cm in front of the joint with ${force} N. Which mass does the hand hold ${HAND} cm in front of the joint? (g = 10 N/kg, without the forearm)`),
        kg,
        0.01,
        'kg',
        L(`Gewichtskraft: ${force} N · ${BICEPS_ARM} : ${HAND} = ${kg * 10} N. Das sind ${kg} kg.`, `Weight: ${force} N · ${BICEPS_ARM} : ${HAND} = ${kg * 10} N. That is ${kg} kg.`),
        { force },
      );
    }
    case 'weg': {
      const d = 1 + ((round + Math.floor(r() * 3)) % 3);
      const res = (d * HAND) / BICEPS_ARM;
      return numeric(
        L(`Der Ansatz des Bizeps bewegt sich um ${d} cm. Er liegt ${BICEPS_ARM} cm, die Hand ${HAND} cm vom Gelenk entfernt. Wie weit bewegt sich die Hand etwa?`, `The biceps attachment moves by ${d} cm. It is ${BICEPS_ARM} cm from the joint, the hand ${HAND} cm. About how far does the hand move?`),
        res,
        0.01,
        'cm',
        L(`Die Hand ist 8-mal so weit vom Drehpunkt: ${d} cm · 8 = ${res} cm.`, `The hand is 8 times as far from the pivot: ${d} cm · 8 = ${res} cm.`),
        { d },
      );
    }
    case 'volumen': {
      const p = SHORTEN[(round + Math.floor(r() * 3)) % SHORTEN.length]!;
      const ratio = 1 - p / 100;
      const area = round % 2 === 0;
      const res = area ? areaFactor(ratio) : thicknessFactor(ratio);
      const de = area ? `1 : ${num(ratio, 'de')}` : `√(1 : ${num(ratio, 'de')})`;
      const en = area ? `1 : ${num(ratio, 'en')}` : `√(1 : ${num(ratio, 'en')})`;
      return numeric(
        L(
          `Ein Muskel wird ${p} % kürzer, sein Volumen bleibt gleich. Auf das Wievielfache wächst ${area ? 'sein Querschnitt' : 'seine Dicke (Durchmesser)'}? (zwei Stellen nach dem Komma)`,
          `A muscle gets ${p} % shorter and keeps its volume. By what factor does ${area ? 'its cross-section' : 'its thickness (diameter)'} grow? (two decimal places)`,
        ),
        res,
        0.0051,
        '',
        L(`${de} ≈ ${num(res, 'de')}.`, `${en} ≈ ${num(res, 'en')}.`),
        { p, area: area ? 1 : 0 },
      );
    }
    case 'sarkomer': {
      const which = (round + Math.floor(r() * 3)) % 3;
      const { rest, short, actin } = SARCOMERE;
      if (which === 0)
        return numeric(
          L(`Ein Sarkomer verkürzt sich von ${num(rest, 'de')} µm auf ${num(short, 'de')} µm. Um wie viel Prozent wird es kürzer? (ganze Zahl)`, `A sarcomere shortens from ${num(rest, 'en')} µm to ${num(short, 'en')} µm. By what percentage does it get shorter? (whole number)`),
          Math.round(((rest - short) / rest) * 100),
          0.01,
          '%',
          L(`0,6 µm : 2,2 µm ≈ 27 %.`, `0.6 µm : 2.2 µm ≈ 27 %.`),
          { which },
          { type: 'faser', level: 3 },
        );
      const l = which === 1 ? rest : short;
      const res = Number(Math.abs(l - 2 * actin).toFixed(1));
      return numeric(
        which === 1
          ? L(`Das Sarkomer ist ${num(l, 'de')} µm lang, jedes Aktinfilament ${num(actin, 'de')} µm. Wie breit ist die Lücke zwischen den Aktinenden in der Mitte?`, `The sarcomere is ${num(l, 'en')} µm long, each actin filament ${num(actin, 'en')} µm. How wide is the gap between the actin ends in the middle?`)
          : L(`Das Sarkomer ist ${num(l, 'de')} µm lang, jedes Aktinfilament ${num(actin, 'de')} µm. Wie weit überlappen sich die beiden Aktinfilamente in der Mitte?`, `The sarcomere is ${num(l, 'en')} µm long, each actin filament ${num(actin, 'en')} µm. How far do the two actin filaments overlap in the middle?`),
        res,
        0.001,
        'µm',
        which === 1 ? L(`2,2 µm − 2 · 1,0 µm = 0,2 µm.`, `2.2 µm − 2 · 1.0 µm = 0.2 µm.`) : L(`2 · 1,0 µm − 1,6 µm = 0,4 µm.`, `2 · 1.0 µm − 1.6 µm = 0.4 µm.`),
        { which },
      );
    }
    case 'achsen': {
      const j = JOINTS[(round * 3 + Math.floor(r() * 2)) % JOINTS.length]!;
      return numeric(
        L(`Um wie viele Achsen kann sich ein ${STRINGS.de[`j_${j}`]} bewegen?`, `About how many axes can a ${STRINGS.en[`j_${j}`]!.toLowerCase()} move?`),
        AXES[j],
        0.001,
        '',
        T(`gx_${j}`),
        { joint: j },
      );
    }
    case 'folge': {
      const names = [T('f_0'), T('f_1'), T('f_2'), T('f_3')];
      let items = mix(r, names);
      if (items.every((x, i) => x === names[i])) items = [...items].reverse();
      const digits = names.map((x) => items.indexOf(x) + 1).join('');
      // Das Beispiel in der Frage darf nie die Lösung sein
      const example = digits === '2143' ? '3142' : '2143';
      const way = (lang: 'de' | 'en') => names.map((x) => x[lang]).join(' → ');
      return numeric(
        L(`Ordne vom Größten zum Kleinsten. Gib die vier Nummern ein (z. B. ${example}).`, `Order from the largest to the smallest. Enter the four numbers (e.g. ${example}).`),
        Number(digits),
        0,
        '',
        L(`${way('de')}. Also ${digits}.`, `${way('en')}. So ${digits}.`),
        {},
        { type: 'liste', items },
      );
    }
    case 'gleiten':
      return ask(SLIDING[round % SLIDING.length]!, { item: round % SLIDING.length });
    case 'aussage':
      return ask(STATEMENTS[round % STATEMENTS.length]!, { item: round % STATEMENTS.length });
  }
}

/** Prüft eine Eingabe; null = keine Zahl. Tausendertrennung ist erlaubt. */
export function checkTask(t: MoveTask, raw: string): boolean | null {
  const s = joinThousands(raw, t.answer)
    .trim()
    .replace(/\s*(%|N|kg|cm|µm)$/i, '')
    .replace(/\s+/g, '')
    .replace(/−/g, '-')
    .replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return t.choices ? x === t.answer : Math.abs(x - t.answer) <= t.tol + 1e-9;
}
