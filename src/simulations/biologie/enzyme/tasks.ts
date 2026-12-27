/**
 * Übungsaufgaben „Enzyme“: sechs Arten je Niveau, zusammen zwölf. Zahlen, Stoffe und
 * falsche Antworten wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import { ENZYMES, inhibitedRate, phPercent, saturation, type EnzymeId, type InhibitorKind, type UnitShape } from './model';

export type Loc = { de: string; en: string };
export type Level = 'grund' | 'erhoeht';
export type TaskKind = 'stoff' | 'tasche' | 'rgt' | 'vorher' | 'ph' | 'aussage' | 'saettigung' | 'km' | 'hemmkurve' | 'hemmwert' | 'zentren' | 'deutung';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['stoff', 'tasche', 'rgt', 'vorher', 'ph', 'aussage'],
  erhoeht: ['saettigung', 'hemmkurve', 'km', 'hemmwert', 'deutung', 'zentren'],
};

export type Pair = readonly [UnitShape, UnitShape];

export type TaskFigure =
  | { type: 'tasche'; pocket: Pair; subs: readonly Pair[] }
  | { type: 'kurve'; vmax: number; km: number }
  | { type: 'hemmung'; kind: Exclude<InhibitorKind, 'ohne'>; I: number };

export interface EnzTask {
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
const pick = <T>(r: Rand, a: readonly T[]): T => a[Math.floor(r() * a.length) % a.length]!;

function mix<T>(r: Rand, items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Zahl in beiden Sprachen, ohne überflüssige Nullen */
export function num(x: number, lang: 'de' | 'en', digits = 1): string {
  const s = String(Number(x.toFixed(digits))).replace('-', '−');
  return lang === 'de' ? s.replace('.', ',') : s;
}

const PAIRS: readonly [Loc, Loc][] = [
  [L('Lactase', 'Lactase'), L('Milchzucker', 'milk sugar (lactose)')],
  [L('Amylase', 'Amylase'), L('Stärke', 'starch')],
  [L('Pepsin', 'Pepsin'), L('Eiweiß (Proteine)', 'protein')],
  [L('Lipase', 'Lipase'), L('Fett', 'fat')],
  [L('Urease', 'Urease'), L('Harnstoff', 'urea')],
  [L('Katalase', 'Catalase'), L('Wasserstoffperoxid', 'hydrogen peroxide')],
  [L('Cellulase', 'Cellulase'), L('Cellulose', 'cellulose')],
];

const RIGHT: readonly Loc[] = [
  L('Ein Enzym liegt nach der Reaktion unverändert vor.', 'After the reaction an enzyme is unchanged.'),
  L('Beim Denaturieren verliert ein Enzym seine räumliche Form.', 'When an enzyme denatures, it loses its three-dimensional shape.'),
  L('Verschiedene Enzyme können verschiedene pH-Optima haben.', 'Different enzymes can have different pH optima.'),
  L('In der Kälte arbeitet ein Enzym langsamer, bleibt aber meist heil.', 'In the cold an enzyme works more slowly but usually stays intact.'),
  L('Ein Enzym wandelt nur bestimmte Stoffe um.', 'An enzyme only converts certain substances.'),
  L('Das Substrat bindet am aktiven Zentrum.', 'The substrate binds to the active site.'),
];
const WRONG: readonly Loc[] = [
  L('Ein Enzym wird bei jeder Reaktion verbraucht.', 'An enzyme is used up in every reaction.'),
  L('Kälte zerstört Enzyme für immer.', 'Cold destroys enzymes for good.'),
  L('Alle Enzyme arbeiten bei pH 7 am besten.', 'All enzymes work best at pH 7.'),
  L('Mehr Substrat macht die Reaktion immer weiter schneller.', 'More substrate always makes the reaction faster and faster.'),
  L('Beim Denaturieren zerfällt das Enzym in einzelne Aminosäuren.', 'When denaturing, the enzyme falls apart into single amino acids.'),
  L('Je heißer es ist, desto schneller arbeitet jedes Enzym.', 'The hotter it is, the faster every enzyme works.'),
  L('Ein Enzym passt zu jedem beliebigen Stoff.', 'An enzyme fits any substance.'),
  L('Ein Zucker-Teilchen ist viel größer als das Enzym, das es spaltet.', 'A sugar particle is much larger than the enzyme that splits it.'),
];

