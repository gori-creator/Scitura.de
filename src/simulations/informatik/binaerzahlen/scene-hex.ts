/**
 * Ansicht „Hexadezimal“: je vier Bits (eine Vierergruppe, ein Nibble) ergeben
 * genau eine Hex-Ziffer.
 *
 * Bits antippen schaltet sie, die Hex-Ziffer antippen zählt die Gruppe um eins
 * weiter. Darunter steht die Merktabelle 0 … F, in der die gerade benutzten
 * Ziffern markiert sind. Auf breiter Bühne zeigt ein kleines Code-Feld dieselbe
 * Zahl als `0b…`, `0x…` und Dezimalzahl (nur hier dürfen die Präfixe stehen).
 */
import { roundRect, withAlpha } from '../../../sim-core';
import { drawCodePanel, formatBits, formatHex, withBase } from '../../../sim-core/info';
import { bannerHeight, drawArrow, drawBanner, drawBitCell, drawInfoItems, drawPanel, isNarrow, label, maybeHidden, mono, padOf, type Env } from './common';
import { drawSideTile, drawStackTile, sideWidth } from './tiles';
import { codeSnippet, hexDigitNote, hexTable, nibbleInfos, type NibbleInfo, type Width } from './model';

export interface HexState {
  n: number;
  width: Width;
}

/** Zeilenlayout (jede Vierergruppe eine Zeile) statt Karten? */
export function useRows(env: Env, groups: number): boolean {
  return isNarrow(env) || groups > 2;
}

function focusOf(env: Env): { kind: 'bit' | 'nib' | null; index: number } {
  const id = env.focusId;
  if (!id) return { kind: null, index: -1 };
  if (id.startsWith('bit:')) return { kind: 'bit', index: Number(id.slice(4)) };
  if (id.startsWith('nib:')) return { kind: 'nib', index: Number(id.slice(4)) };
  return { kind: null, index: -1 };
}

/** Hex-Kasten: Ziffer groß, antippbar. */
function drawHexBox(env: Env, x: number, y: number, w: number, h: number, nib: NibbleInfo, focus: boolean): void {
  const g = env.g;
  const c = env.theme.series[4]!;
  g.save();
  g.fillStyle = withAlpha(c, env.theme.dark ? 0.28 : 0.14);
  roundRect(g, x, y, w, h, 10);
  g.fill();
  g.strokeStyle = c;
  g.lineWidth = 3;
  g.stroke();
  if (focus) {
    g.strokeStyle = env.theme.series[0]!;
    g.lineWidth = 2;
    g.setLineDash([4, 3]);
    roundRect(g, x - 3, y - 3, w + 6, h + 6, 12);
    g.stroke();
    g.setLineDash([]);
  }
  g.restore();
  mono(env, maybeHidden(env, nib.hex), x + w / 2, y + h / 2 + 1, { size: Math.min(34, h * 0.62), weight: 700, color: env.theme.text, align: 'center', base: 'middle' });
}

/** Summentext einer Vierergruppe („8 + 2 + 1 = 11“). */
function sumText(env: Env, nib: NibbleInfo): string {
  // Ein einzelner Summand ist schon der Wert: „= 2“ statt „= 2 = 2“
  if (nib.terms.length <= 1) return maybeHidden(env, String(nib.value));
  return `${nib.terms.join(' + ')} = ${maybeHidden(env, String(nib.value))}`;
}

