/**
 * Schaltnetze zeichnen: Gattersymbole nach IEC 60617 (Rechteck) oder in
 * amerikanischer Form, Schalter, Lampen, Leitungen mit Knotenpunkten.
 *
 * Signale sind nie nur an der Farbe zu erkennen: 1 = dicke Leitung und „1“,
 * 0 = dünne Leitung und „0“, offen = gestrichelt und „?“.
 */
import { roundRect, withAlpha } from '../../draw';
import type { Rect } from '../../surface';
import type { Theme } from '../../theme';
import { monoFont } from '../style';
import { evalOrder, GRID_H, GRID_W, nodeName, nodeSize, pinOffset, type Circuit, type CircuitNode, type GateType, type NodeType, type Signal } from './logic';

export type SymbolStyle = 'iec' | 'us';

/** Zeichen im Rechteck nach IEC 60617. */
export const IEC_SIGN: Record<GateType, string> = { and: '&', nand: '&', or: '≥1', nor: '≥1', xor: '=1', xnor: '=1', not: '1' };

export const isInverted = (t: GateType): boolean => t === 'not' || t === 'nand' || t === 'nor' || t === 'xnor';

/** Umrechnung Raster → Pixel. */
export interface CircuitGeom {
  x: number;
  y: number;
  /** Pixel je Rasterschritt. */
  u: number;
}

/** Arbeitsfläche mittig in ein Rechteck legen (ganzes Raster). */
export function gridGeom(r: Rect): CircuitGeom {
  const u = Math.min(r.w / (GRID_W + 0.4), r.h / (GRID_H + 0.4));
  return { u, x: r.x + (r.w - u * GRID_W) / 2, y: r.y + (r.h - u * GRID_H) / 2 };
}

/** Schaltung so groß wie möglich in ein Rechteck legen (nach ihrem Inhalt). */
export function fitGeom(r: Rect, c: Circuit, maxU = 24): CircuitGeom {
  if (!c.nodes.length) return gridGeom(r);
  const x0 = Math.min(...c.nodes.map((n) => n.x)) - 0.3;
  const y0 = Math.min(...c.nodes.map((n) => n.y)) - 0.4;
  const x1 = Math.max(...c.nodes.map((n) => n.x + nodeSize(n).w)) + 0.3;
  const y1 = Math.max(...c.nodes.map((n) => n.y + nodeSize(n).h)) + 0.4;
  const u = Math.min(maxU, r.w / (x1 - x0), r.h / (y1 - y0));
  return { u, x: r.x + (r.w - u * (x1 - x0)) / 2 - x0 * u, y: r.y + (r.h - u * (y1 - y0)) / 2 - y0 * u };
}

export function nodeRect(gm: CircuitGeom, n: CircuitNode): Rect {
  const s = nodeSize(n);
  return { x: gm.x + n.x * gm.u, y: gm.y + n.y * gm.u, w: s.w * gm.u, h: s.h * gm.u };
}

/** Anschlusspunkt in Rasterkoordinaten. */
export function outPin(n: CircuitNode): { x: number; y: number } {
  const s = nodeSize(n);
  return { x: n.x + s.w, y: n.y + s.h / 2 };
}
export function inPin(n: CircuitNode, pin: number): { x: number; y: number } {
  return { x: n.x, y: n.y + pinOffset(n, pin) };
}
export const toPx = (gm: CircuitGeom, p: { x: number; y: number }) => ({ x: gm.x + p.x * gm.u, y: gm.y + p.y * gm.u });

/* ----------------------------- Leitungen ------------------------------ */

export interface Wire {
  from: number;
  to: number;
  pin: number;
  /** Eckpunkte in Rasterkoordinaten, nur waagrechte und senkrechte Stücke. */
  points: { x: number; y: number }[];
}

type Seg = { a: { x: number; y: number }; b: { x: number; y: number }; from: number };

function segments(points: { x: number; y: number }[], from: number): Seg[] {
  const out: Seg[] = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    if (a.x !== b.x || a.y !== b.y) out.push({ a, b, from });
  }
  return out;
}

const between = (v: number, a: number, b: number, m = 0) => v > Math.min(a, b) - m && v < Math.max(a, b) + m;

function overlap1(a0: number, a1: number, b0: number, b1: number): number {
  return Math.max(0, Math.min(Math.max(a0, a1), Math.max(b0, b1)) - Math.max(Math.min(a0, a1), Math.min(b0, b1)));
}