interface Meaning {
  q: Loc;
  right: Loc;
  wrong: readonly Loc[];
  why: Loc;
}
const MEANING: readonly Meaning[] = [
  {
    q: L('Warum flacht die Sättigungskurve bei viel Substrat ab?', 'Why does the saturation curve level off at high substrate concentration?'),
    right: L('Fast alle aktiven Zentren sind besetzt.', 'Almost all active sites are occupied.'),
    wrong: [L('Das Enzym ist aufgebraucht.', 'The enzyme has been used up.'), L('Das Substrat denaturiert das Enzym.', 'The substrate denatures the enzyme.'), L('Das Substrat ist aufgebraucht.', 'The substrate has been used up.')],
    why: L('Ein Enzym setzt immer nur ein Substrat-Teilchen nach dem anderen um. Sind fast alle Zentren besetzt, hilft weiteres Substrat kaum noch.', 'An enzyme converts one substrate particle after the other. Once almost all sites are occupied, more substrate hardly helps.'),
  },
  {
    q: L('Die Enzymmenge wird verdoppelt. Was ändert sich an der Sättigungskurve?', 'The amount of enzyme is doubled. What changes in the saturation curve?'),
    right: L('v_max wird doppelt so groß, K_M bleibt gleich.', 'v_max doubles, K_M stays the same.'),
    wrong: [L('v_max bleibt gleich, K_M wird doppelt so groß.', 'v_max stays the same, K_M doubles.'), L('v_max und K_M werden doppelt so groß.', 'v_max and K_M both double.'), L('v_max und K_M bleiben gleich.', 'v_max and K_M stay the same.')],
    why: L('Doppelt so viele Zentren setzen höchstens doppelt so viel um. Wie gut ein einzelnes Enzym bindet (K_M), ändert sich nicht.', 'Twice as many sites convert at most twice as much. How well a single enzyme binds (K_M) does not change.'),
  },
  {
    q: L('Ein kompetitiver Hemmstoff wird zugegeben. Was ändert sich?', 'A competitive inhibitor is added. What changes?'),
    right: L('v_max bleibt gleich, K_M wird größer.', 'v_max stays the same, K_M increases.'),
    wrong: [L('v_max wird kleiner, K_M bleibt gleich.', 'v_max decreases, K_M stays the same.'), L('v_max wird größer, K_M bleibt gleich.', 'v_max increases, K_M stays the same.'), L('v_max bleibt gleich, K_M wird kleiner.', 'v_max stays the same, K_M decreases.')],
    why: L('Hemmstoff und Substrat konkurrieren um dasselbe Zentrum. Sehr viel Substrat verdrängt den Hemmstoff, also wird v_max noch erreicht, nur bei mehr Substrat.', 'Inhibitor and substrate compete for the same site. A lot of substrate displaces the inhibitor, so v_max is still reached, only at a higher concentration.'),
  },
  {
    q: L('Ein (rein) nicht kompetitiver Hemmstoff wird zugegeben. Was ändert sich?', 'A (pure) non-competitive inhibitor is added. What changes?'),
    right: L('v_max wird kleiner, K_M bleibt gleich.', 'v_max decreases, K_M stays the same.'),
    wrong: [L('v_max bleibt gleich, K_M wird größer.', 'v_max stays the same, K_M increases.'), L('v_max wird größer, K_M bleibt gleich.', 'v_max increases, K_M stays the same.'), L('v_max und K_M bleiben gleich.', 'v_max and K_M stay the same.')],
    why: L('Der Hemmstoff sitzt an einer anderen Stelle und schaltet einen Teil der Enzyme ab. Mehr Substrat ändert daran nichts.', 'The inhibitor sits at a different site and switches off part of the enzymes. More substrate does not change that.'),
  },
  {
    q: L('Warum sinkt die Geschwindigkeit oberhalb des Temperaturoptimums stark?', 'Why does the rate drop sharply above the temperature optimum?'),
    right: L('Immer mehr Enzyme verlieren ihre Faltung.', 'More and more enzymes lose their folding.'),
    wrong: [L('Die Teilchen bewegen sich langsamer.', 'The particles move more slowly.'), L('Alle aktiven Zentren sind besetzt.', 'All active sites are occupied.'), L('Die Enzyme zerfallen in Aminosäuren.', 'The enzymes break down into amino acids.')],
    why: L('Die Teilchen werden zwar schneller, aber ohne die richtige Faltung gibt es kein passendes aktives Zentrum mehr.', 'The particles do get faster, but without the right folding there is no matching active site any more.'),
  },
  {
    q: L('Was beschreibt die induzierte Passform besser als „Schlüssel und Schloss“?', 'What does induced fit describe better than “lock and key”?'),
    right: L('Das aktive Zentrum passt sich beim Binden an das Substrat an.', 'The active site adapts to the substrate during binding.'),
    wrong: [L('Das Enzym wird beim Binden verbraucht.', 'The enzyme is used up during binding.'), L('Jedes Substrat passt in jedes Enzym.', 'Every substrate fits every enzyme.'), L('Das Substrat bindet außerhalb des aktiven Zentrums.', 'The substrate binds outside the active site.')],
    why: L('Schlüssel und Schloss sind starr. Echte Enzyme sind beweglich: Ihre Form schmiegt sich beim Binden an.', 'A lock and a key are rigid. Real enzymes are flexible: their shape closes around the substrate during binding.'),
  },
  {
    q: L('Was sagt ein kleiner K_M-Wert über ein Enzym aus?', 'What does a small K_M value tell you about an enzyme?'),
    right: L('Schon bei wenig Substrat ist v_max/2 erreicht.', 'v_max/2 is already reached at a low substrate concentration.'),
    wrong: [L('Das Enzym hat ein kleines v_max.', 'The enzyme has a small v_max.'), L('Das Enzym ist besonders klein.', 'The enzyme is particularly small.'), L('Das Enzym denaturiert schon bei wenig Wärme.', 'The enzyme denatures with only a little heat.')],
    why: L('K_M ist die Substratkonzentration, bei der die Hälfte von v_max erreicht ist. Ein kleiner Wert heißt: Die Zentren sind schon bei wenig Substrat zur Hälfte besetzt.', 'K_M is the substrate concentration at which half of v_max is reached. A small value means that half the sites are occupied even at a low concentration.'),
  },
];

