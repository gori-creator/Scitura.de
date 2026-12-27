/** „Riesenrad“: drehendes Rad, daneben die mitlaufende Kurve Höhe über Zeit und der Term. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { ENTRY_SHIFT, evaluate, type Entry, type SineParams } from './model';
import { shifted, twoPiOver } from './notation';
import { badge, chart, dot, infoCard, label, line, span, ticks, type Row, type View } from './ui';

export interface WheelState {
  sp: SineParams;
  turn: number;
  entry: Entry;
  /** Zeit seit dem Einsteigen in Sekunden. */
  t: number;
  secret: boolean;
}

const ENTRY_TEXT: Record<Entry, [string, string]> = {
  b: ['Einstieg unten', 'boarding at the bottom'],
  r: ['Start rechts, aufwärts', 'start on the right, going up'],
  t: ['Start ganz oben', 'start at the top'],
  l: ['Start links, abwärts', 'start on the left, going down'],
};

const colors = (v: View) => ({ a: v.th.series[2]!, d: v.th.series[3]!, p: v.th.series[4]!, h: v.th.series[1]! });

/** Riesenrad mit zwölf Gondeln; die markierte Gondel steht in der Höhe h(t). */
function drawScene(v: View, R: Rect, s: WheelState): void {
  const g = v.g;
  const th = v.th;
  const col = colors(v);
  const r = s.sp.a;
  const hub = s.sp.d;
  g.save();
  roundRect(g, R.x, R.y, R.w, R.h, 14);
  g.clip();
  const sky = g.createLinearGradient(0, R.y, 0, R.y + R.h);
  sky.addColorStop(0, th.dark ? '#111d36' : '#bfe0fb');
  sky.addColorStop(1, th.dark ? '#22314d' : '#eef7ff');
  g.fillStyle = sky;
  g.fillRect(R.x, R.y, R.w, R.h);
  const ground = R.y + R.h - 26;
  // Wolken (in Dunkel: Sterne) füllen den Himmel
  if (th.dark) {
    g.fillStyle = 'rgba(255,255,255,0.6)';
    for (let i = 0; i < 40; i++) g.fillRect(R.x + ((i * 97) % Math.max(1, R.w)), R.y + 30 + ((i * 61) % Math.max(1, R.h * 0.55)), 1.6, 1.6);
  } else {
    g.fillStyle = 'rgba(255,255,255,0.8)';
    for (const [fx, fy, q] of [
      [0.2, 0.13, 1],
      [0.74, 0.2, 0.8],
      [0.5, 0.09, 0.55],
    ] as const) {
      const x = R.x + R.w * fx;
      const y = R.y + R.h * fy;
      g.beginPath();
      for (const [dx, dy, rr] of [
        [-18, 3, 10],
        [-5, -3, 15],
        [11, 0, 12],
        [23, 4, 8],
      ] as const) {
        g.moveTo(x + (dx + rr) * q, y + dy * q);
        g.arc(x + dx * q, y + dy * q, rr * q, 0, Math.PI * 2);
      }
      g.fill();
    }
  }
  // Stadt-Silhouette und Wiese
  g.fillStyle = th.dark ? 'rgba(10,18,34,0.7)' : 'rgba(96,120,160,0.22)';
  for (let i = 0, x = R.x; x < R.x + R.w; i++) {
    const w = 18 + ((i * 29) % 23);
    const h = 14 + ((i * 47) % 34);
    g.fillRect(x, ground - h, w - 3, h);
    x += w;
  }
  const lawn = g.createLinearGradient(0, ground, 0, R.y + R.h);
  lawn.addColorStop(0, th.dark ? '#2c5743' : '#94cc86');
  lawn.addColorStop(1, th.dark ? '#1d3b2f' : '#6fae66');
  g.fillStyle = lawn;
  g.fillRect(R.x, ground, R.w, R.y + R.h - ground);

  const gonMax = 15;
  const k = Math.max(0.01, Math.min((ground - R.y - 46) / (hub + r), (R.w - 92) / (2 * r)));
  const cx = R.x + R.w / 2 + 6;
  const cy = ground - hub * k;
  const rad = Math.max(0, r * k);
  const gon = Math.max(3.5, Math.min(gonMax, rad * 0.12));
  const angle = s.sp.b * (s.t - s.sp.c);
  const at = (a: number): [number, number] => [cx + rad * Math.cos(a), cy - rad * Math.sin(a)];
  const steel = th.dark ? '#c3cfe0' : '#56627a';
  const white = th.dark ? '#dfe8f5' : '#ffffff';
  // Stützen
  g.lineCap = 'round';
  const foot = Math.max(16, rad * 0.55);
  for (const [w, c] of [
    [Math.max(5, rad * 0.085), steel],
    [Math.max(2, rad * 0.035), white],
  ] as const) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(cx - foot, ground + 4);
    g.lineTo(cx, cy);
    g.lineTo(cx + foot, ground + 4);
    g.stroke();
  }
  line(v, cx - foot * 0.55, cy + (ground - cy) * 0.55, cx + foot * 0.55, cy + (ground - cy) * 0.55, steel, Math.max(2, rad * 0.03));
  // Speichen, Felge und Lichter
  g.strokeStyle = withAlpha(th.dark ? '#dfe8f5' : '#56627a', 0.55);
  g.lineWidth = 1.3;
  g.beginPath();
  for (let i = 0; i < 24; i++) {
    g.moveTo(cx, cy);
    g.lineTo(...at(angle + (i * Math.PI) / 12));
  }
  g.stroke();
  for (const [f, w, c] of [
    [1, Math.max(4, rad * 0.05), steel],
    [1, Math.max(1.5, rad * 0.018), white],
    [0.82, Math.max(2, rad * 0.025), steel],
  ] as const) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.arc(cx, cy, rad * f, 0, Math.PI * 2);
    g.stroke();
  }
  for (let i = 0; i < 24; i++) {
    const [px, py] = [cx + rad * 0.91 * Math.cos(angle + (i * Math.PI) / 12), cy - rad * 0.91 * Math.sin(angle + (i * Math.PI) / 12)];
    g.fillStyle = i % 2 ? th.series[3]! : th.series[4]!;
    g.beginPath();
    g.arc(px, py, Math.max(1, rad * 0.016), 0, Math.PI * 2);
    g.fill();
  }
  // Gondeln hängen immer senkrecht; die eigene ist rot und größer
  const palette = [th.series[0]!, th.series[3]!, th.series[2]!, th.series[4]!];
  for (let i = 11; i >= 0; i--) {
    const own = i === 0;
    const [px, py] = at(angle + (i * Math.PI) / 6);
    const q = own ? gon * 1.35 : gon;
    const fill = own ? col.h : palette[i % 4]!;
    const grad = g.createLinearGradient(px - q, py, px + q, py);
    grad.addColorStop(0, mixColor(fill, 'rgb(0,0,0)', 0.18));
    grad.addColorStop(0.45, mixColor(fill, 'rgb(255,255,255)', 0.3));
    grad.addColorStop(1, mixColor(fill, 'rgb(0,0,0)', 0.28));
    g.fillStyle = grad;
    roundRect(g, px - q, py - q * 0.35, 2 * q, q * 1.55, q * 0.6);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.82)';
    roundRect(g, px - q * 0.72, py - q * 0.1, q * 1.44, q * 0.55, q * 0.18);
    g.fill();
    g.fillStyle = mixColor(fill, 'rgb(0,0,0)', 0.2);
    g.beginPath();
    g.moveTo(px - q * 1.08, py - q * 0.28);
    g.quadraticCurveTo(px, py - q * 1.3, px + q * 1.08, py - q * 0.28);
    g.closePath();
    g.fill();
    if (own) {
      g.strokeStyle = th.dark ? '#ffffff' : th.text;
      g.lineWidth = 1.6;
      roundRect(g, px - q, py - q * 0.35, 2 * q, q * 1.55, q * 0.6);
      g.stroke();
    }
    dot(v, px, py - q * 0.8, Math.max(1.5, q * 0.14), steel);
  }
  dot(v, cx, cy, Math.max(4, rad * 0.09), steel);
  // Maße: Nabenhöhe links, Radius nach links oben, Höhe der eigenen Gondel rechts
  const xd = Math.max(R.x + 14, cx - rad - gon - 16);
  line(v, xd, cy, cx, cy, col.d, 1.4, [5, 4]);
  span(v, xd, ground, xd, cy, col.d);
  const meters = (x: number) => `${v.fmt.num(x, 1)} m`;
  badge(v, `${s.secret ? '' : 'd = '}${meters(hub)}`, xd, (cy + ground) / 2, col.d, { lo: R.x + 4, hi: R.x + R.w });
  const ra = (Math.PI * 3) / 4;
  const [ex, ey] = at(ra);
  line(v, cx, cy, ex, ey, col.a, 3);
  badge(v, `${s.secret ? 'r = ' : 'a = '}${meters(r)}`, (cx + ex) / 2, (cy + ey) / 2 - 4, col.a, { lo: R.x + 4, hi: R.x + R.w - 4 });
  const [gx, gy] = at(angle);
  const xh = Math.min(R.x + R.w - 14, cx + rad + gon * 1.4 + 12);
  line(v, gx, gy, xh, gy, col.h, 1.3, [3, 3]);
  if (ground - gy > 2) span(v, xh, ground, xh, gy, col.h);
  badge(v, s.secret ? 'h = ?' : `h ≈ ${v.fmt.fixed(evaluate(s.sp, s.t), 1)} m`, xh, Math.max(R.y + 34, Math.min(ground - 14, gy - 14)), col.h, { lo: R.x + 4, hi: R.x + R.w - 4 });
  g.restore();
  label(v, `t = ${v.fmt.num(s.t, 0)} s`, R.x + 10, R.y + 15, R.w * 0.5, { size: 13.5, weight: 700 });
  label(v, v.say(...ENTRY_TEXT[s.entry]), R.x + R.w - 10, R.y + 15, R.w * 0.62, { size: 12, color: th.muted, align: 'right' });
}

