/**
 * Bausteine der Ansichten: Meldung, Gerätesymbole mit Foto, Pfeile, Nachrichten
 * unterwegs, Browserfenster. Anfragen sind blau, Antworten grün, Fehler pink.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawDevice, type DeviceKind } from '../../../sim-core/info';
import { measure, paragraph, text, wrap, type View } from './common';
import type { Screen } from './model';

export type Tone = 'info' | 'ok' | 'no';
export type Pt = { x: number; y: number };

export const askColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const answerColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;
export const badColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;

/** Farbige Meldung; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, s: string, tone: Tone, minH = 0): number {
  const col = tone === 'ok' ? answerColor(v) : tone === 'no' ? badColor(v) : askColor(v);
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

/** Bildschlüssel zu einem Gerät, falls es ein Foto gibt. */
const PHOTO: Partial<Record<DeviceKind, string>> = { laptop: 'laptop', home: 'heimrouter', router: 'netzrouter', server: 'server' };

/** Gerät als Foto oder Zeichnung auf heller Scheibe; ausgefallene Geräte sind durchgestrichen. */
export function device(v: View, kind: DeviceKind, x: number, y: number, s: number, o: { off?: boolean; active?: boolean; color?: string } = {}): void {
  const g = v.g;
  const col = o.off ? badColor(v) : (o.color ?? askColor(v));
  g.save();
  roundRect(g, x - s / 2, y - s / 2, s, s, s * 0.24);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = o.active ? withAlpha(col, v.th.dark ? 0.3 : 0.16) : withAlpha(v.th.text, 0.04);
  g.fill();
  g.strokeStyle = o.off ? withAlpha(col, 0.8) : o.active ? col : withAlpha(v.th.text, 0.28);
  g.lineWidth = o.active ? 2.2 : 1;
  g.setLineDash(o.off ? [4, 3] : []);
  g.stroke();
  g.setLineDash([]);
  const key = PHOTO[kind];
  const img = key ? v.image(key) : null;
  g.globalAlpha = o.off ? 0.35 : 1;
  if (img && img.naturalWidth > 0) {
    const k = Math.min((s * 0.88) / img.naturalWidth, (s * 0.88) / img.naturalHeight);
    g.drawImage(img, x - (img.naturalWidth * k) / 2, y - (img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
  } else drawDevice(g, kind, x, y, s * 0.82, withAlpha(v.th.text, 0.75), withAlpha(o.color ?? askColor(v), v.th.dark ? 0.4 : 0.22));
  g.globalAlpha = 1;
  if (o.off) {
    g.strokeStyle = col;
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - s * 0.32, y - s * 0.32);
    g.lineTo(x + s * 0.32, y + s * 0.32);
    g.moveTo(x + s * 0.32, y - s * 0.32);
    g.lineTo(x - s * 0.32, y + s * 0.32);
    g.stroke();
  }
  g.restore();
}

/** Punkt nach dem Anteil t (0 … 1) eines Streckenzugs. */
export function along(pts: readonly Pt[], t: number): Pt {
  const len = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i]!.x, p.y - pts[i]!.y));
  let rest = Math.max(0, Math.min(1, t)) * len.reduce((s, l) => s + l, 0);
  for (let i = 0; i < len.length; i++) {
    if (rest <= len[i]! || i === len.length - 1) {
      const f = len[i]! ? Math.min(1, rest / len[i]!) : 0;
      return { x: pts[i]!.x + (pts[i + 1]!.x - pts[i]!.x) * f, y: pts[i]!.y + (pts[i + 1]!.y - pts[i]!.y) * f };
    }
    rest -= len[i]!;
  }
  return pts[pts.length - 1]!;
}

/** Pfeilspitze am Punkt b, Richtung von a nach b. */
export function arrowHead(v: View, a: Pt, b: Pt, color: string, s = 9): void {
  const w = Math.atan2(b.y - a.y, b.x - a.x);
  const g = v.g;
  g.save();
  g.translate(b.x, b.y);
  g.rotate(w);
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(-s, -s * 0.55);
  g.lineTo(-s, s * 0.55);
  g.closePath();
  g.fill();
  g.restore();
}

/** Umschlag als Nachricht unterwegs; Mittelpunkt (x, y). */
export function letter(v: View, x: number, y: number, color: string, s = 26): void {
  const g = v.g;
  const w = s;
  const h = s * 0.68;
  g.save();
  roundRect(g, x - w / 2, y - h / 2, w, h, 3);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(color, 0.3);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.stroke();
  g.beginPath();
  g.moveTo(x - w / 2 + 2, y - h / 2 + 2);
  g.lineTo(x, y + h * 0.12);
  g.lineTo(x + w / 2 - 2, y - h / 2 + 2);
  g.stroke();
  g.restore();
}

