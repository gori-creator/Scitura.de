/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Bäume und Zahlen wechseln mit der Aufgabennummer
 * (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { absolutePath, below, childrenOf, depthOf, nodeOr, relativePath, resolve, ROOT, route, transfer, TREES, TYPES, typeOf, type FileType, type Node, type Tree } from './fs';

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

/** Text in beiden Sprachen aus einer Funktion der Sprache. */
const both = (f: (lang: 'de' | 'en') => string): Txt => txt(f('de'), f('en'));
/** Teilbaum als Textbild mit Ästen. */
export function treeLines(t: Tree, top: string, lang: 'de' | 'en'): string[] {
  const rows = (id: string, indent: string): string[] =>
    childrenOf(t, id).flatMap((n, i, all) => {
      const last = i === all.length - 1;
      return [`${indent}${last ? '└─' : '├─'} ${n.name[lang]}${n.folder ? '/' : ''}`, ...rows(n.id, indent + (last ? '   ' : '│  '))];
    });
  return [absolutePath(t, top, lang), ...rows(top, '')];
}
const figureOf = (t: Tree, top: string): Txt[] => {
  const en = treeLines(t, top, 'en');
  return treeLines(t, top, 'de').map((line, i) => txt(line, en[i]!));
};
const S = TREES.schule;
const G = TREES.spiel;
const abs = (t: Tree, id: string): Txt => both((l) => absolutePath(t, id, l));
const rel = (t: Tree, from: string, to: string): Txt => both((l) => relativePath(t, from, to, l));
const nameOf = (t: Tree, id: string): Txt => nodeOr(t, id).name;

/* ---------------- Grundniveau ---------------- */
/** Dateien in einem Ordner und allen Unterordnern zählen. */
function kindCount(rand: Rand, round: number): Draft {
  const [t, top] = (
    [
      [S, 's'],
      [G, 's'],
      [S, 'o'],
      [S, 'b'],
    ] as const
  )[round % 4]!;
  const files = round % 8 < 4;
  const answer = below(t, top).filter((n) => n.folder !== files).length;
  const a = abs(t, top);
  const what = files ? txt('Dateien', 'files') : txt('Unterordner', 'subfolders');
  const names = both((l) =>
    below(t, top)
      .filter((n) => n.folder !== files)
      .map((n) => n.name[l])
      .join(', '),
  );
  void rand;
  return {
    question: txt(`Wie viele ${what.de} liegen insgesamt in ${a.de}, auch tiefer im Baum?`, `How many ${what.en} are there in ${a.en} altogether, including deeper in the tree?`),
    figure: figureOf(t, top),
    answer,
    solution: txt(`Es sind ${answer}: ${names.de}.`, `There are ${answer}: ${names.en}.`),
  };
}
/** Absoluten Pfad aus dem Baum lesen. */
function kindAbsolute(rand: Rand, round: number): Draft {
  const [t, top] = (
    [
      [S, 's'],
      [S, 'o'],
      [G, 's'],
      [S, 'b'],
    ] as const
  )[round % 4]!;
  const file = pick(
    below(t, top).filter((n) => !n.folder && n.parent !== top),
    rand,
  );
  const right = abs(t, file.id);
  const parts = (l: 'de' | 'en') => right[l].split('/').slice(1);
  return {
    question: txt(`Wie lautet der absolute Pfad von ${file.name.de}?`, `What is the absolute path of ${file.name.en}?`),
    figure: figureOf(t, top),
    ...fourOf(
      right,
      [both((l) => `/${file.name[l]}`), both((l) => `/${[...parts(l)].reverse().join('/')}`), both((l) => parts(l).slice(-2).join('/')), both((l) => `/${parts(l)[0]}/${file.name[l]}`), both((l) => `../${file.name[l]}`)],
      rand,
    ),
    solution: txt(`Von der Wurzel an alle Ordner der Reihe nach, zuletzt die Datei: ${right.de}`, `All folders in order starting at the root, the file last: ${right.en}`),
  };
}
const KIND_NAMES: Record<FileType, Txt> = {
  doc: txt('ein Dokument oder Text', 'a document or text'),
  bild: txt('ein Bild', 'a picture'),
  ton: txt('eine Tonaufnahme', 'a sound recording'),
  video: txt('ein Video', 'a video'),
  prog: txt('ein Programm', 'a program'),
  archiv: txt('ein Archiv mit gepackten Dateien', 'an archive with packed files'),
};
const SAMPLES: readonly Txt[] = [
  txt('ausflug.jpg', 'trip.jpg'),
  txt('hausaufgabe.pdf', 'homework.pdf'),
  txt('klingelton.mp3', 'ringtone.mp3'),
  txt('film.jpg.mp4', 'film.jpg.mp4'),
  txt('bilder.zip', 'pictures.zip'),
  txt('geschenk.png.exe', 'gift.png.exe'),
  txt('lied.mp3.txt', 'song.mp3.txt'),
];
/** Dateityp an der letzten Endung. */
function kindType(rand: Rand, round: number): Draft {
  const name = SAMPLES[round % SAMPLES.length]!;
  const type = typeOf(name.de)!;
  const inner = typeOf(name.de.slice(0, name.de.lastIndexOf('.')));
  const wrong = shuffle(
    TYPES.filter((k) => k !== type && k !== inner),
    rand,
  );
  const end = name.de.slice(name.de.lastIndexOf('.'));
  return {
    question: txt(`Was für eine Datei ist ${name.de} der Endung nach?`, `Judging by the ending, what kind of file is ${name.en}?`),
    ...fourOf(
      KIND_NAMES[type],
      [...(inner ? [inner] : []), ...wrong].map((k) => KIND_NAMES[k]),
      rand,
    ),
    solution: txt(`Es zählt nur die letzte Endung: ${end} steht für ${KIND_NAMES[type].de}.`, `Only the last ending counts: ${end} stands for ${KIND_NAMES[type].en}.`),
  };
}
/** Wohin führt `..`? */
function kindUp(rand: Rand, round: number): Draft {
  const [t, from, up] = (
    [
      [S, 'i', 1],
      [S, 'n', 1],
      [S, 'i', 2],
      [G, 'd', 1],
      [S, 'e', 2],
      [S, 'm', 1],
      [G, 'g', 2],
    ] as const
  )[round % 7]!;
  const path = Array.from({ length: up }, () => '..').join('/');
  const goal = resolve(t, from, path, 'de')!;
  const folders = shuffle(
    t.filter((n) => n.folder && n.id !== goal && n.id !== from),
    rand,
  );
  const a = abs(t, from);
  const b = abs(t, goal);
  return {
    question: txt(`Du bist im Ordner ${a.de}. Wohin führt der relative Pfad ${path}?`, `You are in the folder ${a.en}. Where does the relative path ${path} lead?`),
    ...fourOf(
      b,
      [from, ...folders.map((n) => n.id)].map((id) => abs(t, id)),
      rand,
    ),
    solution: txt(
      `Jedes .. geht einen Ordner nach oben, hier ${up === 1 ? 'einmal' : 'zweimal'}: ${b.de}${goal === ROOT ? ' ist die Wurzel' : ''}.`,
      `Every .. goes up one folder, here ${up === 1 ? 'once' : 'twice'}: ${b.en}${goal === ROOT ? ' is the root' : ''}.`,
    ),
  };
}
/** Tiefe eines Eintrags. */
function kindDepth(rand: Rand, round: number): Draft {
  const t = round % 2 ? G : S;
  const file = pick(
    t.filter((n) => !n.folder && depthOf(t, n.id) > 1),
    rand,
  );
  const p = abs(t, file.id);
  const d = depthOf(t, file.id);
  return {
    question: txt(`Wie viele Schritte sind es von der Wurzel bis zur Datei ${p.de}?`, `How many steps is it from the root to the file ${p.en}?`),
    answer: d,
    solution: txt(`Ein Schritt je Name im Pfad: ${p.de.slice(1).split('/').join(', ')}. Das sind ${d}.`, `One step per name in the path: ${p.en.slice(1).split('/').join(', ')}. That makes ${d}.`),
  };
}
const kindFacts = fact([
  {
    q: txt('Was ist die Wurzel eines Dateisystems?', 'What is the root of a file system?'),
    o: [
      txt('Der oberste Ordner, der alles andere enthält.', 'The top folder that contains everything else.'),
      txt('Die größte Datei.', 'The largest file.'),
      txt('Der zuletzt geöffnete Ordner.', 'The folder opened last.'),
      txt('Eine Datei ohne Endung.', 'A file without an ending.'),
    ],
    s: txt('Alle Pfade beginnen dort. Bei Linux und macOS heißt sie /.', 'All paths start there. On Linux and macOS it is called /.'),
  },
  {
    q: txt('In wie vielen Ordnern liegt eine Datei direkt?', 'How many folders does a file lie in directly?'),
    o: [
      txt('In genau einem.', 'In exactly one.'),
      txt('In keinem, wenn sie klein ist.', 'In none if it is small.'),
      txt('In so vielen, wie der Pfad Namen hat.', 'In as many as the path has names.'),
      txt('In allen Ordnern zugleich.', 'In all folders at once.'),
    ],
    s: txt('Jeder Eintrag hat genau einen Ordner über sich. Darum entsteht ein Baum.', 'Every entry has exactly one folder above it. That is why the result is a tree.'),
  },
  {
    q: txt('Woran erkennst du einen absoluten Pfad?', 'How do you recognise an absolute path?'),
    o: [txt('Er beginnt mit /.', 'It starts with /.'), txt('Er endet mit einer Endung.', 'It ends with an ending.'), txt('Er enthält zwei Punkte.', 'It contains two dots.'), txt('Er ist besonders kurz.', 'It is especially short.')],
    s: txt('Der absolute Pfad beginnt an der Wurzel. Er gilt darum von jedem Ordner aus.', 'The absolute path starts at the root. So it is valid from every folder.'),
  },
  {
    q: txt('Zwei Dateien heißen beide bild.jpg. Geht das?', 'Two files are both called picture.jpg. Is that possible?'),
    o: [
      txt('Ja, in verschiedenen Ordnern.', 'Yes, in different folders.'),
      txt('Nein, jeder Name darf nur einmal vorkommen.', 'No, every name may appear only once.'),
      txt('Ja, auch im selben Ordner.', 'Yes, even in the same folder.'),
      txt('Nur, wenn der Inhalt gleich ist.', 'Only if the content is the same.'),
    ],
    s: txt('Ihre Pfade sind verschieden. Im selben Ordner wären die Pfade gleich, das ist nicht erlaubt.', 'Their paths are different. In the same folder the paths would be equal, which is not allowed.'),
  },
  {
    q: txt('Du benennst text.txt in text.jpg um. Was passiert?', 'You rename text.txt to text.jpg. What happens?'),
    o: [
      txt('Der Inhalt bleibt Text, ein Bildprogramm kann ihn nicht zeigen.', 'The content stays text, an image program cannot show it.'),
      txt('Aus dem Text wird ein Foto.', 'The text becomes a photo.'),
      txt('Die Datei wird gelöscht.', 'The file is deleted.'),
      txt('Die Datei wird kleiner.', 'The file gets smaller.'),
    ],
    s: txt('Die Endung sagt nur, welches Programm die Datei öffnen soll.', 'The ending only says which program should open the file.'),
  },
  {
    q: txt('Wozu sind Ordner da?', 'What are folders for?'),
    o: [
      txt('Sie ordnen Dateien, damit man sie wiederfindet.', 'They organise files so that you can find them again.'),
      txt('Sie machen Dateien kleiner.', 'They make files smaller.'),
      txt('Sie schützen vor Viren.', 'They protect against viruses.'),
      txt('Sie machen den Computer schneller.', 'They make the computer faster.'),
    ],
    s: txt('Ein Ordner packt oder schützt nichts, er ordnet nur.', 'A folder does not pack or protect anything, it only organises.'),
  },
]);

/* ---------------- Erhöhtes Niveau ---------------- */
type Trip = readonly [Tree, string, string];
/** Wege mit mindestens einem Schritt nach oben. */
const TRIPS: readonly Trip[] = [
  [S, 'n', 'h'],
  [S, 'm', 'v'],
  [G, 'd', 'b'],
  [S, 'e', 'c'],
  [S, 'i', 'f'],
  [G, 'k', 'x'],
  [S, 'b', 'a'],
  [G, 'g', '2'],
];
/** Relativen Pfad bestimmen. */
function kindRelative(rand: Rand, round: number): Draft {
  const [t, from, to] = TRIPS[round % TRIPS.length]!;
  const right = rel(t, from, to);
  const a = abs(t, from);
  const b = abs(t, to);
  const wrong = [both((l) => right[l].replace('../', '')), both((l) => `../${right[l]}`), both((l) => b[l].slice(1)), both((l) => `../${nameOf(t, to)[l]}`), both((l) => right[l].replace(/\.\.\//g, '/'))].filter(
    (w) => w.de.split('/')[0] !== '' && resolve(t, from, w.de, 'de') !== to,
  );
  const { up, down } = route(t, from, to);
  return {
    question: txt(`Du bist in ${a.de}. Welcher relative Pfad führt zu ${b.de}?`, `You are in ${a.en}. Which relative path leads to ${b.en}?`),
    ...fourOf(right, [...wrong, both((l) => nameOf(t, to)[l]), both((l) => `../../../${nameOf(t, to)[l]}`)], rand),
    solution: txt(`${up.length}-mal nach oben, dann ${down.map((n) => n.name.de).join(', ')}: ${right.de}`, `${up.length === 1 ? 'Once' : `${up.length} times`} up, then ${down.map((n) => n.name.en).join(', ')}: ${right.en}`),
  };
}
/** Neuer Pfad nach dem Verschieben eines Ordners. */
function kindMove(rand: Rand, round: number): Draft {
  const [t, id, to, file] = (
    [
      [S, 'b', 'l', 'h'],
      [S, 'i', 'o', 'k'],
      [G, 'g', 'k', 'h'],
      [S, 'e', 'b', 't'],
      [G, 'd', ROOT, '1'],
      [S, 'n', 's', 'p'],
    ] as const
  )[round % 6]!;
  const after = transfer(t, id, to, false);
  const right = abs(after, file);
  const old = abs(t, file);
  const target = abs(t, to);
  const base = (l: 'de' | 'en') => (target[l] === '/' ? '' : target[l]);
  return {
    question: txt(`Der Ordner ${abs(t, id).de} wird nach ${target.de} verschoben. Wie heißt der neue Pfad von ${old.de}?`, `The folder ${abs(t, id).en} is moved to ${target.en}. What is the new path of ${old.en}?`),
    ...fourOf(right, [old, both((l) => `${base(l)}/${nameOf(t, file)[l]}`), both((l) => `${base(l)}${old[l]}`), both((l) => `${right[l].slice(1)}`)], rand),
    solution: txt(`Nur der Anfang ändert sich: Der Ordner liegt jetzt in ${target.de}. Im Inneren bleibt alles gleich.`, `Only the beginning changes: the folder now lies in ${target.en}. Everything inside stays the same.`),
  };
}
/** Ein Pfad mit Umwegen. */
const DETOURS: readonly (readonly [Tree, Txt])[] = [
  [S, txt('/schule/../musik/lied.mp3', '/school/../music/song.mp3')],
  [S, txt('/fotos/ferien/../klasse.jpg', '/photos/holiday/../class.jpg')],
  [G, txt('/spiel/level/../grafik/held.png', '/game/levels/../graphics/hero.png')],
  [S, txt('/schule/bio/bilder/../../mathe/formeln.pdf', '/school/biology/pictures/../../maths/formulas.pdf')],
  [G, txt('/sicherung/../spiel/start.exe', '/backup/../game/start.exe')],
  [S, txt('/musik/band/../../fotos/klasse.jpg', '/music/band/../../photos/class.jpg')],
];
function kindDetour(rand: Rand, round: number): Draft {
  const [t, path] = DETOURS[round % DETOURS.length]!;
  const goal = resolve(t, ROOT, path.de, 'de')!;
  const right = abs(t, goal);
  const others = shuffle(
    t.filter((n) => !n.folder && n.id !== goal),
    rand,
  );
  return {
    question: txt(`Wie lautet der kürzeste absolute Pfad für ${path.de}?`, `What is the shortest absolute path for ${path.en}?`),
    ...fourOf(right, [both((l) => path[l].replace(/\/\.\./g, '')), both((l) => `/${nameOf(t, goal)[l]}`), ...others.map((n) => abs(t, n.id))], rand),
    solution: txt(`Jedes .. hebt den Ordner davor auf. Übrig bleibt ${right.de}`, `Every .. cancels the folder before it. What remains is ${right.en}`),
  };
}
/** Zahl der Schritte nach oben. */
function kindUps(rand: Rand, round: number): Draft {
  const list: readonly Trip[] = [
    [S, 'i', 'a'],
    [S, 'n', 'u'],
    [G, 'd', 'z'],
    [S, 'i', 'k'],
    [S, 'e', 'g'],
    [S, 'i', 'u'],
    [G, 'g', '1'],
    [S, 'i', 't'],
  ];
  // Wege ganz ohne Schritt nach oben wären keine Rechenaufgabe
  const [t, from, to] = list.filter(([tree, a, b]) => route(tree, a, b).up.length > 0)[round % 6]!;
  const { up, top } = route(t, from, to);
  const a = abs(t, from);
  const b = abs(t, to);
  void rand;
  return {
    question: txt(`Wie oft steht .. im kürzesten relativen Pfad vom Ordner ${a.de} zur Datei ${b.de}?`, `How many times does .. appear in the shortest relative path from the folder ${a.en} to the file ${b.en}?`),
    answer: up.length,
    solution: txt(
      `Der gemeinsame Ordner ist ${abs(t, top.id).de}. Bis dorthin geht es ${up.length}-mal nach oben: ${rel(t, from, to).de}`,
      `The common folder is ${abs(t, top.id).en}. Up to there it takes ${up.length} ${up.length === 1 ? 'step' : 'steps'}: ${rel(t, from, to).en}`,
    ),
  };
}
/** Regelmäßiger Baum: Ordner auf jeder Ebene zählen. */
function kindGrow(rand: Rand, round: number): Draft {
  const [k, d] = (
    [
      [3, 2],
      [2, 3],
      [4, 2],
      [5, 2],
      [2, 4],
      [3, 3],
    ] as const
  )[round % 6]!;
  const files = pick([1, 2, 3], rand);
  const folders = k ** d;
  const levels = Array.from({ length: d }, () => k).join(' · ');
  return {
    question: txt(
      `In der Wurzel liegen ${k} Ordner. In jedem liegen wieder ${k} Ordner${d > 2 ? `, und so weiter bis zur Tiefe ${d}` : ''}. In jedem Ordner der Tiefe ${d} ${files === 1 ? 'liegt 1 Datei' : `liegen ${files} Dateien`}. Wie viele Dateien sind das?`,
      `The root contains ${k} folders. Each of them again contains ${k} folders${d > 2 ? `, and so on down to depth ${d}` : ''}. Every folder at depth ${d} contains ${files === 1 ? '1 file' : `${files} files`}. How many files is that?`,
    ),
    answer: folders * files,
    solution: txt(`${levels} = ${folders} Ordner in der Tiefe ${d}, mal ${files} ergibt ${folders * files}.`, `${levels} = ${folders} folders at depth ${d}, times ${files} makes ${folders * files}.`),
  };
}
const kindExpert = fact([
  {
    q: txt('Ein Ordner mit Webseite und Bildern zieht um. Welche Verweise im Inneren stimmen weiter?', 'A folder with a web page and pictures is moved. Which links inside still work?'),
    o: [
      txt('Relative Verweise innerhalb des Ordners.', 'Relative links within the folder.'),
      txt('Absolute Verweise.', 'Absolute links.'),
      txt('Keine, alle sind kaputt.', 'None, all are broken.'),
      txt('Nur Verweise auf Dateien mit kurzem Namen.', 'Only links to files with a short name.'),
    ],
    s: txt('Der Weg von der Seite zum Bild ist noch derselbe. Der absolute Pfad nennt dagegen den alten Ort.', 'The way from the page to the picture is still the same. The absolute path however names the old place.'),
  },
  {
    q: txt('Welche Schreibweise gehört zu Windows?', 'Which notation belongs to Windows?'),
    o: [txt('C:\\schule\\bio\\hund.jpg', 'C:\\school\\biology\\dog.jpg'), txt('/schule/bio/hund.jpg', '/school/biology/dog.jpg'), txt('~schule~bio~hund.jpg', '~school~biology~dog.jpg'), txt('schule > bio > hund', 'school > biology > dog')],
    s: txt('Windows beginnt mit einem Laufwerk wie C: und trennt mit \\. Die Idee ist dieselbe.', 'Windows starts with a drive such as C: and separates with \\. The idea is the same.'),
  },
  {
    q: txt('Du verschiebst einen großen Film in einen anderen Ordner auf derselben Festplatte. Warum geht das so schnell?', 'You move a big film to another folder on the same hard drive. Why is that so fast?'),
    o: [
      txt('Meist wird nur der Eintrag im Baum geändert.', 'Usually only the entry in the tree is changed.'),
      txt('Der Film wird vorher verkleinert.', 'The film is made smaller first.'),
      txt('Es wird nur die Hälfte verschoben.', 'Only half of it is moved.'),
      txt('Der Film wird gelöscht und neu gedreht.', 'The film is deleted and shot again.'),
    ],
    s: txt(
      'Die Daten bleiben liegen, nur der Platz im Baum ist neu. Beim Kopieren müssen alle Daten noch einmal geschrieben werden.',
      'The data stay where they are, only the place in the tree is new. When copying, all data normally have to be written again.',
    ),
  },
  {
    q: txt('Du bekommst urlaub.jpg.exe per Mail. Was stimmt?', 'You get holiday.jpg.exe by email. What is true?'),
    o: [
      txt('Es ist ein Programm, nicht öffnen!', 'It is a program, do not open it!'),
      txt('Es ist ein Foto, das man gefahrlos ansehen kann.', 'It is a photo that can be viewed safely.'),
      txt('Es ist Foto und Programm zugleich.', 'It is a photo and a program at once.'),
      txt('Die Datei ist leer.', 'The file is empty.'),
    ],
    s: txt('Nur die letzte Endung zählt. Manche Systeme blenden sie aus, das nutzen Betrüger.', 'Only the last ending counts. Some systems hide it, and fraudsters exploit that.'),
  },
  {
    q: txt('Welche Aussage über die Pfade einer Datei stimmt?', 'Which statement about the paths of a file is true?'),
    o: [
      txt('Der absolute Pfad ist überall gleich, der relative hängt vom Startordner ab.', 'The absolute path is the same everywhere, the relative one depends on the starting folder.'),
      txt('Beide Pfade sind immer gleich lang.', 'Both paths always have the same length.'),
      txt('Der relative Pfad beginnt immer mit einem Schrägstrich.', 'The relative path always starts with a slash.'),
      txt('Der absolute Pfad ändert sich, wenn man den Ordner wechselt.', 'The absolute path changes when you change to another folder.'),
    ],
    s: txt('Wer in einen anderen Ordner wechselt, verändert die Datei und ihren Ort nicht.', 'Changing to another folder does not change the file or its place.'),
  },
]);

const MAKERS: readonly Maker[] = [kindCount, kindAbsolute, kindType, kindUp, kindDepth, kindFacts, kindRelative, kindMove, kindDetour, kindUps, kindGrow, kindExpert];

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
/** Für die Tests: Einträge eines Baums nach dem Namen. */
export const findByName = (t: Tree, name: string): Node | undefined => t.find((n) => n.name.de === name);
