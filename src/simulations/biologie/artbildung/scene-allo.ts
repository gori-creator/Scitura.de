/** Ansicht „Trennung“: Käfer auf zwei Seiten einer Schlucht, Brücke, Diagramm des genetischen Abstands. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chart, clipTo, curve, fit, frame, handle, label, measure, paragraph, veil, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { drawBeetle } from './art-small';
import { lin, rnd } from './art-util';
import { distance, GEN_MAX, hybridFertility, LIMIT_MIX, LIMIT_SEPARATE, zoneOf } from './model';

export interface AlloState {
  gen: number;
  bridge: boolean;
  flow: boolean;
  /** Sekunden seit dem Bau der Brücke (groß = fertig) */
  since: number;
  /** Generation im Diagramm ziehen */
  onGen: (gen: number) => void;
}

const BASE = '#8c7a2e';
const LEFT = '#12808a';
const RIGHT = '#c14d22';
const PER_SIDE = 11;
/** Höhe der Brücke (0 = Horizont, 1 = Bildrand unten) */
const BRIDGE_T = 0.6;

export function sideColor(side: 0 | 1, d: number, jitter: number): string {
  const k = Math.max(0, Math.min(1, (d / 100) * (0.9 + jitter * 0.5)));
  return mixColor(BASE, side ? RIGHT : LEFT, k);
}

interface Geo {
  r: Rect;
  horizon: number;
  y: (t: number) => number;
  /** linker und rechter Rand der Schlucht */
  edge: (t: number) => [number, number];
  size: (t: number) => number;
}

function geometry(r: Rect): Geo {
  const horizon = r.y + r.h * 0.2;
  const y = (t: number) => horizon + t * (r.y + r.h - horizon);
  const center = (t: number) => r.x + r.w / 2 + Math.sin(t * 5.2 + 0.6) * r.w * 0.035;
  const half = (t: number) => r.w * (0.018 + 0.085 * t);
  return { r, horizon, y, edge: (t) => [center(t) - half(t), center(t) + half(t)], size: (t) => Math.max(10, Math.min(r.w, r.h * 1.4) * (0.022 + 0.032 * t)) };
}

function tree(v: PanelView, x: number, y: number, s: number): void {
  const g = v.g;
  const dark = v.th.dark;
  g.fillStyle = 'rgba(0,0,0,0.2)';
  g.beginPath();
  g.ellipse(x + s * 0.2, y, s * 0.55, s * 0.12, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = dark ? '#3a2a1c' : '#6d4a2b';
  g.fillRect(x - s * 0.07, y - s * 0.5, s * 0.14, s * 0.52);
  for (const [dx, dy, rr] of [
    [0, -0.95, 0.42],
    [-0.28, -0.68, 0.34],
    [0.3, -0.7, 0.32],
    [0.02, -0.62, 0.36],
  ] as const) {
    const gr = g.createRadialGradient(x + (dx - 0.12) * s, y + (dy - 0.14) * s, s * 0.03, x + dx * s, y + dy * s, rr * s);
    gr.addColorStop(0, dark ? '#4f7a3c' : '#8fc25c');
    gr.addColorStop(1, dark ? '#24401f' : '#3f7a34');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x + dx * s, y + dy * s, rr * s, 0, Math.PI * 2);
    g.fill();
  }
}

