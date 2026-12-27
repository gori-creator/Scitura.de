/**
 * Ansicht „Skytale“: Stab mit schräg gewickeltem Band (vordere Zeilen sichtbar),
 * darunter dieselben Zeilen als Tabelle, dazu Klartext und abgewickeltes Band.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, cipherColor, grid, gridWidth, label, paragraph, plainColor, strip, stripLayout, text, type Tone, type View } from './common';
import type { Arrangement } from './model';
import { drawTile, type ImageKey } from './tiles';
import type { Direction, Walk } from './walk';

export type Look = 'holz' | 'messing' | 'stift';

export interface SkytaleState {
  dir: Direction;
  walk: Walk;
  a: Arrangement;
  /** Stabdicke des benutzten Stabs (beim Entschlüsseln Bobs Stab). */
  u: number;
  look: Look;
  /** Stab um so viele Zeilen gedreht. */
  rot: number;
  message: string;
  tone: Tone;
}

/** Zeilen (ab 1), die bei dieser Drehung vorne liegen, von oben nach unten. */
export function frontRows(u: number, rot: number): number[] {
  const out: number[] = [];
  for (let k = 0; k + 0.5 < u / 2; k++) out.push(((((k + rot) % u) + u) % u) + 1);
  return out;
}
export function backRows(u: number, rot: number): number[] {
  const front = new Set(frontRows(u, rot));
  return Array.from({ length: u }, (_, i) => i + 1).filter((r) => !front.has(r));
}

const LOOK_TILE: Record<Look, ImageKey> = { holz: 'lederband', messing: 'rohr', stift: 'stift' };

