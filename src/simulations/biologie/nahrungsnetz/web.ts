/** Anordnung des Netzes: Arten nach Ernährungsstufe von unten (Produzenten) nach oben. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fit, label, measure, type PanelView } from '../../../sim-core/bio';
import { arrow, drawOrganism, plate, speciesName, type ArrowOptions, type Pt } from './common';
import { speciesOf, WEBS, type Habitat, type SpeciesId } from './model';

/** waagerechte Lage (0 … 1), so gewählt, dass sich die Pfeile nicht kreuzen */
export const XPOS: Record<SpeciesId, number> = {
  eiche: 0.22, graeser: 0.69, raupe: 0.17, waldmaus: 0.5, reh: 0.83, blaumeise: 0.17, waldkauz: 0.5, fuchs: 0.83, sperber: 0.17,
  schilf: 0.14, algen: 0.56, schnecke: 0.3, wasserfloh: 0.7, rotauge: 0.64, hecht: 0.43, graureiher: 0.83,
  klee: 0.22, wgras: 0.68, feldmaus: 0.28, heuschrecke: 0.72, bussard: 0.16, storch: 0.5, spinne: 0.84,
};

export interface Node {
  id: SpeciesId;
  x: number;
  /** Mitte des Bildes */
  y: number;
  s: number;
  /** Mitte des Namensschilds */
  ny: number;
  row: number;
  maxW: number;
}

export interface Web {
  r: Rect;
  nodes: Map<SpeciesId, Node>;
}

export function layoutWeb(r: Rect, h: Habitat): Web {
  const rows = WEBS[h].rows;
  const rowH = (r.h - 6) / rows.length;
  const slot = r.w / 3;
  const s = Math.max(30, Math.min(rowH - 42, slot * 0.86, 108));
  const nodes = new Map<SpeciesId, Node>();
  rows.forEach((ids, row) => {
    const bottom = r.y + r.h - 3 - row * rowH;
    // bei viel Höhe in die Mitte der Zeile rücken
    const free = Math.max(0, rowH - s - 44);
    const ny = bottom - 12 - free * 0.3;
    for (const id of ids) nodes.set(id, { id, x: r.x + XPOS[id] * r.w, y: ny - 5 - s / 2, s, ny, row, maxW: slot - 6 });
  });
  return { r, nodes };
}

export const nodeRect = (n: Node): Rect => {
  const w = Math.max(n.s, Math.min(n.maxW, 104));
  return { x: n.x - w / 2, y: n.y - n.s / 2, w, h: n.ny + 11 - (n.y - n.s / 2) };
};

/** Pfeil von der Nahrung zum Fresser; er läuft nur durch den Zwischenraum der Zeilen */
export function linkArrow(v: PanelView, w: Web, from: SpeciesId, to: SpeciesId, o: ArrowOptions): Pt {
  const a = w.nodes.get(from)!;
  const b = w.nodes.get(to)!;
  const dx = b.x - a.x;
  if (b.row > a.row) {
    return arrow(v, { x: a.x + dx * 0.13, y: a.y - a.s * 0.4 }, { x: b.x - dx * 0.13, y: b.ny + 11 }, o);
  }
  if (b.row < a.row) return arrow(v, { x: a.x + dx * 0.13, y: a.ny + 11 }, { x: b.x - dx * 0.13, y: b.y - b.s * 0.4 }, o);
  // gleiche Zeile: Bogen oben herum
  const dir = Math.sign(dx) || 1;
  return arrow(v, { x: a.x + dir * a.s * 0.3, y: a.y - a.s * 0.4 }, { x: b.x - dir * b.s * 0.3, y: b.y - b.s * 0.4 }, { ...o, vertical: false });
}

export interface NodeLook {
  color?: string;
  strong?: boolean;
  dashed?: boolean;
  alpha?: number;
}

export function drawNodes(v: PanelView, w: Web, h: Habitat, look: (id: SpeciesId) => NodeLook): void {
  speciesOf(h).forEach((id, i) => {
    const n = w.nodes.get(id)!;
    const l = look(id);
    drawOrganism(v, id, n.x, n.y, n.s, { alpha: l.alpha, bob: i * 1.3 });
    plate(v, speciesName(v, id), n.x, n.ny, n.maxW, { color: l.color, strong: l.strong, dashed: l.dashed, size: n.s < 52 ? 12 : 13 });
  });
}

/** Streifen mit den Destruenten (ohne Pfeile: sie zersetzen Reste von allen) */
export function decomposers(v: PanelView, r: Rect, h: Habitat): void {
  const g = v.g;
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.dark ? '#33261a' : '#e9dcc8', 0.94);
  g.fill();
  g.strokeStyle = withAlpha(v.th.series[5]!, 0.6);
  g.lineWidth = 1.2;
  g.stroke();
  const list = WEBS[h].decomposers;
  const stacked = r.h >= 92;
  const s = Math.min(r.h - 8, 34);
  const titleY = stacked ? r.y + 14 : r.y + r.h / 2 - 8;
  const textW = stacked ? r.w - 16 : r.w - list.length * (s + 4) - 20;
  const t = v.tr('decomposers');
  label(v, t, r.x + 10, titleY, { size: fit(v, t, 14, textW, 700), weight: 700 });
  const d = v.tr('decompose');
  const size = fit(v, d, 12.5, textW);
  if (measure(v, d, size) <= textW) label(v, d, r.x + 10, titleY + 17, { size, color: v.th.muted });
  if (stacked) {
    const each = (r.w - 12) / list.length;
    const size = Math.min(each - 6, r.h - 62, 64);
    list.forEach((id, i) => {
      const x = r.x + 6 + each * (i + 0.5);
      drawOrganism(v, id, x, r.y + 42 + size / 2, size);
      label(v, speciesName(v, id), x, r.y + r.h - 10, { size: fit(v, speciesName(v, id), 12, each - 2), align: 'center' });
    });
  } else list.forEach((id, i) => drawOrganism(v, id, r.x + r.w - (list.length - i - 0.5) * (s + 4) - 6, r.y + r.h / 2, s, { glow: true }));
}
