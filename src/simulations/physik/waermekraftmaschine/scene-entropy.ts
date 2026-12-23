/** Ansicht „Zweiter Hauptsatz“: Energieströme zwischen zwei Reservoiren und die Entropiebilanz. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, bannerHeight, box, chips, coldColor, degrees, heading, heatColor, line, paragraph, text, unit, warnColor, workColor, type Message, type Tv, type View, lineHeight, wrap } from './common';
import { entropyBalance, PROCESSES, type Balance, type Process, roundTo } from './model';
import { band, particles, straight, type Curve } from './parts';
import { photos, type Photo } from './tiles';

export interface EntropyInput {
  process: Process;
  hot: number;
  cold: number;
  q: number;
  reversed: boolean;
  hidden: boolean;
}

/** Bilanz mit angezeigten Werten, die aufgehen: |Q_h| = |W| + |Q_k| (ganze J) und ΔS als Summe der gerundeten Teile. */
export function balanceFrom(i: EntropyInput): Balance {
  const b = entropyBalance(i.process, i.q, i.hot, i.cold, i.reversed);
  const qHot = roundTo(b.qHot, 0);
  const work = roundTo(b.work, 0);
  const dsHot = roundTo(b.dsHot, 2);
  const dsCold = roundTo(b.dsCold, 2);
  return { ...b, qHot, work, qCold: roundTo(qHot - work, 0), dsHot, dsCold, ds: roundTo(dsHot + dsCold, 2) };
}

const PHOTOS: Record<Process, Photo[]> = {
  leitung: [{ key: 'kochtopf', caption: 'ph_kochtopf' }, { key: 'thermoskanne', caption: 'ph_thermos' }, { key: 'thermometer', caption: 'ph_thermometer' }],
  carnot: [{ key: 'turbine', caption: 'ph_turbine' }, { key: 'gaskolben', caption: 'ph_kolben' }, { key: 'aussengeraet', caption: 'ph_aussen' }],
  real: [{ key: 'auto', caption: 'ph_auto' }, { key: 'kuehlturm', caption: 'ph_kuehlturm' }, { key: 'motorblock', caption: 'ph_motorblock' }],
  perfekt: [{ key: 'dampfmaschine', caption: 'ph_dampf' }, { key: 'flamme', caption: 'ph_flamme' }, { key: 'elektromotor', caption: 'ph_motor' }],
};

export function entropyMessage(t: Tv, i: EntropyInput): Message {
  if (i.hot <= i.cold) return { tone: 'no', text: t.tr('eNoGradient') };
  if (i.hidden) return { tone: 'info', text: t.tr('eHidden') };
  const b = balanceFrom(i);
  const ds = unit(t, b.ds, 'J/K', 2);
  const key = `e_${i.process}_${i.reversed ? 'r' : 'f'}`;
  return { tone: b.verdict === 'no' ? 'no' : b.verdict === 'rev' ? 'ok' : 'info', text: `${t.tr(`v_${b.verdict}`, { ds })} ${t.tr(key)}` };
}

