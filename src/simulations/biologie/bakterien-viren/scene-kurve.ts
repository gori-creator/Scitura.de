/** Ansicht „Wachstum“: Petrischale mit Lupe und die Kurve der lebenden Bakterien. */
import { groupThousands, mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, fit, label, loc, paragraph, split, frame, veil, handle, type PanelView } from '../../../sim-core/bio';
import { count, doubling, N0, N_MAX, phase, rate, T_END } from './model';
import { PHASE, PHASE_TEXT } from './names';
import { ball, inside, palette, rod, TAU } from './draw';

/** große Zahl in Worten der Schule: 12 800, 1,6 Mio., 1 Mrd. */
export function big(v: PanelView, x: number): string {
  if (x >= 999.5e6) return `${v.fmt.num(x / 1e9, 1)} ${T(v, 'Mrd.', 'billion')}`;
  if (x >= 999.5e3) return `${v.fmt.num(x / 1e6, x < 1e7 ? 1 : 0)} ${T(v, 'Mio.', 'million')}`;
  return groupThousands(v.fmt.num(Math.round(x), 0));
}

function dish(v: PanelView, r: Rect, t: number, temp: number): void {
  const g = v.g;
  card(v, r, v.th.series[2]);
  const top = cardTitle(v, r, T(v, 'Petrischale (Modell)', 'Petri dish (model)'), v.th.series[2]);
  const R = Math.min((r.w - 24) / 2, (r.y + r.h - top - 40) / 2);
  const cx = r.x + r.w / 2;
  const cy = top + R + 2;
  g.save();
  g.fillStyle = withAlpha('#000000', v.th.dark ? 0.35 : 0.12);
  g.beginPath();
  g.ellipse(cx, cy + 5, R, R, 0, 0, TAU);
  g.fill();
  g.restore();
  const agar = g.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
  agar.addColorStop(0, v.th.dark ? '#5d5a34' : '#fbf3c6');
  agar.addColorStop(1, v.th.dark ? '#403d22' : '#eadc92');
  g.fillStyle = agar;
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fill();
  g.strokeStyle = v.th.dark ? '#8c99aa' : '#aab6c6';
  g.lineWidth = 2;
  g.stroke();
  g.strokeStyle = withAlpha('#ffffff', v.th.dark ? 0.25 : 0.8);
  g.lineWidth = 3;
  g.beginPath();
  g.arc(cx, cy, R - 6, Math.PI * 1.05, Math.PI * 1.6);
  g.stroke();
  // Kolonien wachsen mit der Zahl; auch nach dem Absterben bleiben sie zu sehen
  const grown = t * rate(temp) > 16 ? N_MAX : count(t, temp);
  const f = Math.max(0, Math.log10(grown / N0) / Math.log10(N_MAX / N0));
  const rnd = seededRandom(11);
  let seen = 0;
  for (let i = 0; i < 22; i++) {
    const a = i * 2.399963 + rnd() * 0.5;
    const d = Math.sqrt((i + 0.6) / 23) * (R - 16);
    const size = R * 0.11 * f ** 2.2 * (0.55 + rnd() * 0.65);
    if (size < 0.8) continue;
    seen++;
    ball(v, cx + Math.cos(a) * d, cy + Math.sin(a) * d, size, v.th.dark ? '#c9b873' : '#d8bd5c');
  }
  paragraph(v, seen && f > 0.3 ? T(v, 'Jeder Punkt: eine Kolonie aus sehr vielen Bakterien.', 'Each dot: a colony of very many bacteria.') : T(v, 'Noch ist keine Kolonie mit bloßem Auge zu sehen.', 'No colony is visible to the naked eye yet.'), r.x + 12, cy + R + 8, r.w - 24, { size: 12, color: v.th.muted, maxH: r.y + r.h - cy - R - 10 });
  lens(v, cx + R * 0.52, cy + R * 0.48, R * 0.44, t, temp);
}