export function drawHex(env: Env, s: HexState): void {
  const { g, W, H, theme } = env;
  const narrow = isNarrow(env);
  const pad = padOf(env);
  const usableW = W - 2 * pad;
  const infos = nibbleInfos(s.n, s.width);
  const focus = focusOf(env);
  let y = pad;

  y +=
    drawInfoItems(
      env,
      [
        { label: env.tx('Dezimal', 'Decimal'), value: maybeHidden(env, withBase(env.fmt.num(s.n, 0), 10)), series: 0 },
        { label: narrow ? env.tx('Binär', 'Binary') : env.tx('Binär (Vierergruppen)', 'Binary (groups of four)'), value: withBase(formatBits(s.n, s.width), 2), series: 3 },
        { label: env.tx('Hexadezimal', 'Hexadecimal'), value: maybeHidden(env, withBase(formatHex(s.n, s.width / 4), 16)), series: 4 },
      ],
      pad,
      y,
      usableW,
    ) + 12;

  // Platz unten: Merktabelle, Hinweis, Code
  const tableRows = narrow ? 2 : 1;
  const cellH = narrow ? 36 : 54;
  const hasLetter = infos.some((i) => i.value >= 10);
  const bannerText = env.tx(
    'A bis F sind Ziffern mit den Werten 10 bis 15, keine Buchstaben im Sinne von Text. „A“ bedeutet hier zehn.',
    'A to F are digits with the values 10 to 15, not letters in the sense of text. “A” means ten here.',
  );
  const bannerH = bannerHeight(env, bannerText, usableW, narrow ? 12 : 13);

  const rows = useRows(env, infos.length);
  const cafe = s.width === 16 && s.n === 0xcafe;
  if (rows) {
    // Bei vier Gruppen etwas kleiner, damit die Merktabelle ganz auf die Bühne passt
    const cell = narrow || infos.length > 3 ? 44 : 50;
    const labelW = narrow ? 0 : 68;
    const gap = 6;
    const rowH = cell + 20;
    const cellsW = 4 * cell + 3 * gap;
    infos.forEach((nib, k) => {
      const ry = y + k * (rowH + 4);
      const cx0 = pad + labelW;
      if (!narrow) label(env, env.tx(`Gruppe ${k + 1}`, `Group ${k + 1}`), pad, ry + cell / 2 - 8, { size: 13 });
      nib.bits.forEach((bit, i) => {
        const x = cx0 + i * (cell + gap);
        const index = k * 4 + i;
        drawBitCell(env, x, ry, cell, bit, { focus: focus.kind === 'bit' && focus.index === index });
        env.hits.push({ id: `bit:${index}`, x: x - 2, y: ry - 2, w: cell + gap + 2, h: rowH });
        mono(env, String(8 / 2 ** i), x + cell / 2, ry + cell + 4, { size: 12, color: theme.muted, align: 'center' });
      });
      const afterCells = cx0 + cellsW + 10;
      const boxW = narrow ? 52 : 60;
      const boxX = narrow ? W - pad - boxW : afterCells + (narrow ? 0 : 230);
      const text = narrow ? `= ${maybeHidden(env, String(nib.value))}` : `= ${sumText(env, nib)}`;
      mono(env, text, afterCells, ry + cell / 2 - 8, { size: narrow ? 13 : 16, color: theme.text });
      drawArrow(env, boxX - (narrow ? 20 : 30), ry + cell / 2, boxX - 6, ry + cell / 2, theme.series[4]!, 3);
      drawHexBox(env, boxX, ry, boxW, cell, nib, focus.kind === 'nib' && focus.index === k);
      env.hits.push({ id: `nib:${k}`, x: boxX - 2, y: ry - 2, w: boxW + 4, h: cell + 4 });
    });
    // Breite Bühne: rechts neben den Gruppenzeilen ist Platz für ein Foto
    const rowsRight = pad + labelW + cellsW + 10 + 230 + 60;
    const colW = W - pad - rowsRight - 14;
    if (!narrow && colW >= 80) {
      const key = cafe ? 'tasse' : 'farben';
      const tw = Math.min(cafe ? 90 : 112, colW);
      const th = cafe ? tw : tw * 0.75;
      drawStackTile(env, key, rowsRight + 14 + colW / 2, y + Math.max(0, (infos.length * (rowH + 4) - th - 36) / 2), tw, colW);
    }
    y += infos.length * (rowH + 4) + 6;
  } else {
    // Karten nebeneinander
    const gap = 16;
    const cardW = Math.min(260, (usableW - gap * (infos.length - 1)) / infos.length);
    const total = infos.length * cardW + (infos.length - 1) * gap;
    const x0 = pad + (usableW - total) / 2;
    const cell = Math.min(56, (cardW - 24) / 4 - 6);
    const cardH = 22 + cell + 20 + 26 + 28 + 56 + 30;
    infos.forEach((nib, k) => {
      const x = x0 + k * (cardW + gap);
      drawPanel(env, x, y, cardW, cardH);
      label(env, env.tx(`Vierergruppe ${k + 1}`, `Group of four ${k + 1}`), x + cardW / 2, y + 8, { size: 13, align: 'center' });
      const cellsW = 4 * cell + 3 * 6;
      const cx0 = x + (cardW - cellsW) / 2;
      nib.bits.forEach((bit, i) => {
        const cx = cx0 + i * (cell + 6);
        const index = k * 4 + i;
        drawBitCell(env, cx, y + 30, cell, bit, { focus: focus.kind === 'bit' && focus.index === index });
        env.hits.push({ id: `bit:${index}`, x: cx - 3, y: y + 27, w: cell + 6, h: cell + 24 });
        mono(env, String(8 / 2 ** i), cx + cell / 2, y + 30 + cell + 4, { size: 12, color: theme.muted, align: 'center' });
      });
      const sy = y + 30 + cell + 24;
      mono(env, `= ${sumText(env, nib)}`, x + cardW / 2, sy, { size: 15, align: 'center' });
      drawArrow(env, x + cardW / 2, sy + 24, x + cardW / 2, sy + 44, theme.series[4]!, 3);
      const boxW = 64;
      const boxH = 52;
      const bx = x + (cardW - boxW) / 2;
      const by = sy + 48;
      drawHexBox(env, bx, by, boxW, boxH, nib, focus.kind === 'nib' && focus.index === k);
      env.hits.push({ id: `nib:${k}`, x: bx - 2, y: by - 2, w: boxW + 4, h: boxH + 4 });
      if (nib.value >= 10 && !env.hidden) {
        label(env, hexDigitNote(nib.hex, env.lang), x + cardW / 2, by + boxH + 6, { size: 12, color: theme.series[3]!, align: 'center' });
      }
    });
    y += cardH + 10;
  }

  // Merktabelle 0 … F
  const table = hexTable();
  // Aufgabenmodus: keine Markierung, kein Hinweisband, kein Programmtext (sonst steht die Lösung im Bild)
  const used = new Set(env.hidden ? [] : infos.map((i) => i.value));
  const cols = narrow ? 8 : 16;
  const tw = usableW / cols;
  label(env, env.tx('Merktabelle: Hex-Ziffer, vier Bits, Wert', 'Lookup table: hex digit, four bits, value'), pad, y, { size: 12 });
  const ty = y + 18;
  table.forEach((t, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = pad + col * tw;
    const cy = ty + row * (cellH + 4);
    const isUsed = used.has(t.value);
    g.save();
    g.fillStyle = isUsed ? withAlpha(theme.series[0]!, theme.dark ? 0.3 : 0.15) : withAlpha(theme.text, theme.dark ? 0.05 : 0.03);
    roundRect(g, x + 1, cy, tw - 2, cellH, 6);
    g.fill();
    g.strokeStyle = isUsed ? theme.series[0]! : withAlpha(theme.text, 0.2);
    g.lineWidth = isUsed ? 2.5 : 1;
    g.stroke();
    g.restore();
    mono(env, t.hex, x + tw / 2, cy + 3, { size: 15, weight: 700, align: 'center', color: isUsed ? theme.series[0]! : theme.text });
    mono(env, t.bits, x + tw / 2, cy + 3 + 18, { size: 11, align: 'center', color: theme.muted });
    if (!narrow) mono(env, String(t.value), x + tw / 2, cy + 3 + 32, { size: 11, align: 'center', color: theme.muted });
  });
  y = ty + tableRows * (cellH + 4) + 4;

  // Hinweis und Code, soweit Platz ist
  const left = H - y - pad;
  let extra = 0;
  if (hasLetter && !env.hidden && left >= bannerH + 4) {
    drawBanner(env, 'compare', bannerText, pad, y, usableW, narrow ? 12 : 13);
    extra = bannerH + 8;
  }
  if (!narrow && !env.hidden && left - extra >= 96) {
    const lines = codeSnippet(s.n, s.width, env.lang);
    drawCodePanel(g, theme, { x: pad, y: y + extra, w: usableW, h: Math.min(104, left - extra), lines, active: 0, title: env.tx('Im Programm (Python-nahe Schreibweise)', 'In a program (Python-like notation)'), size: 14, numbers: false });
    extra += Math.min(104, left - extra) + 6;
  }

  // Fotokachel unter Merktabelle und Hinweis, nur wenn dort noch Platz ist
  const key = cafe && narrow ? 'tasse' : !rows && !narrow ? 'farben' : null;
  const h = Math.min(key === 'tasse' ? 60 : 80, H - (y + extra) - 4);
  if (key && h >= 36) drawSideTile(env, key, (W - sideWidth(env, key, h, 180)) / 2, y + extra, h, 180);
}

/** Kurztext für Bildschirmleser zu einer Vierergruppe. */
export function nibbleSentence(nib: NibbleInfo, lang: 'de' | 'en'): string {
  const terms = nib.terms.length ? nib.terms.join(' + ') : '0';
  return lang === 'de'
    ? `Vierergruppe ${nib.index + 1}: ${nib.bitString} = ${terms} = ${nib.value}, Hex-Ziffer ${nib.hex}.`
    : `Group of four ${nib.index + 1}: ${nib.bitString} = ${terms} = ${nib.value}, hex digit ${nib.hex}.`;
}
