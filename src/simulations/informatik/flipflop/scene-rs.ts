/**
 * Ansicht „RS-Flipflop“: Schaltbild mit Rückkopplung, Umschalten Gatter für
 * Gatter, Wahrheitstafel mit „speichert“ und der Vergleich zweier Zustände
 * bei denselben Eingängen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, heading, paragraph, QN, RN, SN, text, type View } from './common';
import { actionOf, restLevel, settle, truthRows, type Before, type Bit, type GateKind, type Settled } from './model';
import { chipRow, drawTable, timeChips } from './parts';
import { drawLatch } from './schematic';
import { tileRow } from './tiles';

export interface RsState {
  kind: GateKind;
  s: Bit;
  r: Bit;
  before: Before;
  t: number;
  power: boolean;
}

export const rsResult = (s: RsState): Settled => settle(s.kind, s.before, s.s, s.r);

/** Gezeigte Zeit: nie hinter dem Ende der Veränderung. */
export function rsTime(res: Settled, t: number): number {
  return Math.max(0, Math.min(Math.floor(t), res.t));
}

/** Satz zum augenblicklichen Zustand (auch für Bildschirmleser). */
export function rsSentence(v: Pick<View, 'tr' | 'hidden' | 'blocked'>, s: RsState): string {
  if (!s.power) return v.tr('rsOff');
  if (v.hidden) return v.tr(v.blocked ? 'locked' : 'rsAsk');
  const res = rsResult(s);
  if (res.unknown) return v.tr('rsUnknown');
  const t = rsTime(res, s.t);
  if (res.osc) return v.tr('rsOsc');
  if (t < res.t) return v.tr('rsRunning', { t, end: res.t });
  const action = actionOf(s.kind, s.s, s.r);
  const q = res.end.q;
  if (action === 'forbidden') return v.tr('rsForbidden', { x: q });
  if (action === 'hold') {
    if (res.end.q === res.end.n) return v.tr('rsOsc');
    return v.tr('rsHold', { q });
  }
  return v.tr(action === 'set' ? 'rsSet' : 'rsReset');
}

function table(v: View, x: number, y: number, w: number, s: RsState): number {
  const nand = s.kind === 'nand';
  const rows = truthRows(s.kind).map((row) => {
    const current = row.s === s.s && row.r === s.r && s.power;
    const cells = v.hidden
      ? ['?', '?', '?']
      : row.action === 'set'
        ? ['1', '0', v.tr('actSet')]
        : row.action === 'reset'
          ? ['0', '1', v.tr('actReset')]
          : row.action === 'hold'
            ? [v.tr('qOld'), v.tr('qnOld'), v.tr('actHold')]
            : [nand ? '1' : '0', nand ? '1' : '0', v.tr('actForbidden')];
    return {
      cells: [String(row.s), String(row.r), ...cells],
      current,
      bad: !v.hidden && row.action === 'forbidden',
      id: `row${row.s}${row.r}`,
      label: v.tr('kRow', { s: nand ? SN : 'S', a: row.s, r: nand ? RN : 'R', b: row.r }),
    };
  });
  return drawTable(v, x, y, w, [nand ? SN : 'S', nand ? RN : 'R', 'Q', QN, v.tr('colAction')], rows, [1, 1, 1.2, 1.2, 3.2]);
}

/** Zwei Kästchen: dieselben Eingänge, zwei verschiedene Ausgänge. */
function compare(v: View, r: Rect, s: RsState): void {
  const g = v.g;
  const rest = restLevel(s.kind);
  const names = s.kind === 'nand' ? [SN, RN] : ['S', 'R'];
  const w = (r.w - 8) / 2;
  ([1, 0] as const).forEach((q, i) => {
    const x = r.x + i * (w + 8);
    const active = !v.hidden && s.power && s.s === rest && s.r === rest && s.before === String(q);
    const br: Rect = { x, y: r.y, w, h: r.h };
    g.save();
    g.fillStyle = withAlpha(v.th.series[active ? 0 : 3]!, active ? 0.16 : 0.07);
    g.fillRect(br.x, br.y, br.w, br.h);
    g.strokeStyle = active ? v.th.series[0]! : withAlpha(v.th.text, 0.25);
    g.lineWidth = active ? 2 : 1;
    g.strokeRect(br.x + 0.5, br.y + 0.5, br.w - 1, br.h - 1);
    g.restore();
    text(v, `${names[0]} = ${rest}, ${names[1]} = ${rest}`, x + w / 2, r.y + 17, { size: 12.5, mono: true, align: 'center' });
    text(v, v.hidden ? 'Q = ?' : `Q = ${q}`, x + w / 2, r.y + 38, { size: 16, weight: 700, mono: true, align: 'center' });
    v.hit(`store${q}`, br, v.tr('kStore', { q: v.hidden ? '?' : q }));
  });
}