/** Lupe: so sieht man einzelne Bakterien – Teilung als Film */
function lens(v: PanelView, cx: number, cy: number, R: number, t: number, temp: number): void {
  const g = v.g;
  const p = palette(v);
  const ph = phase(t, temp);
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fillStyle = v.th.dark ? '#0d131c' : '#fbfcfe';
  g.fill();
  g.clip();
  const col = mixColor(v.th.series[2]!, p.base, 0.12);
  const L = R * 0.72;
  const h = R * 0.25;
  const u = v.still ? 0.62 : (v.time / 2.6) % 1;
  if (ph === 'teilung') {
    // Strecken, einschnüren, trennen
    const len = L * (0.75 + Math.min(u, 0.75) * 0.95);
    rod(v, cx, cy, len, h, -0.35, col, { split: u < 0.35 ? 0 : u < 0.8 ? (u - 0.35) / 0.45 : 1 });
    for (const [dx, dy, a] of [
      [-0.35, -0.55, 0.6],
      [0.35, 0.55, 0.15],
      [-0.45, 0.45, -1.1],
    ] as const)
      rod(v, cx + dx * R, cy + dy * R, L * 0.65, h * 0.8, a, col, { alpha: 0.55 });
  } else if (ph === 'anlauf' || ph === 'ruhe') rod(v, cx, cy, L * (ph === 'anlauf' ? 0.9 + 0.15 * Math.sin(u * TAU) : 0.9), h, -0.35, col);
  else {
    const spots = [
      [-0.4, -0.45, 0.4],
      [0.32, -0.4, -0.8],
      [-0.05, 0, 0.1],
      [0.5, 0.2, 1.2],
      [-0.5, 0.22, -0.3],
      [0.08, 0.55, 0.5],
    ] as const;
    spots.forEach(([dx, dy, a], i) => {
      const dead = ph === 'absterben' && i % 3 !== 2;
      rod(v, cx + dx * R, cy + dy * R, L * 0.62, h * 0.8, a, dead ? v.th.muted : col, { alpha: dead ? 0.45 : 1 });
    });
  }
  g.restore();
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.lineWidth = 2.4;
  g.stroke();
  label(v, T(v, 'Lupe', 'magnified'), cx, cy - R + 11, { size: 11.5, align: 'center', color: v.th.muted, halo: true });
}

const SUP: Record<number, string> = { 2: '10²', 3: '10³', 4: '10⁴', 5: '10⁵', 6: '10⁶', 7: '10⁷', 8: '10⁸', 9: '10⁹' };

