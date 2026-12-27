/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Text, Zahlen und Antworten werden aus den Texten der
 * gewählten Sprache berechnet (reproduzierbar über die Aufgabennummer).
 */
import { seededRandom } from '../../../sim-core';
import { TEXTS, type CorpusId, type Lang } from './corpora';
import { END, START, contexts, generate, isCopy, lookup, sentence, sentenceProb, temperature, tokens, topK, total, train, type Cand, type Model } from './model';

export const TASK_COUNT = 12;
export const MAX_TASK = 999;

export interface SmTask {
  n: number;
  /** Art der Aufgabe 1 … TASK_COUNT. */
  kind: number;
  level: 'basic' | 'advanced';
  question: string;
  /** Sätze des Textes, auf den sich die Frage bezieht. */
  lines: string[];
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: string[] | null;
  /** Bei Auswahl der Index der richtigen Antwort (0-basiert), sonst die gesuchte Zahl. */
  answer: number;
  /** Erlaubte Abweichung bei Zahlen. */
  tol: number;
  percent: boolean;
  solution: string;
}

type Rand = () => number;
type Base = Pick<SmTask, 'n' | 'kind' | 'level'>;
type Body = Omit<SmTask, keyof Base>;

const CORPORA: readonly CorpusId[] = ['wetter', 'rezept', 'maerchen', 'nachbarn'];

