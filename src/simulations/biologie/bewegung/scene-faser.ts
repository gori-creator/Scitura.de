/** Ansicht „Im Muskel“: Muskel, Faserbündel, Faser, Myofibrille und darunter die Filamente im Sarkomer. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { bodyColors, shade, type BodyColors } from './bones';
import { LEVELS, SARCOMERE, sarcomereLength, thicknessFactor } from './model';

export interface FibreState {
  level: number;
  /** Verkürzung 0 … 100 % */
  k: number;
}

/** liegende Walze mit sichtbarer Schnittfläche rechts */
function cylinder(g: CanvasRenderingContext2D, x0: number, x1: number, cy: number, R: number, color: string): void {
  const e = R * 0.34;
  g.beginPath();
  g.moveTo(x0, cy - R);
  g.lineTo(x1, cy - R);
  g.ellipse(x1, cy, e, R, 0, -Math.PI / 2, Math.PI / 2);
  g.lineTo(x0, cy + R);
  g.ellipse(x0, cy, e, R, 0, Math.PI / 2, -Math.PI / 2);
  shade(g, 0, cy - R, 0, cy + R, mixColor(color, '#ffffff', 0.35), color, mixColor(color, '#000000', 0.3), mixColor(color, '#000000', 0.45), 1.2);
}
function cut(g: CanvasRenderingContext2D, x: number, cy: number, R: number, color: string): void {
  g.beginPath();
  g.ellipse(x, cy, R * 0.34, R, 0, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = mixColor(color, '#000000', 0.45);
  g.lineWidth = 1.1;
  g.stroke();
}
/** Scheiben im Kreis: so viele Teile im Querschnitt */
function disks(x: number, cy: number, R: number): [number, number, number][] {
  const out: [number, number, number][] = [[x, cy, R * 0.2]];
  for (const [n, d] of [[6, 0.42], [11, 0.76]] as const)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + d;
      out.push([x + Math.cos(a) * R * 0.34 * d, cy + Math.sin(a) * R * d, R * (n === 6 ? 0.2 : 0.18)]);
    }
  return out;
}

/** Streifen eines Sarkomer-Musters auf einer Walze */
function stripes(g: CanvasRenderingContext2D, x0: number, x1: number, cy: number, R: number, period: number, len: number, color: string): void {
  g.save();
  g.beginPath();
  g.rect(x0, cy - R + 1, x1 - x0, 2 * R - 2);
  g.clip();
  const myo = (period * SARCOMERE.myosin) / len;
  for (let x = x0; x < x1; x += period) {
    g.fillStyle = withAlpha(mixColor(color, '#000000', 0.55), 0.4);
    g.fillRect(x + (period - myo) / 2, cy - R, myo, 2 * R);
    g.fillStyle = withAlpha(mixColor(color, '#000000', 0.7), 0.8);
    g.fillRect(x - 0.8, cy - R, 1.6, 2 * R);
  }
  g.restore();
}

