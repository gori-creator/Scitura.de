/**
 * Übungsaufgaben: 12 Arten, 1 bis 6 auf dem Grundniveau, 7 bis 12 auf erhöhtem
 * Niveau. Die Werte wechseln mit der Aufgabennummer (reproduzierbar); alle
 * Lösungen werden aus den gezeigten Werten berechnet.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { count } from '../../../sim-core/info';
import { APPS, SITES, type AppId } from './data';
import { CITY, sexText } from './model';
import { txt, type Txt } from './model-text';
import { MYTH_TEXTS } from './myths';
import { CASES, caseOptions, principle } from './rights';

export const TASK_COUNT = 12;

export interface TaskTable {
  head: Txt[];
  rows: Txt[][];
}

export interface TraceTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  table: TaskTable | null;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}

type Rand = () => number;
const both = (s: string): Txt => txt(s, s);
const sexTxt = (s: 'w' | 'm'): Txt => txt(s, sexText(s, true, 'en'));
const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Mischt Antworten; die erste ist die richtige, Doppelte fallen weg. */
function choice(items: Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const seen = new Set<string>();
  const unique = items.filter((t) => !seen.has(t.de) && seen.add(t.de)).slice(0, 4);
  const options = shuffle(unique, rand);
  return { options, answer: options.indexOf(unique[0]!) };
}

/* ---------------- Kleine Tabellen zum Verknüpfen ---------------- */

interface Mini {
  plz: string;
  year: number;
  sex: 'w' | 'm';
}
const PLZS = ['05113', '05127', '43610'] as const;
const YEARS = [1984, 1987, 1991, 1996, 2002, 2007] as const;

const miniRows = (rand: Rand, n: number): Mini[] => Array.from({ length: n }, () => ({ plz: pick(PLZS, rand), year: pick(YEARS, rand), sex: pick(['w', 'm'] as const, rand) }));

const HEAD = [txt('Zeile', 'row'), txt('PLZ', 'postcode'), txt('Jahrgang', 'born'), txt('Geschlecht', 'sex')];
const tableOf = (rows: Mini[]): TaskTable => ({ head: HEAD, rows: rows.map((r, i) => [both(String(i + 1)), both(r.plz), both(String(r.year)), sexTxt(r.sex)]) });

export const ATTRIBUTES = ['plz', 'year', 'sex'] as const;
type Attr = (typeof ATTRIBUTES)[number];
const ATTR_NAME: Record<Attr, Txt> = { plz: txt('PLZ', 'postcode'), year: txt('Jahrgang', 'year of birth'), sex: txt('Geschlecht', 'sex') };
/** Alle nicht leeren Merkmalsmengen, die kleinsten zuerst. */
export const SUBSETS: readonly Attr[][] = [['plz'], ['year'], ['sex'], ['plz', 'year'], ['plz', 'sex'], ['year', 'sex'], ['plz', 'year', 'sex']];
export const matchCount = (rows: readonly Mini[], target: Mini, attrs: readonly Attr[]): number => rows.filter((r) => attrs.every((a) => r[a] === target[a])).length;

const subsetText = (attrs: readonly Attr[]): Txt => txt(attrs.map((a) => ATTR_NAME[a].de).join(' und '), attrs.map((a) => ATTR_NAME[a].en).join(' and '));

/* ---------------- Vorlagen ---------------- */

