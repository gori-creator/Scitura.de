/** Ansicht „Stirling-Prozess“: heißer und kalter Kolben, Regenerator dazwischen, p-V-Diagramm. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, bannerHeight, chips, coldColor, heading, heatColor, legend, mainColor, paragraph, table, text, unit, warnColor, workColor, type Message, type Tv, type View } from './common';
import { carnotCurve, carnotCycle, stirling, stirlingCurve, stirlingState, toKelvin, type Stirling, type StirlingState, roundTo } from './model';
import { area, arrow, axes, dot, mark, polyline } from './parts';
import { photos, type Photo } from './tiles';

export interface StirlingInput {
  hot: number;
  cold: number;
  ratio: number;
  /** Regeneratorgüte 0…1 */
  regen: number;
  s: number;
  carnot: boolean;
  hidden: boolean;
}

export const stirlingFrom = (i: StirlingInput): { c: Stirling; st: StirlingState } => {
  const c = stirling(toKelvin(i.hot), toKelvin(i.cold), i.ratio, i.regen);
  return { c, st: stirlingState(c, i.s) };
};

const PHOTOS: Photo[] = [{ key: 'stirlingmotor', caption: 'ph_stirling' }, { key: 'flamme', caption: 'ph_flamme' }, { key: 'gaskolben', caption: 'ph_kolben' }, { key: 'thermometer', caption: 'ph_thermometer' }];

/** Angezeigte Werte (eine Nachkommastelle), aus denen sich Summen und Differenzen nachrechnen lassen. */
export function stirlingShown(c: Stirling): { iso: number; cold: number; change: number; work: number; qIn: number } {
  const iso = roundTo(c.qIso, 1);
  const cold = roundTo(c.qIsoCold, 1);
  const extra = roundTo(c.qExtra, 1);
  return { iso, cold, change: roundTo(c.qChange, 1), work: roundTo(iso - cold, 1), qIn: roundTo(iso + extra, 1) };
}

export function stirlingMessage(t: Tv, i: StirlingInput): Message {
  if (i.hot <= i.cold) return { tone: 'no', text: t.tr('sNoGradient') };
  const { c, st } = stirlingFrom(i);
  const key = ['sMsg0', 'sMsg1', 'sMsg2', 'sMsg3'][st.phase]!;
  return {
    tone: st.phase === 0 || st.phase === 2 ? 'ok' : 'info',
    text: t.tr(key, { th: unit(t, c.th, 'K', 0), tc: unit(t, c.tc, 'K', 0), r: `${t.fmt.num(c.regen * 100, 0)}\u00a0%` }),
  };
}

