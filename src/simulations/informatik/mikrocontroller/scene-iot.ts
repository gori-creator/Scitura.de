/** Ansicht „Internet der Dinge“: Wer entscheidet, was wird gesendet, was verraten die Meldungen? */
import { withAlpha, type Rect } from '../../../sim-core';
import { paragraph, text, type View } from './common';
import { node, quiet, SLOTS, slotTime, type Node } from './iot';
import { arrow, badColor, box, footer, mainColor, titleRow, valueRows, warmColor, type Message, type Tv } from './parts';
import { drawPicture, drawTile, type ImageKey } from './tiles';

export interface IotView extends Node {
  /** Vermutlich ist niemand da (aus den Meldungen geschlossen). */
  empty: { from: number; to: number } | null;
}
export interface IotState extends IotView {
  hidden: boolean;
}
export function iotView(every: number, way: string, link: string): IotView {
  const n = node(every, way, link);
  return { ...n, empty: quiet(n.known) };
}
/** Laufzeit in gut lesbarer Einheit; über 5 Jahre begrenzt die Selbstentladung. */
export function lifetime(v: Tv, days: number): string {
  if (days > 5 * 365) return v.tr('yearsMax');
  return days > 730 ? v.tr('years', { n: v.fmt.num(days / 365, 1) }) : v.tr('days', { n: v.fmt.num(days, 0) });
}
const span = (e: { from: number; to: number }): { a: string; b: string } => ({ a: slotTime(e.from), b: slotTime(e.to) });
export function iotMessage(v: Tv, s: IotState): Message {
  if (s.hidden) return { text: v.tr(s.link === 'aus' ? 'iAskOff' : 'iAsk'), tone: 'info' };
  if (s.link === 'aus') return { text: v.tr(s.lamp ? 'iOffLocal' : 'iOffServer'), tone: s.lamp ? 'ok' : 'no' };
  const vars = { n: s.messages, d: lifetime(v, s.days), ...(s.empty ? span(s.empty) : { a: '', b: '' }) };
  return { text: v.tr(s.way === 'lokal' ? 'iLocal' : 'iServer', vars), tone: 'info' };
}
export function drawIot(v: View, r: Rect, s: IotState): void {
  titleRow(v, v.tr('iTitle'), r.w);
  const end = footer(v, r, iotMessage(v, s));
  const wide = !v.compact;
  const top = 34;
  const area: Rect = { x: 8, y: top, w: wide ? r.w - 270 : r.w - 16, h: wide ? end - top - 104 : (end - top) * 0.46 };
  const bw = Math.min(96, area.w * 0.25);
  const bh = Math.max(40, Math.min(96, area.h * 0.42));
  const at = (fx: number, fy: number): Rect => ({ x: area.x + fx * (area.w - bw), y: area.y + fy * (area.h - bh), w: bw, h: bh });
  const sensor = at(0, 0);
  const router = at(0.5, 0);
  const server = at(1, 0);
  const lamp = at(0.5, 1);
  const mid = (q: Rect): [number, number] => [q.x + q.w / 2, q.y + q.h / 2];
  const broken = s.link === 'aus';
  const byServer = s.way === 'server';
  // Wege: Meldungen in der Hauptfarbe, Schaltbefehle in der Warmfarbe
  const g = v.g;
  arrow(v, [sensor.x + bw + 2, mid(sensor)[1]], [router.x - 2, mid(router)[1]], mainColor(v), byServer);
  if (broken) {
    g.save();
    g.strokeStyle = badColor(v);
    g.lineWidth = 2;
    g.setLineDash([4, 5]);
    g.beginPath();
    g.moveTo(router.x + bw + 2, mid(router)[1]);
    g.lineTo(server.x - 2, mid(server)[1]);
    g.stroke();
    g.restore();
    text(v, '✗', (router.x + bw + server.x) / 2, mid(router)[1] - 4, { size: 20, weight: 700, align: 'center', color: badColor(v) });
  } else {
    arrow(v, [router.x + bw + 2, mid(router)[1] - (byServer ? 9 : 0)], [server.x - 2, mid(server)[1] - (byServer ? 9 : 0)], mainColor(v), byServer);
    if (byServer) arrow(v, [server.x - 2, mid(server)[1] + 9], [router.x + bw + 2, mid(router)[1] + 9], warmColor(v), true);
  }
  if (!byServer) arrow(v, [sensor.x + bw / 2, sensor.y + bh + 2], [lamp.x - 3, mid(lamp)[1]], warmColor(v), true);
  else if (!broken) arrow(v, [mid(router)[0], router.y + bh + 2], [mid(lamp)[0], lamp.y - 2], warmColor(v), true);
  const nodes: [Rect, ImageKey, string][] = [
    [sensor, 'bewegungsmelder', 'iNSensor'],
    [router, 'netzrouter', 'iNRouter'],
    [server, 'server', 'iNServer'],
    [lamp, 'gluehlampe', 'iNLamp'],
  ];
  for (const [q, key, name] of nodes) {
    box(v, q, q === lamp && s.lamp && !s.hidden ? warmColor(v) : v.th.muted, { fill: 0.08 });
    drawPicture(v, { x: q.x + 5, y: q.y + 4, w: q.w - 10, h: q.h - 22 }, key);
    text(v, v.tr(name), q.x + q.w / 2, q.y + q.h - 6, { size: 11.5, weight: 600, align: 'center' });
  }
  const lx = lamp.x + bw + 8;
  text(v, v.tr(s.hidden ? 'iLampAsk' : s.lamp ? 'iLampYes' : 'iLampNo'), lx, mid(lamp)[1] - 4, { size: 12, weight: 700 });
  paragraph(v, v.tr('iWho', { x: v.tr(byServer ? 'iNServer' : 'iNSensor') }), lx, mid(lamp)[1] + 13, (wide ? r.w - 250 : r.w - 4) - lx, { size: 12, color: v.th.muted });
  const q = (x: string) => (s.hidden ? '?' : x);
  const rows: [string, string][] = [
    [v.tr('iMessages'), q(v.fmt.num(s.messages, 0))],
    [v.tr('iData'), q(`${v.fmt.num(s.bytes / 1000, 1)} kB`)],
    [v.tr('iBattery'), q(lifetime(v, s.days))],
  ];
  if (wide) {
    const x = r.w - 246;
    valueRows(v, { x, y: top + 4, w: 238, h: 72 }, rows, 24);
    const y = top + 86;
    const h = end - 104 - y;
    if (h > 60) drawTile(v, { x, y, w: 238, h: Math.min(180, h) }, 'batterie');
  } else valueRows(v, { x: 12, y: area.y + area.h + 8, w: r.w - 24, h: 66 }, rows, 22);
  if (!wide) {
    const y = area.y + area.h + 164;
    const h = end - 70 - y;
    if (h > 60) drawTile(v, { x: 12, y, w: r.w - 24, h: Math.min(170, h) }, 'batterie');
  }
  drawDay(v, { x: 10, y: wide ? end - 92 : area.y + area.h + 82, w: r.w - 20, h: 88 }, s);
}
/** Tagesleiste: Was der Server über Bewegung in der Wohnung weiß. */
function drawDay(v: View, r: Rect, s: IotState): void {
  const g = v.g;
  text(v, v.tr('iKnows'), r.x, r.y + 11, { size: 12.5, weight: 700, color: v.th.muted });
  const cw = r.w / SLOTS;
  const y = r.y + 18;
  g.save();
  s.known.forEach((k, i) => {
    g.fillStyle = k === null ? withAlpha(v.th.text, 0.07) : k ? mainColor(v) : withAlpha(v.th.text, 0.22);
    g.fillRect(r.x + i * cw, k ? y : y + 14, Math.max(1, cw - 0.4), k ? 24 : 10);
  });
  g.restore();
  for (const h of [0, 6, 12, 18, 24]) text(v, String(h), r.x + (h / 24) * r.w, y + 37, { size: 11, color: v.th.muted, align: h === 0 ? 'left' : h === 24 ? 'right' : 'center' });
  if (s.link === 'aus') text(v, v.tr('iNothing'), r.x, y + 54, { size: 12, color: v.th.muted });
  else if (s.hidden) text(v, v.tr('iGuess'), r.x, y + 54, { size: 12, weight: 600 });
  else if (s.empty) {
    const { from, to } = s.empty;
    g.save();
    g.strokeStyle = badColor(v);
    g.lineWidth = 2;
    g.strokeRect(r.x + from * cw, y - 1, (to - from) * cw, 26);
    g.restore();
    text(v, v.tr('iEmpty', span(s.empty)), r.x, y + 54, { size: 12, weight: 700, color: badColor(v) });
  }
}
