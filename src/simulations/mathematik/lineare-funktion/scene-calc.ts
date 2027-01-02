/** „Linear oder nicht?“ und „Rechnen in Schritten“. */
import { drawImageDimmed, roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { Pics } from './scene-move';
import { num } from '../../../sim-core/math';
import { cards, dot, label, line, paper, split, tag, type Row, type View } from '../../../sim-core/math-view';
import { judge, lineText, pointText, SERIES, SOLVE_STEPS, solveResult, solveSteps, type DataId, type Solve } from './views';

/** Foto oben links in `r`, bei `right` oben rechts. */
function photo(v: View, img: HTMLImageElement | undefined, r: Rect, right: boolean): void {
  if (!img) return;
  const k = Math.min(r.w / img.naturalWidth, r.h / img.naturalHeight);
  const [w, h] = [img.naturalWidth * k, img.naturalHeight * k];
  drawImageDimmed(v.g, img, v.th.dark ? 0.86 : 1, right ? r.x + r.w - w : r.x, r.y, w, h);
}

/** Wertetabelle quer mit den Schritten über und unter den Zeilen. */
function table(v: View, r: Rect, s: { heads: [string, string]; x: readonly number[]; y: readonly number[]; diffs: string[] | null; dx: string; color: string }): void {
  const { g, th, lang } = v;
  const headW = v.compact ? 46 : 122;
  const cw = (r.w - headW) / s.x.length;
  const rh = Math.min(32, (r.h - 44) / 2);
  const y0 = r.y + 20;
  roundRect(g, r.x, y0, r.w, rh * 2, 9);
  g.fillStyle = withAlpha(s.color, 0.07);
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.25);
  g.lineWidth = 1;
  g.stroke();
  line(v, r.x, y0 + rh, r.x + r.w, y0 + rh, withAlpha(th.text, 0.2));
  s.heads.forEach((h, i) => label(v, h, r.x + 8, y0 + rh * (i + 0.5), headW - 12, { size: 13, weight: 700, color: i ? s.color : th.text }));
  s.x.forEach((x, i) => {
    const cx = r.x + headW + cw * (i + 0.5);
    line(v, r.x + headW + cw * i, y0, r.x + headW + cw * i, y0 + 2 * rh, withAlpha(th.text, 0.2));
    label(v, num(x, lang), cx, y0 + rh / 2, cw - 4, { size: 14, align: 'center' });
    label(v, num(s.y[i]!, lang), cx, y0 + rh * 1.5, cw - 4, { size: 14, weight: 700, align: 'center' });
    if (i === 0) return;
    const bx = r.x + headW + cw * i;
    label(v, s.dx, bx, r.y + 9, cw, { size: 12.5, color: th.muted, align: 'center' });
    if (s.diffs) label(v, s.diffs[i - 1]!, bx, y0 + 2 * rh + 13, cw, { size: 13.5, weight: 750, color: th.series[2], align: 'center' });
  });
}

export function drawData(v: View, W: number, H: number, s: { id: DataId; diff: boolean; secret: boolean; pics: Pics }): void {
  const { th, say, lang } = v;
  const { scene, side } = split(W, H, 0.64, 0.66);
  const q = SERIES[s.id];
  const j = judge(q);
  const c = th.series[0]!;
  const good = th.series[2]!;
  const bad = th.series[1]!;
  const box = { x: 10, y: 8, w: scene.w - 20, h: scene.h - 14 };
  const plus = (d: number) => `${d < 0 ? '−' : '+'}${num(Math.abs(d), lang)}`;
  const show = s.diff && !s.secret;
  table(v, { x: box.x, y: box.y, w: box.w, h: 108 }, { heads: v.compact ? [q.unit[0], q.unit[1]] : [`${q.axis[0][lang]} in ${q.unit[0]}`, `${q.axis[1][lang]} in ${q.unit[1]}`], x: q.x, y: q.y, dx: plus(q.x[1]! - q.x[0]!), diffs: show ? j.diffs.map(plus) : null, color: c });
  const gy = box.y + 114;
  const [xm, ym] = [q.x.at(-1)!, Math.max(...q.y)];
  const p = paper(v, { x: box.x, y: gy, w: box.w, h: box.y + box.h - gy }, [-xm * 0.11, xm * 1.16], [-ym * 0.17, ym * 1.2], { xName: q.unit[0], yName: q.unit[1] });
  if (show) {
    // Gerade durch die ersten beiden Punkte: Treffen die übrigen?
    const m = (q.y[1]! - q.y[0]!) / (q.x[1]! - q.x[0]!);
    p.ray(q.x[0]!, q.y[0]!, m, j.kind === 'none' ? bad : good, 2.6, j.kind === 'none' ? [8, 6] : []);
    if (j.kind === 'none') p.clip(() => q.x.slice(2).forEach((x, i) => line(v, p.X(x), p.Y(q.y[0]! + m * (x - q.x[0]!)), p.X(x), p.Y(q.y[i + 2]!), withAlpha(bad, 0.6), 1.6, [3, 3])));
  }
  q.x.forEach((x, i) => dot(v, p.X(x), p.Y(q.y[i]!), 6, c));
  // Foto dort, wo der Graph Platz lässt
  const down = q.y[0]! > q.y.at(-1)!;
  const pw = Math.min(150, box.w * 0.26);
  const ph = Math.min(p.r.h * 0.42, 120);
  photo(v, s.pics[s.id], { x: down ? p.r.x + p.r.w - pw - 12 : p.X(0) + 34, y: p.r.y + (down ? 6 : 18), w: pw, h: ph }, down);
  const result: Row[] =
    j.kind === 'none'
      ? [{ text: say('Nicht linear: Die Schritte sind verschieden groß.', 'Not linear: the steps are different.'), bold: true, color: bad }, { text: say('Die Gerade durch die ersten zwei Punkte trifft die anderen nicht.', 'The line through the first two points misses the others.') }]
      : [
          { text: j.kind === 'prop' ? say('Linear und sogar proportional: Start bei 0.', 'Linear and even proportional: it starts at 0.') : say('Linear, aber nicht proportional: Der Start ist nicht 0.', 'Linear but not proportional: it does not start at 0.'), bold: true, color: good },
          { text: `m = ${num(j.diffs[0]!, lang)} : ${num(q.x[1]! - q.x[0]!, lang)} = ${num(j.m, lang)}` },
          { text: j.eq[lang], bold: true },
        ];
  cards(v, side, [
    { title: q.name[lang], accent: c, rows: [{ text: say(`x wächst immer um ${num(q.x[1]! - q.x[0]!, lang)}. Ändert sich y auch immer um denselben Wert?`, `x always grows by ${num(q.x[1]! - q.x[0]!, lang)}. Does y also always change by the same amount?`) }, ...(s.id === 'ball' ? [{ text: say('Gerundet und ohne Luftwiderstand.', 'Rounded and without air resistance.'), muted: true, optional: true }] : [])] },
    { title: say('Urteil', 'Verdict'), accent: show ? (j.kind === 'none' ? bad : good) : th.series[3]!, rows: show ? result : [{ text: say('Linear oder nicht? Entscheide zuerst selbst.', 'Linear or not? Decide for yourself first.'), bold: true }] },
  ]);
}

