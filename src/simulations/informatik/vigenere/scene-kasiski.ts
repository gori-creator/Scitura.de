/**
 * Ansicht „Kasiski-Test“ in fünf Schritten: Wiederholungen suchen, Abstände
 * messen, Teiler zählen (Schlüssellänge), in Spalten teilen, jede Spalte wie
 * einen Caesar-Text knacken.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { ALPHABET, LETTER_FREQUENCY, letterCounts, monoFont, shiftLetter } from '../../../sim-core/info';
import { banner, chip, cipherColor, heading, keyColor, letterCell, measure, paragraph, plainColor, text, type Tone, type View } from './common';
import {
  bestShift,
  coincidence,
  columnCoincidence,
  columns,
  decrypt,
  divisors,
  fives,
  fits,
  gcdAll,
  IC_LANGUAGE,
  IC_RANDOM,
  lengthScores,
  MAX_LENGTH,
  repeats,
  suggestLength,
  type Lang,
  type LengthScore,
  type Repeat,
} from './model';
import { drawTiles } from './tiles';

export interface KasiskiInput {
  cipher: string;
  /** Wirklicher Schlüssel (kürzeste Periode), nur zum Vergleich am Ende. */
  truth: string;
  lang: Lang;
}

export interface Analysis extends KasiskiInput {
  reps: Repeat[];
  scores: LengthScore[];
  suggested: number | null;
}

export function analyse(i: KasiskiInput): Analysis {
  const reps = repeats(i.cipher);
  return { ...i, reps, scores: lengthScores(reps), suggested: suggestLength(reps) };
}

export interface KasiskiState {
  a: Analysis;
  /** Schritt 1 … 5. */
  step: number;
  /** Gewählte Länge (0 = Vorschlag des Tests). */
  length: number;
  /** Ausgewählte Wiederholung (ab 0). */
  sel: number;
  /** Ausgewählte Spalte (ab 1) und Verschiebung (−1 = automatisch). */
  col: number;
  shift: number;
  hidden: boolean;
  /** Verdeckt: „Weiter“ wurde versucht und ist gesperrt. */
  blocked?: boolean;
}

type Tr = Pick<View, 'tr' | 'lang' | 'fmt'>;

export const lengthOf = (s: Pick<KasiskiState, 'a' | 'length'>): number => (s.length >= 1 ? Math.min(MAX_LENGTH, s.length) : (s.a.suggested ?? 1));

/** Verschiebung der Spalte i (ab 0): gewählte nur bei der ausgewählten Spalte, sonst die beste. */
export function shiftFor(s: KasiskiState, i: number): number {
  const L = lengthOf(s);
  if (s.shift >= 0 && i === selectedColumn(s)) return s.shift;
  // Verdeckt darf das Diagramm die beste Verschiebung nicht verraten.
  if (s.hidden) return 0;
  return bestShift(columns(s.a.cipher, L)[i]!, s.a.lang);
}

export const selectedColumn = (s: Pick<KasiskiState, 'a' | 'length' | 'col'>): number => Math.max(0, Math.min(lengthOf(s) - 1, s.col - 1));

export const foundKey = (s: KasiskiState): string => Array.from({ length: lengthOf(s) }, (_, i) => ALPHABET[shiftFor(s, i)]!).join('');

/** Ist der gefundene Schlüssel der wirkliche (auch als Vielfaches der Periode)? */
export function isRight(s: KasiskiState): boolean {
  const k = foundKey(s);
  const t = s.a.truth;
  return k.length % t.length === 0 && t.repeat(k.length / t.length) === k;
}

