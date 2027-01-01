/** Ansicht „Luft rein, Luft raus“: Zusammensetzung im Vergleich und Kalkwasserversuch mit zwei Waschflaschen. */
import { drawArrowHead, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, paragraph, wrap, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { AIR_IN, AIR_OUT, breathAt, CYCLE, GASES, turbidity, type GasId } from './model';
import { badge, colors, fitBox } from './shapes';

export interface AirState {
  /** Atemzüge im Versuch */
  n: number;
}

const gasColor = (v: PanelView, g: GasId): string => ({ n2: v.th.muted, o2: colors(v).o2, co2: colors(v).co2, edel: v.th.series[3]! })[g];
/** Anzahl der Punkte je Gas (ein Punkt = 1 %) */
export const dots = (air: Record<GasId, number>): Record<GasId, number> => ({ n2: air.n2, o2: air.o2, co2: Math.round(air.co2), edel: air.edel });

function pct(v: PanelView, x: number): string {
  return `${v.fmt.num(x, x < 0.1 ? 2 : 0)} %`;
}

function jar(v: PanelView, r: Rect, air: Record<GasId, number>, title: string): void {
  const g = v.g;
  label(v, title, r.x + r.w / 2, r.y + 8, { size: fit(v, title, 14, r.w, 700), weight: 700, align: 'center' });
  const side = Math.min(r.w, r.h - 20);
  const x0 = r.x + (r.w - side) / 2;
  const y0 = r.y + 18;
  roundRect(g, x0, y0, side, side, 14);
  g.fillStyle = withAlpha(colors(v).tube, v.th.dark ? 0.14 : 0.25);
  g.fill();
  g.strokeStyle = withAlpha(colors(v).tubeDark, 0.8);
  g.lineWidth = 2;
  g.stroke();
  const list: GasId[] = [];
  const count = dots(air);
  for (const id of GASES) for (let i = 0; i < count[id]; i++) list.push(id);
  const step = (side - 8) / 10;
  list.forEach((id, i) => {
    const x = x0 + 4 + (i % 10 + 0.5) * step;
    const y = y0 + 4 + (Math.floor(i / 10) + 0.5) * step;
    g.beginPath();
    g.arc(x, y, step * 0.36, 0, Math.PI * 2);
    g.fillStyle = v.hide ? withAlpha(v.th.muted, 0.35) : gasColor(v, id);
    g.fill();
  });
  if (v.hide) label(v, '?', x0 + side / 2, y0 + side / 2, { size: side * 0.4, weight: 750, align: 'center', color: v.th.series[4], halo: true });
}

function composition(v: PanelView, r: Rect): void {
  card(v, r, v.th.series[0]);
  const top = cardTitle(v, r, v.tr('lTitle'), v.th.series[0]!);
  const inner = 12;
  const w = r.w - 2 * inner;
  const flat = r.w > r.h * 1.15;
  const rowH = flat ? 17 : Math.min(26, r.h * 0.05 + 4);
  const tableH = rowH * 4 + 6;
  const noteH = flat ? 16 : 52;
  const jarH = Math.min(r.y + r.h - top - tableH - noteH - (flat ? 4 : 22), w / 2 - 8 + 22);
  const jw = (w - 14) / 2;
  jar(v, { x: r.x + inner, y: top, w: jw, h: jarH }, AIR_IN, v.tr('lIn'));
  jar(v, { x: r.x + inner + jw + 14, y: top, w: jw, h: jarH }, AIR_OUT, v.tr('lOut'));
  const y0 = top + jarH + 8;
  const col = Math.min(70, w * 0.19);
  GASES.forEach((id, i) => {
    const y = y0 + (i + 0.5) * rowH;
    v.g.beginPath();
    v.g.arc(r.x + inner + 6, y, 5.5, 0, Math.PI * 2);
    v.g.fillStyle = gasColor(v, id);
    v.g.fill();
    const name = v.tr(`gas_${id}`).replace(/^./, (c) => c.toUpperCase());
    label(v, name, r.x + inner + 18, y, { size: fit(v, name, 13.5, w - 2 * col - 22) });
    label(v, v.hide ? '?' : pct(v, AIR_IN[id]), r.x + r.w - inner - col, y, { size: 13.5, weight: 700, align: 'right' });
    label(v, v.hide ? '?' : pct(v, AIR_OUT[id]), r.x + r.w - inner, y, { size: 13.5, weight: 700, align: 'right' });
  });
  const ny = y0 + tableH;
  if (flat) label(v, v.tr('lDots'), r.x + r.w / 2, r.y + r.h - 9, { size: 11.5, align: 'center', color: v.th.muted });
  else paragraph(v, `${v.tr('lDots')} ${v.tr('lRound')}`, r.x + inner, ny + 2, w, { size: 12, color: v.th.muted, maxH: r.y + r.h - ny - 4 });
}

/**
 * Waschflasche als Foto (384 × 640): Flasche von y = 46 bis 200, Rohrenden bei y = 50 und
 * 44,5 links und rechts der Mitte. Die Trübung blendet das milchige Foto über das klare.
 */
function photoBottle(v: PanelView, x: number, milk: number, bubbling: number): boolean {
  const clear = v.image('flaskClear');
  const cloudy = v.image('flaskCloudy');
  if (!clear || !cloudy) return false;
  const g = v.g;
  const s = 154 / 589;
  const w = 384 * s;
  const h = 640 * s;
  g.save();
  g.imageSmoothingQuality = 'high';
  g.drawImage(clear, x - w / 2, 46 - 26 * s, w, h);
  g.globalAlpha = Math.min(1, Math.max(0, milk));
  g.drawImage(cloudy, x - w / 2, 46 - 26 * s, w, h);
  g.restore();
  bubbles(v, x, bubbling, colors(v).tubeDark);
  return true;
}

/** Gasbläschen, die am Ende des Tauchrohrs (bei `x`) aufsteigen */
function bubbles(v: PanelView, x: number, bubbling: number, color: string): void {
  const g = v.g;
  for (let i = 0; i < 6 && bubbling > 0.05; i++) {
    const f = (((i / 6 + v.time * 0.9) % 1) + 1) % 1;
    g.beginPath();
    g.arc(x + Math.sin(i * 5 + f * 6) * 7 * f, 184 - f * 54, 2.5 + 2.5 * bubbling * f, 0, Math.PI * 2);
    g.strokeStyle = color;
    g.lineWidth = 1.4;
    g.stroke();
  }
}

/** Waschflasche in Entwurfskoordinaten; `long` = Seite des Tauchrohrs (−1 links) */
function bottle(v: PanelView, x: number, long: -1 | 1, milk: number, bubbling: number): void {
  const g = v.g;
  const c = colors(v);
  if (photoBottle(v, x, milk, bubbling)) return;
  const dip = x + long * 14;
  const short = x - long * 14;
  const shape = new Path2D();
  shape.moveTo(x - 22, 76);
  shape.lineTo(x - 22, 90);
  shape.bezierCurveTo(x - 46, 100, x - 46, 112, x - 46, 130);
  shape.lineTo(x - 46, 188);
  shape.quadraticCurveTo(x - 46, 200, x - 34, 200);
  shape.lineTo(x + 34, 200);
  shape.quadraticCurveTo(x + 46, 200, x + 46, 188);
  shape.lineTo(x + 46, 130);
  shape.bezierCurveTo(x + 46, 112, x + 46, 100, x + 22, 90);
  shape.lineTo(x + 22, 76);
  g.save();
  g.clip(shape);
  g.fillStyle = withAlpha(c.tube, v.th.dark ? 0.1 : 0.2);
  g.fillRect(x - 50, 60, 100, 145);
  // Kalkwasser: erst klar, mit CO₂ milchig
  g.fillStyle = mixColor(mixColor(c.tube, c.cavity, 0.45), v.th.dark ? '#e8e6e0' : '#d9d7cf', milk);
  g.globalAlpha = 0.55 + 0.45 * milk;
  g.fillRect(x - 50, 128, 100, 80);
  g.globalAlpha = 1;
  bubbles(v, dip, bubbling, v.th.dark ? '#ffffff' : c.tubeDark);
  g.restore();
  g.strokeStyle = c.tubeDark;
  g.lineWidth = 2.6;
  g.stroke(shape);
  g.strokeStyle = withAlpha('#ffffff', v.th.dark ? 0.2 : 0.8);
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(x - 38, 184);
  g.lineTo(x - 38, 120);
  g.stroke();
  // Rohre und Stopfen
  g.lineCap = 'round';
  for (const [w, col] of [[7, c.tubeDark], [4, c.tube]] as const) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(dip, 46);
    g.lineTo(dip, 186);
    g.moveTo(short, 46);
    g.lineTo(short, 100);
    g.stroke();
  }
  g.fillStyle = v.th.dark ? '#8a6a45' : '#b98a55';
  roundRect(g, x - 24, 68, 48, 14, 3);
  g.fill();
}

