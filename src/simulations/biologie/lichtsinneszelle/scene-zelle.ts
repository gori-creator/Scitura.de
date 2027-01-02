/** Ansicht „Hell und dunkel“: Stäbchen, Kanäle im Außenglied, Synapse, Spannung. */
import { roundRect, withAlpha, mixColor, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, drawIon, fit, flow, frame, label, measure, paragraph, plate, veil, wrap, T, type PanelView } from '../../../sim-core/bio';
import { drawStraightMembrane } from '../../../sim-core/bio';
import { ball, body, drawCgmp, drawGate, drawRod, palette, TAU } from './draw';
import { U_DARK, U_LIGHT } from './model';

const CHANNELS = 4;

/** Zellmembran des Außenglieds: Kanäle, cGMP und Ionenstrom */
function drawZoom(v: PanelView, r: Rect, light: number): void {
  const g = v.g;
  const p = palette(v);
  card(v, r, p.channel);
  const y0 = cardTitle(v, r, T(v, 'Membran im Außenglied', 'Membrane of the outer segment'), p.channel, T(v, 'Kanäle', 'Channels'));
  // verdeckt: gar nicht erst zeichnen, damit nichts durchscheint
  if (v.hide) {
    veil(v, { x: r.x + 10, y: y0, w: r.w - 20, h: r.y + r.h - y0 - 8 }, T(v, 'erst vermuten', 'predict first'));
    return;
  }
  const open = 1 - light;
  const my = y0 + (r.y + r.h - y0) * 0.44;
  const th = Math.max(22, Math.min(32, r.h * 0.11));
  const inner: Rect = { x: r.x + 10, y: y0, w: r.w - 20, h: r.y + r.h - y0 - 8 };
  g.save();
  roundRect(g, inner.x, inner.y, inner.w, inner.h, 9);
  g.clip();
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.1 : 0.06);
  g.fillRect(inner.x, my, inner.w, inner.y + inner.h - my);
  const cw = Math.min(40, inner.w * 0.12);
  const xs = Array.from({ length: CHANNELS }, (_, i) => inner.x + (inner.w * (i + 0.5)) / CHANNELS);
  drawStraightMembrane(g, v.th, inner.x, my, inner.x + inner.w, my, { thickness: th, gaps: xs.map((x) => ({ at: x - inner.x, width: cw })), time: v.still ? undefined : v.time });
  const shift = v.still ? 0.35 : v.time * 0.35;
  xs.forEach((x, i) => {
    drawGate(v, x, my, cw, th * 1.7, open > 0.5 ? 1 : open * 2);
    if (open > 0.5) {
      flow(v, x, my, th * 0.85, i === 2 ? 'ca' : 'na', 1, 0.7 * open, shift + i * 0.21, 4.5);
    }
  });
  // Ionen außen (bleiben draußen, wenn die Kanäle zu sind)
  for (let i = 0; i < 9; i++) {
    const x = inner.x + ((i + 0.5) * inner.w) / 9;
    const y = inner.y + 9 + ((i * 7) % 12);
    drawIon(v, x, y, 4.5, i % 4 === 3 ? 'ca' : 'na', 0.9);
  }
  // cGMP im Zellinneren: viele im Dunkeln, wenige im Licht
  const bottom = inner.y + inner.h;
  const free = bottom - my - th * 1.1 - 44;
  const many = 16;
  const few = 3;
  const n = Math.round(few + (many - few) * open);
  const gmp = many - n;
  for (let i = 0; i < many; i++) {
    const x = inner.x + 14 + ((i * 0.61803) % 1) * (inner.w - 28) + (v.still ? 0 : Math.sin(v.time * 1.3 + i) * 3);
    const y = my + th * 0.9 + 14 + ((i * 0.41421) % 1) * Math.max(8, free) + (v.still ? 0 : Math.cos(v.time + i * 2) * 2);
    drawCgmp(v, x, y, 6, i >= n, i >= n && gmp ? 0.85 : 1);
  }
  g.restore();
  // zwischen den ersten beiden Kanälen ist frei: dort strömen keine Ionen und liegt kein cGMP
  const gapX = inner.x + inner.w / CHANNELS;
  label(v, T(v, 'außen', 'outside'), gapX, my - th / 2 - 9, { size: 11, align: 'center', color: v.th.muted, halo: true });
  label(v, T(v, 'innen', 'inside'), gapX, my + th / 2 + 9, { size: 11, align: 'center', color: v.th.muted, halo: true });
  const state = open > 0.5 ? T(v, `${CHANNELS} von ${CHANNELS} Kanälen offen`, `${CHANNELS} of ${CHANNELS} channels open`) : T(v, `0 von ${CHANNELS} Kanälen offen`, `0 of ${CHANNELS} channels open`);
  const sub = open > 0.5 ? T(v, 'viel cGMP', 'much cGMP') : T(v, 'wenig cGMP, viel GMP', 'little cGMP, much GMP');
  const text = `${state} · ${sub}`;
  plate(v, { x: inner.x + 4, y: bottom - 30, w: inner.w - 8, h: 26 }, text, open > 0.5 ? p.cgmp : v.th.muted, 13);
}

