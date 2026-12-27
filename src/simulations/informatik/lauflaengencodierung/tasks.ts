/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { byColumns, decode, depth, encode, longest, packedBits, packText, percent, plainBits, type Run } from './rle';

export const TASK_COUNT = 12;
export const BASIC = 6;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Angaben in fester Schriftbreite. */
  figure: readonly (string | Txt)[] | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}
type Rand = () => number;
type Draft = Pick<Task, 'question' | 'answer' | 'solution'> & Partial<Task>;
type Maker = (rand: Rand, round: number) => Draft;
const int = (rand: Rand, a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
function shuffle<T>(items: readonly T[], rand: Rand): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
const pick = <T>(items: readonly T[], rand: Rand): T => items[Math.floor(rand() * items.length)]!;
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}
interface Fact {
  q: Txt;
  o: readonly Txt[];
  s: Txt;
}
const fact =
  (list: readonly Fact[]): Maker =>
  (rand, round) => {
    const f = list[round % list.length]!;
    return { question: f.q, ...choice(f.o, rand), solution: f.s };
  };

const both = (s: string): Txt => txt(s, s);
/** Zeile aus Weiß (0) und Schwarz (1) als Buchstaben: W und S, englisch W und B. */
const rowText = (data: readonly number[], gap = ''): Txt => txt(data.map((x) => 'WS'[x]).join(gap), data.map((x) => 'WB'[x]).join(gap));
/** Teilt `sum` in `parts` Summanden ab 1. */
function split(sum: number, parts: number, rand: Rand): number[] {
  const cuts = shuffle(
    Array.from({ length: sum - 1 }, (_, i) => i + 1),
    rand,
  )
    .slice(0, parts - 1)
    .sort((a, b) => a - b);
  return [...cuts, sum].map((c, i) => c - (i ? cuts[i - 1]! : 0));
}
const manyRuns = (n: number): Txt => txt(n === 1 ? '1 Lauf' : `${n} Läufe`, n === 1 ? '1 run' : `${n} runs`);

