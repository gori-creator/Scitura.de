/**
 * Ansicht „Stellenwertsysteme vergleichen“: dieselbe Zahl in den Basen 2 bis 16.
 *
 * Links (auf schmaler Bühne oben) die Liste aller Basen mit Ziffern und
 * Stellenzahl, rechts (unten) die Stellenwert-Tabelle der gewählten Basis.
 * Die Liste zeigt zwei Dinge sichtbar: Die Zahl bleibt gleich, nur die
 * Schreibweise ändert sich, und mehr Stellen heißen nicht „größere Zahl“.
 * Die Basis wählt man mit dem Regler (oder durch Antippen einer Zeile; am Handy
 * Kacheln von 44 px Höhe).
 */
import { roundRect, withAlpha } from '../../../sim-core';
import { MONO_FONT } from '../../../sim-core/info';
import { bannerHeight, drawBanner, drawLines, isNarrow, label, mono, padOf, wrapLines, type Env } from './common';
import { drawStackTile } from './tiles';
import { baseName, baseRows, digitsSpoken, dn, isTenTrap, placeTable, power } from './model';

export interface BasesState {
  n: number;
  base: number;
}

/** Wie viele Stellenwert-Spalten pro Block in `w` Pixeln passen. */
export function columnsPerBlock(w: number, cellW = 44): number {
  return Math.max(2, Math.floor(w / cellW));
}

/** Zahl der Blöcke (Zeilen) der Stellenwert-Tabelle. */
export function blockCount(digits: number, perRow: number): number {
  return Math.max(1, Math.ceil(digits / perRow));
}

const BLOCK_H = 74;

function drawBreakdown(env: Env, s: BasesState, x: number, y: number, w: number, maxY: number): number {
  const { g, theme } = env;
  const table = placeTable(s.n, s.base);
  // Am Handy Spalten ab 35 px: so passen 8 Stellen in einen Block (16 Bit in zwei Blöcken)
  const per = isNarrow(env) ? Math.min(8, columnsPerBlock(w, 35)) : columnsPerBlock(w, 40);
  const cellW = Math.min(52, w / Math.min(per, table.length));
  const pvSize = cellW < 46 ? 11 : 12;
  // „32.768“ ist in der Festbreitenschrift breiter als eine schmale Spalte
  const number = (text: string, cx: number, ny: number, color: string): void => {
    if (cellW < 42) label(env, text, cx, ny, { size: pvSize, color, align: 'center' });
    else mono(env, text, cx, ny, { size: pvSize, color, align: 'center' });
  };
  let complete = true;
  label(env, env.tx(`Stellenwerte zur Basis ${s.base}`, `Place values in base ${s.base}`), x, y, { size: 14, weight: 600, color: theme.text });
  y += 22;
  for (let i = 0; i < table.length; i += per) {
    if (y + BLOCK_H > maxY + 4) {
      complete = false;
      break;
    }
    const chunk = table.slice(i, i + per);
    chunk.forEach((t, k) => {
      const cx = x + k * cellW + cellW / 2;
      mono(env, power(s.base, t.power), cx, y, { size: 11, color: theme.muted, align: 'center' });
      number(dn(t.placeValue, env.lang), cx, y + 15, theme.text);
      // Ziffer im Kasten
      g.save();
      g.fillStyle = withAlpha(theme.series[0]!, theme.dark ? 0.25 : 0.12);
      roundRect(g, cx - 14, y + 31, 28, 24, 6);
      g.fill();
      g.strokeStyle = theme.series[0]!;
      g.lineWidth = 2;
      g.stroke();
      g.restore();
      mono(env, env.hidden ? '?' : t.digit, cx, y + 44, { size: 16, weight: 700, align: 'center', base: 'middle' });
      number(env.hidden ? '?' : dn(t.value, env.lang), cx, y + 58, theme.series[3]!);
    });
    y += BLOCK_H;
  }
  // Summe der Produkte, nur wenn alle Glieder darüber zu sehen sind
  if (!complete) return maxY;
  const parts = table.filter((t) => t.value > 0).map((t) => dn(t.value, env.lang));
  const sumText = env.hidden ? `? = ${dn(s.n, env.lang)}` : `${parts.length ? parts.join(' + ') : '0'} = ${dn(s.n, env.lang)}`;
  g.font = `600 14px ${theme.font}`;
  g.fillStyle = theme.series[0]!;
  const lines = wrapLines(g, sumText, w);
  if (y + lines.length * 19 <= maxY + 14) drawLines(g, lines, x, y, 19);
  return y + lines.length * 19;
}

