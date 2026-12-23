/**
 * Ansicht „Datensparsamkeit“: Eine App will Angaben und Zugriffe. Man
 * entscheidet, was der Zweck braucht, und sieht sofort, wie erkennbar man wird.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, fitted, paragraph, paragraphHeight, text, title, type View } from './common';
import { APPS, APP_IDS, type AppId } from './data';
import { CITY, giveList, minimise } from './model';
import { photos, type ImageKey } from './tiles';

export interface MinState {
  app: AppId;
  bits: string;
  /** Zeigt „nötig/unnötig“ und die Begründung. */
  explain: boolean;
  /** Zuletzt angetippte Angabe. */
  last: number;
  hidden: boolean;
}

export const APP_PHOTO: Record<AppId, [ImageKey, string]> = { lampe: ['lampe', 'pLamp'], kino: ['kino', 'pCinema'], rad: ['fahrrad', 'pBike'], lese: ['briefkasten', 'pBox'] };

type Tr = Pick<View, 'tr' | 'lang' | 'fmt'>;

export function minSummary(v: Tr, s: MinState): { text: string; tone: 'ok' | 'bad' | 'info' } {
  const m = minimise(s.app, s.bits);
  if (!m.works) return { text: v.tr('mBroken', { n: m.missing }), tone: 'bad' };
  return { text: v.tr('mWorks'), tone: 'ok' };
}

export function minLines(v: Tr, s: MinState): string[] {
  const m = minimise(s.app, s.bits);
  const q = (x: number) => (s.hidden ? '?' : v.fmt.num(x, 0));
  const people = v.tr(m.people === 1 && !s.hidden ? 'mPeopleOne' : 'mPeople', { p: q(m.people), c: v.fmt.num(CITY, 0) });
  const direct = m.direct > 0 && !s.hidden ? ` ${v.tr('mDirect', { n: m.direct })}` : '';
  return [`${v.tr('mGiven', { g: m.given })}${s.explain && !s.hidden ? `, ${v.tr('mExtra', { x: m.extra })}` : ''}.`, `${people}${direct}`];
}

export function minMessage(v: Tr, s: MinState): string {
  return `${minSummary(v, s).text} ${minLines(v, s).join(' ')}`;
}

export function drawMin(v: View, r: Rect, s: MinState): void {
  const x = 8;
  const w = r.w - 16;
  const app = APPS[s.app];
  const wide = !v.compact && w >= 640;
  let y = title(v, v.tr('mTitle'), x, w);
  const cols = wide ? 4 : 2;
  const cw = (w - (cols - 1) * 6) / cols;
  APP_IDS.forEach((id, i) => {
    const rr: Rect = { x: x + (i % cols) * (cw + 6), y: y + Math.floor(i / cols) * 44, w: cw, h: 38 };
    const on = id === s.app;
    const col = v.th.series[0]!;
    box(v, rr, on ? { fill: withAlpha(col, v.th.dark ? 0.26 : 0.14), stroke: col, width: 2.5 } : {});
    fitted(v, APPS[id].name[v.lang], rr.x + cw / 2, rr.y + 19, cw - 8, { size: 13, weight: 700, align: 'center', base: 'middle' });
    v.hit(`app${id}`, rr, APPS[id].name[v.lang]);
  });
  y += Math.ceil(APP_IDS.length / cols) * 44 + 2;
  y += paragraph(v, app.purpose[v.lang], x, y, w, { size: 14, weight: 700 }) + 6;
  const lw = wide ? Math.round(w * 0.52) : w;
  const on = giveList(s.app, s.bits);
  const rowH = wide ? 42 : 38;
  app.items.forEach((it, i) => {
    const rr: Rect = { x, y, w: lw, h: rowH - 4 };
    const col = on[i] ? v.th.series[0]! : v.th.muted;
    box(v, rr, on[i] ? { fill: withAlpha(v.th.series[0]!, v.th.dark ? 0.2 : 0.1), stroke: v.th.series[0]!, width: 1.5 } : { dash: [4, 3] });
    text(v, on[i] ? '☑' : '☐', x + 16, y + rr.h / 2, { size: 18, align: 'center', base: 'middle', color: col });
    const tag = s.explain && !s.hidden ? v.tr(it.needed ? 'mNeeded' : 'mUnneeded') : '';
    fitted(v, it.label[v.lang], x + 32, y + rr.h / 2, lw - 40 - (tag ? 76 : 0), { size: 13, base: 'middle', weight: on[i] ? 700 : 400 });
    if (tag) text(v, tag, x + lw - 8, y + rr.h / 2, { size: 12, weight: 700, align: 'right', base: 'middle', color: v.th.series[it.needed ? 2 : 1]! });
    v.hit(`it${i}`, rr, `${it.label[v.lang]}: ${on[i] ? v.tr('vOn') : v.tr('vOff')}`);
    y += rowH;
  });
  const rx = wide ? x + lw + 14 : x;
  const rw = wide ? w - lw - 14 : w;
  let ry = wide ? y - app.items.length * rowH : y + 4;
  const sum = minSummary(v, s);
  ry += banner(v, rx, ry, rw, sum.text, sum.tone) + 6;
  minLines(v, s).forEach((line) => (ry += paragraph(v, line, rx, ry, rw, { size: 13.5 }) + 4));
  // Balken: je weniger passende Menschen, desto erkennbarer.
  if (!s.hidden) {
    const m = minimise(s.app, s.bits);
    const bw = rw;
    box(v, { x: rx, y: ry + 4, w: bw, h: 14 }, { radius: 7 });
    const frac = Math.log10(m.people) / Math.log10(CITY);
    box(v, { x: rx, y: ry + 4, w: Math.max(8, bw * frac), h: 14 }, { radius: 7, fill: withAlpha(v.th.series[m.people === 1 ? 1 : 2]!, 0.7) });
    text(v, '1', rx, ry + 34, { size: 12, color: v.th.muted });
    text(v, v.fmt.num(CITY, 0), rx + bw, ry + 34, { size: 12, color: v.th.muted, align: 'right' });
    ry += 42;
  }
  const it = app.items[s.last];
  const why = s.explain && !s.hidden && it ? `${it.label[v.lang]}: ${it.why[v.lang]}` : v.tr('mTapHint');
  const h = paragraphHeight(v, why, rw, 12.5);
  if (ry + h < r.h - 6) ry += paragraph(v, why, rx, ry, rw, { size: 12.5, color: v.th.muted }) + 4;
  if (ry + paragraphHeight(v, v.tr('mAssume'), rw, 12) < r.h - 4) ry += paragraph(v, v.tr('mAssume'), rx, ry, rw, { size: 12, color: v.th.muted }) + 6;
  const [key, caption] = APP_PHOTO[s.app];
  photos(v, rx, ry, rw, r.h - 4, [{ key, caption }]);
  if (wide) photos(v, x, y + 4, lw, r.h - 4, [{ key: 'klasse', caption: 'pClass' }]);
}
