/** Ansicht „QR-Code“: Flecken setzen und sehen, wie viele Codewörter falsch werden. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { badColor, footer, inks, mainColor, okColor, stripes, titleRow, warmColor, type Message, type Tv } from './parts';
import { areaOf, buildQr, cleanText, damage, DATA_WORDS, LEVELS, PATCH, PATCHES, readPatches, REPAIR, SIZE, WORDS_TOTAL, type Damage, type Level, type QrCode } from './qr';
import { drawTile } from './tiles';

export interface QrView {
  text: string;
  level: Level;
  code: QrCode;
  patches: number[];
  damage: Damage;
  /** Bereiche färben. */
  areas: boolean;
  hidden: boolean;
}
export function qrView(raw: string, level: Level, patches: string, areas: boolean): Omit<QrView, 'hidden'> {
  const t = cleanText(raw);
  const code = buildQr(t, level);
  const list = readPatches(patches);
  return { text: t, level, code, patches: list, damage: damage(code, list), areas };
}
/** Nächster Platz für einen zufälligen Fleck: fest gemischt, die Suchmuster bleiben frei. */
export function nextPatch(patches: readonly number[]): number | null {
  const order = Array.from({ length: PATCHES * PATCHES }, (_, i) => (i * 17 + 24) % (PATCHES * PATCHES));
  const corner = (n: number) => {
    const r = Math.floor(n / PATCHES);
    const c = n % PATCHES;
    return (r < 3 && c < 3) || (r < 3 && c > 3) || (r > 3 && c < 3);
  };
  return order.find((n) => !corner(n) && !patches.includes(n)) ?? null;
}
export function qrMessage(tv: Tv, s: QrView): Message {
  const { tr } = tv;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  const n = s.damage.words.length;
  const vars = { n, k: s.damage.limit, t: s.text };
  if (!s.patches.length) return { text: tr('cStart', vars), tone: 'info' };
  if (s.damage.finder) return { text: tr('cFinder'), tone: 'no' };
  if (!n) return { text: tr('cLucky'), tone: 'ok' };
  return s.damage.readable ? { text: tr('cOk', vars), tone: 'ok' } : { text: tr('cNo', vars), tone: 'no' };
}
export function drawQr(v: View, r: Rect, s: QrView): void {
  const wide = !v.compact;
  titleRow(v, v.tr('cTitle', { t: s.text || '–' }), r.w, v.tr('cLevel', { l: s.level }));
  const bottom = footer(v, r, qrMessage(v, s));
  const top = 32;
  // Heller Rand ringsum gehört zum Code
  const m = wide ? Math.floor((bottom - top - 4) / (SIZE + 2)) : Math.floor(((r.w - 16) / (SIZE + 0.4)) * 4) / 4;
  const quiet = wide ? m : (r.w - 16 - SIZE * m) / 2;
  const side = SIZE * m + 2 * quiet;
  drawCode(v, 8, top, m, quiet, s);
  if (wide) drawSide(v, { x: side + 28, y: top, w: r.w - side - 36, h: bottom - top }, s);
  else drawSide(v, { x: 8, y: top + side + 6, w: r.w - 16, h: bottom - top - side - 6 }, s);
}
/**
 * Der Code selbst: dunkle Felder, auf Wunsch gefärbte Bereiche, darüber die
 * Flecken. Jeder Platz für einen Fleck ist eine Tippfläche.
 */
