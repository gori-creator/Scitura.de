/**
 * Ansicht „Nachricht untersuchen“: Stellen antippen, Warnzeichen finden,
 * dann entscheiden: Betrug oder echt?
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, chip, paragraph, paragraphHeight, tag, text, title, wrap, breakLong, type View } from './common';
import { MESSAGES, SIGNS } from './data';
import { photos } from './fill-photos';
import { foundCount, judgementRight, signParts, txt as L, type Channel, type Judgement, type Message, type PartRole, type Txt } from './model';
import { numberRow } from './scene-address';
import type { ImageKey } from './tiles';

export interface MessageState {
  index: number;
  marks: number[];
  /** Zuletzt angetippte Stelle (ab 1), 0 keine. */
  last: number;
  judgement: Judgement;
  reveal: boolean;
  hidden: boolean;
}

export const CHANNEL_NAME: Record<Channel, Txt> = {
  mail: L('E-Mail', 'Email'),
  sms: L('SMS', 'Text message'),
  messenger: L('Messenger', 'Messenger'),
  aushang: L('Aushang', 'Poster'),
};
const ROLE_NAME: Record<PartRole, Txt> = {
  absender: L('Absender', 'Sender'),
  betreff: L('Betreff', 'Subject'),
  text: L('Text', 'Text'),
  link: L('Link', 'Link'),
  anhang: L('Anhang', 'Attachment'),
};
const CHANNEL_PHOTO: Record<Channel, ImageKey> = { mail: 'laptop', sms: 'handy', messenger: 'handy', aushang: 'pinnwand' };

const current = (s: MessageState): Message => MESSAGES[s.index - 1]!;

export function messageMessage(v: Pick<View, 't'>, s: MessageState): string {
  const m = current(s);
  if (s.judgement && !s.hidden) {
    const right = judgementRight(m, s.judgement);
    return `${v.t(right ? L('Richtig.', 'Correct.') : L('Nicht ganz.', 'Not quite.'))} ${v.t(m.verdict)}`;
  }
  const part = s.last >= 1 ? m.parts[s.last - 1] : undefined;
  if (part && !s.hidden) return `${part.sign ? `${v.t(L('Warnzeichen', 'Warning sign'))}: ${v.t(SIGNS[part.sign].name)}.` : v.t(L('Kein Warnzeichen.', 'No warning sign.'))} ${v.t(part.why)}`;
  return v.t(L('{n} {n|Stelle|Stellen} markiert. Tippe an, was verdächtig wirkt, und entscheide dann.', '{n} {n|spot|spots} marked. Tap what looks suspicious, then decide.'), { n: s.marks.length });
}

