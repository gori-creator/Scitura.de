/**
 * Ansichten „Bauen“ und „Nur NAND“: Schaltungs-Editor mit Wahrheitstafel,
 * Vergleich mit dem Ziel, Formel und Rückmeldung.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { gateCount, inputsOf, outputColumn, outputsOf, type CircuitEditor, NODE_LABEL } from '../../../sim-core/info';
import { heading, paragraph, text, wrap, type View } from './common';
import { formulaOf, type Txt, type Verdict } from './model';
import { drawTableFit, type TableColumn } from './scene-parts';
import { drawTile } from './tiles';

export interface BuildState {
  editor: CircuitEditor;
  title: Txt;
  story: Txt;
  /** Verlangte Ergebnisspalte oder `null`. */
  want: (0 | 1)[] | null;
  names: Txt[];
  verdict: Verdict;
  inputs: (0 | 1)[];
  image: string;
  /** Tipp oder Umformung (Zeilen). */
  help: { head: string; lines: { text: string; mono: boolean }[] } | null;
  /** Text zum laufenden Schritt. */
  step: string | null;
}

export function verdictText(v: Pick<View, 'tr' | 'lang'>, x: Verdict, gates: number): { text: string; tone: 'ok' | 'no' | 'plain' } {
  switch (x.kind) {
    case 'free':
      return { text: v.tr('vFree', { g: gates }), tone: 'plain' };
    case 'parts':
      return { text: v.tr('vParts', { t: NODE_LABEL[x.used][v.lang] }), tone: 'no' };
    case 'inputs':
      return { text: v.tr('vInputs', { w: x.want, h: x.have }), tone: 'no' };
    case 'lamp':
      return { text: v.tr('vLamp'), tone: 'plain' };
    case 'open':
      return { text: v.tr(x.pins === 1 ? 'vOpen1' : 'vOpen', { k: x.pins }), tone: 'plain' };
    case 'wrong':
      return { text: v.tr('vWrong', { k: x.rows.length, n: x.of, e: `${'ABCD'.slice(0, x.example.length)} = ${x.example.join('')}` }), tone: 'no' };
    case 'ok':
      return { text: v.tr('vOk', { g: x.gates }), tone: 'ok' };
  }
}

function banner(v: View, r: Rect, s: BuildState): void {
  const t = s.step ? { text: s.step, tone: 'plain' as const } : verdictText(v, s.verdict, gateCount(s.editor.circuit));
  const col = t.tone === 'ok' ? v.th.series[2]! : t.tone === 'no' ? v.th.series[1]! : v.th.series[s.step ? 4 : 0]!;
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(r.x, r.y + 5, 3, r.h - 10);
  g.restore();
  const label = (t.tone === 'ok' ? '✓ ' : t.tone === 'no' ? '✗ ' : '') + t.text;
  const max = Math.max(1, Math.floor((r.h - 6) / 17));
  const rows = Math.min(max, wrap(v, label, r.w - 16, 13, 600).length);
  paragraph(v, label, r.x + 10, r.y + (r.h - rows * 18) / 2, r.w - 16, { size: 13, weight: 600, maxLines: max });
}

function columns(v: View, s: BuildState, n: number): TableColumn[] {
  const c = s.editor.circuit;
  const outs = outputsOf(c);
  const cols: TableColumn[] = outs.map((_, k) => ({ label: 'XYZ'[k]!, values: outputColumn(c, k) ?? [] }));
  const want = s.want && s.want.length === 1 << n ? s.want : null;
  if (!want) return cols;
  const first = cols[0];
  if (first) first.marks = want.map((w, i) => (first.values[i] === null || first.values[i] === undefined ? null : first.values[i] === w));
  return [{ label: v.tr('colWant'), values: want }, ...cols];
}

