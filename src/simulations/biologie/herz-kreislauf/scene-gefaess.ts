/** Ansicht „Gefäße“: Arterie, Vene und Kapillare im Längs- und Querschnitt, dazu Druck und Geschwindigkeit. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { drawCell, palette } from './heart';
import { SECTIONS, type Section, type VesselId } from './model';

export interface VesselState {
  kind: VesselId;
  beats: number;
}

const KIND_OF: Record<Section['id'], VesselId> = { aorta: 'arterie', arterien: 'arterie', arteriolen: 'arterie', kapillaren: 'kapillare', venen: 'vene', hohlvenen: 'vene' };

const wrap1 = (x: number): number => ((x % 1) + 1) % 1;

function longitudinal(v: PanelView, r: Rect, s: VesselState): void {
  const g = v.g;
  const c = palette(v);
  const dark = v.th.dark;
  const mid = r.y + r.h / 2;
  const n = 70;
  const X = (i: number) => r.x + (i / n) * r.w;
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  const flesh = dark ? '#3d2b2c' : '#fbe9df';
  g.fillStyle = flesh;
  g.fillRect(r.x, r.y, r.w, r.h);
  if (s.kind === 'kapillare') {
    // Gewebezellen
    const cw = 58;
    for (const top of [true, false])
      for (let i = -1; i < r.w / cw + 1; i++) {
        const x = r.x + i * cw + (top ? 0 : 26);
        const h = r.h * 0.27;
        const y = top ? r.y + 3 : r.y + r.h - h - 3;
        roundRect(g, x + 2, y, cw - 4, h, 12);
        g.fillStyle = dark ? '#5c4043' : '#f4cdbd';
        g.fill();
        g.strokeStyle = withAlpha(dark ? '#d9a49a' : '#a65a46', 0.6);
        g.lineWidth = 1.5;
        g.stroke();
        g.fillStyle = withAlpha(v.th.series[4]!, 0.5);
        g.beginPath();
        g.arc(x + cw / 2, y + h / 2, 7, 0, Math.PI * 2);
        g.fill();
      }
    const R = r.h * 0.15;
    const grad = g.createLinearGradient(r.x, 0, r.x + r.w, 0);
    grad.addColorStop(0.1, c.rich);
    grad.addColorStop(0.9, c.poor);
    g.fillStyle = grad;
    g.globalAlpha = 0.4;
    g.fillRect(r.x, mid - R, r.w, 2 * R);
    g.globalAlpha = 1;
    // Wand: eine einzige Lage flacher Zellen
    const ww = 78;
    for (const side of [-1, 1])
      for (let i = -1; i < r.w / ww + 1; i++) {
        const x = r.x + i * ww + (side > 0 ? 30 : 0);
        roundRect(g, x + 1.5, mid + side * R - 4, ww - 3, 8, 4);
        g.fillStyle = dark ? '#c98f86' : '#e9a79a';
        g.fill();
        g.fillStyle = v.th.series[4]!;
        g.beginPath();
        g.ellipse(x + ww / 2, mid + side * R, 9, 3.4, 0, 0, Math.PI * 2);
        g.fill();
      }
    for (let i = 0; i < 6; i++) {
      const f = wrap1(i / 6 + s.beats * 0.035);
      drawCell(v, r.x - 20 + f * (r.w + 40), mid, R * 0.95, mixColor(c.rich, c.poor, Math.max(0, Math.min(1, (f - 0.1) / 0.8))), 0.15 * Math.sin(i));
    }
    // Sauerstoff wandert ins Gewebe, CO₂ zurück
    for (let i = 0; i < 16; i++) {
      const f = wrap1(i / 16 + s.beats * 0.16);
      const x = r.x + r.w * wrap1(i * 0.381 + 0.05);
      const side = i % 2 ? 1 : -1;
      const co2 = i % 4 > 1;
      const y = mid + side * (R * 0.7 + (co2 ? 1 - f : f) * r.h * 0.22);
      g.globalAlpha = Math.sin(Math.PI * f);
      g.fillStyle = co2 ? v.th.muted : v.th.series[1]!;
      g.beginPath();
      g.arc(x, y, 4, 0, Math.PI * 2);
      g.fill();
      if (!co2) {
        g.beginPath();
        g.arc(x + 5, y, 4, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    }
    g.restore();
    return;
  }
  const artery = s.kind === 'arterie';
  const color = artery ? c.rich : c.poor;
  const base = r.h * (artery ? 0.2 : 0.25);
  const wall = r.h * (artery ? 0.12 : 0.045);
  // Druckwelle der Arterie; Vene: die Muskeln drücken im Wechsel
  const wave = (i: number) => Math.exp(-Math.pow((wrap1(s.beats - (i / n) * 0.55) - 0.25) / 0.14, 2));
  const squeeze = Math.max(0, Math.sin(s.beats * 2.1));
  const press = (i: number) => squeeze * Math.exp(-Math.pow((i / n - 0.5) / 0.17, 2));
  const rad = (i: number) => (artery ? base * (1 + 0.24 * wave(i)) : base * (1 - 0.62 * press(i)));
  const band = (extra: number, fill: string) => {
    g.beginPath();
    for (let i = 0; i <= n; i++) g.lineTo(X(i), mid - rad(i) - extra);
    for (let i = n; i >= 0; i--) g.lineTo(X(i), mid + rad(i) + extra);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  };
  if (!artery) {
    // Beinmuskel über und unter der Vene
    for (const side of [-1, 1]) {
      const h = r.h * (0.17 + 0.08 * squeeze);
      const y = mid + side * (base * (1 - 0.62 * squeeze) + wall + h / 2 + 5);
      const w = r.w * (0.52 - 0.07 * squeeze);
      const mg = g.createLinearGradient(0, y - h, 0, y + h);
      mg.addColorStop(0, dark ? '#9a4a48' : '#d4726a');
      mg.addColorStop(1, dark ? '#6e2f30' : '#a8433f');
      g.fillStyle = mg;
      g.beginPath();
      g.ellipse(r.x + r.w / 2, y, w / 2, h / 2 + 4, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = withAlpha('#ffffff', 0.25);
      g.lineWidth = 1.4;
      for (const k of [-0.5, 0, 0.5]) {
        g.beginPath();
        g.ellipse(r.x + r.w / 2, y + k * h * 0.5, w * 0.44, h * 0.12, 0, Math.PI, 0);
        g.stroke();
      }
    }
  }
  band(wall + 3, dark ? '#d5b7a4' : '#f0c9ad');
  band(wall, dark ? '#a5524f' : '#cf6f66');
  if (artery) {
    g.save();
    g.strokeStyle = withAlpha('#ffffff', 0.28);
    g.lineWidth = 1.2;
    for (const e of [0.3, 0.55, 0.8])
      for (const side of [-1, 1]) {
        g.beginPath();
        for (let i = 0; i <= n; i++) g.lineTo(X(i), mid + side * (rad(i) + wall * e));
        g.stroke();
      }
    g.restore();
  }
  band(2.4, dark ? '#e9c7bd' : '#f8ddd4');
  band(0, mixColor(color, dark ? '#000000' : '#ffffff', dark ? 0.35 : 0.3));
  // Blut: Vorschub hängt von Welle oder Muskelpumpe ab
  const push = artery ? s.beats * 0.3 + 0.045 * Math.sin(2 * Math.PI * (s.beats - 0.1)) : veinPush(s.beats);
  for (let k = 0; k < 24; k++) {
    const f = wrap1(k * 0.618 + push);
    const i = Math.round(f * n);
    const lane = 2 * wrap1(Math.sin(k * 12.9898) * 43758.5453) - 1;
    drawCell(v, r.x + f * r.w, mid + lane * rad(i) * 0.68, artery ? 6 : 6.4, color, k + f * 4);
  }
  if (!artery) {
    // Venenklappen: offen nur in Richtung Herz
    const open = squeeze > 0.05;
    for (const f of [0.16, 0.84]) {
      const x = r.x + f * r.w;
      const i = Math.round(f * n);
      const isOpen = open && f > 0.5;
      const R = rad(i);
      for (const side of [-1, 1]) {
        const p = new Path2D();
        p.moveTo(x, mid + side * R);
        if (isOpen) p.quadraticCurveTo(x + 14, mid + side * R * 0.95, x + 32, mid + side * R * 0.72);
        else p.quadraticCurveTo(x + 24, mid + side * R * 0.9, x + 26, mid);
        g.lineCap = 'round';
        g.strokeStyle = dark ? '#3a1518' : '#7a2a2a';
        g.lineWidth = 6;
        g.stroke(p);
        g.strokeStyle = c.valve;
        g.lineWidth = 3.4;
        g.stroke(p);
      }
    }
  }
  g.restore();
}

/** Vorschub in der Vene: nur während der Muskel drückt */
function veinPush(beats: number): number {
  const w = beats * 2.1;
  const turns = Math.floor(w / (2 * Math.PI));
  const a = w - turns * 2 * Math.PI;
  return 0.12 * (turns * 2 + (a < Math.PI ? 1 - Math.cos(a) : 2)) * 0.8;
}

