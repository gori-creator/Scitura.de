/** Ansicht „Fakten und Regeln“: Stammbaum als Namensschilder, Fakten schaltbar, Aussagen mit Begründung. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, box, chip, chipGrid, fit, mainColor, okColor, paragraph, text, title, type View } from './common';
import { blindName, familyKb, FAMILY_RULES, formula, nameOf, PARENTS, PEOPLE, ruleLines, sentence } from './kb';
import { forward, keyOf, lit, type Derived, type Literal } from './model';
import { photos } from './tiles';

export interface FactState {
  off: string;
  /** Gewählte Aussage (1 bis Zahl der Aussagen). */
  sel: number;
  showRules: boolean;
  blind: boolean;
  hidden: boolean;
}

const ORDER = ['grosselternteil', 'geschwister', 'vorfahre'];

/** Alle abgeleiteten Aussagen in fester Reihenfolge. */
export function derivedList(off: string): Derived[] {
  const res = forward(familyKb(off));
  const at = (l: Literal) => ORDER.indexOf(l.p) * 1000 + PEOPLE.indexOf(l.a[0] as never) * 10 + PEOPLE.indexOf(l.a[1] as never);
  return [...res.known.values()].filter((d) => d.rule > 0).sort((a, b) => at(a.lit) - at(b.lit));
}

export const counts = (list: readonly Derived[]): number[] => ORDER.map((p) => list.filter((d) => d.lit.p === p).length);

export function factMessage(v: View | { tr: View['tr'] }, s: FactState): string {
  const n = 6 - s.off.split('').filter((c, i, a) => '123456'.includes(c) && a.indexOf(c) === i).length;
  const list = derivedList(s.off);
  return s.hidden ? v.tr('fMsgHidden', { f: n }) : v.tr('fMsg', { f: n, a: list.length });
}

/** Lage im Baum (Spalte 0–2, Ebene 0–3). */
const POS: Record<string, readonly [number, number]> = {
  anna: [1.25, 0],
  ben: [0.5, 1],
  clara: [2, 1],
  david: [0, 2],
  emma: [1, 2],
  felix: [2, 2],
  greta: [1, 3],
};

function drawTreeOfTags(v: View, r: Rect, s: FactState, sel: Literal | null): void {
  const g = v.g;
  const th = v.th;
  const cw = r.w / 3;
  const rh = r.h / 4;
  const w = Math.min(86, cw - 14);
  const h = Math.min(32, rh - 8);
  const at = (p: string): [number, number] => [r.x + (POS[p]![0] + 0.5) * cw, r.y + (POS[p]![1] + 0.5) * rh];
  PARENTS.forEach(([a, b], i) => {
    const off = s.off.includes(String(i + 1));
    const [ax, ay] = at(a);
    const [bx, by] = at(b);
    g.save();
    g.strokeStyle = withAlpha(th.text, off ? 0.2 : 0.55);
    g.lineWidth = off ? 1.2 : 2.2;
    g.setLineDash(off ? [3, 4] : []);
    g.beginPath();
    g.moveTo(ax, ay + h / 2);
    const mid = ay + rh / 2;
    g.lineTo(ax, mid);
    g.lineTo(bx, mid);
    g.lineTo(bx, by - h / 2);
    g.stroke();
    g.restore();
  });
  for (const p of PEOPLE) {
    const [x, y] = at(p);
    const marked = !!sel && sel.a.includes(p);
    g.save();
    roundRect(g, x - w / 2, y - h / 2, w, h, 7);
    g.fillStyle = th.bg;
    g.fill();
    g.fillStyle = withAlpha(marked ? okColor(v) : mainColor(v), marked ? 0.3 : 0.1);
    g.fill();
    g.strokeStyle = marked ? okColor(v) : withAlpha(th.text, 0.5);
    g.lineWidth = marked ? 3 : 1.5;
    g.stroke();
    // Kleines Loch oben: Namensschild
    g.beginPath();
    g.arc(x - w / 2 + 8, y, 2.5, 0, Math.PI * 2);
    g.lineWidth = 1.2;
    g.stroke();
    g.restore();
    const label = s.blind ? blindName(p) : p;
    fit(v, label, x + 4, y + 0.5, w - 18, { size: 13.5, weight: 700, align: 'center', base: 'middle' });
  }
}

