/** Ansicht „Reise durch den Körper“: Oberkörper mit Organen, Bissen auf dem Weg, Lupe zur Station. */
import { type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, frame, label, paragraph, zoomCircle, type PanelView } from '../../../sim-core/bio';
import { drawLupe } from './lupe';
import { HOUR, MIN, STATIONS, type Station, type StationId } from './model';
import { at, BODY, drawBite, drawBody, fitBody, type OrganId } from './organs';

export interface WayState {
  /** Station 0 … 6 und Anteil darin */
  station: number;
  f: number;
}

/** Beschriftungen: Organ, Textschlüssel, Punkt am Organ, Höhe der Schrift, Seite (−1 links) */
const LABELS: readonly { id: OrganId; key: string; at: [number, number]; y: number; side: -1 | 1; station: number }[] = [
  { id: 'leber', key: 'oLeber', at: [56, 172], y: 156, side: -1, station: 3 },
  { id: 'galle', key: 'oGalle', at: [84, 200], y: 196, side: -1, station: 3 },
  { id: 'zwoelf', key: 'oZwoelf', at: [74, 224], y: 236, side: -1, station: 3 },
  { id: 'dickdarm', key: 'oDick', at: [54, 270], y: 276, side: -1, station: 5 },
  { id: 'blind', key: 'oBlind', at: [56, 304], y: 318, side: -1, station: 5 },
  { id: 'mund', key: 'oMund', at: [108, 48], y: 40, side: 1, station: 0 },
  { id: 'speiseroehre', key: 'oSpeise', at: [103, 108], y: 108, side: 1, station: 1 },
  { id: 'magen', key: 'oMagen', at: [150, 176], y: 166, side: 1, station: 2 },
  { id: 'pankreas', key: 'oPankreas', at: [158, 200], y: 214, side: 1, station: 3 },
  { id: 'duenndarm', key: 'oDuenn', at: [118, 280], y: 276, side: 1, station: 4 },
  { id: 'enddarm', key: 'oEnd', at: [101, 336], y: 332, side: 1, station: 6 },
];

/** Verweildauer in Worten; null, wo kein Richtwert angegeben wird */
export function durationText(v: PanelView, s: Station): string | null {
  if (!s.time) return null;
  const [a, b] = s.time;
  const unit = b >= HOUR ? HOUR : b >= MIN ? MIN : 1;
  const key = unit === HOUR ? 'unit_h' : unit === MIN ? 'unit_min' : 'unit_s';
  const num = a === b ? v.fmt.num(a / unit, 0) : v.tr('range', { a: v.fmt.num(a / unit, 0), b: v.fmt.num(b / unit, 0) });
  return `${num} ${v.tr(key)}`;
}
export function phText(v: PanelView, s: Station): string | null {
  if (!s.ph) return null;
  const [a, b] = s.ph;
  return v.tr('phValue', { p: a === b ? v.fmt.num(a, 0) : v.tr('range', { a: v.fmt.num(a, 0), b: v.fmt.num(b, 0) }) });
}

function bodyCard(v: PanelView, r: Rect, s: WayState): void {
  card(v, r);
  const side = Math.max(70, Math.min(92, r.w * 0.21));
  const inner: Rect = { x: r.x + side, y: r.y + 4, w: r.w - 2 * side, h: r.h - 20 };
  const p = fitBody(inner);
  const id = STATIONS[s.station]!.id;
  drawBody(v, p, {});
  drawBite(v, p, id, s.f);
  const g = v.g;
  const size = r.w < 480 ? 11.5 : 13;
  const lh = size + 2;
  const edge = BODY.w * p.s;
  for (const l of LABELS) {
    const lines = v.tr(l.key).split('|');
    const q = at(p, l.at[0], l.at[1]);
    const y = at(p, 0, l.y).y;
    const left = l.side < 0;
    const x = left ? Math.max(r.x + 6, p.x + 2 - side + 8) : Math.min(r.x + r.w - 6, p.x + edge + side - 8);
    const on = !v.hide && l.station === s.station && (l.id === id || id === 'zwoelf' || id === 'dickdarm');
    const texts = v.hide ? ['?'] : lines;
    const w = Math.min(side - 8, Math.max(...texts.map((t) => (g.font = `${on ? 700 : 500} ${size}px ${v.th.font}`, g.measureText(t).width))));
    const end = left ? x + w + 4 : x - w - 4;
    g.save();
    g.strokeStyle = on ? v.th.series[0]! : v.th.muted;
    g.lineWidth = on ? 1.8 : 1;
    g.beginPath();
    g.moveTo(end, y);
    g.lineTo(q.x, q.y);
    g.stroke();
    g.fillStyle = on ? v.th.series[0]! : v.th.muted;
    g.beginPath();
    g.arc(q.x, q.y, on ? 3.2 : 2.2, 0, Math.PI * 2);
    g.fill();
    g.restore();
    texts.forEach((t, i) => label(v, t, x, y - ((texts.length - 1) * lh) / 2 + i * lh, { size: fit(v, t, size, side - 8, 700), align: left ? 'left' : 'right', weight: on ? 700 : 500, color: on ? v.th.series[0] : v.th.text, halo: true }));
    const h = Math.max(24, texts.length * lh + 4);
    v.hit(`ort_${l.station}`, { x: left ? x - 4 : x - w - 4, y: y - h / 2, w: w + 8, h }, v.hide ? undefined : v.tr('goTo', { s: v.tr(`st_${STATIONS[l.station]!.id}`) }));
  }
  label(v, v.tr('sideR'), r.x + 8, r.y + r.h - 10, { size: 11.5, color: v.th.muted });
  label(v, v.tr('sideL'), r.x + r.w - 8, r.y + r.h - 10, { size: 11.5, align: 'right', color: v.th.muted });
}

