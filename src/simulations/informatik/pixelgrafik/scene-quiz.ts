/**
 * Ansicht „Üben“: Aufgabe mit Material (Bitzeilen, Farbfeld, Rechnung oder
 * Graustufen-Leiste), Antworten zum Antippen (auch kleine Bitbilder) oder
 * Zahl im Eingabefeld; nach dem Prüfen folgt der Lösungsweg.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, paragraph, text, wrap, type View } from './common';
import { gridFromRows, levelGray, levels } from './model';
import { cssColor, drawPixelGrid, inkOn } from './scene-grid';
import { drawTile } from './tiles';
import type { PixTask } from './tasks';

export interface QuizState {
  task: PixTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

const WHITE = { r: 255, g: 255, b: 255 };
const BLACK = { r: 0, g: 0, b: 0 };

/** Kleines Bitbild (1 = schwarz) in einem Rechteck. */
function drawMiniGrid(v: View, r: Rect, rows: string[]): void {
  const grid = gridFromRows(rows);
  const cell = Math.max(3, Math.floor(Math.min(r.w / grid.w, r.h / grid.h)));
  drawPixelGrid(v, { x: r.x + (r.w - cell * grid.w) / 2, y: r.y + (r.h - cell * grid.h) / 2, cell, cols: grid.w, rows: grid.h }, { color: (x, y) => (grid.bits[y]![x] ? BLACK : WHITE), lines: cell >= 8 });
}

/** Zeilenabstand der Bitzeilen (auf dem Handy bei vielen Zeilen enger). */
function rowStep(v: View, n: number): number {
  return v.compact && n > 4 ? 19 : 26;
}

/** Höhe des Materials bei gegebener Breite. */
function materialHeight(v: View, t: PixTask): number {
  const m = t.material;
  switch (m.type) {
    case 'rows':
      return m.rows.length * rowStep(v, m.rows.length) + 20;
    case 'color':
      return 84;
    case 'formula':
      return m.lines.length * 30 + 20;
    case 'gray':
      return v.compact ? 70 : 80;
  }
}

/** Passendes Bild unter dem Material (nur bei genug Platz). */
function tileFor(t: PixTask): { key: string; caption: string } {
  if (t.material.type === 'rows') return { key: 'perlen', caption: 'tilePerlen' };
  if (t.material.type === 'gray') return { key: 'stick', caption: 'tileStick' };
  // Arten wie in tasks.ts: Farben 3–5, 8, 10; Speicher 6, 7, 11; Kamera 12
  if (t.kind === 12) return { key: 'kamera', caption: 'tileKamera' };
  if (t.kind === 6 || t.kind === 7 || t.kind === 11) return { key: 'karte', caption: 'tileKarte' };
  if (t.kind === 3 || t.kind === 8) return { key: 'mosaik', caption: 'tileMosaik' };
  return { key: 'licht', caption: 'tileLicht' };
}

