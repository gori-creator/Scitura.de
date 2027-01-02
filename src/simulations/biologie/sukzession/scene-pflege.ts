/** Pflegen oder laufen lassen: eine Wiese mit 0 bis 3 Schnitten je Jahr. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chipRow, cover as coverImg, fit, frame, L, label, loc, meter, paragraph, split, T, type PanelView } from '../../../sim-core/bio';
import { birch, bush, flower, grass, pal } from './draw';
import { sky } from './landscape';
import { GOALS, meadow, reaches, YEARS, type Goal } from './model';
import { GOAL_NAMES } from './names';

export function meadowScene(v: PanelView, r: Rect, m: number, j: number): void {
  const g = v.g;
  const p = pal(v.th);
  const ground = r.y + r.h * 0.8;
  const H = Math.min(ground - r.y, r.w * 0.8);
  const w = meadow(m, j);
  const sway = (i: number) => (v.still ? 0 : Math.sin(v.time * 1.4 + i) * H * 0.008);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.clip();
  sky(v, p, r, ground);
  const soil = g.createLinearGradient(0, ground, 0, r.y + r.h);
  soil.addColorStop(0, p.humus);
  soil.addColorStop(1, p.soil);
  g.fillStyle = soil;
  g.fillRect(r.x, ground, r.w, r.h);
  const q = seededRandom(17);
  const wide = Math.max(1, r.w / H);
  // Gehölze hinten: Birken und Sträucher
  const trees = Math.round(w.gehoelze * 5 * wide);
  for (let i = 0; i < trees; i++) {
    const x = r.x + ((i + 0.2 + q() * 0.6) / trees) * r.w;
    const grow = Math.min(1, j / YEARS);
    if (i % 2) birch(g, p, x, ground, H * (0.3 + 0.5 * grow) * (0.85 + q() * 0.3), 40 + i, sway(i));
    else bush(g, p, x, ground + 1, H * (0.16 + 0.2 * grow) * (0.85 + q() * 0.3), 60 + i);
  }
  const height = [0.17, 0.17, 0.12, 0.065][Math.max(0, Math.min(3, Math.round(m)))]!;
  const tufts = Math.round(w.graeser * 42 * wide);
  for (let i = 0; i < tufts; i++) grass(g, i % 3 ? p.leaf : p.leafLight, r.x + ((i + q()) / tufts) * r.w, ground + 2 + q() * 4, H * height * (0.75 + q() * 0.5), sway(i), 6);
  const flowers = Math.round(w.blumen * 26 * wide);
  const colors = [p.white, p.yellow, p.pink, p.red, v.th.series[4]!];
  for (let i = 0; i < flowers; i++) flower(g, p, r.x + ((i + 0.15 + q() * 0.7) / flowers) * r.w, ground + 3 + q() * 5, H * height * (0.85 + q() * 0.65), colors[i % colors.length]!, i % colors.length === 1 ? p.straw : p.yellow, sway(i + 2));
  g.restore();
}

const MOWS = [0, 1, 2, 3] as const;

export function drawCare(v: PanelView, r: Rect, m: number, goal: Goal, j: number, set: (j: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.62, 0.46);
  card(v, a);
  const chips = MOWS.map((n) => ({ id: `mahd-${n}`, name: L(`${n}× mähen`, `mow ${n}×`), on: n === m, color: v.th.series[2]! }));
  const y0 = cardTitle(v, a, T(v, `Nach ${j} Jahren`, `After ${j} years`));
  chipRow(v, a.x + 12, y0 - 2, a.w - 24, chips, 4);
  const top = y0 + 40;
  const sliderY = a.y + a.h - 28;
  meadowScene(v, { x: a.x + 12, y: top, w: a.w - 24, h: sliderY - top - 14 }, m, j);
  const sx = a.x + 24;
  const sw = a.w - 48;
  roundRect(g, sx, sliderY - 3, sw, 6, 3);
  g.fillStyle = withAlpha(v.th.text, 0.14);
  g.fill();
  roundRect(g, sx, sliderY - 3, Math.max(6, (j / YEARS) * sw), 6, 3);
  g.fillStyle = v.th.series[2]!;
  g.fill();
  g.beginPath();
  g.arc(sx + (j / YEARS) * sw, sliderY, 9, 0, Math.PI * 2);
  g.fillStyle = v.th.series[2]!;
  g.fill();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 2.5;
  g.stroke();
  label(v, T(v, 'heute', 'today'), sx, sliderY + 17, { size: 11.5, color: v.th.muted });
  label(v, T(v, '30 Jahre', '30 years'), sx + sw, sliderY + 17, { size: 11.5, align: 'right', color: v.th.muted });
  v.grab('jahre', { x: sx - 14, y: sliderY - 18, w: sw + 28, h: 36 }, (px) => set(Math.round(Math.min(1, Math.max(0, (px - sx) / sw)) * YEARS)));

  card(v, b);
  const y1 = cardTitle(v, b, T(v, 'Dein Ziel', 'Your goal'));
  const goals = GOALS.map((k) => ({ id: `ziel-${k}`, name: GOAL_NAMES[k], on: k === goal, color: v.th.series[0]! }));
  const cols = f.narrow ? 2 : 1;
  const ch = chipRow(v, b.x + 12, y1 - 2, b.w - 24, goals, cols);
  let y = y1 + ch + 6;
  const w = meadow(m, j);
  const names = [T(v, 'Blumen', 'flowers'), T(v, 'Gräser', 'grasses'), T(v, 'Gehölze', 'woody plants')];
  const vals = [w.blumen, w.graeser, w.gehoelze];
  const colors = [v.th.series[4]!, v.th.series[2]!, v.th.series[3]!];
  const thumbH = f.narrow ? 46 : 52;
  const thumbY = b.y + b.h - thumbH - 22;
  if (f.narrow) {
    const mw = (b.w - 52) / 3;
    names.forEach((n, i) => meter(v, b.x + 14 + i * (mw + 12), y, mw, n, `${Math.round(vals[i]! * 100)} %`, v.hide ? null : vals[i]!, colors[i]!));
    y += 38;
  } else {
    names.forEach((n, i) => meter(v, b.x + 14, y + i * 38, b.w - 28, n, `${Math.round(vals[i]! * 100)} %`, v.hide ? null : vals[i]!, colors[i]!));
    y += 3 * 38 + 4;
  }
  const end = reaches(m, goal);
  const msg = v.hide
    ? T(v, 'Passt diese Pflege zum Ziel?', 'Does this care fit the goal?')
    : end
      ? T(v, `Nach 30 Jahren passt das zum Ziel „${loc(v, GOAL_NAMES[goal])}“.`, `After 30 years this fits the goal “${loc(v, GOAL_NAMES[goal])}”.`)
      : T(v, `Nach 30 Jahren passt das weniger zum Ziel „${loc(v, GOAL_NAMES[goal])}“.`, `After 30 years this fits the goal “${loc(v, GOAL_NAMES[goal])}” less well.`);
  paragraph(v, msg, b.x + 14, y, b.w - 28, { size: 13, maxH: thumbY - y - 20 });
  // Vergleich: heute und alle vier Pflegeweisen nach 30 Jahren
  label(v, T(v, 'Vergleich nach 30 Jahren', 'Comparison after 30 years'), b.x + 14, thumbY - 10, { size: 12, color: v.th.muted });
  const gap = 5;
  const tw = (b.w - 24 - 4 * gap) / 5;
  for (let i = 0; i < 5; i++) {
    const q: Rect = { x: b.x + 12 + i * (tw + gap), y: thumbY, w: tw, h: thumbH };
    if (i === 0) {
      if (!coverImg(v, 'wiese', q, 7)) meadowScene(v, q, 2, 0);
    } else {
      meadowScene(v, q, i - 1, YEARS);
      if (i - 1 === m) {
        roundRect(g, q.x - 1.5, q.y - 1.5, q.w + 3, q.h + 3, 8);
        g.strokeStyle = v.th.series[2]!;
        g.lineWidth = 3;
        g.stroke();
      }
      v.hit(`mahd-${i - 1}`, q);
    }
    const cap = i === 0 ? T(v, 'Start', 'start') : `${i - 1}×`;
    label(v, cap, q.x + tw / 2, thumbY + thumbH + 11, { size: fit(v, cap, 11.5, tw), align: 'center', color: v.th.muted });
  }
}
