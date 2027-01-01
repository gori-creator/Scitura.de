/**
 * Ansicht „Verboten“: beide Eingänge gleichzeitig aktiv und dann loslassen.
 * Was übrig bleibt, hängt von der Reihenfolge und vom Tempo der Gatter ab.
 */
import type { Rect } from '../../../sim-core';
import { card, heading, paragraph, QN, RN, SN, wrap, type View } from './common';
import { drawDiagram, type DiagramRow } from './diagram';
import { FORBIDDEN_STEPS, forbiddenOut, forbiddenRun, PRESS_AT, RELEASE_AT, type ForbiddenRun, type GateKind, type Release, type Speed } from './model';
import { chipRow } from './parts';
import { drawLatch } from './schematic';
import { tileRow } from './tiles';

export interface ForbiddenState {
  kind: GateKind;
  before: '0' | '1';
  release: Release;
  speed: Speed;
  t: number;
}

export const forbiddenTime = (t: number): number => Math.max(0, Math.min(Math.floor(t), FORBIDDEN_STEPS));

export const runOf = (s: ForbiddenState): ForbiddenRun => forbiddenRun(s.kind, s.before, s.release, s.speed);

/** Satz zur aktuellen Zeit (auch für Bildschirmleser). */
export function forbiddenSentence(v: Pick<View, 'tr' | 'hidden' | 'blocked'>, s: ForbiddenState): string {
  if (v.hidden) return v.tr(v.blocked ? 'locked' : 'fbAsk');
  const run = runOf(s);
  const t = forbiddenTime(s.t);
  const x = forbiddenOut(s.kind);
  if (t <= PRESS_AT) return v.tr('fbStored', { q: s.before });
  if (t <= RELEASE_AT) return v.tr('fbBoth', { x });
  if (t < FORBIDDEN_STEPS) return v.tr('fbReleasing');
  if (run.osc) return v.tr('fbOsc');
  const q = run.end.q;
  if (s.release !== 'beide') return v.tr(s.release === 's' ? 'fbLastR' : 'fbLastS', { q, s: s.kind === 'nand' ? SN : 'S', r: s.kind === 'nand' ? RN : 'R' });
  return v.tr(s.speed === 'oben' ? 'fbFastUp' : 'fbFastDown', { q });
}

function rows(v: View, run: ForbiddenRun, kind: GateKind): DiagramRow[] {
  const th = v.th;
  const nand = kind === 'nand';
  const rest = forbiddenOut(kind);
  // Beide Ausgänge gleich während beide Eingänge aktiv: als „verboten“ markieren
  const mark = (x: 0 | 1, t: number) => (run.trace[t]!.q === run.trace[t]!.n && x === rest && t > PRESS_AT ? ('v' as const) : x);
  return [
    { label: nand ? SN : 'S', values: run.s, color: th.series[3]! },
    { label: nand ? RN : 'R', values: run.r, color: th.series[3]!, rule: true },
    { label: 'Q', values: run.trace.map((p, t) => mark(p.q, t)), color: th.series[0]!, veil: v.hidden },
    { label: QN, values: run.trace.map((p, t) => mark(p.n, t)), color: th.series[4]!, veil: v.hidden },
  ];
}

