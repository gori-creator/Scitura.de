/** Aufgaben zur DNA: je Nummer eine feste Aufgabe (gleiche Nummer, gleiche Aufgabe). */
import { joinThousands, seededRandom } from '../../../sim-core';
import { complementDna, reverseComplement, type BiText } from '../../../sim-core/bio';
import { bondCount, ECOLI, lengthM, replicationSeconds } from './model';

export interface QuizTask {
  level: 'basic' | 'advanced';
  question: BiText;
  /** Antwortmöglichkeiten; ohne diese wird eine Zahl eingegeben */
  options?: BiText[];
  /** Index der richtigen Antwort bzw. Zahlenwert */
  answer: number;
  tolerance?: number;
  unit?: string;
  solution: BiText;
}

export const TASK_COUNT = 16;

const L = (de: string, en: string): BiText => ({ de, en });
/** Text mit Zahlen: `x(n, d)` schreibt im Deutschen ein Dezimalkomma. */
const T = (de: (x: (n: number, d: number) => string) => string, en: (x: (n: number, d: number) => string) => string): BiText => ({
  de: de((n, d) => n.toFixed(d).replace('.', ',').replace('-', '−')),
  en: en((n, d) => n.toFixed(d).replace('-', '−')),
});

export function makeTask(n: number): QuizTask {
  const kind = (n - 1) % TASK_COUNT;
  const rand = seededRandom(n * 977 + 5);
  const pick = <V>(list: readonly V[]): V => list[Math.floor(rand() * list.length)]!;
  const level: QuizTask['level'] = kind < 7 ? 'basic' : 'advanced';
  const choice = (question: BiText, options: BiText[], solution: BiText): QuizTask => {
    // die erste Möglichkeit ist richtig; Reihenfolge mischen
    const order = options.map((_, i) => ({ i, k: rand() })).sort((a, b) => a.k - b.k).map((o) => o.i);
    return { level, question, options: order.map((i) => options[i]!), answer: order.indexOf(0), solution };
  };
  const numeric = (question: BiText, answer: number, tolerance: number, unit: string, solution: BiText): QuizTask => ({ level, question, answer, tolerance, unit, solution });
  const seq = () => pick(['ATGCCGATT', 'GGATACCTA', 'TACGGCAAT', 'CCGTAATGC', 'AGTTCGGAC', 'TTAGCGCAT']);
  const same = (s: string) => L(s, s);

  switch (kind) {
    case 0: {
      const s = seq();
      const good = complementDna(s);
      const wrong = [s, [...good].reverse().join(''), good.replace(/A/g, 'x').replace(/G/g, 'A').replace(/x/g, 'G')];
      return choice(
        L(`Welcher Partnerstrang passt zu 5′-${s}-3′?`, `Which partner strand fits 5′-${s}-3′?`),
        [same(`3′-${good}-5′`), ...[...new Set(wrong)].filter((w) => w !== good).map((w) => same(`3′-${w}-5′`))],
        L('A paart mit T, G mit C. Der Partner läuft in entgegengesetzter Richtung.', 'A pairs with T, G with C. The partner runs in the opposite direction.'),
      );
    }
    case 1: {
      const a = pick([15, 20, 22, 28, 30, 35]);
      return numeric(L(`Eine DNA enthält ${a} % Adenin. Wie viel Prozent Thymin enthält sie?`, `A DNA contains ${a}% adenine. What percentage of thymine does it contain?`), a, 0.1, '%', L(`Jedem A liegt ein T gegenüber: auch ${a} %.`, `Every A faces a T: also ${a}%.`));
    }
    case 2: {
      const a = pick([15, 20, 22, 28, 30, 35]);
      return numeric(L(`Eine DNA enthält ${a} % Adenin. Wie viel Prozent Guanin enthält sie?`, `A DNA contains ${a}% adenine. What percentage of guanine does it contain?`), 50 - a, 0.1, '%', L(`A und T zusammen ${2 * a} %. Der Rest ${100 - 2 * a} % teilt sich gleich auf G und C: ${50 - a} %.`, `A and T together ${2 * a}%. The remaining ${100 - 2 * a}% splits equally between G and C: ${50 - a}%.`));
    }
    case 3:
      return choice(
        L('Woraus besteht ein DNA-Nukleotid?', 'What does a DNA nucleotide consist of?'),
        [L('Phosphat, Desoxyribose und eine Base', 'phosphate, deoxyribose and a base'), L('Phosphat, Glucose und eine Aminosäure', 'phosphate, glucose and an amino acid'), L('zwei Basen und ein Zucker', 'two bases and a sugar'), L('Phosphat, Ribose und zwei Basen', 'phosphate, ribose and two bases')],
        L('Ein Nukleotid hat ein Phosphat, den Zucker Desoxyribose und eine der Basen A, T, G, C.', 'A nucleotide has a phosphate, the sugar deoxyribose and one of the bases A, T, G, C.'),
      );
    case 4:
      return choice(
        L('Ein DNA-Molekül wird einmal verdoppelt. Woraus bestehen die Tochtermoleküle?', 'A DNA molecule is copied once. What do the daughter molecules consist of?'),
        [L('jedes aus einem alten und einem neuen Strang', 'each of one old and one new strand'), L('eines ganz alt, eines ganz neu', 'one completely old, one completely new'), L('beide aus gemischten Stückchen in jedem Strang', 'both of mixed pieces in every strand'), L('beide aus zwei neuen Strängen', 'both of two new strands')],
        L('Die Verdopplung ist semikonservativ: Jeder alte Strang ist Vorlage für einen neuen.', 'Replication is semiconservative: each old strand is the template for a new one.'),
      );
    case 5: {
      const s = seq();
      const b = bondCount(s);
      const at = [...s].filter((c) => c === 'A' || c === 'T').length;
      return numeric(L(`Wie viele Wasserstoffbrücken halten die Basenpaare zu ${s} zusammen?`, `How many hydrogen bonds hold the base pairs of ${s} together?`), b, 0, '', L(`${at} A–T-Paare · 2 + ${s.length - at} G–C-Paare · 3 = ${b}.`, `${at} A–T pairs · 2 + ${s.length - at} G–C pairs · 3 = ${b}.`));
    }
    case 6:
      return choice(
        L('Was bedeutet „die Stränge sind antiparallel“?', 'What does “the strands are antiparallel” mean?'),
        [L('Einer läuft von 5′ nach 3′, der andere daneben von 3′ nach 5′.', 'One runs from 5′ to 3′, the other beside it from 3′ to 5′.'), L('Beide beginnen am selben Ende mit 5′.', 'Both start with 5′ at the same end.'), L('Die Stränge kreuzen sich im rechten Winkel.', 'The strands cross at right angles.'), L('Ein Strang besteht nur aus A und G.', 'One strand consists only of A and G.')],
        L('Die beiden Rückgrate haben entgegengesetzte Richtung.', 'The two backbones point in opposite directions.'),
      );
    case 7: {
      const mio = pick([1.2, 3, 4.6, 5, 12]);
      const ans = lengthM(mio * 1e6) * 1000;
      return numeric(
        T((x) => `Wie lang ist eine DNA mit ${x(mio, 1)} Millionen Basenpaaren (0,34 nm je Paar)? Antwort in mm.`, (x) => `How long is a DNA with ${x(mio, 1)} million base pairs (0.34 nm per pair)? Answer in mm.`),
        ans, 0.02, 'mm',
        T((x) => `${x(mio, 1)} · 10⁶ · 0,34 nm = ${x(ans, 2)} mm.`, (x) => `${x(mio, 1)} · 10⁶ · 0.34 nm = ${x(ans, 2)} mm.`),
      );
    }
    case 8: {
      const v = pick([500, 1000]);
      const ans = replicationSeconds(ECOLI.bp, 1, v) / 60;
      return numeric(
        T(() => `E. coli hat 4,6 Millionen Basenpaare. Von einer Startstelle laufen zwei Gabeln mit je ${v} Paaren je Sekunde. Wie viele Minuten dauert die Verdopplung?`, () => `E. coli has 4.6 million base pairs. Two forks run from one origin, each at ${v} pairs per second. How many minutes does copying take?`),
        ans, 1, 'min',
        T((x) => `4,6 · 10⁶ : (2 · ${v}) = ${x(ans * 60, 0)} s ≈ ${x(ans, 0)} min.`, (x) => `4.6 · 10⁶ : (2 · ${v}) = ${x(ans * 60, 0)} s ≈ ${x(ans, 0)} min.`),
      );
    }
    case 9: {
      const g = pick([2, 3, 4]);
      const ans = 200 / 2 ** g;
      return numeric(
        L(`Meselson-Stahl: Wie viel Prozent der DNA liegen nach ${g} Verdopplungen in ¹⁴N in der mittleren (Hybrid-)Bande?`, `Meselson–Stahl: what percentage of the DNA is in the middle (hybrid) band after ${g} rounds of copying in ¹⁴N?`),
        ans, 0.1, '%',
        T((x) => `Von ${2 ** g} Molekülen haben 2 noch einen alten Strang: 2 : ${2 ** g} = ${x(ans, ans % 1 ? 1 : 0)} %.`, (x) => `Of ${2 ** g} molecules 2 still have an old strand: 2 : ${2 ** g} = ${x(ans, ans % 1 ? 1 : 0)}%.`),
      );
    }
    case 10:
      return choice(
        L('Warum entsteht ein Strang in einzelnen Stücken (Okazaki-Fragmenten)?', 'Why is one strand made in separate pieces (Okazaki fragments)?'),
        [L('Die DNA-Polymerase hängt Nukleotide nur an das 3′-Ende, und dieser Strang muss von der Gabel weg wachsen.', 'DNA polymerase only adds nucleotides to the 3′ end, and this strand has to grow away from the fork.'), L('Weil es zu wenige Nukleotide gibt.', 'Because there are too few nucleotides.'), L('Weil die Helikase den Strang zerschneidet.', 'Because helicase cuts the strand.'), L('Weil dieser Strang keine Vorlage hat.', 'Because this strand has no template.')],
        L('Die Stränge sind antiparallel, die Polymerase baut nur in 5′→3′-Richtung.', 'The strands are antiparallel and polymerase only builds 5′→3′.'),
      );
    case 11: {
      const enzymes: [BiText, BiText][] = [
        [L('Helikase', 'helicase'), L('trennt die beiden Stränge', 'separates the two strands')],
        [L('Primase', 'primase'), L('baut ein kurzes RNA-Startstück (Primer)', 'builds a short RNA starter (primer)')],
        [L('DNA-Polymerase', 'DNA polymerase'), L('verlängert einen Strang am 3′-Ende mit DNA', 'extends a strand with DNA at the 3′ end')],
        [L('Ligase', 'ligase'), L('verbindet benachbarte DNA-Stücke im Rückgrat', 'joins neighbouring DNA pieces in the backbone')],
      ];
      const i = Math.floor(rand() * enzymes.length);
      const [name, job] = enzymes[i]!;
      return choice(
        L(`Welches Enzym ${job.de}?`, `Which enzyme ${job.en}?`),
        [name, ...enzymes.filter((_, k) => k !== i).map((e) => e[0])],
        L(`${name.de}: ${job.de}.`, `${name.en}: ${job.en}.`),
      );
    }
    case 12: {
      const s = seq();
      const good = reverseComplement(s);
      const others = [complementDna(s), [...s].reverse().join(''), s];
      return choice(
        L(`Schreibe den Gegenstrang zu 5′-${s}-3′ von 5′ nach 3′.`, `Write the complementary strand of 5′-${s}-3′ from 5′ to 3′.`),
        [same(`5′-${good}-3′`), ...[...new Set(others)].filter((w) => w !== good).map((w) => same(`5′-${w}-3′`))],
        L(`Erst Partner bilden (3′-${complementDna(s)}-5′), dann rückwärts lesen.`, `First form the partners (3′-${complementDna(s)}-5′), then read backwards.`),
      );
    }
    case 13: {
      const a = pick([20, 30, 40]);
      const pairs = pick([100, 200, 500]);
      const at = (2 * a * pairs) / 100;
      const ans = at * 2 + (pairs - at) * 3;
      return numeric(L(`Ein DNA-Stück hat ${pairs} Basenpaare und ${a} % Adenin. Wie viele Wasserstoffbrücken hat es?`, `A piece of DNA has ${pairs} base pairs and ${a}% adenine. How many hydrogen bonds does it have?`), ans, 0, '', L(`${2 * a} % A–T-Paare = ${at}, ${pairs - at} G–C-Paare. ${at} · 2 + ${pairs - at} · 3 = ${ans}.`, `${2 * a}% A–T pairs = ${at}, ${pairs - at} G–C pairs. ${at} · 2 + ${pairs - at} · 3 = ${ans}.`));
    }
    case 14:
      return choice(
        L('Warum braucht die DNA-Polymerase einen Primer?', 'Why does DNA polymerase need a primer?'),
        [L('Sie kann keinen Strang beginnen, sondern nur ein vorhandenes 3′-Ende verlängern.', 'It cannot start a strand, it can only extend an existing 3′ end.'), L('Der Primer trennt die beiden Stränge.', 'The primer separates the two strands.'), L('Der Primer liefert die Energie für die Zellteilung.', 'The primer provides the energy for cell division.'), L('Der Primer verbindet die fertigen Stücke.', 'The primer joins the finished pieces.')],
        L('Die Primase legt ein kurzes RNA-Stück an, die Polymerase verlängert es. Später wird die RNA durch DNA ersetzt.', 'Primase lays down a short RNA piece, polymerase extends it. Later the RNA is replaced by DNA.'),
      );
    default:
      return choice(
        L('Nach einer Verdopplung in ¹⁴N sieht man nur die mittlere Bande. Welches Modell ist damit ausgeschlossen?', 'After one round in ¹⁴N only the middle band is seen. Which model does this rule out?'),
        [L('das konservative', 'the conservative one'), L('das semikonservative', 'the semiconservative one'), L('das dispersive', 'the dispersive one'), L('keines der drei', 'none of the three')],
        L('Konservativ gäbe eine schwere und eine leichte Bande. Dispersiv fällt erst in der 2. Generation heraus.', 'Conservative would give a heavy and a light band. Dispersive is only ruled out in generation 2.'),
      );
  }
}

export function checkTask(task: QuizTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  let s = joinThousands(raw, task.answer).trim().replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  if (task.unit) s = s.replace(task.unit.replace(/\s+/g, ''), '');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
