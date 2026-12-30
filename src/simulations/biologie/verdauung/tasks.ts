/**
 * Übungsaufgaben „Verdauung“: sechs Arten im Grundniveau, sieben im erhöhten Niveau.
 * Zahlen, Bilder und falsche Antworten wechseln mit der Aufgabennummer.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { FACTORS, STATIONS, type StationId } from './model';
import type { OrganId } from './organs';
import { STRINGS, type TextKey } from './strings';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind = 'ordnen' | 'teil' | 'aufgabe' | 'enzym' | 'baustein' | 'aussage' | 'folge' | 'flaeche' | 'rohr' | 'tropfen' | 'zeit' | 'galle' | 'deutung';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['ordnen', 'teil', 'aufgabe', 'enzym', 'baustein', 'aussage'],
  erhoeht: ['folge', 'flaeche', 'tropfen', 'deutung', 'zeit', 'galle', 'rohr'],
};

export type TaskFigure = { type: 'liste'; items: readonly Loc[] } | { type: 'teil'; organ: OrganId } | { type: 'tropfen'; n: number } | { type: 'rohr' };

export interface DigestTask {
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
const T = (k: TextKey): Loc => ({ de: STRINGS.de[k]!, en: STRINGS.en[k]! });
type Rand = () => number;
const pick = <A>(r: Rand, a: readonly A[]): A => a[Math.floor(r() * a.length) % a.length]!;

function mix<A>(r: Rand, items: readonly A[]): A[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Zahl in beiden Sprachen, ohne überflüssige Nullen */
export function num(x: number, lang: 'de' | 'en', digits = 3): string {
  const s = String(Number(x.toFixed(digits))).replace('-', '−');
  return lang === 'de' ? s.replace('.', ',') : s;
}

/** Stationen des Wegs, die man ordnet (der Zwölffingerdarm zählt zum Dünndarm) */
export const PATH: readonly StationId[] = STATIONS.map((s) => s.id).filter((id) => id !== 'zwoelf');

interface Organ {
  id: OrganId;
  name: Loc;
  why: Loc;
}
export const ORGAN_PARTS: readonly Organ[] = [
  { id: 'speiseroehre', name: L('Speiseröhre', 'gullet'), why: L('Die Speiseröhre verbindet Mund und Magen. Eine Muskelwelle schiebt den Bissen.', 'The gullet connects mouth and stomach. A wave of muscle contraction pushes the bite.') },
  { id: 'magen', name: L('Magen', 'stomach'), why: L('Der Magen liegt im Bild rechts, also aus Sicht der Person links.', 'The stomach is on the right of the picture, which is the person’s left.') },
  { id: 'leber', name: L('Leber', 'liver'), why: L('Die große Leber liegt im Bild links, aus Sicht der Person rechts. Sie bildet die Galle.', 'The large liver is on the left of the picture, the person’s right. It makes bile.') },
  { id: 'galle', name: L('Gallenblase', 'gall bladder'), why: L('Die Gallenblase liegt unter der Leber und speichert Galle.', 'The gall bladder lies below the liver and stores bile.') },
  { id: 'pankreas', name: L('Bauchspeicheldrüse', 'pancreas'), why: L('Die Bauchspeicheldrüse liegt hinter dem Magen und liefert Verdauungssaft.', 'The pancreas lies behind the stomach and supplies digestive juice.') },
  { id: 'duenndarm', name: L('Dünndarm', 'small intestine'), why: L('Die vielen Schlingen in der Mitte sind der Dünndarm.', 'The many loops in the middle are the small intestine.') },
  { id: 'dickdarm', name: L('Dickdarm', 'large intestine'), why: L('Der Dickdarm liegt wie ein Rahmen um den Dünndarm.', 'The large intestine surrounds the small intestine like a frame.') },
  { id: 'enddarm', name: L('Enddarm', 'rectum'), why: L('Der Enddarm ist das letzte Stück vor dem Ausgang.', 'The rectum is the last part before the exit.') },
];

interface Question {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
}

