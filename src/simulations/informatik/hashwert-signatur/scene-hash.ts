/**
 * Ansicht „Hashwert“ mit drei Teilen: zwei Texte im Vergleich (Bit für Bit),
 * der Rechenweg Byte für Byte und der Versuch, rückwärts zu rechnen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, bitCells, card, paragraph, text, title, wrap, type Tone, type View } from './common';
import { flipped, hashTrace, hex, reverse, sample, toyHash } from './model';
import { drawTile } from './tiles';

export interface HashState {
  a: string;
  b: string;
  bits: number;
  part: 'vergleich' | 'weg' | 'rueck';
  /** Rückwärts: schon probiert? */
  tried: boolean;
  hidden: boolean;
}

/** Unterscheiden sich die Texte in genau einem Zeichen? */
export function oneCharApart(a: string, b: string): boolean {
  const [x, y] = [[...a], [...b]];
  return x.length === y.length && x.filter((c, i) => c !== y[i]).length === 1;
}

export function hashMessage(v: Pick<View, 'tr' | 'lang' | 'fmt'>, s: HashState): { text: string; tone: Tone } {
  if (s.part === 'weg') return { text: v.tr('hWayMsg', { n: hashTrace(s.a).steps.length, k: s.bits }), tone: 'info' };
  if (s.part === 'rueck') {
    if (!s.tried) return { text: v.tr(s.hidden ? 'hRevAskHidden' : 'hRevAsk'), tone: 'info' };
    if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
    const r = reverse(s.a, 16);
    return { text: v.tr('hRevDone', { n: v.fmt.num(r.tries), f: r.found }), tone: 'no' };
  }
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const x = toyHash(s.a, s.bits);
  const y = toyHash(s.b, s.bits);
  if (s.a === s.b) return { text: v.tr('hSame'), tone: 'info' };
  const n = flipped(x, y, s.bits).length;
  return n ? { text: v.tr(oneCharApart(s.a, s.b) ? 'hFlips' : 'hDiffer', { n, k: s.bits }), tone: 'ok' } : { text: v.tr('hCollide'), tone: 'no' };
}

