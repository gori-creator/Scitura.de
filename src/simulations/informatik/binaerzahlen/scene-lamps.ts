/**
 * Ansicht „Bit-Lampen“: Lampen antippen schaltet, die Zahl wächst mit.
 *
 * Unter jeder Lampe steht ihr Stellenwert (128 … 1) und die Potenz (2⁷ … 2⁰).
 * Auf schmaler Bühne werden die Lampen in Vierer- bzw. Achterzeilen umbrochen,
 * damit jede Lampe eine Tippfläche von mindestens 44 Pixeln behält.
 */
import { drawBitLamps, formatBits, formatHex, withBase, type Txt } from '../../../sim-core/info';
import { bannerHeight, drawBanner, drawInfoItems, drawLines, isNarrow, maybeHidden, padOf, wrapLines, type Env } from './common';
import { drawSideTile, drawSplitTile, RATIO, sideWidth } from './tiles';
import { bitAt, placeValues, sumTerms, sup, type Width } from './model';

export interface LampsState {
  n: number;
  width: Width;
  /** Meldung zu Überlauf/Unterlauf der letzten Aktion (gilt nur für diese Zahl). */
  note: Txt | null;
  /** Rolle der Meldung: Fehler (Überlauf) oder Hinweis (Bit fällt heraus). */
  noteRole?: 'error' | 'compare';
}

/** Wie viele Lampen pro Zeile (4, 8 oder 16), damit jede Spalte mindestens `minCol` Pixel breit ist. */
export function lampColumns(width: number, usableW: number, minCol = 56): number {
  for (const cols of [16, 8, 4]) {
    if (cols <= width && width % cols === 0 && usableW / cols >= minCol) return cols;
  }
  return 4;
}

/** Höhe einer Lampenzeile samt Beschriftung für Lampenhöhe `h` (Pixel). */
export function lampPitch(h: number, powers: boolean): number {
  const r = h * 0.32;
  const labelY = h * 0.42 + r + Math.max(6, r * 0.45);
  return labelY + 15 + (powers ? 17 : 0) + 12;
}

export interface LampGrid {
  cols: number;
  rows: number;
  h: number;
  pitch: number;
}

/** Größte Lampenhöhe, bei der alle Zeilen in `availH` passen. */
export function lampGrid(width: number, usableW: number, availH: number, powers: boolean, maxH = 112): LampGrid {
  const cols = lampColumns(width, usableW);
  const rows = width / cols;
  let h = maxH;
  while (h > 52 && lampPitch(h, powers) * rows > availH) h -= 2;
  return { cols, rows, h, pitch: lampPitch(h, powers) };
}

