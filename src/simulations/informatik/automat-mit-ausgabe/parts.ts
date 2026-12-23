/** Bausteine mehrerer Ansichten: Zustandsdiagramm, Bänder für Ein- und Ausgabe, Automatentafel. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { dfaFit, drawDfa, layoutDfa, monoFont, type DfaDrawOptions } from '../../../sim-core/info';
import { measure, panel, text, type View } from './common';
import { EPS, zName, type Labels, type Mealy } from './model';

export interface GraphOptions extends Pick<DfaDrawOptions, 'current' | 'active'> {
  /** Nur den zuletzt benutzten Pfeil beschriften (bei vielen Eingaben). */
  onlyActive?: boolean;
  /** Nur den zuletzt benutzten Pfeil und die Pfeile ab dem aktuellen Zustand beschriften. */
  nearOnly?: boolean;
  /** Seitlicher Rand in Pixeln, damit lange Beschriftungen in den Rahmen passen. */
  inset?: number;
  /** Moore-Darstellung: Pfeile tragen nur die Eingabe, die Ausgabe steht am Zustand. */
  stateOutputs?: readonly string[];
  /** Pfeile und Zustände antippbar (`edge<z>-<k>`, `node<z>`). */
  pick?: boolean;
  /** Schmale Bühne: Schleifen nur am aktuellen Zustand, sonst wird es zu eng. */
  quietLoops?: boolean;
}

export function drawGraph(v: View, r: Rect, m: Mealy, labels: Labels, o: GraphOptions = {}): void {
  const g = v.g;
  const d = o.quietLoops ? { ...m.d, delta: m.d.delta.map((row, i) => (i === o.current ? row : row.map((t) => (t === i ? null : t)))) } : m.d;
  panel(v, r);
  g.save();
  const gm = dfaFit({ ...r, x: r.x + (o.inset ?? 0), w: r.w - 2 * (o.inset ?? 0) }, d);
  const font = monoFont(13, 600);
  g.font = font;
  const lay = layoutDfa(
    d,
    gm,
    (s) => g.measureText(s).width,
    (k) => labels.inputs[k]!,
    r,
    o.stateOutputs,
    (from, syms) => {
      if (o.onlyActive) {
        if (o.active?.from !== from || !syms.includes(o.active.sym)) return '';
        const out = m.lambda[from]![o.active.sym];
        return `${labels.inputs[o.active.sym]} / ${out === null || out === undefined ? EPS : labels.outputs[out]}`;
      }
      if (o.nearOnly && from !== o.current && !(o.active?.from === from && syms.includes(o.active.sym))) return '';
      if (o.stateOutputs) return syms.map((k) => labels.inputs[k]!).join(', ');
      return syms
        .map((k) => {
          const out = m.lambda[from]![k];
          return `${labels.inputs[k]} / ${out === null || out === undefined ? EPS : labels.outputs[out]}`;
        })
        .join('\n');
    },
  );
  drawDfa(g, v.th, d, lay, {
    current: o.current,
    active: o.active,
    mono: font.replace(/^.*?px /, ''),
    names: o.stateOutputs,
    stateLabels: m.d.states.map((_, i) => zName(i)),
  });
  g.restore();
  if (!o.pick) return;
  lay.centers.forEach((p, i) => v.hit(`node${i}`, { x: p.x - gm.r, y: p.y - gm.r, w: 2 * gm.r, h: 2 * gm.r }, v.tr('nodeAria', { z: zName(i) })));
  for (const e of lay.edges) if (e.text) v.hit(`edge${e.from}-${e.syms[0]}`, { x: e.label.x - 4, y: e.label.y - 4, w: e.label.w + 8, h: e.label.h + 8 }, v.tr('edgeAria', { z: zName(e.from), t: e.text.replace(/\n/g, ', ') }));
}

export interface TapeRow {
  title: string;
  /** Zeichen je Feld; `null` = noch nicht gelesen. */
  cells: (string | null)[];
  /** Falsche Felder (Vergleich mit der Aufgabe). */
  wrong?: number;
}

