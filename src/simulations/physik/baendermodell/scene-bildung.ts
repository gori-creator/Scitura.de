/** Ansicht „Vom Atom zum Kristall“: Aus N Atomniveaus werden Bänder; Besetzung mit z Elektronen je Atom. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, chips, dot, frame, hotColor, mainColor, segment, table, text, type Message, type Tv, type View } from './common';
import { bandEdges, D_MAX, D_MIN, gapAt, LEVELS, occupation, splitLevels, statesPerBand } from './model';
import { bandRect, chart, energyArrow, plotLine, scaleY } from './parts';
import { photos, type ImageKey } from './tiles';

export interface BildungState {
  N: number;
  d: number;
  /** Elektronen je Atom im unteren Niveau (1 oder 2). */
  z: number;
  hidden: boolean;
}

/** Dauer des Zusammenrückens in Sekunden. */
export const APPROACH_TIME = 4;

/** Abstand während der Animation: von weit (d = 3) zum eingestellten Wert. */
export function shownDistance(d: number, time: number): number {
  if (!time) return d;
  const u = Math.min(1, time / APPROACH_TIME);
  return D_MAX + (d - D_MAX) * u * (2 - u);
}

export const E_LO = -15;
export const E_HI = 3;

export function bildungMessage(t: Tv, s: BildungState): Message {
  if (s.N === 1) return { tone: 'info', text: t.tr('bSingle') };
  if (s.hidden) return { tone: 'info', text: t.tr('bHidden', { n: s.N }) };
  const gap = gapAt(s.d);
  const count = t.tr('bCount', { n: s.N, s: statesPerBand(s.N) });
  if (s.z === 1) return { tone: 'ok', text: `${count} ${t.tr('bHalf')}` };
  if (gap <= 0) return { tone: 'ok', text: `${count} ${t.tr('bOverlap')}` };
  return { tone: 'no', text: `${count} ${t.tr('bFull')}` };
}

function atomRow(v: View, r: Rect, N: number, d: number): void {
  const maxSp = (r.w - 30) / Math.max(N - 1, 1);
  const sp = Math.min(maxSp, 9 + d * 16);
  const rad = Math.max(2.6, Math.min(9, sp * 0.32));
  const cy = r.y + r.h / 2;
  for (let i = 0; i < N; i++) {
    const x = r.x + r.w / 2 + (i - (N - 1) / 2) * sp;
    dot(v, x, cy, rad, withAlpha(mainColor(v), 0.35));
    dot(v, x, cy, Math.max(1.6, rad * 0.35), v.th.text);
  }
}

/** Niveaus als waagrechte Striche; besetzte kräftig, leere blass und gestrichelt. */
function levels(v: View, r: Rect, s: BildungState, d: number): void {
  const left = r.x + 26;
  const right = r.x + r.w - 66;
  const top = r.y + 6;
  const bottom = r.y + r.h - 6;
  const Y = scaleY(E_LO, E_HI, top, bottom);
  energyArrow(v, r.x + 18, top, bottom, v.tr('energy'));
  const occ = occupation(s.N, s.z, d);
  const many = s.N > 14;
  for (let band = 0; band < 2; band++) {
    const lv = LEVELS[band]!;
    const es = splitLevels(lv, s.N, d);
    const [lo, hi] = bandEdges(lv, d);
    if (s.N >= 8) bandRect(v, left - 3, right - left + 6, Y(lo), Y(hi), band ? v.th.series[4]! : mainColor(v), 0.08);
    es.forEach((E, k) => {
      const n = (band ? occ.upper : occ.lower)[k]!;
      const col = n ? mainColor(v) : withAlpha(v.th.text, 0.45);
      segment(v, left, Y(E), right, Y(E), col, many ? 1.1 : n ? 2.4 : 1.6, n ? [] : [6, 4]);
      if (!many && s.N <= 8) for (let e = 0; e < n; e++) dot(v, left + 14 + e * 11 + (k % 2) * 30, Y(E), 3.8, mainColor(v));
    });
    const mid = (Y(lo) + Y(hi)) / 2;
    const name = s.N >= 8 ? v.tr(band ? 'bandUp' : 'bandLow') : v.tr(band ? 'levelUp' : 'levelLow');
    text(v, name, right + 8, mid + 4, { size: 12, weight: 700 });
  }
  if (s.hidden) return;
  const gap = gapAt(d);
  if (s.N >= 8 && gap > 0.35) {
    const x = (left + right) / 2;
    const y0 = Y(bandEdges(LEVELS[0], d)[1]);
    const y1 = Y(bandEdges(LEVELS[1], d)[0]);
    arrow(v, x, (y0 + y1) / 2, x, y1 + 1, hotColor(v), 2);
    arrow(v, x, (y0 + y1) / 2, x, y0 - 1, hotColor(v), 2);
    text(v, v.tr('gapShort'), x + 8, (y0 + y1) / 2 + 4, { size: 12, weight: 700, color: hotColor(v) });
  }
}

