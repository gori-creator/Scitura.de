/**
 * Übungsaufgaben: 15 Arten auf zwei Niveaus, fest über die Nummer erzeugt.
 * Antwortarten: Auswahl, Zahl oder Basenfolge.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { AMINO_ACIDS, aminoAcidOf, anticodon, codonsFor, transcribe, templateOf, translate, type AminoCode, type BiText, type RnaBase } from '../../../sim-core/bio';
import { assess, EXONS, INTRONS, matureLength, mutate, preLength, SUN_CODONS } from './model';

const L = (de: string, en: string): BiText => ({ de, en });

export interface QuizTask {
  level: 'basic' | 'advanced';
  question: BiText;
  options?: BiText[];
  /** Nummer der richtigen Auswahl (ab 0) oder Zahl */
  answer: number;
  /** richtige Basenfolge; dann wird Text geantwortet */
  sequence?: string;
  /** Tasten für die Basenfolge */
  keys?: readonly string[];
  solution: BiText;
}

export const TASK_COUNT = 15;

export const cleanSequence = (s: string): string => s.toUpperCase().replace(/[^ACGTU]/g, '');

export function checkTask(task: QuizTask, answer: string): 'ok' | 'wrong' | 'invalid' {
  if (task.sequence) {
    // 5′, 3′, Leerzeichen und Striche sind erlaubt
    const a = cleanSequence(answer);
    if (!a) return 'invalid';
    return a === task.sequence ? 'ok' : 'wrong';
  }
  const raw = joinThousands(answer, task.answer).trim().replace(',', '.');
  if (!raw || !Number.isFinite(Number(raw))) return 'invalid';
  const n = Number(raw);
  if (task.options && (!Number.isInteger(n) || n < 1 || n > task.options.length)) return 'invalid';
  return n === (task.options ? task.answer + 1 : task.answer) ? 'ok' : 'wrong';
}

const short = (aa: AminoCode | null, lang: 'de' | 'en'): string => (aa ? AMINO_ACIDS[aa].short : lang === 'de' ? 'Stopp' : 'stop');
const chainText = (c: readonly AminoCode[]): string => c.map((a) => AMINO_ACIDS[a].short).join('-');

