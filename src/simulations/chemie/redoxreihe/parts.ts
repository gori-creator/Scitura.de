/**
 * Gemeinsame Bausteine der Ansichten: Metallatome und Ionen als Kugeln,
 * runder Teilchen-Zoom, Redoxreihe als Leiter, Gleichungsblock.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawChargeBadge, drawSmallCharge, drawSphere, drawSphereShadow, metalSurfaceColor, SMALL_ION_RADIUS, mixColor, redoxRoleColors } from '../../../sim-core/chem';
import { label, loc, measure, wrap, type View } from './common';
import { E0_H, METAL, METALS, type Localized, type MetalId } from './model';

/** Text in der Sprache der Ansicht */
export const tx = (v: View, de: string, en: string) => (v.lang === 'de' ? de : en);

/** Großer Anfangsbuchstabe */
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const nameOf = (v: View, id: MetalId) => loc(v, METAL[id].name);

/** Farbe eines Metallatoms (Kugel) */
export function atomCol(v: View, id: MetalId): string {
  const c = metalSurfaceColor(METAL[id].symbol, v.th);
  return id === 'mg' || id === 'al' || id === 'ag' ? mixColor(c, v.th.muted, 0.25) : c;
}

/** Farbe eines Ions: Metallfarbe mit dem Kationenton gemischt */
export function ionCol(v: View, id: MetalId): string {
  return mixColor(atomCol(v, id), redoxRoleColors(v.th).cation, 0.45);
}

export function atom(v: View, x: number, y: number, r: number, id: MetalId, alpha = 1): void {
  if (r >= 4) drawSphereShadow(v.g, x, y, r, v.th.dark, alpha);
  drawSphere(v.g, x, y, r, atomCol(v, id), { dark: v.th.dark, alpha });
}

/** Ion: kleinere Kugel mit Ladung oben rechts */
export function ion(v: View, x: number, y: number, r: number, id: MetalId, alpha = 1, showCharge = true): void {
  const ri = r * 0.8;
  if (ri >= 4) drawSphereShadow(v.g, x, y, ri, v.th.dark, alpha);
  drawSphere(v.g, x, y, ri, ionCol(v, id), { dark: v.th.dark, alpha });
  if (showCharge && alpha > 0.3) {
    const z = METAL[id].z;
    if (ri < SMALL_ION_RADIUS) drawSmallCharge(v.g, x, y, ri, z, v.th);
    else drawChargeBadge(v.g, x + ri * 0.72, y - ri * 0.72, z, Math.max(7, Math.min(ri * 0.42, 14)), v.th);
  }
}

/** Elektron als kleiner Punkt */
export function electron(v: View, x: number, y: number, r = 3.2): void {
  drawSphere(v.g, x, y, r, redoxRoleColors(v.th).electron, { dark: v.th.dark });
}

/** Runder Zoom-Ausschnitt; zeichnet den Inhalt beschnitten */
export function zoomCircle(v: View, cx: number, cy: number, rad: number, draw: (box: Rect) => void): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.fillStyle = v.th.dark ? withAlpha('#0b1220', 0.85) : withAlpha('#ffffff', 0.92);
  g.fill();
  g.clip();
  draw({ x: cx - rad, y: cy - rad, w: 2 * rad, h: 2 * rad });
  g.restore();
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

/**
 * Redoxreihe als Leiter von links (unedel) nach rechts (edel). `mark` hebt
 * Metalle hervor (Farbe je Metall), `hydrogen` setzt H₂ zwischen Fe und Cu,
 * `unknown` zeigt Metalle als „?“ (Matrix noch nicht aufgedeckt).
 * Gibt die Höhe zurück.
 */
