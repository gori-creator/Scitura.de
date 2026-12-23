/** Ansicht „Abstand“: Messreihe mit dem Zählrohr, Nullrate, Streuung und 1/r². */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, banner, card, chips, columns, line, mainColor, say, table, text, title, warnColor, type Message, type View } from './common';
import { BACKGROUND, expectedRate, measure, R_REF, series, type Measurement } from './model';
import { photoGrid } from './tiles';

export interface DistanceState {
  /** Nettorate in 10 cm Abstand (1/s). */
  c0: number;
  /** Ausgewählter Abstand in cm. */
  d: number;
  /** Messzeit in s. */
  seconds: number;
  seed: number;
  /** Nullrate abziehen (Netto statt Brutto). */
  net: boolean;
  /** Vermutung „halb so viel bei doppeltem Abstand“ mit zeigen. */
  guess: boolean;
  hidden: boolean;
}

export const current = (s: DistanceState): Measurement => measure(s.c0, s.d, s.seconds, s.seed);
/** Wert, der angezeigt und gezeichnet wird. */
export const shownRate = (s: Pick<DistanceState, 'net'>, m: Measurement): number => (s.net ? m.net : m.rate);
/** Falsche Vermutung: Rate ∝ 1/r (an der 10-cm-Messung ausgerichtet). */
export const guessRate = (s: Pick<DistanceState, 'c0' | 'net'>, r: number): number => (s.c0 * R_REF) / r + (s.net ? 0 : BACKGROUND);

export function distanceMessage(v: Pick<View, 'lang' | 'fmt'>, s: DistanceState): Message {
  if (s.hidden) return { tone: 'info', text: say(v, 'Sage voraus, wie die Zählrate mit dem Abstand fällt.', 'Predict how the count rate falls with distance.') };
  if (s.guess)
    return {
      tone: 'no',
      text: say(
        v,
        'Die Vermutung „doppelter Abstand, halbe Strahlung“ (gestrichelt) passt nicht: Die Messpunkte liegen auf 1/r². Doppelter Abstand heißt ein Viertel.',
        'The guess “twice the distance, half the radiation” (dashed) does not fit: the points lie on 1/r². Twice the distance means a quarter.',
      ),
    };
  const m = current(s);
  return {
    tone: 'info',
    text: say(
      v,
      `Bei ${v.fmt.num(s.d, 0)} cm: ${m.counts} ${m.counts === 1 ? 'Impuls' : 'Impulse'} in ${v.fmt.num(s.seconds, 0)} s. Zufall: etwa ± ${v.fmt.num(Math.sqrt(m.counts), 1)} Impulse.`,
      `At ${v.fmt.num(s.d, 0)} cm: ${m.counts} ${m.counts === 1 ? 'count' : 'counts'} in ${v.fmt.num(s.seconds, 0)} s. Chance: about ± ${v.fmt.num(Math.sqrt(m.counts), 1)} counts.`,
    ),
  };
}

