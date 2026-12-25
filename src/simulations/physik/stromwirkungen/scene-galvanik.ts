/** Ansicht „Verkupfern“: Metall scheidet sich an der Kathode (Minuspol) ab; Faraday: m = I · t · M : (z · F). */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { coldColor, foot, layout, legend, nf, table, tag, warnColor, okColor, type Chart, type Params, type View } from './common';
import { layerThickness, METAL, platedMass, type Metal } from './model';
import { flow, hash, source, sub, wire } from './parts';
import type { ImageKey } from './tiles';

export const METALS: readonly Metal[] = ['cu', 'ag', 'ni'];
const PLATE: Record<Metal, ImageKey> = { cu: 'copper', ag: 'silver', ni: 'nickel' };
const ION: Record<Metal, string> = { cu: 'Cu²⁺', ag: 'Ag⁺', ni: 'Ni²⁺' };
const PHOTOS: Record<Metal, ImageKey[]> = { cu: ['supply', 'key', 'copper', 'cable'], ag: ['spoon', 'silver', 'supply'], ni: ['tap', 'nickel', 'supply'] };
/** Angenommene beschichtete Fläche in cm². */
export const AREA = 50;

function metalColor(v: View, m: Metal): string {
  return m === 'cu' ? warnColor(v) : m === 'ag' ? v.th.muted : okColor(v);
}

