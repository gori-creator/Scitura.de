/** Ansicht „Zufall und Alter“: Kurve (1 − e^(−u·a))^k und hundert Modell-Zellfamilien. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, curve, fit, frame, handle, label, photo, paragraph, split, T, veil, type PanelView } from '../../../sim-core/bio';
import { odd } from './draw';
import { AGE_MAX, ceilPercent, families, FIELDS, full, share } from './model';

/** Fotos als Beispiele, sonst gezeichnet */
function cause(v: PanelView, key: 'aschenbecher' | 'sonnencreme', r: Rect): void {
  if (photo(v, key, r)) return;
  const g = v.g;
  const s = Math.min(r.w, r.h * 1.4);
  const cx = r.x + r.w / 2;
  const base = r.y + r.h;
  if (key === 'aschenbecher') {
    g.beginPath();
    g.ellipse(cx, base - s * 0.2, s * 0.42, s * 0.17, 0, 0, Math.PI * 2);
    g.fillStyle = withAlpha(v.th.muted, 0.35);
    g.fill();
    g.strokeStyle = v.th.muted;
    g.lineWidth = 2;
    g.stroke();
    roundRect(g, cx - s * 0.22, base - s * 0.25, s * 0.3, s * 0.08, 3);
    g.fillStyle = v.th.series[3]!;
    g.fill();
  } else {
    roundRect(g, cx - s * 0.17, base - r.h * 0.85, s * 0.34, r.h * 0.72, 6);
    g.fillStyle = v.th.series[3]!;
    g.fill();
    roundRect(g, cx - s * 0.11, base - r.h * 0.13, s * 0.22, r.h * 0.13, 3);
    g.fillStyle = v.th.muted;
    g.fill();
  }
}

function plot(v: PanelView, r: Rect, k: number, rate: number, age: number, move: (a: number) => void): void {
  const top = share(k, AGE_MAX, rate) * 100;
  const y1 = ceilPercent(top);
  const ax = chart(v, r, {
    title: k === 1 ? T(v, 'Anteil mit der einen Veränderung', 'Share with the one change') : T(v, `Anteil mit allen ${k} Veränderungen`, `Share with all ${k} changes`),
    short: k === 1 ? T(v, 'Eine Veränderung', 'One change') : T(v, `Alle ${k} Veränderungen`, `All ${k} changes`),
    accent: odd(v),
    x1: AGE_MAX,
    y1,
    xTicks: [0, 20, 40, 60, 80],
    yTicks: y1 === 5 ? [0, 1, 2, 3, 4, 5] : [0, y1 / 4, y1 / 2, (3 * y1) / 4, y1],
    xLabel: T(v, 'Alter in Jahren', 'age in years'),
    yLabel: T(v, 'Anteil in % (Modell)', 'share in % (model)'),
  });
  if (v.hide) veil(v, { x: ax.left + 6, y: ax.top, w: ax.right - ax.left - 10, h: ax.bottom - ax.top - 6 }, T(v, 'Lösung verdeckt', 'answer hidden'));
  else {
    if (rate > 1) curve(v, ax, AGE_MAX, (a) => share(k, a, 1) * 100, v.th.series[2]!, { dash: [6, 5], width: 2 });
    curve(v, ax, AGE_MAX, (a) => share(k, a, rate) * 100, odd(v), { fill: true });
    if (rate > 1) {
      const y = ax.top + 10;
      label(v, T(v, 'gestrichelt: ohne zusätzliche Belastung', 'dashed: without extra load'), ax.left + 8, y, { size: fit(v, T(v, 'gestrichelt: ohne zusätzliche Belastung', 'dashed: without extra load'), 12, ax.right - ax.left - 16), color: v.th.series[2], halo: true });
    }
  }
  handle(v, ax, age, v.hide ? null : share(k, age, rate) * 100, odd(v));
  v.grab('age', { x: ax.left - 12, y: ax.top - 8, w: ax.right - ax.left + 24, h: ax.bottom - ax.top + 24 }, (x) => move(Math.round(Math.max(0, Math.min(AGE_MAX, ax.invX(x))))));
}

