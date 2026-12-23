/** Ansicht „Schichten“: Modell bis zur gewählten Schicht, Schnitt von oben, Treppe von der Seite, Material und Zeit. */
import { withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { modelTitle, type ModelId } from './models';
import { badColor, box as frame, footer, mainColor, titleRow, valueRows, warmColor, type Message, type Tv } from './parts';
import { layerZ, printJob, profile, profileSupports, sliceAt, type PrintJob, type Slice } from './print';
import { mixed, rgb, type Layer } from './render';
import { bodyColors, drawModel, frameOf } from './scene-build';
import { bounds, type Body } from './solids';
import { drawTile } from './tiles';

export interface PrintView extends PrintJob {
  name: ModelId;
  bodies: Body[];
  /** Gewählte Schicht (ab 1). */
  layer: number;
  slice: Slice;
}
export interface PrintState extends PrintView {
  hidden: boolean;
  turn: number;
  tilt: number;
}
export function printView(name: ModelId, bodies: Body[], height: number, share: number, fill: number): PrintView {
  const job = printJob(bodies, height, fill);
  // Der Regler läuft in Prozent, damit er zu jeder Schichtzahl passt
  const layer = Math.max(1, Math.min(Math.max(1, job.layers), Math.round((Math.min(100, Math.max(0, share)) / 100) * job.layers)));
  return { ...job, name, bodies, layer, slice: sliceAt(bodies, job.model, layerZ(layer, job.height)) };
}
export const timeText = (v: Tv, minutes: number): string => (minutes < 90 ? v.tr('minutes', { n: v.fmt.num(minutes, 0) }) : v.tr('hours', { n: v.fmt.num(minutes / 60, 1) }));
export function printMessage(v: Tv, s: PrintState): Message {
  if (s.hidden) return { text: v.tr('sAsk', { h: v.fmt.num(s.height, 1), z: v.fmt.num(s.model.hi, 0) }), tone: 'info' };
  if (!s.layers) return { text: v.tr('bEmpty'), tone: 'no' };
  if (s.support > 0.005) return { text: v.tr('sSupport', { v: v.fmt.num(s.support, 1) }), tone: 'no' };
  if (s.height >= 1) return { text: v.tr('sSteps', { h: v.fmt.num(s.height, 1) }), tone: 'no' };
  return { text: v.tr('sGood', { n: s.layers, t: timeText(v, s.minutes) }), tone: 'ok' };
}
export function drawPrint(v: View, r: Rect, s: PrintState, layer: Layer): Rect {
  const wide = !v.compact;
  titleRow(v, `${v.tr('sTitle')}: ${modelTitle(s.name, s.bodies)[v.lang]}`, r.w);
  const end = footer(v, r, printMessage(v, s));
  const top = 32;
  const small = wide ? 192 : (r.w - 24) / 2;
  const box: Rect = wide ? { x: 4, y: top, w: r.w - 2 * small - 28, h: 250 } : { x: 4, y: top, w: r.w - 8, h: Math.max(90, end - top - small - 20 - 6 * 22 - 90) };
  // Alles über der gewählten Schicht wird mit einem Schnittkörper entfernt
  const cut: Body = { k: 'q', op: '&', x: 0, y: 0, z: -100, a: 400, b: 400, c: 100 + s.layer * s.height };
  const colors = [...bodyColors(v, s.bodies.length), rgb(v.g, warmColor(v))];
  drawModel(v, box, [...s.bodies, cut], frameOf(s.bodies), s.turn, s.tilt, layer, colors);
  const sy = wide ? top : box.y + box.h + 2;
  const sx = wide ? r.w - 2 * small - 14 : 8;
  drawSlice(v, { x: sx, y: sy, w: small, h: small + 18 }, s);
  drawProfile(v, { x: sx + small + 8, y: sy, w: small, h: small + 18 }, s);
  const q = (x: string) => (s.hidden ? '?' : x);
  const rows: [string, string][] = [
    [v.tr('sLayer'), s.hidden ? '?' : v.tr('sOf', { a: v.fmt.num(s.layer, 0), b: v.fmt.num(s.layers, 0) })],
    [v.tr('sTop'), q(`${v.fmt.num(s.layer * s.height, 1)} mm`)],
    [v.tr('sArea'), q(`${v.fmt.num(s.slice.area / 100, 1)} cm²`)],
    [v.tr('sPlastic'), q(`${v.fmt.num(s.plastic, 1)} cm³`)],
    [v.tr('sPillars'), q(`${v.fmt.num(s.support, 1)} cm³`)],
    [v.tr('sTime'), q(timeText(v, s.minutes))],
  ];
  if (wide) {
    const y = top + 260;
    valueRows(v, { x: 10, y, w: 210, h: 0 }, rows.slice(0, 3), 25);
    valueRows(v, { x: 244, y, w: 210, h: 0 }, rows.slice(3), 25);
    drawTile(v, { x: r.w - 270, y: top + small + 34, w: 262, h: Math.max(20, end - top - small - 42) }, 'drucker');
    paragraph(v, v.tr('sNote'), 10, y + 82, 440, { size: 12, color: v.th.muted, maxLines: 2 });
    return box;
  }
  const y = sy + small + 22;
  valueRows(v, { x: 12, y, w: r.w - 24, h: 0 }, rows, 22);
  const ty = y + 6 * 22 + 6;
  if (end - ty > 44) drawTile(v, { x: 12, y: ty, w: r.w - 24, h: end - ty - 6 }, 'drucker');
  return box;
}
/** Schnitt von oben: Material gefüllt, Stützen schraffiert. */
function drawSlice(v: View, r: Rect, s: PrintState): void {
  heading(v, v.tr('sFromTop'), r.x, r.y + 11);
  const a: Rect = { x: r.x, y: r.y + 18, w: r.w, h: r.h - 18 };
  frame(v, a, v.th.muted, { fill: 0.04 });
  if (s.hidden) return ask(v, a);
  const b = bounds(s.bodies);
  const k = (Math.min(a.w, a.h) - 16) / Math.max(b.hi[0] - b.lo[0], b.hi[1] - b.lo[1]);
  const [cx, cy] = [(b.lo[0] + b.hi[0]) / 2, (b.lo[1] + b.hi[1]) / 2];
  const g = v.g;
  g.save();
  g.translate(a.x + a.w / 2, a.y + a.h / 2);
  const step = s.slice.rows.length > 1 ? s.slice.rows[1]!.y - s.slice.rows[0]!.y : 1;
  for (const row of s.slice.rows) {
    const y = -(row.y - cy) * k - (step * k) / 2;
    g.fillStyle = mixed(v, warmColor(v), 0.6);
    for (const [p, q] of row.support) if (Math.round(row.y / 1.5) % 2 === 0) g.fillRect((p - cx) * k, y, (q - p) * k, step * k + 0.8);
    g.fillStyle = mainColor(v);
    for (const [p, q] of row.solid) g.fillRect((p - cx) * k, y, (q - p) * k, step * k + 0.8);
  }
  g.restore();
}
/** Blick von vorn auf den Schnitt in der Mitte: jede Schicht ist ein flacher Balken. */
function drawProfile(v: View, r: Rect, s: PrintState): void {
  heading(v, v.tr('sFromFront'), r.x, r.y + 11);
  const a: Rect = { x: r.x, y: r.y + 18, w: r.w, h: r.h - 18 };
  frame(v, a, v.th.muted, { fill: 0.04 });
  if (s.hidden) return ask(v, a);
  const b = bounds(s.bodies);
  const k = (Math.min(a.w, a.h) - 16) / Math.max(b.hi[0] - b.lo[0], b.hi[2]);
  const cx = (b.lo[0] + b.hi[0]) / 2;
  const base = a.y + a.h - 8;
  const g = v.g;
  g.save();
  // Stützen als senkrechte Streifen, bis zur gedruckten Höhe
  const top = s.layer * s.height;
  g.fillStyle = mixed(v, warmColor(v), 0.6);
  profileSupports(s.bodies, s.model).forEach(([x0, x1, z0, z1], i) => {
    if (i % 3 === 0 && z0 < top) g.fillRect(a.x + a.w / 2 + (x0 - cx) * k, base - Math.min(z1, top) * k, Math.max(1, (x1 - x0) * k), (Math.min(z1, top) - z0) * k);
  });
  const layers = profile(s.bodies, s.height, s.layers);
  for (const { n, spans } of layers) {
    g.fillStyle = n === s.layer ? warmColor(v) : mixed(v, mainColor(v), n < s.layer ? 0.75 : 0.18);
    for (const [p, q] of spans) g.fillRect(a.x + a.w / 2 + (p - cx) * k, base - n * s.height * k, (q - p) * k, s.height * k > 3 ? s.height * k - 0.8 : s.height * k + 0.6);
  }
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.beginPath();
  g.moveTo(a.x + 4, base + 0.5);
  g.lineTo(a.x + a.w - 4, base + 0.5);
  g.stroke();
  g.restore();
}
const ask = (v: View, a: Rect): void => text(v, '?', a.x + a.w / 2, a.y + a.h / 2, { size: 40, weight: 700, align: 'center', base: 'middle', color: badColor(v) });