const STATEMENTS: { q: Txt; items: Txt[]; why: Txt }[] = [
  {
    q: txt('Ein eingebetteter Werbedienst setzt beim ersten Besuch ein Cookie. Womit ist das Cookie vergleichbar?', 'An embedded ad service sets a cookie at the first visit. What is the cookie like?'),
    items: [txt('Mit einer Garderobenmarke: Beim nächsten Besuch erkennt man dieselbe Nummer wieder.', 'Like a cloakroom token: at the next visit the same number is recognised.'), txt('Mit einem Schloss, das die Daten unlesbar macht.', 'Like a lock that makes the data unreadable.'), txt('Mit einem Virenschutz, der fremde Seiten fernhält.', 'Like a virus scanner that keeps sites away.')],
    why: txt('Das Cookie ist ein kleiner Eintrag im Browser. Er trägt eine Kennung, die der Dienst später wiedererkennt.', 'A cookie is a small entry in the browser. It carries an ID that the service recognises later.'),
  },
  {
    q: txt('Du surfst in einem privaten Fenster. Was stimmt?', 'You browse in a private window. What is true?'),
    items: [txt('Die besuchten Seiten sehen deine Besuche trotzdem.', 'The sites you visit still see your visits.'), txt('Niemand im Netz kann die Besuche sehen.', 'Nobody on the network can see the visits.'), txt('Deine Adresse im Netz wird geheim gehalten.', 'Your network address is kept secret.')],
    why: txt('Das private Fenster löscht nur Verlauf und Cookies auf dem eigenen Gerät, wenn man es schließt.', 'The private window only deletes history and cookies on your own device when you close it.'),
  },
  {
    q: txt('Du löschst alle Cookies. Kann der Werbedienst dich danach wiedererkennen?', 'You delete all cookies. Can the ad service recognise you afterwards?'),
    items: [txt('Manchmal, etwa über Netzadresse und Browsermerkmale. Sicher ist das nicht.', 'Sometimes, for instance via network address and browser features. It is not certain.'), txt('Nie mehr.', 'Never again.'), txt('Immer, denn Cookies kann man nicht löschen.', 'Always, because cookies cannot be deleted.')],
    why: txt('Ohne Cookie fehlt die Kennnummer. Andere Merkmale bleiben aber sichtbar.', 'Without the cookie the ID is gone, but other features remain visible.'),
  },
  {
    q: txt('Was bedeutet k = 3 in einer Tabelle ohne Namen?', 'What does k = 3 mean in a table without names?'),
    items: [txt('Jede Zeile sieht in den Merkmalen wie mindestens zwei andere aus.', 'In its details each row looks like at least two others.'), txt('Es gibt genau drei Zeilen.', 'There are exactly three rows.'), txt('Drei Merkmale sind gelöscht.', 'Three details have been deleted.')],
    why: txt('k ist die Größe der kleinsten Gruppe gleich aussehender Zeilen.', 'k is the size of the smallest group of rows that look alike.'),
  },
];

const TRACES: { spur: Txt; right: Txt; wrong: Txt[] }[] = [
  { spur: txt('Kassenbon mit Kundenkarte: Katzenfutter', 'Receipt with loyalty card: cat food'), right: txt('Beim Kauf von Katzenfutter wurde diese Kundenkarte benutzt.', 'This loyalty card was used when cat food was bought.'), wrong: [txt('Die Person hat eine Katze.', 'The person has a cat.'), txt('Die Person mag Tiere.', 'The person likes animals.'), txt('Die Person wohnt allein.', 'The person lives alone.')] },
  { spur: txt('Foto mit Ortsangabe: Sportpark, 15:30', 'Photo with location: sports park, 15:30'), right: txt('Um 15:30 wurde am Sportpark ein Foto gemacht.', 'At 15:30 a photo was taken at the sports park.'), wrong: [txt('Die Person spielt Fußball im Verein.', 'The person plays football in a club.'), txt('Die Person ist sportlich.', 'The person is sporty.'), txt('Die Person war den ganzen Tag dort.', 'The person was there all day.')] },
  { spur: txt('WLAN „Schule-Gast“ um 07:50', 'Wi-Fi “School-Guest” at 07:50'), right: txt('Ein Gerät war um 07:50 in Reichweite dieses WLANs.', 'A device was within range of this Wi-Fi at 07:50.'), wrong: [txt('Die Person geht dort zur Schule.', 'The person is a pupil there.'), txt('Die Person lehrt dort.', 'The person teaches there.'), txt('Die Person hat dort gefrühstückt.', 'The person had breakfast there.')] },
  { spur: txt('Fahrkarte am Halt Lindenplatz, 07:18', 'Travel card at Lindenplatz stop, 07:18'), right: txt('Diese Karte wurde dort um 07:18 benutzt.', 'This card was used there at 07:18.'), wrong: [txt('Die Person wohnt sicher am Lindenplatz.', 'The person surely lives at Lindenplatz.'), txt('Die Person fährt jeden Tag zur Arbeit.', 'The person commutes every day.'), txt('Die Person besitzt kein Auto.', 'The person has no car.')] },
  { spur: txt('Fitnessuhr: Puls 120 um 17:40', 'Fitness watch: pulse 120 at 17:40'), right: txt('Die Uhr hat um 17:40 einen Puls von 120 gemessen.', 'The watch measured a pulse of 120 at 17:40.'), wrong: [txt('Die Person ist krank.', 'The person is ill.'), txt('Die Person hat gerade Sport gemacht.', 'The person has just exercised.'), txt('Die Person ist aufgeregt.', 'The person is excited.')] },
  { spur: txt('Bezahlen beim Bäcker, 12:05, 3,40 €', 'Payment at the bakery, 12:05, €3.40'), right: txt('Um 12:05 wurden dort 3,40 € von dieser Karte bezahlt.', 'At 12:05 €3.40 was paid there from this card.'), wrong: [txt('Die Person hat eine Brezel gegessen.', 'The person ate a pretzel.'), txt('Die Person kocht nie.', 'The person never cooks.'), txt('Die Person hat wenig Geld.', 'The person has little money.')] },
];

