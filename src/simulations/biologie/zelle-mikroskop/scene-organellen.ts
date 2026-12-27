/**
 * Ansicht „Organellen“: links die Zelle mit markiertem Bestandteil, von dort
 * der Zoom auf den großen Bau mit Beschriftung, daneben Aufgabe und Vergleich.
 */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, drawChannel, drawOrganelle, drawStraightMembrane, label, loc, measure, T, type BioView, type OrganelleId } from '../../../sim-core/bio';
import { drawCell } from './cells';
import { blocks, chips } from './common';
import { CELL_NAMES, DETAILS, detail, part, type CellType, type DetailId } from './model';

export interface DetailState {
  id: string;
  hidden: boolean;
}

/** Beschriftung: Ankerpunkt am Bau (in r) und Platz des Textes (−1…1 im Kasten) */
interface Note {
  at: [number, number];
  to: [number, number];
  de: string;
  en: string;
}

const NOTES: Record<DetailId, Note[]> = {
  nucleus: [
    { at: [-0.62, -0.68], to: [-0.6, -1], de: 'Kernhülle (doppelt)', en: 'double envelope' },
    { at: [0.86, -0.18], to: [0.7, -1], de: 'Kernpore', en: 'nuclear pore' },
    { at: [-0.5, 0.2], to: [-0.6, 1], de: 'Chromatin (DNA)', en: 'chromatin (DNA)' },
    { at: [0.14, 0.12], to: [0.55, 1], de: 'Kernkörperchen', en: 'nucleolus' },
  ],
  mitochondrion: [
    { at: [-0.5, -0.44], to: [-0.6, -1], de: 'äußere Membran', en: 'outer membrane' },
    { at: [0.62, -0.27], to: [0.6, -1], de: 'innere Membran', en: 'inner membrane' },
    { at: [-0.22, 0.12], to: [-0.6, 1], de: 'Falte (Crista)', en: 'fold (crista)' },
    { at: [0.56, 0.08], to: [0.55, 1], de: 'Matrix (Innenraum)', en: 'matrix (inside)' },
  ],
  chloroplast: [
    { at: [-0.45, -0.48], to: [-0.6, -1], de: 'doppelte Hülle', en: 'double envelope' },
    { at: [0.19, -0.3], to: [0.55, -1], de: 'Thylakoidstapel (Granum)', en: 'thylakoid stack (granum)' },
    { at: [-0.38, 0], to: [-0.6, 1], de: 'Lamelle', en: 'lamella' },
    { at: [0.38, 0.3], to: [0.55, 1], de: 'Stroma (Grundmasse)', en: 'stroma' },
  ],
  vacuole: [
    { at: [-0.45, -0.62], to: [-0.5, -1], de: 'Vakuolenmembran', en: 'vacuole membrane' },
    { at: [0.2, 0.2], to: [0.4, 1], de: 'Zellsaft', en: 'cell sap' },
  ],
  wall: [
    { at: [-0.5, -0.42], to: [-0.6, -1], de: 'Mittellamelle', en: 'middle lamella' },
    { at: [0.4, -0.1], to: [0.55, -1], de: 'Zellulosefasern', en: 'cellulose fibres' },
    { at: [-0.3, 0.52], to: [-0.55, 1], de: 'Zellmembran', en: 'cell membrane' },
    { at: [0.5, 0.7], to: [0.55, 1], de: 'Zellplasma', en: 'cytoplasm' },
  ],
  membrane: [
    { at: [-0.62, -0.25], to: [-0.6, -1], de: 'Lipidkopf (wasserliebend)', en: 'lipid head (water-loving)' },
    { at: [0.05, -0.2], to: [0.5, -1], de: 'Kanalprotein', en: 'channel protein' },
    { at: [-0.5, 0.06], to: [-0.6, 1], de: 'Fettsäureschwänze', en: 'fatty acid tails' },
    { at: [0.6, 0.25], to: [0.55, 1], de: 'Doppelschicht', en: 'bilayer' },
  ],
  er: [
    { at: [-0.5, -0.63], to: [-0.55, -1], de: 'Ribosomen', en: 'ribosomes' },
    { at: [0.3, -0.12], to: [0.5, -1], de: 'Membransack', en: 'membrane sac' },
    { at: [0, 0.51], to: [0, 1], de: 'raues ER: mit Ribosomen', en: 'rough ER: with ribosomes' },
  ],
  golgi: [
    { at: [-0.4, -0.4], to: [-0.55, -1], de: 'Membransack', en: 'membrane sac' },
    { at: [0.98, 0.34], to: [0.55, -1], de: 'Bläschen (Vesikel)', en: 'vesicle' },
    { at: [0, 0.52], to: [0, 1], de: 'Stapel', en: 'stack' },
  ],
  ribosome: [
    { at: [0.3, -0.62], to: [0.45, -1], de: 'kleine Untereinheit', en: 'small subunit' },
    { at: [-0.3, 0.4], to: [-0.45, 1], de: 'große Untereinheit', en: 'large subunit' },
  ],
};

