/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Inhalte wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { compute, matched, parseCss } from './css';
import { elementsOf, parse } from './dom';
import { relativePath } from './paths';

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
const same = (s: string): Txt => txt(s, s);
const between = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
/* ---------------- Grundniveau ---------------- */
const code = (s: string): Txt => same(s);
const TERMS: readonly Fact[] = [
  {
    q: txt('Welches Tag gehört zur wichtigsten Überschrift einer Seite?', 'Which tag belongs to the most important heading of a page?'),
    o: [code('<h1>'), code('<p>'), code('<li>'), code('<head>')],
    s: txt('h steht für heading, also Überschrift. h1 ist die oberste Ebene. <head> enthält dagegen Angaben über die Seite.', 'h stands for heading. h1 is the top level. <head>, however, holds information about the page.'),
  },
  {
    q: txt('Welches Tag steht um einen Absatz mit Text?', 'Which tag goes around a paragraph of text?'),
    o: [code('<p>'), code('<ul>'), code('<title>'), code('<img>')],
    s: txt('p steht für paragraph, also Absatz.', 'p stands for paragraph.'),
  },
  {
    q: txt('Welches Tag umschließt eine Liste mit Punkten?', 'Which tag encloses a list with bullets?'),
    o: [code('<ul>'), code('<ol>'), code('<li>'), code('<p>')],
    s: txt('ul ist eine Liste ohne Reihenfolge, ol eine nummerierte. li ist nur ein einzelner Punkt.', 'ul is a list without an order, ol a numbered one. li is only a single item.'),
  },
  {
    q: txt('Welches Tag macht aus einem Text einen Link?', 'Which tag turns a text into a link?'),
    o: [code('<a>'), code('<strong>'), code('<title>'), code('<h2>')],
    s: txt('a steht für anchor. Das Ziel steht im Attribut href.', 'a stands for anchor. The target is in the attribute href.'),
  },
  {
    q: txt('Was steht im Tag <title>?', 'What is inside the tag <title>?'),
    o: [
      txt('der Name der Seite im Reiter des Browsers', 'the name of the page in the browser tab'),
      txt('die große Überschrift auf der Seite', 'the big heading on the page'),
      txt('die Farbe der Seite', 'the colour of the page'),
      txt('der erste Absatz', 'the first paragraph'),
    ],
    s: txt('title steht im head und erscheint im Reiter. Die sichtbare Überschrift ist h1.', 'title is in the head and appears in the tab. The visible heading is h1.'),
  },
];
const VALID: readonly Fact[] = [
  {
    q: txt('Welche Zeile ist richtig geschrieben?', 'Which line is written correctly?'),
    o: [txt('<h1>Hallo</h1>', '<h1>Hello</h1>'), txt('<h1>Hallo<h1>', '<h1>Hello<h1>'), txt('<h1>Hallo<\\h1>', '<h1>Hello<\\h1>'), txt('h1 Hallo h1', 'h1 Hello h1')],
    s: txt('Das End-Tag hat einen Schrägstrich: </h1>.', 'The end tag has a slash: </h1>.'),
  },
  {
    q: txt('Welche Zeile ergibt einen Link zur Seite spiele.html?', 'Which line gives a link to the page games.html?'),
    o: [
      txt('<a href="spiele.html">Spiele</a>', '<a href="games.html">Games</a>'),
      txt('<a>spiele.html</a>', '<a>games.html</a>'),
      txt('<href>spiele.html</href>', '<href>games.html</href>'),
      txt('<a src="spiele.html">Spiele</a>', '<a src="games.html">Games</a>'),
    ],
    s: txt('Das Ziel steht im Attribut href, der sichtbare Text zwischen den Tags.', 'The target is in the attribute href, the visible text between the tags.'),
  },
  {
    q: txt('Welche Zeile zeigt ein Bild und nennt einen Ersatztext?', 'Which line shows a picture and gives an alternative text?'),
    o: [
      txt('<img src="see.jpg" alt="See im Winter">', '<img src="lake.jpg" alt="lake in winter">'),
      txt('<img href="see.jpg">', '<img href="lake.jpg">'),
      txt('<img>see.jpg</img>', '<img>lake.jpg</img>'),
      txt('<bild src="see.jpg">', '<picture src="lake.jpg">'),
    ],
    s: txt('src nennt die Datei. alt beschreibt das Bild für alle, die es nicht sehen.', 'src names the file. alt describes the picture for everyone who cannot see it.'),
  },
  {
    q: txt('Welche Liste ist richtig aufgebaut?', 'Which list is built correctly?'),
    o: [
      txt('<ul><li>rot</li><li>blau</li></ul>', '<ul><li>red</li><li>blue</li></ul>'),
      txt('<li><ul>rot</ul><ul>blau</ul></li>', '<li><ul>red</ul><ul>blue</ul></li>'),
      txt('<ul>rot, blau</ul>', '<ul>red, blue</ul>'),
      txt('<ul><li>rot</ul><li>blau</li>', '<ul><li>red</ul><li>blue</li>'),
    ],
    s: txt('Außen steht ul, darin für jeden Punkt ein li.', 'ul is on the outside, with one li inside for every item.'),
  },
];
const THINGS = [txt('Brot', 'bread'), txt('Käse', 'cheese'), txt('Äpfel', 'apples'), txt('Milch', 'milk'), txt('Tee', 'tea'), txt('Eier', 'eggs')] as const;
/** Listenpunkte im Quelltext zählen; ein Absatz außerhalb zählt nicht. */
function kindCount(rand: Rand): Draft {
  const n = between(rand, 2, 5);
  const items = shuffle(THINGS, rand).slice(0, n);
  const lines: Txt[] = [txt('<h2>Einkauf</h2>', '<h2>Shopping</h2>'), code('<ul>')];
  for (let i = 0; i < n; i += 2) {
    const two = items.slice(i, i + 2);
    lines.push(txt(two.map((x) => `<li>${x.de}</li>`).join(''), two.map((x) => `<li>${x.en}</li>`).join('')));
  }
  lines.push(code('</ul>'), txt('<p>Bitte heute!</p>', '<p>Today, please!</p>'));
  return {
    question: txt('Wie viele Listenpunkte zeigt der Browser?', 'How many list items does the browser show?'),
    figure: lines,
    answer: n,
    solution: txt(`Jedes <li> ist ein Punkt. Es sind ${n}. Zeilenumbrüche im Quelltext zählen nicht.`, `Every <li> is one item. There are ${n}. Line breaks in the source do not count.`),
  };
}
const TARGET_WORDS = [
  { tag: 'h1', name: txt('alle Hauptüberschriften', 'all main headings') },
  { tag: 'p', name: txt('alle Absätze', 'all paragraphs') },
  { tag: 'li', name: txt('alle Listenpunkte', 'all list items') },
  { tag: 'strong', name: txt('alle hervorgehobenen Wörter', 'all highlighted words') },
] as const;
const COLOURS = [
  { css: 'blue', name: txt('blau', 'blue') },
  { css: 'green', name: txt('grün', 'green') },
  { css: 'purple', name: txt('lila', 'purple') },
  { css: 'gray', name: txt('grau', 'grey') },
] as const;
/** Passende CSS-Regel wählen. */
function kindRule(rand: Rand): Draft {
  const [t, other] = shuffle(TARGET_WORDS, rand);
  const [c, d] = shuffle(COLOURS, rand);
  return {
    question: txt(`Welche Regel macht ${t!.name.de} ${c!.name.de}?`, `Which rule makes ${t!.name.en} ${c!.name.en}?`),
    ...choice([code(`${t!.tag} { color: ${c!.css}; }`), code(`${other!.tag} { color: ${c!.css}; }`), code(`${t!.tag} { color: ${d!.css}; }`), code(`color { ${t!.tag}: ${c!.css}; }`)], rand),
    solution: txt(`Zuerst steht, wen die Regel trifft (${t!.tag}), dann in Klammern die Eigenschaft und ihr Wert.`, `First comes who the rule hits (${t!.tag}), then in brackets the property and its value.`),
  };
}
const SITES = [
  { folder: txt('bilder', 'pictures'), file: txt('zoo.jpg', 'zoo.jpg') },
  { folder: txt('spiele', 'games'), file: txt('quiz.html', 'quiz.html') },
  { folder: txt('texte', 'texts'), file: txt('regeln.html', 'rules.html') },
] as const;
/** Weg in einen Unterordner. */
function kindInto(rand: Rand, round: number): Draft {
  const s = SITES[round % SITES.length]!;
  const both = (f: (l: 'de' | 'en') => string): Txt => txt(f('de'), f('en'));
  return {
    question: both((l) =>
      l === 'de'
        ? `Die Seite index.html liegt im Hauptordner. Die Datei ${s.file.de} liegt im Ordner ${s.folder.de}. Welcher Pfad führt von index.html dorthin?`
        : `The page index.html is in the main folder. The file ${s.file.en} is in the folder ${s.folder.en}. Which path leads there from index.html?`,
    ),
    figure: [code('index.html'), both((l) => `${s.folder[l]}/`), both((l) => `  ${s.file[l]}`)],
    ...choice([both((l) => relativePath('index.html', `${s.folder[l]}/${s.file[l]}`)), both((l) => s.file[l]), both((l) => `../${s.folder[l]}/${s.file[l]}`), both((l) => `${s.file[l]}/${s.folder[l]}`)], rand),
    solution: both((l) => (l === 'de' ? `Erst in den Ordner ${s.folder.de}, dann zur Datei: ${s.folder.de}/${s.file.de}.` : `First into the folder ${s.folder.en}, then to the file: ${s.folder.en}/${s.file.en}.`)),
  };
}
const ROLES: readonly Fact[] = [
  {
    q: txt(
      'Eine Website mit 50 Seiten soll eine andere Schriftfarbe bekommen. Alle Seiten nutzen dieselbe CSS-Datei. Was ist zu tun?',
      'A website with 50 pages is to get a different font colour. All pages use the same CSS file. What has to be done?',
    ),
    o: [
      txt('eine Regel in der CSS-Datei ändern', 'change one rule in the CSS file'),
      txt('alle 50 HTML-Dateien ändern', 'change all 50 HTML files'),
      txt('jedes Wort einzeln färben', 'colour every single word'),
      txt('die Bilder austauschen', 'replace the pictures'),
    ],
    s: txt('Inhalt und Gestaltung sind getrennt. Deshalb genügt eine Änderung an einer Stelle.', 'Content and design are separate. That is why one change in one place is enough.'),
  },
  {
    q: txt('Wofür ist HTML zuständig?', 'What is HTML responsible for?'),
    o: [txt('Inhalt und Struktur', 'content and structure'), txt('nur für Farben', 'only for colours'), txt('für das WLAN', 'for the wifi'), txt('für die Größe des Bildschirms', 'for the size of the screen')],
    s: txt('HTML sagt, was etwas ist: Überschrift, Absatz, Liste. Wie es aussieht, regelt CSS.', 'HTML says what something is: heading, paragraph, list. CSS controls what it looks like.'),
  },
  {
    q: txt('Ein Text soll eine Überschrift sein. Warum nimmt man <h1> und nicht nur große, fette Schrift?', 'A text is meant to be a heading. Why use <h1> and not just big, bold letters?'),
    o: [
      txt('Auch Vorleseprogramme und Suchmaschinen erkennen dann die Überschrift.', 'Screen readers and search engines then recognise the heading too.'),
      txt('Große Schrift ist in HTML verboten.', 'Big letters are forbidden in HTML.'),
      txt('<h1> lädt schneller als jeder andere Text.', '<h1> loads faster than any other text.'),
      txt('Nur <h1> kann man lesen.', 'Only <h1> can be read.'),
    ],
    s: txt('Das Tag trägt eine Bedeutung. Große Schrift allein sagt einem Programm nichts.', 'The tag carries a meaning. Big letters alone tell a program nothing.'),
  },
];
/* ---------------- Erhöhtes Niveau ---------------- */
const TREES: readonly (readonly string[])[] = [
  ['<ul>', '  <li>A <em>B</em></li>', '  <li>C</li>', '</ul>', '<p>D</p>'],
  ['<h1>A</h1>', '<p>B <strong>C</strong></p>', '<ol>', '  <li>D</li>', '</ol>'],
  ['<p>A <a href="b.html">B</a></p>', '<ul>', '  <li><strong>C</strong></li>', '</ul>'],
  ['<ol>', '  <li>A</li>', '  <li><a href="b.html">B</a></li>', '</ol>', '<h2>C</h2>'],
];
/** Elternelement im Baum finden. */
function kindParent(rand: Rand, round: number): Draft {
  const lines = TREES[round % TREES.length]!;
  const els = elementsOf(parse(lines.join('\n')).root).slice(1);
  const unique = els.filter((e) => els.filter((q) => q.tag === e.tag).length === 1);
  const e = unique[Math.floor(rand() * unique.length)]!;
  const others = ['body', 'ul', 'ol', 'li', 'p', 'h1', 'a', 'strong'].filter((t) => t !== e.parent!.tag && t !== e.tag);
  return {
    question: txt(`Welches Element ist das Elternelement von <${e.tag}>? Der Quelltext steht in <body>.`, `Which element is the parent of <${e.tag}>? The source is inside <body>.`),
    figure: lines,
    ...choice([code(e.parent!.tag), ...shuffle(others, rand).slice(0, 3).map(code)], rand),
    solution: txt(`Das Elternelement ist das nächste, das <${e.tag}> ganz umschließt: <${e.parent!.tag}>.`, `The parent is the closest element that encloses <${e.tag}> completely: <${e.parent!.tag}>.`),
  };
}
const NESTING: readonly Fact[] = [
  {
    q: txt('Welche Zeile ist richtig verschachtelt?', 'Which line is nested correctly?'),
    o: [
      txt('<p>Sehr <strong>gut</strong></p>', '<p>Very <strong>good</strong></p>'),
      txt('<p>Sehr <strong>gut</p></strong>', '<p>Very <strong>good</p></strong>'),
      txt('<strong><p>Sehr gut</strong></p>', '<strong><p>Very good</strong></p>'),
      txt('</p>Sehr <strong>gut<p>', '</p>Very <strong>good<p>'),
    ],
    s: txt('Was zuletzt geöffnet wurde, wird zuerst geschlossen. Das ist wie bei Klammern.', 'What was opened last is closed first. It is like brackets.'),
  },
  {
    q: txt('In einem Quelltext fehlt </strong>. Was zeigt der Browser?', 'In a source text </strong> is missing. What does the browser show?'),
    o: [
      txt('Der Text danach bleibt fett.', 'The text after it stays bold.'),
      txt('Die Seite bleibt leer.', 'The page stays empty.'),
      txt('Nur das Wort davor verschwindet.', 'Only the word before it disappears.'),
      txt('Der Computer stürzt ab.', 'The computer crashes.'),
    ],
    s: txt('Browser zeigen auch fehlerhaftes HTML. Ohne End-Tag gilt die Hervorhebung weiter.', 'Browsers show faulty HTML too. Without an end tag the highlighting goes on.'),
  },
  {
    q: txt('Was macht ein Browser mit dem erfundenen Tag <riesig>Hallo</riesig>?', 'What does a browser do with the made-up tag <huge>Hello</huge>?'),
    o: [
      txt('Er zeigt „Hallo“ ohne besondere Gestaltung.', 'It shows “Hello” without any special design.'),
      txt('Er macht „Hallo“ besonders groß.', 'It makes “Hello” especially big.'),
      txt('Er löscht den Text.', 'It deletes the text.'),
      txt('Er zeigt eine Fehlermeldung statt der Seite.', 'It shows an error message instead of the page.'),
    ],
    s: txt('Unbekannte Tags haben keine Bedeutung. Der Text bleibt trotzdem sichtbar.', 'Unknown tags have no meaning. The text stays visible anyway.'),
  },
];
/** Welche Farbe gewinnt? Gerechnet mit denselben Regeln wie die Ansicht „Gestaltung“. */
function kindCascade(rand: Rand, round: number): Draft {
  const [a, b, c, d] = shuffle(COLOURS, rand);
  const forms: ((l: 'de' | 'en') => string[])[] = [
    (l) => [`p { color: ${a!.css}; }`, `.${l === 'de' ? 'neu' : 'new'} { color: ${b!.css}; }`, `body { color: ${c!.css}; }`],
    (l) => [`.${l === 'de' ? 'neu' : 'new'} { color: ${a!.css}; }`, `p { color: ${b!.css}; }`, `body { color: ${c!.css}; }`],
    () => [`p { color: ${a!.css}; }`, `p { color: ${b!.css}; }`, `h1 { color: ${c!.css}; }`],
    () => [`body { color: ${a!.css}; }`, `h1 { color: ${b!.css}; }`, `li { color: ${c!.css}; }`],
  ];
  const css = forms[round % forms.length]!;
  const html = (l: 'de' | 'en') => (l === 'de' ? '<p class="neu">Hallo</p>' : '<p class="new">Hello</p>');
  const el = elementsOf(parse(html('de')).root)[1]!;
  const won = compute(parseCss(css('de').join('\n')), el, 'color').value;
  const right = COLOURS.find((x) => x.css === won)!;
  const why = [
    txt('Eine Klasse wiegt mehr als ein Tag-Name.', 'A class weighs more than a tag name.'),
    txt('Die Klasse gewinnt, obwohl die Regel für p später steht.', 'The class wins although the rule for p comes later.'),
    txt('Bei gleichem Gewicht gilt die spätere Regel.', 'With equal weight the later rule holds.'),
    txt('Keine Regel trifft p direkt. Die Farbe wird von body geerbt.', 'No rule hits p directly. The colour is inherited from body.'),
  ][round % forms.length]!;
  return {
    question: txt('Welche Farbe hat der Text? Diese Regeln gelten:', 'Which colour does the text have? These rules hold:'),
    figure: [...css('de').map((s, i) => txt(s, css('en')[i]!)), txt(html('de'), html('en'))],
    ...choice([right.name, ...[a, b, c, d].filter((x) => x !== right).map((x) => x!.name)], rand),
    solution: txt(`${why.de} Also ${right.name.de}.`, `${why.en} So ${right.name.en}.`),
  };
}
/** Weg über den übergeordneten Ordner. */
function kindUp(rand: Rand, round: number): Draft {
  const sites = [
    { from: ['tiere', 'animals', 'luna.html'], to: ['bilder', 'pictures', 'hund.jpg', 'dog.jpg'] },
    { from: ['teams', 'teams', 'rot.html'], to: ['', '', 'index.html', 'index.html'] },
    { from: ['rezepte', 'recipes', 'suppe.html'], to: ['tipps', 'tips', 'topf.html', 'pot.html'] },
  ] as const;
  const s = sites[round % sites.length]!;
  const k = (l: 'de' | 'en') => (l === 'de' ? 0 : 1);
  const from = (l: 'de' | 'en') => `${s.from[k(l)]}/${s.from[2]}`;
  const file = (l: 'de' | 'en') => s.to[2 + k(l)]!;
  const folder = (l: 'de' | 'en') => (s.to[0] ? `${s.to[k(l)]}/` : '');
  const target = (l: 'de' | 'en') => folder(l) + file(l);
  const both = (f: (l: 'de' | 'en') => string): Txt => txt(f('de'), f('en'));
  return {
    question: both((l) => (l === 'de' ? `Auf der Seite ${from(l)} steht ein Link zu ${target(l)}. Welcher Pfad ist richtig?` : `The page ${from(l)} has a link to ${target(l)}. Which path is right?`)),
    figure: s.to[0] ? [both((l) => `${s.from[k(l)]}/`), code(`  ${s.from[2]}`), both((l) => folder(l)), both((l) => `  ${file(l)}`)] : [code('index.html'), both((l) => `${s.from[k(l)]}/`), code(`  ${s.from[2]}`)],
    ...choice([both((l) => relativePath(from(l), target(l))), both((l) => (s.to[0] ? target(l) : `./${file(l)}`)), both((l) => `../../${target(l)}`), both((l) => `${from(l)}/${file(l)}`)], rand),
    solution: both((l) => (l === 'de' ? `Mit .. geht es aus dem Ordner ${s.from[0]} hinaus, dann weiter zu ${target(l)}.` : `With .. you leave the folder ${s.from[1]}, then go on to ${target(l)}.`)),
  };
}
const HIT_DOCS: readonly (readonly string[])[] = [
  ['<h1>A</h1>', '<p>B</p>', '<p class="x">C</p>', '<ul><li>D</li>', '<li class="x">E</li></ul>'],
  ['<h2 class="x">A</h2>', '<ul><li>B</li><li>C</li>', '<li class="x">D</li></ul>', '<p class="x">E</p>'],
  ['<p>A</p>', '<p>B <strong>C</strong></p>', '<p class="x">D</p>', '<h2>E</h2>'],
];
/** Wie viele Elemente trifft eine Regel? */
function kindHits(rand: Rand, round: number): Draft {
  const lines = HIT_DOCS[round % HIT_DOCS.length]!;
  const root = parse(lines.join('\n')).root;
  const choices = ['p', 'li', '.x', 'h1'];
  const sel = choices[(round + Math.floor(rand() * 3)) % choices.length]!;
  const n = matched(sel, root).length;
  const hint =
    sel === '.x'
      ? txt('Der Punkt steht für eine Klasse. Es zählen alle Elemente mit class="x".', 'The dot stands for a class. All elements with class="x" count.')
      : txt(`Es zählen alle Elemente mit dem Tag <${sel}>, mit und ohne Klasse.`, `All elements with the tag <${sel}> count, with or without a class.`);
  return {
    question: txt(`Wie viele Elemente trifft die Regel ${sel} { color: blue; }?`, `How many elements does the rule ${sel} { color: blue; } hit?`),
    figure: lines,
    answer: n,
    solution: txt(`${hint.de} ${n === 1 ? 'Das ist 1 Element' : `Das sind ${n}`}.`, `${hint.en} That makes ${n === 1 ? '1 element' : n}.`),
  };
}
const WEB: readonly Fact[] = [
  {
    q: txt('Was macht einen Text zum Hypertext?', 'What makes a text a hypertext?'),
    o: [
      txt('Links führen zu anderen Stellen und Seiten.', 'Links lead to other places and pages.'),
      txt('Er ist besonders lang.', 'It is especially long.'),
      txt('Er ist immer bunt.', 'It is always colourful.'),
      txt('Er ist nur auf Papier lesbar.', 'It can only be read on paper.'),
    ],
    s: txt('Hypertext liest man nicht nur der Reihe nach. Links verbinden Texte zu einem Netz.', 'You do not only read hypertext in order. Links connect texts to a web.'),
  },
  {
    q: txt('Wozu dient das Attribut alt bei einem Bild?', 'What is the attribute alt of a picture for?'),
    o: [
      txt('Es beschreibt das Bild, wenn man es nicht sehen kann.', 'It describes the picture when you cannot see it.'),
      txt('Es sagt, wie alt das Bild ist.', 'It says how old the picture is.'),
      txt('Es macht das Bild größer.', 'It makes the picture bigger.'),
      txt('Es schützt das Bild vor dem Kopieren.', 'It protects the picture from being copied.'),
    ],
    s: txt('alt kommt von alternative text. Vorleseprogramme lesen ihn vor, und er erscheint, wenn das Bild fehlt.', 'alt comes from alternative text. Screen readers read it out, and it appears when the picture is missing.'),
  },
  {
    q: txt('Du findest im Netz ein schönes Foto. Darfst du es auf deine Website stellen?', 'You find a nice photo on the web. May you put it on your website?'),
    o: [
      txt('Nur mit Erlaubnis oder passender Lizenz', 'Only with permission or a suitable licence'),
      txt('Ja, alles im Netz ist frei', 'Yes, everything on the web is free'),
      txt('Ja, wenn du die Datei umbenennst', 'Yes, if you rename the file'),
      txt('Ja, aber nur nachts', 'Yes, but only at night'),
    ],
    s: txt('Fotos sind urheberrechtlich geschützt. Bei Personen ist auch deren Zustimmung wichtig.', 'Photos are protected by copyright. If people are shown, their consent matters too.'),
  },
  {
    q: txt(
      'Das Element <strong> hat keine eigene Regel für color. body hat color: green. Welche Farbe hat der Text in <strong>?',
      'The element <strong> has no rule of its own for color. body has color: green. Which colour does the text in <strong> have?',
    ),
    o: [txt('grün, die Farbe wird vererbt', 'green, the colour is inherited'), txt('schwarz, wie immer', 'black, as always'), txt('gar keine', 'none at all'), txt('eine zufällige', 'a random one')],
    s: txt('Die Schriftfarbe geht vom Elternelement auf die Kinder über, wenn dort nichts anderes steht.', 'The font colour passes from the parent to the children if nothing else is set there.'),
  },
];
const MAKERS: readonly Maker[] = [fact(TERMS), fact(VALID), kindCount, kindRule, kindInto, fact(ROLES), kindParent, fact(NESTING), kindCascade, kindUp, kindHits, fact(WEB)];

/** Aufgabe Nr. n (ab 1): Arten 1–6 Grundniveau, 7–12 erhöhtes Niveau, dann von vorn. */
export function makeTask(n: number): Task {
  const k = Math.max(1, Math.floor(n));
  const kind = ((k - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(k * 7919 + 13);
  return { n: k, kind, level: kind <= BASIC ? 'basic' : 'advanced', figure: null, options: null, ...MAKERS[kind - 1]!(rand, Math.floor((k - 1) / TASK_COUNT)) };
}

/* ---------------- Prüfen ---------------- */
export type Verdict = 'ok' | 'wrong' | 'invalid';
export function checkTask(task: Task, answer: string): Verdict {
  const raw = answer.trim();
  if (!/^\d+$/.test(raw)) return 'invalid';
  const n = Number(raw);
  if (task.options) return n < 1 || n > task.options.length ? 'invalid' : n - 1 === task.answer ? 'ok' : 'wrong';
  return n === task.answer ? 'ok' : 'wrong';
}
