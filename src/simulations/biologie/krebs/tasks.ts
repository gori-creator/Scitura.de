/** Übungsaufgaben „Zellteilung und Krebs“: sieben Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { share } from './model';
import { STAGES, THERAPY } from './names';

export type TaskKind = 'kontrolle' | 'pedal' | 'allel' | 'gewebe' | 'therapie' | 'aussage' | 'teilungen' | 'p53' | 'modell' | 'gendeutung' | 'tumorart' | 'nebenwirkung' | 'verdopplung' | 'reihenfolge';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['kontrolle', 'pedal', 'allel', 'gewebe', 'therapie', 'aussage', 'teilungen'],
  erhoeht: ['p53', 'modell', 'gendeutung', 'tumorart', 'nebenwirkung', 'verdopplung', 'reihenfolge'],
};
/** Gewebebild mit `n` Veränderungen */
export type TaskFigure = { n: number };
interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
}

const CHECK: readonly Pair[] = [
  { q: L('Wo im Zellzyklus wird geprüft, ob die DNA unbeschädigt ist, bevor sie verdoppelt wird?', 'Where in the cell cycle is the DNA checked for damage before it is copied?'), right: L('am Ende der G1-Phase', 'at the end of G1 phase'), wrong: [L('mitten in der S-Phase', 'in the middle of S phase'), L('nach der Teilung des Zellplasmas', 'after the cytoplasm has divided'), L('nur beim Zelltod', 'only during cell death')], why: L('Der Kontrollpunkt am Übergang von G1 zu S hält die Zelle an, wenn die DNA beschädigt ist.', 'The checkpoint between G1 and S stops the cell if the DNA is damaged.') },
  { q: L('Eine Zelle hat einen DNA-Schaden. Was kann an einem Kontrollpunkt geschehen?', 'A cell has DNA damage. What can happen at a checkpoint?'), right: L('Sie hält an, repariert den Schaden oder stirbt ab.', 'It stops, repairs the damage or dies.'), wrong: [L('Sie teilt sich sofort doppelt so schnell.', 'It divides twice as fast at once.'), L('Sie gibt den Zellkern ab.', 'It gives up its nucleus.'), L('Sie wird zu einer Pflanzenzelle.', 'It turns into a plant cell.')], why: L('Anhalten schafft Zeit zum Reparieren. Gelingt das nicht, baut sich die Zelle geordnet ab.', 'Stopping gives time to repair. If that fails, the cell takes itself apart in an orderly way.') },
  { q: L('Was wird kurz vor dem Trennen der Chromatiden in der Mitose geprüft?', 'What is checked in mitosis just before the chromatids separate?'), right: L('ob alle Chromosomen an der Spindel hängen', 'whether all chromosomes are attached to the spindle'), wrong: [L('ob die Zellwand schon doppelt ist', 'whether the cell wall is already double'), L('ob p53 verschwunden ist', 'whether p53 has disappeared'), L('ob Zellen in der Nähe sich teilen', 'whether nearby cells are dividing')], why: L('So bekommt jede Tochterzelle die richtige Zahl an Chromosomen.', 'That way each daughter cell gets the right number of chromosomes.') },
];
const PEDAL: readonly Pair[] = [
  { q: L('Welches Bild passt zu einem Proto-Onkogen?', 'Which picture fits a proto-oncogene?'), right: L('ein Gaspedal für die Zellteilung', 'an accelerator for cell division'), wrong: [L('eine Bremse für die Zellteilung', 'a brake for cell division'), L('ein Bauplan für die Zellwand', 'a plan for the cell wall'), L('ein Speicher für Fett', 'a store for fat')], why: L('Proto-Onkogene wie Ras oder Myc fördern die Teilung, wenn ein Signal kommt. Verändert zu Onkogenen melden sie dauerhaft „teilen“.', 'Proto-oncogenes such as Ras or Myc promote division when a signal arrives. Altered into oncogenes, they keep signalling “divide”.') },
  { q: L('Welche Aufgabe hat ein Tumorsuppressorgen?', 'What is the job of a tumour suppressor gene?'), right: L('Es bremst die Teilung oder löst bei Schäden den Zelltod aus.', 'It slows division or triggers cell death when there is damage.'), wrong: [L('Es beschleunigt die Teilung ohne Signal.', 'It speeds up division without a signal.'), L('Es stellt Blutgefäße her.', 'It builds blood vessels.'), L('Es verdoppelt die Chromosomen.', 'It copies the chromosomes.')], why: L('Beispiel ist das Gen für das Eiweiß p53.', 'An example is the gene for the protein p53.') },
];
const ALLELE: readonly Pair[] = [
  { q: L('Wie viele Allele eines Proto-Onkogens müssen meist verändert sein, damit die Zelle ein dauerndes Wachstumssignal bekommt?', 'How many alleles of a proto-oncogene usually have to be altered for the cell to get a permanent growth signal?'), right: L('eines genügt', 'one is enough'), wrong: [L('beide', 'both'), L('keines', 'none'), L('alle 46', 'all 46')], why: L('Ein verändertes Allel liefert schon das aktive Eiweiß.', 'One altered allele already makes the active protein.') },
  { q: L('Ein Tumorsuppressorgen ist auf einem Allel ausgefallen, das andere ist intakt. Was gilt meist?', 'A tumour suppressor gene has failed on one allele, the other is intact. What is usually true?'), right: L('Die Bremse wirkt noch.', 'The brake still works.'), wrong: [L('Die Zelle ist sofort eine Krebszelle.', 'The cell is a cancer cell at once.'), L('Die Bremse fehlt ganz.', 'The brake is completely gone.'), L('Das Onkogen verschwindet.', 'The oncogene disappears.')], why: L('Meist reicht ein intaktes Allel. Bei p53 gibt es Ausnahmen.', 'One intact allele is usually enough. p53 has exceptions.') },
];
const THERAPIES: readonly Pair[] = [
  { q: L('Welche Behandlung hemmt mit Medikamenten die Zellteilung im ganzen Körper?', 'Which treatment uses drugs to block cell division throughout the body?'), right: THERAPY.chemo.name, wrong: [THERAPY.op.name, THERAPY.strahlen.name, L('Pflaster', 'sticking plaster')], why: THERAPY.chemo.how },
  { q: L('Welche Behandlung wirkt gezielt mit Strahlung auf einen Körperbereich?', 'Which treatment aims radiation at one area of the body?'), right: THERAPY.strahlen.name, wrong: [THERAPY.chemo.name, THERAPY.immun.name, THERAPY.ziel.name], why: THERAPY.strahlen.how },
  { q: L('Welche Behandlung löst eine Bremse an T-Zellen?', 'Which treatment releases a brake on T cells?'), right: THERAPY.immun.name, wrong: [THERAPY.op.name, THERAPY.chemo.name, THERAPY.strahlen.name], why: THERAPY.immun.how },
  { q: L('Welche Behandlung entfernt den Tumor direkt aus dem Gewebe?', 'Which treatment removes the tumour directly from the tissue?'), right: THERAPY.op.name, wrong: [THERAPY.ziel.name, THERAPY.immun.name, THERAPY.chemo.name], why: THERAPY.op.how },
];
const TRUE: readonly BiText[] = [
  L('Krebs ist nicht ansteckend.', 'Cancer is not contagious.'),
  L('Fehler in der DNA können auch ohne äußere Ursache entstehen.', 'Errors in DNA can arise even without an outside cause.'),
  L('Mit dem Alter sammeln sich Veränderungen an.', 'Changes pile up with age.'),
];
const FALSE: readonly BiText[] = [
  L('Krebs wird durch Händeschütteln übertragen.', 'Cancer is passed on by shaking hands.'),
  L('Eine einzige Mutation führt immer sofort zu Krebs.', 'A single mutation always leads to cancer at once.'),
  L('Wer Krebs bekommt, ist immer selbst schuld.', 'Whoever gets cancer is always to blame.'),
  L('Krebszellen teilen sich in jedem Fall schneller als alle anderen Zellen.', 'Cancer cells always divide faster than all other cells.'),
  L('Jede Wucherung ist bösartig.', 'Every growth is malignant.'),
];
const P53: readonly Pair[] = [
  { q: L('DNA ist beschädigt und p53 ist intakt. Welche Reihenfolge beschreibt den Stopp?', 'DNA is damaged and p53 is intact. Which order describes the stop?'), right: L('p53 sammelt sich an, p21 entsteht, der Übergang in die S-Phase stoppt.', 'p53 builds up, p21 is made, the step into S phase stops.'), wrong: [L('p21 baut die DNA ab, dann entsteht p53.', 'p21 breaks down the DNA, then p53 is made.'), L('Die S-Phase beginnt, dann erst wird p53 gebildet.', 'S phase starts, only then is p53 made.'), L('p53 trennt die Chromatiden.', 'p53 separates the chromatids.')], why: L('p53 schaltet unter anderem das Gen für p21 an. p21 hält die Teilung auf.', 'Among other things, p53 switches on the gene for p21. p21 holds division back.') },
  { q: L('Warum ist ein Ausfall von p53 folgenreich?', 'Why is a loss of p53 serious?'), right: L('Geschädigte Zellen halten seltener an und sterben seltener ab.', 'Damaged cells stop less often and die less often.'), wrong: [L('Die Zelle verliert alle Chromosomen.', 'The cell loses all its chromosomes.'), L('Die Zellmembran wird undurchlässig.', 'The cell membrane becomes impermeable.'), L('Die Zelle kann sich nicht mehr teilen.', 'The cell can no longer divide.')], why: L('p53 ist in etwa der Hälfte der Tumoren verändert.', 'p53 is altered in about half of all tumours.') },
];
const DECODE: readonly Pair[] = [
  { q: L('Ein Gen meldet nach einer Veränderung auf nur einem Allel ständig „teilen“, auch ohne Signal. Was liegt vor?', 'After a change on just one allele a gene keeps signalling “divide” even without a signal. What is it?'), right: L('ein Onkogen', 'an oncogene'), wrong: [L('ein Tumorsuppressorgen', 'a tumour suppressor gene'), L('ein Gen für Hämoglobin', 'a haemoglobin gene'), L('ein Gen ohne Funktion', 'a gene without function')], why: L('Aus dem Proto-Onkogen ist ein Onkogen geworden. Ein Allel genügt.', 'The proto-oncogene has become an oncogene. One allele is enough.') },
  { q: L('Erst wenn beide Allele eines Gens ausfallen, teilt sich die Zelle ungebremst. Was für ein Gen ist es?', 'Only when both alleles of a gene fail does the cell divide without a brake. What kind of gene is it?'), right: L('ein Tumorsuppressorgen', 'a tumour suppressor gene'), wrong: [L('ein Proto-Onkogen', 'a proto-oncogene'), L('ein Gen für eine Augenfarbe', 'a gene for eye colour'), L('ein Gen der Mitochondrien', 'a mitochondrial gene')], why: L('Das ist das typische Muster einer „Bremse“.', 'That is the typical pattern of a “brake”.') },
];
const KIND_OF: readonly Pair[] = [
  { q: L('Was unterscheidet einen bösartigen von einem gutartigen Tumor?', 'What distinguishes a malignant from a benign tumour?'), right: L('Er wächst in Nachbargewebe ein und kann Metastasen bilden.', 'It grows into neighbouring tissue and can form metastases.'), wrong: [L('Er ist immer größer.', 'It is always bigger.'), L('Er ist ansteckend.', 'It is contagious.'), L('Er enthält keine Zellen.', 'It contains no cells.')], why: L('Die Größe allein sagt wenig. Entscheidend ist, ob Gewebegrenzen überschritten werden.', 'Size alone says little. What matters is whether tissue borders are crossed.') },
  { q: L('Wie gelangen Tumorzellen an weit entfernte Stellen des Körpers?', 'How do tumour cells reach distant parts of the body?'), right: L('über Blut oder Lymphe', 'through blood or lymph'), wrong: [L('über die Nervenfasern des Rückenmarks allein', 'only through nerve fibres of the spinal cord'), L('über die Atemluft anderer Menschen', 'through other people’s breath'), L('durch die Haare', 'through the hair')], why: L('Dort können sie Tochtergeschwülste (Metastasen) bilden.', 'There they can form secondary tumours (metastases).') },
];
const SIDE: readonly Pair[] = [
  { q: L('Warum können bei einer Chemotherapie die Haare ausfallen?', 'Why can hair fall out during chemotherapy?'), right: L('Die Zellen der Haarwurzel teilen sich häufig und werden mit getroffen.', 'Cells of the hair root divide often and are hit too.'), wrong: [L('Die Haare selbst sind Tumorgewebe.', 'The hair itself is tumour tissue.'), L('Das Medikament ist eine Säure.', 'The drug is an acid.'), L('Haarzellen sind die größten Zellen.', 'Hair cells are the largest cells.')], why: L('Wirkstoffe, die die Teilung hemmen, unterscheiden nicht zwischen Tumor und anderen teilungsaktiven Zellen. Die Haare wachsen meist nach.', 'Drugs that block division do not tell tumour cells from other dividing cells. Hair usually grows back.') },
  { q: L('Warum können nach einer Chemotherapie weniger Blutzellen im Blut sein?', 'Why can there be fewer blood cells after chemotherapy?'), right: L('Das Knochenmark teilt ständig Zellen und wird mit getroffen.', 'Bone marrow keeps dividing cells and is hit too.'), wrong: [L('Das Blut wird bei der Behandlung abgelassen.', 'Blood is drained during treatment.'), L('Rote Blutzellen teilen sich im Blut.', 'Red blood cells divide in the blood.'), L('Die Milz stellt die Arbeit ein.', 'The spleen stops working.')], why: L('Blutzellen werden im Knochenmark gebildet. Dort hemmt der Wirkstoff die Teilung.', 'Blood cells are made in the bone marrow. There the drug blocks division.') },
];
const ORDER: readonly Pair[] = [
  { q: L('Was folgt in der gezeichneten Modellfolge auf den Durchbruch durch die Basalmembran?', 'What follows the breakthrough of the basement membrane in the model sequence?'), right: STAGES[4]!.title, wrong: [STAGES[0]!.title, STAGES[1]!.title, STAGES[2]!.title], why: STAGES[4]!.text },
  { q: L('Welche Stufe kommt in der Modellfolge vor dem Durchbruch?', 'Which stage comes before the breakthrough in the model sequence?'), right: STAGES[2]!.title, wrong: [STAGES[4]!.title, STAGES[5]!.title, STAGES[0]!.title], why: STAGES[2]!.text },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why);
  };
  switch (kind) {
    case 'kontrolle':
      return ask(CHECK);
    case 'pedal':
      return ask(PEDAL);
    case 'allel':
      return ask(ALLELE);
    case 'therapie':
      return ask(THERAPIES);
    case 'p53':
      return ask(P53);
    case 'gendeutung':
      return ask(DECODE);
    case 'tumorart':
      return ask(KIND_OF);
    case 'nebenwirkung':
      return ask(SIDE);
    case 'reihenfolge':
      return ask(ORDER);
    case 'gewebe': {
      const n = pick(r, [0, 2, 3, 5]);
      const others = [0, 2, 3, 5].filter((x) => x !== n).map((x) => STAGES[x]!.title);
      return choice(L('Was zeigt das Gewebebild?', 'What does the tissue picture show?'), STAGES[n]!.title, others, STAGES[n]!.text, { n }, { n });
    }
    case 'aussage':
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), TRUE[round % TRUE.length]!, mix(r, FALSE).slice(0, 3), L('Krebs ist keine ansteckende Krankheit und keine Frage von Schuld.', 'Cancer is not a contagious disease and not a question of blame.'));
    case 'teilungen': {
      const n = pick(r, [3, 4, 5, 6, 7, 8]);
      const b = 2 ** n;
      return numeric(L(`Eine Zelle teilt sich ${n}-mal, und auch alle Tochterzellen teilen sich jedes Mal. Keine stirbt. Wie viele Zellen sind es am Ende?`, `A cell divides ${n} times, and every daughter cell divides each time too. None dies. How many cells are there at the end?`), b, 0, '', L(`2 hoch ${n} = ${b}. In gesundem Gewebe sterben auch Zellen ab, so bleibt die Zahl etwa gleich.`, `2 to the power ${n} = ${b}. In healthy tissue cells also die, so the number stays about the same.`), { n });
    }
    case 'modell': {
      const k = pick(r, [1, 2, 3]);
      const a = pick(r, [20, 40, 50, 60, 80]);
      const x = share(k, a, 1) * 100;
      return numeric(
        L(`Modell: Anteil = (1 − e^(−0,01 · a))^k. Wie groß ist der Anteil in Prozent mit a = ${a} Jahren und k = ${k}? Runde auf eine Nachkommastelle.`, `Model: share = (1 − e^(−0.01 · a))^k. What is the share in per cent for a = ${a} years and k = ${k}? Round to one decimal place.`),
        x,
        0.1,
        '%',
        L(`(1 − e^(−${num(0.01 * a, 'de', 2)}))^${k} = ${num(x, 'de', 1)} %. Das ist ein Modellwert, keine Vorhersage für Einzelne.`, `(1 − e^(−${num(0.01 * a, 'en', 2)}))^${k} = ${num(x, 'en', 1)} %. This is a model value, not a prediction for any person.`),
        { k, a },
      );
    }
    case 'verdopplung': {
      const N = pick(r, [100, 1000, 5000, 10000, 100000]);
      const n = Math.ceil(Math.log2(N));
      return numeric(L(`Aus einer Zelle entstehen durch Teilungen 2^n Zellen, wenn keine stirbt. Nach wie vielen Teilungen sind es zum ersten Mal mindestens ${N}?`, `One cell gives 2^n cells after n divisions if none dies. After how many divisions are there at least ${N} for the first time?`), n, 0, '', L(`2^${n - 1} = ${2 ** (n - 1)} reicht nicht, 2^${n} = ${2 ** n} reicht.`, `2^${n - 1} = ${2 ** (n - 1)} is not enough, 2^${n} = ${2 ** n} is.`), { N });
    }
  }
});
