/**
 * Übungsaufgaben „PCR und Gelelektrophorese“: acht Arten im Grundniveau, acht im
 * erhöhten Niveau. Zahlen, Bilder und falsche Antworten wechseln mit der Nummer.
 */
import { groupThousands, joinThousands, seededRandom } from '../../../sim-core';
import { ENZYMES, ENZYME_IDS, overhang, targetDuplexes, type Profile } from './model';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind =
  | 'temp' | 'ablauf' | 'zutat' | 'verdoppeln' | 'laufen' | 'ladung' | 'schnitte' | 'aussage'
  | 'ziel' | 'rest' | 'zyklen' | 'zufall' | 'zeit' | 'ueberhang' | 'folge' | 'finger' | 'marker';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['temp', 'verdoppeln', 'zutat', 'laufen', 'ablauf', 'schnitte', 'ladung', 'aussage'],
  erhoeht: ['ziel', 'marker', 'rest', 'finger', 'zyklen', 'folge', 'ueberhang', 'zeit', 'zufall'],
};

export type TaskFigure =
  | { type: 'liste'; items: readonly Loc[] }
  | { type: 'marker'; bp: number }
  | { type: 'finger'; ref: Profile; people: readonly Profile[] }
  | { type: 'dna'; total: number; a: number; b: number };

export interface GeneTask {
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
  data: Record<string, number | string>;
}

const L = (de: string, en: string): Loc => ({ de, en });
const S = (s: string): Loc => ({ de: s, en: s });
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

/** ganze Zahl mit Tausendertrennung */
export const big = (x: number): string => groupThousands(String(x));

interface Question {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
}

const TEMPS: readonly Question[] = [
  {
    q: L('Bei welcher Temperatur trennen sich die beiden DNA-Stränge?', 'At which temperature do the two DNA strands separate?'),
    right: S('95 °C'),
    wrong: [S('55 °C'), S('72 °C'), S('37 °C')],
    why: L('Bei etwa 95 °C lösen sich die Wasserstoffbrücken zwischen den Basen. Das macht die Hitze, nicht die Polymerase.', 'At about 95 °C the hydrogen bonds between the bases break. Heat does this, not the polymerase.'),
  },
  {
    q: L('Bei welcher Temperatur lagern sich die Primer an?', 'At which temperature do the primers bind?'),
    right: S('55 °C'),
    wrong: [S('95 °C'), S('72 °C'), S('20 °C')],
    why: L('Beim Abkühlen auf etwa 55 °C (je nach Primer 50 bis 65 °C) binden die Primer an ihre Stelle.', 'Cooling to about 55 °C (50 to 65 °C depending on the primer) lets the primers bind.'),
  },
  {
    q: L('Bei welcher Temperatur verlängert die Polymerase die Primer?', 'At which temperature does the polymerase extend the primers?'),
    right: S('72 °C'),
    wrong: [S('95 °C'), S('55 °C'), S('37 °C')],
    why: L('Die hitzestabile Polymerase arbeitet am besten bei etwa 72 °C.', 'The heat stable polymerase works best at about 72 °C.'),
  },
];

