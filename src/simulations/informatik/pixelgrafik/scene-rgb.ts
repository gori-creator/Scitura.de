/**
 * Ansicht „RGB-Farben“: drei Lichtkreise mischen sich additiv (Licht wird
 * addiert, wie bei drei Scheinwerfern im dunklen Raum). Rechts die
 * gemischte Farbe mit Hexadezimalcode, die drei Kanäle dezimal, binär und
 * hexadezimal, Schnellwahl der Grundfarben und ein vergrößertes
 * Bildschirmpixel aus drei Leuchtstreifen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { paragraph, text, type View } from './common';
import { channelForms, colorCount, nearestColor, quantizeRGB, toHex, type RGB } from './model';
import { cssColor, inkOn } from './scene-grid';
import { drawTile } from './tiles';

export interface RgbState {
  /** Werte der Regler. */
  color: RGB;
  /** Bit je Kanal (1, 2, 4 oder 8). */
  bitsPerChannel: number;
}

/** Schnellwahl (Hexcode ohne #). */
export const QUICK = ['000000', 'FFFFFF', 'FF0000', '00FF00', '0000FF', 'FFFF00', '00FFFF', 'FF00FF', 'FF8000', '808080'] as const;

const DARK = { r: 12, g: 12, b: 16 };

/** Mittelpunkt, Farbe, Kanal und Wert eines Lichtkreises. */
type Light = [number, number, RGB, string, number];

/** Drei Lichtkreise auf dunklem Grund, gemischt mit „lighter“ (Addition). */
function drawLights(v: View, r: Rect, c: RGB): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = cssColor(DARK);
  g.fill();
  g.clip();
  const rad = Math.min(r.w, r.h) * 0.27;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2 + rad * 0.05;
  const pts: [Light, Light, Light] = [
    [cx - rad * 0.58, cy - rad * 0.34, { r: c.r, g: 0, b: 0 }, 'R', c.r],
    [cx + rad * 0.58, cy - rad * 0.34, { r: 0, g: c.g, b: 0 }, 'G', c.g],
    [cx, cy + rad * 0.62, { r: 0, g: 0, b: c.b }, 'B', c.b],
  ];
  g.globalCompositeOperation = 'lighter';
  for (const [x, y, col] of pts) {
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fillStyle = cssColor(col);
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  // Umrisse, damit auch ausgeschaltete Kanäle sichtbar bleiben
  g.lineWidth = 1.5;
  g.setLineDash([4, 4]);
  g.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  for (const [x, y] of pts) {
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.stroke();
  }
  g.setLineDash([]);
  g.restore();
  // Werte außen an den Kreisen
  const lab = (s: string, x: number, y: number, align: CanvasTextAlign) => text(v, s, x, y, { size: 13, weight: 700, align, base: 'middle', color: 'rgba(255,255,255,0.92)', mono: true });
  lab(`R ${c.r}`, pts[0][0] - rad * 0.68 - 4, pts[0][1] - rad * 0.88, 'right');
  lab(`G ${c.g}`, pts[1][0] + rad * 0.68 + 4, pts[1][1] - rad * 0.88, 'left');
  // unter dem Kreis; ohne Platz im unteren Teil des Kreises, nie auf dem Umriss
  const below = pts[2][1] + rad + 13;
  lab(`B ${c.b}`, pts[2][0], below <= r.y + r.h - 9 ? below : pts[2][1] + rad - 15, 'center');
}

