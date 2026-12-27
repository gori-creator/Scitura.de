/**
 * Rechenlogik zu „Datenspuren und Datenschutz“: Tabellen verknüpfen (Vergröbern,
 * k-Anonymität), Verfolgen über einen eingebetteten Werbedienst, Spuren eines
 * Tages und Datensparsamkeit. Alles reine Funktionen auf erfundenen Daten.
 */
import { APPS, EVENTS, PEOPLE, ROWS, SITES, type AppId, type Person, type Row, type TraceEvent } from './data';
import { txt, type Txt } from './model-text';

export { txt, type Txt } from './model-text';

export const clampInt = (v: unknown, min: number, max: number, fallback: number): number => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && /^-?\d{1,6}$/.test(v.trim()) ? Number(v.trim()) : NaN;
  if (!Number.isInteger(n)) return fallback;
  return Math.min(max, Math.max(min, n));
};

/* ------------------------------------------------------------------ */
/* Verknüpfen                                                          */
/* ------------------------------------------------------------------ */

/** Postleitzahl: alle fünf Stellen, nur die ersten zwei oder gar nicht. */
export type PlzLevel = '5' | '2' | '0';
/** Geburtsangabe: ganzes Datum, Jahr, Jahrzehnt oder gar nicht. */
export type BirthLevel = 'd' | 'j' | 'a' | '0';
export interface Levels {
  plz: PlzLevel;
  birth: BirthLevel;
  sex: boolean;
}

export const PLZ_LEVELS: readonly PlzLevel[] = ['5', '2', '0'];
export const BIRTH_LEVELS: readonly BirthLevel[] = ['d', 'j', 'a', '0'];

export const plzText = (plz: string, level: PlzLevel): string => (level === '5' ? plz : level === '2' ? `${plz.slice(0, 2)}…` : '–');

export function birthText(b: Person['born'], level: BirthLevel, lang: 'de' | 'en' = 'de'): string {
  if (level === 'd') return [String(b.d).padStart(2, '0'), String(b.m).padStart(2, '0'), b.y].join(lang === 'de' ? '.' : '/');
  if (level === 'j') return String(b.y);
  if (level === 'a') {
    const from = Math.floor(b.y / 10) * 10;
    return `${from}–${from + 9}`;
  }
  return '–';
}

/** Abkürzung in der Sprache der Seite: w/m, englisch f/m. */
export const sexText = (s: Person['sex'], on: boolean, lang: 'de' | 'en' = 'de'): string => (!on ? '–' : s === 'w' && lang === 'en' ? 'f' : s);

/** Vergröberter Schlüssel: Zeilen mit gleichem Schlüssel sehen gleich aus. */
export const groupKey = (p: Pick<Person, 'plz' | 'born' | 'sex'>, l: Levels): string => `${plzText(p.plz, l.plz)}|${birthText(p.born, l.birth)}|${sexText(p.sex, l.sex)}`;

/** Alle Zeilen der Tabelle ohne Namen, die zur gesuchten Person passen. */
export function matching(target: Person, l: Levels, rows: readonly Row[] = ROWS): Row[] {
  const key = groupKey(target, l);
  return rows.filter((r) => groupKey(r, l) === key);
}

/** Gruppen gleich aussehender Zeilen, in Reihenfolge des ersten Vorkommens. */
export function groups(l: Levels, rows: readonly Row[] = ROWS): Row[][] {
  const map = new Map<string, Row[]>();
  for (const r of rows) {
    const k = groupKey(r, l);
    const list = map.get(k);
    if (list) list.push(r);
    else map.set(k, [r]);
  }
  return [...map.values()];
}

/** k der Tabelle: Größe der kleinsten Gruppe. */
export const kValue = (l: Levels, rows: readonly Row[] = ROWS): number => Math.min(...groups(l, rows).map((g) => g.length));

