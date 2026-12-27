/** Skizzen der Übungsaufgaben: genau zu den Zahlen der Aufgabe, Gesuchtes als „?“. */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawHill } from './scene-tan';
import type { Sketch } from './tasks';
import { angleMark, arc, disk, dot, line, tag, type View } from './ui';

export function drawSketch(v: View, box: Rect, s: Sketch): void {
  if (box.w < 60 || box.h < 40) return;
  const th = v.th;
  const g = v.g;
  if (s.kind === 'ramp') {
    drawHill(v, box, s.percent, { car: 0.45, rise: s.rise, run: '100 m', angle: s.angle, sign: null });
    return;
  }
  const small = box.h < 190;
  const zoomTan = s.kind === 'ray' && s.seg === 'tan';
  const R = Math.max(1, Math.min(box.w / 2 - (small ? 36 : zoomTan ? 34 : 22), box.h / 2 - (small ? 12 : 26)));
  let cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  if (zoomTan) cx -= R * 0.12;
  // Handy: lange Beschriftung oben links braucht Platz neben dem Kreis
  if (small && s.kind === 'ray' && s.label.length > 7) cx += Math.max(0, Math.min(34, box.w / 2 - R - 24));
  if (s.kind === 'point') {
    // Gitter in Fünftelschritten zum Ablesen
    for (let i = -5; i <= 5; i++) {
      line(v, cx + (i * R) / 5, cy - R, cx + (i * R) / 5, cy + R, withAlpha(th.text, 0.08));
      line(v, cx - R, cy + (i * R) / 5, cx + R, cy + (i * R) / 5, withAlpha(th.text, 0.08));
    }
  }
  disk(v, cx, cy, R, { labels: s.kind !== 'arc' });
  const at = (deg: number, r = R): [number, number] => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];
  const radius = (deg: number, color: string, width = 2.5, dash: number[] = []) => line(v, cx, cy, ...at(deg), color, width, dash);
  const pointLabel = (deg: number, text: string, color = th.text) => {
    const [x, y] = at(deg);
    const right = Math.cos((deg * Math.PI) / 180) >= -1e-9;
    const up = Math.sin((deg * Math.PI) / 180) >= -1e-9;
    tag(v, text, x + (right ? 9 : -9), y - (up ? 11 : -13), box, { color, align: right ? 'left' : 'right' });
  };

  if (s.kind === 'ray') {
    const a = (s.deg * Math.PI) / 180;
    const [px, py] = at(s.deg);
    if (s.seg === 'sin' || s.seg === 'cos') {
      const color = s.seg === 'sin' ? th.series[1]! : th.series[0]!;
      line(v, cx, cy, px, cy, s.seg === 'cos' ? color : th.muted, s.seg === 'cos' ? 5 : 1.5);
      line(v, px, cy, px, py, s.seg === 'sin' ? color : th.muted, s.seg === 'sin' ? 5 : 1.5);
      if (s.seg === 'sin') tag(v, '?', px + (px >= cx ? 14 : -14), (cy + py) / 2, box, { color, size: 16 });
      else tag(v, '?', cx + (px - cx) * 0.75, cy + (py <= cy ? 15 : -15), box, { color, size: 16 });
    } else if (s.seg === 'tan') {
      const t = Math.tan(a);
      const lim = (box.h / 2 - 6) / R;
      const y = cy - Math.max(-lim, Math.min(lim, t)) * R;
      line(v, cx + R, box.y + 4, cx + R, box.y + box.h - 4, withAlpha(th.series[2]!, 0.7), 1.5);
      line(v, cx, cy, cx + R * Math.min(1, lim / Math.abs(t)), y, th.muted, 1.5, [5, 4]);
      line(v, cx + R, cy, cx + R, y, th.series[2]!, 5);
      tag(v, '?', cx + R + 14, (cy + y) / 2, box, { color: th.series[2]!, size: 16 });
    }
    // Winkel: bei mehr als einer Runde als Spirale
    if (Math.abs(s.deg) > 360) {
      g.save();
      g.strokeStyle = th.series[3]!;
      g.lineWidth = 2.5;
      g.beginPath();
      for (let i = 0; i <= 120; i++) {
        const d = (s.deg * i) / 120;
        const [x, y] = at(d, R * (0.18 + (0.18 * Math.abs(d)) / 360));
        if (i) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
      g.stroke();
      g.restore();
      radius(s.deg, th.text);
    } else {
      angleMark(v, cx, cy, Math.min(34, R * 0.3), a, th.series[3]!, '', box);
      radius(s.deg, th.text);
    }
    dot(v, px, py, 6.5, th.text);
    pointLabel(s.deg, 'P');
    tag(v, s.label, box.x + 4, box.y + 10, box, { align: 'left', color: th.series[3]!, size: small ? 13 : 15 });
    return;
  }
  if (s.kind === 'mirror') {
    const [px, py] = at(s.deg);
    const [qx, qy] = at(s.other);
    line(v, px, py, qx, qy, th.series[4]!, 1.8, [6, 5]);
    angleMark(v, cx, cy, Math.min(34, R * 0.3), (s.deg * Math.PI) / 180, th.series[3]!, '', box);
    radius(s.deg, th.text);
    radius(s.other, th.series[4]!);
    arc(v, cx, cy, Math.min(52, R * 0.48), 0, (s.other * Math.PI) / 180, th.series[4]!, 2);
    dot(v, px, py, 6.5, th.text);
    dot(v, qx, qy, 6.5, th.series[4]!);
    pointLabel(s.deg, s.label);
    pointLabel(s.other, '?', th.series[4]!);
    return;
  }
  if (s.kind === 'point') {
    const px = cx + s.x * R;
    const py = cy - s.y * R;
    const col = { sin: th.series[1]!, cos: th.series[0]! };
    line(v, cx, cy, px, cy, col.cos, s.known === 'cos' ? 5 : 3);
    line(v, px, cy, px, py, col.sin, s.known === 'sin' ? 5 : 3);
    line(v, cx, cy, px, py, th.text, 2);
    dot(v, px, py, 6.5, th.text);
    tag(v, 'P', px + (s.x >= 0 ? 11 : -11), py - (s.y >= 0 ? 12 : -13), box);
    if (!s.known) {
      // Koordinaten an den Fußpunkten
      tag(v, v.fmt.num(s.x), px, cy + (s.y >= 0 ? 15 : -15), box, { color: col.cos });
      line(v, cx, py, px, py, th.muted, 1, [4, 4]);
      tag(v, v.fmt.num(s.y), cx + (s.x >= 0 ? -8 : 8), py, box, { color: col.sin, align: s.x >= 0 ? 'right' : 'left' });
    }
    if (s.text) tag(v, s.text, box.x + 4, box.y + 10, box, { align: 'left', color: col[s.known!] });
    tag(v, s.ask, box.x + box.w - 4, box.y + box.h - 10, box, { align: 'right', color: th.series[3]!, size: small ? 13 : 15 });
    return;
  }
  // Bogen an einem Kreis mit Radius r
  const a = (s.deg * Math.PI) / 180;
  angleMark(v, cx, cy, Math.min(30, R * 0.26), a, th.series[3]!, '', box);
  radius(0, th.series[0]!, 3);
  radius(s.deg, th.series[0]!, 3);
  arc(v, cx, cy, R, 0, a, th.series[1]!, 7);
  dot(v, ...at(0), 5, th.text);
  dot(v, ...at(s.deg), 5, th.text);
  tag(v, `r = ${s.r} cm`, cx + R * 0.5, cy + 15, box, { color: th.series[0]! });
  const [bx, by] = at(s.deg / 2, R + 22);
  tag(v, 'b = ?', bx, by, box, { color: th.series[1]!, size: 15 });
  tag(v, v.lang === 'de' ? s.label.replace('.', ',') : s.label, box.x + 4, box.y + 10, box, { align: 'left', color: th.series[3]! });
}
