/** Ansicht „Aufbau“: Bauteile antippen, Anteile in den Wegen und an den Ausgängen. */
import type { Rect } from '../../../sim-core';
import { drawApparatus, PARTS, type Part } from './apparatus';
import { chips, frame, paragraph, percent, percents, table, type Message, type Tv, type View } from './common';
import { outputs, percentParts, rad } from './model';
import { photos, type ImageKey } from './tiles';

export interface AufbauState {
  /** Phase des oberen Wegs in Grad. */
  phase: number;
  part: Part;
  hidden: boolean;
}

export const partOf = (v: unknown): Part => (PARTS.includes(v as Part) ? (v as Part) : 'bs1');

const PART_PHOTOS: Record<Part, ImageKey[]> = {
  laser: ['laser', 'schutz', 'leuchte', 'aufbau'],
  bs1: ['teiler', 'aufbau', 'spiegel', 'welle'],
  m1: ['spiegel', 'aufbau', 'teiler', 'welle'],
  m2: ['spiegel', 'aufbau', 'teiler', 'welle'],
  ph: ['plaettchen', 'glasrohr', 'zelle', 'aufbau'],
  bs2: ['teiler', 'aufbau', 'detektor', 'welle'],
  d1: ['detektor', 'zaehler', 'kamera', 'aufbau'],
  d2: ['detektor', 'zaehler', 'auge', 'schutz'],
};

export function aufbauMessage(t: Tv, s: AufbauState): Message {
  const [a, b] = percents(t, [outputs(rad(s.phase)).d1, outputs(rad(s.phase)).d2]);
  const text = t.tr(`expl_${s.part}`, { p: t.fmt.num(s.phase, 0) });
  return { tone: 'info', text: s.hidden || (s.part !== 'd1' && s.part !== 'd2') ? text : `${text} ${t.tr(s.part === 'd1' ? 'expNow1' : 'expNow2', { a: s.part === 'd1' ? a! : b! })}` };
}

export function drawAufbau(v: View, r: Rect, s: AufbauState): void {
  const a = frame(v, r, v.tr('tAufbau'), aufbauMessage(v, s));
  const out = outputs(rad(s.phase));
  const [p1 = 0, p2 = 0] = percentParts([out.d1, out.d2]);
  const h = a.bottom - a.y;
  const list = PARTS.map((p) => ({ id: `part-${p}`, label: v.tr(`chip_${p}`), active: s.part === p, aria: v.tr(`part_${p}`) }));
  const wideW = v.compact ? a.w : a.w * 0.64;
  const appH = v.compact ? Math.max(200, Math.min(h - 172, 300)) : h;
  drawApparatus(v, { x: a.x, y: a.y, w: wideW, h: appH }, {
    bs2: true,
    shares: s.hidden ? null : out,
    d1Text: s.hidden ? '?' : percent(v, p1),
    d2Text: s.hidden ? '?' : percent(v, p2),
    armText: { upper: percent(v, 50), lower: percent(v, 50) },
    phaseText: `Δφ = ${v.fmt.num(s.phase, 0)}°`,
    highlight: s.part,
    tappable: true,
  });
  const x = v.compact ? a.x : a.x + wideW + 10;
  const w = v.compact ? a.w : a.w - wideW - 10;
  let y = v.compact ? a.y + appH + 4 : a.y;
  y += chips(v, x, y, w, list, v.compact ? 4 : 2, v.compact ? 28 : 30) + 8;
  const rows = [
    [v.tr('wUpper'), percent(v, 50)],
    [v.tr('wLower'), percent(v, 50)],
    ['D1', s.hidden ? '?' : percent(v, p1)],
    ['D2', s.hidden ? '?' : percent(v, p2)],
    [v.tr('wSum12'), s.hidden ? '?' : percent(v, 100)],
  ];
  if (!v.compact) {
    if (y + 130 <= a.bottom) y += table(v, x, y, w, [v.tr('cPlace'), v.tr('cShare')], rows, { widths: [1.5, 1], rowH: 21 }) + 8;
    if (a.bottom - y > 40) paragraph(v, v.tr('safety'), x, y, w, { size: 12, color: v.th.muted });
  } else if (a.bottom - y > 30) paragraph(v, v.tr('safety'), x, y, w, { size: 12, color: v.th.muted });
  photos(v, a.x, a.photoY, a.w, a.photoBottom, PART_PHOTOS[s.part]);
}
