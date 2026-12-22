/**
 * Ansicht „Eigenschaften im Vergleich“: Tabelle mit fünf Verfahren und fünf
 * Eigenschaften. Eine Zelle antippen zeigt die Begründung und gezählte Werte.
 * Mit „Erst selbst ausfüllen“ sind die Zellen verdeckt, bis man sie richtig rät.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, drawChip, paragraph, text, wrap, type View } from './common';
import { ALGO_SERIES, algoMark, starName } from './scene-curves';
import { ANY_SHORT, FIVE, pairs, type FiveAlgo } from './model';
import { CHOICES, measured, PROPS, TABLE, WHY, cellIndex, type Prop } from './props';
import { drawPicture, type ImageKey } from './tiles';

/** Größe, bei der die Vergleiche zu den drei Fällen gezählt werden. */
export const PROP_N = 16;

export interface PropsState {
  algo: FiveAlgo;
  prop: Prop;
  /** Erst selbst ausfüllen. */
  quiz: boolean;
  solved: readonly boolean[];
  /** Zuletzt falsch geratener Eintrag der gewählten Zelle. */
  wrong: number | null;
}

const TONE = (prop: Prop, value: number): number => (prop === 'stable' ? (value ? 1 : 2) : [2, 0, 1][value]!);
const PICTURE: Record<Prop, ImageKey> = { best: 'uhr', avg: 'uhr', worst: 'uhr', stable: 'figuren', memory: 'leeresregal' };

/** Kurzer Satz zur gewählten Zelle (auch für die Vorlesehilfe). */
export function propsMessage(v: View, s: PropsState): string {
  const i = cellIndex(s.algo, s.prop);
  const head = `${ANY_SHORT[s.algo][v.lang]}, ${v.tr(`p_${s.prop}`)}`;
  if (s.quiz && !s.solved[i]) return s.wrong === null ? v.tr('propAsk', { what: head }) : v.tr('propNo', { what: head });
  return `${head}: ${CHOICES[s.prop][TABLE[s.algo][s.prop]]![v.lang]}. ${WHY[s.algo][s.prop][v.lang]}`;
}