export function cross(v: PanelView, cx: number, cy: number, R: number, kind: VesselId): void {
  const g = v.g;
  const c = palette(v);
  const dark = v.th.dark;
  const ring = (rx: number, ry: number, fill: string) => {
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = withAlpha('#000000', 0.2);
    g.lineWidth = 1;
    g.stroke();
  };
  if (kind === 'kapillare') {
    ring(R * 0.62, R * 0.62, dark ? '#c98f86' : '#e9a79a');
    ring(R * 0.52, R * 0.52, mixColor(c.rich, '#ffffff', 0.55));
    g.fillStyle = v.th.series[4]!;
    g.beginPath();
    g.ellipse(cx, cy - R * 0.57, R * 0.17, R * 0.06, 0, 0, Math.PI * 2);
    g.fill();
    drawCell(v, cx, cy, R * 0.44, c.rich, 0.2);
    return;
  }
  const art = kind === 'arterie';
  const q = art ? 1 : 0.82;
  ring(R, R * q, dark ? '#d5b7a4' : '#f0c9ad');
  ring(R * (art ? 0.9 : 0.93), R * q * (art ? 0.9 : 0.93), dark ? '#a5524f' : '#cf6f66');
  const inner = art ? 0.5 : 0.8;
  ring(R * (inner + 0.05), R * q * (inner + 0.05), dark ? '#e9c7bd' : '#f8ddd4');
  ring(R * inner, R * q * inner, mixColor(art ? c.rich : c.poor, '#ffffff', dark ? 0.05 : 0.25));
  for (let i = 0; i < (art ? 5 : 9); i++) {
    const a = i * 2.4;
    const d = R * inner * 0.68 * Math.sqrt((i + 0.4) / (art ? 5 : 9));
    drawCell(v, cx + Math.cos(a) * d, cy + Math.sin(a) * d * q, R * 0.12, art ? c.rich : c.poor, a);
  }
}

