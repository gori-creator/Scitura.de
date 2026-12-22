/** Ansicht „Selbst mischen“: zwei sortierte Teile Karte für Karte zusammenfügen, auf Wunsch die ganze Liste. */
import { withAlpha, type Rect } from '../../../sim-core';
import { cardRects, drawCard1 } from './cards';
import { heading, paragraph, text, type View } from './common';
import { cardLabel, type PlayState, type Side, type Task } from './model';
import { badColor, deepColor, footer, mainColor, okColor, panel, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface SelfState {
  input: readonly number[];
  task: Task;
  play: PlayState;
  errors: number;
  /** Letzter Versuch war falsch: gewählte Seite. */
  bad: Side | null;
}

export function selfMessage(v: Tv, s: SelfState): Message {
  const { play: p, input } = s;
  const name = (id: number) => cardLabel(input, id);
  if (p.done) return { text: v.tr(s.task === 'ganz' ? 'hDoneAll' : 'hDone', { k: p.cmp, m: input.length - 1 }), tone: 'ok' };
  const [a, b] = [p.f[p.i]!, p.f[p.k]!];
  if (s.bad) return { text: v.tr(input[a] === input[b] ? 'hBadTwin' : 'hBad', { a: name(s.bad === 'L' ? a : b), b: name(s.bad === 'L' ? b : a) }), tone: 'no' };
  const ask = v.tr('hAsk', { a: name(a), b: name(b) });
  if (!p.last) return { text: ask, tone: 'info' };
  const n = p.last.rest;
  // Gerade ist ein Teil fertig geworden
  if (n) return { text: `${v.tr(n === 1 ? 'hRest1' : 'hRestN', { n, m: p.last.size })} ${ask}`, tone: 'info' };
  return { text: v.tr('hNext', { x: name(p.last.id), a: name(a), b: name(b) }), tone: 'info' };
}

/** Stapel: vordere Karte links und groß, die anderen dahinter. */
function pile(v: View, r: Rect, s: SelfState, ids: readonly number[], label: string, color: string, wrong: boolean): void {
  const g = v.g;
  panel(v, r);
  g.save();
  g.strokeStyle = wrong ? badColor(v) : color;
  g.lineWidth = wrong ? 3 : 2;
  if (wrong) g.setLineDash([5, 4]);
  g.beginPath();
  g.roundRect(r.x, r.y, r.w, r.h, 10);
  g.stroke();
  g.restore();
  text(v, wrong ? `✗ ${label}` : label, r.x + 10, r.y + 18, { size: 13, weight: 700, color: wrong ? badColor(v) : color });
  cardRects({ x: r.x + 10, y: r.y + 28, w: r.w - 20, h: r.h - 38 }, ids.length, v.compact ? 36 : 58, 5, true).forEach((c, k) => drawCard1(v, c, cardLabel(s.input, ids[k]!), { color, strong: k === 0, faded: k > 0 }));
}

/** Ganze Liste in einer Zeile, der aktuelle Teil hervorgehoben. */
function overview(v: View, r: Rect, s: SelfState): void {
  const { play: p, input } = s;
  const job = p.jobs[p.at];
  heading(v, v.tr('hList'), r.x, r.y + 10);
  cardRects({ x: r.x, y: r.y + 18, w: r.w, h: 34 }, p.f.length, 46, 5, true).forEach((c, k) => {
    const left = job && k >= job.lo && k <= job.mid;
    const right = job && k > job.mid && k <= job.hi;
    drawCard1(v, c, cardLabel(input, p.f[k]!), { color: p.done ? okColor(v) : left ? mainColor(v) : right ? deepColor(v) : undefined, strong: Boolean(left || right), faded: !p.done && !left && !right });
  });
}

export function drawSelf(v: View, r: Rect, s: SelfState): void {
  const { play: p, input } = s;
  const wide = !v.compact;
  const whole = s.task === 'ganz';
  titleRow(v, v.tr('hTitle'), r.w, p.done ? '' : whole ? v.tr('hJob', { k: p.at + 1, n: p.jobs.length }) : '');
  const bottom = footer(v, r, selfMessage(v, s));
  const lw = wide ? r.w - 230 : r.w - 16;
  let y = 36;
  if (whole) {
    overview(v, { x: 8, y, w: lw, h: 52 }, s);
    y += 62;
  }
  const h = wide ? 104 : 88;
  const half = (lw - 10) / 2;
  const job = p.jobs[p.at];
  if (job) {
    const zones: [Side, Rect, number[], string][] = [
      ['L', { x: 8, y, w: half, h }, p.f.slice(p.i, job.mid + 1), mainColor(v)],
      ['R', { x: 18 + half, y, w: half, h }, p.f.slice(p.k, job.hi + 1), deepColor(v)],
    ];
    for (const [side, z, ids, color] of zones) {
      pile(v, z, s, ids, v.tr(side === 'L' ? 'hLeft' : 'hRight'), color, s.bad === side);
      v.hit(`side-${side}`, z, v.tr(side === 'L' ? 'hTakeL' : 'hTakeR', { a: cardLabel(input, ids[0]!) }));
    }
    y += h + 10;
    // Neue Liste c mit freien Plätzen
    const size = job.hi - job.lo + 1;
    panel(v, { x: 8, y, w: lw, h });
    text(v, v.tr('hOut'), 18, y + 18, { size: 13, weight: 700, color: warmColor(v) });
    cardRects({ x: 18, y: y + 28, w: lw - 20, h: h - 38 }, size, wide ? 58 : 36, 5, true).forEach((c, k) => {
      const id = p.c[k];
      if (id !== undefined) drawCard1(v, c, cardLabel(input, id), { color: warmColor(v), strong: k === p.c.length - 1 });
      else {
        v.g.save();
        v.g.strokeStyle = withAlpha(v.th.text, 0.3);
        v.g.setLineDash([3, 3]);
        v.g.strokeRect(c.x, c.y, c.w, c.h);
        v.g.restore();
      }
    });
    y += h + 10;
  } else if (!whole) {
    panel(v, { x: 8, y, w: lw, h });
    text(v, v.tr('hOutDone'), 18, y + 18, { size: 13, weight: 700, color: okColor(v) });
    cardRects({ x: 18, y: y + 28, w: lw - 20, h: h - 38 }, p.f.length, 58, 5, true).forEach((c, k) => drawCard1(v, c, cardLabel(input, p.f[k]!), { color: okColor(v), strong: true }));
    y += h + 10;
  }
  const box = [
    { label: v.tr('stCmp'), value: String(p.cmp), color: badColor(v) },
    { label: v.tr('hErrors'), value: String(s.errors) },
  ];
  if (wide) {
    const x = lw + 22;
    const w = r.w - x - 8;
    drawTile(v, { x, y: 36, w, h: 180 }, 'stapel', v.tr('tPiles'));
    drawTile(v, { x, y: 228, w, h: bottom - 228 }, 'reissverschluss', v.tr('tZip'));
    heading(v, v.tr('hRule'), 8, y + 12);
    paragraph(v, v.tr('hRuleText'), 8, y + 18, lw * 0.56, { size: 13.5, maxLines: 5 });
    stats(v, { x: 8 + lw * 0.62, y, w: lw * 0.38, h: Math.min(62, bottom - y) }, box);
    return;
  }
  stats(v, { x: 8, y, w: lw, h: 50 }, box);
  y += 58;
  if (bottom - y > 76) drawTile(v, { x: 8, y, w: lw, h: bottom - y }, p.done ? 'reissverschluss' : 'stapel', bottom - y > 110 ? v.tr(p.done ? 'tZip' : 'tPiles') : '');
}