function drawCode(v: View, x0: number, y0: number, m: number, quiet: number, s: QrView): void {
  const g = v.g;
  const ink = inks(v);
  const side = SIZE * m + 2 * quiet;
  roundRect(g, x0, y0, side, side, 6);
  g.fillStyle = ink.light;
  g.fill();
  const x = x0 + quiet;
  const y = y0 + quiet;
  const tint = { data: mainColor(v), repair: warmColor(v), finder: '', fixed: '' };
  // Zeilen etwas überlappend, damit beim Vergrößern keine Fugen entstehen
  g.fillStyle = ink.dark;
  for (let row = 0; row < SIZE; row++) {
    const bits = s.code.dark
      .slice(row * SIZE, (row + 1) * SIZE)
      .map(Number)
      .join('');
    stripes(g, bits, x, y + row * m, m, m + (row < SIZE - 1 ? 0.5 : 0));
  }
  s.code.dark.forEach((dark, i) => {
    const q = [x + (i % SIZE) * m, y + Math.floor(i / SIZE) * m, m, m] as const;
    const col = s.areas ? tint[areaOf(s.code, i)] : '';
    if (col) {
      g.fillStyle = withAlpha(col, dark ? 0.55 : 0.3);
      g.fillRect(...q);
    }
  });
  const pw = PATCH * m;
  for (let n = 0; n < PATCHES * PATCHES; n++) {
    const q: Rect = { x: x + (n % PATCHES) * pw, y: y + Math.floor(n / PATCHES) * pw, w: pw, h: pw };
    if (s.patches.includes(n)) {
      g.fillStyle = ink.dark;
      g.fillRect(q.x, q.y, pw, pw);
      g.strokeStyle = badColor(v);
      g.lineWidth = 2.5;
      g.setLineDash([5, 3]);
      g.strokeRect(q.x + 1.5, q.y + 1.5, pw - 3, pw - 3);
      g.setLineDash([]);
    }
    v.hit(`p-${n}`, q, v.tr('cPatch', { r: Math.floor(n / PATCHES) + 1, c: (n % PATCHES) + 1 }));
  }
}
/** Codewörter, Grenze und Stufen neben oder unter dem Code. */
function drawSide(v: View, r: Rect, s: QrView): void {
  const g = v.g;
  const wide = !v.compact;
  const d = s.damage;
  heading(v, v.tr('cWords', { n: WORDS_TOTAL, d: DATA_WORDS[s.level], r: WORDS_TOTAL - DATA_WORDS[s.level] }), r.x, r.y + 12);
  const per = 13;
  const cw = r.w / per;
  const ch = wide ? 26 : 22;
  for (let i = 0; i < WORDS_TOTAL; i++) {
    const x = r.x + (i % per) * cw;
    const y = r.y + 20 + Math.floor(i / per) * (ch + 3);
    const bad = !s.hidden && d.words.includes(i);
    const col = i < DATA_WORDS[s.level] ? mainColor(v) : warmColor(v);
    roundRect(g, x + 1, y, cw - 3, ch, 4);
    g.fillStyle = withAlpha(col, 0.2);
    g.fill();
    g.strokeStyle = bad ? badColor(v) : withAlpha(col, 0.6);
    g.lineWidth = bad ? 2 : 1;
    g.stroke();
    text(v, bad ? '✗' : i < DATA_WORDS[s.level] ? 'D' : v.lang === 'de' ? 'K' : 'C', x + cw / 2 - 0.5, y + ch / 2 + 1, { size: 12.5, weight: 700, align: 'center', base: 'middle', color: bad ? badColor(v) : v.th.muted });
  }
  let y = r.y + 20 + 2 * (ch + 3) + 16;
  text(v, v.tr('cCount', { n: s.hidden ? '?' : d.words.length, k: s.hidden ? '?' : d.limit }), r.x, y, { size: wide ? 14 : 13, weight: 700 });
  if (!wide) {
    if (r.y + r.h - y > 50) paragraph(v, v.tr('cLegend'), r.x, y + 8, r.w, { size: 12.5, color: v.th.muted, maxLines: 3 });
    return;
  }
  y += 26;
  heading(v, v.tr('cLevels'), r.x, y);
  LEVELS.forEach((l, i) => {
    const yy = y + 8 + i * 24;
    const on = l === s.level;
    text(v, l, r.x + 2, yy + 14, { size: 13.5, weight: on ? 700 : 400 });
    g.fillStyle = withAlpha(on ? okColor(v) : v.th.text, on ? 0.8 : 0.25);
    g.fillRect(r.x + 24, yy + 2, s.hidden ? 0 : ((r.w - 110) * REPAIR[l]) / WORDS_TOTAL, 15);
    text(v, s.hidden ? '?' : v.tr('cRepair', { n: REPAIR[l] }), r.x + 30 + (s.hidden ? 0 : ((r.w - 110) * REPAIR[l]) / WORDS_TOTAL), yy + 14, { size: 12.5, weight: on ? 700 : 400 });
  });
  y += 114;
  y += paragraph(v, v.tr('cLegend'), r.x, y, r.w, { size: 12.5, color: v.th.muted, maxLines: 4 }) + 8;
  const h = r.y + r.h - y;
  if (h > 60) drawTile(v, { x: r.x, y, w: r.w, h }, 'handy');
}
