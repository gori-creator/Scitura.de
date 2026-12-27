/**
 * Ansicht „Laufzeit“: Zeitdiagramm der Überträge und Summenbits und der
 * Vergleich des längsten Weges für verschiedene Breiten.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, carrySym, heading, paragraph, sumSym, text, type View } from './common';
import { carryName, clampTime, COMPARE_WIDTHS, depthOf, longestPath, settleTime, signalAt, stableAt, sumName, type Timeline } from './model';
import { captionHeight, drawTile } from './tiles';

export interface TimeState {
  tl: Timeline;
  t: number;
}

interface Row {
  name: string;
  label: string;
  carry: boolean;
}

export function timeRows(v: View, n: number): Row[] {
  const rows: Row[] = [];
  for (let i = 1; i <= n; i++) rows.push({ name: carryName(i), label: carrySym(v.lang, i), carry: true });
  for (let i = 0; i < n; i++) rows.push({ name: sumName(i), label: sumSym(v.lang, i), carry: false });
  return rows;
}

function drawDiagram(v: View, r: Rect, s: TimeState): void {
  const g = v.g;
  const th = v.th;
  const { spec } = s.tl.net;
  const rows = timeRows(v, spec.n);
  // Achse bis zum längsten möglichen Weg, damit man Zahlen vergleichen kann
  const axis = depthOf(spec).max;
  const t = clampTime(s.tl, s.t);
  const labelW = 30;
  const valueW = 20;
  const x0 = r.x + labelW;
  const w = (r.w - labelW - valueW) / (axis + 1);
  const head = 18;
  const rh = Math.min(26, (r.h - head - 2) / rows.length);
  for (let k = 0; k <= axis; k++) {
    const x = x0 + k * w;
    g.fillStyle = withAlpha(th.text, k % 2 ? 0.03 : 0.07);
    g.fillRect(x, r.y + head, w, rh * rows.length);
    if (w >= 13 || k % 2 === 0) text(v, String(k), x + w / 2, r.y + 12, { size: 11, mono: true, weight: !v.hidden && k === t ? 700 : 400, align: 'center' });
    v.hit(`t${Math.min(k, s.tl.end)}`, { x, y: r.y, w, h: head + rh * rows.length });
  }
  rows.forEach((row, j) => {
    const top = r.y + head + j * rh;
    const hi = top + rh * 0.2;
    const lo = top + rh * 0.82;
    const stable = stableAt(s.tl, row.name);
    text(v, row.label, x0 - 6, top + rh / 2 + 1, { size: 12, weight: 700, align: 'right', base: 'middle', color: row.carry ? th.text : th.muted });
    if (j === spec.n) {
      g.fillStyle = withAlpha(th.text, 0.45);
      g.fillRect(r.x, top - 0.75, r.w, 1.5);
    }
    if (v.hidden) return;
    const color = row.carry ? th.series[3]! : th.series[0]!;
    // Signalverlauf: ein Stück je Zeitschritt, Zukunft blass
    let prev: number | null = null;
    for (let k = 0; k <= axis; k++) {
      const value = signalAt(s.tl, row.name, k);
      const x = x0 + k * w;
      const y = value ? hi : lo;
      g.save();
      g.globalAlpha = k <= t ? 1 : 0.22;
      if (value) {
        g.fillStyle = withAlpha(color, 0.28);
        g.fillRect(x, hi, w, lo - hi);
      }
      g.strokeStyle = value ? color : th.muted;
      g.lineWidth = value ? 2.6 : 1.4;
      g.beginPath();
      if (prev !== null && prev !== value) {
        g.moveTo(x, prev ? hi : lo);
        g.lineTo(x, y);
      } else g.moveTo(x, y);
      g.lineTo(x + w, y);
      g.stroke();
      g.restore();
      prev = value;
    }
    // ab hier stimmt das Signal
    if (stable > 0 && stable <= t) {
      g.beginPath();
      g.arc(x0 + stable * w, signalAt(s.tl, row.name, stable) ? hi : lo, Math.min(4, rh * 0.2), 0, Math.PI * 2);
      g.fillStyle = th.series[2]!;
      g.fill();
    }
    text(v, String(signalAt(s.tl, row.name, t)), r.x + r.w - 6, top + rh / 2 + 1, { size: 12.5, mono: true, weight: 700, align: 'center', base: 'middle', color: t >= stable ? th.text : th.series[4]! });
  });
  if (!v.hidden) {
    const x = x0 + (t + 1) * w;
    g.save();
    g.strokeStyle = th.series[4]!;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, r.y + head - 4);
    g.lineTo(x, r.y + head + rh * rows.length);
    g.stroke();
    g.restore();
  }
}

/** Balken: längster Weg bei 4 bis 64 Bit. */
function drawBars(v: View, r: Rect, s: TimeState): void {
  const g = v.g;
  const { first, n } = s.tl.net.spec;
  const max = longestPath(64, first);
  const rh = Math.min(22, r.h / COMPARE_WIDTHS.length);
  const labelW = 52;
  const valueW = 36;
  COMPARE_WIDTHS.forEach((width, i) => {
    const y = r.y + i * rh;
    const d = longestPath(width, first);
    const active = width === n;
    const w = ((r.w - labelW - valueW) * d) / max;
    text(v, `${width} ${v.lang === 'de' ? 'Bit' : 'bit'}`, r.x + labelW - 8, y + rh / 2 + 1, { size: 12, weight: active ? 700 : 400, align: 'right', base: 'middle' });
    g.fillStyle = withAlpha(v.th.series[active ? 4 : 0]!, active ? 0.85 : 0.45);
    g.fillRect(r.x + labelW, y + 3, w, rh - 6);
    text(v, v.hidden ? '?' : String(d), r.x + labelW + w + 6, y + rh / 2 + 1, { size: 12, mono: true, weight: active ? 700 : 400, base: 'middle' });
  });
}