const INGREDIENTS: readonly Question[] = [
  {
    q: L('Wozu dienen die Primer?', 'What are the primers for?'),
    right: L('Sie legen fest, welcher Abschnitt kopiert wird.', 'They set which section gets copied.'),
    wrong: [L('Sie trennen die beiden Stränge in der Hitze.', 'They separate the two strands in the heat.'), L('Sie schneiden die DNA an bestimmten Stellen.', 'They cut the DNA at certain sites.'), L('Sie liefern die Energie für den Thermocycler.', 'They supply energy for the thermocycler.')],
    why: L('Die Polymerase kann nur an ein vorhandenes 3′-Ende anbauen. Die Primer geben Anfang und Ziel vor.', 'The polymerase can only add to an existing 3′ end. The primers give the start and the target.'),
  },
  {
    q: L('Was macht die DNA-Polymerase bei der PCR?', 'What does the DNA polymerase do in PCR?'),
    right: L('Sie baut Nukleotide an das 3′-Ende an.', 'It adds nucleotides to the 3′ end.'),
    wrong: [L('Sie trennt den Doppelstrang in der Hitze.', 'It separates the double strand in the heat.'), L('Sie trennt die Stücke nach ihrer Länge.', 'It separates the pieces by their length.'), L('Sie baut Nukleotide an das 5′-Ende an.', 'It adds nucleotides to the 5′ end.')],
    why: L('Jeder neue Strang wächst von 5′ nach 3′, also nur am 3′-Ende.', 'Every new strand grows from 5′ to 3′, so only at the 3′ end.'),
  },
  {
    q: L('Warum braucht man eine hitzestabile Polymerase?', 'Why is a heat stable polymerase needed?'),
    right: L('Sie übersteht das Erhitzen auf 95 °C.', 'It survives heating to 95 °C.'),
    wrong: [L('Sie erhitzt das Gefäß auf 95 °C.', 'It heats the tube to 95 °C.'), L('Sie arbeitet nur bei 4 °C richtig.', 'It only works well at 4 °C.'), L('Sie braucht keine Nukleotide mehr.', 'It needs no nucleotides any more.')],
    why: L('Sonst müsste man in jedem Zyklus neues Enzym zugeben.', 'Otherwise new enzyme would have to be added in every cycle.'),
  },
  {
    q: L('Wozu dienen die Nukleotide im Gefäß?', 'What are the nucleotides in the tube for?'),
    right: L('Sie sind die Bausteine der neuen Stränge.', 'They are building blocks of the new strands.'),
    wrong: [L('Sie sind die Vorlage für neue Stränge.', 'They are the template for new strands.'), L('Sie legen Anfang und Ende genau fest.', 'They set the start and the end exactly.'), L('Sie halten die Temperatur ganz konstant.', 'They keep the temperature constant.')],
    why: L('Aus den vier Sorten A, T, G und C baut die Polymerase die neuen Stränge.', 'The polymerase builds the new strands from the four kinds A, T, G and C.'),
  },
  {
    q: L('Wozu dient der Puffer im Gefäß?', 'What is the buffer in the tube for?'),
    right: L('Er sorgt für passende Bedingungen fürs Enzym.', 'It keeps the right conditions for the enzyme.'),
    wrong: [L('Er bildet die Vorlage für die neuen Stränge.', 'It forms the template for the new strands.'), L('Er schneidet die DNA in passende Stücke.', 'It cuts the DNA into suitable pieces.'), L('Er färbt die Banden auf dem Leuchttisch.', 'It stains the bands on the light table.')],
    why: L('Der Puffer hält den pH-Wert stabil und liefert Ionen, die die Polymerase braucht.', 'The buffer keeps the pH stable and supplies ions the polymerase needs.'),
  },
];

const RUN: readonly Question[] = [
  {
    q: L('Welches Stück läuft im Gel am weitesten?', 'Which piece runs farthest in the gel?'),
    right: S('300 bp'),
    wrong: [S('900 bp'), S('2000 bp'), S('5000 bp')],
    why: L('Kleine Stücke kommen leichter durch die Maschen des Gels.', 'Small pieces get through the mesh of the gel more easily.'),
  },
  {
    q: L('Welches Stück bleibt im Gel am nächsten bei den Taschen?', 'Which piece stays closest to the wells?'),
    right: S('6000 bp'),
    wrong: [S('2500 bp'), S('1000 bp'), S('400 bp')],
    why: L('Große Stücke bleiben im Gel öfter hängen und kommen langsamer voran.', 'Large pieces get held back in the gel and move more slowly.'),
  },
];

const CHARGE: readonly Question[] = [
  {
    q: L('Zu welchem Pol wandert DNA im Gel?', 'Towards which pole does DNA move in the gel?'),
    right: L('zum Pluspol, denn DNA ist negativ', 'to the plus pole, as DNA is negative'),
    wrong: [L('zum Minuspol, denn DNA ist positiv', 'to the minus pole, as DNA is positive'), L('zum Minuspol, denn DNA ist negativ', 'to the minus pole, as DNA is negative'), L('zum Pluspol, denn DNA ist positiv', 'to the plus pole, as DNA is positive')],
    why: L('Die Phosphatgruppen machen die DNA negativ. Entgegengesetzte Ladungen ziehen sich an.', 'The phosphate groups make DNA negative. Opposite charges attract.'),
  },
  {
    q: L('Warum laufen kleine DNA-Stücke weiter als große?', 'Why do small DNA pieces run farther than large ones?'),
    right: L('Sie kommen leichter durch das Gel.', 'They get through the gel more easily.'),
    wrong: [L('Sie haben je Base mehr Ladung.', 'They carry more charge per base.'), L('Sie werden vom Minuspol gezogen.', 'They are pulled by the minus pole.'), L('Sie bekommen mehr Spannung ab.', 'They get more of the voltage.')],
    why: L('Die Ladung je Länge ist bei allen Stücken gleich. Den Unterschied macht das Gel.', 'The charge per length is the same for all pieces. The gel makes the difference.'),
  },
];

