/** Oben und unten: Keimling kippen oder drehen, Stärkekörner in der Wurzelspitze, Topf zum Vergleich. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, frame, label, photo, T, veil, type PanelView } from '../../../sim-core/bio';
import { arrow, colors, leaf, lines, pot, spine, tag, tube } from './draw';

export interface GravityState {
  /** Kippwinkel in Grad (0 bis 180) */
  tilt: number;
  rot: boolean;
  /** Fortschritt der Krümmung 0 bis 1 */
  k: number;
  /** aktueller Drehwinkel (Drehscheibe), sonst `tilt` */
  angle: number;
}

function seedling(v: PanelView, r: Rect, s: GravityState, set: (tilt: number) => void): void {
  const g = v.g;
  const c = colors(v);
  card(v, r);
  const yt = cardTitle(v, r, s.rot ? T(v, 'Keimling auf der Drehscheibe', 'Seedling on the rotating disc') : T(v, 'Keimling kippen', 'Tilt the seedling'));
  const cx = r.x + r.w / 2;
  const cy = (yt + r.y + r.h - 34) / 2;
  const R = Math.min(r.w / 2 - 16, (r.y + r.h - 34 - yt) / 2 - 4);
  // Scheibe mit feuchtem Papier
  const gr = g.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
  gr.addColorStop(0, withAlpha(c.water, 0.1));
  gr.addColorStop(1, withAlpha(c.water, 0.22));
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.lineWidth = 3;
  g.stroke();
  const a = (s.angle * Math.PI) / 180;
  const shown = v.hide ? 0 : s.k;
  const bend = s.rot ? 0 : -s.tilt * shown;
  const len = R * 0.66;
  // Achsen beginnen am Samen: Spross zeigt im Keimling nach oben (Richtung = Kippwinkel), Wurzel nach unten
  const sx = cx;
  const sy = cy;
  const root = spine(sx, sy, s.angle + 180, len, bend, 0.35, 0.9);
  const shoot = spine(sx, sy, s.angle, len, bend, 0.25, 0.9);
  tube(v, root, 10, 4, c.root);
  tube(v, shoot, 11, 8, c.pale);
  const e = shoot[shoot.length - 1]!;
  leaf(v, e.x, e.y, e.a - 58, len * 0.28, len * 0.16, c.leaf);
  leaf(v, e.x, e.y, e.a + 58, len * 0.28, len * 0.16, c.leaf);
  // Wurzelhaare
  const rr = seededRandom(5);
  g.strokeStyle = withAlpha(c.root, 0.9);
  g.lineWidth = 1;
  for (let i = 8; i < 30; i += 2) {
    const p = root[i]!;
    const n = (p.a * Math.PI) / 180;
    for (const f of [-1, 1]) {
      g.beginPath();
      g.moveTo(p.x + Math.cos(n) * 3 * f, p.y + Math.sin(n) * 3 * f);
      g.lineTo(p.x + Math.cos(n) * (10 + rr() * 6) * f, p.y + Math.sin(n) * (10 + rr() * 6) * f);
      g.stroke();
    }
  }
  // Same
  g.save();
  g.translate(sx, sy);
  g.rotate(a);
  g.beginPath();
  g.ellipse(0, 0, 17, 13, 0, 0, Math.PI * 2);
  const seed = g.createRadialGradient(-5, -5, 2, 0, 0, 18);
  seed.addColorStop(0, '#f0d7a0');
  seed.addColorStop(1, '#9a6c30');
  g.fillStyle = seed;
  g.fill();
  g.restore();
  // Schwerkraft
  const gx = cx + R * 0.78;
  const gy = cy - R * 0.55;
  arrow(v, gx, gy, gx, gy + R * 0.4, v.th.text, 3);
  label(v, 'g', gx + 10, gy + R * 0.2, { size: 14, weight: 700 });
  const tip = root[root.length - 1]!;
  tag(v, r, tip.x, Math.max(yt + 14, Math.min(r.y + r.h - 46, tip.y + (Math.cos((tip.a * Math.PI) / 180) > 0 ? -18 : 20))), T(v, 'Wurzel', 'root'), c.orange, 12.5);
  tag(v, r, e.x, Math.max(yt + 14, Math.min(r.y + r.h - 46, e.y + (Math.cos((e.a * Math.PI) / 180) > 0 ? -len * 0.3 - 8 : len * 0.3 + 8))), T(v, 'Spross', 'shoot'), c.green, 12.5);
  label(v, s.rot ? T(v, 'Die Scheibe dreht sich langsam.', 'The disc rotates slowly.') : T(v, `Gekippt um ${s.tilt}°`, `Tilted by ${s.tilt}°`), cx, r.y + r.h - 16, { size: 13.5, weight: 700, align: 'center' });
  v.grab('tilt', { x: r.x, y: yt, w: r.w, h: r.y + r.h - yt - 30 }, (px, py) => set(Math.round(Math.abs((Math.atan2(px - cx, cy - py) * 180) / Math.PI) / 5) * 5));
}