/** Zeichnung einer Vergrößerungsstufe in `r` */
export function drawLevel(v: PanelView, r: Rect, level: number, k: number, c: BodyColors = bodyColors(v)): void {
  const g = v.g;
  const len = sarcomereLength(k);
  const ratio = len / SARCOMERE.rest;
  const thick = thicknessFactor(ratio);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const half = r.w * 0.4 * ratio;
  const muscle = mixColor(c.muscle, c.muscleActive, k / 100);
  const x0 = cx - half;
  const x1 = cx + half;
  const R = Math.min(r.h * 0.36, r.w * 0.16) * thick;
  if (level === 0) {
    // Muskel mit Sehnen an beiden Enden
    g.strokeStyle = c.tendon;
    g.lineCap = 'round';
    g.lineWidth = Math.max(2, R * 0.22);
    g.beginPath();
    g.moveTo(r.x + r.w * 0.02, cy);
    g.lineTo(x0 + half * 0.2, cy);
    g.moveTo(x1 - half * 0.2, cy);
    g.lineTo(r.x + r.w * 0.98, cy);
    g.stroke();
    const spindle = () => {
      g.beginPath();
      g.moveTo(x0, cy);
      g.bezierCurveTo(x0 + half * 0.5, cy - R * 1.32, x1 - half * 0.5, cy - R * 1.32, x1, cy);
      g.bezierCurveTo(x1 - half * 0.5, cy + R * 1.32, x0 + half * 0.5, cy + R * 1.32, x0, cy);
      g.closePath();
    };
    spindle();
    shade(g, 0, cy - R, 0, cy + R, mixColor(muscle, '#ffffff', 0.35), muscle, mixColor(muscle, '#000000', 0.3), mixColor(muscle, '#000000', 0.45), 1.2);
    g.save();
    spindle();
    g.clip();
    g.strokeStyle = withAlpha(mixColor(muscle, '#ffffff', 0.6), 0.6);
    g.lineWidth = 1;
    for (let i = -3; i <= 3; i++) {
      g.beginPath();
      g.moveTo(x0, cy);
      g.quadraticCurveTo(cx, cy + i * R * 0.52, x1, cy);
      g.stroke();
    }
    g.restore();
  } else if (level === 1) {
    // Faserbündel: Hülle mit vielen Fasern, eine ragt heraus
    cylinder(g, x0, x1 - r.w * 0.06, cy, R, mixColor(muscle, '#ffffff', 0.18));
    const end = x1 - r.w * 0.06;
    cut(g, end, cy, R, mixColor(c.tendon, muscle, 0.2));
    for (const [x, y, q] of disks(end, cy, R)) {
      g.beginPath();
      g.ellipse(x, y, q * 0.4, q, 0, 0, Math.PI * 2);
      g.fillStyle = muscle;
      g.fill();
      g.strokeStyle = mixColor(muscle, '#000000', 0.4);
      g.stroke();
    }
    cylinder(g, end, x1 + r.w * 0.05, cy - R * 0.3, R * 0.2, muscle);
    cut(g, x1 + r.w * 0.05, cy - R * 0.3, R * 0.2, mixColor(muscle, '#ffffff', 0.25));
  } else if (level === 2) {
    // eine Faser (Zelle) mit vielen Zellkernen, voller Myofibrillen
    cylinder(g, x0, x1 - r.w * 0.08, cy, R * 0.86, muscle);
    const end = x1 - r.w * 0.08;
    stripes(g, x0, end - 2, cy, R * 0.86, r.w * 0.052 * ratio, len, muscle);
    g.fillStyle = v.th.series[4]!;
    g.strokeStyle = mixColor(v.th.series[4]!, '#000000', 0.4);
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.ellipse(x0 + (end - x0) * (0.12 + i * 0.19), cy + (i % 2 ? 1 : -1) * R * 0.68, r.w * 0.026, R * 0.11, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    cut(g, end, cy, R * 0.86, mixColor(muscle, '#ffffff', 0.3));
    for (const [x, y, q] of disks(end, cy, R * 0.82)) {
      g.beginPath();
      g.ellipse(x, y, q * 0.34, q * 0.82, 0, 0, Math.PI * 2);
      g.fillStyle = mixColor(muscle, '#000000', 0.15);
      g.fill();
    }
    cylinder(g, end, x1 + r.w * 0.06, cy + R * 0.2, R * 0.17, mixColor(muscle, '#ffffff', 0.15));
    stripes(g, end, x1 + r.w * 0.06, cy + R * 0.2, R * 0.17, r.w * 0.052 * ratio, len, muscle);
  } else {
    // Myofibrille: Sarkomere hintereinander
    const R3 = R * 0.66;
    cylinder(g, x0, x1, cy, R3, mixColor(muscle, '#ffffff', 0.25));
    stripes(g, x0, x1 - 2, cy, R3, (2 * half) / 5, len, muscle);
    cut(g, x1, cy, R3, mixColor(muscle, '#ffffff', 0.35));
    // ein Sarkomer markieren
    const p = (2 * half) / 5;
    g.strokeStyle = v.th.series[4]!;
    g.lineWidth = 2;
    g.setLineDash([5, 4]);
    g.strokeRect(x0 + 2 * p, cy - R3 - 5, p, 2 * R3 + 10);
    g.setLineDash([]);
  }
}

/** Filamente im Sarkomer, Maßstab in µm: Aktin an den Z-Scheiben, Myosin in der Mitte */
function sarcomere(v: PanelView, r: Rect, k: number): void {
  const g = v.g;
  const len = sarcomereLength(k);
  const actin = v.th.series[0]!;
  const myosin = v.th.series[1]!;
  const unit = (r.w - 24) / 2.5;
  const cx = r.x + r.w / 2;
  const x0 = cx - (len / 2) * unit;
  const x1 = cx + (len / 2) * unit;
  const top = r.y + 30;
  const h = Math.max(40, r.h - 58);
  const rows = 3;
  const step = h / rows;
  const title = v.tr('fSarc', { l: v.hide ? '?' : v.fmt.fixed(len, 1) });
  label(v, title, cx, r.y + 10, { size: fit(v, title, 13.5, r.w - 8, 700), weight: 700, align: 'center' });
  g.lineCap = 'round';
  // Myosin mit Köpfchen
  for (let i = 0; i < rows; i++) {
    const y = top + step * (i + 0.5);
    const mw = SARCOMERE.myosin * unit;
    g.strokeStyle = myosin;
    g.lineWidth = 1.6;
    for (let j = 0; j < 14; j++) {
      const x = cx - mw / 2 + mw * ((j + 0.5) / 14);
      if (Math.abs(x - cx) < mw * 0.07) continue;
      const lean = x < cx ? -4 : 4;
      for (const d of [-1, 1]) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + lean, y + d * Math.min(9, step * 0.28));
        g.stroke();
      }
    }
    roundRect(g, cx - mw / 2, y - 4, mw, 8, 4);
    g.fillStyle = myosin;
    g.fill();
  }
  // Aktin, gleich lang bei jeder Verkürzung
  const al = SARCOMERE.actin * unit;
  for (let i = 0; i <= rows; i++) {
    const y = top + step * i;
    for (const [from, dir] of [[x0, 1], [x1, -1]] as const) {
      const n = 18;
      for (let j = 0; j < n; j++) {
        g.beginPath();
        g.arc(from + dir * (al * ((j + 0.5) / n)), y + (j % 2 ? 1.5 : -1.5), Math.max(2.2, al / n / 2 + 0.4), 0, Math.PI * 2);
        g.fillStyle = actin;
        g.fill();
      }
    }
  }
  // Z-Scheiben
  g.strokeStyle = v.th.text;
  g.lineWidth = 3;
  for (const x of [x0, x1]) {
    g.beginPath();
    for (let j = 0; j <= 16; j++) {
      const y = top - 6 + ((h + 12) * j) / 16;
      const xx = x + (j % 2 ? 3 : -3);
      if (j) g.lineTo(xx, y);
      else g.moveTo(xx, y);
    }
    g.stroke();
    label(v, v.tr('fZ'), x, top + h + 18, { size: 11.5, align: 'center', color: v.th.muted });
  }
}

