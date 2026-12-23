/** Ansicht „Energiefluss“: heißes Reservoir → Maschine → Arbeit und Abwärme, maßstäblich. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, bannerHeight, box, coldColor, degrees, facts, heading, heatColor, line, paragraph, text, unit, warnColor, workColor, type Message, type Tv, type View } from './common';
import { carnotEfficiency, cogeneration, riverWarming, roundTo, toKelvin, wrongCelsiusEfficiency, engineFlow, type EngineKind } from './model';
import { band, particles, straight, type Curve } from './parts';
import { photos, type Photo } from './tiles';

export interface FlowState {
  kind: EngineKind;
  hot: number;
  cold: number;
  /** wirklicher Wirkungsgrad 0…1 */
  eta: number;
  qh: number;
  unit: string;
  /** genutzter Anteil der Abwärme (nur Fernwärme) */
  use: number;
  /** Durchfluss des Flusses in m³/s */
  river: number;
  hidden: boolean;
}

export const flowValues = (s: FlowState) => {
  const f = engineFlow(s.qh, s.eta, s.hot, s.cold);
  const co = s.kind === 'fernwaerme' ? cogeneration(s.qh, s.eta, s.use) : null;
  const warming = s.kind === 'fluss' ? riverWarming(f.qc, s.river) : null;
  // Angezeigte Werte: erst runden, dann den Rest als Differenz bilden, damit Q_h = W + Q_k aufgeht
  const qh = roundTo(f.qh, 0);
  const work = roundTo(f.work, 0);
  const qc = qh - work;
  const heat = co ? roundTo(co.heat, 0) : 0;
  return { ...f, qh, work, qc, co: co && { ...co, power: work, heat, lost: qc - heat }, warming };
};

const PHOTOS: Record<EngineKind, Photo[]> = {
  kraftwerk: [{ key: 'kohlekraftwerk', caption: 'ph_kohle' }, { key: 'turbine', caption: 'ph_turbine' }, { key: 'kuehlturm', caption: 'ph_kuehlturm' }],
  auto: [{ key: 'auto', caption: 'ph_auto' }, { key: 'motorblock', caption: 'ph_motorblock' }, { key: 'flamme', caption: 'ph_flamme' }],
  dampf: [{ key: 'dampfmaschine', caption: 'ph_dampf' }, { key: 'kochtopf', caption: 'ph_kochtopf' }, { key: 'turbine', caption: 'ph_turbine' }],
  fluss: [{ key: 'flusswerk', caption: 'ph_flusswerk' }, { key: 'stausee', caption: 'ph_wasser' }, { key: 'kuehlturm', caption: 'ph_kuehlturm' }],
  fernwaerme: [{ key: 'fernwaerme', caption: 'ph_fernwaerme' }, { key: 'gaskraftwerk', caption: 'ph_gas' }, { key: 'haus', caption: 'ph_haus' }],
  eigen: [{ key: 'gaskolben', caption: 'ph_kolben' }, { key: 'thermometer', caption: 'ph_thermometer' }, { key: 'elektromotor', caption: 'ph_motor' }],
};

export function flowMessage(t: Tv, s: FlowState): Message {
  const f = flowValues(s);
  const u = (x: number) => unit(t, x, s.unit, 0);
  const lim = `${t.fmt.num(f.limit * 100, 1)}\u00a0%`;
  const eta = `${t.fmt.num(s.eta * 100, 0)}\u00a0%`;
  if (s.hidden) return { tone: 'info', text: t.tr('fHidden') };
  if (s.hot <= s.cold) return { tone: 'no', text: t.tr('fNoGradient') };
  if (!f.possible) return { tone: 'no', text: t.tr('fImpossible', { e: eta, l: lim }) };
  if (f.co) return { tone: 'ok', text: t.tr('fCogen', { p: u(f.co.power), h: u(f.co.heat), g: `${t.fmt.num(f.co.total * 100, 0)}\u00a0%` }) };
  if (f.warming !== null) return { tone: 'info', text: t.tr('fRiver', { q: u(f.qc), v: unit(t, s.river, 'm³/s', 0), d: unit(t, f.warming, 'K', 1) }) };
  return { tone: 'info', text: t.tr('fNormal', { q: u(f.qh), w: u(f.work), c: u(f.qc), l: lim }) };
}

