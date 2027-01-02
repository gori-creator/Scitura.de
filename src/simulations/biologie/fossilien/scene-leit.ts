/** Ansicht „Zeitfenster“: Lebensspannen als Balken, die Überschneidung grenzt das Alter ein. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, frame, label, measure, paragraph, T, veil, loc, type PanelView } from '../../../sim-core/bio';
import { pic, type Pic } from './art';
import { AXIS_FROM, overlap, PERIODS, SPAN, type Find } from './model';
import { FIND } from './names';

export const FIND_PIC: Record<Find, Pic> = { trilobit: 'trilobit', ammonit: 'ammonit', farn: 'farnabdruck', saurier: 'saurierspur', archaeo: 'archaeopteryx', quasten: 'quastenflosser' };

export function drawWindow(v: PanelView, r: Rect, finds: readonly Find[]): void {
  const g = v.g;
  const f = frame(r);
  const a: Rect = { x: r.x + f.pad, y: r.y + f.pad, w: r.w - 2 * f.pad, h: r.h - 2 * f.pad };
  card(v, a, v.th.series[2]);
  cardTitle(v, a, T(v, 'Wie alt ist die Schicht?', 'How old is the layer?'), v.th.series[2]);
  const x = a.x + f.inner;
  const w = a.w - 2 * f.inner;
  const textH = f.narrow ? Math.round(a.h * 0.25) : Math.round(a.h * 0.2);
  const axisLeft = f.narrow ? x + 4 : x + 148;
  const axisRight = x + w - 8;
  const X = (mio: number) => axisRight - (mio / AXIS_FROM) * (axisRight - axisLeft);
  const head = a.y + 44;
  const headH = 74;
  const rowTop = head + headH + 6;
  const rowBottom = a.y + a.h - textH - 40;
  const rh = Math.min(110, (rowBottom - rowTop) / finds.length);
  const end = rowTop + rh * finds.length;
  // Zeitabschnitte
  PERIODS.forEach(([from, de, en], i) => {
    const to = PERIODS[i + 1]?.[0] ?? 0;
    const x0 = X(from);
    const x1 = X(to);
    g.fillStyle = withAlpha(v.th.series[i % 6]!, v.th.dark ? 0.3 : 0.18);
    g.fillRect(x0, head, x1 - x0, headH);
    g.fillStyle = withAlpha(v.th.text, i % 2 ? 0.035 : 0.08);
    g.fillRect(x0, rowTop, x1 - x0, end - rowTop);
    const name = T(v, de, en);
    const flat = measure(v, name, 11) < x1 - x0 - 6;
    g.save();
    g.translate((x0 + x1) / 2, head + headH / 2);
    if (!flat) g.rotate(-Math.PI / 2);
    // sehr schmale Abschnitte bleiben ohne Namen
    if (x1 - x0 >= 12) label(v, name, 0, 0, { size: 11, align: 'center' });
    g.restore();
  });
  // Überschneidung
  const win = overlap(finds);
  if (win && !v.hide) {
    const x0 = X(win[0]);
    const x1 = Math.max(x0 + 3, X(win[1]));
    g.fillStyle = withAlpha(v.th.series[2]!, 0.3);
    g.fillRect(x0, rowTop, x1 - x0, end - rowTop);
    g.strokeStyle = v.th.series[2]!;
    g.lineWidth = 2;
    g.strokeRect(x0, rowTop, x1 - x0, end - rowTop);
  }
  finds.forEach((find, i) => {
    const y = rowTop + i * rh;
    const [from, to] = SPAN[find];
    const name = `${loc(v, FIND[find])}`;
    const icon = f.narrow ? Math.min(rh * 0.62, 50) : Math.min(rh - 8, 64);
    let barY: number;
    if (f.narrow) {
      pic(v, FIND_PIC[find], { x, y: y + 2, w: icon * 1.25, h: icon });
      label(v, name, x + icon * 1.25 + 8, y + icon / 2 + 2, { size: 13.5, weight: 700, halo: true });
      barY = y + icon + 6;
    } else {
      pic(v, FIND_PIC[find], { x, y: y + (rh - icon) / 2, w: 60, h: icon });
      label(v, name, x + 66, y + rh / 2, { size: measure(v, name, 13, 700) > 80 ? 11 : 13, weight: 700, halo: true });
      barY = y + rh / 2 - 9;
    }
    const bx = X(from);
    const bw = Math.max(5, X(to) - bx);
    const col = v.th.series[[0, 3, 4][i]!]!;
    const gr = g.createLinearGradient(0, barY, 0, barY + 18);
    gr.addColorStop(0, withAlpha(col, 0.75));
    gr.addColorStop(1, col);
    roundRect(g, bx, barY, bw, 18, 6);
    g.fillStyle = gr;
    g.fill();
    const span = to === 0 ? T(v, `${from} – heute`, `${from} – today`) : `${from} – ${to}`;
    const tw = measure(v, span, 12, 650);
    if (bw > tw + 10) label(v, span, bx + bw / 2, barY + 9.5, { size: 12, weight: 650, align: 'center', color: v.th.dark ? '#0d1117' : '#ffffff' });
    else if (bx - tw - 6 > axisLeft) label(v, span, bx - 5, barY + 9.5, { size: 12, weight: 650, align: 'right', halo: true });
    else label(v, span, bx + bw + 5, barY + 9.5, { size: 12, weight: 650, halo: true });
  });
  // Achse
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(axisLeft, end + 2);
  g.lineTo(axisRight, end + 2);
  g.stroke();
  for (let t = 0; t <= 500; t += 100) {
    g.beginPath();
    g.moveTo(X(t), end + 2);
    g.lineTo(X(t), end + 7);
    g.stroke();
    label(v, String(t), X(t), end + 17, { size: 11.5, align: 'center', color: v.th.muted });
  }
  label(v, T(v, 'Millionen Jahre vor heute', 'million years before today'), axisRight, end + 32, { size: 11.5, align: 'right', color: v.th.muted });

  const ty = Math.max(end + 44, a.y + a.h - textH);
  const room = a.y + a.h - ty - 8;
  if (v.hide) {
    veil(v, { x, y: ty, w, h: room }, T(v, 'Welches Alter?', 'Which age?'));
    return;
  }
  let text: string;
  if (!win) text = T(v, 'Kein gemeinsamer Zeitraum: Diese Lebewesen haben nie gleichzeitig gelebt. Ein Fund wurde vielleicht umgelagert oder falsch bestimmt.', 'No shared period: these organisms never lived at the same time. A find may have been moved or wrongly identified.');
  else {
    const [from, to] = win;
    text = to === 0 ? T(v, `Die Schicht ist höchstens ${from} Millionen Jahre alt.`, `The layer is at most ${from} million years old.`) : T(v, `Die Schicht ist zwischen ${to} und ${from} Millionen Jahre alt.`, `The layer is between ${to} and ${from} million years old.`);
    if (from - to <= 20) text += ` ${T(v, 'Eine kurze Lebensspanne macht ein gutes Leitfossil.', 'A short life span makes a good index fossil.')}`;
  }
  if (finds.includes('quasten')) text += ` ${T(v, 'Quastenflosser leben noch heute und sagen wenig über das Alter. Auch sie haben sich verändert.', 'Coelacanths still live today and say little about age. They have changed too.')}`;
  else if (finds.includes('farn')) text += ` ${T(v, 'Farne gibt es noch heute: Sie grenzen nur nach einer Seite ein.', 'Ferns still exist: they limit the age on one side only.')}`;
  paragraph(v, text, x, ty, w, { size: 14, maxH: room });
}