export function makeTask(num: number): QuizTask {
  const n = Math.max(1, Math.round(num));
  const kind = (n - 1) % TASK_COUNT;
  const rand = seededRandom(n * 7919 + 17);
  const int = (a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
  const pick = <T>(a: readonly T[]): T => a[int(0, a.length - 1)]!;
  const shuffle = <T>(a: readonly T[]): T[] => {
    const out = [...a];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(0, i);
      [out[i], out[j]] = [out[j]!, out[i]!];
    }
    return out;
  };
  const choice = (level: QuizTask['level'], question: BiText, right: BiText, wrong: BiText[], solution: BiText): QuizTask => {
    const options = shuffle([right, ...wrong]);
    return { level, question, options, answer: options.indexOf(right), solution };
  };
  const same = (s: string): BiText => L(s, s);
  const sense = SUN_CODONS.filter((c) => aminoAcidOf(c) !== null && c !== 'AUG');
  /** mRNA mit Start, `len` weiteren Codons und Stopp */
  const gene = (len: number): string => `AUG${Array.from({ length: len }, () => pick(sense)).join('')}${pick(codonsFor(null))}`;

  switch (kind) {
    case 0: {
      const mrna = gene(2);
      const dna = templateOf(mrna);
      const wrong = [dna.replace(/T/g, 'U'), [...mrna].reverse().join(''), mrna.replace(/U/g, 'T')].filter((w) => w !== mrna);
      return choice('basic', L(`Codogener Strang: 3′-${dna}-5′. Welche mRNA entsteht (5′→3′)?`, `Template strand: 3′-${dna}-5′. Which mRNA is made (5′→3′)?`), same(mrna), [...new Set(wrong)].map(same), L(`A→U, T→A, G→C, C→G: 5′-${mrna}-3′.`, `A→U, T→A, G→C, C→G: 5′-${mrna}-3′.`));
    }
    case 1: {
      const codon = pick(sense);
      const aa = aminoAcidOf(codon)!;
      const others = shuffle((Object.keys(AMINO_ACIDS) as AminoCode[]).filter((a) => a !== aa)).slice(0, 3);
      const name = (a: AminoCode): BiText => L(AMINO_ACIDS[a].de, AMINO_ACIDS[a].en);
      return choice('basic', L(`Lies mit der Code-Sonne: Wofür steht das Codon ${codon}?`, `Use the codon wheel: what does the codon ${codon} stand for?`), name(aa), others.map(name), L(`Von innen nach außen ${[...codon].join(', ')}: ${AMINO_ACIDS[aa].de}.`, `From the inside out ${[...codon].join(', ')}: ${AMINO_ACIDS[aa].en}.`));
    }
    case 2: {
      const codon = pick(sense);
      const anti = anticodon(codon);
      return {
        level: 'advanced',
        question: L(`Das Codon der mRNA ist 5′-${codon}-3′. Gib das Anticodon in Richtung 3′→5′ ein.`, `The mRNA codon is 5′-${codon}-3′. Enter the anticodon in the direction 3′→5′.`),
        answer: 0,
        sequence: anti,
        keys: ['A', 'C', 'G', 'U'],
        solution: L(`Das Anticodon paart antiparallel: 3′-${anti}-5′.`, `The anticodon pairs antiparallel: 3′-${anti}-5′.`),
      };
    }
    case 3: {
      const aas = int(5, 40) * 5;
      return { level: 'advanced', question: L(`Ein Protein entsteht mit Start-Methionin als Kette aus ${aas} Aminosäuren. Wie viele Basen hat der übersetzte Abschnitt der mRNA, Stoppcodon mitgezählt?`, `A protein is made as a chain of ${aas} amino acids including the start methionine. How many bases does the translated part of the mRNA have, counting the stop codon?`), answer: (aas + 1) * 3, solution: L(`(${aas} + 1 Stoppcodon) · 3 = ${(aas + 1) * 3} Basen.`, `(${aas} + 1 stop codon) · 3 = ${(aas + 1) * 3} bases.`) };
    }
    case 4: {
      const types = [
        { v: 'stumm', name: L('stumme Mutation', 'silent mutation') },
        { v: 'tausch', name: L('Aminosäuretausch', 'amino acid exchange') },
        { v: 'stopp', name: L('vorzeitiger Stopp', 'premature stop') },
        { v: 'raster', name: L('Leserasterverschiebung', 'frameshift') },
      ] as const;
      const want = pick(types);
      const orig = 'AUGGAGUGGAAAUGA';
      for (let i = 0; i < 400; i++) {
        const kindOf = want.v === 'raster' ? pick(['ein', 'weg'] as const) : 'tausch';
        const m = mutate(orig, kindOf, int(3, 11), pick(['A', 'C', 'G', 'U'] as RnaBase[]));
        if (assess(orig, m).verdict !== want.v) continue;
        const a = translate(m.mutated);
        // sonst wäre „vorzeitiger Stopp“ ebenfalls richtig
        if (want.v === 'raster' && a.stopped) continue;
        return choice('advanced', L(`Aus der mRNA ${orig} wird ${m.mutated}. Welche Art von Mutation ist das?`, `The mRNA ${orig} becomes ${m.mutated}. What kind of mutation is it?`), want.name, types.filter((t) => t !== want).map((t) => t.name), L(`Vorher ${chainText(translate(orig).chain)}, nachher ${chainText(a.chain)}: ${want.name.de}.`, `Before ${chainText(translate(orig).chain)}, after ${chainText(a.chain)}: ${want.name.en}.`));
      }
      return makeTask(2);
    }
    case 5: {
      const ask = pick([
        { q: L('Wo findet bei einer Tierzelle die Transkription statt?', 'Where does transcription take place in an animal cell?'), a: L('im Zellkern', 'in the nucleus'), s: L('Die DNA bleibt im Zellkern; dort wird sie abgeschrieben.', 'The DNA stays in the nucleus, where it is copied.') },
        { q: L('Wo findet die Translation statt?', 'Where does translation take place?'), a: L('an Ribosomen im Zellplasma', 'at ribosomes in the cytoplasm'), s: L('Die mRNA verlässt den Kern und wird an Ribosomen übersetzt (auch am rauen ER).', 'The mRNA leaves the nucleus and is translated at ribosomes (also on the rough ER).') },
        { q: L('Wo werden bei Eukaryoten die Introns herausgeschnitten?', 'Where are introns cut out in eukaryotes?'), a: L('im Zellkern', 'in the nucleus'), s: L('Spleißen geschieht im Zellkern, bevor die mRNA ihn verlässt.', 'Splicing happens in the nucleus before the mRNA leaves it.') },
      ]);
      const all = [L('im Zellkern', 'in the nucleus'), L('an Ribosomen im Zellplasma', 'at ribosomes in the cytoplasm'), L('im Golgi-Apparat', 'in the Golgi apparatus'), L('in der Zellmembran', 'in the cell membrane')];
      return choice('basic', ask.q, ask.a, all.filter((o) => o.de !== ask.a.de), ask.s);
    }
    case 6: {
      const parts = [
        { name: L('tRNA', 'tRNA'), does: L('bringt die Aminosäuren und trägt das Anticodon', 'brings the amino acids and carries the anticodon') },
        { name: L('mRNA', 'mRNA'), does: L('ist die Abschrift des Gens', 'is the copy of the gene') },
        { name: L('rRNA', 'rRNA'), does: L('ist Baustein des Ribosoms', 'is a building block of the ribosome') },
        { name: L('RNA-Polymerase', 'RNA polymerase'), does: L('baut die mRNA am codogenen Strang auf', 'builds the mRNA along the template strand') },
      ];
      const p = pick(parts);
      return choice('basic', L(`Welches Molekül ${p.does.de}?`, `Which molecule ${p.does.en}?`), p.name, parts.filter((x) => x !== p).map((x) => x.name), L(`${p.name.de} ${p.does.de}.`, `${p.name.en} ${p.does.en}.`));
    }
    case 7: {
      const aa = pick(['L', 'S', 'R', 'M', 'W', 'G', 'P', 'I', 'F', 'K'] as AminoCode[]);
      const list = codonsFor(aa);
      return { level: 'basic', question: L(`Wie viele Codons stehen für ${AMINO_ACIDS[aa].de}?`, `How many codons stand for ${AMINO_ACIDS[aa].en}?`), answer: list.length, solution: L(`${list.join(', ')}: ${list.length}.`, `${list.join(', ')}: ${list.length}.`) };
    }
    case 8: {
      const mrna = gene(1);
      const dna = templateOf(mrna);
      return { level: 'basic', question: L(`Codogener Strang: 3′-${dna}-5′. Gib die mRNA von 5′ nach 3′ ein.`, `Template strand: 3′-${dna}-5′. Enter the mRNA from 5′ to 3′.`), answer: 0, sequence: transcribe(dna), keys: ['A', 'C', 'G', 'U'], solution: L(`5′-${mrna}-3′ (U statt T).`, `5′-${mrna}-3′ (U instead of T).`) };
    }
    case 9: {
      const mrna = gene(3);
      const c = translate(mrna).chain;
      const wrong = new Set<string>();
      wrong.add(chainText([...c].reverse()));
      wrong.add(chainText(c.slice(1)));
      for (let i = 0; wrong.size < 4 && i < 40; i++) {
        const d = [...c];
        d[int(1, d.length - 1)] = pick(Object.keys(AMINO_ACIDS) as AminoCode[]);
        wrong.add(chainText(d));
      }
      wrong.delete(chainText(c));
      return choice('advanced', L(`Übersetze mit der Code-Sonne: 5′-${mrna}-3′`, `Translate with the codon wheel: 5′-${mrna}-3′`), same(chainText(c)), [...wrong].slice(0, 3).map(same), L(`Codon für Codon ab AUG: ${chainText(c)}, dann Stopp.`, `Codon by codon from AUG: ${chainText(c)}, then stop.`));
    }
    case 10: {
      const from = pick(['GAG', 'UGG', 'UAC', 'CAA'] as const);
      const to = { GAG: 'GUG', UGG: 'UGA', UAC: 'UAU', CAA: 'UAA' }[from];
      const a = short(aminoAcidOf(from), 'de');
      const bDe = short(aminoAcidOf(to), 'de');
      const bEn = short(aminoAcidOf(to), 'en');
      const res = (x: string, y: string): BiText => L(`${x} wird zu ${y}`, `${x} becomes ${y === 'Stopp' ? 'stop' : y}`);
      const right = res(a, bDe);
      // verschiedene falsche Antworten, auch wenn die Mutation stumm ist
      const wrong = [res(a, a), res(a, 'Stopp'), res(a, 'Gly'), res('Ser', a), res('Ala', a)].filter((w, i, all) => w.de !== right.de && all.findIndex((x) => x.de === w.de) === i).slice(0, 3);
      return choice('advanced', L(`Ein Codon ${from} der mRNA wird durch eine Mutation zu ${to}. Was folgt für das Protein?`, `A mutation turns an mRNA codon ${from} into ${to}. What happens to the protein?`), right, wrong, L(`${from} = ${a}, ${to} = ${bDe}.`, `${from} = ${a}, ${to} = ${bEn}.`));
    }
    case 11: {
      const steps = [
        { q: L('Eine neue tRNA hat sich in der A-Stelle an ihr Codon gesetzt. Was folgt?', 'A new tRNA has paired with its codon in the A site. What comes next?'), a: L('Die Kette wird auf die Aminosäure in der A-Stelle übertragen.', 'The chain is transferred to the amino acid in the A site.') },
        { q: L('Die Kette hängt jetzt an der tRNA in der A-Stelle. Was folgt?', 'The chain now hangs on the tRNA in the A site. What comes next?'), a: L('Das Ribosom rückt um ein Codon Richtung 3′-Ende.', 'The ribosome moves one codon towards the 3′ end.') },
        { q: L('In der A-Stelle liegt ein Stoppcodon. Was folgt?', 'A stop codon is in the A site. What comes next?'), a: L('Ein Freisetzungsfaktor bindet und die Kette wird frei.', 'A release factor binds and the chain is released.') },
      ];
      const st = pick(steps);
      const all = [...steps.map((s) => s.a), L('Eine tRNA ohne Anticodon bindet.', 'A tRNA without an anticodon binds.'), L('Die mRNA wird zu DNA umgeschrieben.', 'The mRNA is turned into DNA.')];
      return choice('advanced', st.q, st.a, shuffle(all.filter((o) => o.de !== st.a.de)).slice(0, 3), st.a);
    }
    case 12: {
      const skip = pick([null, 1, 2] as const);
      const variant = skip === null ? 'alle' : skip === 1 ? 'ohne2' : 'ohne3';
      const len = matureLength(variant);
      const parts = EXONS.filter((_, i) => i !== skip);
      return {
        level: 'advanced',
        question: L(`Eine Vorläufer-mRNA hat ${preLength()} Basen. Introns: ${INTRONS.join(', ')}. Exons: ${EXONS.join(', ')}.${skip === null ? '' : ` Beim Spleißen wird auch Exon ${skip + 1} entfernt.`} Wie viele Basen hat die reife mRNA ohne Kappe und Schwanz?`, `A precursor mRNA has ${preLength()} bases. Introns: ${INTRONS.join(', ')}. Exons: ${EXONS.join(', ')}.${skip === null ? '' : ` Splicing also removes exon ${skip + 1}.`} How many bases does the mature mRNA have without cap and tail?`),
        answer: len,
        solution: L(`Nur die Exons bleiben: ${parts.join(' + ')} = ${len}.`, `Only the exons remain: ${parts.join(' + ')} = ${len}.`),
      };
    }
    case 13: {
      const props = [
        { name: L('Triplettcode', 'triplet code'), says: L('Drei Basen bilden zusammen ein Codon.', 'Three bases together form one codon.') },
        { name: L('eindeutig', 'unambiguous'), says: L('Jedes Codon steht für höchstens eine Aminosäure.', 'Each codon stands for at most one amino acid.') },
        { name: L('degeneriert (redundant)', 'degenerate (redundant)'), says: L('Viele Aminosäuren haben mehrere Codons.', 'Many amino acids have several codons.') },
        { name: L('kommafrei', 'without commas'), says: L('Die Codons folgen ohne Lücke aufeinander.', 'The codons follow one another without gaps.') },
        { name: L('nahezu universell', 'nearly universal'), says: L('Fast alle Lebewesen benutzen denselben Code.', 'Almost all living things use the same code.') },
      ];
      const p = pick(props);
      return choice('basic', L(`Welche Eigenschaft des genetischen Codes ist gemeint? „${p.says.de}“`, `Which property of the genetic code is meant? “${p.says.en}”`), p.name, shuffle(props.filter((x) => x !== p)).slice(0, 3).map((x) => x.name), L(`${p.name.de}: ${p.says.de}`, `${p.name.en}: ${p.says.en}`));
    }
    default: {
      const mrna = gene(1).slice(0, 6);
      const dna = templateOf(mrna);
      return { level: 'advanced', question: L(`Ein Stück mRNA: 5′-${mrna}-3′. Gib den codogenen DNA-Strang von 3′ nach 5′ ein.`, `A piece of mRNA: 5′-${mrna}-3′. Enter the DNA template strand from 3′ to 5′.`), answer: 0, sequence: dna, keys: ['A', 'C', 'G', 'T'], solution: L(`Komplementär, mit T statt U: 3′-${dna}-5′.`, `Complementary, with T instead of U: 3′-${dna}-5′.`) };
    }
  }
}
