/** Ansicht „Störungen“: dasselbe Zuckergetränk bei drei Personen, Ursache an Drüse und Zelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chart, chip, clipTo, curve, drawStraightMembrane, fit, frame, label, lineIcon, legend, measure, paragraph, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { DRINK_MINUTES, mmol, twoHour, TYPES, type Series, type Typ } from './model';
import { drawParticle, particleColor, particleLegend } from './parts';
import { band } from './scene-tag';

export const typColor = (v: PanelView, t: Typ): string => v.th.series[{ ohne: 2, typ1: 1, typ2: 4 }[t]]!;
const DASH: Record<Typ, number[]> = { ohne: [], typ1: [9, 4], typ2: [3, 4] };

export interface StoerungState {
  typ: Typ;
  curves: Record<Typ, Series>;
  /** Zeiger in Minuten */
  minute: number;
}

/** Glas mit Zuckergetränk (Foto oder gezeichnet) */
export function drawDrink(v: PanelView, x: number, y: number, h: number): void {
  const g = v.g;
  const img = v.image('getraenk') ?? v.image('saft');
  if (img) {
    g.drawImage(img, x - (img.width / img.height) * h * 0.5, y, (img.width / img.height) * h, h);
    return;
  }
  const w = h * 0.62;
  g.save();
  g.beginPath();
  g.moveTo(x - w / 2, y);
  g.lineTo(x + w / 2, y);
  g.lineTo(x + w * 0.38, y + h);
  g.lineTo(x - w * 0.38, y + h);
  g.closePath();
  g.fillStyle = withAlpha(v.th.series[0]!, 0.12);
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = mixColor(v.th.series[3]!, '#ffd75a', 0.5);
  g.fillRect(x - w, y + h * 0.22, w * 2, h);
  g.restore();
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.lineWidth = 1.6;
  g.stroke();
  g.restore();
}

/** Insel der Bauchspeicheldrüse: B-Zellen, bei Typ 1 vom Immunsystem zerstört */
function islet(v: PanelView, r: Rect, typ: Typ): void {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const R = Math.min(r.w, r.h) * 0.36;
  const panc = mixColor(v.th.series[3]!, v.th.dark ? '#10161f' : '#ffffff', v.th.dark ? 0.55 : 0.7);
  g.save();
  g.beginPath();
  g.ellipse(cx, cy, R * 1.35, R * 1.12, -0.15, 0, Math.PI * 2);
  g.fillStyle = panc;
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.lineWidth = 1.4;
  g.stroke();
  const cells: readonly [number, number][] = [
    [-0.55, -0.35],
    [0.05, -0.55],
    [0.6, -0.25],
    [-0.65, 0.3],
    [-0.02, 0.02],
    [0.58, 0.38],
    [0, 0.58],
  ];
  cells.forEach(([dx, dy], i) => {
    const x = cx + dx * R;
    const y = cy + dy * R;
    const gone = typ === 'typ1';
    g.beginPath();
    g.arc(x, y, R * 0.29, 0, Math.PI * 2);
    g.fillStyle = gone ? withAlpha(v.th.muted, 0.28) : mixColor(particleColor(v, 'insulin'), v.th.dark ? '#10161f' : '#ffffff', 0.55);
    g.fill();
    g.setLineDash(gone ? [3, 3] : []);
    g.strokeStyle = gone ? v.th.muted : particleColor(v, 'insulin');
    g.stroke();
    g.setLineDash([]);
    if (!gone && i % 2 === 0) drawParticle(v, 'insulin', x, y, R * 0.11);
  });
  g.restore();
  if (typ === 'typ1') {
    for (let k = 0; k < 3; k++) {
      const a = k * 2.2 + 0.4 + (v.still ? 0 : Math.sin(v.time * 1.4 + k) * 0.18);
      const x = cx + Math.cos(a) * R * 1.2;
      const y = cy + Math.sin(a) * R * 0.95;
      g.save();
      g.beginPath();
      for (let j = 0; j < 20; j++) {
        const q = (j / 20) * Math.PI * 2;
        const rr = R * (j % 2 ? 0.2 : 0.3);
        g.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr);
      }
      g.closePath();
      g.fillStyle = v.th.series[1]!;
      g.fill();
      g.restore();
    }
  }
}

