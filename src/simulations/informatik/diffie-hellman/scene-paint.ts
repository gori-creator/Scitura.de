/**
 * Ansicht „Farben mischen“: Farbdosen von Alice, der Leitung und Bob in drei
 * Zeilen (Start, erste Mischung, Endfarbe). Gleichheit zeigt nicht nur die
 * Farbe, sondern auch das Rezept aus Buchstaben unter jeder Dose.
 */
import { parseColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, box, measure, nameTag, paragraph, text, type Tone, type View } from './common';
import { EVE_TRY, KEY_ALICE, KEY_BOB, MIX_A, MIX_B, mixPaint, PAINTS, PURE_A, PURE_B, PURE_G, type PaintId, type Recipe, type Rgb } from './model';
import { drawTiles } from './tiles';

export const PAINT_STEPS = 6;

export interface PaintState {
  step: number;
  common: PaintId;
  alice: PaintId;
  bob: PaintId;
  hidden: boolean;
}

export interface Message {
  text: string;
  tone: Tone;
}

type Trv = Pick<View, 'tr' | 'lang'>;

const paintName = (v: Trv, id: PaintId): string => PAINTS.find((x) => x.id === id)!.name[v.lang];

/** Drei gleiche Farben: Auch Eves Mischung ergibt dann die Endfarbe. */
const allSame = (s: PaintState): boolean => s.common === s.alice && s.common === s.bob;

export function paintMessage(v: Trv, s: PaintState): Message {
  if (s.hidden && s.step >= 5) return { text: v.tr('guess'), tone: 'info' };
  if (s.step === PAINT_STEPS && allSame(s)) return { text: v.tr('paint6same'), tone: 'no' };
  const vars = { c: paintName(v, s.common), a: paintName(v, s.alice), b: paintName(v, s.bob) };
  return { text: v.tr(`paint${s.step}`, vars), tone: s.step === PAINT_STEPS ? 'ok' : 'info' };
}

