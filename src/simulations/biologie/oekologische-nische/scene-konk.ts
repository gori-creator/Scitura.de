/** Ansicht „Pantoffeltierchen“: Kulturgefäße mit Tierchen und Wachstumskurven (Lotka-Volterra). */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, chart, curve, fit, frame, label, legend, paragraph, veil, type PanelView } from '../../../sim-core/bio';
import { drawParamecium } from './art-micro';
import { badge, chipRow, figure, scene, tone, vGrad } from './common';
import { amount, DAYS, KONK_IDS, speciesOf, type KonkId, type SpeciesId } from './model';

export interface CultureState {
  mit: KonkId;
  /** Tag 0 … 24 */
  t: number;
  move: (t: number) => void;
}

const SERIES: Record<SpeciesId, number> = { aurelia: 0, caudatum: 3, bursaria: 2 };
const LENGTH: Record<SpeciesId, number> = { aurelia: 0.8, caudatum: 1.05, bursaria: 0.82 };
const colorOf = (v: PanelView, id: SpeciesId): string => v.th.series[SERIES[id]]!;

/** Becherglas mit Nährlösung; die Zahl der Tierchen folgt der Menge */
function vessel(v: PanelView, r: Rect, ids: readonly SpeciesId[], s: CultureState): void {
  const g = v.g;
  const x = r.x;
  const y = r.y;
  const w = r.w;
  const h = r.h;
  const water = y + h * 0.12;
  const glass = () => {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, y + h - 14);
    g.quadraticCurveTo(x, y + h, x + 14, y + h);
    g.lineTo(x + w - 14, y + h);
    g.quadraticCurveTo(x + w, y + h, x + w, y + h - 14);
    g.lineTo(x + w, y);
  };
  g.save();
  glass();
  g.closePath();
  g.clip();
  g.fillStyle = vGrad(v, water, y + h, v.th.dark ? ['#1d3b46', '#132a33'] : ['#e3f3ee', '#b9dfd6']);
  g.fillRect(x, water, w, y + h - water);
  const both = ids.length > 1;
  const yeast = ids.includes('bursaria');
  const r0 = seededRandom(31);
  // Bakterien im freien Wasser
  g.fillStyle = withAlpha(tone(v, '#5d6b4a', '#c6d6a8'), 0.55);
  const food = Math.round((w * h) / 520);
  for (let i = 0; i < food; i++) {
    const px = x + 4 + r0() * (w - 8);
    const py = water + 6 + r0() * (y + h - water - 12);
    g.fillRect(px, py, 2.6, 1.4);
  }
  // Hefe am Boden
  if (yeast) {
    for (let i = 0; i < w / 3.2; i++) {
      g.beginPath();
      g.ellipse(x + 6 + r0() * (w - 12), y + h - 4 - r0() * 12, 3.2, 2.5, r0() * 3, 0, Math.PI * 2);
      g.fillStyle = tone(v, '#d9b96c', '#b5954c');
      g.fill();
    }
  }
  // Tierchen
  const unit = Math.max(22, Math.min(40, w * (both ? 0.17 : 0.34)));
  for (const id of ids) {
    // verdeckt: nur der Anfang, sonst verrät das Gefäß das Ergebnis
    const n = v.hide ? 4 : Math.round(amount(s.mit, id, s.t) / (both ? 5 : 8));
    const rr = seededRandom(101 + SERIES[id]);
    const [lo, hi] = both && s.mit === 'caudatum-bursaria' ? (id === 'bursaria' ? [0.6, 0.93] : [0.05, 0.62]) : [0.06, 0.9];
    for (let i = 0; i < n; i++) {
      const bx = rr();
      const by = rr();
      const ph = rr() * 6.28;
      const speed = 0.25 + rr() * 0.3;
      const t = v.still ? 0 : v.time;
      const sx = Math.sin(t * speed + ph);
      const px = x + w * 0.5 + (bx - 0.5) * (w - unit * 1.1) * 0.82 + sx * w * 0.08;
      const py = water + (y + h - water) * (lo + (hi - lo) * by) + Math.cos(t * speed * 1.7 + ph) * 4;
      const len = unit * LENGTH[id];
      figure(v, { x: px - len / 2, y: py - len / 4, w: len, h: len / 2 }, (c) => drawParamecium(c, id, t * 6 + i), { w: 100, h: 50, flip: Math.cos(t * speed + ph) < 0, angle: Math.sin(t * speed * 0.8 + ph * 2) * 0.35 });
    }
  }
  g.restore();
  // Glas
  g.save();
  glass();
  g.strokeStyle = tone(v, 'rgba(70,110,140,0.75)', 'rgba(190,220,240,0.6)');
  g.lineWidth = 2.4;
  g.stroke();
  g.beginPath();
  g.moveTo(x, water);
  g.lineTo(x + w, water);
  g.lineWidth = 1.2;
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.28)';
  roundRect(g, x + 6, y + 8, 5, h - 30, 3);
  g.fill();
  roundRect(g, x - 4, y - 3, w + 8, 6, 3);
  g.fillStyle = tone(v, '#cfdde8', '#54697c');
  g.fill();
  g.restore();
}

