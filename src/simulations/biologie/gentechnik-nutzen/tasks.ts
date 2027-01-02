/** Übungsaufgaben „Gentechnik: Anwendungen“: sechs Arten je Niveau. */
import { L, num, pick, taskMaker, type BiText, type Level, type Rand } from '../../../sim-core/bio';
import { CASES, type Gene, type Promoter } from './model';
import { CARDS } from './names';

export type TaskKind = 'plasmid' | 'raster' | 'basen' | 'reis' | 'karte' | 'schere' | 'pam' | 'schnitt' | 'leitrna' | 'resistenz' | 'vermehrung' | 'begruenden';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['plasmid', 'schere', 'basen', 'reis', 'karte', 'raster'],
  erhoeht: ['leitrna', 'pam', 'resistenz', 'begruenden', 'schnitt', 'vermehrung'],
};
export type TaskFigure = { pic?: string; plasmid?: { p: Promoter; gene: Gene; res: boolean }; seq?: string };
interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  fig?: TaskFigure;
}
const PLASMIDS: readonly Pair[] = [
  { fig: { plasmid: { p: 'bakterium', gene: 'introns', res: true } }, q: L('Das Insulin-Gen wurde mit Introns eingebaut. Warum entsteht kein Insulin?', 'The insulin gene was inserted with its introns. Why does no insulin form?'), right: L('Bakterien können Introns nicht herausschneiden.', 'Bacteria cannot cut out introns.'), wrong: [L('Bakterien haben keine Ribosomen.', 'Bacteria have no ribosomes.'), L('Der Plasmidring ist zu klein.', 'The plasmid ring is too small.'), L('Introns töten die Bakterien.', 'Introns kill the bacteria.')], why: L('Man nimmt deshalb eine Kopie ohne Introns, die von der fertigen mRNA stammt.', 'That is why a copy without introns is used, made from the finished mRNA.') },
  { fig: { plasmid: { p: 'mensch', gene: 'cdna', res: true } }, q: L('Der Promotor stammt vom Menschen. Was passiert im Bakterium?', 'The promoter comes from a human. What happens in the bacterium?'), right: L('Das Gen wird nicht abgelesen.', 'The gene is not read.'), wrong: [L('Es entsteht doppelt so viel Insulin.', 'Twice as much insulin forms.'), L('Das Bakterium wird zur Menschenzelle.', 'The bacterium becomes a human cell.'), L('Das Gen wird zerschnitten.', 'The gene is cut up.')], why: L('Die RNA-Polymerase der Bakterien erkennt nur Promotoren von Bakterien.', 'Bacterial RNA polymerase only recognises bacterial promoters.') },
  { fig: { plasmid: { p: 'bakterium', gene: 'cdna', res: false } }, q: L('Das Resistenzgen fehlt. Was sieht man auf dem Nährboden mit Antibiotikum?', 'The resistance gene is missing. What do you see on the medium with an antibiotic?'), right: L('keine Kolonien', 'no colonies'), wrong: [L('nur Kolonien mit Insulin', 'only colonies with insulin'), L('besonders große Kolonien', 'very large colonies'), L('gelbe Kolonien', 'yellow colonies')], why: L('Ohne Resistenzgen sterben auch die Bakterien, die das Plasmid aufgenommen haben.', 'Without the resistance gene even the bacteria that took up the plasmid die.') },
];
const SCISSORS: readonly Pair[] = [
  { q: L('Welche Aufgabe hat die Leit-RNA?', 'What is the job of the guide RNA?'), right: L('Sie führt Cas9 an die passende Stelle.', 'It leads Cas9 to the matching place.'), wrong: [L('Sie schneidet die DNA.', 'It cuts the DNA.'), L('Sie klebt den Bruch zusammen.', 'It glues the break.'), L('Sie ersetzt das Gen.', 'It replaces the gene.')], why: L('Die Leit-RNA paart mit der Zielstelle. Geschnitten wird vom Protein Cas9.', 'The guide RNA pairs with the target. The protein Cas9 does the cutting.') },
  { q: L('Wer setzt die DNA nach dem Schnitt wieder zusammen?', 'What joins the DNA again after the cut?'), right: L('die Reparatur der Zelle', 'the repair of the cell'), wrong: [L('Cas9', 'Cas9'), L('die Leit-RNA', 'the guide RNA'), L('die Ribosomen', 'the ribosomes')], why: L('Dabei fehlen oft einige Basen. Mit einer Vorlage kann die Zelle eine gewünschte Änderung einbauen.', 'Some bases are often lost. With a template the cell can build in a planned change.') },
  { q: L('Welche Aussage zur Genschere stimmt?', 'Which statement about gene scissors is true?'), right: L('Sie kann auch an einer ähnlichen, falschen Stelle schneiden.', 'They can also cut in a similar, wrong place.'), wrong: [L('Sie schneidet nur Gene, die krank machen.', 'They only cut genes that cause disease.'), L('Sie schreibt von selbst neue Gene.', 'They write new genes on their own.'), L('Sie wirkt nur in Bakterien.', 'They only work in bacteria.')], why: L('Solche Fehlschnitte sind ein Risiko und werden vor einer Behandlung gesucht.', 'Such wrong cuts are a risk and are searched for before a treatment.') },
];
const RICE: readonly Pair[] = [
  { fig: { pic: 'reis-weiss' }, q: L('Im Reiskorn arbeitet nur Enzym 1. Welche Farbe hat das Korn?', 'Only enzyme 1 works in the rice grain. What colour is the grain?'), right: L('weiß, denn Phytoen ist farblos', 'white, because phytoene is colourless'), wrong: [L('rot', 'red'), L('goldgelb', 'golden'), L('grün', 'green')], why: L('Erst Enzym 2 macht aus Phytoen das rote Lycopin, daraus bildet der Reis selbst Beta-Carotin.', 'Only enzyme 2 turns phytoene into red lycopene, from which rice itself makes beta-carotene.') },
  { fig: { pic: 'reis-golden' }, q: L('Warum genügen zwei zusätzliche Gene für Goldenen Reis, obwohl die Kette drei Schritte hat?', 'Why are two extra genes enough for Golden Rice although the chain has three steps?'), right: L('Das dritte Enzym hat der Reis selbst.', 'Rice has the third enzyme itself.'), wrong: [L('Der dritte Schritt geschieht beim Kochen.', 'The third step happens during cooking.'), L('Ein Gen bildet immer zwei Enzyme.', 'One gene always makes two enzymes.'), L('Der dritte Schritt ist nicht nötig.', 'The third step is not needed.')], why: L('Im Korn fehlen nur Enzym 1 und 2. Den Schritt vom Lycopin zum Beta-Carotin schafft der Reis allein.', 'Only enzymes 1 and 2 are missing in the grain. Rice manages the step from lycopene to beta-carotene on its own.') },
  { fig: { pic: 'reis-golden' }, q: L('Wozu dient das Beta-Carotin im Goldenen Reis?', 'What is the beta-carotene in Golden Rice for?'), right: L('Der Körper kann daraus Vitamin A bilden.', 'The body can make vitamin A from it.'), wrong: [L('Es macht die Körner haltbarer.', 'It makes the grains keep longer.'), L('Es vertreibt Schädlinge.', 'It drives pests away.'), L('Es ersetzt das Eiweiß im Reis.', 'It replaces the protein in rice.')], why: L('Beta-Carotin ist eine Vorstufe von Vitamin A. Beim Lagern geht ein Teil verloren.', 'Beta-carotene is a precursor of vitamin A. Part of it is lost during storage.') },
];
const REASONS: readonly Pair[] = [
  { fig: { pic: 'maiszuensler' }, q: L('Warum bremst eine Ausweichfläche die Resistenz gegen Bt-Mais?', 'Why does a refuge area slow down resistance to Bt maize?'), right: L('Resistente Falter paaren sich mit empfindlichen von dort.', 'Resistant moths mate with sensitive ones from there.'), wrong: [L('Die Raupen werden dort satt und fressen keinen Mais mehr.', 'The caterpillars are full there and stop eating maize.'), L('Dort wird mehr gespritzt.', 'More is sprayed there.'), L('Die Raupen lernen, Bt-Mais zu meiden.', 'The caterpillars learn to avoid Bt maize.')], why: L('Die mischerbigen Nachkommen sterben auf Bt-Mais meist. So bleibt das Resistenz-Allel selten.', 'The mixed offspring mostly die on Bt maize. So the resistance allele stays rare.') },
  { fig: { pic: 'insulin' }, q: L('Warum können Bakterien ein menschliches Protein bauen?', 'Why can bacteria build a human protein?'), right: L('Der genetische Code ist fast überall gleich.', 'The genetic code is almost the same everywhere.'), wrong: [L('Bakterien stammen vom Menschen ab.', 'Bacteria descend from humans.'), L('Insulin ist ein Bakterienprotein.', 'Insulin is a bacterial protein.'), L('Bakterien haben dieselben Gene wie Menschen.', 'Bacteria have the same genes as humans.')], why: L('Gleiche Codons stehen für gleiche Aminosäuren. So entsteht aus dem Gen dasselbe Protein.', 'The same codons stand for the same amino acids. So the gene gives the same protein.') },
  { q: L('Bei einer Reparatur gehen 3 Basen verloren, bei einer anderen 1 Base. Warum ist der Verlust von 1 Base oft folgenreicher?', 'One repair loses 3 bases, another loses 1 base. Why does losing 1 base often have greater effects?'), right: L('Das Leseraster verschiebt sich.', 'The reading frame shifts.'), wrong: [L('Die DNA wird kürzer.', 'The DNA gets shorter.'), L('Eine Base wiegt mehr als drei.', 'One base weighs more than three.'), L('Cas9 schneidet dann noch einmal.', 'Cas9 then cuts again.')], why: L('Ab der Lücke ändern sich alle Codons. Bei 3 Basen fehlt nur eine Aminosäure.', 'From the gap on all codons change. With 3 bases only one amino acid is missing.') },
];
/** DNA mit genau einem GG; p: Nummer der Base, an der NGG beginnt */
function oneSite(r: Rand, len: number, p: number): string {
  const s: string[] = [];
  for (let i = 0; i < len; i++) {
    const n = i + 1;
    s.push(n === p + 1 || n === p + 2 ? 'G' : n === p || n === p + 3 || s[i - 1] === 'G' ? pick(r, ['A', 'C', 'T']) : pick(r, ['A', 'C', 'T', 'G']));
  }
  return s.join('');
}

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.fig);
  };
  switch (kind) {
    case 'plasmid':
      return ask(PLASMIDS);
    case 'schere':
      return ask(SCISSORS);
    case 'reis':
      return ask(RICE);
    case 'begruenden':
      return ask(REASONS);
    case 'basen': {
      const [de, en, n] = [
        ['Die A-Kette des Insulins', 'The A chain of insulin', 21],
        ['Die B-Kette des Insulins', 'The B chain of insulin', 30],
        ['Insulin', 'Insulin', 51],
        ['Proinsulin', 'Proinsulin', 86],
      ][round % 4] as [string, string, number];
      return numeric(L(`${de} hat ${n} Aminosäuren. Wie viele Basen der mRNA werden dafür gebraucht (ohne Start und Stopp)?`, `${en} has ${n} amino acids. How many mRNA bases are needed for it (without start and stop)?`), n * 3, 0.1, '', L(`Je Aminosäure drei Basen: ${n} · 3 = ${n * 3}`, `Three bases per amino acid: ${n} × 3 = ${n * 3}`), { n }, { pic: 'insulin' });
    }
    case 'karte': {
      const k = CASES[round % CASES.length]!;
      const list = CARDS[k];
      const it = list[Math.floor(r() * list.length)]!;
      const [fact, view] = [L('ein Beleg, den man prüfen kann', 'evidence that can be checked'), L('eine Wertung, die man begründen muss', 'an opinion that needs reasons')];
      return choice(L(`„${it.text.de}“ Was ist das?`, `“${it.text.en}” What is this?`), it.fact ? fact : view, [it.fact ? view : fact], it.fact ? L('Die Aussage lässt sich mit Messungen oder Studien prüfen. Sie sagt nicht, was man tun soll.', 'The statement can be checked with measurements or studies. It does not say what should be done.') : L('Die Aussage sagt, was jemandem wichtig ist. Messen lässt sich das nicht.', 'The statement says what matters to somebody. This cannot be measured.'), { k });
    }
    case 'raster': {
      const n = pick(r, [1, 2, 3, 4, 5, 6]);
      const ok = n % 3 === 0;
      return choice(L(`Nach dem Schnitt fehlen im Gen ${n} ${n === 1 ? 'Base' : 'Basen'}. Was folgt für das Protein?`, `After the cut ${n} ${n === 1 ? 'base is' : 'bases are'} missing from the gene. What follows for the protein?`), ok ? (n === 3 ? L('Genau eine Aminosäure fehlt.', 'Exactly one amino acid is missing.') : L('Zwei Aminosäuren fehlen.', 'Two amino acids are missing.')) : L('Das Leseraster ist verschoben.', 'The reading frame is shifted.'), [ok ? L('Das Leseraster ist verschoben.', 'The reading frame is shifted.') : L('Genau eine Aminosäure fehlt.', 'Exactly one amino acid is missing.'), L('Das Protein bleibt unverändert.', 'The protein stays unchanged.'), L('Das Protein hat mehr Aminosäuren als vorher.', 'The protein has more amino acids than before.')], ok ? L(`${n} ist durch 3 teilbar, das Raster bleibt erhalten.`, `${n} can be divided by 3, so the frame stays intact.`) : L(`${n} ist nicht durch 3 teilbar. Ab der Lücke ändern sich alle Codons.`, `${n} cannot be divided by 3. From the gap on all codons change.`), { n });
    }
    case 'pam': {
      const p = 3 + Math.floor(r() * 8);
      const s = oneSite(r, 14, p);
      return numeric(L('Cas9 braucht neben der Zielstelle NGG (N ist eine beliebige Base). An welcher Base beginnt NGG hier?', 'Cas9 needs NGG next to its target (N is any base). At which base does NGG start here?'), p, 0.1, '', L(`GG steht an den Stellen ${p + 1} und ${p + 2}. N ist die Base davor: Stelle ${p}.`, `GG is at positions ${p + 1} and ${p + 2}. N is the base before: position ${p}.`), { s }, { seq: s });
    }
    case 'schnitt': {
      const p = 6 + Math.floor(r() * 7);
      const s = oneSite(r, 16, p);
      return numeric(L('Cas9 schneidet 3 Basen vor NGG. Nach welcher Base liegt der Schnitt?', 'Cas9 cuts 3 bases before NGG. After which base is the cut?'), p - 4, 0.1, '', L(`NGG beginnt bei ${p}. Die Basen ${p - 3} bis ${p - 1} liegen davor, der Schnitt also nach Base ${p - 4}.`, `NGG starts at ${p}. Bases ${p - 3} to ${p - 1} come before it, so the cut is after base ${p - 4}.`), { s }, { seq: s });
    }
    case 'leitrna': {
      const s = Array.from({ length: 8 }, (_, i) => (i === 2 ? 'T' : i === 5 ? 'A' : pick(r, ['A', 'C', 'G', 'T'])));
      const pair: Record<string, string> = { A: 'U', T: 'A', C: 'G', G: 'C' };
      const good = s.map((b) => pair[b]).join('');
      const t = s.join('');
      const wrong = [t.replace(/T/g, 'U'), good.replace(/U/g, 'T'), [...good.slice(0, 7), good[7] === 'A' ? 'C' : 'A'].join('')];
      return choice(L(`Ein DNA-Strang trägt an der Zielstelle ${t}. Welcher Teil der Leit-RNA paart damit, Base für Base?`, `At the target one DNA strand reads ${t}. Which part of the guide RNA pairs with it, base by base?`), L(good, good), wrong.map((x) => L(x, x)), L('A paart mit U, T mit A, C mit G und G mit C. RNA enthält U statt T.', 'A pairs with U, T with A, C with G and G with C. RNA contains U instead of T.'), { t }, { seq: t });
    }
    case 'resistenz': {
      const q = pick(r, [0.01, 0.1, 0.2, 0.3, 0.5]);
      const a = q * q * 100;
      return numeric(L(`Das Resistenz-Allel hat die Häufigkeit ${num(q, 'de', 2)}. Wie viel Prozent der Raupen sind bei zufälliger Paarung reinerbig resistent?`, `The resistance allele has a frequency of ${num(q, 'en', 2)}. What percentage of caterpillars carry two resistance alleles with random mating?`), a, 0.001, '%', L(`q² = ${num(q, 'de', 2)}² = ${num(q * q, 'de', 4)}, also ${num(a, 'de', 2)} %`, `q² = ${num(q, 'en', 2)}² = ${num(q * q, 'en', 4)}, so ${num(a, 'en', 2)}%`), { q }, { pic: 'maiszuensler' });
    }
    case 'vermehrung': {
      const m = pick(r, [20, 30]);
      const n = pick(r, [4, 5, 6, 8, 10]);
      const de = (n * m) % 60 === 0 ? `${(n * m) / 60} Stunden` : `${n * m} Minuten`;
      const en = (n * m) % 60 === 0 ? `${(n * m) / 60} hours` : `${n * m} minutes`;
      return numeric(L(`Ein Bakterium mit Plasmid teilt sich alle ${m} Minuten. Wie viele sind es nach ${de}?`, `A bacterium with a plasmid divides every ${m} minutes. How many are there after ${en}?`), 2 ** n, 0.1, '', L(`${n * m} : ${m} = ${n} Teilungen, 2 hoch ${n} = ${2 ** n}`, `${n * m} ÷ ${m} = ${n} divisions, 2 to the power of ${n} = ${2 ** n}`), { m, n }, { pic: 'bioreaktor' });
    }
  }
});
