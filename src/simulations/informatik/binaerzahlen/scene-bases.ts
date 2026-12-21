/**
 * Ansicht „Stellenwertsysteme vergleichen“: dieselbe Zahl in den Basen 2 bis 16.
 *
 * Links (auf schmaler Bühne oben) die Liste aller Basen mit Ziffern und
 * Stellenzahl, rechts (unten) die Stellenwert-Tabelle der gewählten Basis.
 * Die Liste zeigt zwei Dinge sichtbar: Die Zahl bleibt gleich, nur die
 * Schreibweise ändert sich, und mehr Stellen heißen nicht „größere Zahl“.
 * Die Basis wählt man mit dem Regler (oder durch Antippen einer Zeile).
 */
import { roundRect, withAlpha } from '../../../sim-core';
import { bannerHeight, drawBanner, drawLines, isNarrow, label, mono, padOf, wrapLines, type Env } from './common';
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

function drawBreakdown(env: Env, s: BasesState, x: number, y: number, w: number, maxY: number): void {
  const { g, theme } = env;
  const table = placeTable(s.n, s.base);
  const per = columnsPerBlock(w);
  const cellW = Math.min(52, w / Math.min(per, table.length));
  label(env, env.tx(`Stellenwerte zur Basis ${s.base}`, `Place values in base ${s.base}`), x, y, { size: 14, weight: 600, color: theme.text });
  y += 22;
  for (let i = 0; i < table.length; i += per) {
    if (y + BLOCK_H > maxY + 4) break;
    const chunk = table.slice(i, i + per);
    chunk.forEach((t, k) => {
      const cx = x + k * cellW + cellW / 2;
      mono(env, power(s.base, t.power), cx, y, { size: 11, color: theme.muted, align: 'center' });
      mono(env, dn(t.placeValue, env.lang), cx, y + 15, { size: 12, color: theme.text, align: 'center' });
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
      mono(env, env.hidden ? '?' : dn(t.value, env.lang), cx, y + 58, { size: 12, color: theme.series[3]!, align: 'center' });
    });
    y += BLOCK_H;
  }
  // Summe der Produkte
  const parts = table.filter((t) => t.value > 0).map((t) => dn(t.value, env.lang));
  const sumText = env.hidden ? `? = ${dn(s.n, env.lang)}` : `${parts.length ? parts.join(' + ') : '0'} = ${dn(s.n, env.lang)}`;
  g.font = `600 14px ${theme.font}`;
  g.fillStyle = theme.series[0]!;
  const lines = wrapLines(g, sumText, w);
  if (y + lines.length * 19 <= maxY + 14) drawLines(g, lines, x, y, 19);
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

  // Zeilenhöhe der Liste
  const digitsInTable = placeTable(s.n, s.base).length;
  const blocksW = wide ? rightW : W - 2 * pad;
  const needBelow = wide ? 0 : blockCount(digitsInTable, columnsPerBlock(blocksW)) * BLOCK_H + 22 + 24 + trapH + 8;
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
    drawBreakdown(env, s, rightX, listTop - headH, rightW, maxY);
    if (trap) drawBanner(env, 'compare', trapText, rightX, H - pad - trapH + 8, rightW, 12);
  } else {
    drawBreakdown(env, s, pad, listBottom + 6, W - 2 * pad, H - pad - trapH);
    if (trap) drawBanner(env, 'compare', trapText, pad, H - pad - trapH + 8, W - 2 * pad, 12);
  }
}
