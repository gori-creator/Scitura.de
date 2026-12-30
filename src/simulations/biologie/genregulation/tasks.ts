/**
 * Übungsaufgaben „Genregulation“: sieben Arten im Grundniveau, sieben im erhöhten
 * Niveau. Zahlen, Bilder und falsche Antworten wechseln mit der Aufgabennummer.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { DOUBLING_GLC, DOUBLING_LAC, MRNA, type Part } from './model';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind =
  | 'ordnen'
  | 'teil'
  | 'aufgabe'
  | 'gen'
  | 'bindet'
  | 'zustand'
  | 'aussage'
  | 'folge'
  | 'mutant'
  | 'faktor'
  | 'verdopplung'
  | 'deutung'
  | 'vergleich'
  | 'kurve';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['ordnen', 'teil', 'aufgabe', 'gen', 'bindet', 'zustand', 'aussage'],
  erhoeht: ['folge', 'mutant', 'faktor', 'verdopplung', 'deutung', 'vergleich', 'kurve'],
};

export type TaskFigure =
  | { type: 'liste'; items: readonly Loc[] }
  | { type: 'teil'; part: Part }
  | { type: 'zustand'; lac: boolean; glu: boolean }
  | { type: 'kurve'; upto: number };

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
  /** Ausgangswerte, mit denen Tests die Lösung nachrechnen */
  data: Record<string, number | string>;
}

const L = (de: string, en: string): Loc => ({ de, en });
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

interface Question {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
}
const Q = (q: Loc, right: Loc, wrong: readonly Loc[], why: Loc): Question => ({ q, right, wrong, why });

const NAMES: Record<Part, Loc> = {
  regulator: L('Regulatorgen', 'regulator gene'),
  promotor: L('Promotor', 'promoter'),
  operator: L('Operator', 'operator'),
  gene: L('Strukturgene', 'structural genes'),
  repressor: L('Repressor', 'repressor'),
  polymerase: L('RNA-Polymerase', 'RNA polymerase'),
};
const WHY: Record<Part, Loc> = {
  regulator: L('Das Regulatorgen lacI liefert den Bauplan für den Repressor und hat einen eigenen Promotor.', 'The regulator gene lacI holds the blueprint for the repressor and has its own promoter.'),
  promotor: L('Am Promotor bindet die RNA-Polymerase. Er liegt vor dem Operator.', 'RNA polymerase binds at the promoter, which lies in front of the operator.'),
  operator: L('Der Operator liegt zwischen Promotor und Strukturgenen. Hier setzt sich der Repressor fest.', 'The operator lies between the promoter and the structural genes. The repressor sits here.'),
  gene: L('lacZ, lacY und lacA sind die Strukturgene. Sie enthalten die Baupläne der Enzyme.', 'lacZ, lacY and lacA are the structural genes. They hold the blueprints of the enzymes.'),
  repressor: L('Der Repressor ist ein Protein, das am Operator binden kann.', 'The repressor is a protein that can bind to the operator.'),
  polymerase: L('Die RNA-Polymerase ist das große Enzym, das die mRNA abschreibt.', 'RNA polymerase is the large enzyme that makes the mRNA.'),
};
export const TASK_PARTS: readonly Part[] = ['regulator', 'promotor', 'operator', 'gene', 'repressor', 'polymerase'];

