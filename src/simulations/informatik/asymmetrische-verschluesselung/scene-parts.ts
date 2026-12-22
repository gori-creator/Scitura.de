/**
 * Bausteine mehrerer Ansichten: Farben der Personen, Symbole (Schloss, Schlüssel,
 * Kiste, Brief), Schilder für Gegenstände, Personenkarten und Meldungen.
 *
 * Farbe gehört immer zur Person; öffentlich und privat unterscheiden sich durch
 * die Form (offenes Schloss, Schlüssel) und die Beschriftung.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, measure, paragraph, text, wrap, type View } from './common';
import { NAMES, type Item, type KeyRef, type Owner, type Person } from './model';

export type Tone = 'info' | 'ok' | 'no';

/** Farbe einer Person bzw. der Zertifizierungsstelle (überall gleich). */
export function ownerColor(v: Pick<View, 'th'>, o: Owner): string {
  return v.th.series[{ alice: 0, bob: 3, eve: 1, stelle: 4 }[o]]!;
}
/** Farbe des gemeinsamen (symmetrischen) Schlüssels. */
export const symColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;
export const keyColor = (v: Pick<View, 'th'>, k: KeyRef): string => (k.type === 'sym' ? symColor(v) : ownerColor(v, k.owner));

/** Farbige Meldung; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, s: string, tone: Tone, minH = 0): number {
  const col = tone === 'ok' ? v.th.series[2]! : tone === 'no' ? v.th.series[1]! : v.th.series[0]!;
  const label = (tone === 'ok' ? '✓ ' : tone === 'no' ? '! ' : '') + s;
  const size = v.compact ? 13 : 14;
  const lh = Math.round(size * 1.4);
  const lines = wrap(v, label, w - 20, size, 600).length;
  const h = Math.max(minH, lines * lh + 14);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, label, x + 11, y + (h - lines * lh) / 2, w - 20, { size, weight: 600 });
  return h;
}

/* ------------------------------------------------------------------ */
/* Symbole: Mittelpunkt (x, y), Größe s                                */
/* ------------------------------------------------------------------ */

function pen(v: View, color: string, s: number, draw: (g: CanvasRenderingContext2D) => void, x: number, y: number): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.scale(s / 24, s / 24);
  g.lineWidth = 2.2;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.strokeStyle = color;
  g.fillStyle = withAlpha(color, v.th.dark ? 0.4 : 0.28);
  draw(g);
  g.restore();
}

/** Vorhängeschloss: offen = öffentlicher Schlüssel, zu = verschlossen. */
export function drawLock(v: View, x: number, y: number, s: number, color: string, open: boolean): void {
  pen(
    v,
    color,
    s,
    (g) => {
      g.beginPath();
      if (open) {
        g.moveTo(-5, 0);
        g.lineTo(-5, -5);
        g.arc(0, -6, 5, Math.PI, -0.15);
      } else {
        g.moveTo(-5, 0);
        g.lineTo(-5, -4);
        g.arc(0, -4, 5, Math.PI, 0);
        g.lineTo(5, 0);
      }
      g.stroke();
      g.beginPath();
      roundRect(g, -8, 0, 16, 11, 2);
      g.fill();
      g.stroke();
      g.beginPath();
      g.moveTo(0, 4);
      g.lineTo(0, 7);
      g.stroke();
    },
    x,
    y,
  );
}