function schematic(v: View, r: Rect, s: RsState): void {
  const res = rsResult(s);
  const t = rsTime(res, s.t);
  const now = res.trace[t]!;
  const before = res.trace[Math.max(0, t - 1)]!;
  drawLatch(v, r, {
    kind: s.kind,
    s: s.s,
    r: s.r,
    out: !s.power || res.unknown ? null : now,
    active: t > 0 ? { upper: now.q !== before.q, lower: now.n !== before.n } : undefined,
    tappable: true,
    off: !s.power,
  });
}

export function drawRsView(v: View, r: Rect, s: RsState): void {
  const pad = 8;
  const res = rsResult(s);
  const t = rsTime(res, s.t);
  const last = v.hidden ? 2 : res.osc ? res.trace.length - 1 : Math.max(res.t, 2);
  const kinds = (cr: Rect) =>
    chipRow(v, cr, [
      { id: 'g-nor', label: v.tr('norName'), active: s.kind === 'nor' },
      { id: 'g-nand', label: v.tr('nandName'), active: s.kind === 'nand' },
    ]);
  const sentence = rsSentence(v, s);
  const bad = !v.hidden && s.power && (actionOf(s.kind, s.s, s.r) === 'forbidden' || res.osc);
  const color = bad ? v.th.series[1]! : v.th.text;
  const tiles = [
    { key: 'wippschalter', caption: v.tr('capSwitch') },
    { key: 'ruftaster', caption: v.tr('capCall') },
    { key: 'klingel', caption: v.tr('capBell') },
  ] as const;
  const activeNote = v.tr(s.kind === 'nor' ? 'norActive' : 'nandActive');

  if (v.compact) {
    const x = r.x + pad;
    const w = r.w - 2 * pad;
    let y = r.y + pad;
    kinds({ x, y, w, h: 44 });
    y += 48;
    y += paragraph(v, activeNote, x, y, w, { size: 12, color: v.th.muted, maxLines: 2 }) + 2;
    const sh = Math.min(240, (w * 232) / 340 + 4);
    schematic(v, { x, y, w, h: sh }, s);
    y += sh + 4;
    if (s.power && !res.unknown) {
      timeChips(v, { x, y, w, h: 34 }, v.hidden ? -1 : t, last);
      y += 40;
    }
    y += paragraph(v, sentence, x, y, w, { size: 13.5, weight: 700, maxLines: 4, color }) + 6;
    y += table(v, x, y, w, s) + 8;
    heading(v, v.tr('compareHead'), x, y + 11);
    y += 16;
    compare(v, { x, y, w, h: 46 }, s);
    y += 54;
    tileRow(v, { x, y, w, h: r.y + r.h - pad - y }, tiles, 150);
    return;
  }

  const left: Rect = { x: r.x + pad, y: r.y + pad, w: (r.w - 3 * pad) * 0.61, h: r.h - 2 * pad };
  const right: Rect = { x: left.x + left.w + pad, y: left.y, w: r.w - 3 * pad - left.w, h: left.h };
  card(v, left, v.th.series[0]);
  card(v, right);
  const x = left.x + 14;
  const w = left.w - 28;
  kinds({ x, y: left.y + 10, w, h: 34 });
  paragraph(v, activeNote, x, left.y + 48, w, { size: 12, color: v.th.muted, maxLines: 2 });
  const statusH = 58;
  const sy = left.y + 82;
  const sh = left.h - 82 - statusH - 48;
  schematic(v, { x, y: sy, w, h: sh }, s);
  const ty = sy + sh + 6;
  if (s.power && !res.unknown) timeChips(v, { x, y: ty, w, h: 30 }, v.hidden ? -1 : t, last);
  paragraph(v, sentence, x, ty + 36, w, { size: 14, weight: 700, maxLines: 3, color });

  const rx = right.x + 12;
  const rw = right.w - 24;
  let y = right.y + 12;
  heading(v, v.tr('tableHead'), rx, y + 11);
  y += 16;
  y += table(v, rx, y, rw, s) + 10;
  heading(v, v.tr('compareHead'), rx, y + 11);
  y += 16;
  compare(v, { x: rx, y, w: rw, h: 46 }, s);
  y += 52;
  y += paragraph(v, v.tr('compareNote'), rx, y, rw, { size: 12, color: v.th.muted, maxLines: 3 }) + 8;
  tileRow(v, { x: rx, y, w: rw, h: right.y + right.h - 8 - y }, tiles.slice(0, 2));
}
