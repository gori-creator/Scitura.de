/** Ansicht „Aufnahme in der Zotte“: Schnitt durch eine Zotte mit Blutkapillaren und Lymphgefäß, daneben die Wege. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { drawSphere, mixColor } from '../../../sim-core/chem';
import { ABSORBED, routeOf, type Absorbed } from './model';
import { organColors } from './organs';

export interface VillusState {
  was: Absorbed | 'alle';
}

const wrap1 = (x: number): number => ((x % 1) + 1) % 1;
type P = { x: number; y: number };
const lerp = (a: P, b: P, k: number): P => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });

function particle(v: PanelView, a: Absorbed, x: number, y: number, r: number, alpha = 1): void {
  const g = v.g;
  g.save();
  g.globalAlpha *= alpha;
  if (a === 'zucker') {
    g.beginPath();
    for (let i = 0; i < 6; i++) g.lineTo(x + Math.cos((i / 6) * Math.PI * 2) * r * 1.15, y + Math.sin((i / 6) * Math.PI * 2) * r * 1.15);
    g.closePath();
    g.fillStyle = v.th.series[0]!;
    g.fill();
    g.strokeStyle = v.th.dark ? '#0d1420' : '#ffffff';
    g.lineWidth = 1.2;
    g.stroke();
  } else if (a === 'amino') drawSphere(g, x, y, r, v.th.series[4]!, { dark: v.th.dark });
  else if (a === 'fett') drawSphere(g, x, y, r * 1.2, v.th.series[3]!, { dark: v.th.dark });
  else {
    g.beginPath();
    g.moveTo(x, y - r * 1.4);
    g.bezierCurveTo(x + r * 1.3, y, x + r, y + r, x, y + r);
    g.bezierCurveTo(x - r, y + r, x - r * 1.3, y, x, y - r * 1.4);
    g.fillStyle = v.th.series[5]!;
    g.fill();
  }
  g.restore();
}

function villus(v: PanelView, r: Rect, s: VillusState): void {
  const g = v.g;
  const c = organColors(v);
  const dark = v.th.dark;
  const cx = r.x + r.w / 2;
  const top = r.y + 6;
  const bottom = r.y + r.h - 6;
  const h = bottom - top - 16;
  const W = Math.min(r.w * 0.52, h * 0.55);
  const half = W / 2;
  const tip = top + 14;
  const base = bottom - 18;
  const outline = (inset: number) => {
    g.beginPath();
    g.moveTo(cx - half - 34 + inset, base + inset);
    g.quadraticCurveTo(cx - half + inset, base + inset, cx - half + inset, base - 34);
    g.lineTo(cx - half + inset, tip + half);
    g.arc(cx, tip + half, half - inset, Math.PI, 0);
    g.lineTo(cx + half - inset, base - 34);
    g.quadraticCurveTo(cx + half - inset, base + inset, cx + half + 34 - inset, base + inset);
  };
  // Zellschicht
  outline(0);
  g.lineTo(cx + half + 34, r.y + r.h);
  g.lineTo(cx - half - 34, r.y + r.h);
  g.closePath();
  g.fillStyle = c.small;
  g.fill();
  g.strokeStyle = c.edge;
  g.lineWidth = 1.6;
  g.stroke();
  const wall = Math.max(16, W * 0.13);
  outline(wall);
  g.lineTo(cx + half + 34 - wall, r.y + r.h);
  g.lineTo(cx - half - 34 + wall, r.y + r.h);
  g.closePath();
  g.fillStyle = mixColor(c.small, dark ? '#10161f' : '#ffffff', 0.65);
  g.fill();
  // Zellgrenzen, Kerne und Bürstensaum entlang des Randes
  const edge: (P & { nx: number; ny: number })[] = [];
  const side = base - 34 - (tip + half);
  const nSide = Math.max(3, Math.round(side / 24));
  const nTop = Math.max(5, Math.round((Math.PI * half) / 24));
  for (let i = 0; i < nSide; i++) edge.push({ x: cx - half, y: base - 34 - ((i + 0.5) / nSide) * side, nx: -1, ny: 0 });
  for (let i = 0; i < nTop; i++) {
    const a = Math.PI + ((i + 0.5) / nTop) * Math.PI;
    edge.push({ x: cx + Math.cos(a) * half, y: tip + half + Math.sin(a) * half, nx: Math.cos(a), ny: Math.sin(a) });
  }
  for (let i = 0; i < nSide; i++) edge.push({ x: cx + half, y: tip + half + ((i + 0.5) / nSide) * side, nx: 1, ny: 0 });
  for (const e of edge) {
    const tx = -e.ny;
    const ty = e.nx;
    g.strokeStyle = withAlpha(dark ? '#ffffff' : '#5a2a1a', 0.35);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(e.x + tx * 12, e.y + ty * 12);
    g.lineTo(e.x + tx * 12 - e.nx * wall, e.y + ty * 12 - e.ny * wall);
    g.stroke();
    g.fillStyle = withAlpha(v.th.series[4]!, 0.65);
    g.beginPath();
    g.arc(e.x - e.nx * wall * 0.55, e.y - e.ny * wall * 0.55, 3.6, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = c.small;
    g.lineWidth = 2;
    for (let k = -3; k <= 3; k++) {
      g.beginPath();
      g.moveTo(e.x + tx * k * 3.2, e.y + ty * k * 3.2);
      g.lineTo(e.x + tx * k * 3.2 + e.nx * 6, e.y + ty * k * 3.2 + e.ny * 6);
      g.stroke();
    }
  }
  // Lymphgefäß in der Mitte
  const lw = Math.max(16, W * 0.16);
  roundRect(g, cx - lw / 2, tip + wall + W * 0.22, lw, r.y + r.h - tip - wall - W * 0.22 + 20, lw / 2);
  g.fillStyle = mixColor(v.th.series[3]!, dark ? '#10161f' : '#ffffff', dark ? 0.5 : 0.55);
  g.fill();
  g.strokeStyle = mixColor(v.th.series[3]!, '#000000', 0.2);
  g.lineWidth = 2;
  g.stroke();
  // Kapillaren: links arteriell (rot), rechts venös (blau), dazwischen Schleifen
  const kx = half - wall - 9;
  const red = v.th.series[1]!;
  const blue = v.th.series[0]!;
  const capTop = tip + wall + 12;
  g.lineWidth = 6;
  g.lineCap = 'round';
  for (const [sgn, col] of [
    [-1, red],
    [1, blue],
  ] as const) {
    g.strokeStyle = col;
    g.beginPath();
    g.moveTo(cx + sgn * kx, r.y + r.h + 4);
    g.lineTo(cx + sgn * kx, tip + half);
    g.quadraticCurveTo(cx + sgn * kx, capTop, cx, capTop);
    g.stroke();
  }
  g.lineWidth = 2.5;
  const loops = Math.max(2, Math.floor(side / 46));
  for (let i = 0; i < loops; i++) {
    const y = tip + half + ((i + 0.6) / loops) * side;
    const gr = g.createLinearGradient(cx - kx, 0, cx + kx, 0);
    gr.addColorStop(0, red);
    gr.addColorStop(1, blue);
    g.strokeStyle = gr;
    g.beginPath();
    g.moveTo(cx - kx, y);
    g.bezierCurveTo(cx - kx * 0.4, y - 22, cx + kx * 0.4, y + 22, cx + kx, y);
    g.stroke();
  }

  // Teilchen: aus dem Darminneren durch die Zellschicht in Blut oder Lymphe
  const shown = s.was === 'alle' ? ABSORBED : [s.was];
  const count = s.was === 'alle' ? 4 : 9;
  const t = v.still ? 0.3 : v.time;
  shown.forEach((a, k) => {
    for (let i = 0; i < count; i++) {
      const f = wrap1(i / count + k * 0.061 + t * 0.09);
      const left = (i + k) % 2 === 0;
      const sgn = left ? -1 : 1;
      const yy = tip + half * 0.8 + wrap1(i * 0.37 + k * 0.23) * side;
      const from: P = { x: cx + sgn * (half + 26 + ((i * 13 + k * 7) % 30)), y: yy + 8 * Math.sin(i + k) };
      let q: P;
      if (v.hide) q = from;
      else {
        const lymph = routeOf(a) === 'lymphe';
        const mid: P = { x: cx + sgn * (half - wall / 2), y: yy };
        const goal: P = { x: cx + (lymph ? sgn * 3 : sgn * kx), y: yy + 6 };
        const end: P = { x: cx + (lymph ? sgn * 3 : sgn * kx), y: r.y + r.h + 6 };
        q = f < 0.25 ? lerp(from, mid, f / 0.25) : f < 0.5 ? lerp(mid, goal, (f - 0.25) / 0.25) : lerp(goal, end, (f - 0.5) / 0.5);
      }
      particle(v, a, q.x, q.y, 4.6, Math.min(1, f * 8, (1 - f) * 8 + (v.hide ? 1 : 0)));
    }
  });

  // Beschriftungen
  const lab = (text: string, x: number, y: number, to: P, align: CanvasTextAlign) => {
    const lines = text.split('|');
    g.strokeStyle = v.th.muted;
    g.lineWidth = 1;
    g.beginPath();
    g.font = `650 12.5px ${v.th.font}`;
    const w = Math.max(...lines.map((l) => g.measureText(l).width));
    g.moveTo(align === 'left' ? x + w + 4 : x - w - 4, y);
    g.lineTo(to.x, to.y);
    g.stroke();
    lines.forEach((l, i) => label(v, l, x, y + i * 14, { size: 12.5, weight: 650, align, halo: true }));
  };
  const room = (r.w - W) / 2;
  if (room > 62) {
    lab(v.tr('zEpi'), r.x + 6, base - 46, { x: cx - half + wall * 0.4, y: base - 56 }, 'left');
    lab(v.tr('zKap'), r.x + r.w - 6, tip + half + side * 0.3, { x: cx + kx, y: tip + half + side * 0.3 }, 'right');
    lab(v.tr('zLym'), r.x + r.w - 6, tip + half + side * 0.7, { x: cx + lw / 2, y: tip + half + side * 0.66 }, 'right');
    label(v, v.tr('zLumen'), r.x + 6, r.y + 14, { size: 12.5, color: v.th.muted });
  }
}

function route(v: PanelView, r: Rect, s: VillusState, inner: number): void {
  const g = v.g;
  card(v, r);
  clipTo(v, r, () => {
    const y = cardTitle(v, r, v.tr('zRoute'));
    const ways = [
      { col: v.th.series[1]!, on: s.was === 'alle' || routeOf(s.was) === 'blut', steps: ['zBlood', 'zPort', 'zLiver', 'zHeart'] },
      { col: v.th.series[3]!, on: s.was === 'alle' || routeOf(s.was) === 'lymphe', steps: ['zLymph', 'zLymphWay', 'zToBlood'] },
    ];
    const w = (r.w - 2 * inner - 8) / 2;
    const textH = r.h > 200 ? Math.max(62, r.h * 0.27) : 0;
    const step = Math.min(58, (r.y + r.h - y - textH - 6) / 4);
    ways.forEach((way, i) => {
      const x = r.x + inner + i * (w + 8);
      way.steps.forEach((key, k) => {
        const q: Rect = { x, y: y + k * step, w, h: step - 12 };
        roundRect(g, q.x, q.y, q.w, q.h, 9);
        g.fillStyle = withAlpha(way.col, way.on ? (v.th.dark ? 0.28 : 0.14) : 0.04);
        g.fill();
        g.strokeStyle = way.on ? way.col : withAlpha(v.th.text, 0.14);
        g.lineWidth = way.on ? 1.8 : 1;
        g.stroke();
        const text = v.hide ? '?' : v.tr(key);
        if (!v.hide && measureWide(v, text, w)) {
          const at = text.indexOf(' ', Math.floor(text.length / 2) - 3);
          const a = text.slice(0, at);
          const b = text.slice(at + 1);
          label(v, a, x + w / 2, q.y + q.h / 2 - 7, { size: fit(v, a, 12.5, w - 8, 600), weight: 600, align: 'center' });
          label(v, b, x + w / 2, q.y + q.h / 2 + 8, { size: fit(v, b, 12.5, w - 8, 600), weight: 600, align: 'center' });
        } else label(v, text, x + w / 2, q.y + q.h / 2 + 0.5, { size: fit(v, text, 13, w - 8, 600), weight: 600, align: 'center' });
        if (k < way.steps.length - 1) label(v, '↓', x + w / 2, q.y + q.h + 6, { size: 12, align: 'center', color: v.th.muted });
      });
    });
    if (textH) {
      const ty = y + 4 * step + 2;
      paragraph(v, v.hide ? v.tr('zHidden') : v.tr(`x_${s.was}`), r.x + inner, ty, r.w - 2 * inner, { size: 13.5, maxH: r.y + r.h - ty - 6 });
    }
  });
}

/** zu breit für eine Zeile und mit Leerzeichen zum Umbrechen? */
const measureWide = (v: PanelView, text: string, w: number): boolean => {
  v.g.font = `600 12.5px ${v.th.font}`;
  return v.g.measureText(text).width > w - 8 && text.includes(' ');
};