export function drawLamps(env: Env, s: LampsState): void {
  const { g, W, H, theme } = env;
  const narrow = isNarrow(env);
  const pad = padOf(env);
  const usableW = W - 2 * pad;
  const { fmt } = env;
  // Rechnung unter den Lampen vorbereiten (Höhe vorab für die Platzaufteilung)
  const sum = sumTerms(s.n, s.width, env.lang);
  const sumText =
    s.n === 0
      ? env.tx('Keine Lampe leuchtet: Die Zahl ist 0.', 'No lamp is lit: the number is 0.')
      : `${sum.terms} = ${maybeHidden(env, sum.total)}`;
  g.font = `600 ${narrow ? 15 : 17}px ${theme.font}`;
  const sumLines = wrapLines(g, sumText, usableW);
  const lineH = narrow ? 20 : 23;
  const sumH = sumLines.length * lineH + 6;
  const capH = 22;
  const noteH = s.note ? bannerHeight(env, s.note[env.lang], usableW, narrow ? 13 : 14) + 8 : 0;
  const reserved = sumH + capH + noteH + 8;

  const powers = !narrow || s.width === 4;
  const infoH = narrow ? 78 : 58;
  const availH = Math.max(60, H - 2 * pad - infoH - 12 - reserved);
  const grid = lampGrid(s.width, usableW, availH, powers, narrow ? 112 : 150);
  // Überschüssiger Platz wird oben und unten verteilt, damit die Ansicht nicht oben klebt
  let y = pad + Math.max(0, availH - grid.rows * grid.pitch) * 0.45;
  const dec = withBase(fmt.num(s.n, 0), 10);
  const hex = withBase(formatHex(s.n, s.width / 4), 16);
  const bin = withBase(formatBits(s.n, s.width), 2);
  y += drawInfoItems(
    env,
    [
      { label: env.tx('Dezimal', 'Decimal'), value: maybeHidden(env, dec), series: 0 },
      { label: env.tx('Binär (Dual)', 'Binary'), value: bin, series: 3 },
      { label: env.tx('Hexadezimal', 'Hexadecimal'), value: maybeHidden(env, hex), series: 4 },
    ],
    pad,
    y,
    usableW,
  );
  y += 12;
  const labels = placeValues(s.width).map((v) => (v >= 1000 ? fmt.num(v, 0) : String(v)));
  const focusIndex = env.focusId?.startsWith('bit:') ? Number(env.focusId.slice(4)) : -1;
  const bits = placeValues(s.width).map((_, i) => bitAt(s.n, s.width, i));

  for (let row = 0; row < grid.rows; row++) {
    const from = row * grid.cols;
    const ry = y + row * grid.pitch;
    const rects = drawBitLamps(g, theme, {
      x: pad,
      y: ry,
      w: usableW,
      h: grid.h,
      bits: bits.slice(from, from + grid.cols),
      labels: labels.slice(from, from + grid.cols),
      focus: focusIndex >= from && focusIndex < from + grid.cols ? focusIndex - from : undefined,
    });
    // Potenz unter dem Stellenwert, Tippfläche für jede Lampe
    rects.forEach((r, i) => {
      const index = from + i;
      if (powers) {
        const ls = Math.max(11, Math.min(15, r.w * 0.3));
        const py = r.cy + r.r + Math.max(6, r.r * 0.45) + ls + 3;
        g.font = `${Math.max(11, ls - 1)}px ${theme.font}`;
        g.fillStyle = theme.muted;
        g.textAlign = 'center';
        g.textBaseline = 'top';
        g.fillText(`2${sup(s.width - 1 - index)}`, r.cx, py);
      }
      env.hits.push({ id: `bit:${index}`, x: r.x - 3, y: ry - 6, w: r.w + 6, h: grid.pitch - 4 });
    });
  }
  y += grid.rows * grid.pitch;

  // Richtung der Stellenwerte
  g.font = `500 ${narrow ? 12 : 13}px ${theme.font}`;
  g.fillStyle = theme.muted;
  g.textBaseline = 'top';
  if (narrow) {
    g.textAlign = 'center';
    g.fillText(env.tx('◄ links: größter Stellenwert (MSB)', '◄ left: largest place value (MSB)'), W / 2, y);
  } else {
    g.textAlign = 'left';
    g.fillText(env.tx('◄ höchstwertiges Bit (MSB): größter Stellenwert', '◄ most significant bit (MSB): largest place value'), pad, y);
    g.textAlign = 'right';
    g.fillText(env.tx('niedrigstwertiges Bit (LSB): Stellenwert 1 ►', 'least significant bit (LSB): place value 1 ►'), W - pad, y);
  }
  y += capH;

  // Rechnung
  g.font = `600 ${narrow ? 15 : 17}px ${theme.font}`;
  g.fillStyle = theme.series[0]!;
  const sumTop = y;
  const sumW = Math.max(...sumLines.map((l) => g.measureText(l).width));
  y = drawLines(g, sumLines, W / 2, y, lineH, 'center') + 6;

  if (s.note) drawBanner(env, s.noteRole ?? 'error', s.note[env.lang], pad, y + 2, usableW, narrow ? 13 : 14);

  // Fotokacheln nur in den freien Streifen unter der Rechnung
  const room = H - (y + noteH) - 6;
  if (s.width === 16) {
    // Speicherriegel links neben der Rechnung, Unterschrift rechts davon (darunter ist kein Platz)
    const side = (W - sumW) / 2 - pad - 12;
    const h = Math.min(48, H - sumTop - noteH - 6, side / RATIO.ram);
    if (h >= 30) drawSplitTile(env, 'ram', pad, W - pad, sumTop, h, side);
  } else if (!narrow) {
    const h = Math.min(80, room);
    if (h >= 50) {
      const top = H - h - Math.max(6, (room - h) / 2);
      drawSideTile(env, 'uhr', pad, top, h, 100);
      drawSideTile(env, 'schalter', W - pad - sideWidth(env, 'schalter', h, 100), top, h, 100);
    }
  }
}
