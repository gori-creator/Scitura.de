/**
 * Gemeinsames Bild für „Integrität“ und „Signatur“: links Alice, in der Mitte
 * der Weg (zwei Bahnen), rechts Bob, darunter Vergleich und Erklärung.
 * Beschriftungen stehen nie auf den Pfeilen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, banner, card, nameTag, paragraph, text, title, wrap, type Tone, type View } from './common';
import { drawTile, type ImageKey } from './tiles';

export interface Row {
  label: string;
  /** `null`: noch nicht berechnet (…). */
  value: string | null;
  mono?: boolean;
  /** Hervorheben, z. B. verändert. */
  changed?: boolean;
}

export interface Side {
  name: string;
  role: string;
  color: string;
  rows: Row[];
}

export interface Lane {
  label: string;
  value: string;
  /** Eigener, getrennter Weg (gestrichelt). */
  dashed?: boolean;
  /** Unterwegs verändert. */
  changed?: boolean;
  /** Schon unterwegs gewesen? */
  active: boolean;
}

export interface Scene {
  title: string;
  step: string;
  left: Side;
  right: Side;
  lanes: Lane[];
  /** Angreiferin oder Angreifer (Namensschild in der Mitte). */
  attacker?: string;
  compare: { text: string; tone: Tone | 'open' };
  message: { text: string; tone: Tone };
  tiles: [ImageKey, string][];
}

const rowLines = (v: View, row: Row, w: number): number => Math.min(2, wrap(v, row.value ?? '…', w, 13.5, 700, row.mono).length);
const sideHeight = (v: View, s: Side, w: number): number => 34 + s.rows.reduce((h, row) => h + 16 + 18 * rowLines(v, row, w - 28) + 4, 0);

function drawSide(v: View, r: Rect, s: Side): void {
  card(v, r, s.color);
  const tw = nameTag(v, r.x + 10, r.y + 8, s.name, s.color);
  text(v, s.role, r.x + 18 + tw, r.y + 23.5, { size: 12.5, color: v.th.muted });
  let y = r.y + 34;
  for (const row of s.rows) {
    text(v, row.label, r.x + 14, y + 12, { size: 12, color: v.th.muted });
    y += 16;
    const n = rowLines(v, row, r.w - 28);
    if (row.changed) {
      const g = v.g;
      g.save();
      roundRect(g, r.x + 9, y, r.w - 18, 18 * n + 1, 4);
      g.fillStyle = withAlpha(v.th.series[1]!, v.th.dark ? 0.3 : 0.16);
      g.fill();
      g.restore();
    }
    paragraph(v, row.value ?? '…', r.x + 14, y, r.w - 28, { size: 13.5, weight: 700, mono: row.mono, maxLines: n, color: row.value === null ? v.th.muted : v.th.text });
    y += 18 * n + 4;
  }
}

const laneColor = (v: View, l: Lane) => (!l.active ? withAlpha(v.th.text, 0.25) : l.changed ? v.th.series[1]! : v.th.text);

/** Vergleichsfeld und Erklärung unter dem Weg; gibt die Unterkante zurück. */
function bottom(v: View, x: number, y: number, w: number, s: Scene, hMax: number): number {
  const c = s.compare;
  const tone = c.tone === 'ok' ? v.th.series[2]! : c.tone === 'no' ? v.th.series[1]! : v.th.muted;
  const lines = wrap(v, c.text, w - 20, 13.5, 700).slice(0, 2);
  const h = lines.length * 18 + 14;
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 9);
  g.fillStyle = withAlpha(tone, c.tone === 'open' ? 0.06 : 0.16);
  g.fill();
  g.strokeStyle = c.tone === 'open' ? withAlpha(v.th.text, 0.2) : tone;
  g.lineWidth = c.tone === 'open' ? 1 : 2;
  g.stroke();
  g.restore();
  lines.forEach((ln, i) => text(v, ln, x + w / 2, y + 20 + i * 18, { size: 13.5, weight: 700, align: 'center', color: c.tone === 'open' ? v.th.muted : v.th.text }));
  y += h + 6;
  y += banner(v, x, y, w, s.message.text, s.message.tone, hMax) + 6;
  return y;
}

