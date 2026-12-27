/**
 * Ansicht „Überlauf“: feste Bitbreite, Zahlenkreis, ohne und mit Vorzeichen.
 * Der Übertrag aus der höchsten Stelle (Carry) und der Überlauf im
 * Zweierkomplement (Overflow) stehen getrennt nebeneinander.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { bits, card, chip, num, paren, paragraph, text, verdict, type View } from './common';
import { flagExample, flags, patternOf, readSigned, type Flags } from './model';
import { drawColumnGrid } from './scene-add';
import { captionHeight, drawTile } from './tiles';

export interface OverState {
  n: number;
  signed: boolean;
  /** Summanden als Zahlen im Bereich der Lesart. */
  p: number;
  q: number;
  /** Fortschritt der Zählbewegung auf dem Kreis (0 … 1). */
  progress: number;
}

/** Winkel auf dem Kreis: 0 oben, im Uhrzeigersinn. */
const angle = (pos: number, n: number) => (pos / 2 ** n) * Math.PI * 2 - Math.PI / 2;

/** Zahlenkreis mit Start A, Bewegung um B und Ende E. Gibt die Höhe zurück. */
export function drawCircle(v: View, r: Rect, s: OverState, f: Flags): void {
  const g = v.g;
  const th = v.th;
  const n = s.n;
  const all = 2 ** n;
  const labelRoom = n > 9 ? 52 : 40;
  const R = Math.max(50, Math.min((r.w - 2 * labelRoom) / 2, (r.h - 46) / 2 - 12));
  const cx = r.x + r.w / 2;
  const cy = r.y + R + 30;
  const at = (a: number, radius: number) => ({ x: cx + radius * Math.cos(a), y: cy + radius * Math.sin(a) });

  g.save();
  g.strokeStyle = withAlpha(th.text, 0.55);
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.stroke();
  const ticks = Math.min(all, 64);
  g.lineWidth = 1;
  for (let k = 0; k < ticks; k++) {
    const a = angle((k / ticks) * all, n);
    const p0 = at(a, R);
    const p1 = at(a, R - 4);
    g.beginPath();
    g.moveTo(p0.x, p0.y);
    g.lineTo(p1.x, p1.y);
    g.stroke();
  }
  // Zahlen außen: alle bei 4 Bit, sonst acht Stellen
  const count = n <= 4 ? all : 8;
  for (let k = 0; k < count; k++) {
    const pos = (k * all) / count;
    const a = angle(pos, n);
    const value = s.signed ? readSigned(pos, n) : pos;
    const p = at(a, R + 14);
    const c = Math.cos(a);
    text(v, num(value), p.x, p.y + Math.sin(a) * 6 + 1, { size: 12, mono: true, align: c > 0.3 ? 'left' : c < -0.3 ? 'right' : 'center', base: 'middle', color: th.muted });
  }
  // Grenzen: oben Carry (größte Zahl → 0), unten Overflow (größte positive → kleinste)
  const half = Math.PI / all;
  const borders: [number, string, boolean][] = [
    [-Math.PI / 2 - half, th.series[4]!, !s.signed],
    [Math.PI / 2 - half, th.series[1]!, s.signed],
  ];
  for (const [a, color, active] of borders) {
    const p0 = at(a, R + 3);
    const p1 = at(a, R - 34);
    g.save();
    g.strokeStyle = active ? color : withAlpha(color, 0.45);
    g.lineWidth = active ? 3 : 2;
    g.setLineDash([5, 3]);
    g.beginPath();
    g.moveTo(p0.x, p0.y);
    g.lineTo(p1.x, p1.y);
    g.stroke();
    g.restore();
  }

  if (!v.hidden) {
    // Bewegung: von A aus um B Schritte (negatives B gegen den Uhrzeigersinn)
    const steps = s.signed ? f.signed.b : f.unsigned.b;
    const start = angle(f.add.a, n);
    const sweep = (steps / all) * Math.PI * 2 * s.progress;
    if (Math.abs(sweep) > 0.001) {
      const end = start + sweep;
      g.save();
      g.strokeStyle = th.series[0]!;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(cx, cy, R - 13, start, end, sweep < 0);
      g.stroke();
      if (Math.abs(sweep) * (R - 13) > 16) {
        const dir = sweep > 0 ? 1 : -1;
        const tip = at(end, R - 13);
        const back = end - (dir * 9) / (R - 13);
        const p1 = at(back, R - 7);
        const p2 = at(back, R - 19);
        g.fillStyle = th.series[0]!;
        g.beginPath();
        g.moveTo(tip.x, tip.y);
        g.lineTo(p1.x, p1.y);
        g.lineTo(p2.x, p2.y);
        g.closePath();
        g.fill();
      }
      g.restore();
    }
    const dot = (a: number, radius: number, label: string, color: string) => {
      const p = at(a, radius);
      g.beginPath();
      g.arc(p.x, p.y, 10, 0, Math.PI * 2);
      g.fillStyle = th.bg;
      g.fill();
      g.fillStyle = withAlpha(color, th.dark ? 0.45 : 0.3);
      g.fill();
      g.strokeStyle = color;
      g.lineWidth = 2;
      g.stroke();
      text(v, label, p.x, p.y + 1, { size: 12, weight: 700, align: 'center', base: 'middle' });
    };
    dot(start, R, 'A', th.series[0]!);
    dot(start + (steps / all) * Math.PI * 2 * s.progress, R - 27, s.progress < 1 ? '…' : 'E', th.series[2]!);
  }

  // Mitte: gespeicherte Zahl
  const lines = v.hidden ? ['E = ?'] : [v.tr('circleStart', { a: num(s.signed ? f.signed.a : f.unsigned.a) }), v.tr('circleStep', { b: s.signed && f.signed.b < 0 ? num(f.signed.b) : `+${s.signed ? f.signed.b : f.unsigned.b}` }), `E = ${num(s.signed ? f.signed.stored : f.unsigned.stored)}`];
  lines.forEach((ln, i) => text(v, ln, cx, cy + (i - (lines.length - 1) / 2) * 18, { size: i === lines.length - 1 ? 16 : 13, weight: i === lines.length - 1 ? 700 : 400, mono: true, align: 'center', base: 'middle' }));
  g.restore();
}