/** Zellwand im Schnitt: Faserschichten zwischen Mittellamelle und Membran */
function wallBlock(v: BioView, cx: number, cy: number, r: number): void {
  const g = v.g;
  const c = bioColors(v.th);
  g.save();
  roundRect(g, cx - r, cy - r * 0.62, 2 * r, r * 1.5, r * 0.08);
  g.clip();
  g.fillStyle = c.cytoplasm;
  g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  g.fillStyle = mixColor(c.wall, '#ffffff', 0.45);
  g.fillRect(cx - r, cy - r * 0.62, 2 * r, r * 1.04);
  g.fillStyle = mixColor(c.wall, '#000000', 0.2);
  g.fillRect(cx - r, cy - r * 0.62, 2 * r, r * 0.22);
  g.lineCap = 'round';
  for (let layer = 0; layer < 4; layer++) {
    const y0 = cy - r * 0.32 + layer * r * 0.19;
    const slope = layer % 2 ? -0.55 : 0.55;
    g.strokeStyle = withAlpha(mixColor(c.wall, '#000000', 0.25 + layer * 0.06), 0.85);
    g.lineWidth = r * 0.028;
    for (let x = -1.3; x < 1.3; x += 0.11) {
      g.beginPath();
      g.moveTo(cx + x * r, y0 + (slope * r * 0.14) / 2);
      g.quadraticCurveTo(cx + x * r + r * 0.1, y0, cx + x * r + r * 0.19, y0 - (slope * r * 0.14) / 2);
      g.stroke();
    }
  }
  g.restore();
  drawStraightMembrane(g, v.th, cx - r, cy + r * 0.52, cx + r, cy + r * 0.52, { thickness: r * 0.17 });
}

function big(v: BioView, id: DetailId, cx: number, cy: number, r: number): void {
  const g = v.g;
  if (id === 'wall') wallBlock(v, cx, cy, r);
  else if (id === 'membrane') {
    const t = r * 0.56;
    drawStraightMembrane(g, v.th, cx - r, cy, cx + r, cy, { thickness: t, gaps: [{ at: r * 1.05, width: r * 0.42 }] });
    drawChannel(g, v.th, cx + r * 0.05, cy, { width: r * 0.4, height: t * 1.15, open: 1 });
  } else drawOrganelle(g, v.th, id as OrganelleId, cx, cy, id === 'ribosome' ? r * 0.72 : r);
}

/** Kasten mit dem vergrößerten Bau und seinen Teilen */
function zoomBox(v: BioView, box: Rect, id: DetailId, hidden: boolean): void {
  const g = v.g;
  card(v, box, v.th.series[3]);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const r = Math.max(30, Math.min(box.w * 0.36, (box.h - 76) * 0.6));
  big(v, id, cx, cy, r);
  const size = box.w < 420 ? 12 : 13.5;
  for (const n of NOTES[id]) {
    const text = hidden ? '?' : T(v, n.de, n.en);
    const w = measure(v, text, size, 600);
    const tx = Math.max(box.x + 8 + w / 2, Math.min(box.x + box.w - 8 - w / 2, cx + n.to[0] * box.w * 0.4));
    const ty = n.to[1] < 0 ? box.y + 22 : box.y + box.h - 20;
    const ax = cx + n.at[0] * r;
    const ay = cy + n.at[1] * r;
    g.strokeStyle = withAlpha(v.th.text, 0.55);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(tx, ty + (n.to[1] < 0 ? 10 : -10));
    g.lineTo(ax, ay);
    g.stroke();
    g.fillStyle = v.th.text;
    g.beginPath();
    g.arc(ax, ay, 2.6, 0, Math.PI * 2);
    g.fill();
    label(v, text, tx, ty, { size, weight: 600, align: 'center' });
  }
}

export const cellFor = (id: DetailId): CellType => (part(id)!.cells.includes('pflanze') && ['chloroplast', 'vacuole', 'wall'].includes(id) ? 'pflanze' : 'tier');

