/** Übungsaufgaben „Mutationen und ihre Folgen“: acht Arten je Niveau. */
import { L, mix, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { balance, chromosomes, damage, genotypes, GENOMES, passes } from './model';

export type TaskKind =
  | 'ebene'
  | 'effekt'
  | 'vererbt'
  | 'modi'
  | 'saetze'
  | 'schutz'
  | 'sichel'
  | 'zufall'
  | 'kette'
  | 'keimzelle'
  | 'misch'
  | 'gleichgewicht'
  | 'abbau'
  | 'rate'
  | 'kontrolle'
  | 'raster';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['ebene', 'effekt', 'vererbt', 'modi', 'saetze', 'schutz', 'sichel', 'zufall'],
  erhoeht: ['kette', 'keimzelle', 'misch', 'gleichgewicht', 'abbau', 'rate', 'kontrolle', 'raster'],
};
export interface TaskFigure {
  pic: string;
}

const LEVELS = [L('Genmutation', 'gene mutation'), L('Chromosomenmutation', 'chromosome mutation'), L('Genommutation', 'genome mutation'), L('Modifikation', 'modification')] as const;
const EXAMPLES: readonly { q: BiText; right: number }[] = [
  { q: L('In einem Gen ist eine Base ausgetauscht.', 'In one gene, one base is swapped.'), right: 0 },
  { q: L('Ein Stück eines Chromosoms fehlt.', 'A piece of a chromosome is missing.'), right: 1 },
  { q: L('Eine Banane hat drei statt zwei Chromosomensätze.', 'A banana has three sets of chromosomes instead of two.'), right: 2 },
  { q: L('Ein Löwenzahn im Gebirge bleibt klein.', 'A dandelion in the mountains stays small.'), right: 3 },
  { q: L('Ein Chromosomenstück liegt umgedreht.', 'A piece of a chromosome lies turned round.'), right: 1 },
  { q: L('Ein Chromosom ist dreimal statt zweimal vorhanden (Trisomie).', 'A chromosome is present three times instead of twice (trisomy).'), right: 2 },
];
const CODON_CASES = [
  { from: 'GAG', to: 'GAA', right: 0, why: L('GAG und GAA stehen beide für Glu.', 'GAG and GAA both stand for Glu.') },
  { from: 'GAG', to: 'GTG', right: 1, why: L('Statt Glu wird Val eingebaut.', 'Val is built in instead of Glu.') },
  { from: 'AAG', to: 'TAG', right: 2, why: L('TAG ist ein Stoppcodon.', 'TAG is a stop codon.') },
] as const;
const EFFECTS = [L('stille Mutation', 'silent mutation'), L('Missense-Mutation', 'missense mutation'), L('Nonsense-Mutation', 'nonsense mutation'), L('Rastermutation', 'frameshift mutation')] as const;

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  switch (kind) {
    case 'ebene': {
      const e = EXAMPLES[round % EXAMPLES.length]!;
      return choice(L(`Was liegt vor? ${e.q.de}`, `What is it? ${e.q.en}`), LEVELS[e.right]!, LEVELS.filter((_, i) => i !== e.right), L('Gen: einzelne Basen. Chromosom: ganze Stücke. Genom: ganze Chromosomen oder Sätze. Modifikation: Umwelt, ohne Änderung der Gene.', 'Gene: single bases. Chromosome: whole pieces. Genome: whole chromosomes or sets. Modification: environment, no change of genes.'));
    }
    case 'effekt': {
      const c = CODON_CASES[round % CODON_CASES.length]!;
      return choice(L(`Im Gen wird das Codon ${c.from} zu ${c.to}. Was ist das?`, `In the gene the codon ${c.from} becomes ${c.to}. What is it?`), EFFECTS[c.right]!, EFFECTS.filter((_, i) => i !== c.right), c.why, { from: c.from, to: c.to });
    }
    case 'vererbt': {
      const germ = round % 2 === 0;
      return choice(
        germ ? L('Welche Mutation kann an Kinder weitergegeben werden?', 'Which mutation can be passed on to children?') : L('Eine Mutation in einer Hautzelle. Was gilt?', 'A mutation in a skin cell. What is true?'),
        germ ? L('eine Mutation in einer Keimzelle', 'a mutation in a germ cell') : L('Sie wird nicht an Kinder vererbt.', 'It is not passed on to children.'),
        germ
          ? [L('eine Mutation in einer Hautzelle', 'a mutation in a skin cell'), L('eine Mutation in einer Muskelzelle', 'a mutation in a muscle cell'), L('jede Mutation im Körper', 'every mutation in the body')]
          : [L('Sie geht immer auf die Kinder über.', 'It is always passed on to the children.'), L('Sie ändert alle Zellen des Körpers.', 'It changes all cells of the body.'), L('Sie entsteht nur, wenn sie gebraucht wird.', 'It only arises when it is needed.')],
        L('Nur Keimzellen und ihre Vorläufer geben ihre DNA an Kinder weiter.', 'Only germ cells and their precursors pass their DNA to children.'),
      );
    }
    case 'modi': {
      const q = [
        L('Ein Mensch ist nach dem Urlaub braun.', 'A person is tanned after a holiday.'),
        L('Nach Krafttraining sind die Arme dicker.', 'After weight training the arms are thicker.'),
        L('Eine rosa Hortensie blüht nach Bodenwechsel blau.', 'A pink hydrangea flowers blue after the soil changes.'),
      ][round % 3]!;
      return choice(L(`${q.de} Welche Aussage passt?`, `${q.en} Which statement fits?`), L('Das ist eine Modifikation und wird nicht vererbt.', 'It is a modification and is not inherited.'), [L('Das ist eine Mutation und wird vererbt.', 'It is a mutation and is inherited.'), L('Das ist eine Chromosomenmutation.', 'It is a chromosome mutation.'), L('Dabei ändert sich die Basenfolge in allen Zellen.', 'The base sequence changes in all cells.')], L('Die Umwelt ändert das Erscheinungsbild, die Gene bleiben gleich.', 'The environment changes the appearance, the genes stay the same.'));
    }
    case 'saetze': {
      const p = pick(r, ['erdbeere', 'banane'] as const);
      const G = GENOMES[p];
      const kultur = round % 2 === 0;
      const sets = kultur ? G.kultur : G.wild;
      const n = chromosomes(p, kultur);
      const name = p === 'erdbeere' ? (kultur ? L('Die Gartenerdbeere', 'The garden strawberry') : L('Die Walderdbeere', 'The wild strawberry')) : kultur ? L('Die Kulturbanane', 'The cultivated banana') : L('Die Wildbanane', 'The wild banana');
      return numeric(L(`${name.de} hat ${sets} Sätze mit je ${G.x} Chromosomen. Wie viele Chromosomen hat eine Körperzelle?`, `${name.en} has ${sets} sets with ${G.x} chromosomes each. How many chromosomes does a body cell have?`), n, 0, '', L(`${sets} · ${G.x} = ${n}`, `${sets} · ${G.x} = ${n}`), { p, sets, x: G.x }, { pic: p === 'erdbeere' ? (kultur ? 'gartenerdbeere' : 'walderdbeere') : kultur ? 'kulturbanane' : 'wildbanane' });
    }
    case 'schutz': {
      const lsf = pick(r, [10, 20, 25, 50]);
      const share = passes(lsf) * 100;
      return numeric(L(`Im Modell lässt Lichtschutzfaktor ${lsf} etwa den Anteil 1/${lsf} der wirksamen Strahlung durch. Wie viel Prozent sind das?`, `In the model, sun protection factor ${lsf} lets through about 1/${lsf} of the effective radiation. How many percent is that?`), share, 0.01, '%', L(`100 % : ${lsf} = ${share} %`, `100 % ÷ ${lsf} = ${share} %`), { lsf }, { pic: 'sonnencreme' });
    }
    case 'sichel':
      return round % 2 === 0
        ? choice(L('Was ändert sich bei der Sichelzellmutation?', 'What changes in the sickle cell mutation?'), L('In einer Beta-Kette wird Glu durch Val ersetzt.', 'In a beta chain Glu is replaced by Val.'), [L('Ein ganzes Chromosom fehlt.', 'A whole chromosome is missing.'), L('Die Zelle bekommt drei Chromosomensätze.', 'The cell gets three sets of chromosomes.'), L('Nur die Form ändert sich, die DNA nicht.', 'Only the shape changes, not the DNA.')], L('Codon 6 GAG wird GTG: Glutaminsäure wird Valin.', 'Codon 6 GAG becomes GTG: glutamic acid becomes valine.'), {}, { pic: 'erythrozyt-sichel' })
        : choice(L('Warum ist das Sichelallel in Malariagebieten häufiger?', 'Why is the sickle allele more common in malaria areas?'), L('Merkmalsträger sind dort im Mittel besser vor schwerer Malaria geschützt.', 'Carriers there are on average better protected from severe malaria.'), [L('Malaria erzeugt die Mutation gezielt.', 'Malaria creates the mutation on purpose.'), L('Betroffene haben mehr Kinder als alle anderen.', 'Affected people have more children than everyone else.'), L('Mischerbige sind vollständig immun.', 'Heterozygotes are completely immune.')], L('Der Vorteil der Merkmalsträger hält das Allel in der Bevölkerung.', 'The advantage of carriers keeps the allele in the population.'), {}, { pic: 'erythrozyt-rund' });
    case 'zufall':
      return choice(L('Was stimmt für Mutationen?', 'What is true about mutations?'), L('Sie entstehen zufällig, nicht weil sie gebraucht werden.', 'They arise by chance, not because they are needed.'), [L('Sie entstehen genau dann, wenn sie nützen.', 'They arise exactly when they are useful.'), L('Sie sind immer schädlich.', 'They are always harmful.'), L('Jede Mutation wird vererbt.', 'Every mutation is inherited.')], L('Ob eine Mutation nützt oder schadet, hängt von der Umwelt ab; viele sind still.', 'Whether a mutation helps or harms depends on the environment; many are silent.'), {}, { pic: 'tagpfauenauge' });
    case 'kette': {
      const k = pick(r, [3, 4, 5, 6, 7, 8]);
      return numeric(L(`Durch eine Nonsense-Mutation wird das ${k}. Codon eines Gens (Startcodon ist das 1.) zu einem Stoppcodon. Wie viele Aminosäuren hat die Kette höchstens?`, `A nonsense mutation turns codon ${k} of a gene (the start codon is number 1) into a stop codon. How many amino acids does the chain have at most?`), k - 1, 0, '', L(`Nur die Codons 1 bis ${k - 1} werden übersetzt: ${k - 1} Aminosäuren.`, `Only codons 1 to ${k - 1} are translated: ${k - 1} amino acids.`), { k });
    }
    case 'keimzelle': {
      const p = round % 2 === 0 ? 'erdbeere' : 'banane';
      const G = GENOMES[p];
      if (p === 'erdbeere') return numeric(L(`Die Gartenerdbeere ist 8n = ${chromosomes(p, true)}. Wie viele Chromosomen hat eine Keimzelle?`, `The garden strawberry is 8n = ${chromosomes(p, true)}. How many chromosomes does a gamete have?`), chromosomes(p, true) / 2, 0, '', L(`Die Meiose halbiert: ${chromosomes(p, true)} : 2 = ${chromosomes(p, true) / 2} (4n).`, `Meiosis halves: ${chromosomes(p, true)} ÷ 2 = ${chromosomes(p, true) / 2} (4n).`), { p, x: G.x }, { pic: 'gartenerdbeere' });
      return choice(L('Warum bildet die dreifache Banane kaum Samen?', 'Why does the triple banana form hardly any seeds?'), L('Drei Sätze lassen sich in der Meiose nicht gleich verteilen.', 'Three sets cannot be split evenly in meiosis.'), [L('Bananen haben keine Blüten.', 'Bananas have no flowers.'), L('Die Chromosomen sind zu klein.', 'The chromosomes are too small.'), L('Bananen bilden nie Keimzellen.', 'Bananas never form gametes.')], L('Die Keimzellen bekommen meist eine unausgewogene Zahl. Vermehrt wird durch Schösslinge.', 'Gametes mostly get an unbalanced number. They are propagated by shoots.'), {}, { pic: 'kulturbanane' });
    }
    case 'misch': {
      const q = pick(r, [0.1, 0.2, 0.25]);
      const het = genotypes(q)[1] * 100;
      return numeric(L(`Das Sichelallel hat die Häufigkeit q = ${String(q).replace('.', ',')}. Wie viel Prozent Merkmalsträger (AS) erwartet man nach Hardy-Weinberg?`, `The sickle allele has the frequency q = ${q}. What percentage of carriers (AS) does Hardy-Weinberg predict?`), het, 0.05, '%', L(`2 · p · q = 2 · ${String(1 - q).replace('.', ',')} · ${String(q).replace('.', ',')} = ${String(Math.round(het * 100) / 100).replace('.', ',')} %`, `2 · p · q = 2 · ${1 - q} · ${q} = ${Math.round(het * 100) / 100} %`), { q });
    }
    case 'gleichgewicht': {
      const s = pick(r, [0.1, 0.15, 0.2]);
      const t = pick(r, [0.8, 0.9]);
      const q = (s / (s + t)) * 100;
      const de = (x: number) => String(x).replace('.', ',');
      return numeric(L(`Modell: AA hat Fitness ${de(1 - s)}, AS 1, SS ${de(Math.round((1 - t) * 10) / 10)}. Welche Häufigkeit q (in %) stellt sich ein? Formel: q = s : (s + t).`, `Model: AA has fitness ${1 - s}, AS 1, SS ${Math.round((1 - t) * 10) / 10}. Which frequency q (in %) settles? Formula: q = s ÷ (s + t).`), q, 0.1, '%', L(`s = ${de(s)}, t = ${de(t)}: q = ${de(s)} : ${de(Math.round((s + t) * 100) / 100)} = ${de(Math.round(q * 10) / 10)} %`, `s = ${s}, t = ${t}: q = ${s} ÷ ${Math.round((s + t) * 100) / 100} = ${Math.round(q * 10) / 10} %`), { s, t, base: balance() });
    }
    case 'abbau': {
      const n0 = pick(r, [40, 80, 120, 160]);
      const k = pick(r, [1, 2, 3]);
      return numeric(L(`Im Modell halbiert die Reparatur die offenen Schäden alle 2 Stunden. Es sind ${n0} Schäden. Wie viele bleiben nach ${2 * k} Stunden ohne neue Strahlung?`, `In the model, repair halves the open damage every 2 hours. There are ${n0} damaged sites. How many remain after ${2 * k} hours without new radiation?`), n0 / 2 ** k, 0.01, '', L(`${n0} : ${2 ** k} = ${n0 / 2 ** k}`, `${n0} ÷ ${2 ** k} = ${n0 / 2 ** k}`), { n0, k, check: damage(0, 1, 1, true) });
    }
    case 'rate': {
      const u = pick(r, [1.2, 1.5, 2]);
      const size = 6.4;
      const n = u * 10 * size;
      const de = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',');
      return numeric(L(`Die Mutationsrate ist etwa ${de(u)} · 10⁻⁸ je Basenpaar und Generation. Eine befruchtete Eizelle hat etwa ${de(size)} · 10⁹ Basenpaare. Wie viele neue Mutationen erwartest du?`, `The mutation rate is about ${u} · 10⁻⁸ per base pair and generation. A fertilised egg has about ${size} · 10⁹ base pairs. How many new mutations do you expect?`), n, 0.5, '', L(`${de(u)} · 10⁻⁸ · ${de(size)} · 10⁹ = ${de(n)}. Das liegt in der Größenordnung von 100.`, `${u} · 10⁻⁸ · ${size} · 10⁹ = ${Math.round(n * 10) / 10}. This is on the order of 100.`), { u, size });
    }
    case 'kontrolle':
      return choice(L('Wie prüfst du, ob ein auffälliges Merkmal eine Mutation oder eine Modifikation ist?', 'How do you test whether a striking trait is a mutation or a modification?'), L('Nachkommen unter normalen Bedingungen aufziehen und vergleichen.', 'Raise offspring under normal conditions and compare.'), [L('Nur das Aussehen genau beschreiben.', 'Only describe the appearance exactly.'), L('Das Tier wiegen.', 'Weigh the animal.'), L('Das Merkmal trainieren, bis es stärker wird.', 'Train the trait until it gets stronger.')], L('Erbliche Merkmale treten auch bei Nachkommen in normaler Umwelt wieder auf.', 'Inherited traits also appear in offspring in a normal environment.'), {}, { pic: 'tagpfauenauge' });
    case 'raster': {
      const ins = round % 2 === 0;
      return choice(
        ins ? L('In einem Gen wird weit vorn eine Base eingefügt. Was passiert?', 'A base is inserted near the start of a gene. What happens?') : L('In einem Gen fehlen genau drei aufeinanderfolgende Basen, ein ganzes Codon. Was passiert?', 'Exactly three consecutive bases, one whole codon, are missing in a gene. What happens?'),
        ins ? L('Alle folgenden Dreiergruppen sind verschoben.', 'All following groups of three are shifted.') : L('Eine Aminosäure fehlt, der Rest bleibt gleich.', 'One amino acid is missing, the rest stays the same.'),
        ins
          ? [L('Nur eine Aminosäure ändert sich.', 'Only one amino acid changes.'), L('Das Protein wird immer länger.', 'The protein always gets longer.'), L('Nichts, die Zelle überliest die Base.', 'Nothing, the cell skips the base.')]
          : [L('Alle folgenden Dreiergruppen sind verschoben.', 'All following groups of three are shifted.'), L('Das Chromosom zerbricht.', 'The chromosome breaks.'), L('Alle Aminosäuren ändern sich.', 'All amino acids change.')],
        ins ? L('Eine Rastermutation verschiebt das Leseraster.', 'A frameshift shifts the reading frame.') : L('Bei drei Basen bleibt das Leseraster erhalten.', 'With three bases the reading frame is kept.'),
      );
    }
  }
});