/** Legende der beiden Grenzen. */
function drawLegend(v: View, r: Rect): void {
  const g = v.g;
  const items: [string, string][] = [
    [v.th.series[4]!, v.tr('legendCarry')],
    [v.th.series[1]!, v.tr('legendOverflow')],
  ];
  items.forEach(([color, label], i) => {
    const x = r.x + (i * r.w) / 2;
    g.save();
    g.strokeStyle = color;
    g.lineWidth = 3;
    g.setLineDash([5, 3]);
    g.beginPath();
    g.moveTo(x, r.y + 8);
    g.lineTo(x + 20, r.y + 8);
    g.stroke();
    g.restore();
    text(v, label, x + 26, r.y + 12, { size: 12, color: v.th.muted });
  });
}

/** Ein Satz je Lesart: richtige Summe und gespeicherter Wert. */
export function readingLine(v: View, f: Flags, signed: boolean): { ok: boolean; line: string } {
  const x = signed ? f.signed : f.unsigned;
  const vars = { a: num(x.a), b: paren(x.b), e: num(x.exact), s: num(x.stored) };
  return { ok: x.ok, line: v.tr(signed ? (x.ok ? 'readSignedOk' : 'readSignedNo') : x.ok ? 'readUnsignedOk' : 'readUnsignedNo', vars) };
}

function drawFlagChips(v: View, r: Rect, f: Flags): void {
  const w = (r.w - 10) / 2;
  (
    [
      [`Carry = ${v.hidden ? '?' : Number(f.carry)}`, f.carry, v.th.series[4]!],
      [`Overflow = ${v.hidden ? '?' : Number(f.overflow)}`, f.overflow, v.th.series[1]!],
    ] as const
  ).forEach(([label, on, color], i) => chip(v, { x: r.x + i * (w + 10), y: r.y, w, h: r.h }, label, { active: on && !v.hidden, color, mono: true, size: 14 }));
}

