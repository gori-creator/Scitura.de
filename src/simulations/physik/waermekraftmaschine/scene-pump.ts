/** Ansicht „Wärmepumpe und Kühlschrank“: Kältekreislauf mit vier Bauteilen, Energiebilanz und Leistungszahl. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, bannerHeight, box, coldColor, heading, heatColor, line, paragraph, table, text, unit, warnColor, workColor, type Message, type Tv, type View } from './common';
import { copCurve, fridge, heatPump, type Device, type PumpResult, roundTo } from './model';
import { arrow, axes, dot, polyline } from './parts';
import { photos, type Photo } from './tiles';

export interface PumpInput {
  device: Device;
  /** Wärmepumpe: Quelle und Vorlauf in °C, Gütegrad 0…1, Heizleistung in kW */
  source: number;
  flow: number;
  grade: number;
  heat: number;
  /** Kühlschrank: innen und Raum in °C, Gütegrad, Kälteleistung in W */
  inside: number;
  room: number;
  fgrade: number;
  cooling: number;
  open: boolean;
  hidden: boolean;
}

export interface PumpView extends PumpResult {
  /** Einheit der Leistungen */
  u: 'kW' | 'W';
  cold: number;
  warm: number;
  digits: number;
}

export function pumpFrom(i: PumpInput): PumpView {
  const wp = i.device === 'wp';
  const res = wp ? heatPump(i.source, i.flow, i.grade, i.heat) : fridge(i.inside, i.room, i.fgrade, i.cooling);
  const digits = wp ? 2 : 1;
  // Q_h = Q_k + W muss auch mit den angezeigten (gerundeten) Zahlen aufgehen
  const work = roundTo(res.work, digits);
  const qh = wp ? roundTo(res.qh, digits) : roundTo(roundTo(res.qc, digits) + work, digits);
  const qc = wp ? roundTo(qh - work, digits) : roundTo(res.qc, digits);
  const shown = res.valid ? { qh, work, qc } : {};
  if (wp) return { ...res, ...shown, u: 'kW', cold: i.source, warm: i.flow, digits };
  return { ...res, ...shown, u: 'W', cold: i.inside, warm: i.room, digits };
}

const PHOTOS: Record<Device, Photo[]> = {
  wp: [{ key: 'aussengeraet', caption: 'ph_aussen' }, { key: 'haus', caption: 'ph_haus' }, { key: 'fussboden', caption: 'ph_fussboden' }, { key: 'heizkoerper', caption: 'ph_heizkoerper' }, { key: 'klima', caption: 'ph_klima' }],
  ks: [{ key: 'kuehlschrank', caption: 'ph_kuehlschrank' }, { key: 'thermometer', caption: 'ph_thermometer' }, { key: 'rueckseite', caption: 'ph_rueckseite' }, { key: 'kompressor', caption: 'ph_kompressor' }],
};

export function pumpMessage(t: Tv, i: PumpInput): Message {
  const p = pumpFrom(i);
  if (!p.valid) return { tone: 'no', text: t.tr('pNoGradient') };
  if (i.hidden) return { tone: 'info', text: t.tr('pHidden') };
  const q = (x: number) => unit(t, x, p.u, p.digits);
  if (i.device === 'wp') return { tone: 'ok', text: t.tr('pMsgWp', { e: t.fmt.num(p.cop, 2), w: q(p.work), e1: q(p.qc), h: q(p.qh) }) };
  if (i.open) return { tone: 'no', text: t.tr('pMsgOpen', { c: q(p.qc), h: q(p.qh), w: q(p.work) }) };
  return { tone: 'info', text: t.tr('pMsgKs', { c: q(p.qc), h: q(p.qh), w: q(p.work) }) };
}

