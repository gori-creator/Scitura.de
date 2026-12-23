/** Ansicht „EVA“: Daten gehen Schritt für Schritt von der Eingabe über die Verarbeitung zur Ausgabe. */
import type { Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { FIRST, PRICE, process, STEP, STEPS, TARGET, DARK, type Gadget, type Station } from './eva';
import type { Role } from './hardware';
import { arrow, box, centered, footer, roleColor, titleRow, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface EvaView {
  gadget: Gadget;
  /** Eingabewert. */
  x: number;
  /** Aktueller Schritt (1 bis 4). */
  step: number;
  hidden: boolean;
}
const PHOTO: Record<Gadget, ImageKey> = { rechner: 'rechner', wasch: 'wasch', kasse: 'scanner', foto: 'handy', spiel: 'controller' };
const ROLE: Record<Station, Role> = { E: 'ein', V: 'verarbeiten', S: 'speicher', A: 'aus' };

/** Zahlen für die Texte; Preise in Euro. */
export function evaVars(tv: Tv, s: Pick<EvaView, 'gadget' | 'x'>): Record<string, string | number> {
  const { value } = process(s.gadget, s.x);
  const euro = (cent: number) => tv.fmt.fixed(cent / 100, 2);
  return { x: s.x, a: FIRST, t: TARGET, d: DARK, q: STEP, p: euro(PRICE), y: s.gadget === 'kasse' ? euro(value) : value };
}
/** Schlüssel mit Fall: `…1` (ja) oder `…0` (nein), wenn das Gerät entscheidet. */
function caseKey(s: Pick<EvaView, 'gadget' | 'x'>, at: Station): string {
  const decides = s.gadget === 'wasch' || s.gadget === 'foto' || s.gadget === 'spiel';
  const varies = decides && (at === 'V' || at === 'A');
  return `${s.gadget}${at}${varies ? (process(s.gadget, s.x).yes ? 1 : 0) : ''}`;
}
/** Ein verdeckter Schritt: Ab der Verarbeitung stünde sonst die Lösung da. */
const covered = (s: EvaView, at: Station): boolean => s.hidden && (at === 'V' || at === 'A');

export const evaData = (tv: Tv, s: EvaView, at: Station): string => (covered(s, at) ? '?' : tv.tr(`d_${caseKey(s, at)}`, evaVars(tv, s)));
export function evaMessage(tv: Tv, s: EvaView): Message {
  const at = STEPS[s.gadget][s.step - 1]!;
  if (covered(s, at)) return { text: tv.tr('eAsk'), tone: 'info' };
  return { text: tv.tr(`e_${caseKey(s, at)}`, evaVars(tv, s)), tone: 'info' };
}
export function drawEva(v: View, r: Rect, s: EvaView): void {
  const { tr } = v;
  const wide = !v.compact;
  const order = STEPS[s.gadget];
  titleRow(v, tr('eTitle'), r.w, tr('eStep', { k: s.step, n: order.length }));
  const bottom = footer(v, r, evaMessage(v, s));
  const area: Rect = wide ? { x: 8, y: 40, w: 500, h: bottom - 40 } : { x: 8, y: 36, w: r.w - 16, h: Math.max(80, Math.min(420, bottom - 36 - 50)) };
  const gap = wide ? 34 : 20;
  const bw = (area.w - 2 * gap) / 3;
  const bh = Math.max(20, (area.h - (wide ? 46 : 36)) / 2);
  const spot: Record<Station, Rect> = {
    E: { x: area.x, y: area.y, w: bw, h: bh },
    V: { x: area.x + bw + gap, y: area.y, w: bw, h: bh },
    A: { x: area.x + 2 * (bw + gap), y: area.y, w: bw, h: bh },
    S: { x: area.x + bw + gap, y: area.y + area.h - bh, w: bw, h: bh },
  };
  const at = order[s.step - 1]!;
  const faint = v.th.muted;
  const mid = area.y + bh / 2;
  const strong = roleColor(v, ROLE[at]);
  arrow(v, [spot.E.x + bw + 3, mid], [spot.V.x - 3, mid], at === 'E' ? strong : faint, at === 'E');
  arrow(v, [spot.V.x + bw + 3, mid], [spot.A.x - 3, mid], at === 'A' ? strong : faint, at === 'A');
  const cx = spot.V.x + bw / 2;
  arrow(v, [cx, spot.V.y + bh + 3], [cx, spot.S.y - 3], at === 'S' ? strong : faint, at === 'S', true);
  (['E', 'V', 'A', 'S'] as const).forEach((k) => {
    const q = spot[k];
    const reached = order.indexOf(k) < s.step;
    box(v, q, roleColor(v, ROLE[k]), { active: k === at, dash: !reached });
    centered(v, tr(`st_${k}`), { ...q, y: q.y + 6, h: 18 }, { size: wide ? 14 : 12, weight: 700 });
    centered(v, tr(`g_${s.gadget}${k}`), { ...q, y: q.y + 26, h: 32 }, { size: wide ? 13 : 11.5, color: v.th.muted });
    // Daten stehen erst da, wenn sie an der Station angekommen sind
    if (reached) centered(v, evaData(v, s, k), { ...q, y: q.y + 60, h: Math.max(14, q.h - 64) }, { size: wide ? 17 : 13, weight: 700, mono: true });
    v.hit(`s${order.indexOf(k) + 1}`, q, tr('labStation', { k: order.indexOf(k) + 1, n: tr(`st_${k}`) }));
  });
  if (wide) {
    // Unter Eingabe und Ausgabe ist Platz: links die Anleitung, rechts die Einordnung
    paragraph(v, tr('eHow'), spot.E.x, spot.S.y + 4, bw - 4, { size: 13, color: v.th.muted, maxLines: 8 });
    paragraph(v, tr('eRule'), spot.A.x + 4, spot.S.y + 4, bw - 4, { size: 13, color: v.th.muted, maxLines: 8 });
    const x = area.x + area.w + 20;
    const w = r.w - 8 - x;
    heading(v, tr(`gad_${s.gadget}`), x, 51);
    text(v, tr(`in_${s.gadget}`, { x: s.x }), x, 72, { size: 14, weight: 700 });
    drawTile(v, { x, y: 84, w, h: bottom - 84 }, PHOTO[s.gadget], tr(`cap_${s.gadget}`));
    return;
  }
  const y = area.y + area.h + 6;
  heading(v, tr(`gad_${s.gadget}`), 8, y + 12);
  text(v, tr(`in_${s.gadget}`, { x: s.x }), 8, y + 32, { size: 13, weight: 700 });
  // Links und rechts neben dem Speicher: ein kleines Foto
  drawTile(v, { x: spot.E.x, y: spot.S.y, w: bw, h: bh }, PHOTO[s.gadget]);
  paragraph(v, tr('eRule'), spot.A.x, spot.S.y, bw, { size: 11.5, color: v.th.muted, maxLines: 9 });
}