function scene(v: View, r: Rect, p: Params, prog: number): void {
  const g = v.g;
  const th = v.th;
  const met = p.gmet as Metal;
  const col = metalColor(v, met);
  const w = r.w;
  const bw = Math.min(w * (v.compact ? 0.8 : 0.66), 340);
  const bx = r.x + (w - bw) / 2;
  const by = r.y + 62;
  const bh = r.y + r.h - 24 - by;
  const ax = bx + bw * 0.2;
  const kx = bx + bw * 0.78;
  const top = by - 16;
  const bot = by + bh - 12;
  // Lösung und Becher
  g.save();
  g.fillStyle = withAlpha(coldColor(v), 0.16);
  roundRect(g, bx + 3, by + bh * 0.14, bw - 6, bh * 0.86 - 3, 8);
  g.fill();
  g.restore();
  wire(v, [[bx - 6, by], [bx, by + 6], [bx, by + bh - 6], [bx + 6, by + bh], [bx + bw - 6, by + bh], [bx + bw, by + bh - 6], [bx + bw, by]], withAlpha(th.text, 0.7), 2);
  // Anode: Platte aus demselben Metall
  const plate = v.image(PLATE[met]);
  if (plate && plate.naturalWidth) drawImageFit(g, plate, { x: ax - 24, y: top, w: 48, h: bot - top });
  else {
    g.fillStyle = col;
    g.fillRect(ax - 8, top, 16, bot - top);
  }
  // Kathode: Werkstück mit wachsender Schicht
  const m = platedMass(p.gi, p.gt * prog, met);
  const coat = Math.min(5, layerThickness(m, met, AREA) / 6);
  const photo = v.image(met === 'ag' ? 'spoon' : 'key');
  if (photo && photo.naturalWidth) {
    g.save();
    g.translate(kx, (top + bot) / 2);
    const len = bot - top;
    if (met === 'ag') {
      // Löffelfoto liegt waagerecht: senkrecht ins Bad hängen
      g.rotate(Math.PI / 2);
      drawImageFit(g, photo, { x: -len / 2, y: -30, w: len, h: 60 });
    } else drawImageFit(g, photo, { x: -40, y: -len / 2, w: 80, h: len });
    g.restore();
  } else {
    g.save();
    g.fillStyle = withAlpha(th.text, 0.35);
    g.beginPath();
    g.arc(kx, top + 22, 14, 0, Math.PI * 2);
    g.fill();
    g.fillRect(kx - 5, top + 34, 10, bot - top - 36);
    g.restore();
  }
  // Schicht: je dicker, desto kräftiger der Schimmer in der Metallfarbe um das Werkstück
  if (coat > 0.2) {
    g.save();
    for (let k = 3; k >= 1; k--) {
      g.fillStyle = withAlpha(col, 0.06 + coat / 60);
      roundRect(g, kx - 16 - k * 4, top + 6 - k * 2, 32 + k * 8, bot - top - 12 + k * 4, 18);
      g.fill();
    }
    g.restore();
  }
  // Quelle: Pluspol links (langer Strich), Minuspol rechts
  const sy = r.y + 26;
  const mid = (ax + kx) / 2;
  wire(v, [[ax, top], [ax, sy], [mid - 8, sy]]);
  wire(v, [[mid + 8, sy], [kx, sy], [kx, top]]);
  g.save();
  g.translate(mid, sy);
  g.rotate(-Math.PI / 2);
  source(v, 0, 0);
  g.restore();
  sub(v, '+', mid - 17, sy - 12, { size: 14 });
  sub(v, '−', mid + 17, sy - 12, { size: 14 });
  sub(v, `${nf(v, p.gi, 1)}\u00a0A`, mid, sy + 24, { color: th.muted });
  // Ionen wandern zum Minuspol
  const speed = 0.05 + p.gi * 0.06;
  g.save();
  g.fillStyle = col;
  for (let i = 0; i < 14; i++) {
    const f = (hash(i) + v.t * speed) % 1;
    g.beginPath();
    g.arc(ax + 26 + f * (kx - ax - 56), by + bh * 0.3 + hash(i + 50) * (bh * 0.6), 4, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  flow(v, [[ax, top - 2], [ax, sy], [mid - 12, sy]], 20, coldColor(v), 30, 2.5);
  flow(v, [[mid + 12, sy], [kx, sy], [kx, top - 2]], 20, coldColor(v), 30, 2.5);
  tag(v, ION[met], mid, by + bh * 0.24, th.text);
  tag(v, v.tr('gAnode'), ax, r.y + r.h - 11, th.muted, r);
  tag(v, v.tr(met === 'ag' ? 'gSpoon' : 'gKey'), kx, r.y + r.h - 11, th.muted, r);
}

export function drawGalvanik(v: View, r: Rect, p: Params, chart: Chart, prog: number): void {
  const lay = layout(v, r, { a: v.compact ? 0.32 : 0.47, t: 120 });
  scene(v, lay.a, p, prog);
  const met = p.gmet as Metal;
  const t = p.gt * prog;
  const lh = legend(v, lay.b.x + 4, lay.b.y, lay.b.w - 8, METALS.map((m) => ({ label: v.tr(m), color: metalColor(v, m) })));
  const top = Math.max(2, platedMass(p.gi, 180, 'ag') * 1.08);
  chart({ x: lay.b.x, y: lay.b.y + lh, w: lay.b.w, h: lay.b.h - lh }, { x: [0, 180], y: [0, top], xLabel: 't (min)', yLabel: 'm (g)' }, (plot) => {
    for (const m of METALS) plot.segment([0, 0], [180, platedMass(p.gi, 180, m)], { color: metalColor(v, m), width: m === met ? 3.5 : 1.5 });
    if (!v.veiled) plot.point(t, platedMass(p.gi, t, met), { color: v.th.text, radius: 5 });
  });
  table(v, lay.t, {
    head: [v.tr('col_metal'), 'z', v.tr('col_perAh'), 'm'],
    rows: METALS.map((m) => ({
      cells: [v.tr(m), String(METAL[m].z), `${nf(v, platedMass(1, 60, m), 2)}\u00a0g`, `${v.veiled ? '?' : nf(v, platedMass(p.gi, p.gt, m), 2)}\u00a0g`],
      active: m === met,
      color: metalColor(v, m),
    })),
  });
  const full = platedMass(p.gi, p.gt, met);
  const msg = v.veiled
    ? v.tr('msg_plateTask')
    : v.tr('msg_plate', { metal: v.tr(met), m: nf(v, full, 2), t: nf(v, p.gt), d: nf(v, layerThickness(full, met, AREA), 1), A: String(AREA) });
  foot(v, lay.foot, msg, PHOTOS[met], coldColor(v));
}
