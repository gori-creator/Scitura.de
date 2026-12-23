/** Ansicht „Relais-Addierer“: vier Stellen, darunter der Weg des Stroms durch die drei Relais einer Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { binary, BITS, pathOf, relayAdd, type Stage } from './model';
import { badColor, footer, lamp, mainColor, okColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface RelayState {
  a: number;
  b: number;
  /** Gewählte Stelle (0 = Wert 1). */
  place: number;
  stages: Stage[];
  hidden: boolean;
}
export const relayState = (a: number, b: number, place: number): Omit<RelayState, 'hidden'> => ({ a, b, place, stages: relayAdd(a, b) });
export function relayMessage(v: Tv, s: RelayState): Message {
  if (s.hidden) return { text: v.tr('rAsk', { a: binary(s.a, BITS), b: binary(s.b, BITS) }), tone: 'info' };
  const q = s.stages[s.place]!;
  return { text: v.tr('rStage', { w: 2 ** s.place, a: q.a, b: q.b, c: q.carryIn, n: q.level, s: q.sum, o: q.carryOut }), tone: q.carryOut ? 'info' : 'ok' };
}
export function drawRelay(v: View, r: Rect, s: RelayState): void {
  const wide = !v.compact;
  const sum = s.hidden ? '?' : String(s.a + s.b);
  titleRow(v, `${v.tr('rTitle')}: ${s.a} + ${s.b} = ${sum}`, r.w);
  const end = footer(v, r, relayMessage(v, s));
  const w = wide ? 330 : r.w - 16;
  const tableH = drawTable(v, { x: 8, y: 32, w, h: 0 }, s);
  if (wide) {
    drawCircuit(v, { x: 354, y: 32, w: r.w - 362, h: end - 32 }, s);
    const y = 32 + tableH + 10;
    if (end - y > 60) drawTile(v, { x: 8, y, w, h: Math.min(170, end - y) }, 'relais', v.tr('rPhoto'));
  } else {
    const y = 32 + tableH + 8;
    const h = Math.min(296, end - y - 4);
    drawCircuit(v, { x: 8, y, w, h }, s);
    if (end - y - h > 80) drawTile(v, { x: 8, y: y + h + 8, w, h: end - y - h - 12 }, 'relais', v.tr('rPhoto'));
  }
}
/** Schalter für A und B, Übertrag und Summenlampen; gibt die Höhe zurück. */
function drawTable(v: View, r: Rect, s: RelayState): number {
  const g = v.g;
  const nameW = 78;
  const colW = (r.w - nameW) / BITS;
  const rowH = 46;
  const top = r.y + 20;
  const colX = (place: number) => r.x + nameW + (BITS - 1 - place) * colW;
  g.save();
  roundRect(g, colX(s.place) + 2, r.y, colW - 4, 20 + rowH * 3 + 40, 8);
  g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.22 : 0.1);
  g.fill();
  g.strokeStyle = mainColor(v);
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  const names = ['A', 'B', v.tr('rCarry'), v.tr('rSum')];
  names.forEach((name, i) => text(v, name, r.x, top + rowH * Math.min(i, 2) + (i === 3 ? rowH + 18 : rowH / 2), { size: 13, weight: 700, base: 'middle', color: v.th.muted }));
  s.stages.forEach((q, place) => {
    const x = colX(place);
    const cx = x + colW / 2;
    text(v, String(2 ** place), cx, r.y + 14, { size: 12, align: 'center', color: v.th.muted });
    drawSwitch(v, { x: x + 6, y: top, w: colW - 12, h: rowH - 6 }, q.a, `a${place}`, v.tr('rTap', { n: 'A', w: 2 ** place }));
    drawSwitch(v, { x: x + 6, y: top + rowH, w: colW - 12, h: rowH - 6 }, q.b, `b${place}`, v.tr('rTap', { n: 'B', w: 2 ** place }));
    text(v, s.hidden && place ? '?' : String(q.carryIn), cx, top + rowH * 2.5, { size: 16, weight: 700, align: 'center', base: 'middle', color: q.carryIn && !s.hidden ? badColor(v) : v.th.muted });
    const y = top + rowH * 3 + 18;
    lamp(v, cx - 10, y, 7, s.hidden ? null : q.sum === 1, warmColor(v));
    text(v, s.hidden ? '?' : String(q.sum), cx + 14, y, { size: 15, weight: 700, align: 'center', base: 'middle' });
    v.hit(`p${place}`, { x: x + 2, y: top + rowH * 2, w: colW - 4, h: rowH + 38 }, v.tr('rPlace', { w: 2 ** place }));
    // Der Übertrag wandert eine Stelle nach links
    if (!s.hidden && q.carryOut) text(v, '←', x + 1, top + rowH * 2.5, { size: 15, weight: 700, align: 'center', base: 'middle', color: badColor(v) });
  });
  return 20 + rowH * 3 + 42;
}
function drawSwitch(v: View, r: Rect, on: number, id: string, label: string): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = on ? withAlpha(okColor(v), v.th.dark ? 0.35 : 0.2) : withAlpha(v.th.text, 0.05);
  g.fill();
  g.strokeStyle = on ? okColor(v) : withAlpha(v.th.text, 0.3);
  g.lineWidth = on ? 2 : 1;
  g.stroke();
  g.restore();
  text(v, String(on), r.x + r.w / 2, r.y + r.h / 2 + 1, { size: 17, weight: 700, align: 'center', base: 'middle' });
  v.hit(id, { x: r.x - 3, y: r.y - 3, w: r.w + 6, h: r.h + 6 }, label);
}
/** Vier Bahnen: Jedes angezogene Relais hebt den Strom um eine Bahn. */
function drawCircuit(v: View, r: Rect, s: RelayState): void {
  const g = v.g;
  const q = s.stages[s.place]!;
  panel(v, r);
  heading(v, v.tr('rCircuit', { w: 2 ** s.place }), r.x + 12, r.y + 18);
  const left = r.x + 40;
  const right = r.x + r.w - (v.compact ? 118 : 122);
  const stage = (right - left) / 3;
  const top = r.y + 78;
  const gap = Math.max(20, Math.min(84, (r.h - 126) / 3));
  const lane = (k: number) => top + (3 - k) * gap;
  const bits = [q.a, q.b, q.carryIn];
  const names = ['A', 'B', v.tr('rCarry')];
  const path = pathOf(q);
  const line = (x1: number, y1: number, x2: number, y2: number, on: boolean, dash: boolean) => {
    g.save();
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.strokeStyle = on ? badColor(v) : withAlpha(v.th.text, dash ? 0.25 : 0.5);
    g.lineWidth = on ? 4 : 1.6;
    g.setLineDash(dash ? [4, 4] : []);
    g.stroke();
    g.restore();
  };
  for (let i = 0; i < 3; i++) {
    const x = left + i * stage;
    const pulled = bits[i] === 1;
    const secret = s.hidden && i === 2;
    const name = names[i]!;
    text(v, name, x + stage / 2, r.y + 40, { size: 12.5, weight: 700, align: 'center' });
    text(v, secret ? '?' : v.tr(`${pulled ? 'rOn' : 'rOff'}${v.compact ? 'S' : ''}`), x + stage / 2, r.y + 57, { size: 11.5, align: 'center', color: pulled && !secret ? okColor(v) : v.th.muted, weight: pulled && !secret ? 700 : 400 });
    for (let k = 0; k <= i; k++) {
      const [x1, x2] = [x + stage * 0.24, x + stage * 0.8];
      const on = !s.hidden && path[i] === k;
      line(x, lane(k), x1, lane(k), on, false);
      // Umschalter: der eine Kontakt ist geschlossen, der andere offen (gestrichelt)
      line(x1, lane(k), x2, lane(k), on && !pulled, secret || pulled);
      line(x1, lane(k), x2, lane(k + 1), on && pulled, secret || !pulled);
      dot(v, x1, lane(k));
    }
    for (let k = 0; k <= i + 1; k++) {
      line(x + stage * 0.8, lane(k), x + stage, lane(k), !s.hidden && path[i + 1] === k, false);
      dot(v, x + stage * 0.8, lane(k));
    }
  }
  text(v, '+', left - 12, lane(0), { size: 18, weight: 700, align: 'center', base: 'middle', color: badColor(v) });
  for (let k = 0; k <= 3; k++) {
    const on = !s.hidden && q.level === k;
    lamp(v, right + 11, lane(k), 6, s.hidden ? null : on, warmColor(v));
    text(v, v.tr(`rLane${k}`), right + 30, lane(k), { size: 12, weight: on ? 700 : 400, base: 'middle', color: on ? v.th.text : v.th.muted });
  }
  if (r.h > 250) paragraph(v, v.tr('rHow'), r.x + 12, lane(0) + 14, r.w - 24, { size: 12, color: v.th.muted, maxLines: 2 });
}
function dot(v: View, x: number, y: number): void {
  v.g.beginPath();
  v.g.arc(x, y, 3, 0, Math.PI * 2);
  v.g.fillStyle = withAlpha(v.th.text, 0.7);
  v.g.fill();
}
