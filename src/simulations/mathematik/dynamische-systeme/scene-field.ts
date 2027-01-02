/** Ansicht „Richtungsfeld und Gleichgewicht“: Pfeile, Bahnen, Nullklinen; auch mit begrenztem Beutewachstum. */
import { drawArrowHead, withAlpha, type Rect } from '../../../sim-core';
import { areas, footer, formulaBox, formulaHeight, legend, stack, titleRow, type Message, type View } from './common';
import { drawChart, niceStep, type Pt, type Series } from './chart';
import { diamond, dot, thin } from './scene-lv';
import { lotkaVolterra, lvEquilibrium, lvParams, lvRate, type LvParams, type Orbit } from './model';
import { drawTable, tableHeight } from '../../../sim-core/math-board';
import { drawTiles } from './tiles';

export interface FieldState {
  a: number;
  c: number;
  x0: number;
  y0: number;
  limited: boolean;
  K: number;
  /** Nullklinen zeigen */
  null: boolean;
}

export const fieldParams = (s: FieldState): LvParams => lvParams(s.a, s.c, s.limited ? s.K : undefined);

let memoKey = '';
let memo: { main: Orbit; others: Orbit[] };
function orbits(s: FieldState): typeof memo {
  const key = `${s.a}|${s.c}|${s.x0}|${s.y0}|${s.limited ? s.K : 0}`;
  if (key !== memoKey) {
    const p = fieldParams(s);
    const eq = lvEquilibrium(p) ?? [20, 10];
    const T = s.limited ? 80 : 40;
    const others = [1.3, 1.9].map((f) => lotkaVolterra(p, Math.min(eq[0] * f, 100), eq[1], s.limited ? T : 20, 0.02));
    memo = { main: lotkaVolterra(p, s.x0, s.y0, T, 0.02), others };
    memoKey = key;
  }
  return memo;
}

/** Ausschnitt des Richtungsfelds (hängt nur vom Startpunkt und den Raten ab). */
export function fieldRange(s: FieldState): [number, number] {
  const { main } = orbits(s);
  const nice = (m: number) => {
    const step = niceStep(m / 4);
    return Math.ceil(m / step) * step;
  };
  return [nice(Math.max(50, ...main.x) * 1.05), nice(Math.max(25, ...main.y) * 1.05)];
}

export function fieldKind(s: FieldState): 'centre' | 'attract' | 'extinct' {
  if (!s.limited) return 'centre';
  return lvEquilibrium(fieldParams(s)) ? 'attract' : 'extinct';
}

export function fieldMessage(v: Pick<View, 'say' | 'veiled' | 'fmt'>, s: FieldState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Folge den Pfeilen: Wohin läuft die Bahn? Tippe in das Feld, um einen Startpunkt zu setzen.', 'Follow the arrows: where does the orbit go? Tap the field to set a starting point.') };
  const k = fieldKind(s);
  if (k === 'centre') return { tone: 'info', text: v.say('Jede Bahn ist geschlossen: Das Gleichgewicht ist neutral stabil, es zieht die Bahnen nicht an.', 'Every orbit is closed: the equilibrium is neutrally stable, it does not attract the orbits.') };
  if (k === 'attract') return { tone: 'ok', text: v.say('Mit begrenztem Beutewachstum läuft die Bahn auf das Gleichgewicht zu.', 'With limited prey growth the orbit runs towards the equilibrium.') };
  return { tone: 'no', text: v.say('K ist höchstens c/d: Die Räuber finden zu wenig Beute und sterben aus.', 'K is at most c/d: the predators find too little prey and die out.') };
}

export function fieldResult(v: Pick<View, 'say' | 'fmt'>, s: FieldState): string {
  const eq = lvEquilibrium(fieldParams(s));
  if (!eq) return v.say(`Räuber sterben aus, Beute → ${v.fmt.num(s.K, 0)}`, `predators die out, prey → ${v.fmt.num(s.K, 0)}`);
  return v.say(`Gleichgewicht (${v.fmt.num(eq[0], 2)} | ${v.fmt.num(eq[1], 2)})`, `equilibrium (${v.fmt.num(eq[0], 2)} | ${v.fmt.num(eq[1], 2)})`);
}