const ORGAN = (id: OrganId): Loc => ORGAN_PARTS.find((o) => o.id === id)!.name;
const FUNCTIONS: readonly Question[] = (
  [
    ['bildet die Galle', 'makes bile', 'leber', ['galle', 'pankreas', 'magen'], 'Die Leber bildet die Galle. Die Gallenblase speichert sie nur.', 'The liver makes bile. The gall bladder only stores it.'],
    ['speichert die Galle', 'stores bile', 'galle', ['leber', 'pankreas', 'enddarm'], 'Die Gallenblase speichert Galle und gibt sie in den Dünndarm ab.', 'The gall bladder stores bile and releases it into the small intestine.'],
    ['liefert Lipase und Trypsin in den Dünndarm', 'sends lipase and trypsin into the small intestine', 'pankreas', ['leber', 'galle', 'magen'], 'Der Bauchspeichel enthält Lipase, Trypsin und Amylase.', 'Pancreatic juice contains lipase, trypsin and amylase.'],
    ['holt vor allem Wasser aus dem Rest zurück', 'mainly takes water back from the leftovers', 'dickdarm', ['magen', 'speiseroehre', 'leber'], 'Im Dickdarm wird der Rest durch Wasserentzug eingedickt.', 'In the large intestine the leftovers are thickened by removing water.'],
    ['gibt sehr sauren Saft ab', 'releases very acidic juice', 'magen', ['duenndarm', 'dickdarm', 'speiseroehre'], 'Der Magensaft hat etwa pH 1 bis 2.', 'Gastric juice has a pH of about 1 to 2.'],
    ['nimmt die meisten Bausteine auf', 'absorbs most of the building blocks', 'duenndarm', ['magen', 'dickdarm', 'leber'], 'Die riesige Oberfläche des Dünndarms nimmt die Bausteine auf.', 'The huge surface of the small intestine absorbs the building blocks.'],
  ] as const
).map(([de, en, right, wrong, whyDe, whyEn]) => ({
  q: L(`Welches Organ ${de}?`, `Which organ ${en}?`),
  right: ORGAN(right),
  wrong: wrong.map(ORGAN),
  why: L(whyDe, whyEn),
}));

const STARCH = T('n_staerke');
const PROTEIN = T('n_eiweiss');
const FAT = T('n_fett');
const MALT = L('Malzzucker', 'malt sugar');
const enzymeQ = (e: Loc, where: Loc, right: Loc, why: Loc): Question => ({
  q: L(`Was spaltet ${e.de} ${where.de}?`, `What does ${e.en} split ${where.en}?`),
  right,
  wrong: [STARCH, PROTEIN, FAT, MALT].filter((x) => x.de !== right.de),
  why,
});
const ENZYMES: readonly Question[] = [
  enzymeQ(L('die Amylase', 'amylase'), L('im Speichel', 'in saliva'), STARCH, T('x_staerke_mund')),
  enzymeQ(L('das Pepsin', 'pepsin'), L('im Magen', 'in the stomach'), PROTEIN, T('x_eiweiss_magen')),
  enzymeQ(L('die Lipase', 'lipase'), L('im Dünndarm', 'in the small intestine'), FAT, T('x_fett_darm')),
  enzymeQ(L('die Maltase', 'maltase'), L('in der Dünndarmwand', 'in the intestinal wall'), MALT, T('x_staerke_wand')),
  enzymeQ(L('das Trypsin', 'trypsin'), L('im Dünndarm', 'in the small intestine'), PROTEIN, T('x_eiweiss_darm')),
];

const GLUCOSE = T('sg_glucose');
const AMINO = T('sg_amino');
const GLYCEROL = T('sg_teile');
const SHORT = L('kurze Eiweißstücke', 'short protein pieces');
const BLOCKS: readonly (readonly [Loc, Loc, Loc])[] = [
  [L('Stärke', 'starch'), GLUCOSE, L('Stärke wird über Malzzucker zu Traubenzucker zerlegt.', 'Starch is broken down via malt sugar into glucose.')],
  [L('Eiweiß', 'protein'), AMINO, L('Eiweiß ist eine Kette aus Aminosäuren.', 'Protein is a chain of amino acids.')],
  [L('Fett', 'fat'), GLYCEROL, L('Lipase trennt Fettsäuren vom Glycerin (vereinfacht).', 'Lipase separates fatty acids from glycerol (simplified).')],
  [L('Malzzucker', 'malt sugar'), GLUCOSE, L('Malzzucker besteht aus zwei Teilen Traubenzucker.', 'Malt sugar consists of two glucose units.')],
];