const FUNCTIONS: readonly Question[] = [
  Q(L('Wohin bindet die RNA-Polymerase zuerst?', 'Where does RNA polymerase bind first?'), NAMES.promotor, [NAMES.operator, NAMES.regulator, NAMES.gene], WHY.promotor),
  Q(L('An welchen Abschnitt bindet der Repressor?', 'Which section does the repressor bind to?'), NAMES.operator, [NAMES.promotor, NAMES.gene, NAMES.regulator], WHY.operator),
  Q(L('Welcher Abschnitt enthält den Bauplan für den Repressor?', 'Which section holds the blueprint for the repressor?'), NAMES.regulator, [NAMES.operator, NAMES.promotor, NAMES.gene], WHY.regulator),
  Q(L('Welche Abschnitte enthalten die Baupläne der Enzyme?', 'Which sections hold the blueprints of the enzymes?'), NAMES.gene, [NAMES.operator, NAMES.promotor, NAMES.regulator], WHY.gene),
  Q(L('Welches Molekül schreibt die DNA in mRNA ab?', 'Which molecule copies DNA into mRNA?'), NAMES.polymerase, [NAMES.repressor, L('Ribosom', 'ribosome'), L('β-Galactosidase', 'β-galactosidase')], WHY.polymerase),
  Q(L('Welches Molekül übersetzt die mRNA in ein Protein?', 'Which molecule translates the mRNA into a protein?'), L('Ribosom', 'ribosome'), [NAMES.polymerase, NAMES.repressor, L('Permease', 'permease')], L('Ribosomen lesen die mRNA ab und bauen aus Aminosäuren ein Protein.', 'Ribosomes read the mRNA and build a protein from amino acids.')),
];

const BGAL = L('β-Galactosidase', 'β-galactosidase');
const PERM = L('Permease', 'permease');
const TRANS = L('Transacetylase', 'transacetylase');
const REPR = L('Repressor', 'repressor');
const GENES: readonly Question[] = [
  Q(L('Welches Protein entsteht aus dem Gen lacZ?', 'Which protein comes from the gene lacZ?'), BGAL, [PERM, TRANS, REPR], L('lacZ liefert die β-Galactosidase. Sie spaltet Lactose in Glucose und Galactose.', 'lacZ gives β-galactosidase, which splits lactose into glucose and galactose.')),
  Q(L('Welches Protein entsteht aus dem Gen lacY?', 'Which protein comes from the gene lacY?'), PERM, [BGAL, TRANS, REPR], L('lacY liefert die Permease. Sie holt Lactose in die Zelle.', 'lacY gives the permease, which brings lactose into the cell.')),
  Q(L('Welches Protein entsteht aus dem Gen lacA?', 'Which protein comes from the gene lacA?'), TRANS, [BGAL, PERM, REPR], L('lacA liefert die Transacetylase.', 'lacA gives the transacetylase.')),
  Q(L('Welches Protein spaltet Lactose?', 'Which protein splits lactose?'), BGAL, [PERM, TRANS, REPR], L('Die β-Galactosidase spaltet Lactose in Glucose und Galactose.', 'β-galactosidase splits lactose into glucose and galactose.')),
  Q(L('Welches Protein bringt Lactose durch die Membran?', 'Which protein carries lactose through the membrane?'), PERM, [BGAL, TRANS, REPR], L('Die Permease sitzt in der Membran und transportiert Lactose.', 'The permease sits in the membrane and transports lactose.')),
];

const BINDS: readonly Question[] = [
  Q(L('Was bindet beim Lac-Operon an den Repressor?', 'What binds to the repressor in the lac operon?'), L('Allolactose', 'allolactose'), [L('Glucose', 'glucose'), L('Tryptophan', 'tryptophan'), L('die mRNA', 'the mRNA')], L('Allolactose entsteht aus Lactose. Sie ändert die Form des Repressors.', 'Allolactose is formed from lactose. It changes the shape of the repressor.')),
  Q(L('Was bindet beim Trp-Operon an den Repressor?', 'What binds to the repressor in the trp operon?'), L('Tryptophan', 'tryptophan'), [L('Lactose', 'lactose'), L('Glucose', 'glucose'), L('cAMP', 'cAMP')], L('Tryptophan wirkt als Corepressor und macht den Repressor aktiv.', 'Tryptophan acts as corepressor and activates the repressor.')),
  Q(L('Was bindet an das Protein CAP?', 'What binds to the protein CAP?'), L('cAMP', 'cAMP'), [L('Allolactose', 'allolactose'), L('Lactose', 'lactose'), L('Tryptophan', 'tryptophan')], L('Ohne Glucose gibt es viel cAMP. Mit cAMP bindet CAP an die DNA.', 'Without glucose there is much cAMP. With cAMP, CAP binds to the DNA.')),
  Q(L('Wer bindet nie an die DNA?', 'Which of these never binds to DNA?'), L('die Lactose', 'lactose'), [L('der Repressor', 'the repressor'), L('die RNA-Polymerase', 'RNA polymerase'), L('CAP mit cAMP', 'CAP with cAMP')], L('Lactose bindet nicht an die DNA. Allolactose wirkt über den Repressor.', 'Lactose does not bind to DNA. Allolactose works through the repressor.')),
];

