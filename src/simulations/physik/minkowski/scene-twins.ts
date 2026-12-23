/** Ansicht „Zwillinge“: Eigenzeit der Weltlinien, Gleichzeitigkeitslinien und Jahressignale. */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, badColor, chips, mainColor, okColor, say, text, title, warnColor, type Message, type View } from './common';
import { Diagram, type Placed } from './diagram';
import { frame } from './layout';
import { earthSignals, gamma, shipAge, shipSignals, shipX, signalCount, twins, type Vec } from './model';
import { lightLines } from './scene-frame';
import { drawTile } from './tiles';

export type TwinLines = 'none' | 'gleich' | 'erde' | 'schiff';

export interface TwinState {
  beta: number;
  /** Entfernung des Umkehrpunkts in Lichtjahren. */
  d: number;
  /** Gezeigte Erdzeit in Jahren (auf die Gesamtdauer begrenzt). */
  now: number;
  lines: TwinLines;
  hidden: boolean;
}

export const clampNow = (s: Pick<TwinState, 'beta' | 'd' | 'now'>): number => Math.min(twins(s.beta, s.d).earth, Math.max(0, s.now));

const one = (x: number): number => Math.round(x * 10) / 10 || 0;

/** Angezeigte Zeiten: Die Differenz wird aus den gerundeten Werten gebildet. */
export function twinTimes(beta: number, d: number): { earth: number; ship: number; diff: number } {
  const t = twins(beta, d);
  const earth = one(t.earth);
  const ship = one(t.ship);
  return { earth, ship, diff: one(earth - ship) };
}

export function twinRows(v: Pick<View, 'lang' | 'fmt'>, s: TwinState): string[][] {
  const now = clampNow(s);
  const hide = (x: string) => (s.hidden ? '?' : x);
  const yr = (x: number) => `${v.fmt.num(one(x), 1)} ${say(v, 'a', 'yr')}`;
  const t = twinTimes(s.beta, s.d);
  return [
    [say(v, 'bis jetzt', 'so far'), yr(now), hide(yr(shipAge(s.beta, s.d, now)))],
    [say(v, 'Hinflug', 'outbound'), yr(t.earth / 2), hide(yr(t.ship / 2))],
    [say(v, 'ganze Reise', 'whole trip'), yr(t.earth), hide(yr(t.ship))],
    [say(v, 'jünger um', 'younger by'), '–', hide(yr(t.diff))],
  ];
}

export function twinMessage(v: Pick<View, 'lang' | 'fmt'>, s: TwinState): Message {
  if (s.hidden) return { tone: 'info', text: say(v, 'Wer ist beim Wiedersehen jünger, und um wie viel?', 'Who is younger at the reunion, and by how much?') };
  const t = twins(s.beta, s.d);
  if (s.lines === 'gleich')
    return {
      tone: 'info',
      text: say(
        v,
        `Bei der Umkehr wechselt das System der Reisenden: Ihr „Jetzt auf der Erde“ springt von ${v.fmt.num(one(t.nowBefore), 1)} a auf ${v.fmt.num(one(t.nowAfter), 1)} a.`,
        `At the turnaround the traveller’s frame changes: her “now on Earth” jumps from ${v.fmt.num(one(t.nowBefore), 1)} yr to ${v.fmt.num(one(t.nowAfter), 1)} yr.`,
      ),
    };
  if (s.lines === 'erde') {
    const c = signalCount(s.beta, s.d);
    return {
      tone: 'info',
      text: say(
        v,
        `Die Erde funkt jedes Jahr. Die Reisende empfängt ${c.outbound} Signale auf dem Hinflug und ${c.inbound} auf dem Rückflug, zusammen alle ${c.outbound + c.inbound}.`,
        `Earth sends one signal each year. The traveller receives ${c.outbound} on the way out and ${c.inbound} on the way back, all ${c.outbound + c.inbound} in total.`,
      ),
    };
  }
  if (s.lines === 'schiff')
    return {
      tone: 'info',
      text: say(
        v,
        `Die Reisende funkt jedes Bordjahr: ${shipSignals(s.beta, s.d).length} Signale. Die Erde zählt also genau ihre Jahre mit und kommt auf weniger als die eigenen.`,
        `The traveller sends one signal per ship year: ${shipSignals(s.beta, s.d).length} signals. So Earth counts exactly her years, and finds fewer than its own.`,
      ),
    };
  return {
    tone: 'no',
    text: say(
      v,
      'Nicht die Länge auf dem Papier zählt: Die geknickte Linie ist länger gezeichnet, ihre Eigenzeit ist kürzer. Uhren messen √((Δct)² − (Δx)²) je Abschnitt.',
      'The length on paper does not count: the bent line is drawn longer, yet its proper time is shorter. Clocks measure √((Δct)² − (Δx)²) for each leg.',
    ),
  };
}

