/**
 * Ansicht „Umrechnen schrittweise“: Dezimal ↔ Binär ↔ Hexadezimal mit
 * sichtbarem Rechenweg (Restverfahren, Horner-Schema, Stellenwertsumme,
 * Vierergruppen). Die Ansicht liest nur die fertigen Schritte aus dem Modell
 * (`buildConversion`), sie rechnet nichts selbst.
 *
 * Links die Tabelle der bisherigen Schritte, rechts (auf breiter Bühne) der
 * Code der Lehrsprache mit hervorgehobener Zeile und die Zähler; unten der
 * Satz zum aktuellen Schritt, derselbe, den Bildschirmleser vorgelesen bekommen.
 */
import { roundRect, withAlpha } from '../../../sim-core';
import { drawCodePanel, drawCounters, monoFont, withBase, type Step } from '../../../sim-core/info';
import { drawArrow, drawBadge, drawBanner, drawPanel, drawWrapped, fitSize, isNarrow, label, mono, padOf, wrapLines, type Env } from './common';
import {
  baseName,
  codeFor,
  methodTitle,
  power,
  problemText,
  remaindersSoFar,
  runningValue,
  shownDigits,
  type ConvBase,
  type ConvState,
  type Conversion,
  type InputProblem,
  type Plan,
} from './model';

export interface ConvScene {
  from: ConvBase;
  to: ConvBase;
  /** Eingabetext, wie er getippt wurde (für die Anzeige bei Fehlern). */
  typed: string;
  conv: Conversion | null;
  problem: InputProblem | null;
  step: Step<ConvState> | null;
  stepNo: number;
  stepTotal: number;
}

/** Eine Zeile der Tabelle. */
interface RowDraw {
  text: string;
  /** Text vor dem Kasten („Rest“). */
  tail?: string;
  /** Inhalt des Kastens (Rest-Ziffer). */
  box?: string;
  /** Kleiner Zusatz hinter dem Kasten. */
  note?: string;
  /** Rechtsbündiger Text (Teilsumme). */
  right?: string;
}

const padStart = (s: string, n: number) => s.padStart(n, ' ');

/** Zeilen der Tabelle für die ersten `shown` Schritte. */
export function rowsFor(plan: Plan, shown: number, lang: 'de' | 'en'): RowDraw[] {
  const rest = lang === 'de' ? 'Rest' : 'rem.';
  switch (plan.kind) {
    case 'divide': {
      const rows = plan.rows.slice(0, shown);
      const wd = Math.max(...plan.rows.map((r) => String(r.dividend).length));
      return rows.map((r) => ({
        text: `${padStart(String(r.dividend), wd)} : ${r.base} = ${padStart(String(r.quotient), wd)}`,
        tail: rest,
        box: r.digit,
        note: r.remainder >= 10 ? `= ${r.remainder}` : undefined,
      }));
    }
    case 'horner': {
      const rows = plan.rows.slice(0, shown);
      const w = Math.max(...plan.rows.map((r) => String(r.after).length));
      return rows.map((r) => ({
        text: `${padStart(String(r.before), w)} · ${r.base} + ${padStart(String(r.digitValue), 2)} = ${padStart(String(r.after), w)}`,
        note: r.digitValue >= 10 ? `(${r.digit})` : undefined,
      }));
    }
    case 'sum': {
      const rows = plan.rows.slice(0, shown);
      const wp = Math.max(...plan.rows.map((r) => String(r.placeValue).length));
      const wv = Math.max(...plan.rows.map((r) => String(r.value).length));
      return rows.map((r, i) => ({
        text: `${padStart(String(r.digitValue), 2)} · ${power(plan.base, r.power).padEnd(plan.rows.length > 10 ? 4 : 3, ' ')} = ${padStart(String(r.digitValue), 2)} · ${padStart(String(r.placeValue), wp)} = ${padStart(String(r.value), wv)}`,
        right: `Σ ${plan.running[i]}`,
        note: r.digitValue >= 10 ? `(${r.digit})` : undefined,
      }));
    }
    case 'nibbles':
      return plan.rows.slice(0, shown).map((r) => ({
        text:
          plan.dir === 'toHex'
            ? `${r.from} = ${r.terms.length ? r.terms.join(' + ') : '0'} = ${r.value}`
            : `${r.from} = ${r.value} = ${r.terms.length ? r.terms.join(' + ') : '0'}`,
        tail: '→',
        box: r.to,
      }));
    case 'same':
      return [];
  }
}