const TRUE: readonly Loc[] = [
  L('Ohne Lactose liegt fast keine lac-mRNA vor.', 'Without lactose there is almost no lac mRNA.'),
  L('Der Repressor ändert bei Lactose nur seine Form.', 'With lactose the repressor only changes its shape.'),
  L('Ohne Glucose hilft CAP beim Ablesen.', 'Without glucose CAP helps transcription.'),
  L('Die drei Gene werden gemeinsam abgelesen.', 'The three genes are read together.'),
  L('Mit Tryptophan wird das Trp-Operon gebremst.', 'With tryptophan the trp operon is slowed down.'),
  L('Aus heißt nicht null: Eine Grundmenge bleibt.', 'Off is not zero: a basic amount remains.'),
];
const FALSE: readonly Loc[] = [
  L('Lactose bindet direkt an den Operator.', 'Lactose binds directly to the operator.'),
  L('Der Repressor wird bei Lactose zerstört.', 'The repressor is destroyed by lactose.'),
  L('Alle Gene sind in jeder Zelle immer aktiv.', 'All genes are always active in every cell.'),
  L('Das Bakterium entscheidet bewusst, was es tut.', 'The bacterium decides consciously what to do.'),
  L('Glucose lässt das Lac-Operon stärker ablesen.', 'Glucose makes the lac operon read more strongly.'),
  L('Tryptophan spaltet die mRNA in Stücke.', 'Tryptophan cuts the mRNA into pieces.'),
];

const ORDERS: readonly { title: Loc; steps: readonly Loc[] }[] = [
  {
    title: L('Lactose kommt dazu', 'lactose is added'),
    steps: [L('Allolactose bindet', 'allolactose binds'), L('Repressor lässt los', 'repressor lets go'), L('mRNA entsteht', 'mRNA is made'), L('Enzyme entstehen', 'enzymes are made')],
  },
  {
    title: L('Tryptophan ist reichlich da', 'there is plenty of tryptophan'),
    steps: [L('Tryptophan bindet', 'tryptophan binds'), L('Repressor ändert die Form', 'repressor changes shape'), L('Repressor sitzt am Operator', 'repressor sits on the operator'), L('Kaum noch mRNA', 'hardly any mRNA')],
  },
  {
    title: L('Glucose geht zu Ende', 'glucose runs out'),
    steps: [L('viel cAMP entsteht', 'much cAMP forms'), L('cAMP bindet an CAP', 'cAMP binds to CAP'), L('CAP bindet an die DNA', 'CAP binds to the DNA'), L('Polymerase liest mehr ab', 'polymerase reads more')],
  },
];

const MUTANTS: readonly (readonly [string, Loc, Loc, Loc])[] = [
  ['lacI⁻', L('kein wirksamer Repressor', 'no working repressor'), L('Immer an', 'always on'), L('Nichts blockiert den Operator. Die Enzyme entstehen mit und ohne Lactose.', 'Nothing blocks the operator. The enzymes are made with and without lactose.')],
  ['lacIˢ', L('Repressor bindet keine Allolactose', 'repressor cannot bind allolactose'), L('Immer aus', 'always off'), L('Der Repressor bleibt auf dem Operator, auch wenn Lactose da ist.', 'The repressor stays on the operator even when lactose is there.')],
  ['lacOᶜ', L('Operator bindet den Repressor nicht', 'operator cannot bind the repressor'), L('Immer an', 'always on'), L('Der Repressor findet keinen Halt. Die Polymerase kommt durch.', 'The repressor finds no hold. The polymerase gets through.')],
  ['lacP⁻', L('Promotor defekt', 'promoter broken'), L('Immer aus', 'always off'), L('Die Polymerase kann nicht richtig binden. Es entsteht fast keine mRNA.', 'The polymerase cannot bind properly. Hardly any mRNA is made.')],
  ['lacZ⁻', L('Gen für β-Galactosidase defekt', 'gene for β-galactosidase broken'), L('Geregelt, aber keine wirksame β-Galactosidase', 'regulated, but no working β-galactosidase'), L('Die Schalter funktionieren, nur das Enzym für Lactose ist unbrauchbar.', 'The switches work, only the enzyme for lactose is useless.')],
];
const BEHAVIOUR: readonly Loc[] = [L('Immer an', 'always on'), L('Immer aus', 'always off'), L('Nur mit Lactose an', 'only on with lactose'), L('Geregelt, aber keine wirksame β-Galactosidase', 'regulated, but no working β-galactosidase')];