/** Bandgrenzen eines großen Kristalls über dem Atomabstand. */
function distanceChart(v: View, r: Rect, s: BildungState, d: number): void {
  const ax = chart(v, r, { x: [D_MIN, D_MAX], y: [E_LO, E_HI], xTicks: [1, 1.5, 2, 2.5, 3], yTicks: [-15, -10, -5, 0], xLabel: v.tr('dAxis'), yLabel: v.tr('eAxis'), xFormat: (t) => v.fmt.num(t, 1), yFormat: (t) => v.fmt.num(t, 0) });
  const g = v.g;
  for (let band = 0; band < 2; band++) {
    const col = band ? v.th.series[4]! : mainColor(v);
    g.save();
    g.beginPath();
    for (let i = 0; i <= 80; i++) {
      const x = D_MIN + ((D_MAX - D_MIN) * i) / 80;
      const y = ax.y(Math.min(E_HI, bandEdges(LEVELS[band]!, x)[1]));
      if (i) g.lineTo(ax.x(x), y);
      else g.moveTo(ax.x(x), y);
    }
    for (let i = 80; i >= 0; i--) {
      const x = D_MIN + ((D_MAX - D_MIN) * i) / 80;
      g.lineTo(ax.x(x), ax.y(Math.max(E_LO, bandEdges(LEVELS[band]!, x)[0])));
    }
    g.closePath();
    g.fillStyle = withAlpha(col, v.th.dark ? 0.3 : 0.18);
    g.fill();
    g.restore();
    plotLine(v, ax, D_MIN, D_MAX, (x) => bandEdges(LEVELS[band]!, x)[0], col, 1.8);
    plotLine(v, ax, D_MIN, D_MAX, (x) => bandEdges(LEVELS[band]!, x)[1], col, 1.8);
    for (const E of splitLevels(LEVELS[band]!, s.N, d)) if (E >= E_LO && E <= E_HI) dot(v, ax.x(d), ax.y(E), 2.2, col);
  }
  segment(v, ax.x(d), ax.area.y, ax.x(d), ax.area.y + ax.area.h, v.th.text, 1.2, [5, 4]);
  text(v, `d = ${v.fmt.fixed(d, 2)}`, ax.area.x + ax.area.w, ax.area.y + ax.area.h - 8, { size: 12, weight: 700, align: 'right' });
}

export function drawBildung(v: View, r: Rect, s: BildungState): void {
  const a = frame(v, r, v.tr('tBildung'), bildungMessage(v, s));
  const d = shownDistance(s.d, v.time);
  let y = a.y + chips(v, a.x, a.y, a.w, [1, 2].map((z) => ({ id: `z-${z}`, label: v.tr(`z_${z}`), active: s.z === z })), 2, 28) + 4;
  const wide = !v.compact;
  const leftW = wide ? a.w * 0.56 : a.w;
  const h = a.bottom - y;
  const atomH = wide ? 40 : 30;
  atomRow(v, { x: a.x, y, w: leftW, h: atomH }, s.N, d);
  const lvlH = wide ? h - atomH : h * 0.5 - atomH + 10;
  levels(v, { x: a.x, y: y + atomH, w: leftW, h: lvlH }, s, d);
  const chartR: Rect = wide ? { x: a.x + leftW + 8, y, w: a.w - leftW - 8, h: h - 92 } : { x: a.x, y: y + atomH + lvlH, w: a.w, h: h - atomH - lvlH };
  distanceChart(v, chartR, s, d);
  const occ = occupation(s.N, s.z, s.d);
  const up = occ.upper.reduce((x, n) => x + n, 0);
  const rows = [
    [v.tr('bRowLevels'), s.hidden ? '?' : v.fmt.num(s.N, 0)],
    [v.tr('bRowStates'), s.hidden ? '?' : v.fmt.num(statesPerBand(s.N), 0)],
    [v.tr('bRowUp'), s.hidden ? '?' : v.fmt.num(up, 0)],
  ];
  if (wide) {
    table(v, chartR.x, chartR.y + chartR.h + 4, chartR.w, [v.tr('lQty'), v.tr('lValue')], rows, { widths: [2.4, 1], rowH: 20 });
  }
  const list: ImageKey[] = s.z === 1 ? ['kupfer', 'spule', 'mast'] : ['magnesium', 'diamant', 'quarz'];
  photos(v, a.x, a.photoY, a.w, a.photoBottom, [...list, 'chip', 'wafer']);
}
