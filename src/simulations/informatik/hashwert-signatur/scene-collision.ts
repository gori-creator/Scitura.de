/**
 * Ansicht „Kollisionen“: Schubfächer (ein Kästchen je Hashwert-Bereich), die
 * zuletzt berechneten Werte und die erwartete Zahl der Versuche je Bitbreite.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, paragraph, text, title, type Tone, type View } from './common';
import { expectedTries, hex, MAX_TARGET_BITS, sample, search, SEARCH_BITS, targetText, toyHash, type SearchKind } from './model';
import { drawTile } from './tiles';

export interface CollisionState {
  kind: SearchKind;
  bits: number;
  seed: number;
  /** Zahl der bisher berechneten Probetexte. */
  k: number;
  hidden: boolean;
}

/** Bei der Suche zu einem festen Text sind nur Breiten bis MAX_TARGET_BITS erlaubt. */
export const usableBits = (kind: SearchKind, bits: number): number => (kind === 'ziel' ? Math.min(bits, MAX_TARGET_BITS) : bits);
export const searchLength = (s: Omit<CollisionState, 'k' | 'hidden'>): number => search(s.kind, s.bits, s.seed).tries;

export function collisionMessage(v: Pick<View, 'tr' | 'lang' | 'fmt'>, s: CollisionState): { text: string; tone: Tone } {
  const res = search(s.kind, s.bits, s.seed);
  if (s.k < res.tries) return { text: v.tr(s.k === 1 ? 'cOne' : 'cMany', { n: v.fmt.num(s.k), k: s.bits }), tone: 'info' };
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  return { text: v.tr(s.kind === 'paar' ? 'cFound' : 'cFoundTarget', { n: v.fmt.num(res.tries), a: res.a, b: res.b, h: hex(res.hash, s.bits) }), tone: 'ok' };
}

const COLS = 16;
/** Kästchen je Hashwert (obere 8 Bit). */
const bucket = (hash: number, bits: number) => (bits >= 8 ? hash >>> (bits - 8) : hash);

const counts = new Map<string, number[]>();
/** Fächer der ersten k Probetexte (mit Zwischenspeicher). */
function filled(s: CollisionState): number[] {
  const key = `${s.kind}:${s.bits}:${s.seed}:${s.k}`;
  let c = counts.get(key);
  if (!c) {
    c = new Array<number>(COLS * COLS).fill(0);
    if (s.kind === 'ziel') c[bucket(toyHash(targetText(s.seed), s.bits), s.bits)]!++;
    for (let i = 1; i <= s.k; i++) c[bucket(toyHash(sample(s.seed, i), s.bits), s.bits)]!++;
    if (counts.size > 40) counts.clear();
    counts.set(key, c);
  }
  return c;
}

function grid(v: View, x: number, y: number, size: number, s: CollisionState, done: boolean): void {
  const g = v.g;
  const cell = size / COLS;
  const c = filled(s);
  const res = search(s.kind, s.bits, s.seed);
  const hit = done ? bucket(res.hash, s.bits) : -1;
  const most = Math.max(2, ...c);
  for (let i = 0; i < COLS * COLS; i++) {
    const cx = x + (i % COLS) * cell;
    const cy = y + Math.floor(i / COLS) * cell;
    g.save();
    g.fillStyle = c[i] ? withAlpha(v.th.series[0]!, 0.25 + (0.75 * c[i]!) / most) : withAlpha(v.th.text, v.th.dark ? 0.08 : 0.05);
    g.fillRect(cx + 0.5, cy + 0.5, cell - 1, cell - 1);
    g.restore();
  }
  if (hit >= 0) {
    const cx = x + (hit % COLS) * cell;
    const cy = y + Math.floor(hit / COLS) * cell;
    g.save();
    g.fillStyle = v.th.series[1]!;
    g.fillRect(cx, cy, cell, cell);
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.strokeRect(cx - 3, cy - 3, cell + 6, cell + 6);
    g.restore();
  }
}