/* ---------------- Grundniveau ---------------- */
/** Text packen; der erste Buchstabe kommt noch einmal vor. */
function kindPack(rand: Rand): Draft {
  const [a, b] = shuffle([...'ABCDEFGHKLM'], rand);
  const [x, y, z] = [int(rand, 2, 5), int(rand, 2, 6), int(rand, 1, 4)];
  const word = a!.repeat(x) + b!.repeat(y) + a!.repeat(z);
  const good = packText(word, false);
  return {
    question: txt('Packe den Text mit Lauflängen (Anzahl vor dem Buchstaben).', 'Pack the text with run-length encoding (number in front of the letter).'),
    figure: [word],
    ...choice([good, `${x + z}${a}${y}${b}`, `${x + 1}${a}${y}${b}${z}${a}`, `${a}${b}${a}`].map(both), rand),
    solution: txt(`${good}: Es sind drei Läufe. Der zweite Lauf mit ${a} zählt neu, weil ${b} dazwischen steht.`, `${good}: there are three runs. The second run of ${a} is counted anew because ${b} is in between.`),
  };
}
/** Läufe in einer Pixelzeile zählen. */
function kindCount(rand: Rand): Draft {
  const runs = int(rand, 4, 9);
  const start = int(rand, 0, 1);
  const data = decode(split(16, runs, rand).map((n, i) => ({ n, v: (start + i) % 2 })));
  return {
    question: txt('Eine Bildzeile: W steht für weiß, S für schwarz. Wie viele Läufe hat sie?', 'A row of a picture: W stands for white, B for black. How many runs does it have?'),
    figure: [rowText(data)],
    answer: runs,
    solution: txt(`Die Farbe wechselt ${runs - 1}-mal. Mit dem ersten Lauf sind das ${runs} Läufe.`, `The colour changes ${runs - 1} times. With the first run that makes ${runs} runs.`),
  };
}
const kindFacts = fact([
  {
    q: txt('Was ist ein Lauf?', 'What is a run?'),
    o: [
      txt('Gleiche Werte direkt hintereinander.', 'Equal values directly one after another.'),
      txt('Alle schwarzen Pixel eines Bildes zusammen.', 'All black pixels of a picture together.'),
      txt('Immer genau eine Zeile.', 'Always exactly one row.'),
      txt('Die Zeit, die das Packen dauert.', 'The time that packing takes.'),
    ],
    s: txt('Sobald ein anderer Wert kommt, beginnt ein neuer Lauf. Darum zählt nur, was direkt nebeneinander steht.', 'As soon as another value comes, a new run starts. So only direct neighbours count.'),
  },
  {
    q: txt('Du packst ein Bild mit Lauflängen und entpackst es wieder. Was siehst du?', 'You pack a picture with run-length encoding and unpack it again. What do you see?'),
    o: [
      txt('Genau dasselbe Bild.', 'Exactly the same picture.'),
      txt('Ein etwas unschärferes Bild.', 'A slightly blurrier picture.'),
      txt('Ein kleineres Bild mit weniger Pixeln.', 'A smaller picture with fewer pixels.'),
      txt('Ein Bild mit weniger Farben.', 'A picture with fewer colours.'),
    ],
    s: txt('Lauflängen sind verlustfrei: Anzahl und Farbe verraten jedes einzelne Pixel.', 'Run-length encoding is lossless: number and colour tell you every single pixel.'),
  },
  {
    q: txt('Welches Bild lässt sich zeilenweise am schlechtesten packen?', 'Which picture packs worst when read row by row?'),
    o: [
      txt('Ein Schachbrett aus einzelnen Pixeln.', 'A chess board of single pixels.'),
      txt('Ein leeres Blatt.', 'A blank sheet.'),
      txt('Breite waagerechte Streifen.', 'Wide horizontal stripes.'),
      txt('Ein großes gefülltes Rechteck.', 'A large filled rectangle.'),
    ],
    s: txt('Beim Schachbrett ist jeder Nachbar anders. Jeder Lauf hat nur ein Pixel und braucht trotzdem eine Anzahl.', 'On a chess board every neighbour is different. Every run has just one pixel and still needs a number.'),
  },
  {
    q: txt('Was heißt verlustbehaftet?', 'What does lossy mean?'),
    o: [
      txt('Ein Teil der Angaben geht für immer verloren.', 'Some of the information is lost for good.'),
      txt('Die Datei wird beim Kopieren beschädigt.', 'The file gets damaged when copied.'),
      txt('Die Datei wird größer.', 'The file gets bigger.'),
      txt('Das Packen kostet Geld.', 'Packing costs money.'),
    ],
    s: txt('Zum Beispiel werden ähnliche Farben zu einer zusammengefasst. Das spart Platz, lässt sich aber nicht rückgängig machen.', 'For example, similar colours are merged into one. That saves space but cannot be undone.'),
  },
  {
    q: txt('In einer Strickanleitung steht: „8 lila, 4 orange, 8 lila“. Warum ist das wie Lauflängen?', 'A knitting pattern says: “8 purple, 4 orange, 8 purple”. Why is that like run-length encoding?'),
    o: [
      txt('Es nennt Anzahl und Farbe statt jeder Masche.', 'It gives number and colour instead of every stitch.'),
      txt('Es nennt nur die Farben.', 'It gives only the colours.'),
      txt('Es lässt Maschen weg.', 'It leaves out stitches.'),
      txt('Es ist geheim verschlüsselt.', 'It is secretly encrypted.'),
    ],
    s: txt('Drei Läufe beschreiben 20 Maschen. Wer strickt, entpackt sie wieder.', 'Three runs describe 20 stitches. Whoever knits unpacks them again.'),
  },
  {
    q: txt('KAFFEE wird gepackt zu 1K1A2F2E. Was stimmt?', 'SUMMER packs to 1S1U2M1E1R. What is true?'),
    o: [
      txt('Der gepackte Text ist länger.', 'The packed text is longer.'),
      txt('Der gepackte Text ist kürzer.', 'The packed text is shorter.'),
      txt('Beide sind gleich lang.', 'Both have the same length.'),
      txt('Ein Buchstabe ging verloren.', 'One letter was lost.'),
    ],
    s: txt('Aus 6 Zeichen werden 8. Normale Wörter haben kaum gleiche Nachbarn, da lohnt sich das nicht.', '6 characters become 10. Normal words have hardly any equal neighbours, so it does not pay off.'),
  },
  {
    q: txt('Warum packt man Dateien überhaupt?', 'Why pack files at all?'),
    o: [
      txt('Sie brauchen weniger Platz und sind schneller verschickt.', 'They need less space and are sent faster.'),
      txt('Sie werden dadurch geheim.', 'That makes them secret.'),
      txt('Die Bilder werden dadurch schöner.', 'That makes the pictures nicer.'),
      txt('Sonst könnte man sie nicht öffnen.', 'Otherwise they could not be opened.'),
    ],
    s: txt('Ob es gelingt, hängt vom Inhalt ab: Es braucht Wiederholungen, die man kürzer aufschreiben kann.', 'Whether it works depends on the content: it needs repetitions that can be written down more briefly.'),
  },
]);
/** Gepackten Text entpacken: Wie lang wird er? */
function kindUnpack(rand: Rand, round: number): Draft {
  const letters = shuffle([...'KLMRTWXZ'], rand);
  const counts = [int(rand, 2, 9), round % 2 ? int(rand, 10, 14) : int(rand, 2, 9), int(rand, 1, 6)];
  const sum = counts.reduce((s, n) => s + n, 0);
  return {
    question: txt('Entpacke den Text. Wie viele Buchstaben hat er dann?', 'Unpack the text. How many letters does it have then?'),
    figure: [counts.map((n, i) => `${n}${letters[i]}`).join('')],
    answer: sum,
    solution: txt(`${counts.join(' + ')} = ${sum} Buchstaben.`, `${counts.join(' + ')} = ${sum} letters.`),
  };
}
/** Wie viel Prozent bleiben übrig? */
function kindPercent(rand: Rand): Draft {
  const p = pick([10, 20, 25, 30, 40, 50, 60, 75, 80, 125, 150], rand);
  const plain = pick([100, 200, 400, 800], rand);
  const packed = (plain * p) / 100;
  return {
    question: txt(
      `Ein Bild braucht ungepackt ${plain} Bits und gepackt ${packed} Bits. Wie viel Prozent der alten Größe hat es nach dem Packen?`,
      `A picture needs ${plain} bits unpacked and ${packed} bits packed. What percentage of its old size does it have after packing?`,
    ),
    answer: percent(packed, plain),
    solution: txt(`${packed} : ${plain} = ${p} %.${p > 100 ? ' Das Bild ist größer geworden.' : ''}`, `${packed} ÷ ${plain} = ${p}%.${p > 100 ? ' The picture has become bigger.' : ''}`),
  };
}
/** Vier Zeilen mit gleich viel Schwarz: Welche packt am besten? */
function kindBest(rand: Rand): Draft {
  const make = (runs: number): number[] => {
    const white = split(6, Math.ceil(runs / 2), rand);
    const black = split(6, Math.floor(runs / 2), rand);
    const first = int(rand, 0, 1);
    return decode(Array.from({ length: runs }, (_, i) => ({ n: (i % 2 ? black : white)[Math.floor(i / 2)]!, v: (first + i) % 2 })));
  };
  const counts = [int(rand, 2, 3), int(rand, 5, 6), int(rand, 8, 9), 12];
  return {
    question: txt('Alle vier Zeilen haben 6 weiße (W) und 6 schwarze (S) Pixel. Welche lässt sich am besten packen?', 'All four rows have 6 white (W) and 6 black (B) pixels. Which one packs best?'),
    ...choice(
      counts.map((n) => rowText(make(n))),
      rand,
    ),
    solution: txt(
      `Sie hat nur ${counts[0]} Läufe, die anderen ${counts.slice(1).join(', ')}. Wie viel Schwarz vorkommt, ist egal.`,
      `It has only ${counts[0]} runs, the others ${counts.slice(1).join(', ')}. How much black there is does not matter.`,
    ),
  };
}