function drawHeightChart(v: View, R: Rect, s: WheelState): void {
  const col = colors(v);
  const { turn, sp } = s;
  const top = sp.d + sp.a;
  const step = top > 80 ? 40 : top > 40 ? 20 : 10;
  const ymax = Math.ceil((top * 1.18) / step) * step;
  const c = chart(v, R, {
    x: [0, 2 * turn],
    y: [0, ymax],
    xTicks: ticks(0, 2 * turn, turn / 2, (t) => v.fmt.num(t, 0)),
    yTicks: ticks(0, ymax, step, (y) => v.fmt.num(y, 0)),
    xName: v.say('Zeit t in s', 'time t in s'),
    yName: v.say('Höhe h in m', 'height h in m'),
  });
  const f = (t: number) => evaluate(sp, t);
  // Nach zwei Umdrehungen beginnt das Bild von vorn
  const now = s.t >= 2 * turn - 1e-9 ? s.t % (2 * turn) : s.t;
  if (!s.secret) {
    line(v, c.r.x, c.Y(sp.d), c.r.x + c.r.w, c.Y(sp.d), col.d, 1.4, [5, 4]);
    badge(v, `d = ${v.fmt.num(sp.d, 1)}`, c.r.x + c.r.w - 2, c.Y(sp.d), col.d, { hi: c.r.x + c.r.w, size: 11.5 });
  }
  c.curve(f, withAlpha(v.th.series[0]!, 0.22), 2);
  c.curve(f, v.th.series[0]!, 3.2, 0, now);
  if (!s.secret) {
    // Hochpunkt: Amplitude; darunter eine Periode
    let peak = ((sp.c + turn / 4) % turn + turn) % turn;
    if (peak < turn * 0.06) peak += turn;
    span(v, c.X(peak), c.Y(sp.d), c.X(peak), c.Y(sp.d + sp.a), col.a);
    badge(v, `a = ${v.fmt.num(sp.a, 1)}`, c.X(peak), c.Y(sp.d + sp.a) - 11, col.a, { lo: c.r.x, hi: c.r.x + c.r.w, size: 11.5 });
    const second = peak + turn;
    if (second <= 2 * turn) {
      const y = c.Y(sp.d + sp.a) - 1;
      span(v, c.X(peak), y, c.X(second), y, col.p);
      badge(v, `p = ${v.fmt.num(turn, 0)} s`, c.X(peak + turn / 2), y, col.p, { lo: c.r.x, hi: c.r.x + c.r.w, size: 11.5 });
    }
  }
  line(v, c.X(now), c.Y(0), c.X(now), c.Y(f(now)), col.h, 1.5, [3, 3]);
  dot(v, c.X(now), c.Y(f(now)), 6, col.h);
}

