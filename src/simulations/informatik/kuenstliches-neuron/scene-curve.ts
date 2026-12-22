/** Ansicht „Aktivierung“: Stufenfunktion, Sigmoid und ReLU über z = Summe − Schwellenwert. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { activate, type Activation } from '../../../sim-core/info';
import { heading, paragraph, text, type View } from './common';
import { banner, mainColor, okColor, panel, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export const KINDS: readonly Activation[] = ['step', 'sigmoid', 'relu'];
const RANGE = 4;

export interface CurveState {
  kind: Activation;
  /** z = Summe − Schwellenwert. */
  z: number;
  hidden: boolean;
}
/** Steigung an der Stelle z (Stufe und ReLU: an der Sprung- bzw. Knickstelle nicht erklärt). */
export function slope(kind: Activation, z: number): number | null {
  if (kind === 'sigmoid') {
    const a = activate('sigmoid', z);
    return a * (1 - a);
  }
  if (z === 0) return null;
  return kind === 'relu' && z > 0 ? 1 : 0;
}

export function curveMessage(v: Tv, s: CurveState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const y = v.fmt.num(activate(s.kind, s.z), 3);
  return { text: v.tr(`kNow_${s.kind}`, { z: v.fmt.num(s.z, 1), y }), tone: 'info' };
}

export function drawCurve(v: View, r: Rect, s: CurveState): void {
  titleRow(v, v.tr(`k_${s.kind}`), r.w, 'z = Σ − S');
  const m = curveMessage(v, s);
  if (!v.compact) {
    const bh = banner(v, 8, r.h - 58, r.w - 16, m, 50);
    drawGraph(v, { x: 8, y: 32, w: 460, h: r.h - bh - 48 }, s);
    drawNotes(v, { x: 482, y: 34, w: r.w - 490, h: r.h - bh - 50 }, s);
    return;
  }
  const bh = banner(v, 8, r.h - 74, r.w - 16, m, 66);
  const notesH = 200;
  const y1 = r.h - bh - 14 - notesH;
  drawGraph(v, { x: 4, y: 28, w: r.w - 8, h: y1 - 34 }, s);
  drawNotes(v, { x: 8, y: y1, w: r.w - 16, h: notesH }, s);
}

function drawGraph(v: View, r: Rect, s: CurveState): void {
  const g = v.g;
  const th = v.th;
  const relu = s.kind === 'relu';
  const [lo, hi] = relu ? [-0.5, 4.2] : [-0.15, 1.2];
  const p: Rect = { x: r.x + 30, y: r.y + 16, w: r.w - 38, h: r.h - 50 };
  const px = (z: number) => p.x + ((z + RANGE) / (2 * RANGE)) * p.w;
  const py = (y: number) => p.y + p.h - ((y - lo) / (hi - lo)) * p.h;
  g.save();
  g.strokeStyle = withAlpha(th.text, 0.13);
  g.lineWidth = 1;
  for (let z = -RANGE; z <= RANGE; z++) {
    g.beginPath();
    g.moveTo(px(z), p.y);
    g.lineTo(px(z), p.y + p.h);
    g.stroke();
    text(v, v.fmt.num(z), px(z), p.y + p.h + 15, { size: 11.5, align: 'center', color: th.muted });
  }
  for (const y of relu ? [0, 1, 2, 3, 4] : [0, 0.5, 1]) {
    g.beginPath();
    g.moveTo(p.x, py(y));
    g.lineTo(p.x + p.w, py(y));
    g.stroke();
    text(v, v.fmt.num(y, 1), p.x - 5, py(y) + 0.5, { size: 11.5, align: 'right', base: 'middle', color: th.muted });
  }
  g.strokeStyle = withAlpha(th.text, 0.6);
  g.beginPath();
  g.moveTo(px(0), p.y);
  g.lineTo(px(0), p.y + p.h);
  g.moveTo(p.x, py(0));
  g.lineTo(p.x + p.w, py(0));
  g.stroke();
  // Kurve; die Stufe bleibt an der Sprungstelle offen
  g.strokeStyle = mainColor(v);
  g.lineWidth = 3;
  const draw = (a: number, b: number) => {
    g.beginPath();
    for (let i = 0; i <= 120; i++) {
      const z = a + ((b - a) * i) / 120;
      const y = py(s.kind === 'step' && a < 0 ? 0 : activate(s.kind, z));
      if (i) g.lineTo(px(z), y);
      else g.moveTo(px(z), y);
    }
    g.stroke();
  };
  if (s.kind === 'step') {
    draw(-RANGE, 0);
    draw(0, RANGE);
    g.fillStyle = th.bg;
    g.beginPath();
    g.arc(px(0), py(0), 4.5, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = mainColor(v);
    g.beginPath();
    g.arc(px(0), py(1), 4.5, 0, Math.PI * 2);
    g.fill();
  } else draw(-RANGE, RANGE);
  if (!s.hidden) {
    const y = activate(s.kind, s.z);
    const k = slope(s.kind, s.z);
    g.strokeStyle = okColor(v);
    if (k !== null) {
      // Tangente an der eingestellten Stelle
      g.lineWidth = 2;
      g.setLineDash([7, 5]);
      g.beginPath();
      g.moveTo(px(s.z - 1), py(y - k));
      g.lineTo(px(s.z + 1), py(y + k));
      g.stroke();
      g.setLineDash([]);
    }
    g.setLineDash([3, 4]);
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(px(s.z), py(0));
    g.lineTo(px(s.z), py(y));
    g.lineTo(px(0), py(y));
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = okColor(v);
    g.beginPath();
    g.arc(px(s.z), py(y), 6.5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  text(v, 'z →', p.x + p.w, p.y + p.h + 31, { size: 12, weight: 600, align: 'right', color: th.muted });
  text(v, `↑ ${v.tr('out')}`, r.x, r.y + 9, { size: 12, weight: 600, color: th.muted });
}

function drawNotes(v: View, r: Rect, s: CurveState): void {
  panel(v, r);
  const x = r.x + 10;
  const w = r.w - 20;
  let y = r.y + 6;
  const size = v.compact ? 13 : 13.5;
  heading(v, v.tr('kRule'), x, y + 13);
  y += 19;
  y += paragraph(v, v.tr(`kFormula_${s.kind}`), x, y, w, { size: 14.5, weight: 700, maxLines: 2 }) + 5;
  const k = slope(s.kind, s.z);
  const row = (label: string, value: string) => {
    text(v, label, x, y + 14, { size, color: v.th.muted });
    text(v, value, x + w, y + 14, { size, weight: 700, align: 'right' });
    y += 21;
  };
  row('z', v.fmt.num(s.z, 1));
  row(v.tr('out'), s.hidden ? '?' : v.fmt.num(activate(s.kind, s.z), 3));
  row(v.tr('kSlope'), s.hidden ? '?' : k === null ? v.tr('kNone') : v.fmt.num(k, 3));
  y += 4;
  y += paragraph(v, v.tr(`kNote_${s.kind}`), x, y, w, { size: 13, color: v.th.muted, maxLines: v.compact ? 4 : 7 }) + 8;
  const free = r.y + r.h - y - 8;
  if (!v.compact && free > 80) drawTile(v, { x, y, w, h: Math.min(free, 150) }, s.kind === 'step' ? 'schalter' : s.kind === 'sigmoid' ? 'dimmer' : 'rampe');
  if (v.compact) return;
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.strokeStyle = withAlpha(v.th.text, 0.08);
  g.stroke();
  g.restore();
}