function landscape(v: PanelView, geo: Geo): void {
  const g = v.g;
  const { r, horizon } = geo;
  const dark = v.th.dark;
  g.fillStyle = lin(g, 0, r.y, 0, horizon, dark ? ['#152238', '#2b3d55'] : ['#a9d6f2', '#eaf6fc']);
  g.fillRect(r.x, r.y, r.w, horizon - r.y + 2);
  // ferne Berge
  for (let k = 0; k < 2; k++) {
    g.fillStyle = dark ? ['#243246', '#21342b'][k]! : ['#9db6cc', '#9bbf8c'][k]!;
    g.beginPath();
    g.moveTo(r.x, horizon + 1);
    const n = 8;
    for (let i = 0; i <= n; i++) g.lineTo(r.x + (i / n) * r.w, horizon - (rnd(i, 50 + k) * 0.55 + 0.15) * (horizon - r.y) * (k ? 0.45 : 0.8));
    g.lineTo(r.x + r.w, horizon + 1);
    g.fill();
  }
  g.fillStyle = lin(g, 0, horizon, 0, r.y + r.h, dark ? ['#27402a', '#2f4a25', '#1f321a'] : ['#b7d58a', '#8cbd5a', '#6c9d44']);
  g.fillRect(r.x, horizon, r.w, r.y + r.h - horizon);
  // Gras und Blumen
  g.lineWidth = 1.2;
  g.strokeStyle = dark ? 'rgba(140,190,100,0.3)' : 'rgba(55,100,30,0.4)';
  g.beginPath();
  for (let i = 0; i < 220; i++) {
    const t = rnd(i, 51);
    const x = r.x + rnd(i, 52) * r.w;
    const y = geo.y(t);
    const h = 2 + t * 6;
    g.moveTo(x, y);
    g.lineTo(x + (rnd(i, 53) - 0.5) * h, y - h);
  }
  g.stroke();
  for (let i = 0; i < 40; i++) {
    const t = rnd(i, 54);
    g.fillStyle = i % 3 === 0 ? (dark ? '#b9a85a' : '#ffe368') : dark ? '#9a9fb0' : '#ffffff';
    g.beginPath();
    g.arc(r.x + rnd(i, 55) * r.w, geo.y(t), 0.8 + t * 1.8, 0, Math.PI * 2);
    g.fill();
  }
  gorge(v, geo);
}

function gorge(v: PanelView, geo: Geo): void {
  const g = v.g;
  const { r } = geo;
  const dark = v.th.dark;
  const n = 24;
  const path = (inner: number, drop: number) => {
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const [a, b] = geo.edge(t);
      const x = a + (b - a) * inner + (rnd(i, 60 + Math.round(inner * 10)) - 0.5) * 6 * t;
      if (i) g.lineTo(x, geo.y(t) + drop * t);
      else g.moveTo(x, geo.y(t));
    }
    for (let i = n; i >= 0; i--) {
      const t = i / n;
      const [a, b] = geo.edge(t);
      g.lineTo(b - (b - a) * inner + (rnd(i, 70 + Math.round(inner * 10)) - 0.5) * 6 * t, geo.y(t) + drop * t);
    }
    g.closePath();
  };
  path(0, 0);
  g.fillStyle = lin(g, geo.edge(1)[0], 0, geo.edge(1)[1], 0, dark ? ['#3a2a20', '#1a120e', '#5a4332'] : ['#8a6346', '#4e3626', '#c19a72']);
  g.fill();
  path(0.2, 0);
  g.fillStyle = dark ? '#171009' : '#3d2b1d';
  g.fill();
  path(0.34, 0);
  g.fillStyle = lin(g, 0, geo.horizon, 0, r.y + r.h, dark ? ['#1d3a52', '#1f5273'] : ['#7fb9d6', '#3d8fc0']);
  g.fill();
  // Gesteinsschichten an den Wänden
  g.strokeStyle = 'rgba(0,0,0,0.25)';
  g.lineWidth = 1;
  g.beginPath();
  for (let i = 1; i < 30; i++) {
    const t = i / 30;
    const [a, b] = geo.edge(t);
    const w = b - a;
    g.moveTo(a + 1, geo.y(t));
    g.lineTo(a + w * (0.12 + rnd(i, 61) * 0.1), geo.y(t) + 3);
    g.moveTo(b - 1, geo.y(t));
    g.lineTo(b - w * (0.12 + rnd(i, 62) * 0.1), geo.y(t) + 3);
  }
  g.stroke();
  // helle Kanten
  for (const s of [0, 1] as const) {
    g.strokeStyle = dark ? '#6d5642' : '#e8d3ac';
    g.lineWidth = 2.4;
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = geo.edge(t)[s] + (rnd(i, s ? 70 : 60) - 0.5) * 6 * t;
      if (i) g.lineTo(x, geo.y(t));
      else g.moveTo(x, geo.y(t));
    }
    g.stroke();
  }
}