/** Das Sankey-Diagramm in einem Rechteck. */
function sankey(v: View, r: Rect, s: FlowState): void {
  const f = flowValues(s);
  const hidden = s.hidden;
  const bmax = Math.min(84, r.w * 0.21);
  const cx = r.x + r.w * 0.42;
  const mw = bmax + 34;
  const hotBox: Rect = { x: cx - mw / 2 - 26, y: r.y, w: mw + 52, h: 44 };
  const coldBox: Rect = { x: cx - mw / 2 - 26, y: r.y + r.h - 44, w: mw + 52, h: 44 };
  const workW = bmax * Math.min(1, s.eta);
  const mh = Math.max(52, workW + 14);
  const gapAll = r.h - 88 - mh;
  const machine: Rect = { x: cx - mw / 2, y: hotBox.y + 44 + gapAll * 0.42, w: mw, h: mh };

  box(v, hotBox, { fill: withAlpha(heatColor(v), 0.16), stroke: heatColor(v), width: 1.5 });
  box(v, coldBox, { fill: withAlpha(coldColor(v), 0.16), stroke: coldColor(v), width: 1.5 });
  line(v, v.tr('hotRes'), hotBox.x + hotBox.w / 2, hotBox.y + 18, hotBox.w - 8, { size: 13, weight: 700, align: 'center' });
  line(v, degrees(v, s.hot), hotBox.x + hotBox.w / 2, hotBox.y + 35, hotBox.w - 8, { size: 12.5, align: 'center' });
  line(v, v.tr('coldRes'), coldBox.x + coldBox.w / 2, coldBox.y + 18, coldBox.w - 8, { size: 13, weight: 700, align: 'center' });
  line(v, degrees(v, s.cold), coldBox.x + coldBox.w / 2, coldBox.y + 35, coldBox.w - 8, { size: 12.5, align: 'center' });

  const left = cx - bmax / 2;
  const qhCurve: Curve = straight({ x: cx, y: hotBox.y + hotBox.h }, { x: cx, y: machine.y - 14 });
  band(v, qhCurve, bmax, heatColor(v));
  particles(v, qhCurve, bmax, heatColor(v));

  const qcShare = hidden ? 0.5 : Math.max(0, 1 - s.eta);
  const qcW = bmax * qcShare;
  const from = { x: left + qcW / 2, y: machine.y + machine.h };
  if (f.co && !hidden) {
    const lostW = (bmax * f.co.lost) / s.qh;
    const heatW = (bmax * f.co.heat) / s.qh;
    const lost: Curve = straight({ x: left + lostW / 2, y: from.y }, { x: left + lostW / 2, y: coldBox.y - 14 });
    const houseY = coldBox.y - 30;
    const heatStart = { x: left + lostW + heatW / 2, y: from.y };
    const houseX = r.x + r.w - 96;
    const heat: Curve = [heatStart, { x: heatStart.x, y: houseY }, { x: heatStart.x + 30, y: houseY }, { x: houseX - 20, y: houseY }];
    if (lostW > 1) {
      band(v, lost, lostW, coldColor(v));
      particles(v, lost, lostW, coldColor(v), 0.3);
    }
    if (heatW > 1) {
      band(v, heat, heatW, warnColor(v));
      particles(v, heat, heatW, warnColor(v), 0.6);
    }
    const house: Rect = { x: houseX, y: houseY - 28, w: 94, h: 56 };
    box(v, house, { fill: withAlpha(warnColor(v), 0.18), stroke: warnColor(v), width: 1.5 });
    line(v, v.tr('district'), house.x + 47, house.y + 22, 86, { size: 12.5, weight: 700, align: 'center' });
    line(v, unit(v, f.co.heat, s.unit, 0), house.x + 47, house.y + 42, 86, { size: 13, align: 'center' });
  } else {
    const qc: Curve = straight(from, { x: from.x, y: coldBox.y - 14 });
    if (qcW > 1) {
      band(v, qc, qcW, coldColor(v));
      particles(v, qc, qcW, coldColor(v), 0.3);
    }
  }

  const wx = machine.x + machine.w;
  const wy = machine.y + machine.h / 2;
  const workCurve: Curve = straight({ x: wx, y: wy }, { x: r.x + r.w - 22, y: wy });
  const shown = hidden ? bmax * 0.5 : workW;
  band(v, workCurve, shown, workColor(v));
  particles(v, workCurve, shown, workColor(v), 0.5);

  box(v, machine, { fill: v.th.bg, stroke: v.th.axis, width: 2 });
  line(v, v.tr('machine'), machine.x + machine.w / 2, machine.y + machine.h / 2 + 5, machine.w - 6, { size: 13, weight: 700, align: 'center' });

  const q = (x: number) => (hidden ? '?' : unit(v, x, s.unit, 0));
  // Beschriftungen links neben bzw. über den Bändern
  const lx = left - 8;
  const topMid = (hotBox.y + hotBox.h + machine.y) / 2;
  text(v, 'Q_h', lx, topMid - 4, { size: 14, weight: 700, align: 'right', color: heatColor(v) });
  line(v, unit(v, s.qh, s.unit, 0), lx, topMid + 14, lx - r.x, { size: 13, align: 'right' });
  const lowMid = (machine.y + machine.h + coldBox.y) / 2;
  text(v, 'Q_k', lx, lowMid - 4, { size: 14, weight: 700, align: 'right', color: coldColor(v) });
  line(v, q(f.co ? f.co.lost : f.qc), lx, lowMid + 14, lx - r.x, { size: 13, align: 'right' });
  const top = wy - shown / 2 - 8;
  const tx = (wx + r.x + r.w - 10) / 2;
  text(v, 'W', tx, top - 17, { size: 14, weight: 700, align: 'center', color: workColor(v) });
  line(v, q(f.work), tx, top, r.x + r.w - wx - 6, { size: 13, align: 'center' });
}

