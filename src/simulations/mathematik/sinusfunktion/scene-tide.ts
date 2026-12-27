/** „Ebbe und Flut“: Hafen im Querschnitt und Wasserstand über der Zeit. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { clockText, evaluate, TIDE_PERIOD, tideWindows, type SineParams } from './model';
import { shifted } from './notation';
import { badge, chart, dot, infoCard, label, line, ticks, type Row, type View } from './ui';

export interface TideState {
  sp: SineParams;
  /** Uhrzeit eines Hochwassers. */
  high: number;
  /** Nötige Wassertiefe. */
  need: number;
  /** Uhrzeit (0 … 24). */
  t: number;
  secret: boolean;
}

/** Größte darstellbare Tiefe (mittlere Tiefe + Schwankung), damit sich der Maßstab nicht laufend ändert. */
const top = (s: TideState) => Math.ceil(Math.max(s.sp.d + s.sp.a, s.need) + 0.01);

function drawHarbor(v: View, R: Rect, s: TideState): void {
  const g = v.g;
  const th = v.th;
  const depth = evaluate(s.sp, s.t);
  const enough = depth >= s.need - 1e-9;
  g.save();
  roundRect(g, R.x, R.y, R.w, R.h, 14);
  g.clip();
  const sky = g.createLinearGradient(0, R.y, 0, R.y + R.h);
  sky.addColorStop(0, th.dark ? '#132340' : '#c2e2fb');
  sky.addColorStop(1, th.dark ? '#24344f' : '#f1f8ff');
  g.fillStyle = sky;
  g.fillRect(R.x, R.y, R.w, R.h);
  const bed = R.y + R.h - 28;
  const range = top(s) + 3.6;
  const k = (bed - R.y - 22) / range;
  const Y = (m: number) => bed - m * k;
  const surface = Y(depth);
  const quay = Math.min(86, R.w * 0.2);
  // Meeresboden
  const sand = g.createLinearGradient(0, bed - 6, 0, R.y + R.h);
  sand.addColorStop(0, th.dark ? '#6d5c3c' : '#dbc28a');
  sand.addColorStop(1, th.dark ? '#463a27' : '#b7995f');
  g.fillStyle = sand;
  g.beginPath();
  g.moveTo(R.x, R.y + R.h);
  g.lineTo(R.x, bed);
  for (let x = 0; x <= R.w; x += 14) g.lineTo(R.x + x, bed + Math.sin(x / 31) * 2.2);
  g.lineTo(R.x + R.w, R.y + R.h);
  g.closePath();
  g.fill();

  // Schiff: Der Rumpf taucht so tief ein wie nötig; bei zu wenig Wasser sitzt er auf
  const water = Y(Math.max(depth, s.need));
  const bx = R.x + quay + (R.w - quay) * 0.54;
  const bw = Math.min(320, (R.w - quay) * 0.82);
  const draft = s.need * k;
  const free = Math.max(14, Math.min(40, 1.2 * k));
  g.save();
  g.translate(bx, water + (enough ? Math.sin(s.t * 9) * 1.2 : 0));
  // Aufbauten: Kajüte mit Fenstern, Schornstein und Mast
  const house = Math.max(14, Math.min(44, bw * 0.19, k * 1.15));
  g.strokeStyle = th.dark ? '#d8dfea' : '#5b6275';
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(bw * 0.16, -free);
  g.lineTo(bw * 0.16, -free - house * 1.7);
  g.stroke();
  g.fillStyle = th.series[3]!;
  g.beginPath();
  g.moveTo(bw * 0.16, -free - house * 1.7);
  g.lineTo(bw * 0.3, -free - house * 1.45);
  g.lineTo(bw * 0.16, -free - house * 1.2);
  g.closePath();
  g.fill();
  g.fillStyle = th.series[1]!;
  roundRect(g, -bw * 0.29, -free - house * 1.55, bw * 0.09, house * 0.7, 3);
  g.fill();
  g.fillStyle = th.dark ? '#d9e1ee' : '#ffffff';
  g.strokeStyle = withAlpha(th.text, 0.35);
  g.lineWidth = 1;
  roundRect(g, -bw * 0.34, -free - house, bw * 0.36, house + 2, 5);
  g.fill();
  g.stroke();
  for (let i = 0; i < 3; i++) {
    g.fillStyle = th.series[0]!;
    roundRect(g, -bw * 0.31 + i * bw * 0.11, -free - house * 0.75, bw * 0.075, house * 0.36, 3);
    g.fill();
  }
  // Rumpf: oben dunkel, unter der Ladelinie rot
  const hullPath = () => {
    g.beginPath();
    g.moveTo(-bw * 0.46, -free);
    g.lineTo(bw * 0.52, -free);
    g.quadraticCurveTo(bw * 0.47, draft * 0.55, bw * 0.33, draft);
    g.lineTo(-bw * 0.36, draft);
    g.quadraticCurveTo(-bw * 0.46, draft * 0.75, -bw * 0.46, -free);
    g.closePath();
  };
  hullPath();
  g.save();
  g.clip();
  g.fillStyle = th.dark ? '#5b6b86' : '#34425c';
  g.fillRect(-bw, -free, bw * 2, free);
  g.fillStyle = th.series[1]!;
  g.fillRect(-bw, 0, bw * 2, draft + 2);
  g.fillStyle = '#ffffff';
  g.fillRect(-bw, -2, bw * 2, 3.5);
  // Plattennähte
  g.strokeStyle = 'rgba(0,0,0,0.16)';
  g.lineWidth = 1;
  g.beginPath();
  for (let y = 16; y < draft; y += 16) {
    g.moveTo(-bw, y);
    g.lineTo(bw, y);
  }
  g.stroke();
  g.restore();
  hullPath();
  g.strokeStyle = withAlpha(th.text, 0.45);
  g.lineWidth = 1.2;
  g.stroke();
  for (let i = 0; i < 4; i++) dot(v, -bw * 0.24 + i * bw * 0.17, -free / 2, Math.min(4, free * 0.16), th.series[0]!, true);
  g.restore();

  // Wasser liegt halb durchsichtig darüber
  const sea = g.createLinearGradient(0, surface, 0, bed);
  sea.addColorStop(0, th.dark ? 'rgba(62,140,200,0.5)' : 'rgba(58,150,220,0.42)');
  sea.addColorStop(1, th.dark ? 'rgba(20,70,120,0.72)' : 'rgba(24,92,160,0.6)');
  g.fillStyle = sea;
  g.beginPath();
  g.moveTo(R.x + quay, bed + 3);
  for (let x = quay; x <= R.w + 8; x += 8) g.lineTo(R.x + x, surface + Math.sin(x / 17 + s.t * 7) * 2.2);
  g.lineTo(R.x + R.w, bed + 3);
  g.closePath();
  g.fill();
  g.strokeStyle = th.dark ? '#8fd0ff' : '#ffffff';
  g.lineWidth = 2;
  g.beginPath();
  for (let x = quay; x <= R.w + 8; x += 8) {
    const y = surface + Math.sin(x / 17 + s.t * 7) * 2.2;
    if (x === quay) g.moveTo(R.x + x, y);
    else g.lineTo(R.x + x, y);
  }
  g.stroke();

  // Kaimauer aus Steinen mit Pegellatte
  const quayTop = Y(top(s) + 0.7);
  g.fillStyle = th.dark ? '#4d5564' : '#a8adb8';
  g.fillRect(R.x, quayTop, quay, R.y + R.h - quayTop);
  g.strokeStyle = th.dark ? '#2c323e' : '#7d838f';
  g.lineWidth = 1;
  for (let y = quayTop, row = 0; y < R.y + R.h; y += 15, row++) {
    g.beginPath();
    g.moveTo(R.x, y);
    g.lineTo(R.x + quay, y);
    for (let x = row % 2 ? 14 : 30; x < quay; x += 32) {
      g.moveTo(R.x + x, y);
      g.lineTo(R.x + x, y + 15);
    }
    g.stroke();
  }
  g.fillStyle = th.dark ? '#6b7385' : '#c6cad3';
  g.fillRect(R.x, quayTop - 6, quay + 5, 7);
  const sx = R.x + quay - 30;
  g.fillStyle = '#fbfbf5';
  g.fillRect(sx, Y(top(s)) - 4, 24, bed - Y(top(s)) + 4);
  for (let m = 0; m <= top(s) * 2; m++) {
    const whole = m % 2 === 0;
    line(v, sx + 24 - (whole ? 11 : 6), Y(m / 2), sx + 24, Y(m / 2), '#1f2530', whole ? 1.6 : 1);
    if (whole && m > 0 && m < top(s) * 2 + 1) label(v, `${m / 2}`, sx + 3, Y(m / 2), 12, { size: 11, color: '#1f2530', weight: 700 });
  }

  // Nötige Tiefe und aktueller Stand
  line(v, R.x + quay, Y(s.need), R.x + R.w, Y(s.need), th.series[1]!, 2, [7, 5]);
  badge(v, v.say(`nötig: ${v.fmt.num(s.need, 1)} m`, `needed: ${v.fmt.num(s.need, 1)} m`), R.x + R.w - 6, Y(s.need) + 13, th.series[1]!, { hi: R.x + R.w - 4, size: 11.5 });
  if (!s.secret) badge(v, `${v.fmt.fixed(depth, 1)} m`, R.x + quay + 8, surface - 13, th.series[0]!, { lo: R.x + quay + 4, size: 12.5 });
  g.restore();
  label(v, v.say(`${clockText(s.t)} Uhr`, clockText(s.t)), R.x + 10, R.y + 15, R.w * 0.4, { size: 14, weight: 800 });
  if (!s.secret) badge(v, enough ? v.say('✓ tief genug', '✓ deep enough') : v.say('✗ zu flach', '✗ too shallow'), R.x + R.w, R.y + 16, enough ? th.series[2]! : th.series[1]!, { hi: R.x + R.w - 8, size: 13 });
}

