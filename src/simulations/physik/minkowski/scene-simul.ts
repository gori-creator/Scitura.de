/** Ansicht „Gleichzeitigkeit“: zwei Blitze an den Enden eines Zugs, vom Bahnsteig und im Zug. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { altColor, badColor, chips, mainColor, say, text, title, warnColor, type Message, type View } from './common';
import { Diagram, type Placed } from './diagram';
import { frame } from './layout';
import { gamma, strikes, type Strike } from './model';

export interface SimulState {
  beta: number;
  /** Ruhelänge des Zugs in Einheiten von 300 m. */
  l0: number;
  /** Die Blitze sind gleichzeitig im Zug (true) oder am Bahnsteig (false). */
  inTrain: boolean;
  /** Gezeigter Zeitpunkt ct in S (Zahlenwert in µs). */
  now: number;
  signals: boolean;
  hidden: boolean;
}

/** Zeitbereich der Animation: vom ersten Blitz bis nach dem letzten Empfang. */
export function timeRange(s: Pick<SimulState, 'beta' | 'l0' | 'inTrain'>): { from: number; to: number } {
  const list = strikes(s.beta, s.l0, s.inTrain);
  const from = Math.min(0, ...list.map((e) => e.s.ct)) - 1.2;
  const to = Math.max(...list.map((e) => Math.max(e.atPlatform, e.atTrain))) + 0.6;
  return { from, to };
}

const two = (x: number): number => Math.round(x * 100) / 100 || 0;

export function simulRows(v: Pick<View, 'lang' | 'fmt'>, s: SimulState): string[][] {
  const [back, front] = strikes(s.beta, s.l0, s.inTrain);
  const t = (x: number) => (s.hidden ? '?' : `${v.fmt.num(two(x), 2)} µs`);
  return [
    [say(v, 'Blitz hinten', 'strike at the rear'), t(back.s.ct), t(back.z.ct)],
    [say(v, 'Blitz vorn', 'strike at the front'), t(front.s.ct), t(front.z.ct)],
    [say(v, 'Δt = vorn − hinten', 'Δt = front − rear'), t(two(front.s.ct) - two(back.s.ct)), t(two(front.z.ct) - two(back.z.ct))],
  ];
}

export function simulMessage(v: Pick<View, 'lang' | 'fmt'>, s: SimulState): Message {
  if (s.hidden) return { tone: 'info', text: say(v, 'Welcher Blitz schlägt für die andere Seite zuerst ein?', 'Which strike comes first for the other side?') };
  if (s.beta < 1e-9) return { tone: 'info', text: say(v, 'Der Zug steht: Beide Systeme sind gleich, die Blitze sind für alle gleichzeitig.', 'The train stands still: both frames agree, the strikes are simultaneous for everyone.') };
  return s.inTrain
    ? {
        tone: 'info',
        text: say(
          v,
          'Im Zug gleichzeitig. Am Bahnsteig schlägt hinten zuerst ein. „Gleichzeitig“ gilt nur für ein Bezugssystem.',
          'Simultaneous in the train. On the platform the rear strikes first. “Simultaneous” only holds for one frame.',
        ),
      }
    : {
        tone: 'info',
        text: say(
          v,
          'Am Bahnsteig gleichzeitig. Im Zug schlägt vorn zuerst ein: Die Person in der Zugmitte sieht das Licht von vorn früher.',
          'Simultaneous on the platform. In the train the front strikes first: the person in the middle sees the light from the front earlier.',
        ),
      };
}

const rearFront = (s: SimulState, ct: number): [number, number] => {
  const half = s.l0 / (2 * gamma(s.beta));
  return [-half + s.beta * ct, half + s.beta * ct];
};

