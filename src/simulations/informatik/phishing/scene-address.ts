/**
 * Ansicht „Adressen prüfen“: Eine erfundene Webadresse Schritt für Schritt
 * zerlegen, oder einen E-Mail-Absender aufdecken.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, breakLong, chip, measure, paragraph, paragraphHeight, tag, text, title, wrap, type View } from './common';
import { ADDRESSES, PROVIDERS, SENDERS, TRICKS } from './data';
import { photos } from './fill-photos';
import { mailDomain, parseAddress, pieces, readFromRight, txt as L, type PieceKind } from './model';

export const WEB_STEPS = 5;
export const POST_STEPS = 3;

export interface AddressState {
  ak: 'web' | 'post';
  /** Nummer ab 1. */
  index: number;
  step: number;
  hidden: boolean;
}

const caseOf = (s: AddressState) => ADDRESSES[s.index - 1]!;
const senderOf = (s: AddressState) => SENDERS[s.index - 1]!;

export function addressMessage(v: Pick<View, 't'>, s: AddressState): string {
  if (s.ak === 'post') {
    const c = senderOf(s);
    if (s.step < 2) return v.t(L('Der Anzeigename lautet „{n}“. Die Adresse ist noch verdeckt.', 'The display name is “{n}”. The address is still hidden.'), { n: v.t(c.display) });
    if (s.step < 3) return v.t(L('Die Adresse hinter dem Anzeigenamen lautet {a}.', 'The address behind the display name is {a}.'), { a: c.address });
    if (s.hidden) return v.t(L('Die Bewertung ist verdeckt.', 'The verdict is hidden.'));
    return `${mailDomain(c.address) === PROVIDERS[c.provider].domain ? v.t(L('Die Domain passt.', 'The domain matches.')) : v.t(L('Die Domain passt nicht.', 'The domain does not match.'))} ${v.t(c.why)}`;
  }
  const c = caseOf(s);
  const a = parseAddress(c.url);
  const msgs = [
    L('Sieh dir die ganze Adresse an: {u}', 'Look at the whole address: {u}'),
    L('Trenne am ersten einzelnen Schrägstrich: davor steht der Rechnername, danach der Pfad.', 'Cut at the first single slash: before it is the computer name, after it the path.'),
    L('Alles vor einem @ und ein Port nach „:“ gehören nicht zum Rechnernamen.', 'Anything before an @ and a port after “:” are not part of the computer name.'),
    L('Lies den Rechnernamen von rechts: Endung, dann Name. Beides zusammen ist die Domain.', 'Read the computer name from the right: ending, then name. Together they are the domain.'),
  ];
  if (s.step < 5) return v.t(msgs[s.step - 1]!, { u: c.url });
  if (s.hidden) return v.t(L('Die Bewertung ist verdeckt.', 'The verdict is hidden.'));
  const same = a.domain === PROVIDERS[c.provider].domain;
  return v.t(
    same ? L('Die Domain {d} passt zum Anbieter. {w}', 'The domain {d} matches the provider. {w}') : L('Die Domain {d} gehört nicht zum Anbieter ({o}). {w}', 'The domain {d} does not belong to the provider ({o}). {w}'),
    { d: a.domain, o: PROVIDERS[c.provider].domain, w: v.t(TRICKS[c.trick].why) },
  );
}

/** Nummern-Knöpfe für die Auswahl. Gibt die Höhe zurück. */
export function numberRow(v: View, x: number, y: number, w: number, count: number, selected: number, id: string, label: (i: number) => string): number {
  const perRow = v.compact ? Math.min(6, count) : count;
  const h = v.compact ? 44 : 34;
  const cw = (w - (perRow - 1) * 6) / perRow;
  for (let i = 1; i <= count; i++) {
    const r: Rect = { x: x + ((i - 1) % perRow) * (cw + 6), y: y + Math.floor((i - 1) / perRow) * (h + 6), w: cw, h };
    chip(v, r, String(i), { active: i === selected, size: 15 });
    v.hit(`${id}${i}`, r, label(i));
  }
  return Math.ceil(count / perRow) * (h + 6);
}

/** Zeile „Beschriftung | Wert“; gibt die Höhe zurück. */
function row(v: View, x: number, y: number, w: number, label: string, value: string, o: { accent?: string; mono?: boolean; dim?: boolean } = {}): number {
  const lw = v.compact ? 112 : 150;
  const size = v.compact ? 13 : 14;
  const lines = o.mono ? breakLong(v, value, w - lw - 12, size) : wrap(v, value, w - lw - 12, size);
  const h = Math.max(27, lines.length * 18 + 9);
  if (o.accent) box(v, { x, y: y + 1, w, h: h - 2 }, { fill: withAlpha(o.accent, v.th.dark ? 0.24 : 0.13), stroke: o.accent, width: 1.5, radius: 6 });
  else box(v, { x, y: y + 1, w, h: h - 2 }, { radius: 6 });
  text(v, label, x + 8, y + h / 2, { size: 12.5, color: v.th.muted, base: 'middle' });
  lines.forEach((ln, i) => text(v, ln, x + lw, y + h / 2 + (i - (lines.length - 1) / 2) * 18, { size, base: 'middle', mono: o.mono, weight: o.accent ? 700 : 400, color: o.dim ? v.th.muted : v.th.text }));
  return h + 3;
}