/** Schlüssel: privat bzw. gemeinsamer Schlüssel. */
export function drawKey(v: View, x: number, y: number, s: number, color: string): void {
  pen(
    v,
    color,
    s,
    (g) => {
      g.beginPath();
      g.arc(-6, 0, 5, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.beginPath();
      g.moveTo(-1, 0);
      g.lineTo(11, 0);
      g.moveTo(10, 0);
      g.lineTo(10, 5);
      g.moveTo(5.5, 0);
      g.lineTo(5.5, 4);
      g.stroke();
    },
    x,
    y,
  );
}

/** Kiste mit Schloss in der Farbe des Schlüssels, der sie öffnet. */
export function drawBox(v: View, x: number, y: number, s: number, color: string): void {
  pen(
    v,
    withAlpha(v.th.text, 0.75),
    s,
    (g) => {
      g.fillStyle = withAlpha(v.th.text, 0.1);
      g.beginPath();
      roundRect(g, -11, -7, 22, 16, 2);
      g.fill();
      g.stroke();
      g.beginPath();
      g.moveTo(-11, -2);
      g.lineTo(11, -2);
      g.stroke();
    },
    x,
    y,
  );
  drawLock(v, x, y + s * 0.02, s * 0.56, color, false);
}

/** Lesbare Nachricht. */
export function drawNote(v: View, x: number, y: number, s: number): void {
  pen(
    v,
    withAlpha(v.th.text, 0.75),
    s,
    (g) => {
      g.fillStyle = withAlpha(v.th.text, 0.07);
      g.beginPath();
      roundRect(g, -8, -10, 16, 20, 1.5);
      g.fill();
      g.stroke();
      g.beginPath();
      for (const dy of [-5, -1, 3]) {
        g.moveTo(-4.5, dy);
        g.lineTo(dy === 3 ? 1 : 4.5, dy);
      }
      g.stroke();
    },
    x,
    y,
  );
}

/** Siegel: digitale Signatur oder Zertifikat. */
export function drawSeal(v: View, x: number, y: number, s: number, color: string, mark = '✓'): void {
  pen(
    v,
    color,
    s,
    (g) => {
      g.beginPath();
      g.moveTo(-4, 5);
      g.lineTo(-6, 12);
      g.lineTo(0, 9);
      g.lineTo(6, 12);
      g.lineTo(4, 5);
      g.stroke();
      g.beginPath();
      g.arc(0, -1, 8, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    },
    x,
    y,
  );
  if (s >= 16) text(v, mark, x, y - s * 0.03, { size: Math.max(11, s * 0.42), weight: 700, align: 'center', base: 'middle' });
}

export function drawKeyRef(v: View, k: KeyRef, x: number, y: number, s: number): void {
  if (k.type === 'pub') drawLock(v, x, y, s, keyColor(v, k), true);
  else drawKey(v, x, y, s, keyColor(v, k));
}

export function drawItem(v: View, i: Item, x: number, y: number, s: number): void {
  if (i.kind === 'text') drawNote(v, x, y, s);
  else if (i.kind === 'box') drawBox(v, x, y, s, keyColor(v, i.opens));
  else if (i.kind === 'sym') drawKey(v, x, y, s, symColor(v));
  else if (i.kind === 'priv') drawKey(v, x, y, s, ownerColor(v, i.owner));
  else {
    drawLock(v, x, y, s, ownerColor(v, i.owner), true);
    if (i.cert) drawSeal(v, x + s * 0.42, y - s * 0.2, s * 0.6, ownerColor(v, 'stelle'));
  }
}

type Tr = Pick<View, 'tr'>;

export function keyLabel(v: Tr, k: KeyRef): string {
  return k.type === 'sym' ? v.tr('iSym') : v.tr(k.type === 'pub' ? 'iPub' : 'iPriv', { p: NAMES[k.owner] });
}

/** Beschriftung eines Gegenstands. */
export function itemLabel(v: Tr, i: Item): string {
  if (i.kind === 'text') return v.tr('iText');
  if (i.kind === 'sym') return v.tr('iSym');
  if (i.kind === 'priv') return v.tr('iPriv', { p: NAMES[i.owner] });
  if (i.kind === 'box') return i.opens.type === 'sym' ? v.tr('iBoxSym') : v.tr('iBox', { p: NAMES[i.opens.owner] });
  if (i.claims) return v.tr('iFake', { p: NAMES[i.claims] });
  return v.tr(i.cert ? 'iCert' : 'iPub', { p: NAMES[i.owner] });
}

/* ------------------------------------------------------------------ */
/* Personenkarte                                                       */
/* ------------------------------------------------------------------ */

export const ITEM_H = 25;

/** Zeilenhöhe: rückt zusammen, wenn sonst nicht alle Zeilen in die Höhe passen. */
export const itemRow = (h: number, count: number, cols = 1): number => Math.min(ITEM_H, h / Math.max(1, Math.ceil(count / cols)));

/** Gegenstände als Liste mit Symbol und Beschriftung (`cols` Spalten). */
export function itemList(v: View, r: Rect, items: readonly Item[], cols = 1): void {
  const cw = r.w / cols;
  const rowH = itemRow(r.h, items.length, cols);
  items.forEach((i, k) => {
    const x = r.x + (k % cols) * cw;
    const y = r.y + Math.floor(k / cols) * rowH;
    drawItem(v, i, x + 11, y + rowH / 2, 19);
    let size = 12.5;
    const label = itemLabel(v, i);
    while (size > 11 && measure(v, label, size) > cw - 28) size -= 0.5;
    text(v, label, x + 26, y + rowH / 2, { size, base: 'middle' });
  });
}

/** Kopf mit Figur und Name. */
export function drawFace(v: View, who: Person, x: number, y: number, s: number): void {
  const col = ownerColor(v, who);
  const g = v.g;
  g.save();
  g.strokeStyle = col;
  g.fillStyle = withAlpha(col, v.th.dark ? 0.35 : 0.22);
  g.lineWidth = 2;
  g.beginPath();
  g.arc(x, y - s * 0.18, s * 0.24, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.beginPath();
  g.arc(x, y + s * 0.46, s * 0.4, Math.PI * 1.08, Math.PI * 1.92);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}

/** Karte einer Person mit allem, was sie besitzt. */
export function personCard(v: View, r: Rect, who: Person, items: readonly Item[], o: { active?: boolean; cols?: number; note?: string } = {}): void {
  const col = ownerColor(v, who);
  card(v, r, col);
  if (o.active) {
    const g = v.g;
    g.save();
    roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11);
    g.strokeStyle = col;
    g.lineWidth = 2.5;
    g.stroke();
    g.restore();
  }
  drawFace(v, who, r.x + 20, r.y + 17, 24);
  text(v, NAMES[who], r.x + 38, r.y + 22, { size: 14.5, weight: 700 });
  if (o.note) text(v, o.note, r.x + r.w - 10, r.y + 22, { size: 11.5, color: v.th.muted, align: 'right' });
  if (items.length) itemList(v, { x: r.x + 8, y: r.y + 32, w: r.w - 14, h: r.h - 36 }, items, o.cols ?? 1);
  else text(v, v.tr('nothing'), r.x + 12, r.y + 48, { size: 12.5, color: v.th.muted });
}

/** Reihe „Wer kann lesen?“ mit Haken oder Kreuz je Person; `null` = verdeckt. */
export function readerRow(v: View, x: number, y: number, w: number, label: string, who: readonly Person[] | null, people: readonly Person[]): number {
  const g = v.g;
  let lx = x;
  let ly = y;
  if (v.compact) {
    text(v, label, x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
    ly += 18;
  } else {
    text(v, label, x, y + 15, { size: 13, weight: 700, base: 'middle', color: v.th.muted });
    lx += measure(v, label, 13, 700) + 12;
  }
  const gap = 8;
  const cw = Math.min(150, (x + w - lx - gap * (people.length - 1)) / people.length);
  people.forEach((p, i) => {
    const yes = who?.includes(p) ?? false;
    const cx = lx + i * (cw + gap);
    const col = who === null ? v.th.muted : yes ? v.th.series[2]! : v.th.muted;
    g.save();
    roundRect(g, cx, ly, cw, 30, 8);
    g.fillStyle = withAlpha(col, yes ? 0.18 : 0.07);
    g.fill();
    g.strokeStyle = yes ? col : withAlpha(v.th.text, 0.25);
    g.lineWidth = yes ? 2 : 1;
    if (!yes) g.setLineDash([4, 3]);
    g.stroke();
    g.restore();
    text(v, `${NAMES[p]} ${who === null ? '?' : yes ? '✓' : '✗'}`, cx + cw / 2, ly + 16, { size: 13.5, weight: 700, align: 'center', base: 'middle', color: yes || who === null ? v.th.text : v.th.muted });
  });
  return v.compact ? 48 : 30;
}

/** Pfeil von a nach b. */
export function arrow(v: View, ax: number, ay: number, bx: number, by: number, color: string, o: { dash?: boolean; width?: number } = {}): void {
  const g = v.g;
  const a = Math.atan2(by - ay, bx - ax);
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = o.width ?? 2;
  if (o.dash) g.setLineDash([5, 4]);
  g.beginPath();
  g.moveTo(ax, ay);
  g.lineTo(bx - 7 * Math.cos(a), by - 7 * Math.sin(a));
  g.stroke();
  g.setLineDash([]);
  g.beginPath();
  g.moveTo(bx, by);
  g.lineTo(bx - 11 * Math.cos(a - 0.42), by - 11 * Math.sin(a - 0.42));
  g.lineTo(bx - 11 * Math.cos(a + 0.42), by - 11 * Math.sin(a + 0.42));
  g.closePath();
  g.fill();
  g.restore();
}
