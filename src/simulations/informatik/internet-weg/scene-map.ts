/**
 * Netzplan: gemeinsame Zeichnung für „Die ganze Reise“ und „Netz und Umwege“.
 * Breit liegt der Weg waagrecht, am Handy von oben nach unten.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { NET, NODES, type NodeId } from './model';
import { along, arrowHead, askColor, device, letter, tag, type Pt } from './scene-parts';

export interface MapLayout {
  pos: Record<NodeId, Pt>;
  /** Kantenlänge der Gerätesymbole. */
  size: number;
}

/** Am Handy: Weg nach draußen oben, Router in der Mitte, Server unten. */
const NARROW: Record<NodeId, Pt> = {
  pc: { x: 0, y: 0 },
  heim: { x: 0.36, y: 0 },
  prov: { x: 0.72, y: 0 },
  dns: { x: 1, y: 0 },
  r1: { x: 0.18, y: 1 / 3 },
  r2: { x: 0.88, y: 1 / 3 },
  r3: { x: 0.52, y: 0.62 },
  a: { x: 0, y: 1 },
  r4: { x: 0.33, y: 1 },
  r5: { x: 0.67, y: 1 },
  b: { x: 1, y: 1 },
};

export function mapLayout(r: Rect, compact: boolean): MapLayout {
  const size = compact ? 34 : 46;
  const pos = {} as Record<NodeId, Pt>;
  // Rand für Symbol und Beschriftung
  const mx = compact ? 44 : 50;
  const top = size / 2 + 2;
  const bottom = size / 2 + 16;
  for (const n of NODES) {
    const f = compact ? NARROW[n.id] : { x: n.u, y: n.v };
    pos[n.id] = { x: r.x + mx + f.x * (r.w - 2 * mx), y: r.y + top + f.y * (r.h - top - bottom) };
  }
  return { pos, size };
}

export interface MapState {
  off: ReadonlySet<string>;
  /** Hervorgehobener Weg. */
  path: readonly string[] | null;
  /** Wo gerade etwas passiert. */
  active: string | null;
  /** Laufzeiten an die Leitungen schreiben. */
  times: boolean;
  /** Geräte antippbar machen. */
  tap: boolean;
  color?: string;
}

export function drawMap(v: View, r: Rect, s: MapState): MapLayout {
  const L = mapLayout(r, v.compact);
  const g = v.g;
  const onPath = (a: string, b: string) => {
    if (!s.path) return false;
    const i = s.path.indexOf(a);
    return i >= 0 && (s.path[i + 1] === b || s.path[i - 1] === b);
  };
  const col = s.color ?? askColor(v);
  for (const e of NET.edges) {
    const a = L.pos[e.a as NodeId];
    const b = L.pos[e.b as NodeId];
    const dead = s.off.has(e.a) || s.off.has(e.b);
    const hot = !dead && onPath(e.a, e.b);
    g.save();
    g.strokeStyle = hot ? col : withAlpha(v.th.text, dead ? 0.15 : 0.3);
    g.lineWidth = hot ? 5 : 2.5;
    if (dead) g.setLineDash([4, 5]);
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
    g.restore();
    if (s.times && !dead) {
      const m = along([a, b], 0.5);
      const label = v.tr('ms', { t: e.ms });
      const w = measure(v, label, 11.5, 600) + 6;
      g.save();
      g.fillStyle = v.th.bg;
      g.fillRect(m.x - w / 2, m.y - 8, w, 16);
      g.restore();
      text(v, label, m.x, m.y + 0.5, { size: 11.5, weight: hot ? 700 : 500, align: 'center', base: 'middle', color: hot ? col : v.th.muted });
    }
  }
  for (const n of NODES) {
    const p = L.pos[n.id];
    const off = s.off.has(n.id);
    device(v, n.kind, p.x, p.y, L.size, { off, active: s.active === n.id || (s.path?.includes(n.id) ?? false), color: s.active === n.id ? v.th.series[3] : col });
    const name = n.name[v.lang];
    const ly = p.y + L.size / 2 + 12;
    const lw = measure(v, name, 11.5, 600) + 4;
    g.save();
    g.fillStyle = withAlpha(v.th.bg, 0.85);
    g.fillRect(p.x - lw / 2, ly - 10, lw, 13);
    g.restore();
    text(v, name, p.x, ly, { size: 11.5, weight: 600, align: 'center' });
    if (s.tap) {
      const h = Math.max(46, L.size);
      v.hit(`node-${n.id}`, { x: p.x - h / 2, y: p.y - h / 2, w: h, h: Math.max(h, ly + 4 - (p.y - h / 2)) }, v.tr(off ? 'nodeOff' : 'nodeOn', { n: name }));
    }
  }
  return L;
}

/** Nachricht auf dem Weg; `move` = Anteil 0 … 1, `null` = angehalten in der Mitte. */
export function drawTravel(v: View, r: Rect, L: MapLayout, path: readonly string[], label: string, color: string, move: number | null): void {
  const pts = path.map((id) => L.pos[id as NodeId]);
  const last = pts[pts.length - 1]!;
  const before = pts[pts.length - 2]!;
  // Pfeilspitze kurz vor dem Ziel, damit das Gerät sie nicht verdeckt
  const d = Math.hypot(last.x - before.x, last.y - before.y);
  const f = Math.max(0, 1 - (L.size / 2 + 3) / d);
  arrowHead(v, before, { x: before.x + (last.x - before.x) * f, y: before.y + (last.y - before.y) * f }, color, 13);
  // Angehalten: mitten auf der längsten Leitung, damit kein Gerät verdeckt ist
  let rest = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const len = (k: number) => Math.hypot(pts[k + 1]!.x - pts[k]!.x, pts[k + 1]!.y - pts[k]!.y);
    if (len(i) > len(rest) + 1) rest = i;
  }
  const p = move === null ? along([pts[rest]!, pts[rest + 1]!], 0.5) : along(pts, move);
  letter(v, p.x, p.y, color);
  // Der Inhalt steht an einer freien Stelle: breit oben links, am Handy unter dem Plan
  tag(v, label, v.compact ? r.x + r.w / 2 : r.x + 100, v.compact ? r.y + r.h + 13 : r.y + 24, color, r.x + 2, r.x + r.w - 2, 13);
}
