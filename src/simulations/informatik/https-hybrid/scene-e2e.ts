/**
 * Ansicht „Transport oder Ende-zu-Ende“: fünf Stationen von Alice über den
 * Server zu Bob; jede Station zeigt, ob der Inhalt dort lesbar ist.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, card, drawLock, fitted, heading, paragraph, table, text, title, type Cell, type View } from './common';
import { E2E_MODES, E2E_STEPS, PLACES, readableAt, type E2eMode, type Place } from './model';
import { drawTile, drawTiles, type ImageKey } from './tiles';

export interface E2eState {
  mode: E2eMode;
  step: number;
  hidden: boolean;
}

export function e2eMessage(v: Pick<View, 'tr'>, s: E2eState): string {
  if (s.hidden) return v.tr('eHidden');
  return v.tr(`e${s.step}${s.mode}`);
}

export interface Station {
  place: Place;
  name: string;
  content: string;
  state: string;
  readable: boolean | null;
}

export function stations(v: Pick<View, 'tr'>, s: E2eState): Station[] {
  return PLACES.map((place, i) => {
    const arrived = i < s.step;
    const readable = arrived ? readableAt(s.mode, place) : null;
    if (!arrived) return { place, name: v.tr(`pl_${place}`), content: '–', state: v.tr('notYet'), readable };
    if (s.hidden) return { place, name: v.tr(`pl_${place}`), content: '?', state: '?', readable: null };
    return { place, name: v.tr(`pl_${place}`), content: readable ? v.tr('msg') : v.tr('gibberish'), state: v.tr(readable ? 'readable' : 'locked'), readable };
  });
}

export function e2eRows(v: Pick<View, 'tr'>, s: E2eState): string[][] {
  return E2E_MODES.map((m) => [v.tr(`eShort_${m}`), ...PLACES.map((p) => (s.hidden ? '?' : readableAt(m, p) ? v.tr('vYes') : v.tr('vNo')))]);
}

const PHOTO: Record<Place, ImageKey> = { alice: 'handy', leg1: 'kabel', server: 'schrank', leg2: 'kabel', bob: 'handy' };

export function drawE2e(v: View, r: Rect, s: E2eState): void {
  const x = 8;
  const w = r.w - 16;
  const bottom = r.h - 8;
  let y = title(v, v.tr('eTitle'), x, w, v.tr('stepOf', { i: s.step, n: E2E_STEPS }));
  const mw = (w - 12) / 3;
  E2E_MODES.forEach((m, i) => {
    const rr = { x: x + i * (mw + 6), y: y - 4, w: mw, h: v.compact ? 44 : 30 };
    const on = m === s.mode;
    box(v, rr, { fill: on ? withAlpha(v.th.series[0]!, 0.22) : undefined, stroke: on ? v.th.series[0]! : undefined, width: on ? 2.5 : 1 });
    fitted(v, v.compact ? v.tr(`eShort_${m}`) : v.tr(`en_${m}`), rr.x + mw / 2, rr.y + rr.h / 2, mw - 6, { size: 13.5, weight: 700, align: 'center', base: 'middle' });
    v.hit(`en-${m}`, rr, v.tr(`en_${m}`));
  });
  y += (v.compact ? 44 : 30) + 2;
  const msgText = e2eMessage(v, s);
  y += banner(v, x, y, w, msgText, s.hidden ? 'info' : s.mode === 'e2e' ? 'ok' : 'info') + 8;

  const list = stations(v, s);
  const wide = w >= 560;
  const draw = (st: Station, i: number, rr: Rect) => {
    const current = i === s.step - 1;
    const col = st.readable === null ? v.th.muted : st.readable ? v.th.series[1]! : v.th.series[2]!;
    if (current) card(v, rr, col);
    else box(v, rr, { fill: withAlpha(col, 0.08), radius: 9 });
    if (wide) {
      drawTile(v, { x: rr.x + 6, y: rr.y + 6, w: rr.w - 12, h: 46 }, PHOTO[st.place]);
      fitted(v, st.name, rr.x + rr.w / 2, rr.y + 66, rr.w - 8, { size: 13.5, weight: 700, align: 'center', base: 'middle' });
      fitted(v, st.content, rr.x + rr.w / 2, rr.y + 90, rr.w - 8, { size: 12.5, mono: true, align: 'center', base: 'middle' });
      if (st.readable !== null) drawLock(v, rr.x + rr.w / 2, rr.y + 118, 22, col, st.readable);
      fitted(v, st.state, rr.x + rr.w / 2, rr.y + rr.h - 12, rr.w - 6, { size: 12.5, weight: 700, align: 'center', base: 'middle', color: st.readable === null ? v.th.muted : v.th.text });
    } else {
      drawTile(v, { x: rr.x + 6, y: rr.y + 4, w: 50, h: rr.h - 8 }, PHOTO[st.place]);
      fitted(v, st.name, rr.x + 64, rr.y + 15, 80, { size: 13.5, weight: 700, base: 'middle' });
      fitted(v, st.state, rr.x + 64, rr.y + rr.h - 13, rr.w - 110, { size: 12.5, base: 'middle', color: st.readable === null ? v.th.muted : v.th.text, weight: 700 });
      fitted(v, st.content, rr.x + rr.w - 36, rr.y + 15, rr.w - 190, { size: 12.5, mono: true, align: 'right', base: 'middle' });
      if (st.readable !== null) drawLock(v, rr.x + rr.w - 20, rr.y + rr.h - 15, 20, col, st.readable);
    }
  };
  if (wide) {
    const gap = 8;
    const cw = (w - 4 * gap) / 5;
    list.forEach((st, i) => draw(st, i, { x: x + i * (cw + gap), y, w: cw, h: 148 }));
    y += 156;
  } else {
    list.forEach((st, i) => draw(st, i, { x, y: y + i * 46, w, h: 42 }));
    y += 5 * 46 + 2;
  }
  y += paragraph(v, v.tr('meta'), x, y, w, { size: 13, weight: 700 }) + 6;
  heading(v, v.tr('eTableTitle'), x, y + 12);
  y += 18;
  const cols = [{ title: v.tr('eVariant'), share: 1.5, align: 'left' as const }, ...PLACES.map((p) => ({ title: v.compact ? v.tr(`pl_${p}`).replace('Leitung', 'Ltg.').replace('Line', 'L.') : v.tr(`pl_${p}`), share: 1 }))];
  const rows: Cell[][] = e2eRows(v, s).map((row, k) =>
    row.map((cell, j): Cell => ({ s: cell, weight: E2E_MODES[k] === s.mode ? 700 : 400, fill: j && !s.hidden ? withAlpha(readableAt(E2E_MODES[k]!, PLACES[j - 1]!) ? v.th.series[1]! : v.th.series[2]!, E2E_MODES[k] === s.mode ? 0.3 : 0.08) : undefined })),
  );
  y += table(v, x, y, wide ? Math.min(w, 560) : w, cols, rows, 20) + 6;
  if (bottom - y > 34) y += paragraph(v, v.tr('eCheck'), x, y, w, { size: 12.5, color: v.th.muted }) + 4;
  if (bottom - y > 56) drawTiles(v, { x, y, w, h: bottom - y }, ['schloesser', 'kiste', 'umschlag'], 150);
}
