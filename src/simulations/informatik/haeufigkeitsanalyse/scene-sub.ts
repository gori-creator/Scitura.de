/**
 * Ansicht „Substitution knacken“: Geheimtext mit Vermutungen darüber, Liste der
 * Geheimbuchstaben, Buchstabenfeld zum Antippen und Hinweise aus Paaren und
 * kurzen Wörtern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { ALPHABET, letterIndex } from '../../../sim-core/info';
import { chip, heading, paragraph, text, type View } from './common';
import { COMMON_PAIRS, COMMON_WORDS, correctCount, hints, letterList, parseMap, solved, type Lang } from './model';
import { banner, cipherColor, textColor, type Tone } from './parts';
import { drawTile } from './tiles';

export interface SubState {
  cipher: string;
  map: string;
  /** Geheimtextalphabet der Lösung oder `null` (eigener Text). */
  alphabet: string | null;
  lang: Lang;
  /** Gewählter Geheimbuchstabe. */
  sel: string;
  note: string;
  hidden: boolean;
}

type Tr = Pick<View, 'tr'>;

export function subMessage(v: Tr, s: SubState): { text: string; tone: Tone } {
  if (s.alphabet && !s.hidden && solved(s.cipher, s.map, s.alphabet)) return { text: v.tr('sSolved'), tone: 'ok' };
  if (s.note) return { text: s.note, tone: 'info' };
  if (s.sel) return { text: v.tr('sPicked', { c: s.sel, n: letterList(s.cipher).find((x) => x.item === s.sel)?.n ?? 0 }), tone: 'info' };
  return { text: v.tr('sPick'), tone: 'info' };
}

export function hintLines(v: Tr, s: SubState): string[] {
  const all = hints(s.cipher);
  const out: string[] = [];
  // Alle kurzen Wörter in eine Zeile, damit am Handy Platz bleibt
  const short = all.filter((h) => h.kind === 'word3');
  if (short.length) out.push(v.tr('sHWord3', { c: short.map((h) => `${h.cipher} (${h.n}×)`).join(', '), list: COMMON_WORDS[s.lang].filter((w) => w.length === 3).join(', ') }));
  const single = all.find((h) => h.kind === 'word1');
  if (single) out.push(v.tr('sHWord1', { c: single.cipher, list: v.tr(s.lang === 'de' ? 'sW1de' : 'sW1en') }));
  const pairs = all.filter((h) => h.kind === 'pair');
  if (pairs.length) out.push(v.tr('sHPair', { c: pairs.map((h) => `${h.cipher} (${h.n}×)`).join(', '), list: COMMON_PAIRS[s.lang].slice(0, 4).join(', ') }));
  return out.length ? out : [v.tr('sHNone')];
}

/** Umbruch zwischen Wörtern: Zeilen mit Anfangsstelle. */
export function wrapCells(t: string, cols: number): { from: number; to: number }[] {
  const rows: { from: number; to: number }[] = [];
  let from = 0;
  while (from < t.length) {
    let to = Math.min(t.length, from + cols);
    if (to < t.length && t[to] !== ' ') {
      const space = t.lastIndexOf(' ', to);
      if (space > from) to = space;
    }
    rows.push({ from, to });
    from = to;
    while (t[from] === ' ') from++;
  }
  return rows;
}

/** Text in Spalten: oben die Vermutung, unten das Geheimzeichen. Gibt die Höhe zurück. */
function drawCells(v: View, x: number, y: number, w: number, room: number, s: SubState): number {
  const g = v.g;
  const min = v.compact ? 11.5 : 14;
  let cw = v.compact ? 14 : 18;
  let rows = wrapCells(s.cipher, Math.floor(w / cw));
  const low = v.compact ? 33 : 31;
  while (cw > min && rows.length * low > room) {
    cw -= 0.5;
    rows = wrapCells(s.cipher, Math.floor(w / cw));
  }
  const rowH = Math.max(low, Math.min(38, room / Math.max(1, rows.length)));
  const show = rows.slice(0, Math.max(1, Math.floor(room / rowH)));
  const map = parseMap(s.map);
  show.forEach((row, k) => {
    const top = y + k * rowH;
    for (let i = row.from; i < row.to; i++) {
      const c = s.cipher[i]!;
      const cx = x + (i - row.from) * cw;
      const idx = letterIndex(c);
      if (idx < 0) {
        if (c !== ' ') text(v, c, cx + cw / 2, top + 22, { size: 13, align: 'center', mono: true, color: v.th.muted });
        continue;
      }
      const sel = c === s.sel;
      g.save();
      if (sel) {
        g.fillStyle = withAlpha(cipherColor(v), v.th.dark ? 0.4 : 0.28);
        g.fillRect(cx, top, cw, rowH - 3);
      }
      g.restore();
      const guess = map[idx]!;
      text(v, guess === '-' ? '·' : guess, cx + cw / 2, top + 12, { size: 14, weight: 700, align: 'center', mono: true, color: guess === '-' ? v.th.muted : textColor(v) });
      text(v, c, cx + cw / 2, top + Math.min(rowH - 8, 27), { size: 13, align: 'center', mono: true, color: sel ? v.th.text : cipherColor(v) });
      v.hit(`c${c}`, { x: cx, y: top, w: cw, h: rowH });
    }
  });
  if (show.length < rows.length) text(v, '…', x + w - 8, y + show.length * rowH - 4, { size: 14, align: 'right' });
  return show.length * rowH;
}