const RIGHT: readonly Loc[] = [
  L('Das meiste wird im Dünndarm zerlegt.', 'Most food is broken down in the small intestine.'),
  L('Stärke wird schon im Mund angespalten.', 'Starch is already split in the mouth.'),
  L('Speisebrei läuft nicht durch die Leber.', 'The food pulp does not pass through the liver.'),
  L('Galle zerteilt Fett, spaltet es aber nicht.', 'Bile breaks fat up but does not split it.'),
  L('Die Speiseröhre schiebt auch im Liegen.', 'The gullet pushes even when lying down.'),
  L('Ballaststoffe bringen den Darm in Bewegung.', 'Fibre gets the gut moving.'),
];
const WRONG: readonly Loc[] = [
  L('Das meiste wird schon im Magen zerlegt.', 'Most food is broken down in the stomach.'),
  L('Die Nahrung fällt durch die Speiseröhre.', 'Food simply falls down the gullet.'),
  L('Der Speisebrei fließt durch die Leber.', 'The food pulp flows through the liver.'),
  L('Galle ist ein Enzym und spaltet Fett.', 'Bile is an enzyme that splits fat.'),
  L('Ballaststoffe haben keinerlei Nutzen.', 'Fibre is of no use at all.'),
  L('Stärke wird erst im Dickdarm gespalten.', 'Starch is only split in the large intestine.'),
  L('Fett wird vor allem im Mund gespalten.', 'Fat is mainly split in the mouth.'),
];

const ORDERS: readonly { title: Loc; steps: readonly Loc[] }[] = [
  {
    title: L('Stärke', 'starch'),
    steps: [L('Amylase bildet Malzzucker', 'amylase forms malt sugar'), L('Maltase bildet Traubenzucker', 'maltase forms glucose'), L('Traubenzucker geht ins Blut', 'glucose enters the blood'), L('Blut fließt zur Leber', 'blood flows to the liver')],
  },
  {
    title: L('Eiweiß', 'protein'),
    steps: [L('Pepsin schneidet die Kette', 'pepsin cuts the chain'), L('Trypsin kürzt die Stücke', 'trypsin shortens the pieces'), L('Peptidasen lösen Aminosäuren ab', 'peptidases release amino acids'), L('Aminosäuren gehen ins Blut', 'amino acids enter the blood')],
  },
  {
    title: L('Fett', 'fat'),
    steps: [L('Galle zerteilt die Tropfen', 'bile breaks up the drops'), L('Lipase spaltet das Fett', 'lipase splits the fat'), L('Zellen bauen wieder Fett auf', 'cells build fat again'), L('Tröpfchen gehen in die Lymphe', 'droplets enter the lymph')],
  },
];

