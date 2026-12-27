/** Skizzen der Übungsaufgaben: passen genau zu den Angaben, Gesuchtes als „?“. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { evaluate, TIDE_PERIOD, tideWindows, wheelParams, type SineParams } from './model';
import { piUnits } from './notation';
import { sketchTide, type Sketch } from './tasks';
import { badge, chart, dot, label, line, measure, ticks, type View } from './ui';

function sineChart(v: View, r: Rect, sp: SineParams, x: [number, number], small: boolean, yRange?: [number, number]) {
  const hi = sp.d + Math.abs(sp.a);
  const lo = sp.d - Math.abs(sp.a);
  const y = yRange ?? ([Math.min(lo, 0) - 0.6, Math.max(hi, 0) + 0.6] as [number, number]);
  const span = x[1] - x[0];
  // Teilstriche in π/12-Vielfachen
  const step = span > 4 ? 12 : span > 1.5 ? 6 : 3;
  const xTicks: [number, string][] = [];
  for (let k = Math.ceil((x[0] * 12) / step); k * step <= x[1] * 12; k++) xTicks.push([(k * step * Math.PI) / 12, !small || (k * step) % 12 === 0 ? piUnits(k * step) : '']);
  const yTicks: [number, string][] = [];
  for (let i = Math.ceil(y[0]); i <= y[1]; i++) yTicks.push([i, !small || i % 2 === 0 ? v.fmt.num(i) : '']);
  return chart(v, r, { x: [x[0] * Math.PI, x[1] * Math.PI], y, xTicks, yTicks });
}

export function drawSketch(v: View, r: Rect, s: Sketch): void {
  if (r.w < 60 || r.h < 40) return;
  const th = v.th;
  const g = v.g;
  if (s.kind === 'graph') {
    const c = sineChart(v, r, s.sp, s.x, false);
    c.curve((x) => evaluate(s.sp, x), th.series[0]!, 3);
    for (const [x, y] of s.points ?? []) dot(v, c.X(x), c.Y(y), 5.5, th.series[3]!);
    badge(v, s.note[v.lang], c.r.x + c.r.w, c.r.y + 4, th.series[1]!, { hi: c.r.x + c.r.w, size: 12.5 });
    return;
  }
  if (s.kind === 'graphs') {
    const gap = 6;
    const w = (r.w - gap) / 2;
    const h = (r.h - gap) / 2;
    const all = s.list.flatMap((p) => [p.d + Math.abs(p.a), p.d - Math.abs(p.a)]);
    const y: [number, number] = [Math.min(0, ...all) - 0.4, Math.max(0, ...all) + 0.4];
    s.list.forEach((sp, i) => {
      const box: Rect = { x: r.x + (i % 2) * (w + gap), y: r.y + Math.floor(i / 2) * (h + gap), w, h };
      g.save();
      roundRect(g, box.x, box.y, box.w, box.h, 8);
      g.fillStyle = th.bg;
      g.fill();
      g.strokeStyle = withAlpha(th.text, 0.18);
      g.stroke();
      g.restore();
      const small = h < 130;
      const c = sineChart(v, { x: box.x + (small ? 14 : 2), y: box.y + (small ? -5 : 8), w: box.w + (small ? -10 : -4), h: box.h + (small ? 8 : -10) }, sp, s.x, small, y);
      c.curve((x) => evaluate(sp, x), th.series[0]!, 2.4);
      badge(v, `${i + 1}`, box.x + 13, box.y + 13, th.series[4]!, { size: 12.5 });
    });
    return;
  }
  if (s.kind === 'wheel') {
    const sp = wheelParams(s.r, s.hub, s.turn, 'b');
    const small = r.h < 200;
    const k = Math.max(0, Math.min((r.h - (small ? 30 : 62)) / (s.hub + s.r), (r.w - 62) / (2 * s.r)));
    const rad = s.r * k;
    // Himmel füllt die Fläche, das Rad steht unten
    const sky = g.createLinearGradient(0, r.y, 0, r.y + r.h);
    sky.addColorStop(0, th.dark ? '#14264a' : '#cfe8fd');
    sky.addColorStop(1, th.dark ? '#22314d' : '#f3f9ff');
    g.save();
    roundRect(g, r.x, r.y, r.w, r.h, 10);
    g.clip();
    g.fillStyle = sky;
    g.fillRect(r.x, r.y, r.w, r.h);
    const ground = small ? r.y + r.h - 8 : r.y + (r.h + (s.hub + s.r) * k) / 2 + 4;
    g.fillStyle = th.dark ? '#24453a' : '#a5d398';
    g.fillRect(r.x, ground, r.w, r.y + r.h - ground);
    g.restore();
    const cx = r.x + r.w / 2 + 12;
    const cy = ground - s.hub * k;
    line(v, cx - rad * 0.5, ground, cx, cy, th.muted, 4);
    line(v, cx + rad * 0.5, ground, cx, cy, th.muted, 4);
    g.strokeStyle = th.series[0]!;
    g.lineWidth = 3.5;
    g.beginPath();
    g.arc(cx, cy, rad, 0, Math.PI * 2);
    g.stroke();
    const t = s.t ?? 0;
    const angle = sp.b * (t - sp.c);
    for (let i = 11; i >= 0; i--) {
      const a = angle + (i * Math.PI) / 6;
      line(v, cx, cy, cx + rad * Math.cos(a), cy - rad * Math.sin(a), withAlpha(th.muted, 0.5), 1);
      dot(v, cx + rad * Math.cos(a), cy - rad * Math.sin(a), i ? Math.max(3, rad * 0.06) : Math.max(5, rad * 0.11), i ? th.series[3]! : th.series[1]!);
    }
    dot(v, cx, cy, 5, th.muted);
    const xl = Math.max(r.x + 8, cx - rad - 16);
    line(v, xl, cy, cx, cy, th.muted, 1, [4, 4]);
    line(v, xl, cy, xl, ground, th.series[4]!, 2);
    badge(v, `${s.hub} m`, xl, (cy + ground) / 2, th.series[4]!, { lo: r.x, size: 12 });
    line(v, cx, cy, cx + rad * Math.cos(Math.PI / 4), cy - rad * Math.sin(Math.PI / 4), th.series[2]!, 2.5);
    badge(v, `r = ${s.r} m`, cx + rad * 0.45, cy - rad * 0.3, th.series[2]!, { hi: r.x + r.w, size: 12 });
    label(v, `${v.say('1 Umdrehung', '1 turn')}: ${s.turn} s`, r.x + 8, r.y + 14, r.w * 0.55, { size: 12.5, weight: 700 });
    badge(v, s.note[v.lang], r.x + r.w, r.y + 14, th.series[1]!, { hi: r.x + r.w - 4, size: 12.5 });
    if (!small) label(v, v.say('Start: unten', 'start: bottom'), cx, ground + 13, r.w, { size: 12, color: th.muted, align: 'center' });
    return;
  }
  if (s.kind === 'tide') {
    const sp = sketchTide(s.mean, s.amp);
    const top = s.mean + s.amp + 1;
    const c = chart(v, r, { x: [0, TIDE_PERIOD], y: [0, top], xTicks: ticks(0, 12, 2, (t) => `${t}`), yTicks: ticks(0, top, 1, (y) => `${y}`), xName: v.say('t in h', 't in h'), yName: v.say('Tiefe in m', 'depth in m') });
    for (const [a, b] of tideWindows(s.mean, s.amp, TIDE_PERIOD / 2, s.need, 0, TIDE_PERIOD)) {
      g.fillStyle = withAlpha(th.series[2]!, 0.18);
      g.fillRect(c.X(a), c.r.y, c.X(b) - c.X(a), c.r.h);
      badge(v, '? h', c.X((a + b) / 2), c.Y(Math.max(0.6, s.mean - s.amp - 1)), th.series[2]!, { size: 13 });
    }
    line(v, c.r.x, c.Y(s.need), c.r.x + c.r.w, c.Y(s.need), th.series[1]!, 2, [7, 5]);
    c.curve((t) => evaluate(sp, t), th.series[0]!, 3);
    return;
  }
  if (s.kind === 'day') {
    const sp: SineParams = { base: 'sin', a: s.a, b: (2 * Math.PI) / 365, c: 81, d: 12 };
    const c = chart(v, r, { x: [0, 365], y: [4, 20], xTicks: ticks(0, 365, 100, (t) => `${t}`), yTicks: ticks(4, 20, 4, (y) => `${y}`), xName: v.say('Tag t', 'day t'), yName: v.say('Stunden', 'hours') });
    line(v, c.r.x, c.Y(12), c.r.x + c.r.w, c.Y(12), th.muted, 1.2, [4, 4]);
    c.curve((t) => evaluate(sp, t), th.series[0]!, 3);
    const tx = 81 + 365 / 4 + (s.ask === 'min' ? 365 / 2 : 0);
    const y = evaluate(sp, tx);
    dot(v, c.X(tx), c.Y(y), 6, th.series[3]!);
    badge(v, s.ask === 'when' ? 't = ?' : 'L = ?', c.X(tx), c.Y(y) + (s.ask === 'min' ? 17 : -17), th.series[1]!, { lo: c.r.x, hi: c.r.x + c.r.w });
    return;
  }
  // Gleichung: Kurve und waagerechte Gerade
  const sp: SineParams = { base: 'sin', a: 1, b: s.b, c: 0, d: 0 };
  const c = sineChart(v, r, sp, [0, 2], false, [-1.8, 1.8]);
  c.curve((x) => evaluate(sp, x), th.series[0]!, 3);
  line(v, c.r.x, c.Y(s.k), c.r.x + c.r.w, c.Y(s.k), th.series[3]!, 2.4);
  const text = `y = ${v.fmt.num(s.k)}`;
  badge(v, text, c.r.x + c.r.w - measure(v, text, 12) / 2, c.Y(s.k) + (s.k < 0 ? 14 : -14), th.series[3]!, { size: 12 });
  badge(v, s.note[v.lang], c.r.x + c.r.w / 2, c.r.y + c.r.h - 10, th.series[1]!, { size: 12.5 });
}