const RIGHT: readonly Loc[] = [
  L('Die Hitze trennt die beiden Stränge.', 'Heat separates the two strands.'),
  L('Kopiert wird nur ein Abschnitt der DNA.', 'Only one section of the DNA is copied.'),
  L('Eine Bande enthält sehr viele Stücke.', 'One band contains very many pieces.'),
  L('Neue Stränge wachsen am 3′-Ende.', 'New strands grow at the 3′ end.'),
  L('Verglichen werden beim STR nur Längen.', 'STR testing compares only lengths.'),
  L('Die Stücke haben je Länge gleiche Ladung.', 'Pieces have equal charge per length.'),
];
const WRONG: readonly Loc[] = [
  L('Die Polymerase trennt die beiden Stränge.', 'The polymerase separates the strands.'),
  L('Kopiert wird immer die gesamte DNA.', 'The entire DNA is always copied.'),
  L('Eine Bande ist ein einzelnes Molekül.', 'One band is a single molecule.'),
  L('Neue Stränge wachsen am 5′-Ende.', 'New strands grow at the 5′ end.'),
  L('Ein STR-Muster zeigt das Aussehen.', 'An STR pattern shows the looks.'),
  L('Große Stücke haben mehr Ladung je Länge.', 'Large pieces have more charge per length.'),
  L('Die Primer bestehen aus Aminosäuren.', 'The primers are made of amino acids.'),
];

const CONSEQUENCE: readonly Question[] = [
  {
    q: L('Im Gefäß ist nur einer der beiden Primer. Was passiert?', 'Only one of the two primers is in the tube. What happens?'),
    right: L('Die Menge wächst nur linear, keine Bande.', 'The amount grows only linearly, no band.'),
    wrong: [L('Die Menge verdoppelt sich wie gewohnt.', 'The amount doubles just as usual.'), L('Es entsteht nur eine halb so dicke Bande.', 'A band half as thick appears.'), L('Die Vorlage wird in Stücke geschnitten.', 'The template is cut into pieces.')],
    why: L('Nur ein Strang wird kopiert. Je Zyklus kommt ein neuer Strang dazu, nach 30 Zyklen also nur etwa 30.', 'Only one strand is copied. Each cycle adds one new strand, so only about 30 after 30 cycles.'),
  },
  {
    q: L('Die Polymerase fehlt. Was zeigt das Gel nach 30 Zyklen?', 'The polymerase is missing. What does the gel show after 30 cycles?'),
    right: L('keine Bande, es wird nichts kopiert', 'no band, nothing is copied'),
    wrong: [L('eine Bande, nur etwas dünner', 'a band, just a bit thinner'), L('zwei Banden aus Primern', 'two bands made of primers'), L('eine Bande aus Nukleotiden', 'a band made of nucleotides')],
    why: L('Ohne Enzym werden keine Nukleotide an die Primer angebaut.', 'Without the enzyme no nucleotides are added to the primers.'),
  },
  {
    q: L('Nach etwa 30 Zyklen wächst die Menge kaum noch. Warum?', 'After about 30 cycles the amount hardly grows. Why?'),
    right: L('Primer und Nukleotide werden knapp.', 'Primers and nucleotides run short.'),
    wrong: [L('Die DNA ist dann komplett zerschnitten.', 'The DNA is then completely cut up.'), L('Die Temperatur steigt nicht mehr an.', 'The temperature no longer rises.'), L('Die Stränge lassen sich nicht trennen.', 'The strands can no longer separate.')],
    why: L('Vorräte gehen zur Neige und das Enzym lässt nach. Die Kurve knickt ab.', 'Supplies run low and the enzyme weakens. The curve bends over.'),
  },
];

const STEPS: readonly Loc[] = [
  L('Gemisch ansetzen', 'prepare the mix'),
  L('Stränge trennen (95 °C)', 'separate strands (95 °C)'),
  L('Primer anlagern (55 °C)', 'bind primers (55 °C)'),
  L('Stränge verlängern (72 °C)', 'extend strands (72 °C)'),
];