const SHAPES: readonly UnitShape[] = ['hex', 'round', 'pent'];
export const ENZ_NAME: Record<EnzymeId, Loc> = { pepsin: L('Pepsin', 'Pepsin'), amylase: L('Speichelamylase', 'Salivary amylase'), trypsin: L('Trypsin', 'Trypsin') };
const OPT: Record<EnzymeId, string> = { pepsin: '2', amylase: '6.8', trypsin: '8' };

export function makeTask(n: number, level: Level): EnzTask {
  const nn = Math.max(1, Math.round(n));
  const kinds = KINDS[level];
  const kind = kinds[(nn - 1) % kinds.length]!;
  const round = Math.floor((nn - 1) / kinds.length);
  const r = seededRandom(nn * 7919 + (level === 'grund' ? 11 : 4021));
  const base = { n: nn, level, kind };
  const choice = (question: Loc, right: Loc, wrong: readonly Loc[], solution: Loc, data: EnzTask['data'] = {}, figure?: TaskFigure): EnzTask => {
    const all = mix(r, [right, ...wrong]);
    return { ...base, question, choices: all, answer: all.indexOf(right) + 1, tol: 0, solution, data, figure };
  };
  const numeric = (question: Loc, answer: number, tol: number, unit: string, solution: Loc, data: EnzTask['data'], figure?: TaskFigure): EnzTask => ({ ...base, question, choices: null, answer, tol, unit, solution, data, figure });
  switch (kind) {
    case 'stoff': {
      const i = (round + (nn % 3)) % PAIRS.length;
      const [e, s] = PAIRS[i]!;
      const others = mix(r, PAIRS.filter((_, k) => k !== i)).slice(0, 3);
      if (round % 2 === 0) return choice(L(`Welchen Stoff setzt das Enzym ${e.de} um?`, `Which substance does the enzyme ${e.en.toLowerCase()} convert?`), s, others.map((o) => o[1]), L(`${e.de} setzt ${s.de} um. Nur dazu passt das aktive Zentrum: Enzyme sind substratspezifisch.`, `${e.en} converts ${s.en}. Only this fits the active site: enzymes are substrate-specific.`), { pair: i });
      return choice(L(`Welches Enzym setzt ${s.de} um?`, `Which enzyme converts ${s.en}?`), e, others.map((o) => o[0]), L(`${e.de}. Viele Enzymnamen enden auf „-ase“ und nennen das Substrat oder die Reaktion.`, `${e.en}. Many enzyme names end in “-ase” and name the substrate or the reaction.`), { pair: i });
    }
    case 'tasche': {
      const pocket: Pair = [pick(r, SHAPES), pick(r, SHAPES)];
      const same = (a: Pair, b: Pair): boolean => (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]);
      const pool: Pair[] = [];
      for (const a of SHAPES) for (const b of SHAPES) if (!same([a, b], pocket) && !pool.some((q) => same(q, [a, b]))) pool.push([a, b]);
      const subs = mix(r, [pocket, ...mix(r, pool).slice(0, 2)]);
      const k = subs.indexOf(pocket) + 1;
      return { ...base, question: L('Welches Substrat passt in das aktive Zentrum des Enzyms?', 'Which substrate fits the active site of the enzyme?'), choices: [1, 2, 3].map((i) => L(`Substrat ${i}`, `Substrate ${i}`)), answer: k, tol: 0, solution: L(`Substrat ${k}: Seine Unterseite passt genau in die Tasche. Die anderen stoßen an.`, `Substrate ${k}: its underside matches the pocket exactly. The others do not go in.`), data: {}, figure: { type: 'tasche', pocket, subs } };
    }
    case 'rgt': {
      const from = pick(r, [5, 10, 15, 20] as const);
      const steps = from >= 15 ? pick(r, [1, 2] as const) : pick(r, [1, 2, 3] as const);
      const to = from + 10 * steps;
      const k: number = steps;
      const v0 = pick(r, [2, 3, 4, 5, 6, 8, 12, 15] as const);
      const down = r() < 0.35;
      const v1 = v0 * Math.pow(2, k);
      const q = down
        ? L(`Ein Enzym setzt bei ${to} °C in einer Minute ${v1} mg Substrat um. Wie viel ist es etwa bei ${from} °C? Rechne mit der RGT-Regel: je 10 °C doppelt so schnell.`, `At ${to} °C an enzyme converts ${v1} mg of substrate per minute. About how much is it at ${from} °C? Use the rule of thumb: twice as fast per 10 °C.`)
        : L(`Ein Enzym setzt bei ${from} °C in einer Minute ${v0} mg Substrat um. Wie viel ist es etwa bei ${to} °C? Rechne mit der RGT-Regel: je 10 °C doppelt so schnell.`, `At ${from} °C an enzyme converts ${v0} mg of substrate per minute. About how much is it at ${to} °C? Use the rule of thumb: twice as fast per 10 °C.`);
      const f = Math.pow(2, k);
      return numeric(q, down ? v0 : v1, 0.01, 'mg', down ? L(`${to - from} °C kälter: ${k === 1 ? 'einmal' : `${k}-mal`} halbieren, also durch ${f} teilen. ${v1} mg : ${f} = ${v0} mg.`, `${to - from} °C colder: halve ${k === 1 ? 'once' : k === 2 ? 'twice' : 'three times'}, i.e. divide by ${f}. ${v1} mg ÷ ${f} = ${v0} mg.`) : L(`${to - from} °C wärmer: ${k === 1 ? 'einmal' : `${k}-mal`} verdoppeln, also mal ${f}. ${v0} mg · ${f} = ${v1} mg. Das gilt nur, solange das Enzym gefaltet bleibt.`, `${to - from} °C warmer: double ${k === 1 ? 'once' : k === 2 ? 'twice' : 'three times'}, i.e. times ${f}. ${v0} mg · ${f} = ${v1} mg. This only holds as long as the enzyme stays folded.`), { from, to, v0, v1, down: down ? 1 : 0 });
    }
    case 'vorher': {
      const hot = r() < 0.5;
      const T = hot ? pick(r, [75, 80, 85, 90, 95] as const) : pick(r, [0, 1, 2, 3, 4, 5] as const);
      const min = pick(r, [10, 15, 20, 30] as const);
      const e = pick(r, [L('Amylase-Lösung', 'An amylase solution'), L('Lactase-Lösung', 'A lactase solution'), L('Pepsin-Lösung', 'A pepsin solution')]);
      const recover = L('Das Enzym arbeitet wieder normal.', 'The enzyme works normally again.');
      const dead = L('Das Enzym arbeitet fast gar nicht mehr.', 'The enzyme hardly works any more.');
      const faster = L('Das Enzym arbeitet dauerhaft schneller als vorher.', 'The enzyme now works faster than before for good.');
      const broken = L('Das Enzym ist in Aminosäuren zerfallen.', 'The enzyme has broken down into amino acids.');
      return choice(
        L(`Eine ${e.de} steht ${min} Minuten bei ${T} °C. Danach wird sie auf 30 °C gebracht. Was passiert?`, `${e.en} is kept at ${T} °C for ${min} minutes and then brought to 30 °C. What happens?`),
        hot ? dead : recover,
        [hot ? recover : dead, faster, broken],
        hot ? L('Bei großer Hitze geht die Faltung verloren (Denaturierung). Beim Abkühlen kommt sie meist nicht zurück. Die Kette aus Aminosäuren bleibt aber ganz.', 'At high temperature the folding is lost (denaturation). On cooling it usually does not come back. The chain of amino acids stays whole, though.') : L('Kälte bremst nur: Die Teilchen sind langsamer, die Faltung bleibt. Nach dem Erwärmen arbeitet das Enzym wieder.', 'Cold only slows things down: the particles are slower, the folding stays. After warming, the enzyme works again.'),
        { T },
      );
    }
    case 'ph': {
      const pH = pick(r, [1, 1.5, 2, 2.5, 3, 6, 6.5, 7, 8, 8.5, 9] as const);
      const best = [...ENZYMES].sort((a, b) => phPercent(b, pH) - phPercent(a, pH))[0]!;
      return choice(L(`Welches Enzym kommt bei pH ${num(pH, 'de')} seinem Höchstwert am nächsten? pH-Optima: Pepsin 2, Speichelamylase 6,8, Trypsin 8.`, `Which enzyme is closest to its own maximum at pH ${num(pH, 'en')}? pH optima: pepsin 2, salivary amylase 6.8, trypsin 8.`), ENZ_NAME[best], ENZYMES.filter((e) => e !== best).map((e) => ENZ_NAME[e]), L(`${ENZ_NAME[best].de}: Das Optimum bei pH ${num(Number(OPT[best]), 'de')} liegt am nächsten an pH ${num(pH, 'de')}.`, `${ENZ_NAME[best].en}: its optimum at pH ${num(Number(OPT[best]), 'en')} is closest to pH ${num(pH, 'en')}.`), { pH, best });
    }
    case 'aussage': {
      const right = RIGHT[(round * 5 + nn) % RIGHT.length]!;
      return choice(L('Welche Aussage über Enzyme stimmt?', 'Which statement about enzymes is correct?'), right, mix(r, WRONG).slice(0, 3), L(`Richtig ist: ${right.de}`, `Correct: ${right.en}`), { right: right.de });
    }
    case 'saettigung': {
      const km = pick(r, [1, 2, 3, 4, 5] as const);
      const S = km * pick(r, [0.25, 0.5, 1, 1.5, 3, 4, 9] as const);
      const p = 100 * saturation(S, km);
      return numeric(L(`Ein Enzym hat K_M = ${km} mmol/L. Wie viel Prozent von v_max erreicht es bei S = ${num(S, 'de', 2)} mmol/L? Nutze v = v_max · S / (K_M + S).`, `An enzyme has K_M = ${km} mmol/L. What percentage of v_max does it reach at S = ${num(S, 'en', 2)} mmol/L? Use v = v_max · S / (K_M + S).`), p, 0.6, '%', L(`${num(S, 'de', 2)} : (${km} + ${num(S, 'de', 2)}) = ${num(p / 100, 'de', 3)}, also etwa ${num(p, 'de')} % von v_max.`, `${num(S, 'en', 2)} ÷ (${km} + ${num(S, 'en', 2)}) = ${num(p / 100, 'en', 3)}, i.e. about ${num(p, 'en')} % of v_max.`), { km, S });
    }
    case 'km': {
      const km = pick(r, [1, 1.5, 2, 2.5, 3, 4, 5] as const);
      const vmax = pick(r, [20, 40, 60, 80, 100] as const);
      return numeric(L('Lies K_M aus der Kurve ab (in mmol/L). Die gestrichelte Linie zeigt v_max.', 'Read K_M from the curve (in mmol/L). The dashed line shows v_max.'), km, 0.3, 'mmol/L', L(`v_max = ${vmax}, die Hälfte davon ist ${vmax / 2}. Diesen Wert erreicht die Kurve bei S = ${num(km, 'de')} mmol/L. Das ist K_M.`, `v_max = ${vmax}, half of it is ${vmax / 2}. The curve reaches this value at S = ${num(km, 'en')} mmol/L. That is K_M.`), { km, vmax }, { type: 'kurve', vmax, km });
    }
    case 'hemmkurve': {
      const k = pick(r, ['komp', 'nicht'] as const);
      const I = pick(r, [1, 1.5, 2, 3] as const);
      const komp = L('eine kompetitive Hemmung', 'competitive inhibition');
      const nicht = L('eine nicht kompetitive Hemmung', 'non-competitive inhibition');
      return choice(L('Die gestrichelte Kurve gilt ohne Zusatz, die durchgezogene mit Zusatz. Was zeigt das Diagramm?', 'The dashed curve applies without an additive, the solid one with it. What does the diagram show?'), k === 'komp' ? komp : nicht, [k === 'komp' ? nicht : komp, L('mehr Enzym in der Lösung', 'more enzyme in the solution'), L('gar keine Hemmung', 'no inhibition at all')], k === 'komp' ? L('Bei viel Substrat nähert sich die Kurve demselben v_max. Der Hemmstoff wird verdrängt: kompetitiv.', 'With a lot of substrate the curve approaches the same v_max. The inhibitor is displaced: competitive.') : L('Auch bei viel Substrat bleibt die Kurve deutlich unter v_max. Substrat verdrängt den Hemmstoff nicht: nicht kompetitiv.', 'Even with a lot of substrate the curve stays well below v_max. Substrate does not displace the inhibitor: non-competitive.'), { kind: k, I }, { type: 'hemmung', kind: k, I });
    }
    case 'hemmwert': {
      const k = pick(r, ['komp', 'nicht'] as const);
      const I = pick(r, [1, 2, 3, 4] as const);
      const S = pick(r, [2, 4, 6, 8, 12, 18] as const);
      const p = inhibitedRate(S, k, I);
      const f = 1 + I;
      const head = { de: `K_M = 2 mmol/L, K_I = 1 mmol/L, S = ${S} mmol/L, I = ${I} mmol/L.`, en: `K_M = 2 mmol/L, K_I = 1 mmol/L, S = ${S} mmol/L, I = ${I} mmol/L.` };
      return k === 'komp'
        ? numeric(L(`Kompetitive Hemmung: ${head.de} Aus K_M wird K_M · (1 + I/K_I). Wie viel Prozent von v_max werden erreicht?`, `Competitive inhibition: ${head.en} K_M becomes K_M · (1 + I/K_I). What percentage of v_max is reached?`), p, 0.6, '%', L(`K_M mit Hemmstoff: 2 · ${f} = ${2 * f} mmol/L. ${S} : (${2 * f} + ${S}) = ${num(p / 100, 'de', 3)}, also etwa ${num(p, 'de')} %.`, `K_M with inhibitor: 2 · ${f} = ${2 * f} mmol/L. ${S} ÷ (${2 * f} + ${S}) = ${num(p / 100, 'en', 3)}, i.e. about ${num(p, 'en')} %.`), { kind: k, I, S })
        : numeric(L(`Nicht kompetitive Hemmung: ${head.de} Aus v_max wird v_max / (1 + I/K_I). Wie viel Prozent des ursprünglichen v_max werden erreicht?`, `Non-competitive inhibition: ${head.en} v_max becomes v_max / (1 + I/K_I). What percentage of the original v_max is reached?`), p, 0.6, '%', L(`v_max mit Hemmstoff: 100 % : ${f} = ${num(100 / f, 'de')} %. Davon ${S} : (2 + ${S}) ergibt etwa ${num(p, 'de')} %.`, `v_max with inhibitor: 100 % ÷ ${f} = ${num(100 / f, 'en')} %. Multiplied by ${S} ÷ (2 + ${S}) this gives about ${num(p, 'en')} %.`), { kind: k, I, S });
    }
    case 'zentren': {
      const km = pick(r, [1, 2, 4] as const);
      const k = pick(r, [1, 3, 4, 9] as const);
      const S = km * k;
      const total = pick(r, [100, 200, 500, 1000] as const);
      const a = total * saturation(S, km);
      return numeric(L(`In einer Probe sind ${total} Enzyme. K_M = ${km} mmol/L, S = ${S} mmol/L. Wie viele aktive Zentren sind im Mittel besetzt? Der Anteil ist S / (K_M + S).`, `A sample contains ${total} enzymes. K_M = ${km} mmol/L, S = ${S} mmol/L. How many active sites are occupied on average? The share is S / (K_M + S).`), a, total * 0.006, '', L(`${S} : (${km} + ${S}) = ${num(saturation(S, km), 'de', 2)}. ${total} · ${num(saturation(S, km), 'de', 2)} = ${num(a, 'de', 0)} Zentren.`, `${S} ÷ (${km} + ${S}) = ${num(saturation(S, km), 'en', 2)}. ${total} · ${num(saturation(S, km), 'en', 2)} = ${num(a, 'en', 0)} sites.`), { km, S, total });
    }
    case 'deutung': {
      const m = MEANING[round % MEANING.length]!;
      return choice(m.q, m.right, m.wrong, m.why, { item: round % MEANING.length });
    }
  }
}

/** Prüft eine Eingabe; null = keine Zahl */
export function checkTask(t: EnzTask, raw: string): boolean | null {
  const s = raw.trim().replace(/−/g, '-').replace(',', '.').replace(/\s*(%|mg|mmol\/l)$/i, '');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const x = Number(s);
  return t.choices ? x === t.answer : Math.abs(x - t.answer) <= t.tol + 1e-9;
}