function diagram(v: View, r: Rect, i: EntropyInput, b: Balance): void {
  const bmax = Math.min(68, r.w * 0.18);
  const cx = r.x + r.w * 0.4;
  const hot: Rect = { x: cx - 100, y: r.y, w: 200, h: 42 };
  const cold: Rect = { x: cx - 100, y: r.y + r.h - 42, w: 200, h: 42 };
  box(v, hot, { fill: withAlpha(heatColor(v), 0.16), stroke: heatColor(v), width: 1.5 });
  box(v, cold, { fill: withAlpha(coldColor(v), 0.16), stroke: coldColor(v), width: 1.5 });
  line(v, `${v.tr('hotRes')}: ${degrees(v, i.hot)}`, cx, hot.y + 26, 190, { size: 12.5, weight: 700, align: 'center' });
  line(v, `${v.tr('coldRes')}: ${degrees(v, i.cold)}`, cx, cold.y + 26, 190, { size: 12.5, weight: 700, align: 'center' });
  const forbidden = b.verdict === 'no';
  const alpha = forbidden ? 0.55 : 1;
  const g = v.g;
  const up = hot.y + hot.h;
  const lowY = cold.y;
  const mid = (up + lowY) / 2;
  const scale = bmax / i.q;
  const flowing = { ...v, flow: forbidden ? 0 : v.flow };
  g.save();
  g.globalAlpha = alpha;
  if (i.process === 'leitung') {
    const c: Curve = i.reversed ? straight({ x: cx, y: lowY }, { x: cx, y: up + 14 }) : straight({ x: cx, y: up }, { x: cx, y: lowY - 14 });
    band(v, c, bmax, heatColor(v));
    particles(flowing, c, bmax, heatColor(v));
  } else {
    const mh = Math.max(48, Math.abs(b.work) * scale + 12);
    const machine: Rect = { x: cx - (bmax + 30) / 2, y: mid - mh / 2, w: bmax + 30, h: mh };
    const qhw = Math.max(1, Math.abs(b.qHot) * scale);
    const qcw = Math.abs(b.qCold) * scale;
    const top: Curve = i.reversed ? straight({ x: cx, y: machine.y }, { x: cx, y: up + 14 }) : straight({ x: cx, y: up }, { x: cx, y: machine.y - 14 });
    band(v, top, qhw, heatColor(v));
    particles(flowing, top, qhw, heatColor(v));
    if (qcw > 1.5) {
      const bx = cx - bmax / 2 + qcw / 2;
      const low: Curve = i.reversed ? straight({ x: bx, y: lowY }, { x: bx, y: machine.y + machine.h + 14 }) : straight({ x: bx, y: machine.y + machine.h }, { x: bx, y: lowY - 14 });
      band(v, low, qcw, coldColor(v));
      particles(flowing, low, qcw, coldColor(v), 0.3);
    }
    const ww = Math.max(1, Math.abs(b.work) * scale);
    const right = r.x + r.w - 20;
    const wx = machine.x + machine.w;
    const w: Curve = i.reversed ? straight({ x: right, y: mid }, { x: wx + 14, y: mid }) : straight({ x: wx, y: mid }, { x: right, y: mid });
    band(v, w, ww, workColor(v));
    particles(flowing, w, ww, workColor(v), 0.5);
    box(v, machine, { fill: v.th.bg, stroke: v.th.axis, width: 2 });
    line(v, v.tr('machine'), cx, mid + 5, machine.w - 6, { size: 12.5, weight: 700, align: 'center' });
    const tx = (wx + right) / 2;
    text(v, 'W', tx, mid - ww / 2 - 24, { size: 14, weight: 700, align: 'center', color: workColor(v) });
    line(v, i.hidden ? '?' : unit(v, Math.abs(b.work), 'J', 0), tx, mid - ww / 2 - 8, right - wx - 4, { size: 13, align: 'center' });
  }
  g.restore();
  const lx = cx - bmax / 2 - 8;
  const topMid = i.process === 'leitung' ? mid : (up + mid - 24) / 2;
  text(v, i.process === 'leitung' ? 'Q' : 'Q_h', lx, topMid - 4, { size: 14, weight: 700, align: 'right', color: heatColor(v) });
  line(v, unit(v, Math.abs(b.qHot), 'J', 0), lx, topMid + 14, lx - r.x, { size: 13, align: 'right' });
  if (i.process !== 'leitung') {
    const lm = (lowY + mid + 24) / 2;
    text(v, 'Q_k', lx, lm - 4, { size: 14, weight: 700, align: 'right', color: coldColor(v) });
    line(v, i.hidden ? '?' : unit(v, Math.abs(b.qCold), 'J', 0), lx, lm + 14, lx - r.x, { size: 13, align: 'right' });
  }
  if (forbidden) {
    const sx = r.x + r.w - 8;
    text(v, `✗ ${v.tr('forbidden')}`, sx, r.y + r.h - (v.compact ? 50 : 16), { size: 14, weight: 700, align: 'right', color: heatColor(v) });
  }
}

