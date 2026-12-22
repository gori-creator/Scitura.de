/** ER-Diagramm als senkrechte Kette: Entitätstypen links, Attribute rechts daneben. */
import type { Rect } from '../../../sim-core';
import { text, type View } from './common';
import { drawAttr, drawDiamond, drawEntity, line } from './draw';
import { signs, type Card, type Model } from './erm';
import { warmColor } from './parts';
import { say } from './words';

export interface ErLook {
  cards: readonly [Card, Card];
  /** Nur diese Typen zeigen (Standard: alle drei). */
  from?: number;
  to?: number;
  /** Gefundene Teile; fehlt die Angabe, ist alles sichtbar. */
  found?: ReadonlySet<string>;
  /** Hervorgehobener Teil (`e0`, `r1`, …). */
  active?: string;
  /** Rauten antippbar machen. */
  tap?: boolean;
  /** Kardinalitäten verbergen. */
  bare?: boolean;
}
export interface ErPlan {
  entities: Rect[];
  diamonds: Rect[];
}
/** Lage der Rechtecke und Rauten; `entities[0]` ist der Typ `from`. */
export function planEr(r: Rect, count: number): ErPlan {
  const ew = Math.min(124, r.w * 0.37);
  // Jeder Typ braucht zwei Teile, jede Raute anderthalb, dazu die Linien
  const unit = r.h / (count * 2 + (count - 1) * 2.2);
  const eh = Math.min(40, unit * 1.4);
  const dh = Math.min(52, unit * 1.62);
  const y = (i: number) => r.y + unit * (1 + i * 4.2);
  return {
    entities: Array.from({ length: count }, (_, i) => ({ x: r.x, y: y(i) - eh / 2, w: ew, h: eh })),
    diamonds: Array.from({ length: count - 1 }, (_, i) => ({ x: r.x, y: y(i) + unit * 2.1 - dh / 2, w: ew, h: dh })),
  };
}
export function drawEr(v: View, r: Rect, m: Model, o: ErLook): void {
  const from = o.from ?? 0;
  const to = o.to ?? 2;
  const plan = planEr(r, to - from + 1);
  const seen = (id: string) => !o.found || o.found.has(id);
  const ax = r.x + plan.entities[0]!.w + 18;
  const aw = (r.x + r.w - ax - 8) / 2;
  const ah = Math.min(27, plan.entities[0]!.h * 0.72);
  const attrs = (q: Rect, names: readonly string[], ids: readonly string[], keyed: boolean) => {
    const cy = q.y + q.h / 2;
    const spots: Rect[] =
      names.length === 1
        ? [{ x: ax, y: cy - ah / 2, w: aw, h: ah }]
        : [
            { x: ax, y: cy - ah - 1.5, w: aw, h: ah },
            { x: ax, y: cy + 1.5, w: aw, h: ah },
            { x: ax + aw + 8, y: cy - ah / 2, w: aw, h: ah },
          ];
    spots.forEach((s, i) => {
      line(v, [q.x + q.w, cy], i === 2 ? [s.x, cy] : [s.x + (names.length === 1 ? 0 : 10), s.y + s.h / 2 + (names.length === 1 ? 0 : i ? -4 : 4)]);
    });
    spots.forEach((s, i) => drawAttr(v, s, say(names[i]!, v.lang), { key: keyed && i === 0, open: !seen(ids[i]!), active: o.active === ids[i] }));
  };
  plan.diamonds.forEach((d, k) => {
    const i = from + k;
    const rel = m.relations[i]!;
    const [p, q] = [plan.entities[k]!, plan.entities[k + 1]!];
    const cx = d.x + d.w / 2;
    line(v, [cx, p.y + p.h], [cx, d.y]);
    line(v, [cx, d.y + d.h], [cx, q.y]);
    if (!o.bare && seen(`r${i}`)) {
      const [a, b] = signs(o.cards[i]!);
      const opt = { size: 14.5, weight: 700, color: warmColor(v), base: 'middle' as const };
      text(v, a, cx + 6, (p.y + p.h + d.y) / 2 + 0.5, opt);
      text(v, b, cx + 6, (d.y + d.h + q.y) / 2 + 0.5, opt);
    }
    if (rel.attrs.length) attrs(d, rel.attrs, [`x${i}.0`], false);
    drawDiamond(v, d, (rel.up ? '▴ ' : '') + say(rel.name, v.lang), { open: !seen(`r${i}`), active: o.active === `r${i}` });
    if (o.tap) v.hit(`d-${i}`, { x: d.x, y: d.y + d.h / 2 - 25, w: d.w, h: 50 }, `${say(m.entities[i]!.name, v.lang)} – ${say(m.entities[i + 1]!.name, v.lang)}: ${signs(o.cards[i]!).join(' : ')}`);
  });
  plan.entities.forEach((q, k) => {
    const i = from + k;
    const e = m.entities[i]!;
    // Schlüssel und Name stehen nicht im Text zur Auswahl und erscheinen mit dem Typ
    const id = (n: number) => (o.found && !o.found.has(`a${i}.${n}`) && !hidden(o, i, n) ? `e${i}` : `a${i}.${n}`);
    attrs(q, [e.key, ...e.attrs], [`e${i}`, id(0), id(1)], true);
    drawEntity(v, q, say(e.name, v.lang), { open: !seen(`e${i}`), active: o.active === `e${i}` });
  });
}
/** Ist dieses Attribut im Text gesucht und noch offen? */
const hidden = (o: ErLook, i: number, n: number): boolean => !!o.found?.has(`?a${i}.${n}`);