export function drawMessage(v: View, r: Rect, s: MessageState): void {
  const x = 8;
  const w = r.w - 16;
  const m = current(s);
  const reveal = s.reveal && !s.hidden;
  let y = title(v, v.t(L('Warnzeichen finden', 'Find the warning signs')), x, w);
  y += numberRow(v, x, y, w, MESSAGES.length, s.index, 'ms', (i) => `${v.t(L('Nachricht', 'Message'))} ${i}: ${v.t(MESSAGES[i - 1]!.title)}`) + 2;

  const wide = !v.compact && w >= 640;
  const side = wide ? Math.min(210, w * 0.28) : 0;
  const cw = w - (wide ? side + 10 : 0);
  const size = v.compact ? 13 : 14;
  y += paragraph(v, `${v.t(L('Erfundenes Beispiel', 'Invented example'))} · ${v.t(CHANNEL_NAME[m.channel])} · ${v.t(m.title)}`, x, y, w, { size: 12.5, weight: 700, color: v.th.muted }) + 2;
  const found = foundCount(m, s.marks);

  m.parts.forEach((part, i) => {
    const n = i + 1;
    const marked = s.marks.includes(n) || (reveal && !!part.sign);
    const inner = cw - 20;
    const lines = wrap(v, v.t(part.text), inner, size, part.role === 'betreff' ? 700 : 400);
    const target = part.role === 'link' && marked && !s.hidden && part.target ? breakLong(v, `→ ${part.target}`, inner, 12.5) : [];
    const h = 20 + lines.length * 18 + target.length * 16 + 6;
    const rr: Rect = { x, y, w: cw, h: Math.max(44, h) };
    const bad = marked && !!part.sign && !s.hidden;
    const neutral = marked && (!part.sign || s.hidden);
    const col = bad ? v.th.series[1]! : v.th.series[0]!;
    box(v, rr, bad ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.11), stroke: col, width: 2 } : neutral ? { stroke: col, width: 2, dash: [5, 3] } : {});
    text(v, v.t(ROLE_NAME[part.role]), x + 10, y + 16, { size: 12, color: v.th.muted });
    if (marked) {
      const label = s.hidden ? v.t(L('markiert', 'marked')) : part.sign ? `✓ ${v.t(SIGNS[part.sign].name)}` : `✗ ${v.t(L('kein Zeichen', 'no sign'))}`;
      tag(v, x + cw - 6, y + 3, label, col, { right: true });
    }
    lines.forEach((ln, k) => text(v, ln, x + 10, y + 35 + k * 18, { size, weight: part.role === 'betreff' ? 700 : 400, mono: part.role === 'anhang' }));
    target.forEach((ln, k) => text(v, ln, x + 10, y + 35 + lines.length * 18 + k * 16 - 2, { size: 12.5, mono: true, color: v.th.muted }));
    v.hit(`pt${n}`, rr, `${v.t(ROLE_NAME[part.role])}: ${v.t(part.text)}`);
    y += rr.h + 5;
  });
  y += 2;

  // Zähler und Urteil
  // Die Zahl der Warnzeichen verrät das Urteil: erst nach dem Urteil oder Aufdecken nennen
  const count = s.hidden || (!s.judgement && !reveal)
    ? v.t(L('Markiert: {n}', 'Marked: {n}'), { n: s.marks.length })
    : v.t(L('Warnzeichen gefunden: {h} von {t}', 'Warning signs found: {h} of {t}'), { h: found.hits, t: signParts(m).length }) + (found.wrong ? v.t(L(' · daneben: {w}', ' · misses: {w}'), { w: found.wrong }) : '');
  text(v, count, x, y + 13, { size: 13, weight: 700 });
  y += 20;
  const bw = Math.min(180, (cw - 8) / 2);
  const labels: [Judgement, string][] = [
    ['b', v.t(L('Ich sage: Betrug', 'My call: fraud'))],
    ['e', v.t(L('Ich sage: echt', 'My call: genuine'))],
  ];
  labels.forEach(([id, label], i) => {
    const br: Rect = { x: x + i * (bw + 8), y, w: bw, h: 44 };
    chip(v, br, label, { active: s.judgement === id, size: 14 });
    v.hit(`ju${id}`, br, label);
  });
  y += 52;

  const part = s.last >= 1 ? m.parts[s.last - 1] : undefined;
  if (s.hidden) y += banner(v, x, y, cw, v.t(L('Bewertung verdeckt. Markiere, was du für verdächtig hältst.', 'Verdict hidden. Mark what you find suspicious.')), 'info') + 6;
  else if (s.judgement) {
    const right = judgementRight(m, s.judgement);
    y += banner(v, x, y, cw, `${v.t(right ? L('Richtig.', 'Correct.') : L('Nicht ganz.', 'Not quite.'))} ${v.t(m.verdict)}`, right ? 'ok' : 'bad') + 6;
  }
  if (!s.hidden && part) {
    const msg = part.sign ? `${v.t(SIGNS[part.sign].name)}: ${v.t(part.why)} ${v.t(SIGNS[part.sign].tip)}` : `${v.t(L('Kein Warnzeichen.', 'No warning sign.'))} ${v.t(part.why)}`;
    if (y + paragraphHeight(v, msg, cw - 46, v.compact ? 13 : 13.5, 600) + 18 < r.h - 4) y += banner(v, x, y, cw, msg, 'info') + 6;
  }
  if (wide) {
    photos(v, x + cw + 10, 40 + 40, side, 40 + 300, [{ key: CHANNEL_PHOTO[m.channel], caption: CHANNEL_NAME[m.channel] }]);
    photos(v, x + cw + 10, 340, side, Math.min(r.h - 6, 540), [{ key: 'angelhaken', caption: L('Phishing: Angeln nach Daten', 'Phishing: fishing for data') }]);
  } else
    photos(v, x, y, w, r.h - 6, [
      { key: CHANNEL_PHOTO[m.channel], caption: CHANNEL_NAME[m.channel] },
      { key: 'angelhaken', caption: L('Angeln nach Daten', 'Fishing for data') },
    ]);
}
