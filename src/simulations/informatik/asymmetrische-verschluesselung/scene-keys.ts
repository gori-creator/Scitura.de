/**
 * Schloss-Prinzip, Teil „Schlüssel ausprobieren“: Mit einem der vier Schlüssel
 * verschließen und testen, welcher wieder öffnet und wer das kann.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { heading, text, type View } from './common';
import { NAMES, openers, opens, partner, PEOPLE, TRY_KEYS } from './model';
import { arrow, banner, drawBox, drawKeyRef, drawNote, keyColor, keyLabel, readerRow, type Tone } from './scene-parts';
import { drawTile } from './tiles';

export interface TryState {
  /** Index in TRY_KEYS: damit verschlossen. */
  lock: number;
  /** Index des probierten Schlüssels oder `null`. */
  open: number | null;
  hidden: boolean;
}

export function tryMessage(v: Pick<View, 'tr'>, s: TryState): { text: string; tone: Tone } {
  const lock = TRY_KEYS[s.lock]!;
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  if (s.open === null) return { text: v.tr('tStart'), tone: 'info' };
  const open = TRY_KEYS[s.open]!;
  if (!opens(lock, open)) return { text: v.tr(s.lock === s.open ? 'tSame' : 'tNo', { k: keyLabel(v, open), l: keyLabel(v, lock) }), tone: 'no' };
  if (lock.type === 'priv') return { text: v.tr('tPriv', { p: NAMES[lock.owner] }), tone: 'info' };
  return { text: v.tr('tYes', { k: keyLabel(v, partner(lock)), p: lock.type === 'pub' ? NAMES[lock.owner] : '' }), tone: 'ok' };
}

export function drawTry(v: View, r: Rect, s: TryState): void {
  const x = 8;
  const w = r.w - 16;
  let y = 6;
  text(v, v.tr('tTitle'), x, y + 15, { size: v.compact ? 14 : 16, weight: 700 });
  y += 28;
  const lock = TRY_KEYS[s.lock]!;
  const cols = v.compact ? 2 : 4;
  const gap = 8;
  const cw = (w - gap * (cols - 1)) / cols;
  const ch = v.compact ? 48 : 58;
  const keyRow = (prefix: 'lock' | 'open', active: number | null, label: string, say: string) => {
    heading(v, label, x, y + 12);
    y += 19;
    TRY_KEYS.forEach((k, i) => {
      const cell: Rect = { x: x + (i % cols) * (cw + gap), y: y + Math.floor(i / cols) * (ch + gap), w: cw, h: ch };
      keyButton(v, cell, i, i === active, prefix === 'open' && active === i && !s.hidden ? opens(lock, k) : null);
      v.hit(`${prefix}${i}`, cell, v.tr(say, { k: keyLabel(v, k) }));
    });
    y += Math.ceil(TRY_KEYS.length / cols) * (ch + gap);
  };
  keyRow('lock', s.lock, v.tr('tLock'), 'tLockSay');
  // Nachricht → Kiste → geöffnet?
  const my = y + 34;
  const cx = r.w / 2;
  const span = v.compact ? 118 : 210;
  drawNote(v, cx - span, my, 42);
  arrow(v, cx - span + 28, my, cx - 34, my, v.th.muted);
  drawKeyRef(v, lock, cx - span / 2, my - 18, 22);
  drawBox(v, cx, my, 54, keyColor(v, partner(lock)));
  arrow(v, cx + 34, my, cx + span - 28, my, v.th.muted, { dash: s.open === null });
  const ok = s.open !== null && !s.hidden && opens(lock, TRY_KEYS[s.open]!);
  if (s.open !== null) drawKeyRef(v, TRY_KEYS[s.open]!, cx + span / 2, my - 18, 22);
  if (ok) drawNote(v, cx + span, my, 42);
  else text(v, s.open === null || s.hidden ? '?' : '✗', cx + span, my, { size: 30, weight: 700, align: 'center', base: 'middle', color: s.open === null || s.hidden ? v.th.muted : v.th.series[1]! });
  y += 74;
  keyRow('open', s.open, v.tr('tOpen'), 'tOpenSay');
  y += 2;
  y += readerRow(v, x, y, w, v.tr('tWho'), s.hidden || s.open === null ? null : openers(lock), PEOPLE) + 8;
  const msg = tryMessage(v, s);
  if (v.compact) {
    y += banner(v, x, y, w, msg.text, msg.tone) + 8;
    if (r.h - y > 80) drawTile(v, { x, y, w, h: r.h - y - 4 }, 'briefkasten', v.tr('tileMailbox'));
    return;
  }
  const tw = 210;
  if (r.h - y > 60) drawTile(v, { x, y, w: tw, h: r.h - y - 4 }, 'briefkasten');
  banner(v, x + tw + 12, y, w - tw - 12, msg.text, msg.tone, Math.min(80, r.h - y - 4));
}

function keyButton(v: View, r: Rect, i: number, active: boolean, ok: boolean | null): void {
  const k = TRY_KEYS[i]!;
  const col = keyColor(v, k);
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = withAlpha(col, active ? (v.th.dark ? 0.34 : 0.2) : 0.06);
  g.fill();
  g.strokeStyle = active ? col : withAlpha(v.th.text, 0.25);
  g.lineWidth = active ? 2.5 : 1;
  g.stroke();
  g.restore();
  drawKeyRef(v, k, r.x + 21, r.y + r.h / 2, 26);
  const [a, b] = v.tr(k.type === 'pub' ? 'kPub2' : 'kPriv2', { p: k.type === 'sym' ? '' : NAMES[k.owner] }).split('|');
  text(v, a!, r.x + 40, r.y + r.h / 2 - 8, { size: 13, weight: 700, base: 'middle' });
  text(v, b ?? '', r.x + 40, r.y + r.h / 2 + 9, { size: 12, base: 'middle', color: v.th.muted });
  if (ok !== null) text(v, ok ? '✓' : '✗', r.x + r.w - 14, r.y + r.h / 2 + 9, { size: 18, weight: 700, align: 'center', base: 'middle', color: v.th.series[ok ? 2 : 1]! });
}
