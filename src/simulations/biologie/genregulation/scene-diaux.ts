/** Ansicht „Zwei Zucker“: Kulturkolben, Wachstumskurve und Mengen von Glucose, Lactose und Enzym. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, chip, curve, fit, frame, label, legend, lineIcon, paragraph, veil, type Axes, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { diauxie, N_END, T_GLC, T_LAC_END, T_LAC_START, T_MAX } from './model';

export interface DiauxState {
  t: number;
  log: boolean;
}

const DOTS = (() => {
  const r = seededRandom(17);
  return Array.from({ length: 150 }, () => ({ x: r(), y: r(), a: r() * Math.PI, ph: r() * 6.3 }));
})();

/** Erlenmeyerkolben mit Nährlösung, die mit der Zellzahl trüber wird; unten der Schüttler */
export function drawFlask(v: PanelView, r: Rect, n: number, shake: number): void {
  const g = v.g;
  const size = Math.min(r.w, r.h * 0.82);
  const cx = r.x + r.w / 2;
  const base = r.y + r.h - Math.max(16, size * 0.14);
  const H = Math.min(base - r.y - 2, size * 1.02);
  const W = size * 0.82;
  const turbid = Math.log2(Math.max(1, n)) / Math.log2(N_END);
  // Schüttler
  const img = v.image('shaker');
  if (img) {
    const w = Math.min(r.w, W * 1.3);
    const h = (w * img.height) / img.width;
    g.drawImage(img, cx - w / 2, base - h * 0.2, w, Math.min(h, r.y + r.h - base + h * 0.2));
  } else {
    const gr = g.createLinearGradient(0, base, 0, base + 16);
    gr.addColorStop(0, v.th.dark ? '#6c768a' : '#c7ccd6');
    gr.addColorStop(1, v.th.dark ? '#3a4356' : '#8d95a5');
    roundRect(g, cx - W * 0.64, base, W * 1.28, Math.max(10, size * 0.07), 5);
    g.fillStyle = gr;
    g.fill();
    g.fillStyle = v.th.series[2]!;
    g.beginPath();
    g.arc(cx + W * 0.52, base + Math.max(10, size * 0.07) / 2, 3, 0, Math.PI * 2);
    g.fill();
  }
  g.save();
  g.translate(cx + shake, base);
  const neck = W * 0.16;
  const shape = (): void => {
    g.beginPath();
    g.moveTo(-neck, -H);
    g.lineTo(-neck, -H * 0.68);
    g.lineTo(-W / 2, -H * 0.12);
    g.quadraticCurveTo(-W * 0.55, 0, -W * 0.4, 0);
    g.lineTo(W * 0.4, 0);
    g.quadraticCurveTo(W * 0.55, 0, W / 2, -H * 0.12);
    g.lineTo(neck, -H * 0.68);
    g.lineTo(neck, -H);
  };
  // Flüssigkeit
  g.save();
  shape();
  g.closePath();
  g.clip();
  const level = -H * 0.46;
  const clear = v.th.dark ? '#5b4a18' : '#f6e6a6';
  const cloudy = v.th.dark ? '#b5a368' : '#cbb262';
  g.fillStyle = withAlpha(mixColor(clear, cloudy, turbid), 0.55 + 0.45 * turbid);
  g.beginPath();
  g.moveTo(-W, level);
  for (let x = -W; x <= W; x += 6) g.lineTo(x, level + Math.sin(x / 18 + shake) * Math.min(3, Math.abs(shake) + 0.5));
  g.lineTo(W, 4);
  g.lineTo(-W, 4);
  g.fill();
  // Bakterien als kurze Stäbchen
  const count = Math.round(DOTS.length * Math.pow(turbid, 1.4)) + 3;
  g.strokeStyle = withAlpha(v.th.dark ? '#f3ecd2' : '#6d5a1c', 0.6);
  g.lineWidth = Math.max(1.5, size * 0.012);
  g.lineCap = 'round';
  for (const d of DOTS.slice(0, count)) {
    const x = (d.x - 0.5) * W * 0.95 + (v.still ? 0 : Math.sin(v.time + d.ph) * 2);
    const y = level + 8 + d.y * (-level - 12);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(d.a) * size * 0.022, y + Math.sin(d.a) * size * 0.022);
    g.stroke();
  }
  g.restore();
  shape();
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 2.2;
  g.stroke();
  // Glanz, Skala und Stopfen
  g.strokeStyle = withAlpha('#ffffff', v.th.dark ? 0.25 : 0.85);
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(-neck - 2, -H * 0.62);
  g.lineTo(-W * 0.4, -H * 0.14);
  g.stroke();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1;
  for (let i = 1; i <= 4; i++) {
    g.beginPath();
    g.moveTo(W * 0.12, -i * H * 0.1);
    g.lineTo(W * 0.22, -i * H * 0.1);
    g.stroke();
  }
  roundRect(g, -neck - 5, -H - 6, neck * 2 + 10, H * 0.1, 5);
  g.fillStyle = v.th.dark ? '#8f7b5c' : '#c3a67a';
  g.fill();
  g.restore();
}

