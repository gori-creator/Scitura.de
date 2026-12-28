/**
 * Ansicht „pH-Wert“: Speichelamylase, Pepsin und Trypsin an ihrem Ort im
 * Verdauungsweg (schematisch) und ihre drei pH-Kurven in einem Diagramm.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, clipTo, label, paragraph } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { chart, chip, curve, fit, frame, handle, legend, lineIcon, veil, veilField, type EnzView } from './common';
import { ENZYMES, phPercent, type EnzymeId } from './model';
import { drawFieldZoom, type EnzymeState } from './shapes';

export interface PhState {
  pH: number;
  enzyme: EnzymeId;
  setPh: (pH: number) => void;
}

export const PH_MAX = 12;

export function enzymeColor(v: EnzView, id: EnzymeId): string {
  return v.th.series[id === 'pepsin' ? 1 : id === 'amylase' ? 0 : 2]!;
}

/** Organ zu jedem Enzym: Mitte im Körperbild (Einheiten: Höhe 100, x von der Körpermitte) */
const SPOT: Record<EnzymeId, [number, number]> = { amylase: [4, 19.5], pepsin: [15, 57], trypsin: [13, 84] };
const ORDER: readonly EnzymeId[] = ['amylase', 'pepsin', 'trypsin'];

function drawBody(v: EnzView, cx: number, top: number, h: number, on: EnzymeId): void {
  const g = v.g;
  const dark = v.th.dark;
  const k = h / 100;
  const skin = mixColor(v.th.muted, v.th.bg, dark ? 0.62 : 0.74);
  g.save();
  g.translate(cx, top);
  g.scale(k, k);
  // Umriss von Kopf und Rumpf, neutral
  const body = new Path2D();
  body.moveTo(-6, 26);
  body.bezierCurveTo(-7, 32, -11, 32.5, -18, 34);
  body.bezierCurveTo(-27, 36, -30, 42, -31, 52);
  body.lineTo(-33, 104);
  body.lineTo(33, 104);
  body.lineTo(31, 52);
  body.bezierCurveTo(30, 42, 27, 36, 18, 34);
  body.bezierCurveTo(11, 32.5, 7, 32, 6, 26);
  body.closePath();
  const gr = g.createLinearGradient(-32, 0, 32, 0);
  gr.addColorStop(0, mixColor(skin, '#000000', dark ? 0.2 : 0.1));
  gr.addColorStop(0.4, mixColor(skin, '#ffffff', dark ? 0.08 : 0.35));
  gr.addColorStop(1, mixColor(skin, '#000000', dark ? 0.25 : 0.13));
  g.fillStyle = gr;
  g.fill(body);
  g.beginPath();
  g.ellipse(0, 14.5, 10.4, 13.2, 0, 0, Math.PI * 2);
  g.fill();
  // Arme andeuten
  g.strokeStyle = withAlpha(mixColor(skin, '#000000', 0.45), 0.35);
  g.lineWidth = 0.6;
  for (const d of [-1, 1]) {
    g.beginPath();
    g.moveTo(d * 21, 52);
    g.quadraticCurveTo(d * 23, 76, d * 22, 104);
    g.stroke();
  }
  const flesh = mixColor(v.th.series[1]!, dark ? '#f0b8a8' : '#f2a48c', 0.6);
  const tone = (id: EnzymeId): string => (id === on ? flesh : mixColor(flesh, skin, 0.5));
  const glow = (id: EnzymeId): void => {
    if (id !== on) return;
    g.shadowColor = withAlpha(enzymeColor(v, id), 0.95);
    g.shadowBlur = 16;
  };
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const tube = (p: Path2D, w: number, c: string): void => {
    g.strokeStyle = mixColor(c, '#000000', 0.32);
    g.lineWidth = w + 0.9;
    g.stroke(p);
    g.shadowColor = 'rgba(0,0,0,0)';
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke(p);
    g.strokeStyle = mixColor(c, '#ffffff', 0.45);
    g.lineWidth = w * 0.28;
    g.save();
    g.translate(-w * 0.12, -w * 0.18);
    g.stroke(p);
    g.restore();
  };
  // Speiseröhre
  const gullet = new Path2D();
  gullet.moveTo(0, 22);
  gullet.bezierCurveTo(-0.5, 32, 0.5, 42, 2.5, 51);
  tube(gullet, 2.4, mixColor(flesh, skin, 0.45));
  // Mund mit Speicheldrüsen
  g.save();
  glow('amylase');
  const m = tone('amylase');
  g.fillStyle = mixColor(m, '#000000', 0.12);
  for (const d of [-1, 1]) {
    g.beginPath();
    g.ellipse(d * 6.4, 20.4, 2.5, 1.7, d * 0.5, 0, Math.PI * 2);
    g.fill();
  }
  g.beginPath();
  g.ellipse(0, 19.6, 4.7, 2.5, 0, 0, Math.PI * 2);
  g.fillStyle = mixColor(m, '#5a1020', 0.35);
  g.fill();
  g.shadowColor = 'rgba(0,0,0,0)';
  g.beginPath();
  g.ellipse(0, 20.6, 3.3, 1.2, 0, 0, Math.PI * 2);
  g.fillStyle = mixColor(m, '#ffffff', 0.25);
  g.fill();
  g.restore();
  // Dünndarm
  g.save();
  glow('trypsin');
  const gut = new Path2D();
  gut.moveTo(-4, 68);
  gut.bezierCurveTo(-13, 67, -14, 75, -9, 76.5);
  for (let i = 0; i < 4; i++) {
    const y = 77 + i * 5.4;
    const d = i % 2 ? -1 : 1;
    gut.bezierCurveTo(-d * 3, y - 1.8, d * 4, y + 2, d * 10, y);
    gut.bezierCurveTo(d * 16, y - 0.5, d * 16, y + 5.6, d * 10, y + 5.2);
  }
  tube(gut, 4, tone('trypsin'));
  g.restore();
  // Magen
  g.save();
  glow('pepsin');
  const st = new Path2D();
  st.moveTo(0.5, 50);
  st.bezierCurveTo(3, 42.5, 17, 44, 16.5, 57);
  st.bezierCurveTo(16, 69, 4, 73, -5, 70);
  st.bezierCurveTo(-7, 69, -6.4, 65.4, -4, 65.6);
  st.bezierCurveTo(1, 66, 5.4, 62.5, 4.6, 56.5);
  st.bezierCurveTo(4.2, 53.5, 1.4, 53, 0.5, 50);
  st.closePath();
  const s = tone('pepsin');
  const sg = g.createRadialGradient(9, 51, 1, 8, 58, 14);
  sg.addColorStop(0, mixColor(s, '#ffffff', 0.55));
  sg.addColorStop(0.55, s);
  sg.addColorStop(1, mixColor(s, '#000000', 0.3));
  g.fillStyle = sg;
  g.fill(st);
  g.restore();
  g.restore();
}