/** Zuletzt berechnete Texte mit Hashwert; gibt die Höhe zurück. */
function recent(v: View, x: number, y: number, w: number, s: CollisionState, done: boolean, rows: number): number {
  const res = search(s.kind, s.bits, s.seed);
  let h = 0;
  const line = (label: string, value: string, mark: boolean) => {
    if (mark) {
      const g = v.g;
      g.save();
      roundRect(g, x - 4, y + h, w + 8, 19, 5);
      g.fillStyle = withAlpha(v.th.series[1]!, v.th.dark ? 0.3 : 0.16);
      g.fill();
      g.restore();
    }
    text(v, label, x, y + h + 14, { size: 13, mono: true, weight: mark ? 700 : 400 });
    text(v, value, x + w, y + h + 14, { size: 13, mono: true, align: 'right', weight: mark ? 700 : 400 });
    h += 20;
  };
  if (s.kind === 'ziel') {
    line(targetText(s.seed), hex(res.hash, s.bits), done);
    h += 4;
  }
  if (done && s.kind === 'paar') line(res.a, hex(res.hash, s.bits), true);
  for (let i = Math.max(1, s.k - rows + 1); i <= s.k; i++) {
    const t = sample(s.seed, i);
    const mark = done && i === res.tries;
    line(t, s.hidden && i === res.tries ? '?' : hex(toyHash(t, s.bits), s.bits), mark);
  }
  return h;
}

/** Balken: erwartete Versuche je Bitbreite, logarithmisch. */
function bars(v: View, x: number, y: number, w: number, s: CollisionState, rowH: number): number {
  text(v, v.tr(s.kind === 'paar' ? 'cBars' : 'cBarsTarget'), x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  let h = 18;
  const max = Math.log(expectedTries(s.kind, SEARCH_BITS[SEARCH_BITS.length - 1]!));
  for (const bits of SEARCH_BITS) {
    const t = expectedTries(s.kind, bits);
    const on = bits === s.bits;
    const full = w - 52 - 92;
    const len = Math.max(4, (Math.log(t) / max) * full);
    text(v, v.tr('cBit', { k: bits }), x, y + h + rowH - 6, { size: 12.5, weight: on ? 700 : 400 });
    const g = v.g;
    g.save();
    roundRect(g, x + 52, y + h + 3, len, rowH - 6, 4);
    g.fillStyle = withAlpha(v.th.series[0]!, on ? 0.85 : 0.35);
    g.fill();
    g.restore();
    const num = v.tr('cAbout', { n: v.fmt.num(bits >= 16 && s.kind === 'ziel' ? t : Math.round(t)) });
    text(v, num, x + 52 + len + 6, y + h + rowH - 6, { size: 12.5, weight: on ? 700 : 400, mono: false });
    h += rowH;
  }
  return h;
}

export function drawCollision(v: View, r: Rect, s: CollisionState): void {
  const res = search(s.kind, s.bits, s.seed);
  const done = s.k >= res.tries && !s.hidden;
  const x = 8;
  let y = title(v, r, v.tr(s.kind === 'paar' ? 'cTitle' : 'cTitleTarget'), v.tr('cCount', { n: v.fmt.num(s.k) }));
  const m = collisionMessage(v, s);
  if (!v.compact) {
    const size = Math.min(304, r.h - y - 56);
    grid(v, x + 4, y + 4, size, s, done);
    paragraph(v, v.tr(s.bits > 8 ? 'cCellMany' : 'cCellOne', { n: v.fmt.num(2 ** Math.max(0, s.bits - 8)) }), x, y + size + 10, size + 8, { size: 12, color: v.th.muted, maxLines: 2 });
    const rx = x + size + 30;
    const rw = r.w - 8 - rx;
    let ry = y;
    // Am Anfang stehen erst wenige Texte da; Bild und Unterschrift brauchen trotzdem ihren Platz
    ry += Math.max(142, recent(v, rx, ry, 250, s, done, 5)) + 8;
    const tileW = rw - 264;
    if (tileW > 90) drawTile(v, { x: rx + 264, y, w: tileW, h: ry - y - 8 }, 'torte', v.tr('tileCake'));
    ry += banner(v, rx, ry, rw, m.text, m.tone, 92) + 10;
    if (r.h - ry > 18 + 5 * 15) bars(v, rx, ry, rw, s, Math.min(32, Math.floor((r.h - ry - 22) / 5)));
    return;
  }
  const size = Math.min(208, r.w - 140);
  grid(v, x + 2, y + 4, size, s, done);
  drawTile(v, { x: x + size + 14, y: y + 4, w: r.w - 16 - size - 14, h: size }, 'torte', v.tr('tileCake'));
  y += size + 10;
  y += paragraph(v, v.tr(s.bits > 8 ? 'cCellMany' : 'cCellOne', { n: v.fmt.num(2 ** Math.max(0, s.bits - 8)) }), x, y, r.w - 16, { size: 12, color: v.th.muted, maxLines: 2 }) + 4;
  y += recent(v, x + 4, y, r.w - 24, s, done, 3) + 6;
  y += banner(v, x, y, r.w - 16, m.text, m.tone, 80) + 8;
  if (r.h - y > 18 + 5 * 15) bars(v, x, y, r.w - 16, s, Math.min(22, Math.floor((r.h - y - 20) / 5)));
}
