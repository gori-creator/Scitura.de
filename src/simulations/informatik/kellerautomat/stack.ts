/**
 * Der Keller als Behälter mit Scheiben (oben offen) und das Eingabeband.
 * Nur das oberste Zeichen ist hervorgehoben und „lesbar“; alles darunter ist
 * abgedunkelt, denn der Automat sieht es nicht.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { monoFont } from '../../../sim-core/info';
import { text, type View } from './common';
import { BOTTOM } from './model';

export interface StackAnim {
  /** Keller vor der letzten Änderung. */
  from: string;
  /** Fortschritt 0 … 1. */
  t: number;
}

/** Zahl gleicher Zeichen am unteren Ende (bleiben beim Übergang liegen). */
function commonBase(a: string, b: string): number {
  let n = 0;
  while (n < a.length && n < b.length && a[a.length - 1 - n] === b[b.length - 1 - n]) n++;
  return n;
}

function plate(v: View, r: Rect, sym: string, kind: 'top' | 'hidden' | 'gone', alpha = 1): void {
  const g = v.g;
  const th = v.th;
  const bottom = sym === BOTTOM;
  const accent = kind === 'gone' ? th.series[1]! : th.series[0]!;
  g.save();
  g.globalAlpha = alpha;
  roundRect(g, r.x, r.y, r.w, r.h, Math.min(10, r.h / 2));
  g.fillStyle = th.bg;
  g.fill();
  g.fillStyle = kind === 'hidden' ? withAlpha(th.text, bottom ? 0.16 : 0.08) : withAlpha(accent, th.dark ? 0.45 : 0.24);
  g.fill();
  g.strokeStyle = kind === 'hidden' ? withAlpha(th.text, 0.35) : accent;
  g.lineWidth = kind === 'hidden' ? 1 : 2.5;
  g.stroke();
  g.font = monoFont(Math.min(18, r.h * 0.72), 700);
  g.fillStyle = kind === 'hidden' ? withAlpha(th.text, 0.55) : th.text;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(sym, r.x + r.w / 2, r.y + r.h / 2 + 1);
  g.restore();
}

/** Zeichnet den Keller in `r`; unter dem Behälter steht eine Erklärung. */
export function drawStack(v: View, r: Rect, stack: string, o: { anim?: StackAnim | null; hideLower?: boolean } = {}): void {
  const g = v.g;
  const th = v.th;
  text(v, v.tr('stack'), r.x + r.w / 2, r.y + 13, { size: 13, weight: 700, align: 'center', color: th.muted });
  const captionH = 34;
  const box: Rect = { x: r.x + 4, y: r.y + 22, w: r.w - 8, h: r.h - 22 - captionH };
  const size = o.anim && o.anim.t < 1 ? Math.max(stack.length, o.anim.from.length) : stack.length;
  const slots = Math.max(6, Math.min(12, size + 1));
  const ph = Math.min(38, (box.h - 10) / slots);
  // Behälter: links, unten, rechts
  g.save();
  g.strokeStyle = withAlpha(th.text, 0.45);
  g.lineWidth = 3;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(box.x, box.y);
  g.lineTo(box.x, box.y + box.h);
  g.lineTo(box.x + box.w, box.y + box.h);
  g.lineTo(box.x + box.w, box.y);
  g.stroke();
  g.restore();
  const px = box.x + 7;
  const pw = box.w - 14;
  const fit = Math.max(1, Math.floor((box.h - 10) / ph));
  // Sehr hohe Keller: die obersten Scheiben zeigen, darunter Punkte
  const skip = Math.max(0, size - fit);
  const at = (level: number): Rect => ({ x: px, y: box.y + box.h - 5 - (level - skip + 1) * ph, w: pw, h: ph - 3 });
  const n = stack.length;
  const t = o.anim ? o.anim.t : 1;
  const base = o.anim ? commonBase(o.anim.from, stack) : n;
  for (let level = skip; level < n; level++) {
    const sym = stack[n - 1 - level]!;
    const q = at(level);
    const fresh = t < 1 && level >= base;
    const top = level === n - 1;
    plate(v, fresh ? { ...q, y: q.y - (1 - t) * 34 } : q, o.hideLower && !top && sym !== BOTTOM ? '?' : sym, top ? 'top' : 'hidden', fresh ? 0.3 + 0.7 * t : 1);
  }
  // Weggenommene Scheiben heben ab und verblassen
  if (o.anim && t < 1) {
    const old = o.anim.from;
    for (let level = Math.max(base, skip); level < old.length; level++) {
      const q = at(level);
      plate(v, { ...q, x: q.x + t * 14, y: q.y - t * 40 }, old[old.length - 1 - level]!, 'gone', 1 - t);
    }
  }
  if (skip > 0) text(v, `⋮ ${skip}`, box.x + box.w / 2, box.y + box.h - 2, { size: 11, align: 'center', color: th.muted });
  const cy = box.y + box.h + 15;
  text(v, v.tr('stackTop', { x: stack[0] ?? '–' }), r.x + r.w / 2, cy, { size: 12, weight: 700, align: 'center', color: th.series[0] });
  text(v, v.tr('stackRest'), r.x + r.w / 2, cy + 15, { size: 11, align: 'center', color: th.muted });
}

/** Eingabeband: gelesene Zeichen blass, das nächste eingerahmt. */
export function drawWord(v: View, x: number, y: number, w: number, word: string, pos: number, cell = 30): number {
  const g = v.g;
  const th = v.th;
  if (!word) {
    text(v, v.tr('emptyInput'), x, y + cell * 0.65, { size: 13.5, color: th.muted });
    return cell + 6;
  }
  const s = Math.min(cell, (w - 4) / word.length);
  [...word].forEach((c, i) => {
    const cx = x + i * s;
    const now = i === pos;
    g.save();
    roundRect(g, cx + 1.5, y, s - 3, cell, 6);
    g.fillStyle = now ? withAlpha(th.series[0]!, th.dark ? 0.42 : 0.2) : withAlpha(th.text, i < pos ? 0.03 : 0.07);
    g.fill();
    g.strokeStyle = now ? th.series[0]! : withAlpha(th.text, i < pos ? 0.15 : 0.35);
    g.lineWidth = now ? 2.5 : 1;
    g.stroke();
    g.font = monoFont(Math.min(19, s * 0.7), 700);
    g.fillStyle = i < pos ? withAlpha(th.text, 0.4) : th.text;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(c, cx + s / 2, y + cell / 2 + 1);
    g.restore();
  });
  // Marke unter dem nächsten Zeichen (auch ohne Farbe erkennbar)
  if (pos < word.length) text(v, '▲', x + pos * s + s / 2, y + cell + 12, { size: 11, align: 'center', color: th.series[0] });
  return cell + 16;
}