export function drawVessels(v: PanelView, r: Rect, s: VesselState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const g = v.g;
  const accent = s.kind === 'arterie' ? palette(v).rich : s.kind === 'vene' ? palette(v).poor : v.th.series[4]!;
  const h1 = Math.round((H - (f.narrow ? 2 : 1) * gap) * (f.narrow ? 0.36 : 0.55));
  const pic: Rect = f.narrow ? { x: pad, y: pad, w: full, h: h1 } : { x: pad, y: pad, w: Math.round((full - gap) * 0.62), h: h1 };
  const text: Rect = f.narrow ? { x: pad, y: pad + h1 + gap, w: full, h: Math.round((H - 2 * gap) * 0.27) } : { x: pic.x + pic.w + gap, y: pad, w: full - gap - pic.w, h: h1 };
  const plot: Rect = { x: pad, y: text.y + text.h + gap, w: full, h: r.h - pad - text.y - text.h - gap };
  card(v, pic, accent);
  const y0 = cardTitle(v, pic, v.tr(`g_${s.kind}`), accent);
  const cr = Math.min(48, pic.w * 0.13, (pic.h - (y0 - pic.y)) * 0.3);
  const box: Rect = { x: pic.x + 10, y: y0 + 2, w: pic.w - 2 * cr - 40, h: pic.y + pic.h - y0 - 28 };
  g.save();
  roundRect(g, box.x, box.y, box.w, box.h, 8);
  g.clip();
  longitudinal(v, box, s);
  g.restore();
  label(v, v.tr(s.kind === 'arterie' ? 'fromHeart' : s.kind === 'vene' ? 'toHeart' : 'capFlow'), box.x + 4, pic.y + pic.h - 13, { size: fit(v, v.tr('fromHeart'), 12.5, box.w - 6), color: v.th.muted });
  const cx = pic.x + pic.w - cr - 14;
  const cy = box.y + box.h / 2 - 4;
  cross(v, cx, cy, cr, s.kind);
  label(v, v.tr('crossCut'), cx, cy + cr + 15, { size: 12, align: 'center', color: v.th.muted });
  // Aufgaben und Bau
  card(v, text, accent);
  clipTo(v, text, () => {
    const y = cardTitle(v, text, v.hide ? v.tr('gAskTitle') : v.tr('gBuild'), accent);
    const th = paragraph(v, v.hide ? v.tr('gAsk') : v.tr(`gt_${s.kind}`), text.x + inner, y, text.w - 2 * inner, { size: 13.5, maxH: text.y + text.h - y - 6 });
    // Foto dazu, wenn Platz ist
    const key = s.kind === 'arterie' ? 'cuff' : s.kind === 'kapillare' ? 'cells' : null;
    const img = key && v.image(key);
    const py = y + th + 10;
    const room = text.y + text.h - 10 - py;
    if (!img || room < 64) return;
    const k = Math.min((room * 1) / img.height, 116 / img.width);
    const [iw, ih] = [img.width * k, img.height * k];
    g.drawImage(img, text.x + inner, py + (room - ih) / 2, iw, ih);
    const tx = text.x + inner + iw + 10;
    const cap = v.tr(key === 'cuff' ? 'picCuff' : 'picCells');
    const tw = text.x + text.w - inner - tx;
    const ch = paragraph(v, cap, tx, py, tw, { size: 12, maxH: room, draw: false });
    paragraph(v, cap, tx, py + Math.max(0, (room - ch) / 2), tw, { size: 12, color: v.th.muted, maxH: room });
  });
  // Druck auf dem Weg durch den Körperkreislauf
  const pa = v.th.series[4]!;
  card(v, plot, pa);
  const py = cardTitle(v, plot, v.tr('gChart'), pa, v.tr('gChartShort'));
  const left = plot.x + 44;
  const right = plot.x + plot.w - 12;
  const top = py + 20;
  const bottom = plot.y + plot.h - (f.narrow ? 64 : 48);
  const Y = (p: number) => bottom - (p / 125) * (bottom - top);
  label(v, v.tr('axP'), plot.x + 14, py + 6, { size: 12, color: v.th.muted });
  for (const p of [0, 40, 80, 120]) {
    g.strokeStyle = p ? v.th.grid : v.th.axis;
    g.lineWidth = p ? 1 : 1.6;
    g.beginPath();
    g.moveTo(left, Y(p));
    g.lineTo(right, Y(p));
    g.stroke();
    label(v, String(p), left - 7, Y(p), { size: 12, align: 'right', color: v.th.muted });
  }
  if (f.narrow) label(v, 'cm/s', left - 7, bottom + 48, { size: 12, align: 'right', color: v.th.muted });
  const cw = (right - left) / SECTIONS.length;
  const c = palette(v);
  SECTIONS.forEach((q, i) => {
    const x = left + i * cw;
    const kind = KIND_OF[q.id];
    const on = kind === s.kind;
    if (on) {
      g.fillStyle = withAlpha(accent, v.th.dark ? 0.18 : 0.1);
      g.fillRect(x + 1, top - 4, cw - 2, plot.y + plot.h - 6 - top + 4);
    }
    const col = kind === 'arterie' ? c.rich : kind === 'vene' ? c.poor : v.th.series[4]!;
    if (v.hide) label(v, '?', x + cw / 2, (top + bottom) / 2, { size: 18, weight: 750, align: 'center', color: v.th.series[4] });
    else {
      roundRect(g, x + cw * 0.25, Y(q.p[1]), cw * 0.5, Math.max(3, Y(q.p[0]) - Y(q.p[1])), 4);
      g.fillStyle = withAlpha(col, on ? 0.95 : 0.5);
      g.fill();
      const t = `${v.fmt.num(q.p[0], 0)}–${v.fmt.num(q.p[1], 0)}`;
      const above = Y(q.p[1]) - 9;
      label(v, t, x + cw / 2, above < top ? Y(q.p[0]) + 10 : above, { size: fit(v, t, 12.5, cw - 2, 650), weight: 650, align: 'center' });
    }
    const name = v.tr(`sec_${q.id}`);
    // auf dem Handy die Namen versetzt, damit sie sich nicht berühren
    const last = f.narrow && i === SECTIONS.length - 1;
    label(v, name, last ? x + cw + 4 : x + cw / 2, bottom + 14 + (f.narrow && i % 2 ? 15 : 0), { size: fit(v, name, 12.5, f.narrow ? 2 * cw - 8 : cw - 3, on ? 650 : 400), weight: on ? 650 : 400, align: last ? 'right' : 'center' });
    const sp = v.hide ? '?' : `${v.fmt.num(q.v, 2)}`;
    const st = f.narrow ? sp : `${sp} cm/s`;
    label(v, st, x + cw / 2, bottom + (f.narrow ? 48 : 32), { size: fit(v, st, 12.5, cw - 3), align: 'center', color: v.th.muted });
    v.hit(`gf_${kind}_${i}`, { x, y: top - 4, w: cw, h: plot.y + plot.h - top }, v.tr('goVessel', { g: name }));
  });
}
