/** Ansicht „Zuordnen“: Zwölf Geräten eine Rolle im EVA-Prinzip geben, jede Antwort wird erklärt. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, paragraph, text, type View } from './common';
import { ROLES, type Role } from './hardware';
import { badColor, footer, mainColor, okColor, titleRow, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

/** Zwölf Karten; `tile` ist zugleich der Schlüssel der Begründung (`why_…`). */
export const ITEMS: readonly { de: string; en: string; role: Role; tile: ImageKey }[] = [
  { de: 'Tastatur', en: 'Keyboard', role: 'ein', tile: 'tastatur' },
  { de: 'Bildschirm', en: 'Screen', role: 'aus', tile: 'monitor' },
  { de: 'Touchscreen', en: 'Touchscreen', role: 'beides', tile: 'handy' },
  { de: 'Mikrofon', en: 'Microphone', role: 'ein', tile: 'mikrofon' },
  { de: 'Lautsprecher', en: 'Speaker', role: 'aus', tile: 'lautsprecher' },
  { de: 'Prozessor', en: 'Processor', role: 'verarbeiten', tile: 'prozessor' },
  { de: 'Speicherkarte', en: 'Memory card', role: 'speicher', tile: 'speicherkarte' },
  { de: 'Scanner an der Kasse', en: 'Checkout scanner', role: 'ein', tile: 'scanner' },
  { de: 'Drucker', en: 'Printer', role: 'aus', tile: 'drucker' },
  { de: 'Arbeitsspeicher', en: 'Main memory', role: 'speicher', tile: 'riegel' },
  { de: 'Headset', en: 'Headset', role: 'beides', tile: 'headset' },
  { de: 'Temperaturfühler', en: 'Temperature sensor', role: 'ein', tile: 'fuehler' },
];
/** Buchstabe je Rolle im geteilten Link. */
const LETTER: Record<Role, string> = { ein: 'e', verarbeiten: 'v', speicher: 's', aus: 'a', beides: 'b' };
export type Answer = Role | null;

export const roleAt = (i: number): Role => ITEMS[i]!.role;
/** Antworten aus dem Link lesen; Unlesbares gilt als offen. */
export const readAnswers = (code: string): Answer[] => ITEMS.map((_, i) => ROLES.find((k) => LETTER[k] === code[i]) ?? null);
/** Eine Antwort setzen; offene Stellen am Ende fallen weg (kurzer Link). */
export function setAnswer(code: string, i: number, type: Role): string {
  const list = readAnswers(code);
  if (i >= 0 && i < list.length) list[i] = type;
  return list
    .map((k) => (k ? LETTER[k] : '-'))
    .join('')
    .replace(/-+$/, '');
}
export interface SortView {
  answers: readonly Answer[];
  /** Aktuelle Karte (ab 0). */
  i: number;
  done: number;
  right: number;
  hidden: boolean;
}
export function sortView(code: string, card: number): Omit<SortView, 'hidden'> {
  const answers = readAnswers(code);
  return {
    answers,
    i: Math.min(ITEMS.length, Math.max(1, card)) - 1,
    done: answers.filter((a) => a !== null).length,
    right: answers.filter((a, i) => a === roleAt(i)).length,
  };
}
/** Nächste offene Karte (ab 1); ist alles beantwortet, einfach die nächste. */
export function nextOpen(answers: readonly Answer[], i: number): number {
  const n = answers.length;
  for (let k = 1; k <= n; k++) if (answers[(i + k) % n] === null) return ((i + k) % n) + 1;
  return ((i + 1) % n) + 1;
}
export function sortMessage(tv: Tv, s: SortView): Message {
  const { tr, lang } = tv;
  const item = ITEMS[s.i]!;
  const mine = s.answers[s.i]!;
  if (mine === null) return { text: tr('yAsk', { n: item[lang] }), tone: 'info' };
  if (s.hidden) return { text: tr('yNoted', { a: tr(`role_${mine}`) }), tone: 'info' };
  const ok = mine === item.role;
  return { text: `${tr(ok ? 'yRight' : 'yWrong', { k: tr(`role_${item.role}`) })} ${tr(`why_${item.tile}`)}`, tone: ok ? 'ok' : 'no' };
}
export function drawSort(v: View, r: Rect, s: SortView): void {
  const { tr, lang } = v;
  const wide = !v.compact;
  const item = ITEMS[s.i]!;
  const mine = s.answers[s.i]!;
  titleRow(v, tr('yTitle'), r.w, tr('yDone', { k: s.done, n: ITEMS.length }));
  const bottom = footer(v, r, sortMessage(v, s));
  const pic: Rect = wide ? { x: 8, y: 40, w: 330, h: bottom - 40 } : { x: 8, y: 34, w: r.w - 16, h: Math.max(80, bottom - 34 - 244) };
  drawTile(v, { ...pic, h: pic.h - 26 }, item.tile);
  text(v, item[lang], pic.x + pic.w / 2, pic.y + pic.h - 6, { size: wide ? 18 : 15, weight: 700, align: 'center' });
  const x = wide ? pic.x + pic.w + 22 : 8;
  const w = r.w - 8 - x;
  let y = wide ? 40 : pic.y + pic.h + 8;
  heading(v, tr('yCard', { k: s.i + 1, n: ITEMS.length }), x, y + 11);
  y += 18;
  const cols = 3;
  const bw = (w - 6 * (cols - 1)) / cols;
  ROLES.forEach((role, k) => {
    const q: Rect = { x: x + (k % cols) * (bw + 6), y: y + Math.floor(k / cols) * 54, w: bw, h: 48 };
    const mark = mine !== role || s.hidden ? null : role === item.role ? 'ok' : 'no';
    const label = tr(role === 'beides' ? 'short_beides' : `role_${role}`);
    chip(v, q, label, { active: mine === role, mark, size: 13.5, accent: mark === 'ok' ? okColor(v) : mark === 'no' ? badColor(v) : mainColor(v) });
    v.hit(`t${role}`, q, tr(`role_${role}`));
  });
  y += 116;
  if (wide) y += paragraph(v, tr('yRule'), x, y, w, { size: 13, color: v.th.muted, maxLines: 4 }) + 14;
  drawCards(v, { x, y, w, h: 0 }, s);
}
/** Übersicht: ein Feld je Karte, antippen springt dorthin. */
function drawCards(v: View, r: Rect, s: SortView): void {
  const g = v.g;
  const cols = 6;
  const cw = (r.w - 6 * (cols - 1)) / cols;
  s.answers.forEach((a, i) => {
    const box: Rect = { x: r.x + (i % cols) * (cw + 6), y: r.y + Math.floor(i / cols) * 52, w: cw, h: 46 };
    const ok = a === roleAt(i);
    const color = a === null || s.hidden ? v.th.muted : ok ? okColor(v) : badColor(v);
    g.save();
    roundRect(g, box.x, box.y, box.w, box.h, 8);
    g.fillStyle = withAlpha(color, a === null ? 0.06 : 0.18);
    g.fill();
    g.lineWidth = i === s.i ? 2.5 : 1;
    g.strokeStyle = i === s.i ? mainColor(v) : withAlpha(v.th.text, 0.25);
    g.stroke();
    g.restore();
    const mark = a === null ? '' : s.hidden ? ' •' : ok ? ' ✓' : ' ✗';
    text(v, `${i + 1}${mark}`, box.x + box.w / 2, box.y + box.h / 2, { size: 14, weight: 700, align: 'center', base: 'middle' });
    v.hit(`i${i + 1}`, box, v.tr('labCard', { k: i + 1, n: ITEMS[i]![v.lang] }));
  });
}
