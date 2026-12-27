/** Ansicht „Bauteile“: geöffneter PC oder Handy; ein Bauteil antippen und seine Aufgabe lesen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { partOf, partsOf, roleSign, type DeviceId, type Part } from './hardware';
import { box, footer, panel, roleColor, titleRow, valueRows, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface PartsView {
  device: DeviceId;
  part: Part;
  hidden: boolean;
}
export const partsView = (device: string, id: string): Omit<PartsView, 'hidden'> => ({ device: device === 'handy' ? 'handy' : 'pc', part: partOf(device, id) });
/** Foto zum Bauteil. */
export function photoOf(device: DeviceId, id: string): ImageKey {
  if (id === 'n') return device === 'pc' ? 'netzteil' : 'akku';
  return ({ p: 'prozessor', r: 'riegel', s: 'ssd', m: 'platine', g: 'grafikkarte', l: 'luefter', a: 'tastatur', t: 'handy', k: 'kamera', i: 'mikrofon', o: 'lautsprecher' } as Record<string, ImageKey>)[id]!;
}
export function partsMessage(tv: Tv, s: PartsView): Message {
  const { tr, lang } = tv;
  if (s.hidden) return { text: tr('bAsk', { n: s.part.name[lang] }), tone: 'info' };
  return { text: tr(`like_${s.part.id}`), tone: 'info' };
}
export function drawParts(v: View, r: Rect, s: PartsView): void {
  const { tr, lang } = v;
  const wide = !v.compact;
  titleRow(v, tr('bTitle'), r.w, tr(`dev_${s.device}`));
  const bottom = footer(v, r, partsMessage(v, s));
  const area: Rect = wide ? { x: 8, y: 38, w: 420, h: bottom - 38 } : { x: 8, y: 34, w: r.w - 16, h: Math.max(60, Math.min(290, bottom - 34 - 150)) };
  drawDevice(v, area, s);
  const x = wide ? area.x + area.w + 22 : 8;
  const w = r.w - 8 - x;
  let y = wide ? 40 : area.y + area.h + 8;
  const { part } = s;
  text(v, part.name[lang], x, y + 15, { size: wide ? 17 : 15, weight: 700 });
  y += 24;
  const role = s.hidden ? '?' : `${part.role === 'rest' ? '' : `${roleSign(part.role, lang)} · `}${tr(`role_${part.role}`)}`;
  y += valueRows(v, { x, y, w, h: 0 }, [[tr('bRole'), role]], 22) + 4;
  if (wide) {
    heading(v, tr('bJob'), x, y + 11);
    y += 18;
  }
  y += paragraph(v, s.hidden ? '?' : tr(`job_${part.id}`), x, y, w, { size: wide ? 14 : 13, maxLines: 5 }) + 8;
  const free = bottom - y;
  // Verdeckt ohne Bildtext: Er verriete oft schon die Rolle
  if (free > 84) drawTile(v, { x, y, w, h: free }, photoOf(s.device, part.id), wide && !s.hidden ? tr(`pic_${part.id === 'n' && s.device === 'handy' ? 'akku' : part.id}`) : '');
}
/** Vereinfachte Zeichnung; jedes Bauteil ist ein Kasten mit Name und Rolle. */
function drawDevice(v: View, r: Rect, s: PartsView): void {
  const place = ([x, y, w, h]: Part['at']): Rect => ({ x: r.x + (x / 100) * r.w, y: r.y + (y / 100) * r.h, w: (w / 100) * r.w, h: (h / 100) * r.h });
  panel(v, r);
  if (s.device === 'handy') {
    // Rückseite mit den Bauteilen; davor liegt links der Touchscreen
    box(v, place([38.5, 2, 61, 96]), v.th.muted, { fill: 0.06 });
  }
  const list = partsOf(s.device);
  // Große Flächen zuerst zeichnen, aber zuletzt zum Antippen anmelden
  for (const p of [...list].reverse()) {
    const q = place(p.at);
    const on = p.id === s.part.id;
    const color = s.hidden ? v.th.muted : roleColor(v, p.role);
    box(v, q, color, { active: on });
    const lines = p.short[v.lang].split('|');
    if (!s.hidden && p.role !== 'rest') lines.push(roleSign(p.role, v.lang));
    const size = v.compact ? 11.5 : 13;
    const lh = size * 1.25;
    // Die Beschriftung der Hauptplatine steht unten, wo kein Bauteil liegt
    const cy = p.id === 'm' ? q.y + q.h - 14 : q.y + q.h / 2;
    const cx = p.id === 'm' && s.device === 'pc' ? q.x + q.w * 0.72 : q.x + q.w / 2;
    lines.forEach((ln, i) => {
      const sign = !s.hidden && p.role !== 'rest' && i === lines.length - 1;
      text(v, ln, cx, cy + (i - (lines.length - 1) / 2) * lh, { size: sign ? size + 1 : size, weight: on || sign ? 700 : 500, align: 'center', base: 'middle', color: sign ? v.th.text : undefined });
    });
  }
  if (s.device === 'pc') {
    // Leiterbahnen als Andeutung
    const g = v.g;
    const m = place([4, 3, 63, 94]);
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.25);
    g.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(m.x + m.w * 0.5, m.y + m.h * (0.11 + i * 0.05));
      g.lineTo(m.x + m.w * 0.58, m.y + m.h * (0.11 + i * 0.05));
      g.stroke();
    }
    g.restore();
  }
  for (const p of list) v.hit(`p${p.id}`, place(p.at), p.name[v.lang]);
}
