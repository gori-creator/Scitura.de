/** Ansicht „Banden auswerten“: Ableselinie am Gel und Markergerade. */
import { withAlpha, type Rect } from '../../../sim-core';
import { chip, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { panel } from './common';
import { drawGel, gelGeometry, type Lane } from './gel-draw';
import { markerLane } from './scene-gel';
import { gelLine, lengthAt, MARKER, onBand, PROBE_IDS, PROBES, round2, runDistance, type ProbeId } from './model';

export interface BandState {
  probe: ProbeId;
  /** Ableselinie in mm */
  h: number;
  /** wird beim Ziehen der Linie aufgerufen */
  setLine: (mm: number) => void;
}
export const LINE_MIN = 10;
export const LINE_MAX = 72;

function gelCard(v: PanelView, r: Rect, s: BandState): void {
  const a = panel(v, r, v.tr('bGel'), v.th.series[5]!);
  const cw = (a.w - 3 * 6) / 4;
  PROBE_IDS.forEach((id, i) => {
    const q: Rect = { x: a.x + i * (cw + 6), y: a.y, w: cw, h: 28 };
    const name = v.tr('bProbe', { x: id.toUpperCase() });
    chip(v, q, name, id === s.probe, v.th.series[0]!, 12.5);
    v.hit(`probe_${id}`, q, name);
  });
  const box: Rect = { x: a.x, y: a.y + 36, w: a.w, h: a.h - 40 };
  const lanes: Lane[] = [markerLane(v, (bp) => runDistance(bp)), { name: s.probe.toUpperCase(), bands: [{ mm: runDistance(PROBES[s.probe]), amount: 0.8 }] }];
  const geo = gelGeometry(box, 2, { left: 50, right: 40 });
  drawGel(v, box, lanes, { light: true, ruler: true, line: s.h }, geo);
  v.grab('h', geo.gel, (_x, y) => s.setLine(Math.round(Math.min(LINE_MAX, Math.max(LINE_MIN, geo.mmAt(y))) * 2) / 2));
}

function graphCard(v: PanelView, r: Rect, s: BandState, narrow: boolean): void {
  const g = v.g;
  const a = panel(v, r, v.tr('bGraph'), v.th.series[3]!, v.tr('bGraphShort'));
  const textH = narrow ? 62 : 96;
  const left = a.x + 34;
  const right = a.x + a.w - 12;
  const top = a.y + 18;
  const bottom = a.y + a.h - textH - 30;
  const lg0 = Math.log10(200);
  const lg1 = Math.log10(14000);
  const X = (bp: number) => left + ((Math.log10(bp) - lg0) / (lg1 - lg0)) * (right - left);
  const Y = (mm: number) => bottom - (mm / 80) * (bottom - top);
  for (const mm of [0, 20, 40, 60, 80]) {
    g.strokeStyle = v.th.grid;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(left, Y(mm));
    g.lineTo(right, Y(mm));
    g.stroke();
    label(v, String(mm), left - 6, Y(mm), { size: 11.5, align: 'right', color: v.th.muted });
  }
  for (const bp of [250, 500, 1000, 2000, 5000, 10000]) {
    g.strokeStyle = v.th.grid;
    g.beginPath();
    g.moveTo(X(bp), top);
    g.lineTo(X(bp), bottom);
    g.stroke();
    label(v, v.fmt.num(bp, 0), X(bp), bottom + 11, { size: narrow ? 10.5 : 11.5, align: 'center', color: v.th.muted });
  }
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(left, top - 4);
  g.lineTo(left, bottom);
  g.lineTo(right, bottom);
  g.stroke();
  label(v, v.tr('bAxisY'), a.x, a.y + 6, { size: 11.5, color: v.th.muted });
  label(v, v.tr('bAxisX'), right, bottom + 26, { size: 11.5, align: 'right', color: v.th.muted });
  const line = gelLine('10');
  g.strokeStyle = v.th.series[0]!;
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(X(220), Y(line.a - line.b * Math.log10(220)));
  g.lineTo(X(12000), Y(line.a - line.b * Math.log10(12000)));
  g.stroke();
  for (const bp of MARKER) {
    g.beginPath();
    g.arc(X(bp), Y(runDistance(bp)), 4.5, 0, Math.PI * 2);
    g.fillStyle = v.th.series[0]!;
    g.fill();
    g.strokeStyle = v.th.bg;
    g.lineWidth = 1.5;
    g.stroke();
  }
  // Ableselinie: waagrecht bis zur Geraden, dann senkrecht zur Achse
  const c = v.th.series[3]!;
  const L = lengthAt(s.h);
  g.save();
  g.strokeStyle = c;
  g.lineWidth = 2;
  g.setLineDash([6, 4]);
  g.beginPath();
  g.moveTo(left, Y(s.h));
  if (v.hide) g.lineTo(right, Y(s.h));
  else {
    const x = Math.min(right, Math.max(left, X(L)));
    g.lineTo(x, Y(s.h));
    g.lineTo(x, bottom);
  }
  g.stroke();
  g.restore();
  if (!v.hide && L >= 200 && L <= 14000) {
    g.beginPath();
    g.arc(X(L), Y(s.h), 6, 0, Math.PI * 2);
    g.fillStyle = c;
    g.fill();
  }
  let y = a.y + a.h - textH + 6;
  const hit = onBand(s.h, s.probe);
  const value = v.hide ? '?' : v.fmt.num(round2(hit ? PROBES[s.probe] : L), 0);
  const head = v.tr('bValue', { mm: v.fmt.num(s.h, 1), bp: value });
  g.fillStyle = withAlpha(c, v.th.dark ? 0.2 : 0.12);
  g.fillRect(a.x, y - 4, a.w, 26);
  label(v, head, a.x + a.w / 2, y + 9, { size: fit(v, head, 15, a.w - 10, 750), weight: 750, align: 'center' });
  y += 28;
  const note = v.hide ? v.tr('bHidden') : hit ? v.tr('bHit', { x: s.probe.toUpperCase() }) : v.tr('bDrag');
  paragraph(v, note, a.x, y, a.w, { size: 13, maxH: a.y + a.h - y, color: hit && !v.hide ? v.th.series[2]! : v.th.text });
}

export function drawBands(v: PanelView, r: Rect, s: BandState): void {
  const { pad, gap, narrow } = frame(r);
  const W = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  if (narrow) {
    const th = Math.round(H * 0.52);
    gelCard(v, { x: pad, y: pad, w: W, h: th }, s);
    graphCard(v, { x: pad, y: pad + th + gap, w: W, h: H - th - gap }, s, true);
  } else {
    const tw = Math.round(W * 0.45);
    gelCard(v, { x: pad, y: pad, w: tw, h: H }, s);
    graphCard(v, { x: pad + tw + gap, y: pad, w: W - tw - gap, h: H }, s, false);
  }
}
