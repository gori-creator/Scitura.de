/** Ansicht „Flaschenhals“: Zeitleiste der Speicherzugriffe, Von-Neumann gegen Harvard. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { TimeBlock, Timeline } from '../../../sim-core/info';
import { heading, measure, text, type View } from './common';
import { race, type Run } from './model';
import { banner, titleRow, type Message, type Tv } from './scene-parts';
import { drawTile } from './tiles';

export interface RaceState {
  memory: number;
  work: number;
  hidden: boolean;
}

export function raceMessage(v: Tv, run: Run, s: RaceState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const q = race(run.cycles, s.memory, s.work);
  const idle = Math.round((q.neumann.idle / q.neumann.total) * 100);
  if (q.neumann.total === q.harvard.total) return { text: v.tr('fSame', { p: idle }), tone: 'info' };
  return { text: v.tr('fDiff', { a: q.neumann.total, b: q.harvard.total, s: v.fmt.num(q.saved, 0), p: idle }), tone: 'info' };
}

const COLOR: Record<TimeBlock['kind'], number> = { fetch: 3, data: 0, work: 2 };

/** Eine Bauart: Zeilen mit Blöcken; gibt die Höhe zurück. */
function drawLanes(v: View, x: number, y: number, w: number, title: string, lanes: { name: string; kinds: TimeBlock['kind'][] }[], line: Timeline, ticks: number): number {
  const g = v.g;
  heading(v, title, x + 2, y + 11, v.th.text);
  const nameW = v.compact ? 66 : 104;
  const px = (w - nameW) / ticks;
  const rowH = v.compact ? 27 : 31;
  let at = y + 18;
  for (const lane of lanes) {
    text(v, lane.name, x + nameW - 7, at + rowH / 2, { size: v.compact ? 11 : 12.5, align: 'right', base: 'middle', color: v.th.muted });
    g.save();
    g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.08 : 0.04);
    g.fillRect(x + nameW, at + 2, w - nameW, rowH - 4);
    g.beginPath();
    g.rect(x + nameW, at, w - nameW, rowH);
    g.clip();
    for (const b of line.blocks) {
      if (!lane.kinds.includes(b.kind) || b.from >= ticks) continue;
      const bx = x + nameW + b.from * px;
      const bw = (b.to - b.from) * px;
      const col = v.th.series[COLOR[b.kind]]!;
      roundRect(g, bx + 1, at + 3, bw - 2, rowH - 6, 4);
      g.fillStyle = withAlpha(col, v.th.dark ? 0.45 : 0.28);
      g.fill();
      g.strokeStyle = col;
      g.lineWidth = 1.5;
      g.setLineDash(b.kind === 'data' ? [4, 2] : []);
      g.stroke();
      // Abgeschnittene Kästen am rechten Rand bleiben ohne Zahl
      if (bw > 11 && b.to <= ticks) text(v, String(b.index + 1), bx + bw / 2, at + rowH / 2 + 0.5, { size: 11.5, weight: 700, align: 'center', base: 'middle' });
    }
    g.restore();
    at += rowH;
  }
  return at - y;
}

/** Gesamtzeit beider Bauarten als Balken. */
function drawTotals(v: View, x: number, y: number, w: number, a: number, b: number): number {
  const nameW = v.compact ? 92 : 104;
  const max = Math.max(a, b);
  const rowH = 28;
  heading(v, v.tr('fTotal'), x + 2, y + 11, v.th.text);
  [
    [v.tr('fNeumann'), a, 1],
    [v.tr('fHarvard'), b, 4],
  ].forEach(([name, n, c], i) => {
    const ry = y + 18 + i * rowH;
    const col = v.th.series[c as number]!;
    text(v, name as string, x + nameW - 7, ry + rowH / 2, { size: 12, align: 'right', base: 'middle', color: v.th.muted });
    const bw = ((w - nameW - 70) * (n as number)) / max;
    v.g.save();
    roundRect(v.g, x + nameW, ry + 4, bw, rowH - 8, 4);
    v.g.fillStyle = withAlpha(col, v.th.dark ? 0.5 : 0.35);
    v.g.fill();
    v.g.restore();
    text(v, v.tr('fTicks', { n: n as number }), x + nameW + bw + 7, ry + rowH / 2, { size: 13, weight: 700, base: 'middle' });
  });
  return 18 + 2 * rowH;
}

export function drawRace(v: View, r: Rect, run: Run, s: RaceState): void {
  titleRow(v, v.tr('fTitle'), r.w);
  const pad = 8;
  const full = r.w - 2 * pad;
  const q = race(run.cycles, s.memory, s.work);
  let y = 32;
  y += banner(v, pad, y, full, raceMessage(v, run, s), 44) + 8;
  if (s.hidden) {
    drawTile(v, { x: pad, y, w: full, h: Math.min(260, r.h - y - 8) }, 'flasche', v.tr('t_race'));
    return;
  }
  // Gleicher Maßstab für beide: So viele Takte, dass die Blöcke lesbar bleiben
  const ticks = Math.min(Math.max(q.neumann.total, q.harvard.total), v.compact ? 26 : 44);
  const left = v.compact ? full : 520;
  y +=
    drawLanes(
      v,
      pad,
      y,
      left,
      v.tr('fNeumannLong'),
      [
        { name: v.tr('fBus'), kinds: ['fetch', 'data'] },
        { name: v.tr('fWork'), kinds: ['work'] },
      ],
      q.neumann,
      ticks,
    ) + 8;
  y += drawLanes(
    v,
    pad,
    y,
    left,
    v.tr('fHarvardLong'),
    [
      { name: v.tr('fBusCode'), kinds: ['fetch'] },
      { name: v.tr('fBusData'), kinds: ['data'] },
      { name: v.tr('fWork'), kinds: ['work'] },
    ],
    q.harvard,
    ticks,
  );
  text(v, v.tr(ticks < q.neumann.total ? 'fCut' : 'fAll', { n: ticks }), pad + left, y + 14, { size: 11.5, align: 'right', color: v.th.muted });
  // Legende
  y += 20;
  let lx = pad;
  for (const k of ['fetch', 'data', 'work'] as const) {
    const col = v.th.series[COLOR[k]]!;
    v.g.save();
    roundRect(v.g, lx, y + 4, 14, 12, 3);
    v.g.fillStyle = withAlpha(col, 0.4);
    v.g.fill();
    v.g.strokeStyle = col;
    v.g.stroke();
    v.g.restore();
    text(v, v.tr(`fl_${k}`), lx + 19, y + 10.5, { size: 12, base: 'middle' });
    lx += Math.max(v.compact ? 104 : 150, 19 + measure(v, v.tr(`fl_${k}`), 12) + 14);
  }
  y += 26;
  y += drawTotals(v, pad, y, left, q.neumann.total, q.harvard.total) + 10;
  if (v.compact) {
    if (r.h - y > 66) drawTile(v, { x: pad, y, w: full, h: Math.min(150, r.h - y - 6) }, 'flasche', r.h - y > 120 ? v.tr('t_race') : '');
    return;
  }
  const x = pad + left + 16;
  const w = r.w - x - pad;
  const half = (r.h - 88 - 8) / 2;
  drawTile(v, { x, y: 88, w, h: half - 6 }, 'flasche', v.tr('t_race'));
  drawTile(v, { x, y: 88 + half + 4, w, h: half - 6 }, 'zweispurig', v.tr('t_race2'));
}
