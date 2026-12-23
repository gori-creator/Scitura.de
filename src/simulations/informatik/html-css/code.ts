/** Quelltext mit Farben, Zeilennummern und antippbaren Zeilen zeichnen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { badColor, deepColor, mainColor, okColor, panel } from './parts';

export interface CodeLook {
  lines: readonly string[];
  kind: 'html' | 'css';
  /** Hervorgehobene Zeilen (ab 0). */
  from?: number;
  to?: number;
  /** Zeilen mit einem Fehler. */
  bad?: readonly number[];
  /** Kennung der Tippfläche je Zeile. */
  tap?: (line: number) => string | null;
  /** Beschriftung für die Tastatur (nur, wo es keine andere Bedienung gibt). */
  label?: (line: number) => string;
}
/** Zerlegt eine Zeile in farbige Teile. */
function paint(v: View, s: string, kind: 'html' | 'css'): [string, string][] {
  if (kind === 'css') {
    const m = s.match(/^([^{]*)(\{\s*)([^:]*)(:\s*)([^;]*)(.*)$/);
    if (!m) return [[s, v.th.text]];
    return [
      [m[1]!, mainColor(v)],
      [m[2]!, v.th.text],
      [m[3]!, deepColor(v)],
      [m[4]!, v.th.text],
      [m[5]!, okColor(v)],
      [m[6]!, v.th.text],
    ];
  }
  return s.split(/(<[^>]*>)/).flatMap((part): [string, string][] => {
    if (!part.startsWith('<')) return part ? [[part, v.th.text]] : [];
    const m = part.match(/^(<\/?[a-z0-9]*)(.*?)(>?)$/i)!;
    return [[m[1]!, mainColor(v)] as [string, string], [m[2]!, deepColor(v)] as [string, string], [m[3]!, mainColor(v)] as [string, string]].filter(([t]) => t);
  });
}
/** Zeichnet den Quelltext; gibt die Unterkante zurück. */
export function drawCode(v: View, r: Rect, rowH: number, o: CodeLook): number {
  const g = v.g;
  let size = Math.min(14, rowH * 0.62);
  const widest = o.lines.reduce((a, b) => (b.length > a.length ? b : a), '');
  while (size > 11 && measure(v, widest, size, 400, true) > r.w - 34) size -= 0.25;
  const h = Math.max(1, o.lines.length) * rowH + 8;
  panel(v, { ...r, h });
  const ch = measure(v, 'M'.repeat(20), size, 400, true) / 20;
  o.lines.forEach((line, i) => {
    const y = r.y + 4 + i * rowH;
    const lit = o.from !== undefined && i >= o.from && i <= (o.to ?? o.from);
    const bad = o.bad?.includes(i);
    if (lit || bad) {
      g.save();
      g.fillStyle = withAlpha(bad ? badColor(v) : mainColor(v), v.th.dark ? 0.28 : 0.13);
      g.fillRect(r.x, y, r.w, rowH);
      g.fillStyle = bad ? badColor(v) : mainColor(v);
      g.fillRect(r.x, y, 3, rowH);
      g.restore();
    }
    text(v, bad ? '!' : String(i + 1), r.x + 20, y + rowH / 2 + 1, { size: 11, align: 'right', base: 'middle', color: bad ? badColor(v) : v.th.muted, weight: bad ? 700 : 400 });
    let col = 0;
    for (const [s, color] of paint(v, line, o.kind)) {
      text(v, s, r.x + 28 + col * ch, y + rowH / 2 + 1, { size, color, mono: true, base: 'middle' });
      col += s.length;
    }
    const id = o.tap?.(i);
    if (id) v.hit(id, { x: r.x, y, w: r.w, h: rowH }, o.label?.(i));
  });
  return r.y + h;
}
