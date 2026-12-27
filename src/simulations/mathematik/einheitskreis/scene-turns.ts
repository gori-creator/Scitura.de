/** „Mehrere Umdrehungen“: Spirale für Winkel über 360° und negative Winkel, gleiche Lage bei α + k · 360°. */
import { type Rect } from '../../../sim-core';
import { coterminal } from './model';
import { badge, cards, chart, disk, dot, head, line, radText, tag, trigValue, type Grip, type Row, type View } from './ui';

export const MAX_TURN = 1080;

export interface TurnState {
  /** Winkel in Grad (−1080 … 1080). */
  deg: number;
  secret: boolean;
  setDeg: (deg: number) => void;
}

export function drawTurns(v: View, W: number, H: number, s: TurnState): Grip {
  const th = v.th;
  const g = v.g;
  const wide = W >= 600;
  const cw = wide ? Math.round(Math.min(W * 0.5, H)) : W;
  const circle: Rect = { x: 0, y: 0, w: cw, h: wide ? H : Math.round(H * 0.45) };
  const graph: Rect = wide ? { x: cw + 4, y: 8, w: W - cw - 14, h: Math.round(H * 0.45) } : { x: 4, y: circle.h + 2, w: W - 10, h: Math.round(H * 0.24) };
  const card: Rect = { x: graph.x + (wide ? 0 : 2), y: graph.y + graph.h + 6, w: graph.w - (wide ? 0 : 4), h: H - graph.y - graph.h - 12 };
  const { base, k } = coterminal(s.deg);
  const rad = (s.deg * Math.PI) / 180;
  const c = Math.cos(rad);
  const sn = Math.sin(rad);
  const turnColor = (i: number) => th.series[[1, 2, 4][i % 3]!]!;

  const R = Math.max(1, Math.min(circle.w, circle.h) / 2 - 24);
  const cx = circle.x + circle.w / 2;
  const cy = circle.y + circle.h / 2;
  disk(v, cx, cy, R);
  // Spirale: je Umdrehung eine Farbe, der Abstand wächst
  const radius = (t: number) => R * (0.24 + (0.2 * Math.abs(t)) / 360);
  const sign = s.deg < 0 ? -1 : 1;
  const abs = Math.abs(s.deg);
  g.lineCap = 'round';
  for (let turn = 0; turn * 360 < abs; turn++) {
    const from = turn * 360;
    const to = Math.min(abs, from + 360);
    g.strokeStyle = turnColor(turn);
    g.lineWidth = 3;
    g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const d = from + ((to - from) * i) / 60;
      const a = (sign * d * Math.PI) / 180;
      const x = cx + radius(d) * Math.cos(a);
      const y = cy - radius(d) * Math.sin(a);
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.stroke();
  }
  // Start und Pfeilspitze
  dot(v, cx + radius(0), cy, 4.5, th.muted);
  if (abs >= 15) {
    const at = (d: number): [number, number] => {
      const a = (sign * d * Math.PI) / 180;
      return [cx + radius(d) * Math.cos(a), cy - radius(d) * Math.sin(a)];
    };
    const [x1, y1] = at(abs - 6);
    const [x2, y2] = at(abs);
    head(v, x2, y2, Math.atan2(y2 - y1, x2 - x1), turnColor(Math.max(0, Math.ceil(abs / 360) - 1)), 12);
  }
  line(v, cx, cy, cx + R, cy, th.muted, 1.6);
  const px = cx + R * c;
  const py = cy - R * sn;
  line(v, cx, cy, px, py, th.text, 2.5);
  line(v, px, cy, px, py, th.series[1]!, 3.5);
  dot(v, px, py, 7.5, th.text);
  tag(v, 'P', px + (c >= 0 ? 15 : -15), py - (sn >= 0 ? 13 : -15), circle, { size: 16 });
  const full = Math.floor(abs / 360);
  badge(v, s.deg === 0 ? '0°' : `${v.fmt.num(s.deg, 1)}°`, circle.x + 8, circle.y + 15, turnColor(Math.max(0, Math.ceil(abs / 360) - 1)), { lo: circle.x + 4, size: 14 });
  if (full > 0) tag(v, v.say(full === 1 ? '1 volle Runde' : `${full} volle Runden`, full === 1 ? '1 full turn' : `${full} full turns`), circle.x + 8, circle.y + circle.h - 12, circle, { align: 'left', size: 12, color: th.muted });
  tag(v, s.deg < 0 ? v.say('im Uhrzeigersinn ↻', 'clockwise ↻') : v.say('gegen den Uhrzeigersinn ↺', 'anticlockwise ↺'), circle.x + circle.w - 6, circle.y + 14, circle, { align: 'right', size: 12, color: th.muted });

  // Sinus über mehrere Umdrehungen: gleiche Lage, gleiche Höhe
  const ch = chart(v, graph, {
    x: [-MAX_TURN, MAX_TURN],
    y: [-1.35, 1.35],
    xTicks: [-1080, -720, -360, 0, 360, 720, 1080].map((x) => [x, `${v.fmt.num(x)}°`] as const),
    yTicks: [-1, 0, 1].map((y) => [y, v.fmt.num(y)] as const),
    yName: 'sin α',
  });
  const f = (d: number) => Math.sin((d * Math.PI) / 180);
  ch.curve(f, th.series[1]!, 2);
  if (!s.secret) line(v, ch.r.x, ch.Y(sn), ch.r.x + ch.r.w, ch.Y(sn), th.muted, 1, [4, 4]);
  for (let d = base - 1080; d <= MAX_TURN; d += 360) {
    if (d < -MAX_TURN) continue;
    dot(v, ch.X(d), ch.Y(f(d)), 4.5, th.series[1]!, true);
  }
  line(v, ch.X(s.deg), ch.r.y, ch.X(s.deg), ch.r.y + ch.r.h, th.text, 1.2, [3, 3]);
  dot(v, ch.X(s.deg), ch.Y(sn), 6.5, th.text);

  const d = v.fmt.num(s.deg, 1);
  const b = v.fmt.num(base, 1);
  const form = k === 0 ? `${d}°` : `${b}° ${k > 0 ? '+' : '−'} ${Math.abs(k)} · 360°`;
  const val = (fn: 'sin' | 'cos') => (s.secret ? '= ?' : trigValue(v, base, fn));
  const rows: Row[] = [
    { text: `${d}° = ${form}`, bold: true, big: true },
    {
      text: k === 0 ? v.say('Weniger als eine volle Runde.', 'Less than one full turn.') : v.say(`Gleiche Lage wie ${s.secret ? '?' : `${b}°`}`, `Same position as ${s.secret ? '?' : `${b}°`}`),
      muted: k === 0,
    },
    { text: `sin ${d}° ${val('sin')}`, color: th.series[1]!, bold: true },
    { text: `cos ${d}° ${val('cos')}`, color: th.series[0]!, bold: true },
    { text: v.say(`Bogenmaß: ${s.secret ? '?' : radText(v, s.deg)}`, `Radians: ${s.secret ? '?' : radText(v, s.deg)}`), muted: true, optional: true },
    { text: v.say('α und α + k · 360° haben denselben Punkt P.', 'α and α + k · 360° give the same point P.'), muted: true, optional: true },
  ];
  if (s.secret) rows[0] = { text: `${d}° = ?° + k · 360°`, bold: true, big: true };
  cards(v, card, [{ title: v.say('Umdrehungen', 'Turns'), accent: th.series[2]!, rows }]);

  return {
    x: px,
    y: py,
    drag: (x, y) => {
      const a = (Math.atan2(cy - y, x - cx) * 180) / Math.PI;
      // nächstliegender Winkel mit dieser Richtung, damit man weiterdrehen kann
      const diff = ((((a - s.deg) % 360) + 540) % 360) - 180;
      s.setDeg(Math.max(-MAX_TURN, Math.min(MAX_TURN, s.deg + diff)));
    },
  };
}