export function shuffled<T>(list: readonly T[], rand: Rand): T[] {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;
const int = (a: number, b: number, rand: Rand): number => a + Math.floor(rand() * (b - a + 1));

/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly string[], rand: Rand): { options: string[]; answer: number } {
  const options = shuffled(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}

/** Sätze eines Textes, in denen der Kontext vorkommt (in Textreihenfolge). */
export function linesWith(lang: Lang, id: CorpusId, context: readonly string[]): string[] {
  const key = ` ${context.join(' ')} `;
  return TEXTS[lang][id].filter((line) => ` ${line} `.includes(key));
}

interface Candidate {
  id: CorpusId;
  context: string[];
  lines: string[];
  cands: Cand[];
}

/** Alle Ein-Wort- oder Zwei-Wort-Kontexte (ohne Zeichen) mit ihren Folgewörtern. */
function pool(lang: Lang, order: number, min: number, maxLines = 8): Candidate[] {
  const out: Candidate[] = [];
  for (const id of CORPORA) {
    const m = train(TEXTS[lang][id], order);
    for (const info of contexts(m)) {
      if (info.context.includes(START) || info.total < min) continue;
      const lines = linesWith(lang, id, info.context);
      if (lines.length > maxLines) continue;
      // Auf den gezeigten Sätzen neu zählen: sie enthalten alle Fundstellen.
      const cands = train(lines, order).tables[order]!.get(info.context.join(' '))!;
      out.push({ id, context: info.context, lines, cands });
    }
  }
  return out;
}

const cache = new Map<string, Candidate[]>();
function cachedPool(lang: Lang, order: number, min: number, maxLines = 8): Candidate[] {
  const key = `${lang}|${order}|${min}|${maxLines}`;
  let list = cache.get(key);
  if (!list) cache.set(key, (list = pool(lang, order, min, maxLines)));
  return list;
}

function words(lang: Lang) {
  const t = (de: string, en: string) => (lang === 'de' ? de : en);
  const q = (w: string) => t(`„${w}“`, `“${w}”`);
  const name = (w: string) => (w === END ? t('Satzende', 'end of sentence') : w);
  const pct = (p: number) => `${String(Math.round(p * 1000) / 10).replace('.', lang === 'de' ? ',' : '.')}${lang === 'de' ? ' ' : ''}%`;
  const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
  return { t, q, name, pct, times };
}

/* ------------------------------------------------------------------ */
/* Grundniveau                                                         */
/* ------------------------------------------------------------------ */

function taskCount(lang: Lang, rand: Rand): Body {
  const { t, q, times } = words(lang);
  const c = pick(
    cachedPool(lang, 1, 3).filter((x) => x.cands.some((y) => y.word !== END)),
    rand,
  );
  const follower = pick(c.cands.filter((x) => x.word !== END), rand);
  const ctx = c.context.join(' ');
  return {
    question: t(`Wie oft folgt in diesen Sätzen auf ${q(ctx)} das Wort ${q(follower.word)}?`, `How often does ${q(follower.word)} follow ${q(ctx)} in these sentences?`),
    lines: c.lines,
    options: null,
    answer: follower.count,
    tol: 0,
    percent: false,
    solution: t(`Jede Stelle mit ${q(ctx)} suchen und das nächste Wort notieren. ${q(follower.word)} steht ${follower.count}-mal dahinter, insgesamt gibt es ${total(c.cands)} Fundstellen.`, `Find every place with ${q(ctx)} and note the next word. ${q(follower.word)} comes after it ${times(follower.count)}; there are ${total(c.cands)} matches in total.`),
  };
}

function taskMost(lang: Lang, rand: Rand): Body {
  const { t, q, name } = words(lang);
  const c = pick(
    cachedPool(lang, 1, 3).filter((x) => x.cands.length >= 2 && x.cands[0]!.count > x.cands[1]!.count),
    rand,
  );
  const best = c.cands[0]!;
  const others = shuffled(c.cands.slice(1).map((x) => name(x.word)), rand).slice(0, 3);
  for (const line of TEXTS[lang][c.id]) {
    if (others.length >= 3) break;
    const w = tokens(line)[0]!;
    if (!others.includes(w) && !c.cands.some((x) => x.word === w)) others.push(w);
  }
  const ctx = c.context.join(' ');
  return {
    question: t(`Welches Wort folgt in diesen Sätzen am häufigsten auf ${q(ctx)}?`, `Which word follows ${q(ctx)} most often in these sentences?`),
    lines: c.lines,
    ...choice([name(best.word), ...others], rand),
    tol: 0,
    percent: false,
    solution: t(`${c.cands.map((x) => `${name(x.word)} ${x.count}-mal`).join(', ')}. Am häufigsten: ${name(best.word)}.`, `${c.cands.map((x) => `${name(x.word)} ${x.count} ${x.count === 1 ? 'time' : 'times'}`).join(', ')}. Most frequent: ${name(best.word)}.`),
  };
}

function taskPercent(lang: Lang, rand: Rand): Body {
  const { t, q, pct, times } = words(lang);
  const c = pick(cachedPool(lang, 1, 3).filter((x) => x.cands.length >= 2), rand);
  const f = pick(c.cands, rand);
  const all = total(c.cands);
  const exact = (100 * f.count) / all;
  const ctx = c.context.join(' ');
  return {
    question: t(`Wie groß ist nach diesen Sätzen die Wahrscheinlichkeit, dass auf ${q(ctx)} ${f.word === END ? 'das Satzende' : `das Wort ${q(f.word)}`} folgt? (in Prozent, auf ganze Prozent gerundet)`, `According to these sentences, what is the probability that ${f.word === END ? 'the end of the sentence' : q(f.word)} follows ${q(ctx)}? (in percent, rounded to whole percent)`),
    lines: c.lines,
    options: null,
    answer: Math.round(exact),
    tol: 0.5,
    percent: true,
    solution: t(`${q(ctx)} kommt ${all}-mal vor, danach folgt ${f.count}-mal ${f.word === END ? 'das Satzende' : q(f.word)}: ${f.count} : ${all} = ${pct(f.count / all)}.`, `${q(ctx)} occurs ${times(all)}, followed ${times(f.count)} by ${f.word === END ? 'the end of the sentence' : q(f.word)}: ${f.count} ÷ ${all} = ${pct(f.count / all)}.`),
  };
}

/** Kette aus zwei eindeutig häufigsten Folgewörtern (ohne Satzende). */
export function greedyChains(lang: Lang): { id: CorpusId; start: string; first: string; second: string; lines: string[] }[] {
  const out: { id: CorpusId; start: string; first: string; second: string; lines: string[] }[] = [];
  for (const id of CORPORA) {
    const full = train(TEXTS[lang][id], 1);
    for (const [start, cands] of full.tables[1]!) {
      if (start === START) continue;
      const best = (list: Cand[] | undefined): string | null => (list && list[0]!.word !== END && (list.length === 1 || list[0]!.count > list[1]!.count) ? list[0]!.word : null);
      const first = best(cands);
      if (first === null) continue;
      const second = best(full.tables[1]!.get(first));
      if (second === null || second === start) continue;
      const lines = TEXTS[lang][id].filter((line) => {
        const w = tokens(line);
        return w.includes(start) || w.includes(first);
      });
      if (lines.length <= 8) out.push({ id, start, first, second, lines });
    }
  }
  return out;
}

function taskGreedy(lang: Lang, rand: Rand): Body {
  const { t, q } = words(lang);
  const c = pick(greedyChains(lang), rand);
  const full = train(c.lines, 1);
  const right = `${c.first} ${c.second}`;
  const wrong: string[] = [];
  // Andere Fortsetzungen, die der Text auch kennt
  for (const a of full.tables[1]!.get(c.start)!) {
    for (const b of full.tables[1]!.get(a.word) ?? []) {
      const s = `${a.word} ${b.word}`;
      if (a.word !== END && b.word !== END && s !== right && !wrong.includes(s)) wrong.push(s);
    }
  }
  const others = shuffled(wrong, rand).slice(0, 3);
  for (const line of c.lines) {
    const w = tokens(line);
    const s = `${w[0]} ${w[1]}`;
    if (others.length < 3 && s !== right && !others.includes(s)) others.push(s);
  }
  return {
    question: t(`Das Modell wählt immer das häufigste Folgewort (ein Wort Gedächtnis). Welche zwei Wörter folgen auf ${q(c.start)}?`, `The model always takes the most frequent next word (one word of memory). Which two words follow ${q(c.start)}?`),
    lines: c.lines,
    ...choice([right, ...others], rand),
    tol: 0,
    percent: false,
    solution: t(`Nach ${q(c.start)} folgt am häufigsten ${q(c.first)}. Dann zählt nur noch ${q(c.first)}: am häufigsten folgt ${q(c.second)}.`, `The most frequent word after ${q(c.start)} is ${q(c.first)}. Then only ${q(c.first)} counts: the most frequent next word is ${q(c.second)}.`),
  };
}

const MYTHS: readonly { q: [string, string]; right: [string, string]; wrong: [string, string][]; why: [string, string] }[] = [
  {
    q: ['Ein Zählmodell schreibt: „Der Delfin lebt im Teich.“ Was stimmt?', 'A counting model writes: “Dolphins live in ponds.” What is right?'],
    right: ['Es prüft nicht, ob etwas wahr ist. Es setzt Wörter nach Häufigkeiten zusammen.', 'It does not check whether something is true. It puts words together by frequency.'],
    wrong: [
      ['Es weiß es besser als der Text, denn es hat den Delfin gesehen.', 'It knows better than the text because it has seen dolphins.'],
      ['Der Satz ist wahr, weil er flüssig klingt.', 'The sentence is true because it sounds fluent.'],
      ['Es muss den Satz irgendwo gelesen haben.', 'It must have read the sentence somewhere.'],
    ],
    why: ['Aus „lebt im“ und „im Teich“ entsteht ein neuer Satz, auch wenn er falsch ist.', 'From “live in” and “in ponds” a new sentence can arise even if it is false.'],
  },
  {
    q: ['Wie kommt ein n-Gramm-Modell zu einer Antwort?', 'How does an n-gram model produce an answer?'],
    right: ['Es zählt, welche Wörter auf den Kontext folgten, und wählt daraus eines.', 'It counts which words followed the context and picks one of them.'],
    wrong: [
      ['Es sucht den passenden fertigen Satz in einer Datenbank und kopiert ihn.', 'It looks for the matching finished sentence in a database and copies it.'],
      ['Es versteht die Frage und überlegt sich eine Antwort.', 'It understands the question and thinks of an answer.'],
      ['Es fragt im Internet nach.', 'It looks it up on the internet.'],
    ],
    why: ['Gespeichert sind nur Zählungen je Kontext, keine Antworten zum Nachschlagen.', 'Only counts per context are stored, no answers to look up.'],
  },
  {
    q: ['Du startest das Modell zweimal mit demselben Satzanfang und gewichtetem Zufall. Was kann passieren?', 'You start the model twice with the same beginning and weighted random. What can happen?'],
    right: ['Zwei verschiedene Sätze, denn das nächste Wort wird ausgelost.', 'Two different sentences, because the next word is drawn by lot.'],
    wrong: [
      ['Immer genau derselbe Satz, denn es ist ein Computer.', 'Always exactly the same sentence, because it is a computer.'],
      ['Beim zweiten Mal weiß es die Antwort besser.', 'The second time it knows the answer better.'],
      ['Es bricht ab, weil die Frage schon gestellt wurde.', 'It stops because the question was already asked.'],
    ],
    why: ['Mit anderem Startwert des Zufalls kann ein anderes Folgewort gezogen werden.', 'With another random seed a different next word may be drawn.'],
  },
  {
    q: ['Ein Satz klingt sehr sicher und flüssig. Was folgt daraus?', 'A sentence sounds very sure and fluent. What follows from that?'],
    right: ['Nichts über die Wahrheit. Man muss die Aussage prüfen.', 'Nothing about its truth. You have to check the statement.'],
    wrong: [
      ['Er ist wahr.', 'It is true.'],
      ['Er ist auf jeden Fall falsch.', 'It is certainly false.'],
      ['Er steht so in einem Lexikon.', 'It is written like this in an encyclopedia.'],
    ],
    why: ['Flüssig heißt nur: Die Wörter folgen oft aufeinander.', 'Fluent only means: the words often follow each other.'],
  },
  {
    q: ['Man gibt dem Modell viel mehr richtige Sätze. Was ist zu erwarten?', 'You give the model many more correct sentences. What can be expected?'],
    right: ['Es kann flüssiger werden, aber falsche Sätze bleiben möglich.', 'It may become more fluent, but false sentences remain possible.'],
    wrong: [
      ['Es macht dann nie wieder einen Fehler.', 'It will never make a mistake again.'],
      ['Es versteht dann, was wahr ist.', 'It will then understand what is true.'],
      ['Alle alten Sätze werden gelöscht.', 'All old sentences are deleted.'],
    ],
    why: ['Mehr Text ändert die Häufigkeiten, fügt aber keine Prüfung der Wahrheit hinzu.', 'More text changes the frequencies but adds no check of truth.'],
  },
  {
    q: ['Das Modell lernt nur Sätze über Fußball. Jemand fragt nach Sport. Was passiert?', 'The model learns only sentences about football. Someone asks about sport. What happens?'],
    right: ['Es schreibt fast nur über Fußball, weil nichts anderes im Text steht.', 'It writes almost only about football, because there is nothing else in the text.'],
    wrong: [
      ['Es ergänzt selbst andere Sportarten.', 'It adds other sports on its own.'],
      ['Es weiß, dass der Text einseitig ist, und warnt davor.', 'It knows the text is one-sided and warns about it.'],
      ['Es wählt die Sportart, die für dich am besten ist.', 'It picks the sport that is best for you.'],
    ],
    why: ['Ein Modell kann nur Wörter erzeugen, die im Text vorkamen.', 'A model can only produce words that occurred in the text.'],
  },
];

function taskMyth(lang: Lang, rand: Rand): Body {
  const i = lang === 'de' ? 0 : 1;
  const m = pick(MYTHS, rand);
  return {
    question: m.q[i],
    lines: [],
    ...choice([m.right[i], ...shuffled(m.wrong.map((w) => w[i]), rand)], rand),
    tol: 0,
    percent: false,
    solution: m.why[i],
  };
}

function taskPossible(lang: Lang, rand: Rand): Body {
  const { t } = words(lang);
  const id: CorpusId = pick(CORPORA, rand);
  const all = TEXTS[lang][id];
  let lines = all.slice(0, 5);
  let right: string[] | null = null;
  for (let tries = 0; tries < 200 && !right; tries++) {
    const sub = shuffled(all, rand).slice(0, 5);
    const m = train(sub, 1);
    const run = generate(m, { strategy: 'zufall', temp: 1, k: 1 }, tries + 1);
    if (run.done && !isCopy(m, run.words) && run.words.length >= 4 && run.words.length <= 9) {
      lines = sub;
      right = run.words;
    }
  }
  const m = train(lines, 1);
  const correct = sentence(right ?? tokens(lines[0]!));
  const wrong: string[] = [];
  const add = (w: string[]) => {
    const s = sentence(w);
    if (wrong.length < 3 && s !== correct && !wrong.includes(s) && sentenceProb(m, w) === 0) wrong.push(s);
  };
  const vocab = shuffled([...new Set(lines.flatMap(tokens))], rand);
  const base = tokens(correct);
  for (let k = 0; k < 300 && wrong.length < 3; k++) {
    const copy = base.slice();
    const at = int(1, copy.length - 1, rand);
    copy[at] = vocab[(k + at) % vocab.length]!;
    add(copy);
    add([...base.slice(at), ...base.slice(0, at)]);
  }
  return {
    question: t('Ein Modell mit einem Wort Gedächtnis hat nur diese Sätze gelernt. Welchen Satz kann es erzeugen?', 'A model with one word of memory has learned only these sentences. Which sentence can it generate?'),
    lines,
    ...choice([correct, ...wrong], rand),
    tol: 0,
    percent: false,
    solution: t('Jedes Wortpaar des richtigen Satzes (auch mit Anfang und Ende) kommt im Text vor. Bei den anderen fehlt mindestens ein Paar.', 'Every word pair of the right sentence (including start and end) occurs in the text. The others are missing at least one pair.'),
  };
}

/* ------------------------------------------------------------------ */
/* Erhöhtes Niveau                                                     */
/* ------------------------------------------------------------------ */

const PAIRS: readonly [string, string][] = [['Suppe', 'Form'], ['Sonne', 'Wind'], ['König', 'Drache'], ['Regen', 'Schnee']];
const PAIRS_EN: readonly [string, string][] = [['soup', 'tin'], ['sun', 'wind'], ['king', 'dragon'], ['rain', 'snow']];

function taskTemperature(lang: Lang, rand: Rand): Body {
  const { t, q, pct, times } = words(lang);
  const [a, b] = pick(lang === 'de' ? PAIRS : PAIRS_EN, rand);
  const [ca, cb, temp] = pick([[3, 1, 0.5], [2, 1, 0.5], [4, 1, 0.5], [4, 2, 0.5], [3, 2, 0.5], [9, 1, 2], [4, 1, 2], [9, 4, 2], [16, 1, 2], [16, 9, 2]] as const, rand);
  const ps = temperature([ca / (ca + cb), cb / (ca + cb)], temp);
  const ps2 = temp === 0.5 ? [ca * ca, cb * cb] : [Math.sqrt(ca), Math.sqrt(cb)];
  const shown = (x: number) => String(Math.round(x * 100) / 100).replace('.', lang === 'de' ? ',' : '.');
  const temperatureText = shown(temp);
  return {
    question: t(`Auf einen Kontext folgte ${ca}-mal ${q(a)} und ${cb}-mal ${q(b)}. Wie wahrscheinlich ist ${q(a)} bei Temperatur T = ${temperatureText}? (in Prozent, gerundet)`, `A context was followed ${times(ca)} by ${q(a)} and ${times(cb)} by ${q(b)}. How likely is ${q(a)} at temperature T = ${temperatureText}? (in percent, rounded)`),
    lines: [],
    options: null,
    answer: Math.round(ps[0]! * 100),
    tol: 0.5,
    percent: true,
    solution: t(
      `Jeder Anteil wird mit 1 : T = ${shown(1 / temp)} potenziert, das entspricht hier ${temp === 0.5 ? 'dem Quadrat' : 'der Wurzel'} der Anzahlen: ${shown(ps2[0]!)} und ${shown(ps2[1]!)}. ${shown(ps2[0]!)} : (${shown(ps2[0]!)} + ${shown(ps2[1]!)}) = ${pct(ps[0]!)}.`,
      `Each share is raised to the power 1 ÷ T = ${shown(1 / temp)}, which here is ${temp === 0.5 ? 'the square' : 'the square root'} of the counts: ${shown(ps2[0]!)} and ${shown(ps2[1]!)}. ${shown(ps2[0]!)} ÷ (${shown(ps2[0]!)} + ${shown(ps2[1]!)}) = ${pct(ps[0]!)}.`,
    ),
  };
}

function taskTopK(lang: Lang, rand: Rand): Body {
  const { t, q, pct } = words(lang);
  const names = lang === 'de' ? ['Haus', 'Baum', 'Boot', 'Hut'] : ['house', 'tree', 'boat', 'hat'];
  const counts = pick([[5, 3, 1, 1], [4, 4, 1, 1], [6, 2, 1, 1], [3, 2, 2, 1], [7, 1, 1, 1], [4, 3, 2, 1]], rand);
  const k = pick([2, 3], rand);
  const which = int(0, k - 1, rand);
  const all = counts.reduce((a, b) => a + b, 0);
  const ps = topK(counts.map((c) => c / all), k);
  const kept = counts.slice(0, k).reduce((a, b) => a + b, 0);
  const list = names.map((n, i) => `${n} ${counts[i]}×`).join(', ');
  return {
    question: t(`Folgewörter (häufigste zuerst): ${list}. Gewählt wird nur unter den besten ${k}. Wie wahrscheinlich ist dann ${q(names[which]!)}? (in Prozent, gerundet)`, `Next words (most frequent first): ${list}. Only the best ${k} are chosen from. How likely is ${q(names[which]!)} then? (in percent, rounded)`),
    lines: [],
    options: null,
    // 3 : 8 = 37,5 % wird aufgerundet; der Anteil als Kommazahl läge knapp darunter
    answer: Math.round((100 * counts[which]!) / kept),
    tol: 0.5,
    percent: true,
    solution: t(`Die besten ${k} haben zusammen ${kept} von ${all}. Neu gerechnet: ${counts[which]} : ${kept} = ${pct(ps[which]!)}.`, `The best ${k} have ${kept} of ${all} together. Recalculated: ${counts[which]} ÷ ${kept} = ${pct(ps[which]!)}.`),
  };
}

function taskBackoff(lang: Lang, rand: Rand): Body {
  const { t, q } = words(lang);
  const id: CorpusId = pick(['wetter', 'maerchen', 'rezept'] as const, rand);
  const unknown = lang === 'de' ? ['Zebra', 'Rakete', 'Kaktus'] : ['zebra', 'rocket', 'cactus'];
  const all = TEXTS[lang][id].map(tokens).filter((w) => w.length >= 4);
  const source = pick(all, rand);
  const known = int(0, 2, rand);
  const at = int(1, source.length - 2, rand);
  const m: Model = train(TEXTS[lang][id], 3);
  let start: string[];
  if (known === 0) start = [unknown[0]!, unknown[1]!, unknown[2]!];
  else if (known === 1) start = [unknown[0]!, unknown[1]!, source[at]!];
  else start = [unknown[0]!, source[at - 1]!, source[at]!];
  const order = lookup(m, start).order;
  const label = (n: number) =>
    n === 0 ? t('kein Kontext: alle Wörter des Textes', 'no context: all words of the text') : t(`${n} ${n === 1 ? 'Wort' : 'Wörter'}`, `${n} ${n === 1 ? 'word' : 'words'}`);
  const missing = unknown.filter((u) => start.includes(u)).map(q);
  const rest = start.filter((w) => !unknown.includes(w));
  const list = (and: string) => (missing.length > 1 ? `${missing.slice(0, -1).join(', ')} ${and} ${missing[missing.length - 1]!}` : missing[0]!);
  const restDe = rest.length === 0 ? '' : rest.length === 1 ? ` ${q(rest[0]!)} kommt im Text vor.` : ` ${q(rest.join(' '))} kommt genau so hintereinander im Text vor.`;
  const restEn = rest.length === 0 ? '' : rest.length === 1 ? ` ${q(rest[0]!)} occurs in the text.` : ` ${q(rest.join(' '))} occurs in the text exactly in this order.`;
  return {
    question: t(`Ein Modell mit 3 Wörtern Gedächtnis soll ${q(start.join(' '))} fortsetzen. ${list('und')} ${missing.length > 1 ? 'kommen' : 'kommt'} im Text nicht vor.${restDe} Wie viel Kontext benutzt es?`, `A model with 3 words of memory has to continue ${q(start.join(' '))}. ${list('and')} ${missing.length > 1 ? 'do' : 'does'} not occur in the text.${restEn} How much context does it use?`),
    lines: [],
    ...choice([label(order), ...[0, 1, 2, 3].filter((n) => n !== order).map(label)], rand),
    tol: 0,
    percent: false,
    solution: t(`Der lange Kontext kommt nicht vor, also wird er vorne gekürzt, bis er im Text steht. Benutzt wird: ${label(order)}.`, `The long context does not occur, so it is shortened from the front until it is found in the text. Used: ${label(order)}.`),
  };
}

function taskKinds(lang: Lang, rand: Rand): Body {
  const { t, q, name } = words(lang);
  const c = pick(cachedPool(lang, 2, 2).filter((x) => x.cands.length >= 2), rand);
  const ctx = c.context.join(' ');
  return {
    question: t(`Mit zwei Wörtern Gedächtnis: Wie viele verschiedene Folgewörter hat ${q(ctx)} in diesen Sätzen? Das Satzende zählt mit.`, `With two words of memory: how many different next words does ${q(ctx)} have in these sentences? The end of the sentence counts too.`),
    lines: c.lines,
    options: null,
    answer: c.cands.length,
    tol: 0,
    percent: false,
    solution: t(`Nach ${q(ctx)} stehen: ${c.cands.map((x) => name(x.word)).join(', ')}. Das sind ${c.cands.length} verschiedene.`, `After ${q(ctx)} come: ${c.cands.map((x) => name(x.word)).join(', ')}. That is ${c.cands.length} different ones.`),
  };
}

function taskRandom(lang: Lang, rand: Rand): Body {
  const { t, pct } = words(lang);
  const names = lang === 'de' ? ['Sonne', 'Regen', 'Wind'] : ['sun', 'rain', 'wind'];
  const counts = pick([[5, 3, 2], [4, 4, 2], [6, 3, 1], [7, 2, 1], [5, 4, 1]], rand);
  // Nie genau auf einer Grenze
  const r = (int(0, 19, rand) * 5 + 2) / 100;
  let sum = 0;
  let pickAt = counts.length - 1;
  for (let i = 0; i < counts.length; i++) {
    sum += counts[i]! / 10;
    if (r < sum) {
      pickAt = i;
      break;
    }
  }
  const list = names.map((n, i) => `${n} ${pct(counts[i]! / 10)}`).join(', ');
  const shown = String(r).replace('.', lang === 'de' ? ',' : '.');
  return {
    question: t(`Die Folgewörter stehen in dieser Reihenfolge: ${list}. Die Zufallszahl ist r = ${shown}. Welches Wort wird gewählt?`, `The next words are listed in this order: ${list}. The random number is r = ${shown}. Which word is chosen?`),
    lines: [],
    ...choice([names[pickAt]!, ...names.filter((_, i) => i !== pickAt)], rand),
    tol: 0,
    percent: false,
    solution: t(`Addiere die Anteile der Reihe nach, bis die Summe größer als r ist: ${names.map((n, i) => `${n} bis ${pct(counts.slice(0, i + 1).reduce((a, b) => a + b, 0) / 10)}`).join(', ')}. Also ${names[pickAt]!}.`, `Add the shares one after another until the sum is greater than r: ${names.map((n, i) => `${n} up to ${pct(counts.slice(0, i + 1).reduce((a, b) => a + b, 0) / 10)}`).join(', ')}. So ${names[pickAt]!}.`),
  };
}

function taskSentence(lang: Lang, rand: Rand): Body {
  const { t, pct } = words(lang);
  const id: CorpusId = pick(CORPORA, rand);
  let lines = TEXTS[lang][id].slice(0, 4);
  let found: string[] = tokens(lines[0]!);
  for (let tries = 0; tries < 100; tries++) {
    const sub = shuffled(TEXTS[lang][id], rand).slice(0, 4);
    const m = train(sub, 1);
    const run = generate(m, { strategy: 'zufall', temp: 1, k: 1 }, tries + 3);
    const p = sentenceProb(m, run.words);
    if (run.done && run.words.length >= 3 && run.words.length <= 7 && p >= 0.02 && p <= 0.6) {
      lines = sub;
      found = run.words;
      break;
    }
  }
  const m = train(lines, 1);
  const p = sentenceProb(m, found);
  const factors: string[] = [];
  const all = [...found, END];
  for (let i = 0; i < all.length; i++) {
    const { cands } = lookup(m, all.slice(0, i));
    factors.push(`${cands.find((c) => c.word === all[i])!.count}/${total(cands)}`);
  }
  return {
    question: t(`Ein Modell mit einem Wort Gedächtnis hat nur diese Sätze gelernt. Wie wahrscheinlich erzeugt es genau den Satz „${sentence(found)}“ und dann das Ende? (in Prozent, gerundet)`, `A model with one word of memory has learned only these sentences. How likely is it to generate exactly the sentence “${sentence(found)}” and then the end? (in percent, rounded)`),
    lines,
    options: null,
    answer: Math.round(p * 100 + 1e-9),
    tol: 0.5,
    percent: true,
    solution: t(`Für jeden Schritt die Anzahl des nächsten Worts durch alle Fundstellen teilen (auch Satzanfang und Satzende) und multiplizieren: ${factors.join(' · ')} = ${pct(p)}.`, `For each step divide the count of the next word by all matches (including start and end) and multiply: ${factors.join(' · ')} = ${pct(p)}.`),
  };
}

const MAKERS = [taskCount, taskMost, taskPercent, taskGreedy, taskMyth, taskPossible, taskTemperature, taskTopK, taskBackoff, taskKinds, taskRandom, taskSentence];

/** Aufgabe Nummer n in der gewählten Sprache. */
export function makeTask(nr: number, lang: Lang): SmTask {
  const n = Math.min(MAX_TASK, Math.max(1, Math.round(Number.isFinite(nr) ? nr : 1)));
  const kind = ((n - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(n * 193 + kind * 29 + 7);
  rand();
  const base: Base = { n, kind, level: kind <= 6 ? 'basic' : 'advanced' };
  return { ...base, ...MAKERS[kind - 1]!(lang, rand) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

/** Antwort prüfen: Auswahlnummer (ab 1) oder Zahl; „60 %“ und „60,0“ sind erlaubt. */
export function checkTask(t: SmTask, input: string): Verdict {
  const raw = input.trim().replace(/\s*%$/, '').replace(',', '.').trim();
  if (!/^\d{1,6}(\.\d{1,3})?$/.test(raw)) return 'invalid';
  const v = Number(raw);
  if (t.options) {
    if (!Number.isInteger(v) || v < 1 || v > t.options.length) return 'invalid';
    return v - 1 === t.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - t.answer) <= t.tol + 1e-9 ? 'ok' : 'wrong';
}