const PARTS = [
  [txt('Wohnbezirk', 'district'), 5],
  [txt('Buslinie', 'bus route'), 10],
  [txt('Geschlecht', 'sex'), 2],
  [txt('Klassenstufe', 'school year'), 4],
  [txt('Fahrradfarbe', 'bike colour'), 8],
  [txt('Handymarke (erfunden)', 'phone make (invented)'), 5],
] as const;

/** Aufgabe Nummer n. */
export function makeTask(n: number): TraceTask {
  const nn = Math.max(1, Math.round(Number.isFinite(n) ? n : 1));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 73 + kind * 137 + 19);
  rand();
  const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
  const base = { n: nn, kind, level: (kind <= 6 ? 'basic' : 'advanced') as TraceTask['level'], options: null as Txt[] | null, table: null as TaskTable | null };

  if (kind === 1 || kind === 3) {
    const rows = miniRows(rand, 7);
    const t = rows[int(0, rows.length - 1)]!;
    const attrs: Attr[] = kind === 1 ? pick([['plz', 'sex'], ['year', 'sex'], ['plz', 'year']] as Attr[][], rand) : ['year', 'sex'];
    if (kind === 1) {
      const k = matchCount(rows, t, attrs);
      const values = attrs.map((a) => (a === 'sex' ? `${ATTR_NAME.sex.de} ${t.sex}` : `${ATTR_NAME[a].de} ${t[a]}`)).join(', ');
      const valuesEn = attrs.map((a) => `${ATTR_NAME[a].en} ${a === 'sex' ? sexTxt(t.sex).en : t[a]}`).join(', ');
      return {
        ...base,
        table: tableOf(rows),
        question: txt(`Gesucht ist eine Person mit ${values}. Wie viele Zeilen der Tabelle passen?`, `We look for a person with ${valuesEn}. How many rows of the table match?`),
        answer: k,
        solution: txt(`Nur die Zeilen mit allen Angaben zählen: ${count(k, 'passende Zeile', 'passende Zeilen')}.`, `Only rows with all details count: ${count(k, 'matching row', 'matching rows')}.`),
      };
    }
    const from = Math.floor(t.year / 10) * 10;
    const k = rows.filter((r) => Math.floor(r.year / 10) * 10 === from && r.sex === t.sex).length;
    return {
      ...base,
      table: tableOf(rows),
      question: txt(`Die Tabelle wird vergröbert: Statt des Jahrgangs steht nur das Jahrzehnt. Gesucht: ${from}–${from + 9}, Geschlecht ${t.sex}. Wie viele Zeilen passen jetzt?`, `The table is made coarser: only the decade instead of the year. Wanted: ${from}–${from + 9}, sex ${sexTxt(t.sex).en}. How many rows match now?`),
      answer: k,
      solution: txt(`Zähle alle Zeilen mit Jahrgang ${from}–${from + 9} und Geschlecht ${t.sex}: ${k}. Vergröbern macht die Gruppe größer oder lässt sie gleich.`, `Count all rows born ${from}–${from + 9} with sex ${sexTxt(t.sex).en}: ${k}. Coarsening makes the group larger or leaves it the same.`),
    };
  }
  if (kind === 2) {
    let rows: Mini[] = [];
    let t: Mini | null = null;
    let minimal: Attr[] | null = null;
    for (let tries = 0; tries < 400 && !minimal; tries++) {
      rows = miniRows(rand, 7);
      t = rows[int(0, rows.length - 1)]!;
      const hit = SUBSETS.filter((s) => matchCount(rows, t!, s) === 1);
      const best = hit.length ? Math.min(...hit.map((s) => s.length)) : 0;
      const list = hit.filter((s) => s.length === best);
      if (list.length === 1 && best === 2) minimal = list[0]!;
    }
    // Ersatz, falls der Zufall nichts liefert (kommt im Test nicht vor)
    if (!minimal || !t) {
      rows = [
        { plz: '05113', year: 1984, sex: 'w' },
        { plz: '05113', year: 1987, sex: 'w' },
        { plz: '43610', year: 1984, sex: 'w' },
      ];
      t = rows[0]!;
      minimal = ['plz', 'year'];
    }
    const wrong = SUBSETS.filter((s) => s.length <= 2 && matchCount(rows, t!, s) > 1);
    const c = choice([minimal, ...shuffle(wrong, rand).slice(0, 3)].map(subsetText), rand);
    return {
      ...base,
      ...c,
      table: tableOf(rows),
      question: txt(`Von einer Person weißt du: PLZ ${t.plz}, Jahrgang ${t.year}, Geschlecht ${t.sex}. Welche Angaben reichen, damit nur eine Zeile passt?`, `You know of one person: postcode ${t.plz}, born ${t.year}, sex ${sexTxt(t.sex).en}. Which details are enough to leave only one row?`),
      solution: txt(`Mit ${subsetText(minimal).de} passt genau eine Zeile. Die anderen Auswahlen lassen mehrere Zeilen übrig.`, `With ${subsetText(minimal).en} exactly one row matches. The other choices leave several rows.`),
    };
  }
  if (kind === 4 || kind === 8) {
    const flags = Array.from({ length: 6 }, () => rand() < 0.65);
    if (flags.filter(Boolean).length < 2) flags[0] = flags[3] = true;
    const clearAfter = int(2, 4);
    const sites = SITES.map((s) => s.domain);
    const table: TaskTable = {
      head: [txt('Besuch', 'visit'), txt('Seite', 'site'), txt('Dienst?', 'service?')],
      rows: flags.map((f, i) => [both(String(i + 1)), both(sites[i]!), f ? txt('ja', 'yes') : txt('nein', 'no')]),
    };
    if (kind === 4) {
      const k = flags.filter(Boolean).length;
      return {
        ...base,
        table,
        question: txt('Cookies des Dienstes sind erlaubt und werden nie gelöscht. Von wie vielen Besuchen erfährt der Werbedienst?', 'The service’s cookies are allowed and never deleted. Of how many visits does the ad service learn?'),
        answer: k,
        solution: txt(`Er erfährt nur von Seiten, die ihn einbauen: ${k}. Alle tragen dieselbe Kennnummer.`, `It only learns of sites that build it in: ${k}. All carry the same ID.`),
      };
    }
    const first = flags.slice(0, clearAfter).some(Boolean);
    const second = flags.slice(clearAfter).some(Boolean);
    const k = Number(first) + Number(second);
    return {
      ...base,
      table,
      question: txt(`Nach Besuch ${clearAfter} werden alle Cookies gelöscht. Wie viele verschiedene Kennnummern vergibt der Dienst?`, `After visit ${clearAfter} all cookies are deleted. How many different IDs does the service hand out?`),
      answer: k,
      solution: txt(`Vor und nach dem Löschen zählt je eine Nummer, wenn dort eine Seite mit dem Dienst liegt: ${k}.`, `Before and after deleting there is one ID each if a site with the service lies there: ${k}.`),
    };
  }
  if (kind === 5) {
    const s = STATEMENTS[(round + int(0, 3)) % STATEMENTS.length]!;
    return { ...base, ...choice(s.items, rand), question: s.q, solution: s.why };
  }
  if (kind === 6) {
    const appId: AppId = pick(['kino', 'rad', 'lampe', 'lese'] as const, rand);
    const app = APPS[appId];
    const needed = app.items.filter((i) => i.needed);
    const other = app.items.filter((i) => !i.needed);
    const askNeeded = needed.length === 1;
    const right = askNeeded ? needed[0]! : pick(other, rand);
    const wrong = askNeeded ? shuffle(other, rand).slice(0, 3) : shuffle(needed, rand).slice(0, 3);
    const c = choice([right, ...wrong].map((i) => i.label), rand);
    return {
      ...base,
      ...c,
      question: txt(
        `${app.name.de}. ${app.purpose.de} Welche Angabe ist dafür ${askNeeded ? 'nötig' : 'NICHT nötig'}?`,
        `${app.name.en}. ${app.purpose.en} Which detail is ${askNeeded ? 'needed' : 'NOT needed'} for that?`,
      ),
      solution: txt(`„${right.label.de}“: ${right.why.de}`, `“${right.label.en}”: ${right.why.en}`),
    };
  }
  if (kind === 7) {
    const groups = Array.from({ length: int(3, 4) }, () => int(2, 6));
    const k = Math.min(...groups);
    const rows = groups.map((g, i) => [both(`05… ${1970 + i * 10}–${1979 + i * 10}`), sexTxt(i % 2 ? 'm' : 'w'), both(String(g))]);
    return {
      ...base,
      table: { head: [txt('PLZ, Jahrzehnt', 'postcode, decade'), txt('Geschlecht', 'sex'), txt('Zeilen', 'rows')], rows },
      question: txt('So oft kommt jede Kombination in einer vergröberten Tabelle vor. Wie groß ist k?', 'This is how often each combination occurs in a coarsened table. What is k?'),
      answer: k,
      solution: txt(`k ist die kleinste Gruppe: ${k}.`, `k is the smallest group: ${k}.`),
    };
  }
  if (kind === 9) {
    const i = (round * 5 + int(0, CASES.length - 1)) % CASES.length;
    const c = CASES[i]!;
    const opt = caseOptions(i + 1);
    return {
      ...base,
      options: opt.options.map((id) => principle(id).name),
      answer: opt.answer,
      question: txt(`${c.text.de} Welcher Grundsatz passt am besten? (Entwurf, keine Rechtsberatung)`, `${c.text.en} Which principle fits best? (draft, not legal advice)`),
      solution: txt(`${principle(c.right).name.de}: ${c.why.de}`, `${principle(c.right).name.en}: ${c.why.en}`),
    };
  }
  if (kind === 10) {
    const t = TRACES[(round + int(0, TRACES.length - 1)) % TRACES.length]!;
    return {
      ...base,
      ...choice([t.right, ...shuffle(t.wrong, rand)], rand),
      question: txt(`Gespeichert ist: ${t.spur.de}. Welche Aussage ist damit sicher belegt?`, `Stored: ${t.spur.en}. Which statement is certainly shown by it?`),
      solution: txt(`„${t.right.de}“ steht in den Daten. Die anderen Sätze sind geraten.`, `“${t.right.en}” is in the data. The other sentences are guesses.`),
    };
  }
  if (kind === 11) {
    // Nur Kombinationen, die ohne Rest aufgehen (keine gerundeten Lösungen)
    const size = int(2, 3);
    let chosen = shuffle(PARTS, rand).slice(0, size);
    for (let i = 0; i < 40 && CITY % chosen.reduce((a, [, p]) => a * p, 1) !== 0; i++) chosen = shuffle(PARTS, rand).slice(0, size);
    if (CITY % chosen.reduce((a, [, p]) => a * p, 1) !== 0) chosen = [PARTS[0], PARTS[2]];
    const k = CITY / chosen.reduce((a, [, p]) => a * p, 1);
    const list = chosen.map(([name, p]) => `${name.de} (1 von ${p})`).join(', ');
    const listEn = chosen.map(([name, p]) => `${name.en} (1 in ${p})`).join(', ');
    return {
      ...base,
      question: txt(`In einer Stadt leben 10\u202f000 Menschen. Du kennst von jemandem: ${list}. Annahme: Die Merkmale sind gleich verteilt und unabhängig. Etwa wie viele Menschen passen?`, `10,000 people live in a town. You know about someone: ${listEn}. Assume the details are spread evenly and independent. About how many people match?`),
      answer: k,
      solution: txt(`10\u202f000 : ${chosen.map(([, p]) => p).join(' : ')} = ${k}`, `10,000 ÷ ${chosen.map(([, p]) => p).join(' ÷ ')} = ${k}`),
    };
  }
  if (kind === 12) {
    const m = MYTH_TEXTS[(round + int(0, MYTH_TEXTS.length - 1)) % MYTH_TEXTS.length]!;
    const c = choice([m.truth, ...m.wrong], rand);
    return {
      ...base,
      ...c,
      question: txt(`Jemand sagt: ${m.claim.de} Welche Antwort stimmt?`, `Someone says: ${m.claim.en} Which reply is right?`),
      solution: m.truth,
    };
  }
  return makeTask(1);
}

/** Antwort prüfen: Nummer der Auswahl (ab 1) oder die Zahl. */
export function checkTask(task: TraceTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  raw = joinThousands(raw, task.answer);
  const s = String(raw).replace(/\s/g, '');
  if (!/^\d{1,7}$/.test(s)) return 'invalid';
  const v = Number(s);
  if (task.options) {
    if (v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return v === task.answer ? 'ok' : 'wrong';
}
