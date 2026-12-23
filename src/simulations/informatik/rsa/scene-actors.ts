/**
 * Drei Rollen nebeneinander (schmal untereinander): Alice, Eve in der Leitung
 * und Bob, jeweils mit Rechnung und Ergebnis. Für Verschlüsseln und Signieren.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, paragraph, paragraphHeight, text, type View } from './common';
import { badge, formula, ownerColor, type Person } from './parts';
import type { ImageKey } from './tiles';
import { drawTile } from './tiles';

export interface ActorCard {
  who: Person;
  role: string;
  /** Erklärender Satz. */
  note: string;
  /** Rechnungen mit Hochzahlen (`^`). */
  lines: string[];
  /** Knappe Fassung für schmale Bühnen. */
  short: string[];
  mark?: 'ok' | 'bad' | null;
  markText?: string;
  /** Ab diesem Schritt sichtbar. */
  at: number;
  photo: ImageKey;
  caption: string;
}

export function drawActors(v: View, x: number, y: number, w: number, cards: ActorCard[], step: number): number {
  const wide = !v.compact && w >= 560;
  const n = cards.length;
  const cw = wide ? (w - (n - 1) * 10) / n : w;
  const bodyH = (c: ActorCard) => {
    const inner = cw - 20;
    const shown = step >= c.at;
    let h = wide ? 42 + paragraphHeight(v, c.note, inner, 13) + 6 : 34;
    h += wide ? c.lines.length * 24 : shown ? c.short.length * 21 : 18;
    if (c.markText && (wide || shown)) h += paragraphHeight(v, `✗ ${c.markText}`, inner - 4, 13, 700) + (wide ? 6 : 2);
    return h + 6;
  };
  const max = Math.max(...cards.map(bodyH));
  let top = y;
  cards.forEach((c, i) => {
    const h = wide ? max : bodyH(c);
    const cx = wide ? x + i * (cw + 10) : x;
    const r: Rect = { x: cx, y: top, w: cw, h };
    const on = step === c.at;
    const col = ownerColor(v, c.who);
    const shown = step >= c.at;
    box(v, r, { fill: withAlpha(col, on ? (v.th.dark ? 0.2 : 0.1) : 0.035), stroke: on ? col : undefined, width: on ? 2.5 : 1 });
    badge(v, r.x + 10, r.y + (wide ? 8 : 4), c.who, wide ? c.role : '');
    if (!wide) text(v, c.role, r.x + r.w - 10, r.y + 22, { size: 12, color: v.th.muted, align: 'right' });
    else if (cw >= 290) drawTile(v, { x: r.x + r.w - 58, y: r.y + 4, w: 52, h: 36 }, c.photo);
    let ly = r.y + (wide ? 42 : 32);
    if (wide) ly += paragraph(v, shown ? c.note : v.tr('waiting'), r.x + 10, ly, cw - 20, { size: 13, color: v.th.muted }) + 6;
    else if (!shown) text(v, v.tr('waiting'), r.x + 10, ly + 14, { size: 12.5, color: v.th.muted });
    if (shown) {
      for (const line of wide ? c.lines : c.short) {
        formula(v, line, r.x + 10, ly + (wide ? 17 : 16), 15, undefined, cw - 20);
        ly += wide ? 24 : 21;
      }
      if (c.markText) {
        const tone = c.mark === 'ok' ? v.th.series[2]! : c.mark === 'bad' ? v.th.series[1]! : v.th.muted;
        paragraph(v, `${c.mark === 'ok' ? '✓' : c.mark === 'bad' ? '✗' : '•'} ${c.markText}`, r.x + 10, ly + (wide ? 0 : 2), cw - 24, { size: 13, weight: 700, color: tone });
      }
    }
    if (!wide) top += h + 6;
  });
  return wide ? max + 8 : top - y + 2;
}
