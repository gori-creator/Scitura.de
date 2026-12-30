/** Ansicht „Molekulare Uhr“: Unterschiede gegen Zeit, am Fossil geeicht. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, frame, label, measure, type PanelView } from '../../../sim-core/bio';
import { calibratedRate, clockAge, clockDiff, clockRange, FOSSIL, SPREAD } from './model';
import { badge, say, stage } from './ui';

export interface ClockState {
  rate: number;
  unt: number;
  /** Fortschritt der Uhr 0 … 1 */
  z: number;
  /** Ziehen: neue Unterschiede in % */
  drag: (diff: number) => void;
}

/** fester Versatz je Änderung */
const seededPos = (i: number, k: number): number => {
  const s = Math.sin(i * 91.7 + k * 13.1) * 4371.3;
  return s - Math.floor(s);
};

/** Schritt für die Zeitachse */
function niceMax(t: number): number {
  for (const m of [16, 24, 40, 60, 80, 120, 160, 240]) if (t <= m) return m;
  return 240;
}

export function drawClock(v: PanelView, r: Rect, s: ClockState): void {
  const f = frame(r);
  const W = r.w - 2 * f.pad;
  let plot: Rect;
  let side: Rect;
  if (f.narrow) {
    const h = Math.round(r.h * 0.5);
    plot = { x: f.pad, y: f.pad, w: W, h: h - f.pad };
    side = { x: f.pad, y: h + f.gap, w: W, h: r.h - h - f.gap - f.pad };
  } else {
    const pw = Math.round((W - f.gap) * 0.64);
    plot = { x: f.pad, y: f.pad, w: pw, h: r.h - 2 * f.pad };
    side = { x: f.pad + pw + f.gap, y: f.pad, w: W - pw - f.gap, h: plot.h };
  }
  const age = clockAge(s.unt, s.rate);
  const [lo, hi] = clockRange(s.unt, s.rate);
  const tMax = niceMax(Math.max(FOSSIL.age * 1.5, age * 1.35));
  const dMax = 24;
  const accent = v.th.series[0]!;
  const step = tMax <= 24 ? 4 : tMax <= 60 ? 10 : tMax <= 120 ? 20 : 40;
  const xTicks = Array.from({ length: Math.floor(tMax / step) + 1 }, (_, i) => i * step);
  const a = chart(v, plot, { title: v.tr('uhrTitle'), accent, x1: tMax, y1: dMax, xTicks, yTicks: [0, 4, 8, 12, 16, 20, 24], xLabel: v.tr(f.narrow ? 'uhrXs' : 'uhrX'), yLabel: v.tr('uhrY') });
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(a.left, a.top - 6, a.right - a.left, a.bottom - a.top + 6);
  g.clip();
  // Band: Alter ± 25 %
  g.beginPath();
  g.moveTo(a.X(0), a.Y(0));
  g.lineTo(a.X(clockAge(dMax, s.rate) * (1 - SPREAD)), a.Y(dMax));
  g.lineTo(a.X(clockAge(dMax, s.rate) * (1 + SPREAD)), a.Y(dMax));
  g.closePath();
  g.fillStyle = withAlpha(accent, v.th.dark ? 0.22 : 0.14);
  g.fill();
  g.beginPath();
  g.moveTo(a.X(0), a.Y(0));
  g.lineTo(a.X(tMax), a.Y(clockDiff(tMax, s.rate)));
  g.strokeStyle = accent;
  g.lineWidth = 3;
  g.stroke();
  g.restore();

  // Ablesen
  const orange = v.th.series[3]!;
  g.save();
  g.strokeStyle = orange;
  g.lineWidth = 1.8;
  g.setLineDash([5, 4]);
  g.beginPath();
  g.moveTo(a.left, a.Y(s.unt));
  g.lineTo(v.hide ? a.right : a.X(age), a.Y(s.unt));
  if (!v.hide) g.lineTo(a.X(age), a.bottom);
  g.stroke();
  g.restore();
  if (!v.hide) {
    roundRect(g, a.X(Math.max(0, lo)), a.bottom - 5, Math.max(2, Math.min(a.right, a.X(hi)) - a.X(Math.max(0, lo))), 10, 5);
    g.fillStyle = withAlpha(orange, 0.75);
    g.fill();
  }

  // Fossil als versteinerte Schnecke
  const fx = a.X(FOSSIL.age);
  const fy = a.Y(FOSSIL.diff);
  ammonite(v, fx, fy, 11);
  const fw = measure(v, v.tr('fossil'), 12.5, 700);
  label(v, v.tr('fossil'), Math.max(a.left + fw / 2 + 2, fx - 12), fy - 18, { size: 12.5, weight: 700, align: 'right', halo: true });

  // Uhr läuft: Punkt auf der Geraden
  if (s.z < 1 && !v.still) {
    const t = age * s.z;
    g.beginPath();
    g.arc(a.X(t), a.Y(clockDiff(t, s.rate)), 6, 0, Math.PI * 2);
    g.fillStyle = v.th.series[1]!;
    g.fill();
  }
  // Griff für die Unterschiede
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.3)';
  g.shadowBlur = 5;
  g.beginPath();
  g.arc(a.left, a.Y(s.unt), 9, 0, Math.PI * 2);
  g.fillStyle = orange;
  g.fill();
  g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
  g.lineWidth = 2.5;
  g.stroke();
  g.restore();
  v.grab('unt', { x: a.left - 24, y: a.top - 10, w: a.right - a.left + 30, h: a.bottom - a.top + 14 }, (_, py) => s.drag(((a.bottom - py) / (a.bottom - a.top)) * dMax));

  /* ---------- Seite ---------- */
  card(v, side, orange);
  const x = side.x + f.inner;
  const w = side.w - 2 * f.inner;
  const end = side.y + side.h - 8;
  let y = cardTitle(v, side, v.tr('uhrRead', { u: v.fmt.num(s.unt, 1) }), orange) + 2;
  y = say(v, v.hide ? v.tr('uhrHidden') : v.tr('uhrAge', { t: v.fmt.num(age, 1) }), x, y, w, { size: f.narrow ? 16 : 18, weight: 750, color: orange, gap: 3 });
  if (!v.hide) y = say(v, v.tr('uhrRange', { a: v.fmt.num(lo, 1), b: v.fmt.num(hi, 1) }), x, y, w, { size: 13.5, color: v.th.muted, gap: 8 });

  // zwei Linien sammeln Änderungen
  const fig = f.narrow ? 46 : 96;
  if (end - y > fig + (f.narrow ? 145 : r.w < 700 ? 170 : 40)) {
    stage(v, { x, y, w, h: fig }, accent);
    const x0 = x + 14;
    const x1 = x + w - 14;
    const cy = y + fig / 2;
    const dy = fig / 2 - (f.narrow ? 9 : 14);
    g.strokeStyle = withAlpha(v.th.text, 0.6);
    g.lineWidth = 3;
    g.lineCap = 'round';
    for (const dir of [-1, 1]) {
      g.beginPath();
      g.moveTo(x0, cy);
      g.quadraticCurveTo(x0 + 20, cy + dir * dy, x0 + 44, cy + dir * dy);
      g.lineTo(x1, cy + dir * dy);
      g.stroke();
      const n = Math.round((s.unt / 2) * (v.still ? 1 : s.z));
      for (let i = 0; i < n; i++) {
        const px = x0 + 44 + ((x1 - x0 - 48) * (i + 0.5)) / Math.max(1, s.unt / 2) + (seededPos(i, dir) - 0.5) * 6;
        g.beginPath();
        g.arc(px, cy + dir * dy, 4, 0, Math.PI * 2);
        g.fillStyle = v.th.series[1]!;
        g.fill();
      }
    }
    label(v, v.tr('uhrTwo'), x + w / 2, cy, { size: 11.5, color: v.th.muted, align: 'center' });
    y += fig + 8;
  }
  y = say(v, v.tr('uhrFormula'), x, y, w, { size: 13.5, weight: 700, gap: 4, maxH: end - y });
  if (!v.hide) {
    const fits = Math.abs(s.rate - calibratedRate()) < 0.02;
    if (end - y > 22) {
      badge(v, fits ? '✓' : '!', x, y + 9, fits ? v.th.series[2]! : v.th.series[1]!, 12);
      y = say(v, v.tr(fits ? 'fits' : 'fitsNot'), x + 36, y + 1, w - 36, { size: 12.5, gap: 6, maxH: end - y });
    }
  }
  y = say(v, v.tr('uhrEich'), x, y, w, { size: 12.5, color: v.th.muted, gap: 6, maxH: end - y });
  say(v, v.tr('uhrRead2'), x, y, w, { size: r.w < 700 ? 11.5 : 12.5, color: v.th.muted, maxH: end - y });
}

function ammonite(v: PanelView, x: number, y: number, r: number): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = v.th.dark ? '#b9a17a' : '#c7ac80';
  g.fill();
  g.strokeStyle = '#5c4526';
  g.lineWidth = 1.4;
  g.stroke();
  g.beginPath();
  for (let t = 0; t <= 4.4 * Math.PI; t += 0.25) {
    const rr = r * (1 - t / (4.8 * Math.PI));
    g.lineTo(x + Math.cos(t) * rr, y + Math.sin(t) * rr);
  }
  g.stroke();
  for (let i = 0; i < 9; i++) {
    const t = (i / 9) * Math.PI * 2;
    g.beginPath();
    g.moveTo(x + Math.cos(t) * r * 0.6, y + Math.sin(t) * r * 0.6);
    g.lineTo(x + Math.cos(t + 0.3) * r, y + Math.sin(t + 0.3) * r);
    g.stroke();
  }
  g.restore();
}