export function drawTransfer(v: View, r: Rect, s: Scene): void {
  const top = title(v, r, s.title, s.step);
  const x = 8;
  const w = r.w - 16;
  if (v.compact) {
    let y = top;
    const lh = sideHeight(v, s.left, w);
    drawSide(v, { x, y, w, h: lh }, s.left);
    y += lh + 4;
    if (s.attacker) {
      const tw = nameTag(v, x + 4, y, s.attacker, v.th.series[1]!);
      text(v, v.tr('onTheWay'), x + 12 + tw, y + 15.5, { size: 12, color: v.th.muted });
      y += 26;
    }
    const lw = w / s.lanes.length;
    const strip = 58;
    s.lanes.forEach((l, i) => {
      const lx = x + i * lw;
      arrow(v, lx + 14, y + 2, lx + 14, y + strip - 4, laneColor(v, l), { width: 3, dash: l.dashed || !l.active });
      const hh = paragraph(v, l.label, lx + 28, y + 2, lw - 32, { size: 12, color: v.th.muted, maxLines: 2 });
      paragraph(v, l.active ? l.value : '…', lx + 28, y + 2 + hh, lw - 32, { size: 13, weight: 700, mono: true, maxLines: 1, color: l.changed && l.active ? v.th.series[1]! : v.th.text });
    });
    y += strip + 2;
    const rh = sideHeight(v, s.right, w);
    drawSide(v, { x, y, w, h: rh }, s.right);
    y += rh + 6;
    y = bottom(v, x, y, w, s, 96);
    if (r.h - y > 76) {
      const th = Math.min(150, r.h - y - 4);
      const half = (w - 8) / 2;
      s.tiles.slice(0, 2).forEach(([key, cap], i) => drawTile(v, { x: x + i * (half + 8), y, w: half, h: th }, key, cap));
    }
    return;
  }
  const sw = Math.min(280, (w - 190) / 2);
  const h = Math.max(sideHeight(v, s.left, sw), sideHeight(v, s.right, sw), 62 + s.lanes.length * 68);
  drawSide(v, { x, y: top, w: sw, h }, s.left);
  drawSide(v, { x: x + w - sw, y: top, w: sw, h }, s.right);
  const mx = x + sw + 6;
  const mw = w - 2 * sw - 12;
  let y = top;
  if (s.attacker) {
    nameTag(v, mx + 6, y + 2, s.attacker, v.th.series[1]!);
    paragraph(v, v.tr('onTheWay'), mx + 6, y + 26, mw - 10, { size: 12, color: v.th.muted, maxLines: 2 });
  }
  const laneH = (h - 62) / s.lanes.length;
  s.lanes.forEach((l, i) => {
    const ly = top + 62 + i * laneH;
    const hh = paragraph(v, l.label, mx + 4, ly, mw - 8, { size: 12, color: v.th.muted, maxLines: 2 });
    const ay = ly + hh + 8;
    arrow(v, mx + 4, ay, mx + mw - 4, ay, laneColor(v, l), { width: 3, dash: l.dashed || !l.active });
    paragraph(v, l.active ? l.value : '…', mx + 4, ay + 8, mw - 8, { size: 13, weight: 700, mono: true, maxLines: 2, color: l.changed && l.active ? v.th.series[1]! : v.th.text });
  });
  y = top + h + 8;
  const tw = Math.min(220, w * 0.3);
  const room = r.h - y - 4;
  const bw = room > 80 ? w - tw - 12 : w;
  const end = bottom(v, x, y, bw, s, 90);
  if (room > 80) drawTile(v, { x: x + bw + 12, y, w: tw, h: room }, s.tiles[0]![0], s.tiles[0]![1]);
  if (r.h - end > 70 && s.tiles[1]) drawTile(v, { x, y: end, w: bw, h: r.h - end - 4 }, s.tiles[1][0], s.tiles[1][1]);
}
