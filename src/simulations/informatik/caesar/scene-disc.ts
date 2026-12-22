/**
 * Ansicht „Chiffrierscheibe“: innere Scheibe drehen, Buchstaben antippen,
 * das Buchstabenpaar groß ablesen und mit Zahlen nachrechnen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawDisc, letterIndex, mod, shiftLetter, type DiscGeometry } from '../../../sim-core/info';
import { chip, heading, paragraph, text, type View } from './common';
import { keyLetter } from './model';
import { banner, cipherColor, letterCell, plainColor } from './scene-parts';
import { drawTile } from './tiles';

export type Direction = 'ver' | 'ent';

export interface DiscState {
  key: number;
  /** Drehung beim Ziehen (sonst = key). */
  turn: number;
  /** Ausgewählter Klartextbuchstabe. */
  letter: string;
  dir: Direction;
}

type Tr = Pick<View, 'tr'>;

/** Rechnung mit Nummern: 24 + 3 = 27, 27 − 26 = 1. */
export function sumText(c: string, k: number, dir: Direction): string {
  const i = letterIndex(c);
  const raw = dir === 'ver' ? i + k : i - k;
  const first = `${i} ${dir === 'ver' ? '+' : '−'} ${k} = ${raw < 0 ? `−${-raw}` : raw}`;
  if (raw >= 0 && raw < 26) return first;
  return `${first}, ${raw < 0 ? `−${-raw} + 26` : `${raw} − 26`} = ${mod(raw)}`;
}

export function discMessage(v: Tr, s: DiscState): string {
  const c = shiftLetter(s.letter, s.key);
  if (s.key === 0) return v.tr('dZero');
  return s.dir === 'ver' ? v.tr('dEnc', { p: s.letter, c, k: s.key }) : v.tr('dDec', { p: s.letter, c, k: s.key });
}

/** Lage der Scheibe; auch die Zeigersteuerung benutzt sie. */
export function discGeometry(width: number, height: number, compact: boolean): DiscGeometry {
  if (compact) {
    const r = Math.min(width / 2 - 6, 172);
    return { cx: width / 2, cy: r + 8, r };
  }
  const r = Math.min(height / 2 - 12, 230);
  return { cx: r + 14, cy: height / 2, r };
}

export function drawDiscView(v: View, r: Rect, s: DiscState): void {
  const d = discGeometry(r.w, r.h, v.compact);
  const sel = letterIndex(s.letter);
  drawDisc(v.g, v.th, {
    ...d,
    turn: s.turn,
    selected: Number.isInteger(s.turn) ? sel : null,
    outerLabel: v.tr('plain'),
    innerLabel: v.tr('cipher'),
    center: v.tr('dKey', { k: s.key }),
    centerSub: v.tr('dUnderA', { c: keyLetter(s.key) }),
  });
  if (!v.compact) {
    // Drehpfeile im Griff: Hier lässt sich ziehen
    const g = v.g;
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.35);
    g.lineWidth = 2;
    for (const side of [-1, 1]) {
      const a = side < 0 ? Math.PI : 0;
      g.beginPath();
      g.arc(d.cx, d.cy, d.r * 0.52, a - 0.35, a + 0.35);
      g.stroke();
      // Pfeilspitzen an beiden Enden: Die Scheibe dreht in beide Richtungen
      for (const end of [-1, 1]) {
        const px = d.cx + d.r * 0.52 * side * Math.cos(0.35);
        const py = d.cy + d.r * 0.52 * Math.sin(0.35) * end;
        g.beginPath();
        g.moveTo(px - 6, py - 6 * end);
        g.lineTo(px, py + 2 * end);
        g.lineTo(px + 6, py - 6 * end);
        g.stroke();
      }
    }
    g.restore();
  }

  const x = v.compact ? 8 : d.cx + d.r + 28;
  const w = v.compact ? r.w - 16 : r.w - x - 8;
  let y = v.compact ? d.cy + d.r + 10 : 14;
  if (!v.compact) {
    text(v, v.tr('dTitle'), x, y + 14, { size: 16, weight: 700 });
    y += 24;
    y += paragraph(v, v.tr('dIntro'), x, y, w, { size: 13, color: v.th.muted, maxLines: 4 }) + 10;
  }
  const bh = v.compact ? 46 : 38;
  const bw = (w - 8) / 2;
  const back: Rect = { x, y, w: bw, h: bh };
  const fwd: Rect = { x: x + bw + 8, y, w: bw, h: bh };
  chip(v, back, v.tr('dMinus'));
  chip(v, fwd, v.tr('dPlus'));
  v.hit('turn-', back, v.tr('dMinusSay'));
  v.hit('turn+', fwd, v.tr('dPlusSay'));
  y += bh + 12;

  // Buchstabenpaar groß, mit Vor- und Zurückknöpfen für den Buchstaben
  const c = shiftLetter(s.letter, s.key);
  const from = s.dir === 'ver' ? s.letter : c;
  const to = s.dir === 'ver' ? c : s.letter;
  const [cf, ct] = s.dir === 'ver' ? [plainColor(v), cipherColor(v)] : [cipherColor(v), plainColor(v)];
  const size = 46;
  const mid = x + w / 2;
  letterCell(v, { x: mid - 26 - size, y, w: size, h: size }, from, { color: cf, size: 27, strong: true });
  text(v, '→', mid, y + size / 2, { size: 22, weight: 700, align: 'center', base: 'middle' });
  letterCell(v, { x: mid + 26, y, w: size, h: size }, to, { color: ct, size: 27, strong: true });
  const lw = Math.min(48, mid - 26 - size - x - 8);
  const prev: Rect = { x, y, w: lw, h: size };
  const next: Rect = { x: x + w - lw, y, w: lw, h: size };
  chip(v, prev, '◀');
  chip(v, next, '▶');
  v.hit('letter-', prev, v.tr('dPrevSay'));
  v.hit('letter+', next, v.tr('dNextSay'));
  y += size + 10;
  y += banner(v, x, y, w, discMessage(v, s), 'info') + 10;
  heading(v, v.tr('dSum'), x, y + 12);
  y += 18;
  text(v, sumText(from, s.key, s.dir), x, y + 15, { size: v.compact ? 14 : 15, weight: 700, mono: true });
  y += 24;
  text(v, v.tr('dSumBack', { n: letterIndex(to), c: to }), x, y + 12, { size: 12.5, color: v.th.muted });
  y += 26;
  const room = r.h - y - 6;
  if (room >= 84) drawTile(v, { x, y, w, h: Math.min(room, 190) }, 'scheibe');
}