/** Ziffernleiste über der Tabelle: Zellen, Gruppengrenzen und die gerade bearbeitete Spanne. */
export function stripFor(plan: Plan, input: string, shown: number): { cells: string[]; gapAfter: Set<number>; current: [number, number] | null } | null {
  if (plan.kind === 'horner' || plan.kind === 'sum') {
    const cells = input.split('');
    const gapAfter = new Set<number>();
    if (plan.base === 2) cells.forEach((_, i) => (cells.length - 1 - i) % 4 === 0 && i < cells.length - 1 && gapAfter.add(i));
    return { cells, gapAfter, current: shown > 0 ? [Math.min(shown, cells.length) - 1, Math.min(shown, cells.length)] : null };
  }
  if (plan.kind === 'nibbles') {
    if (plan.dir === 'toHex') {
      const cells = plan.rows.flatMap((r) => r.from.split(''));
      const gapAfter = new Set<number>();
      plan.rows.forEach((_, k) => k < plan.rows.length - 1 && gapAfter.add(k * 4 + 3));
      return { cells, gapAfter, current: shown > 0 ? [(shown - 1) * 4, shown * 4] : null };
    }
    const cells = plan.rows.map((r) => r.from);
    return { cells, gapAfter: new Set(), current: shown > 0 ? [shown - 1, shown] : null };
  }
  return null;
}

function drawStrip(env: Env, strip: NonNullable<ReturnType<typeof stripFor>>, x: number, y: number, w: number): number {
  const { g, theme } = env;
  const count = strip.cells.length;
  const gaps = strip.gapAfter.size;
  const gap = 4;
  const groupGap = 10;
  const cell = Math.max(18, Math.min(38, (w - (count - 1 - gaps) * gap - gaps * groupGap) / count));
  const total = count * cell + (count - 1 - gaps) * gap + gaps * groupGap;
  let cx = x + Math.max(0, (w - total) / 2);
  strip.cells.forEach((c, i) => {
    const cur = strip.current && i >= strip.current[0] && i < strip.current[1];
    const done = strip.current && i < strip.current[0];
    g.save();
    g.fillStyle = cur ? withAlpha(theme.series[0]!, theme.dark ? 0.35 : 0.2) : done ? withAlpha(theme.text, 0.08) : theme.bg;
    roundRect(g, cx, y + 12, cell, cell, 6);
    g.fill();
    g.strokeStyle = cur ? theme.series[0]! : withAlpha(theme.text, 0.35);
    g.lineWidth = cur ? 3 : 1.5;
    g.stroke();
    g.restore();
    mono(env, c, cx + cell / 2, y + 12 + cell / 2 + 1, { size: Math.min(20, cell * 0.6), weight: cur ? 700 : 400, align: 'center', base: 'middle', color: done ? theme.muted : theme.text });
    if (cur && i === strip.current![0]) mono(env, '▼', cx + ((strip.current![1] - strip.current![0]) * cell) / 2, y - 2, { size: 12, color: theme.series[0]!, align: 'center' });
    cx += cell + (strip.gapAfter.has(i) ? groupGap : gap);
  });
  return cell + 18;
}

