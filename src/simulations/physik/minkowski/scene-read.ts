/** Ansicht „Diagramm lesen“: Ereignis, Weltlinie, Geschwindigkeit, Lichtkegel und Spur im Raum. */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, chips, coord, mainColor, say, speed, text, title, warnColor, badColor, type Message, type View } from './common';
import { Diagram, type Placed } from './diagram';
import { frame } from './layout';
import { positionAt, properTime, velocityAt, type Motion } from './model';
import { drawTile, type ImageKey } from './tiles';

export interface ReadState {
  obj: Motion;
  /** Geschwindigkeit (β) der bewegten Weltlinien. */
  beta: number;
  x0: number;
  /** Gezeigter Zeitpunkt ct. */
  now: number;
  cone: boolean;
  hidden: boolean;
}

export const T_MAX = 6;

const PICTURE: Record<Motion, ImageKey> = { ruhe: 'vorne', gleich: 'auto', licht: 'taschenlampe', umkehr: 'fahrrad', anfahr: 'rakete' };

export const motionName = (v: Pick<View, 'lang'>, k: Motion): string =>
  ({
    ruhe: say(v, 'ruht', 'at rest'),
    gleich: say(v, 'gleichförmig', 'uniform'),
    licht: say(v, 'Licht', 'light'),
    umkehr: say(v, 'hin und zurück', 'there and back'),
    anfahr: say(v, 'beschleunigt', 'accelerating'),
  })[k];

/** Werte der Tabellenzeilen: ct, x, β und Eigenzeit. */
export function readRows(s: ReadState): { ct: number; x: number; beta: number; tau: number }[] {
  const times = [0, 2, 4, 6];
  if (!times.includes(s.now)) times.push(s.now);
  return times
    .sort((a, b) => a - b)
    .map((ct) => ({ ct, x: positionAt(s.obj, s.x0, s.beta, ct), beta: velocityAt(s.obj, s.beta, ct), tau: properTime(s.obj, s.beta, ct) }));
}

export function readMessage(v: Pick<View, 'lang' | 'fmt'>, s: ReadState): Message {
  const b = speed(v, Math.abs(s.beta));
  if (s.hidden) return { tone: 'info', text: say(v, 'Lies die Weltlinie: Wie schnell bewegt sich das Objekt?', 'Read the world line: how fast does the object move?') };
  switch (s.obj) {
    case 'ruhe':
      return { tone: 'info', text: say(v, 'Ein ruhendes Objekt hat eine senkrechte Weltlinie: Die Zeit vergeht, der Ort bleibt.', 'An object at rest has a vertical world line: time passes, the position stays.') };
    case 'gleich':
      return Math.abs(s.beta) < 1e-9
        ? { tone: 'info', text: say(v, 'Bei β = 0 ruht das Auto: Die Weltlinie ist senkrecht.', 'At β = 0 the car is at rest: the world line is vertical.') }
        : {
            tone: 'no',
            text: say(
              v,
              `Steil heißt nicht schnell: Die Neigung ist x pro ct = β. Je flacher die Linie, desto schneller, hier ${b}.`,
              `Steep does not mean fast: the slope is x per ct = β. The flatter the line, the faster, here ${b}.`,
            ),
          };
    case 'licht':
      return { tone: 'ok', text: say(v, 'Licht läuft immer unter 45°: In der Zeit ct legt es die Strecke ct zurück. Schneller, also flacher, geht es nicht.', 'Light always runs at 45°: in time ct it covers the distance ct. Nothing can be faster, that is, flatter.') };
    case 'umkehr':
      return { tone: 'info', text: say(v, 'Der Knick bei ct = 3 ist die Umkehr (idealisiert, ohne Bremsweg). Die Weltlinie bleibt überall steiler als die Lichtlinie.', 'The kink at ct = 3 is the turnaround (idealised, without braking distance). The world line stays steeper than the light line everywhere.') };
    case 'anfahr':
      return { tone: 'info', text: say(v, 'Die Linie wird flacher, nähert sich 45° und erreicht es nie: Die Geschwindigkeit bleibt unter c.', 'The line gets flatter, approaches 45° and never reaches it: the speed stays below c.') };
  }
}