const MEANING: readonly Question[] = [
  {
    q: L('Warum entstehen ohne Lipase auch mit Galle keine Fettsäuren?', 'Why are no fatty acids formed without lipase, even with bile?'),
    right: L('Galle verteilt nur, sie spaltet nichts.', 'Bile only disperses, it splits nothing.'),
    wrong: [L('Galle wirkt nur im sauren Magensaft.', 'Bile only works in acidic gastric juice.'), L('Galle spaltet nur Eiweiß und Stärke.', 'Bile only splits protein and starch.'), L('Galle braucht zuerst die Amylase dazu.', 'Bile needs amylase to start with.')],
    why: L('Galle ist kein Enzym. Sie vergrößert nur die Oberfläche, an der die Lipase arbeitet.', 'Bile is not an enzyme. It only enlarges the surface where lipase works.'),
  },
  {
    q: L('Warum hilft eine große Oberfläche im Dünndarm?', 'Why does a large surface in the small intestine help?'),
    right: L('Mehr Bausteine können gleichzeitig hindurch.', 'More building blocks can pass through at once.'),
    wrong: [L('Mehr Speisebrei kann gelagert werden.', 'More food pulp can be stored there.'), L('Mehr Säure kann die Keime abtöten.', 'More acid can kill the germs there.'), L('Mehr Luft kann ins Blut gelangen.', 'More air can get into the blood there.')],
    why: L('Aufgenommen wird an der Oberfläche. Je größer sie ist, desto mehr Bausteine gelangen in derselben Zeit hindurch.', 'Absorption happens at the surface. The larger it is, the more building blocks pass through in the same time.'),
  },
  {
    q: L('Warum spaltet Pepsin im Mund kein Eiweiß, im Magen aber schon?', 'Why would pepsin not work in the mouth but works in the stomach?'),
    right: L('Es braucht die saure Umgebung des Magens.', 'It needs the acidic setting of the stomach.'),
    wrong: [L('Im Mund gibt es gar keine Eiweißmoleküle.', 'There are no protein molecules in the mouth.'), L('Es braucht die Galle aus der Gallenblase.', 'It needs the bile from the gall bladder.'), L('Der Speichel ist viel zu sauer dafür.', 'Saliva is far too acidic for it.')],
    why: L('Pepsin arbeitet am besten bei etwa pH 1 bis 2, Speichel hat etwa pH 7.', 'Pepsin works best at about pH 1 to 2, saliva has about pH 7.'),
  },
  {
    q: L('Welchen Weg nehmen Fettbausteine zuerst, wenn die Zotte sie aufnimmt?', 'Which way do fat parts take first when a villus absorbs them?'),
    right: L('Als Fetttröpfchen in die Lymphe.', 'As fat droplets into the lymph.'),
    wrong: [L('Direkt über die Pfortader zur Leber.', 'Straight through the portal vein to the liver.'), L('Zurück in den Magen zum Zerlegen.', 'Back to the stomach to be broken down.'), L('Durch die Gallenblase ins Blut.', 'Through the gall bladder into the blood.')],
    why: L('In den Darmzellen wird wieder Fett aufgebaut. Die Tröpfchen gehen in die Lymphe und später ins Blut.', 'The gut cells build fat again. The droplets go into the lymph and later into the blood.'),
  },
];

const GALLE: readonly Question[] = [
  {
    q: L('Ein Glas enthält Öl und Wasser, dazu Galle, aber keine Lipase. Was siehst du nach dem Schütteln?', 'A glass holds oil and water plus bile but no lipase. What do you see after shaking?'),
    right: L('Viele kleine Tropfen, keine Fettsäuren.', 'Many small drops, no fatty acids.'),
    wrong: [L('Viele kleine Tropfen und Fettsäuren.', 'Many small drops and fatty acids.'), L('Einen großen Tropfen und Fettsäuren.', 'One large drop and fatty acids.'), L('Einen großen Tropfen, sonst nichts.', 'One large drop and nothing else.')],
    why: L('Galle emulgiert: Sie zerteilt das Fett. Spalten kann nur die Lipase.', 'Bile emulsifies: it breaks up fat. Only lipase can split it.'),
  },
  {
    q: L('Zwei Gläser mit Lipase: eines mit Galle, eines ohne. In welchem entstehen schneller Fettsäuren?', 'Two glasses with lipase, one with bile and one without. Where do fatty acids form faster?'),
    right: L('Mit Galle, die Oberfläche ist größer.', 'With bile, the surface is larger.'),
    wrong: [L('Ohne Galle, die Lipase hat mehr Platz.', 'Without bile, lipase has more room.'), L('Mit Galle, denn Galle spaltet selbst.', 'With bile, because bile splits fat itself.'), L('In beiden gleich, die Lipase ist gleich.', 'Both the same, the lipase is the same.')],
    why: L('Lipase arbeitet nur an der Grenze zwischen Fett und Wasser. Viele kleine Tropfen haben eine größere Grenzfläche.', 'Lipase only works at the boundary between fat and water. Many small drops have a larger boundary.'),
  },
];

const DROPS = [8, 27, 64, 125, 1000] as const;
/** Rohrmaße: Durchmesser in cm, Länge in m */
const TUBES: readonly (readonly [number, number])[] = [
  [2, 3],
  [2.5, 4],
  [3, 3],
  [2.5, 2],
  [3, 5],
  [4, 2],
];

