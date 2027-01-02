/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Inhalte wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';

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

/* ---------------- Kleine Webs aus Buchstaben ---------------- */
/** Links je Seite: „A → B C“. */
export type LetterWeb = readonly string[];
const WEBS: readonly LetterWeb[] = [
  ['A → B C', 'B → D', 'C → A', 'D → B', 'E → A'],
  ['A → B', 'B → C', 'C → B', 'D → C', 'E → D'],
  ['A → C D', 'B → A', 'C → D E', 'D → A', 'E → C'],
  ['A → B C D', 'B → A', 'C → E', 'D → A', 'E → A', 'F → A E'],
];
/** Dasselbe Web mit vertauschten Buchstaben; A bleibt der Start. */
export function relabel(web: LetterWeb, rand: Rand): LetterWeb {
  const names = web.map((l) => l[0]!);
  const to = ['A', ...shuffle(names.slice(1), rand)];
  return web.map((l) => l.replace(/[A-Z]/g, (c) => to[names.indexOf(c)]!)).sort();
}
export function readWeb(web: LetterWeb): Record<string, string[]> {
  return Object.fromEntries(
    web.map((l) => {
      const [from, to] = l.split(' → ');
      return [from!, to!.split(' ')];
    }),
  );
}
/** Reihenfolge, in der ein Crawler mit Warteschlange die Seiten ab A besucht. */
export function visit(web: LetterWeb): string[] {
  const links = readWeb(web);
  const out = ['A'];
  for (let i = 0; i < out.length; i++) for (const b of links[out[i]!]!) if (!out.includes(b)) out.push(b);
  return out;
}