export function tideTerm(v: Pick<View, 'fmt'>, sp: SineParams): string {
  const inner = shifted('t', sp.c, v.fmt, v.fmt.num(Math.abs(sp.c), 1));
  return `h(t) = ${v.fmt.num(sp.a, 1)} · sin(2π/12,4 · ${Math.abs(sp.c) < 1e-9 ? 't' : `(${inner})`}) + ${v.fmt.num(sp.d, 1)}`.replace('12,4', v.fmt.num(TIDE_PERIOD, 1));
}

function drawLevel(v: View, R: Rect, s: TideState): void {
  const ymax = top(s) + 1;
  const c = chart(v, R, {
    x: [0, 24],
    y: [0, ymax],
    xTicks: ticks(0, 24, v.compact || R.w < 380 ? 6 : 3, (t) => v.fmt.num(t, 0)),
    yTicks: ticks(0, ymax, ymax > 8 ? 2 : 1, (y) => v.fmt.num(y, 0)),
    xName: v.say('Uhrzeit', 'time of day'),
    yName: v.say('Wassertiefe in m', 'water depth in m'),
  });
  const f = (t: number) => evaluate(s.sp, t);
  const g = v.g;
  if (!s.secret) {
    for (const [a, b] of tideWindows(s.sp.d, s.sp.a, s.high, s.need)) {
      g.fillStyle = withAlpha(v.th.series[2]!, 0.18);
      g.fillRect(c.X(a), c.r.y, c.X(b) - c.X(a), c.r.h);
      line(v, c.X(a), c.Y(0), c.X(b), c.Y(0), v.th.series[2]!, 5);
    }
  }
  line(v, c.r.x, c.Y(s.need), c.r.x + c.r.w, c.Y(s.need), v.th.series[1]!, 2, [7, 5]);
  c.curve(f, v.th.series[0]!, 3.2);
  line(v, c.X(s.t), c.r.y, c.X(s.t), c.r.y + c.r.h, v.th.series[3]!, 1.6, [4, 4]);
  dot(v, c.X(s.t), c.Y(f(s.t)), 6, v.th.series[3]!);
}