/** Balken „wirklicher Wirkungsgrad“ neben „Höchstgrenze“. */
function efficiencyBars(v: View, x: number, y: number, w: number, s: FlowState): number {
  const f = flowValues(s);
  const rows = [
    { label: v.tr('etaReal'), value: s.eta, color: f.possible ? workColor(v) : heatColor(v) },
    { label: v.tr('etaMax'), value: f.limit, color: warnColor(v) },
  ];
  rows.forEach((row, i) => {
    const by = y + i * 36;
    text(v, row.label, x, by + 12, { size: 12.5, color: v.th.muted });
    text(v, s.hidden ? '?' : `${v.fmt.num(row.value * 100, 1)}\u00a0%`, x + w, by + 12, { size: 13, weight: 700, align: 'right' });
    box(v, { x, y: by + 17, w, h: 11 }, { radius: 5 });
    if (!s.hidden && row.value > 0) box(v, { x, y: by + 17, w: Math.max(4, w * Math.min(1, row.value)), h: 11 }, { fill: row.color, stroke: row.color, radius: 5 });
  });
  return 68;
}

function carnotLines(v: View, x: number, y: number, w: number, s: FlowState): number {
  if (s.hidden) return 0;
  const th = toKelvin(s.hot);
  const tc = toKelvin(s.cold);
  const h1 = paragraph(v, v.tr('carnotCalc', { c: v.fmt.num(tc, 0), h: v.fmt.num(th, 0), e: `${v.fmt.num(carnotEfficiency(th, tc) * 100, 1)}\u00a0%` }), x, y, w, { size: 12.5 });
  const wrong = wrongCelsiusEfficiency(s.hot, s.cold);
  const h2 = paragraph(v, v.tr('carnotWrong', { c: v.fmt.num(s.cold, 0), h: v.fmt.num(s.hot, 0), e: `${v.fmt.num(wrong * 100, 1)}\u00a0%` }), x, y + h1 + 2, w, { size: 12.5, color: heatColor(v) });
  return h1 + h2 + 4;
}

export function drawFlow(v: View, r: Rect, s: FlowState): void {
  const x = r.x + 8;
  const W = r.w - 16;
  let y = r.y + heading(v, v.tr('fTitle', { k: v.tr(`ex_${s.kind}`) }), r.w);
  const bottom = r.y + r.h - 6;
  const msg = flowMessage(v, s);
  const f = flowValues(s);
  const q = (n: number) => (s.hidden ? '?' : unit(v, n, s.unit, 0));
  const list = [
    { label: v.tr('qhLabel'), value: unit(v, s.qh, s.unit, 0), color: heatColor(v) },
    { label: v.tr('wLabel'), value: q(f.work), color: workColor(v) },
    { label: v.tr('qcLabel'), value: q(f.qc), color: coldColor(v) },
    ...(f.co ? [{ label: v.tr('usedLabel'), value: q(f.co.heat), color: warnColor(v) }] : []),
    ...(f.warming !== null ? [{ label: v.tr('riverLabel'), value: s.hidden ? '?' : unit(v, f.warming, 'K', 2) }] : []),
  ];
  if (!v.compact) {
    const bh = bannerHeight(v, msg, W);
    const h = bottom - y - bh - 8;
    const lw = Math.round(W * 0.57);
    sankey(v, { x, y: y + 4, w: lw, h: h - 8 }, s);
    const rx = x + lw + 14;
    const rw = W - lw - 14;
    let ry = y + 2;
    ry += facts(v, rx, ry, rw, list) + 8;
    ry += efficiencyBars(v, rx, ry, rw, s) + 4;
    ry += carnotLines(v, rx, ry, rw, s) + 6;
    photos(v, rx, ry, rw, y + h, PHOTOS[s.kind]);
    banner(v, x, bottom - bh, W, msg);
  } else {
    // mit Zusatzzeile (Fluss, Fernwärme) flacher, damit die Fotoreihe bleibt
    const h = f.warming !== null || f.co ? 222 : Math.min(300, Math.max(250, (bottom - y) * 0.46));
    sankey(v, { x, y: y + 2, w: W, h }, s);
    y += h + 10;
    y += efficiencyBars(v, x, y, W, s) + 2;
    y += carnotLines(v, x, y, W, s) + 4;
    if (f.warming !== null || f.co) y += facts(v, x, y, W, list.slice(3)) + 4;
    y += banner(v, x, y, W, msg) + 8;
    photos(v, x, y, W, bottom, PHOTOS[s.kind]);
  }
}
