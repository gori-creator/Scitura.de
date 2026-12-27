/** „Selbst spielen“: große Showbühne mit plastischen Türen. */
import { roundRect, type Rect } from '../../../sim-core';
import { drawDoor, drawStage, type Prize } from './doors';
import { fontOf, label, mark, wrap, type View } from './ui';

/** Türen in ein oder zwei Reihen, mittig über dem Bühnenboden. */
export function doorRects(w: number, h: number, n: number): Rect[] {
  const cols = n > 6 || (w < 600 && n > 4) ? Math.ceil(n / 2) : n;
  const rows = Math.ceil(n / cols);
  const avail = w - 2 * Math.max(w < 600 ? 24 : 34, w * 0.07);
  const gap = Math.max(14, Math.min(44, (avail / cols) * 0.22));
  const rowGap = 46;
  let dw = Math.min(180, (avail - gap * (cols - 1)) / cols);
  let dh = dw * 1.75;
  const top = Math.max(96, h * 0.2);
  const bottom = h - Math.max(46, h * 0.1);
  const maxH = (bottom - top - rowGap * (rows - 1)) / rows;
  if (dh > maxH) {
    dh = maxH;
    dw = dh / 1.75;
  }
  const block = rows * dh + (rows - 1) * rowGap;
  const y0 = bottom - block - Math.max(0, (bottom - top - block) * (w < 600 ? 0.12 : 0.3));
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, n - row * cols);
    const col = i - row * cols;
    const total = dw * inRow + gap * (inRow - 1);
    return { x: (w - total) / 2 + col * (dw + gap), y: y0 + row * (dh + rowGap), w: dw, h: dh };
  });
}

export interface ShowState {
  doors: number;
  phase: 'pick' | 'decide' | 'done';
  car: number;
  chosen: number;
  other: number;
  final: number;
  open: (door: number) => number;
  message: string;
  /** Ergebnisfarbe der Meldung */
  won: boolean | null;
  labels: { yours: string; other: string; first: string; final: string; door: string };
}

export function drawShow(v: View, w: number, h: number, s: ShowState): void {
  const rects = doorRects(w, h, s.doors);
  const last = rects[rects.length - 1]!;
  const floor = last.y + last.h;
  const bottomRow = rects.filter((r) => r.y === last.y);
  drawStage(v, w, h, floor, bottomRow.map((r) => r.x + r.w / 2));
  rects.forEach((r, i) => {
    const open = s.open(i);
    const shown = s.phase === 'done' && i === s.final && open > 0.9;
    const frame = shown
      ? i === s.car
        ? v.th.series[2]!
        : v.th.series[1]!
      : i === s.chosen
        ? v.th.series[0]!
        : i === s.other && s.phase === 'decide'
          ? v.th.series[2]!
          : null;
    const active = s.phase === 'pick' || s.phase === 'done' || i === s.chosen || i === s.other;
    const lift = active && v.hovered === `door:${i}` ? 4 : 0;
    const prize: Prize = i === s.car ? 'car' : 'goat';
    drawDoor(v, r, { open, prize, number: i + 1, frame, dashed: shown && i !== s.car, lift });
    let text = '';
    let strong = true;
    if (s.phase === 'decide') text = i === s.chosen ? s.labels.yours : i === s.other ? s.labels.other : '';
    else if (s.phase === 'done') {
      if (i === s.final) text = s.labels.final;
      else if (i === s.chosen) {
        text = s.labels.first;
        strong = false;
      }
    }
    if (text) tag(v, text, r.x + r.w / 2, r.y + r.h + 21, strong, w, Math.max(r.w + 14, 70));
    if (shown) mark(v, r.x + r.w - 2, r.y - lift + 2, Math.max(11, Math.min(20, r.w * 0.16)), i === s.car);
    const state = i === s.chosen && s.phase !== 'pick' ? ` – ${s.labels.yours}` : i === s.other && s.phase === 'decide' ? ` – ${s.labels.other}` : '';
    v.hit(`door:${i}`, { x: r.x, y: r.y - 8, w: r.w, h: r.h + 8 }, `${s.labels.door} ${i + 1}${state}`, !active);
  });
  message(v, w, s.message, s.won);
}

/** Beschriftung unter einer Tür auf dunklem Schild. */
function tag(v: View, text: string, cx: number, cy: number, strong: boolean, w: number, maxW: number): void {
  const g = v.g;
  let size = 13;
  g.font = fontOf(v, size, strong ? 700 : 500);
  const lines = wrap(v, text, Math.max(maxW, 74), size, strong ? 700 : 500);
  const tw = Math.max(...lines.map((l) => g.measureText(l).width));
  const x = Math.min(w - 6 - tw / 2, Math.max(6 + tw / 2, cx));
  g.fillStyle = 'rgba(0,0,0,0.6)';
  roundRect(g, x - tw / 2 - 5, cy - 14, tw + 10, lines.length * 15 + 5, 6);
  g.fill();
  lines.forEach((l, i) => {
    size = label(v, l, x, cy + i * 15, tw + 4, { size: 13, weight: strong ? 700 : 500, color: strong ? '#ffffff' : '#d9d3e3', align: 'center' });
  });
}

/** Meldung oben im Vorhang (je nach Spielphase). */
export function message(v: View, w: number, text: string, won: boolean | null): void {
  const g = v.g;
  const size = w < 600 ? 14.5 : 18;
  const boxW = Math.min(w - 40, 720);
  const lines = wrap(v, text, boxW - 28, size, 700);
  const lh = Math.round(size * 1.35);
  const boxH = lines.length * lh + 18;
  const y = Math.min(34, w * 0.07) + 4;
  g.save();
  g.fillStyle = 'rgba(10,4,20,0.72)';
  roundRect(g, (w - boxW) / 2, y, boxW, boxH, 12);
  g.fill();
  g.strokeStyle = '#e6b94a';
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  const color = won === null ? '#ffffff' : won ? '#8ce99a' : '#ffc9c9';
  lines.forEach((l, i) => label(v, l, w / 2, y + 9 + i * lh + size * 0.88, boxW - 16, { size, weight: 700, color, align: 'center' }));
}