export function drawTimeView(v: View, r: Rect, s: TimeState): void {
  const pad = 8;
  const { spec } = s.tl.net;
  const depth = depthOf(spec);
  const done = settleTime(s.tl);
  const nowText = v.hidden ? v.tr(v.blocked ? 'locked' : 'timeAsk') : v.tr('settle', { t: done, max: depth.max });
  // Verdeckt nennt weder die Begründung noch der Balken den längsten Weg
  const why = v.hidden ? v.tr('pathAsk') : v.tr(spec.first === 'halb' ? 'pathHalf' : 'pathFull', { n: spec.n, m: depth.max });

  if (v.compact) {
    const w = r.w - 2 * pad;
    const x = r.x + pad;
    let y = r.y + 4;
    const rows = 2 * spec.n;
    const dh = Math.min(18 + rows * (spec.n === 8 ? 19 : 30), 330);
    heading(v, v.tr('diagramHead'), x, y + 11);
    y += 16;
    drawDiagram(v, { x, y, w, h: dh }, s);
    y += dh + 6;
    y += paragraph(v, nowText, x, y, w, { size: 13, weight: 700, maxLines: 3 }) + 6;
    heading(v, v.tr('pathHead'), x, y + 11);
    y += 16;
    drawBars(v, { x, y, w, h: 100 }, s);
    y += 106;
    y += paragraph(v, why, x, y, w, { size: 12.5, maxLines: 3 }) + 4;
    const free = r.y + r.h - pad - y;
    if (free > 34) y += paragraph(v, v.tr('assume'), x, y, w, { size: 12, color: v.th.muted, maxLines: Math.floor(free / 16) }) + 8;
    const space = r.y + r.h - pad - y;
    if (space > 96) drawTile(v, { x: x + w / 2 - 90, y, w: 180, h: Math.min(space, 150) }, 'domino', v.tr('capDomino'));
    return;
  }

  const left: Rect = { x: r.x + pad, y: r.y + pad, w: (r.w - 3 * pad) * 0.62, h: r.h - 2 * pad };
  const right: Rect = { x: left.x + left.w + pad, y: left.y, w: r.w - 3 * pad - left.w, h: left.h };
  card(v, left, v.th.series[4]);
  card(v, right);
  heading(v, v.tr('diagramHead'), left.x + 14, left.y + 24);
  drawDiagram(v, { x: left.x + 8, y: left.y + 34, w: left.w - 18, h: left.h - 42 }, s);
  const x = right.x + 12;
  const w = right.w - 24;
  let y = right.y + 12;
  y += paragraph(v, nowText, x, y, w, { size: 14, weight: 700, maxLines: 4 }) + 10;
  heading(v, v.tr('pathHead'), x, y + 11);
  y += 18;
  drawBars(v, { x, y, w, h: 110 }, s);
  y += 116;
  y += paragraph(v, why, x, y, w, { size: 13, maxLines: 4 }) + 6;
  y += paragraph(v, v.tr('assume'), x, y, w, { size: 12, color: v.th.muted, maxLines: 4 }) + 10;
  const free = right.y + right.h - 10 - y;
  const tw = (w - 10) / 2;
  const h = Math.min(free, tw * 0.8 + Math.max(captionHeight(v, v.tr('capDomino'), tw), captionHeight(v, v.tr('capWatch'), tw)));
  if (h > 70) {
    drawTile(v, { x, y, w: tw, h }, 'domino', v.tr('capDomino'));
    drawTile(v, { x: x + tw + 10, y, w: tw, h }, 'uhr', v.tr('capWatch'));
  }
}
