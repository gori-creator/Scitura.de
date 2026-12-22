/** Gemeinsame Zeichnungen: Pseudocode mit antippbaren Zeilen und ein Diagramm nach Wahl. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawFlow, flowLayout, type FlowMarks } from './flow';
import { measure, text, type View } from './common';
import { drawNassi, monoMeasure, nassiLayout } from './nassi';
import { mainColor } from './parts';
import type { Part } from './struct';
import { tokenizeLine } from '../../../sim-core/info';

export type Diagram = 'struktogramm' | 'pap';

/** Pseudocode zeilenweise; `tap` meldet die Zeilen als Tippflächen an. Gibt die Höhe zurück. */
export function drawCode(v: View, r: Rect, source: string, active: number, tap?: (line: number) => string | null): number {
  const lines = source.split('\n');
  const lh = Math.min(tap ? 30 : 21, (r.h - 12) / lines.length);
  let size = v.compact ? 12.5 : 13.5;
  const longest = lines.reduce((a, b) => (b.length > a.length ? b : a), '');
  const left = r.x + (v.compact ? 10 : 30);
  while (size > 11 && measure(v, longest, size, 700, true) > r.x + r.w - left - 6) size -= 0.5;
  const g = v.g;
  const h = lines.length * lh + 12;
  g.save();
  roundRect(g, r.x, r.y, r.w, h, 8);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.2);
  g.stroke();
  g.restore();
  lines.forEach((line, i) => {
    const y = r.y + 6 + i * lh;
    const on = i + 1 === active;
    if (on) {
      g.save();
      g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.34 : 0.18);
      g.fillRect(r.x + 1, y, r.w - 2, lh);
      g.fillStyle = mainColor(v);
      g.fillRect(r.x + 1, y, 4, lh);
      g.restore();
    }
    const mid = y + lh / 2;
    if (!v.compact) text(v, String(i + 1), left - 8, mid, { size: 11, align: 'right', base: 'middle', color: v.th.muted, mono: true });
    let x = left;
    for (const t of tokenizeLine(line)) {
      const color = t.kind === 'keyword' ? v.th.series[4]! : t.kind === 'comment' ? v.th.muted : v.th.text;
      const weight = on || t.kind === 'keyword' ? 700 : 400;
      text(v, t.text, x, mid, { size, mono: true, base: 'middle', color, weight });
      x += measure(v, t.text, size, weight, true);
    }
    const label = tap?.(i + 1);
    if (label) v.hit(`p-${i + 1}`, { x: r.x, y, w: r.w, h: lh }, label);
  });
  return h;
}

/** Größte Zeilenhöhe, mit der das Struktogramm in `h` passt. */
export function rowFor(v: View, parts: readonly Part[], w: number, h: number, big: number): number {
  let rowH = big;
  while (rowH > 24 && nassiLayout(parts, 0, 0, w, { measure: () => 0, rowH, max: 11 }).h > h) rowH -= 1;
  return rowH;
}
/** Struktogramm oder Programmablaufplan im Rechteck (gibt die Höhe zurück); `tap` liefert die Beschriftung antippbarer Teile. */
export function drawDiagram(v: View, kind: Diagram, parts: readonly Part[], r: Rect, m: FlowMarks, tap?: (id: number) => string): number {
  const measureMono = monoMeasure(v);
  if (kind === 'struktogramm') {
    const layout = nassiLayout(parts, r.x, r.y, r.w, { measure: measureMono, rowH: rowFor(v, parts, r.w, r.h, v.compact ? 46 : 38), max: v.compact ? 14 : 14.5 });
    drawNassi(v, layout, m);
    if (tap) for (const b of layout.boxes) if (b.kind !== 'empty') v.hit(`p-${b.id}`, b.head, tap(b.id));
    return layout.h;
  }
  const layout = flowLayout(parts, r.x, r.y, r.w, r.h, { measure: measureMono, max: 14, start: v.tr('capStart'), end: v.tr('capEnd') });
  drawFlow(v, layout, m);
  if (!tap) return layout.h;
  for (const n of layout.nodes) {
    if (!n.id) continue;
    // Kleine Kästen bekommen auf dem Handy eine größere Tippfläche
    const h = v.compact ? Math.max(48, n.h) : n.h;
    const w = Math.max(48, n.w);
    v.hit(`p-${n.id}`, { x: n.x - w / 2, y: n.y - h / 2, w, h }, tap(n.id));
  }
  return layout.h;
}