/** Synapse des Stäbchens zur Bipolarzelle */
function drawSynapse(v: PanelView, r: Rect, light: number): void {
  const g = v.g;
  const p = palette(v);
  card(v, r, p.glut);
  const y0 = cardTitle(v, r, T(v, 'Synapse der Zelle', 'The cell’s synapse'), p.glut, T(v, 'Synapse', 'Synapse'));
  if (v.hide) {
    veil(v, { x: r.x + 8, y: y0, w: r.w - 16, h: r.y + r.h - y0 - 8 }, T(v, 'erst vermuten', 'predict first'));
    return;
  }
  const inner: Rect = { x: r.x + 10, y: y0, w: r.w - 20, h: r.y + r.h - y0 - 40 };
  const cx = inner.x + inner.w / 2;
  const R = Math.min(inner.w * 0.4, inner.h * 0.44);
  const ty = inner.y + R * 1.05;
  // Endknöpfchen
  g.save();
  g.shadowColor = v.th.dark ? 'rgba(0,0,0,0.5)' : 'rgba(16,24,40,0.2)';
  g.shadowBlur = 10;
  g.shadowOffsetY = 3;
  g.beginPath();
  g.moveTo(cx - R * 0.18, inner.y);
  g.bezierCurveTo(cx - R * 0.2, ty - R * 0.8, cx - R * 1.05, ty - R * 0.75, cx - R * 1.05, ty + R * 0.1);
  g.quadraticCurveTo(cx - R * 1.05, ty + R * 0.55, cx - R * 0.55, ty + R * 0.6);
  g.lineTo(cx + R * 0.55, ty + R * 0.6);
  g.quadraticCurveTo(cx + R * 1.05, ty + R * 0.55, cx + R * 1.05, ty + R * 0.1);
  g.bezierCurveTo(cx + R * 1.05, ty - R * 0.75, cx + R * 0.2, ty - R * 0.8, cx + R * 0.18, inner.y);
  g.closePath();
  g.fillStyle = body(v, cx - R, inner.y, 2 * R, ty + R * 0.6 - inner.y, p.cell);
  g.fill();
  g.shadowColor = 'transparent';
  g.strokeStyle = p.cellEdge;
  g.lineWidth = 1.6;
  g.stroke();
  g.restore();
  const vr = R * 0.17;
  const vesicle = (x: number, y: number, k: number) => {
    g.beginPath();
    g.arc(x, y, vr, 0, TAU);
    g.fillStyle = withAlpha(v.th.bg, 0.85);
    g.fill();
    g.strokeStyle = mixColor(p.glut, p.base, 0.2);
    g.lineWidth = 2;
    g.stroke();
    for (let i = 0; i < k; i++) ball(v, x + Math.cos(i * 2.1) * vr * 0.45, y + Math.sin(i * 2.1) * vr * 0.45, vr * 0.24, p.glut);
  };
  for (const [ax, ay] of [[-0.55, -0.18], [-0.1, -0.35], [0.4, -0.2], [0.1, 0.06], [-0.35, 0.18], [0.55, 0.14]] as const) vesicle(cx + ax * R, ty + ay * R, 3);
  // verschmelzende Bläschen am unteren Rand: nur wenn Botenstoff frei wird
  const active = light < 0.5;
  const pulse = v.still ? 0.5 : (v.time * 0.9) % 1;
  for (const ax of active ? [-0.5, 0, 0.5] : [0]) vesicle(cx + ax * R, ty + R * 0.45 + (active ? pulse * vr * 0.5 : 0), active ? 2 : 3);
  // Spalt und Botenstoff
  const gy = ty + R * 0.6;
  const count = Math.round(22 - 19 * light);
  const gap = Math.max(22, R * 0.35);
  for (let i = 0; i < count; i++) {
    const fx = (i * 0.61803) % 1;
    const fy = ((i * 0.37) % 1) * 0.85 + (v.still ? 0 : (v.time * 0.25) % 0.15);
    ball(v, cx - R * 0.8 + fx * R * 1.6, gy + 4 + fy * (gap - 7), 3.2, p.glut);
  }
  // Empfänger an der Bipolarzelle
  const py = gy + gap;
  g.save();
  g.beginPath();
  g.moveTo(cx - R * 1.1, py + R * 0.4);
  g.quadraticCurveTo(cx - R * 1.05, py, cx - R * 0.6, py);
  g.lineTo(cx + R * 0.6, py);
  g.quadraticCurveTo(cx + R * 1.05, py, cx + R * 1.1, py + R * 0.4);
  g.closePath();
  g.fillStyle = body(v, cx - R, py, 2 * R, R * 0.4, mixColor(v.th.series[2]!, p.base, 0.55));
  g.fill();
  g.strokeStyle = mixColor(v.th.series[2]!, p.base, 0.2);
  g.stroke();
  for (const ax of [-0.55, -0.18, 0.18, 0.55]) {
    roundRect(g, cx + ax * R - 4, py - 3, 8, 8, 3);
    g.fillStyle = v.th.series[2]!;
    g.fill();
  }
  g.restore();
  label(v, T(v, 'Bipolarzelle', 'bipolar cell'), cx, Math.min(py + R * 0.3, r.y + r.h - 44), { size: 11.5, align: 'center', color: v.th.muted, halo: true });
  const txt = light < 0.5 ? T(v, 'viel Botenstoff (Glutamat)', 'much transmitter (glutamate)') : T(v, 'wenig Botenstoff (Glutamat)', 'little transmitter (glutamate)');
  const box: Rect = { x: r.x + 8, y: r.y + r.h - 34, w: r.w - 16, h: 26 };
  plate(v, box, txt, p.glut, 12.5);
}

