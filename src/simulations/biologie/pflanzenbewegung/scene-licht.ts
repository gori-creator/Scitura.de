/** Zum Licht: Lampe um den Keimling ziehen, Zellen beider Seiten messen, Kresse vergleichen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, frame, label, photo, T, veil, type PanelView } from '../../../sim-core/bio';
import { growth, ZONE, type Growth } from './model';
import { arrow, colors, leaf, lines, pot, spine, tube } from './draw';

function scene(v: PanelView, r: Rect, w: number, t: number, set: (w: number) => void): void {
  const g = v.g;
  const c = colors(v);
  card(v, r);
  const yt = cardTitle(v, r, T(v, 'Keimling und Lampe', 'Seedling and lamp'));
  const cx = r.x + r.w / 2;
  const potH = Math.min(70, r.h * 0.14);
  const potW = potH * 1.6;
  const base = r.y + r.h - potH - 40;
  const R = Math.max(80, Math.min(r.w / 2 - 34, (base - yt - 30) / 1.5));
  const len = Math.min(R * 0.88, (base - yt - 40) * 0.6) * (0.86 + 0.018 * t);
  const oy = base - R * 0.5;
  const lamp = { x: cx + R * Math.sin((w * Math.PI) / 180), y: oy - R * Math.cos((w * Math.PI) / 180) };
  // Bahn der Lampe
  g.save();
  g.strokeStyle = withAlpha(v.th.muted, 0.5);
  g.setLineDash([3, 6]);
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(cx, oy, R, Math.PI, Math.PI * 2);
  g.stroke();
  g.restore();
  // Lichtkegel
  const a = Math.atan2(oy - lamp.y, cx - lamp.x);
  const gr = g.createRadialGradient(lamp.x, lamp.y, 8, lamp.x, lamp.y, R * 1.15);
  gr.addColorStop(0, withAlpha(c.light, v.th.dark ? 0.38 : 0.6));
  gr.addColorStop(1, withAlpha(c.light, 0.04));
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(lamp.x, lamp.y);
  g.arc(lamp.x, lamp.y, R * 1.1, a - 0.34, a + 0.34);
  g.closePath();
  g.fill();
  pot(v, cx, base, potW, potH);
  const gz = v.hide ? growth(w, 0) : growth(w, t);
  const pts = spine(cx, base - 3, 0, len, gz.angle, 0.3, 0.92);
  tube(v, pts, 13, 10, c.pale);
  const tip = pts[pts.length - 1]!;
  leaf(v, tip.x, tip.y, tip.a - 62, len * 0.24, len * 0.13, c.leaf);
  leaf(v, tip.x, tip.y, tip.a + 62, len * 0.24, len * 0.13, c.leaf);
  // Strahlen
  for (const o of [-0.16, 0.16]) {
    const d = a + o;
    arrow(v, lamp.x + Math.cos(d) * 30, lamp.y + Math.sin(d) * 30, lamp.x + Math.cos(d) * R * 0.44, lamp.y + Math.sin(d) * R * 0.44, withAlpha(c.orange, 0.9), 2);
  }
  // Lampe
  g.save();
  g.translate(lamp.x, lamp.y);
  g.rotate(a - Math.PI / 2);
  g.shadowColor = c.light;
  g.shadowBlur = 18;
  g.beginPath();
  g.arc(0, 8, 10, 0, Math.PI * 2);
  g.fillStyle = c.light;
  g.fill();
  g.shadowBlur = 0;
  const sh = g.createLinearGradient(-22, 0, 22, 0);
  sh.addColorStop(0, '#9aa7bb');
  sh.addColorStop(0.4, '#6d7a90');
  sh.addColorStop(1, '#424c5e');
  g.fillStyle = sh;
  g.beginPath();
  g.moveTo(-23, 9);
  g.quadraticCurveTo(-18, -20, 0, -20);
  g.quadraticCurveTo(18, -20, 23, 9);
  g.closePath();
  g.fill();
  g.restore();
  v.grab('lamp', { x: r.x, y: yt, w: r.w, h: base - yt }, (px, py) => set(Math.round(Math.max(-90, Math.min(90, (Math.atan2(px - cx, Math.max(0, oy - py)) * 180) / Math.PI)) / 5) * 5));
  // Maßzahl unter dem Topf
  const deg = Math.round(Math.abs(gz.angle));
  const s = v.hide
    ? T(v, 'Krümmung: ?', 'Bend: ?')
    : deg === 0
      ? T(v, 'Keine Krümmung', 'No bending')
      : T(v, `Krümmung ${deg}° nach ${gz.angle > 0 ? 'rechts' : 'links'}`, `Bends ${deg}° to the ${gz.angle > 0 ? 'right' : 'left'}`);
  label(v, s, cx, r.y + r.h - 18, { size: 14, weight: 700, align: 'center' });
}

function cells(v: PanelView, r: Rect, w: number, gz: Growth): void {
  const g = v.g;
  const c = colors(v);
  card(v, r, c.green);
  const yt = cardTitle(v, r, T(v, 'Lupe: Zellen beider Seiten', 'Magnifier: cells on both sides'), c.green, T(v, 'Zellen beider Seiten', 'Cells on both sides'));
  const inner = { x: r.x + 10, y: yt, w: r.w - 20, h: r.y + r.h - yt - 8 };
  if (v.hide) {
    veil(v, inner, T(v, 'Welche Seite streckt sich mehr?', 'Which side stretches more?'));
    return;
  }
  const head = 20;
  const foot = 40;
  const room = inner.h - head - foot;
  const bottom = inner.y + head + room;
  const most = ZONE + 7;
  const sides = [
    { mm: gz.left, name: T(v, 'links', 'left'), lit: w < 0, x: inner.x + inner.w * 0.27 },
    { mm: gz.right, name: T(v, 'rechts', 'right'), lit: w > 0, x: inner.x + inner.w * 0.73 },
  ];
  const cw = Math.min(46, inner.w * 0.2);
  for (const s of sides) {
    const h = ((ZONE + s.mm) / most) * room;
    const ch = h / 5;
    for (let i = 0; i < 5; i++) {
      const y = bottom - (i + 1) * ch;
      roundRect(g, s.x - cw / 2, y + 1, cw, ch - 2, 5);
      const gr = g.createLinearGradient(s.x - cw / 2, 0, s.x + cw / 2, 0);
      gr.addColorStop(0, withAlpha(c.green, 0.18));
      gr.addColorStop(1, withAlpha(c.green, 0.42));
      g.fillStyle = gr;
      g.fill();
      g.strokeStyle = c.leaf;
      g.lineWidth = 1.5;
      g.stroke();
      g.beginPath();
      g.arc(s.x - cw * 0.18, y + ch * 0.5, Math.min(4, ch * 0.18), 0, Math.PI * 2);
      g.fillStyle = withAlpha(v.th.series[4]!, 0.75);
      g.fill();
    }
    // Messklammer
    const bx = s.x + cw / 2 + 8;
    g.strokeStyle = v.th.muted;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(bx - 4, bottom - h + 1);
    g.lineTo(bx, bottom - h + 1);
    g.lineTo(bx, bottom);
    g.lineTo(bx - 4, bottom);
    g.stroke();
    const side = w === 0 ? s.name : `${s.name}: ${s.lit ? T(v, 'Licht', 'light') : T(v, 'Schatten', 'shade')}`;
    label(v, side, s.x, inner.y + 8, { size: 12.5, weight: 650, align: 'center' });
    label(v, `+${v.fmt.num(s.mm, 1)} mm`, s.x, bottom + 14, { size: 13.5, weight: 700, align: 'center' });
  }
  label(v, w === 0 || gz.diff < 0.05 ? T(v, 'Beide Seiten wachsen gleich.', 'Both sides grow equally.') : T(v, `Unterschied ${v.fmt.num(gz.diff, 1)} mm: Schattenseite länger`, `Difference ${v.fmt.num(gz.diff, 1)} mm: shaded side longer`), inner.x + inner.w / 2, bottom + 32, { size: 12, align: 'center', color: v.th.muted });
}

function cress(v: PanelView, r: Rect): void {
  const c = colors(v);
  card(v, r);
  const yt = cardTitle(v, r, T(v, 'Zu Hause: Kresse', 'At home: cress'));
  const sunH = Math.min(70, Math.max(54, r.h * 0.26));
  const ph = r.y + r.h - yt - sunH - 30;
  const w = (r.w - 24) / 2;
  const items = [
    ['cressUp', T(v, 'Licht von oben', 'Light from above'), 0],
    ['cressSide', T(v, 'Licht von rechts', 'Light from the right'), 1],
  ] as const;
  for (const [key, name, i] of items) {
    const box = { x: r.x + 8 + i * (w + 8), y: yt, w, h: Math.max(20, ph) };
    if (!photo(v, key, box)) {
      const n = 7;
      const bx = box.x + box.w / 2;
      const by = box.y + box.h - 18;
      for (let k = 0; k < n; k++) {
        const pts = spine(bx + (k - 3) * box.w * 0.08, by, 0, box.h * 0.55, i ? 55 : 0);
        tube(v, pts, 3, 2.5, c.pale);
        const e = pts[pts.length - 1]!;
        leaf(v, e.x, e.y, e.a - 60, 8, 6, c.leaf);
        leaf(v, e.x, e.y, e.a + 60, 8, 6, c.leaf);
      }
      pot(v, bx, by + 3, box.w * 0.7, 14);
    }
    label(v, name, box.x + box.w / 2, yt + box.h + 12, { size: 12, align: 'center', color: v.th.muted });
  }
  const sy = r.y + r.h - sunH - 6;
  const has = photo(v, 'sunflower', { x: r.x + 10, y: sy, w: sunH * 0.5, h: sunH });
  const tx = r.x + (has ? 18 + sunH * 0.5 : 12);
  lines(v, [T(v, 'Junge Sonnenblumen drehen sich mit der Sonne. Offene Blütenköpfe schauen meist nach Osten.', 'Young sunflowers turn with the sun. Open flower heads mostly face east.')], tx, sy + 4, r.x + r.w - tx - 10, r.y + r.h - 6, 12.5);
}

export function drawLight(v: PanelView, r: Rect, w: number, t: number, set: (w: number) => void): void {
  const f = frame(r);
  const x = r.x + f.pad;
  const y = r.y + f.pad;
  const W = r.w - 2 * f.pad;
  const H = r.h - 2 * f.pad;
  const gz = growth(w, t);
  if (f.narrow) {
    const a = Math.round(H * 0.42);
    const b = Math.round(H * 0.29);
    scene(v, { x, y, w: W, h: a }, w, t, set);
    cells(v, { x, y: y + a + f.gap, w: W, h: b }, w, gz);
    cress(v, { x, y: y + a + b + 2 * f.gap, w: W, h: H - a - b - 2 * f.gap });
    return;
  }
  const a = Math.round((W - f.gap) * 0.57);
  const b = Math.round((H - f.gap) * 0.52);
  scene(v, { x, y, w: a, h: H }, w, t, set);
  cells(v, { x: x + a + f.gap, y, w: W - a - f.gap, h: b }, w, gz);
  cress(v, { x: x + a + f.gap, y: y + b + f.gap, w: W - a - f.gap, h: H - b - f.gap });
}