/** Anzahl der Zeilen, die allein in ihrer Gruppe sind. */
export const uniqueRows = (l: Levels, rows: readonly Row[] = ROWS): number => groups(l, rows).filter((g) => g.length === 1).length;

/** Gruppen, in denen alle dieselbe Antwort haben: Dann verrät auch die Gruppe das Geheimnis. */
export const sameAnswerGroups = (l: Levels, rows: readonly Row[] = ROWS): Row[][] => groups(l, rows).filter((g) => g.length > 1 && g.every((r) => r.appointment === g[0]!.appointment));

export interface LinkResult {
  rows: Row[];
  /** Sicher bekannt: alle passenden Zeilen haben diese Antwort. */
  answer: boolean | null;
  k: number;
}

export function link(target: Person, l: Levels): LinkResult {
  const rows = matching(target, l);
  const same = rows.every((r) => r.appointment === rows[0]!.appointment);
  return { rows, answer: same ? rows[0]!.appointment : null, k: kValue(l) };
}

export const person = (n: number): Person => PEOPLE[clampInt(n, 1, PEOPLE.length, 1) - 1]!;

/* ------------------------------------------------------------------ */
/* Verfolgen                                                           */
/* ------------------------------------------------------------------ */

export interface TrackSettings {
  /** Cookies des eingebetteten Dienstes (Drittanbieter) erlaubt. */
  cookies: boolean;
  /** Ab dem vierten Besuch ein privates Fenster. */
  privateWindow: boolean;
  /** Nach dem dritten Besuch alle Cookies gelöscht. */
  clear: boolean;
  /** Der Browser lädt Anfragen an den Werbedienst gar nicht. */
  blocker: boolean;
}

export interface Visit {
  site: (typeof SITES)[number];
  /** Fragt der Browser beim Besuch den Werbedienst an? */
  adRequest: boolean;
  /** Kennnummer, die der Dienst sieht (Garderobenmarke), sonst `null`. */
  id: string | null;
  private: boolean;
  /** Bekommt der Browser bei diesem Besuch eine neue Marke? */
  newId: boolean;
}

/** Aus dem Dokumentationsbereich (keine echte Adresse). */
export const IP = '203.0.113.7';
export const BROWSER = txt('Browser X, Deutsch, Bildschirm 1280 × 720', 'Browser X, German, screen 1280 × 720');
const IDS = ['K-4711', 'K-8022', 'K-1305'] as const;

export function track(s: TrackSettings): Visit[] {
  let jar: string | null = null;
  let jarNo = 0;
  return SITES.map((site, i) => {
    const priv = s.privateWindow && i >= 3;
    // Neuer Cookie-Speicher: privates Fenster ab Besuch 4 oder Löschen nach Besuch 3.
    if (i === 3 && (s.clear || s.privateWindow)) jar = null;
    const adRequest = site.ad && !s.blocker;
    let id: string | null = null;
    let newId = false;
    if (adRequest && s.cookies) {
      if (jar === null) {
        jar = priv ? IDS[2] : IDS[jarNo++ % 2]!;
        newId = true;
      }
      id = jar;
    }
    return { site, adRequest, id, private: priv, newId };
  });
}

export interface TrackSummary {
  /** Besuche, von denen der Werbedienst erfährt. */
  seen: number;
  /** Verschiedene Kennnummern, die er vergeben hat. */
  ids: string[];
  /** Größte Zahl von Besuchen, die eine Kennnummer verbindet. */
  biggest: number;
  /** Könnte er die Besuche über Adresse und Browsermerkmale zusammenführen (Vermutung)? */
  guessable: boolean;
}

export function summary(visits: readonly Visit[]): TrackSummary {
  const seen = visits.filter((v) => v.adRequest);
  const ids = [...new Set(seen.map((v) => v.id).filter((x): x is string => x !== null))];
  const biggest = Math.max(0, ...ids.map((id) => seen.filter((v) => v.id === id).length));
  return { seen: seen.length, ids, biggest, guessable: seen.length >= 2 };
}

