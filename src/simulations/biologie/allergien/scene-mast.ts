/** Ansicht „An der Mastzelle“: Allergen verbindet IgE, Histamin wird frei, ein Blocker besetzt Andockstellen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, chart, cardTitle, chip, curve, fit, frame, handle, label, meter, paragraph, veil, type PanelView } from '../../../sim-core/bio';
import { antibodies, B_MAX, BLOCKED, effect, linked, reaction, RECEPTORS, releasedGranules } from './model';
import { allergen, ball, cellBody, framed, inside, mastCell, nucleus, palette, receptorsIgE, sketch, TAU } from './draw';

export interface MastState {
  b: number;
  e: number;
  block: boolean;
  setB: (b: number) => void;
}

function scene(v: PanelView, r: Rect, s: MastState): void {
  const g = v.g;
  const p = palette(v);
  const t = v.still ? 0 : v.time;
  g.fillStyle = p.tissue;
  g.fillRect(r.x, r.y, r.w, r.h);
  const R = Math.min((r.h - 70) / 5.05, r.w * 0.24);
  const mx = r.x + r.w / 2;
  const my = r.y + 24 + R * 1.5;
  const dir = TAU / 4;
  const count = antibodies(s.e);
  const links = linked(s.b, s.e);
  const released = v.hide ? 0 : releasedGranules(s.b, s.e);

  // Zielzelle unten mit Andockstellen
  const th = Math.max(34, R * 0.72);
  const ty = r.y + r.h - 26 - th;
  const tw = Math.min(r.w * 0.44, R * 2.6);
  const eff = v.hide ? 0 : effect(s.b, s.e, s.block);
  if (eff > 0.02) {
    const glow = g.createRadialGradient(mx, ty, th * 0.3, mx, ty, tw * 1.25);
    glow.addColorStop(0, withAlpha(v.th.series[1]!, Math.min(0.7, eff * 0.85)));
    glow.addColorStop(1, withAlpha(v.th.series[1]!, 0));
    g.fillStyle = glow;
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  cellBody(v, mx, ty, tw, th * (1 + eff * 0.16), p.target, 0.01);
  nucleus(v, mx, ty + th * 0.18, tw * 0.22, th * 0.34, p.target);

  mastCell(v, mx, my, R, released, dir, 0.4);
  receptorsIgE(v, mx, my, R, dir, count, v.hide ? 0 : links);

  // freie Allergene in der Umgebung
  const free = Math.max(0, Math.round(s.b * 2) - (v.hide ? 0 : links));
  for (let i = 0; i < free; i++) {
    const side = i % 2 ? 1 : -1;
    const x = mx + side * (r.w * 0.34 + ((i * 13) % 5) * r.w * 0.025) + Math.sin(t * 0.9 + i) * 4;
    const y = r.y + 36 + ((i >> 1) / 5) * R * 2.8 + Math.cos(t * 1.1 + i * 2) * 4;
    allergen(v, x, y, Math.max(6, R * 0.1));
  }

  // Andockstellen auf der Zielzelle, mit Blocker oder Histamin
  const occupied = v.hide ? 0 : Math.round(reaction(s.b, s.e) * (s.block ? RECEPTORS - BLOCKED : RECEPTORS));
  const surf = (i: number) => {
    const u = ((i + 0.5) / RECEPTORS) * 1.6 - 0.8;
    return { x: mx + u * tw, y: ty - Math.sqrt(1 - u * u) * th * (1 + eff * 0.16) };
  };
  const cup = Math.max(6, R * 0.11);
  const freeSlot = [2, 3, 1, 4, 0, 5];
  for (let i = 0; i < RECEPTORS; i++) {
    const q = surf(i);
    g.strokeStyle = v.th.dark ? '#e8c9a0' : '#8a5a1e';
    g.lineWidth = Math.max(3, cup * 0.45);
    g.lineCap = 'round';
    g.beginPath();
    g.arc(q.x, q.y - cup * 0.9, cup, 0.12 * Math.PI, 0.88 * Math.PI);
    g.moveTo(q.x, q.y - cup * 0.1 + 0.5);
    g.lineTo(q.x, q.y + 2);
    g.stroke();
  }
  // welche Stellen blockiert sind: alle außer einer
  const blocked = s.block ? freeSlot.slice(RECEPTORS - BLOCKED) : [];
  for (const i of blocked) {
    const q = surf(i);
    roundRect(g, q.x - cup * 0.85, q.y - cup * 1.75, cup * 1.7, cup * 1.5, cup * 0.35);
    g.fillStyle = p.block;
    g.fill();
    g.strokeStyle = v.th.dark ? '#bfe8cf' : '#0c4a2c';
    g.lineWidth = 1.4;
    g.stroke();
    g.beginPath();
    g.moveTo(q.x - cup * 0.4, q.y - cup);
    g.lineTo(q.x + cup * 0.4, q.y - cup);
    g.stroke();
  }
  const openSlots = freeSlot.filter((i) => !blocked.includes(i));
  openSlots.slice(0, occupied).forEach((i) => {
    const q = surf(i);
    ball(v, q.x, q.y - cup * 1.05, cup * 0.62, p.histamine);
  });
  // Histamin auf dem Weg
  if (released) {
    const from = my + R * 1.15;
    const to = ty - th - cup * 2.4;
    for (let i = 0; i < released * 2; i++) {
      const u = v.still ? ((i * 0.618) % 1) : (i * 0.618 + t * 0.3) % 1;
      const x = mx + (((i * 7) % 13) / 12 - 0.5) * tw * 1.3;
      if (to > from) ball(v, x, from + (to - from) * u, Math.max(2.2, R * 0.032), p.histamine);
    }
  }
  // Beschriftungen (links oben Mastzelle, unten Zielzelle)
  const name = T(v, 'Mastzelle', 'Mast cell');
  label(v, name, r.x + 10, r.y + 15, { size: 13.5, weight: 650, halo: true });
  if (s.b > 0) label(v, T(v, 'Allergen', 'Allergen'), r.x + r.w - 10, r.y + 15, { size: 12.5, align: 'right', color: v.th.muted, halo: true });
  const target = T(v, 'Zielzelle mit Andockstellen für Histamin', 'Target cell with docking sites for histamine');
  label(v, target, mx, r.y + r.h - 12, { size: fit(v, target, 12.5, r.w - 16, 650), weight: 650, align: 'center', halo: true });
}

function graph(v: PanelView, r: Rect, s: MastState): void {
  const col = v.th.series[4]!;
  const a = chart(v, r, {
    title: T(v, 'Reaktion R (Modell)', 'Reaction R (model)'),
    accent: col,
    x1: B_MAX,
    y1: 1,
    xTicks: [0, 1, 2, 3, 4, 5],
    yTicks: [0, 0.2, 0.4, 0.6, 0.8, 1],
    xLabel: T(v, 'Allergenmenge b', 'allergen amount b'),
    yLabel: 'R',
  });
  if (v.hide) {
    veil(v, { x: a.left + 4, y: a.top, w: a.right - a.left - 8, h: a.bottom - a.top - 6 }, T(v, 'Wie verläuft die Kurve?', 'How does the curve go?'));
  } else {
    curve(v, a, B_MAX, (b) => reaction(b, s.e), col, { fill: true });
    handle(v, a, s.b, reaction(s.b, s.e), col);
  }
  if (v.hide) handle(v, a, s.b, null, col);
  v.grab('b', { x: a.left - 10, y: a.top - 10, w: a.right - a.left + 20, h: a.bottom - a.top + 20 }, (px) => s.setB(Math.round(Math.max(0, Math.min(B_MAX, a.invX(px))) * 2) / 2));
}

function info(v: PanelView, r: Rect, s: MastState): void {
  const p = palette(v);
  const x = r.x + 12;
  let y = cardTitle(v, r, T(v, 'Blocker (Modell)', 'Blocker (model)'), p.block);
  const w = r.w - 24;
  const bw = (w - 7) / 2;
  (
    [
      [0, T(v, 'ohne', 'without')],
      [1, T(v, 'mit Blocker', 'with blocker')],
    ] as const
  ).forEach(([k, name], i) => {
    const q = { x: x + i * (bw + 7), y, w: bw, h: 29 };
    chip(v, q, name, s.block === !!k, p.block);
    v.hit(`blk-${k}`, q, name);
  });
  y += 35;
  const R = reaction(s.b, s.e);
  const eff = effect(s.b, s.e, s.block);
  const half = (w - 10) / 2;
  meter(v, x, y, half, T(v, 'Histamin', 'Histamine'), v.fmt.num(R, 2), v.hide ? null : R, p.histamine);
  meter(v, x + half + 10, y, half, T(v, 'Wirkung', 'Effect'), v.fmt.num(eff, 2), v.hide ? null : eff, v.th.series[3]!);
  y += 36;
  const rest = r.y + r.h - y - 8;
  const pw = rest > 70 ? Math.min(64, w * 0.2) : 0;
  if (pw) {
    const h = Math.min(rest - 12, pw * 1.35);
    framed(v, 'spray', { x: x + w - pw, y, w: pw, h }, (q) => sketch.spray(v, q));
    label(v, T(v, 'Beispiel', 'Example'), x + w - pw / 2, y + h + 8, { size: 11, align: 'center', color: v.th.muted });
  }
  const text = v.hide
    ? T(v, 'Wie ändert sich die Reaktion, wenn Allergen oder IgE fehlen?', 'How does the reaction change if allergen or IgE is missing?')
    : s.e === 0
      ? T(v, 'Ohne IgE kann das Allergen nichts verbinden: keine Reaktion.', 'Without IgE the allergen cannot link anything: no reaction.')
      : s.b === 0
        ? T(v, 'Ohne Allergen bleibt die beladene Mastzelle ruhig.', 'Without allergen the loaded mast cell stays quiet.')
        : s.block
          ? T(v, 'Gleich viel Histamin, aber die Andockstellen sind besetzt. Weitere Botenstoffe wirken trotzdem.', 'Same amount of histamine, but the docking sites are occupied. Other messengers still act.')
          : T(v, 'Das Allergen verbindet zwei IgE. Die Mastzelle gibt Histamin ab.', 'The allergen links two IgE. The mast cell releases histamine.');
  paragraph(v, text, x, y, w - (pw ? pw + 10 : 0), { size: 13.5, maxH: rest });
}

export function drawMast(v: PanelView, r: Rect, s: MastState): void {
  const f = frame(r);
  const x = r.x + f.pad;
  const y = r.y + f.pad;
  const W = r.w - 2 * f.pad;
  const H = r.h - 2 * f.pad;
  let a: Rect;
  let b: Rect;
  let c: Rect;
  if (f.narrow) {
    const ah = Math.round(H * 0.42);
    const bh = Math.round(H * 0.28);
    a = { x, y, w: W, h: ah };
    b = { x, y: y + ah + f.gap, w: W, h: bh };
    c = { x, y: y + ah + bh + 2 * f.gap, w: W, h: H - ah - bh - 2 * f.gap };
  } else {
    const aw = Math.round((W - f.gap) * 0.55);
    const bh = Math.round(H * 0.54);
    a = { x, y, w: aw, h: H };
    b = { x: x + aw + f.gap, y, w: W - aw - f.gap, h: bh };
    c = { x: b.x, y: y + bh + f.gap, w: b.w, h: H - bh - f.gap };
  }
  inside(v, a, () => scene(v, a, s));
  graph(v, b, s);
  inside(v, c, () => info(v, c, s), palette(v).block);
}