/** Kosten eines Wegs: durch Gatter laufen ist teuer, auf fremden Leitungen liegen auch. */
function pathCost(c: Circuit, segs: Seg[], placed: Seg[], from: number, to: number): number {
  let cost = 0;
  for (const s of segs) {
    const hor = s.a.y === s.b.y;
    cost += Math.abs(s.a.x - s.b.x) + Math.abs(s.a.y - s.b.y);
    c.nodes.forEach((n, i) => {
      const z = nodeSize(n);
      const m = i === from || i === to ? -0.05 : 0.2;
      const hit = hor ? between(s.a.y, n.y, n.y + z.h, m) && overlap1(s.a.x, s.b.x, n.x - m, n.x + z.w + m) > 0.05 : between(s.a.x, n.x, n.x + z.w, m) && overlap1(s.a.y, s.b.y, n.y - m, n.y + z.h + m) > 0.05;
      if (hit) cost += 200;
    });
    for (const p of placed) {
      const ph = p.a.y === p.b.y;
      if (ph !== hor) {
        if (p.from !== s.from) {
          const x = hor ? p.a.x : s.a.x;
          const y = hor ? s.a.y : p.a.y;
          if (between(x, hor ? s.a.x : p.a.x, hor ? s.b.x : p.b.x) && between(y, hor ? p.a.y : s.a.y, hor ? p.b.y : s.b.y)) cost += 1.5;
        }
        continue;
      }
      const near = hor ? Math.abs(p.a.y - s.a.y) : Math.abs(p.a.x - s.a.x);
      const len = hor ? overlap1(p.a.x, p.b.x, s.a.x, s.b.x) : overlap1(p.a.y, p.b.y, s.a.y, s.b.y);
      if (len <= 0) continue;
      if (p.from === s.from) {
        if (near === 0) cost -= len * 0.6;
      } else if (near < 0.35) cost += 40 + len * 5;
    }
  }
  return cost;
}

const cache = new Map<string, Wire[]>();

/** Leitungen aller Verbindungen führen (drei Stücke, bei Hindernissen fünf). */
export function routeWires(c: Circuit): Wire[] {
  const sig = JSON.stringify(c.nodes.map((n) => [n.type, n.x, n.y, n.src]));
  const known = cache.get(sig);
  if (known) return known;
  const wires: Wire[] = [];
  const placed: Seg[] = [];
  const maxY = Math.max(GRID_H, ...c.nodes.map((n) => n.y + nodeSize(n).h));
  const jobs = c.nodes.flatMap((n, to) => n.src.flatMap((from, pin) => (from === null || !c.nodes[from] ? [] : [{ from, to, pin }])));
  // kurze Wege zuerst, damit lange ausweichen
  jobs.sort((p, q) => len(p) - len(q));
  function len(j: { from: number; to: number; pin: number }): number {
    const a = outPin(c.nodes[j.from]!);
    const b = inPin(c.nodes[j.to]!, j.pin);
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  }
  for (const j of jobs) {
    const a = outPin(c.nodes[j.from]!);
    const b = inPin(c.nodes[j.to]!, j.pin);
    let best: { x: number; y: number }[] | null = null;
    let bestC = Infinity;
    const consider = (pts: { x: number; y: number }[], extra: number) => {
      const cost = extra + pathCost(c, segments(pts, j.from), placed, j.from, j.to);
      if (cost < bestC) {
        bestC = cost;
        best = pts;
      }
    };
    if (b.x - a.x >= 1) {
      if (a.y === b.y) consider([a, b], 0);
      for (let x = a.x + 0.5; x <= b.x - 0.5; x += 0.5) consider([a, { x, y: a.y }, { x, y: b.y }, b], x < a.x + 1 && b.x - a.x > 1.5 ? 1.8 : 1);
    }
    if (bestC > 60) {
      for (let y = -0.2; y <= maxY + 0.2; y += 0.5)
        for (const dx1 of [0.5, 1, 1.5, 2])
          for (const dx2 of [0.5, 1, 1.5, 2]) {
            const x1 = a.x + dx1;
            const x2 = b.x - dx2;
            consider([a, { x: x1, y: a.y }, { x: x1, y }, { x: x2, y }, { x: x2, y: b.y }, b], 4);
          }
    }
    const pts = best ?? [a, b];
    wires.push({ ...j, points: pts });
    placed.push(...segments(pts, j.from));
  }
  if (cache.size > 40) cache.clear();
  cache.set(sig, wires);
  return wires;
}