const WHY_Q: readonly Question[] = [
  Q(
    L('Warum macht das Bakterium bei zwei Zuckern eine Wachstumspause?', 'Why is there a pause in growth with two sugars?'),
    L('Die Enzyme für Lactose entstehen erst.', 'The lactose enzymes are only just being made.'),
    [L('Beide Zucker sind gleichzeitig alle.', 'Both sugars are used up at once.'), L('Die Glucose vergiftet die Bakterien.', 'Glucose poisons the bacteria.'), L('Die Lactose zerstört den Repressor.', 'Lactose destroys the repressor.')],
    L('Erst wenn die Glucose verbraucht ist, werden Permease und β-Galactosidase in großer Menge gebildet. Das dauert.', 'Only when glucose is used up are permease and β-galactosidase made in large amounts. That takes time.'),
  ),
  Q(
    L('Warum lohnt sich die Regulation für das Bakterium?', 'Why is regulation worthwhile for the bacterium?'),
    L('Sie spart Energie und Baustoffe.', 'It saves energy and building material.'),
    [L('Sie verlängert die DNA des Bakteriums.', 'It makes the DNA longer.'), L('Sie macht die Zellwand dicker.', 'It makes the cell wall thicker.'), L('Sie verhindert jede Mutation.', 'It prevents every mutation.')],
    L('Enzyme herzustellen kostet Energie und Aminosäuren. Wer sie nur bei Bedarf bildet, wächst besser.', 'Making enzymes costs energy and amino acids. Making them only when needed helps growth.'),
  ),
  Q(
    L('Warum braucht die Zelle schon ohne Lactose ein wenig Permease?', 'Why does the cell need a little permease even without lactose?'),
    L('Sonst käme kaum Lactose in die Zelle.', 'Otherwise hardly any lactose would get in.'),
    [L('Ohne Enzyme zerfällt die ganze DNA.', 'Without enzymes all DNA falls apart.'), L('Ohne Enzyme gibt es keinen Operator.', 'Without enzymes there is no operator.'), L('Ohne Enzyme ist die Glucose giftig.', 'Without enzymes glucose is toxic.')],
    L('Deshalb ist eine kleine Grundmenge von Permease und β-Galactosidase wichtig.', 'That is why a small basic amount of permease and β-galactosidase matters.'),
  ),
];

