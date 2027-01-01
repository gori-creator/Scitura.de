/**
 * Ansicht „Grundriss“: eine Wohnung im Maßstab, Maße und Flächen ablesen,
 * Möbel stellen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { areas, fitSize, footer, measure, table, tableHeight, text, titleRow, type View } from './common';
import { dimension, polygon, segment } from './draw3d';
import { fits, footprint, FURNITURE, onPaper, planArea, PLANS, roomArea, type Piece, type Plan, type PlanId, type Room } from './model';
import { drawTile, type ImageKey } from './tiles';

export interface PlanState {
  plan: PlanId;
  scale: number;
  room: string;
  /** Maße im Plan in Metern (Wirklichkeit) oder in Zentimetern auf dem Blatt */
  paper: boolean;
  piece: Piece;
  placed: Piece[];
}

/** Lage der Zeichnung zuletzt: Pixel je Dezimeter und Ursprung (für das Ziehen). */
export interface PlanFrame {
  x: number;
  y: number;
  s: number;
}

export const roomOf = (s: PlanState): Room => PLANS[s.plan].rooms.find((r) => r.id === s.room) ?? PLANS[s.plan].rooms[0]!;

/** Länge in Dezimetern als Text: Meter in Wirklichkeit oder Zentimeter im Plan. */
export function planLength(v: Pick<View, 'fmt'>, dm: number, s: Pick<PlanState, 'paper' | 'scale'>): string {
  return s.paper ? `${v.fmt.num(onPaper(dm / 10, s.scale), 1)} cm` : `${v.fmt.fixed(dm / 10, 2)} m`;
}

export function planMessage(v: Pick<View, 'say' | 'fmt'>, s: PlanState): string {
  const fit = fits(PLANS[s.plan], s.piece, s.placed);
  const nm = FURNITURE[s.piece.id].name;
  const piece = v.say(nm.de, nm.en);
  if (fit.ok) {
    const r = fit.room.name;
    return v.say(`${piece}: passt an diese Stelle (${r.de}). Mit „Hinstellen“ bleibt das Möbelstück stehen.`, `${piece}: fits here (${r.en}). “Place” keeps the piece.`);
  }
  return fit.reason === 'wall'
    ? v.say(`${piece}: ragt in eine Wand oder aus der Wohnung. Ziehe das Möbelstück in einen Raum.`, `${piece}: sticks into a wall or out of the flat. Drag it into a room.`)
    : v.say(`${piece}: überschneidet sich mit einem anderen Möbelstück.`, `${piece}: overlaps another piece.`);
}

export function planResult(v: Pick<View, 'say' | 'fmt'>, s: PlanState): string {
  const r = roomOf(s);
  return v.say(
    `${r.name.de}: ${v.fmt.num(roomArea(r), 2)} m². Alle Räume zusammen ${v.fmt.num(planArea(s.plan), 2)} m².`,
    `${r.name.en}: ${v.fmt.num(roomArea(r), 2)} m². All rooms together ${v.fmt.num(planArea(s.plan), 2)} m².`,
  );
}

const PICTURES: Partial<Record<Piece['id'], ImageKey>> = { bett: 'bett', doppelbett: 'bett', sofa: 'sofa', tisch: 'tisch' };

function piece(v: View, f: PlanFrame, p: Piece, color: string, current: boolean): void {
  const fp = footprint(p);
  const r: Rect = { x: f.x + fp.x * f.s, y: f.y + fp.y * f.s, w: fp.w * f.s, h: fp.d * f.s };
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 3);
  g.fillStyle = withAlpha(color, current ? 0.3 : 0.18);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = current ? 2.5 : 1.2;
  if (current) g.setLineDash([5, 3]);
  g.stroke();
  g.restore();
  const key = PICTURES[p.id];
  const photo = key ? v.image(key) : null;
  if (photo && photo.naturalWidth > 0) {
    g.save();
    g.translate(r.x + r.w / 2, r.y + r.h / 2);
    if (p.turned) g.rotate(-Math.PI / 2);
    const w = (p.turned ? r.h : r.w) - 2;
    const h = (p.turned ? r.w : r.h) - 2;
    g.drawImage(photo, -w / 2, -h / 2, w, h);
    g.restore();
  } else if (p.id === 'bett' || p.id === 'doppelbett') {
    // Kopfkissen an der schmalen Seite
    const line = p.turned ? [r.x + r.w * 0.22, r.y, r.x + r.w * 0.22, r.y + r.h] : [r.x, r.y + r.h * 0.22, r.x + r.w, r.y + r.h * 0.22];
    segment(v, [line[0]!, line[1]!], [line[2]!, line[3]!], color, 1);
  }
}