function growth(v: PanelView, r: Rect, s: DiauxState, pick: (t: number) => void): void {
  const g = v.g;
  const col = v.th.series[2]!;
  const xTicks = r.w < 420 ? [0, 100, 200, 300] : [0, 60, 120, 180, 240, 300];
  const a: Axes = chart(v, r, {
    title: v.tr('cGrowth'),
    accent: col,
    x1: T_MAX,
    y1: s.log ? 6 : 70,
    xTicks,
    yTicks: s.log ? [] : [0, 10, 20, 30, 40, 50, 60, 70],
    xLabel: v.tr('cZeitX'),
    yLabel: v.tr('cGrowthY'),
    extraTop: 28,
  });
  const cw = Math.min(150, (r.w - 28) / 2);
  (['linear', 'logScale'] as const).forEach((k, i) => {
    const q: Rect = { x: r.x + r.w - 12 - (2 - i) * (cw + 4), y: r.y + 36, w: cw, h: 24 };
    chip(v, q, v.tr(k), s.log === (i === 1), col, 12);
    v.hit(`log_${i}`, q, v.tr(k));
  });
  const Y = (n: number) => (s.log ? a.Y(Math.log2(n)) : a.Y(n));
  if (s.log)
    for (let k = 0; k <= 6; k++) {
      g.strokeStyle = v.th.grid;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(a.left, a.Y(k));
      g.lineTo(a.right, a.Y(k));
      g.stroke();
      label(v, String(2 ** k), a.left - 7, a.Y(k), { size: 12, align: 'right', color: v.th.muted });
    }
  if (v.hide) {
    veil(v, { x: a.left + 4, y: a.top + 4, w: a.right - a.left - 8, h: a.bottom - a.top - 8 }, v.tr('qSpot'));
    return;
  }
  // Phasen als Bänder
  const bands: [number, number, string, number][] = [
    [0, T_GLC, 'phs_glucose', 3],
    [T_GLC, T_LAC_START, 'phs_pause', 1],
    [T_LAC_START, T_LAC_END, 'phs_lactose', 0],
  ];
  for (const [x0, x1, key, c] of bands) {
    g.fillStyle = withAlpha(v.th.series[c]!, v.th.dark ? 0.13 : 0.09);
    g.fillRect(a.X(x0), a.top, a.X(x1) - a.X(x0), a.bottom - a.top);
    const t = v.tr(key);
    label(v, t, (a.X(x0) + a.X(x1)) / 2, a.top + 10, { size: fit(v, t, 12, Math.max(36, a.X(x1) - a.X(x0)), 700), weight: 700, align: 'center' });
  }
  const f = (x: number) => (s.log ? Math.log2(diauxie(x).n) : diauxie(x).n);
  curve(v, a, T_MAX, f, withAlpha(col, 0.28), { width: 2 });
  curve(v, a, Math.max(0.01, s.t), f, col, { width: 3.2 });
  const d = diauxie(s.t);
  g.beginPath();
  g.arc(a.X(s.t), Y(d.n), 6, 0, Math.PI * 2);
  g.fillStyle = col;
  g.fill();
  g.strokeStyle = v.th.bg;
  g.lineWidth = 2;
  g.stroke();
  const area: Rect = { x: a.left, y: a.top, w: a.right - a.left, h: a.bottom - a.top };
  v.grab('diaux', area, (x) => pick(Math.round(Math.max(0, Math.min(T_MAX, a.invX(x))))));
}