/** Punkte, an denen sich eine Leitung verzweigt (kommen als Punkt ins Bild). */
export function junctions(wires: readonly Wire[]): { x: number; y: number; from: number }[] {
  const out: { x: number; y: number; from: number }[] = [];
  const bySource = new Map<number, Wire[]>();
  for (const w of wires) bySource.set(w.from, [...(bySource.get(w.from) ?? []), w]);
  for (const [from, list] of bySource) {
    if (list.length < 2) continue;
    const segs = list.flatMap((w) => segments(w.points, from));
    const seen = new Set<string>();
    for (const w of list)
      for (const p of w.points.slice(1, -1)) {
        const id = `${p.x},${p.y}`;
        if (seen.has(id)) continue;
        seen.add(id);
        const dirs = new Set<string>();
        for (const s of segs) {
          const hor = s.a.y === s.b.y;
          if (hor && s.a.y === p.y && p.x >= Math.min(s.a.x, s.b.x) && p.x <= Math.max(s.a.x, s.b.x)) {
            if (p.x > Math.min(s.a.x, s.b.x)) dirs.add('l');
            if (p.x < Math.max(s.a.x, s.b.x)) dirs.add('r');
          } else if (!hor && s.a.x === p.x && p.y >= Math.min(s.a.y, s.b.y) && p.y <= Math.max(s.a.y, s.b.y)) {
            if (p.y > Math.min(s.a.y, s.b.y)) dirs.add('t');
            if (p.y < Math.max(s.a.y, s.b.y)) dirs.add('b');
          }
        }
        if (dirs.size >= 3) out.push({ ...p, from });
      }
  }
  return out;
}

/** Farbe eines Signals. */
export function signalColor(th: Theme, s: Signal): string {
  return s === 1 ? th.series[3]! : th.muted;
}

export function signalText(s: Signal): string {
  return s === null ? '?' : String(s);
}

/** Leitungsstück als Polylinie im Stil des Signals. */
export function strokeSignal(g: CanvasRenderingContext2D, th: Theme, pts: readonly { x: number; y: number }[], s: Signal, u = 18): void {
  g.save();
  g.strokeStyle = signalColor(th, s);
  g.lineWidth = s === 1 ? Math.max(3, u * 0.2) : 1.6;
  g.setLineDash(s === null ? [5, 4] : []);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.stroke();
  g.restore();
}

/* ------------------------------- Symbole ------------------------------ */

export interface GateDrawOptions {
  style: SymbolStyle;
  /** Rahmenfarbe (Standard: Textfarbe). */
  color?: string;
  selected?: boolean;
  /** Hervorgehoben (Schritt für Schritt). */
  active?: boolean;
  pins?: number;
}