/** Die Adresse groß in Festbreite, die Domain ab Schritt 4 unterlegt. */
function bigAddress(v: View, x: number, y: number, w: number, url: string, mark: boolean): number {
  const size = v.compact ? 16 : 20;
  const lines = breakLong(v, url, w - 20, size);
  const lh = size + 8;
  const h = lines.length * lh + 16;
  box(v, { x, y, w, h }, { stroke: v.th.series[0], width: 1.5 });
  const kinds: PieceKind[] = pieces(url).flatMap((p) => Array<PieceKind>(p.text.length).fill(p.kind));
  let offset = 0;
  lines.forEach((line, li) => {
    const bx = x + 10;
    const by = y + 8 + li * lh;
    if (mark) {
      let from = -1;
      for (let i = 0; i <= line.length; i++) {
        const k = kinds[offset + i];
        const inDomain = i < line.length && (k === 'domain' || k === 'tld');
        if (inDomain && from < 0) from = i;
        if (!inDomain && from >= 0) {
          const x0 = bx + measure(v, line.slice(0, from), size, 400, true);
          const x1 = bx + measure(v, line.slice(0, i), size, 400, true);
          box(v, { x: x0 - 1, y: by, w: x1 - x0 + 2, h: lh - 2 }, { fill: withAlpha(v.th.series[3]!, v.th.dark ? 0.45 : 0.35), stroke: v.th.series[3], width: 1.5, radius: 4 });
          from = -1;
        }
      }
    }
    text(v, line, bx, by + size, { size, mono: true });
    offset += line.length;
  });
  return h;
}

export function drawAddress(v: View, r: Rect, s: AddressState): void {
  if (s.ak === 'post') drawSender(v, r, s);
  else drawWeb(v, r, s);
}

function drawWeb(v: View, r: Rect, s: AddressState): void {
  const x = 8;
  const w = r.w - 16;
  const steps = v.t(L('Schritt {i} von {n}', 'Step {i} of {n}'), { i: s.step, n: WEB_STEPS });
  let y = title(v, v.t(L('Wem gehört die Seite?', 'Whose page is it?')), x, w, steps);
  y += numberRow(v, x, y, w, ADDRESSES.length, s.index, 'ad', (i) => `${v.t(L('Adresse', 'Address'))} ${i}: ${ADDRESSES[i - 1]!.url}`) + 2;
  const c = caseOf(s);
  const p = PROVIDERS[c.provider];
  const a = parseAddress(c.url);
  y += paragraph(v, v.t(L('Erfundenes Beispiel. Gibt sich aus als: {n}', 'Invented example. Claims to be: {n}'), { n: v.t(p.name) }), x, y, w, { size: 12.5, color: v.th.muted }) + 2;
  y += bigAddress(v, x, y, w, c.url, s.step >= 4 && !s.hidden) + 8;

  const q = (k: number, val: string) => (s.step >= k ? val : '…');
  const none = v.t(L('keine', 'none'));
  const rows: [string, string, { accent?: string; mono?: boolean; dim?: boolean }][] = [[v.t(L('Protokoll', 'Protocol')), q(2, a.scheme || none), { mono: true }]];
  if (a.userInfo) rows.push([v.t(L('Vor dem @', 'Before the @')), q(3, a.userInfo), { mono: true }]);
  rows.push([v.t(L('Rechnername', 'Computer name')), q(2, s.hidden ? '?' : a.host), { mono: true }]);
  if (a.port) rows.push([v.t(L('Port', 'Port')), q(3, a.port), { mono: true }]);
  rows.push([v.t(L('Unterdomain', 'Subdomain')), q(4, s.hidden && s.step >= 4 ? '?' : a.subdomain || none), { mono: true }]);
  if (!a.ip) rows.push([v.t(L('Endung', 'Ending')), q(4, s.hidden ? '?' : `.${a.tld}`), { mono: true }]);
  rows.push([v.t(L('Domain', 'Domain')), q(4, s.hidden ? '?' : a.domain), { mono: true, accent: s.step >= 4 && !s.hidden ? v.th.series[3] : undefined }]);
  rows.push([v.t(L('Pfad', 'Path')), q(2, a.path || none), { mono: true }]);
  for (const [label, value, o] of rows) y += row(v, x, y, w, label, value, o);
  y += 4;

  const official = v.t(L('{n} hat die Domain {d}.', '{n} uses the domain {d}.'), { n: v.t(p.name), d: p.domain });
  const ok = a.domain === p.domain;
  const verdict =
    s.step < WEB_STEPS
      ? ''
      : s.hidden
        ? v.t(L('Die Bewertung ist verdeckt. Entscheide selbst.', 'The verdict is hidden. Decide yourself.'))
        : ok
          ? `${v.t(TRICKS[c.trick].title)}. ${v.t(TRICKS[c.trick].why)}`
          : `${v.t(TRICKS[c.trick].title)}. ${v.t(L('Fremde Domain: nicht anmelden.', 'Wrong domain: do not sign in.'))} ${v.t(TRICKS[c.trick].why)}`;
  const tail = paragraphHeight(v, official, w, 13) + 6 + (verdict ? paragraphHeight(v, verdict, w - 46, v.compact ? 13 : 13.5, 600) + 26 : 0);
  if (s.step >= 4 && !s.hidden && !a.ip) {
    const read = `${v.t(L('Von rechts gelesen', 'Read from the right'))}: ${readFromRight(c.url).join(' · ')}`;
    if (y + paragraphHeight(v, read, w, 13, 600) + 6 + tail < r.h - 2) y += paragraph(v, read, x, y, w, { size: 13, weight: 600 }) + 6;
  }
  y += paragraph(v, official, x, y, w, { size: 13 }) + 6;
  if (verdict) y += banner(v, x, y, w, verdict, s.hidden ? 'info' : ok ? 'ok' : 'bad') + 8;
  if (a.scheme === 'https' && s.step >= WEB_STEPS) {
    const lock = v.t(L('https und Schloss heißen nur: Die Verbindung ist verschlüsselt. Wem die Seite gehört, sagt das nicht.', 'https and the padlock only mean the connection is encrypted. It does not say who owns the page.'));
    if (y + paragraphHeight(v, lock, w, 12.5) < r.h - 4) y += paragraph(v, lock, x, y, w, { size: 12.5, color: v.th.muted }) + 8;
  }
  photos(v, x, y, w, r.h - 6, [
    { key: 'angelhaken', caption: L('Phishing: Angeln nach Daten', 'Phishing: fishing for data') },
    { key: 'lupe', caption: L('Genau lesen', 'Read closely') },
    { key: 'zahlenschloss', caption: L('Schloss = verschlüsselt, nicht: ehrlich', 'Padlock = encrypted, not: honest') },
  ]);
}