export function drawSolve(v: View, W: number, H: number, s: { q: Solve; step: number; secret: boolean }): void {
  const { th, say, lang } = v;
  const { scene, side } = split(W, H, 0.56, 0.46);
  const r = solveResult(s.q);
  const [a, b] = s.q.f;
  const p = paper(v, { x: 8, y: 8, w: scene.w - 16, h: scene.h - 14 }, [-3.4, 6.4], [-4.2, 5.4], { equal: true, tick: 1 });
  const fc = th.series[0]!;
  const gc = th.series[1]!;
  const gold = th.series[3]!;
  p.ray(0, b, a, fc, 3);
  if (s.q.g) p.ray(0, s.q.g[1], s.q.g[0], gc, 3);
  /** Name am oberen Ende der Geraden, soweit sie im Bild ist. */
  const name = (m: number, t: number, text: string, color: string) => {
    const yTop = p.y[1] - 0.9;
    const x = Math.max(p.x[0] + 0.8, Math.min(p.x[1] - 0.9, (yTop - t) / m));
    // Flache Geraden enden am rechten Rand: Name darüber statt daneben
    const flat = x > p.x[1] - 1;
    tag(v, text, p.X(x) + (flat ? 0 : 14), p.Y(m * x + t) - (flat ? 20 : 0), p.r, { align: 'left', size: 17, color });
  };
  name(a, b, 'f', fc);
  if (s.q.g) name(s.q.g[0], s.q.g[1], 'g', gc);
  if (r && s.step >= 3 && !s.secret) {
    if (s.q.g) line(v, p.X(r.x), p.Y(0), p.X(r.x), p.Y(r.y), gold, 2, [5, 4]);
    dot(v, p.X(r.x), p.Y(0), 5, gold);
    if (s.step >= 4) {
      dot(v, p.X(r.x), p.Y(s.q.g ? r.y : 0), 7, gold);
      tag(v, s.q.g ? `S${pointText(r.x, r.y, lang)}` : `N${pointText(r.x, 0, lang)}`, p.X(r.x) + 12, p.Y(s.q.g ? r.y : 0) + (s.q.g ? 0 : -18), p.r, { align: 'left', size: 15, color: gold });
    } else tag(v, `x ${v.fmt.rel(r.x, 2)} ${num(r.x, lang, 2)}`, p.X(r.x) + 8, p.Y(0) - 16, p.r, { align: 'left', size: 14, color: gold });
  }
  const rows: Row[] = [];
  solveSteps(s.q, lang)
    .slice(0, s.step)
    .forEach((t, k) => {
      const now = k === s.step - 1;
      rows.push({ text: `${k + 1}. ${t.title[lang === 'de' ? 0 : 1]}`, muted: true });
      if (s.secret && t.spoil) rows.push({ text: '?', bold: true });
      else for (const x of t.lines) rows.push({ text: x, bold: true, color: now ? gold : undefined });
    });
  cards(v, side, [
    { title: s.q.g ? say('Wo treffen sich die Geraden?', 'Where do the lines meet?') : say('Wo schneidet f die x-Achse?', 'Where does f cross the x-axis?'), accent: fc, rows: [{ text: `f(x) = ${lineText(a, b, lang)}`, color: fc, bold: true }, ...(s.q.g ? [{ text: `g(x) = ${lineText(s.q.g[0], s.q.g[1], lang)}`, color: gc, bold: true }] : [])] },
    { title: say(`Schritt ${s.step} von ${SOLVE_STEPS}`, `Step ${s.step} of ${SOLVE_STEPS}`), accent: gold, rows },
  ]);
}