/** Zeichnet die Tabelle; liefert die Höhe, die sie tatsächlich braucht. */
function drawTable(env: Env, rows: RowDraw[], total: number, x: number, y: number, w: number, availH: number, current: number, plan: Plan, done: boolean): void {
  const { g, theme } = env;
  if (total === 0) return;
  const minRow = 22;
  const maxVisible = Math.max(3, Math.floor(availH / minRow));
  const hidden = Math.max(0, rows.length - maxVisible);
  const visible = rows.slice(hidden);
  // Zeilenhöhe nach der fertigen Tabelle, damit sie beim Füllen nicht springt
  const slots = hidden ? visible.length + 1 : Math.min(total, maxVisible);
  const rowH = Math.max(minRow, Math.min(38, availH / slots));
  const widest = rows.reduce((m, r) => Math.max(m, r.text.length + (r.tail ? r.tail.length + 5 : 0) + (r.note ? r.note.length + 1 : 0) + (r.right ? r.right.length + 4 : 0)), 8);
  const size = Math.max(12, Math.min(19, Math.min(rowH * 0.6, (w - 24) / (widest * 0.6 + 0.6))));
  g.font = monoFont(size);
  const cw = g.measureText('0').width;
  let ry = y;
  if (hidden) {
    mono(env, env.tx(`⋮ ${hidden} frühere Zeilen`, `⋮ ${hidden} earlier rows`), x + 8, ry + rowH / 2, { size: 12, color: theme.muted, base: 'middle' });
    ry += rowH;
  }
  let boxLeft = x;
  let boxTop = 0;
  let boxBottom = 0;
  visible.forEach((r, k) => {
    const index = hidden + k;
    const isCur = index === current && !done;
    if (isCur) {
      g.save();
      g.fillStyle = withAlpha(theme.series[0]!, theme.dark ? 0.25 : 0.12);
      roundRect(g, x, ry, w, rowH - 2, 6);
      g.fill();
      g.fillStyle = theme.series[0]!;
      g.fillRect(x, ry + 2, 4, rowH - 6);
      g.restore();
    }
    const ty = ry + (rowH - 2) / 2;
    if (isCur) mono(env, '▶', x + 8, ty, { size, weight: 700, color: theme.series[0]!, base: 'middle' });
    const tx0 = x + 8 + size * 1.3;
    mono(env, r.text, tx0, ty, { size, weight: isCur ? 700 : 400, base: 'middle' });
    let cx = tx0 + r.text.length * cw;
    if (r.tail) {
      cx += cw * 1.2;
      mono(env, r.tail, cx, ty, { size, color: theme.muted, base: 'middle' });
      cx += r.tail.length * cw + cw * 0.8;
    }
    if (r.box) {
      const bw = Math.max(cw * 1.9, 26);
      const bh = Math.min(rowH - 6, size * 1.6);
      g.save();
      g.fillStyle = withAlpha(theme.series[3]!, theme.dark ? 0.3 : 0.18);
      roundRect(g, cx, ty - bh / 2, bw, bh, 6);
      g.fill();
      g.strokeStyle = done && plan.kind === 'divide' ? theme.series[2]! : theme.series[3]!;
      g.lineWidth = done ? 3 : 2;
      g.stroke();
      g.restore();
      mono(env, r.box, cx + bw / 2, ty + 1, { size, weight: 700, align: 'center', base: 'middle' });
      if (k === 0) {
        boxLeft = cx + bw;
        boxTop = ty;
      }
      boxBottom = ty;
      cx += bw + cw * 0.6;
    }
    if (r.note) mono(env, r.note, cx, ty, { size: Math.max(11, size - 2), color: theme.muted, base: 'middle' });
    if (r.right) mono(env, r.right, x + w - 8, ty, { size: Math.max(12, size - 1), weight: 600, color: theme.series[0]!, align: 'right', base: 'middle' });
    ry += rowH;
  });
  // noch leere Zeilen als blasse Platzhalter: So sieht man von Anfang an, was entsteht
  if (!hidden) {
    const barW = Math.min(w - 90, widest * cw * 0.8);
    for (let i = rows.length; i < slots; i++, ry += rowH) {
      const bh = Math.min(rowH - 10, size * 1.15);
      const by = ry + (rowH - 2 - bh) / 2;
      g.save();
      g.fillStyle = withAlpha(theme.text, theme.dark ? 0.1 : 0.06);
      roundRect(g, x + 8 + size * 1.3, by, barW, bh, 5);
      g.fill();
      if (plan.kind === 'divide' || plan.kind === 'nibbles') {
        g.strokeStyle = withAlpha(theme.series[3]!, 0.45);
        g.lineWidth = 1.5;
        g.setLineDash([4, 3]);
        roundRect(g, x + 8 + size * 1.3 + barW + 10, by, Math.max(cw * 1.9, 26), bh, 5);
        g.stroke();
      }
      g.restore();
    }
  }
  if (done && plan.kind === 'divide' && visible.length > 1) {
    const ax = Math.min(x + w - 14, boxLeft + 16);
    drawArrow(env, ax, boxBottom, ax, boxTop, theme.series[2]!, 3);
    label(env, env.tx('lesen', 'read'), ax + 6, (boxTop + boxBottom) / 2 - 7, { size: 12, color: theme.series[2]! });
  }
}