/** Schild mit deckendem Grund, bleibt innerhalb von x0 … x1. */
export function tag(v: View, s: string, x: number, y: number, color: string, x0: number, x1: number, size = 12): Rect {
  let fs = size;
  while (fs > 11 && measure(v, s, fs, 700) + 14 > x1 - x0) fs -= 0.5;
  const w = measure(v, s, fs, 700) + 14;
  const h = fs + 9;
  const left = Math.max(x0, Math.min(x1 - w, x - w / 2));
  const g = v.g;
  g.save();
  roundRect(g, left, y - h / 2, w, h, 6);
  g.fillStyle = v.th.bg;
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
  text(v, s, left + w / 2, y + 0.5, { size: fs, weight: 700, color, align: 'center', base: 'middle' });
  return { x: left, y: y - h / 2, w, h };
}

/** Browserfenster mit Adresszeile und dem Stand der Seite. */
export function browserWindow(v: View, r: Rect, screen: Screen, host: string): void {
  const g = v.g;
  const th = v.th;
  const edge = withAlpha(th.text, 0.4);
  const bar = 26;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = th.bg;
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = withAlpha(th.text, th.dark ? 0.14 : 0.08);
  g.fillRect(r.x, r.y, r.w, bar);
  g.restore();
  g.strokeStyle = edge;
  g.lineWidth = 1.2;
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.stroke();
  roundRect(g, r.x + 8, r.y + 5, r.w - 16, bar - 10, 7);
  g.fillStyle = th.bg;
  g.fill();
  g.stroke();
  g.restore();
  text(v, host, r.x + 16, r.y + bar / 2 + 0.5, { size: 11, base: 'middle', mono: true });
  const x = r.x + 12;
  const w = r.w - 24;
  const y = r.y + bar + 8;
  const h = r.h - bar - 14;
  if (screen === 'leer' || screen === 'warten') {
    const s = v.tr(screen === 'leer' ? 'bEmpty' : 'bWait');
    const lines = wrap(v, s, w, 12.5, 400);
    lines.forEach((ln, i) => text(v, ln, r.x + r.w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 17, { size: 12.5, color: th.muted, align: 'center', base: 'middle' }));
    return;
  }
  const done = screen === 'fertig';
  g.save();
  roundRect(g, r.x + 1, r.y + bar, r.w - 2, r.h - bar - 1, 6);
  g.clip();
  if (done) {
    g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.3 : 0.16);
    g.fillRect(r.x, r.y + bar, r.w, 28);
  }
  g.restore();
  text(v, v.tr('bTitle'), x, y + 12, { size: done ? 14 : 13, weight: 700, color: done ? th.series[0]! : th.text });
  const picW = Math.min(110, w * 0.42);
  const pic: Rect = { x: x + w - picW, y: y + 28, w: picW, h: Math.max(20, h - 32) };
  // Textzeilen
  const tw = w - picW - 12;
  g.save();
  g.fillStyle = withAlpha(th.text, 0.35);
  for (let i = 0; i * 11 + 6 < pic.h; i++) {
    roundRect(g, x, pic.y + 2 + i * 11, tw * (i % 3 === 2 ? 0.6 : 1), 4, 2);
    g.fill();
  }
  // Bild: fertig oder nur der leere Rahmen
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 5);
  if (done) {
    g.fillStyle = withAlpha(th.series[0]!, 0.3);
    g.fill();
    g.clip();
    g.fillStyle = withAlpha(th.series[2]!, 0.75);
    g.fillRect(pic.x, pic.y + pic.h * 0.72, pic.w, pic.h);
    const bx = pic.x + pic.w * 0.28;
    const bh = pic.h * 0.42;
    g.fillStyle = withAlpha(th.series[1]!, 0.75);
    g.fillRect(bx, pic.y + pic.h * 0.34, pic.w * 0.44, bh);
    g.beginPath();
    g.moveTo(bx - 5, pic.y + pic.h * 0.34);
    g.lineTo(bx + pic.w * 0.22, pic.y + pic.h * 0.1);
    g.lineTo(bx + pic.w * 0.44 + 5, pic.y + pic.h * 0.34);
    g.closePath();
    g.fillStyle = withAlpha(th.series[3]!, 0.9);
    g.fill();
  } else {
    g.strokeStyle = edge;
    g.setLineDash([4, 3]);
    g.stroke();
  }
  g.restore();
  if (!done && pic.h > 24) text(v, v.tr('bImage'), pic.x + pic.w / 2, pic.y + pic.h / 2, { size: 11, color: th.muted, align: 'center', base: 'middle' });
}

/** Titelzeile mit Schrittzähler rechts. */
export function titleRow(v: View, s: string, w: number, step?: { i: number; n: number | null }): void {
  text(v, s, 8, 21, { size: v.compact ? 14 : 16, weight: 700 });
  if (step) text(v, step.n === null ? v.tr('stepOnly', { i: step.i }) : v.tr(v.compact ? 'stepShort' : 'stepOf', { i: step.i, n: step.n }), w - 8, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
}
