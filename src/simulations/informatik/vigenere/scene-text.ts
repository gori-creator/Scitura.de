/**
 * Ansicht „Verschlüsseln“: Schlüsselwort über den Text gelegt, je Buchstabe
 * eine eigene Caesar-Verschiebung. Die Scheibe zeigt die aktuelle Verschiebung.
 */
import type { Rect } from '../../../sim-core';
import { drawDisc, letterIndex } from '../../../sim-core/info';
import { banner, cipherColor, keyColor, letterCell, paragraph, plainColor, swatch, text, type Tone, type View } from './common';
import { period, steps, sumText, type Direction, type Message, type Step } from './model';
import { drawTiles } from './tiles';

export interface TextState {
  msg: Message;
  key: string;
  dir: Direction;
  /** So viele Zeichen sind übersetzt. */
  pos: number;
  /** Gleiche Geheimbuchstaben markieren. */
  same: boolean;
  hidden: boolean;
  /** Verdeckt: „Weiter“ wurde versucht und ist gesperrt. */
  blocked?: boolean;
}

type Tr = Pick<View, 'tr'>;

export const stepsOf = (s: Pick<TextState, 'msg' | 'key' | 'dir'>): Step[] => steps(s.msg.text, s.key, s.dir);
export const resultOf = (s: Pick<TextState, 'msg' | 'key' | 'dir'>): string => stepsOf(s).map((x) => x.to).join('');

/** Nächste Leseposition: Leer- und Satzzeichen werden mit übersprungen. */
export function stepPos(t: string, pos: number, step: 1 | -1): number {
  let p = pos;
  if (step > 0) {
    if (p < t.length) p++;
    while (p < t.length && letterIndex(t[p - 1]!) < 0) p++;
  } else {
    if (p > 0) p--;
    while (p > 0 && letterIndex(t[p - 1]!) < 0) p--;
  }
  return p;
}

/** Geheimbuchstabe, für den gerade die Klartextbuchstaben gezeigt werden. */
export function focusLetter(s: TextState): string | null {
  const all = stepsOf(s).filter((x) => x.index >= 0);
  const cipherOf = (x: Step) => (s.dir === 'ver' ? x.to : x.from);
  if (!all.length) return null;
  if (s.pos > 0 && s.pos < s.msg.text.length) {
    const cur = stepsOf(s)[s.pos - 1]!;
    if (cur.index >= 0) return cipherOf(cur);
  }
  // Sonst der Buchstabe mit den meisten verschiedenen Klartextbuchstaben
  const groups = new Map<string, Set<string>>();
  const seen = new Map<string, number>();
  for (const x of all) {
    const c = cipherOf(x);
    (groups.get(c) ?? groups.set(c, new Set()).get(c)!).add(s.dir === 'ver' ? x.from : x.to);
    seen.set(c, (seen.get(c) ?? 0) + 1);
  }
  return [...groups].sort((a, b) => b[1].size - a[1].size || seen.get(b[0])! - seen.get(a[0])! || (a[0] < b[0] ? -1 : 1))[0]![0];
}

/** Klartextbuchstaben, die hinter diesem Geheimbuchstaben stecken. */
export function plainsBehind(s: TextState, cipher: string): string[] {
  const out: string[] = [];
  for (const x of stepsOf(s)) {
    if (x.index < 0) continue;
    const [p, c] = s.dir === 'ver' ? [x.from, x.to] : [x.to, x.from];
    if (c === cipher && !out.includes(p)) out.push(p);
  }
  return out;
}

export function textMessage(v: Tr, s: TextState): string {
  const t = s.msg.text;
  if (!t || !stepsOf(s).some((x) => x.index >= 0)) return v.tr('tEmpty');
  if (s.hidden && s.blocked) return v.tr('locked');
  if (s.pos === 0) return v.tr(s.dir === 'ver' ? 'tStartEnc' : 'tStartDec', { k: s.key });
  if (s.pos >= t.length) return v.tr(s.dir === 'ver' ? 'tDoneEnc' : 'tDoneDec', { r: resultOf(s) });
  const x = stepsOf(s)[s.pos - 1]!;
  if (x.index < 0) return v.tr('tKeep');
  return v.tr('tStep', { a: x.from, b: x.to, k: x.key!, n: x.shift, sum: sumText(x.from, x.shift, s.dir) });
}

/** Warnung zum Schlüssel oder zu gleichen Geheimbuchstaben. */
export function keyWarning(v: Tr, s: TextState): { text: string; tone: Tone } | null {
  // Verdeckt ist die Wirkung des Schlüssels selbst die Frage
  if (s.hidden) return null;
  const p = period(s.key);
  if ([...s.key].every((c) => c === 'A')) return { text: v.tr('wZero', { k: s.key }), tone: 'no' };
  if (p.length < s.key.length) return { text: v.tr('wPeriod', { k: s.key, p, n: p.length, m: s.key.length }), tone: 'no' };
  return null;
}

