/**
 * Rechenlogik der Simulation „Gefahren erkennen“: Webadressen und
 * Absender zerlegen, Nachrichten beurteilen, Schutzziele prüfen und die
 * Datensicherung nach einem Vorfall nachrechnen. Ohne Zeichnen.
 */
export interface Txt {
  de: string;
  en: string;
}

export const txt = (de: string, en: string): Txt => ({ de, en });

export function clampInt(v: unknown, lo: number, hi: number, fallback: number): number {
  const n = typeof v === 'number' ? v : Number.parseInt(String(v), 10);
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.trunc(n))) : fallback;
}

/* ------------------------------------------------------------------ */
/* Webadresse zerlegen                                                 */
/* ------------------------------------------------------------------ */

export interface AddressParts {
  /** ohne „://“ */
  scheme: string;
  /** Benutzerangabe vor dem @, ohne @ */
  userInfo: string;
  /** Rechnername ohne Port, klein */
  host: string;
  port: string;
  /** alle Teile vor der Domain, ohne Punkt am Ende */
  subdomain: string;
  /** die letzten zwei Teile (Lernmodell) */
  domain: string;
  /** Domain ohne Endung */
  name: string;
  /** Endung ohne Punkt */
  tld: string;
  /** ab dem ersten /, ? oder # */
  path: string;
  /** Rechnername ist eine Zahlenadresse */
  ip: boolean;
}