export function drawTwins(v: View, r: Rect, s: TwinState): Placed[] {
  title(v, say(v, 'Zwillinge: zwei Wege durch die Raumzeit', 'Twins: two paths through spacetime'), r.w, `β = ${v.fmt.num(s.beta, 2)}`);
  let y = r.y + 30;
  const opt: [TwinLines, string][] = [
    ['none', say(v, 'nur Wege', 'paths only')],
    ['gleich', say(v, 'Gleichzeitigkeit', 'simultaneity')],
    ['erde', say(v, 'Signale der Erde', 'signals from Earth')],
    ['schiff', say(v, 'Signale an die Erde', 'signals to Earth')],
  ];
  y += chips(v, r.x + 8, y, r.w - 16, opt.map(([id, label]) => ({ id: `zl-${id}`, label, active: s.lines === id })), v.compact ? 2 : 4) + 8;
  const t = twins(s.beta, s.d);
  const now = clampNow(s);
  const diag = frame(v, r, y, {
    head: ['', say(v, 'Erde', 'Earth'), say(v, 'Reisende', 'traveller')],
    rows: twinRows(v, s),
    table: { widths: [1.2, 1, 1] },
    msg: twinMessage(v, s),
    photos: [
      { key: 'torte', caption: say(v, 'Geburtstag', 'birthday') },
      { key: 'helm', caption: say(v, 'Raumfahrerin', 'astronaut') },
      { key: 'sonde', caption: say(v, 'Raumsonde', 'space probe') },
    ],
  });
  const stripH = v.compact ? 64 : 84;
  const chart: Rect = { x: diag.x, y: diag.y, w: diag.w, h: diag.h - stripH };
  const d = new Diagram(v, chart, { x0: -0.8, x1: s.d + 0.8, t0: 0, t1: t.earth * 1.04 }, { x: 'x in Lj', t: 'ct in Lj' });
  d.base();
  const E = mainColor(v);
  const R = badColor(v);
  lightLines(d, withAlpha(altColor(v), 0.6));
  d.line({ x: 0, ct: 0 }, { x: 0, ct: t.earth }, { color: E, width: 4 });
  const end: Vec = { x: 0, ct: t.earth };
  d.poly([{ x: 0, ct: 0 }, t.turn, end], { color: R, width: 3 });
  const g = gamma(s.beta);
  for (let k = 1; k <= Math.floor(t.earth + 1e-9) && t.earth <= 40; k++) d.point({ x: 0, ct: k }, E, 2.5);
  for (let k = 1; k <= Math.floor(t.ship + 1e-9) && !s.hidden; k++) d.point({ x: shipX(s.beta, s.d, k * g), ct: k * g }, R, 2.5);
  const here: Vec = { x: shipX(s.beta, s.d, now), ct: now };
  if (s.lines === 'erde' && !s.hidden) for (const sig of earthSignals(s.beta, s.d)) d.line(sig.from, sig.to, { color: withAlpha(warnColor(v), 0.85), width: 1.2 });
  if (s.lines === 'schiff' && !s.hidden) for (const sig of shipSignals(s.beta, s.d)) d.line(sig.from, sig.to, { color: withAlpha(okColor(v), 0.85), width: 1.2 });
  if (s.lines === 'gleich' && !s.hidden) {
    d.line({ x: 0, ct: t.nowBefore }, t.turn, { color: okColor(v), width: 1.8, dash: [6, 4] });
    d.line({ x: 0, ct: t.nowAfter }, t.turn, { color: warnColor(v), width: 1.8, dash: [6, 4] });
    const sign = now <= t.turn.ct ? 1 : -1;
    d.line({ x: 0, ct: now - sign * s.beta * here.x }, here, { color: v.th.muted, width: 1.4 });
    d.point({ x: 0, ct: t.nowBefore }, okColor(v), 4);
    d.point({ x: 0, ct: t.nowAfter }, warnColor(v), 4);
    d.label({ x: 0, ct: t.nowBefore }, say(v, 'vor Umkehr', 'before'), okColor(v), 12);
    d.label({ x: 0, ct: t.nowAfter }, say(v, 'nach Umkehr', 'after'), warnColor(v), 12);
  }
  d.point(here, R, 7);
  d.point({ x: 0, ct: now }, E, 6);
  d.label(t.turn, say(v, 'Umkehr', 'turnaround'), R, 12);
  d.label({ x: 0, ct: t.earth * 0.6 }, say(v, 'Erde', 'Earth'), E, 12);
  d.label({ x: shipX(s.beta, s.d, t.turn.ct * 0.5), ct: t.turn.ct * 0.5 }, say(v, 'Reisende', 'traveller'), R, 12);
  const placed = d.done();

  // Szene im Raum: Erde, Raumschiff an seinem Ort und die beiden Bordzeiten.
  const sy = chart.y + chart.h;
  text(v, say(v, `Raum: ${v.fmt.num(one(here.x), 1)} Lj entfernt`, `Space: ${v.fmt.num(one(here.x), 1)} ly away`), diag.x + 10, sy + 14, { size: 12, color: v.th.muted });
  const th = stripH - 26;
  const tw = th * 1.4;
  drawTile(v, { x: d.plot.x, y: sy + 22, w: tw, h: th }, 'erde');
  const cx = Math.max(d.plot.x + tw * 1.5, Math.min(diag.x + diag.w - tw / 2 - 4, d.X(here.x) + tw * 1.5));
  drawTile(v, { x: cx - tw / 2, y: sy + 22, w: tw, h: th }, 'rakete');
  return placed;
}