function graph(v: PanelView, r: Rect, t: number, temp: number, setT: (t: number) => void): void {
  const g = v.g;
  const c = v.th.series[0]!;
  card(v, r, c);
  const top = cardTitle(v, r, T(v, 'Lebende Bakterien (Modell)', 'Living bacteria (model)'), c, T(v, 'Wachstum (Modell)', 'Growth (model)'));
  const ph = phase(t, temp);
  const gen = doubling(temp);
  const stats: [string, string][] = [
    [T(v, 'Zeit', 'Time'), `${v.fmt.num(t, 1)} h`],
    [T(v, 'Anzahl', 'Number'), v.hide ? '?' : big(v, count(t, temp))],
    [T(v, 'Verdopplung', 'Doubling'), v.hide ? '?' : gen === null || gen > 999 ? '–' : `${v.fmt.num(Math.round(gen), 0)} min`],
  ];
  const sw = (r.w - 24) / 3;
  stats.forEach(([n, val], i) => {
    const x = r.x + 12 + i * sw;
    label(v, n, x, top + 4, { size: 11.5, color: v.th.muted });
    label(v, val, x, top + 22, { size: fit(v, val, 17, sw - 6, 700), weight: 700 });
  });
  const textH = Math.min(64, r.h * 0.2);
  const left = r.x + 42;
  const right = r.x + r.w - 16;
  const yTop = top + 44;
  const bottom = r.y + r.h - textH - 40;
  const X = (x: number) => left + (x / T_END) * (right - left);
  const Y = (n: number) => bottom - ((Math.log10(n) - 2) / 7) * (bottom - yTop - 12);
  // Abschnitte als Streifen
  const speed = rate(temp);
  if (!v.hide && speed > 0) {
    const ends = [1, 8.75, 16, Infinity].map((u) => Math.min(T_END, u / speed));
    let from = 0;
    (['anlauf', 'teilung', 'stillstand', 'absterben'] as const).forEach((k, i) => {
      const to = ends[i]!;
      if (to <= from) return;
      g.fillStyle = withAlpha(v.th.series[i]!, k === ph ? (v.th.dark ? 0.22 : 0.14) : 0.06);
      g.fillRect(X(from), yTop, X(to) - X(from), bottom - yTop);
      const name = loc(v, PHASE[k]);
      const size = fit(v, name, 11.5, X(to) - X(from) - 4);
      if (X(to) - X(from) > name.length * 5.6) label(v, name, (X(from) + X(to)) / 2, bottom - 9, { size, align: 'center', color: v.th.muted, halo: true });
      from = to;
    });
  }
  g.strokeStyle = v.th.grid;
  g.lineWidth = 1;
  for (let e = 2; e <= 9; e++) {
    const y = Y(10 ** e);
    g.beginPath();
    g.moveTo(left, y);
    g.lineTo(right, y);
    g.stroke();
    if (bottom - yTop > 130 || e % 2 === 1) label(v, SUP[e]!, left - 5, y, { size: 12, align: 'right', color: v.th.muted });
  }
  for (let x = 0; x <= T_END; x += 4) {
    g.beginPath();
    g.moveTo(X(x), bottom);
    g.lineTo(X(x), bottom + 4);
    g.strokeStyle = v.th.axis;
    g.stroke();
    label(v, `${x}`, X(x), bottom + 13, { size: 12, align: 'center', color: v.th.muted });
  }
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(left, yTop);
  g.lineTo(left, bottom);
  g.lineTo(right + 3, bottom);
  g.stroke();
  label(v, T(v, 'Stunden', 'hours'), right, bottom + 28, { size: 11.5, align: 'right', color: v.th.muted });
  if (v.hide) veil(v, { x: left + 8, y: yTop + 6, w: right - left - 16, h: bottom - yTop - 14 }, T(v, 'Wie verläuft die Kurve?', 'How does the curve run?'));
  else {
    for (const [to, color, width] of [
      [T_END, withAlpha(c, 0.35), 2],
      [t, c, 3],
    ] as const) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.lineJoin = 'round';
      g.beginPath();
      for (let i = 0; i <= 240; i++) {
        const x = (i / 240) * to;
        g[i ? 'lineTo' : 'moveTo'](X(x), Y(count(x, temp)));
      }
      g.stroke();
    }
  }
  const a = { left, right, top: yTop, bottom, X, Y, invX: (px: number) => ((px - left) / (right - left)) * T_END };
  handle(v, a, t, v.hide ? null : count(t, temp), c);
  v.grab('t', { x: left - 10, y: yTop - 4, w: right - left + 20, h: bottom - yTop + 24 }, (px) => setT(Math.round(Math.min(T_END, Math.max(0, a.invX(px))) * 4) / 4));
  const text = v.hide ? T(v, `Temperatur: ${v.fmt.num(temp, 0)} °C. In welcher Phase ist die Kultur?`, `Temperature: ${v.fmt.num(temp, 0)} °C. Which phase is the culture in?`) : `${v.fmt.num(temp, 0)} °C · ${loc(v, PHASE[ph])}: ${loc(v, PHASE_TEXT[ph])}`;
  roundRect(g, r.x + 8, bottom + 38, r.w - 16, r.y + r.h - bottom - 46, 8);
  g.fillStyle = withAlpha(c, v.th.dark ? 0.14 : 0.07);
  g.fill();
  paragraph(v, text, r.x + 16, bottom + 43, r.w - 32, { size: 12.5, maxH: r.y + r.h - bottom - 52 });
}

export function drawGrowth(v: PanelView, r: Rect, t: number, temp: number, setT: (t: number) => void): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.4, 0.42);
  inside(v, a, () => dish(v, a, v.hide ? 0 : t, temp));
  // `handle` bekommt Werte, die Achse ist logarithmisch
  inside(v, b, () => graph(v, b, t, temp, setT));
}