function bridge(v: PanelView, geo: Geo, built: number): void {
  const g = v.g;
  const [a, b] = geo.edge(BRIDGE_T);
  const y = geo.y(BRIDGE_T);
  const depth = Math.max(16, geo.r.h * 0.06);
  const x0 = a - 8;
  const x1 = b + 8;
  const planks = 10;
  g.save();
  // Schatten in der Schlucht
  g.fillStyle = 'rgba(0,0,0,0.28)';
  g.fillRect(a, y + depth * 0.9, (b - a) * built, 6);
  for (let i = 0; i < Math.ceil(planks * built); i++) {
    const x = x0 + (i / planks) * (x1 - x0);
    const w = (x1 - x0) / planks - 1.5;
    g.fillStyle = i % 2 ? '#a8743f' : '#bd8a52';
    g.fillRect(x, y - depth / 2, w, depth);
    g.fillStyle = 'rgba(255,255,255,0.25)';
    g.fillRect(x, y - depth / 2, w, 2);
  }
  g.strokeStyle = '#6b4424';
  g.lineWidth = 2.5;
  for (const dy of [-depth / 2 - 10, depth / 2 - 10]) {
    g.beginPath();
    g.moveTo(x0, y + dy);
    g.quadraticCurveTo((x0 + x1) / 2, y + dy + 9, x0 + (x1 - x0) * built, y + dy);
    g.stroke();
  }
  for (const x of [x0, x1]) {
    if (x === x1 && built < 1) continue;
    for (const dy of [-depth / 2, depth / 2]) {
      g.beginPath();
      g.moveTo(x, y + dy + 3);
      g.lineTo(x, y + dy - 13);
      g.stroke();
    }
  }
  g.restore();
}

/** Ort eines Käfers auf seiner Seite: u quer (0 außen … 1 Kante), t Tiefe */
function home(geo: Geo, side: 0 | 1, i: number, time: number): { x: number; y: number; t: number; angle: number } {
  const k = i + side * 40;
  // gleichmäßig verteilte Plätze mit etwas Zufall
  const t = 0.16 + 0.76 * ((i + 0.2 + rnd(k, 1) * 0.6) / PER_SIDE);
  const u = 0.08 + 0.8 * ((((i * 5) % PER_SIDE) + rnd(k, 2)) / PER_SIDE);
  const sp = 0.35 + rnd(k, 3) * 0.35;
  const ph = rnd(k, 4) * 6.28;
  const du = 0.05 * Math.sin(time * sp + ph);
  const dt = 0.035 * Math.sin(time * sp * 1.3 + ph * 2);
  const tt = Math.min(0.95, Math.max(0.12, t + dt));
  const [a, b] = geo.edge(tt);
  const m = geo.size(tt);
  const lo = side ? b + m : geo.r.x + m;
  const hi = side ? geo.r.x + geo.r.w - m : a - m;
  const uu = Math.min(1, Math.max(0, u + du));
  const x = side ? hi - uu * (hi - lo) : lo + uu * (hi - lo);
  const vx = Math.cos(time * sp + ph) * 0.05 * (side ? -1 : 1);
  const vy = Math.cos(time * sp * 1.3 + ph * 2) * 0.046;
  return { x, y: geo.y(tt), t: tt, angle: Math.atan2(vy, vx) };
}

