/** Ansicht „Wahl von k“: Fehlersumme gegen k (Ellenbogen) und das beste Ergebnis für ein k. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, bannerHeight, line, mainColor, title, type Message, type Tv, type View } from './common';
import type { PointSet } from './data';
import type { Result } from './model';
import { drawMap, drawSeries, legend } from './parts';
import { photos } from './tiles';

export interface ChooseState {
  set: PointSet;
  /** Bestes Ergebnis für k = 1 bis zur Zahl der verschiedenen Punkte. */
  series: readonly Result[];
  k: number;
  hidden: boolean;
}

/** Spalten des Schaubilds: 1 bis 8, das gewählte k und „jeder Punkt allein“. */
export function columns(s: Pick<ChooseState, 'series' | 'k'>): number[] {
  const n = s.series.length;
  const list = [1, 2, 3, 4, 5, 6, 7, 8, s.k, n].filter((k) => k >= 1 && k <= n);
  return [...new Set(list)].sort((a, b) => a - b);
}

export function chooseMessage(v: Tv, s: ChooseState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const n = s.series.length;
  const e = v.fmt.num(s.series[s.k - 1]!.sse, 2);
  if (s.k === n) return { text: v.tr('kAll', { k: s.k }), tone: 'no' };
  if (s.k === 1) return { text: v.tr('kOne', { e }), tone: 'info' };
  const before = s.series[s.k - 2]!.sse;
  const share = before > 0 ? Math.round((1 - s.series[s.k - 1]!.sse / before) * 100) : 0;
  const vars = { k: s.k, j: s.k - 1, e, p: share };
  return { text: `${v.tr('kStep', vars)} ${v.tr(s.set.id === 'gleich' ? 'kNone' : 'kRule', { k0: s.set.k })}`, tone: s.k === s.set.k && s.set.id !== 'gleich' ? 'ok' : 'info' };
}

export function drawChoose(v: View, r: Rect, s: ChooseState): void {
  const m = chooseMessage(v, s);
  title(v, v.tr('kTitle'), r.w, `k = ${s.k}`);
  const bw = r.w - 16;
  const bh = bannerHeight(v, m, bw);
  const bottom = r.h - bh - 14;
  banner(v, 8, r.h - bh - 8, bw, m);
  const cols = columns(s);
  const n = s.series.length;
  const chart = {
    values: cols.map((k) => s.series[k - 1]!.sse),
    ticks: cols.map((k) => String(k)),
    at: cols.indexOf(s.k),
    upto: s.hidden ? -1 : cols.length - 1,
    labels: !s.hidden,
    head: v.tr('kHead'),
    foot: v.tr('kFoot', { n }),
  };
  const res = s.series[s.k - 1]!;
  const map = {
    points: s.set.points,
    labels: s.hidden ? null : res.labels,
    centers: s.hidden ? null : res.centers,
    spokes: !s.hidden,
    range: [0, s.set.domain, 0, s.set.domain] as const,
    square: true,
  };
  const hits = (area: Rect) => {
    const cw = (area.w - 12) / cols.length;
    cols.forEach((k, i) => v.hit(`wk-${k}`, { x: area.x + 6 + i * cw, y: area.y + 18, w: cw, h: area.h - 36 }, v.tr('kAria', { k })));
  };
  const table = (x: number, y: number, w: number, h: number) => {
    const rowH = Math.min(22, h / (cols.length + 1));
    if (rowH < 16) return 0;
    const at = [x + 16, x + w * 0.5, x + w - 8];
    [v.tr('thK'), v.tr(w < 200 ? 'thErrShort' : 'thErr'), v.tr(w < 200 ? 'thDropShort' : 'thDrop')].forEach((t, i) => line(v, t, at[i]!, y + rowH - 6, w / 3, { size: 12, weight: 700, color: v.th.muted, align: i === 0 ? 'left' : i === 1 ? 'center' : 'right' }));
    cols.forEach((k, j) => {
      const top = y + (j + 1) * rowH;
      if (k === s.k) {
        v.g.save();
        v.g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.24 : 0.12);
        v.g.fillRect(x, top, w, rowH);
        v.g.restore();
      }
      // Änderung gegenüber der Zeile darüber
      const prev = j > 0 ? s.series[cols[j - 1]! - 1]!.sse : null;
      const e = s.series[k - 1]!.sse;
      const cells = [String(k), s.hidden ? '?' : v.fmt.num(e, 1), s.hidden ? '?' : prev === null ? '–' : `−${v.fmt.num(prev - e, 1)}`];
      cells.forEach((t, i) => line(v, t, at[i]!, top + rowH - 5, w / 3, { size: 13, weight: k === s.k ? 700 : 400, align: i === 0 ? 'left' : i === 1 ? 'center' : 'right' }));
    });
    return (cols.length + 1) * rowH;
  };
  if (!v.compact) {
    const lw = r.w * 0.52;
    const chartH = Math.min(230, (bottom - 32) * 0.52);
    drawSeries(v, { x: 8, y: 34, w: lw, h: chartH }, chart);
    hits({ x: 8, y: 34, w: lw, h: chartH });
    const ty = 40 + chartH;
    table(8, ty, lw, bottom - ty);
    const x = lw + 24;
    const w = r.w - x - 8;
    const mh = Math.min(w, bottom - 32 - 90);
    drawMap(v, { x, y: 32, w, h: mh }, map);
    let y = 36 + mh;
    if (!s.hidden && s.k <= 6) y += legend(v, x, y, w, res.centers.map((_, g) => res.labels.filter((l) => l === g).length));
    else if (!s.hidden) {
      line(v, v.tr('kRepeat'), x, y + 12, w, { size: 12, color: v.th.muted });
      y += 20;
    }
    photos(v, x, y + 2, w, bottom, [{ key: 'regal', caption: 'pShelf' }, { key: 'stapel', caption: 'pStacks' }]);
    return;
  }
  const chartH = Math.min(200, (bottom - 32) * 0.4);
  drawSeries(v, { x: 8, y: 32, w: bw, h: chartH }, chart);
  hits({ x: 8, y: 32, w: bw, h: chartH });
  let y = 36 + chartH;
  const mh = Math.min(bw - 156, bottom - y);
  const side = bw - mh;
  // Neben der Karte steht die Tabelle
  table(8 + mh + 6, y, side - 6, Math.max(mh, Math.min(bottom - y, 230)));
  drawMap(v, { x: 8, y, w: mh, h: mh }, map);
  y += Math.max(mh, Math.min(bottom - y, 230)) + 6;
  photos(v, 8, y, bw, bottom, [{ key: 'stapel', caption: 'pStacks' }, { key: 'pizza', caption: 'pPizza' }]);
}