function chart(v: View, rr: Rect, s: DistanceState, data: Measurement[]): void {
  const g = v.g;
  const px = rr.x + 40;
  const pw = rr.w - 52;
  const py = rr.y + 24;
  const ph = rr.h - 62;
  const rMax = 62;
  const top = Math.max(expectedRate(s.c0, 10), ...data.map((m) => shownRate(s, m))) * 1.12;
  const X = (r: number) => px + (pw * r) / rMax;
  const Y = (n: number) => py + ph - (ph * Math.max(0, n)) / top;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.18);
  g.lineWidth = 1;
  const yStep = niceStep(top / 4);
  for (let t = 0; t <= top; t += yStep) {
    g.beginPath();
    g.moveTo(px, Y(t));
    g.lineTo(px + pw, Y(t));
    g.stroke();
  }
  g.strokeStyle = withAlpha(v.th.text, 0.7);
  g.beginPath();
  g.moveTo(px, py);
  g.lineTo(px, py + ph);
  g.lineTo(px + pw, py + ph);
  g.stroke();
  g.restore();
  for (let t = 0; t <= top; t += yStep) text(v, v.fmt.num(t, 0), px - 6, Y(t) + 4, { align: 'right', color: v.th.muted });
  for (let r = 0; r <= 60; r += 10) text(v, String(r), X(r), py + ph + 16, { align: 'center', color: v.th.muted });
  text(v, say(v, 'Abstand r in cm', 'distance r in cm'), px + pw / 2, py + ph + 34, { align: 'center', color: v.th.muted });
  line(v, s.net ? say(v, 'Nettorate in 1/s', 'net rate in 1/s') : say(v, 'Bruttorate in 1/s', 'gross rate in 1/s'), rr.x + 6, rr.y + 15, rr.w - 12, { color: v.th.muted });
  const curve = (f: (r: number) => number, color: string, dash: number[]) => {
    g.save();
    g.strokeStyle = color;
    g.lineWidth = 2.4;
    g.setLineDash(dash);
    g.beginPath();
    let started = false;
    for (let r = 8; r <= rMax; r += 0.5) {
      const val = f(r);
      if (val > top) continue;
      if (started) g.lineTo(X(r), Y(val));
      else g.moveTo(X(r), Y(val));
      started = true;
    }
    g.stroke();
    g.restore();
  };
  if (!s.hidden) curve((r) => expectedRate(s.c0, r, s.net ? 0 : BACKGROUND), mainColor(v), []);
  if (s.guess && !s.hidden) curve((r) => guessRate(s, r), badColor(v), [7, 5]);
  if (!s.net && !s.hidden) {
    g.save();
    g.strokeStyle = warnColor(v);
    g.setLineDash([2, 4]);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(px, Y(BACKGROUND));
    g.lineTo(px + pw, Y(BACKGROUND));
    g.stroke();
    g.restore();
  }
  for (const m of s.hidden ? [] : data) {
    const val = shownRate(s, m);
    g.save();
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(X(m.r), Y(val + m.error));
    g.lineTo(X(m.r), Y(val - m.error));
    g.stroke();
    g.fillStyle = m.r === s.d ? warnColor(v) : v.th.text;
    g.beginPath();
    g.arc(X(m.r), Y(val), m.r === s.d ? 6 : 4, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
}

function niceStep(x: number): number {
  const mag = 10 ** Math.floor(Math.log10(Math.max(1e-9, x)));
  const f = x / mag;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * mag;
}

export function drawDistance(v: View, r: Rect, s: DistanceState): void {
  title(v, say(v, 'Abstand und Zählrohr', 'Distance and counter'), r.w);
  const w = r.w - 16;
  let y = r.y + 30;
  y += chips(
    v,
    r.x + 8,
    y,
    w,
    [
      { id: 'net-' + (s.net ? '0' : '1'), label: say(v, 'Nullrate abziehen', 'Subtract background'), active: s.net },
      { id: 'vm-' + (s.guess ? '0' : '1'), label: say(v, 'Vermutung 1/r zeigen', 'Show guess 1/r'), active: s.guess },
    ],
    2,
  ) + 8;
  const col = columns(v, r, y, 0.56);
  const data = series(s.c0, s.seconds, s.seed);
  if (!data.some((m) => m.r === s.d)) data.push(current(s));
  data.sort((a, b) => a.r - b.r);
  const bottom = r.y + r.h - 6;
  const chartH = col.wide ? Math.min(360, bottom - y - 150) : 230;
  card(v, { x: col.left.x, y, w: col.left.w, h: chartH });
  chart(v, { x: col.left.x, y, w: col.left.w, h: chartH }, s, data);
  const tab = col.wide ? col.right : { ...col.left, y: y + chartH + 8 };
  const rows = data.map((m) => [
    `${v.fmt.num(m.r, 0)} cm`,
    s.hidden ? '?' : String(m.counts),
    s.hidden ? '?' : v.fmt.num(shownRate(s, m), 1),
    s.hidden ? '?' : v.fmt.num(m.net * (m.r / R_REF) ** 2, 0),
  ]);
  const mark = data.findIndex((m) => m.r === s.d);
  const rowH = col.wide ? 24 : 19;
  const th = table(
    v,
    tab.x,
    tab.y,
    tab.w,
    ['r', say(v, 'Impulse', 'counts'), s.net ? say(v, 'netto/s', 'net/s') : say(v, 'brutto/s', 'gross/s'), say(v, 'netto·(r/10)²', 'net·(r/10)²')],
    rows,
    { widths: [1, 1, 1, 1.25], mark, rowH },
  );
  let ym = tab.y + th + 8;
  const msg = distanceMessage(v, s);
  ym += banner(v, tab.x, ym, tab.w, msg) + 8;
  const list = [
    { key: 'zaehlrohr' as const, caption: say(v, 'Zählrohr mit Anzeige', 'counter with display') },
    { key: 'lineal' as const, caption: say(v, 'Abstand messen', 'measure the distance') },
    { key: 'stoppuhr' as const, caption: say(v, 'Messzeit nehmen', 'take the time') },
  ];
  if (col.wide) {
    photoGrid(v, col.left.x, y + chartH + 10, col.left.w, bottom, list, 190);
    if (bottom - ym > 90)
      photoGrid(v, tab.x, ym, tab.w, bottom, [
        { key: 'zaehlgeraet', caption: say(v, 'zählt jeden Treffer', 'counts every hit') },
        { key: 'behaelter', caption: say(v, 'Quelle im Behälter', 'source in a container') },
        { key: 'dosimeter', caption: say(v, 'Dosimeter', 'dosimeter') },
      ], 150);
  } else photoGrid(v, tab.x, ym, tab.w, bottom, list, 120);
}
