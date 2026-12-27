/** Ansicht „Bauen“: Modell, Liste der Schritte, Lage und Maße des gewählten Körpers. */
import { withAlpha, type Rect } from '../../../sim-core';
import { fitCamera, toScreen, type Camera } from './camera';
import { chip, heading, text, type View } from './common';
import { MODELS, modelTitle, type ModelId } from './models';
import { badColor, footer, titleRow, type Message, type Tv } from './parts';
import { bed, drawLines, outline, rgb, type Layer, type Rgb } from './render';
import { bounds, FIELDS, LIMITS, measureModel, volumeOf, type Body, type Box, type Field, type Vec } from './solids';
import { drawTile, type ImageKey } from './tiles';

export interface BuildView {
  model: ModelId;
  bodies: Body[];
  /** Gewählter Körper (ab 0). */
  sel: number;
  /** Nur bis zum gewählten Schritt gebaut. */
  until: boolean;
  shown: Body[];
  volume: number;
  size: Vec;
  /** Zahl der abgezogenen Körper, die gar nichts verändern. */
  idle: number;
  below: boolean;
}
export interface BuildState extends BuildView {
  hidden: boolean;
  turn: number;
  tilt: number;
  step: number;
}
export function buildView(model: ModelId, bodies: Body[], sel: number, until: boolean): BuildView {
  const s = Math.min(bodies.length, Math.max(1, Math.round(sel) || 1)) - 1;
  const shown = until ? bodies.slice(0, s + 1) : bodies;
  const { volume } = measureModel(shown);
  const { lo, hi } = bounds(shown);
  // Ein Schritt ist wirkungslos, wenn das Modell ohne ihn gleich groß ist
  const q = shown[s];
  const same = q && s > 0 ? Math.abs(measureModel(shown.filter((_, i) => i !== s)).volume - volume) < 1 : false;
  return { model, bodies, sel: s, until, shown, volume: volumeOf(shown) / 1000, size: [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], idle: same ? 1 : 0, below: shown.some((b, i) => (i === 0 || b.op === '+') && b.z < 0) };
}
export const kindName = (v: Tv, q: Body): string => v.tr(`kind_${q.k}`);
export const opSign = (q: Body, i: number): string => (i === 0 || q.op === '+' ? '+' : q.op === '-' ? '−' : '∩');
export function buildMessage(v: Tv, s: BuildState): Message {
  if (s.hidden) return { text: v.tr('bAsk'), tone: 'info' };
  if (s.volume < 0.001) return { text: v.tr('bEmpty'), tone: 'no' };
  if (s.below) return { text: v.tr('bBelow'), tone: 'no' };
  const q = s.bodies[s.sel]!;
  if (s.idle) return { text: v.tr('bIdle', { n: s.sel + 1 }), tone: 'no' };
  const op = s.sel === 0 ? 'first' : q.op === '+' ? 'plus' : q.op === '-' ? 'minus' : 'cut';
  return { text: v.tr(`b_${op}`, { n: s.sel + 1, k: kindName(v, q), v: v.tr(s.until ? 'bTill' : 'bTotal', { v: v.fmt.num(s.volume, 1) }) }), tone: 'info' };
}
/** Farben der Körper; der erste behält die Hauptfarbe. */
export const bodyColors = (v: View, n: number): Rgb[] => Array.from({ length: n }, (_, i) => rgb(v.g, v.th.series[i % 5]!));

/** Modell mit Druckbett und Achsen; gibt die Kamera zurück. */
export function drawModel(v: View, r: Rect, list: readonly Body[], frame: Box, turn: number, tilt: number, layer: Layer, colors: readonly Rgb[]): Camera {
  const cam = fitCamera(turn, tilt, frame, r);
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  drawLines(v, r, cam, bed(50), withAlpha(v.th.text, 0.12), 1);
  layer.draw(v, r, list, cam, colors);
  drawAxes(v, r, cam);
  g.restore();
  return cam;
}
/** Kleines Achsenkreuz unten rechts: x rechts, y nach hinten, z nach oben. */
function drawAxes(v: View, r: Rect, cam: Camera): void {
  const o: [number, number] = [r.x + r.w - 40, r.y + r.h - 32];
  const c = { ...cam, scale: 1, target: [0, 0, 0] as Vec };
  const ends: [string, Vec][] = [
    ['x', [24, 0, 0]],
    ['y', [0, 24, 0]],
    ['z', [0, 0, 24]],
  ];
  for (const [name, end] of ends) {
    const [x, y] = toScreen(c, { x: o[0], y: o[1], w: 0, h: 0 }, end);
    const g = v.g;
    g.save();
    g.strokeStyle = v.th.muted;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(o[0], o[1]);
    g.lineTo(x, y);
    g.stroke();
    g.restore();
    const l = Math.hypot(x - o[0], y - o[1]);
    // Zeigt eine Achse auf den Betrachter zu, bleibt ihr Name weg
    if (l > 5) text(v, name, x + ((x - o[0]) / l) * 8, y + ((y - o[1]) / l) * 8, { size: 13, weight: 700, align: 'center', base: 'middle' });
  }
}
/** Kasten für die Kamera: alle Körper und ein Stück Bett. */
export function frameOf(list: readonly Body[]): Box {
  const b = bounds(list);
  return { lo: [Math.min(b.lo[0], -24), Math.min(b.lo[1], -24), Math.min(b.lo[2], 0)], hi: [Math.max(b.hi[0], 24), Math.max(b.hi[1], 24), Math.max(b.hi[2], 20)] };
}