function chips(v: PanelView, r: Rect, s: WayState): void {
  const n = STATIONS.length;
  const gap = 5;
  const w = Math.min(36, (r.w - (n - 1) * gap) / n);
  const x0 = r.x + (r.w - n * w - (n - 1) * gap) / 2;
  STATIONS.forEach((st, i) => {
    const q: Rect = { x: x0 + i * (w + gap), y: r.y, w, h: r.h };
    chip(v, q, String(i + 1), i === s.station, v.th.series[0]!, 14);
    v.hit(`ort_${i}`, q, v.tr('goTo', { s: v.hide ? String(i + 1) : v.tr(`st_${st.id}`) }));
  });
}

function infoText(v: PanelView, id: StationId, x: number, y: number, w: number, maxH: number): void {
  const st = STATIONS.find((s) => s.id === id)!;
  if (v.hide) {
    paragraph(v, v.tr('wHidden'), x, y, w, { size: 14, maxH });
    return;
  }
  const time = durationText(v, st);
  const line = time ? v.tr('duration', { t: time }) : v.tr(id === 'zwoelf' ? 'durationPart' : 'durationEnd');
  const ph = phText(v, st);
  let yy = y + paragraph(v, ph ? `${line} · ${ph}` : line, x, y, w, { size: 13.5, weight: 700, color: v.th.series[0] });
  yy += 4;
  paragraph(v, v.tr(`w_${id}`), x, yy, w, { size: 13.5, maxH: y + maxH - yy });
}

export function drawWay(v: PanelView, r: Rect, s: WayState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const left: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round(H * 0.6) } : { x: pad, y: pad, w: Math.round(full * 0.6), h: H };
  const info: Rect = f.narrow ? { x: pad, y: left.y + left.h + gap, w: full, h: H - left.h - gap } : { x: left.x + left.w + gap, y: pad, w: full - left.w - gap, h: H };
  bodyCard(v, left, s);
  card(v, info, v.th.series[0]!);
  const id = STATIONS[s.station]!.id;
  const title = v.hide ? v.tr('wHead', { n: s.station + 1 }) : v.tr(`st_${id}`);
  clipTo(v, info, () => {
    const chipH = 30;
    if (f.narrow) {
      const rad = Math.min(46, info.w * 0.13);
      const y = cardTitle(v, { ...info, w: info.w - 2 * rad - 16 }, title, v.th.series[0]!);
      zoomCircle(v, info.x + info.w - rad - 10, info.y + rad + 8, rad, (box) => drawLupe(v, box, id));
      // Text links neben der Lupe, bei wenig Platz unter ihr weiter
      infoText(v, id, info.x + inner, y, info.w - 2 * inner - 2 * rad - 6, info.y + info.h - chipH - 10 - y);
      chips(v, { x: info.x + inner, y: info.y + info.h - chipH - 6, w: info.w - 2 * inner, h: chipH }, s);
    } else {
      const y = cardTitle(v, info, title, v.th.series[0]!);
      const rad = Math.min(info.w * 0.36, info.h * 0.2);
      zoomCircle(v, info.x + info.w / 2, y + rad + 4, rad, (box) => drawLupe(v, box, id));
      const ty = y + 2 * rad + 20;
      infoText(v, id, info.x + inner, ty, info.w - 2 * inner, info.y + info.h - chipH - 34 - ty);
      label(v, v.tr('wNote'), info.x + info.w / 2, info.y + info.h - chipH - 22, { size: fit(v, v.tr('wNote'), 11.5, info.w - 2 * inner), align: 'center', color: v.th.muted });
      chips(v, { x: info.x + inner, y: info.y + info.h - chipH - 10, w: info.w - 2 * inner, h: chipH }, s);
    }
  });
}