export function drawPh(v: EnzView, r: Rect, s: PhState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const left: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round((H - 2 * gap) * 0.36) } : { x: pad, y: pad, w: Math.round(full * 0.42), h: H };
  const plot: Rect = f.narrow ? { x: pad, y: left.y + left.h + gap, w: full, h: Math.round((H - 2 * gap) * 0.4) } : { x: left.x + left.w + gap, y: pad, w: full - left.w - gap, h: Math.round((H - gap) * 0.66) };
  const info: Rect = { x: plot.x, y: plot.y + plot.h + gap, w: plot.w, h: r.h - pad - plot.y - plot.h - gap };
  const color = enzymeColor(v, s.enzyme);
  const g = v.g;

  // Körper mit den drei Orten
  card(v, left);
  const chipH = f.narrow ? 46 : 58;
  const chipW = f.narrow ? left.w * 0.5 : left.w * 0.47;
  clipTo(v, left, () => {
    const top = left.y + (f.narrow ? 10 : 20);
    const h = f.narrow ? left.h - 14 : Math.min(left.h - 24, left.w * 1.45);
    const cx = left.x + (f.narrow ? left.w * 0.23 : left.w * 0.26);
    g.save();
    g.beginPath();
    g.rect(left.x + 1, left.y + 1, left.w - 2, left.h - 2);
    g.clip();
    drawBody(v, cx, top, f.narrow ? h : left.h - 16, s.enzyme);
    g.restore();
    const k = (f.narrow ? h : left.h - 16) / 100;
    ORDER.forEach((id, i) => {
      const on = id === s.enzyme;
      const [ox, oy] = SPOT[id];
      const px = cx + ox * k;
      const py = top + oy * k;
      const space = (left.h - 24 - 3 * chipH) / 2;
      const by = f.narrow ? left.y + 10 + i * (chipH + Math.min(10, (left.h - 20 - 3 * chipH) / 2)) : Math.max(left.y + 12 + i * (chipH + Math.min(8, space)), Math.min(left.y + left.h - 12 - (3 - i) * chipH - (2 - i) * 8, py - chipH / 2));
      const b: Rect = { x: left.x + left.w - chipW - 10, y: by, w: chipW, h: chipH };
      const c = enzymeColor(v, id);
      g.save();
      g.strokeStyle = on ? c : withAlpha(v.th.muted, 0.6);
      g.lineWidth = on ? 2 : 1.2;
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(b.x, b.y + b.h / 2);
      g.stroke();
      g.beginPath();
      g.arc(px, py, 3.4, 0, Math.PI * 2);
      g.fillStyle = on ? c : v.th.muted;
      g.fill();
      // Grund der Taste, damit der Körper nicht durchscheint
      g.fillStyle = v.th.dark ? '#1a2331' : '#ffffff';
      g.beginPath();
      g.rect(b.x + 6, b.y + 2, b.w - 12, b.h - 4);
      g.fill();
      g.restore();
      chip(v, b, '', on, c);
      const place = v.hide ? v.tr(`place_${id}`) : `${v.tr(`place_${id}`)}: ${v.tr(`ph_${id}`)}`;
      const name = v.tr(`enz_${id}`);
      label(v, name, b.x + 14, b.y + b.h * 0.33, { size: fit(v, name, f.narrow ? 13 : 14.5, b.w - 22, 680), weight: 680, color: c });
      label(v, place, b.x + 14, b.y + b.h * 0.7, { size: fit(v, place, 12.5, b.w - 22), color: v.th.text });
      v.hit(`enz_${id}`, b, `${name}, ${v.tr(`place_${id}`)}`);
    });
  });

  // drei Kurven
  const items = ENZYMES.map((id) => ({ text: v.tr(`enz_${id}`), icon: lineIcon(v, enzymeColor(v, id)) }));
  const lh = legend(v, items, plot.x + inner, 0, plot.w - 2 * inner, false);
  const a = chart(v, plot, {
    title: v.tr('phChart'),
    short: v.tr('phChartShort'),
    accent: color,
    x1: PH_MAX,
    y1: 110,
    xTicks: [0, 2, 4, 6, 8, 10, 12],
    yTicks: [0, 25, 50, 75, 100],
    xLabel: v.tr('axPh'),
    yLabel: v.tr('axOwn'),
    extraTop: lh,
    extraBottom: 0,
  });
  legend(v, items, plot.x + inner, plot.y + 38, plot.w - 2 * inner);
  // Farbleiste sauer – neutral – alkalisch direkt unter der Achse
  const bar = g.createLinearGradient(a.left, 0, a.right, 0);
  bar.addColorStop(0, v.th.series[1]!);
  bar.addColorStop(0.35, v.th.series[3]!);
  bar.addColorStop(0.58, v.th.series[2]!);
  bar.addColorStop(1, v.th.series[4]!);
  g.fillStyle = bar;
  g.fillRect(a.left, a.bottom + 1, a.right - a.left, 4);
  const ly = a.bottom + 30;
  label(v, v.tr('acid'), a.left, ly, { size: 12, color: v.th.muted });
  const neutral = a.X(7);
  label(v, v.tr('neutral'), neutral, ly, { size: 12, align: 'center', color: v.th.muted });
  if (v.hide) {
    handle(v, a, s.pH, null, color);
    veil(v, { x: a.left + 6, y: a.top, w: a.right - a.left - 12, h: a.bottom - a.top - 16 }, v.tr('hiddenCurve'));
  } else {
    for (const id of ENZYMES) if (id !== s.enzyme) curve(v, a, PH_MAX, (x) => phPercent(id, x), withAlpha(enzymeColor(v, id), 0.55), { width: 2 });
    curve(v, a, PH_MAX, (x) => phPercent(s.enzyme, x), color, { width: 3, fill: true });
    handle(v, a, s.pH, phPercent(s.enzyme, s.pH), color);
  }
  v.grab('kurve', { x: a.left - 8, y: a.top - 8, w: a.right - a.left + 16, h: a.bottom - a.top + 26 }, (px) => s.setPh(a.invX(px)));

  // Erklärung mit Teilchen-Ausschnitt
  card(v, info, color);
  clipTo(v, info, () => {
    const p = phPercent(s.enzyme, s.pH);
    const rad = Math.min(f.narrow ? 40 : 58, info.h / 2 - 8);
    const w = info.w - 2 * inner - 2 * rad - 10;
    const name = v.tr(`enz_${s.enzyme}`);
    const head = v.hide ? v.tr('phHeadHidden', { e: name, p: v.fmt.num(s.pH, 1) }) : v.tr('phHead', { e: name, p: v.fmt.num(s.pH, 1), v: v.fmt.num(p, p < 10 ? 1 : 0) });
    const y = cardTitle(v, { ...info, w: info.w - 2 * rad - 8 }, head, color, v.hide ? undefined : v.tr('phHeadShort', { p: v.fmt.num(s.pH, 1), v: v.fmt.num(p, 0) }));
    const text = v.hide ? v.tr('phHidden') : `${v.tr(p > 85 ? 'phBest' : p > 20 ? 'phLess' : 'phStop')} ${v.tr(`job_${s.enzyme}`)}`;
    paragraph(v, text, info.x + inner, y, w, { size: 13.5, maxH: info.y + info.h - y - 6 });
    const un = p < 5 ? 2 : p < 25 ? 1 : 0;
    const states: EnzymeState[] = [...Array<EnzymeState>(3 - un).fill('free'), ...Array<EnzymeState>(un).fill('unfolded')];
    if (p > 25) states[0] = 'working';
    drawFieldZoom(v, info.x + info.w - rad - 10, info.y + info.h / 2, rad, { states, speed: v.hide ? 0.1 : (0.9 * p) / 100, substrate: 3, hide: v.hide });
    if (v.hide) veilField(v, info.x + info.w - rad - 10, info.y + info.h / 2, rad * 0.8);
  });
}
