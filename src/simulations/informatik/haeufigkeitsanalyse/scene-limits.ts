/**
 * Ansicht „Grenzen“: Ein Ausschnitt wählbarer Länge, seine Häufigkeiten und
 * darunter, wie oft „häufigster Buchstabe = E“ stimmt.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { ALPHABET } from '../../../sim-core/info';
import { heading, paragraph, text, type View } from './common';
import { eWins, excerpt, hitRate, LENGTHS, letterList, reference, shares, type Source } from './model';
import { banner, barChart, legend, textBlock, textColor, type Tone } from './parts';
import { drawTile } from './tiles';

export interface LimitState {
  source: Source;
  n: number;
  seed: number;
  hidden: boolean;
}

type Tr = Pick<View, 'tr' | 'fmt'>;

export function limitMessage(v: Tr, s: LimitState): { text: string; tone: Tone } {
  const t = excerpt(s.source, s.n, s.seed);
  if (eWins(t)) return { text: v.tr('gYes'), tone: 'ok' };
  const list = letterList(t);
  const tie = list.length > 1 && list[0]!.n === list[1]!.n;
  return { text: tie ? v.tr('gTie') : v.tr('gNo', { a: list[0]?.item ?? '' }), tone: 'no' };
}

/** Kurve der Trefferquote; die Längen sind gleichmäßig verteilt (verdoppeln sich). */
function curve(v: View, r: Rect, s: LimitState): void {
  const g = v.g;
  const left = 38;
  const plot: Rect = { x: r.x + left, y: r.y + 8, w: r.w - left - 14, h: r.h - 30 };
  const yOf = (p: number) => plot.y + plot.h - (plot.h * p) / 100;
  g.save();
  g.lineWidth = 1;
  for (const p of [0, 25, 50, 75, 100]) {
    g.strokeStyle = withAlpha(v.th.text, p === 0 ? 0.45 : 0.12);
    g.beginPath();
    g.moveTo(plot.x, yOf(p));
    g.lineTo(plot.x + plot.w, yOf(p));
    g.stroke();
    text(v, `${p}${v.lang === 'en' ? '%' : ' %'}`, plot.x - 4, yOf(p), { size: 11, align: 'right', base: 'middle', color: v.th.muted });
  }
  const step = plot.w / (LENGTHS.length - 1);
  const rates = LENGTHS.map((n) => hitRate(s.source, n, s.seed));
  g.strokeStyle = textColor(v);
  g.lineWidth = 2.5;
  g.beginPath();
  rates.forEach((p, i) => (i ? g.lineTo(plot.x + i * step, yOf(p)) : g.moveTo(plot.x, yOf(p))));
  g.stroke();
  rates.forEach((p, i) => {
    const on = LENGTHS[i] === s.n;
    g.fillStyle = on ? v.th.series[1]! : textColor(v);
    g.beginPath();
    g.arc(plot.x + i * step, yOf(p), on ? 6 : 4, 0, Math.PI * 2);
    g.fill();
    text(v, String(LENGTHS[i]), plot.x + i * step, plot.y + plot.h + 15, { size: 11, align: 'center', color: on ? v.th.text : v.th.muted, weight: on ? 700 : 400 });
    v.hit(`n${LENGTHS[i]}`, { x: plot.x + i * step - step / 2, y: plot.y, w: step, h: plot.h + 20 }, v.tr('gPick', { n: LENGTHS[i]! }));
  });
  g.restore();
}

export function drawLimits(v: View, r: Rect, s: LimitState): void {
  const x = 8;
  const w = r.w - 16;
  let y = 6;
  const t = excerpt(s.source, s.n, s.seed);
  y += paragraph(v, `${v.tr('gSample', { n: t.length })} (${v.tr(`gSrc_${s.source}`)})`, x, y, w, { size: 12.5, weight: 700, color: textColor(v), maxLines: 2 }) + 3;
  y += textBlock(v, x, y, w, t.replace(/(.{5})/g, '$1 ').trim(), textColor(v), { size: 13, maxLines: v.compact ? 4 : 2 }) + 6;
  const msg = limitMessage(v, s);
  y += banner(v, x, y, w, msg.text, msg.tone, v.compact ? 40 : 0) + 8;

  const wide = !v.compact && w >= 640;
  const rest = r.h - y - 8;
  const leftW = wide ? Math.round(w * 0.52) : w;
  const chartH = wide ? rest - 40 : Math.min(190, rest * 0.34);
  const refLang = s.source === 'en' ? 'en' : 'de';
  const lh = legend(v, x, y, leftW, v.tr('legText'), textColor(v), v.tr('legRef', { lang: v.tr(refLang) }));
  barChart(v, { x, y: y + lh, w: leftW, h: chartH }, { values: shares(t), marks: reference(refLang), labels: [...ALPHABET], color: textColor(v), active: 4, max: Math.max(30, Math.ceil(Math.max(...shares(t)) / 10) * 10) });

  const cx = wide ? x + leftW + 14 : x;
  const cw = wide ? w - leftW - 14 : w;
  let cy = wide ? y : y + lh + chartH + 10;
  const rate = s.hidden ? v.tr('gRateHidden') : v.tr('gRate', { n: t.length, p: v.fmt.num(hitRate(s.source, s.n, s.seed), 0) });
  cy += paragraph(v, rate, cx, cy, cw, { size: v.compact ? 16 : 17, weight: 700, maxLines: 2 }) + 2;
  cy += paragraph(v, v.tr('gRateSub', { s: s.seed }), cx, cy, cw, { size: 12, color: v.th.muted, maxLines: 2 }) + 4;
  if (!s.hidden) {
    heading(v, v.tr('gCurve'), cx, cy + 12);
    cy += 18;
    const ch = Math.max(90, Math.min(wide ? 190 : 170, r.h - cy - 40));
    curve(v, { x: cx, y: cy, w: cw, h: ch }, s);
    cy += ch + 6;
    const note = s.source === 'ohne' ? v.tr('gNever') : v.tr('gShort');
    if (r.h - cy > 24) cy += paragraph(v, note, cx, cy, cw, { size: 12.5, weight: 600, maxLines: 3 }) + 6;
  } else {
    const g = v.g;
    g.save();
    roundRect(g, cx, cy, cw, 90, 8);
    g.fillStyle = withAlpha(v.th.text, 0.06);
    g.fill();
    g.restore();
    text(v, '?', cx + cw / 2, cy + 56, { size: 34, weight: 700, align: 'center', color: v.th.muted });
    cy += 100;
  }
  const free = r.h - cy - 6;
  if (free >= 80) drawTile(v, { x: cx, y: cy, w: cw, h: Math.min(free, 140) }, 'steine', '');
}