function grid(v: PanelView, r: Rect, k: number, rate: number, age: number): void {
  const g = v.g;
  card(v, r, v.th.series[4]!);
  let y = cardTitle(v, r, T(v, `${FIELDS} Zellfamilien im Modell`, `${FIELDS} cell families in the model`), v.th.series[4]!, T(v, `${FIELDS} Zellfamilien`, `${FIELDS} cell families`));
  const x = r.x + 14;
  const w = r.w - 28;
  const end = r.y + r.h - 10;
  const fam = families(k, age, rate);
  const count = full(fam);
  const extra = Math.min(70, Math.max(46, (end - y) * 0.18));
  const textH = 58;
  const size = Math.max(12, Math.min(w / 10, (end - y - extra - textH - 12) / 10));
  const gx = r.x + (r.w - size * 10) / 2;
  const cols = k <= 1 ? 1 : k <= 4 ? 2 : 3;
  const rows = Math.ceil(k / cols);
  fam.forEach((steps, i) => {
    const fx = gx + (i % 10) * size;
    const fy = y + Math.floor(i / 10) * size;
    const all = !v.hide && steps.every(Boolean);
    roundRect(g, fx + 1, fy + 1, size - 2, size - 2, Math.min(8, size * 0.28));
    g.fillStyle = all ? odd(v) : withAlpha(v.th.series[0]!, v.th.dark ? 0.24 : 0.14);
    g.fill();
    const dx = (size - 4) / cols;
    const dy = (size - 4) / rows;
    const rad = Math.min(dx, dy) * 0.32;
    steps.forEach((hit, j) => {
      g.beginPath();
      g.arc(fx + 2 + (j % cols) * dx + dx / 2, fy + 2 + Math.floor(j / cols) * dy + dy / 2, rad, 0, Math.PI * 2);
      if (v.hide) {
        g.fillStyle = withAlpha(v.th.text, 0.14);
        g.fill();
        return;
      }
      g.fillStyle = all ? '#ffffff' : hit ? odd(v) : withAlpha(v.th.text, 0.16);
      g.fill();
    });
  });
  y += size * 10 + 6;
  const line1 = v.hide ? T(v, 'Alle Schritte: ? von 100', 'All steps: ? of 100') : T(v, `Alle Schritte: ${count} von 100 (in diesem Bild)`, `All steps: ${count} of 100 (in this picture)`);
  label(v, line1, r.x + r.w / 2, y + 8, { size: fit(v, line1, 14, w, 700), weight: 700, align: 'center', color: odd(v) });
  const line2 = v.hide ? T(v, 'Punkte: je eine nötige Veränderung', 'Dots: one needed change each') : T(v, `Im Mittel bei ${age} Jahren: ${v.fmt.num(share(k, age, rate) * 100, 1)} %`, `On average at age ${age}: ${v.fmt.num(share(k, age, rate) * 100, 1)} %`);
  label(v, line2, r.x + r.w / 2, y + 27, { size: fit(v, line2, 13, w), align: 'center' });
  y += 40;
  const h = end - y;
  if (h < 30) return;
  const note =
    rate > 1
      ? T(v, 'Zusätzliche Belastung, etwa Tabakrauch oder viel UV-Licht, erhöht im Modell die Zahl der Fehler.', 'Extra load, such as tobacco smoke or much UV light, raises the number of errors in the model.')
      : T(v, 'Auch ohne zusätzliche Belastung entstehen Fehler. Krebs ist keine Frage von Schuld.', 'Errors arise even without extra load. Cancer is not a question of blame.');
  const pw = rate > 1 ? Math.min(w * 0.34, h * 1.9) : 0;
  if (pw > 0) {
    cause(v, 'aschenbecher', { x, y: y + 2, w: pw * 0.66, h: h - 4 });
    cause(v, 'sonnencreme', { x: x + pw * 0.66 + 4, y: y + 2, w: pw * 0.3, h: h - 4 });
  }
  const tx = x + (pw > 0 ? pw + 10 : 0);
  paragraph(v, note, tx, y + 2, w - (tx - x), { size: 12.5, color: v.th.muted, maxH: h - 2 });
}

export function drawAlter(v: PanelView, r: Rect, k: number, rate: number, age: number, move: (a: number) => void): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.54, 0.42);
  plot(v, a, k, rate, age, move);
  grid(v, b, k, rate, age);
}