export function drawBuild(v: View, r: Rect, s: BuildState, layer: Layer): Rect {
  const wide = !v.compact;
  titleRow(v, `${v.tr('bTitle')}: ${modelTitle(s.model, s.bodies)[v.lang]}`, r.w);
  const end = footer(v, r, buildMessage(v, s));
  const top = 32;
  const pw = 312;
  const listRows = Math.ceil(s.bodies.length / 2);
  const rowH = wide ? 34 : 44;
  const panelH = listRows * rowH + 4 * (wide ? 40 : 46) + 28;
  const box: Rect = wide ? { x: 4, y: top, w: r.w - pw - 18, h: end - top - 4 } : { x: 4, y: top, w: r.w - 8, h: Math.max(120, end - top - panelH - 2) };
  const cam = drawModel(v, box, s.shown, frameOf(s.bodies), s.turn, s.tilt, layer, bodyColors(v, s.bodies.length));
  drawLines(v, box, cam, outline(s.bodies[s.sel]!), v.th.text, 1.5, [5, 4]);
  // Kennzahlen und Foto liegen in den Ecken der Ansicht
  const q = (x: string) => (s.hidden ? '?' : x);
  text(v, `${v.tr('bVolume')}: ${q(`${v.fmt.num(s.volume, 1)} cm³`)}`, box.x + 6, box.y + box.h - 24, { size: 13, weight: 700 });
  text(v, q(v.tr('bSize', { x: v.fmt.num(s.size[0], 0), y: v.fmt.num(s.size[1], 0), z: v.fmt.num(s.size[2], 0) })), box.x + 6, box.y + box.h - 7, { size: 12, color: v.th.muted });
  const picture = MODELS[s.model].image as ImageKey;
  if (!wide) drawTile(v, { x: box.x + box.w - 78, y: box.y + 4, w: 76, h: 57 }, picture);

  const p: Rect = wide ? { x: r.w - pw - 4, y: top + 2, w: pw, h: end - top } : { x: 8, y: box.y + box.h + 4, w: r.w - 16, h: panelH };
  heading(v, v.tr('bSteps'), p.x, p.y + 10);
  let y = p.y + 16;
  const cw = (p.w - 6) / 2;
  s.bodies.forEach((b, i) => {
    const c: Rect = { x: p.x + (i % 2) * (cw + 6), y: y + Math.floor(i / 2) * rowH, w: cw, h: rowH - 4 };
    const label = `${i + 1}  ${opSign(b, i)} ${kindName(v, b)}`;
    chip(v, c, label, { active: i === s.sel, accent: v.th.series[i % 5]!, size: 13, disabled: s.until && i > s.sel });
    // Farbfeld: dieselbe Farbe hat der Körper im Modell
    v.g.save();
    v.g.fillStyle = v.th.series[i % 5]!;
    v.g.fillRect(c.x + 9, c.y + c.h / 2 - 6, 12, 12);
    v.g.restore();
    v.hit(`b${i + 1}`, { x: c.x, y: c.y - 2, w: c.w, h: rowH }, label);
  });
  y += listRows * rowH + 6;
  drawCells(v, { x: p.x, y, w: p.w, h: 0 }, s);
  const ty = y + 4 * 40 + 6;
  if (wide && end - ty > 60) drawTile(v, { x: p.x, y: ty, w: p.w, h: end - ty - 4 }, picture);
  return box;
}
/** Tabelle mit Form, Verknüpfung, Lage und Maßen; − und + ändern um die Schrittweite. */
function drawCells(v: View, r: Rect, s: BuildState): void {
  const h = v.compact ? 46 : 40;
  const cw = (r.w - 6) / 2;
  const q = s.bodies[s.sel]!;
  const at = (i: number): Rect => ({ x: r.x + (i % 2) * (cw + 6), y: r.y + Math.floor(i / 2) * h, w: cw, h: h - 4 });
  const cycle = (i: number, id: string, name: string, value: string, off = false) => {
    const c = at(i);
    chip(v, c, `${name}: ${value}`, { size: 12.5, disabled: off });
    if (!off) v.hit(id, { x: c.x, y: c.y - 2, w: c.w, h }, `${name}: ${value}`);
  };
  cycle(0, 'kind', v.tr('bKind'), kindName(v, q));
  cycle(1, 'op', v.tr('bOp'), opSign(q, s.sel), s.sel === 0);
  // Reihenfolge: links die Lage, rechts das Maß derselben Richtung
  const order: readonly Field[] = ['x', 'a', 'y', 'b', 'z', 'c'];
  order.forEach((f, k) => {
    const c = at(k + 2);
    chip(v, c, '', {});
    const bw = 44;
    const mid = c.y + c.h / 2;
    for (const [side, sign] of [
      ['m', '−'],
      ['p', '+'],
    ] as const) {
      const x = side === 'm' ? c.x : c.x + c.w - bw;
      const limit = side === 'm' ? q[f] <= LIMITS[f][0] : q[f] >= LIMITS[f][1];
      text(v, sign, x + bw / 2, mid, { size: 19, weight: 700, align: 'center', base: 'middle', color: limit ? withAlpha(v.th.text, 0.3) : v.th.series[0]! });
      v.hit(`${side}${FIELDS.indexOf(f)}`, { x, y: c.y - 2, w: bw, h }, `${v.tr(`f_${f}`)} ${sign}`);
    }
    text(v, v.tr(`f_${f}`), c.x + c.w / 2, mid - 8, { size: 11, align: 'center', base: 'middle', color: v.th.muted });
    text(v, v.fmt.num(q[f], 0), c.x + c.w / 2, mid + 7, { size: 14, weight: 700, align: 'center', base: 'middle', color: f === 'z' && q.op === '+' && q[f] < 0 ? badColor(v) : undefined });
  });
}