function beetles(v: PanelView, geo: Geo, s: AlloState, d: number): void {
  const time = v.still ? 0 : v.time;
  const zone = zoneOf(d);
  const showBridge = s.bridge && !v.hide;
  const list: { x: number; y: number; t: number; angle: number; color: string }[] = [];
  const meet = Math.min(1, Math.max(0, s.since / 6));
  for (const side of [0, 1] as const) {
    for (let i = 0; i < PER_SIDE; i++) {
      const k = i + side * 40;
      const jitter = rnd(k, 5) - 0.4;
      let color = sideColor(side, d, jitter);
      let p = home(geo, side, i, time);
      // jeder zweite Käfer läuft über die Brücke
      if (showBridge && i % 2 === 1) {
        const start = (i - 1) * 0.35;
        const f = Math.min(1, Math.max(0, (s.since - start) / 3.2));
        if (f > 0) {
          const other = home(geo, (1 - side) as 0 | 1, i, time);
          const [a, b] = geo.edge(BRIDGE_T);
          const by = geo.y(BRIDGE_T) + (rnd(k, 6) - 0.5) * 8;
          const from = { x: side ? b + 12 : a - 12, y: by };
          const to = { x: side ? a - 12 : b + 12, y: by };
          const seg = (p0: { x: number; y: number }, p1: { x: number; y: number }, q: number) => ({ x: p0.x + (p1.x - p0.x) * q, y: p0.y + (p1.y - p0.y) * q, t: BRIDGE_T, angle: Math.atan2(p1.y - p0.y, p1.x - p0.x) });
          p = f < 0.35 ? seg(p, from, f / 0.35) : f < 0.65 ? seg(from, to, (f - 0.35) / 0.3) : f < 1 ? seg(to, other, (f - 0.65) / 0.35) : other;
        }
      }
      // Vermischen: die Farben gleichen sich über die Zeit an
      if (showBridge && zone === 'mischen') color = mixColor(color, mixColor(sideColor(0, d, 0), sideColor(1, d, 0), 0.5), meet);
      list.push({ ...p, color });
    }
  }
  // Mischlinge in der Nähe der Brücke
  if (showBridge && zone === 'hybride') {
    const n = Math.round(8 * hybridFertility(d) * meet);
    const mid = mixColor(sideColor(0, d, 0), sideColor(1, d, 0), 0.5);
    for (let i = 0; i < n; i++) {
      const side = (i % 2) as 0 | 1;
      const t = BRIDGE_T + (i - n / 2) * 0.055 + 0.02 * Math.sin(time * 0.5 + i);
      const [a, b] = geo.edge(t);
      const off = geo.size(t) * (1.2 + (i % 3) * 0.9);
      list.push({ x: side ? b + off : a - off, y: geo.y(t), t, angle: Math.sin(time * 0.4 + i) + (side ? Math.PI : 0), color: mid });
    }
  }
  list.sort((p, q) => p.y - q.y);
  for (const p of list) drawBeetle(v.g, p.x, p.y, geo.size(p.t), p.angle, p.color, time * 6 + p.x * 0.1);
  // Genfluss: ab und zu fliegt ein Käfer über die Schlucht
  if (s.flow) {
    for (let i = 0; i < 2; i++) {
      const phase = v.still ? 0.4 + i * 0.25 : (v.time / 5 + i * 0.5) % 1;
      const dir = i ? -1 : 1;
      const t = i ? 0.36 : 0.82;
      const [a, b] = geo.edge(t);
      const from = dir > 0 ? a - 40 : b + 40;
      const to = dir > 0 ? b + 40 : a - 40;
      const x = from + (to - from) * phase;
      const y = geo.y(t) - Math.sin(phase * Math.PI) * 34;
      const g = v.g;
      g.save();
      g.strokeStyle = withAlpha('#ffffff', 0.85);
      g.setLineDash([3, 4]);
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(from, geo.y(t));
      g.quadraticCurveTo((from + to) / 2, geo.y(t) - 68, to, geo.y(t));
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = 'rgba(235,245,255,0.8)';
      for (const side of [-1, 1]) {
        g.beginPath();
        g.ellipse(x - 2, y + side * 6, 8, 3.4, side * (0.7 + 0.3 * Math.sin(v.time * 30)), 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
      drawBeetle(g, x, y, geo.size(t), dir > 0 ? -0.2 : Math.PI + 0.2, sideColor(dir > 0 ? 0 : 1, d, 0), 0);
    }
  }
}

function scene(v: PanelView, r: Rect, s: AlloState): void {
  const g = v.g;
  const d = distance(s.gen, s.flow);
  const geo = geometry(r);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 14);
  g.clip();
  landscape(v, geo);
  for (const [fx, ft, size] of [
    [0.07, 0.02, 0.5],
    [0.17, 0.06, 0.42],
    [0.3, 0.0, 0.34],
    [0.74, 0.04, 0.4],
    [0.86, 0.01, 0.52],
    [0.96, 0.1, 0.45],
  ] as const)
    tree(v, r.x + r.w * fx, geo.y(ft), Math.min(r.h * 0.2, r.w * 0.16) * size * 1.6);
  const built = s.bridge && !v.hide ? (v.still ? 1 : Math.min(1, s.since / 0.8)) : 0;
  if (built > 0) bridge(v, geo, built);
  beetles(v, geo, s, d);
  g.restore();
  const [a, b] = geo.edge(BRIDGE_T);
  v.hit('bruecke_x', { x: a - 12, y: geo.y(BRIDGE_T) - 24, w: b - a + 24, h: 48 }, v.tr('bridgeBtn'));
  // Kennzeichen der beiden Seiten
  for (const side of [0, 1] as const) {
    const text = v.tr(side ? 'rightSide' : 'left');
    const w = measure(v, text, 13, 700) + 36;
    const x = side ? r.x + r.w - w - 10 : r.x + 10;
    const y = r.y + 10;
    roundRect(g, x, y, w, 24, 12);
    g.fillStyle = withAlpha(v.th.dark ? '#111a26' : '#ffffff', 0.88);
    g.fill();
    g.fillStyle = sideColor(side, d, 0);
    g.beginPath();
    g.arc(x + 14, y + 12, 7, 0, Math.PI * 2);
    g.fill();
    label(v, text, x + 26, y + 12.5, { size: 13, weight: 700 });
  }
}

function graph(v: PanelView, r: Rect, s: AlloState): void {
  const g = v.g;
  const d = distance(s.gen, s.flow);
  const col = v.th.series[0]!;
  const a = chart(v, r, {
    title: v.tr('d_title'),
    accent: col,
    x1: GEN_MAX,
    y1: 100,
    xTicks: [0, 1000, 2000, 3000, 4000, 5000],
    yTicks: [0, LIMIT_MIX, LIMIT_SEPARATE, 100],
    xLabel: v.tr('d_gen'),
    yLabel: 'D',
  });
  const zones = [
    { lo: 0, hi: LIMIT_MIX, key: 'z_mischen', c: v.th.series[2]! },
    { lo: LIMIT_MIX, hi: LIMIT_SEPARATE, key: 'z_hybride', c: v.th.series[3]! },
    { lo: LIMIT_SEPARATE, hi: 100, key: 'z_getrennt', c: v.th.series[1]! },
  ];
  for (const z of zones) {
    g.fillStyle = withAlpha(z.c, v.th.dark ? 0.2 : 0.11);
    g.fillRect(a.left + 1, a.Y(z.hi), a.right - a.left - 1, a.Y(z.lo) - a.Y(z.hi));
  }
  // Zonennamen zuletzt und mit Saum, damit keine Linie hindurchläuft
  const names = () => {
    for (const z of zones) {
      const text = v.tr(z.key);
      // „getrennt“ links (dort läuft keine Linie), die anderen rechts
      const top = z.hi === 100;
      label(v, text, top ? a.left + 7 : a.right - 5, a.Y(z.hi) + 10, { size: fit(v, text, 12, a.right - a.left - 14, 700), weight: 700, align: top ? 'left' : 'right', color: mixColor(z.c, v.th.text, 0.35), halo: true });
    }
  };
  if (v.hide) {
    names();
    veil(v, { x: a.left + 8, y: a.top + 4, w: a.right - a.left - 16, h: a.bottom - a.top - 8 }, v.tr('veil'));
    return;
  }
  curve(v, a, GEN_MAX, (x) => distance(x, s.flow), withAlpha(col, 0.3), { width: 2, dash: [5, 4] });
  if (s.gen > 0) curve(v, a, s.gen, (x) => distance(x, s.flow), col, { width: 3 });
  handle(v, a, s.gen, d, col);
  names();
  const text = `D = ${v.fmt.num(d, 0)}`;
  const tw = measure(v, text, 15, 750);
  // unter dem Punkt und rechts davon: dort läuft die Kurve nicht
  const right = a.X(s.gen) + 12;
  const x = right + tw <= a.right ? right : a.right - tw - 2;
  label(v, text, x, a.Y(d) + 17 > a.bottom - 8 ? a.Y(d) - 15 : a.Y(d) + 17, { size: 15, weight: 750, color: col, halo: true });
  v.grab('gen', { x: a.left - 8, y: a.top - 8, w: a.right - a.left + 16, h: a.bottom - a.top + 16 }, (px) => s.onGen(Math.round(Math.max(0, Math.min(GEN_MAX, a.invX(px))) / 50) * 50));
}

export function outcomeKey(gen: number, flow: boolean, bridge: boolean): string {
  const d = distance(gen, flow);
  if (bridge) return `al_${zoneOf(d)}`;
  return flow ? 'al_flow' : gen < 100 ? 'al_start' : 'al_apart';
}

function status(v: PanelView, r: Rect, s: AlloState, inner: number): void {
  const col = v.th.series[2]!;
  card(v, r, col);
  clipTo(v, r, () => {
    const w = r.w - 2 * inner;
    let y = r.y + 10;
    const gen = `${v.fmt.num(s.gen, 0)} ${v.tr('d_gen')}`;
    label(v, gen, r.x + inner, y + 9, { size: fit(v, gen, 15.5, w, 750), weight: 750 });
    y += 24;
    const text = v.hide ? v.tr('al_hidden') : v.tr(outcomeKey(s.gen, s.flow, s.bridge));
    const note = v.tr('al_model');
    const noteH = paragraph(v, note, 0, 0, w, { size: 12, draw: false });
    y += paragraph(v, text, r.x + inner, y, w, { size: 14.5, weight: 600, maxH: r.y + r.h - y - noteH - 8 }) + 4;
    if (r.y + r.h - y >= noteH + 2) paragraph(v, note, r.x + inner, r.y + r.h - noteH - 6, w, { size: 12, color: v.th.muted });
  });
}

export function drawSeparation(v: PanelView, r: Rect, s: AlloState): void {
  const f = frame(r);
  const { pad, gap, inner, narrow } = f;
  if (narrow) {
    const w = r.w - 2 * pad;
    const sh = Math.round(r.h * 0.42);
    const ch = Math.round(r.h * 0.34);
    scene(v, { x: pad, y: pad, w, h: sh }, s);
    graph(v, { x: pad, y: pad + sh + gap, w, h: ch }, s);
    status(v, { x: pad, y: pad + sh + ch + 2 * gap, w, h: r.h - 2 * pad - sh - ch - 2 * gap }, s, inner);
    return;
  }
  const lw = Math.round((r.w - 2 * pad - gap) * 0.62);
  const rw = r.w - 2 * pad - gap - lw;
  scene(v, { x: pad, y: pad, w: lw, h: r.h - 2 * pad }, s);
  const ch = Math.round((r.h - 2 * pad) * 0.64);
  graph(v, { x: pad + lw + gap, y: pad, w: rw, h: ch }, s);
  status(v, { x: pad + lw + gap, y: pad + ch + gap, w: rw, h: r.h - 2 * pad - ch - gap }, s, inner);
}
