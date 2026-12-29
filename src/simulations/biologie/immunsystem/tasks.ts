/**
 * Übungsaufgaben „Immunsystem“: sieben Arten im Grundniveau, sechs im erhöhten Niveau.
 * Zahlen, Bilder und falsche Antworten wechseln mit der Aufgabennummer.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { cloneCells, HALF_LIFE, passivePct, rEff, threshold, type CellId } from './model';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind = 'zelle' | 'passt' | 'abwehr' | 'funktion' | 'aussage' | 'impfart' | 'antibiotika' | 'klon' | 'halbwert' | 'schwelle' | 'reff' | 'verlauf' | 'deutung';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['zelle', 'passt', 'abwehr', 'funktion', 'aussage', 'impfart', 'antibiotika'],
  erhoeht: ['klon', 'halbwert', 'schwelle', 'reff', 'verlauf', 'deutung'],
};

export type Figure =
  | { kind: 'cell'; id: CellId }
  | { kind: 'fit'; ag: number; order: number[] }
  | { kind: 'pills' }
  | { kind: 'curve'; t2: number; neu: boolean };

export interface ImmuneTask {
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
  figure?: Figure;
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

interface Choice {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
}

const NAME: Record<'fress' | 'helfer' | 'killer' | 'bzelle' | 'plasma' | 'memory' | 'antikoerper', Loc> = {
  fress: L('Fresszelle', 'Phagocyte'),
  helfer: L('T-Helferzelle', 'T helper cell'),
  killer: L('T-Killerzelle', 'T killer cell'),
  bzelle: L('B-Zelle', 'B cell'),
  plasma: L('Plasmazelle', 'Plasma cell'),
  memory: L('Gedächtniszelle', 'Memory cell'),
  antikoerper: L('Antikörper', 'Antibody'),
};

const SHOWN: readonly { id: keyof typeof NAME; why: Loc }[] = [
  { id: 'fress', why: L('Eine Fresszelle: groß, mit Ausstülpungen und einem gebogenen Kern.', 'A phagocyte: large, with bulges and a bent nucleus.') },
  { id: 'plasma', why: L('Eine Plasmazelle: oval, mit Kern am Rand und viel Werkstatt für Eiweiße.', 'A plasma cell: oval, with the nucleus at one side and a large protein factory.') },
  { id: 'bzelle', why: L('Eine B-Zelle: rund, mit Y-förmigen Rezeptoren auf der Oberfläche.', 'A B cell: round, with Y-shaped receptors on its surface.') },
  { id: 'antikoerper', why: L('Ein Antikörper: ein Y mit zwei gleichen Bindungsstellen. Er ist keine Zelle.', 'An antibody: a Y with two identical binding sites. It is not a cell.') },
];

const DEFENCE_CHOICES: readonly Loc[] = [L('Schutzbarriere', 'barrier'), L('angeborene Abwehr', 'innate defence'), L('erworbene Abwehr', 'adaptive defence')];
const DEFENCE_ITEMS: readonly { thing: Loc; at: 0 | 1 | 2; why: Loc }[] = [
  { thing: L('die unverletzte Haut', 'intact skin'), at: 0, why: L('Die Haut hält Erreger draußen, bevor Abwehrzellen nötig sind.', 'Skin keeps pathogens out before any defence cells are needed.') },
  { thing: L('die Fresszelle', 'the phagocyte'), at: 1, why: L('Fresszellen sind von Geburt an da und nehmen viele verschiedene Erreger auf.', 'Phagocytes are there from birth and take up many different pathogens.') },
  { thing: L('der passende Antikörper gegen einen bestimmten Erreger', 'the matching antibody against a certain pathogen'), at: 2, why: L('Er entsteht erst nach dem Kontakt in großer Menge und passt nur zu einem Antigen.', 'It is made in large amounts only after contact and fits one antigen only.') },
  { thing: L('die Magensäure', 'stomach acid'), at: 0, why: L('Sie tötet viele Erreger, die verschluckt wurden. Sie gehört zu den Schutzbarrieren.', 'It kills many swallowed pathogens. It is one of the barriers.') },
  { thing: L('die Gedächtniszelle', 'the memory cell'), at: 2, why: L('Sie bleibt nach dem Kontakt mit einem bestimmten Antigen zurück.', 'It remains after contact with a certain antigen.') },
];

type CellName = 'fress' | 'helfer' | 'killer' | 'plasma' | 'memory';
const ROLES: readonly { q: Loc; id: CellName; why: Loc }[] = [
  { q: L('Welche Zelle gibt sehr viele Antikörper ab?', 'Which cell releases huge numbers of antibodies?'), id: 'plasma', why: L('Plasmazellen entstehen aus aktivierten B-Zellen.', 'Plasma cells develop from activated B cells.') },
  { q: L('Welche Zelle zerstört befallene Körperzellen?', 'Which cell destroys infected body cells?'), id: 'killer', why: L('Antikörper kommen nicht in Zellen hinein. Das übernimmt die T-Killerzelle.', 'Antibodies cannot get into cells. The killer cell does this job.') },
  { q: L('Welche Zelle aktiviert die passende B-Zelle mit Botenstoffen?', 'Which cell activates the matching B cell with signal molecules?'), id: 'helfer', why: L('Die T-Helferzelle erkennt das Antigen und gibt das Signal weiter.', 'The helper cell recognises the antigen and passes the signal on.') },
  { q: L('Welche Zelle sorgt dafür, dass die zweite Abwehr viel schneller ist?', 'Which cell makes the second defence much faster?'), id: 'memory', why: L('Gedächtniszellen bleiben lange und erkennen das Antigen sofort.', 'Memory cells last long and recognise the antigen at once.') },
  { q: L('Welche Zelle nimmt Erreger auf und zeigt Stücke davon?', 'Which cell takes up pathogens and shows pieces of them?'), id: 'fress', why: L('Die Fresszelle gehört zur angeborenen Abwehr und startet die erworbene mit.', 'The phagocyte belongs to the innate defence and helps to start the adaptive one.') },
];

const RIGHT: readonly Loc[] = [
  L('Antikörper markieren und verklumpen Erreger.', 'Antibodies mark and clump pathogens.'),
  L('Die passende B-Zelle gab es schon vor dem Kontakt.', 'The matching B cell existed before the contact.'),
  L('Ein Antigen ist ein Merkmal, das erkannt wird.', 'An antigen is a feature that is recognised.'),
  L('Eine aktive Impfung wirkt erst nach einiger Zeit.', 'An active vaccination works only after some time.'),
];
const WRONG: readonly Loc[] = [
  L('Antikörper fressen die Erreger selbst auf.', 'Antibodies eat the pathogens themselves.'),
  L('Der Körper formt Antikörper nach dem Erreger.', 'The body shapes antibodies after the pathogen.'),
  L('Antigen und Antikörper sind dasselbe.', 'Antigen and antibody are the same thing.'),
  L('Jeder Antikörper passt auf jeden Erreger.', 'Every antibody fits every pathogen.'),
  L('Gedächtniszellen leben nur wenige Stunden.', 'Memory cells live for only a few hours.'),
  L('Eine aktive Impfung heilt jede Krankheit.', 'An active vaccination cures every illness.'),
];

const KINDS_OF_IMMUNITY: readonly Loc[] = [L('aktive Immunisierung', 'active immunisation'), L('passive Immunisierung', 'passive immunisation')];
const SCENARIOS: readonly { q: Loc; at: 0 | 1; why: Loc }[] = [
  { q: L('Jemand bekommt fertige Antikörper gespritzt.', 'Someone is injected with ready-made antibodies.'), at: 1, why: L('Der Körper bildet nichts selbst. Der Schutz ist sofort da und hält nur Wochen.', 'The body makes nothing itself. Protection is immediate and lasts only weeks.') },
  { q: L('Jemand bekommt abgeschwächte Erreger.', 'Someone is given weakened pathogens.'), at: 0, why: L('Der Körper bildet selbst Antikörper und Gedächtniszellen.', 'The body makes antibodies and memory cells itself.') },
  { q: L('Ein Kind erhält vor der Geburt Antikörper der Mutter über die Plazenta.', 'Before birth a child receives antibodies from its mother through the placenta.'), at: 1, why: L('Die Antikörper kommen von außen. Gedächtniszellen entstehen dabei nicht.', 'The antibodies come from outside. No memory cells are formed.') },
  { q: L('Jemand bekommt nur ein einzelnes Eiweiß der Hülle eines Erregers.', 'Someone is given just one protein from the coat of a pathogen.'), at: 0, why: L('Das Eiweiß wirkt als Antigen. Der Körper reagiert selbst darauf.', 'The protein acts as an antigen. The body responds to it itself.') },
];

const ANTIBIOTICS: readonly Choice[] = [
  {
    q: L('Gegen welche Erreger wirken Antibiotika?', 'Against which pathogens do antibiotics work?'),
    right: L('nur gegen Bakterien', 'only against bacteria'),
    wrong: [L('nur gegen Viren', 'only against viruses'), L('gegen Bakterien und Viren', 'against bacteria and viruses')],
    why: L('Antibiotika stören zum Beispiel den Bau der Zellwand oder die Ribosomen von Bakterien. Viren haben beides nicht.', 'Antibiotics disturb, for example, the building of the cell wall or the ribosomes of bacteria. Viruses have neither.'),
  },
  {
    q: L('Warum helfen Antibiotika nicht gegen Viren?', 'Why do antibiotics not help against viruses?'),
    right: L('Viren haben keine Zellwand und keinen eigenen Stoffwechsel.', 'Viruses have no cell wall and no metabolism of their own.'),
    wrong: [L('Viren sind viel zu groß und lassen keine Stoffe an sich heran.', 'Viruses are far too large and let no substances near them.'), L('Viren werden schon von der Haut vollständig aufgehalten.', 'Viruses are already stopped completely by the skin.')],
    why: L('Antibiotika greifen Teile an, die nur Bakterien haben. Viren vermehren sich in Körperzellen.', 'Antibiotics attack parts that only bacteria have. Viruses multiply inside body cells.'),
  },
  {
    q: L('Ein Schnupfen wird durch Viren ausgelöst. Was bewirkt ein Antibiotikum gegen diese Viren?', 'A cold is caused by viruses. What does an antibiotic do against these viruses?'),
    right: L('Es wirkt nicht gegen sie.', 'It does not work against them.'),
    wrong: [L('Es zerstört sie sofort.', 'It destroys them at once.'), L('Es verklumpt sie im Blut.', 'It clumps them in the blood.')],
    why: L('Gegen Viren wirken Antibiotika nicht. Die eigene Abwehr muss die Viren beseitigen.', 'Antibiotics do not work against viruses. The body’s own defence has to remove them.'),
  },
];

const MEANING: readonly Choice[] = [
  {
    q: L('Warum verläuft die Zweitreaktion schneller als die Erstreaktion?', 'Why is the second response faster than the first?'),
    right: L('Gedächtniszellen mit passendem Rezeptor sind schon da.', 'Memory cells with a matching receptor are already there.'),
    wrong: [L('Die Erreger sind beim zweiten Mal immer viel schwächer.', 'The pathogens are always much weaker the second time.'), L('Die Haut lässt beim zweiten Mal weniger Erreger durch.', 'The skin lets fewer pathogens through the second time.')],
    why: L('Viele passende Gedächtniszellen können sofort zu Plasmazellen werden.', 'Many matching memory cells can turn into plasma cells at once.'),
  },
  {
    q: L('Warum schützt eine Impfung gegen Erreger A nicht gegen Erreger B?', 'Why does a vaccination against pathogen A not protect against pathogen B?'),
    right: L('Die Gedächtniszellen erkennen nur die Antigene von A.', 'The memory cells recognise only the antigens of A.'),
    wrong: [L('Die Fresszellen nehmen den Erreger B gar nicht auf.', 'The phagocytes do not take up pathogen B at all.'), L('Nach einer Impfung entstehen keine B-Zellen mehr.', 'No B cells are formed after a vaccination.')],
    why: L('Antigen und Rezeptor müssen in der Form zusammenpassen.', 'The shapes of antigen and receptor have to match.'),
  },
  {
    q: L('Wie schützt eine hohe Impfquote Menschen, die selbst nicht immun sind?', 'How does a high vaccination share protect people who are not immune themselves?'),
    right: L('Der Erreger findet seltener einen Weg bis zu ihnen.', 'The pathogen is less likely to find a way to them.'),
    wrong: [L('Die Immunen geben ihnen fertige Antikörper weiter.', 'Immune people pass ready-made antibodies on to them.'), L('Ihre eigene Abwehr wird durch die anderen stärker.', 'Their own defence gets stronger because of the others.')],
    why: L('Sind die meisten immun, reißen die Ketten der Ansteckung schnell ab. Das ist der Herdenschutz.', 'If most people are immune, chains of infection soon break. This is herd protection.'),
  },
  {
    q: L('Warum hält eine passive Immunisierung nur kurz?', 'Why does passive immunisation last only a short time?'),
    right: L('Die Antikörper werden abgebaut und nicht nachgebildet.', 'The antibodies are broken down and not replaced.'),
    wrong: [L('Die Antikörper verbrauchen dabei die eigenen B-Zellen.', 'The antibodies use up the body’s own B cells.'), L('Die Fresszellen vergessen die Antikörper nach Tagen.', 'The phagocytes forget the antibodies after days.')],
    why: L('Es wurden keine eigenen Plasmazellen und Gedächtniszellen gebildet.', 'No plasma cells or memory cells of one’s own were formed.'),
  },
];

export function makeTask(n: number, level: Level): ImmuneTask {
  const nn = Math.max(1, Math.round(n) || 1);
  const lv: Level = level === 'erhoeht' ? 'erhoeht' : 'grund';
  const kinds = KINDS[lv];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const round = Math.floor((nn - 1) / kinds.length);
  const r = seededRandom(nn * 7919 + (lv === 'grund' ? 211 : 4057));
  const base = { n: nn, level: lv, kind };
  const at = <A>(list: readonly A[]): A => list[round % list.length]!;
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: ImmuneTask['data'] = {}, figure?: Figure): ImmuneTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
  };
  const fixed = (question: Loc, choices: readonly Loc[], index: number, solution: Loc, data: ImmuneTask['data'] = {}, figure?: Figure): ImmuneTask => ({
    ...base,
    question,
    choices: [...choices],
    answer: index + 1,
    tol: 0,
    solution,
    data,
    figure,
  });
  const numeric = (question: Loc, answer: number, tol: number, solution: Loc, data: ImmuneTask['data'], unit?: string): ImmuneTask => ({ ...base, question, choices: null, answer, tol, unit, solution, data });

  switch (kind) {
    case 'zelle': {
      const item = at(SHOWN);
      const others = (Object.keys(NAME) as (keyof typeof NAME)[]).filter((k) => k !== item.id && k !== 'memory');
      return choice(L('Was ist hier abgebildet?', 'What is shown here?'), NAME[item.id], mix(r, others).slice(0, 3).map((k) => NAME[k]), item.why, { id: item.id }, { kind: 'cell', id: item.id });
    }
    case 'passt': {
      const ag = ((round * 3 + 1) % 4) + 1;
      let order = mix(r, [1, 2, 3, 4]);
      // das passende Y soll nicht immer an derselben Stelle liegen
      if (order.indexOf(ag) === round % 4) order = [...order.slice(1), order[0]!];
      const pos = order.indexOf(ag);
      return fixed(
        L('Welcher Antikörper passt zu den Antigenen dieses Erregers?', 'Which antibody fits the antigens of this pathogen?'),
        [1, 2, 3, 4].map((i) => L(`Antikörper ${i}`, `Antibody ${i}`)),
        pos,
        L(`Antikörper ${pos + 1}: Seine Kerbe hat genau die Form der Antigene.`, `Antibody ${pos + 1}: its notch has exactly the shape of the antigens.`),
        { ag },
        { kind: 'fit', ag, order },
      );
    }
    case 'abwehr': {
      const item = at(DEFENCE_ITEMS);
      return fixed(
        L(`Wozu gehört ${item.thing.de}?`, `What does ${item.thing.en} belong to?`),
        DEFENCE_CHOICES,
        item.at,
        item.why,
        { at: item.at },
      );
    }
    case 'funktion': {
      const item = at(ROLES);
      const others = (['fress', 'helfer', 'killer', 'plasma', 'memory'] as const).filter((k) => k !== item.id);
      return choice(item.q, NAME[item.id], mix(r, others).slice(0, 3).map((k) => NAME[k]), item.why, { id: item.id });
    }
    case 'aussage': {
      const right = at(RIGHT);
      return choice(L('Welche Aussage stimmt?', 'Which statement is correct?'), right, mix(r, WRONG).slice(0, 3), L(`Richtig ist: ${right.de}`, `Correct: ${right.en}`), { right: right.de });
    }
    case 'impfart': {
      const item = at(SCENARIOS);
      return fixed(L(`${item.q.de} Was ist das?`, `${item.q.en} What is this?`), KINDS_OF_IMMUNITY, item.at, item.why, { at: item.at });
    }
    case 'antibiotika': {
      const item = at(ANTIBIOTICS);
      return choice(item.q, item.right, item.wrong, item.why, { item: round % ANTIBIOTICS.length }, { kind: 'pills' });
    }
    case 'klon': {
      const days = [5, 3, 4, 2][round % 4]!;
      const cells = cloneCells(days);
      return numeric(
        L(`Eine B-Zelle teilt sich im Modell alle 12 Stunden. Alle Tochterzellen teilen sich auch. Wie viele Zellen sind es nach ${days} Tagen?`, `In the model a B cell divides every 12 hours. All daughter cells divide too. How many cells are there after ${days} days?`),
        cells,
        0,
        L(`${days} Tage sind ${days * 2} Teilungen: 2 hoch ${days * 2} = ${cells}.`, `${days} days are ${days * 2} divisions: 2 to the power of ${days * 2} = ${cells}.`),
        { days },
      );
    }
    case 'halbwert': {
      const days = [42, 63, 21, 84][round % 4]!;
      const pct = passivePct(days);
      const k = days / HALF_LIFE;
      return numeric(
        L(`Gegebene Antikörper halbieren sich im Modell alle 21 Tage. Wie viel Prozent sind nach ${days} Tagen noch da?`, `In the model, given antibodies halve every 21 days. What percentage is left after ${days} days?`),
        pct,
        0.05,
        L(`${days} Tage sind ${k} Halbwertszeiten: 100 % : 2 hoch ${k} = ${num(pct, 'de')} %.`, `${days} days are ${k} half-life periods: 100% : 2 to the power of ${k} = ${num(pct, 'en')}%.`),
        { days },
        '%',
      );
    }
    case 'schwelle': {
      const r0 = [4, 2, 5, 15, 10][round % 5]!;
      const pct = threshold(r0) * 100;
      return numeric(
        L(`Ein Erreger hat R₀ = ${r0}. Welcher Anteil muss mindestens immun sein, damit er sich nicht mehr ausbreitet? (in Prozent)`, `A pathogen has R₀ = ${r0}. What share must at least be immune so that it stops spreading? (in per cent)`),
        pct,
        0.4,
        L(`1 − 1/${r0} = ${num(pct, 'de', 1)} %.`, `1 − 1/${r0} = ${num(pct, 'en', 1)}%.`),
        { r0 },
        '%',
      );
    }
    case 'reff': {
      const [r0, q] = (
        [
          [4, 60],
          [5, 90],
          [15, 80],
          [2, 25],
          [10, 70],
        ] as const
      )[round % 5]!;
      const R = rEff(r0, q / 100);
      return numeric(
        L(`Ein Erreger hat R₀ = ${r0}. ${q} % sind immun. Wie viele Personen steckt eine erkrankte Person dann im Mittel an?`, `A pathogen has R₀ = ${r0}. ${q}% are immune. How many people does one ill person then infect on average?`),
        R,
        0.01,
        L(`R = ${r0} · (1 − ${num(q / 100, 'de')}) = ${num(R, 'de')}.`, `R = ${r0} · (1 − ${num(q / 100, 'en')}) = ${num(R, 'en')}.`),
        { r0, q },
      );
    }
    case 'verlauf': {
      const neu = round % 2 === 1;
      const t2 = [40, 50, 35, 60][round % 4]!;
      return fixed(
        L('Das Bild zeigt alle Antikörper nach zwei Kontakten. Was war der Erreger beim zweiten Kontakt?', 'The picture shows all antibodies after two contacts. What was the pathogen at the second contact?'),
        [L('derselbe wie beim ersten', 'the same as the first time'), L('ein anderer als beim ersten', 'a different one than the first time')],
        neu ? 1 : 0,
        neu
          ? L('Die zweite Kurve ist so klein und spät wie die erste. Also war es ein anderer Erreger.', 'The second rise is as small and late as the first. So it was a different pathogen.')
          : L('Der zweite Anstieg kommt früher und ist viel höher. Also erkennen Gedächtniszellen denselben Erreger.', 'The second rise comes earlier and is far higher. So memory cells recognise the same pathogen.'),
        { t2, neu: neu ? 1 : 0 },
        { kind: 'curve', t2, neu },
      );
    }
    case 'deutung': {
      const item = at(MEANING);
      return choice(item.q, item.right, item.wrong, item.why, { item: round % MEANING.length });
    }
  }
}

/** Prüft eine Eingabe; null = keine Zahl */
export function checkTask(task: ImmuneTask, raw: string): boolean | null {
  const s = joinThousands(raw, task.answer)
    .trim()
    .replace(/\s*%$/, '')
    .replace(/−/g, '-')
    .replace(',', '.');
  if (!/^[-+]?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return task.choices ? x === task.answer : Math.abs(x - task.answer) <= task.tol + 1e-9;
}
