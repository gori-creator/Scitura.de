/** Übungsaufgaben „Stammbäume beim Menschen“. */
import { L, mix, num, pick, taskMaker, type BiText } from '../../../sim-core/bio';
import { affected, after, analyse, conflict, DETECT, family, FAMILIES, genoText, isDom, MODES, possibleModes, PRIOR, SAMPLES, share, total, type Finding, type Mode } from './model';
import { FINDING_NAMES, FINDING_TEXT, MODE_NAMES, WHY } from './names';
import { relatives } from './scene-stamm';

export type Figure = { ped: number; mark?: number[] } | { karyo: Finding };
const same = (s: string): BiText => L(s, s);
const both = (de: (s: string) => string, en: (s: string) => string, x: number, d = 1): BiText => L(de(num(x, 'de', d)), en(num(x, 'en', d)));

const SINGLE = Array.from({ length: FAMILIES }, (_, i) => i + 1).filter((n) => possibleModes(family(n)).length === 1);

export const makeTask = taskMaker<
  'zeichen' | 'verwandt' | 'einfach' | 'karyo' | 'vater' | 'sohn' | 'traeger' | 'paar' | 'ausschluss' | 'genotyp' | 'xkreuz' | 'hardy' | 'test' | 'risiko' | 'rest',
  Figure