function culture(v: PanelView, r: Rect, s: CultureState, narrow: boolean): void {
  const g = v.g;
  scene(v, r, () => {
    g.fillStyle = vGrad(v, r.y, r.y + r.h, v.th.dark ? ['#1a2330', '#141b25'] : ['#f8f9fc', '#eaeef4']);
    g.fillRect(r.x, r.y, r.w, r.h);
    g.fillStyle = tone(v, '#c9a576', '#4a3a29');
    g.fillRect(r.x, r.y + r.h - 34, r.w, 34);
    const single = s.mit !== 'allein';
    label(v, v.tr(single ? 'pVessel' : 'pVessels'), r.x + 14, r.y + 18, { size: 15, weight: 650 });
    if (!v.hide) badge(v, v.tr('pDay', { t: v.fmt.num(Math.floor(s.t + 1e-6), 0) }), r.x + r.w - 40, r.y + 19, r, { size: 13 });
    const top = r.y + 44;
    const bottom = r.y + r.h - 28;
    const ids = speciesOf(s.mit);
    const nameY = r.y + r.h - 14;
    if (single) {
      const w = Math.min(r.w - 40, (bottom - top) * (narrow ? 2 : 1.05));
      vessel(v, { x: r.x + (r.w - w) / 2, y: top + 4, w, h: bottom - top - 4 }, ids, s);
      const extra = s.mit === 'caudatum-bursaria' ? `${v.tr('pBact')} + ${v.tr('pYeast')}` : v.tr('pBact');
      label(v, extra, r.x + r.w / 2, nameY, { size: 12.5, align: 'center', color: v.th.text });
    } else {
      const w = (r.w - 40) / 3;
      const h = Math.min(bottom - top - 4, w * 1.7);
      ids.forEach((id, i) => {
        const q: Rect = { x: r.x + 10 + i * (w + 10), y: bottom - h, w, h };
        vessel(v, q, [id], s);
        const t = v.tr(`sp_${id}`);
        label(v, t, q.x + q.w / 2, nameY, { size: fit(v, t, 12.5, w + 6, 650), weight: 650, align: 'center' });
      });
    }
  });
}

