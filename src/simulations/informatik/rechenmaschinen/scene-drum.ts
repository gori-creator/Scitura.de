/** Ansicht „Staffelwalze“: Walzen abgerollt, Zahnräder, Kurbel, Schlitten und Zählwerk. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, measure, text, type View } from './common';
import { digitAt, digitsOf, meets, RESULT_PLACES, SET_PLACES, type Drum } from './model';
import { footer, mainColor, okColor, stepper, titleRow, warmColor, windows, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface DrumState extends Drum {
  hidden: boolean;
  /** Fortschritt der laufenden Umdrehung (0–1) und Richtung; sonst `null`. */
  spin: { t: number; dir: 1 | -1 } | null;
  /** Letzte Umdrehung war nicht möglich. */
  blocked: boolean;
}
export function drumMessage(v: Tv, s: DrumState): Message {
  if (s.blocked) return { text: v.tr('dBlocked'), tone: 'no' };
  const vars = { a: s.setting, z: s.counter, p: v.fmt.num(s.result, 0) };
  if (s.counter === 0 && s.result === 0) return { text: v.tr('dReady', { a: s.setting }), tone: 'info' };
  if (s.hidden) return { text: v.tr('dAsk', vars), tone: 'info' };
  if (s.result === s.setting * s.counter) return { text: v.tr('dProduct', vars), tone: 'ok' };
  return { text: v.tr('dMixed', vars), tone: 'info' };
}
export function drawDrum(v: View, r: Rect, s: DrumState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('dTitle'), r.w);
  const end = footer(v, r, drumMessage(v, s));
  const w = wide ? 470 : r.w - 16;
  let y = 32;
  y += drawRegisters(v, { x: 8, y, w, h: 0 }, s) + 6;
  // Walzen, darunter die Einstellung
  const colW = (w - 12) / SET_PLACES;
  const drumH = Math.max(70, Math.min(wide ? 280 : 190, end - y - (wide ? 58 : 180)));
  for (let i = 0; i < SET_PLACES; i++) {
    const place = SET_PLACES - 1 - i;
    const q: Rect = { x: 8 + i * (colW + 6), y, w: colW, h: drumH };
    drawRolled(v, q, digitAt(s.setting, place), s.spin);
    stepper(v, { x: q.x, y: y + drumH + 6, w: colW, h: 46 }, v.tr(`place${place}`), String(digitAt(s.setting, place)), `w${place}`);
  }
  y += drumH + 58;
  if (wide) drawSide(v, { x: w + 24, y: 32, w: r.w - w - 32, h: end - 32 });
  else {
    drawButtons(v, { x: 8, y: y + 4, w, h: Math.min(104, end - y - 8) });
    y += 116;
    if (end - y > 90) drawTile(v, { x: 8, y, w, h: end - y - 4 }, 'staffelwalze', v.tr('dPhoto'));
  }
}
/** Knöpfe: Schlitten nach rechts und links, Kurbel vor und zurück. */
function drawButtons(v: View, r: Rect): void {
  const h = Math.max(30, Math.min(48, (r.h - 6) / 2));
  const w = (r.w - 6) / 2;
  (['turn', 'back', 'left', 'right'] as const).forEach((id, i) => {
    const q: Rect = { x: r.x + (i % 2) * (w + 6), y: r.y + Math.floor(i / 2) * (h + 6), w, h };
    const short = id === 'back' && measure(v, v.tr('d_back'), 13, 600) > w - 10;
    chip(v, q, v.tr(short ? 'd_backShort' : `d_${id}`), { active: id === 'turn', size: 13 });
    v.hit(id, q, v.tr(`d_${id}`));
  });
}
function drawSide(v: View, r: Rect): void {
  drawButtons(v, { x: r.x, y: r.y, w: r.w, h: 98 });
  const y = r.y + 112;
  if (r.y + r.h - y > 60) drawTile(v, { x: r.x, y, w: r.w, h: Math.min(290, r.y + r.h - y) }, 'staffelwalze', v.tr('dPhoto'));
}
/** Ergebniswerk und Zählwerk im Schlitten; die Marken zeigen, wohin die Walzen gerade zählen. */
function drawRegisters(v: View, r: Rect, s: DrumState): number {
  const wide = !v.compact;
  const size = wide ? 34 : 32;
  const q = (list: string[]) => (s.hidden ? list.map(() => '?') : list);
  const marks = Array.from({ length: SET_PLACES }, (_, k) => RESULT_PLACES - 1 - s.shift - k);
  heading(v, v.tr('dResult'), r.x, r.y + 12);
  const right = r.x + RESULT_PLACES * (size * 0.82 + 4) - 4;
  const boxes = windows(v, right, r.y + 18, size, q(digitsOf(s.result, RESULT_PLACES).map(String)), mainColor(v), marks);
  // Pfeil unter der Stelle, zu der die Einerwalze zählt
  const target = boxes[RESULT_PLACES - 1 - s.shift]!;
  text(v, '▲', target.x + target.w / 2, r.y + 18 + size + 13, { size: 12, align: 'center', color: mainColor(v) });
  const place = v.tr('dShift', { p: v.tr(`place${s.shift}`) });
  if (wide) text(v, place, target.x + target.w / 2 + 12, r.y + 18 + size + 13, { size: 12, color: v.th.muted });
  else text(v, place, r.x, r.y + 18 + size + 28, { size: 12, color: v.th.muted });
  const cx = r.x + r.w;
  text(v, v.tr('dCounter'), cx, r.y + 12, { size: 12.5, weight: 700, align: 'right', color: v.th.muted });
  windows(v, cx, r.y + 18, size, digitsOf(s.counter, 3).map(String), okColor(v), [2 - s.shift]);
  return 18 + size + (wide ? 18 : 34);
}
/**
 * Walze abgerollt: neun Zähne als Balken, Zahn 1 am längsten. Das Zahnrad steht
 * über einer der Spalten 0–9 und trifft genau so viele Zähne, wie die Ziffer sagt.
 */