/** Balken der Entropieänderungen um eine Nulllinie; gibt die Höhe zurück. */
function entropyBars(v: View, x: number, y: number, w: number, i: EntropyInput, b: Balance): number {
  const rows = [
    { label: v.tr('dsHot'), value: b.dsHot, color: heatColor(v) },
    { label: v.tr('dsCold'), value: b.dsCold, color: coldColor(v) },
    { label: v.tr('dsSum'), value: b.ds, color: b.ds < 0 ? heatColor(v) : b.ds > 0 ? warnColor(v) : workColor(v) },
  ];
  const max = Math.max(1e-6, ...rows.map((q) => Math.abs(q.value)));
  const lw = Math.min(104, w * 0.32);
  const vw = 76;
  const bx = x + lw;
  const bw = w - lw - vw;
  const zero = bx + bw / 2;
  const h = 14 + rows.length * 26;
  text(v, v.tr('dsTitle'), x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  rows.forEach((row, k) => {
    const by = y + 20 + k * 26;
    line(v, row.label, x, by + 12, lw - 4, { size: 12.5, weight: k === 2 ? 700 : 500 });
    if (!i.hidden && row.value !== 0) {
      const len = (Math.abs(row.value) / max) * (bw / 2 - 2);
      box(v, { x: row.value < 0 ? zero - len : zero, y: by + 2, w: Math.max(2, len), h: 13 }, { fill: row.color, stroke: row.color, radius: 2 });
    }
    text(v, i.hidden ? '?' : `${row.value > 0 ? '+' : ''}${v.fmt.num(row.value, 2)}\u00a0J/K`, x + w, by + 13, { size: 12.5, weight: k === 2 ? 700 : 500, align: 'right' });
  });
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(zero, y + 18);
  g.lineTo(zero, y + h + 4);
  g.stroke();
  g.restore();
  return h + 6;
}

export function drawEntropy(v: View, r: Rect, i: EntropyInput): void {
  const b = balanceFrom(i);
  const x = r.x + 8;
  const W = r.w - 16;
  let y = r.y + heading(v, v.tr('eTitle'), r.w);
  const bottom = r.y + r.h - 6;
  const msg = entropyMessage(v, i);
  const buttons = PROCESSES.map((p) => ({ id: `pr-${p}`, label: v.tr(`p_${p}`), active: i.process === p }));
  const extra = (px: number, py: number, pw: number): number => {
    let h = 0;
    if (!i.hidden && b.lost > 0) h += paragraph(v, v.tr('eLost', { w: unit(v, b.lost, 'J', 0) }), px, py, pw, { size: 12.5 }) + 4;
    h += paragraph(v, v.tr('eFormula'), px, py + h, pw, { size: 12, color: v.th.muted });
    return h;
  };
  if (!v.compact) {
    const bh = bannerHeight(v, msg, W);
    const h = bottom - y - bh - 8;
    const lw = Math.round(W * 0.55);
    const chipH = chips(v, x, y, lw, buttons, 4);
    diagram(v, { x, y: y + chipH + 10, w: lw, h: h - chipH - 14 }, i, b);
    const rx = x + lw + 14;
    const rw = W - lw - 14;
    let ry = y;
    ry += entropyBars(v, rx, ry, rw, i, b) + 6;
    ry += extra(rx, ry, rw) + 10;
    photos(v, rx, ry, rw, y + h, PHOTOS[i.process]);
    banner(v, x, bottom - bh, W, msg);
  } else {
    // eine Knopfreihe mit Kurznamen und knappe Texte lassen unten Platz für die Fotos
    y += chips(v, x, y, W, buttons.map((q) => ({ ...q, label: v.tr(`s_${q.id.slice(3)}`), aria: q.label })), 4, 32) + 8;
    const texts = [v.tr('eFormulaShort'), ...(!i.hidden && b.lost > 0 ? [v.tr('eLostShort', { w: unit(v, b.lost, 'J', 0) })] : [])];
    const th = texts.reduce((sum, t) => sum + wrap(v, t, W, 12.5).length * lineHeight(12.5), 0);
    const dh = Math.max(156, Math.min(230, bottom - y - 10 - 92 - th - 4 - bannerHeight(v, msg, W) - 8 - 86));
    diagram(v, { x, y, w: W, h: dh }, i, b);
    y += dh + 10;
    y += entropyBars(v, x, y, W, i, b) + 2;
    for (const t of texts) y += paragraph(v, t, x, y, W, { size: 12.5, color: v.th.muted });
    y += 4;
    y += banner(v, x, y, W, msg) + 8;
    photos(v, x, y, W, bottom, PHOTOS[i.process]);
  }
}