function tipZoom(v: PanelView, r: Rect, s: GravityState): void {
  const g = v.g;
  const c = colors(v);
  card(v, r, c.orange);
  const yt = cardTitle(v, r, T(v, 'Lupe: Wurzelspitze', 'Magnifier: root tip'), c.orange, T(v, 'Wurzelspitze', 'Root tip'));
  const narrow = r.w < 300;
  const h = r.y + r.h - yt - 8;
  const rad = Math.min(narrow ? r.w * 0.22 : r.w * 0.24, h / 2 - 2);
  const cx = r.x + 14 + rad;
  const cy = yt + h / 2;
  g.save();
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.fillStyle = withAlpha(c.root, 0.35);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 2.5;
  g.stroke();
  g.clip();
  // vier Zellen, mit der Wurzel gedreht; Körner liegen unten (Schwerkraft) bzw. verteilt
  const a = (s.angle * Math.PI) / 180;
  const cell = rad * 0.72;
  const rr = seededRandom(11);
  for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
    const ux = (i * cell) / 2;
    const uy = (j * cell) / 2;
    const x = cx + ux * Math.cos(a) - uy * Math.sin(a);
    const y = cy + ux * Math.sin(a) + uy * Math.cos(a);
    g.save();
    g.translate(x, y);
    g.rotate(a);
    roundRect(g, -cell / 2 + 2, -cell / 2 + 2, cell - 4, cell - 4, 8);
    g.fillStyle = withAlpha(c.green, 0.12);
    g.fill();
    g.strokeStyle = c.wood;
    g.lineWidth = 2;
    g.stroke();
    g.restore();
    for (let n = 0; n < 5; n++) {
      // bei der Drehscheibe verteilt; sonst sinken die Körner mit der Zeit auf den Boden der Zelle
      const ox = (rr() - 0.5) * cell * 0.5;
      const oy = (rr() - 0.5) * cell * 0.5;
      const sink = s.rot ? 0 : Math.min(1, s.k * 1.6);
      const gx = x + ox * (1 - sink * 0.35);
      const gy = y + oy * (1 - sink) + sink * cell * (0.3 - Math.abs(ox) / cell / 3);
      g.beginPath();
      g.arc(gx, gy, cell * 0.075, 0, Math.PI * 2);
      g.fillStyle = v.th.dark ? '#f1efe6' : '#8a6d3b';
      g.fill();
    }
  }
  g.restore();
  const tx = cx + rad + 12;
  const tw = r.x + r.w - tx - 10;
  lines(
    v,
    s.rot
      ? [T(v, 'Die Stärkekörner kommen nie zur Ruhe.', 'The starch grains never settle.'), T(v, 'Kein Unten: Wurzel und Spross wachsen gerade weiter.', 'No fixed “down”: root and shoot grow straight on.')]
      : v.hide
        ? [T(v, 'Stärkekörner sinken nach unten.', 'Starch grains sink to the bottom.')]
        : [T(v, 'Stärkekörner sinken nach unten.', 'Starch grains sink to the bottom.'), T(v, 'Dadurch sammelt sich an der Unterseite mehr Auxin.', 'As a result more auxin collects on the lower side.')],
    tx,
    yt + 4,
    tw,
    r.y + r.h - 8,
    13,
  );
}