export function drawRead(v: View, r: Rect, s: ReadState): Placed[] {
  title(v, say(v, 'Ein Minkowski-Diagramm lesen', 'Reading a Minkowski diagram'), r.w, say(v, 'x und ct in Ls', 'x and ct in ls'));
  const w = r.w - 16;
  let y = r.y + 30;
  const kinds: Motion[] = ['ruhe', 'gleich', 'licht', 'umkehr', 'anfahr'];
  y +=
    chips(
      v,
      r.x + 8,
      y,
      w,
      [...kinds.map((k) => ({ id: `ob-${k}`, label: motionName(v, k), active: s.obj === k })), { id: `lk-${s.cone ? 0 : 1}`, label: say(v, 'Lichtkegel', 'light cone'), active: s.cone }],
      v.compact ? 3 : 6,
    ) + 8;
  const rows = readRows(s);
  const mark = rows.findIndex((row) => row.ct === s.now);
  const diag = frame(v, r, y, {
    head: ['ct', 'x', 'β', say(v, 'c·τ', 'c·τ')],
    rows: rows.map((row) => [
      `${v.fmt.num(row.ct, 1)} Ls`,
      s.hidden ? '?' : `${coord(v, row.x)} Ls`,
      s.hidden ? '?' : v.fmt.num(row.beta, 2),
      s.hidden ? '?' : `${coord(v, row.tau)} Ls`,
    ]),
    table: { mark, widths: [1, 1.2, 0.8, 1.2] },
    msg: readMessage(v, s),
    photos: [
      { key: 'stoppuhr', caption: say(v, 'Zeit messen', 'measure time') },
      { key: 'lineal', caption: say(v, 'Ort messen', 'measure position') },
      { key: 'fahrrad', caption: say(v, 'bewegtes Objekt', 'moving object') },
    ],
  });
  const stripH = v.compact ? 58 : 76;
  const chart: Rect = { x: diag.x, y: diag.y, w: diag.w, h: diag.h - stripH };
  const xs: number[] = [];
  for (let t = 0; t <= T_MAX; t += 0.5) xs.push(positionAt(s.obj, s.x0, s.beta, t));
  const d = new Diagram(v, chart, { x0: Math.min(-4, ...xs.map((x) => x - 0.5)), x1: Math.max(4, ...xs.map((x) => x + 0.5)), t0: 0, t1: T_MAX + 0.3 }, { x: 'x in Ls', t: 'ct in Ls' });
  const pos = positionAt(s.obj, s.x0, s.beta, s.now);
  if (s.cone) d.cone({ x: pos, ct: s.now }, mainColor(v), warnColor(v));
  d.base();
  d.line({ x: 0, ct: 0 }, { x: d.range.x1, ct: d.range.x1 }, { color: altColor(v), width: 1.4, dash: [6, 4] });
  const line: { x: number; ct: number }[] = [];
  const top = d.range.t1;
  for (let i = 0; i <= 120; i++) {
    const t = (top * i) / 120;
    line.push({ x: positionAt(s.obj, s.x0, s.beta, t), ct: t });
  }
  if (s.obj === 'umkehr') {
    line.push({ x: positionAt(s.obj, s.x0, s.beta, 3), ct: 3 });
    line.sort((a, b) => a.ct - b.ct);
  }
  d.poly(line, { color: mainColor(v), width: 3 });
  d.line({ x: d.range.x0, ct: s.now }, { x: d.range.x1, ct: s.now }, { color: badColor(v), width: 1.4, dash: [4, 4] });
  d.point({ x: pos, ct: s.now }, badColor(v), 6);
  d.label({ x: pos, ct: s.now }, 'E', badColor(v), 14);
  const tipT = Math.min(T_MAX - 0.4, top - 0.4);
  d.label({ x: positionAt(s.obj, s.x0, s.beta, tipT), ct: tipT }, say(v, 'Weltlinie', 'world line'), mainColor(v));
  const lx = Math.min(d.range.x1 - 0.8, top - 0.8);
  d.label({ x: lx, ct: lx }, say(v, 'Licht', 'light'), altColor(v), 12);
  const placed = d.done();

  // Spur im Raum: dieselbe x-Achse, nur eine Richtung.
  const g = v.g;
  const sy = chart.y + chart.h;
  text(v, say(v, `Die Bewegung im Raum, jetzt ct = ${v.fmt.num(s.now, 1)} Ls`, `The motion in space, now ct = ${v.fmt.num(s.now, 1)} ls`), diag.x + 10, sy + 14, { size: 12, color: v.th.muted });
  const road = sy + stripH - 10;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(d.plot.x, road);
  g.lineTo(d.plot.x + d.plot.w, road);
  g.stroke();
  g.restore();
  const tw = v.compact ? 54 : 74;
  const th = stripH - 32;
  const cx = Math.max(diag.x + tw / 2, Math.min(diag.x + diag.w - tw / 2, d.X(pos)));
  drawTile(v, { x: cx - tw / 2, y: road - th, w: tw, h: th }, PICTURE[s.obj]);
  return placed;
}