function drawFlat(v: View, r: Rect, s: PlanState): PlanFrame {
  const plan: Plan = PLANS[s.plan];
  const th = v.th;
  const wall = 3.6;
  const left = 56;
  const head = 26;
  const k = Math.min((r.w - left - 14) / (plan.w + 2 * wall), (r.h - head - 14) / (plan.d + 2 * wall));
  const x0 = r.x + left + (r.w - left - 14 - (plan.w + 2 * wall) * k) / 2 + wall * k;
  const y0 = r.y + head + wall * k;
  const f: PlanFrame = { x: x0, y: y0, s: k };
  const X = (d: number) => x0 + d * k;
  const Y = (d: number) => y0 + d * k;
  const box = (x: number, y: number, w: number, d: number): [number, number][] => [
    [X(x), Y(y)],
    [X(x + w), Y(y)],
    [X(x + w), Y(y + d)],
    [X(x), Y(y + d)],
  ];
  const wallColor = withAlpha(th.text, th.dark ? 0.45 : 0.5);
  polygon(v, box(-wall, -wall, plan.w + 2 * wall, plan.d + 2 * wall), wallColor, th.text, 1.2);
  const active = roomOf(s);
  for (const room of plan.rooms) {
    polygon(v, box(room.x, room.y, room.w, room.d), th.bg, th.text, 1.2);
    if (room.id === active.id) polygon(v, box(room.x, room.y, room.w, room.d), withAlpha(th.series[0]!, 0.12), th.series[0]!, 2);
    v.hit(`room:${room.id}`, { x: X(room.x), y: Y(room.y), w: room.w * k, h: room.d * k }, v.say(`Raum ${room.name.de} wählen`, `Choose room ${room.name.en}`));
  }
  for (const w of plan.windows) {
    polygon(v, box(w.x, w.y, w.w, w.d), th.bg, th.series[0]!, 1);
    const flat = w.w > w.d;
    segment(v, flat ? [X(w.x), Y(w.y + w.d / 2)] : [X(w.x + w.w / 2), Y(w.y)], flat ? [X(w.x + w.w), Y(w.y + w.d / 2)] : [X(w.x + w.w / 2), Y(w.y + w.d)], th.series[0]!, 1.5);
  }
  const g = v.g;
  for (const d of plan.doors) {
    // Türöffnung in der Wand, Türblatt (Richtung `from`) und Drehbereich
    const a0 = (d.from * Math.PI) / 180;
    const a1 = (d.to * Math.PI) / 180;
    polygon(v, box(d.gap.x, d.gap.y, d.gap.w, d.gap.d), th.bg);
    g.save();
    g.strokeStyle = th.muted;
    g.lineWidth = 1;
    g.beginPath();
    g.arc(X(d.x), Y(d.y), d.width * k, a0, a1);
    g.stroke();
    g.restore();
    segment(v, [X(d.x), Y(d.y)], [X(d.x) + d.width * k * Math.cos(a0), Y(d.y) + d.width * k * Math.sin(a0)], th.text, 1.5);
  }
  for (const p of s.placed) piece(v, f, p, th.series[3]!, false);
  const fit = fits(plan, s.piece, s.placed);
  piece(v, f, s.piece, fit.ok ? th.series[2]! : th.series[1]!, true);

  // Außenmaße (Innenmaße der Außenwände)
  const muted = th.muted;
  dimension(v, [X(0), r.y + 12], [X(plan.w), r.y + 12], planLength(v, plan.w, s), muted);
  dimension(v, [X(-wall) - 8, Y(0)], [X(-wall) - 8, Y(plan.d)], planLength(v, plan.d, s), muted, true);
  // Maße des gewählten Raums
  const c = th.series[0]!;
  // In sehr kleinen Räumen steht das Maß nur in der Tabelle
  if (active.w * k >= 130 && active.d * k >= 90) {
    dimension(v, [X(active.x), Y(active.y) + 12], [X(active.x + active.w), Y(active.y) + 12], planLength(v, active.w, s), c);
    dimension(v, [X(active.x + active.w) - 9, Y(active.y) + 24], [X(active.x + active.w) - 9, Y(active.y + active.d)], planLength(v, active.d, s), c, true);
  }

  // Raumnamen auf einem hellen Schild, damit Möbel sie nicht unlesbar machen
  for (const room of plan.rooms) {
    const name = v.say(room.name.de, room.name.en);
    const size = fitSize(v, name, room.w * k - 6, 13, 700);
    const area = v.veiled ? '' : `${v.fmt.num(roomArea(room), 2)} m²`;
    const two = area && room.d * k > 62;
    const w = Math.max(measure(v, name, size, 700), two ? measure(v, area, 12) : 0) + 8;
    const h = two ? 33 : 18;
    const cx = X(room.x + room.w / 2) - (room.id === active.id && room.w * k >= 130 ? (room.w * k < 200 ? Math.max(14, Math.min(30, (room.w * k - w) / 2 - 4)) : 14) : 0);
    const cy = Y(room.y + room.d / 2) + (room.id === active.id && room.w * k >= 130 ? 6 : 0);
    g.save();
    roundRect(g, cx - w / 2, cy - h / 2, w, h, 4);
    g.fillStyle = withAlpha(th.bg, 0.86);
    g.fill();
    g.restore();
    text(v, name, cx, cy - (two ? 7 : 0), { size, weight: 700, align: 'center', base: 'middle' });
    if (two) text(v, area, cx, cy + 9, { size: 12, align: 'center', base: 'middle', color: muted });
  }
  return f;
}