/* ---------------- Grundniveau ---------------- */
const TERMS: readonly Fact[] = [
  {
    q: txt('Welcher Teil einer Suchmaschine folgt den Links von Seite zu Seite?', 'Which part of a search engine follows the links from page to page?'),
    o: [txt('der Crawler', 'the crawler'), txt('der Index', 'the index'), txt('das Suchfeld', 'the search box'), txt('der Bildschirm', 'the screen')],
    s: txt('Crawler heißt so viel wie Krabbler: Er hangelt sich von Link zu Link.', 'A crawler creeps through the web from link to link.'),
  },
  {
    q: txt('Was steht im Index einer Suchmaschine?', 'What does the index of a search engine hold?'),
    o: [
      txt('zu jedem Wort die Seiten, auf denen es steht', 'for every word the pages it is on'),
      txt('nur die Namen der Suchenden', 'only the names of the people searching'),
      txt('alle Bilder des Internets', 'all pictures of the internet'),
      txt('die schönsten Seiten', 'the most beautiful pages'),
    ],
    s: txt('Der Index ist wie das Stichwortverzeichnis hinten im Buch.', 'The index is like the index at the back of a book.'),
  },
  {
    q: txt('Du suchst etwas. Was durchsucht die Suchmaschine in diesem Moment?', 'You search for something. What does the search engine look through at that moment?'),
    o: [
      txt('ihren vorbereiteten Index', 'its index, prepared beforehand'),
      txt('alle Seiten im Internet, eine nach der anderen', 'all pages on the internet, one after another'),
      txt('nur deinen Computer', 'only your computer'),
      txt('gar nichts, die Antwort ist zufällig', 'nothing, the answer is random'),
    ],
    s: txt('Alle Seiten neu zu lesen würde viel zu lange dauern. Der Index ist schon fertig.', 'Reading all pages again would take far too long. The index is ready.'),
  },
];
function kindFollow(rand: Rand, round: number): Draft {
  const web = relabel(WEBS[round % WEBS.length]!, rand);
  const seen = visit(web);
  return {
    question: txt('Der Crawler beginnt bei Seite A und folgt allen Links. Wie viele Seiten kennt er am Ende (A zählt mit)?', 'The crawler starts at page A and follows all links. How many pages does it know in the end (A counts)?'),
    figure: web,
    answer: seen.length,
    solution: txt(`Gefunden werden ${seen.join(', ')}. Das sind ${seen.length}. Wohin kein Weg führt, das bleibt unbekannt.`, `It finds ${seen.join(', ')}. That makes ${seen.length}. Pages without a way to them stay unknown.`),
  };
}
interface MiniIndex {
  words: readonly Txt[];
  pages: readonly (readonly number[])[];
}
const INDEXES: readonly MiniIndex[] = [
  {
    words: [txt('apfel', 'apple'), txt('birne', 'pear'), txt('kuchen', 'cake'), txt('rezept', 'recipe')],
    pages: [
      [1, 3, 4],
      [2, 3],
      [1, 4, 5],
      [1, 2, 4],
    ],
  },
  {
    words: [txt('ball', 'ball'), txt('regel', 'rule'), txt('spiel', 'game'), txt('verein', 'club')],
    pages: [
      [1, 2, 5],
      [2, 4],
      [1, 2, 4, 6],
      [3, 5, 6],
    ],
  },
  { words: [txt('mond', 'moon'), txt('rakete', 'rocket'), txt('sonne', 'sun'), txt('stern', 'star')], pages: [[2, 3, 6], [3], [1, 2, 5, 6], [1, 4, 6]] },
];
const indexFigure = (m: MiniIndex): Txt[] => m.words.map((w, i) => txt(`${w.de.padEnd(7)}: ${m.pages[i]!.join(', ')}`, `${w.en.padEnd(7)}: ${m.pages[i]!.join(', ')}`));
function kindLookup(rand: Rand, round: number): Draft {
  const m = INDEXES[round % INDEXES.length]!;
  const k = between(rand, 0, m.words.length - 1);
  const w = m.words[k]!;
  const n = m.pages[k]!.length;
  return {
    question: txt(`Das ist ein Index. Auf wie vielen Seiten steht das Wort „${w.de}“?`, `This is an index. On how many pages is the word “${w.en}”?`),
    figure: indexFigure(m),
    answer: n,
    solution:
      n === 1
        ? txt(`Hinter dem Wort steht nur die Seitennummer ${m.pages[k]![0]}. Das ist 1 Seite.`, `After the word there is only the page number ${m.pages[k]![0]}. That makes 1 page.`)
        : txt(`Hinter dem Wort stehen die Seitennummern ${m.pages[k]!.join(', ')}. Das sind ${n}.`, `After the word come the page numbers ${m.pages[k]!.join(', ')}. That makes ${n}.`),
  };
}
function pickTwo(m: MiniIndex, rand: Rand): [number, number] {
  const [a, b] = shuffle(
    m.words.map((_, i) => i),
    rand,
  );
  return [Math.min(a!, b!), Math.max(a!, b!)];
}
function kindBoth(rand: Rand, round: number): Draft {
  const m = INDEXES[round % INDEXES.length]!;
  const [a, b] = pickTwo(m, rand);
  const hit = m.pages[a]!.filter((n) => m.pages[b]!.includes(n));
  const q = (l: 'de' | 'en') => `${m.words[a]![l]} ${m.words[b]![l]}`;
  return {
    question: txt(`Jemand sucht „${q('de')}“. Gezeigt werden nur Seiten mit beiden Wörtern. Wie viele sind das?`, `Someone searches “${q('en')}”. Only pages with both words are shown. How many are there?`),
    figure: indexFigure(m),
    answer: hit.length,
    solution: txt(hit.length ? `In beiden Listen ${hit.length === 1 ? 'steht' : 'stehen'}: ${hit.join(', ')}.` : 'Keine Nummer steht in beiden Listen. Es gibt 0 Treffer.', hit.length ? `In both lists: ${hit.join(', ')}.` : 'No number is in both lists. There are 0 hits.'),
  };
}
const RESULTS: readonly Fact[] = [
  {
    q: txt('Ganz oben in einer Ergebnisliste steht „Anzeige“. Was bedeutet das?', 'At the very top of a list of results it says “Ad”. What does that mean?'),
    o: [
      txt('Jemand hat für diesen Platz bezahlt.', 'Someone paid for this place.'),
      txt('Die Seite ist besonders zuverlässig.', 'The page is especially reliable.'),
      txt('Die Polizei hat die Seite angezeigt.', 'The police reported the page.'),
      txt('Die Seite ist ganz neu.', 'The page is brand new.'),
    ],
    s: txt('Werbung muss gekennzeichnet sein. Sie steht nicht oben, weil sie am besten passt.', 'Advertising has to be marked. It is not on top because it fits best.'),
  },
  {
    q: txt('Eine Seite steht auf Platz 1. Was weißt du dann sicher?', 'A page is in first place. What do you know for certain?'),
    o: [
      txt('Sie hat nach den Regeln der Suchmaschine die meisten Punkte.', 'By the rules of the search engine it has the most points.'),
      txt('Alles auf der Seite stimmt.', 'Everything on the page is true.'),
      txt('Sie ist die älteste Seite.', 'It is the oldest page.'),
      txt('Die Seite wurde von Menschen geprüft.', 'People have checked the page.'),
    ],
    s: txt('Ein Programm misst Merkmale wie Wörter und Links. Ob der Inhalt stimmt, musst du selbst prüfen.', 'A program measures features such as words and links. Whether the content is true you have to check yourself.'),
  },
  {
    q: txt('Du findest deine neue Website in keiner Suchmaschine. Keine andere Seite verlinkt sie. Woran liegt das wohl?', 'You find your new website in no search engine. No other page links to it. What is the likely reason?'),
    o: [
      txt('Kein Crawler hat einen Weg dorthin gefunden.', 'No crawler has found a way there.'),
      txt('Neue Seiten sind verboten.', 'New pages are forbidden.'),
      txt('Sie hat zu viele Bilder.', 'It has too many pictures.'),
      txt('Suchmaschinen zeigen nur Seiten aus Papier.', 'Search engines only show pages made of paper.'),
    ],
    s: txt('Crawler folgen Links. Man kann eine Seite bei Suchmaschinen aber auch selbst anmelden.', 'Crawlers follow links. But you can also register a page with a search engine yourself.'),
  },
];
function kindOrder(rand: Rand, round: number): Draft {
  const web = relabel(WEBS[(round + 2) % WEBS.length]!, rand);
  const seen = visit(web);
  // Manche Webs geben nur drei erreichbare Seiten her
  const at = Math.min(2 + (round % 2), seen.length - 1);
  const letters = Object.keys(readWeb(web));
  return {
    question: txt(
      `Der Crawler beginnt bei A. Neue Links hängt er hinten an seine Warteliste, in der Reihenfolge, in der sie dastehen. Welche Seite besucht er an Stelle ${at + 1}?`,
      `The crawler starts at A. It adds new links to the end of its waiting list, in the order they are written. Which page does it visit as number ${at + 1}?`,
    ),
    figure: web,
    options: letters.map(same),
    answer: letters.indexOf(seen[at]!),
    solution: txt(`Die Reihenfolge ist ${seen.join(', ')}.`, `The order is ${seen.join(', ')}.`),
  };
}