export function parseAddress(address: string): AddressParts {
  const s = address.trim();
  const sm = /^([a-z][a-z0-9+.-]*):\/\//i.exec(s);
  const scheme = sm ? sm[1]!.toLowerCase() : '';
  const rest = sm ? s.slice(sm[0].length) : s;
  const cut = rest.search(/[/?#]/);
  const authority = cut < 0 ? rest : rest.slice(0, cut);
  const path = cut < 0 ? '' : rest.slice(cut);
  const at = authority.lastIndexOf('@');
  const userInfo = at < 0 ? '' : authority.slice(0, at);
  let host = at < 0 ? authority : authority.slice(at + 1);
  let port = '';
  const pm = /:(\d*)$/.exec(host);
  if (pm) {
    port = pm[1]!;
    host = host.slice(0, pm.index);
  }
  host = host.toLowerCase();
  const ip = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
  const labels = host.split('.');
  const many = !ip && labels.length > 1;
  const tld = many ? labels[labels.length - 1]! : '';
  const name = many ? labels[labels.length - 2]! : ip ? '' : host;
  const domain = ip ? host : many ? `${name}.${tld}` : host;
  const subdomain = !ip && labels.length > 2 ? labels.slice(0, -2).join('.') : '';
  return { scheme, userInfo, host, port, subdomain, domain, name, tld, path, ip };
}

export type PieceKind = 'scheme' | 'user' | 'sub' | 'domain' | 'tld' | 'port' | 'path';

export interface Piece {
  kind: PieceKind;
  text: string;
}

/** Die Adresse in Stücke zerlegt; aneinandergehängt ergeben sie wieder die Adresse. */
export function pieces(address: string): Piece[] {
  const a = parseAddress(address);
  const out: Piece[] = [];
  const push = (kind: PieceKind, text: string) => {
    if (text) out.push({ kind, text });
  };
  if (a.scheme) push('scheme', `${a.scheme}://`);
  if (a.userInfo) push('user', `${a.userInfo}@`);
  if (a.ip) push('domain', a.host);
  else {
    if (a.subdomain) push('sub', `${a.subdomain}.`);
    push('domain', a.name);
    if (a.tld) push('tld', `.${a.tld}`);
  }
  if (a.port) push('port', `:${a.port}`);
  push('path', a.path);
  return out;
}

/** Die Teile des Rechnernamens von rechts nach links. */
export const readFromRight = (address: string): string[] => parseAddress(address).host.split('.').reverse();

/** Gehört die Adresse zur erwarteten Domain? */
export const belongsTo = (address: string, officialDomain: string): boolean => parseAddress(address).domain === officialDomain;

/** Domain hinter dem letzten @ einer Mail-Adresse, nach derselben Zwei-Teile-Regel. */
export function mailDomain(address: string): string {
  const host = address.slice(address.lastIndexOf('@') + 1).toLowerCase();
  return host.split('.').slice(-2).join('.');
}

/* ------------------------------------------------------------------ */
/* Nachrichten                                                         */
/* ------------------------------------------------------------------ */

export type SignId = 'druck' | 'drohung' | 'gewinn' | 'geld' | 'geheim' | 'absender' | 'link' | 'anhang' | 'code';

export type PartRole = 'absender' | 'betreff' | 'text' | 'link' | 'anhang';

export interface Part {
  role: PartRole;
  text: Txt;
  /** Ziel eines Links oder die volle Absenderadresse. */
  target?: string;
  sign?: SignId;
  /** Warum (kein) Warnzeichen. */
  why: Txt;
}

export type Channel = 'mail' | 'sms' | 'messenger' | 'aushang';

export interface Message {
  id: string;
  channel: Channel;
  title: Txt;
  /** Domain, die der angebliche Absender wirklich benutzt; '' ohne Anbieter. */
  official: string;
  fraud: boolean;
  /** Enthält Rechtschreibfehler. */
  typos: boolean;
  parts: Part[];
  /** Begründung des Urteils. */
  verdict: Txt;
}

export const signsOf = (m: Message): SignId[] => [...new Set(m.parts.flatMap((p) => (p.sign ? [p.sign] : [])))];

/** Indizes (ab 1) der Stellen mit Warnzeichen. */
export const signParts = (m: Message): number[] => m.parts.flatMap((p, i) => (p.sign ? [i + 1] : []));

/** Angetippte Stellen aus dem Link lesen: Ziffern 1–9, jede höchstens einmal. */
export function parseMarks(s: string, count: number): number[] {
  const out: number[] = [];
  for (const c of String(s)) {
    const n = c.charCodeAt(0) - 48;
    if (n >= 1 && n <= count && !out.includes(n)) out.push(n);
  }
  return out.sort((a, b) => a - b);
}

export interface Found {
  hits: number;
  total: number;
  wrong: number;
}

export function foundCount(m: Message, marks: number[]): Found {
  const want = signParts(m);
  return { hits: marks.filter((i) => want.includes(i)).length, total: want.length, wrong: marks.filter((i) => !want.includes(i)).length };
}

export type Judgement = '' | 'b' | 'e';

export const judgementRight = (m: Message, j: Judgement): boolean | null => (j === '' ? null : (j === 'b') === m.fraud);

/* ------------------------------------------------------------------ */
/* Schutzziele                                                         */
/* ------------------------------------------------------------------ */

export type GoalId = 'v' | 'i' | 'f' | 'a';
export const GOAL_IDS: GoalId[] = ['v', 'i', 'f', 'a'];

export interface Incident {
  id: string;
  title: Txt;
  story: Txt;
  yes: GoalId[];
  /** Begründung für jedes der vier Ziele (ob betroffen oder nicht). */
  why: Record<GoalId, Txt>;
}

/** Gewählte Ziele aus dem Link lesen (Reihenfolge immer v, i, f, a). */
export const parseGoals = (s: string): GoalId[] => GOAL_IDS.filter((g) => String(s).toLowerCase().includes(g));

export const goalsMatch = (chosen: GoalId[], incident: Incident): boolean => chosen.length === incident.yes.length && incident.yes.every((g) => chosen.includes(g));

/* ------------------------------------------------------------------ */
/* Datensicherung                                                      */
/* ------------------------------------------------------------------ */

export const DAYS = 14;

export type StrategyId = 'keine' | 'dauer' | 'woche' | 'drei';
export type EventId = 'platte' | 'erpresser' | 'diebstahl' | 'brand';
export const STRATEGY_IDS: StrategyId[] = ['keine', 'dauer', 'woche', 'drei'];
export const EVENT_IDS: EventId[] = ['platte', 'erpresser', 'diebstahl', 'brand'];

export type CopyId = 'laptop' | 'platte' | 'online';

export interface CopyState {
  id: CopyId;
  /** Außer Haus gelagert. */
  away: boolean;
  /** Ständig mit dem Rechner verbunden. */
  connected: boolean;
  /** Tage, deren Datei dort liegt (vor dem Vorfall). */
  files: number[];
  /** Vom Vorfall zerstört. */
  hit: boolean;
}

export interface BackupRun {
  day: number;
  /** Dateien, die es am Morgen von Tag `day` gibt. */
  before: number[];
  copies: CopyState[];
  kept: number[];
  lost: number[];
}

const range = (to: number): number[] => Array.from({ length: Math.max(0, to) }, (_, i) => i + 1);

/** Letzter Sicherungstag (Sonntag = Tag 7, 14) vor dem Morgen von Tag `day`. */
export const lastSunday = (day: number): number => Math.floor((day - 1) / 7) * 7;

/** Die Kopien am Morgen von Tag `day`, noch ohne Vorfall. */
export function copiesOf(strategy: StrategyId, day: number): CopyState[] {
  const all = range(day - 1);
  const out: CopyState[] = [{ id: 'laptop', away: false, connected: true, files: all, hit: false }];
  if (strategy === 'dauer') out.push({ id: 'platte', away: false, connected: true, files: all, hit: false });
  if (strategy === 'woche' || strategy === 'drei') out.push({ id: 'platte', away: false, connected: false, files: range(lastSunday(day)), hit: false });
  if (strategy === 'drei') out.push({ id: 'online', away: true, connected: false, files: all, hit: false });
  return out;
}

/** Was der Vorfall trifft. */
export function isHit(event: EventId, c: Pick<CopyState, 'id' | 'away' | 'connected'>): boolean {
  if (event === 'platte') return c.id === 'laptop';
  if (event === 'erpresser' || event === 'diebstahl') return c.connected;
  return !c.away;
}

export function backupRun(strategy: StrategyId, event: EventId, day: number): BackupRun {
  const d = clampInt(day, 2, DAYS, 10);
  const copies = copiesOf(strategy, d).map((c) => ({ ...c, hit: isHit(event, c) }));
  const before = range(d - 1);
  const kept = before.filter((f) => copies.some((c) => !c.hit && c.files.includes(f)));
  return { day: d, before, copies, kept, lost: before.filter((f) => !kept.includes(f)) };
}

export interface Rule321 {
  copies: number;
  devices: number;
  away: number;
  ok: boolean;
}

/** 3 Kopien (mit dem Original), 2 verschiedene Speicher, 1 außer Haus. */
export function rule321(strategy: StrategyId): Rule321 {
  const c = copiesOf(strategy, 2);
  const copies = c.length;
  const devices = new Set(c.map((x) => x.id)).size;
  const away = c.filter((x) => x.away).length;
  return { copies, devices, away, ok: copies >= 3 && devices >= 2 && away >= 1 };
}
