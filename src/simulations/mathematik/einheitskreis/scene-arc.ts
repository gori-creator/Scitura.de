/** „Bogenmaß“: Den Radius wie einen Faden auf den Kreis legen und abgewickelt ablesen. */
import { formatPiFraction, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { angleMark, arc, cards, disk, dot, head, line, split, tag, type Grip, type View } from './ui';

export interface ArcState {
  /** Bogenlänge bei r = 1 (Bogenmaß, 0 … 2π). */
  x: number;
  secret: boolean;
  setRad: (x: number) => void;
}

const TAU = Math.PI * 2;

/** Farben der Radius-Stücke. */
const pieceColor = (v: View, i: number) => v.th.series[[1, 2, 3, 4, 1, 2, 3][i]! % v.th.series.length]!;

export function drawArc(v: View, W: number, H: number, s: ArcState): Grip {
  const { scene, side, wide } = split(W, H, 0.62, 0.66);
  const th = v.th;
  const g = v.g;
  const lineH = wide ? 100 : 86;
  const top: Rect = { x: scene.x, y: scene.y, w: scene.w, h: scene.h - lineH };
  const R = Math.max(1, Math.min(top.w / 2 - 52, top.h / 2 - 34));
  const cx = top.x + top.w / 2;
  const cy = top.y + top.h / 2;
  const x = Math.max(0, Math.min(TAU, s.x));
  disk(v, cx, cy, R, { labels: false });
  const at = (a: number, r = R): [number, number] => [cx + r * Math.cos(a), cy - r * Math.sin(a)];

  // Sektor und Winkel
  if (x > 0.01) angleMark(v, cx, cy, Math.min(36, R * 0.3), x, th.series[0]!, 'α', top);
  // Radius, der als Faden gebraucht wird
  line(v, cx, cy, cx + R, cy, th.series[0]!, 6);
  tag(v, 'r = 1', cx + R * 0.66, cy + 16, top, { color: th.series[0]! });
  // Bogenstücke, je eines so lang wie der Radius
  const n = Math.ceil(x - 1e-9);
  for (let i = 0; i < n; i++) {
    const to = Math.min(i + 1, x);
    arc(v, cx, cy, R, i, to, pieceColor(v, i), 8);
    if (to - i > 0.6) tag(v, `${i + 1} r`, ...at((i + to) / 2, R + 22), top, { color: pieceColor(v, i) });
    else if (to - i > 0.08) tag(v, `${v.fmt.num(to - i, 2)} r`, ...at((i + to) / 2, R + 30), top, { color: pieceColor(v, i), size: 12 });
  }
  for (let i = 1; i <= Math.floor(x + 1e-9); i++) {
    const [ax, ay] = at(i, R - 8);
    const [bx, by] = at(i, R + 8);
    line(v, ax, ay, bx, by, th.text, 2);
  }
  // Marke für π (halber Kreis)
  dot(v, cx - R, cy, 4.5, th.series[4]!);
  tag(v, 'π', cx - R + 14, cy + 15, top, { color: th.series[4]! });
  line(v, cx, cy, ...at(x), th.text, 2);
  const [px, py] = at(x);
  dot(v, px, py, 7, th.text);

  // Abgewickelt: Zahlengerade 0 … 2π
  const nl: Rect = { x: scene.x + 22, y: scene.y + scene.h - lineH + 6, w: scene.w - 44, h: lineH - 10 };
  const X = (a: number) => nl.x + (a / TAU) * nl.w;
  const y = nl.y + nl.h * 0.46;
  tag(v, v.say('Der Bogen, gerade gezogen', 'The arc, straightened out'), nl.x, nl.y + 6, scene, { align: 'left', size: 12, color: th.muted });
  line(v, nl.x - 6, y, nl.x + nl.w + 12, y, th.axis, 1.6);
  head(v, nl.x + nl.w + 16, y, 0, th.axis, 8);
  for (let i = 0; i < n; i++) {
    const to = Math.min(i + 1, x);
    g.fillStyle = pieceColor(v, i);
    roundRect(g, X(i) + 1, y - 11, Math.max(1, X(to) - X(i) - 2), 9, 3);
    g.fill();
  }
  for (let i = 0; i <= 6; i++) {
    line(v, X(i), y - 3, X(i), y + 5, th.axis, 1.6);
    tag(v, `${i}`, X(i), y + 15, scene, { size: 12, color: th.muted });
  }
  const marks: [number, string][] = [
    [Math.PI / 2, 'π/2'],
    [Math.PI, 'π'],
    [(3 * Math.PI) / 2, '3π/2'],
    [TAU, '2π'],
  ];
  for (const [a, t] of marks) {
    line(v, X(a), y - 2, X(a), y + 26, withAlpha(th.series[4]!, 0.8), 1.5, [3, 3]);
    tag(v, t, X(a), y + 34, scene, { size: 12.5, color: th.series[4]! });
  }
  dot(v, X(x), y - 6.5, 6, th.text);

  const pi = formatPiFraction(x);
  const xt = pi ?? v.fmt.num(x, 2);
  const deg = (x * 180) / Math.PI;
  const degText = s.secret ? '= ?' : `${v.fmt.rel(deg, 1)} ${v.fmt.num(deg, 1)}°`;
  const part = pi && pi !== '0' ? pi : v.fmt.num(x, 2);
  const head1 = `x = ${xt}${pi && pi !== '0' ? ` ≈ ${v.fmt.num(x, 2)}` : ''}`;
  const bow = { text: v.say(`Bogen b = ${xt} · r`, `arc b = ${xt} · r`), bold: true };
  const toDeg = { text: 'α = x · 180° : π' };
  const result = { text: s.secret ? 'α = ?' : `α = ${part} · 180° : π ${degText}`, bold: true, big: true };
  const back = { text: 'x = α · π : 180°' };
  if (!wide) {
    // am Handy alles in einer Karte
    cards(v, side, [{ title: head1, accent: th.series[1]!, rows: [bow, toDeg, result, { ...back, optional: true }] }]);
  } else
    cards(v, side, [
      { title: head1, accent: th.series[1]!, rows: [bow, { text: v.say('1 rad: Der Bogen ist so lang wie der Radius.', '1 rad: the arc is as long as the radius.'), muted: true, optional: true }] },
      { title: v.say('Bogenmaß → Gradmaß', 'Radians → degrees'), accent: th.series[0]!, rows: [toDeg, result] },
      { title: v.say('Gradmaß → Bogenmaß', 'Degrees → radians'), accent: th.series[2]!, rows: [back, { text: v.say('Voller Kreis: 360° = 2π ≈ 6,28', 'Full circle: 360° = 2π ≈ 6.28'), muted: true }] },
    ]);
  return {
    x: px,
    y: py,
    drag: (mx, my) => {
      let a = Math.atan2(cy - my, mx - cx);
      if (a < 0) a += TAU;
      // am Ende nicht von 2π auf 0 springen
      if (x > 5 && a < 1) a = TAU;
      if (x < 1 && a > 5) a = 0;
      s.setRad(a);
    },
  };
}
