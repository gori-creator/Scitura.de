/**
 * Ansicht „Rechte“: Übersicht der Grundsätze (Fall 0) und zwölf Fälle zum
 * Zuordnen. Als Einführung und Entwurf, keine Rechtsberatung.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, fitted, paragraph, paragraphHeight, text, title, wrap, type View } from './common';
import { CASES, caseOptions, principle, PRINCIPLES } from './rights';
import { photos } from './tiles';

export interface RightsState {
  /** 0 = Übersicht, sonst Fall 1 … CASES.length. */
  which: number;
  answer: string;
  hidden: boolean;
}

type Tr = Pick<View, 'tr' | 'lang'>;

export function rightsVerdict(s: RightsState): 'ok' | 'wrong' | null {
  if (s.which < 1 || s.hidden) return null;
  const n = Number(s.answer);
  if (!/^[1-4]$/.test(s.answer)) return null;
  return n - 1 === caseOptions(s.which).answer ? 'ok' : 'wrong';
}

export function rightsMessage(v: Tr, s: RightsState): string {
  if (s.which < 1) return v.tr('rOverview');
  const c = CASES[s.which - 1]!;
  const verdict = rightsVerdict(s);
  const head = `${v.tr('rCase', { i: s.which, n: CASES.length })}. ${c.text[v.lang]}`;
  if (verdict === 'ok') return `${head} ${v.tr('rOk', { w: c.why[v.lang] })}`;
  return verdict === 'wrong' ? `${head} ${v.tr('rNo')}` : head;
}

function overview(v: View, r: Rect, y: number): void {
  const x = 8;
  const w = r.w - 16;
  const wide = !v.compact && w >= 640;
  const cols = wide ? 2 : 1;
  const cw = (w - (cols - 1) * 8) / cols;
  const rows = Math.ceil(PRINCIPLES.length / cols);
  const size = wide ? 13 : 12;
  const heights = PRINCIPLES.map((p) => 24 + paragraphHeight(v, p.plain[v.lang], cw - 16, size) + 6);
  let ry = y;
  for (let row = 0; row < rows; row++) {
    const h = Math.max(...heights.slice(row * cols, row * cols + cols));
    for (let c = 0; c < cols; c++) {
      const p = PRINCIPLES[row * cols + c];
      if (!p) continue;
      const cx = x + c * (cw + 8);
      box(v, { x: cx, y: ry, w: cw, h: h - 4 });
      fitted(v, p.name[v.lang], cx + 8, ry + 17, cw - 100, { size: 13.5, weight: 700 });
      text(v, v.lang === 'de' ? p.where : p.where.replace('DSGVO', 'GDPR'), cx + cw - 8, ry + 17, { size: 12, color: v.th.muted, align: 'right' });
      paragraph(v, p.plain[v.lang], cx + 8, ry + 22, cw - 16, { size });
    }
    ry += h;
  }
  if (r.h - ry > 24) ry += paragraph(v, v.tr('rDraft'), x, ry, w, { size: 12, color: v.th.muted }) + 4;
  photos(v, x, ry, w, r.h - 4, [
    { key: 'schrank', caption: 'pShelf' },
    { key: 'vernichter', caption: 'pShred' },
  ]);
}

export function drawRights(v: View, r: Rect, s: RightsState): void {
  const x = 8;
  const w = r.w - 16;
  let y = title(v, v.tr('rTitle'), x, w, s.which > 0 ? v.tr('rCase', { i: s.which, n: CASES.length }) : '');
  if (s.which < 1) return overview(v, r, y);
  const c = CASES[s.which - 1]!;
  const wide = !v.compact && w >= 640;
  const lw = wide ? Math.round(w * 0.62) : w;
  const size = wide ? 15 : 14;
  const h = paragraphHeight(v, c.text[v.lang], lw - 20, size) + 14;
  box(v, { x, y, w: lw, h }, { stroke: v.th.series[0]!, width: 1.5 });
  paragraph(v, c.text[v.lang], x + 10, y + 6, lw - 20, { size });
  y += h + 8;
  text(v, v.tr('rAsk'), x, y + 12, { size: 13, weight: 700, color: v.th.muted });
  y += 20;
  const opt = caseOptions(s.which);
  const verdict = rightsVerdict(s);
  opt.options.forEach((id, i) => {
    const p = principle(id);
    const selected = s.answer === String(i + 1);
    const correct = verdict === 'ok' && i === opt.answer;
    const wrong = verdict === 'wrong' && selected;
    const col = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : v.th.series[0]!;
    const lines = wrap(v, p.plain[v.lang], lw - 44, 12);
    const rh = 24 + lines.length * 16 + 4;
    const rr: Rect = { x, y, w: lw, h: rh };
    box(v, rr, { fill: selected || correct ? withAlpha(col, v.th.dark ? 0.22 : 0.12) : undefined, stroke: selected || correct ? col : undefined, width: selected || correct ? 2 : 1, dash: wrong ? [5, 3] : [] });
    text(v, correct ? '✓' : wrong ? '✗' : String(i + 1), x + 16, y + 18, { size: 14, weight: 700, color: col, align: 'center', base: 'middle' });
    fitted(v, p.name[v.lang], x + 34, y + 17, lw - 44, { size: 13.5, weight: 700 });
    lines.forEach((ln, k) => text(v, ln, x + 34, y + 33 + k * 16, { size: 12, color: v.th.muted }));
    v.hit(`r${i + 1}`, rr, `${i + 1}: ${p.name[v.lang]}`);
    y += rh + 5;
  });
  if (wide && r.h - y > 90) photos(v, x, y + 2, lw, r.h - 4, [{ key: 'schrank', caption: 'pFiles' }]);
  const rx = wide ? x + lw + 14 : x;
  const rw = wide ? w - lw - 14 : w;
  let ry = wide ? 34 : y + 2;
  if (verdict) ry += banner(v, rx, ry, rw, verdict === 'ok' ? v.tr('rOk', { w: c.why[v.lang] }) : v.tr('rNo'), verdict === 'ok' ? 'ok' : 'bad') + 6;
  if (r.h - ry > 24) ry += paragraph(v, v.tr('rDraft'), rx, ry, rw, { size: 12, color: v.th.muted }) + 6;
  photos(v, rx, ry, rw, r.h - 4, wide ? [{ key: 'karteikasten', caption: 'pShelf' }] : [{ key: 'schrank', caption: 'pFiles' }]);
}