/** Farbe eines Rezepts als CSS-Text, aus den Reihenfarben gemischt. */
export function recipeColor(th: View['th'], s: Pick<PaintState, 'common' | 'alice' | 'bob'>, r: Recipe): string {
  const rgb = (id: PaintId): Rgb => parseColor(th.series[PAINTS.find((x) => x.id === id)!.series]!) as Rgb;
  const c = mixPaint([rgb(s.common), rgb(s.alice), rgb(s.bob)], [r.g, r.a, r.b]);
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

/** Dose mit Farbe; ohne Farbe leer und gestrichelt. */
function can(v: View, cx: number, y: number, w: number, h: number, color: string | null, mark = '?'): void {
  const g = v.g;
  const th = v.th;
  const x = cx - w / 2;
  const ry = Math.max(3, h * 0.1);
  g.save();
  g.lineWidth = 1.5;
  g.strokeStyle = withAlpha(th.text, color ? 0.55 : 0.4);
  if (!color) g.setLineDash([4, 3]);
  const body = () => {
    g.beginPath();
    g.moveTo(x, y + ry);
    g.lineTo(x, y + h - ry);
    g.ellipse(cx, y + h - ry, w / 2, ry, 0, Math.PI, 0, true);
    g.lineTo(x + w, y + ry);
  };
  body();
  g.fillStyle = color ? withAlpha(th.text, th.dark ? 0.14 : 0.09) : withAlpha(th.text, 0.03);
  g.fill();
  g.stroke();
  if (color) {
    // Farbband um die Dose mit Glanzlicht
    g.fillStyle = color;
    g.fillRect(x + 1, y + h * 0.3, w - 2, h * 0.48);
    g.fillStyle = withAlpha(th.bg, 0.3);
    g.fillRect(x + w * 0.16, y + h * 0.3, w * 0.1, h * 0.48);
  }
  g.beginPath();
  g.ellipse(cx, y + ry, w / 2, ry, 0, 0, Math.PI * 2);
  g.fillStyle = color ?? withAlpha(th.text, 0.03);
  g.fill();
  g.stroke();
  g.restore();
  if (!color) text(v, mark, cx, y + h / 2 + 2, { size: 16, weight: 700, color: th.muted, align: 'center', base: 'middle' });
}

/** Rezept als Buchstabenfelder (ein Feld je Teil). */
function recipeChips(v: View, cx: number, y: number, r: Recipe, s: PaintState): void {
  const parts: [string, PaintId][] = [];
  for (let i = 0; i < r.g; i++) parts.push(['G', s.common]);
  for (let i = 0; i < r.a; i++) parts.push(['A', s.alice]);
  for (let i = 0; i < r.b; i++) parts.push(['B', s.bob]);
  const size = 15;
  const gap = 2;
  let x = cx - (parts.length * size + (parts.length - 1) * gap) / 2;
  for (const [letter, id] of parts) {
    const color = v.th.series[PAINTS.find((q) => q.id === id)!.series]!;
    box(v, { x, y, w: size, h: size }, color, { alpha: v.th.dark ? 0.35 : 0.22, radius: 3 });
    text(v, letter, x + size / 2, y + size / 2 + 1, { size: 12, weight: 700, align: 'center', base: 'middle' });
    x += size + gap;
  }
}

export function drawPaint(v: View, r: Rect, s: PaintState): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  let y = r.y + pad;
  const msg = paintMessage(v, s);
  y += banner(v, x, y, w, msg.text, msg.tone, v.compact ? 0 : 40) + 8;

  const col = w / 3;
  const cx = (i: number) => x + col * (i + 0.5);
  nameTag(v, { x: x + 2, y, w: col - 6, h: 28 }, 'alice');
  box(v, { x: x + col + 2, y, w: col - 4, h: 28 }, v.th.text);
  text(v, v.tr(v.compact ? 'colCommonShort' : 'colCommon'), cx(1), y + 15, { size: 13, weight: 700, align: 'center', base: 'middle', max: col - 8 });
  nameTag(v, { x: x + 2 * col + 4, y, w: col - 6, h: 28 }, 'bob');
  y += 34;

  const legendH = v.compact ? 62 : 24;
  const caveat = s.step === PAINT_STEPS ? (v.compact ? 62 : 22) : 0;
  const rowH = Math.min(v.compact ? 108 : 94, Math.max(72, (r.y + r.h - y - legendH - caveat - 6) / 3));
  const canH = Math.min(64, rowH - 40);
  const canW = Math.min(canH * 0.9, col - 20);

  const known = (from: number) => s.step >= from;
  const cell = (colIdx: number, row: number, name: string, recipes: (Recipe | null)[], mark = '?') => {
    const top = y + row * rowH;
    const n = recipes.length;
    const cw = n > 1 ? Math.min(canW, col / n - 8) : canW;
    recipes.forEach((rec, k) => {
      const px = cx(colIdx) + (k - (n - 1) / 2) * (col / n - 2);
      can(v, px, top, cw, canH, rec ? recipeColor(v.th, s, rec) : null, mark);
      if (rec) recipeChips(v, px, top + canH + 3, rec, s);
    });
    text(v, name, cx(colIdx), top + canH + 33, { size: 12.5, color: recipes.some(Boolean) ? v.th.text : v.th.muted, align: 'center', max: col - 4 });
  };

  cell(0, 0, v.tr('secretColor'), [known(2) ? PURE_A : null]);
  cell(1, 0, v.tr('commonColor'), [PURE_G]);
  cell(2, 0, v.tr('secretColor'), [known(2) ? PURE_B : null]);

  cell(0, 1, v.tr('mixedA'), [known(3) ? MIX_A : null]);
  cell(1, 1, `${v.tr('mixedA')}, ${v.tr('mixedB').split(' ').pop()}`, [known(4) ? MIX_A : null, known(4) ? MIX_B : null]);
  cell(2, 1, v.tr('mixedB'), [known(3) ? MIX_B : null]);

  const showKey = known(5) && !s.hidden;
  const done = known(PAINT_STEPS) && !s.hidden;
  cell(0, 2, `${v.tr('keyColorName')}${done ? ' ✓' : ''}`, [showKey ? KEY_ALICE : null]);
  cell(1, 2, done ? `${v.tr('eveTry')} ${allSame(s) ? '✓' : '✗'}` : v.tr('eveTry'), [done ? EVE_TRY : null]);
  cell(2, 2, `${v.tr('keyColorName')}${done ? ' ✓' : ''}`, [showKey ? KEY_BOB : null]);

  if (done) {
    // Gleichheit zusätzlich als Zeichen zwischen den Endfarben
    for (const i of [0, 2]) {
      const g = v.g;
      g.save();
      roundRect(g, x + col * i + 3, y + 2 * rowH - 3, col - 6, canH + 40, 8);
      g.strokeStyle = v.th.series[2]!;
      g.lineWidth = 2;
      g.stroke();
      g.restore();
    }
  }
  let ly = y + 3 * rowH + 2;
  ly += paragraph(v, v.tr('legend'), x, ly, w, { size: 12.5, color: v.th.muted });
  if (s.step === PAINT_STEPS) ly += paragraph(v, v.tr('paintCaveat'), x, ly, w, { size: 12.5, color: v.th.muted });
  drawTiles(v, { x, y: ly + 6, w, h: r.y + r.h - ly - 12 }, ['eimer', 'dosen', 'pinsel']);
}

/** Breite eines Namens (für Tests der Schilder). */
export const nameWidth = (v: View, s: string): number => measure(v, s, 14, 700);
