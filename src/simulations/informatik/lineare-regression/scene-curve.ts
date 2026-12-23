/** Ansicht „Krumme Daten“: Gerade, Kurve 2. Grades und eine zu biegsame Kurve. */
import { type Rect } from '../../../sim-core';
import { banner, bestColor, big, box, dataColor, legend, line, ownColor, t, table, testColor, type Message, type Tv, type View } from './common';
import type { CurveSet } from './data';
import { bestDegree, degreeErrors, evalPoly, fitPolynomial, MAX_DEGREE } from './model';
import { axes, curve, points } from './plot';
import { photos } from './tiles';
import { header } from './header';

export interface CurveState {
  set: CurveSet;
  high: number;
  showTest: boolean;
  hidden: boolean;
}

export function curveMessage(v: Tv, s: CurveState): Message {
  const list = degreeErrors(s.set.train, s.set.test);
  const d = s.high;
  const now = list[d - 1]!;
  if (s.hidden) return { text: v.tr('curveHidden'), tone: 'info' };
  if (!s.showTest) return { text: v.tr('curveNoTest', { d, e: big(v, now.train, 2) }), tone: 'info' };
  const g = bestDegree(list);
  const c = big(v, list[g - 1]!.test);
  if (now.test > list[g - 1]!.test * 2) return { text: v.tr('curveOver', { d, a: big(v, now.train, 2), b: big(v, now.test), g, c }), tone: 'no' };
  return { text: v.tr('curveFine', { d, b: big(v, now.test), a: big(v, list[0]!.test), g, c }), tone: 'ok' };
}

export function drawCurve(v: View, r: Rect, s: CurveState): void {
  const { set } = s;
  const list = degreeErrors(set.train, set.test);
  let y = header(v, r, v.tr('tCurve'), set.photo);
  y += banner(v, r.x + 8, y, r.w - 16, curveMessage(v, s)) + 6;
  const wide = !v.compact;
  if (!wide) {
    // Schmal tragen die kleinen Diagramme keine Achsennamen: Sie stehen einmal darüber
    line(v, `→ ${t(v, set.xName)}   ↑ ${t(v, set.yName)}`, r.x + 8, y + 12, r.w - 16, { size: 12, weight: 600, color: v.th.muted });
    y += 18;
  }
  const bottom = r.y + r.h - 4;
  const degrees = [1, 2, s.high];
  const tableH = 3 * 18 + 4;
  const legendH = wide ? 20 : 40;
  const areaH = bottom - y - tableH - legendH - 8;
  const panels: Rect[] = wide
    ? degrees.map((_, i) => ({ x: r.x + 8 + i * ((r.w - 32) / 3 + 8), y, w: (r.w - 32) / 3, h: Math.min(areaH, 270) }))
    : degrees.map((_, i) => ({ x: r.x + 4, y: y + i * ((areaH - 8) / 3 + 4), w: r.w - 8, h: (areaH - 8) / 3 }));
  degrees.forEach((d, i) => {
    const rr = panels[i]!;
    const poly = fitPolynomial(set.train, d);
    const col = d === s.high && i === 2 ? ownColor(v) : bestColor(v);
    box(v, rr, i === 2 ? { stroke: ownColor(v), width: 2 } : {});
    const err = list[d - 1]!;
    const shown = s.hidden ? '' : ` · ${v.tr('errTrain', { e: big(v, err.train, 1) })}${s.showTest ? ` · ${v.tr('errTest', { e: big(v, err.test, 1) })}` : ''}`;
    line(v, v.tr('degree', { d }) + shown, rr.x + 6, rr.y + 15, rr.w - 12, { size: 12.5, weight: 700 });
    const p = axes(v, { x: rr.x + 2, y: rr.y + 20, w: rr.w - 6, h: rr.h - 22 }, { x: set.view.x, y: set.view.y, xName: wide ? t(v, set.xName) : undefined, yName: wide ? t(v, set.yName) : undefined });
    curve(v, p, (x) => evalPoly(poly, x), col);
    points(v, p, set.train, 'dot', dataColor(v), 4);
    if (s.showTest) points(v, p, set.test, 'square', testColor(v), 3.5);
  });
  let ly = wide ? y + panels[0]!.h + 6 : bottom - tableH - legendH - 4;
  ly += legend(v, r.x + 8, ly, r.w - 16, [
    { label: v.tr('train'), color: dataColor(v), kind: 'dot' },
    ...(s.showTest ? [{ label: v.tr('test'), color: testColor(v), kind: 'square' as const }] : []),
    { label: v.tr('curveFit'), color: bestColor(v), kind: 'line' },
  ]) + 4;
  const cols = [{ head: v.tr('rowDegree'), share: 2.2 }, ...Array.from({ length: MAX_DEGREE }, (_, i) => ({ head: String(i + 1), share: 1 }))];
  const row = (label: string, pick: (e: (typeof list)[number]) => number) => [label, ...list.map((e) => (s.hidden ? '?' : big(v, pick(e), pick(e) < 10 ? 1 : 0)))];
  const rows = [row(v.tr('rowTrain'), (e) => e.train)];
  if (s.showTest) rows.push(row(v.tr('rowTest'), (e) => e.test));
  const th = table(v, { x: r.x + 8, y: ly, w: r.w - 16, h: 0 }, cols, rows, { rowH: 18 });
  // gewählter Grad in der Tabelle
  const total = cols.reduce((a, c) => a + c.share, 0);
  const unit = (r.w - 16) / total;
  const hx = r.x + 8 + (2.2 + s.high - 1) * unit;
  v.g.save();
  v.g.strokeStyle = ownColor(v);
  v.g.lineWidth = 2;
  v.g.strokeRect(hx + 1, ly + 1, unit - 2, th - 2);
  v.g.restore();
  for (let d = 3; d <= MAX_DEGREE; d++) v.hit(`hg-${d}`, { x: r.x + 8 + (2.2 + d - 1) * unit, y: ly, w: unit, h: th }, v.tr('degree', { d }));
  if (wide) {
    const py = ly + th + 8;
    photos(v, { x: r.x + 8, y: py, w: r.w - 16, h: bottom - py }, [set.photo, 'taschenrechner', 'laptop'], 130);
  }
}