>(
  {
    grund: ['verwandt', 'zeichen', 'einfach', 'karyo', 'sohn', 'traeger', 'paar', 'vater'],
    erhoeht: ['ausschluss', 'genotyp', 'xkreuz', 'hardy', 'test', 'karyo', 'risiko', 'rest'],
  },
  (kind, { r, round, choice, numeric }) => {
    if (kind === 'verwandt') {
      const fam = 1 + Math.floor(r() * FAMILIES);
      const ped = family(fam);
      const id = pick(r, [3, 4, 6, 8, 9, 10, 11, 12]);
      const rel = relatives(ped, id);
      const list = (a: number[]) => L(a.join(' und '), a.join(' and '));
      const right = rel.parents;
      const wrong = [[1, 2], [4, 5], [6, 7], [3, 4], [5, 6], [2, 3]].filter((a) => a.join() !== right.join());
      return choice(L(`Wer sind die Eltern von Person ${id}?`, `Who are the parents of person ${id}?`), list(right), mix(r, wrong).slice(0, 3).map(list), L(`Die senkrechte Linie führt von Person ${id} zur Verbindung zwischen ${right.join(' und ')}.`, `The vertical line leads from person ${id} to the link between ${right.join(' and ')}.`), undefined, { ped: fam, mark: [id] });
    }
    if (kind === 'zeichen') {
      const fam = 1 + Math.floor(r() * FAMILIES);
      const ped = family(fam);
      const sex = r() < 0.5 ? 'm' : 'f';
      const on = r() < 0.6;
      const n = ped.filter((p) => p.sex === sex && p.affected === on).length;
      return numeric(
        sex === 'm' ? L(`Wie viele Männer ${on ? 'mit' : 'ohne'} Merkmal zeigt der Stammbaum?`, `How many men ${on ? 'with' : 'without'} the trait does the pedigree show?`) : L(`Wie viele Frauen ${on ? 'mit' : 'ohne'} Merkmal zeigt der Stammbaum?`, `How many women ${on ? 'with' : 'without'} the trait does the pedigree show?`),
        n,
        0,
        '',
        L(`Gesucht sind ${on ? 'gefüllte' : 'leere'} ${sex === 'm' ? 'Quadrate' : 'Kreise'}: ${n}.`, `Look for ${on ? 'filled' : 'empty'} ${sex === 'm' ? 'squares' : 'circles'}: ${n}.`),
        { fam, sex, on: on ? 1 : 0 },
        { ped: fam },
      );
    }
    if (kind === 'einfach') {
      const [q, right, wrong, sol] = [
        [L('Zwei Eltern ohne Merkmal haben ein Kind mit Merkmal. Was folgt?', 'Two parents without a trait have a child with it. What follows?'), L('Das Merkmal ist rezessiv.', 'The trait is recessive.'), [L('Das Merkmal ist dominant.', 'The trait is dominant.'), L('Das Gen liegt auf dem Y-Chromosom.', 'The gene is on the Y chromosome.'), L('Das Merkmal ist nicht erblich.', 'The trait is not inherited.')], L('Die Eltern tragen das Allel, ohne dass es sich zeigt. Das geht nur bei einem rezessiven Allel.', 'The parents carry the allele without showing it. That only works with a recessive allele.')],
        [L('Zwei Eltern mit Merkmal haben ein Kind ohne Merkmal. Was folgt?', 'Two parents with a trait have a child without it. What follows?'), L('Das Merkmal ist dominant.', 'The trait is dominant.'), [L('Das Merkmal ist rezessiv.', 'The trait is recessive.'), L('Das Gen liegt auf dem Y-Chromosom.', 'The gene is on the Y chromosome.'), L('Das Kind ist Überträger.', 'The child is a carrier.')], L('Beide Eltern sind Aa. Das Kind hat von beiden a bekommen. Bei einem rezessiven Merkmal hätten alle Kinder das Merkmal.', 'Both parents are Aa. The child got a from both. With a recessive trait all children would have it.')],
      ][round % 2] as [BiText, BiText, BiText[], BiText];
      return choice(q, right, wrong, sol);
    }
    if (kind === 'karyo') {
      const f = SAMPLES[Math.floor(r() * SAMPLES.length)]!;
      return choice(L('Was zeigt dieses Karyogramm?', 'What does this karyogram show?'), FINDING_NAMES[f], mix(r, SAMPLES.filter((k) => k !== f)).slice(0, 3).map((k) => FINDING_NAMES[k]), L(`${total(f)} Chromosomen. ${FINDING_TEXT[f].de}`, `${total(f)} chromosomes. ${FINDING_TEXT[f].en}`), undefined, { karyo: f });
    }
    if (kind === 'vater') {
      const flip = r() < 0.5;
      return choice(
        flip ? L('Von wem bekommt ein Sohn sein X-Chromosom?', 'Who does a son get his X chromosome from?') : L('Welches Chromosom gibt ein Vater an jede Tochter weiter?', 'Which chromosome does a father pass on to every daughter?'),
        flip ? L('immer von der Mutter', 'always from his mother') : L('sein X-Chromosom', 'his X chromosome'),
        flip ? [L('immer vom Vater', 'always from his father'), L('zufällig von Mutter oder Vater', 'from mother or father by chance'), L('von beiden je eines', 'one from each')] : [L('sein Y-Chromosom', 'his Y chromosome'), L('X oder Y, je nach Zufall', 'X or Y, by chance'), L('keines der Geschlechtschromosomen', 'neither sex chromosome')],
        L('Der Vater gibt Töchtern sein X und Söhnen sein Y. Das X eines Sohns stammt also von der Mutter.', 'The father gives his X to daughters and his Y to sons. So a son’s X comes from his mother.'),
      );
    }
    if (kind === 'sohn') {
      const first = round % 2 === 0;
      return choice(
        first ? L('Warum haben mehr Männer als Frauen eine Rot-Grün-Sehschwäche?', 'Why do more men than women have red-green colour blindness?') : L('Eine Frau trägt das Allel für Rot-Grün-Sehschwäche auf einem ihrer X. Wie sieht sie?', 'A woman carries the allele for red-green colour blindness on one of her X chromosomes. How does she see?'),
        first ? L('Männer haben nur ein X-Chromosom.', 'Men have only one X chromosome.') : L('meist ohne Einschränkung', 'usually without any limitation'),
        first ? [L('Das Gen liegt auf dem Y-Chromosom.', 'The gene is on the Y chromosome.'), L('Männer haben weniger Zapfen im Auge.', 'Men have fewer cones in their eyes.'), L('Bei Männern ist das Allel dominant.', 'The allele is dominant in men.')] : [L('nur Grautöne', 'only shades of grey'), L('wie ein Mann mit Rot-Grün-Sehschwäche', 'like a man with red-green colour blindness'), L('kein Blau', 'no blue')],
        L('Das Allel ist rezessiv und liegt auf dem X. Ein zweites X mit dem anderen Allel gleicht es aus, das fehlt Männern.', 'The allele is recessive and on the X. A second X with the other allele makes up for it; men lack it.'),
      );
    }
    if (kind === 'traeger')
      return choice(
        L('Was ist eine Überträgerin?', 'What is a carrier?'),
        L('Sie trägt ein Merkmalsallel, zeigt das Merkmal aber nicht.', 'She carries a trait allele but does not show the trait.'),
        [L('Sie zeigt das Merkmal und steckt andere an.', 'She shows the trait and infects others.'), L('Sie trägt zwei Merkmalsallele.', 'She carries two trait alleles.'), L('Alle ihre Kinder zeigen das Merkmal.', 'All her children show the trait.')],
        L('Bei einem rezessiven Merkmal überdeckt das andere Allel das Merkmalsallel. Weitergeben kann sie es trotzdem. Mit Ansteckung hat das nichts zu tun.', 'With a recessive trait the other allele masks the trait allele. She can still pass it on. This has nothing to do with infection.'),
      );
    if (kind === 'paar') {
      const m: Mode = r() < 0.5 ? 'ar' : 'ad';
      const [x, y] = pick(r, [[1, 1], [1, 0], [1, 2]] as const);
      const p = share(m, x, y, 'f', affected) * 100;
      const g = [genoText(m, 'f', x), genoText(m, 'm', y)];
      return numeric(
        L(`Die Mutter ist ${g[0]}, der Vater ${g[1]}. Das Merkmal ist ${MODE_NAMES[m].de}. Wie viel Prozent der Kinder zeigen es im Mittel?`, `The mother is ${g[0]}, the father ${g[1]}. The trait is ${MODE_NAMES[m].en}. What percentage of children show it on average?`),
        p,
        0.5,
        '%',
        L(`Im Kreuzungsschema zeigen ${p / 25} von 4 Feldern das Merkmal: ${p} %.`, `In the Punnett square ${p / 25} of 4 boxes show the trait: ${p}%.`),
        { m, mo: x, fa: y, sex: 'f' },
      );
    }
    if (kind === 'ausschluss') {
      const fam = 1 + Math.floor(r() * FAMILIES);
      const ped = family(fam);
      const m = pick(r, MODES.filter((k) => conflict(ped, k)));
      const c = conflict(ped, m)!;
      const trio = (c0: number, p: readonly number[]) => L(`Eltern ${p.join(' und ')}, Kind ${c0}`, `Parents ${p.join(' and ')}, child ${c0}`);
      const bad = (c0: (typeof ped)[number]) => conflict([...ped.filter((q) => c0.parents!.includes(q.id)).map((q) => ({ ...q, parents: undefined })), c0], m) !== null;
      const wrong = mix(r, ped.filter((q) => q.parents && !bad(q))).slice(0, 3);
      const find = (s: 'm' | 'f') => String(c.parents.find((i) => ped.find((q) => q.id === i)!.sex === s));
      const say = (k: 'de' | 'en') => WHY[c.kind][k].replace('{a}', String(c.parents[0])).replace('{b}', String(c.parents[1])).replace('{c}', String(c.child)).replace('{m}', find('f')).replace('{v}', find('m'));
      return choice(L(`Welche Familie schließt den Erbgang ${MODE_NAMES[m].de} aus?`, `Which family rules out ${MODE_NAMES[m].en} inheritance?`), trio(c.child, c.parents), wrong.map((q) => trio(q.id, q.parents!)), L(say('de'), say('en')), undefined, { ped: fam });
    }
    if (kind === 'genotyp') {
      const fam = pick(r, SINGLE);
      const ped = family(fam);
      const m = possibleModes(ped)[0]!;
      const g = analyse(ped, m).genos;
      const p = pick(r, ped);
      const s = g.get(p.id)!;
      const all = [genoText(m, p.sex, 0), genoText(m, p.sex, 1), genoText(m, p.sex, 2)];
      const open = L('AA oder Aa, nicht entscheidbar', 'AA or Aa, cannot be decided');
      const right = s.size > 1 ? open : same(all[[...s][0]!]!);
      return choice(
        L(`Der Erbgang ist ${MODE_NAMES[m].de}. Welchen Genotyp hat Person ${p.id}?`, `The mode is ${MODE_NAMES[m].en}. What is the genotype of person ${p.id}?`),
        right,
        [...all.map(same), open].filter((t) => t.de !== right.de),
        s.size > 1 ? L('Ein A ist sichtbar. Weder Eltern noch Kinder verraten das zweite Allel.', 'One A is visible. Neither parents nor children reveal the second allele.') : L(`Merkmal und Verwandte lassen nur ${all[[...s][0]!]!} zu.`, `Trait and relatives allow only ${all[[...s][0]!]!}.`),
        undefined,
        { ped: fam, mark: [p.id] },
      );
    }
    if (kind === 'xkreuz') {
      const m: Mode = r() < 0.65 ? 'xr' : 'xd';
      const [mo, fa] = pick(r, [[1, 0], [0, 1], [2, 0], [1, 1]] as const);
      const sex = r() < 0.5 ? 'm' : 'f';
      const p = share(m, mo, fa, sex, affected) * 100;
      return numeric(
        L(`Mutter ${genoText(m, 'f', mo)}, Vater ${genoText(m, 'm', fa)}, Merkmal ${MODE_NAMES[m].de}. Wie viel Prozent der ${sex === 'm' ? 'Söhne' : 'Töchter'} zeigen es im Mittel?`, `Mother ${genoText(m, 'f', mo)}, father ${genoText(m, 'm', fa)}, trait ${MODE_NAMES[m].en}. What percentage of ${sex === 'm' ? 'sons' : 'daughters'} show it on average?`),
        p,
        0.5,
        '%',
        sex === 'm' ? L(`Söhne bekommen ihr X nur von der Mutter: ${p} %.`, `Sons get their X only from the mother: ${p}%.`) : L(`Töchter bekommen vom Vater immer dessen X, von der Mutter eines von zweien: ${p} %.`, `Daughters always get the father’s X and one of the mother’s two: ${p}%.`),
        { m, mo, fa, sex },
      );
    }
    if (kind === 'hardy') {
      const q = pick(r, [0.01, 0.02, 0.05, 0.1, 0.2]);
      const p = 2 * q * (1 - q) * 100;
      return numeric(
        both((s) => `Das Allel a hat in einer Bevölkerung den Anteil ${s} %. Wie viel Prozent der Menschen sind Aa (Hardy-Weinberg)?`, (s) => `Allele a has a share of ${s}% in a population. What percentage of people are Aa (Hardy–Weinberg)?`, q * 100, 0),
        p,
        Math.max(0.1, p * 0.02),
        '%',
        L(`2 · p · q = 2 · ${num(1 - q, 'de', 2)} · ${num(q, 'de', 2)} = ${num(p / 100, 'de', 4)}, also ${num(p, 'de', 2)} %.`, `2 · p · q = 2 · ${num(1 - q, 'en', 2)} · ${num(q, 'en', 2)} = ${num(p / 100, 'en', 4)}, so ${num(p, 'en', 2)}%.`),
        { q },
      );
    }
    if (kind === 'test') {
      const k = round % 2 === 0 ? 'geschwister' : 'allgemein';
      const x = after(PRIOR[k], 'neg') * 100;
      const pr = k === 'geschwister' ? ['2/3', '1/3'] : ['1/25', '24/25'];
      return numeric(
        L(`Vor dem Test beträgt die Wahrscheinlichkeit ${pr[0]}, Überträger zu sein. Der Test findet 90 % der Überträger und ist negativ. Wie viel Prozent bleiben?`, `Before the test the probability of being a carrier is ${pr[0]}. The test finds 90% of carriers and is negative. What percentage remains?`),
        x,
        Math.max(0.05, x * 0.02),
        '%',
        L(`Satz von Bayes: ${pr[0]} · 0,1 geteilt durch (${pr[0]} · 0,1 + ${pr[1]}) = ${num(x, 'de', 1)} %.`, `Bayes’ theorem: ${pr[0]} · ${num(1 - DETECT, 'en', 1)} divided by (${pr[0]} · 0.1 + ${pr[1]}) = ${num(x, 'en', 1)}%.`),
        { prior: PRIOR[k] },
      );
    }
    if (kind === 'risiko') {
      const [a, b, t] = pick(r, [[2 / 3, 1, ['2/3', '1']], [2 / 3, 1 / 25, ['2/3', '1/25']], [1, 1 / 25, ['1', '1/25']], [2 / 3, 2 / 3, ['2/3', '2/3']]] as const);
      const x = (a * b * 100) / 4;
      return numeric(
        L(`A ist mit Wahrscheinlichkeit ${t[0]} Überträger, B mit ${t[1]}. Das Merkmal ist autosomal-rezessiv. Wie viel Prozent beträgt das Risiko für ein Kind?`, `A is a carrier with probability ${t[0]}, B with ${t[1]}. The trait is autosomal recessive. What is the risk for a child in per cent?`),
        x,
        Math.max(0.05, x * 0.02),
        '%',
        L(`${t[0]} · ${t[1]} · 1/4 = ${num(x, 'de', 2)} %.`, `${t[0]} · ${t[1]} · 1/4 = ${num(x, 'en', 2)}%.`),
        { a, b },
      );
    }
    const fam = pick(r, SINGLE);
    const m = possibleModes(family(fam))[0]!;
    return choice(L('Welcher Erbgang ist als einziger möglich?', 'Which mode of inheritance is the only one possible?'), MODE_NAMES[m], MODES.filter((k) => k !== m).map((k) => MODE_NAMES[k]), isDom(m) ? L('Ein Kind ohne Merkmal hat zwei Eltern mit Merkmal: dominant. Ein Vater mit Merkmal hat eine Tochter ohne Merkmal: nicht X-chromosomal.', 'A child without the trait has two parents with it: dominant. A father with the trait has a daughter without it: not X-linked.') : L('Ein Kind mit Merkmal hat zwei Eltern ohne Merkmal: rezessiv. Eine weitere Familie widerspricht dem X-chromosomalen Erbgang.', 'A child with the trait has two parents without it: recessive. Another family contradicts X-linked inheritance.'), undefined, { ped: fam });
  },
);