function legendRow(v: PanelView, x: number, y: number, w: number): void {
  const g = v.g;
  const items: readonly [string, string][] = [
    [v.tr('fActin', { l: v.fmt.fixed(SARCOMERE.actin, 1) }), v.th.series[0]!],
    [v.tr('fMyosin', { l: v.fmt.fixed(SARCOMERE.myosin, 1) }), v.th.series[1]!],
  ];
  items.forEach(([t, col], i) => {
    const xx = x + i * (w / 2);
    roundRect(g, xx, y - 4, 18, 8, 4);
    g.fillStyle = col;
    g.fill();
    label(v, t, xx + 24, y, { size: fit(v, t, 12.5, w / 2 - 28) });
  });
}

export function drawFibre(v: PanelView, r: Rect, s: FibreState): void {
  const { pad, gap, inner, narrow } = frame(r);
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const g = v.g;
  // Stufenleiste mit kleinen Bildern
  const cols = LEVELS;
  const stripH = narrow ? 76 : 88;
  const w = (full - (cols - 1) * gap) / cols;
  const c = bodyColors(v);
  for (let i = 0; i < cols; i++) {
    const q: Rect = { x: pad + i * (w + gap), y: pad, w, h: stripH };
    chip(v, q, '', i === s.level, v.th.series[0]!);
    g.save();
    g.beginPath();
    g.rect(q.x, q.y, q.w, q.h);
    g.clip();
    drawLevel(v, { x: q.x + 4, y: q.y + 4, w: q.w - 8, h: q.h - 26 }, i, s.k, c);
    g.restore();
    const t = v.hide ? '?' : v.tr(`f_${i}`);
    label(v, t, q.x + q.w / 2, q.y + q.h - 11, { size: fit(v, t, 13, q.w - 6, 650), weight: 650, align: 'center' });
    if (i) label(v, '›', q.x - gap / 2, q.y + q.h / 2 - 8, { size: 18, weight: 700, align: 'center', color: v.th.muted });
    v.hit(`level_${i}`, q, v.tr(`f_${i}`));
  }
  const y = pad + stripH + gap;
  const rest = H - stripH - gap;
  const picture: Rect = narrow ? { x: pad, y, w: full, h: Math.round(rest * 0.68) } : { x: pad, y, w: Math.round(full * 0.64), h: rest };
  const info: Rect = narrow ? { x: pad, y: y + picture.h + gap, w: full, h: rest - picture.h - gap } : { x: picture.x + picture.w + gap, y, w: full - picture.w - gap, h: rest };
  card(v, picture);
  clipTo(v, picture, () => {
    const upper = Math.round(picture.h * (narrow ? 0.38 : 0.4));
    drawLevel(v, { x: picture.x + 14, y: picture.y + 6, w: picture.w - 28, h: upper - 8 }, s.level, s.k, c);
    g.strokeStyle = withAlpha(v.th.text, 0.12);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(picture.x + 12, picture.y + upper);
    g.lineTo(picture.x + picture.w - 12, picture.y + upper);
    g.stroke();
    sarcomere(v, { x: picture.x + 10, y: picture.y + upper + 6, w: picture.w - 20, h: picture.h - upper - 32 }, s.k);
    legendRow(v, picture.x + 16, picture.y + picture.h - 14, picture.w - 24);
  });
  card(v, info, v.th.series[1]!);
  clipTo(v, info, () => {
    let yy = cardTitle(v, info, v.hide ? v.tr('fQuestion') : v.tr(`f_${s.level}`), v.th.series[1]!);
    const x = info.x + inner;
    const tw = info.w - 2 * inner;
    const size = narrow ? 12.5 : 13.5;
    const room = () => info.y + info.h - 8 - yy;
    if (room() > 15) yy += paragraph(v, v.tr(v.hide ? 'fHidden' : `fx_${s.level}`), x, yy, tw, { size, maxH: room() }) + 8;
    if (!v.hide && room() > 30) yy += paragraph(v, v.tr('fSlide'), x, yy, tw, { size, weight: 700, maxH: room() }) + 8;
    if (room() > 34) paragraph(v, v.tr('fNote'), x, yy, tw, { size: 12, color: v.th.muted, maxH: room() });
  });
}