/** Erklärt die gewählte Aussage: Satz, Formel, Regel und Voraussetzungen. */
function explanation(v: View, x: number, y: number, w: number, d: Derived, s: FactState): number {
  const show = { lang: v.lang, blind: s.blind };
  const rule = FAMILY_RULES.find((r) => r.id === d.rule)!;
  let h = 8;
  const lines: [string, { size: number; weight?: number; mono?: boolean; color?: string }][] = [
    [s.blind ? formula(d.lit, show) : sentence(d.lit, v.lang), { size: 13.5, weight: 700 }],
    [formula(d.lit, show), { size: 12.5, mono: true }],
    [v.tr('fWhy', { n: d.rule }), { size: 12.5, color: v.th.muted }],
    ...(v.compact ? [] : ruleLines(rule, show).map((l): [string, { size: number; mono: boolean }] => [l, { size: 12, mono: true }])),
    [v.tr('fBecause', { a: d.from.map((f) => formula(f, show)).join(', ') || v.tr('fNoFact') }), { size: 12.5 }],
  ];
  const start = y;
  const measureH = () => lines.reduce((a, [l, o]) => a + paragraphHeight(v, l, w - 20, o), 16);
  box(v, { x, y, w, h: measureH() }, { stroke: okColor(v) });
  for (const [l, o] of lines) {
    if (o.mono && l.startsWith('  ')) {
      text(v, l, x + 10, y + h + o.size, o);
      h += 17;
    } else h += paragraph(v, l, x + 10, y + h, w - 20, o);
  }
  return y - start + h + 8;
}

function paragraphHeight(v: View, s: string, w: number, o: { size: number; weight?: number; mono?: boolean }): number {
  if (o.mono && s.startsWith('  ')) return 17;
  const g = v.g;
  g.save();
  g.globalAlpha = 0;
  const h = paragraph(v, s, -5000, -5000, w, o);
  g.restore();
  return h;
}