/* ---------------- Erhöhtes Niveau ---------------- */
/** Gepackte Größe in Bits. */
function kindBits(rand: Rand): Draft {
  const k = int(rand, 3, 6);
  const colors = pick([2, 4, 8, 16], rand);
  const c = depth(colors);
  const runs = int(rand, 6, 20);
  return {
    question: txt(
      `Ein Bild mit ${colors} Farben hat ${runs} Läufe. Jeder Lauf braucht ${k} Bits für die Länge und ${c} ${c === 1 ? 'Bit' : 'Bits'} für die Farbe. Wie viele Bits sind das zusammen?`,
      `A picture with ${colors} colours has ${runs} runs. Every run needs ${k} bits for the length and ${c} ${c === 1 ? 'bit' : 'bits'} for the colour. How many bits is that altogether?`,
    ),
    answer: packedBits(runs, k, c),
    solution: txt(`${runs} · (${k} + ${c}) = ${runs} · ${k + c} = ${packedBits(runs, k, c)} Bits.`, `${runs} · (${k} + ${c}) = ${runs} · ${k + c} = ${packedBits(runs, k, c)} bits.`),
  };
}
/** Lange Fläche mit begrenzter Lauflänge. */
function kindSplit(rand: Rand): Draft {
  const k = int(rand, 3, 5);
  const max = longest(k);
  const pixels = max * int(rand, 2, 6) + int(rand, 1, max - 1);
  const runs = Math.ceil(pixels / max);
  return {
    question: txt(
      `Für die Länge gibt es ${k} Bits. Damit kann ein Lauf 1 bis ${max} Pixel lang sein. Eine einfarbige Fläche hat ${pixels} Pixel hintereinander. Wie viele Läufe braucht sie mindestens?`,
      `There are ${k} bits for the length. So a run can be 1 to ${max} pixels long. An area of one colour has ${pixels} pixels in a row. How many runs does it need at least?`,
    ),
    answer: runs,
    solution: txt(
      `${runs - 1} volle Läufe schaffen ${runs - 1} · ${max} = ${(runs - 1) * max} Pixel. Für den Rest von ${pixels - (runs - 1) * max} braucht es noch einen, also ${runs}.`,
      `${runs - 1} full runs cover ${runs - 1} · ${max} = ${(runs - 1) * max} pixels. The remaining ${pixels - (runs - 1) * max} need one more, so ${runs}.`,
    ),
  };
}
/** Bis zu wie vielen Läufen lohnt es sich? */
function kindLimit(rand: Rand): Draft {
  const side = pick([8, 10, 16, 20], rand);
  const k = int(rand, 3, 6);
  const plain = plainBits(side * side, 1);
  const cost = k + 1;
  const most = Math.ceil(plain / cost) - 1;
  return {
    question: txt(
      `Ein Schwarz-Weiß-Bild hat ${side} × ${side} Pixel zu je 1 Bit. Ein Lauf braucht ${cost} Bits. Wie viele Läufe darf es höchstens haben, damit es gepackt kleiner ist als ungepackt?`,
      `A black and white picture has ${side} × ${side} pixels of 1 bit each. A run needs ${cost} bits. How many runs may it have at most so that it is smaller packed than unpacked?`,
    ),
    answer: most,
    solution: txt(
      `Ungepackt sind es ${plain} Bits. ${most} · ${cost} = ${most * cost} ist noch kleiner, ${most + 1} · ${cost} = ${(most + 1) * cost} nicht mehr.`,
      `Unpacked it is ${plain} bits. ${most} · ${cost} = ${most * cost} is still smaller, ${most + 1} · ${cost} = ${(most + 1) * cost} is not.`,
    ),
  };
}
/** Weniger Stufen: Wie groß ist das Bild ungepackt? */
function kindReduce(rand: Rand): Draft {
  const from = pick([16, 256], rand);
  const to = pick(from === 16 ? [2, 4, 8] : [4, 8, 16, 32], rand);
  const pixels = pick([100, 200, 400, 1000], rand);
  const c = depth(to);
  return {
    question: txt(
      `Ein Bild hat ${pixels} Pixel und ${from} Farbstufen. Du verringerst sie auf ${to}. Wie viele Bits braucht das Bild jetzt, noch ohne Lauflängen?`,
      `A picture has ${pixels} pixels and ${from} colour levels. You reduce them to ${to}. How many bits does the picture need now, still without run lengths?`,
    ),
    answer: plainBits(pixels, c),
    solution: txt(
      `${to} Stufen lassen sich mit ${c} ${c === 1 ? 'Bit' : 'Bits'} unterscheiden. ${pixels} · ${c} = ${plainBits(pixels, c)} statt ${pixels} · ${depth(from)} = ${plainBits(pixels, depth(from))} Bits.`,
      `${to} levels can be told apart with ${c} ${c === 1 ? 'bit' : 'bits'}. ${pixels} · ${c} = ${plainBits(pixels, c)} instead of ${pixels} · ${depth(from)} = ${plainBits(pixels, depth(from))} bits.`,
    ),
  };
}
/** Dasselbe Bild spaltenweise lesen. */
function kindColumns(rand: Rand): Draft {
  const w = 6;
  const h = 4;
  // Senkrechte Streifen mit einem Ausreißer
  const stripes = decode(split(w, int(rand, 3, 4), rand).map((n, i): Run => ({ n, v: i % 2 })));
  const data = Array.from({ length: w * h }, (_, i) => stripes[i % w]!);
  const at = int(rand, 0, w * h - 1);
  data[at] = 1 - data[at]!;
  const rows = encode(data).length;
  const cols = encode(byColumns(data, w)).length;
  return {
    question: txt(
      'Lies das Bild spaltenweise: jede Spalte von oben nach unten, danach oben in der nächsten weiter. Ein Lauf darf dabei in die nächste Spalte gehen. Wie viele Läufe sind es?',
      'Read the picture column by column: every column from top to bottom, then on at the top of the next one. A run may continue into the next column. How many runs are there?',
    ),
    figure: Array.from({ length: h }, (_, r) => rowText(data.slice(r * w, (r + 1) * w), ' ')),
    answer: cols,
    solution: txt(`Spaltenweise sind es ${manyRuns(cols).de}, zeilenweise ${manyRuns(rows).de}.`, `By columns there are ${manyRuns(cols).en}, by rows ${manyRuns(rows).en}.`),
  };
}
const kindExpert = fact([
  {
    q: txt('Warum packen Fotos mit Lauflängen so schlecht?', 'Why do photos pack so badly with run-length encoding?'),
    o: [
      txt('Benachbarte Pixel sind fast nie genau gleich.', 'Neighbouring pixels are hardly ever exactly equal.'),
      txt('Fotos haben zu wenige Pixel.', 'Photos have too few pixels.'),
      txt('Fotos bestehen nicht aus Bits.', 'Photos do not consist of bits.'),
      txt('Fotos sind schon verschlüsselt.', 'Photos are already encrypted.'),
    ],
    s: txt('Schon ein kleiner Unterschied beendet den Lauf. Erst wenn man ähnliche Farben zusammenfasst, entstehen längere Läufe.', 'Even a small difference ends the run. Only when similar colours are merged do longer runs appear.'),
  },
  {
    q: txt('Welche Datei darf man nicht verlustbehaftet packen?', 'Which file must not be packed with a lossy method?'),
    o: [
      txt('Ein Computerprogramm.', 'A computer program.'),
      txt('Ein Urlaubsfoto.', 'A holiday photo.'),
      txt('Ein Musikstück zum Anhören.', 'A piece of music to listen to.'),
      txt('Ein Video aus dem Internet.', 'A video from the internet.'),
    ],
    s: txt('Schon ein falsches Bit kann ein Programm unbrauchbar machen. Bei Bild und Ton fallen kleine Fehler kaum auf.', 'A single wrong bit can make a program useless. In pictures and sound, small errors are hardly noticed.'),
  },
  {
    q: txt('Ein Foto hat 256 Stufen. Du fasst je zwei benachbarte zusammen. Was passiert?', 'A photo has 256 levels. You merge every two neighbouring ones. What happens?'),
    o: [
      txt('Ein Pixel braucht 7 statt 8 Bits.', 'A pixel needs 7 bits instead of 8.'),
      txt('Ein Pixel braucht 4 statt 8 Bits.', 'A pixel needs 4 bits instead of 8.'),
      txt('Das Bild hat halb so viele Pixel.', 'The picture has half as many pixels.'),
      txt('Nichts, das ist verlustfrei.', 'Nothing, that is lossless.'),
    ],
    s: txt(
      'Aus 256 Stufen werden 128, und 2 · 2 · 2 · 2 · 2 · 2 · 2 = 128. Halb so viele Stufen sparen genau 1 Bit je Pixel.',
      '256 levels become 128, and 2 · 2 · 2 · 2 · 2 · 2 · 2 = 128. Half as many levels save exactly 1 bit per pixel.',
    ),
  },
  {
    q: txt('Ein Fax kennt nur Weiß und Schwarz. Welche Angabe kann man bei jedem Lauf sparen?', 'A fax knows only white and black. Which piece of information can be saved for every run?'),
    o: [
      txt('Die Farbe, denn sie wechselt immer ab.', 'The colour, because it always alternates.'),
      txt('Die Länge, denn sie ist immer gleich.', 'The length, because it is always the same.'),
      txt('Beides, denn das Blatt ist weiß.', 'Both, because the sheet is white.'),
      txt('Keine, jede ist nötig.', 'None, each one is needed.'),
    ],
    s: txt('Nach Weiß kommt Schwarz und umgekehrt. Es genügt, mit welcher Farbe die Zeile beginnt.', 'After white comes black and vice versa. It is enough to know which colour the row starts with.'),
  },
  {
    q: txt('Du gibst der Länge 8 statt 4 Bits. Wann hilft das?', 'You give the length 8 bits instead of 4. When does that help?'),
    o: [
      txt('Wenn viele Läufe länger als 16 sind.', 'When many runs are longer than 16.'),
      txt('Immer, denn mehr Bits sind besser.', 'Always, because more bits are better.'),
      txt('Wenn die Farbe oft wechselt.', 'When the colour changes often.'),
      txt('Nie, die Größe bleibt gleich.', 'Never, the size stays the same.'),
    ],
    s: txt('Mit 4 Bits sind Läufe bis 16 möglich, mit 8 Bits bis 256. Bei kurzen Läufen sind die zusätzlichen Bits verschenkt.', 'With 4 bits, runs up to 16 are possible, with 8 bits up to 256. With short runs the extra bits are wasted.'),
  },
  {
    q: txt('Kann es ein verlustfreies Verfahren geben, das jede Datei kleiner macht?', 'Can there be a lossless method that makes every file smaller?'),
    o: [
      txt('Nein, dann müssten zwei Dateien gepackt gleich aussehen.', 'No, two files would then have to look the same when packed.'),
      txt('Ja, man braucht nur genug Rechenzeit.', 'Yes, you just need enough computing time.'),
      txt('Ja, man packt einfach zweimal.', 'Yes, you simply pack twice.'),
      txt('Ja, aber nur bei Bildern.', 'Yes, but only for pictures.'),
    ],
    s: txt(
      'Es gibt weniger kurze Bitfolgen als lange. Würde jede kürzer, wüsste man beim Entpacken nicht mehr, welche gemeint war.',
      'There are fewer short bit sequences than long ones. If every one got shorter, you could no longer tell which one was meant when unpacking.',
    ),
  },
  {
    q: txt('Du verringerst die Farben, packst und entpackst. Was fehlt danach?', 'You reduce the colours, pack and unpack. What is missing afterwards?'),
    o: [
      txt('Die feinen Farbunterschiede, sonst nichts.', 'The fine colour differences, nothing else.'),
      txt('Einige Pixel am Rand.', 'Some pixels at the edge.'),
      txt('Nichts, alles kommt zurück.', 'Nothing, everything comes back.'),
      txt('Die Reihenfolge der Zeilen.', 'The order of the rows.'),
    ],
    s: txt('Verloren geht nur beim Verringern der Farben etwas. Das Packen mit Lauflängen danach ist verlustfrei.', 'Only reducing the colours loses something. The run-length packing afterwards is lossless.'),
  },
]);