function growth(v: PanelView, r: Rect, s: CultureState): void {
  const ids = speciesOf(s.mit);
  const items = ids.map((id) => ({ text: v.tr(`sp_${id}`), icon: (x: number, y: number) => figure(v, { x: x - 10, y: y - 6, w: 20, h: 12 }, (c) => drawParamecium(c, id), { w: 100, h: 50 }) }));
  const styled = items.map((it, i) => ({
    text: it.text,
    icon: (x: number, y: number) => {
      v.g.fillStyle = colorOf(v, ids[i]!);
      roundRect(v.g, x - 9, y - 2, 18, 4, 2);
      v.g.fill();
    },
  }));
  const lw = r.w - 28;
  const lh = legend(v, styled, 0, 0, lw, false);
  const a = chart(v, r, {
    title: v.tr('pChart'),
    accent: v.th.series[2]!,
    x1: DAYS,
    y1: 110,
    xTicks: [0, 4, 8, 12, 16, 20, 24],
    yTicks: [0, 20, 40, 60, 80, 100],
    xLabel: v.tr('pX'),
    yLabel: v.tr('pY'),
    extraTop: lh,
  });
  legend(v, styled, r.x + 14, a.top - 24 - lh - 4, lw);
  if (v.hide) {
    veil(v, { x: a.left + 6, y: a.top, w: a.right - a.left - 6, h: a.bottom - a.top - 6 }, '');
    return;
  }
  const g = v.g;
  for (const id of ids) {
    curve(v, a, DAYS, (t) => amount(s.mit, id, t), withAlpha(colorOf(v, id), 0.3), { width: 2, dash: [3, 4] });
    if (s.t > 0.05) curve(v, a, s.t, (t) => amount(s.mit, id, t), colorOf(v, id), { width: 3 });
  }
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.4;
  g.setLineDash([4, 4]);
  g.beginPath();
  g.moveTo(a.X(s.t), a.top - 4);
  g.lineTo(a.X(s.t), a.bottom);
  g.stroke();
  g.setLineDash([]);
  const placed: number[] = [];
  const sorted = [...ids].sort((p, q) => amount(s.mit, q, s.t) - amount(s.mit, p, s.t));
  for (const id of sorted) {
    const n = amount(s.mit, id, s.t);
    g.beginPath();
    g.arc(a.X(s.t), a.Y(n), 5, 0, Math.PI * 2);
    g.fillStyle = colorOf(v, id);
    g.fill();
    g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
    g.lineWidth = 2;
    g.stroke();
    // Zahl neben dem Punkt, ohne sich zu überdecken
    let y = a.Y(n) - 12;
    while (placed.some((p) => Math.abs(p - y) < 19)) y += 19;
    y = Math.min(a.bottom - 11, y);
    placed.push(y);
    const right = s.t > DAYS * 0.8;
    badge(v, v.fmt.num(n, 0), a.X(s.t) + (right ? -22 : 22), y, { x: a.left, y: a.top - 14, w: a.right - a.left + 14, h: a.bottom - a.top + 18 }, { size: 12, color: colorOf(v, id) });
  }
  v.grab('t', { x: a.left - 8, y: a.top - 8, w: a.right - a.left + 16, h: a.bottom - a.top + 20 }, (x) => s.move(a.invX(x)));
}

export function drawKonk(v: PanelView, r: Rect, s: CultureState): void {
  const { pad, gap, inner, narrow } = frame(r);
  const full = r.w - 2 * pad;
  const chips: Rect = { x: pad, y: pad, w: full, h: narrow ? 40 : 36 };
  chipRow(v, chips, KONK_IDS.map((id) => ({ id: `mit_${id}`, text: v.tr(`m_${id}`), on: id === s.mit })), v.th.series[0]!);
  const top = chips.y + chips.h + gap;
  const textH = narrow ? 88 : 58;
  const textBox: Rect = { x: pad, y: r.h - pad - textH, w: full, h: textH };
  const h = textBox.y - gap - top;
  if (narrow) {
    const ch = Math.round(h * 0.42);
    culture(v, { x: pad, y: top, w: full, h: ch }, s, narrow);
    growth(v, { x: pad, y: top + ch + gap, w: full, h: h - ch - gap }, s);
  } else {
    const lw = Math.round(full * 0.4);
    culture(v, { x: pad, y: top, w: lw, h }, s, narrow);
    growth(v, { x: pad + lw + gap, y: top, w: full - lw - gap, h }, s);
  }
  card(v, textBox, v.th.series[2]!);
  paragraph(v, v.hide ? v.tr('pHidden') : v.tr(`pT_${s.mit}`), textBox.x + inner + 8, textBox.y + 9, textBox.w - 2 * inner - 8, { size: 13.5, maxH: textBox.h - 12 });
}
