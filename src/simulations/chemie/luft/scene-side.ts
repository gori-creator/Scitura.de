/**
 * Gemeinsamer Rahmen der Versuchs-Ansichten: Kachelleiste oben, links der
 * Versuch, rechts eine Karte mit Vermutung (große Knöpfe), Ergebnis mit
 * Erklärung und einer Vergleichsskala. Aufbau wie `naehrstoffe/scene-test.ts`.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bigButton, card, cardTitle, label, measure, paragraph, T, type View } from './common';

export interface TestLayout {
  tiles: Rect;
  rows: number;
  exp: Rect;
  side: Rect;
  narrow: boolean;
}

/** Aufteilung: breit Kacheln oben, Versuch 56 %, Karte rechts; schmal untereinander. */
export function testLayout(r: Rect, tileRows = 1, withTiles = true): TestLayout {
  const pad = 10;
  const narrow = r.w < 560;
  if (!narrow) {
    const th = withTiles ? Math.round(Math.max(64, Math.min(92, r.h * 0.16))) : 0;
    const y = pad + (withTiles ? th + pad : 0);
    const h = r.h - y - pad;
    const ew = Math.round((r.w - 3 * pad) * 0.56);
    return { tiles: { x: pad, y: pad, w: r.w - 2 * pad, h: th }, rows: tileRows, exp: { x: pad, y, w: ew, h }, side: { x: 2 * pad + ew, y, w: r.w - 3 * pad - ew, h }, narrow };
  }
  const th = withTiles ? Math.round(Math.max(120, Math.min(170, r.w * 0.4))) : 0;
  const y = pad + (withTiles ? th + pad : 0);
  const rest = r.h - y - pad;
  const eh = Math.round((rest - pad) * 0.55);
  return { tiles: { x: pad, y: pad, w: r.w - 2 * pad, h: th }, rows: 2, exp: { x: pad, y, w: r.w - 2 * pad, h: eh }, side: { x: pad, y: y + eh + pad, w: r.w - 2 * pad, h: rest - eh - pad }, narrow };
}

export interface GuessOption {
  id: string;
  text: string;
  swatch?: string;
}

/** Zeichnet das Vergleichsbild Nr. `i` in das Feld `r` */
export type ScaleIcon = (i: number, r: Rect) => void;

export interface SideSpec {
  accent: string;
  /** Frage vor dem Versuch */
  question: string;
  options: GuessOption[];
  /** gewählte Vermutung oder 'offen' */
  guess: string;
  ask: boolean;
  /** Ergebnis ablesbar */
  done: boolean;
  /** Versuch läuft oder hat begonnen */
  started: boolean;
  /** Hinweis vor dem Start (nach der Vermutung) */
  hintIdle: string;
  /** Hinweis während des Versuchs */
  hintRun?: string;
  warn: boolean;
  result: {
    swatch?: string;
    head: string;
    /** Welche Vermutung wäre richtig gewesen? */
    right: string;
    text: string;
  };
  scale?: { colors: string[]; words: string[]; hit: number | null; icon?: ScaleIcon };
}

