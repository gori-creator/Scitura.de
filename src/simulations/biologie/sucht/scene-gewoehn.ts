/** Ansicht „Gewöhnung“: derselbe Ton, eine kleiner werdende Antwort, Erholung nach einer Pause. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, frame, label, meter, paragraph, split, veil, type PanelView } from '../../../sim-core/bio';
import { recovered, REPEATS, response } from './model';
import { eye, speaker } from './draw';

export function drawHabituation(v: PanelView, r: Rect, n: number, pause: number): void {
  const f = frame(r);
  const g = v.g;
  const [left, right] = split(r, f, 0.42, 0.46);
  const next = recovered(n, pause);
  const col = v.th.series[0]!;
  const nextCol = v.th.series[4]!;

  card(v, left, col);
  const top = cardTitle(v, left, T(v, 'Immer derselbe Ton', 'The same tone again and again'), col, T(v, 'Derselbe Ton', 'The same tone'));
  const h = left.y + left.h - top - 46;
  const s = Math.min(left.w * 0.48, h * 0.48);
  speaker(v, left.x + left.w * 0.27, top + h * 0.3, s, v.still ? 0.4 : (v.time % 1.4) / 1.4);
  label(v, T(v, 'Ton', 'tone'), left.x + left.w * 0.18, top + h * 0.3 + s * 0.6, { size: 13, weight: 650, align: 'center' });
  const ew = Math.min(left.w * 0.58, h * 0.68);
  eye(v, left.x + left.w * 0.64, top + h * 0.72, ew, v.hide ? null : next);
  label(v, T(v, 'Reaktion', 'reaction'), left.x + left.w * 0.64, top + h * 0.72 + ew * 0.36, { size: 13, weight: 650, align: 'center' });
  meter(v, left.x + f.inner, left.y + left.h - 38, left.w - 2 * f.inner, T(v, 'Antwort auf den nächsten Ton', 'Response to the next tone'), `${v.fmt.num(next * 100, 0)} %`, v.hide ? null : next, nextCol);

  card(v, right, col);
  let y = cardTitle(v, right, T(v, 'Antwort auf jeden Ton (Modell)', 'Response to each tone (model)'), col, T(v, 'Antworten', 'Responses'));
  label(
    v,
    T(v, `${n} ${n === 1 ? 'Ton' : 'Töne'} gehört · Pause ${pause}`, `${n} ${n === 1 ? 'tone' : 'tones'} heard · pause ${pause}`),
    right.x + f.inner,
    y + 6,
    { size: 12.5, color: v.th.muted },
  );
  y += 30;
  const textH = f.narrow ? 100 : 104;
  const bottom = right.y + right.h - textH - 34;
  const x0 = right.x + f.inner + 30;
  const x1 = right.x + right.w - f.inner;
  const Y = (a: number) => bottom - a * (bottom - y);
  for (const a of [0, 0.5, 1]) {
    g.strokeStyle = v.th.grid;
    g.beginPath();
    g.moveTo(x0, Y(a));
    g.lineTo(x1, Y(a));
    g.stroke();
    label(v, `${a * 100} %`, x0 - 5, Y(a), { size: 11, align: 'right', color: v.th.muted });
  }
  // feste Breite: 20 Töne, eine Lücke für die Pause, der nächste Ton
  const slot = (x1 - x0) / (REPEATS + 2.4);
  const bar = (i: number, a: number, color: string) => {
    const x = x0 + i * slot + slot * 0.15;
    const gr = g.createLinearGradient(x, 0, x + slot * 0.7, 0);
    gr.addColorStop(0, color);
    gr.addColorStop(1, withAlpha(color, 0.65));
    roundRect(g, x, Y(a), slot * 0.7, bottom - Y(a), Math.min(4, slot * 0.3));
    g.fillStyle = gr;
    g.fill();
  };
  if (v.hide) veil(v, { x: x0 + 2, y, w: x1 - x0 - 2, h: bottom - y - 2 }, T(v, 'verdeckt', 'hidden'));
  else {
    for (let k = 0; k < n; k++) bar(k, response(k), col);
    const px = x0 + n * slot + slot * 0.7;
    g.save();
    g.strokeStyle = v.th.muted;
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(px, y - 4);
    g.lineTo(px, bottom);
    g.stroke();
    g.restore();
    bar(n + 1.4, next, nextCol);
    const right2 = px > (x0 + x1) / 2;
    label(v, T(v, 'Pause', 'pause'), px + (right2 ? -5 : 5), y - 8, { size: 11.5, align: right2 ? 'right' : 'left', color: v.th.muted });
  }
  label(v, T(v, 'Töne nacheinander', 'tones one after another'), x1, bottom + 14, { size: 12, align: 'right', color: v.th.muted });
  paragraph(
    v,
    T(
      v,
      'Gewöhnung: Auf denselben harmlosen Reiz antwortet man immer schwächer. Nach einer Pause kommt die Antwort teilweise zurück. Das ist ganz normal und noch keine Sucht.',
      'Habituation: the response to the same harmless stimulus gets weaker. After a pause it partly returns. This is completely normal and not yet an addiction.',
    ),
    right.x + f.inner,
    right.y + right.h - textH,
    right.w - 2 * f.inner,
    { size: 13, maxH: textH - 6 },
  );
}