function experiment(v: PanelView, r: Rect, s: AirState): void {
  const g = v.g;
  const c = colors(v);
  card(v, r, v.th.series[4]);
  const top = cardTitle(v, r, v.tr('kTitle'), v.th.series[4]!, v.tr('kShort'));
  const inner = 12;
  const tw = r.w - 2 * inner;
  const need = 22 + (v.hide ? 0 : wrap(v, v.tr('kWhy'), tw, 12).length * 16) + wrap(v, v.tr('kSafe'), tw, 12, 700).length * 16 + 8;
  const foot = Math.min(need, r.h * 0.42);
  const p = fitBox({ x: r.x + 6, y: top, w: r.w - 12, h: r.y + r.h - foot - top - 4 }, 320, 252);
  const phase = v.still ? 0.2 : ((v.time / CYCLE) % 1 + 1) % 1;
  const b = breathAt(phase);
  const flow = Math.min(1, Math.abs(b.pressure));
  const inhale = b.phase === 'ein';
  g.save();
  g.translate(p.x, p.y);
  g.scale(p.s, p.s);
  const milkOut = v.hide ? 0 : turbidity(s.n, true);
  const milkIn = v.hide ? 0 : turbidity(s.n, false);
  bottle(v, 74, -1, milkIn, inhale ? flow : 0);
  bottle(v, 246, -1, milkOut, inhale ? 0 : flow);
  // Schläuche zum Mundstück; beim Foto enden die Glasrohre waagerecht
  const photo = ['flaskClear', 'flaskCloudy'].map((key) => v.image(key)).every(Boolean);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [w, col] of [[8, c.tubeDark], [5, c.tube]] as const) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    if (photo) {
      g.moveTo(118, 50);
      g.bezierCurveTo(142, 50, 136, 30, 160, 30);
      g.bezierCurveTo(184, 30, 178, 50, 202, 50);
    } else {
      g.moveTo(88, 46);
      g.bezierCurveTo(88, 16, 130, 30, 160, 30);
      g.bezierCurveTo(196, 30, 232, 16, 232, 46);
    }
    g.moveTo(160, 30);
    g.lineTo(160, 62);
    g.stroke();
  }
  roundRect(g, 149, 58, 22, 16, 5);
  g.fillStyle = v.th.dark ? '#c3ccd9' : '#475569';
  g.fill();
  // Strömungsrichtung
  const flowArrow = (x: number, y: number, angle: number, on: boolean) => {
    if (!on) return;
    g.fillStyle = v.th.series[4]!;
    drawArrowHead(g, x, y, angle, 11);
  };
  if (photo) {
    flowArrow(142, 39, -0.7, inhale && flow > 0.1);
    flowArrow(181, 40, 0.7, !inhale && flow > 0.1);
    flowArrow(27, 50, 0, inhale && flow > 0.1);
    flowArrow(298, 50, 0, !inhale && flow > 0.1);
  } else {
    flowArrow(108, 28.5, inhale ? 0.1 : Math.PI + 0.1, inhale && flow > 0.1);
    flowArrow(214, 27.5, inhale ? Math.PI - 0.1 : 0.15, !inhale && flow > 0.1);
    flowArrow(60, 34, Math.PI / 2, inhale && flow > 0.1);
    flowArrow(260, 34, -Math.PI / 2, !inhale && flow > 0.1);
  }
  g.restore();
  const size = Math.max(11, Math.min(13, 12 * p.s));
  const tx = (x: number) => p.x + x * p.s;
  const ty = (y: number) => p.y + y * p.s;
  label(v, v.tr('kRoom'), tx(36), ty(30), { size, align: 'center', halo: true });
  label(v, v.tr('kAway'), tx(284), ty(30), { size, align: 'center', halo: true });
  v.tr('kMouth').split('|').forEach((line, i) => label(v, line, tx(160), ty(86) + i * (size + 2), { size, align: 'center', halo: true }));
  badge(v, tx(74), ty(212), '1', v.th.series[4]!, 9);
  badge(v, tx(246), ty(212), '2', v.th.series[4]!, 9);
  label(v, v.tr('kIn'), tx(74), ty(214) + 18, { size, align: 'center' });
  label(v, v.tr('kOut'), tx(246), ty(214) + 18, { size, align: 'center' });
  if (!v.hide) {
    const state = (m: number) => v.tr(m > 0.6 ? 'kCloudy' : m > 0.15 ? 'kSlight' : 'kClear');
    label(v, state(milkIn), tx(74), ty(164), { size: size + 1, weight: 750, align: 'center', halo: true });
    label(v, state(milkOut), tx(246), ty(164), { size: size + 1, weight: 750, align: 'center', halo: true });
  }
  let y = r.y + r.h - foot;
  const count = v.tr('kCount', { n: v.fmt.num(s.n, 0) });
  label(v, v.hide ? v.tr('kHidden') : count, r.x + r.w / 2, y + 8, { size: 14, weight: 750, align: 'center', color: v.th.series[4] });
  y += 18;
  if (!v.hide) y += paragraph(v, v.tr('kWhy'), r.x + inner, y, tw, { size: 12, lineHeight: 16 });
  paragraph(v, v.tr('kSafe'), r.x + inner, y + 2, tw, { size: 12, lineHeight: 16, weight: 700 });
}

export function drawAir(v: PanelView, r: Rect, s: AirState): void {
  const f = frame(r);
  const { pad, gap } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const a: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round(H * 0.5) } : { x: pad, y: pad, w: Math.round(full * 0.44), h: H };
  const b: Rect = f.narrow ? { x: pad, y: pad + a.h + gap, w: full, h: H - a.h - gap } : { x: a.x + a.w + gap, y: pad, w: full - a.w - gap, h: H };
  clipTo(v, a, () => composition(v, a));
  clipTo(v, b, () => experiment(v, b, s));
}
