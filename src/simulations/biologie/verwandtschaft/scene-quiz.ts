/** Bilder zu den Übungsaufgaben: Baum, Sequenzen, Abstandstabelle. */
import { roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { baseColor, fit, label, type PanelView } from '../../../sim-core/bio';
import { leaves, TREE, type Species } from './model';
import { drawSpecies } from './species';
import type { TaskFigure } from './tasks';
import { drawBranches, layoutTree, nodeDot } from './tree';

export function drawTaskFigure(v: PanelView, r: Rect, f: TaskFigure): void {
  const g = v.g;
  if (f.type === 'baum') {
    const order = leaves(TREE, f.flips);
    const h = Math.min(r.h - (f.ages ? 30 : 6), 6 * 40);
    const top = r.y + (r.h - h - (f.ages ? 24 : 0)) / 2;
    const rowH = h / 6;
    const picW = Math.min(44, rowH * 1.3);
    const nameW = 62;
    const xLeaf = r.x + r.w - picW - nameW - 2;
    const x0 = r.x + 16;
    const xOf = (age: number) => xLeaf - (age / 450) * (xLeaf - x0);
    const yOf = (id: string) => top + rowH * (order.indexOf(id as Species) + 0.5);
    const pos = layoutTree(TREE, yOf, xOf);
    if (f.ages) {
      g.strokeStyle = v.th.grid;
      g.lineWidth = 1;
      for (const t of [400, 200, 0]) {
        g.beginPath();
        g.moveTo(xOf(t), top);
        g.lineTo(xOf(t), top + h + 2);
        g.stroke();
        label(v, v.fmt.num(t, 0), xOf(t), top + h + 12, { size: 11, color: v.th.muted, align: 'center' });
      }
      label(v, v.tr('axis'), (x0 + xLeaf) / 2, top + h + 25, { size: 11, color: v.th.muted, align: 'center' });
    }
    drawBranches(v, TREE, pos, { width: 3, stem: 12 });
    for (const n of ['wirbel', 'land', 'amnion', 'rep', 'saeuger']) nodeDot(v, pos.get(n)!, 4, withAlpha(v.th.text, 0.7));
    for (const id of order) {
      const y = yOf(id);
      if (f.marks.includes(id as Species)) {
        roundRect(g, xLeaf + 2, y - rowH / 2 + 2, picW + nameW - 2, rowH - 4, 8);
        g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.35 : 0.22);
        g.fill();
      }
      drawSpecies(v, id, { x: xLeaf + 4, y: y - rowH / 2 + 3, w: picW - 2, h: rowH - 6 });
      const name = v.tr(`sp_${id}`);
      label(v, name, xLeaf + picW + 6, y, { size: fit(v, name, 12.5, nameW - 8, 600), weight: 600 });
    }
    return;
  }
  if (f.type === 'seq') {
    const two = r.w < 300;
    const per = two ? 6 : 12;
    const blocks = 12 / per;
    const cell = Math.min(34, (r.w - 24) / per);
    const rowH = cell * 1.2;
    const total = blocks * (2 * rowH + 18);
    const y0 = r.y + (r.h - total) / 2;
    const x0 = r.x + (r.w - cell * per - 20) / 2 + 20;
    for (let b = 0; b < blocks; b++)
      [f.a, f.b].forEach((s, row) => {
        const y = y0 + b * (2 * rowH + 18) + row * (rowH + 3);
        label(v, String(row + 1), x0 - 14, y + rowH / 2, { size: 14, weight: 750, align: 'center' });
        for (let k = 0; k < per; k++) {
          const base = s[b * per + k] as 'A' | 'C' | 'G' | 'T';
          const col = baseColor(v.th, base);
          roundRect(g, x0 + k * cell + 1.5, y, cell - 3, rowH, 5);
          g.fillStyle = col;
          g.fill();
          label(v, base, x0 + (k + 0.5) * cell, y + rowH / 2 + 0.5, { size: Math.max(12, cell * 0.55), weight: 750, align: 'center', color: textOn(col, v.th) });
        }
      });
    return;
  }
  const n = f.names.length;
  const c = Math.min(54, r.w / (n + 1.2), r.h / (n + 1.2));
  const x0 = r.x + (r.w - c * (n + 1)) / 2;
  const y0 = r.y + (r.h - c * (n + 1)) / 2;
  f.names.forEach((name, i) => {
    label(v, name, x0 + c * (i + 1.5), y0 + c / 2, { size: 15, weight: 750, align: 'center' });
    label(v, name, x0 + c / 2, y0 + c * (i + 1.5), { size: 15, weight: 750, align: 'center' });
    f.names.forEach((_, j) => {
      roundRect(g, x0 + c * (j + 1) + 2, y0 + c * (i + 1) + 2, c - 4, c - 4, 7);
      g.fillStyle = withAlpha(v.th.text, i === j ? 0.1 : 0.05);
      g.fill();
      label(v, v.fmt.num(f.values[i]![j]!, 1), x0 + c * (j + 1.5), y0 + c * (i + 1.5), { size: 15, weight: 600, align: 'center' });
    });
  });
}