function sugars(v: PanelView, r: Rect, s: DiauxState): void {
  const g = v.g;
  const colors = [v.th.series[3]!, v.th.series[0]!, v.th.series[4]!];
  const a = chart(v, r, {
    title: v.tr('cSugar'),
    accent: colors[1]!,
    x1: T_MAX,
    y1: 100,
    xTicks: r.w < 420 ? [0, 100, 200, 300] : [0, 60, 120, 180, 240, 300],
    yTicks: [0, 50, 100],
    xLabel: v.tr('cZeitX'),
    yLabel: v.tr('cSugarY'),
    extraTop: r.w < 420 ? 38 : 20,
  });
  legend(
    v,
    [
      { text: v.tr('lg_glc'), icon: lineIcon(v, colors[0]!) },
      { text: v.tr('lg_lac'), icon: lineIcon(v, colors[1]!) },
      { text: v.tr('lg_bgal'), icon: lineIcon(v, colors[2]!, [6, 4]) },
    ],
    r.x + 14,
    r.y + 32,
    r.w - 24,
  );
  if (v.hide) {
    veil(v, { x: a.left + 4, y: a.top + 2, w: a.right - a.left - 8, h: a.bottom - a.top - 4 }, v.tr('qSpot'));
    return;
  }
  const t = Math.max(0.01, s.t);
  curve(v, a, t, (x) => diauxie(x).glc, colors[0]!);
  curve(v, a, t, (x) => diauxie(x).lac, colors[1]!);
  curve(v, a, t, (x) => diauxie(x).enzyme, colors[2]!, { dash: [6, 4] });
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.setLineDash([4, 4]);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(a.X(s.t), a.top);
  g.lineTo(a.X(s.t), a.bottom);
  g.stroke();
  g.setLineDash([]);
}

function flaskCard(v: PanelView, r: Rect, s: DiauxState, horizontal: boolean): void {
  const d = diauxie(s.t);
  const col = v.th.series[d.phase === 'glucose' ? 3 : d.phase === 'pause' ? 1 : d.phase === 'lactose' ? 0 : 2]!;
  card(v, r, col);
  const growing = !v.still && (d.phase === 'glucose' || d.phase === 'lactose' || d.phase === 'pause');
  const shake = growing ? Math.sin(v.time * 9) * 2.5 : 0;
  const phase = v.hide ? '?' : v.tr(`ph_${d.phase}`);
  const cells = v.hide ? '?' : v.tr('cells', { n: v.fmt.num(d.n, d.n < 10 ? 1 : 0) });
  const time = `t = ${v.fmt.num(Math.round(s.t), 0)} min`;
  if (horizontal) {
    const fw = Math.round(r.w * 0.36);
    drawFlask(v, { x: r.x + 6, y: r.y + 10, w: fw, h: r.h - 18 }, v.hide ? 1 : d.n, shake);
    const x = r.x + fw + 14;
    const w = r.x + r.w - x - 10;
    let y = r.y + 14;
    label(v, `${v.tr('flask')} · ${time}`, x, y + 4, { size: 13, weight: 700 });
    y += 16;
    y += paragraph(v, phase, x, y, w, { size: 14, weight: 700, color: v.th.text, maxH: 40 }) + 4;
    y += paragraph(v, cells, x, y, w, { size: 13.5, maxH: 36 }) + 4;
    paragraph(v, v.tr('turbid'), x, y, w, { size: 12, color: v.th.muted, maxH: r.y + r.h - y - 4 });
    return;
  }
  const top = cardTitle(v, r, v.tr('flask'), col);
  drawFlask(v, { x: r.x + 10, y: top + 4, w: r.w - 20, h: Math.min(r.h * 0.52, r.h - 190) }, v.hide ? 1 : d.n, shake);
  let y = top + 4 + Math.min(r.h * 0.52, r.h - 190) + 16;
  const x = r.x + 14;
  const w = r.w - 28;
  label(v, time, x, y, { size: 20, weight: 750 });
  y += 16;
  y += paragraph(v, phase, x, y, w, { size: 14.5, weight: 700, maxH: 44 }) + 6;
  y += paragraph(v, cells, x, y, w, { size: 14, maxH: 40 }) + 8;
  paragraph(v, v.tr('turbid'), x, y, w, { size: 12.5, color: v.th.muted, maxH: r.y + r.h - y - 8 });
}

export function drawDiaux(v: PanelView, r: Rect, s: DiauxState, pick: (t: number) => void): void {
  const { pad, gap, narrow } = frame(r);
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  if (narrow) {
    const fh = Math.round(Math.max(128, H * 0.2));
    flaskCard(v, { x: pad, y: pad, w: full, h: fh }, s, true);
    const gh = Math.round((H - fh - 2 * gap) * 0.55);
    growth(v, { x: pad, y: pad + fh + gap, w: full, h: gh }, s, pick);
    sugars(v, { x: pad, y: pad + fh + gh + 2 * gap, w: full, h: H - fh - gh - 2 * gap }, s);
    return;
  }
  const lw = Math.round(full * 0.27);
  flaskCard(v, { x: pad, y: pad, w: lw, h: H }, s, false);
  const x = pad + lw + gap;
  const w = full - lw - gap;
  const gh = Math.round((H - gap) * 0.56);
  growth(v, { x, y: pad, w, h: gh }, s, pick);
  sugars(v, { x, y: pad + gh + gap, w, h: H - gh - gap }, s);
}