const MARKER_SIZES = [350, 750, 1500, 4000, 8000] as const;

/** zufälliges STR-Muster: je Ort zwei Anzahlen */
const profile = (r: Rand): Profile =>
  [8, 13, 6].map((base) => {
    const a = base + Math.floor(r() * 4);
    const b = base + Math.floor(r() * 4);
    return [Math.min(a, b), Math.max(a, b)] as const;
  });
const same = (x: Profile, y: Profile): boolean => x.every((l, i) => l[0] === y[i]![0] && l[1] === y[i]![1]);

export function makeTask(n: number, level: Level): GeneTask {
  const nn = Math.max(1, Math.round(n));
  const kinds = KINDS[level];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const round = Math.floor((nn - 1) / kinds.length);
  const r = seededRandom(nn * 6151 + (level === 'grund' ? 29 : 4001));
  const base = { n: nn, level, kind };
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: GeneTask['data'] = {}, figure?: TaskFigure): GeneTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
  };
  const ask = (list: readonly Question[]): GeneTask => {
    const i = (round + Math.floor(r() * list.length)) % list.length;
    const q = list[i]!;
    return choice(q.q, q.right, q.wrong, q.why, { item: i });
  };
  const numeric = (question: Loc, answer: number, unit: string, solution: Loc, data: GeneTask['data'], figure?: TaskFigure): GeneTask => ({ ...base, question, choices: null, answer, tol: 0, unit, solution, data, figure });

  switch (kind) {
    case 'temp':
      return ask(TEMPS);
    case 'zutat':
      return ask(INGREDIENTS);
    case 'laufen':
      return ask(RUN);
    case 'ladung':
      return ask(CHARGE);
    case 'folge':
      return ask(CONSEQUENCE);
    case 'aussage': {
      const right = RIGHT[(round * 5 + nn) % RIGHT.length]!;
      return choice(L('Welche Aussage stimmt?', 'Which statement is correct?'), right, mix(r, WRONG).slice(0, 3), L(`Richtig ist: ${right.de}`, `Correct: ${right.en}`), { right: right.de });
    }
    case 'ablauf': {
      let items = mix(r, STEPS);
      if (items.every((x, i) => x === STEPS[i])) items = [...items].reverse();
      const digits = STEPS.map((x) => items.indexOf(x) + 1).join('');
      const way = (lang: 'de' | 'en') => STEPS.map((x) => x[lang]).join(' → ');
      // das Beispiel darf nie die Lösung sein
      const ex = digits === '4321' ? '3412' : '4321';
      return numeric(
        L(`Ordne den Ablauf einer PCR. Gib die vier Nummern vom ersten bis zum letzten Schritt ein (z. B. ${ex}).`, `Put a PCR run in order. Enter the four numbers from the first to the last step (e.g. ${ex}).`),
        Number(digits),
        '',
        L(`${way('de')}. Also ${digits}.`, `${way('en')}. So ${digits}.`),
        {},
        { type: 'liste', items },
      );
    }
    case 'verdoppeln': {
      const cycles = pick(r, [3, 4, 5, 6, 8, 10, 12, 14, 16, 20] as const);
      const start = pick(r, [1, 1, 5, 10] as const);
      const res = start * 2 ** cycles;
      return numeric(
        L(
          `Zu Beginn ${start === 1 ? 'liegt 1 Doppelstrang' : `liegen ${start} Doppelstränge`} im Gefäß. Wie viele Doppelstränge sind es im Idealfall nach ${cycles} Zyklen?`,
          `At the start ${start === 1 ? 'there is 1 double strand' : `there are ${start} double strands`} in the tube. How many double strands are there ideally after ${cycles} cycles?`,
        ),
        res,
        '',
        L(`Je Zyklus verdoppelt sich die Zahl: ${start} · 2^${cycles} = ${big(res)}.`, `The number doubles each cycle: ${start} · 2^${cycles} = ${big(res)}.`),
        { n: cycles, start },
      );
    }
    case 'schnitte': {
      const sites = 1 + ((round + Math.floor(r() * 5)) % 5);
      const enzyme = ENZYMES[ENZYME_IDS[(round + nn) % ENZYME_IDS.length]!].name;
      return numeric(
        L(
          `Ein lineares DNA-Stück hat ${sites} Erkennungs${sites === 1 ? 'stelle' : 'stellen'} für ${enzyme}. In wie viele Stücke wird es geschnitten?`,
          `A linear piece of DNA has ${sites} recognition site${sites === 1 ? '' : 's'} for ${enzyme}. Into how many pieces is it cut?`,
        ),
        sites + 1,
        '',
        L(`Bei einem linearen Stück gibt jeder Schnitt ein Stück mehr: ${sites} + 1 = ${sites + 1}.`, `For a linear piece every cut adds one piece: ${sites} + 1 = ${sites + 1}.`),
        { sites },
      );
    }
    case 'ziel': {
      const cycles = 3 + ((round * 2 + Math.floor(r() * 3)) % 8);
      const res = targetDuplexes(cycles);
      return numeric(
        L(`Aus 1 Doppelstrang: Wie viele Doppelstränge bestehen nach ${cycles} Zyklen aus zwei Strängen mit genau der Ziellänge?`, `Starting from 1 double strand: after ${cycles} cycles, how many double strands consist of two strands with exactly the target length?`),
        res,
        '',
        L(`2^${cycles} − 2 · ${cycles} = ${big(2 ** cycles)} − ${2 * cycles} = ${big(res)}.`, `2^${cycles} − 2 · ${cycles} = ${big(2 ** cycles)} − ${2 * cycles} = ${big(res)}.`),
        { n: cycles },
      );
    }
    case 'rest': {
      const total = pick(r, [3000, 4000, 5000, 6000] as const);
      const a = pick(r, [400, 700, 900, 1100] as const);
      const b = pick(r, [800, 1200, 1500] as const);
      const res = total - a - b;
      return numeric(
        L(
          `Ein lineares Stück mit ${total} bp wird an zwei Stellen geschnitten. Zwei der Stücke sind ${a} bp und ${b} bp lang. Wie lang ist das dritte?`,
          `A linear piece of ${total} bp is cut at two sites. Two of the pieces are ${a} bp and ${b} bp long. How long is the third one?`,
        ),
        res,
        'bp',
        L(`Alle Stücke zusammen sind so lang wie vorher: ${total} − ${a} − ${b} = ${res} bp.`, `All pieces together are as long as before: ${total} − ${a} − ${b} = ${res} bp.`),
        { total, a, b },
        { type: 'dna', total, a, b },
      );
    }
    case 'zyklen': {
      const goal = pick(r, [100, 1000, 10000, 100000, 1000000, 1000000000] as const);
      const res = Math.ceil(Math.log2(goal));
      return numeric(
        L(`Aus 1 Doppelstrang sollen im Idealfall mindestens ${big(goal)} Doppelstränge werden. Wie viele Zyklen braucht man mindestens?`, `Starting from 1 double strand you want at least ${big(goal)} double strands (ideal case). How many cycles are needed at least?`),
        res,
        '',
        L(`2^${res - 1} = ${big(2 ** (res - 1))} ist noch zu wenig, 2^${res} = ${big(2 ** res)} reicht. Also ${res} Zyklen.`, `2^${res - 1} = ${big(2 ** (res - 1))} is not enough, 2^${res} = ${big(2 ** res)} is. So ${res} cycles.`),
        { goal },
      );
    }
    case 'zufall': {
      const k = 3 + ((round + Math.floor(r() * 4)) % 5);
      const res = 10 ** k;
      return numeric(
        L(
          `Rechenmodell: An jedem von ${k} unabhängigen Orten hat eine zufällige Person mit der Wahrscheinlichkeit 0,1 dasselbe Muster. Ergänze: Die Wahrscheinlichkeit für alle ${k} Orte ist 1 zu …`,
          `Model: at each of ${k} independent loci a random person has the same pattern with probability 0.1. Complete: the probability for all ${k} loci is 1 in …`,
        ),
        res,
        '',
        L(`Bei unabhängigen Orten wird multipliziert: 0,1^${k} = 1 zu ${big(res)}.`, `For independent loci you multiply: 0.1^${k} = 1 in ${big(res)}.`),
        { k },
      );
    }
    case 'zeit': {
      const cycles = pick(r, [20, 25, 30, 35, 40] as const);
      return numeric(
        L(`Ein Zyklus dauert 30 s Trennen, 30 s Anlagern und 60 s Verlängern. Wie viele Minuten dauern ${cycles} Zyklen (ohne Heizzeiten)?`, `A cycle takes 30 s to separate, 30 s to bind and 60 s to extend. How many minutes do ${cycles} cycles take (without heating times)?`),
        cycles * 2,
        'min',
        L(`Ein Zyklus dauert 120 s = 2 min. ${cycles} · 2 min = ${cycles * 2} min.`, `One cycle takes 120 s = 2 min. ${cycles} · 2 min = ${cycles * 2} min.`),
        { n: cycles },
      );
    }
    case 'ueberhang': {
      const e = ENZYMES[ENZYME_IDS[(round + Math.floor(r() * 3)) % 3]!];
      const cutText = `5′-${e.site.slice(0, e.cut)}^${e.site.slice(e.cut)}-3′`;
      const right = overhang(e) ? L(`5′-Überhang ${overhang(e)}`, `5′ overhang ${overhang(e)}`) : L('glatte Enden', 'blunt ends');
      const all = [L('5′-Überhang AATT', '5′ overhang AATT'), L('5′-Überhang AGCT', '5′ overhang AGCT'), L('5′-Überhang GATC', '5′ overhang GATC'), L('glatte Enden', 'blunt ends')];
      return choice(
        L(`${e.name} schneidet ${cutText} (in beiden Strängen gleich gelesen). Welche Enden entstehen?`, `${e.name} cuts ${cutText} (read the same way on both strands). Which ends are produced?`),
        right,
        all.filter((x) => x.de !== right.de),
        overhang(e)
          ? L(`Beide Stränge werden versetzt geschnitten. Die Basen ${overhang(e)} stehen am 5′-Ende über (klebrige Enden).`, `Both strands are cut at offset positions. The bases ${overhang(e)} stick out at the 5′ end (sticky ends).`)
          : L('Beide Stränge werden an derselben Stelle geschnitten. Es steht nichts über.', 'Both strands are cut at the same place. Nothing sticks out.'),
        { enzyme: e.id },
      );
    }
    case 'finger': {
      const ref = profile(r);
      const people: Profile[] = [];
      while (people.length < 2) {
        const other = profile(r);
        // an höchstens zwei Orten gleich, damit ein Vergleich nötig ist
        const mixed = other.map((l, i) => (r() < 0.4 && i < 2 ? ref[i]! : l));
        if (!same(mixed, ref) && !people.some((p) => same(p, mixed))) people.push(mixed);
      }
      const right = Math.floor(r() * 3);
      people.splice(right, 0, ref);
      const names = ['A', 'B', 'C'].map((x) => L(`Person ${x}`, `Person ${x}`));
      return {
        ...base,
        question: L('Welche Person passt an allen drei Orten zur Spur?', 'Which person matches the trace at all three loci?'),
        choices: names,
        answer: right + 1,
        tol: 0,
        solution: L(`Nur Person ${'ABC'[right]} hat an jedem Ort dieselben Längen wie die Spur. Das heißt: Die Spur kann von ihr stammen.`, `Only person ${'ABC'[right]} has the same lengths as the trace at every locus. So the trace can come from this person.`),
        data: { right },
        figure: { type: 'finger', ref, people },
      };
    }
    case 'marker': {
      const i = (round + Math.floor(r() * MARKER_SIZES.length)) % MARKER_SIZES.length;
      const bp = MARKER_SIZES[i]!;
      const wrong = MARKER_SIZES.filter((x) => x !== bp);
      const about = (x: number) => L(`etwa ${x} bp`, `about ${x} bp`);
      return choice(
        L('Links läuft der Größenmarker, rechts eine Probe. Wie lang ist die DNA in der Probe etwa?', 'The size marker runs on the left, a sample on the right. About how long is the DNA in the sample?'),
        about(bp),
        mix(r, wrong).slice(0, 3).map(about),
        L(`Die Bande liegt zwischen den passenden Banden des Markers, bei etwa ${bp} bp.`, `The band lies between the matching marker bands, at about ${bp} bp.`),
        { bp },
        { type: 'marker', bp },
      );
    }
  }
}

/** Prüft eine Eingabe; null = keine Zahl. Tausendertrennung ist erlaubt. */
export function checkTask(task: GeneTask, raw: string): boolean | null {
  const s = joinThousands(raw, task.answer)
    .trim()
    .replace(/\s*(bp|min|°C)$/i, '')
    .replace(/\s+/g, '')
    .replace(/−/g, '-')
    .replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return task.choices ? x === task.answer : Math.abs(x - task.answer) <= task.tol + 1e-9;
}