function drawSender(v: View, r: Rect, s: AddressState): void {
  const x = 8;
  const w = r.w - 16;
  let y = title(v, v.t(L('Wer schreibt wirklich?', 'Who is really writing?')), x, w, v.t(L('Schritt {i} von {n}', 'Step {i} of {n}'), { i: s.step, n: POST_STEPS }));
  y += numberRow(v, x, y, w, SENDERS.length, s.index, 'sn', (i) => `${v.t(L('Absender', 'Sender'))} ${i}`) + 2;
  const c = senderOf(s);
  const p = PROVIDERS[c.provider];
  y += paragraph(v, v.t(L('Erfundenes Beispiel. Angeblich von: {n}', 'Invented example. Claims to be from: {n}'), { n: v.t(p.name) }), x, y, w, { size: 12.5, color: v.th.muted }) + 4;
  const good = mailDomain(c.address) === p.domain;
  y += row(v, x, y, w, v.t(L('Anzeigename', 'Display name')), v.t(c.display), {});
  const shown = s.step >= 2 ? c.address : v.t(L('antippen: Adresse zeigen', 'tap: show address'));
  const addressRow: Rect = { x, y, w, h: 44 };
  y += row(v, x, y, w, v.t(L('Adresse', 'Address')), shown, { mono: s.step >= 2, accent: s.step >= 2 ? v.th.series[0] : undefined });
  if (s.step < 2) v.hit('show', addressRow, v.t(L('Adresse zeigen', 'Show address')));
  y += row(v, x, y, w, v.t(L('Nach dem @', 'After the @')), s.step >= 3 ? (s.hidden ? '?' : mailDomain(c.address)) : '…', { mono: true, accent: s.step >= 3 && !s.hidden ? v.th.series[3] : undefined });
  y += row(v, x, y, w, v.t(L('Echte Domain', 'Real domain')), p.domain, { mono: true });
  y += 6;
  if (s.step >= POST_STEPS) {
    if (s.hidden) y += banner(v, x, y, w, v.t(L('Die Bewertung ist verdeckt. Entscheide selbst.', 'The verdict is hidden. Decide yourself.')), 'info') + 8;
    else {
      y += banner(v, x, y, w, `${v.t(good ? L('Domain passt.', 'Domain matches.') : L('Domain passt nicht.', 'Domain does not match.'))} ${v.t(c.why)}`, good ? 'ok' : 'bad') + 6;
      y += 2;
    }
  }
  const note = v.t(L('Merke: Der Anzeigename beweist nicht, wer schreibt.', 'Remember: the display name does not prove who is writing.'));
  y += paragraph(v, note, x, y, w, { size: 13, weight: 700 }) + 8;
  tag(v, x, y, v.t(L('Am Handy zeigt die App oft nur den Namen', 'On phones the app often shows only the name')), v.th.series[0]!);
  y += 28;
  photos(v, x, y, w, r.h - 6, [
    { key: 'ausweis', caption: L('Ein Name allein ist kein Ausweis', 'A name alone is no ID') },
    { key: 'umschlag', caption: L('Absender auf dem Umschlag: frei wählbar', 'Sender on an envelope: freely chosen') },
    { key: 'handy', caption: L('Kleiner Bildschirm, wenig Platz', 'Small screen, little room') },
  ]);
}