/** Spannungsanzeige mit Skala −30 bis −70 mV */
function drawMeter(v: PanelView, r: Rect, light: number): void {
  const g = v.g;
  const p = palette(v);
  card(v, r, v.th.series[0]!);
  const y0 = cardTitle(v, r, T(v, 'Membranspannung', 'Membrane voltage'), v.th.series[0]!, T(v, 'Spannung', 'Voltage'));
  const u = U_DARK + (U_LIGHT - U_DARK) * light;
  const lo = -70;
  const hi = -30;
  const horizontal = r.w > r.h * 1.5;
  const text = v.hide ? '? mV' : `${v.fmt.num(u, 0)} mV`;
  const note = v.hide ? '' : light < 0.5 ? T(v, 'Dunkelstrom fließt', 'dark current flows') : T(v, 'Dunkelstrom fast aus', 'dark current nearly off');
  if (horizontal) {
    const x0 = r.x + 20;
    const x1 = r.x + r.w - 20;
    const y = y0 + 44;
    label(v, text, r.x + r.w / 2, y0 + 12, { size: 24, weight: 750, align: 'center' });
    roundRect(g, x0, y - 5, x1 - x0, 10, 5);
    g.fillStyle = withAlpha(v.th.text, 0.12);
    g.fill();
    const X = (m: number) => x0 + ((m - lo) / (hi - lo)) * (x1 - x0);
    for (const m of [-70, -60, -50, -40, -30]) label(v, v.fmt.num(m, 0), X(m), y + 18, { size: 11, align: 'center', color: v.th.muted });
    if (!v.hide) ball(v, X(u), y, 9, p.channel);
    if (note) label(v, note, r.x + r.w / 2, Math.min(y + 40, r.y + r.h - 14), { size: fit(v, note, 13, r.w - 20), align: 'center', color: v.th.muted });
    return;
  }
  const noteLines = note ? wrap(v, note, r.w - 20, 12.5) : [];
  label(v, text, r.x + r.w / 2, y0 + 16, { size: Math.min(26, fit(v, text, 26, r.w - 16, 750)), weight: 750, align: 'center' });
  const top = y0 + 42;
  const bottom = r.y + r.h - 20 - noteLines.length * 16;
  const Y = (m: number) => top + ((hi - m) / (hi - lo)) * (bottom - top);
  const bx = r.x + r.w * 0.5;
  roundRect(g, bx - 6, top, 12, bottom - top, 6);
  g.fillStyle = withAlpha(v.th.text, 0.12);
  g.fill();
  for (const m of [-70, -60, -50, -40, -30]) {
    label(v, v.fmt.num(m, 0), bx - 14, Y(m), { size: 11.5, align: 'right', color: v.th.muted });
    g.fillStyle = withAlpha(v.th.text, 0.3);
    g.fillRect(bx - 10, Y(m) - 0.5, 20, 1);
  }
  if (!v.hide) {
    ball(v, bx, Y(u), 10, p.channel);
    label(v, T(v, 'jetzt', 'now'), bx + 16, Y(u), { size: 11.5 });
    const other = light < 0.5 ? U_LIGHT : U_DARK;
    const name = light < 0.5 ? T(v, 'Licht', 'light') : T(v, 'dunkel', 'dark');
    if (bx + 16 + measure(v, name, 11) < r.x + r.w - 6) label(v, name, bx + 16, Y(other), { size: 11, color: v.th.muted });
  }
  noteLines.forEach((l, i) => label(v, l, r.x + r.w / 2, bottom + 14 + i * 16, { size: 12.5, align: 'center', color: v.th.muted }));
}