/** Term mit eingesetzten Zahlen, z. B. „h(t) = 20 · sin(π/60 · (t − 30)) + 22“. */
export function wheelTerm(v: Pick<View, 'fmt'>, sp: SineParams, turn: number): string {
  return `h(t) = ${v.fmt.num(sp.a, 1)} · sin(${twoPiOver(turn)} · ${Math.abs(sp.c) < 1e-9 ? 't' : `(${shifted('t', sp.c, v.fmt)})`}) + ${v.fmt.num(sp.d, 1)}`;
}

function termRows(v: View, s: WheelState): Row[] {
  const col = colors(v);
  if (s.secret)
    return [
      { text: v.say('h(t) = a · sin(b · (t − c)) + d', 'h(t) = a · sin(b · (t − c)) + d'), big: true },
      { text: v.say(`Radius ${v.fmt.num(s.sp.a, 1)} m, Nabenhöhe ${v.fmt.num(s.sp.d, 1)} m, eine Umdrehung in ${s.turn} s.`, `Radius ${v.fmt.num(s.sp.a, 1)} m, hub height ${v.fmt.num(s.sp.d, 1)} m, one turn takes ${s.turn} s.`) },
      { text: v.say('Bestimme a, b, c und d.', 'Find a, b, c and d.'), muted: true },
    ];
  const cText = ENTRY_SHIFT[s.entry] === 0 ? 'c = 0' : `c = ${v.fmt.num(s.sp.c, 1)} s`;
  return [
    { text: wheelTerm(v, s.sp, s.turn), big: true },
    { text: v.say(`a = ${v.fmt.num(s.sp.a, 1)}: Radius`, `a = ${v.fmt.num(s.sp.a, 1)}: radius`), color: col.a, bold: true },
    { text: v.say(`d = ${v.fmt.num(s.sp.d, 1)}: Nabenhöhe`, `d = ${v.fmt.num(s.sp.d, 1)}: hub height`), color: col.d, bold: true },
    { text: v.say(`p = ${s.turn} s: Umlaufdauer, b = 2π : p = ${twoPiOver(s.turn)}`, `p = ${s.turn} s: time for one turn, b = 2π ÷ p = ${twoPiOver(s.turn)}`), color: col.p, bold: true },
    { text: v.say(`${cText}: ${ENTRY_TEXT[s.entry][0]}`, `${cText}: ${ENTRY_TEXT[s.entry][1]}`) },
  ];
}

export function drawWheelView(v: View, W: number, H: number, s: WheelState): void {
  const gap = 8;
  let scene: Rect;
  let graph: Rect;
  let term: Rect;
  if (!v.compact) {
    const sw = Math.round(W * 0.48);
    scene = { x: gap, y: gap, w: sw - gap, h: H - 2 * gap };
    const th = Math.round(Math.min(190, H * 0.38));
    graph = { x: sw + gap, y: gap, w: W - sw - 2 * gap, h: H - th - 3 * gap };
    term = { x: sw + gap, y: H - th - gap, w: W - sw - 2 * gap, h: th };
  } else {
    const sh = Math.round(H * 0.42);
    const th = Math.round(Math.min(190, H * 0.27));
    scene = { x: 4, y: 4, w: W - 8, h: sh };
    graph = { x: 4, y: sh + 10, w: W - 8, h: H - sh - th - 20 };
    term = { x: 4, y: H - th - 4, w: W - 8, h: th };
  }
  drawScene(v, scene, s);
  drawHeightChart(v, graph, s);
  infoCard(v, term, v.say('Term zum Riesenrad', 'Term for the Ferris wheel'), termRows(v, s), v.th.series[0]!);
}