const COMPARE: readonly Question[] = [
  Q(
    L('Was haben Lac- und Trp-Operon gemeinsam?', 'What do the lac and trp operons have in common?'),
    L('Ein Repressor kann am Operator sitzen.', 'A repressor can sit on the operator.'),
    [L('Beide werden durch Glucose gebremst.', 'Both are slowed by glucose.'), L('Beide bauen Zucker in der Zelle auf.', 'Both build sugar in the cell.'), L('Beide Repressoren sind ohne Partner aktiv.', 'Both repressors are active without partner.')],
    L('Bei beiden stoppt ein gebundener Repressor das Ablesen. Nur sein Zustand hängt anders vom kleinen Molekül ab.', 'In both, a bound repressor stops transcription. Only how it depends on the small molecule differs.'),
  ),
  Q(
    L('Wie heißt die Regulation beim Trp-Operon?', 'What is the regulation of the trp operon called?'),
    L('Endprodukt-Repression', 'end-product repression'),
    [L('Substratinduktion', 'substrate induction'), L('Katabolitinduktion', 'catabolite induction'), L('Enzymhemmung im Zellkern', 'enzyme inhibition in the nucleus')],
    L('Das Endprodukt Tryptophan schaltet die eigene Herstellung ab.', 'The end product tryptophan switches off its own production.'),
  ),
  Q(
    L('Wie heißt die Regulation beim Lac-Operon?', 'What is the regulation of the lac operon called?'),
    L('Substratinduktion', 'substrate induction'),
    [L('Endprodukt-Repression', 'end-product repression'), L('Endprodukthemmung', 'end-product inhibition'), L('Splicing der mRNA', 'splicing of mRNA')],
    L('Das Substrat Lactose (als Allolactose) schaltet die Enzyme an.', 'The substrate lactose (as allolactose) switches the enzymes on.'),
  ),
];

const STATE_Q = L('Wie viel lac-mRNA entsteht hier?', 'How much lac mRNA is made here?');
const AMOUNTS = {
  none: L('fast keine (Grundmenge)', 'almost none (basic amount)'),
  little: L('wenig (etwa 5 %)', 'little (about 5 %)'),
  full: L('viel (Höchstwert)', 'much (maximum)'),
  never: L('gar keine, niemals', 'none at all, ever'),
};

const TIMES = [60, 90, 120] as const;