/* ------------------------------------------------------------------ */
/* Spuren eines Tages                                                  */
/* ------------------------------------------------------------------ */

export interface Conclusion {
  event: TraceEvent;
  /** `false`: Der Schluss ist falsch (zeigt sich erst, wenn man nachfragt). */
  right: boolean;
}

/** Schlüsse aus den ersten `step` Spuren. `noPlace` entfernt die Ortsangabe aus dem Foto. */
export function profile(step: number, noPlace = false): Conclusion[] {
  return EVENTS.slice(0, clampInt(step, 1, EVENTS.length, EVENTS.length))
    .filter((e) => !(noPlace && e.photo))
    .map((event) => ({ event, right: event.right }));
}

/** Zeitraum, in dem Kim nach den Spuren sicher nicht zu Hause war (Morgen bis Abend). */
export const AWAY = { from: '07:18', to: '22:15' };

/* ------------------------------------------------------------------ */
/* Datensparsamkeit                                                    */
/* ------------------------------------------------------------------ */

/** Anzahl der Menschen in der erfundenen Stadt des Rechenbeispiels. */
export const CITY = 10000;

export interface Minimal {
  /** Gegebene Angaben und Berechtigungen. */
  given: number;
  /** Davon für den Zweck nicht nötig. */
  extra: number;
  /** Nötige, die fehlen. */
  missing: number;
  works: boolean;
  /** Angaben, die allein schon auf eine Person zeigen. */
  direct: number;
  /** Geschätzte Zahl passender Menschen in der Stadt (mindestens 1). */
  people: number;
}

/** `bits` hat je Angabe 1 (gegeben) oder 0; fehlende Zeichen gelten als gegeben. */
export const giveList = (appId: AppId, bits: string): boolean[] => APPS[appId].items.map((_, i) => bits[i] !== '0');

export const toggleBit = (appId: AppId, bits: string, i: number): string => {
  const list = giveList(appId, bits);
  if (i >= 0 && i < list.length) list[i] = !list[i];
  return list.map((b) => (b ? '1' : '0')).join('');
};

export const onlyNeeded = (appId: AppId): string => APPS[appId].items.map((it) => (it.needed ? '1' : '0')).join('');

export function minimise(appId: AppId, bits: string): Minimal {
  const items = APPS[appId].items;
  const on = giveList(appId, bits);
  let factor = 1;
  let direct = 0;
  items.forEach((it, i) => {
    if (!on[i]) return;
    if (it.direct) direct++;
    else factor *= 1 / it.parts;
  });
  const given = on.filter(Boolean).length;
  const extra = items.filter((it, i) => on[i] && !it.needed).length;
  const missing = items.filter((it, i) => !on[i] && it.needed).length;
  const people = direct > 0 ? 1 : Math.max(1, Math.round(CITY * factor));
  return { given, extra, missing, works: missing === 0, direct, people };
}

/* ------------------------------------------------------------------ */
/* Kopien eines Fotos (Irrtum „gelöscht“)                              */
/* ------------------------------------------------------------------ */

export interface Copy {
  where: Txt;
  /** Verschwindet, wenn man die eigene Datei auf dem Handy löscht. */
  own: boolean;
}

export const COPIES: readonly Copy[] = [
  { where: txt('dein Handy', 'your phone'), own: true },
  { where: txt('automatische Sicherung im Netzspeicher', 'automatic backup in online storage'), own: false },
  { where: txt('Handy von Noah (Klassenchat)', 'Noah’s phone (class chat)'), own: false },
  { where: txt('Handy von Yara (Klassenchat)', 'Yara’s phone (class chat)'), own: false },
  { where: txt('weitergeleitet an eine Gruppe mit 30 Personen', 'forwarded to a group of 30 people'), own: false },
];

export const copiesLeft = (): number => COPIES.filter((c) => !c.own).length;
