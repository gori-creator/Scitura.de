/** Ansicht „Feigenbaum-Diagramm“: Ausschnitt wählen, r antippen, Perioden ablesen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, footer, legend, measure, stack, text, titleRow, type Message, type View } from './common';
import { drawChart } from './chart';
import { drawBifurcation } from './diagram';
import { behaviour, behaviourText } from './scene-log';
import { DOUBLINGS, R_INFINITY, WINDOW3, WINDOWS, type WindowId } from './model';
import { drawTable, tableHeight } from '../../../sim-core/math-board';
import { drawTiles } from './tiles';
import { dot } from './scene-lv';

export interface FeigenState {
  win: WindowId;
  r: number;
}

export function feigenMessage(v: Pick<View, 'say' | 'veiled' | 'fmt'>, s: FeigenState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Lies ab, wie viele Äste die senkrechte Linie trifft. Tippe ins Diagramm, um r zu setzen.', 'Read how many branches the vertical line hits. Tap the diagram to set r.') };
  const b = behaviour(s.r);
  return { tone: b.kind === 'chaos' ? 'no' : 'info', text: behaviourText(v, s.r) };
}

export function feigenResult(v: Pick<View, 'say' | 'fmt'>, s: FeigenState): string {
  const b = behaviour(s.r);
  const n = v.fmt.num(s.r, 4);
  if (b.kind === 'fixed') return v.say(`r = ${n}: Periode 1`, `r = ${n}: period 1`);
  if (b.kind === 'period') return v.say(`r = ${n}: Periode ${b.period}`, `r = ${n}: period ${b.period}`);
  if (b.kind === 'chaos') return v.say(`r = ${n}: chaotisch`, `r = ${n}: chaotic`);
  return v.say(`r = ${n}: nicht entschieden`, `r = ${n}: not decided`);
}

export function drawFeigen(v: View, r: Rect, s: FeigenState): void {
  titleRow(v, v.say('Feigenbaum-Diagramm', 'Feigenbaum diagram'), r.w, `r = ${v.fmt.num(s.r, 4)}`);
  const bottom = footer(v, r, feigenMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, s.win === 'drei' || s.win === 'kopie' ? ['himmel', 'regenwolke'] : ['laptop', 'lupe']);

  const win = WINDOWS[s.win];
  const [diag, table] = stack(main, tableHeight(5) + 2, v.compact ? 0.34 : 0.36);
  const lh = legend(v, diag.x, diag.y, diag.w, [
    { label: v.say('dein r', 'your r'), color: v.th.series[1]! },
    ...(v.veiled ? [] : [{ label: v.say('Verdopplungen', 'doublings'), color: v.th.series[2]!, dash: true }, { label: 'r∞', color: v.th.series[3]!, dash: true }, { label: v.say('Periode 3', 'period 3'), color: v.th.series[0]!, dash: true }]),
  ]);
  const inside = (x: number) => x > win.r[0] && x < win.r[1];
  const sc = drawChart(v, { x: diag.x, y: diag.y + lh, w: diag.w, h: diag.h - lh }, {
    x: win.r,
    y: win.x,
    xLabel: 'r',
    yLabel: v.say('Werte auf Dauer', 'long-term values'),
    series: [],
    vlines: v.veiled
      ? []
      : [...DOUBLINGS.filter(inside).map((x) => ({ x, color: v.th.series[2]! })), ...[R_INFINITY].filter(inside).map((x) => ({ x, color: v.th.series[3]! })), ...[WINDOW3].filter(inside).map((x) => ({ x, color: v.th.series[0]! }))],
  });
  drawBifurcation(v, sc.plot, win);
  if (inside(s.r) || s.r === win.r[0] || s.r === win.r[1]) {
    const g = v.g;
    g.save();
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(sc.px(s.r), sc.plot.y);
    g.lineTo(sc.px(s.r), sc.plot.y + sc.plot.h);
    g.stroke();
    g.restore();
    const b = behaviour(s.r);
    const values = b.kind === 'fixed' ? [b.value] : b.kind === 'period' ? b.values : [];
    for (const x of values) if (x >= win.x[0] && x <= win.x[1]) dot(v, sc.px(s.r), sc.py(x), v.th.series[1]!, values.length > 8 ? 2.5 : 4);
  } else {
    const msg = v.say('r liegt außerhalb dieses Ausschnitts', 'r lies outside this window');
    const w = measure(v, msg, 12, 600) + 12;
    v.g.fillStyle = withAlpha(v.th.bg, 0.92);
    v.g.fillRect(sc.plot.x + 4, sc.plot.y + 4, w, 20);
    text(v, msg, sc.plot.x + 10, sc.plot.y + 18, { size: 12, weight: 600 });
  }
  v.pick(sc.plot, (px) => ({ ru: Math.round((win.r[0] + ((px - sc.plot.x) / sc.plot.w) * (win.r[1] - win.r[0])) * 10000) / 10000 }));

  const q = (k: number) => (DOUBLINGS[k - 1]! - DOUBLINGS[k - 2]!) / (DOUBLINGS[k]! - DOUBLINGS[k - 1]!);
  const hide = (x: string) => (v.veiled ? '?' : x);
  drawTable(v, table, {
    head: ['k', v.say('neue Periode', 'new period'), '$r_{k}$', v.say('Abstandsquotient', 'distance ratio')],
    rows: DOUBLINGS.map((d, i) => [String(i + 1), String(2 ** (i + 1)), hide(v.fmt.fixed(d, 6)), i >= 1 && i <= 3 ? hide(v.fmt.fixed(q(i + 1), 3)) : '–']),
    widths: [0.5, 1.2, 1.2, 1.4],
  });
}