export function drawForbiddenView(v: View, r: Rect, s: ForbiddenState): void {
  const pad = 8;
  const run = runOf(s);
  const t = forbiddenTime(s.t);
  const now = run.trace[t]!;
  const before = run.trace[Math.max(0, t - 1)]!;
  const schematic = (rr: Rect) =>
    drawLatch(v, rr, {
      kind: s.kind,
      s: run.s[t]!,
      r: run.r[t]!,
      out: now,
      speed: s.speed,
      active: t > 0 ? { upper: now.q !== before.q, lower: now.n !== before.n } : undefined,
    });
  const nand = s.kind === 'nand';
  const S = nand ? SN : 'S';
  const R = nand ? RN : 'R';
  const releaseRow = (cr: Rect) =>
    chipRow(
      v,
      cr,
      [
        { id: 'rel-beide', label: v.tr('relBoth'), active: s.release === 'beide' },
        { id: 'rel-s', label: v.tr('relFirst', { n: S }), active: s.release === 's' },
        { id: 'rel-r', label: v.tr('relFirst', { n: R }), active: s.release === 'r' },
      ],
      12.5,
    );
  const speedRow = (cr: Rect) =>
    chipRow(
      v,
      cr,
      [
        { id: 'w-gleich', label: v.tr('speedSame'), active: s.speed === 'gleich' },
        { id: 'w-oben', label: v.tr('speedUp'), active: s.speed === 'oben' },
        { id: 'w-unten', label: v.tr('speedDown'), active: s.speed === 'unten' },
      ],
      12.5,
    );
  const diagram = (rr: Rect) => drawDiagram(v, rr, { rows: rows(v, run, s.kind), count: FORBIDDEN_STEPS + 1, now: t, tick: (i) => String(i), timeTap: true, labelW: 26, maxRow: 64 });
  const sentence = forbiddenSentence(v, s);
  const bad = !v.hidden && ((t > PRESS_AT && t <= RELEASE_AT) || (t === FORBIDDEN_STEPS && run.osc));
  const color = bad ? v.th.series[1]! : v.th.text;
  const tiles = [
    { key: 'wippe', caption: v.tr('capSeesaw') },
    { key: 'brett', caption: v.tr('capBoard') },
  ] as const;

  if (v.compact) {
    const x = r.x + pad;
    const w = r.w - 2 * pad;
    let y = r.y + pad;
    heading(v, v.tr('relHead'), x, y + 11);
    y += 16;
    releaseRow({ x, y, w, h: 40 });
    y += 46;
    heading(v, v.tr('speedHead'), x, y + 11);
    y += 16;
    speedRow({ x, y, w, h: 40 });
    y += 46;
    const sh = Math.min(210, (w * 232) / 340);
    schematic({ x, y, w, h: sh });
    y += sh + 4;
    diagram({ x, y, w, h: 160 });
    y += 166;
    y += paragraph(v, sentence, x, y, w, { size: 13.5, weight: 700, maxLines: 4, color }) + 4;
    const free = r.y + r.h - pad - y;
    if (free > 40) y += paragraph(v, v.tr('fbModel'), x, y, w, { size: 12, color: v.th.muted, maxLines: Math.floor(free / 17) }) + 8;
    tileRow(v, { x, y, w, h: r.y + r.h - pad - y }, tiles, 130);
    return;
  }

  const left: Rect = { x: r.x + pad, y: r.y + pad, w: (r.w - 3 * pad) * 0.43, h: r.h - 2 * pad };
  const right: Rect = { x: left.x + left.w + pad, y: left.y, w: r.w - 3 * pad - left.w, h: left.h };
  card(v, left, v.th.series[1]);
  card(v, right);
  let x = left.x + 12;
  let w = left.w - 24;
  let y = left.y + 10;
  const sh = Math.min(220, (w * 232) / 340);
  schematic({ x, y, w, h: sh });
  y += sh + 8;
  heading(v, v.tr('relHead'), x, y + 11);
  y += 16;
  releaseRow({ x, y, w, h: 32 });
  y += 38;
  heading(v, v.tr('speedHead'), x, y + 11);
  y += 16;
  speedRow({ x, y, w, h: 32 });
  y += 40;
  tileRow(v, { x, y, w, h: left.y + left.h - 8 - y }, tiles, 130);

  x = right.x + 12;
  w = right.w - 24;
  y = right.y + 12;
  heading(v, v.tr('diagramTime'), x, y + 11);
  y += 18;
  // Das Diagramm gibt nach, damit Satz und Modellhinweis in die Karte passen
  const need = wrap(v, sentence, w, 15, 700).length * 21 + wrap(v, v.tr('fbModel'), w, 12.5).length * 18 + 36;
  const dh = Math.max(160, Math.min(300, right.y + right.h - y - need));
  diagram({ x, y, w, h: dh });
  y += dh + 12;
  y += paragraph(v, sentence, x, y, w, { size: 15, weight: 700, maxLines: 4, color }) + 10;
  y += paragraph(v, v.tr('fbModel'), x, y, w, { size: 12.5, color: v.th.muted, maxLines: 5 }) + 6;
}