export function drawVillus(v: PanelView, r: Rect, s: VillusState): void {
  const g = v.g;
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const a: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round(H * 0.58) } : { x: pad, y: pad, w: Math.round(full * 0.58), h: H };
  const b: Rect = f.narrow ? { x: pad, y: a.y + a.h + gap, w: full, h: r.h - pad - a.y - a.h - gap } : { x: a.x + a.w + gap, y: pad, w: full - a.w - gap, h: H };
  card(v, a, organColors(v).small);
  g.save();
  roundRect(g, a.x + 1, a.y + 1, a.w - 2, a.h - 2, 11);
  g.clip();
  const y = cardTitle(v, a, v.tr('zTitle'), organColors(v).small);
  const chipsH = 66;
  villus(v, { x: a.x + 2, y, w: a.w - 4, h: a.y + a.h - y - chipsH - 10 }, s);
  // Grund unter den Tasten
  g.fillStyle = v.th.dark ? '#151d29' : '#ffffff';
  g.fillRect(a.x, a.y + a.h - chipsH - 10, a.w, chipsH + 10);
  g.restore();
  const items: (Absorbed | 'alle')[] = ['alle', ...ABSORBED];
  const cols = 3;
  const cw = (a.w - 16 - (cols - 1) * 5) / cols;
  items.forEach((w, i) => {
    const q: Rect = { x: a.x + 8 + (i % cols) * (cw + 5), y: a.y + a.h - chipsH - 5 + Math.floor(i / cols) * 33, w: cw, h: 29 };
    chip(v, q, '', w === s.was, v.th.series[0]!, 12.5);
    const text = v.tr(`z_${w}`);
    const icon = w !== 'alle';
    label(v, text, q.x + q.w / 2 + (icon ? 8 : 0), q.y + q.h / 2 + 0.5, { size: fit(v, text, 12.5, q.w - (icon ? 24 : 10), 650), weight: 650, align: 'center' });
    if (icon) {
      v.g.font = `650 12.5px ${v.th.font}`;
      const tw = Math.min(q.w - 24, v.g.measureText(text).width);
      particle(v, w, q.x + q.w / 2 + 8 - tw / 2 - 8, q.y + q.h / 2, 4.5);
    }
    v.hit(`was_${w}`, q, text);
  });
  route(v, b, s, inner);
}