export function makeTask(n: number, level: Level): GeneTask {
  const nn = Math.max(1, Math.round(n));
  const kinds = KINDS[level];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const round = Math.floor((nn - 1) / kinds.length);
  const r = seededRandom(nn * 7907 + (level === 'grund' ? 53 : 6101));
  const base = { n: nn, level, kind };
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: GeneTask['data'] = {}, figure?: TaskFigure): GeneTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
  };
  const ask = (q: Question, data: GeneTask['data'] = {}): GeneTask => choice(q.q, q.right, q.wrong, q.why, data);
  const numeric = (question: Loc, answer: number, tol: number, unit: string, solution: Loc, data: GeneTask['data'], figure?: TaskFigure): GeneTask => ({ ...base, question, choices: null, answer, tol, unit, solution, data, figure });
  /** vier Einträge in gemischter Reihenfolge; Antwort: ihre Nummern in der richtigen Folge */
  const order = (names: readonly Loc[], question: (ex: string) => Loc, data: GeneTask['data']): GeneTask => {
    let items = mix(r, names);
    if (items.every((x, i) => x === names[i])) items = [...items].reverse();
    const digitsOf = (list: readonly Loc[]) => names.map((x) => list.indexOf(x) + 1).join('');
    // Das Beispiel in der Frage darf nie die Lösung sein
    while (digitsOf(items) === '2143') items = [...items.slice(1), items[0]!];
    const digits = digitsOf(items);
    const way = (lang: 'de' | 'en') => names.map((x) => x[lang]).join(' → ');
    return numeric(question('2143'), Number(digits), 0, '', L(`${way('de')}. Also ${digits}.`, `${way('en')}. So ${digits}.`), data, { type: 'liste', items });
  };
  switch (kind) {
    case 'ordnen': {
      const all = [NAMES.promotor, NAMES.operator, L('lacZ', 'lacZ'), L('lacY', 'lacY'), L('lacA', 'lacA')];
      const drop = round % all.length;
      const four = all.filter((_, i) => i !== drop);
      return order(
        four,
        (ex) => L(`Wie liegen diese Abschnitte auf der DNA? Gib die vier Nummern in Leserichtung ein (z. B. ${ex}).`, `How do these sections lie on the DNA? Enter the four numbers in reading direction (e.g. ${ex}).`),
        { drop },
      );
    }
    case 'folge': {
      const o = ORDERS[round % ORDERS.length]!;
      return order(o.steps, (ex) => L(`${o.title.de}: In welcher Reihenfolge geschieht das? Gib die vier Nummern ein (z. B. ${ex}).`, `When ${o.title.en}: in which order does this happen? Enter the four numbers (e.g. ${ex}).`), { item: round % ORDERS.length });
    }
    case 'teil': {
      const part = TASK_PARTS[(round * 5 + nn) % TASK_PARTS.length]!;
      const others = mix(r, TASK_PARTS.filter((x) => x !== part)).slice(0, 3);
      return choice(L('Welcher Teil ist hervorgehoben?', 'Which part is highlighted?'), NAMES[part], others.map((x) => NAMES[x]), WHY[part], { part }, { type: 'teil', part });
    }
    case 'aufgabe':
      return ask(FUNCTIONS[(round + Math.floor(nn / 9)) % FUNCTIONS.length]!, { item: (round + Math.floor(nn / 9)) % FUNCTIONS.length });
    case 'gen':
      return ask(GENES[round % GENES.length]!, { item: round % GENES.length });
    case 'bindet':
      return ask(BINDS[round % BINDS.length]!, { item: round % BINDS.length });
    case 'zustand': {
      const combos = [
        [true, false],
        [false, false],
        [true, true],
        [false, true],
      ] as const;
      const [lac, glu] = combos[(round + Math.floor(nn / 5)) % 4]!;
      const right = !lac ? AMOUNTS.none : glu ? AMOUNTS.little : AMOUNTS.full;
      const why = !lac
        ? L('Ohne Lactose sitzt der Repressor auf dem Operator. Nur eine Grundmenge entsteht.', 'Without lactose the repressor sits on the operator. Only a basic amount is made.')
        : glu
          ? L('Der Operator ist frei, aber mit Glucose fehlt cAMP. CAP bindet nicht.', 'The operator is free, but with glucose cAMP is missing. CAP does not bind.')
          : L('Der Operator ist frei und CAP mit cAMP hilft der Polymerase.', 'The operator is free and CAP with cAMP helps the polymerase.');
      return choice(STATE_Q, right, Object.values(AMOUNTS).filter((x) => x !== right), why, { lac: lac ? 1 : 0, glu: glu ? 1 : 0 }, { type: 'zustand', lac, glu });
    }
    case 'aussage': {
      const right = TRUE[(round * 5 + nn) % TRUE.length]!;
      return choice(L('Welche Aussage stimmt?', 'Which statement is correct?'), right, mix(r, FALSE).slice(0, 3), L(`Richtig ist: ${right.de}`, `Correct: ${right.en}`), { right: right.de });
    }
    case 'mutant': {
      const [name, what, right, why] = MUTANTS[(round + Math.floor(r() * 2) + nn) % MUTANTS.length]!;
      const wrong = BEHAVIOUR.filter((x) => x.de !== right.de);
      const options = right.de === BEHAVIOUR[3]!.de ? BEHAVIOUR.slice(0, 3) : mix(r, wrong).slice(0, 3);
      return choice(L(`Mutante ${name} (${what.de}), ohne Glucose: Was gilt?`, `Mutant ${name} (${what.en}), without glucose: what holds?`), right, options, why, { mutant: name });
    }
    case 'faktor': {
      const kindOf = (round + nn) % 3;
      const [a, b, de, en] =
        kindOf === 0
          ? [MRNA.full, MRNA.glucose, 'ohne Glucose mehr mRNA als mit Glucose', 'more mRNA without glucose than with glucose']
          : kindOf === 1
            ? [MRNA.full, MRNA.off, 'mit Lactose mehr mRNA als ohne Lactose (jeweils ohne Glucose)', 'more mRNA with lactose than without (both without glucose)']
            : [MRNA.glucose, MRNA.off, 'mit Lactose und Glucose mehr mRNA als ohne Lactose', 'more mRNA with lactose and glucose than without lactose'];
      const res = Number((a / b).toFixed(6));
      return numeric(
        L(`Modellwerte: ohne Lactose 0,1 %, mit Lactose und Glucose 5 %, mit Lactose ohne Glucose 100 %. Wie viel Mal ${de}?`, `Model values: without lactose 0.1 %, with lactose and glucose 5 %, with lactose and no glucose 100 %. How many times ${en}?`),
        res,
        0.001,
        '',
        L(`${num(a, 'de')} : ${num(b, 'de')} = ${num(res, 'de')}.`, `${num(a, 'en')} : ${num(b, 'en')} = ${num(res, 'en')}.`),
        { a, b },
      );
    }
    case 'verdopplung': {
      const lactose = (round + Math.floor(r() * 2)) % 2 === 1;
      const d = lactose ? DOUBLING_LAC : DOUBLING_GLC;
      const k = lactose ? (round % 2 ? 4 : 2) : (round % 3) + 2;
      const t = k * d;
      const start = [100, 200, 500, 1000][(round + nn) % 4]!;
      const res = start * 2 ** k;
      return numeric(
        L(`Eine Kultur verdoppelt sich mit ${lactose ? 'Lactose' : 'Glucose'} alle ${d} Minuten. Es sind ${start} Zellen. Wie viele sind es nach ${t} Minuten?`, `A culture doubles every ${d} minutes on ${lactose ? 'lactose' : 'glucose'}. There are ${start} cells. How many are there after ${t} minutes?`),
        res,
        0,
        '',
        L(`${t} : ${d} = ${k} Verdopplungen. ${start} · 2 hoch ${k} = ${res}.`, `${t} : ${d} = ${k} doublings. ${start} · 2 to the power ${k} = ${res}.`),
        { start, t, d },
      );
    }
    case 'deutung':
      return ask(WHY_Q[round % WHY_Q.length]!, { item: round % WHY_Q.length });
    case 'vergleich':
      return ask(COMPARE[round % COMPARE.length]!, { item: round % COMPARE.length });
    case 'kurve': {
      const upto = TIMES[(round + nn) % TIMES.length]!;
      const q = [
        Q(
          L('Die Kurve zeigt die Zellzahl mit zwei Zuckern. Was geschieht im flachen Abschnitt?', 'The curve shows cell numbers with two sugars. What happens in the flat part?'),
          L('Glucose ist alle, die Lac-Enzyme entstehen.', 'Glucose is used up, the lac enzymes form.'),
          [L('Lactose ist alle, die Zellen sterben ab.', 'Lactose is used up, cells die off.'), L('Die Zellen teilen sich doppelt so schnell.', 'The cells divide twice as fast.'), L('Die Glucose wird gerade neu gebildet.', 'Glucose is just being made again.')],
          L('Die Pause liegt zwischen den beiden Wachstumsphasen. Jetzt werden die Enzyme gebildet.', 'The pause lies between the two growth phases. Now the enzymes are made.'),
        ),
        Q(
          L('Halblogarithmisch dargestellt: Warum ist der zweite Anstieg flacher?', 'On a semi-log scale: why is the second rise flatter?'),
          L('Mit Lactose dauert die Verdopplung länger.', 'On lactose doubling takes longer.'),
          [L('Mit Lactose gibt es kein Wachstum mehr.', 'On lactose there is no growth at all.'), L('Die Glucose ist zweimal verfügbar.', 'Glucose is available twice.'), L('Die Zellen haben dann keine DNA.', 'The cells then have no DNA.')],
          L('Im Modell verdoppeln sich die Zellen mit Glucose alle 30 min, mit Lactose alle 45 min.', 'In the model cells double every 30 min on glucose and every 45 min on lactose.'),
        ),
      ][round % 2]!;
      return choice(q.q, q.right, q.wrong, q.why, { item: round % 2 }, { type: 'kurve', upto: upto + 150 });
    }
  }
}

/** Prüft eine Eingabe; null = keine Zahl. Tausendertrennung ist erlaubt. */
export function checkTask(t: GeneTask, raw: string): boolean | null {
  const s = joinThousands(raw, t.answer)
    .trim()
    .replace(/\s*(%|-fach|fach|mal|×)$/i, '')
    .replace(/\s+/g, '')
    .replace(/−/g, '-')
    .replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return t.choices ? x === t.answer : Math.abs(x - t.answer) <= t.tol + 1e-9;
}