function drawMaterial(v: View, r: Rect, t: PixTask): void {
  const g = v.g;
  const th = v.th;
  const m = t.material;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.07 : 0.04);
  g.fill();
  g.restore();
  if (m.type === 'rows') {
    // Bitzeilen in Vierergruppen
    const step = rowStep(v, m.rows.length);
    m.rows.forEach((row, i) => {
      const y = r.y + 10 + (i + 0.5) * step;
      text(v, String(i + 1), r.x + 20, y, { size: 12, color: th.muted, align: 'right', base: 'middle', mono: true });
      text(v, row.replace(/(.{4})(?=.)/g, '$1 '), r.x + 34, y, { size: step < 26 ? 14.5 : 16, mono: true, base: 'middle' });
    });
    return;
  }
  if (m.type === 'formula') {
    m.lines.forEach((ln, i) => text(v, ln, r.x + r.w / 2, r.y + 10 + i * 30 + 15, { size: 17, mono: true, align: 'center', base: 'middle', weight: 700 }));
    return;
  }
  if (m.type === 'color') {
    const c = m.colors[0]!;
    g.save();
    roundRect(g, r.x + 12, r.y + 12, r.w - 24, r.h - 24, 8);
    g.fillStyle = cssColor(c);
    g.fill();
    g.strokeStyle = withAlpha(th.text, 0.35);
    g.lineWidth = 1;
    g.stroke();
    g.restore();
    text(v, m.labels[0]!, r.x + r.w / 2, r.y + r.h / 2, { size: 20, weight: 700, mono: true, align: 'center', base: 'middle', color: inkOn(c) });
    return;
  }
  // Graustufen-Leiste mit Stufennummern
  const L = levels(m.bits);
  const w = (r.w - 20) / L;
  for (let k = 0; k < L; k++) {
    const val = levelGray(k, m.bits);
    g.fillStyle = cssColor({ r: val, g: val, b: val });
    g.fillRect(r.x + 10 + k * w, r.y + 10, w + 0.5, r.h - 34);
    if (w >= 16) text(v, String(k), r.x + 10 + (k + 0.5) * w, r.y + r.h - 10, { size: 11.5, align: 'center', mono: true, color: th.muted });
  }
  g.save();
  g.strokeStyle = withAlpha(th.text, 0.4);
  g.lineWidth = 1;
  g.strokeRect(r.x + 10, r.y + 10, r.w - 20, r.h - 34);
  g.restore();
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const pad = 10;
  const c: Rect = {
    x: r.x + pad,
    y: r.y + pad,
    w: r.w - 2 * pad,
    h: r.h - 2 * pad,
  };
  const t = s.task;
  const accent = t.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  card(v, c, accent);
  const inner: Rect = { x: c.x + 14, y: c.y + 12, w: c.w - 28, h: c.h - 24 };
  const wide = !v.compact && inner.w >= 640;
  let y = inner.y;
  text(v, `${v.tr('qTitle', { n: t.n })} · ${v.tr(t.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, inner.x, y + 14, { size: wide ? 16 : 14.5, weight: 700, color: accent });
  const score = v.tr('qScore', {
    k: s.score.right,
    n: s.score.total,
    s: s.score.streak,
  });
  if (wide)
    text(v, score, inner.x + inner.w, y + 14, {
      size: 12.5,
      color: v.th.muted,
      align: 'right',
    });
  else {
    y += 20;
    text(v, score, inner.x, y + 14, { size: 12.5, color: v.th.muted });
  }
  y += 28;

  let qx = inner.x;
  let qw = inner.w;
  const matH = materialHeight(v, t);
  if (wide) {
    const mw = Math.min(380, inner.w * 0.4);
    drawMaterial(v, { x: inner.x, y, w: mw, h: Math.min(inner.y + inner.h - y, matH) }, t);
    const ty = y + matH + 14;
    const th = Math.min(230, inner.y + inner.h - ty);
    if (th >= 120) {
      const tile = tileFor(t);
      drawTile(v, { x: inner.x, y: ty, w: Math.min(mw, 300), h: th }, tile.key, v.tr(tile.caption));
    }
    qx = inner.x + mw + 18;
    qw = inner.w - mw - 18;
  } else {
    const mh = matH;
    drawMaterial(v, { x: inner.x, y, w: inner.w, h: mh }, t);
    y += mh + 10;
  }
  let qy = y;
  qy +=
    paragraph(v, t.question[v.lang], qx, qy, qw, {
      size: wide ? 15 : 13.5,
      weight: 500,
      maxLines: 5,
    }) + 8;

  if (t.options && t.gridOptions) {
    // Antworten als Bitbilder: 4 nebeneinander, sehr schmal 2 × 2
    text(v, v.tr('qHow'), qx, qy + 11, { size: 12.5, color: v.th.muted });
    qy += 20;
    const cols = qw < 280 ? 2 : 4;
    const gap = v.compact ? 6 : 10;
    const bw = (qw - gap * (cols - 1)) / cols;
    const bh = Math.min(bw + 24, 150);
    t.options.forEach((o, i) => {
      const rr: Rect = { x: qx + (i % cols) * (bw + gap), y: qy + Math.floor(i / cols) * (bh + gap), w: bw, h: bh };
      const selected = s.answer.trim() === String(i + 1);
      const correct = (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2)) && i === t.answer;
      const wrong = s.verdict === 'wrong' && selected;
      const g = v.g;
      g.save();
      roundRect(g, rr.x, rr.y, rr.w, rr.h, 9);
      g.fillStyle = correct ? withAlpha(v.th.series[2]!, 0.18) : selected ? withAlpha(accent, v.th.dark ? 0.24 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
      g.fill();
      g.strokeStyle = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? accent : withAlpha(v.th.text, 0.2);
      g.lineWidth = selected || correct ? 2.5 : 1;
      g.setLineDash(wrong ? [5, 3] : []);
      g.stroke();
      g.restore();
      const mark = correct ? ' ✓' : wrong ? ' ✗' : '';
      text(v, `${i + 1}${mark}`, rr.x + rr.w / 2, rr.y + 15, { size: 13, weight: 700, align: 'center', color: correct ? v.th.series[2]! : wrong ? v.th.series[1]! : accent });
      drawMiniGrid(v, { x: rr.x + 8, y: rr.y + 22, w: rr.w - 16, h: rr.h - 30 }, t.gridOptions![i]!);
      v.hit(`opt${i + 1}`, rr, o[v.lang]);
    });
    qy += Math.ceil(t.options.length / cols) * (bh + gap);
  } else if (t.options) {
    text(v, v.tr('qHow'), qx, qy + 11, { size: 12.5, color: v.th.muted });
    qy += 20;
    const rowH = v.compact ? 48 : 44;
    t.options.forEach((o, i) => {
      const selected = s.answer.trim() === String(i + 1);
      const correct = (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2)) && i === t.answer;
      const wrong = s.verdict === 'wrong' && selected;
      const rr: Rect = { x: qx, y: qy, w: qw, h: rowH };
      const g = v.g;
      g.save();
      roundRect(g, rr.x, rr.y, rr.w, rr.h, 9);
      g.fillStyle = correct ? withAlpha(v.th.series[2]!, 0.18) : wrong ? withAlpha(v.th.series[1]!, 0.14) : selected ? withAlpha(accent, v.th.dark ? 0.24 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
      g.fill();
      g.strokeStyle = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? accent : withAlpha(v.th.text, 0.2);
      g.lineWidth = selected || correct ? 2 : 1;
      g.setLineDash(wrong ? [5, 3] : []);
      g.stroke();
      g.restore();
      text(v, String(i + 1), rr.x + 18, rr.y + rr.h / 2, {
        size: 14,
        weight: 700,
        align: 'center',
        base: 'middle',
        color: accent,
      });
      const size = t.monoOptions ? 12.5 : 13.5;
      const lines = wrap(v, o[v.lang], rr.w - 60, size, 400, !!t.monoOptions).slice(0, 2);
      lines.forEach((ln, k) => text(v, ln, rr.x + 36, rr.y + rr.h / 2 + (k - (lines.length - 1) / 2) * 17, { size, base: 'middle', mono: !!t.monoOptions }));
      if (correct)
        text(v, '✓', rr.x + rr.w - 16, rr.y + rr.h / 2, {
          size: 16,
          weight: 700,
          color: v.th.series[2]!,
          align: 'center',
          base: 'middle',
        });
      if (wrong)
        text(v, '✗', rr.x + rr.w - 16, rr.y + rr.h / 2, {
          size: 16,
          weight: 700,
          color: v.th.series[1]!,
          align: 'center',
          base: 'middle',
        });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      qy += rowH + 6;
    });
  } else {
    const unit = t.unit ? ` (${t.unit[v.lang]})` : '';
    text(v, v.tr('qHowNum', { unit }), qx, qy + 11, {
      size: 12.5,
      color: v.th.muted,
    });
    qy += 24;
    if (s.answer.trim()) {
      text(
        v,
        v.tr('qYour', {
          a: s.answer.trim() + (t.unit ? ` ${t.unit[v.lang]}` : ''),
        }),
        qx,
        qy + 12,
        { size: 15, weight: 700, mono: true },
      );
      qy += 26;
    }
  }

  if (s.verdict) {
    const col = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
    const mark = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
    qy += paragraph(v, mark + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid'), qx, qy, qw, { size: 14, weight: 700, color: col, maxLines: 2 }) + 2;
    if (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2)) {
      const room = Math.max(40, inner.y + inner.h - qy);
      paragraph(v, t.solution[v.lang], qx, qy, qw, {
        size: wide ? 13.5 : 12.5,
        color: v.th.muted,
        maxLines: Math.max(2, Math.floor(room / 17)),
      });
    } else if (s.verdict === 'wrong') {
      paragraph(v, v.tr('qAgain'), qx, qy, qw, {
        size: 13,
        color: v.th.muted,
        maxLines: 2,
      });
    }
  }
  // Schmal: Bild unten, solange noch kein Lösungsweg dort steht
  const free = inner.y + inner.h - qy;
  if (!wide && !s.verdict && free >= 170) {
    const th = Math.min(190, free - 16);
    const tile = tileFor(t);
    drawTile(v, { x: inner.x, y: qy + 14, w: Math.min(inner.w, 250), h: th }, tile.key, v.tr(tile.caption));
  }
}
