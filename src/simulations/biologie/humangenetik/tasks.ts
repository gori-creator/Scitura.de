/** Übungsaufgaben „Stammbäume beim Menschen“: sieben Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { ANCHORS, binomial, CASES, chromosomes, CASES_K, deviation, KARYOTYPE, MODES, pAffected, possibleModes, PUZZLES, solve, xChildren, type Fall, type Geno, type Mode, type Pedigree, type XFather } from './model';
import { MODE_NAME } from './names';

export type TaskKind =
  | 'symbol' | 'genotyp' | 'erbgang' | 'kinder' | 'xsohn' | 'karyo' | 'anzahl'
  | 'erbgangx' | 'traeger' | 'vier' | 'xtochter' | 'moeglich' | 'alter' | 'regel';

export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['symbol', 'genotyp', 'erbgang', 'kinder', 'xsohn', 'karyo', 'anzahl'],
  erhoeht: ['erbgangx', 'traeger', 'vier', 'xtochter', 'moeglich', 'alter', 'regel'],
};

export type TaskFigure = { ped: Pedigree; mark?: number } | { fall: Fall };

const SYMBOL: readonly [BiText, BiText, readonly BiText[], BiText][] = [
  [L('Wofür steht ein Quadrat im Stammbaum?', 'What does a square stand for in a pedigree?'), L('für eine männliche Person (XY)', 'a male person (XY)'), [L('für eine weibliche Person (XX)', 'a female person (XX)'), L('für eine betroffene Person', 'an affected person'), L('für ein Kind', 'a child')], L('Quadrat: XY, Kreis: XX. Die Zeichen stehen für die Geschlechtschromosomen, nicht für das Geschlechtsempfinden.', 'Square: XY, circle: XX. The symbols stand for the sex chromosomes, not for gender identity.')],
  [L('Was bedeutet ein ausgefülltes Zeichen?', 'What does a filled symbol mean?'), L('Die Person hat das Merkmal (Merkmalsträger).', 'The person has the trait (is affected).'), [L('Die Person ist männlich.', 'The person is male.'), L('Die Person hat keine Kinder.', 'The person has no children.'), L('Die Person ist die jüngste.', 'The person is the youngest.')], L('Gefüllt heißt: betroffen. Nicht gefüllt heißt: nicht betroffen.', 'Filled means affected. Not filled means not affected.')],
  [L('Was zeigen die römischen Zahlen I, II, III?', 'What do the Roman numerals I, II, III show?'), L('die Generationen', 'the generations'), [L('die Zahl der Kinder', 'the number of children'), L('die Chromosomennummer', 'the chromosome number'), L('den Erbgang', 'the mode of inheritance')], L('Jede Zeile des Stammbaums ist eine Generation: Großeltern, Eltern, Enkel.', 'Each row of the pedigree is a generation: grandparents, parents, grandchildren.')],
];

const RULES: readonly [BiText, BiText, BiText][] = [
  [L('Zwei Eltern ohne das Merkmal haben eine Tochter mit dem Merkmal. Welcher Erbgang ist das?', 'Two parents without the trait have a daughter with the trait. Which kind of inheritance is it?'), MODE_NAME.ar, L('Das Merkmal war bei den Eltern verdeckt: rezessiv. Bei X-rezessiv müsste der Vater es haben.', 'It was hidden in the parents: recessive. With X-linked recessive the father would have to have it.')],
  [L('Zwei Eltern mit dem Merkmal haben eine Tochter ohne das Merkmal. Welcher Erbgang ist das?', 'Two parents with the trait have a daughter without the trait. Which kind of inheritance is it?'), MODE_NAME.ad, L('Die Eltern haben auch das andere Allel: dominant. Bei X-dominant bekäme jede Tochter das Allel des Vaters.', 'The parents also carry the other allele: dominant. With X-linked dominant every daughter would get the father’s allele.')],
];

const puzzle = (i: number, pool: readonly { ped: Pedigree; mode: Mode; rare: boolean }[]) => pool[i % pool.length]!;
const STRICT = PUZZLES.filter((p) => !p.rare);
/** mit dem Zusatz „selten“: X-rezessive und alle, die dann eindeutig bleiben */
const RARE = PUZZLES.filter((p) => p.rare || possibleModes(p.ped, true).join() === p.mode);
const modeChoices = (right: Mode): [BiText, BiText[]] => [MODE_NAME[right], MODES.filter((m) => m !== right).map((m) => MODE_NAME[m])];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  switch (kind) {
    case 'symbol': {
      const [q, right, wrong, why] = SYMBOL[round % SYMBOL.length]!;
      return choice(q, right, wrong, why);
    }
    case 'genotyp': {
      const p = puzzle(round * 3 + 1, STRICT.filter((x) => x.mode === 'ar'));
      const geno = solve(p.ped, p.mode)!;
      // nur Personen mit festem Genotyp oder genau „A?“
      const open = p.ped.filter((q) => geno.get(q.id)!.size === 1 || (geno.get(q.id)!.size === 2 && geno.get(q.id)!.has('AA') && geno.get(q.id)!.has('Aa')));
      const person = pick(r, open);
      const set = geno.get(person.id)!;
      const text = (s: string) => (s === 'A?' ? L('AA oder Aa (A?)', 'AA or Aa (A?)') : L(s, s));
      const right = set.size === 2 ? 'A?' : [...set][0]!;
      return choice(
        L(`Das Merkmal wird autosomal-rezessiv vererbt (a: Merkmalsallel). Welchen Genotyp hat Person ${person.id}?`, `The trait is inherited in an autosomal recessive way (a: trait allele). What is the genotype of person ${person.id}?`),
        text(right),
        ['AA', 'Aa', 'aa', 'A?'].filter((s) => s !== right).map(text),
        right === 'aa'
          ? L('Wer das rezessive Merkmal hat, trägt zwei Merkmalsallele.', 'Whoever has the recessive trait carries two trait alleles.')
          : right === 'Aa'
            ? L('Die Person hat das Merkmal nicht, gibt aber a weiter oder bekommt a: Aa.', 'The person does not have the trait but passes on or receives a: Aa.')
            : L('Aus den Angehörigen folgt nur, dass ein A vorhanden ist. Das zweite Allel bleibt offen.', 'The relatives only show that there is an A. The second allele stays open.'),
        { puzzle: PUZZLES.indexOf(p), person: person.id, right },
        { ped: p.ped, mark: person.id },
      );
    }
    case 'erbgang':
    case 'erbgangx': {
      const p = kind === 'erbgang' ? puzzle(round, STRICT) : puzzle(round * 5 + 2, RARE);
      const rare = kind === 'erbgangx';
      const [right, wrong] = modeChoices(p.mode);
      const given = rare ? L(' Das Merkmal ist selten: Wer einheiratet und es nicht hat, trägt das Allel nicht.', ' The trait is rare: whoever marries in without it does not carry the allele.') : L('', '');
      return choice(
        L(`Welcher Erbgang ist der einzige, der zu diesem Stammbaum passt?${given.de}`, `Which is the only kind of inheritance that fits this pedigree?${given.en}`),
        right,
        wrong,
        p.mode === 'ar'
          ? L('Zwei Eltern ohne Merkmal haben ein betroffenes Kind (rezessiv). Eine betroffene Tochter mit nicht betroffenem Vater schließt X-chromosomal aus.', 'Two unaffected parents have an affected child (recessive). An affected daughter with an unaffected father rules out X-linked.')
          : p.mode === 'ad'
            ? L('Zwei betroffene Eltern haben ein Kind ohne Merkmal (dominant). Eine nicht betroffene Tochter eines betroffenen Vaters schließt X-chromosomal aus.', 'Two affected parents have a child without the trait (dominant). An unaffected daughter of an affected father rules out X-linked.')
            : L('Person 6 ist betroffen, der eingeheiratete Vater trägt das Allel nicht: Die Mutter gibt Xᵃ weiter. Dominant und autosomal-rezessiv passen mit dieser Angabe nicht.', 'Person 6 is affected and the married-in father does not carry the allele: the mother passes on Xᵃ. With this information neither dominant nor autosomal recessive fits.'),
        { puzzle: PUZZLES.indexOf(p), rare: rare ? 1 : 0 },
        { ped: p.ped },
      );
    }
    case 'kinder': {
      const pairs: [Geno, Geno][] = [['Aa', 'Aa'], ['Aa', 'aa'], ['AA', 'aa'], ['aa', 'aa'], ['Aa', 'AA']];
      const [v, m] = pairs[(round + Math.floor(r() * 5)) % pairs.length]!;
      const b = pAffected(v, m) * 100;
      return numeric(L(`Mukoviszidose ist autosomal-rezessiv. Der Vater hat ${v}, die Mutter ${m}. Wie viel Prozent ist die Wahrscheinlichkeit, dass ein Kind betroffen ist?`, `Cystic fibrosis is autosomal recessive. The father has ${v}, the mother ${m}. What is the probability in per cent that a child is affected?`), b, 0.5, '%', L(`Betroffen ist nur aa. Im Kombinationsquadrat sind das ${num(b / 25, 'de')} von 4 Feldern: ${num(b, 'de')} %.`, `Only aa is affected. In the Punnett square that is ${num(b / 25, 'en')} of 4 boxes: ${num(b, 'en')} %.`), { v, m });
    }
    case 'xsohn': {
      const v: XFather = r() < 0.5 ? 'A' : 'a';
      const m: Geno = pick(r, ['Aa', 'aa'] as const);
      const b = xChildren(v, m).filter((c) => c.sex === 'm' && c.aff).length * 50;
      const vt = v === 'a' ? L('betroffen (XᵃY)', 'affected (XᵃY)') : L('nicht betroffen (XᴬY)', 'not affected (XᴬY)');
      const mt = m === 'Aa' ? L('Überträgerin (XᴬXᵃ)', 'a carrier (XᴬXᵃ)') : L('betroffen (XᵃXᵃ)', 'affected (XᵃXᵃ)');
      return numeric(L(`X-chromosomal-rezessiv: Der Vater ist ${vt.de}, die Mutter ${mt.de}. Wie viel Prozent der Söhne sind im Mittel betroffen?`, `X-linked recessive: the father is ${vt.en}, the mother ${mt.en}. What percentage of sons is affected on average?`), b, 0.5, '%', L(`Söhne bekommen ihr X nur von der Mutter: ${b} %. Der Vater spielt dafür keine Rolle.`, `Sons get their X only from the mother: ${b} %. The father does not matter here.`), { v, m });
    }
    case 'karyo': {
      const fall = CASES_K[(round * 5 + 2) % CASES_K.length]!;
      const others = mix(r, CASES_K.filter((c) => c !== fall && KARYOTYPE[c] !== KARYOTYPE[fall])).slice(0, 3);
      const t = (c: Fall) => L(KARYOTYPE[c], KARYOTYPE[c]);
      return choice(L('Welches Chromosomenbild ist das? Zähle und achte auf Paar 21 und die Geschlechtschromosomen.', 'Which karyotype is this? Count and look at pair 21 and the sex chromosomes.'), t(fall), others.map(t), L(`${chromosomes(fall).length} Chromosomen, ${deviation(fall) === 21 ? 'Chromosom 21 dreimal' : deviation(fall) === 'G' ? 'die Geschlechtschromosomen weichen ab' : 'alle Paare wie üblich'}: ${KARYOTYPE[fall]}.`, `${chromosomes(fall).length} chromosomes, ${deviation(fall) === 21 ? 'chromosome 21 three times' : deviation(fall) === 'G' ? 'the sex chromosomes differ' : 'all pairs as usual'}: ${KARYOTYPE[fall]}.`), { fall }, { fall });
    }
    case 'anzahl': {
      const list = [
        { fall: 'xy21' as Fall, q: L('Wie viele Chromosomen hat eine Körperzelle bei Trisomie 21?', 'How many chromosomes does a body cell have with trisomy 21?') },
        { fall: 'xx' as Fall, q: L('Wie viele Chromosomen hat eine Körperzelle beim üblichen Chromosomensatz?', 'How many chromosomes does a body cell have with the usual set?') },
        { fall: 'x' as Fall, q: L('Wie viele Chromosomen hat eine Körperzelle beim Karyotyp 45,X?', 'How many chromosomes does a body cell have with the karyotype 45,X?') },
        { fall: 'xxy' as Fall, q: L('Wie viele Chromosomen hat eine Körperzelle beim Karyotyp 47,XXY?', 'How many chromosomes does a body cell have with the karyotype 47,XXY?') },
      ];
      const c = list[round % list.length]!;
      const b = chromosomes(c.fall).length;
      return numeric(c.q, b, 0, '', L(`Üblich sind 2 · 23 = 46. Im Karyotyp steht die Zahl vorn: ${KARYOTYPE[c.fall]}.`, `The usual number is 2 · 23 = 46. The karyotype starts with the number: ${KARYOTYPE[c.fall]}.`), { fall: c.fall });
    }
    case 'traeger':
      return numeric(L('Beide Eltern sind Überträger (Aa). Ihr Kind ist nicht betroffen. Mit welcher Wahrscheinlichkeit trägt es a (in Prozent, eine Stelle)?', 'Both parents are carriers (Aa). Their child is not affected. What is the probability that it carries a (in per cent, one decimal)?'), 200 / 3, 0.5, '%', L('Möglich sind AA, Aa, aA, aa. Ohne aa bleiben drei Fälle, zwei davon tragen a: 2/3 ≈ 66,7 %.', 'Possible are AA, Aa, aA, aa. Without aa three cases remain, two of them carry a: 2/3 ≈ 66.7 %.'), {});
    case 'vier': {
      const k = [0, 1, 2, 3][(round + Math.floor(r() * 4)) % 4]!;
      const b = binomial(4, k, 0.25) * 100;
      return numeric(L(`Zwei Eltern Aa haben vier Kinder (rezessives Merkmal). Wie wahrscheinlich ist es, dass genau ${k} betroffen sind (in Prozent, eine Stelle)?`, `Two Aa parents have four children (recessive trait). How likely is it that exactly ${k} are affected (in per cent, one decimal)?`), b, 0.5, '%', L(`p = 1/4 je Kind, jedes Kind neu: (4 über ${k}) · 0,25^${k} · 0,75^${4 - k} = ${num(b, 'de')} %.`, `p = 1/4 for each child, drawn anew: C(4,${k}) · 0.25^${k} · 0.75^${4 - k} = ${num(b, 'en')} %.`), { k });
    }
    case 'xtochter': {
      const v: XFather = round % 2 ? 'A' : 'a';
      const m: Geno = pick(r, ['AA', 'Aa'] as const);
      const b = xChildren(v, m).filter((c) => c.sex === 'f' && c.carrier).length * 50;
      const vt = v === 'a' ? 'XᵃY' : 'XᴬY';
      const mt = m === 'AA' ? 'XᴬXᴬ' : 'XᴬXᵃ';
      return numeric(L(`X-chromosomal-rezessiv: Vater ${vt}, Mutter ${mt}. Wie viel Prozent der Töchter sind Überträgerinnen (ohne Merkmal, mit Xᵃ)?`, `X-linked recessive: father ${vt}, mother ${mt}. What percentage of daughters are carriers (without the trait, with Xᵃ)?`), b, 0.5, '%', L(`Jede Tochter bekommt das X des Vaters und eines der Mutter. Überträgerinnen sind XᴬXᵃ: ${b} %.`, `Each daughter gets the father’s X and one of the mother’s. Carriers are XᴬXᵃ: ${b} %.`), { v, m });
    }
    case 'moeglich': {
      const i = (round * 5 + 1) % CASES.length;
      const ped = CASES[i]!;
      const modes = possibleModes(ped);
      return numeric(L('Wie viele der vier Erbgänge (AD, AR, XD, XR) passen zu diesem Stammbaum, ohne Zusatzangaben?', 'How many of the four kinds of inheritance (AD, AR, XD, XR) fit this pedigree, without further information?'), modes.length, 0, '', L(`Es passen: ${modes.map((m) => MODE_NAME[m].de).join(', ')}. Die anderen führen zu einem Widerspruch.`, `These fit: ${modes.map((m) => MODE_NAME[m].en).join(', ')}. The others lead to a contradiction.`), { case: i }, { ped });
    }
    case 'alter': {
      const [age, n] = ANCHORS[(round + 2) % ANCHORS.length]!;
      const b = 10000 / n;
      return numeric(L(`Mit ${age} Jahren liegt die Häufigkeit für Trisomie 21 bei etwa 1 : ${n}. Wie viele sind das von 10 000 Geburten (eine Stelle)?`, `At ${age} years the frequency of trisomy 21 is about 1 in ${n}. How many is that in 10,000 births (one decimal)?`), b, 0.5, '', L(`10 000 : ${n} = ${num(b, 'de')}`, `10,000 ÷ ${n} = ${num(b, 'en')}`), { n });
    }
    case 'regel': {
      const [q, right, why] = RULES[round % RULES.length]!;
      return choice(q, right, MODES.map((m) => MODE_NAME[m]).filter((x) => x !== right), why);
    }
  }
});