const MAKERS: readonly Maker[] = [kindPack, kindCount, kindFacts, kindUnpack, kindPercent, kindBest, kindBits, kindSplit, kindLimit, kindReduce, kindColumns, kindExpert];

/** Baut Aufgabe `n` (ab 1). */
export function makeTask(n: number): Task {
  const i = (Math.max(1, Math.floor(n)) - 1) % TASK_COUNT;
  const round = Math.floor((Math.max(1, Math.floor(n)) - 1) / TASK_COUNT);
  const draft = MAKERS[i]!(seededRandom(n * 137 + 29), round);
  return { figure: null, options: null, ...draft, n, kind: i + 1, level: i < BASIC ? 'basic' : 'advanced' };
}

/* ---------------- Prüfen ---------------- */
export type Verdict = 'ok' | 'wrong' | 'invalid';
export function checkTask(task: Task, answer: string): Verdict {
  answer = joinThousands(answer, task.answer);
  const raw = answer.replace(/(%|bits?)\s*$/i, '').trim();
  if (!/^\d+$/.test(raw)) return 'invalid';
  const n = Number(raw);
  if (task.options) return n < 1 || n > task.options.length ? 'invalid' : n - 1 === task.answer ? 'ok' : 'wrong';
  return n === task.answer ? 'ok' : 'wrong';
}