export function drawBases(env: Env, s: BasesState): void {
  const { g, W, H, theme } = env;
  const narrow = isNarrow(env);
  const pad = padOf(env);
  const wide = !narrow && W >= 640;
  const rows = baseRows(s.n);
  let y = pad;

  // Kopfzeile
  const head = `${env.fmt.num(s.n, 0)}₁₀`;
  mono(env, head, pad, y, { size: narrow ? 24 : 30, weight: 700 });
  const hw = narrow ? 160 : 190;
  label(env, env.tx(narrow ? 'Andere Schreibweise' : 'Dieselbe Zahl, andere Schreibweise', narrow ? 'Written differently' : 'The same number, written differently'), pad + hw, y + (narrow ? 4 : 8), { size: narrow ? 13 : 15, color: theme.muted });
  y += narrow ? 36 : 44;

  const listW = wide ? Math.round((W - 2 * pad) * 0.5) : W - 2 * pad;
  const rightX = pad + listW + 22;
  const rightW = W - pad - rightX;

  const trap = isTenTrap(s.n, s.base) && !env.hidden;
  const trapText = env.tx(
    `„10“ im ${baseName(s.base, 'de')} heißt: eine Gruppe von ${s.base} und kein Einer. Die Zahl ist ${s.base}, nicht zehn. Gesprochen: ${digitsSpoken('10', 'de')}.`,
    `“10” in the ${baseName(s.base, 'en')} means one group of ${s.base} and no ones. The number is ${s.base}, not ten. Spoken: ${digitsSpoken('10', 'en')}.`,
  );
  const trapH = trap ? bannerHeight(env, trapText, wide ? rightW : W - 2 * pad, 12) + 8 : 0;

  // Am Handy: Kacheln von 44 px Höhe (Tippfläche), sonst eine Liste
  if (narrow) {
    y = drawBaseGrid(env, s, rows, pad, y, W - 2 * pad);
    drawBreakdown(env, s, pad, y + 6, W - 2 * pad, H - pad - trapH);
    if (trap) drawBanner(env, 'compare', trapText, pad, H - pad - trapH + 8, W - 2 * pad, 12);
    return;
  }

  // Zeilenhöhe der Liste
  const digitsInTable = placeTable(s.n, s.base).length;
  const blocksW = wide ? rightW : W - 2 * pad;
  const needBelow = wide ? 0 : blockCount(digitsInTable, columnsPerBlock(blocksW, 40)) * BLOCK_H + 22 + 24 + trapH + 8;
  const headH = 22;
  const listAvail = H - y - pad - needBelow - headH;
  const rowH = Math.max(17, Math.min(wide ? 30 : 26, listAvail / rows.length));
  const size = Math.max(12, Math.min(16, rowH * 0.6));

  // Tabellenkopf
  const baseCol = pad + 8;
  const digitCol = pad + (wide ? 118 : 44);
  const countRight = pad + listW - 10;
  label(env, env.tx('Basis', 'Base'), baseCol, y + 2, { size: 12 });
  label(env, env.tx('Ziffern', 'Digits'), digitCol, y + 2, { size: 12 });
  label(env, env.tx('Stellen', 'Digits no.'), countRight, y + 2, { size: 12, align: 'right' });
  y += headH;

  const listTop = y;
  rows.forEach((r, i) => {
    const ry = listTop + i * rowH;
    const sel = r.base === s.base;
    const focus = env.focusId === `base:${r.base}`;
    if (sel) {
      g.save();
      g.fillStyle = withAlpha(theme.series[0]!, theme.dark ? 0.28 : 0.14);
      roundRect(g, pad, ry, listW, rowH - 1, 6);
      g.fill();
      g.strokeStyle = theme.series[0]!;
      g.lineWidth = 2;
      g.stroke();
      g.restore();
    } else if (i % 2 === 0) {
      g.save();
      g.fillStyle = withAlpha(theme.text, theme.dark ? 0.05 : 0.03);
      roundRect(g, pad, ry, listW, rowH - 1, 6);
      g.fill();
      g.restore();
    }
    if (focus) {
      g.save();
      g.strokeStyle = theme.series[0]!;
      g.lineWidth = 2;
      g.setLineDash([4, 3]);
      roundRect(g, pad - 2, ry - 1, listW + 4, rowH + 1, 7);
      g.stroke();
      g.restore();
    }
    const cy = ry + (rowH - 1) / 2;
    mono(env, `${sel ? '▶ ' : ''}${r.base}`, baseCol + (sel ? -2 : 12), cy, { size, weight: sel ? 700 : 400, base: 'middle', color: sel ? theme.series[0]! : theme.text });
    if (wide) {
      const nm = r.base === 2 ? env.tx('Dual', 'Binary') : r.base === 8 ? env.tx('Oktal', 'Octal') : r.base === 10 ? env.tx('Dezimal', 'Decimal') : r.base === 16 ? env.tx('Hex', 'Hex') : '';
      if (nm) label(env, nm, baseCol + 44, cy - 7, { size: 12 });
    }
    mono(env, env.hidden ? '?' : r.shown, digitCol, cy, { size, weight: sel ? 700 : 400, base: 'middle' });
    mono(env, env.hidden ? '?' : String(r.count), countRight, cy, { size, align: 'right', base: 'middle', color: sel ? theme.series[0]! : theme.muted });
    env.hits.push({ id: `base:${r.base}`, x: pad, y: ry, w: listW, h: rowH });
  });
  const listBottom = listTop + rows.length * rowH;

  // Stellenwerte der gewählten Basis
  if (wide) {
    const maxY = H - pad - trapH;
    const end = drawBreakdown(env, s, rightX, listTop - headH, rightW, maxY);
    // Foto unter der Stellenwert-Tabelle (Platz für zwei Zeilen Unterschrift)
    const picH = Math.min(120, maxY - end - 14 - 36);
    if (picH >= 64) drawStackTile(env, 'abakus', rightX + rightW / 2, end + 14, Math.min(rightW, picH * (4 / 3)), rightW);
    if (trap) drawBanner(env, 'compare', trapText, rightX, H - pad - trapH + 8, rightW, 12);
  } else {
    drawBreakdown(env, s, pad, listBottom + 6, W - 2 * pad, H - pad - trapH);
    if (trap) drawBanner(env, 'compare', trapText, pad, H - pad - trapH + 8, W - 2 * pad, 12);
  }
}