/** Ein Block: Beschriftung, Text, Hashwert in Hex und Bits. Gibt die Höhe zurück. */
function block(v: View, x: number, y: number, w: number, label: string, s: string, value: number | null, bits: number, marked: number[]): number {
  text(v, label, x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  const shown = s === '' ? v.tr('emptyText') : s;
  let h = 17;
  h += paragraph(v, shown, x, y + h, w, { size: 15, weight: 600, mono: s !== '', maxLines: 2 }) + 2;
  text(v, `${v.tr('hValue')}: ${value === null ? '?'.repeat(bits / 4) : hex(value, bits)}`, x, y + h + 14, { size: 14, weight: 700, mono: true });
  h += 21;
  h += bitCells(v, x, y + h, w, value, bits, marked);
  return h + 2;
}

function drawCompare(v: View, r: Rect, s: HashState): void {
  const wide = !v.compact;
  const side = wide ? 230 : 0;
  let y = title(v, r, v.tr('hTitle'), v.tr('hNotSafeShort'));
  const x = 8;
  const w = r.w - 16 - (side ? side + 14 : 0);
  const a = toyHash(s.a, s.bits);
  const b = toyHash(s.b, s.bits);
  const marked = s.hidden ? [] : flipped(a, b, s.bits);
  y += block(v, x, y, w, v.tr('hText1', { n: [...s.a].length }), s.a, a, s.bits, []);
  y += 4;
  y += block(v, x, y, w, v.tr('hText2', { n: [...s.b].length }), s.b, s.hidden ? null : b, s.bits, marked);
  const m = hashMessage(v, s);
  y += 4;
  y += banner(v, x, y, w, m.text, m.tone) + 8;
  if (wide) {
    const tw = side;
    const th = (r.h - 46) / 2 - 6;
    drawTile(v, { x: r.w - 8 - tw, y: 40, w: tw, h: th }, 'mixer', v.tr('tileMixer'));
    drawTile(v, { x: r.w - 8 - tw, y: 46 + th, w: tw, h: th }, 'finger', v.tr('tileFinger'));
    if (r.h - y > 34) y += paragraph(v, v.tr('hNote', { k: s.bits }), x, y, w, { size: 12.5, color: v.th.muted, maxLines: Math.floor((r.h - y) / 18) }) + 10;
    if (r.h - y > 66) facts(v, x, y, w, s);
  } else {
    const noteH = Math.min(3, wrap(v, v.tr('hNote', { k: s.bits }), w, 12.5).length) * 18;
    if (r.h - y - noteH > 80) {
      const th = Math.min(190, r.h - y - noteH - 10);
      const half = (w - 8) / 2;
      drawTile(v, { x, y, w: half, h: th }, 'mixer', v.tr('tileMixer'));
      drawTile(v, { x: x + half + 8, y, w: half, h: th }, 'finger', v.tr('tileFinger'));
      y += th + 8;
    }
    if (r.h - y > 30) paragraph(v, v.tr('hNote', { k: s.bits }), x, y, w, { size: 12.5, color: v.th.muted, maxLines: Math.max(1, Math.floor((r.h - y) / 18)) });
  }
}

/** Drei Eigenschaften, jede an den beiden Texten belegt. */
function facts(v: View, x: number, y: number, w: number, s: HashState): number {
  let h = 0;
  for (const line of [v.tr('hFact1', { k: s.bits }), v.tr('hFact2'), v.tr('hFact3')]) h += paragraph(v, `• ${line}`, x, y + h, w, { size: 13, maxLines: 3 }) + 4;
  return h;
}

/** Sichtbarer Zeichentext eines Bytes (Leerzeichen als ␣). */
const show = (label: string) => label.replace(/^ /, '␣');

function drawWay(v: View, r: Rect, s: HashState): void {
  const wide = !v.compact;
  const side = wide ? 230 : 0;
  let y = title(v, r, v.tr('hWayTitle'), v.tr('hNotSafeShort'));
  const x = 8;
  const w = r.w - 16 - (side ? side + 14 : 0);
  const t = hashTrace(s.a);
  y += paragraph(v, `${v.tr('hText')}: ${s.a || v.tr('emptyText')}`, x, y, w, { size: 14, weight: 600, maxLines: 2 }) + 4;
  const cols = [x + 8, x + w * 0.34, x + w * 0.56];
  const head = [v.tr('hChar'), v.tr('hByte'), v.tr('hState')];
  head.forEach((h, i) => text(v, h, cols[i]!, y + 12, { size: 12.5, weight: 700, color: v.th.muted }));
  y += 18;
  const rowH = 19;
  // Platz: Start, Zeilen, Umrühren, Ergebnis; lange Texte zeigen Anfang und Ende
  const max = Math.max(4, Math.floor((r.h - y - (wide ? 96 : 170)) / rowH) - 1);
  const list: (typeof t.steps[number] | null)[] = t.steps.length <= max ? [...t.steps] : [...t.steps.slice(0, max - 3), null, ...t.steps.slice(-2)];
  const row = (c: string, byte: string, state: string, strong = false) => {
    const g = v.g;
    g.save();
    g.fillStyle = withAlpha(v.th.text, strong ? (v.th.dark ? 0.12 : 0.07) : 0);
    g.fillRect(x, y, w, rowH);
    g.restore();
    text(v, c, cols[0]!, y + 14, { size: 13, mono: true });
    text(v, byte, cols[1]!, y + 14, { size: 13, mono: true });
    text(v, state, cols[2]!, y + 14, { size: 13, mono: true, weight: strong ? 700 : 400 });
    y += rowH;
  };
  row(v.tr('hStart'), '', hex(t.start, 32));
  for (const st of list) {
    if (st === null) row('…', '…', '…');
    else row(show(st.label), hex(st.byte, 8), hex(st.state, 32));
  }
  row(v.tr('hStir'), '', hex(t.after, 32), true);
  y += 6;
  const h = toyHash(s.a, s.bits);
  y += banner(v, x, y, w, v.tr('hCut', { k: s.bits, h: hex(h, s.bits) }), 'info') + 8;
  if (wide && r.h - y > 40) paragraph(v, v.tr('hWayNote'), x, y, w, { size: 13, color: v.th.muted, maxLines: Math.floor((r.h - y) / 19) });
  if (wide) drawTile(v, { x: r.w - 8 - side, y: 40, w: side, h: r.h - 48 }, 'wolf', v.tr('tileWolf'));
  else if (r.h - y > 90) drawTile(v, { x, y, w, h: Math.min(180, r.h - y - 6) }, 'wolf', v.tr('tileWolf'));
}

function drawReverse(v: View, r: Rect, s: HashState): void {
  const wide = !v.compact;
  const side = wide ? 240 : 0;
  let y = title(v, r, v.tr('hRevTitle'), v.tr('hNotSafeShort'));
  const x = 8;
  const w = r.w - 16 - (side ? side + 14 : 0);
  const h = toyHash(s.a, 16);
  const rr: Rect = { x, y, w, h: 82 };
  card(v, rr, v.th.series[0]);
  text(v, v.tr('hRevKnown'), x + 14, y + 22, { size: 13, color: v.th.muted });
  text(v, hex(h, 16), x + 14, y + 54, { size: 26, weight: 700, mono: true });
  text(v, v.tr('hRevUnknown'), x + w - 14, y + 54, { size: 16, weight: 700, align: 'right', color: v.th.muted });
  y += 90;
  if (!s.tried) {
    y += banner(v, x, y, w, hashMessage(v, s).text, 'info') + 10;
  } else {
    const res = reverse(s.a, 16);
    text(v, v.tr('hRevTries'), x, y + 13, { size: 13, weight: 700, color: v.th.muted });
    y += 20;
    const rows: [string, string, boolean][] = [1, 2, 3].map((i) => [sample(0, i), hex(toyHash(sample(0, i), 16), 16), false]);
    rows.push(['…', '…', false], s.hidden ? ['?', '?', false] : [res.found, hex(res.hash, 16), true]);
    for (const [name, value, ok] of rows) {
      const g = v.g;
      g.save();
      roundRect(g, x, y, w, 24, 6);
      g.fillStyle = ok ? withAlpha(v.th.series[2]!, 0.2) : withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
      g.fill();
      g.restore();
      text(v, name, x + 10, y + 17, { size: 13.5, mono: true });
      text(v, value, x + w - 36, y + 17, { size: 13.5, mono: true, align: 'right' });
      text(v, ok ? '✓' : name === '…' || name === '?' ? '' : '✗', x + w - 12, y + 17, { size: 14, weight: 700, align: 'right', color: ok ? v.th.series[2]! : v.th.muted });
      y += 27;
    }
    y += 6;
    const m = hashMessage(v, s);
    y += banner(v, x, y, w, m.text, m.tone) + 8;
    if (!s.hidden) y += paragraph(v, v.tr('hRevOrig', { t: s.a }), x, y, w, { size: 13, color: v.th.muted, maxLines: 3 }) + 6;
  }
  if (wide) drawTile(v, { x: r.w - 8 - side, y: 40, w: side, h: r.h - 48 }, 'mixer', v.tr(s.hidden ? 'tileMixer' : 'tileMixerBack'));
  else if (r.h - y > 90) drawTile(v, { x, y, w, h: Math.min(200, r.h - y - 6) }, 'mixer', v.tr(s.hidden ? 'tileMixer' : 'tileMixerBack'));
}

export function drawHash(v: View, r: Rect, s: HashState): void {
  if (s.part === 'weg') drawWay(v, r, s);
  else if (s.part === 'rueck') drawReverse(v, r, s);
  else drawCompare(v, r, s);
}
