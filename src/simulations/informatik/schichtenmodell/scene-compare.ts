/**
 * Ansicht „TCP gegen UDP“: dieselbe Verlustfolge, zwei Übertragungen; darunter
 * die Wahl für eine Anwendung mit Begründung.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, banner, box, chip, infoColor, okColor, paragraph, text, type View } from './common';
import { type Comparison, type Run, type Transport, type UseDef } from './model';
import { maybeTile, type ImageKey } from './tiles';

export interface CompareState {
  use: UseDef;
  result: Comparison;
  percent: number;
  seed: number;
  /** Deine Wahl oder leer. */
  choice: '' | Transport;
  hidden: boolean;
}

export type CellState = 'ok' | 'late' | 'lost';

export function cellState(run: Run, late: readonly number[], n: number): CellState {
  if (!run.delivered.some((d) => d.n === n)) return 'lost';
  return late.includes(n) ? 'late' : 'ok';
}

export function compareMessage(v: Pick<View, 'tr' | 'lang'>, s: CompareState): { text: string; tone: 'info' | 'ok' | 'no' } {
  if (s.hidden) return { text: v.tr('cHidden'), tone: 'info' };
  if (!s.choice) return { text: v.tr('cAsk', { u: s.use.name[v.lang] }), tone: 'info' };
  const ok = s.choice === s.use.best;
  return { text: `${v.tr(ok ? 'cRight' : 'cWrong', { p: s.use.best.toUpperCase() })} ${s.use.why[v.lang]}`, tone: ok ? 'ok' : 'no' };
}

export function summary(v: Pick<View, 'tr'>, run: Run, late: readonly number[], count: number, deadline: boolean): string {
  const parts = [v.tr('cArrived', { k: run.delivered.length, n: count })];
  if (deadline) parts.push(v.tr('cLate', { k: late.length }));
  parts.push(run.delivered.length ? v.tr('cTime', { t: run.end }) : v.tr('cNothing'), v.tr('cAgain', { k: run.retransmits }));
  return parts.join(' · ');
}

function runBlock(v: View, x: number, y: number, w: number, s: CompareState, kind: Transport, maxEnd: number): number {
  const y0 = y;
  const run = kind === 'tcp' ? s.result.tcp : s.result.udp;
  const late = kind === 'tcp' ? s.result.lateTcp : s.result.lateUdp;
  const col = kind === 'tcp' ? infoColor(v) : v.th.series[4]!;
  text(v, v.tr(kind === 'tcp' ? 'cTcpHead' : 'cUdpHead'), x, y + 14, { size: 13.5, weight: 700, color: col });
  y += 22;
  const count = s.use.count;
  const perRow = Math.min(count, w < 420 ? 5 : 10);
  const gap = 4;
  const cw = Math.min(64, (w - gap * (perRow - 1)) / perRow);
  for (let n = 1; n <= count; n++) {
    const rr: Rect = { x: x + ((n - 1) % perRow) * (cw + gap), y: y + Math.floor((n - 1) / perRow) * 40, w: cw, h: 36 };
    const st = cellState(run, late, n);
    const c = s.hidden ? v.th.text : st === 'ok' ? okColor(v) : st === 'late' ? v.th.series[3]! : badColor(v);
    box(v, rr, { fill: s.hidden ? undefined : c, alpha: 0.2, stroke: s.hidden ? withAlpha(v.th.text, 0.3) : c, dash: st === 'ok' || s.hidden ? [] : st === 'late' ? [6, 3] : [2, 3] });
    text(v, String(n), rr.x + rr.w / 2, rr.y + 11, { size: 13, weight: 700, align: 'center', base: 'middle' });
    text(v, s.hidden ? '?' : st === 'ok' ? '✓' : st === 'late' ? v.tr('cellLate') : '✗', rr.x + rr.w / 2, rr.y + 26, { size: 12, align: 'center', base: 'middle' });
  }
  y += Math.ceil(count / perRow) * 40 + 2;
  y += paragraph(v, s.hidden ? '?' : summary(v, run, late, count, s.use.deadline !== null), x, y, w, { size: 12.5 }) + 4;
  // Dauer als Balken, beide im gleichen Maßstab
  const bw = w - 62;
  box(v, { x, y, w: bw, h: 9 }, { radius: 4 });
  if (!s.hidden && maxEnd > 0) box(v, { x, y, w: Math.max(6, (bw * run.end) / maxEnd), h: 9 }, { radius: 4, fill: col, alpha: 0.85, stroke: col });
  text(v, s.hidden ? '? ms' : `${run.end} ms`, x + w, y + 9, { size: 12, align: 'right', weight: 700 });
  return y + 16 - y0;
}

const USE_IMAGE: Record<string, ImageKey> = { datei: 'paket', anruf: 'dosentelefon', spiel: 'megafon', dns: 'telefonbuch' };

export function drawCompare(v: View, r: Rect, s: CompareState): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  let y = 6;
  y += paragraph(v, `${v.tr('cTitle')}: ${s.use.name[v.lang]}`, x, y, w, { size: v.compact ? 14.5 : 16, weight: 700 }) + 2;
  y += paragraph(v, v.tr('cSame', { p: s.percent, s: s.seed, l: s.hidden ? '?' : s.result.lost.length ? v.tr('lostList', { k: s.result.lost.length, l: s.result.lost.join(', ') }) : v.tr('none') }), x, y, w, { size: 12.5, color: v.th.muted }) + 8;
  const maxEnd = Math.max(s.result.tcp.end, s.result.udp.end);
  if (v.compact) {
    y += runBlock(v, x, y, w, s, 'tcp', maxEnd) + 10;
    y += runBlock(v, x, y, w, s, 'udp', maxEnd) + 8;
  } else {
    const half = (w - 24) / 2;
    const a = runBlock(v, x, y, half, s, 'tcp', maxEnd);
    const b = runBlock(v, x + half + 24, y, half, s, 'udp', maxEnd);
    y += Math.max(a, b) + 14;
  }
  if (s.use.deadline !== null && !s.hidden) y += paragraph(v, v.tr('cDeadline', { d: s.use.deadline }), x, y, w, { size: 12.5, color: v.th.muted }) + 8;
  text(v, v.tr('cChoose'), x, y + 14, { size: 13.5, weight: 700 });
  y += 20;
  const cw = Math.min(150, (w - 10) / 2);
  (['tcp', 'udp'] as const).forEach((t, i) => {
    const rr: Rect = { x: x + i * (cw + 10), y, w: cw, h: 40 };
    const mark = s.choice === t && !s.hidden ? (t === s.use.best ? 'ok' : 'no') : null;
    chip(v, rr, t.toUpperCase(), { active: s.choice === t, mark });
    v.hit(`wa-${t}`, rr, v.tr('cPick', { p: t.toUpperCase() }));
  });
  y += 48;
  const m = compareMessage(v, s);
  y += banner(v, x, y, w, m.text, m.tone) + 10;
  const room = r.h - y - 8;
  if (room > 70) maybeTile(v, { x: x + (w - Math.min(w, 260)) / 2, y, w: Math.min(w, 260), h: Math.min(150, room) }, USE_IMAGE[s.use.id]!, s.hidden ? '' : v.tr(`cap_${s.use.id}`), 90);
}