/** Gatter in ein Rechteck zeichnen; der Verneinungskreis sitzt rechts am Rand. */
export function drawGate(g: CanvasRenderingContext2D, th: Theme, r: Rect, t: GateType, o: GateDrawOptions): void {
  const inv = isInverted(t);
  const rad = Math.max(3, Math.min(r.w, r.h) * 0.11);
  const body: Rect = { ...r, w: inv ? r.w - 2 * rad : r.w };
  const col = o.color ?? th.text;
  g.save();
  g.lineWidth = o.selected || o.active ? 3 : Math.max(1.8, r.w * 0.03);
  g.strokeStyle = o.selected ? th.series[0]! : o.active ? th.series[4]! : col;
  g.fillStyle = th.bg;
  const paint = () => {
    g.fillStyle = th.bg;
    g.fill();
    g.fillStyle = withAlpha(th.series[o.active ? 4 : 0]!, th.dark ? 0.22 : 0.1);
    g.fill();
    g.stroke();
  };
  if (o.style === 'iec') {
    roundRect(g, body.x, body.y, body.w, body.h, 2);
    paint();
    g.fillStyle = th.text;
    g.font = `700 ${Math.max(12, Math.min(body.h * 0.42, body.w * 0.42))}px ${th.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(IEC_SIGN[t], body.x + body.w / 2, body.y + Math.min(body.h / 2, body.w * 0.62) + 1);
  } else {
    const { x, y, w, h } = body;
    g.lineJoin = 'round';
    g.beginPath();
    if (t === 'not') {
      g.moveTo(x, y);
      g.lineTo(x + w, y + h / 2);
      g.lineTo(x, y + h);
      g.closePath();
    } else if (t === 'and' || t === 'nand') {
      const k = Math.min(w * 0.5, h / 2);
      g.moveTo(x, y);
      g.lineTo(x + w - k, y);
      g.bezierCurveTo(x + w - k + k * 1.33, y, x + w - k + k * 1.33, y + h, x + w - k, y + h);
      g.lineTo(x, y + h);
      g.closePath();
    } else {
      const off = t === 'xor' || t === 'xnor' ? w * 0.14 : 0;
      const back = w * 0.2;
      g.moveTo(x + off, y);
      g.quadraticCurveTo(x + w * 0.68, y, x + w, y + h / 2);
      g.quadraticCurveTo(x + w * 0.68, y + h, x + off, y + h);
      g.quadraticCurveTo(x + off + back, y + h / 2, x + off, y);
      g.closePath();
    }
    paint();
    if (t === 'or' || t === 'nor' || t === 'xor' || t === 'xnor') {
      // Leitungen bis an den runden Rücken verlängern
      const off = t === 'xor' || t === 'xnor' ? w * 0.14 : 0;
      const k = o.pins ?? 2;
      g.save();
      g.lineWidth = 1.6;
      g.strokeStyle = th.muted;
      for (let i = 0; i < k; i++) {
        const f = k === 2 ? (i ? 1 - 0.5 / 3 : 0.5 / 3) : (i + 0.5) / k;
        const bx = x + 2 * f * (1 - f) * w * 0.2;
        g.beginPath();
        g.moveTo(x, y + f * h);
        g.lineTo(bx, y + f * h);
        g.stroke();
      }
      g.restore();
      if (off) {
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + w * 0.2, y + h / 2, x, y + h);
        g.stroke();
      }
    }
  }
  if (inv) {
    g.beginPath();
    g.arc(body.x + body.w + rad, r.y + r.h / 2, rad - g.lineWidth / 4, 0, Math.PI * 2);
    g.fillStyle = th.bg;
    g.fill();
    g.stroke();
  }
  g.restore();
}

/** Schalter: Kippschalter mit Namen und Wert. */
export function drawSwitch(g: CanvasRenderingContext2D, th: Theme, r: Rect, name: string, on: boolean | null, selected = false): void {
  const col = on ? th.series[3]! : th.muted;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, Math.min(8, r.h * 0.22));
  g.fillStyle = th.bg;
  g.fill();
  g.fillStyle = withAlpha(col, on ? (th.dark ? 0.4 : 0.24) : 0.1);
  g.fill();
  g.strokeStyle = selected ? th.series[0]! : col;
  g.lineWidth = selected ? 3 : on ? 2.4 : 1.6;
  g.stroke();
  const s = Math.min(r.w, r.h);
  g.fillStyle = th.text;
  g.textBaseline = 'middle';
  g.textAlign = 'center';
  g.font = `700 ${Math.max(11, s * 0.36)}px ${th.font}`;
  g.fillText(name, r.x + r.w * (on === null ? 0.5 : 0.29), r.y + r.h / 2 + 1);
  g.font = monoFont(Math.max(12, s * 0.46), 700);
  if (on !== null) g.fillText(on ? '1' : '0', r.x + r.w * 0.7, r.y + r.h / 2 + 1);
  g.restore();
}

/** Lampe: leuchtet bei 1 (Strahlen), bei 0 leer, offen mit „?“. */
export function drawLamp(g: CanvasRenderingContext2D, th: Theme, r: Rect, name: string, s: Signal, selected = false, neutral = false): void {
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const rad = Math.min(r.w, r.h) * 0.46;
  const col = signalColor(th, s);
  g.save();
  if (s === 1) {
    g.fillStyle = withAlpha(th.series[3]!, th.dark ? 0.28 : 0.2);
    g.beginPath();
    g.arc(cx, cy, rad * 1.35, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = col;
    g.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * rad * 1.12, cy + Math.sin(a) * rad * 1.12);
      g.lineTo(cx + Math.cos(a) * rad * 1.36, cy + Math.sin(a) * rad * 1.36);
      g.stroke();
    }
  }
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.fillStyle = th.bg;
  g.fill();
  if (s === 1) {
    g.fillStyle = withAlpha(col, th.dark ? 0.5 : 0.35);
    g.fill();
  }
  g.strokeStyle = selected ? th.series[0]! : s === 1 ? col : th.text;
  g.lineWidth = selected ? 3 : 2;
  g.setLineDash(s === null && !neutral ? [4, 3] : []);
  g.stroke();
  g.fillStyle = th.text;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `700 ${Math.max(11, rad * 0.62)}px ${th.font}`;
  g.fillText(name, neutral ? cx : cx - rad * 0.36, cy + 1);
  g.font = monoFont(Math.max(12, rad * 0.85), 700);
  if (!neutral) g.fillText(signalText(s), cx + rad * 0.36, cy + 1);
  g.restore();
}

/* ---------------------------- Ganze Schaltung -------------------------- */

export interface DrawCircuitOptions {
  style: SymbolStyle;
  /** Signale je Bauteil; `null` = ohne Werte zeichnen (neutraler Schaltplan). */
  values: readonly Signal[] | null;
  /** Ausgewählter Knoten. */
  selected?: number | null;
  /** Gerade ausgewerteter Knoten (Schritt für Schritt). */
  active?: number | null;
  /** Ziffer 0/1 an jedem Gatterausgang. */
  digits?: boolean;
  names?: (i: number) => string;
}

export function drawCircuit(g: CanvasRenderingContext2D, th: Theme, gm: CircuitGeom, c: Circuit, o: DrawCircuitOptions): void {
  const wires = routeWires(c);
  const neutral = o.values === null;
  // neutral: alle Leitungen dünn und durchgezogen wie bei 0
  const val = (i: number): Signal => (o.values ? (o.values[i] ?? null) : 0);
  const px = (p: { x: number; y: number }) => toPx(gm, p);
  // 0 und offen zuerst, damit Leitungen mit 1 oben liegen
  const rank = (s: Signal) => (s === null ? 0 : s === 0 ? 1 : 2);
  for (const w of [...wires].sort((a, b) => rank(val(a.from)) - rank(val(b.from)))) strokeSignal(g, th, w.points.map(px), val(w.from), gm.u);
  for (const j of junctions(wires)) {
    const p = px(j);
    g.beginPath();
    g.arc(p.x, p.y, Math.max(3, gm.u * 0.19), 0, Math.PI * 2);
    g.fillStyle = signalColor(th, val(j.from));
    g.fill();
  }
  // offene Eingänge: kurzer gestrichelter Stummel mit Ring
  for (const n of c.nodes)
    n.src.forEach((s, pin) => {
      if (s !== null) return;
      const p = px(inPin(n, pin));
      strokeSignal(g, th, [{ x: p.x - gm.u * 0.7, y: p.y }, p], null, gm.u);
    });
  for (const i of evalOrder(c)) {
    const n = c.nodes[i]!;
    const r = nodeRect(gm, n);
    const now = val(i);
    const name = o.names?.(i) ?? nodeName(c, i);
    if (n.type === 'in') drawSwitch(g, th, r, name, neutral ? null : now === 1, o.selected === i);
    else if (n.type === 'out') drawLamp(g, th, r, name, now, o.selected === i, neutral);
    else {
      drawGate(g, th, r, n.type, { style: o.style, selected: o.selected === i, active: o.active === i, pins: n.src.length });
      if (!neutral && o.digits !== false && gm.u >= 9) {
        const p = px(outPin(n));
        g.save();
        g.font = monoFont(Math.max(11, gm.u * 0.72), 700);
        g.textAlign = 'left';
        g.textBaseline = 'bottom';
        g.lineWidth = 3;
        g.strokeStyle = th.bg;
        g.strokeText(signalText(now), p.x + 3, p.y - 3);
        g.fillStyle = signalColor(th, now);
        g.fillText(signalText(now), p.x + 3, p.y - 3);
        g.restore();
      }
    }
  }
}

/** Kleines Schaltzeichen für Paletten und Knöpfe. */
export function drawNodeIcon(g: CanvasRenderingContext2D, th: Theme, r: Rect, t: NodeType, style: SymbolStyle): void {
  if (t === 'in') drawSwitch(g, th, r, 'A', false);
  else if (t === 'out') drawLamp(g, th, r, 'X', 0);
  else {
    g.save();
    g.strokeStyle = th.text;
    g.lineWidth = 1.4;
    const lines = t === 'not' ? [0.5] : [0.22, 0.78];
    g.beginPath();
    for (const f of lines) {
      g.moveTo(r.x - 5, r.y + f * r.h);
      g.lineTo(r.x + (style === 'us' && t !== 'and' && t !== 'nand' && t !== 'not' ? 3 : 0), r.y + f * r.h);
    }
    g.moveTo(r.x + r.w, r.y + r.h / 2);
    g.lineTo(r.x + r.w + 5, r.y + r.h / 2);
    g.stroke();
    g.restore();
    drawGate(g, th, r, t, { style });
  }
}