export function ladder(v: View, x: number, y: number, w: number, o: { mark?: Partial<Record<MetalId | 'h', string>>; hydrogen?: boolean; order?: readonly MetalId[]; unknown?: ReadonlySet<MetalId>; arrows?: boolean } = {}): number {
  const g = v.g;
  const order = o.order ?? METALS;
  const items: (MetalId | 'h')[] = [];
  for (const m of order) {
    if (o.hydrogen && METAL[m].E0 > E0_H && !items.includes('h')) items.push('h');
    items.push(m);
  }
  const n = items.length;
  const step = w / n;
  const bh = Math.min(34, Math.max(24, step * 0.62));
  const size = Math.min(14, Math.max(11, step * 0.3));
  // Pfeil unter den Kästchen
  const ay = y + bh + 10;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.fillStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x + 4, ay);
  g.lineTo(x + w - 6, ay);
  g.stroke();
  g.beginPath();
  g.moveTo(x + w, ay);
  g.lineTo(x + w - 9, ay - 4.5);
  g.lineTo(x + w - 9, ay + 4.5);
  g.closePath();
  g.fill();
  g.restore();
  items.forEach((it, i) => {
    const cx = x + step * (i + 0.5);
    const bw = Math.min(step - 6, 56);
    const mark = o.mark?.[it];
    const unknown = it !== 'h' && o.unknown?.has(it);
    g.save();
    g.fillStyle = mark ? withAlpha(mark, v.th.dark ? 0.32 : 0.2) : it === 'h' ? withAlpha(v.th.series[5]!, 0.12) : withAlpha(v.th.text, 0.06);
    g.strokeStyle = mark ?? withAlpha(v.th.text, 0.3);
    g.lineWidth = mark ? 2.2 : 1;
    if (it === 'h') g.setLineDash([4, 3]);
    roundRect(g, cx - bw / 2, y, bw, bh, 6);
    g.fill();
    g.stroke();
    g.restore();
    label(v, unknown ? '?' : it === 'h' ? 'H₂' : METAL[it].symbol, cx, y + bh / 2, { size, weight: 700, align: 'center', color: unknown ? v.th.muted : v.th.text });
  });
  let h = bh + 10;
  if (o.arrows !== false) {
    const sz = 11;
    const left = tx(v, 'unedel: gibt leichter Elektronen ab', 'base: gives up electrons more easily');
    const right = tx(v, 'edel: Ionen nehmen leichter Elektronen auf', 'noble: ions take up electrons more easily');
    if (w < 300) {
      label(v, tx(v, '← unedel', '← base'), x, ay + 14, { size: sz, color: v.th.muted });
      label(v, tx(v, 'edel →', 'noble →'), x + w, ay + 14, { size: sz, color: v.th.muted, align: 'right' });
      h += 24;
    } else if (w > 420) {
      label(v, left, x, ay + 14, { size: sz, color: v.th.muted });
      label(v, right, x + w, ay + 14, { size: sz, color: v.th.muted, align: 'right' });
      h += 24;
    } else {
      label(v, `← ${left}`, x, ay + 14, { size: sz, color: v.th.muted });
      label(v, `${right} →`, x + w, ay + 30, { size: sz, color: v.th.muted, align: 'right' });
      h += 40;
    }
  }
  return h;
}

/**
 * Gleichungsblock: Zeilen mit farbiger Marke links (Oxidation, Reduktion,
 * Redox). Gibt die Höhe zurück.
 */
export function equations(v: View, x: number, y: number, w: number, rows: readonly { tag: string; text: string; color: string }[], size = 14): number {
  const g = v.g;
  g.save();
  g.font = `700 11.5px ${v.th.font}`;
  const tagW = Math.min(132, Math.max(w * 0.22, ...rows.map((r) => g.measureText(r.tag).width + 18)));
  g.restore();
  const lh = size + 13;
  let yy = y;
  for (const row of rows) {
    const lines = wrap(v, row.text, w - tagW - 10, size, 600);
    const h = Math.max(lh, lines.length * (size + 6) + 7);
    g.save();
    g.fillStyle = withAlpha(row.color, v.th.dark ? 0.2 : 0.12);
    roundRect(g, x, yy, w, h - 4, 6);
    g.fill();
    g.fillStyle = row.color;
    roundRect(g, x, yy, 4, h - 4, 2);
    g.fill();
    g.restore();
    label(v, row.tag, x + 10, yy + (h - 4) / 2, { size: 11.5, weight: 700, color: row.color });
    lines.forEach((ln, i) => label(v, ln, x + tagW, yy + (h - 4) / 2 + (i - (lines.length - 1) / 2) * (size + 6), { size, weight: 600 }));
    yy += h;
  }
  return yy - y;
}

/** Kleine Zeile „Name: Wert“ untereinander; gibt die Höhe zurück */
/**
 * Name-Wert-Zeilen. Passen Name und Wert nicht nebeneinander, steht der Wert rechts in der nächsten Zeile.
 * bottom: Zeilen, die nicht mehr ganz darüber passen, entfallen (keine halben Zeilen am Kartenrand).
 */
export function facts(v: View, x: number, y: number, w: number, rows: readonly [string, string][], size = 12.5, bottom = Infinity): number {
  const lh = size + 7;
  let yy = y;
  for (const [k, val] of rows) {
    const split = measure(v, k, size) + measure(v, val, size, 650) + 12 > w;
    const h = split ? 2 * lh - 4 : lh;
    if (yy + h > bottom) break;
    label(v, k, x, yy + lh * 0.5, { size, color: v.th.muted });
    label(v, val, x + w, yy + (split ? lh * 1.5 - 4 : lh * 0.5), { size, weight: 650, align: 'right' });
    yy += h;
  }
  return yy - y;
}

export const L = (de: string, en: string): Localized => ({ de, en });
