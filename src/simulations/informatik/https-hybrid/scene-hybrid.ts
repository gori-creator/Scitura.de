/**
 * Ansicht „Hybrides Prinzip“: zwei Geräte, dazwischen der Weg, darunter die
 * Bytes der Nachricht. Texte stehen in Karten, nicht an Linien.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, card, fitted, heading, paragraph, table, text, title, whoColor, type Cell, type Tone, type View, type Who } from './common';
import { fromBytes, hex, HYBRID_STEPS, type Hybrid } from './model';
import { drawTile, drawTiles } from './tiles';

export interface HybridState {
  h: Hybrid;
  step: number;
  hidden: boolean;
  session: number;
}

export function hybridMessage(v: Pick<View, 'tr'>, s: HybridState): { text: string; tone: Tone } {
  const { h, step } = s;
  if (s.hidden && step >= 3) return { text: v.tr('guess'), tone: 'info' };
  const vars = { n: h.pair.n, e: h.pair.e, d: h.pair.d, k: h.k, c: h.wrapped, kb: h.kBob, m: fromBytes(h.plainBob) };
  return { text: v.tr(`h${step}`, vars), tone: step === HYBRID_STEPS ? 'ok' : 'info' };
}

interface Row {
  s: string;
  /** Ab diesem Schritt sichtbar. */
  from: number;
}

/** Zeilen der drei Karten bis zum aktuellen Schritt (verdeckt: Ergebnisse als „?“). */
export function hybridRows(v: Pick<View, 'tr'>, s: HybridState, who: 'alice' | 'way' | 'bob'): Row[] {
  const { h, step, hidden } = s;
  const q = (x: number | string) => (hidden ? '?' : String(x));
  const nothing = v.tr('msgWaits');
  const rows: Row[] =
    who === 'alice'
      ? [
          { s: v.tr('pubBob') + `: n = ${h.pair.n}, e = ${h.pair.e}`, from: 1 },
          { s: v.tr('sessionK', { k: h.k }), from: 2 },
          { s: v.tr('packed', { c: q(h.wrapped) }), from: 3 },
          { s: v.tr('msgPlain', { m: h.text }), from: 4 },
        ]
      : who === 'bob'
        ? [
            { s: v.tr('privBob', { d: q(h.pair.d) }), from: 1 },
            { s: v.tr('unpacked', { k: q(h.kBob) }), from: 6 },
            { s: v.tr('reads', { m: hidden ? '?' : fromBytes(h.plainBob) }), from: 7 },
          ]
        : [
            { s: v.tr('pkgWay', { c: q(h.wrapped) }), from: 5 },
            { s: v.tr('cipherWay', { n: h.cipher.length }), from: 5 },
          ];
  return rows.map((r) => (step >= r.from ? r : { s: nothing, from: r.from })).filter((r, i, all) => r.s !== nothing || i === 0 || all[i - 1]!.s !== nothing);
}

/** Zeilen der Byte-Tabelle für die Zeichen [a, b). */
export function byteRows(v: Pick<View, 'tr' | 'th'>, s: HybridState, a: number, b: number, width: number): Cell[][] {
  const { h, step, hidden } = s;
  const cells = (label: string, values: string[], fill?: string): Cell[] => [
    { s: label, weight: 700 },
    ...Array.from({ length: width }, (_, i): Cell => {
      const x = a + i < b ? (values[a + i] ?? '') : '';
      return { s: x, mono: true, fill: x ? fill : undefined };
    }),
  ];
  const q = (bytes: readonly number[], from: number) => bytes.map((x) => (step >= from ? (hidden ? '?' : hex(x)) : '–'));
  const rows: Cell[][] = [
    cells(v.tr('rowChar'), [...h.text].map((c) => (c === ' ' ? '␣' : c))),
    cells(v.tr('rowPlain'), h.plain.map((x) => hex(x))),
    cells(v.tr('rowStream'), q(h.stream, 4)),
    cells(v.tr('rowCipher'), q(h.cipher, 4), withAlpha(v.th.series[0]!, 0.14)),
  ];
  if (step >= 7 && !hidden) {
    rows.push(cells(v.tr('rowBob'), [...fromBytes(h.plainBob)].map((c) => (c === ' ' ? '␣' : c)), withAlpha(v.th.series[2]!, 0.18)));
    rows.push(cells(v.tr('rowEve'), [...fromBytes(h.plainEve)].map((c) => (c === ' ' ? '␣' : c)), withAlpha(v.th.series[1]!, 0.18)));
  }
  return rows;
}