export function drawCell(v: PanelView, r: Rect, lit: boolean, light: number): void {
  const f = frame(r);
  const x = r.x + f.pad;
  const W = r.w - 2 * f.pad;
  const H = r.h - 2 * f.pad;
  let top: Rect, zoom: Rect, syn: Rect, meter: Rect;
  if (f.narrow) {
    const th = Math.round(H * 0.28);
    const zh = Math.round(H * 0.34);
    top = { x, y: r.y + f.pad, w: W, h: th };
    zoom = { x, y: top.y + th + f.gap, w: W, h: zh };
    const y = zoom.y + zh + f.gap;
    const h = r.y + r.h - f.pad - y;
    const sw = Math.round((W - f.gap) * 0.62);
    syn = { x, y, w: sw, h };
    meter = { x: x + sw + f.gap, y, w: W - sw - f.gap, h };
  } else {
    const th = Math.round(H * 0.44);
    top = { x, y: r.y + f.pad, w: W, h: th };
    const by = top.y + th + f.gap;
    const bh = H - th - f.gap;
    const zw = Math.round((W - 2 * f.gap) * 0.47);
    const sw = Math.round((W - 2 * f.gap) * 0.31);
    zoom = { x, y: by, w: zw, h: bh };
    syn = { x: x + zw + f.gap, y: by, w: sw, h: bh };
    meter = { x: syn.x + sw + f.gap, y: by, w: W - zw - sw - 2 * f.gap, h: bh };
  }
  card(v, top, v.th.series[4]!);
  // am Handy sagen die beiden Knöpfe selbst, was gilt
  if (!f.narrow) cardTitle(v, { ...top, w: top.w - 250 }, lit ? T(v, 'Stäbchen im Licht', 'Rod cell in light') : T(v, 'Stäbchen im Dunkeln', 'Rod cell in the dark'), v.th.series[4]!);
  const bw = f.narrow ? (top.w - 30) / 2 : 110;
  const chipY = top.y + 9;
  const chipX = f.narrow ? top.x + 11 : top.x + top.w - 2 * bw - 18;
  for (const [i, id, name] of [
    [0, 'licht-0', T(v, 'Dunkel', 'Dark')],
    [1, 'licht-1', T(v, 'Licht an', 'Light on')],
  ] as const) {
    const q = { x: chipX + i * (bw + 8), y: chipY, w: bw, h: 30 };
    chip(v, q, name, lit === (i === 1), v.th.series[3]!, 13.5);
    v.hit(id, q, name);
  }
  const head = 42;
  drawRod(v, { x: top.x + 6, y: top.y + head, w: top.w - 12, h: top.h - head - 6 }, light, true, v.hide);
  drawZoom(v, zoom, light);
  drawSynapse(v, syn, light);
  drawMeter(v, meter, light);
}