function compare(v: PanelView, r: Rect, s: GravityState): void {
  const g = v.g;
  const c = colors(v);
  card(v, r, c.green);
  const yt = cardTitle(v, r, T(v, 'Mehr Auxin unten: Was folgt?', 'More auxin below: what follows?'), c.green, T(v, 'Auxin unten', 'Auxin below'));
  if (v.hide) {
    veil(v, { x: r.x + 10, y: yt, w: r.w - 20, h: r.y + r.h - yt - 8 }, T(v, 'Wohin biegen Wurzel und Spross?', 'Which way do root and shoot bend?'));
    return;
  }
  const pw = Math.min(110, r.w * 0.28);
  const px = r.x + r.w - pw / 2 - 12;
  const h = r.y + r.h - yt - 10;
  // Topf gekippt, der Spross richtet sich wieder auf
  const size = Math.min(pw, h * 0.55);
  const bx = px - size * 0.1;
  const by = r.y + r.h - size * 0.62 - 6;
  const a = (Math.min(90, s.tilt) * Math.PI) / 180;
  g.save();
  g.translate(bx, by);
  g.rotate(a);
  if (!photo(v, 'pot', { x: -size * 0.38, y: -size * 0.32, w: size * 0.76, h: size * 0.64 })) pot(v, 0, -size * 0.28, size * 0.66, size * 0.55);
  g.restore();
  const top = { x: bx + Math.sin(a) * size * 0.28, y: by - Math.cos(a) * size * 0.28 };
  const up = s.rot ? 0 : Math.min(90, s.tilt) * s.k;
  const pts = spine(top.x, top.y, Math.min(90, s.tilt), Math.min(size * 0.72, (top.y - yt) * 0.85), -up, 0.1, 0.8);
  tube(v, pts, 6, 4, c.pale);
  const e = pts[pts.length - 1]!;
  leaf(v, e.x, e.y, e.a - 55, size * 0.2, size * 0.12, c.leaf);
  leaf(v, e.x, e.y, e.a + 55, size * 0.2, size * 0.12, c.leaf);
  lines(
    v,
    [
      T(v, 'Wurzel: Unten hemmt Auxin die Streckung. Sie biegt nach unten.', 'Root: below, auxin slows stretching. It bends down.'),
      T(v, 'Spross: Unten fördert Auxin die Streckung. Er biegt nach oben.', 'Shoot: below, auxin speeds up stretching. It bends up.'),
      T(v, 'Auch ein gekippter Blumentopf zeigt das nach einiger Zeit.', 'A tipped flower pot shows this too after a while.'),
    ],
    r.x + 14,
    yt + 2,
    r.w - pw - 34,
    r.y + r.h - 8,
    13,
  );
}

export function drawGravity(v: PanelView, r: Rect, s: GravityState, set: (tilt: number) => void): void {
  const f = frame(r);
  const x = r.x + f.pad;
  const y = r.y + f.pad;
  const W = r.w - 2 * f.pad;
  const H = r.h - 2 * f.pad;
  if (f.narrow) {
    const a = Math.round(H * 0.45);
    const b = Math.round(H * 0.25);
    seedling(v, { x, y, w: W, h: a }, s, set);
    tipZoom(v, { x, y: y + a + f.gap, w: W, h: b }, s);
    compare(v, { x, y: y + a + b + 2 * f.gap, w: W, h: H - a - b - 2 * f.gap }, s);
    return;
  }
  const a = Math.round((W - f.gap) * 0.55);
  const b = Math.round((H - f.gap) * 0.46);
  seedling(v, { x, y, w: a, h: H }, s, set);
  tipZoom(v, { x: x + a + f.gap, y, w: W - a - f.gap, h: b }, s);
  compare(v, { x: x + a + f.gap, y: y + b + f.gap, w: W - a - f.gap, h: H - b - f.gap }, s);
}