/** Die vorkommenden Geheimbuchstaben, häufigste zuerst, darunter die Vermutung. */
function cipherChips(v: View, x: number, y: number, w: number, s: SubState): number {
  const g = v.g;
  const list = letterList(s.cipher);
  const cols = v.compact ? 8 : Math.max(13, list.length);
  const cw = w / cols;
  const ch = v.compact ? 40 : 52;
  const map = parseMap(s.map);
  list.forEach((it, i) => {
    const r: Rect = { x: x + (i % cols) * cw + 1.5, y: y + Math.floor(i / cols) * (ch + 4), w: cw - 3, h: ch };
    const on = it.item === s.sel;
    const p = map[letterIndex(it.item)]!;
    g.save();
    roundRect(g, r.x, r.y, r.w, r.h, 7);
    g.fillStyle = on ? withAlpha(cipherColor(v), v.th.dark ? 0.4 : 0.25) : withAlpha(v.th.text, 0.05);
    g.fill();
    g.strokeStyle = on ? cipherColor(v) : withAlpha(v.th.text, 0.2);
    g.lineWidth = on ? 2.5 : 1;
    g.stroke();
    g.restore();
    const mid = r.x + r.w / 2;
    if (v.compact) text(v, `${it.item} ${it.n}`, mid, r.y + 13, { size: 12, weight: 700, align: 'center', mono: true, color: cipherColor(v) });
    else {
      text(v, it.item, mid, r.y + 15, { size: 14, weight: 700, align: 'center', mono: true, color: cipherColor(v) });
      text(v, String(it.n), mid, r.y + 29, { size: 11, align: 'center', color: v.th.muted });
    }
    text(v, p === '-' ? '·' : p, mid, r.y + (v.compact ? 31 : 46), { size: 15, weight: 700, align: 'center', mono: true, color: p === '-' ? v.th.muted : textColor(v) });
    v.hit(`c${it.item}`, r, `${it.item}: ${it.n}, ${p === '-' ? '?' : p}`);
  });
  return Math.ceil(list.length / cols) * (ch + 4);
}

/** Buchstabenfeld A bis Z und Löschen. */
function keyboard(v: View, x: number, y: number, w: number, s: SubState): number {
  const cols = v.compact ? 10 : 14;
  const cw = w / cols;
  const ch = v.compact ? 44 : 34;
  const map = parseMap(s.map);
  const used = new Set([...map].filter((c) => c !== '-'));
  const cur = s.sel ? map[letterIndex(s.sel)] : '';
  [...ALPHABET].forEach((c, i) => {
    const r: Rect = { x: x + (i % cols) * cw + 1.5, y: y + Math.floor(i / cols) * (ch + 4), w: cw - 3, h: ch };
    chip(v, r, c, { active: c === cur, size: 15, disabled: used.has(c) && c !== cur });
    v.hit(`p${c}`, r, c);
  });
  const rows = Math.ceil(28 / cols);
  const del: Rect = { x: x + (26 % cols) * cw + 1.5, y: y + Math.floor(26 / cols) * (ch + 4), w: cw * 2 - 3, h: ch };
  chip(v, del, v.tr('sClear'), { size: 12.5 });
  v.hit('p-', del, v.tr('sClear'));
  return rows * (ch + 4);
}

export function drawSub(v: View, r: Rect, s: SubState): void {
  const x = 8;
  const w = r.w - 16;
  let y = 4;
  const msg = subMessage(v, s);
  y += banner(v, x, y, w, msg.text, msg.tone, v.compact ? 54 : 34) + 6;
  const progress = !s.alphabet ? v.tr('sOwn') : s.hidden ? '' : v.tr('sProgress', { n: correctCount(s.cipher, s.map, s.alphabet), m: letterList(s.cipher).length });
  if (progress) {
    y += paragraph(v, progress, x, y, w, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 4;
  }
  const lines = hintLines(v, s);
  const pad = (): void => {
    heading(v, v.tr('sKeys'), x, y + 12, textColor(v));
    y += 18;
    y += keyboard(v, x, y, w, s) + 6;
    heading(v, v.tr('sCells'), x, y + 12, cipherColor(v));
    y += 18;
    y += cipherChips(v, x, y, w, s) + 4;
  };
  const hintList = (hx: number, hy: number, hw: number, max: number): number => {
    heading(v, v.tr('sHints'), hx, hy + 12);
    hy += 20;
    for (const ln of lines.slice(0, max)) {
      if (hy > r.h - 20) break;
      hy += paragraph(v, ln, hx, hy, hw, { size: 12.5, maxLines: 3 }) + 4;
    }
    return hy;
  };

  if (v.compact) {
    // Schmal: erst der Text, darunter Buchstabenfeld, Geheimbuchstaben und Hinweise
    y += drawCells(v, x, y, w, Math.max(150, Math.min(430, r.h - y - 450)), s) + 8;
    pad();
    const hy = hintList(x, y, w, 4);
    if (r.h - hy > 90) drawTile(v, { x, y: hy + 4, w, h: Math.min(130, r.h - hy - 10) }, 'detektiv', '');
    return;
  }

  pad();
  const wide = w >= 560;
  const side = wide ? 250 : 0;
  const textW = w - (side ? side + 14 : 0);
  const used = drawCells(v, x, y, textW, Math.max(90, r.h - y - 8), s);
  if (wide) {
    const hy = hintList(x + textW + 14, y, side, 4);
    if (r.h - hy > 70) drawTile(v, { x: x + textW + 14, y: hy + 2, w: side, h: Math.min(110, r.h - hy - 8) }, 'detektiv', '');
  } else hintList(x, y + used + 6, w, 4);
}
