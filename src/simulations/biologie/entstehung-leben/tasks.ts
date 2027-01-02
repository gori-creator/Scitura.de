/** Übungsaufgaben „Entstehung des Lebens“: sieben Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { AGE, beforeMidnight, daySeconds, share, stickCm, type EventId } from './model';

export type TaskKind = 'versuch' | 'gegenprobe' | 'einordnen' | 'baustein' | 'organell' | 'luft' | 'frueher' | 'ausbeute' | 'uhr' | 'stab' | 'sekunden' | 'huelle' | 'beleg' | 'zuviel';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['versuch', 'gegenprobe', 'einordnen', 'baustein', 'organell', 'luft', 'frueher'],
  erhoeht: ['ausbeute', 'uhr', 'stab', 'sekunden', 'huelle', 'beleg', 'zuviel'],
};
export type TaskFigure = { pic: string };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pic?: string;
}
const EXPERIMENT: readonly Pair[] = [
  { q: L('Was entstand im Versuch von Miller und Urey?', 'What formed in the Miller–Urey experiment?'), right: L('Aminosäuren und andere kleine Moleküle', 'amino acids and other small molecules'), wrong: [L('lebende Bakterien', 'living bacteria'), L('eine erste Zelle', 'a first cell'), L('DNA mit Genen', 'DNA with genes')], why: L('Aminosäuren sind Bausteine. Leben entstand nicht.', 'Amino acids are building blocks. No life arose.'), pic: 'blitz' },
  { q: L('Wofür standen im Versuch die elektrischen Funken?', 'What did the electric sparks stand for in the experiment?'), right: L('für Blitze als Energiequelle', 'for lightning as a source of energy'), wrong: [L('für das Sonnenlicht, das Pflanzen nutzen', 'for the sunlight that plants use'), L('für die Wärme von Lebewesen', 'for the warmth of living things'), L('für Radioaktivität im Kern der Erde', 'for radioactivity in Earth’s core')], why: L('Blitze liefern Energie, mit der Moleküle neu verknüpft werden.', 'Lightning supplies energy that joins molecules in new ways.'), pic: 'blitz' },
];
const CONTROL: readonly Pair[] = [
  { q: L('Wozu dient ein Ansatz ohne Funken?', 'What is a run without sparks for?'), right: L('Er zeigt, dass die Stoffe erst durch die Energiezufuhr entstehen.', 'It shows that the substances form only when energy is supplied.'), wrong: [L('Er macht mehr Aminosäuren.', 'It makes more amino acids.'), L('Er zeigt, dass Wasser unnötig ist.', 'It shows that water is unnecessary.'), L('Er ersetzt das Kühlwasser.', 'It replaces the cooling water.')], why: L('Eine Gegenprobe ändert genau eine Bedingung.', 'A control run changes exactly one condition.') },
  { q: L('Welche Bedingung ändert man bei einer guten Gegenprobe?', 'What do you change in a good control run?'), right: L('genau eine', 'exactly one'), wrong: [L('alle auf einmal', 'all at once'), L('keine', 'none'), L('so viele wie möglich', 'as many as possible')], why: L('Nur so kann man den Unterschied dieser Bedingung zuschreiben.', 'Only then can you attribute the difference to that condition.') },
];
const ORDER: readonly Pair[] = [
  { q: L('Welche Aussage ist durch Versuche gezeigt?', 'Which statement has been shown by experiments?'), right: L('Aus einfachen Gasen können Aminosäuren entstehen.', 'Amino acids can form from simple gases.'), wrong: [L('Das Leben entstand in der Tiefsee.', 'Life arose in the deep sea.'), L('Die erste Zelle entstand in einem Teich.', 'The first cell arose in a pond.'), L('RNA war sicher vor allen Proteinen da.', 'RNA certainly came before all proteins.')], why: L('Die anderen Sätze sind Hypothesen.', 'The other sentences are hypotheses.') },
  { q: L('Welche Aussage ist eine Vermutung und nicht gesichert?', 'Which statement is a hypothesis and not established?'), right: L('Das Leben begann an warmen Quellen im Meer.', 'Life began at warm vents in the sea.'), wrong: [L('Fettsäuren bilden in Wasser Bläschen.', 'Fatty acids form vesicles in water.'), L('Mitochondrien haben eigene DNA.', 'Mitochondria have their own DNA.'), L('In Meteoriten wurden Aminosäuren gefunden.', 'Amino acids have been found in meteorites.')], why: L('Wo das Leben begann, weiß man nicht.', 'Nobody knows where life began.') },
];
const BLOCKS: readonly Pair[] = [
  { q: L('Welche Bausteine bilden Proteine?', 'Which building blocks make up proteins?'), right: L('Aminosäuren', 'amino acids'), wrong: [L('Fettsäuren', 'fatty acids'), L('Glucose', 'glucose'), L('Basen', 'bases')], why: L('Proteine sind Ketten aus Aminosäuren.', 'Proteins are chains of amino acids.') },
  { q: L('Welche Moleküle bilden in Wasser von selbst Bläschen?', 'Which molecules form vesicles by themselves in water?'), right: L('Fettsäuren und Lipide', 'fatty acids and lipids'), wrong: [L('Aminosäuren', 'amino acids'), L('Zucker', 'sugars'), L('Salze', 'salts')], why: L('Ihre Köpfe lieben Wasser, ihre Schwänze meiden es. So entsteht eine Doppelschicht.', 'Their heads love water, their tails avoid it. A double layer forms.') },
];
const ORGANELLES: readonly Pair[] = [
  { q: L('Welche Organellen stammen nach der Endosymbiontentheorie von Bakterien ab?', 'According to the endosymbiotic theory, which organelles descend from bacteria?'), right: L('Mitochondrien und Plastiden', 'mitochondria and plastids'), wrong: [L('Ribosomen und Vakuole', 'ribosomes and vacuole'), L('Zellkern und Golgi-Apparat', 'nucleus and Golgi apparatus'), L('ER und Zellwand', 'ER and cell wall')], why: L('Beide haben eigene DNA, 70S-Ribosomen und zwei Membranen.', 'Both have their own DNA, 70S ribosomes and two membranes.'), pic: 'cyanobakterien' },
  { q: L('Welche Bakterien sind die nächsten Verwandten der Chloroplasten?', 'Which bacteria are the closest relatives of chloroplasts?'), right: L('Cyanobakterien', 'cyanobacteria'), wrong: [L('Alphaproteobakterien', 'alphaproteobacteria'), L('Milchsäurebakterien', 'lactic acid bacteria'), L('Darmbakterien', 'gut bacteria')], why: L('Das zeigt der Vergleich der Basenfolgen.', 'Comparing base sequences shows this.'), pic: 'cyanobakterien' },
];
const AIR: readonly Pair[] = [
  { q: L('Gab es in der frühen Luft der Erde viel Sauerstoff?', 'Was there much oxygen in Earth’s early air?'), right: L('Nein, er reicherte sich erst viel später an.', 'No, it accumulated only much later.'), wrong: [L('Ja, immer so viel wie heute.', 'Yes, always as much as today.'), L('Ja, viel mehr als heute.', 'Yes, much more than today.'), L('Sauerstoff gab es nie in der Luft.', 'There has never been oxygen in the air.')], why: L('Vor etwa 2,4 Milliarden Jahren stieg er stark an.', 'It rose strongly about 2.4 billion years ago.') },
  { q: L('Woher stammt der Sauerstoff, der sich in der Luft anreicherte?', 'Where did the oxygen that built up in the air come from?'), right: L('aus der Fotosynthese von Cyanobakterien', 'from photosynthesis by cyanobacteria'), wrong: [L('aus dem Miller-Urey-Versuch', 'from the Miller–Urey experiment'), L('aus der Atmung der Tiere', 'from the breathing of animals'), L('nur aus Vulkanen', 'only from volcanoes')], why: L('Bei der Fotosynthese wird Wasser gespalten, Sauerstoff wird frei.', 'Photosynthesis splits water and releases oxygen.'), pic: 'cyanobakterien' },
];
const EARLIER: readonly Pair[] = [
  { q: L('Was geschah zuerst?', 'What happened first?'), right: L('Mikroben bildeten Stromatolithen.', 'Microbes built stromatolites.'), wrong: [L('Tiere mit Schalen lebten im Meer.', 'Animals with shells lived in the sea.'), L('Der Sauerstoff stieg stark an.', 'Oxygen rose strongly.'), L('Homo sapiens entstand.', 'Homo sapiens arose.')], why: L('Stromatolithen sind rund 3,5 Milliarden Jahre alt.', 'Stromatolites are about 3.5 billion years old.'), pic: 'stromatolithen' },
  { q: L('Welches Ereignis ist das jüngste?', 'Which event is the most recent?'), right: L('Homo sapiens entsteht.', 'Homo sapiens arises.'), wrong: [L('Tiere mit Schalen breiten sich aus.', 'Animals with shells spread.'), L('Der Sauerstoff steigt an.', 'Oxygen rises.'), L('Vielzeller mit Zellkern leben.', 'Multicellular organisms with nuclei live.')], why: L('Homo sapiens gibt es seit rund 300 000 Jahren.', 'Homo sapiens has existed for about 300,000 years.'), pic: 'gesteinsschichten' },
];
const ENVELOPE: readonly Pair[] = [
  { q: L('Nach dem Schulbuchmodell: Woher stammt die äußere der beiden Membranen eines Mitochondriums?', 'In the textbook model, where does the outer of the two mitochondrial membranes come from?'), right: L('aus der Membran der Wirtszelle beim Aufnehmen', 'from the host cell membrane during uptake'), wrong: [L('aus dem Zellkern', 'from the nucleus'), L('aus der Zellwand einer Pflanze', 'from a plant cell wall'), L('aus einem Ribosom', 'from a ribosome')], why: L('Neuere Befunde sprechen dafür, dass auch sie großteils vom Bakterium stammt. Die Frage ist offen.', 'Newer findings suggest it also largely comes from the bacterium. The question is open.') },
  { q: L('Warum gehen nach vielen Generationen Gene aus dem Organell verloren?', 'Why do genes disappear from the organelle after many generations?'), right: L('Sie werden nicht mehr gebraucht oder liegen nun im Zellkern.', 'They are no longer needed or now sit in the nucleus.'), wrong: [L('Das Organell will unabhängig bleiben.', 'The organelle wants to stay independent.'), L('DNA hält nur ein Jahr.', 'DNA lasts only one year.'), L('Der Sauerstoff zerstört alle Gene.', 'Oxygen destroys all genes.')], why: L('Mitochondrien haben viel weniger Gene als ihre Verwandten unter den Bakterien.', 'Mitochondria have far fewer genes than their bacterial relatives.') },
];
const EVIDENCE: readonly Pair[] = [
  { q: L('Welcher Befund stützt die Endosymbiontentheorie besonders stark?', 'Which finding supports the endosymbiotic theory especially strongly?'), right: L('Die DNA-Folgen der Organellen ähneln denen bestimmter Bakterien.', 'The DNA sequences of organelles resemble those of certain bacteria.'), wrong: [L('Organellen sind in Zellen.', 'Organelles are inside cells.'), L('Organellen sind farbig.', 'Organelles are coloured.'), L('Organellen bestehen aus Molekülen.', 'Organelles consist of molecules.')], why: L('Die anderen Sätze gelten für fast alles in der Zelle.', 'The other sentences apply to almost anything in a cell.') },
  { q: L('Mitochondrien sind keine Bakterien. Welcher Satz begründet das?', 'Mitochondria are not bacteria. Which sentence explains this?'), right: L('Sie können allein nicht mehr leben, viele ihrer Gene liegen im Zellkern.', 'They can no longer live alone; many of their genes are in the nucleus.'), wrong: [L('Sie haben gar keine DNA.', 'They have no DNA at all.'), L('Sie teilen sich nie.', 'They never divide.'), L('Sie haben keine Membran.', 'They have no membrane.')], why: L('Sie stammen von Bakterien ab, sind aber Teil der Zelle geworden.', 'They descend from bacteria but have become part of the cell.') },
];
const OVERCLAIM: readonly Pair[] = [
  { q: L('Welcher Satz geht über das hinaus, was der Versuch zeigt?', 'Which sentence goes beyond what the experiment shows?'), right: L('Damit ist geklärt, wie das Leben entstand.', 'This settles how life arose.'), wrong: [L('Aus einfachen Gasen entstanden Aminosäuren.', 'Amino acids formed from simple gases.'), L('Dafür wurde Energie zugeführt.', 'Energy was supplied for this.'), L('Die Gasmischung war eine Annahme.', 'The gas mixture was an assumption.')], why: L('Zwischen Bausteinen und Zellen liegen viele offene Schritte.', 'Many open steps lie between building blocks and cells.') },
  { q: L('Warum ist das Ergebnis von 1953 kein Beweis für die Verhältnisse auf der frühen Erde?', 'Why is the 1953 result no proof of the conditions on the early Earth?'), right: L('Ob die Uratmosphäre so zusammengesetzt war, ist umstritten.', 'Whether the early atmosphere had this composition is disputed.'), wrong: [L('Miller hatte kein Wasser benutzt.', 'Miller used no water.'), L('Aminosäuren kommen in der Natur nicht vor.', 'Amino acids do not occur in nature.'), L('Der Versuch dauerte Millionen Jahre.', 'The experiment lasted millions of years.')], why: L('Man kann nur prüfen, was unter angenommenen Bedingungen möglich ist.', 'One can only test what is possible under assumed conditions.') },
];

const BANK = { versuch: EXPERIMENT, gegenprobe: CONTROL, einordnen: ORDER, baustein: BLOCKS, organell: ORGANELLES, luft: AIR, frueher: EARLIER, huelle: ENVELOPE, beleg: EVIDENCE, zuviel: OVERCLAIM } as const;

const AGES: readonly { id: EventId; de: string; en: string; text: BiText }[] = [
  { id: 'strom', de: 'die ältesten Stromatolithen', en: 'the oldest stromatolites', text: L('vor 3,5 Milliarden Jahren', '3.5 billion years ago') },
  { id: 'o2', de: 'der starke Anstieg des Sauerstoffs', en: 'the strong rise of oxygen', text: L('vor 2,4 Milliarden Jahren', '2.4 billion years ago') },
  { id: 'tier', de: 'die Ausbreitung von Tieren mit Schalen', en: 'the spread of animals with shells', text: L('vor 540 Millionen Jahren', '540 million years ago') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, t) => {
  if (kind === 'ausbeute') {
    const d = pick(t.r, [1, 2, 3, 4, 6, 7]);
    const a = Math.round(share(d) * 1000) / 10;
    return t.numeric(
      L(`Im Modell gilt: Anteil am Endwert = 1 − e^(−t/τ) mit τ = 3 Tage. Wie viel Prozent sind nach ${d} ${d === 1 ? 'Tag' : 'Tagen'} erreicht?`, `In the model: share of the final value = 1 − e^(−t/τ) with τ = 3 days. What percentage is reached after ${d} ${d === 1 ? 'day' : 'days'}?`),
      a,
      1,
      '%',
      L(`1 − e^(−${d}/3) = ${num(a, 'de')} %.`, `1 − e^(−${d}/3) = ${num(a, 'en')} %.`),
      { d },
    );
  }
  if (kind === 'uhr') {
    const e = AGES[t.round % AGES.length]!;
    const h = daySeconds(AGE[e.id]) / 3600;
    return t.numeric(
      L(`Die Erde ist 4,5 Milliarden Jahre alt. Die Erdgeschichte wird auf 24 Stunden gestaucht. Nach wie vielen Stunden kommt ${e.de} (${e.text.de})? Gib eine Dezimalzahl an.`, `Earth is 4.5 billion years old. Its history is squeezed into 24 hours. After how many hours comes ${e.en} (${e.text.en})? Give a decimal number.`),
      h,
      0.15,
      'h',
      L(`24 h · (4,5 − ${num(AGE[e.id] / 1e9, 'de', 2)}) : 4,5 = ${num(h, 'de', 2)} h.`, `24 h · (4.5 − ${num(AGE[e.id] / 1e9, 'en', 2)}) : 4.5 = ${num(h, 'en', 2)} h.`),
      { a: AGE[e.id] },
    );
  }
  if (kind === 'stab') {
    const e = AGES[(t.round + 1) % AGES.length]!;
    const cm = stickCm(AGE[e.id]);
    return t.numeric(
      L(`Ein Meterstab steht für die Erdgeschichte: 0 cm ist die Entstehung der Erde (vor 4,5 Milliarden Jahren), 100 cm ist heute. Bei wie viel Zentimetern liegt ${e.de} (${e.text.de})?`, `A metre stick stands for Earth’s history: 0 cm is the formation of Earth (4.5 billion years ago), 100 cm is today. At how many centimetres is ${e.en} (${e.text.en})?`),
      cm,
      0.6,
      'cm',
      L(`100 cm · (4,5 − ${num(AGE[e.id] / 1e9, 'de', 2)}) : 4,5 = ${num(cm, 'de')} cm.`, `100 cm · (4.5 − ${num(AGE[e.id] / 1e9, 'en', 2)}) : 4.5 = ${num(cm, 'en')} cm.`),
      { a: AGE[e.id] },
    );
  }
  if (kind === 'sekunden') {
    const years = pick(t.r, [300000, 450000, 600000, 900000, 1200000]);
    const s = beforeMidnight(years);
    const th = (lang: 'de' | 'en') => String(years).replace(/\B(?=(\d{3})+$)/g, lang === 'de' ? ' ' : ',');
    return t.numeric(
      L(`Die Erdgeschichte (4,5 Milliarden Jahre) wird auf 24 Stunden gestaucht. Wie viele Sekunden vor Mitternacht liegt ein Ereignis, das ${th('de')} Jahre zurückliegt?`, `Earth’s history (4.5 billion years) is squeezed into 24 hours. How many seconds before midnight is an event that happened ${th('en')} years ago?`),
      s,
      0.4,
      's',
      L(`86 400 s · ${th('de')} : 4 500 000 000 = ${num(s, 'de')} s.`, `86,400 s · ${th('en')} : 4,500,000,000 = ${num(s, 'en')} s.`),
      { a: years },
    );
  }
  const list: readonly Pair[] = BANK[kind];
  const p = list[t.round % list.length]!;
  return t.choice(p.q, p.right, mix(t.r, p.wrong), p.why, {}, p.pic ? { pic: p.pic } : undefined);
});