export function drawField(v: View, r: Rect, s: FieldState): void {
  titleRow(v, v.say('Richtungsfeld und Gleichgewicht', 'Direction field and equilibrium'), r.w, s.limited ? `K = ${v.fmt.num(s.K, 0)}` : '');
  const bottom = footer(v, r, fieldMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, s.limited ? ['wiese', 'fuchs'] : ['wald', 'hecht']);

  const p = fieldParams(s);
  const eq = lvEquilibrium(p);
  const [xm, ym] = fieldRange(s);
  const show = !v.veiled;
  const lines = [
    s.limited ? `x′ = ${v.fmt.num(s.a, 2)}·x·(1 − \\f{x}{K}) − ${v.fmt.num(p.b, 2)}·x·y` : `x′ = ${v.fmt.num(s.a, 2)}·x − ${v.fmt.num(p.b, 2)}·x·y`,
    `y′ = ${v.fmt.num(p.d, 3)}·x·y − ${v.fmt.num(s.c, 2)}·y`,
  ].map((l) => `$${l}$`);
  const fh = formulaHeight(v, main.w, lines, 14);
  const [upper, table] = stack({ x: main.x, y: main.y + fh + 4, w: main.w, h: main.h - fh - 4 }, tableHeight(2) + 2, 0.3);
  formulaBox(v, main.x, main.y, main.w, lines, 14);

  const nk = s.null && show;
  const lh = legend(v, upper.x, upper.y, upper.w, [
    { label: v.veiled && s.limited ? v.say('Start', 'start') : v.say('Bahn ab Start', 'orbit from start'), color: v.th.series[0]!, dot: v.veiled && s.limited },
    ...(show && eq ? [{ label: v.say('Gleichgewicht', 'equilibrium'), color: v.th.series[3]!, dot: true }] : []),
    ...(nk ? [{ label: 'x′ = 0', color: v.th.series[2]!, dash: true }, { label: 'y′ = 0', color: v.th.series[1]!, dash: true }] : []),
  ]);
  const { main: orbit, others } = orbits(s);
  const path = (o: Orbit): Pt[] => thin(o.x.map((x, i) => [x, o.y[i]!]), 1500);
  const series: Series[] = others.map((o) => ({ pts: path(o), color: withAlpha(v.th.series[0]!, 0.35), width: 1.2 }));
  series.push({ pts: path(orbit), color: v.th.series[0]!, width: 2.4 });
  // Ausgeblendet und begrenzt: Die Spirale würde das Gleichgewicht verraten
  if (v.veiled && s.limited) series.length = 0;
  if (nk) {
    // x-Nullklinen: y = a/b bzw. a/b·(1 − x/K); y-Nullkline: x = c/d
    series.push({ pts: [[0, p.a / p.b], s.limited ? [s.K, 0] : [xm, p.a / p.b]], color: v.th.series[2]!, width: 1.8, dash: [6, 4] });
    series.push({ pts: [[p.c / p.d, 0], [p.c / p.d, ym]], color: v.th.series[1]!, width: 1.8, dash: [6, 4] });
  }
  const sc = drawChart(v, { x: upper.x, y: upper.y + lh, w: upper.w, h: upper.h - lh }, { x: [0, xm], y: [0, ym], xLabel: v.say('Beute x', 'prey x'), yLabel: v.say('Räuber y', 'predators y'), series });

  // Pfeile: nur die Richtung, alle gleich lang (in Bildschirmeinheiten)
  const g = v.g;
  const nx = v.compact ? 10 : 15;
  const ny = v.compact ? 9 : 11;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.2;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const x = ((i + 0.5) / nx) * xm;
      const y = ((j + 0.5) / ny) * ym;
      const [dx, dy] = lvRate(p, x, y);
      const sx = sc.px(x + dx) - sc.px(x);
      const sy = sc.py(y + dy) - sc.py(y);
      const len = Math.hypot(sx, sy);
      if (len < 1e-9) continue;
      const L = Math.min(sc.plot.w / nx, sc.plot.h / ny) * 0.55;
      const ux = (sx / len) * L;
      const uy = (sy / len) * L;
      const cx = sc.px(x);
      const cy = sc.py(y);
      g.beginPath();
      g.moveTo(cx - ux / 2, cy - uy / 2);
      g.lineTo(cx + ux / 2, cy + uy / 2);
      g.stroke();
      drawArrowHead(g, cx + ux / 2, cy + uy / 2, Math.atan2(uy, ux), 6, withAlpha(v.th.text, 0.5));
    }
  g.restore();
  dot(v, sc.px(s.x0), sc.py(s.y0), v.th.series[0]!, 6);
  if (show && eq) diamond(v, sc.px(eq[0]), sc.py(eq[1]), v.th.series[3]!);
  v.pick(sc.plot, (px, py) => ({
    x0: Math.max(5, Math.min(60, Math.round(((px - sc.plot.x) / sc.plot.w) * xm))),
    y0: Math.max(1, Math.min(30, Math.round(((sc.plot.y + sc.plot.h - py) / sc.plot.h) * ym))),
  }));

  const [dx, dy] = lvRate(p, s.x0, s.y0);
  const n = (a: number) => v.fmt.fixed(a, 2);
  const kind = fieldKind(s);
  drawTable(v, table, {
    head: [v.say('Start', 'start'), 'x′', 'y′', v.say('Gleichgewicht', 'equilibrium'), v.say('Art', 'type')],
    rows: [
      [
        `(${v.fmt.num(s.x0, 0)} | ${v.fmt.num(s.y0, 0)})`,
        v.veiled ? '?' : n(dx),
        v.veiled ? '?' : n(dy),
        v.veiled ? '?' : eq ? `(${v.fmt.num(eq[0], 1)} | ${v.fmt.num(eq[1], 1)})` : v.say('keines', 'none'),
        v.veiled ? '?' : kind === 'centre' ? v.say('neutral', 'neutral') : kind === 'attract' ? v.say('anziehend', 'attracting') : '–',
      ],
    ],
    widths: [1, 0.8, 0.8, 1.35, 1.05],
  });
}