export function drawPlan(v: View, r: Rect, s: PlanState, message: string): PlanFrame {
  titleRow(v, v.say('Grundriss einer Wohnung', 'Floor plan of a flat'), r.w, `${v.say('Maßstab', 'Scale')} 1 : ${s.scale}`);
  const bottom = footer(v, r, { text: message, tone: fits(PLANS[s.plan], s.piece, s.placed).ok ? 'ok' : 'no' });
  const a = areas(v, r, bottom);
  const m = a.main;
  const room = roomOf(s);
  const area = roomArea(room);
  const n = (x: number, d = 2) => v.fmt.num(x, d);
  const hide = (x: string) => (v.veiled ? '?' : x);
  const rows = [
    [room.name[v.lang], v.say('wirklich', 'real'), `${v.say('im Plan', 'on plan')} 1 : ${s.scale}`],
    [v.say('Breite', 'Width'), `${v.fmt.fixed(room.w / 10, 2)} m`, `${n(onPaper(room.w / 10, s.scale), 1)} cm`],
    [v.say('Tiefe', 'Depth'), `${v.fmt.fixed(room.d / 10, 2)} m`, `${n(onPaper(room.d / 10, s.scale), 1)} cm`],
    [v.say('Fläche', 'Area'), hide(`${n(area)} m²`), hide(`${n((area * 10000) / (s.scale * s.scale))} cm²`)],
  ];
  const th = tableHeight(rows.length);
  let tiles = a.tiles;
  let planH = m.h - th - 8;
  if (v.compact) {
    // Die Zeichnung ist durch die Breite begrenzt: den Rest bekommen die Fotos
    const plan = PLANS[s.plan];
    const all = bottom - m.y;
    const natural = 26 + 14 + ((m.w - 70) * (plan.d + 7.2)) / (plan.w + 7.2);
    planH = Math.min(natural, all - th - 16 - 96);
    const top = m.y + planH + th + 16;
    const h = bottom - top;
    tiles = [
      { ...a.tiles[0], y: top, h },
      { ...a.tiles[1], y: top, h },
    ];
  }
  const f = drawFlat(v, { x: m.x, y: m.y, w: m.w, h: planH }, s);
  table(v, m.x, m.y + planH + 8, m.w, rows);
  drawTile(v, tiles[0], 'zollstock');
  drawTile(v, tiles[1], 'kuehlschrank');
  return f;
}