/* ---------------- Erhöhtes Niveau ---------------- */
function kindInlinks(rand: Rand, round: number): Draft {
  const web = relabel(WEBS[(round + 1) % WEBS.length]!, rand);
  const links = readWeb(web);
  const names = Object.keys(links);
  const goal = names[between(rand, 0, names.length - 1)]!;
  const from = names.filter((n) => links[n]!.includes(goal));
  return {
    question: txt(`Wie viele Seiten verlinken auf Seite ${goal}?`, `How many pages link to page ${goal}?`),
    figure: web,
    answer: from.length,
    solution: from.length
      ? txt(`${goal} steht rechts vom Pfeil bei: ${from.join(', ')}. ${from.length === 1 ? 'Das ist 1 Seite' : `Das sind ${from.length}`}.`, `${goal} is to the right of the arrow at: ${from.join(', ')}. That makes ${from.length === 1 ? '1 page' : from.length}.`)
      : txt(`${goal} steht nirgends rechts vom Pfeil, also 0.`, `${goal} is nowhere to the right of an arrow, so 0.`),
  };
}
function kindEither(rand: Rand, round: number): Draft {
  const m = INDEXES[(round + 1) % INDEXES.length]!;
  const [a, b] = pickTwo(m, rand);
  const hit = [...new Set([...m.pages[a]!, ...m.pages[b]!])].sort((x, y) => x - y);
  return {
    question: txt(`Gesucht: ${m.words[a]!.de} ODER ${m.words[b]!.de}. Wie viele Seiten sind Treffer?`, `Search: ${m.words[a]!.en} OR ${m.words[b]!.en}. How many pages are hits?`),
    figure: indexFigure(m),
    answer: hit.length,
    solution: txt(`Mindestens ein Wort steht auf ${hit.join(', ')}. Doppelte Nummern zählen nur einmal, also ${hit.length}.`, `At least one word is on ${hit.join(', ')}. Double numbers count only once, so ${hit.length}.`),
  };
}
/** Punkte aus Wörtern, Titel und Links. */
export const points = (words: number, title: boolean, links: number, w: readonly [number, number, number]): number => words * w[0] + (title ? w[1] : 0) + links * w[2];
function kindScore(rand: Rand): Draft {
  const w: [number, number, number] = [between(rand, 1, 3), between(rand, 3, 6), between(rand, 1, 4)];
  const words = between(rand, 1, 5);
  const links = between(rand, 1, 6);
  const title = rand() < 0.5;
  const p = points(words, title, links, w);
  return {
    question: txt('Wie viele Punkte bekommt die Seite?', 'How many points does the page get?'),
    figure: [
      txt(`je Vorkommen: ${w[0]}`, `per occurrence: ${w[0]}`),
      txt(`Wort im Titel: ${w[1]}`, `word in title: ${w[1]}`),
      txt(`je Link zur Seite: ${w[2]}`, `per link to page: ${w[2]}`),
      '',
      txt(`Wort steht ${words}× da`, `word is there ${words}×`),
      txt(`im Titel: ${title ? 'ja' : 'nein'}`, `in title: ${title ? 'yes' : 'no'}`),
      txt(`Links zur Seite: ${links}`, `links to page: ${links}`),
    ],
    answer: p,
    solution: txt(`${words} · ${w[0]} + ${title ? w[1] : 0} + ${links} · ${w[2]} = ${p}`, `${words} · ${w[0]} + ${title ? w[1] : 0} + ${links} · ${w[2]} = ${p}`),
  };
}
export interface Rival {
  words: number;
  links: number;
}
function kindWinner(rand: Rand): Draft {
  // Vier Seiten; Gewicht so gewählt, dass es genau eine Siegerin gibt
  for (;;) {
    const list: Rival[] = Array.from({ length: 4 }, () => ({ words: between(rand, 1, 9), links: between(rand, 0, 6) }));
    const w = between(rand, 2, 4);
    const score = list.map((x) => x.words + x.links * w);
    const top = Math.max(...score);
    const mostWords = Math.max(...list.map((x) => x.words));
    const best = score.indexOf(top);
    // Gewinnen soll nicht einfach die Seite mit den meisten Wörtern
    if (score.filter((x) => x === top).length > 1 || list[best]!.words === mostWords) continue;
    const names = ['A', 'B', 'C', 'D'];
    return {
      question: txt(`Jedes Vorkommen zählt 1 Punkt, jeder Link zur Seite ${w} Punkte. Welche Seite steht oben?`, `Every occurrence counts 1 point, every link to the page ${w} points. Which page is on top?`),
      figure: list.map((x, i) => txt(`${names[i]}: ${x.words} ${x.words === 1 ? 'Wort' : 'Wörter'}, ${x.links} ${x.links === 1 ? 'Link' : 'Links'}`, `${names[i]}: ${x.words} ${x.words === 1 ? 'word' : 'words'}, ${x.links} ${x.links === 1 ? 'link' : 'links'}`)),
      options: names.map(same),
      answer: best,
      solution: txt(`Punkte: ${names.map((n, i) => `${n} ${score[i]}`).join(', ')}.`, `Points: ${names.map((n, i) => `${n} ${score[i]}`).join(', ')}.`),
    };
  }
}
function kindShare(rand: Rand, round: number): Draft {
  const out = between(rand, 2, 5);
  const part = between(rand, 2, 9);
  if (round % 2 === 0)
    return {
      question: txt(
        `Eine Seite hat das Gewicht ${out * part} und verlinkt auf ${out} Seiten. Sie verteilt ihr Gewicht gleichmäßig. Wie viel bekommt jede davon?`,
        `A page has the weight ${out * part} and links to ${out} pages. It shares its weight equally. How much does each of them get?`,
      ),
      answer: part,
      solution: txt(`${out * part} : ${out} = ${part}`, `${out * part} ÷ ${out} = ${part}`),
    };
  const other = between(rand, 2, 12);
  return {
    question: txt(
      `Auf Seite X verlinken zwei Seiten. Die erste hat Gewicht ${out * part} und ${out} Links, die zweite Gewicht ${other} und nur einen Link. Wie viel bekommt X zusammen?`,
      `Two pages link to page X. The first has weight ${out * part} and ${out} links, the second has weight ${other} and only one link. How much does X get in total?`,
    ),
    answer: part + other,
    solution: txt(`${out * part} : ${out} + ${other} = ${part + other}`, `${out * part} ÷ ${out} + ${other} = ${part + other}`),
  };
}
const CRITICAL: readonly Fact[] = [
  {
    q: txt('Jemand schreibt 100-mal „billig“ auf seine Seite. Warum hilft das heute kaum noch?', 'Someone writes “cheap” 100 times on their page. Why does this hardly help today?'),
    o: [
      txt('Suchmaschinen werten auch Links und viele andere Merkmale aus.', 'Search engines also evaluate links and many other features.'),
      txt('Der Index hat nur Platz für 99 Wörter.', 'The index only has room for 99 words.'),
      txt('Das Wort „billig“ ist im Internet verboten.', 'The word “cheap” is forbidden on the internet.'),
      txt('Crawler können nicht zählen.', 'Crawlers cannot count.'),
    ],
    s: txt('Bloßes Wiederholen gilt als Trick und kann eine Seite sogar nach hinten schieben.', 'Mere repetition counts as a trick and can even push a page down.'),
  },
  {
    q: txt('Zwei Personen suchen dasselbe Wort und sehen verschiedene Ergebnisse. Was kann der Grund sein?', 'Two people search the same word and see different results. What can be the reason?'),
    o: [
      txt('Ort, Sprache oder frühere Suchen fließen mit ein.', 'Place, language or earlier searches play a part.'),
      txt('Eine der beiden Personen tippt zu schnell.', 'One of the two types too fast.'),
      txt('Der Index wird bei jeder Suche ausgelost.', 'The index is drawn by lot for every search.'),
      txt('Ergebnisse hängen von der Farbe des Geräts ab.', 'Results depend on the colour of the device.'),
    ],
    s: txt('Viele Suchmaschinen passen Ergebnisse an. Das kann nützlich sein, verengt aber den Blick.', 'Many search engines adapt results. That can be useful, but it narrows the view.'),
  },
  {
    q: txt('Welche Suche findet am ehesten Seiten über die Pflege von Meerschweinchen?', 'Which search most likely finds pages about looking after guinea pigs?'),
    o: [txt('meerschweinchen pflege', 'guinea pig care'), txt('tier', 'animal'), txt('was soll ich denn bitte jetzt tun', 'what should I please do now'), txt('schwein', 'pig')],
    s: txt('Wenige, treffende Wörter schränken die Treffer am besten ein.', 'A few fitting words narrow down the hits best.'),
  },
  {
    q: txt('Der Betreiber einer Website will nicht, dass eine Seite im Index landet. Was kann er tun?', 'The owner of a website does not want a page to get into the index. What can they do?'),
    o: [
      txt('Crawlern in einer Datei mitteilen, dass sie die Seite auslassen sollen', 'Tell crawlers in a file to leave out the page'),
      txt('Die Seite in einer anderen Farbe gestalten', 'Design the page in a different colour'),
      txt('Mehr Links auf die Seite setzen', 'Put more links to the page'),
      txt('Den Titel in Großbuchstaben schreiben', 'Write the title in capital letters'),
    ],
    s: txt('Das ist nur eine Bitte. Wirklich Geheimes gehört hinter ein Passwort oder gar nicht ins Netz.', 'It is only a request. Real secrets belong behind a password or not on the web at all.'),
  },
];
const MAKERS: readonly Maker[] = [fact(TERMS), kindFollow, kindLookup, kindBoth, fact(RESULTS), kindOrder, kindInlinks, kindEither, kindScore, kindWinner, kindShare, fact(CRITICAL)];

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