export function sameMessage(v: Tr, s: TextState): string {
  const c = focusLetter(s);
  if (!c) return '';
  if (s.hidden && s.pos < s.msg.text.length) return v.tr('guess');
  const list = plainsBehind(s, c);
  return v.tr(list.length > 1 ? 'sameMany' : 'sameOne', { c, list: list.join(', '), n: list.length });
}

/** Zeichen auf Zeilen verteilen; Umbruch zwischen Wörtern. */
export function cells(t: string, cols: number): { cells: { col: number; row: number }[]; rows: number } {
  const out: { col: number; row: number }[] = [];
  let col = 0;
  let row = 0;
  for (let i = 0; i < t.length; i++) {
    if ((i === 0 || t[i - 1] === ' ') && t[i] !== ' ') {
      const end = t.indexOf(' ', i);
      const len = (end < 0 ? t.length : end) - i;
      if (col > 0 && col + len > cols && len <= cols) {
        col = 0;
        row++;
      }
    }
    if (col >= cols) {
      if (t[i] === ' ') {
        out.push({ col: cols - 1, row });
        continue;
      }
      col = 0;
      row++;
    }
    out.push({ col, row });
    col++;
  }
  return { cells: out, rows: row + 1 };
}

export function layout(w: number, room: number, t: string): { cell: number; h: number; rowH: number; ch: number; cells: { col: number; row: number }[]; cols: number } {
  for (let cell = 30; ; cell--) {
    const cols = Math.floor(w / cell);
    const { cells: c, rows } = cells(t, cols);
    const ch = Math.min(28, Math.max(19, cell * 1.1));
    const rowH = 3 * ch + 12;
    const h = rows * rowH - 12;
    if (h <= room || cell <= 17) return { cell, h, rowH, ch, cells: c, cols };
  }
}

function drawRows(v: View, x: number, y: number, w: number, room: number, s: TextState): number {
  const t = s.msg.text;
  const list = stepsOf(s);
  const L = layout(w, room, t);
  const [inC, outC] = s.dir === 'ver' ? [plainColor(v), cipherColor(v)] : [cipherColor(v), plainColor(v)];
  const focus = s.same ? focusLetter(s) : null;
  const size = Math.max(v.compact ? 13 : 12, Math.min(17, L.cell * 0.66));
  list.forEach((st, i) => {
    const cx = x + L.cells[i]!.col * L.cell;
    const cy = y + L.cells[i]!.row * L.rowH;
    if (st.index < 0) {
      if (st.from !== ' ') {
        text(v, st.from, cx + L.cell / 2, cy + 1.5 * L.ch, { size, mono: true, align: 'center', base: 'middle', color: v.th.muted });
        text(v, st.from, cx + L.cell / 2, cy + 2.5 * L.ch, { size, mono: true, align: 'center', base: 'middle', color: v.th.muted });
      }
      return;
    }
    const now = i === s.pos - 1 && s.pos < t.length;
    const done = i < s.pos;
    const cipher = s.dir === 'ver' ? st.to : st.from;
    const mark = focus !== null && cipher === focus && (s.dir === 'ent' || done);
    letterCell(v, { x: cx, y: cy, w: L.cell, h: L.ch - 1 }, st.key!, { color: keyColor(v), strong: now, size });
    letterCell(v, { x: cx, y: cy + L.ch, w: L.cell, h: L.ch - 1 }, st.from, { color: inC, strong: now || (mark && s.dir === 'ent'), size, mark: mark && s.dir === 'ver' });
    letterCell(v, { x: cx, y: cy + 2 * L.ch, w: L.cell, h: L.ch - 1 }, done ? st.to : '', { color: outC, strong: now || (mark && s.dir === 'ver'), faint: !done, size, mark: mark && s.dir === 'ent' });
    v.hit(`pos${i + 1}`, { x: cx, y: cy, w: L.cell, h: 3 * L.ch });
  });
  return L.h;
}