/** Kreislauf: Verdampfer links, Verdichter unten, Verflüssiger rechts, Drossel oben. */
function circuit(v: View, r: Rect, i: PumpInput, p: PumpView): void {
  const g = v.g;
  const bw = Math.min(100, r.w * 0.25);
  const side = Math.max(52, Math.min(72, r.w * 0.16));
  const evap: Rect = { x: r.x + side, y: r.y + r.h * 0.3, w: bw, h: 62 };
  const cond: Rect = { x: r.x + r.w - side - bw, y: evap.y, w: bw, h: 62 };
  const throttle: Rect = { x: r.x + r.w / 2 - 46, y: r.y + 4, w: 92, h: 34 };
  const comp: Rect = { x: r.x + r.w / 2 - 46, y: r.y + r.h - 66, w: 92, h: 36 };
  const ex = evap.x + evap.w / 2;
  const cx = cond.x + cond.w / 2;
  const ty = throttle.y + throttle.h / 2;
  const by = comp.y + comp.h / 2;

  // Rohre: je Abschnitt eine Farbe nach dem Zustand des Kältemittels
  const pipes: { pts: [number, number][]; color: string }[] = [
    { pts: [[ex, evap.y + evap.h], [ex, by], [comp.x, by]], color: coldColor(v) },
    { pts: [[comp.x + comp.w, by], [cx, by], [cx, cond.y + cond.h]], color: heatColor(v) },
    { pts: [[cx, cond.y], [cx, ty], [throttle.x + throttle.w, ty]], color: warnColor(v) },
    { pts: [[throttle.x, ty], [ex, ty], [ex, evap.y]], color: coldColor(v) },
  ];
  g.save();
  g.lineJoin = 'round';
  for (const pipe of pipes) {
    g.strokeStyle = withAlpha(pipe.color, 0.75);
    g.lineWidth = 6;
    g.beginPath();
    pipe.pts.forEach(([a, b], k) => (k ? g.lineTo(a, b) : g.moveTo(a, b)));
    g.stroke();
    // Tröpfchen bzw. Gasblasen in Flussrichtung
    const lens = pipe.pts.slice(1).map((pt, k) => Math.hypot(pt[0] - pipe.pts[k]![0], pt[1] - pipe.pts[k]![1]));
    const total = lens.reduce((a, b) => a + b, 0);
    g.fillStyle = v.th.bg;
    for (let d = (v.flow * 40) % 26; d < total; d += 26) {
      let rest = d;
      let k = 0;
      while (k < lens.length - 1 && rest > lens[k]!) rest -= lens[k++]!;
      const a = pipe.pts[k]!;
      const b = pipe.pts[k + 1]!;
      const f = lens[k]! ? rest / lens[k]! : 0;
      g.beginPath();
      g.arc(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 2.2, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();

  const part = (b: Rect, name: string, sub: string, color: string) => {
    box(v, b, { fill: v.th.bg, stroke: color, width: 2 });
    box(v, b, { fill: withAlpha(color, 0.12), stroke: color, width: 2 });
    line(v, name, b.x + b.w / 2, b.y + (sub ? b.h / 2 - 3 : b.h / 2 + 5), b.w - 6, { size: 12.5, weight: 700, align: 'center' });
    if (sub) line(v, sub, b.x + b.w / 2, b.y + b.h / 2 + 15, b.w - 6, { size: 12, align: 'center', color: v.th.muted });
  };
  const c0 = `${v.fmt.num(p.cold, 0)}\u00a0°C`;
  const c1 = `${v.fmt.num(p.warm, 0)}\u00a0°C`;
  part(evap, v.tr('evap'), c0, coldColor(v));
  part(cond, v.tr('cond'), c1, heatColor(v));
  part(throttle, v.tr('throttle'), '', warnColor(v));
  part(comp, v.tr('compressor'), '', workColor(v));

  const ay = evap.y + evap.h / 2;
  const q = (x: number) => (i.hidden ? '?' : unit(v, x, p.u, p.digits));
  arrow(v, { x: r.x + 4, y: ay }, { x: evap.x - 4, y: ay }, coldColor(v), 5, 12);
  arrow(v, { x: cond.x + cond.w + 4, y: ay }, { x: r.x + r.w - 4, y: ay }, heatColor(v), 5, 12);
  const qcText = q(p.qc);
  const qhText = q(p.qh);
  text(v, 'Q_k', r.x + side / 2, ay - 12, { size: 13, weight: 700, align: 'center', color: coldColor(v) });
  line(v, qcText, r.x + side / 2, ay + 22, side - 2, { size: 12.5, align: 'center' });
  text(v, 'Q_h', r.x + r.w - side / 2, ay - 12, { size: 13, weight: 700, align: 'center', color: heatColor(v) });
  line(v, qhText, r.x + r.w - side / 2, ay + 22, side - 2, { size: 12.5, align: 'center' });
  const ux = comp.x + comp.w / 2;
  arrow(v, { x: ux, y: r.y + r.h - 4 }, { x: ux, y: comp.y + comp.h + 3 }, workColor(v), 5, 11);
  text(v, `W = ${q(p.work)}`, ux + 14, r.y + r.h - 8, { size: 13, weight: 700, color: workColor(v) });
  // Herkunft und Ziel der Wärme
  const from = i.device === 'wp' ? v.tr('fromAir') : v.tr('fromInside');
  const to = i.device === 'wp' ? v.tr('toHouse') : v.tr('toRoom');
  line(v, from, r.x, evap.y - 14, ex - r.x - 8, { size: 12, color: v.th.muted });
  line(v, to, r.x + r.w, evap.y - 14, r.x + r.w - cx - 8, { size: 12, color: v.th.muted, align: 'right' });
}

function copTable(v: View, x: number, y: number, w: number, i: PumpInput, p: PumpView): number {
  const q = (s: string) => (i.hidden ? '?' : s);
  const wp = i.device === 'wp';
  const idealWork = p.ideal > 0 ? (wp ? p.qh : p.qc) / p.ideal : 0;
  return table(
    v,
    x,
    y,
    w,
    ['', v.tr('pIdeal'), v.tr('pReal')],
    [
      [wp ? 'ε = Q_h/W' : 'ε_K = Q_k/W', q(v.fmt.num(p.ideal, 2)), q(v.fmt.num(p.cop, 2))],
      [`W (${p.u})`, q(v.fmt.num(idealWork, p.digits)), q(v.fmt.num(p.work, p.digits))],
    ],
    { widths: [1.3, 1, 1] },
  );
}

/** Leistungszahl über der Außen- bzw. Raumtemperatur. */
function curve(v: View, r: Rect, i: PumpInput, p: PumpView): void {
  const wp = i.device === 'wp';
  const grade = wp ? i.grade : i.fgrade;
  const pts = wp
    ? copCurve(i.flow, grade)
    : Array.from({ length: 26 }, (_, k) => k + 10).map((t) => ({ x: t, y: fridge(i.inside, t, grade, 1).cop }));
  const other = wp ? copCurve(i.flow >= 45 ? 35 : 55, grade) : [];
  const ys = [...pts, ...other].map((q) => q.y).filter((q) => Number.isFinite(q) && q > 0);
  const ymax = Math.min(20, Math.ceil(Math.max(2, ...ys) * 1.1));
  const a = axes(v, r, { x: wp ? [-20, 20] : [10, 35], y: [0, ymax], xLabel: v.tr(wp ? 'axOutside' : 'axRoom'), yLabel: wp ? 'ε' : 'ε_K', digitsX: 0, digitsY: 0, xTicks: 5, yTicks: 4 });
  const clip = (list: { x: number; y: number }[]) => list.filter((q) => q.y <= ymax);
  if (!i.hidden && other.length) polyline(v, a, clip(other), v.th.muted, 1.8, [5, 4]);
  if (!i.hidden) polyline(v, a, clip(pts), workColor(v), 2.5);
  if (!i.hidden && p.valid && p.cop <= ymax) dot(v, a.X(wp ? i.source : i.room), a.Y(p.cop), heatColor(v), 5.5);
  const label = wp ? v.tr('pCurve', { v: `${v.fmt.num(i.flow, 0)}\u00a0°C`, o: `${i.flow >= 45 ? 35 : 55}\u00a0°C` }) : v.tr('pCurveKs');
  line(v, label, r.x + r.w, r.y + 12, r.w - 26, { size: 12, align: 'right', color: v.th.muted });
}

export function drawPump(v: View, r: Rect, i: PumpInput): void {
  const p = pumpFrom(i);
  const x = r.x + 8;
  const W = r.w - 16;
  let y = r.y + heading(v, v.tr(i.device === 'wp' ? 'pTitleWp' : 'pTitleKs'), r.w);
  const bottom = r.y + r.h - 6;
  const msg = pumpMessage(v, i);
  const note = v.tr('pAssume');
  if (!v.compact) {
    const bh = bannerHeight(v, msg, W);
    const h = bottom - y - bh - 8;
    const lw = Math.round(W * 0.57);
    const ch = Math.min(270, h * 0.64);
    circuit(v, { x, y, w: lw, h: ch }, i, p);
    let ly = y + ch + 8;
    ly += paragraph(v, note, x, ly, lw, { size: 12, color: v.th.muted }) + 6;
    photos(v, x, ly, lw, y + h, PHOTOS[i.device]);
    const rx = x + lw + 14;
    const rw = W - lw - 14;
    let ry = y;
    ry += copTable(v, rx, ry, rw, i, p) + 10;
    curve(v, { x: rx, y: ry, w: rw, h: Math.min(260, y + h - ry) }, i, p);
    banner(v, x, bottom - bh, W, msg);
  } else {
    const ch = 190;
    circuit(v, { x, y, w: W, h: ch }, i, p);
    y += ch + 6;
    y += copTable(v, x, y, W, i, p) + 6;
    curve(v, { x, y, w: W, h: 108 }, i, p);
    y += 112;
    y += banner(v, x, y, W, msg) + 8;
    // der Modellhinweis nur, wenn darüber hinaus noch eine Fotoreihe passt
    if (bottom - y > 140) y += paragraph(v, note, x, y, W, { size: 12, color: v.th.muted }) + 6;
    photos(v, x, y, W, bottom, PHOTOS[i.device]);
  }
}