/** Untereinander liegende Bänder; `pos` = Zahl der gelesenen Zeichen. Gibt die Höhe zurück. */
export function drawTapes(v: View, x: number, y: number, w: number, rows: TapeRow[], pos: number, hit = false): number {
  const g = v.g;
  const n = Math.max(...rows.map((r) => r.cells.length));
  const labelW = Math.max(...rows.map((r) => measure(v, r.title, 12, 700))) + 10;
  const cell = Math.min(34, (w - labelW) / Math.max(1, n));
  const h = 27;
  rows.forEach((row, k) => {
    const top = y + k * (h + 4);
    text(v, row.title, x, top + h / 2 + 1, { size: 12, weight: 700, base: 'middle', color: v.th.muted });
    if (!n) text(v, EPS, x + labelW + 4, top + h / 2 + 1, { size: 14, base: 'middle', color: v.th.muted });
    row.cells.forEach((c, i) => {
      const r: Rect = { x: x + labelW + i * cell, y: top, w: cell, h };
      const next = i === pos;
      const bad = row.wrong === i;
      const col = bad ? v.th.series[1]! : next ? v.th.series[3]! : v.th.text;
      g.save();
      roundRect(g, r.x + 1, r.y, r.w - 2, r.h, 5);
      g.fillStyle = withAlpha(col, next || bad ? (v.th.dark ? 0.35 : 0.2) : c === null ? 0.02 : v.th.dark ? 0.11 : 0.06);
      g.fill();
      g.strokeStyle = withAlpha(col, next || bad ? 1 : c === null ? 0.18 : 0.4);
      g.lineWidth = next || bad ? 2.2 : 1;
      g.setLineDash(bad ? [4, 3] : []);
      g.stroke();
      g.restore();
      if (c !== null) text(v, c, r.x + r.w / 2, r.y + h / 2 + 1, { size: c.length > 1 || cell < 24 ? 12 : 16, weight: 700, mono: true, align: 'center', base: 'middle', maxWidth: cell - 3 });
      if (hit && k === 0) v.hit(`pos${i + 1}`, r, v.tr('tapeAria', { k: i + 1 }));
    });
  });
  return rows.length * (h + 4);
}

export interface TableOptions {
  current?: number | null;
  selected?: { state: number; sym: number } | null;
  /** Antippbar (`cell<z>-<k>`). */
  hit?: boolean;
  rowH?: number;
  /** Nur diese Zeile zeigen. */
  only?: number;
}

/** Automatentafel: Zeile = Zustand, Spalte = Eingabe, Eintrag = Folgezustand / Ausgabe. */
export function drawTable(v: View, x: number, y: number, w: number, m: Mealy, labels: Labels, o: TableOptions = {}): number {
  const g = v.g;
  const rowH = o.rowH ?? 28;
  const headH = 24;
  const first = 46;
  const colW = Math.min(104, (w - first) / m.d.alphabet.length);
  const full = first + colW * m.d.alphabet.length;
  g.save();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.09 : 0.05);
  g.fillRect(x, y, full, headH);
  g.restore();
  text(v, 'δ / λ', x + 4, y + headH / 2 + 1, { size: 12, weight: 700, base: 'middle', color: v.th.muted });
  labels.inputs.forEach((c, k) => text(v, c, x + first + (k + 0.5) * colW, y + headH / 2 + 1, { size: 13, weight: 700, mono: true, align: 'center', base: 'middle', maxWidth: colW - 4 }));
  const rows = o.only === undefined ? m.d.states.map((_, i) => i) : [o.only];
  rows.forEach((i, at) => {
    const ry = y + headH + at * rowH;
    if (o.current === i) {
      g.save();
      g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.26 : 0.13);
      g.fillRect(x, ry, full, rowH);
      g.restore();
    }
    if (m.d.start === i) text(v, '→', x + 3, ry + rowH / 2 + 1, { size: 14, weight: 700, base: 'middle' });
    text(v, zName(i), x + 20, ry + rowH / 2 + 1, { size: 13.5, weight: 700, mono: true, base: 'middle' });
    labels.inputs.forEach((c, k) => {
      const r: Rect = { x: x + first + k * colW, y: ry, w: colW, h: rowH };
      const sel = o.selected?.state === i && o.selected.sym === k;
      const to = m.d.delta[i]![k] ?? null;
      const out = m.lambda[i]![k] ?? null;
      const s = to === null ? '–' : `${zName(to)} / ${out === null ? EPS : labels.outputs[out]}`;
      if (sel) {
        g.save();
        roundRect(g, r.x + 1, r.y + 2, r.w - 2, r.h - 4, 6);
        g.fillStyle = withAlpha(v.th.series[4]!, v.th.dark ? 0.35 : 0.2);
        g.fill();
        g.strokeStyle = v.th.series[4]!;
        g.lineWidth = 2;
        g.stroke();
        g.restore();
      }
      const size = colW < 62 ? 11.5 : 13;
      // Lange Einträge in zwei Zeilen
      const lines = rowH >= 34 && to !== null && measure(v, s, size, 400, true) > colW - 10 ? [`${zName(to)} /`, out === null ? EPS : labels.outputs[out]!] : [s];
      lines.forEach((line, n) => text(v, line, r.x + r.w / 2, ry + rowH / 2 + 1 + (n - (lines.length - 1) / 2) * 15, { size, weight: sel ? 700 : 400, mono: true, align: 'center', base: 'middle', maxWidth: colW - 8 }));
      if (o.hit) v.hit(`cell${i}-${k}`, r, v.tr('cellAria', { z: zName(i), c, t: s }));
    });
    g.save();
    g.strokeStyle = v.th.grid;
    g.beginPath();
    g.moveTo(x, ry + rowH);
    g.lineTo(x + full, ry + rowH);
    g.stroke();
    g.restore();
  });
  return headH + rows.length * rowH;
}
