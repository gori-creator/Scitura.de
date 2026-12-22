/** Ansicht „Zeit messen“: gezählte Schritte neben Messungen auf dem eigenen Gerät. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { big } from './chart';
import { heading, paragraph, text, type View } from './common';
import { SIZES, type MeasureId } from './measure';
import { PROGRAM } from './model';
import { codeBox, footer, mainColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { markedCode } from './scene-count';
import { drawTile } from './tiles';

export interface MeasureState {
  id: MeasureId;
  /** Bis zu drei Messungen: Millisekunden je Größe. */
  runs: readonly (readonly number[])[];
}
/** Faktor von einer Größe zur nächsten. */
export const factors = (list: readonly number[]): (number | null)[] => list.map((x, i) => (i && list[i - 1]! > 0 ? x / list[i - 1]! : null));
/** Zeit mit passender Einheit (ms oder µs). */
export const timeText = (v: Pick<Tv, 'fmt'>, ms: number): string => (ms >= 1 ? `${v.fmt.sig(ms, 3)} ms` : `${v.fmt.sig(ms * 1000, 3)} µs`);

export function measureMessage(v: Tv, s: MeasureState): Message {
  if (!s.runs.length) return { text: v.tr('mStart'), tone: 'info' };
  return { text: v.tr(s.runs.length === 1 ? 'mOnce' : 'mMore'), tone: 'info' };
}

export function drawMeasure(v: View, r: Rect, s: MeasureState): void {
  const wide = !v.compact;
  const g = v.g;
  titleRow(v, v.tr('mTitle'), r.w);
  const bottom = footer(v, r, measureMessage(v, s));
  const sizes = SIZES[s.id];
  const steps = sizes.map((n) => PROGRAM[s.id].count(n));
  const last = s.runs[s.runs.length - 1];
  const stepF = factors(steps);
  const timeF = last ? factors(last) : [];
  const table = (box: Rect) => {
    panel(v, box);
    const cols = wide ? [0.17, 0.42, 0.55, 0.82, 0.98] : [0.2, 0.47, 0.6, 0.86, 0.99];
    const head = [v.tr('cN'), v.tr('mSteps'), '×', v.tr('mTime'), '×'];
    const at = (k: number) => box.x + box.w * cols[k]! - 6;
    head.forEach((h, k) => text(v, h, at(k), box.y + 20, { size: 12, weight: 700, align: 'right', color: v.th.muted }));
    const rowH = (box.h - 32) / sizes.length;
    sizes.forEach((n, i) => {
      const y = box.y + 30 + rowH * (i + 0.5);
      const cells = [v.fmt.num(n), big(v, steps[i]!), stepF[i] ? v.fmt.num(stepF[i]!, 1) : '', last ? timeText(v, last[i]!) : '?', timeF[i] ? v.fmt.num(timeF[i]!, 1) : ''];
      cells.forEach((c, k) => text(v, c, at(k), y, { size: wide ? 13.5 : 12.5, align: 'right', base: 'middle', mono: true, weight: k === 3 ? 700 : 400, color: k === 3 ? mainColor(v) : k === 1 ? undefined : v.th.muted }));
    });
  };
  // Balken der größten Rechnung: so stark schwanken die Messungen
  const spread = (box: Rect) => {
    panel(v, box);
    heading(v, v.tr('mSpread', { n: v.fmt.num(sizes[sizes.length - 1]!) }), box.x + 10, box.y + 19);
    const top = Math.max(1e-9, ...s.runs.map((x) => x[x.length - 1]!));
    const h = Math.min(30, (box.h - 34) / 3);
    for (let i = 0; i < 3; i++) {
      const y = box.y + 28 + i * h;
      const run = s.runs[i];
      text(v, `${i + 1}`, box.x + 18, y + h / 2, { size: 13, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
      if (!run) {
        text(v, '–', box.x + 34, y + h / 2, { size: 13, base: 'middle', color: v.th.muted });
        continue;
      }
      const t = run[run.length - 1]!;
      const w = Math.max(3, (box.w - 140) * (t / top));
      g.save();
      roundRect(g, box.x + 32, y + 4, w, h - 8, 4);
      g.fillStyle = withAlpha(i === s.runs.length - 1 ? mainColor(v) : warmColor(v), 0.7);
      g.fill();
      g.restore();
      text(v, timeText(v, t), box.x + 38 + w, y + h / 2, { size: 13, weight: 600, base: 'middle', mono: true });
    }
  };
  const code = markedCode(s.id, sizes[0]!, v.tr('cMark'));
  if (wide) {
    const lw = 330;
    const h = codeBox(v, { x: 8, y: 34, w: lw, maxH: 190 }, code, PROGRAM[s.id].marks[0]);
    const ty = 34 + h + 12;
    drawTile(v, { x: 8, y: ty, w: 130, h: bottom - ty }, 'stoppuhr');
    paragraph(v, v.tr('mExplain'), 150, ty, lw - 142, { size: 13, maxLines: 9 });
    const x = lw + 20;
    table({ x, y: 34, w: r.w - x - 8, h: 210 });
    spread({ x, y: 254, w: r.w - x - 8, h: bottom - 254 });
    return;
  }
  let y = 32;
  y += codeBox(v, { x: 8, y, w: r.w - 16, maxH: 160 }, code, PROGRAM[s.id].marks[0]) + 8;
  table({ x: 8, y, w: r.w - 16, h: 170 });
  y += 178;
  spread({ x: 8, y, w: r.w - 16, h: 122 });
  y += 130;
  if (bottom - y > 60) {
    drawTile(v, { x: 8, y, w: 84, h: Math.min(84, bottom - y) }, 'stoppuhr');
    paragraph(v, v.tr('mExplain'), 102, y, r.w - 112, { size: 12.5, maxLines: Math.floor((bottom - y) / 17) });
  }
}