/** Zwei Zylinder und der Regenerator. */
function machine(v: View, r: Rect, c: Stirling, st: StirlingState): void {
  const g = v.g;
  const th = v.th;
  const cw = Math.min(74, r.w * 0.3);
  const top = r.y + 22;
  const travel = Math.max(50, r.h - 120);
  const bottom = top + travel + 16;
  const gap = Math.min(r.w - 2 * cw - 20, 90);
  const narrow = r.w < 180;
  // schmal: weniger Rand für die Wärmepfeile und kurze Beschriftungen
  const side = narrow ? 8 : 12;
  const hx = r.x + r.w / 2 - gap / 2 - cw;
  const cx = r.x + r.w / 2 + gap / 2;
  const gasHeight = (vol: number) => (vol / c.v2) * travel;

  const cylinder = (x: number, vol: number, temp: 'hot' | 'cold') => {
    const color = temp === 'hot' ? heatColor(v) : coldColor(v);
    const hgas = gasHeight(vol);
    const py = bottom - hgas - 14;
    g.save();
    g.fillStyle = withAlpha(color, 0.3);
    g.fillRect(x, bottom - hgas, cw, hgas);
    g.strokeStyle = th.axis;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x - 2, top);
    g.lineTo(x - 2, bottom + 2);
    g.lineTo(x + cw + 2, bottom + 2);
    g.lineTo(x + cw + 2, top);
    g.stroke();
    g.fillStyle = withAlpha(th.muted, 0.85);
    roundRect(g, x, py, cw, 14, 3);
    g.fill();
    g.fillRect(x + cw / 2 - 3, top - 4, 6, py - top + 4);
    g.fillStyle = withAlpha(th.text, 0.6);
    const n = Math.round(4 + 22 * (vol / c.v2));
    for (let k = 0; k < n; k++) {
      const a = (k * 0.754878 + 0.1) % 1;
      const b = (k * 0.56984 + 0.3) % 1;
      if (hgas < 8) break;
      g.beginPath();
      g.arc(x + 6 + a * (cw - 12) + Math.sin(v.flow * 3 + k) * 2, bottom - 4 - b * (hgas - 8), 1.9, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  };
  cylinder(hx, st.vHot, 'hot');
  cylinder(cx, st.vCold, 'cold');

  // Verbindung mit Regenerator
  const reg: Rect = { x: hx + cw + 8, y: bottom - 30, w: cx - hx - cw - 16, h: 26 };
  g.save();
  g.strokeStyle = th.axis;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(hx + cw + 2, bottom - 17);
  g.lineTo(reg.x, bottom - 17);
  g.moveTo(reg.x + reg.w, bottom - 17);
  g.lineTo(cx - 2, bottom - 17);
  g.stroke();
  const charge = st.phase === 1 ? st.f : st.phase === 3 ? 1 - st.f : st.phase === 2 ? 1 : 0;
  g.fillStyle = withAlpha(warnColor(v), 0.12 + 0.55 * charge * c.regen);
  g.fillRect(reg.x, reg.y, reg.w, reg.h);
  g.strokeRect(reg.x, reg.y, reg.w, reg.h);
  g.lineWidth = 1;
  g.beginPath();
  for (let k = 1; k < 7; k++) {
    g.moveTo(reg.x + (k * reg.w) / 7, reg.y);
    g.lineTo(reg.x + (k * reg.w) / 7, reg.y + reg.h);
  }
  g.stroke();
  g.restore();

  // Flamme unter dem heißen, Kühlrippen unter dem kalten Zylinder
  const fy = bottom + 8;
  g.save();
  g.fillStyle = withAlpha(warnColor(v), 0.9);
  for (let k = 0; k < 3; k++) {
    const fx = hx + cw * (0.25 + k * 0.25);
    const fh = 14 + Math.sin(v.flow * 9 + k * 2) * 2;
    g.beginPath();
    g.moveTo(fx - 7, fy + 16);
    g.quadraticCurveTo(fx - 7, fy + 8, fx, fy + 16 - fh);
    g.quadraticCurveTo(fx + 7, fy + 8, fx + 7, fy + 16);
    g.fill();
  }
  g.strokeStyle = coldColor(v);
  g.lineWidth = 4;
  for (let k = 0; k < 6; k++) {
    g.beginPath();
    g.moveTo(cx + 6 + (k * (cw - 12)) / 5, fy);
    g.lineTo(cx + 6 + (k * (cw - 12)) / 5, fy + 16);
    g.stroke();
  }
  g.restore();
  text(v, v.tr(narrow ? 'sHotShort' : 'sHot'), hx + cw / 2, r.y + 12, { size: 12, weight: 700, align: 'center', color: heatColor(v) });
  text(v, v.tr(narrow ? 'sColdShort' : 'sCold'), cx + cw / 2, r.y + 12, { size: 12, weight: 700, align: 'center', color: coldColor(v) });
  text(v, v.tr('sReg'), r.x + r.w / 2, fy + 34, { size: 12, align: 'center', color: th.muted });
  if (st.phase === 0) arrow(v, { x: hx - side, y: bottom + 14 }, { x: hx - side, y: bottom - 30 }, heatColor(v), 4, 11);
  if (st.phase === 2) arrow(v, { x: cx + cw + side, y: bottom - 30 }, { x: cx + cw + side, y: bottom + 14 }, coldColor(v), 4, 11);
  if (st.phase === 0) text(v, 'Q', hx - side, bottom - 36, { size: 13, weight: 700, align: 'center', color: heatColor(v) });
  if (st.phase === 2) text(v, 'Q', cx + cw + side, bottom - 36, { size: 13, weight: 700, align: 'center', color: coldColor(v) });
}

function diagram(v: View, r: Rect, i: StirlingInput, c: Stirling, st: StirlingState): void {
  const cc = carnotCycle(c.th, c.tc, c.ratio);
  const carnot = i.carnot ? carnotCurve(cc, c.th, c.tc) : null;
  const vmax = carnot ? Math.max(...carnot.map((p) => p.V)) : c.v2;
  const pmax = Math.max(stirlingState(c, 0).p, ...(carnot ? carnot.map((p) => p.p) : [0]));
  const a = axes(v, r, { x: [0, vmax * 1.18], y: [0, pmax * 1.12], xLabel: v.tr('axV'), yLabel: v.tr('axP'), digitsX: vmax > 0.6 ? 1 : 2, digitsY: 1, xTicks: 4, yTicks: 4 });
  const loop = stirlingCurve(c).map((p) => ({ x: p.V, y: p.p }));
  area(v, a, loop, workColor(v));
  if (carnot) polyline(v, a, carnot.map((p) => ({ x: p.V, y: p.p })), warnColor(v), 2, [6, 4], true);
  polyline(v, a, loop, mainColor(v), 2.5, [], true);
  const corners = [0, 1, 2, 3].map((k) => stirlingState(c, k));
  const offsets = [[-13, -8], [14, -8], [14, 10], [-13, 10]] as const;
  // Liegen heiße und kalte Ecke dicht beieinander, rücken die Nummern auseinander
  const near = Math.abs(a.Y(corners[0]!.p) - a.Y(corners[3]!.p)) < 24;
  // am Handy im Vergleich ist die Stirling-Schleife zu klein für Eckennummern
  if (!(v.compact && carnot)) corners.forEach((p, k) => mark(v, a.X(p.V), a.Y(p.p), String(k + 1), offsets[k]![0], offsets[k]![1] + (near ? (k < 2 ? -8 : 8) : 0)));
  dot(v, a.X(st.V), a.Y(st.p), heatColor(v), 6);
  let lx = a.plot.x + a.plot.w - 8;
  if (carnot) {
    // schmal: rechts der kleinen Schleife, mit dem kurzen Namen
    lx = v.compact ? a.plot.x + a.plot.w - 78 : lx - 150;
    legend(v, lx, a.plot.y + 12, mainColor(v), v.tr('sLegStirling'));
    legend(v, lx, a.plot.y + 30, warnColor(v), v.tr(v.compact ? 'sLegCarnotShort' : 'sLegCarnot'), [6, 4]);
  }
}

function phaseTable(v: View, x: number, y: number, w: number, i: StirlingInput, c: Stirling, st: StirlingState): number {
  const q = (s: string) => (i.hidden ? '?' : s);
  const j = (x0: number) => v.fmt.num(x0, 1);
  const s = stirlingShown(c);
  const rows = [
      [`1→2 ${v.tr('isoHot')}`, q(`+${j(s.iso)}`), q(`+${j(s.iso)}`)],
      [`2→3 ${v.tr('isoVol')}`, q(`−${j(s.change)}`), '0'],
      [`3→4 ${v.tr('isoCold')}`, q(`−${j(s.cold)}`), q(`−${j(s.cold)}`)],
      [`4→1 ${v.tr('isoVol')}`, q(`+${j(s.change)}`), '0'],
  ];
  return table(v, x, y, w, [v.tr('sStep'), 'Q in J', 'W in J'], v.compact ? [rows[st.phase]!] : rows, { widths: [2.1, 1, 1], mark: v.compact ? 0 : st.phase });
}

function summary(v: View, x: number, y: number, w: number, i: StirlingInput, c: Stirling): number {
  const q = (s: string) => (i.hidden ? '?' : s);
  const pc = (e: number) => `${v.fmt.num(e * 100, 1)}\u00a0%`;
  const cc = carnotCycle(c.th, c.tc, c.ratio);
  return table(
    v,
    x,
    y,
    w,
    [v.tr('sKind'), 'W in J', 'Q_zu in J', 'η'],
    [
      ['Stirling', q(v.fmt.num(stirlingShown(c).work, 1)), q(v.fmt.num(stirlingShown(c).qIn, 1)), q(pc(c.eta))],
      ['Carnot', q(v.fmt.num(stirlingShown(c).work, 1)), q(v.fmt.num(stirlingShown(c).iso, 1)), q(pc(cc.eta))],
    ],
    { widths: [1.3, 1, 1.2, 1] },
  );
}

export function drawStirling(v: View, r: Rect, i: StirlingInput): void {
  const { c, st } = stirlingFrom(i);
  const x = r.x + 8;
  const W = r.w - 16;
  let y = r.y + heading(v, v.tr('sTitle', { n: st.phase + 1, name: v.tr(['isoHot', 'isoVol', 'isoCold', 'isoVol'][st.phase]!) }), r.w);
  const bottom = r.y + r.h - 6;
  const msg = stirlingMessage(v, i);
  const buttons = [0, 1, 2, 3].map((n) => ({ id: `phase-${n}`, label: `${n + 1}→${((n + 1) % 4) + 1}`, aria: v.tr(['isoHot', 'isoVol', 'isoCold', 'isoVol'][n]!), active: st.phase === n }));
  if (!v.compact) {
    const lw = Math.round(W * 0.38);
    const bh = bannerHeight(v, msg, W);
    const h = bottom - y - bh - 8;
    const chipH = chips(v, x, y, lw, buttons, 4);
    const mh = Math.min(370, h - chipH - 72);
    machine(v, { x, y: y + chipH + 8, w: lw, h: mh }, c, st);
    const py = y + chipH + 8 + mh + 24;
    paragraph(v, v.tr('sAssume'), x, py, lw, { size: 12, color: v.th.muted });
    const rx = x + lw + 14;
    const rw = W - lw - 14;
    const dh = Math.min(220, h * 0.46);
    diagram(v, { x: rx, y, w: rw, h: dh }, i, c, st);
    let ty = y + dh + 6;
    ty += phaseTable(v, rx, ty, rw, i, c, st) + 6;
    ty += summary(v, rx, ty, rw, i, c) + 8;
    photos(v, rx, ty, rw, y + h, PHOTOS);
    banner(v, x, bottom - bh, W, msg);
  } else {
    y += chips(v, x, y, W, buttons, 4, 32) + 8;
    // Maschine und Diagramm nebeneinander, damit darunter Platz für die Fotos bleibt
    const mw = 136;
    machine(v, { x, y, w: mw, h: 176 }, c, st);
    diagram(v, { x: x + mw, y, w: W - mw, h: 180 }, i, c, st);
    y += 186;
    y += phaseTable(v, x, y, W, i, c, st) + 6;
    y += summary(v, x, y, W, i, c) + 6;
    y += banner(v, x, y, W, msg) + 8;
    photos(v, x, y, W, bottom, PHOTOS);
  }
}