export function drawBuild(v: View, r: Rect, s: BuildState): void {
  const c = s.editor.circuit;
  const n = inputsOf(c).length;
  const cur = n ? s.inputs.slice(0, n).reduce<number>((a, b) => a * 2 + b, 0) : null;
  const pad = 8;
  const formula = formulaOf(c);
  const names = s.names.map((x, i) => `${'ABCD'[i]}\u00a0=\u00a0${x[v.lang]}`).join(' · ');

  if (v.compact) {
    const w = r.w - 2 * pad;
    const x = r.x + pad;
    let y = r.y + 6;
    text(v, s.title[v.lang], x, y + 13, { size: 14.5, weight: 700 });
    y += 19;
    y += paragraph(v, s.story[v.lang], x, y, w, { size: 12.5, maxLines: 3 }) + 4;
    const boardH = (w - 8) * (16.4 / 24.4) + 8;
    const edH = s.editor.paletteHeight(w) + 50 + boardH;
    s.editor.draw(v.g, { x, y, w, h: edH }, v.th);
    y += edH + 6;
    banner(v, { x, y, w, h: 30 }, s);
    y += 35;
    const bottom = r.y + r.h - 6;
    const lines = formula ? 1 : 0;
    if (n > 0 && bottom - y - lines * 18 > 60) {
      const h = bottom - y - lines * 18;
      const narrow = n <= 2 && s.want !== null;
      const tw = narrow ? w * 0.56 : w;
      drawTableFit(v, { x: x - 6, y, w: tw + 6, h }, { n, columns: columns(v, s, n), current: cur, rowHit: 'row' }, 24);
      if (narrow && h >= 90) drawTile(v, { x: x + tw + 10, y, w: w - tw - 10, h: Math.min(h, 120) }, s.image, '', s.verdict.kind === 'ok');
    }
    if (formula) paragraph(v, formula, x, bottom - 17, w, { size: 13, mono: true, weight: 700, maxLines: 1 });
    return;
  }

  const sideW = Math.min(268, r.w * 0.34);
  const ed: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - sideW - 3 * pad, h: r.h - 2 * pad - 26 };
  s.editor.draw(v.g, ed, v.th);
  paragraph(v, formula || v.tr('noLamp'), ed.x + 2, r.y + r.h - pad - 18, ed.w - 14, { size: 14, mono: !!formula, weight: formula ? 700 : 400, color: formula ? v.th.text : v.th.muted, maxLines: 1 });
  const x = ed.x + ed.w + pad + 2;
  const w = sideW - 4;
  let y = r.y + pad;
  text(v, s.title[v.lang], x, y + 14, { size: 15.5, weight: 700 });
  y += 21;
  y += paragraph(v, s.story[v.lang], x, y, w, { size: 13, maxLines: 5 }) + 2;
  if (names) y += paragraph(v, names, x, y, w, { size: 12, color: v.th.muted, maxLines: 3 }) + 4;
  banner(v, { x, y, w, h: 42 }, s);
  y += 50;
  const bottom = r.y + r.h - pad;
  if (n > 0) y += drawTableFit(v, { x: x - 8, y, w: w + 8, h: Math.max(80, Math.min(bottom - y, n === 4 ? 230 : 216)) }, { n, columns: columns(v, s, n), current: cur, rowHit: 'row' }, 24) + 10;
  if (s.help) {
    const lh = s.help.lines.length * 30 + 20;
    if (bottom - y >= Math.min(60, lh)) {
      heading(v, s.help.head, x, y + 11);
      y += 17;
      for (const l of s.help.lines) {
        if (bottom - y < 18) break;
        y += paragraph(v, l.text, x, y, w, { size: l.mono ? 12.5 : 12.5, mono: l.mono, maxLines: Math.max(1, Math.min(3, Math.floor((bottom - y) / 17))) }) + 2;
      }
      y += 6;
    }
  }
  if (bottom - y >= 84) drawTile(v, { x, y, w: Math.min(w, (bottom - y) * 1.5), h: Math.min(bottom - y, 170) }, s.image, '', s.verdict.kind === 'ok');
}
