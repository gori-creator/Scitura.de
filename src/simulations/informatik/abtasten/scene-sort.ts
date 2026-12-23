/** Ansicht „Analog oder digital?“: Zehn Dinge aus dem Alltag zuordnen, jede Antwort wird erklärt. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, paragraph, text, type View } from './common';
import { badColor, footer, mainColor, okColor, titleRow, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export type Kind = 'a' | 'd';
/** Schlüssel der Texte `it_…` und `why_…`; `a` = analog, `d` = digital. */
export const ITEMS: readonly { id: ImageKey; kind: Kind }[] = [
  { id: 'thermometer', kind: 'a' },
  { id: 'wecker', kind: 'd' },
  { id: 'platte', kind: 'a' },
  { id: 'cd', kind: 'd' },
  { id: 'uhr', kind: 'a' },
  { id: 'treppe', kind: 'd' },
  { id: 'mikrofon', kind: 'a' },
  { id: 'digitalthermometer', kind: 'd' },
  { id: 'stimmgabel', kind: 'a' },
  { id: 'handy', kind: 'd' },
];
export type Answer = Kind | '-';

/** Antworten aus dem Link lesen; Unlesbares gilt als offen. */
export const readAnswers = (code: string): Answer[] => ITEMS.map((_, i) => (code[i] === 'a' || code[i] === 'd' ? (code[i] as Kind) : '-'));
/** Eine Antwort setzen; offene Stellen am Ende fallen weg (kurzer Link). */
export function setAnswer(code: string, i: number, kind: Kind): string {
  const list = readAnswers(code);
  if (list[i]) list[i] = kind;
  return list.join('').replace(/-+$/, '');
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
    done: answers.filter((a) => a !== '-').length,
    right: answers.filter((a, i) => a === ITEMS[i]!.kind).length,
  };
}
/** Nächste offene Karte nach der aktuellen (ab 1); ist alles beantwortet, einfach die nächste. */
export function nextOpen(answers: readonly Answer[], i: number): number {
  for (let k = 1; k <= answers.length; k++) {
    const j = (i + k) % answers.length;
    if (answers[j] === '-') return j + 1;
  }
  return ((i + 1) % answers.length) + 1;
}

export function sortMessage(tv: Tv, s: SortView): Message {
  const { tr } = tv;
  const item = ITEMS[s.i]!;
  const mine = s.answers[s.i]!;
  if (mine === '-') return { text: tr('dAsk', { o: tr(`it_${item.id}`) }), tone: 'info' };
  if (s.hidden) return { text: tr('dNoted', { a: tr(`kind_${mine}`) }), tone: 'info' };
  const ok = mine === item.kind;
  return { text: `${tr(ok ? 'dRight' : 'dWrong', { k: tr(`kind_${item.kind}`) })} ${tr(`why_${item.id}`)}`, tone: ok ? 'ok' : 'no' };
}

export function drawSort(v: View, r: Rect, s: SortView): void {
  const { tr } = v;
  const wide = !v.compact;
  const item = ITEMS[s.i]!;
  titleRow(v, tr('dTitle'), r.w, tr('dDone', { k: s.done, n: ITEMS.length }));
  const bottom = footer(v, r, sortMessage(v, s));
  const pic: Rect = wide ? { x: 8, y: 40, w: 400, h: bottom - 40 } : { x: 8, y: 36, w: r.w - 16, h: Math.max(80, bottom - 36 - 250) };
  drawTile(v, pic, item.id);
  const x = wide ? pic.x + pic.w + 24 : 8;
  const w = r.w - 8 - x;
  let y = wide ? 40 : pic.y + pic.h + 8;
  heading(v, tr('dCard', { k: s.i + 1, n: ITEMS.length }), x, y + 11);
  y += 18;
  y += paragraph(v, tr(`it_${item.id}`), x, y, w, { size: wide ? 16 : 14.5, weight: 700, maxLines: 3 }) + 10;
  const bw = (w - 10) / 2;
  (['a', 'd'] as const).forEach((kind, k) => {
    const box: Rect = { x: x + k * (bw + 10), y, w: bw, h: 50 };
    const mine = s.answers[s.i] === kind;
    // Verdeckt ist nur zu sehen, was gewählt wurde, nicht ob es stimmt
    const mark = !mine || s.hidden ? null : kind === item.kind ? 'ok' : 'no';
    chip(v, box, tr(`kind_${kind}`), { active: mine, mark, size: 15, accent: mark === 'ok' ? okColor(v) : mark === 'no' ? badColor(v) : mainColor(v) });
    v.hit(kind === 'a' ? 'ana' : 'dig', box, tr(`kind_${kind}`));
  });
  y += 62;
  if (wide) {
    y += paragraph(v, tr('dRuleA'), x, y, w, { size: 13, color: v.th.muted, maxLines: 4 }) + 6;
    y += paragraph(v, tr('dRuleD'), x, y, w, { size: 13, color: v.th.muted, maxLines: 4 }) + 14;
  }
  drawCards(v, { x, y, w, h: 0 }, s);
}
/** Übersicht: ein Feld je Karte, antippen springt dorthin. */
function drawCards(v: View, r: Rect, s: SortView): void {
  const g = v.g;
  const cols = 5;
  const cw = (r.w - 6 * (cols - 1)) / cols;
  s.answers.forEach((a, i) => {
    const box: Rect = { x: r.x + (i % cols) * (cw + 6), y: r.y + Math.floor(i / cols) * 52, w: cw, h: 46 };
    const open = a === '-';
    const ok = a === ITEMS[i]!.kind;
    const color = open || s.hidden ? v.th.muted : ok ? okColor(v) : badColor(v);
    g.save();
    roundRect(g, box.x, box.y, box.w, box.h, 8);
    g.fillStyle = withAlpha(color, open ? 0.06 : 0.18);
    g.fill();
    g.lineWidth = i === s.i ? 2.5 : 1;
    g.strokeStyle = i === s.i ? mainColor(v) : withAlpha(v.th.text, 0.25);
    g.stroke();
    g.restore();
    const mark = open ? '' : s.hidden ? ' •' : ok ? ' ✓' : ' ✗';
    text(v, `${i + 1}${mark}`, box.x + box.w / 2, box.y + box.h / 2, { size: 14, weight: 700, align: 'center', base: 'middle' });
    v.hit(`i${i + 1}`, box, v.tr('labCard', { k: i + 1, o: v.tr(`it_${ITEMS[i]!.id}`) }));
  });
}
