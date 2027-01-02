/**
 * Zwölf Aufgabenarten auf zwei Niveaus. Aufgabe n (1–999) entsteht
 * reproduzierbar aus n; Art = ((n − 1) mod 12) + 1.
 */
import { seededRandom } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { ACTIONS, GOALS, INCIDENTS, MALWARE, PROVIDER_IDS, PROVIDERS, SIGNS, SITUATIONS } from './data';
import { backupRun, clampInt, DAYS, EVENT_IDS, GOAL_IDS, parseAddress, STRATEGY_IDS, txt as L, type EventId, type GoalId, type SignId, type StrategyId, type Txt } from './model';

export const TASK_COUNT = 12;

export interface Task {
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antwortauswahl; fehlt sie, wird eine Zahl erwartet. */
  options?: Txt[];
  /** Index in `options` (ab 0) oder die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}

type Rng = () => number;

const pick = <T>(rng: Rng, list: readonly T[]): T => list[Math.floor(rng() * list.length)]!;

function shuffle<T>(rng: Rng, list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const both = (t: Txt, vars: Record<string, string | number> = {}): Txt => L(fill(t.de, vars), fill(t.en, vars));
const same = (s: string): Txt => L(s, s);
const join = (a: Txt, b: Txt, sep = ' '): Txt => L(a.de + sep + b.de, a.en + sep + b.en);

/** Richtige Antwort und Ablenker mischen; doppelte Ablenker entfallen. */
function choose(rng: Rng, right: Txt, wrong: Txt[], count = 4): { options: Txt[]; answer: number } {
  const seen = new Set([right.de]);
  const others: Txt[] = [];
  for (const w of shuffle(rng, wrong)) {
    if (others.length === count - 1) break;
    if (!seen.has(w.de)) {
      seen.add(w.de);
      others.push(w);
    }
  }
  const options = shuffle(rng, [right, ...others]);
  return { options, answer: options.indexOf(right) };
}

/* ------------------------------------------------------------------ */
/* Adressen erzeugen                                                   */
/* ------------------------------------------------------------------ */

const PAGES = ['konto', 'login', 'paket', 'hilfe', 'start', 'angebot'];
const SUBS = ['www', 'login', 'mail', 'kurse', 'app'];
const FOREIGN = ['konto-pruefen.test', 'sicher-einloggen.test', 'gratis-hilfe.test', 'anmeldung-jetzt.test', 'kunden-service.test'];

/** Domain mit vertauschten oder ähnlichen Zeichen (nur das Erste, das passt). */
export function lookalike(domain: string): string {
  for (const [from, to] of [['m', 'rn'], ['o', '0'], ['l', '1'], ['e', 'c']] as const) {
    const i = domain.indexOf(from);
    if (i >= 0 && i < domain.indexOf('.')) return domain.slice(0, i) + to + domain.slice(i + 1);
  }
  return `x${domain}`;
}

export type GenTrick = 'echt' | 'unterdomain' | 'pfad' | 'strich' | 'aehnlich' | 'at' | 'tief' | 'port';

export function genUrl(rng: Rng, domain: string, trick: GenTrick): string {
  const page = pick(rng, PAGES);
  const other = pick(rng, FOREIGN);
  const name = domain.split('.')[0]!;
  if (trick === 'echt') return `https://${pick(rng, SUBS)}.${domain}/${page}`;
  if (trick === 'unterdomain') return `https://${domain}.${other}/${page}`;
  if (trick === 'pfad') return `https://${other}/${domain}/${page}`;
  if (trick === 'strich') return `https://${name}-${pick(rng, ['sicherheit', 'service', 'konto', 'hilfe'])}.example/${page}`;
  if (trick === 'aehnlich') return `https://${lookalike(domain)}/${page}`;
  if (trick === 'at') return `https://${domain}@${other}/${page}`;
  if (trick === 'port') return `https://${domain}.${other}:8443/${page}`;
  return `https://${pick(rng, SUBS)}.${domain}.${pick(rng, SUBS)}.${other}/${domain}`;
}

/** Ablenker für „Welche Domain ist das?“: falsch gelesene Stellen der Adresse. */
function domainOptions(url: string, official: string): Txt[] {
  const a = parseAddress(url);
  const labels = a.host.split('.');
  const wrong = [official, a.host, labels.slice(0, 2).join('.'), labels.slice(-3).join('.'), `${a.name}.${a.tld}`, ...PROVIDER_IDS.map((p) => PROVIDERS[p].domain)];
  return wrong.filter((d) => d !== a.domain).map(same);
}

function domainTask(rng: Rng, kind: number, level: Task['level'], tricks: GenTrick[]): Task {
  const provider = PROVIDERS[pick(rng, PROVIDER_IDS)];
  const url = genUrl(rng, provider.domain, pick(rng, tricks));
  const a = parseAddress(url);
  const opts = domainOptions(url, provider.domain);
  // Die ersten beiden Ablenker stammen aus der Adresse selbst
  const c = choose(rng, same(a.domain), opts.slice(0, 5));
  return {
    kind,
    level,
    question: both(L('Zu welcher Domain führt diese erfundene Adresse? {url}', 'Which domain does this invented address lead to? {url}'), { url }),
    ...c,
    solution: both(L('Der Rechnername ist „{h}“ (bis zum ersten Schrägstrich, ohne @-Angabe und Port). Von rechts gelesen ist die Domain „{d}“.', 'The computer name is “{h}” (up to the first slash, without @ part and port). Read from the right, the domain is “{d}”.'), { h: a.host, d: a.domain }),
  };
}

/* ------------------------------------------------------------------ */
/* Sätze mit und ohne Warnzeichen                                      */
/* ------------------------------------------------------------------ */

interface Sentence {
  text: Txt;
  sign: SignId;
  /** Zeichen, die man auch ansetzen könnte; nie als Ablenker. */
  near?: SignId[];
}

export const SIGN_SENTENCES: Sentence[] = [
  { text: L('Antworte in den nächsten 10 Minuten!', 'Answer within the next 10 minutes!'), sign: 'druck' },
  { text: L('Nur noch heute gültig.', 'Valid today only.'), sign: 'druck' },
  { text: L('Sonst wird dein Konto gelöscht.', 'Otherwise your account will be deleted.'), sign: 'drohung', near: ['druck'] },
  { text: L('Wir melden dich bei der Schulleitung, wenn du nicht zahlst.', 'We will report you to the head teacher if you do not pay.'), sign: 'drohung', near: ['geld'] },
  { text: L('Du wurdest als Gewinner eines Fahrrads ausgelost.', 'You have been drawn as the winner of a bicycle.'), sign: 'gewinn' },
  { text: L('Hol dir dein kostenloses Geschenk.', 'Get your free gift.'), sign: 'gewinn' },
  { text: L('Überweise 50 Euro auf dieses Konto.', 'Transfer 50 euros to this account.'), sign: 'geld' },
  { text: L('Kauf bitte zwei Guthabenkarten und schick mir Fotos davon.', 'Please buy two gift cards and send me photos of them.'), sign: 'geld' },
  { text: L('Erzähl bloß niemandem davon.', 'Do not tell anyone about this.'), sign: 'geheim' },
  { text: L('Das bleibt unser Geheimnis, okay?', 'This stays our secret, okay?'), sign: 'geheim' },
  { text: L('Von: Schulportal <info@freipost.test>', 'From: School portal <info@freipost.test>'), sign: 'absender' },
  { text: L('Von: Musterbank <konto@konto-hilfe.test>', 'From: Sample Bank <konto@konto-hilfe.test>'), sign: 'absender' },
  { text: L('Link „Anmelden“ führt zu schulportal.example.konto-hilfe.test', 'Link “Sign in” leads to schulportal.example.konto-hilfe.test'), sign: 'link' },
  { text: L('Link „Zur Bank“ führt zu musterbank-sicherheit.example', 'Link “To the bank” leads to musterbank-sicherheit.example'), sign: 'link' },
  { text: L('Anhang: Foto.jpg.exe', 'Attachment: photo.jpg.exe'), sign: 'anhang' },
  { text: L('Anhang: Mahnung.zip, obwohl du nichts bestellt hast', 'Attachment: reminder.zip, though you ordered nothing'), sign: 'anhang' },
  { text: L('Sag mir bitte dein Passwort, dann helfe ich dir.', 'Tell me your password, then I can help you.'), sign: 'code' },
  { text: L('Schick mir die Zahlen aus der SMS.', 'Send me the digits from the text message.'), sign: 'code' },
];

export const PLAIN_SENTENCES: Txt[] = [
  L('Die Bücherei öffnet am Montag um 10 Uhr.', 'The library opens at 10 on Monday.'),
  L('Morgen ist Sportfest, bringt Turnschuhe mit.', 'Sports day is tomorrow, bring your trainers.'),
  L('Du kannst das Buch in der Bücherei verlängern.', 'You can renew the book at the library.'),
  L('Danke, deine Anmeldung zum Kurs ist angekommen.', 'Thanks, your course registration arrived.'),
  L('Wir sehen uns um drei am Sportplatz.', 'See you at three at the sports ground.'),
  L('Gib deinen Code niemandem weiter.', 'Do not share your code with anyone.'),
  L('Die Unterlagen findest du in der App unter „Dateien“.', 'You find the files in the app under “Files”.'),
  L('Der Bus fährt heute zehn Minuten später.', 'The bus runs ten minutes later today.'),
  L('Hast du die Hausaufgabe für Mathe?', 'Do you have the maths homework?'),
  L('Die Elternversammlung beginnt um 18 Uhr.', 'The parents’ meeting starts at 6 pm.'),
];

/* ------------------------------------------------------------------ */
/* Vorfälle mit genau einem Ziel, Schadprogramme                       */
/* ------------------------------------------------------------------ */

const SINGLE: { story: Txt; goal: GoalId }[] = [
  { goal: 'v', story: L('Jemand liest heimlich dein Tagebuch auf dem Laptop.', 'Someone secretly reads your diary on the laptop.') },
  { goal: 'v', story: L('Die Klassenliste mit Adressen steht versehentlich für alle sichtbar im Netz.', 'The class list with addresses is accidentally visible to everyone online.') },
  { goal: 'v', story: L('Ein Nachbar sieht im Café, welches Passwort du tippst.', 'A neighbour in the café watches which password you type.') },
  { goal: 'i', story: L('In einem Protokoll wird nachträglich eine Zahl verändert.', 'A number in a record is changed afterwards.') },
  { goal: 'i', story: L('Bei der Übertragung wird eine Datei unbemerkt beschädigt.', 'A file gets damaged unnoticed during transfer.') },
  { goal: 'f', story: L('Die Webseite der Schule ist wegen Überlastung nicht erreichbar.', 'The school website is unreachable because of overload.') },
  { goal: 'f', story: L('Ein Stromausfall legt den Rechner im Sekretariat lahm.', 'A power cut stops the computer in the office.') },
  { goal: 'a', story: L('Jemand verschickt Nachrichten und gibt sich als deine Lehrkraft aus.', 'Someone sends messages pretending to be your teacher.') },
  { goal: 'a', story: L('Ein Konto trägt deinen Namen, gehört dir aber nicht.', 'An account bears your name but is not yours.') },
];

export const MALWARE_CASES: { story: Txt; kind: number }[] = [
  { kind: 0, story: L('Ein Programmteil hängt an einer Datei und wird aktiv, wenn du sie ausführst.', 'A piece of code is attached to a file and becomes active when you run it.') },
  { kind: 0, story: L('Nach dem Start eines infizierten Programms werden weitere Programme befallen.', 'After starting an infected program, further programs are infected.') },
  { kind: 1, story: L('Ein Programm kopiert sich über das Netz auf andere Rechner, ohne dass jemand klickt.', 'A program copies itself over the network to other computers without any click.') },
  { kind: 1, story: L('Über eine Lücke befällt ein Programm nachts von allein alle Rechner im Netz.', 'Through a flaw, a program infects every computer in the network overnight, all by itself.') },
  { kind: 2, story: L('Ein „kostenloses Spiel“ liest nebenbei Passwörter aus.', 'A “free game” reads passwords on the side.') },
  { kind: 2, story: L('Ein Werkzeug zum „Akku sparen“ öffnet heimlich einen Zugang für Fremde.', 'A “battery saver” tool secretly opens access for strangers.') },
  { kind: 3, story: L('Alle Dateien sind verschlüsselt und eine Meldung verlangt Geld.', 'All files are encrypted and a message demands money.') },
  { kind: 3, story: L('Fotos lassen sich nicht öffnen, ein Text bietet den Schlüssel gegen Zahlung an.', 'Photos will not open; a text offers the key for payment.') },
];

const STRATEGY_TEXT: Record<StrategyId, Txt> = {
  keine: L('keine Sicherung', 'no backup'),
  dauer: L('Festplatte dauerhaft angeschlossen, tägliche Sicherung', 'external disk always connected, daily backup'),
  woche: L('Festplatte, nur sonntags angeschlossen', 'external disk, plugged in on Sundays only'),
  drei: L('3-2-1: Festplatte sonntags und Online-Sicherung täglich', '3-2-1: disk on Sundays and daily online backup'),
};
const EVENT_TEXT: Record<EventId, Txt> = {
  platte: L('Festplatte des Laptops defekt', 'laptop disk failure'),
  erpresser: L('Erpressungsprogramm', 'ransomware'),
  diebstahl: L('Diebstahl von Laptop und angeschlossenen Geräten', 'theft of laptop and connected devices'),
  brand: L('Brand zu Hause', 'fire at home'),
};
export { EVENT_TEXT, STRATEGY_TEXT };

const goalNames = (ids: GoalId[]): Txt => L(ids.map((g) => GOALS[g].name.de).join(', '), ids.map((g) => GOALS[g].name.en).join(', '));

/** Alle nicht leeren Zielmengen. */
const GOAL_SETS: GoalId[][] = Array.from({ length: 15 }, (_, k) => GOAL_IDS.filter((_g, i) => ((k + 1) >> i) & 1));

const RIGHT_WRONG: Txt[] = [
  L('Bis morgen warten und hoffen, dass nichts passiert.', 'Wait until tomorrow and hope nothing happens.'),
  L('Auf die Nachricht antworten und fragen, ob sie echt ist.', 'Reply to the message and ask whether it is real.'),
  L('Noch einmal auf der Seite anmelden, um zu testen.', 'Sign in on the page once more to test it.'),
  L('Aus Scham niemandem davon erzählen.', 'Tell no one out of embarrassment.'),
  L('Die Nachricht an alle Freunde weiterleiten.', 'Forward the message to all your friends.'),
];

export function makeTask(n: number): Task {
  const num = clampInt(n, 1, 999, 1);
  const kind = ((num - 1) % TASK_COUNT) + 1;
  const rng = seededRandom(num * 7919 + 17);
  rng();
  switch (kind) {
    case 1:
      return domainTask(rng, kind, 'basic', ['echt', 'unterdomain', 'pfad', 'strich']);
    case 2: {
      const provider = PROVIDERS[pick(rng, PROVIDER_IDS)];
      const right = genUrl(rng, provider.domain, 'echt');
      const tricks: GenTrick[] = ['unterdomain', 'pfad', 'strich', 'aehnlich'];
      const c = choose(rng, same(right), tricks.map((t) => same(genUrl(rng, provider.domain, t))));
      return {
        kind,
        level: 'basic',
        question: both(L('Der Anbieter benutzt die Domain „{d}“. Welche Adresse gehört wirklich dazu?', 'The provider uses the domain “{d}”. Which address really belongs to it?'), { d: provider.domain }),
        ...c,
        solution: both(L('Richtig ist „{u}“: Direkt vor dem ersten Schrägstrich steht „{d}“.', 'Correct is “{u}”: just before the first slash stands “{d}”.'), { u: right, d: provider.domain }),
      };
    }
    case 3: {
      const sign = pick(rng, SIGN_SENTENCES.filter((s) => s.sign !== 'absender' && s.sign !== 'link' && s.sign !== 'anhang'));
      const c = choose(rng, sign.text, PLAIN_SENTENCES);
      return {
        kind,
        level: 'basic',
        question: L('Welcher Satz ist ein Warnzeichen?', 'Which sentence is a warning sign?'),
        ...c,
        solution: join(L(`„${sign.text.de}“ zeigt:`, `“${sign.text.en}” shows:`), SIGNS[sign.sign].name),
      };
    }
    case 4: {
      const s = pick(rng, SIGN_SENTENCES);
      const others = (Object.keys(SIGNS) as SignId[]).filter((id) => id !== s.sign && !s.near?.includes(id));
      const c = choose(rng, SIGNS[s.sign].name, others.map((id) => SIGNS[id].name));
      return {
        kind,
        level: 'basic',
        question: L(`Welches Warnzeichen ist das? „${s.text.de}“`, `Which warning sign is this? “${s.text.en}”`),
        ...c,
        solution: join(SIGNS[s.sign].name, SIGNS[s.sign].tip, ': '),
      };
    }
    case 5: {
      const s = pick(rng, SINGLE);
      const c = choose(rng, GOALS[s.goal].name, GOAL_IDS.filter((g) => g !== s.goal).map((g) => GOALS[g].name));
      return {
        kind,
        level: 'basic',
        question: L(`Welches Schutzziel ist verletzt? ${s.story.de}`, `Which security goal is violated? ${s.story.en}`),
        ...c,
        solution: join(GOALS[s.goal].name, GOALS[s.goal].question, ': '),
      };
    }
    case 6: {
      const s = pick(rng, MALWARE_CASES);
      const m = MALWARE[s.kind]!;
      const c = choose(rng, m.name, MALWARE.filter((x) => x !== m).map((x) => x.name));
      return { kind, level: 'basic', question: L(`Was ist das am ehesten? ${s.story.de}`, `What is this most likely? ${s.story.en}`), ...c, solution: join(m.name, m.what, ': ') };
    }
    case 7:
      return domainTask(rng, kind, 'advanced', ['at', 'port', 'tief']);
    case 8: {
      const k = Math.floor(rng() * 4) + 1;
      const signs = shuffle(rng, SIGN_SENTENCES).slice(0, k).map((s) => s.text);
      const plain = shuffle(rng, PLAIN_SENTENCES).slice(0, 5 - k);
      const all = shuffle(rng, [...signs, ...plain]);
      const list = (lang: 'de' | 'en') => all.map((s, i) => `(${i + 1}) ${s[lang]}`).join('\n');
      const found = all.map((s, i) => (signs.includes(s) ? i + 1 : 0)).filter(Boolean);
      return {
        kind,
        level: 'advanced',
        question: L(`Wie viele dieser Sätze sind Warnzeichen?\n${list('de')}`, `How many of these sentences are warning signs?\n${list('en')}`),
        answer: k,
        solution: both(L('Anzahl: {k} ({k|Satz|Sätze} {l}). Der Rest fordert nichts Gefährliches.', 'Count: {k} ({k|sentence|sentences} {l}). The rest asks for nothing dangerous.'), { k, l: found.join(', ') }),
      };
    }
    case 9: {
      const inc = pick(rng, INCIDENTS);
      const right = goalNames(inc.yes);
      const c = choose(rng, right, GOAL_SETS.filter((s) => s.join('') !== inc.yes.join('')).map(goalNames));
      return {
        kind,
        level: 'advanced',
        question: L(`Welche Schutzziele sind verletzt? ${inc.story.de}`, `Which security goals are violated? ${inc.story.en}`),
        ...c,
        solution: L(inc.yes.map((g) => `${GOALS[g].name.de}: ${inc.why[g].de}`).join(' '), inc.yes.map((g) => `${GOALS[g].name.en}: ${inc.why[g].en}`).join(' ')),
      };
    }
    case 10: {
      const s = pick(rng, STRATEGY_IDS);
      const e = pick(rng, EVENT_IDS);
      const day = 2 + Math.floor(rng() * (DAYS - 1));
      const run = backupRun(s, e, day);
      return {
        kind,
        level: 'advanced',
        question: L(
          fill('Jeden Tag entsteht eine neue Datei, gesichert wird abends. Tag 7 und Tag 14 sind Sonntage. Sicherung: {s}. Am Morgen von Tag {d}: {e}. Wie viele Dateien sind noch da (vorher: {m})?', { s: STRATEGY_TEXT[s].de, d: day, e: EVENT_TEXT[e].de, m: day - 1 }),
          fill('One new file is created every day, backup runs in the evening. Days 7 and 14 are Sundays. Backup: {s}. On the morning of day {d}: {e}. How many files are left (before: {m})?', { s: STRATEGY_TEXT[s].en, d: day, e: EVENT_TEXT[e].en, m: day - 1 }),
        ),
        answer: run.kept.length,
        solution: both(L('Noch da: {k}. Getroffen werden alle Kopien, die der Vorfall erreicht; die Dateien in den übrigen Kopien zählen.', 'Left: {k}. All copies the incident reaches are lost; files in the other copies count.'), { k: run.kept.length }),
      };
    }
    case 11: {
      const combos = STRATEGY_IDS.flatMap((s) => EVENT_IDS.map((e) => ({ s, e })));
      const day = 10;
      const label = (x: { s: StrategyId; e: EventId }): Txt => both(L('{s} — Vorfall: {e}', '{s} — incident: {e}'), { s: STRATEGY_TEXT[x.s].de, e: EVENT_TEXT[x.e].de });
      const safe = combos.filter((x) => backupRun(x.s, x.e, day).lost.length === 0);
      const unsafe = combos.filter((x) => backupRun(x.s, x.e, day).lost.length > 0);
      const right = pick(rng, safe);
      const en = (x: { s: StrategyId; e: EventId }): Txt => L(label(x).de, fill('{s} — incident: {e}', { s: STRATEGY_TEXT[x.s].en, e: EVENT_TEXT[x.e].en }));
      const c = choose(rng, en(right), unsafe.map(en));
      return {
        kind,
        level: 'advanced',
        question: both(L('Ein Vorfall am Morgen von Tag {d}, der letzte Sonntag war Tag 7. In welchem Fall bleiben alle Dateien erhalten?', 'An incident on the morning of day {d}; the last Sunday was day 7. In which case do all files survive?'), { d: day }),
        ...c,
        solution: join(en(right), L('Mindestens eine unberührte Kopie enthält alle Dateien.', 'At least one untouched copy holds all files.'), '. '),
      };
    }
    default: {
      const sit = pick(rng, SITUATIONS);
      const first = ACTIONS[sit.steps[0]!];
      const c = choose(rng, first.do, RIGHT_WRONG);
      return {
        kind,
        level: 'advanced',
        question: L(`Lage: ${sit.title.de}. Was tust du zuerst?`, `Situation: ${sit.title.en}. What do you do first?`),
        ...c,
        solution: join(first.do, first.why),
      };
    }
  }
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

export function checkTask(task: Task, input: string): Verdict {
  const s = input.trim();
  if (!/^\d{1,3}$/.test(s)) return 'invalid';
  const n = Number(s);
  if (task.options) {
    if (n < 1 || n > task.options.length) return 'invalid';
    return n - 1 === task.answer ? 'ok' : 'wrong';
  }
  return n === task.answer ? 'ok' : 'wrong';
}