/**
 * Kacheln für schmale Flächen, jede 44 px hoch (Tippziel): Basis 2 über die ganze
 * Breite, 3 und 4 zu zweit, ab Basis 5 (höchstens 7 Ziffern) zu dritt. So bleibt
 * unten Platz für beide Blöcke der Stellenwerte bei 16 Bit. In jeder Kachel
 * links die Basis, rechts die Ziffern, oben rechts klein die Zahl der Stellen.
 * Gibt die Unterkante zurück.
 */
function drawBaseGrid(env: Env, s: BasesState, rows: ReturnType<typeof baseRows>, x: number, y: number, w: number): number {
  const { g, theme } = env;
  const gap = 4;
  let left = x;
  let top = y;
  const cellH = 44;
  rows.forEach((r, i) => {
    const cols = r.base === 2 ? 1 : r.base <= 4 ? 2 : 3;
    const cellW = (w - gap * (cols - 1)) / cols;
    const cx = left;
    const cy = top;
    left += cellW + gap;
    if (left > x + w || i === rows.length - 1) {
      left = x;
      top += cellH + gap;
    }
    const sel = r.base === s.base;
    const focus = env.focusId === `base:${r.base}`;
    g.save();
    g.fillStyle = sel ? withAlpha(theme.series[0]!, theme.dark ? 0.28 : 0.14) : withAlpha(theme.text, theme.dark ? 0.06 : 0.04);
    roundRect(g, cx, cy, cellW, cellH, 7);
    g.fill();
    g.strokeStyle = sel ? theme.series[0]! : withAlpha(theme.text, 0.18);
    g.lineWidth = sel ? 2 : 1;
    g.stroke();
    if (focus) {
      g.strokeStyle = theme.series[0]!;
      g.lineWidth = 2;
      g.setLineDash([4, 3]);
      roundRect(g, cx - 3, cy - 3, cellW + 6, cellH + 6, 9);
      g.stroke();
    }
    g.restore();
    const mid = cy + cellH / 2;
    mono(env, String(r.base), cx + 8, mid, { size: 13, weight: 700, base: 'middle', color: sel ? theme.series[0]! : theme.muted });
    const digits = env.hidden ? '?' : r.shown;
    // Ziffern rechtsbündig; bei langen Folgen (16 Bit) kleiner, nie unter 11 px
    const avail = cellW - 34;
    let size = 15;
    g.font = `700 ${size}px ${MONO_FONT}`;
    const wd = g.measureText(digits).width;
    if (wd > avail) size = Math.max(11, Math.floor((size * avail) / wd));
    mono(env, digits, cx + cellW - 8, mid + 3, { size, weight: sel ? 700 : 400, base: 'middle', align: 'right' });
    if (!env.hidden) label(env, r.count === 1 ? env.tx('1 Stelle', '1 digit') : env.tx(`${r.count} Stellen`, `${r.count} digits`), cx + cellW - 8, cy + 3, { size: 11, align: 'right', color: theme.muted });
    env.hits.push({ id: `base:${r.base}`, x: cx, y: cy, w: cellW, h: cellH });
  });
  return top;
}