function rows(v: View, s: TideState): Row[] {
  const note = v.say('Vereinfachtes Modell: Echte Gezeiten schwanken in Höhe und Zeit.', 'Simplified model: real tides vary in height and timing.');
  const question = v.say(`Wann ist das Wasser mindestens ${v.fmt.num(s.need, 1)} m tief?`, `When is the water at least ${v.fmt.num(s.need, 1)} m deep?`);
  if (s.secret)
    return [
      { text: question, bold: true },
      { text: v.say(`Hochwasser um ${clockText(s.high)} Uhr, Periode ${v.fmt.num(TIDE_PERIOD, 1)} h, Tiefe zwischen ${v.fmt.num(s.sp.d - s.sp.a, 1)} m und ${v.fmt.num(s.sp.d + s.sp.a, 1)} m.`, `High water at ${clockText(s.high)}, period ${v.fmt.num(TIDE_PERIOD, 1)} h, depth between ${v.fmt.num(s.sp.d - s.sp.a, 1)} m and ${v.fmt.num(s.sp.d + s.sp.a, 1)} m.`) },
      { text: note, muted: true },
    ];
  const win = tideWindows(s.sp.d, s.sp.a, s.high, s.need);
  const whole = win.length === 1 && win[0]![0] === 0 && win[0]![1] === 24;
  const answer = !win.length
    ? v.say('Nie: Auch bei Hochwasser reicht die Tiefe nicht.', 'Never: even at high water it is not deep enough.')
    : whole
      ? v.say('Immer: Auch bei Niedrigwasser reicht die Tiefe.', 'Always: even at low water it is deep enough.')
      : win.map(([a, b]) => `${clockText(a)}–${clockText(b)}`).join(v.say(' und ', ' and ')) + v.say(' Uhr', '');
  return [
    { text: question },
    { text: answer, color: win.length ? v.th.series[2]! : v.th.series[1]!, big: true },
    { text: tideTerm(v, s.sp), bold: true },
    { text: note, muted: true },
  ];
}

export function drawTideView(v: View, W: number, H: number, s: TideState): void {
  const gap = 8;
  let harbor: Rect;
  let graph: Rect;
  let info: Rect;
  if (!v.compact) {
    const sw = Math.round(W * 0.47);
    harbor = { x: gap, y: gap, w: sw - gap, h: H - 2 * gap };
    const ih = Math.round(Math.min(175, H * 0.37));
    graph = { x: sw + gap, y: gap, w: W - sw - 2 * gap, h: H - ih - 3 * gap };
    info = { x: sw + gap, y: H - ih - gap, w: W - sw - 2 * gap, h: ih };
  } else {
    const sh = Math.round(H * 0.39);
    const ih = Math.round(Math.min(180, H * 0.27));
    harbor = { x: 4, y: 4, w: W - 8, h: sh };
    graph = { x: 4, y: sh + 10, w: W - 8, h: H - sh - ih - 20 };
    info = { x: 4, y: H - ih - 4, w: W - 8, h: ih };
  }
  drawHarbor(v, harbor, s);
  drawLevel(v, graph, s);
  infoCard(v, info, v.say('Zeitfenster', 'Time window'), rows(v, s), v.th.series[2]!);
}