export function drawFacts(v: View, r: Rect, s: FactState): void {
  const show = { lang: v.lang, blind: s.blind };
  const list = derivedList(s.off);
  const sel = s.hidden ? null : (list[Math.min(list.length, s.sel) - 1] ?? null);
  title(v, v.tr('fTitle'), r.w);
  const wide = !v.compact;
  const lw = wide ? Math.min(290, r.w * 0.34) : r.w - 16;
  let y = 30;
  // Flache Bühnen (Tablet, kleiner Laptop) rücken enger zusammen
  const low = wide && r.h < 560;
  const th = wide ? (low ? 180 : 210) : 118;
  drawTreeOfTags(v, { x: 8, y, w: lw, h: th }, s, sel?.lit ?? null);
  y += th + 4;
  fit(v, v.tr('fFacts', { p: nameOf('elternteil', show) }), 8, y + 12, lw, { size: 12.5, weight: 700, color: v.th.muted });
  y += 18;
  /** Auf den Knöpfen genügen die Namen; das Prädikat steht in der Überschrift. */
  const short = (l: Literal) => l.a.map((a) => nameOf(a, show)).join(', ');
  y +=
    chipGrid(
      v,
      8,
      y,
      lw,
      wide ? 2 : 3,
      wide ? (low ? 34 : 40) : 44,
      PARENTS.map(([a, b], i) => {
        const on = !s.off.includes(String(i + 1));
        return { id: `off-${i + 1}`, label: short(lit('elternteil', a, b)), active: on, o: { mono: true, mark: on ? '✓' : '✗', dashed: !on, aria: v.tr(on ? 'fOn' : 'fOff', { a: sentence(lit('elternteil', a, b), v.lang) }) } };
      }),
    ) + 8;

  const rx = wide ? 16 + lw : 8;
  const rw = r.w - rx - 8;
  let ry = wide ? 30 : y;
  const half = (rw - 6) / 2;
  chip(v, { x: rx, y: ry, w: half, h: 34 }, v.tr('fTabDerived', { n: s.hidden ? '?' : list.length }), !s.showRules, 'rz-0');
  chip(v, { x: rx + half + 6, y: ry, w: half, h: 34 }, v.tr('fTabRules'), s.showRules, 'rz-1');
  ry += 42;
  if (s.showRules) {
    for (const rule of FAMILY_RULES) {
      const lines = ruleLines(rule, show);
      const h = lines.length * 16 + 10;
      const used = sel?.rule === rule.id;
      box(v, { x: rx, y: ry, w: rw, h }, used ? { stroke: okColor(v), width: 2.4 } : {});
      text(v, String(rule.id), rx + rw - 8, ry + 17, { size: 13, weight: 700, color: v.th.muted, align: 'right' });
      lines.forEach((l, i) => fit(v, l.startsWith('  ') ? l.trim() : l, rx + (l.startsWith('  ') ? 24 : 8), ry + 17 + i * 16, rw - 40, { size: 12.5, mono: true }));
      ry += h + 5;
    }
  } else if (s.hidden) {
    ry += banner(v, rx, ry, rw, { text: v.tr('hiddenTask'), tone: 'info' }) + 6;
  } else {
    if (!list.length) ry += banner(v, rx, ry, rw, { text: v.tr('fNone'), tone: 'no' }) + 6;
    // Am Handy wird nur eine Art von Aussagen gezeigt, damit alles auf den Bildschirm passt
    const cols = wide ? Math.max(1, Math.floor((rw + 4) / 232)) : 2;
    const grouped = !wide || cols < 2;
    const group = sel?.lit.p;
    if (grouped && list.length) {
      const present = ORDER.filter((p) => list.some((d) => d.lit.p === p));
      ry +=
        chipGrid(
          v,
          rx,
          ry,
          rw,
          present.length,
          44,
          present.map((p) => ({ id: `sel-${list.findIndex((d) => d.lit.p === p) + 1}`, label: `${nameOf(p, show)} ${list.filter((d) => d.lit.p === p).length}`, active: p === group })),
          4,
        ) + 6;
    }
    const shown = grouped ? list.filter((d) => d.lit.p === group) : list;
    const perRow = grouped ? 2 : cols;
    const cw = (rw - (perRow - 1) * 4) / perRow;
    const ch = wide ? 24 : 28;
    shown.forEach((d, i) => {
      const cell: Rect = { x: rx + (i % perRow) * (cw + 4), y: ry + Math.floor(i / perRow) * (ch + 3), w: cw, h: ch };
      const on = d === sel;
      box(v, cell, on ? { fill: withAlpha(okColor(v), 0.2), stroke: okColor(v), width: 2.2 } : {});
      fit(v, grouped ? short(d.lit) : formula(d.lit, show), cell.x + 5, cell.y + ch / 2 + 0.5, cw - 8, { size: 12, mono: true, base: 'middle' });
      v.hit(`sel-${list.indexOf(d) + 1}`, cell, sentence(d.lit, v.lang));
    });
    ry += Math.ceil(shown.length / perRow) * (ch + 3) + 6;
  }
  if (sel) {
    ry += explanation(v, rx, ry, rw, sel, s) + (wide ? 0 : 6);
    if (sel.lit.p === 'vorfahre' && !PARENTS.some(([a, b]) => a === sel.lit.a[0] && b === sel.lit.a[1])) {
      const m = { text: v.tr('fBackwards', { a: formula({ p: 'elternteil', a: sel.lit.a }, show), b: formula(sel.lit, show) }), tone: 'no' as const };
      if (ry < r.h - 90 || !wide) ry += banner(v, rx, ry, rw, m) + 6;
      else y += banner(v, 8, y, lw, m) + 6;
    }
  }
  if (wide && !list.length) photos(v, rx, ry, rw, r.h - 8, [{ key: 'lupe', caption: 'pLens' }, { key: 'puzzle', caption: 'pPuzzle' }], 230);
  const px = wide ? 8 : rx;
  const py = wide ? y : ry;
  photos(v, px, py, wide ? lw : rw, r.h - 8, [{ key: 'karteikasten', caption: 'pCards' }, { key: 'regal', caption: 'pShelf' }], 150);
}