export function drawDetail(v: BioView, r: Rect, s: DetailState): void {
  const d = detail(s.id);
  const p = part(d.id)!;
  const pad = 10;
  const list = DETAILS.map((x) => ({ id: `og:${x.id}`, text: s.hidden ? '?' : loc(v, part(x.id)!.name).replace(/ \(.*\)/, ''), active: x.id === d.id, aria: loc(v, part(x.id)!.name) }));
  const wide = r.w >= 640;
  const flat = !wide && r.w > r.h;
  const size = wide ? 13 : 12;
  let y = pad + chips(v, list, pad, pad, r.w - 2 * pad, { center: true, size, h: wide ? 28 : 25 }) + pad;
  const type = cellFor(d.id);

  const cellBox = (b: Rect) => {
    card(v, b);
    label(v, loc(v, CELL_NAMES[type]), b.x + b.w / 2, b.y + 18, { size: 13, weight: 700, align: 'center' });
    let target: Rect | null = null;
    drawCell(v.g, v.th, type, { x: b.x + 8, y: b.y + 30, w: b.w - 16, h: b.h - 38 }, {
      selected: d.id,
      deep: true,
      hit: (id, box) => {
        if (id === d.id && !target) target = box;
      },
    });
    return target as Rect | null;
  };
  const lens = (from: Rect | null, to: Rect) => {
    if (!from) return;
    const g = v.g;
    const x = from.x + from.w / 2;
    const yy = from.y + from.h / 2;
    g.save();
    g.strokeStyle = v.th.series[3]!;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(x, yy, 12, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(x, yy - 12);
    g.lineTo(to.x + 2, to.y + 3);
    g.moveTo(x, yy + 12);
    g.lineTo(to.x + 2, to.y + to.h - 3);
    g.stroke();
    g.restore();
  };
  const info = (b: Rect) => {
    const accent = v.th.series[0]!;
    card(v, b, accent);
    const x = b.x + 14;
    const w = b.w - 28;
    const top = cardTitle(v, b, s.hidden ? T(v, 'Bestandteil ?', 'part ?') : loc(v, p.name), accent, d.id === 'er' ? 'ER' : loc(v, p.name));
    const cells = p.cells.map((c) => loc(v, CELL_NAMES[c])).join(', ');
    // Im Aufgabenmodus nur die Aufgabe: Aufbau und Vergleich würden den Namen verraten
    if (s.hidden) {
      blocks(v, [{ text: loc(v, p.task), size: 14.5, weight: 600 }, { text: T(v, 'Welcher Bestandteil ist das?', 'Which part is this?'), size: 14 }], x, top, w, b.y + b.h - 8);
      return;
    }
    const small = wide ? 13.5 : 12.5;
    blocks(
      v,
      [
        { text: loc(v, p.task), size: wide ? 14.5 : 13.5, weight: 600 },
        { text: T(v, `Vergleich: ${d.compare.de}. Grenze: ${d.limit.de}`, `Comparison: ${d.compare.en}. Limit: ${d.limit.en}`), size: small },
        { text: T(v, `Größe: ${d.size.de}`, `Size: ${d.size.en}`), size: small },
        { text: T(v, `Vorkommen: ${cells}`, `Found in: ${cells}`), size: small },
        { text: T(v, `Aufbau: ${d.build.de}`, `Structure: ${d.build.en}`), size: small },
      ],
      x,
      top,
      w,
      b.y + b.h - 8,
    );
  };

  if (wide) {
    const h = r.h - y - pad;
    const cw = Math.min(220, r.w * 0.2);
    const iw = Math.min(360, Math.max(240, r.w * 0.3));
    const zoom: Rect = { x: pad + cw + 26, y, w: r.w - cw - iw - 26 - 3 * pad, h };
    const small: Rect = { x: pad, y: y + h / 2 - cw * 0.45, w: cw, h: cw * 0.9 };
    const from = cellBox(small);
    zoomBox(v, zoom, d.id, s.hidden);
    lens(from, zoom);
    info({ x: zoom.x + zoom.w + pad, y, w: iw, h });
  } else if (flat) {
    const zw = (r.w - 3 * pad) * 0.52;
    zoomBox(v, { x: pad, y, w: zw, h: r.h - y - pad }, d.id, s.hidden);
    info({ x: zw + 2 * pad, y, w: r.w - zw - 3 * pad, h: r.h - y - pad });
  } else {
    const rest = r.h - y - pad;
    const zoom: Rect = { x: pad, y, w: r.w - 2 * pad, h: Math.min(280, rest * 0.38) };
    zoomBox(v, zoom, d.id, s.hidden);
    y = zoom.y + zoom.h + 8;
    info({ x: pad, y, w: r.w - 2 * pad, h: r.h - y - pad });
  }
}