/** Vierfeldertafel Carry × Overflow mit einem Beispiel je Feld. Gibt die Höhe zurück. */
function drawFlagTable(v: View, r: Rect, s: OverState, f: Flags): number {
  const labelW = 62;
  const cw = (r.w - labelW) / 2;
  const h = 30;
  text(v, v.tr(v.hidden ? 'tableHeadAsk' : s.n <= 5 ? 'tableHead' : 'tableHeadHex'), r.x, r.y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  const y0 = r.y + 18;
  text(v, 'Overflow 0', r.x + labelW + cw / 2, y0 + 12, { size: 12, weight: 700, align: 'center' });
  text(v, 'Overflow 1', r.x + labelW + cw * 1.5, y0 + 12, { size: 12, weight: 700, align: 'center' });
  [false, true].forEach((c, row) => {
    const y = y0 + 18 + row * (h + 4);
    text(v, `Carry ${Number(c)}`, r.x, y + h / 2 + 1, { size: 12, weight: 700, base: 'middle' });
    [false, true].forEach((o, col) => {
      const ex = flagExample(c, o, s.n);
      const br = { x: r.x + labelW + col * cw + 2, y, w: cw - 4, h };
      const hex = (x: number) => x.toString(16).toUpperCase().padStart(Math.ceil(s.n / 4), '0');
      // Verdeckt: Die Beispiele sind oft genau die gefragte Rechnung
      const label = v.hidden ? '?' : s.n <= 5 ? `${bits(ex.a, s.n)} + ${bits(ex.b, s.n)}` : `${hex(ex.a)} + ${hex(ex.b)}`;
      chip(v, br, label, { active: !v.hidden && f.carry === c && f.overflow === o, mono: true, size: 12.5 });
      if (!v.hidden) v.hit(`f${Number(c)}${Number(o)}`, br, v.tr('kExample', { c: Number(c), o: Number(o) }));
    });
  });
  return 18 + 18 + 2 * (h + 4);
}

export function drawOverView(v: View, r: Rect, s: OverState): void {
  const a = patternOf(s.p, s.n);
  const b = patternOf(s.q, s.n);
  const f = flags(a, b, s.n);
  const wide = !v.compact;
  const pad = wide ? 16 : 6;
  if (wide) card(v, { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 }, v.th.series[4]);
  const inner: Rect = { x: r.x + pad + 4, y: r.y + pad, w: r.w - 2 * pad - 8, h: r.h - 2 * pad };
  const leftW = wide ? inner.w * 0.42 : inner.w;
  const circleH = wide ? Math.min(inner.h - 130, leftW + 30) : Math.min(230, inner.w * 0.7);
  drawCircle(v, { x: inner.x, y: inner.y, w: leftW, h: circleH }, s, f);
  drawLegend(v, { x: inner.x + (wide ? 0 : 20), y: inner.y + circleH + 2, w: leftW - (wide ? 0 : 20), h: 18 });

  const px = wide ? inner.x + leftW + 18 : inner.x;
  const pw = wide ? inner.x + inner.w - px : inner.w;
  let py = wide ? inner.y : inner.y + circleH + 24;
  py += drawColumnGrid(v, { x: px, y: py, w: pw, h: 200 }, f.add, s.n, { signed: s.signed, current: false }) + 4;
  drawFlagChips(v, { x: px, y: py, w: pw, h: 32 }, f);
  py += 40;
  if (v.hidden) py += paragraph(v, v.tr(v.blocked ? 'locked' : 'overHidden'), px, py, pw, { size: 13.5, maxLines: 3 }) + 8;
  else {
    const order = s.signed ? [true, false] : [false, true];
    order.forEach((signed, i) => {
      const line = readingLine(v, f, signed);
      py += verdict(v, line.ok, line.line, px, py, pw, { size: i === 0 ? 13.5 : 12.5, maxLines: 3 }) + 6;
    });
  }
  // Vierfeldertafel und Bild
  const table: Rect = wide ? { x: inner.x, y: inner.y + circleH + 26, w: leftW, h: 110 } : { x: px, y: py, w: pw, h: 110 };
  const bottom = inner.y + inner.h;
  const used = drawFlagTable(v, table, s, f);
  const [key, cap] = s.signed ? (['thermo', 'capThermo'] as const) : s.n <= 4 ? (['uhr', 'capClock'] as const) : (['kilometer', 'capOdometer'] as const);
  const caption = v.tr(cap);
  const free = wide ? bottom - py - 4 : bottom - (table.y + used) - 8;
  if (free > 74) {
    const w = Math.min(pw, 300);
    drawTile(v, { x: px + (pw - w) / 2, y: (wide ? py : table.y + used + 4) + 4, w, h: Math.min(free - 4, w * 0.6 + captionHeight(v, caption, w)) }, key, caption);
  }
}