/** Zelle: Glucose draußen oder drinnen, je nach Insulin und Antwort der Zelle */
function miniCell(v: PanelView, r: Rect, typ: Typ): void {
  const g = v.g;
  const my = r.y + r.h * 0.45;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  g.fillStyle = withAlpha(v.th.series[1]!, v.th.dark ? 0.26 : 0.14);
  g.fillRect(r.x, r.y, r.w, my - r.y);
  g.fillStyle = withAlpha(v.th.series[5]!, v.th.dark ? 0.24 : 0.14);
  g.fillRect(r.x, my, r.w, r.y + r.h - my);
  const th = Math.max(12, Math.min(20, r.h * 0.16));
  drawStraightMembrane(g, v.th, r.x, my, r.x + r.w, my, { thickness: th });
  const t = v.still ? 0.3 : v.time;
  const doors = typ === 'ohne' ? [0.4, 0.62, 0.84] : typ === 'typ2' ? [0.7] : [];
  for (const q of doors) {
    const x = r.x + r.w * q;
    g.fillStyle = v.th.series[5]!;
    for (const sd of [-1, 1]) {
      roundRect(g, x + sd * 6 - 3, my - th * 0.7, 6, th * 1.4, 3);
      g.fill();
    }
    drawParticle(v, 'glucose', x, my - th + ((t * 0.5 + q) % 1) * th * 2.4, 4.5);
  }
  // Rezeptor mit oder ohne Insulin
  const rx = r.x + r.w * 0.17;
  g.strokeStyle = v.th.series[0]!;
  g.lineWidth = 4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(rx, my + th * 0.6);
  g.lineTo(rx, my - th * 0.6);
  g.lineTo(rx - 8, my - th * 1.25);
  g.moveTo(rx, my - th * 0.6);
  g.lineTo(rx + 8, my - th * 1.25);
  g.stroke();
  if (typ !== 'typ1') drawParticle(v, 'insulin', rx, my - th * 1.3, 5);
  const out = typ === 'ohne' ? 4 : typ === 'typ2' ? 8 : 11;
  for (let i = 0; i < out; i++) drawParticle(v, 'glucose', r.x + r.w * (0.3 + ((i * 0.618) % 0.66)), r.y + 7 + ((i * 0.37) % 1) * (my - r.y - th - 10), 4.5);
  for (let i = 0; i < (typ === 'ohne' ? 6 : typ === 'typ2' ? 2 : 0); i++) drawParticle(v, 'glucose', r.x + r.w * (0.3 + ((i * 0.618) % 0.66)), my + th + ((i * 0.37) % 1) * (r.y + r.h - my - th - 6), 4.5);
  g.restore();
}

/** Wert zwischen zwei Minuten */
const at = (a: Float64Array, m: number): number => {
  const i = Math.min(a.length - 2, Math.floor(m));
  return a[i]! + (a[i + 1]! - a[i]!) * (m - i);
};