function deviceCard(v: View, r: Rect, who: Who | 'way', head: string, rows: Row[], current: number, photo: 'laptop' | 'handy' | 'kabel', withPhoto: boolean): void {
  const col = who === 'way' ? v.th.series[1]! : whoColor(v, who);
  card(v, r, col);
  const pw = withPhoto ? Math.min(56, r.w * 0.24) : 0;
  const ph = v.compact ? 26 : 36;
  if (pw) drawTile(v, { x: r.x + r.w - pw - 8, y: r.y + (v.compact ? 4 : 8), w: pw, h: ph }, photo);
  const lh = v.compact ? 18 : 20;
  fitted(v, head, r.x + 12, r.y + (v.compact ? 20 : 24), r.w - 22 - pw, { size: 13.5, weight: 700 });
  let y = r.y + (v.compact ? 30 : 44);
  for (const row of rows) {
    const now = row.from === current;
    if (now) {
      v.g.fillStyle = withAlpha(col, v.th.dark ? 0.3 : 0.16);
      v.g.fillRect(r.x + 6, y - 1, r.w - 12, lh - 1);
    }
    fitted(v, row.s, r.x + 12, y + 8, r.w - 20, { size: 13, weight: now ? 700 : 400, base: 'middle' });
    y += lh;
  }
}

export function drawHybrid(v: View, r: Rect, s: HybridState): void {
  const x = 8;
  const w = r.w - 16;
  let y = title(v, v.tr('hTitle'), x, w, v.tr('stepOf', { i: s.step, n: HYBRID_STEPS }));
  const msg = hybridMessage(v, s);
  y += banner(v, x, y, w, msg.text, msg.tone) + 8;

  const rows = { alice: hybridRows(v, s, 'alice'), way: hybridRows(v, s, 'way'), bob: hybridRows(v, s, 'bob') };
  const wide = w >= 560;
  if (wide) {
    const gap = 8;
    const cw = (w - 2 * gap) / 3;
    const h = 44 + 4 * 20 + 6;
    deviceCard(v, { x, y, w: cw, h }, 'alice', v.tr('alice'), rows.alice, s.step, 'laptop', true);
    deviceCard(v, { x: x + cw + gap, y, w: cw, h }, 'way', v.tr('way'), rows.way, s.step, 'kabel', false);
    deviceCard(v, { x: x + 2 * (cw + gap), y, w: cw, h }, 'bob', v.tr('bob'), rows.bob, s.step, 'handy', true);
    y += h + 8;
  } else {
    const list = [
      { who: 'alice' as const, head: v.tr('alice'), photo: 'laptop' as const },
      { who: 'way' as const, head: v.tr('way'), photo: 'kabel' as const },
      { who: 'bob' as const, head: v.tr('bob'), photo: 'handy' as const },
    ];
    for (const it of list) {
      const rr = rows[it.who];
      const h = 34 + rr.length * 18;
      deviceCard(v, { x, y, w, h }, it.who, it.head, rr, s.step, it.photo, it.who !== 'way');
      y += h + 5;
    }
  }

  heading(v, v.tr('bytesTitle'), x, y + 12);
  y += 19;
  const n = s.h.plain.length;
  const block = wide ? 16 : 8;
  const rowH = wide ? 20 : 18;
  const labelShare = wide ? 2.2 : 2.5;
  for (let a = 0; a < n; a += block) {
    const b = Math.min(n, a + block);
    const cols = [{ title: '', share: labelShare, align: 'left' as const }, ...Array.from({ length: block }, () => ({ title: '', share: 1 }))];
    y += table(v, x, y, w, cols, byteRows(v, s, a, b, block), rowH, 0) + 6;
  }
  const bottom = r.h - 8;
  if (s.step >= 7 && !s.hidden) {
    const note = v.tr('eveLine', { k: s.h.kEve, r: s.h.k });
    y += paragraph(v, note, x, y, w, { size: 12.5, color: v.th.muted }) + 4;
  } else if (bottom - y > 40) {
    y += paragraph(v, v.tr('newSessionNote', { s: s.session }), x, y, w, { size: 12.5, color: v.th.muted }) + 4;
  }
  if (bottom - y > 56) drawTiles(v, { x, y, w, h: bottom - y }, ['kiste', 'schloss', 'schachtel', 'tresor'], 130);
  else if (bottom - y > 20) text(v, v.tr('model'), x + w, bottom - 4, { size: 12, color: v.th.muted, align: 'right' });
}