export function kasiskiMessage(v: Tr, s: KasiskiState): { text: string; tone: Tone } {
  const { a } = s;
  const n = a.reps.length;
  if (a.cipher.length < 2) return { text: v.tr('tEmpty'), tone: 'info' };
  if (s.hidden && s.step >= 2) return { text: v.tr(s.blocked ? 'locked' : 'guess'), tone: 'info' };
  if (s.step === 1) return n ? { text: v.tr('k1', { n }), tone: 'info' } : { text: v.tr('kNone'), tone: 'no' };
  if (s.step === 2) {
    if (!n) return { text: v.tr('kNone'), tone: 'no' };
    const max = Math.max(...a.reps.map((r) => r.dist));
    const g = gcdAll(a.reps.map((r) => r.dist));
    return { text: v.tr(g === 1 ? 'k2one' : 'k2', { m: max, g }), tone: 'info' };
  }
  if (s.step === 3) {
    if (a.suggested === null) return { text: v.tr('k3none'), tone: 'no' };
    const max = Math.max(...a.reps.map((r) => r.dist));
    const sc = a.scores[a.suggested - 2]!;
    const chance = a.reps.filter((r) => !fits(r, a.suggested!)).length;
    const parts = [v.tr('k3', { k: a.suggested, c: sc.count, n })];
    if (chance) parts.push(v.tr('k3rest', { z: chance }));
    if (max > MAX_LENGTH) parts.push(v.tr('k3max', { m: max }));
    return { text: parts.join(' '), tone: 'ok' };
  }
  const L = lengthOf(s);
  if (s.step === 4) {
    const ic = columnCoincidence(a.cipher, L);
    const good = ic > (IC_LANGUAGE[a.lang] + IC_RANDOM) / 2;
    return { text: v.tr(good ? 'k4good' : 'k4bad', { k: L, i: v.fmt.fixed(ic, 3) }), tone: good ? 'ok' : 'no' };
  }
  const right = isRight(s);
  return { text: v.tr(right ? 'k5ok' : 'k5no', { key: foundKey(s), k: L }), tone: right ? 'ok' : 'no' };
}

/** Farben der ersten hervorgehobenen Wiederholungen. */
const repColor = (v: View, i: number): string => v.th.series[[0, 1, 2, 4][i % 4]!]!;

const CIRCLED = ['①', '②', '③', '④', '⑤', '⑥'];

/** Geheimtext in Fünfergruppen mit markierten Wiederholungen; gibt die Höhe zurück. */
function cipherText(v: View, x: number, y: number, w: number, room: number, cipher: string, marks: { at: number; len: number; color: string; strong: boolean }[]): number {
  const g = v.g;
  let size = v.compact ? 14 : 15;
  const floor = 12;
  const measureCh = (s: number) => {
    g.save();
    g.font = monoFont(s, 400);
    const cw = g.measureText('M').width;
    g.restore();
    return cw;
  };
  const layoutFor = (s: number) => {
    const cw = measureCh(s);
    const groups = Math.max(1, Math.floor((w - 12 + cw) / (6 * cw)));
    const lines = Math.ceil(cipher.length / (groups * 5));
    return { cw, groups, lines, lh: Math.round(s * 1.55) };
  };
  let L = layoutFor(size);
  while (size > floor && L.lines * L.lh > room) L = layoutFor(--size);
  const per = L.groups * 5;
  const shown = Math.min(L.lines, Math.max(2, Math.floor(room / L.lh)));
  const h = shown * L.lh + 10;
  g.save();
  roundRect(g, x, y, w, h, 6);
  g.fillStyle = withAlpha(cipherColor(v), v.th.dark ? 0.14 : 0.07);
  g.fill();
  g.restore();
  const pos = (i: number) => ({ px: x + 8 + (i % per) * L.cw + Math.floor((i % per) / 5) * L.cw, py: y + 5 + Math.floor(i / per) * L.lh });
  for (const m of marks) {
    for (let k = 0; k < m.len; k++) {
      const i = m.at + k;
      if (i >= cipher.length || Math.floor(i / per) >= shown) continue;
      const p = pos(i);
      g.save();
      g.fillStyle = withAlpha(m.color, m.strong ? 0.5 : 0.26);
      g.fillRect(p.px, p.py + 1, L.cw, L.lh - 2);
      g.fillStyle = m.color;
      g.fillRect(p.px, p.py + L.lh - 3, L.cw, m.strong ? 3 : 2);
      g.restore();
    }
  }
  g.save();
  g.font = monoFont(size, 400);
  g.fillStyle = v.th.text;
  g.textBaseline = 'middle';
  for (let i = 0; i < Math.min(cipher.length, shown * per); i++) {
    const p = pos(i);
    g.fillText(cipher[i]!, p.px, p.py + L.lh / 2);
  }
  g.restore();
  if (shown < L.lines) text(v, '…', x + w - 14, y + h - 6, { size: 14, color: v.th.muted });
  return h;
}