function drawRolled(v: View, r: Rect, digit: number, spin: DrumState['spin']): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.08 : 0.05);
  g.fill();
  g.clip();
  const colW = r.w / 10;
  const rowH = (r.h - 22) / 10;
  const top = r.y + 20;
  const gx = r.x + colW * (digit + 0.5);
  g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.3 : 0.16);
  g.fillRect(gx - colW / 2, r.y, colW, r.h);
  // Zeile, über der das Zahnrad beim Drehen gerade steht
  const at = spin ? (spin.dir > 0 ? spin.t : 1 - spin.t) * 10 : null;
  for (let tooth = 1; tooth <= 9; tooth++) {
    const y = top + (tooth - 1) * rowH;
    const hit = meets(digit, tooth);
    const passed = at !== null && hit && Math.abs(at - tooth + 0.5) < 0.6;
    g.fillStyle = passed ? okColor(v) : withAlpha(warmColor(v), hit ? 0.9 : 0.35);
    g.fillRect(r.x + colW * tooth, y + rowH * 0.2, r.w - colW * tooth, Math.max(2, rowH * 0.6));
    if (hit) {
      g.beginPath();
      g.arc(gx, y + rowH / 2, Math.max(1, Math.min(4, rowH * 0.24)), 0, Math.PI * 2);
      g.fillStyle = v.th.bg;
      g.fill();
    }
  }
  if (at !== null) {
    g.strokeStyle = mainColor(v);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(r.x, top + at * rowH);
    g.lineTo(r.x + r.w, top + at * rowH);
    g.stroke();
  }
  g.restore();
  for (let k = 0; k <= 9; k++) text(v, String(k), r.x + colW * (k + 0.5), r.y + 11, { size: 11, weight: k === digit ? 700 : 400, align: 'center', base: 'middle', color: k === digit ? v.th.text : v.th.muted });
}
