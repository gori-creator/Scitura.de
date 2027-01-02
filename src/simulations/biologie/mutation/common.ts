/** Kleine Hilfen, die mehrere Ansichten teilen. */
import { roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { chip, loc, measure, type BiText, type PanelView } from '../../../sim-core/bio';

export type Set = (values: Record<string, string | number>) => void;

/** Tasten in gleicher Breite nebeneinander, jede antippbar */
export function chips(v: PanelView, r: Rect, ids: readonly (readonly [string, BiText | string])[], on: string, prefix: string, color: string, size = 13): void {
  const gap = 6;
  const w = (r.w - gap * (ids.length - 1)) / ids.length;
  ids.forEach(([id, t], i) => {
    const z = { x: r.x + i * (w + gap), y: r.y, w, h: r.h };
    const s = typeof t === 'string' ? t : loc(v, t);
    chip(v, z, s, id === on, color, size);
    v.hit(`${prefix}-${id}`, z, `${s}${id === on ? (v.lang === 'de' ? ', gewählt' : ', chosen') : ''}`);
  });
}

/** Tasten mit Umbruch in Zeilen zu höchstens `cols`; gibt die Höhe zurück */
export function chipGrid(v: PanelView, r: Rect, ids: readonly (readonly [string, BiText])[], on: string, prefix: string, color: string, cols: number, h = 30): number {
  const rows = Math.ceil(ids.length / cols);
  for (let k = 0; k < rows; k++) chips(v, { x: r.x, y: r.y + k * (h + 6), w: r.w, h }, ids.slice(k * cols, (k + 1) * cols), on, prefix, color);
  return rows * (h + 6) - 6;
}

/** Kugel mit Kurznamen (Aminosäure oder Stopp) */
export function bead(v: PanelView, x: number, y: number, rad: number, text: string, color: string, strong = false): void {
  const g = v.g;
  g.save();
  const gr = g.createRadialGradient(x - rad * 0.4, y - rad * 0.45, rad * 0.1, x, y, rad);
  gr.addColorStop(0, withAlpha('#ffffff', 0.85));
  gr.addColorStop(0.35, color);
  gr.addColorStop(1, color);
  g.fillStyle = gr;
  g.shadowColor = 'rgba(0,0,0,0.28)';
  g.shadowBlur = 5;
  g.shadowOffsetY = 2;
  g.beginPath();
  g.arc(x, y, rad, 0, Math.PI * 2);
  g.fill();
  g.restore();
  if (strong) {
    g.save();
    g.strokeStyle = v.th.text;
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(x, y, rad + 2, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }
  let size = Math.min(13, rad * 0.9);
  while (size > 9 && measure(v, text, size, 700) > rad * 1.9) size -= 0.5;
  g.save();
  g.font = `700 ${size}px ${v.th.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = textOn(color, v.th);
  g.fillText(text, x, y + 0.5);
  g.restore();
}

/** Schild-Kästchen hinter einer Base */
export function tile(v: PanelView, r: Rect, text: string, color: string, mark = false, dim = false): void {
  const g = v.g;
  g.save();
  g.globalAlpha = dim ? 0.35 : 1;
  roundRect(g, r.x, r.y, r.w, r.h, Math.min(6, r.w / 3));
  g.fillStyle = color;
  g.fill();
  if (mark) {
    g.strokeStyle = v.th.text;
    g.lineWidth = 3;
    g.stroke();
  }
  g.font = `700 ${Math.min(r.w * 0.68, r.h * 0.65, 16)}px ${v.th.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = textOn(color, v.th);
  g.fillText(text, r.x + r.w / 2, r.y + r.h / 2 + 0.5);
  g.restore();
}