function stepOne(v: View, r: Rect, s: KasiskiState): void {
  const { a } = s;
  const x = r.x;
  const w = r.w;
  let y = r.y;
  const shown = Math.min(a.reps.length, v.compact ? 4 : 5);
  const listH = shown * 27 + 22;
  const marks = a.reps.slice(0, shown).flatMap((rp, i) => {
    const on = i === s.sel;
    return [
      { at: rp.a, len: rp.seq.length, color: repColor(v, i), strong: on },
      { at: rp.b, len: rp.seq.length, color: repColor(v, i), strong: on },
    ];
  });
  heading(v, v.tr('kCipher', { n: a.cipher.length }), x, y + 12, cipherColor(v));
  y += 18;
  y += cipherText(v, x, y, w, Math.max(60, r.h - listH - 40), a.cipher, marks) + 8;
  heading(v, v.tr('kListHead', { n: shown, t: a.reps.length }), x, y + 12);
  y += 20;
  for (let i = 0; i < shown; i++) {
    const rp = a.reps[i]!;
    const row: Rect = { x, y, w, h: 25 };
    const g = v.g;
    g.save();
    roundRect(g, row.x, row.y, row.w, row.h, 6);
    g.fillStyle = withAlpha(repColor(v, i), i === s.sel ? 0.32 : 0.12);
    g.fill();
    g.fillStyle = repColor(v, i);
    g.fillRect(row.x, row.y + 3, 4, row.h - 6);
    g.restore();
    text(v, `${CIRCLED[i]} ${rp.seq}`, x + 12, y + 13, { size: 13, weight: 700, mono: true, base: 'middle' });
    text(v, v.tr('kAt', { a: rp.a + 1, b: rp.b + 1 }), x + w - 8, y + 13, { size: 12.5, align: 'right', base: 'middle' });
    v.hit(`rep${i}`, row, `${rp.seq}: ${v.tr('kAt', { a: rp.a + 1, b: rp.b + 1 })}`);
    y += 27;
  }
  drawTiles(v, { x, y: y + 4, w, h: r.y + r.h - y - 4 }, [['tapete', v.tr('capWall')], ['lupe', v.tr('capLens')], ['perlen', v.tr('capBeads')]], 66, 150);
}