export function drawProps(v: View, r: Rect, s: PropsState): void {
  const wide = r.w >= 600 && !v.compact;
  const pad = 10;
  const g = v.g;
  text(v, v.tr('propTitle'), r.x + pad, r.y + pad + 14, { size: wide ? 16 : 14.5, weight: 700 });
  if (s.quiz) text(v, v.tr('propCount', { k: s.solved.filter(Boolean).length, n: s.solved.length }), r.x + r.w - pad, r.y + pad + 14, { size: 12.5, color: v.th.muted, align: 'right' });
  const x0 = r.x + pad;
  const nameW = wide ? 150 : 74;
  const cw = (r.w - 2 * pad - nameW) / PROPS.length;
  let y = r.y + pad + 24;
  const headH = wide ? 36 : 26;
  PROPS.forEach((p, i) => {
    const lines = wrap(v, v.tr(wide ? `p_${p}` : `ps_${p}`), cw, wide ? 12 : 11, 600);
    lines.slice(0, 2).forEach((ln, k) => text(v, ln, x0 + nameW + (i + 0.5) * cw, y + headH - 8 - (Math.min(2, lines.length) - 1 - k) * 14, { size: wide ? 12 : 11, weight: 600, align: 'center', color: v.th.muted }));
  });
  y += headH;
  const rowH = wide ? 44 : 50;
  for (const a of FIVE) {
    algoMark(v, a, x0 + 7, y + rowH / 2, 5);
    const label = wrap(v, starName(a, v.lang), nameW - 18, wide ? 13.5 : 12, 700);
    label.slice(0, 2).forEach((ln, k) => text(v, ln, x0 + 17, y + rowH / 2 + 1 + (k - (Math.min(2, label.length) - 1) / 2) * 15, { size: wide ? 13.5 : 12, weight: 700, base: 'middle' }));
    PROPS.forEach((p, i) => {
      const chosen = a === s.algo && p === s.prop;
      const known = !s.quiz || s.solved[cellIndex(a, p)];
      const val = TABLE[a][p];
      const c: Rect = { x: x0 + nameW + i * cw + 1.5, y: y + 1.5, w: cw - 3, h: rowH - 3 };
      const tone = v.th.series[TONE(p, val)]!;
      g.save();
      roundRect(g, c.x, c.y, c.w, c.h, 7);
      g.fillStyle = known ? withAlpha(tone, v.th.dark ? 0.26 : 0.13) : withAlpha(v.th.text, 0.04);
      g.fill();
      g.strokeStyle = chosen ? v.th.text : known ? withAlpha(tone, 0.7) : withAlpha(v.th.text, 0.3);
      g.lineWidth = chosen ? 2.5 : 1;
      g.setLineDash(known ? [] : [4, 3]);
      g.stroke();
      g.restore();
      const lines = known ? wrap(v, wide ? CHOICES[p][val]![v.lang] : CHOICES[p][val]![v.lang].replace(' · ', '·').replace('log n', 'log\u00a0n'), c.w - 2, wide ? 13 : 11, 600) : ['?'];
      lines.slice(0, 2).forEach((ln, k) => text(v, ln, c.x + c.w / 2, c.y + c.h / 2 + 1 + (k - (Math.min(2, lines.length) - 1) / 2) * 14, { size: wide ? 13 : 11, weight: 600, align: 'center', base: 'middle' }));
      v.hit(`cell-${a}-${p}`, { x: c.x - 1.5, y: c.y - 1.5, w: cw, h: rowH }, `${ANY_SHORT[a][v.lang]}, ${v.tr(`p_${p}`)}: ${known ? CHOICES[p][val]![v.lang] : v.tr('propOpen')}`);
    });
    y += rowH;
  }
  text(v, v.tr('propStar'), x0, y + 13, { size: 11.5, color: v.th.muted });
  y += 22;

  // Erklärung zur gewählten Zelle
  const box: Rect = { x: x0, y, w: r.w - 2 * pad, h: r.y + r.h - pad - y };
  const open = s.quiz && !s.solved[cellIndex(s.algo, s.prop)];
  card(v, box, v.th.series[ALGO_SERIES[s.algo]]!);
  const picW = wide ? 116 : 0;
  const tw = box.w - 24 - (picW ? picW + 12 : 0);
  if (picW) drawPicture(v, PICTURE[s.prop], { x: box.x + box.w - picW - 10, y: box.y + 8, w: picW, h: Math.min(box.h - 16, 96) });
  let ty = box.y + 9;
  ty += paragraph(v, propsMessage(v, s), box.x + 12, ty, tw, { size: wide ? 14 : 13.5, weight: open ? 600 : 500, maxLines: wide ? 4 : 6, color: s.wrong !== null && open ? v.th.series[1]! : undefined }) + 5;
  if (open) {
    const list = CHOICES[s.prop];
    const gap = wide ? 8 : 4;
    const bw = Math.min(150, (tw + (wide ? 0 : 12) - gap * (list.length - 1)) / list.length);
    list.forEach((o, i) => {
      const b: Rect = { x: box.x + (wide ? 12 : 6) + i * (bw + gap), y: ty, w: bw, h: 46 };
      drawChip(v, b, o[v.lang], { active: s.wrong === i, accent: s.wrong === i ? v.th.series[1]! : undefined });
      v.hit(`pick-${i}`, b, o[v.lang]);
    });
    return;
  }
  const m = measured(s.algo, s.prop, PROP_N);
  if (m !== null) {
    ty += paragraph(v, v.tr('propCounted', { n: PROP_N, k: v.fmt.num(m, 0), w: pairs(PROP_N) }), box.x + 12, ty, tw, { size: 13, color: v.th.muted, maxLines: 3 }) + 6;
  }
  if (!wide && box.y + box.h - ty > 70) drawPicture(v, PICTURE[s.prop], { x: box.x + 12, y: ty, w: box.w - 24, h: Math.min(130, box.y + box.h - ty - 10) });
}