export function drawTextView(v: View, r: Rect, s: TextState): void {
  const x = 8;
  const w = r.w - 16;
  const st = stepsOf(s);
  const cur = s.pos > 0 ? st[s.pos - 1] : undefined;
  const ref = cur && cur.index >= 0 ? cur : st.find((q) => q.index >= 0);
  const shift = ref?.shift ?? 0;
  const plainLetter = ref ? (s.dir === 'ver' ? ref.from : ref.to) : 'A';
  const showSel = !!cur && cur.index >= 0 && s.pos < s.msg.text.length;
  const wide = !v.compact;
  const rad = wide ? Math.min(130, r.h * 0.27) : Math.min(108, w * 0.3);
  const dx = x + rad;
  const dy = 6 + rad;
  drawDisc(v.g, v.th, {
    cx: dx,
    cy: dy,
    r: rad,
    turn: shift,
    selected: showSel ? letterIndex(plainLetter) : null,
    outerLabel: v.tr('plain'),
    innerLabel: v.tr('cipher'),
    center: ref ? `${ref.key} = ${shift}` : '–',
    size: v.compact ? 12 : undefined,
    legendSize: 12,
    legend: !v.compact,
  });
  const tx = x + 2 * rad + (wide ? 22 : 10);
  const tw = r.w - tx - 8;
  let y = 8;
  // Schlüssel als Kacheln mit hervorgehobenem Buchstaben
  text(v, v.tr('keyword'), tx, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  y += 18;
  const cw = Math.min(34, tw / Math.max(1, s.key.length));
  const at = cur && cur.index >= 0 && s.pos < s.msg.text.length ? cur.index % s.key.length : -1;
  [...s.key].forEach((c, i) => {
    letterCell(v, { x: tx + i * cw, y, w: cw, h: 26 }, c, { color: keyColor(v), strong: i === at, size: Math.max(12, Math.min(16, cw * 0.7)) });
    if (cw >= 20) text(v, String(letterIndex(c)), tx + i * cw + cw / 2, y + 40, { size: 12, align: 'center', color: v.th.muted });
  });
  y += 50;
  y += paragraph(v, ref && cur ? `${ref.from} → ${ref.to}: ${sumText(ref.from, shift, s.dir)}` : v.tr(s.dir === 'ver' ? 'tHowSum' : 'tHowDiff'), tx, y, tw, { size: wide ? 14 : 13, weight: 700, maxLines: 4 }) + 8;
  if (wide) {
    y += banner(v, tx, y, tw, textMessage(v, s), s.pos >= s.msg.text.length && s.msg.text ? 'ok' : 'info') + 8;
    const warn = keyWarning(v, s);
    if (warn) y += banner(v, tx, y, tw, warn.text, warn.tone) + 8;
    if (s.same) y += banner(v, tx, y, tw, sameMessage(v, s), 'no') + 8;
    drawTiles(v, { x: tx, y, w: tw, h: dy + rad - y }, [['steine', v.tr('capTiles')], ['schloss', v.tr('capLock')], ['brief', v.tr('capLetter')]], 70, 120);
  }
  y = Math.max(dy + rad + 8, y);
  if (!wide) {
    y += banner(v, x, y, w, textMessage(v, s), s.pos >= s.msg.text.length && s.msg.text ? 'ok' : 'info') + 6;
    const warn = keyWarning(v, s);
    if (warn) y += banner(v, x, y, w, warn.text, warn.tone) + 6;
    if (s.same) y += banner(v, x, y, w, sameMessage(v, s), 'no') + 6;
  }
  // Legende in der Reihenfolge der drei Zeilen
  const [a, b] = s.dir === 'ver' ? ['plain', 'cipher'] : ['cipher', 'plain'];
  const col = (k: string) => (k === 'plain' ? plainColor(v) : cipherColor(v));
  y += 12;
  let lx = x + swatch(v, x, y, v.tr('keyRow'), keyColor(v)) + 14;
  lx += swatch(v, lx, y, v.tr(a!), col(a!)) + 14;
  swatch(v, lx, y, v.tr(b!), col(b!));
  y += 10;
  const notes: string[] = [];
  if (s.msg.replaced.length) notes.push(v.tr('tReplaced', { list: s.msg.replaced.map((q) => `${q.from} → ${q.to}`).join(', ') }));
  if (s.msg.digits) notes.push(v.tr('tDigits'));
  if (s.msg.cut) notes.push(v.tr('tCut'));
  const room = r.h - y - 8 - notes.length * 34;
  y += drawRows(v, x, y, w, room, s) + 8;
  for (const n of notes) y += paragraph(v, n, x, y, w, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 2;
  // Breit stehen Steine, Schloss und Brief schon neben der Scheibe.
  drawTiles(v, { x, y: y + 6, w, h: r.h - y - 12 }, wide ? [['notiz', v.tr('capNote')], ['puzzle', v.tr('capPuzzle')]] : [
    ['steine', v.tr('capTiles')],
    ['schloss', v.tr('capLock')],
    ['brief', v.tr('capLetter')],
    ['notiz', v.tr('capNote')],
  ]);
}