export function drawSimul(v: View, r: Rect, s: SimulState): Placed[] {
  title(v, say(v, 'Ist das gleichzeitig?', 'Is it simultaneous?'), r.w, say(v, '1 Einheit = 300 m', '1 unit = 300 m'));
  let y = r.y + 30;
  y +=
    chips(
      v,
      r.x + 8,
      y,
      r.w - 16,
      [
        { id: 'gw-bahn', label: say(v, 'gleichzeitig am Bahnsteig', 'simultaneous on the platform'), active: !s.inTrain },
        { id: 'gw-zug', label: say(v, 'gleichzeitig im Zug', 'simultaneous in the train'), active: s.inTrain },
        { id: `gs-${s.signals ? 0 : 1}`, label: say(v, 'Lichtsignale', 'light signals'), active: s.signals },
      ],
      3,
      v.compact ? 44 : 34,
    ) + 8;
  const list = strikes(s.beta, s.l0, s.inTrain);
  const diag = frame(v, r, y, {
    head: ['', say(v, 'Bahnsteig S', 'platform S'), say(v, 'Zug S′', 'train S′')],
    rows: simulRows(v, s),
    table: { widths: [1.4, 1, 1] },
    msg: simulMessage(v, s),
    photos: [
      { key: 'blitz', caption: say(v, 'Blitzeinschlag', 'lightning strike') },
      { key: 'bahnhofsuhr', caption: say(v, 'Uhr am Bahnsteig', 'platform clock') },
      { key: 'zug', caption: say(v, 'Zug', 'train') },
    ],
  });
  const stripH = v.compact ? 70 : 96;
  const chart: Rect = { x: diag.x, y: diag.y, w: diag.w, h: diag.h - stripH };
  const range = timeRange(s);
  const ends = [range.from, range.to].flatMap((t) => rearFront(s, t));
  const d = new Diagram(
    v,
    chart,
    { x0: Math.min(-1, ...ends, ...list.map((e) => e.s.x)) - 0.4, x1: Math.max(1, ...ends, ...list.map((e) => e.s.x)) + 0.4, t0: range.from, t1: range.to },
    { x: 'x', t: 'ct' },
  );
  d.base();
  const platform = altColor(v);
  const train = badColor(v);
  // Weltlinien: hinteres und vorderes Zugende, Zugmitte, Person am Bahnsteig (die ct-Achse).
  for (const end of [0, 1] as const) d.line({ x: rearFront(s, d.range.t0)[end], ct: d.range.t0 }, { x: rearFront(s, d.range.t1)[end], ct: d.range.t1 }, { color: withAlpha(train, 0.75), width: 2 });
  d.line({ x: s.beta * d.range.t0, ct: d.range.t0 }, { x: s.beta * d.range.t1, ct: d.range.t1 }, { color: train, width: 2, dash: [8, 4] });
  if (s.signals && !s.hidden) {
    for (const e of list) {
      d.line(e.s, { x: 0, ct: e.atPlatform }, { color: warnColor(v), width: 1.3, dash: [3, 3] });
      d.line(e.s, { x: s.beta * e.atTrain, ct: e.atTrain }, { color: warnColor(v), width: 1.3, dash: [3, 3] });
      d.point({ x: 0, ct: e.atPlatform }, platform, 4);
      d.point({ x: s.beta * e.atTrain, ct: e.atTrain }, train, 4);
    }
  }
  d.line({ x: d.range.x0, ct: s.now }, { x: d.range.x1, ct: s.now }, { color: mainColor(v), width: 1.4, dash: [4, 4] });
  for (const e of list) d.point(e.s, warnColor(v), 6);
  d.label(list[0].s, say(v, 'hinten', 'rear'), warnColor(v), 12);
  d.label(list[1].s, say(v, 'vorn', 'front'), warnColor(v), 12);
  const hi = d.range.t1 - (d.range.t1 - d.range.t0) * 0.12;
  const mid = s.beta > 0 ? Math.min(hi, (d.range.x1 - 1) / s.beta) : hi;
  d.label({ x: s.beta * mid, ct: mid }, say(v, 'Mitte', 'middle'), train, 12);
  d.label({ x: 0, ct: hi }, say(v, 'Bahnsteig', 'platform'), platform, 12);
  const placed = d.done();
  drawTrain(v, d, { x: diag.x, y: chart.y + chart.h, w: diag.w, h: stripH }, s, list);
  return placed;
}

/** Szene im Raum zum gewählten Zeitpunkt: Zug, Person am Bahnsteig, Blitze und Lichtwellen. */
function drawTrain(v: View, d: Diagram, box: Rect, s: SimulState, list: readonly Strike[]): void {
  const g = v.g;
  const road = box.y + box.h - 14;
  const [rear, front] = rearFront(s, s.now);
  g.save();
  g.beginPath();
  g.rect(d.plot.x, box.y + 20, d.plot.w, box.h - 20);
  g.clip();
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(d.plot.x, road);
  g.lineTo(d.plot.x + d.plot.w, road);
  g.stroke();
  const left = d.X(rear);
  const width = d.X(front) - left;
  const h = v.compact ? 26 : 34;
  const img = v.image('zug');
  if (img && img.naturalWidth > 0) g.drawImage(img, left, road - h, width, h);
  else {
    roundRect(g, left, road - h, width, h, 8);
    g.fillStyle = withAlpha(badColor(v), 0.25);
    g.fill();
    g.strokeStyle = badColor(v);
    g.stroke();
  }
  for (const e of list) {
    const age = s.now - e.s.ct;
    if (age < 0) continue;
    // Lichtwellen als Kreisbögen um den Ort des Einschlags.
    g.strokeStyle = withAlpha(warnColor(v), Math.max(0.25, 1 - age / 6));
    g.lineWidth = 2;
    g.beginPath();
    g.arc(d.X(e.s.x), road - h / 2, Math.max(2, age * d.range.scale), 0, Math.PI * 2);
    g.stroke();
    if (age < 0.5) {
      g.fillStyle = warnColor(v);
      g.beginPath();
      g.moveTo(d.X(e.s.x) + 4, box.y + 22);
      g.lineTo(d.X(e.s.x) - 6, road - h / 2 - 4);
      g.lineTo(d.X(e.s.x) + 1, road - h / 2 - 4);
      g.lineTo(d.X(e.s.x) - 3, road - 2);
      g.lineTo(d.X(e.s.x) + 9, road - h / 2 - 12);
      g.lineTo(d.X(e.s.x) + 2, road - h / 2 - 12);
      g.closePath();
      g.fill();
    }
  }
  g.restore();
  // Person am Bahnsteig bei x = 0 und die Person in der Zugmitte.
  const px = d.X(0);
  const photo = v.image('person');
  if (photo && photo.naturalWidth > 0) {
    const ph = stripPerson(v);
    const pw = (ph * photo.naturalWidth) / photo.naturalHeight;
    g.drawImage(photo, px - pw / 2, road - ph + 12, pw, ph);
  }
  g.fillStyle = altColor(v);
  g.beginPath();
  g.arc(px, road + 4, 4, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = badColor(v);
  g.beginPath();
  g.arc(d.X(s.beta * s.now), road - h - 6, 5, 0, Math.PI * 2);
  g.fill();
  text(v, say(v, `Raum zur Zeit ct = ${v.fmt.num(s.now, 1)}`, `Space at time ct = ${v.fmt.num(s.now, 1)}`), box.x + 10, box.y + 14, { size: 12, color: v.th.muted });
}

const stripPerson = (v: View): number => (v.compact ? 30 : 40);