export function makeTask(n: number, level: Level): DigestTask {
  const nn = Math.max(1, Math.round(n));
  const kinds = KINDS[level];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const round = Math.floor((nn - 1) / kinds.length);
  const r = seededRandom(nn * 7919 + (level === 'grund' ? 41 : 6007));
  const base = { n: nn, level, kind };
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: DigestTask['data'] = {}, figure?: TaskFigure): DigestTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
  };
  const ask = (q: Question, data: DigestTask['data'] = {}): DigestTask => choice(q.q, q.right, q.wrong, q.why, data);
  const numeric = (question: Loc, answer: number, tol: number, unit: string, solution: Loc, data: DigestTask['data'], figure?: TaskFigure): DigestTask => ({ ...base, question, choices: null, answer, tol, unit, solution, data, figure });
  /** vier Einträge in gemischter Reihenfolge; Antwort: ihre Nummern in der richtigen Folge */
  const order = (names: readonly Loc[], question: (ex: string) => Loc, data: DigestTask['data']): DigestTask => {
    let items = mix(r, names);
    if (items.every((x, i) => x === names[i])) items = [...items].reverse();
    const digits = names.map((x) => items.indexOf(x) + 1).join('');
    const way = (lang: 'de' | 'en') => names.map((x) => x[lang]).join(' → ');
    return numeric(question(digits === '2143' ? '3142' : '2143'), Number(digits), 0, '', L(`${way('de')}. Also ${digits}.`, `${way('en')}. So ${digits}.`), data, { type: 'liste', items });
  };
  switch (kind) {
    case 'ordnen': {
      const ids = mix(r, PATH).slice(0, 4).sort((a, b) => PATH.indexOf(a) - PATH.indexOf(b));
      return order(
        ids.map((id) => T(`st_${id}` as TextKey)),
        (ex) => L(`Ordne den Weg der Nahrung. Gib die vier Nummern vom Mund in Richtung Ausgang ein (z. B. ${ex}).`, `Order the path of the food. Enter the four numbers from the mouth towards the exit (e.g. ${ex}).`),
        { ids: ids.join() },
      );
    }
    case 'folge': {
      const o = ORDERS[round % ORDERS.length]!;
      return order(o.steps, (ex) => L(`${o.title.de}: In welcher Reihenfolge geschieht das? Gib die vier Nummern ein (z. B. ${ex}).`, `${o.title.en[0]!.toUpperCase()}${o.title.en.slice(1)}: in which order does this happen? Enter the four numbers (e.g. ${ex}).`), { item: round % ORDERS.length });
    }
    case 'teil': {
      const part = ORGAN_PARTS[(round * 3 + nn) % ORGAN_PARTS.length]!;
      const others = mix(r, ORGAN_PARTS.filter((x) => x.id !== part.id)).slice(0, 3);
      return choice(L('Welches Organ ist hervorgehoben?', 'Which organ is highlighted?'), part.name, others.map((x) => x.name), part.why, { part: part.id }, { type: 'teil', organ: part.id });
    }
    case 'aufgabe':
      return ask(FUNCTIONS[(round + Math.floor(nn / 7)) % FUNCTIONS.length]!, { item: (round + Math.floor(nn / 7)) % FUNCTIONS.length });
    case 'enzym':
      return ask(ENZYMES[round % ENZYMES.length]!, { item: round % ENZYMES.length });
    case 'baustein': {
      const [from, to, why] = BLOCKS[round % BLOCKS.length]!;
      const wrong = [GLUCOSE, AMINO, GLYCEROL, SHORT].filter((x) => x !== to);
      return choice(L(`In welche Bausteine wird ${from.de} am Ende zerlegt?`, `Into which building blocks is ${from.en} finally broken down?`), to, wrong, why, { item: round % BLOCKS.length });
    }
    case 'aussage': {
      const right = RIGHT[(round * 5 + nn) % RIGHT.length]!;
      return choice(L('Welche Aussage stimmt?', 'Which statement is correct?'), right, mix(r, WRONG).slice(0, 3), L(`Richtig ist: ${right.de}`, `Correct: ${right.en}`), { right: right.de });
    }
    case 'flaeche': {
      const a = pick(r, [0.2, 0.25, 0.3, 0.4] as const);
      const full = r() < 0.5;
      const res = a * FACTORS[1]! * FACTORS[2]! * (full ? FACTORS[3]! : 1);
      const de = full ? `${num(a, 'de')} · 1,6 · 6,5 · 13` : `${num(a, 'de')} · 1,6 · 6,5`;
      const en = full ? `${num(a, 'en')} · 1.6 · 6.5 · 13` : `${num(a, 'en')} · 1.6 · 6.5`;
      return numeric(
        L(
          `Ein Darmstück hat als glattes Rohr ${num(a, 'de')} m² Innenfläche. Falten vergrößern 1,6-mal, Zotten 6,5-mal${full ? ', Mikrovilli 13-mal' : ''}. Wie groß ist die Fläche ${full ? 'mit allen drei Stufen' : 'mit Falten und Zotten'} (eine Stelle nach dem Komma)?`,
          `As a smooth tube, a piece of gut has an inner surface of ${num(a, 'en')} m². Folds enlarge it 1.6 times, villi 6.5 times${full ? ', microvilli 13 times' : ''}. What is the surface ${full ? 'with all three steps' : 'with folds and villi'} (one decimal place)?`,
        ),
        res,
        0.051,
        'm²',
        L(`${de} ≈ ${num(res, 'de', 1)} m². Die Faktoren werden multipliziert, nicht addiert.`, `${en} ≈ ${num(res, 'en', 1)} m². The factors are multiplied, not added.`),
        { a, full: full ? 1 : 0 },
      );
    }
    case 'rohr': {
      const [d, l] = TUBES[(round * 5 + Math.floor(r() * 2)) % TUBES.length]!;
      const res = Math.PI * (d / 100) * l;
      return numeric(
        L(`Ein glattes Rohr ist ${num(l, 'de')} m lang und hat ${num(d, 'de')} cm Durchmesser. Wie groß ist seine Innenfläche π · d · l (zwei Stellen nach dem Komma)?`, `A smooth tube is ${num(l, 'en')} m long and ${num(d, 'en')} cm in diameter. What is its inner surface π · d · l (two decimal places)?`),
        res,
        0.0061,
        'm²',
        L(`π · ${num(d / 100, 'de')} m · ${num(l, 'de')} m ≈ ${num(res, 'de', 2)} m².`, `π · ${num(d / 100, 'en')} m · ${num(l, 'en')} m ≈ ${num(res, 'en', 2)} m².`),
        { d, l },
        { type: 'rohr' },
      );
    }
    case 'tropfen': {
      const k = DROPS[(round * 2 + Math.floor(r() * 2)) % DROPS.length]!;
      const res = Math.round(Math.cbrt(k));
      return numeric(
        L(`Ein Fetttropfen wird in ${k} gleich große Tropfen zerteilt. Auf das Wievielfache wächst die gesamte Oberfläche?`, `A fat drop is broken into ${k} drops of equal size. By what factor does the total surface area grow?`),
        res,
        0.001,
        '',
        L(`Die Oberfläche wächst mit ∛n: ∛${k} = ${res}. Die Fettmenge bleibt gleich.`, `The surface grows with ∛n: ∛${k} = ${res}. The amount of fat stays the same.`),
        { n: k },
        { type: 'tropfen', n: k },
      );
    }
    case 'zeit': {
      const most = r() < 0.5;
      const res = most ? 11 : 4;
      return numeric(
        L(`Richtwerte: Magen 1 bis 5 h, Dünndarm 3 bis 6 h. Wie viele Stunden dauert der Weg durch beide zusammen ${most ? 'höchstens' : 'mindestens'}?`, `Typical values: stomach 1 to 5 h, small intestine 3 to 6 h. How many hours does the way through both take at ${most ? 'most' : 'least'}?`),
        res,
        0.001,
        'h',
        most ? L('5 h + 6 h = 11 h.', '5 h + 6 h = 11 h.') : L('1 h + 3 h = 4 h.', '1 h + 3 h = 4 h.'),
        { most: most ? 1 : 0 },
      );
    }
    case 'galle':
      return ask(GALLE[round % GALLE.length]!, { item: round % GALLE.length });
    case 'deutung':
      return ask(MEANING[round % MEANING.length]!, { item: round % MEANING.length });
  }
}

/** Prüft eine Eingabe; null = keine Zahl. Tausendertrennung ist erlaubt. */
export function checkTask(t: DigestTask, raw: string): boolean | null {
  const s = joinThousands(raw, t.answer)
    .trim()
    .replace(/\s*(%|m²|m2|h)$/i, '')
    .replace(/\s+/g, '')
    .replace(/−/g, '-')
    .replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return t.choices ? x === t.answer : Math.abs(x - t.answer) <= t.tol + 1e-9;
}
