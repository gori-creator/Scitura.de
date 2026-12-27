/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Geräte und Zahlen wechseln mit der Aufgabennummer
 * (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { DARK, process, TARGET, type Gadget } from './eva';
import { PARTS, ROLES, type Role } from './hardware';
import { act, DRIVES, FRESH, loadOf, NEED, PROGRAMS, RAM_SIZES, RATE, seconds, SYSTEM, type Action, type Drive, type Program } from './memory';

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
/** Vier verschiedene Antworten: die richtige und die ersten drei anderen falschen. */
function fourOf(right: Txt, wrong: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const list = [right];
  for (const w of wrong) if (list.length < 4 && list.every((o) => o.de !== w.de && o.en !== w.en)) list.push(w);
  return choice(list, rand);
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

const ROLE_NAME: Record<Role, Txt> = {
  ein: txt('Eingabe', 'Input'),
  aus: txt('Ausgabe', 'Output'),
  beides: txt('Eingabe und Ausgabe', 'Input and output'),
  verarbeiten: txt('Verarbeitung', 'Processing'),
  speicher: txt('Speicher', 'Memory'),
};
const PROGRAM_NAME: Record<Program, Txt> = {
  b: txt('Browser', 'Browser'),
  w: txt('Textprogramm', 'Word processor'),
  m: txt('Musik', 'Music'),
  v: txt('Videoschnitt', 'Video editing'),
  g: txt('Spiel', 'Game'),
};
const DRIVE_NAME: Record<Drive, Txt> = { hdd: txt('Festplatte', 'Hard disk'), ssd: txt('einfache SSD', 'Basic SSD'), nvme: txt('schnelle SSD', 'Fast SSD') };

/* ---------------- Grundniveau ---------------- */
/** Andere Geräte als auf den Karten der Ansicht „Zuordnen“. */
export const EXTRA: readonly { name: Txt; role: Role; why: Txt }[] = [
  { name: txt('Computermaus', 'Computer mouse'), role: 'ein', why: txt('Sie meldet Bewegungen und Klicks an den Computer.', 'It reports movements and clicks to the computer.') },
  { name: txt('Beamer', 'Projector'), role: 'aus', why: txt('Er wirft das Bild des Computers an die Wand.', 'It throws the picture of the computer onto the wall.') },
  { name: txt('USB-Stick', 'USB stick'), role: 'speicher', why: txt('Er bewahrt Daten auf, auch ohne Strom.', 'It keeps data, even without power.') },
  { name: txt('Webcam', 'Webcam'), role: 'ein', why: txt('Sie macht aus Licht Daten für den Computer.', 'It turns light into data for the computer.') },
  { name: txt('Controller mit Vibration', 'Controller with vibration'), role: 'beides', why: txt('Er meldet Tasten und rüttelt auf Befehl.', 'It reports buttons and shakes on command.') },
  { name: txt('Kopfhörer ohne Mikrofon', 'Headphones without microphone'), role: 'aus', why: txt('Sie machen aus Daten Schall.', 'They turn data into sound.') },
  { name: txt('Grafikchip', 'Graphics chip'), role: 'verarbeiten', why: txt('Er berechnet die Bilder.', 'It computes the pictures.') },
  { name: txt('Fingerabdruck-Sensor', 'Fingerprint sensor'), role: 'ein', why: txt('Er liest den Fingerabdruck ein.', 'It reads in the fingerprint.') },
  { name: txt('Multifunktionsgerät (Drucker und Scanner)', 'Printer with built-in scanner'), role: 'beides', why: txt('Der Scanner liest ein, der Drucker gibt aus.', 'The scanner reads in, the printer gives out.') },
];
function kindRole(rand: Rand, round: number): Draft {
  const e = EXTRA[round % EXTRA.length]!;
  const wrong = shuffle(
    ROLES.filter((r) => r !== e.role),
    rand,
  ).map((r) => ROLE_NAME[r]);
  return {
    question: txt(`Welche Rolle im EVA-Prinzip passt zu: ${e.name.de}?`, `Which role in the IPO principle fits: ${e.name.en}?`),
    ...fourOf(ROLE_NAME[e.role], wrong, rand),
    solution: txt(`${ROLE_NAME[e.role].de}. ${e.why.de}`, `${ROLE_NAME[e.role].en}. ${e.why.en}`),
  };
}
/** Bauteil zu einer Beschreibung. */
const JOBS: readonly (readonly [string, Txt])[] = [
  ['p', txt('Welches Bauteil führt die Befehle der Programme aus?', 'Which part carries out the instructions of the programs?')],
  ['r', txt('Welches Bauteil hält die gerade offenen Programme bereit und ist ohne Strom leer?', 'Which part keeps the open programs ready and is empty without power?')],
  ['s', txt('Auf welchem Bauteil liegen deine Fotos, wenn der PC ausgeschaltet ist?', 'On which part are your photos when the PC is switched off?')],
  ['n', txt('Welches Bauteil versorgt im PC alle anderen mit Strom?', 'Which part of a PC supplies all the others with power?')],
  ['m', txt('Welches Bauteil verbindet alle anderen miteinander?', 'Which part connects all the others?')],
  ['g', txt('Welches Bauteil ist auf das Berechnen von Bildern spezialisiert?', 'Which part is specialised in computing pictures?')],
  ['l', txt('Welches Bauteil verhindert, dass es im PC zu heiß wird?', 'Which part keeps the PC from getting too hot?')],
];
function kindPart(rand: Rand, round: number): Draft {
  const [id, question] = JOBS[round % JOBS.length]!;
  const nameOf = (k: string): Txt => PARTS.pc.find((p) => p.id === k)!.name;
  const right = nameOf(id);
  const wrong = shuffle(
    JOBS.filter(([k]) => k !== id),
    rand,
  ).map(([k]) => nameOf(k));
  return { question, ...fourOf(right, wrong, rand), solution: txt(`Gesucht ist: ${right.de}.`, `The answer is: ${right.en}.`) };
}
/** Eingabe, Verarbeitung oder Ausgabe bei einem Alltagsgerät erkennen. */
const DAILY: readonly { name: Txt; e: Txt; v: Txt; a: Txt }[] = [
  { name: txt('Beim Fahrkartenautomaten', 'At the ticket machine'), e: txt('Ziel antippen', 'tapping the destination'), v: txt('Preis berechnen', 'working out the price'), a: txt('Fahrkarte drucken', 'printing the ticket') },
  { name: txt('Bei der automatischen Tür', 'At the automatic door'), e: txt('Bewegung messen', 'sensing a movement'), v: txt('prüfen, ob jemand kommt', 'checking whether someone is coming'), a: txt('Tür öffnen', 'opening the door') },
  { name: txt('Beim Navi im Auto', 'For the sat nav in a car'), e: txt('Standort empfangen', 'receiving the position'), v: txt('Weg berechnen', 'working out the route'), a: txt('„links abbiegen“ ansagen', 'saying “turn left”') },
  {
    name: txt('Bei der Alarmanlage', 'For the burglar alarm'),
    e: txt('offenes Fenster melden', 'reporting an open window'),
    v: txt('prüfen, ob der Alarm scharf ist', 'checking whether the alarm is armed'),
    a: txt('Sirene einschalten', 'switching on the siren'),
  },
];
const PHASES = ['e', 'v', 'a'] as const;
function kindDaily(rand: Rand, round: number): Draft {
  const d = DAILY[round % DAILY.length]!;
  const phase = PHASES[Math.floor(rand() * 3)]!;
  const name = { e: ROLE_NAME.ein, v: ROLE_NAME.verarbeiten, a: ROLE_NAME.aus }[phase];
  const wrong = [...PHASES.filter((k) => k !== phase).map((k) => d[k]), txt('Strom aus der Steckdose bekommen', 'getting power from the socket')];
  return {
    question: txt(`${d.name.de}: Was gehört zur ${name.de}?`, `${d.name.en}: what belongs to ${name.en.toLowerCase()}?`),
    ...fourOf(d[phase], wrong, rand),
    solution: txt(`Eingabe: ${d.e.de}. Verarbeitung: ${d.v.de}. Ausgabe: ${d.a.de}.`, `Input: ${d.e.en}. Processing: ${d.v.en}. Output: ${d.a.en}.`),
  };
}
/** Zwei bis drei zufällige Programme in fester Reihenfolge. */
function openSome(rand: Rand, n: number): Program[] {
  const chosen = shuffle(PROGRAMS, rand).slice(0, n);
  return PROGRAMS.filter((p) => chosen.includes(p));
}
const needFigure = (open: readonly Program[]): Txt[] => [txt(`System: ${SYSTEM} GB`, `System: ${SYSTEM} GB`), ...open.map((p) => txt(`${PROGRAM_NAME[p].de}: ${NEED[p]} GB`, `${PROGRAM_NAME[p].en}: ${NEED[p]} GB`))];
const sumText = (open: readonly Program[]): string => [SYSTEM, ...open.map((p) => NEED[p])].join(' + ');
function kindNeed(rand: Rand, round: number): Draft {
  const open = openSome(rand, 2 + (round % 2));
  const { need } = loadOf(open.join(''), 16, 'ssd');
  return {
    question: txt('Wie viele GB Arbeitsspeicher werden zusammen gebraucht?', 'How many GB of main memory are needed altogether?'),
    figure: needFigure(open),
    answer: need,
    solution: txt(`${sumText(open)} = ${need} GB`, `${sumText(open)} = ${need} GB`),
  };
}
/** Strom weg: Wie viele Wörter bleiben? */
function kindPower(rand: Rand, round: number): Draft {
  const old = 20 + Math.floor(rand() * 60);
  const extra = 5 + Math.floor(rand() * 20);
  const saved = round % 2 === 1;
  const answer = saved ? old + extra : old;
  return {
    question: txt(
      `Ein gespeicherter Text hat ${old} Wörter. Du öffnest ihn und tippst ${extra} Wörter dazu.${saved ? ' Du speicherst.' : ''} Dann fällt der Strom aus. Wie viele Wörter hat der Text auf dem Massenspeicher?`,
      `A saved text has ${old} words. You open it and type ${extra} more words.${saved ? ' You save.' : ''} Then the power fails. How many words does the text in storage have?`,
    ),
    answer,
    solution: saved
      ? txt(`${old} + ${extra} = ${answer}: Alles wurde vorher gespeichert.`, `${old} + ${extra} = ${answer}: everything was saved before.`)
      : txt(`${old}: Die ${extra} neuen Wörter standen nur im Arbeitsspeicher und sind weg.`, `${old}: the ${extra} new words were only in main memory and are gone.`),
  };
}
const kindFacts = fact([
  {
    q: txt('Du schaltest den Bildschirm am PC aus. Was macht der Computer?', 'You switch off the screen of a PC. What does the computer do?'),
    o: [txt('Er arbeitet weiter.', 'It keeps working.'), txt('Er geht auch aus.', 'It switches off too.'), txt('Er löscht den offenen Text.', 'It deletes the open text.'), txt('Er speichert alles.', 'It saves everything.')],
    s: txt('Der Bildschirm gibt nur aus. Gerechnet wird im Prozessor.', 'The screen only gives output. The processor does the calculating.'),
  },
  {
    q: txt('Wofür steht EVA?', 'What does IPO stand for?'),
    o: [
      txt('Eingabe, Verarbeitung, Ausgabe', 'input, processing, output'),
      txt('Einschalten, Verbinden, Ausschalten', 'install, print, open'),
      txt('Eingabe, Verschicken, Antwort', 'input, post, output'),
      txt('Elektronik, Verkabelung, Akku', 'internet, power, online'),
    ],
    s: txt('Daten kommen hinein, werden verarbeitet und kommen wieder heraus.', 'Data go in, are processed and come out again.'),
  },
  {
    q: txt('Welches Gerät enthält keinen Computer?', 'Which device contains no computer?'),
    o: [txt('eine einfache Taschenlampe mit Schalter', 'a simple torch with a switch'), txt('ein Handy', 'a phone'), txt('eine Spielkonsole', 'a games console'), txt('eine moderne Waschmaschine', 'a modern washing machine')],
    s: txt('In der einfachen Taschenlampe schließt der Schalter nur den Stromkreis. Es werden keine Daten verarbeitet.', 'In the simple torch the switch only closes the circuit. No data are processed.'),
  },
  {
    q: txt('Welches Bauteil gibt es im Handy und im PC?', 'Which part is found in a phone and in a PC?'),
    o: [txt('einen Prozessor', 'a processor'), txt('ein Netzteil im Gehäuse', 'a power supply in the case'), txt('einen DVD-Schacht', 'a DVD drive bay'), txt('einen großen Lüfter', 'a big fan')],
    s: txt('Jeder Computer braucht einen Prozessor, der die Befehle ausführt.', 'Every computer needs a processor that carries out the instructions.'),
  },
  {
    q: txt('Was macht die Tastatur?', 'What does the keyboard do?'),
    o: [
      txt('Sie meldet dem Computer, welche Taste gedrückt wurde.', 'It reports to the computer which key was pressed.'),
      txt('Sie rechnet Aufgaben aus.', 'It works out calculations.'),
      txt('Sie speichert den Text.', 'It stores the text.'),
      txt('Sie malt Buchstaben auf den Bildschirm.', 'It paints letters on the screen.'),
    ],
    s: txt('Erst das Programm im Computer macht aus der Taste einen Buchstaben auf dem Bildschirm.', 'Only the program in the computer turns the key into a letter on the screen.'),
  },
  {
    q: txt('Warum hat ein PC einen Lüfter?', 'Why does a PC have a fan?'),
    o: [
      txt('Rechnen macht die Bauteile warm.', 'Calculating makes the parts warm.'),
      txt('Er bläst Daten durch die Kabel.', 'It blows data through the cables.'),
      txt('Er erzeugt den Strom.', 'It generates the power.'),
      txt('Er lädt Programme.', 'It loads programs.'),
    ],
    s: txt('Ohne Kühlung würde vor allem der Prozessor zu heiß.', 'Without cooling the processor above all would get too hot.'),
  },
]);

/* ---------------- Erhöhtes Niveau ---------------- */
const RATES = DRIVES.map((d) => txt(`${DRIVE_NAME[d].de}: ${RATE[d]} MB/s`, `${DRIVE_NAME[d].en}: ${RATE[d]} MB/s`));
/** Ladezeit; die Größe ist so gewählt, dass die Zeit aufgeht. */
function kindTime(rand: Rand, round: number): Draft {
  const d = DRIVES[round % 3]!;
  const gb = d === 'ssd' ? 2 + Math.floor(rand() * 12) : 3 * (1 + Math.floor(rand() * 6));
  const t = seconds(gb, d);
  return {
    question: txt(
      `Ein Spiel hat ${gb} GB. Wie viele Sekunden dauert das Laden? Rechne mit 1 GB = 1000 MB. Speicher: ${DRIVE_NAME[d].de}.`,
      `A game has ${gb} GB. How many seconds does loading take? Use 1 GB = 1000 MB. Drive: ${DRIVE_NAME[d].en.replace(/^./, (c) => c.toLowerCase())}.`,
    ),
    figure: RATES,
    answer: t,
    solution: txt(`${gb * 1000} MB : ${RATE[d]} MB/s = ${t} s`, `${gb * 1000} MB ÷ ${RATE[d]} MB/s = ${t} s`),
  };
}
/** Auslagern: Es fehlt immer etwas. */
function kindSwap(rand: Rand): Draft {
  let open: Program[] = [];
  let ram = 0;
  let swap = 0;
  while (swap === 0) {
    open = openSome(rand, 2 + Math.floor(rand() * 3));
    ram = pick(RAM_SIZES.slice(0, 3), rand);
    swap = loadOf(open.join(''), ram, 'ssd').swap;
  }
  const need = swap + ram;
  return {
    question: txt(`Der Arbeitsspeicher hat ${ram} GB. Wie viele GB müssen ausgelagert werden?`, `Main memory has ${ram} GB. How many GB have to be moved out to storage?`),
    figure: needFigure(open),
    answer: swap,
    solution: txt(`${sumText(open)} = ${need} GB; ${need} − ${ram} = ${swap} GB`, `${sumText(open)} = ${need} GB; ${need} − ${ram} = ${swap} GB`),
  };
}
/** Messwerte prüfen: Wie oft entscheidet das Gerät mit Ja? */
function kindRule(rand: Rand, round: number): Draft {
  const g: Gadget = round % 2 ? 'foto' : 'wasch';
  const limit = g === 'wasch' ? TARGET : DARK;
  // Ein Wert liegt genau auf der Grenze, der Rest streut darum
  const others = shuffle([-12, -9, -7, -4, -1, 1, 3, 6, 8, 11], rand).slice(0, 5);
  if (others.every((x) => x > 0)) others[0] = -1;
  const values = shuffle([limit, ...others.map((x) => limit + x)], rand);
  const hits = values.filter((x) => process(g, x).yes);
  return {
    question:
      g === 'wasch'
        ? txt(`Die Heizung geht an, wenn das Wasser kälter als ${limit} °C ist. Bei wie vielen Messwerten geht sie an?`, `The heater goes on when the water is colder than ${limit} °C. For how many of the readings does it go on?`)
        : txt(`Der Blitz geht an, wenn die Helligkeit kleiner als ${limit} ist. Bei wie vielen Messwerten geht er an?`, `The flash goes on when the brightness is less than ${limit}. For how many of the readings does it go on?`),
    figure: [values.slice(0, 3).join('   '), values.slice(3).join('   ')],
    answer: hits.length,
    solution: txt(`Kleiner als ${limit}: ${hits.join(', ')}. Der Wert ${limit} selbst zählt nicht.`, `Less than ${limit}: ${hits.join(', ')}. The value ${limit} itself does not count.`),
  };
}
const ACTION_NAME: Record<Action, Txt> = { o: txt('Text öffnen', 'open text'), t: txt('Wort tippen', 'type a word'), s: txt('speichern', 'save'), x: txt('Strom aus', 'power off'), e: txt('Strom an', 'power on') };
/** Ablauf mit mehreren Schritten; am Ende zählt der Massenspeicher. */
export const RUNS = ['otstx', 'ottsx', 'ottx', 'otstsx', 'otsxeot', 'otxeots', 'ottstx', 'otsxeotx'] as const;
function kindRun(rand: Rand, round: number): Draft {
  void rand;
  const code = [...RUNS[round % RUNS.length]!] as Action[];
  const end = code.reduce(act, FRESH);
  const lines: Txt[] = [];
  // Je zwei Schritte in einer Zeile, damit die Liste kurz bleibt
  for (let i = 0; i < code.length; i += 2) {
    const part = code.slice(i, i + 2);
    lines.push(txt(part.map((a, k) => `${i + k + 1} ${ACTION_NAME[a].de}`).join('  '), part.map((a, k) => `${i + k + 1} ${ACTION_NAME[a].en}`).join('  ')));
  }
  return {
    question: txt(
      `Auf dem Massenspeicher liegt ein Text mit ${FRESH.disk} Wörtern. Wie viele Wörter hat er dort nach diesen Schritten?`,
      `Storage holds a text with ${FRESH.disk} words. How many words does it have there after these steps?`,
    ),
    figure: lines,
    answer: end.disk,
    solution: txt(`${end.disk} Wörter. Nur was beim Speichern im Arbeitsspeicher stand, kommt auf den Massenspeicher.`, `${end.disk} words. Only what was in main memory when saving gets into storage.`),
  };
}
/** Zeitunterschied zweier Massenspeicher. */
function kindGain(rand: Rand, round: number): Draft {
  const gb = 3 * (1 + Math.floor(rand() * 6));
  const [slow, fast]: [Drive, Drive] = round % 2 ? ['ssd', 'nvme'] : ['hdd', 'ssd'];
  const a = seconds(gb, slow);
  const b = seconds(gb, fast);
  return {
    question: txt(
      `Es werden ${gb} GB geladen (1 GB = 1000 MB). Wie viele Sekunden spart „${DRIVE_NAME[fast].de}“ gegenüber „${DRIVE_NAME[slow].de}“?`,
      `${gb} GB are loaded (1 GB = 1000 MB). How many seconds does “${DRIVE_NAME[fast].en}” save compared with “${DRIVE_NAME[slow].en}”?`,
    ),
    figure: RATES,
    answer: a - b,
    solution: txt(`${gb * 1000} : ${RATE[slow]} = ${a} s; ${gb * 1000} : ${RATE[fast]} = ${b} s; ${a} − ${b} = ${a - b} s`, `${gb * 1000} ÷ ${RATE[slow]} = ${a} s; ${gb * 1000} ÷ ${RATE[fast]} = ${b} s; ${a} − ${b} = ${a - b} s`),
  };
}
const kindExpert = fact([
  {
    q: txt('Ein Programm wird gestartet. Was passiert zuerst?', 'A program is started. What happens first?'),
    o: [
      txt('Es wird vom Massenspeicher in den Arbeitsspeicher geladen.', 'It is loaded from storage into main memory.'),
      txt('Es wird vom Arbeitsspeicher auf den Massenspeicher kopiert.', 'It is copied from main memory to storage.'),
      txt('Es wird auf dem Bildschirm gespeichert.', 'It is stored on the screen.'),
      txt('Es wird im Prozessor dauerhaft abgelegt.', 'It is kept in the processor for good.'),
    ],
    s: txt('Der Prozessor arbeitet mit dem, was im Arbeitsspeicher bereitliegt.', 'The processor works with what lies ready in main memory.'),
  },
  {
    q: txt('Ein PC hat 16 GB Arbeitsspeicher, gebraucht werden 7 GB. Was bringen 32 GB?', 'A PC has 16 GB of main memory and needs 7 GB. What do 32 GB bring?'),
    o: [
      txt('Fast nichts, denn der Platz reichte schon vorher.', 'Almost nothing, because there was enough room before.'),
      txt('Er rechnet doppelt so schnell.', 'It calculates twice as fast.'),
      txt('Es passen doppelt so viele Fotos auf den PC.', 'Twice as many photos fit on the PC.'),
      txt('Er braucht nur halb so viel Strom.', 'It needs only half the power.'),
    ],
    s: txt('Mehr Arbeitsspeicher hilft nur, wenn er vorher zu klein war.', 'More main memory only helps if it was too small before.'),
  },
  {
    q: txt('Warum hängt ein Spiel manchmal, obwohl der Controller schnell reagiert?', 'Why does a game sometimes lag although the controller reacts quickly?'),
    o: [
      txt('Die Verarbeitung kommt nicht hinterher.', 'The processing cannot keep up.'),
      txt('Der Controller rechnet zu langsam.', 'The controller calculates too slowly.'),
      txt('Der Bildschirm hat zu wenig Speicherplatz.', 'The screen has too little storage.'),
      txt('Eingaben werden zuerst gedruckt.', 'Input is printed first.'),
    ],
    s: txt('Der Controller meldet nur Tasten. Prozessor und Grafikchip müssen das neue Bild berechnen.', 'The controller only reports buttons. Processor and graphics chip have to compute the new picture.'),
  },
  {
    q: txt('Ein Text wird in der Cloud gespeichert. Wo liegt er dann?', 'A text is saved in the cloud. Where is it then?'),
    o: [
      txt('auf dem Massenspeicher eines fremden Computers', 'in the storage of someone else’s computer'),
      txt('nur im Arbeitsspeicher deines Handys', 'only in the main memory of your phone'),
      txt('im Internetkabel', 'in the internet cable'),
      txt('im Prozessor deines Handys', 'in the processor of your phone'),
    ],
    s: txt('Die Cloud besteht aus Computern in Rechenzentren. Auch sie haben Massenspeicher.', 'The cloud consists of computers in data centres. They have storage too.'),
  },
  {
    q: txt('Welche Aussage über den Arbeitsspeicher stimmt?', 'Which statement about main memory is true?'),
    o: [
      txt('Er ist schneller als der Massenspeicher, aber ohne Strom leer.', 'It is faster than storage but empty without power.'),
      txt('Er ist langsamer als der Massenspeicher.', 'It is slower than storage.'),
      txt('Er behält alles, auch ohne Strom.', 'It keeps everything, even without power.'),
      txt('Er führt die Befehle aus.', 'It carries out the instructions.'),
    ],
    s: txt('Darum gibt es beide: einen schnellen Speicher zum Arbeiten und einen großen zum Aufbewahren.', 'That is why there are both: a fast memory for working and a big one for keeping things.'),
  },
  {
    q: txt('Beim Taschenrechner tippst du 8 + 5, die Anzeige zeigt 13. Wo ist die 13 entstanden?', 'On the calculator you type 8 + 5 and the display shows 13. Where was the 13 made?'),
    o: [txt('in der Verarbeitung', 'in the processing'), txt('in der Eingabe', 'in the input'), txt('in der Ausgabe', 'in the output'), txt('in der Batterie', 'in the battery')],
    s: txt('Die Tasten liefern 8, + und 5. Der Chip rechnet, die Anzeige zeigt nur das Ergebnis.', 'The keys supply 8, + and 5. The chip calculates, the display only shows the result.'),
  },
]);

const MAKERS: readonly Maker[] = [kindRole, kindPart, kindDaily, kindNeed, kindPower, kindFacts, kindTime, kindSwap, kindRule, kindRun, kindGain, kindExpert];

export function makeTask(n: number): Task {
  const i = (Math.max(1, Math.floor(n)) - 1) % TASK_COUNT;
  const round = Math.floor((Math.max(1, Math.floor(n)) - 1) / TASK_COUNT);
  const draft = MAKERS[i]!(seededRandom(n * 157 + 31), round);
  return { figure: null, options: null, ...draft, n, kind: i + 1, level: i < BASIC ? 'basic' : 'advanced' };
}

/* ---------------- Prüfen ---------------- */
export type Verdict = 'ok' | 'wrong' | 'invalid';
export function checkTask(task: Task, answer: string): Verdict {
  // Eine Einheit hinter der Zahl darf dabeistehen
  const raw = answer.replace(/(?<=\d)\s*[a-zäöü]+\s*$/i, '').trim();
  if (!/^\d+$/.test(raw)) return 'invalid';
  const n = Number(raw);
  if (task.options) return n < 1 || n > task.options.length ? 'invalid' : n - 1 === task.answer ? 'ok' : 'wrong';
  return n === task.answer ? 'ok' : 'wrong';
}