export function drawStoerung(v: PanelView, r: Rect, s: StoerungState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const cw = f.narrow ? full : Math.round((full - gap) * 0.58);
  const ch = f.narrow ? Math.round((H - gap) * 0.5) : H;
  const items = TYPES.map((t) => ({ text: v.tr(`t_${t}`), icon: lineIcon(v, typColor(v, t), DASH[t].length ? [5, 3] : []) }));
  const cr: Rect = { x: pad, y: pad, w: cw, h: ch };
  const lh = legend(v, items, 0, 0, cw - 28, false);
  const a = chart(v, cr, { title: v.tr('stTitle'), short: v.tr('stShort'), accent: typColor(v, s.typ), x1: DRINK_MINUTES, y1: 450, xTicks: [0, 30, 60, 90, 120, 150, 180], yTicks: [0, 100, 200, 300, 400], xLabel: v.tr('axMin'), yLabel: v.tr('axG'), extraTop: lh });
  band(v, a);
  legend(v, items, cr.x + 14, a.top - 24 - lh, cw - 28);
  drawDrink(v, cr.x + cr.w - 24, cr.y + 8, 36);
  const g = v.g;
  g.save();
  g.setLineDash([5, 4]);
  g.lineWidth = 1.4;
  g.strokeStyle = v.th.muted;
  g.beginPath();
  g.moveTo(a.X(120), a.top);
  g.lineTo(a.X(120), a.bottom);
  g.stroke();
  for (const q of [140, 200]) {
    g.beginPath();
    g.moveTo(a.X(100), a.Y(q));
    g.lineTo(a.X(180), a.Y(q));
    g.stroke();
    label(v, v.fmt.num(q), a.X(180) - 2, a.Y(q) - 8, { size: 11.5, align: 'right', color: v.th.muted, halo: true });
  }
  g.restore();
  label(v, v.tr('after2h'), a.X(120) + 5, a.top + 6, { size: 12, weight: 650, halo: true });
  if (!v.hide) {
    for (const t of [...TYPES.filter((x) => x !== s.typ), s.typ]) curve(v, a, DRINK_MINUTES, (m) => at(s.curves[t].G, m), t === s.typ ? typColor(v, t) : withAlpha(typColor(v, t), 0.5), { width: t === s.typ ? 3.4 : 2, dash: DASH[t] });
    for (const t of TYPES) {
      g.beginPath();
      g.arc(a.X(s.minute), a.Y(at(s.curves[t].G, s.minute)), t === s.typ ? 6 : 3.5, 0, Math.PI * 2);
      g.fillStyle = typColor(v, t);
      g.fill();
    }
  } else label(v, '?', (a.left + a.right) / 2, a.Y(230), { size: 40, weight: 750, align: 'center', color: v.th.series[4] });

  const info: Rect = f.narrow ? { x: pad, y: pad + ch + gap, w: full, h: H - ch - gap } : { x: pad + cw + gap, y: pad, w: full - cw - gap, h: H };
  card(v, info, typColor(v, s.typ));
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    let y = info.y + 10;
    const bw = (w - 12) / 3;
    TYPES.forEach((t, i) => {
      const b = { x: x + i * (bw + 6), y, w: bw, h: 30 };
      chip(v, b, v.tr(`ts_${t}`), s.typ === t, typColor(v, t), 13);
      v.hit(`t_${t}`, b, v.tr(`t_${t}`));
    });
    y += 38;
    if (v.hide) {
      paragraph(v, v.tr('stAsk'), x, y, w, { size: 14, maxH: info.y + info.h - y - 8 });
      return;
    }
    const tall = info.h > 340;
    const ph = tall ? 118 : 78;
    const half = (w - 8) / 2;
    islet(v, { x, y, w: half, h: ph }, s.typ);
    miniCell(v, { x: x + half + 8, y: y + 4, w: half, h: ph - 8 }, s.typ);
    y += ph + 10;
    label(v, v.tr('gland'), x + half / 2, y, { size: 11.5, align: 'center', color: v.th.muted });
    label(v, v.tr('cellShort'), x + half + 8 + half / 2, y, { size: 11.5, align: 'center', color: v.th.muted });
    y += 12;
    y += particleLegend(v, ['glucose', 'insulin'], x, y - 2, w) + 4;
    const G = s.curves[s.typ].G[120]!;
    const res = `${v.tr('at2h')}: ${v.fmt.num(G, 0)} mg/dL (${v.fmt.num(mmol(G), 1)} mmol/L)`;
    const short = `${v.tr('at2h')}: ${v.fmt.num(G, 0)} mg/dL`;
    const line = measure(v, res, 13.5, 700) <= w ? res : short;
    label(v, line, x, y + 6, { size: fit(v, line, 13.5, w, 700), weight: 700, color: typColor(v, s.typ) });
    y += 18;
    y += paragraph(v, v.tr(`h2_${twoHour(G)}`), x, y, w, { size: 12.5, maxH: Math.max(16, info.y + info.h - y - 40) }) + 6;
    const room = info.y + info.h - y - 6;
    if (room > 18) paragraph(v, v.tr(`why_${s.typ}`), x, y, w, { size: 13, maxH: room });
  });
}