/** Ergebniskarte rechts */
export function drawSide(v: View, r: Rect, s: SideSpec): void {
  card(v, r, s.accent);
  const title = s.done ? T(v, 'Ergebnis', 'Result') : s.ask ? T(v, 'Deine Vermutung', 'Your prediction') : T(v, 'Beobachte', 'Watch');
  let y = cardTitle(v, r, title, s.accent);
  const x0 = r.x + 14;
  const w = r.w - 28;
  // Vergleichsbilder, soweit die Karte Platz hat
  const iconH = s.scale?.icon ? Math.min(130, r.h - (s.done ? 285 : 265)) : 0;
  const scaleH = s.scale && r.h > 210 ? 46 + (iconH >= 54 ? iconH : 0) : 0;
  const bottom = r.y + r.h - 10 - scaleH;
  if (scaleH && s.scale) drawScale(v, { x: x0, y: bottom + 2, w, h: scaleH - 4 }, s.scale, s.done ? s.scale.hit : null);
  if (!s.done) {
    y += paragraph(v, s.question, x0, y, w, { size: 14, weight: 600, maxH: 44 }) + 8;
    if (s.ask) {
      const n = s.options.length;
      const room = bottom - y - 40;
      // passen nicht alle untereinander, dann zwei Spalten
      const cols = n > 2 && room < n * 34 + (n - 1) * 6 && w >= 280 ? 2 : 1;
      const rowsN = Math.ceil(n / cols);
      const bw = (w - (cols - 1) * 8) / cols;
      const bh = Math.max(34, Math.min(46, (room - (rowsN - 1) * 6) / rowsN));
      s.options.forEach((o, i) => {
        const yy = y + Math.floor(i / cols) * (bh + 6);
        if (yy + bh > bottom) return;
        bigButton(v, { x: x0 + (i % cols) * (bw + 8), y: yy, w: bw, h: bh }, o.text, `guess:${o.id}`, s.guess === o.id ? 1 : 0, s.accent, o.swatch);
      });
      y += rowsN * (bh + 6) + 4;
    }
    const hint = s.ask && s.guess === 'offen' ? T(v, 'Tippe erst deine Vermutung an.', 'Tap your prediction first.') : s.started && s.hintRun ? s.hintRun : s.hintIdle;
    if (y < bottom - 16) paragraph(v, hint, x0, y, w, { size: 13.5, color: s.warn ? v.th.series[1] : v.th.muted, weight: s.warn ? 700 : 400, maxH: bottom - y - 4 });
    return;
  }
  const g = v.g;
  let tx = x0;
  if (s.result.swatch) {
    const sw = 26;
    g.save();
    roundRect(g, x0, y, sw, sw, 6);
    g.fillStyle = s.result.swatch;
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.3);
    g.lineWidth = 1;
    g.stroke();
    g.restore();
    tx += sw + 10;
  }
  const hh = paragraph(v, s.result.head, tx, y + 3, x0 + w - tx, { size: 16, weight: 700, lineHeight: 20, maxH: 40 });
  y += Math.max(28, hh + 4) + 6;
  if (s.ask && s.guess !== 'offen') {
    const ok = s.guess === s.result.right;
    const fb = ok ? T(v, '✓ Deine Vermutung stimmt.', '✓ Your prediction is right.') : T(v, '✗ Deine Vermutung stimmt nicht.', '✗ Your prediction is not right.');
    label(v, fb, x0, y + 8, { size: 14, weight: 700, color: ok ? v.th.series[2] : v.th.series[1] });
    y += 24;
  }
  paragraph(v, s.result.text, x0, y, w, { size: 13.5, maxH: bottom - y - 4 });
}

/** Vergleichsskala unten in der Karte; der erreichte Wert ist umrandet. */
export function drawScale(v: View, r: Rect, sc: { colors: string[]; words: string[]; icon?: ScaleIcon }, hit: number | null): void {
  const n = sc.colors.length;
  const gap = 5;
  const bw = (r.w - gap * (n - 1)) / n;
  const g = v.g;
  label(v, T(v, 'Vergleich:', 'Compare:'), r.x, r.y + 6, { size: 11.5, color: v.th.muted });
  for (let i = 0; i < n; i++) {
    const x = r.x + i * (bw + gap);
    const pic = sc.icon && r.h > 90 ? r.h - 46 : 0;
    const y = r.y + 16 + pic + (pic ? 2 : -2);
    const h = Math.max(10, r.y + r.h - 16 - y);
    if (pic && sc.icon) {
      const box: Rect = { x, y: r.y + 16, w: bw, h: pic - 2 };
      g.save();
      roundRect(g, box.x, box.y, box.w, box.h, 6);
      const back = g.createLinearGradient(0, box.y, 0, box.y + box.h);
      back.addColorStop(0, v.th.dark ? '#1b2636' : '#eef2f6');
      back.addColorStop(1, v.th.dark ? '#111a27' : '#d9e0e8');
      g.fillStyle = back;
      g.fill();
      g.clip();
      sc.icon(i, box);
      g.restore();
    }
    g.save();
    roundRect(g, x, y, bw, h, 4);
    g.fillStyle = sc.colors[i]!;
    g.fill();
    const on = hit === i;
    g.strokeStyle = on ? v.th.text : withAlpha(v.th.text, 0.25);
    g.lineWidth = on ? 2.5 : 1;
    g.stroke();
    g.restore();
    const word = sc.words[i]!;
    let size = 11.5;
    while (size > 11 && measure(v, word, size) > bw) size -= 0.5;
    if (measure(v, word, size) <= bw + gap) label(v, word, x + bw / 2, y + h + 8, { size, align: 'center', color: on ? v.th.text : v.th.muted, weight: on ? 700 : 400 });
  }
}