/** Text der Ergebnisleiste je nach Stand. */
function resultBarText(env: Env, c: Conversion, st: ConvState): { text: string; final: boolean } {
  const plan = c.plan;
  if (st.done) return { text: withBase(c.resultShown, c.to), final: true };
  const sub = (v: string) => withBase(v, c.to);
  if (plan.kind === 'divide') {
    const so = remaindersSoFar(plan, st.shown).reverse().join('');
    return { text: so ? `…${sub(so)}` : '?', final: false };
  }
  if (plan.kind === 'horner' || plan.kind === 'sum') {
    const v = runningValue(plan, st.shown);
    return { text: v === null ? '?' : `${env.fmt.num(v, 0)} …`, final: false };
  }
  if (plan.kind === 'nibbles') {
    const out = plan.rows.slice(0, st.shown).map((r) => r.to).join(plan.dir === 'toBin' ? ' ' : '');
    return { text: out ? `${out} …` : '?', final: false };
  }
  return { text: '?', final: false };
}

export function drawConvert(env: Env, s: ConvScene): void {
  const { g, W, H, theme } = env;
  const narrow = isNarrow(env);
  const pad = padOf(env);
  const showCode = !narrow && W >= 700;
  const leftW = showCode ? Math.round((W - 2 * pad) * 0.56) : W - 2 * pad;
  const rightX = pad + leftW + 18;
  const rightW = W - pad - rightX;
  let y = pad;

  // Aufgabenzeile: 45₁₀ → ?₂
  const conv = s.conv;
  const fromShown = conv ? shownDigits(conv.value, s.from) : s.typed.trim() || '…';
  const st = s.step?.state ?? { shown: 0, done: false };
  const bar = conv ? resultBarText(env, conv, st) : null;
  const right = conv ? (env.hidden ? '?' : st.done ? shownDigits(conv.value, s.to) : '?') : '?';
  const headText = `${withBase(fromShown, s.from)}  →  ${withBase(right, s.to)}`;
  const hs = fitSize(g, headText, leftW, narrow ? 24 : 30, 15, (n) => monoFont(n, 700));
  mono(env, headText, pad, y, { size: hs, weight: 700 });
  y += hs * 1.25;
  g.font = `500 ${narrow ? 12 : 13}px ${theme.font}`;
  g.fillStyle = theme.muted;
  g.fillText(`${baseName(s.from, env.lang)} → ${baseName(s.to, env.lang)}`, pad, y);
  y += narrow ? 18 : 20;
  if (conv) {
    g.font = `600 ${narrow ? 13 : 14}px ${theme.font}`;
    g.fillStyle = theme.series[0]!;
    g.fillText(methodTitle(conv.plan, env.lang), pad, y);
    y += narrow ? 20 : 24;
  }

  const sentence = conv && s.step ? s.step.text[env.lang] : '';
  const sentSize = narrow ? 13 : 14;
  g.font = `500 ${sentSize}px ${theme.font}`;
  const sentH = conv && !env.hidden ? wrapLines(g, sentence, W - 2 * pad - 24).length * sentSize * 1.35 + 36 : 0;

  if (!conv) {
    const text = s.problem ? problemText(s.problem, env.lang) : '';
    drawBanner(env, 'error', text, pad, y + 6, W - 2 * pad, narrow ? 13 : 15);
    return;
  }
  if (conv.plan.kind === 'same') {
    drawBanner(env, 'compare', sentence, pad, y + 6, W - 2 * pad, narrow ? 13 : 15);
    return;
  }
  if (env.hidden) {
    drawBanner(
      env,
      'compare',
      env.tx('Die Schritte und das Ergebnis sind verdeckt. Rechne selbst, dann decke das Ergebnis auf.', 'The steps and the result are hidden. Work it out yourself, then reveal the result.'),
      pad,
      y + 6,
      W - 2 * pad,
      narrow ? 13 : 15,
    );
    return;
  }

  // Ziffernleiste
  const strip = stripFor(conv.plan, conv.input, st.shown);
  if (strip) y += drawStrip(env, strip, pad, y, leftW) + 4;

  // Tabelle, Ergebnisleiste
  const barH = 44;
  const bottom = H - pad - sentH - 8;
  const tableH = Math.max(40, bottom - y - barH - 6);
  const rows = rowsFor(conv.plan, st.shown, env.lang);
  drawTable(env, rows, conv.plan.kind === 'same' ? 0 : conv.plan.rows.length, pad, y, leftW, tableH, st.shown - 1, conv.plan, st.done);
  const by = bottom - barH;
  const accent = bar!.final ? theme.series[2]! : undefined;
  drawPanel(env, pad, by, leftW, barH, accent);
  label(env, bar!.final ? env.tx('Ergebnis', 'Result') : env.tx('Zwischenstand', 'So far'), pad + 12, by + barH / 2 - 8, { size: 13 });
  mono(env, bar!.text, pad + leftW - 14, by + barH / 2 + 1, { size: Math.min(24, fitSize(g, bar!.text, leftW - 130, 24, 13, (n) => monoFont(n, 700))), weight: 700, align: 'right', base: 'middle' });
  if (bar!.final) drawBadge(env, 'done', pad + leftW - 14 - Math.min(leftW - 130, bar!.text.length * 15) - 22, by + barH / 2, 10);

  // rechts: Code und Zähler
  if (showCode) {
    const codeLines = codeFor(conv.plan, env.lang);
    const lh = 21;
    const codeH = Math.min(bottom - pad - 80, codeLines.length * lh + 44);
    const maxChars = Math.max(...codeLines.map((l) => l.length));
    const csize = Math.max(11, Math.min(15, (rightW - 56) / (maxChars * 0.6)));
    drawCodePanel(g, theme, { x: rightX, y: pad, w: rightW, h: codeH, lines: codeLines, active: s.step?.line ?? 0, title: env.tx('Code (Lehrsprache)', 'Code (teaching language)'), size: csize });
    const cy = pad + codeH + 14;
    const rv = runningValue(conv.plan, st.shown);
    drawCounters(g, theme, {
      x: rightX,
      y: cy,
      w: rightW,
      vertical: true,
      size: 14,
      items: [
        { label: env.tx('Schritt', 'Step'), value: `${s.stepNo} / ${s.stepTotal}` },
        { label: env.tx('Zeilen der Tabelle', 'Table rows'), value: String(st.shown) },
        ...(rv !== null ? [{ label: conv.plan.kind === 'horner' ? env.tx('Zwischenwert', 'Intermediate') : env.tx('Teilsumme', 'Partial sum'), value: env.fmt.num(rv, 0), series: 0 }] : []),
      ],
    });
  }

  // Satz zum Schritt
  const sy = H - pad - sentH;
  drawPanel(env, pad, sy, W - 2 * pad, sentH);
  label(env, env.tx(`Schritt ${s.stepNo} von ${s.stepTotal}`, `Step ${s.stepNo} of ${s.stepTotal}`), pad + 12, sy + 6, { size: 12, weight: 600 });
  g.font = `500 ${sentSize}px ${theme.font}`;
  g.fillStyle = theme.text;
  drawWrapped(env, sentence, pad + 12, sy + 24, W - 2 * pad - 24, sentSize * 1.35);
}
