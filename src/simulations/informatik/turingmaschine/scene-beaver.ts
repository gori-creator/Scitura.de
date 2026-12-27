/**
 * Ansicht „Busy Beaver“: eine Rekordmaschine (oder die eigene) läuft auf
 * leerem Band; dazu Zähler, Band-Zeit-Bild und die bekannten Höchstwerte.
 */
import type { Rect } from '../../../sim-core';
import { banner, card, paragraph, text, type Tone, type View } from './common';
import type { BeaverScore } from './judge';
import { RECORDS, type Beaver } from './machines';
import { readAt, ruleFor, type Config, type Machine, type Run } from './model';
import { onesText, stepsText } from './scene-learn';
import { drawHistory, drawTable, drawTape, tableHeight } from './tape';
import { drawTile } from './tiles';

export interface BeaverView {
  m: Machine;
  /** Rekordmaschine oder `null` beim eigenen Biber. */
  beaver: Beaver | null;
  own: BeaverScore | null;
  run: Run;
  config: Config;
  k: number;
  headAt: number;
  centre: number;
  hidden: boolean;
}

export const onesOf = (c: Pick<Config, 'tape'>): number => [...c.tape].filter((s) => s === '1').length;

export function beaverMessage(v: Pick<View, 'tr'>, s: Pick<BeaverView, 'run' | 'config' | 'k' | 'hidden'>): { text: string; tone: Tone } {
  const last = s.run.steps.length - 1;
  const r = s.run.result;
  if (s.k < last) return { text: v.tr('bvRun', { k: s.k, e: onesText(v, onesOf(s.config)) }), tone: 'plain' };
  if (!r.halted) return { text: v.tr('bvLimit', { k: r.count }), tone: 'plain' };
  return { text: s.hidden ? v.tr('hiddenResult') : v.tr(r.count === 1 ? 'bvHalt1' : 'bvHalt', { k: r.count, e: onesText(v, onesOf(r.last)) }), tone: 'ok' };
}

export function ownText(v: Pick<View, 'tr'>, own: BeaverScore, hidden = false): string[] {
  if (own.kind === 'shape') return [v.tr('bvShape')];
  if (own.kind === 'limit') return [v.tr('bvLimit', { k: own.limit })];
  return [v.tr(own.n === 1 ? 'bvScore1' : 'bvScore', { n: own.n, s: stepsText(v, hidden ? '?' : own.steps), e: onesText(v, hidden ? '?' : own.ones) }), ...(own.record ? [v.tr('bvVs', { n: own.n, s: own.record.steps, e: own.record.ones })] : [])];
}

function table(v: View, x: number, y: number, w: number, s: BeaverView, rowH: number): number {
  const c = s.config;
  const read = readAt(c, c.head);
  return drawTable(v, x, y, w, s.m, { next: ruleFor(s.m, c.q, read) ? { q: c.q, symbol: read } : null, row: c.q, rowH });
}

function records(v: View, r: Rect, s: BeaverView): void {
  card(v, r, v.th.series[2]);
  const own = s.beaver === null && s.own;
  text(v, v.tr(own ? 'bvOwn' : 'bvKnown'), r.x + 12, r.y + 20, { size: 13.5, weight: 700 });
  const lines = own
    ? ownText(v, s.own!, s.hidden)
    : Object.entries(RECORDS).map(([n, rec]) => v.tr('bvRow', { n, s: s.hidden ? '?' : rec.steps, e: s.hidden ? '?' : rec.ones }));
  let y = r.y + 26;
  for (const line of lines) {
    if (r.y + r.h - 6 - y < 14) break;
    y += paragraph(v, line, r.x + 12, y, r.w - 20, { size: own ? 13 : 12.5, maxLines: Math.max(1, Math.floor((r.y + r.h - 6 - y) / 17)) }) + 2;
  }
}

export function drawBeaver(v: View, r: Rect, s: BeaverView): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const title = v.tr('bvTitle', { t: s.beaver ? s.beaver.title[v.lang] : v.tr('bvOwn') });
  const sub = s.beaver && !s.hidden ? v.tr('bvRecord', { r: s.beaver.record[v.lang] }) : v.tr('bvIntro');
  const msg = beaverMessage(v, s);
  const counters = `${v.tr('steps')}: ${s.k}   ${v.tr('ones')}: ${onesOf(s.config)}`;
  const history = s.run.steps.map((st) => st.state);
  const tape = { centre: s.centre, headAt: s.headAt };

  if (v.compact) {
    let y = r.y + 4;
    text(v, title, x, y + 15, { size: 15, weight: 700 });
    y += 21;
    y += paragraph(v, sub, x, y, w, { size: 13, maxLines: 2 }) + 4;
    drawTape(v, { x: r.x, y, w: r.w, h: 84 }, s.m, s.config, { ...tape, cell: 34 });
    y += 90;
    text(v, counters, x, y + 13, { size: 15, weight: 700, mono: true });
    y += 20;
    y += banner(v, x, y, w, msg.text, msg.tone, 46) + 6;
    y += table(v, x, y, w, s, 24) + 8;
    const recH = 96;
    const hh = Math.max(90, r.y + r.h - y - recH - 10);
    drawHistory(v, { x, y, w, h: hh }, history, s.k);
    y += hh + 6;
    records(v, { x, y, w, h: r.y + r.h - 4 - y }, s);
    return;
  }

  let y = r.y + pad;
  text(v, title, x, y + 16, { size: 17, weight: 700 });
  text(v, counters, x + w, y + 16, { size: 17, weight: 700, mono: true, align: 'right' });
  y += 22;
  y += paragraph(v, sub, x, y, w, { size: 13, maxLines: 1 }) + 4;
  drawTape(v, { x, y, w, h: 90 }, s.m, s.config, tape);
  y += 96;
  y += banner(v, x, y, w, msg.text, msg.tone, 36) + 8;
  const left = Math.round(w * 0.42);
  const top = y;
  const rowH = 26;
  table(v, x, y, left, s, rowH);
  y += tableHeight(s.m, rowH) + 8;
  const rest = r.y + r.h - pad - y;
  const tileW = rest >= 80 ? 84 : 0;
  records(v, { x, y, w: left - (tileW ? tileW + 6 : 0), h: rest }, s);
  if (tileW) drawTile(v, { x: x + left - tileW, y, w: tileW, h: rest }, s.beaver && s.beaver.n >= 4 ? 'damm' : 'biber');
  drawHistory(v, { x: x + left + 14, y: top, w: w - left - 14, h: r.y + r.h - pad - top }, history, s.k);
}