/** Vergrößertes Bildschirmpixel: drei Leuchtstreifen und die gemischte Farbe. */
function drawScreenPixel(v: View, r: Rect, c: RGB): void {
  const g = v.g;
  const s = Math.min(r.h - 22, (r.w - 30) / 2);
  const x = r.x;
  const y = r.y + 20;
  text(v, v.tr('pixelZoom'), r.x, r.y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  g.save();
  g.fillStyle = cssColor(DARK);
  g.fillRect(x, y, s, s);
  const sw = s / 3;
  const cols: RGB[] = [
    { r: c.r, g: 0, b: 0 },
    { r: 0, g: c.g, b: 0 },
    { r: 0, g: 0, b: c.b },
  ];
  cols.forEach((col, i) => {
    g.fillStyle = cssColor(col);
    g.fillRect(x + i * sw + sw * 0.12, y + s * 0.06, sw * 0.76, s * 0.88);
  });
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.lineWidth = 1;
  g.strokeRect(x, y, s, s);
  text(v, '→', x + s + 15, y + s / 2, { size: 16, align: 'center', base: 'middle', color: v.th.muted });
  g.fillStyle = cssColor(c);
  g.fillRect(x + s + 30, y, s, s);
  g.strokeRect(x + s + 30, y, s, s);
  g.restore();
}

function drawChannels(v: View, r: Rect, c: RGB): number {
  const rows: [string, number, RGB][] = [
    [v.tr('chR'), c.r, { r: 255, g: 0, b: 0 }],
    [v.tr('chG'), c.g, { r: 0, g: 200, b: 0 }],
    [v.tr('chB'), c.b, { r: 0, g: 90, b: 255 }],
  ];
  const rowH = 34;
  const colDec = r.x + 82;
  const colBin = colDec + (v.compact ? 34 : 46);
  const colHex = r.x + r.w - 6;
  text(v, v.tr('colDec'), colDec, r.y + 12, { size: 11.5, color: v.th.muted, align: 'right' });
  text(v, v.tr('colBin'), colBin, r.y + 12, { size: 11.5, color: v.th.muted });
  text(v, v.tr('colHex'), colHex, r.y + 12, { size: 11.5, color: v.th.muted, align: 'right' });
  rows.forEach(([name, val, col], i) => {
    const y = r.y + 20 + i * rowH;
    const f = channelForms(val);
    const g = v.g;
    // Balken als Anteil von 255
    g.save();
    roundRect(g, r.x, y + 4, r.w, rowH - 8, 6);
    g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
    g.fill();
    roundRect(g, r.x, y + 4, Math.max(4, (r.w * val) / 255), rowH - 8, 6);
    g.fillStyle = withAlpha(cssColor(col), v.th.dark ? 0.32 : 0.2);
    g.fill();
    g.restore();
    text(v, name, r.x + 8, y + rowH / 2, { size: 13, weight: 700, base: 'middle' });
    text(v, String(f.dec), colDec, y + rowH / 2, { size: 13.5, mono: true, base: 'middle', align: 'right', weight: 700 });
    text(v, f.bin, colBin, y + rowH / 2, { size: 13, mono: true, base: 'middle' });
    text(v, f.hex, colHex, y + rowH / 2, { size: 13.5, mono: true, base: 'middle', align: 'right', weight: 700 });
  });
  return 20 + rows.length * rowH;
}

function drawQuick(v: View, r: Rect, current: string): number {
  const perRow = v.compact ? 5 : QUICK.length;
  const gap = 6;
  const bw = (r.w - gap * (perRow - 1)) / perRow;
  const bh = 44;
  QUICK.forEach((hx, i) => {
    const cx = i % perRow;
    const cy = Math.floor(i / perRow);
    const rr: Rect = { x: r.x + cx * (bw + gap), y: r.y + cy * (bh + gap), w: bw, h: bh };
    const col = { r: parseInt(hx.slice(0, 2), 16), g: parseInt(hx.slice(2, 4), 16), b: parseInt(hx.slice(4, 6), 16) };
    const g = v.g;
    g.save();
    roundRect(g, rr.x, rr.y, rr.w, rr.h, 8);
    g.fillStyle = cssColor(col);
    g.fill();
    const sel = current === `#${hx}`;
    g.strokeStyle = sel ? v.th.series[0]! : withAlpha(v.th.text, 0.3);
    g.lineWidth = sel ? 3 : 1;
    g.stroke();
    g.restore();
    const n = nearestColor(col);
    v.hit(`qc${hx}`, rr, `${v.lang === 'de' ? n.de : n.en} #${hx}`);
  });
  const rowsN = Math.ceil(QUICK.length / perRow);
  return rowsN * bh + (rowsN - 1) * gap;
}

export function drawRgb(v: View, r: Rect, s: RgbState): void {
  const pad = 14;
  const stored = quantizeRGB(s.color, s.bitsPerChannel);
  const hex = toHex(stored);
  const near = nearestColor(stored);
  // Genau getroffene Grundfarben ohne „etwa“
  const nearName = v.lang === 'de' ? near.de : near.en;
  const nearText = toHex(near.c) === hex ? nearName : v.tr('nearest', { n: nearName });
  const depth = 3 * s.bitsPerChannel;
  const wide = !v.compact;
  const sum = v.tr('rgbDepth', { b: s.bitsPerChannel, d: depth, n: v.fmt.num(colorCount(depth), 0) });

  if (wide) {
    const lw = Math.round(r.w * 0.44);
    const lightH = Math.round((r.h - 2 * pad) * 0.66);
    drawLights(v, { x: r.x + pad, y: r.y + pad, w: lw - pad, h: lightH }, stored);
    drawScreenPixel(v, { x: r.x + pad, y: r.y + pad + lightH + 10, w: lw - pad, h: Math.min(110, r.y + r.h - pad - (r.y + pad + lightH + 10)) }, stored);
    const px = r.x + lw + 14;
    const pw = r.x + r.w - pad - px;
    let y = r.y + pad;
    // Farbfeld mit Hexcode
    const sw: Rect = { x: px, y, w: Math.min(170, pw * 0.42), h: 84 };
    const g = v.g;
    g.save();
    roundRect(g, sw.x, sw.y, sw.w, sw.h, 10);
    g.fillStyle = cssColor(stored);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.35);
    g.lineWidth = 1;
    g.stroke();
    g.restore();
    text(v, hex, sw.x + sw.w / 2, sw.y + sw.h / 2, { size: 18, weight: 700, mono: true, align: 'center', base: 'middle', color: inkOn(stored) });
    const tx = sw.x + sw.w + 14;
    const tw = px + pw - tx;
    text(v, nearText, tx, y + 18, { size: 14.5, weight: 700 });
    paragraph(v, sum, tx, y + 26, tw, { size: 12.5, color: v.th.muted, maxLines: 3 });
    y += sw.h + 12;
    y += drawChannels(v, { x: px, y, w: pw, h: 0 }, stored) + 6;
    if (s.bitsPerChannel < 8 && (stored.r !== s.color.r || stored.g !== s.color.g || stored.b !== s.color.b)) {
      paragraph(v, v.tr('rgbRounded', { r: s.color.r, g: s.color.g, b: s.color.b, b2: s.bitsPerChannel }), px, y, pw, { size: 12, color: v.th.muted, maxLines: 2 });
      y += 34;
    }
    text(v, v.tr('quickTitle'), px, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
    y += 18;
    y += drawQuick(v, { x: px, y, w: pw, h: 0 }, hex) + 12;
    const room = r.y + r.h - pad - y;
    if (room >= 110) {
      const tw2 = (pw - 12) / 2;
      const th = Math.min(room, 140);
      drawTile(v, { x: px, y, w: tw2, h: th }, 'licht', v.tr('tileLicht'));
      drawTile(v, { x: px + tw2 + 12, y, w: tw2, h: th }, 'tusche', v.tr('tileTusche'));
    }
    return;
  }

  // schmal: untereinander
  let y = r.y + pad;
  const w = r.w - 2 * pad;
  // Rest der Ansicht braucht etwa 390; die Lichtkreise nehmen, was bleibt
  const lightH = Math.max(150, Math.min(230, r.h - 390));
  drawLights(v, { x: r.x + pad, y, w, h: lightH }, stored);
  y += lightH + 12;
  const g = v.g;
  const sw: Rect = { x: r.x + pad, y, w: 128, h: 64 };
  g.save();
  roundRect(g, sw.x, sw.y, sw.w, sw.h, 10);
  g.fillStyle = cssColor(stored);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.stroke();
  g.restore();
  text(v, hex, sw.x + sw.w / 2, sw.y + sw.h / 2, { size: 16, weight: 700, mono: true, align: 'center', base: 'middle', color: inkOn(stored) });
  const tx = sw.x + sw.w + 12;
  text(v, nearText, tx, y + 16, { size: 13.5, weight: 700 });
  paragraph(v, sum, tx, y + 22, r.x + r.w - pad - tx, { size: 12, color: v.th.muted, maxLines: 3 });
  y += sw.h + 12;
  y += drawChannels(v, { x: r.x + pad, y, w, h: 0 }, stored) + 8;
  text(v, v.tr('quickTitle'), r.x + pad, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  y += 18;
  y += drawQuick(v, { x: r.x + pad, y, w, h: 0 }, hex) + 12;
  if (r.y + r.h - pad - y >= 100) drawScreenPixel(v, { x: r.x + pad, y, w, h: 100 }, stored);
}
