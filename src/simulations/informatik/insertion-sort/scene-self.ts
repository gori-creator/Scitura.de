/** Ansicht „Karten selbst einsortieren“: Lücke in der sortierten Hand antippen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { cardRects, drawCard1 } from './cards';
import { heading, paragraph, text, type View } from './common';
import { cardLabel, gapFault, type PlayState } from './model';
import { badColor, footer, mainColor, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface SelfState {
  input: readonly number[];
  play: PlayState;
  errors: number;
  /** Letzter Versuch war falsch: Nummer der Lücke. */
  bad: number | null;
}

export function selfMessage(v: Tv, s: SelfState): Message {
  const { play: p, input } = s;
  if (!p.done && s.bad !== null) {
    const f = gapFault(input, p, s.bad);
    if (f) return { text: v.tr(`hBad_${f.kind}`, { x: cardLabel(input, p.next), y: cardLabel(input, f.other) }), tone: 'no' };
  }
  if (p.done) return { text: v.tr('hDone', { k: p.cmp, s: p.shifts }), tone: 'ok' };
  if (p.last) return { text: v.tr('hNext', { a: cardLabel(input, p.last.id), k: p.last.cmp, s: p.last.shifts, x: cardLabel(input, p.next) }), tone: 'info' };
  return { text: v.tr('hAsk', { x: cardLabel(input, p.next) }), tone: 'info' };
}

/** Hand mit Lücken; jede Lücke ist eine Tippfläche von der Mitte einer Karte zur nächsten. */
function drawHand(v: View, r: Rect, s: SelfState): void {
  const { play: p, input } = s;
  const n = p.hand.length;
  const pitch = Math.min(v.compact ? 58 : 64, r.w / input.length);
  const x0 = r.x + (r.w - n * pitch) / 2;
  p.hand.forEach((id, k) => {
    const fresh = p.last?.id === id;
    drawCard1(v, { x: x0 + k * pitch + 6, y: r.y, w: pitch - 12, h: r.h }, cardLabel(input, id), { color: okColor(v), strong: fresh, mark: fresh ? '▾' : undefined });
  });
  if (p.done) return;
  const g = v.g;
  for (let k = 0; k <= n; k++) {
    const x = x0 + k * pitch;
    const wrong = s.bad === k;
    const col = wrong ? badColor(v) : mainColor(v);
    g.save();
    g.strokeStyle = col;
    g.lineWidth = wrong ? 3 : 2;
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(x, r.y - 2);
    g.lineTo(x, r.y + r.h + 6);
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.arc(x, r.y + r.h + 19, 12, 0, Math.PI * 2);
    g.fillStyle = withAlpha(col, v.th.dark ? 0.35 : 0.16);
    g.fill();
    g.lineWidth = 1.4;
    g.stroke();
    g.restore();
    text(v, wrong ? '✗' : String(k), x, r.y + r.h + 19.5, { size: 13, weight: 700, mono: true, align: 'center', base: 'middle' });
    const left = k ? cardLabel(input, p.hand[k - 1]!) : '';
    const right = k < n ? cardLabel(input, p.hand[k]!) : '';
    v.hit(`gap-${k}`, { x: x - pitch / 2, y: r.y - 6, w: pitch, h: r.h + 40 }, v.tr(!left ? 'hGapFirst' : !right ? 'hGapLast' : 'hGap', { a: left, b: right }));
  }
}

export function drawSelf(v: View, r: Rect, s: SelfState): void {
  const { play: p, input } = s;
  const wide = !v.compact;
  const n = input.length;
  titleRow(v, v.tr('hTitle'), r.w, p.done ? '' : v.tr('hCardNo', { p: p.next, n: n - 1 }));
  const bottom = footer(v, r, selfMessage(v, s));
  const lw = wide ? r.w - 230 : r.w - 16;
  const mid = 8 + lw / 2;
  // Neue Karte über der Hand
  const cw = wide ? 58 : 48;
  const ch = wide ? 50 : 54;
  if (!p.done) {
    text(v, v.tr('hNew'), mid - cw / 2 - 12, 40 + ch / 2, { size: 13.5, weight: 700, align: 'right', base: 'middle', color: warmColor(v) });
    drawCard1(v, { x: mid - cw / 2, y: 40, w: cw, h: ch }, cardLabel(input, p.next), { color: warmColor(v), strong: true, dashed: true });
  }
  let y = 40 + ch + (wide ? 24 : 30);
  heading(v, v.tr('hHand'), 8, y - 6);
  const hh = 60;
  drawHand(v, { x: 8, y: y + 6, w: lw, h: hh }, s);
  y += hh + (wide ? 44 : 54);
  // Was noch kommt
  const rest = input.slice(p.next + 1);
  if (rest.length) {
    heading(v, v.tr('hRest'), 8, y + 10);
    cardRects({ x: 8, y: y + 18, w: lw, h: 32 }, rest.length, 40, 5, true).forEach((c, k) => drawCard1(v, c, cardLabel(input, p.next + 1 + k)));
  }
  y += wide ? 56 : 62;
  const box = [
    { label: v.tr('stCmp'), value: String(p.cmp), color: badColor(v) },
    { label: v.tr('stShift'), value: String(p.shifts), color: warmColor(v) },
    { label: v.tr('hErrors'), value: String(s.errors) },
  ];
  if (wide) {
    const x = lw + 22;
    const w = r.w - x - 8;
    drawTile(v, { x, y: 40, w, h: 176 }, 'faecher', v.tr('tFan'));
    drawTile(v, { x, y: 228, w, h: bottom - 228 }, 'karteikasten', v.tr('tIndex'));
    stats(v, { x: 8, y, w: lw, h: 48 }, box);
    heading(v, v.tr('hRule'), 8, y + 64);
    paragraph(v, v.tr('hRuleText'), 8, y + 70, lw, { size: 13, maxLines: Math.floor((bottom - y - 70) / 18) });
    return;
  }
  stats(v, { x: 8, y, w: r.w - 16, h: 50 }, box);
  y += 58;
  if (bottom - y > 80) drawTile(v, { x: 8, y, w: r.w - 16, h: bottom - y }, p.done ? 'karteikasten' : 'faecher', v.tr(p.done ? 'tIndex' : 'tFan'));
}