function stepTwo(v: View, r: Rect, s: KasiskiState): void {
  const { a } = s;
  const x = r.x;
  const w = r.w;
  let y = r.y;
  const rowH = 27;
  const max = Math.max(0, ...a.reps.map((q) => q.dist));
  const tileH = v.compact ? 0 : 120;
  const fitRows = Math.max(3, Math.floor((r.h - 24 - tileH - 24) / rowH));
  const L = s.hidden ? null : a.suggested;
  const isChance = (rp: Repeat) => L !== null && !fits(rp, L);
  const shown = a.reps.slice(0, fitRows);
  const cols = v.compact ? [0, 0.28, 0.43, 0.57] : [0.01, 0.2, 0.3, 0.4, 0.66];
  const head = v.compact ? [v.tr('kSeq'), '1.', '2.', v.tr('kDist')] : [v.tr('kSeq'), v.tr('kPos1'), v.tr('kPos2'), v.tr('kDist')];
  head.forEach((h, i) => text(v, h, x + cols[i]! * w, y + 14, { size: 12.5, weight: 700, color: v.th.muted }));
  if (!v.compact) text(v, v.tr('kDivisors'), x + cols[4]! * w, y + 14, { size: 12.5, weight: 700, color: v.th.muted });
  y += 22;
  shown.forEach((rp, i) => {
    const g = v.g;
    g.save();
    roundRect(g, x, y, w, rowH - 2, 5);
    g.fillStyle = i === s.sel ? withAlpha(repColor(v, i), 0.28) : withAlpha(v.th.text, i % 2 ? 0.05 : 0.02);
    g.fill();
    // Zufallstreffer: gestrichelter Rahmen und „Zufall?“
    if (isChance(rp)) {
      g.setLineDash([4, 3]);
      g.strokeStyle = v.th.muted;
      g.lineWidth = 1.5;
      g.stroke();
    }
    g.restore();
    const my = y + rowH / 2 - 1;
    text(v, rp.seq.length > 8 ? `${rp.seq.slice(0, 7)}…` : rp.seq, x + cols[0]! * w + 4, my, { size: 13, mono: true, weight: 700, base: 'middle' });
    text(v, String(rp.a + 1), x + cols[1]! * w, my, { size: 13, base: 'middle' });
    text(v, String(rp.b + 1), x + cols[2]! * w, my, { size: 13, base: 'middle' });
    text(v, `${rp.b + 1} − ${rp.a + 1} = ${rp.dist}`, x + cols[3]! * w, my, { size: 13, weight: 700, base: 'middle' });
    if (!v.compact) text(v, s.hidden ? '?' : `${divisors(rp.dist).join(', ') || '–'}${isChance(rp) ? ` · ${v.tr('kChanceMark')}` : ''}`, x + cols[4]! * w, my, { size: 13, base: 'middle', color: v.th.muted });
    v.hit(`rep${i}`, { x, y, w, h: rowH - 2 }, `${rp.seq}: ${rp.dist}`);
    y += rowH;
  });
  if (a.reps.length > shown.length) {
    text(v, v.tr('kMore', { n: a.reps.length - shown.length }), x, y + 14, { size: 12.5, color: v.th.muted });
    y += 20;
  }
  if (L !== null && shown.some(isChance)) y += paragraph(v, v.tr('kChanceLegend', { k: L }), x, y + 4, w, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 4;
  const sel = a.reps[s.sel] ?? a.reps[0];
  if (sel && v.compact && r.y + r.h - y > 40) {
    y += paragraph(v, v.tr('kSelDiv', { d: sel.dist, list: s.hidden ? '?' : divisors(sel.dist).join(', ') || '–' }), x, y + 4, w, { size: 13, maxLines: 3 }) + 8;
  }
  if (max && !v.compact && r.y + r.h - y > 30) y += paragraph(v, v.tr('kRuler', { m: max }), x, y + 4, w, { size: 13, color: v.th.muted, maxLines: 2 }) + 8;
  drawTiles(v, { x, y: y + 4, w, h: r.y + r.h - y - 4 }, [['lineal', v.tr('capRuler')], ['massband', v.tr('capTape')], ['uhr', v.tr('capClock')]], 60, 130);
}

function stepThree(v: View, r: Rect, s: KasiskiState): void {
  const { a } = s;
  const x = r.x;
  const w = r.w;
  let y = r.y;
  const n = a.reps.length;
  y += paragraph(v, v.tr('k3legend'), x, y, w, { size: 12.5, color: v.th.muted, maxLines: 4 }) + 6;
  text(v, v.tr('kLenCol'), x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  text(v, v.tr('kCountCol'), x + w, y + 12, { size: 12.5, weight: 700, color: v.th.muted, align: 'right' });
  y += 20;
  const rows = a.scores.length;
  const rowH = Math.min(32, Math.max(22, (r.y + r.h - y - 4) / rows));
  const left = 36;
  const right = v.compact ? 78 : 130;
  const bw = w - left - right - 8;
  a.scores.forEach((sc, i) => {
    const ry = y + i * rowH;
    const best = !s.hidden && sc.k === a.suggested;
    const chosen = s.length === sc.k;
    const g = v.g;
    if (best || chosen) {
      g.save();
      roundRect(g, x, ry, w, rowH - 2, 5);
      g.fillStyle = withAlpha(best ? v.th.series[2]! : keyColor(v), 0.16);
      g.fill();
      g.restore();
    }
    const my = ry + rowH / 2 - 1;
    text(v, String(sc.k), x + 22, my, { size: 13, weight: 700, align: 'right', base: 'middle' });
    g.save();
    g.fillStyle = withAlpha(v.th.text, 0.08);
    g.fillRect(x + left, my - 6, bw, 12);
    if (!s.hidden) {
      g.fillStyle = best ? v.th.series[2]! : withAlpha(v.th.series[0]!, 0.7);
      g.fillRect(x + left, my - 6, bw * sc.share, 12);
    }
    // Strich beim Zufallsanteil 1/k
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x + left + bw / sc.k, my - 9);
    g.lineTo(x + left + bw / sc.k, my + 9);
    g.stroke();
    g.restore();
    const label = s.hidden ? '?' : `${v.tr('kOf', { c: sc.count, n })}${best ? ' ✓' : ''}`;
    text(v, label, x + w, my, { size: 12.5, align: 'right', base: 'middle', weight: best ? 700 : 400 });
    v.hit(`len${sc.k}`, { x, y: ry, w, h: rowH - 2 }, v.tr('kPickLen', { k: sc.k }));
  });
  y += rows * rowH;
  drawTiles(v, { x, y: y + 6, w, h: r.y + r.h - y - 6 }, [['puzzle', v.tr('capPuzzle')], ['notiz', v.tr('capNote')]], 60, 120);
}

function stepFour(v: View, r: Rect, s: KasiskiState): void {
  const { a } = s;
  const x = r.x;
  const w = r.w;
  let y = r.y;
  const L = lengthOf(s);
  const cols = columns(a.cipher, L);
  heading(v, v.tr('kColumns', { k: L }), x, y + 12, keyColor(v));
  y += 20;
  const chartH = v.compact ? 170 : 190;
  const rowH = Math.min(26, Math.max(19, (r.y + r.h - y - chartH - 40) / L));
  const sel = selectedColumn(s);
  cols.forEach((c, i) => {
    const g = v.g;
    g.save();
    roundRect(g, x, y, w, rowH - 2, 4);
    g.fillStyle = withAlpha(i === sel ? keyColor(v) : v.th.text, i === sel ? 0.2 : i % 2 ? 0.05 : 0.02);
    g.fill();
    g.restore();
    const my = y + rowH / 2 - 1;
    text(v, String(i + 1), x + 20, my, { size: 13, weight: 700, align: 'right', base: 'middle' });
    const ic = `${v.tr('kIcShort')} ${v.fmt.fixed(coincidence(c), 3)}`;
    const iw = measure(v, ic, 12.5);
    const room = w - 40 - iw - 14;
    let n = c.length;
    while (n > 1 && measure(v, c.slice(0, n), 13, 400, true) > room) n--;
    text(v, n < c.length ? `${c.slice(0, Math.max(1, n - 1))}…` : c, x + 30, my, { size: 13, mono: true, base: 'middle' });
    text(v, ic, x + w - 6, my, { size: 12.5, align: 'right', base: 'middle', color: v.th.muted });
    v.hit(`col${i + 1}`, { x, y, w, h: rowH - 2 }, v.tr('kPickCol', { i: i + 1 }));
    y += rowH;
  });
  y += 8;
  // Gegenprobe nach Friedman: mittlerer Koinzidenzindex für jede Länge
  y += paragraph(v, v.tr('kFriedman'), x, y, w, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 4;
  const room = r.y + r.h - y - 4;
  if (room < 70) return;
  const h = Math.min(chartH, room);
  const bw = w / MAX_LENGTH;
  const base = y + h - 18;
  const g = v.g;
  const scale = (h - 26) / 0.09;
  for (let k = 1; k <= MAX_LENGTH; k++) {
    const ic = columnCoincidence(a.cipher, k);
    const bx = x + (k - 1) * bw;
    g.save();
    g.fillStyle = withAlpha(k === L ? keyColor(v) : v.th.series[0]!, k === L ? 0.95 : 0.45);
    g.fillRect(bx + 3, base - Math.min(h - 26, ic * scale), bw - 6, Math.min(h - 26, ic * scale));
    g.restore();
    text(v, String(k), bx + bw / 2, base + 15, { size: 12, align: 'center', weight: k === L ? 700 : 400 });
    v.hit(`len${k}`, { x: bx, y, w: bw, h }, v.tr('kPickLen', { k }));
  }
  // Vergleichslinie Sprache, Beschriftung über dem Diagramm
  drawTiles(v, { x, y: y + h + 8, w, h: r.y + r.h - y - h - 8 }, [['notiz', v.tr('capNote')], ['puzzle', v.tr('capPuzzle')]], 60, 130);
  g.save();
  g.strokeStyle = v.th.series[2]!;
  g.setLineDash([5, 4]);
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(x, base - IC_LANGUAGE[a.lang] * scale);
  g.lineTo(x + w, base - IC_LANGUAGE[a.lang] * scale);
  g.stroke();
  g.restore();
}

function stepFive(v: View, r: Rect, s: KasiskiState): void {
  const { a } = s;
  const x = r.x;
  const w = r.w;
  let y = r.y;
  const L = lengthOf(s);
  const sel = selectedColumn(s);
  const key = foundKey(s);
  heading(v, v.tr('kKeyHead'), x, y + 12, keyColor(v));
  y += 18;
  const cw = Math.min(40, w / L);
  for (let i = 0; i < L; i++) {
    const rr: Rect = { x: x + i * cw, y, w: cw, h: 34 };
    letterCell(v, rr, s.hidden ? '?' : key[i]!, { color: keyColor(v), strong: i === sel, size: Math.min(18, Math.max(13, cw * 0.55)) });
    text(v, String(i + 1), rr.x + cw / 2, y + 48, { size: 12, align: 'center', color: v.th.muted });
    v.hit(`col${i + 1}`, rr, v.tr('kPickCol', { i: i + 1 }));
  }
  y += 56;
  const col = columns(a.cipher, L)[sel]!;
  const sh = shiftFor(s, sel);
  const dec = [...col].map((c) => shiftLetter(c, -sh)).join('');
  // Knöpfe zum Ausprobieren der Verschiebung
  const bh = 36;
  chip(v, { x, y, w: 44, h: bh }, '◀');
  v.hit('shift-', { x, y, w: 44, h: bh }, v.tr('prevOf', { n: v.tr('kShift') }));
  chip(v, { x: x + 50, y, w: 44, h: bh }, '▶');
  v.hit('shift+', { x: x + 50, y, w: 44, h: bh }, v.tr('nextOf', { n: v.tr('kShift') }));
  chip(v, { x: x + 100, y, w: 76, h: bh }, v.tr('kBest'), { active: s.shift < 0 });
  v.hit('shiftbest', { x: x + 100, y, w: 76, h: bh }, v.tr('kBest'));
  const info = s.hidden ? v.tr('guess') : v.tr('kColShift', { i: sel + 1, s: sh, c: ALPHABET[sh]! });
  if (v.compact) y += bh + 4 + paragraph(v, info, x, y + bh + 4, w, { size: 13, weight: 700, maxLines: 2 }) + 2;
  else {
    paragraph(v, info, x + 186, y + 6, w - 186, { size: 13, weight: 700, maxLines: 2 });
    y += bh + 6;
  }
  y += paragraph(v, v.tr('kChartLegend'), x, y, w, { size: 12, color: v.th.muted, maxLines: 2 }) + 4;
  const chartH = Math.min(100, Math.max(70, r.h * 0.2));
  const n = letterCounts(dec);
  const total = n.reduce((p, q) => p + q, 0) || 1;
  const ref = LETTER_FREQUENCY[a.lang];
  const max = Math.max(...ref, ...n.map((q) => (100 * q) / total));
  const bw = w / 26;
  const base = y + chartH - 16;
  const g = v.g;
  for (let i = 0; i < 26; i++) {
    const bx = x + i * bw;
    const h = (((100 * n[i]!) / total) / max) * (chartH - 20);
    g.save();
    g.fillStyle = withAlpha(plainColor(v), 0.6);
    g.fillRect(bx + 1, base - h, bw - 2, h);
    g.fillStyle = v.th.text;
    g.beginPath();
    g.arc(bx + bw / 2, base - (ref[i]! / max) * (chartH - 20), 2.6, 0, Math.PI * 2);
    g.fill();
    g.restore();
    text(v, ALPHABET[i]!, bx + bw / 2, base + 13, { size: 12, align: 'center', color: v.th.muted });
  }
  y += chartH + 6;
  const plain = decrypt(a.cipher, key);
  heading(v, v.tr('kPlain'), x, y + 12, plainColor(v));
  y += 18;
  y += cipherText(v, x, y, w, Math.max(40, r.y + r.h - y - 4), s.hidden ? '?'.repeat(40) : plain, []) + 6;
  drawTiles(v, { x, y, w, h: r.y + r.h - y - 4 }, [['schloss', v.tr('capLock')], ['bund', v.tr('capBunch')], ['karte', v.tr('capMap')]], 60, 130);
}

export function drawKasiski(v: View, r: Rect, s: KasiskiState): void {
  const x = 8;
  const w = r.w - 16;
  let y = 6;
  const cw = (w - 4 * 6) / 5;
  for (let i = 1; i <= 5; i++) {
    const rr: Rect = { x: x + (i - 1) * (cw + 6), y, w: cw, h: v.compact ? 40 : 34 };
    const name = v.tr(`kStep${i}`);
    chip(v, rr, v.compact ? String(i) : `${i} ${name}`, { active: i === s.step });
    v.hit(`step${i}`, rr, `${i} ${name}`);
  }
  y += v.compact ? 46 : 40;
  if (v.compact) {
    text(v, `${s.step}: ${v.tr(`kStep${s.step}`)}`, x, y + 12, { size: 14, weight: 700 });
    y += 20;
  }
  const msg = kasiskiMessage(v, s);
  y += banner(v, x, y, w, msg.text, msg.tone) + 8;
  const area: Rect = { x, y, w, h: r.h - y - 6 };
  [stepOne, stepTwo, stepThree, stepFour, stepFive][s.step - 1]!(v, area, s);
}

/** Geheimtext in Fünfergruppen für die Textausgabe. */
export const groupedCipher = (a: Analysis): string => fives(a.cipher);