/** Der Stab mit dem Band. */
export function drawStick(v: View, r: Rect, s: Pick<SkytaleState, 'a' | 'walk' | 'u' | 'look' | 'rot'>): void {
  const g = v.g;
  const th = v.th;
  const { a, walk, u } = s;
  const rot = ((Math.round(s.rot) % u) + u) % u;
  const body: Rect = { x: r.x + 24, y: r.y + 2, w: r.w - 36, h: r.h - 4 };
  const thin = s.look === 'stift' ? 0.86 : 1;
  const R = (body.h / 2) * thin;
  const cy = body.y + body.h / 2;
  const base = s.look === 'holz' ? th.series[3]! : s.look === 'messing' ? th.series[2]! : th.series[4]!;

  // Stab: Zylinder mit hellem Streifen oben
  const shade = g.createLinearGradient(0, cy - R, 0, cy + R);
  shade.addColorStop(0, withAlpha(base, 0.45));
  shade.addColorStop(0.35, withAlpha(base, 0.2));
  shade.addColorStop(1, withAlpha(base, 0.6));
  g.save();
  g.fillStyle = th.bg;
  g.fillRect(body.x, cy - R, body.w, 2 * R);
  g.fillStyle = shade;
  g.fillRect(body.x, cy - R, body.w, 2 * R);
  g.strokeStyle = withAlpha(th.text, 0.55);
  g.lineWidth = 1.5;
  g.strokeRect(body.x, cy - R, body.w, 2 * R);
  g.beginPath();
  g.ellipse(body.x + body.w, cy, 9, R, 0, 0, Math.PI * 2);
  g.fillStyle = th.bg;
  g.fill();
  g.fillStyle = withAlpha(base, 0.55);
  g.fill();
  g.stroke();
  g.restore();

  // Band: schräge Streifen (Windungen)
  const cw = (body.w - 14) / (a.cols + 1);
  const bx = body.x + 7 + cw * 0.5;
  const edge = (j: number, theta: number): number => bx + (j + (theta + Math.PI / 2) / (2 * Math.PI) + rot / u - 0.5) * cw;
  const STEPS = 12;
  g.save();
  g.beginPath();
  g.rect(body.x + 1, cy - R, body.w - 2, 2 * R);
  g.clip();
  for (let j = -1; j < a.cols; j++) {
    g.beginPath();
    for (let k = 0; k <= STEPS; k++) {
      const t = -Math.PI / 2 + (Math.PI * k) / STEPS;
      const x = edge(j, t);
      const y = cy + R * Math.sin(t);
      if (k === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    for (let k = STEPS; k >= 0; k--) {
      const t = -Math.PI / 2 + (Math.PI * k) / STEPS;
      g.lineTo(edge(j + 1, t), cy + R * Math.sin(t));
    }
    g.closePath();
    g.fillStyle = th.bg;
    g.fill();
    g.fillStyle = withAlpha(th.series[3]!, (j + 2) % 2 === 0 ? 0.1 : 0.04);
    g.fill();
    g.strokeStyle = withAlpha(th.text, 0.45);
    g.lineWidth = 1;
    g.stroke();
  }
  g.restore();

  // Vordere Zeilen: Nummern links, Buchstaben auf dem Band
  const front = frontRows(u, rot);
  front.forEach((row, k) => {
    const theta = -Math.PI / 2 + ((k + 0.5) * 2 * Math.PI) / u;
    // Etwas nach innen, damit die Buchstaben am Rand nicht überstehen
    const y = cy + Math.max(0, R - 10) * Math.sin(theta);
    text(v, String(row), body.x - 7, y + 1, { size: 12, weight: 700, color: th.muted, align: 'right', base: 'middle' });
    const squash = Math.max(0.8, Math.cos(theta));
    a.cells.forEach((c, i) => {
      if (c.row !== row - 1) return;
      const x = bx + (c.col + (c.row + 0.5) / u) * cw;
      const now = walk.current?.i === i;
      const ch = walk.grid[i] ?? '';
      const half = Math.min(cw * 0.48, 13);
      g.save();
      g.translate(x, y);
      g.scale(1, squash);
      if (now) {
        roundRect(g, -half, -11, 2 * half, 22, 4);
        g.fillStyle = withAlpha(cipherColor(v), th.dark ? 0.55 : 0.4);
        g.fill();
        g.strokeStyle = cipherColor(v);
        g.lineWidth = 2;
        g.stroke();
      }
      if (ch) text(v, ch, 0, 1, { size: Math.max(12, Math.min(21, cw * 0.95)), weight: 700, mono: true, align: 'center', base: 'middle' });
      else {
        g.fillStyle = withAlpha(th.text, 0.35);
        g.beginPath();
        g.arc(0, 0, 1.6, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    });
  });
}

export function drawSkytale(v: View, r: Rect, s: SkytaleState): void {
  const pad = 8;
  const x = r.x + pad;
  const full = r.w - 2 * pad;
  let y = r.y + pad;
  y += banner(v, x, y, full, s.message, s.tone, v.compact ? 56 : 40) + 8;
  const side = v.compact ? 0 : 200;
  const left = v.compact ? full : full - side - 14;

  // Stab
  y += label(v, x, y, v.tr(s.dir === 'ver' ? 'kStick' : 'kBobStick', { u: s.u }));
  const stickH = v.compact ? 122 : 144;
  drawStick(v, { x, y, w: left, h: stickH }, s);
  v.hit('turn', { x, y, w: left, h: stickH }, v.tr('aTurn'));
  y += stickH + 4;
  const back = backRows(s.u, s.rot);
  const front = frontRows(s.u, s.rot);
  const caption = v.tr('kRows', { n: front.length, m: Math.max(1, back.length), a: front.join(', '), b: back.join(', ') || '–' });
  y += paragraph(v, caption, x, y, left, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 6;

  // Tabelle
  y += label(v, x, y, v.tr('kTable'));
  const inName = v.tr(s.dir === 'ver' ? 'plain' : 'band');
  const outName = v.tr(s.dir === 'ver' ? 'band' : 'plain');
  const inChars = s.dir === 'ver' ? s.walk.plain : s.walk.cipher;
  const outChars = s.dir === 'ver' ? s.walk.cipher : s.walk.plain;
  const inAt = s.walk.phase === 1 ? s.walk.pos - 1 : null;
  const outAt = s.walk.phase === 2 ? s.walk.pos - s.walk.n - 1 : null;
  const inColor = s.dir === 'ver' ? plainColor(v) : cipherColor(v);
  const outColor = s.dir === 'ver' ? cipherColor(v) : plainColor(v);
  const strips = (sx: number, sy: number, sw: number): number => {
    let yy = sy;
    yy += label(v, sx, yy, inName, inColor);
    yy += strip(v, sx, yy, sw, inChars, { color: inColor, at: inAt }) + 6;
    yy += label(v, sx, yy, outName, outColor);
    yy += strip(v, sx, yy, sw, outChars, { color: outColor, at: outAt }) + 6;
    return yy - sy;
  };
  const rows = Array.from({ length: s.u }, (_, i) => String(i + 1));
  const bottom = r.y + r.h - pad;
  const stripsH = 2 * (24 + stripLayout(v.compact ? full : side, s.walk.n).rows * 26);
  const room = v.compact ? bottom - y - stripsH - 8 : bottom - y;
  const opts = { rowLabels: rows, maxH: Math.max(s.u * 17, room), maxCell: 36, maxCh: 34 };
  const tableW = gridWidth(s.a, left, opts);
  const h = grid(v, x, y, left, s.a, s.walk, opts);
  if (!v.compact && left - tableW >= 150) {
    const w = left - tableW - 16;
    drawTile(v, { x: x + tableW + 16, y, w, h: Math.min(170, bottom - y) }, s.dir === 'ver' ? 'riemen' : LOOK_TILE[s.look]);
  }
  y += h + 10;

  if (v.compact) {
    y += strips(x, y, full);
    if (bottom - y >= 80) drawTile(v, { x, y, w: full, h: Math.min(150, bottom - y) }, LOOK_TILE[s.look]);
  } else {
    if (bottom - y >= 90 && left - tableW < 150) drawTile(v, { x, y, w: left, h: Math.min(130, bottom - y) }, 'riemen');
    const sx = x + left + 14;
    const top = r.y + pad + 48;
    const used = strips(sx, top, side);
    drawTile(v, { x: sx, y: top + used + 4, w: side, h: Math.min(170, bottom - top - used - 4) }, LOOK_TILE[s.look], v.tr(`cap_${s.look}`));
  }
}
