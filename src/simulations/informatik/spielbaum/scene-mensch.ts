/** Ansicht „Mensch oder Maschine“: Zahl der Stellungen, große Spiele, Turing-Test. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { badColor, banner, bannerHeight, card, chip, mainColor, okColor, paragraph, text, titleRow, type Message, type Tv, type View } from './common';
import { tttCensus } from './model';
import { drawTile, type ImageKey } from './tiles';

export type Topic = 'zahlen' | 'gross' | 'turing';
export const TOPICS: readonly Topic[] = ['zahlen', 'gross', 'turing'];
export interface MenschState {
  topic: Topic;
  /** Stellungen je Sekunde (Annahme). */
  speed: number;
  hidden: boolean;
}
/**
 * Spiele zum Vergleich. `positions`: Größenordnung der Zahl der Stellungen als
 * Zehnerpotenz. Vier in einer Reihe (7 × 6): 4,5 · 10¹² (gezählt); Dame (8 × 8):
 * 5 · 10²⁰ (gelöst 2007); Schach: Schätzungen um 10⁴⁴ (nicht gezählt).
 */
export const GAMES: readonly { key: 'ttt' | 'vier' | 'dame' | 'schach'; factor: number; power: number; image: ImageKey }[] = [
  { key: 'ttt', factor: 5.478, power: 3, image: 'xobrett' },
  { key: 'vier', factor: 4.5, power: 12, image: 'scheiben' },
  { key: 'dame', factor: 5, power: 20, image: 'spielsteine' },
  { key: 'schach', factor: 1, power: 44, image: 'schachbrett' },
];
const SUPER = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const superscript = (n: number): string => [...String(n)].map((d) => SUPER[Number(d)] ?? d).join('');
/** Dauer in Worten; sehr große Werte als Zehnerpotenz Jahre. */
export function duration(v: Tv, seconds: number): string {
  if (seconds < 1) return v.tr('timeInstant');
  if (seconds < 120) return v.tr('timeSec', { n: v.fmt.num(Math.round(seconds)) });
  if (seconds < 7200) return v.tr('timeMin', { n: v.fmt.num(Math.round(seconds / 60)) });
  if (seconds < 172800) return v.tr('timeHour', { n: v.fmt.num(Math.round(seconds / 3600)) });
  const years = seconds / (365 * 86400);
  if (years < 1) return v.tr('timeDay', { n: v.fmt.num(Math.round(seconds / 86400)) });
  if (years < 100000) return v.tr('timeYear', { n: v.fmt.num(Math.round(years)) });
  return v.tr('timePower', { p: superscript(Math.floor(Math.log10(years))) });
}
export const gameSeconds = (i: number, speed: number): number => (GAMES[i]!.factor * 10 ** GAMES[i]!.power) / speed;

export function menschMessage(v: Tv, s: MenschState): Message {
  // Beim Turing-Test ist nichts verdeckt
  if (s.hidden && s.topic !== 'turing') return { text: v.tr('guess'), tone: 'info' };
  if (s.topic === 'zahlen') {
    const c = tttCensus();
    return { text: v.tr('numMessage', { p: v.fmt.num(c.positions), g: v.fmt.num(c.games) }), tone: 'ok' };
  }
  if (s.topic === 'gross') return { text: v.tr('bigMessage'), tone: 'info' };
  return { text: v.tr('turingMessage'), tone: 'info' };
}

function drawNumbers(v: View, r: Rect, s: MenschState): void {
  const c = tttCensus();
  const g = v.g;
  const rows = [
    ['numMarks', 3 ** 9],
    ['numPositions', c.positions],
    ['numShapes', c.shapes],
    ['numGames', c.games],
  ] as const;
  let y = r.y;
  for (const [key, n] of rows) {
    y += paragraph(v, v.tr(key), r.x, y, r.w, { size: v.compact ? 12.5 : 14 });
    text(v, s.hidden ? '?' : v.fmt.num(n), r.x, y + 18, { size: 18, weight: 700, color: mainColor(v) });
    y += 26;
  }
  y += 6;
  const h = Math.min(v.compact ? 270 : 190, r.y + r.h - y);
  if (h < 100 || s.hidden) return;
  text(v, v.tr('numChart'), r.x, y + 12, { size: 12.5, weight: 700 });
  const max = Math.max(...c.byMarks);
  if (v.compact) {
    // Schmal: liegende Balken, damit jede Zahl Platz hat
    const rh = Math.min(24, (r.y + r.h - y - 20) / 10);
    if (rh < 14) return;
    c.byMarks.forEach((n, i) => {
      const cy = y + 26 + i * rh;
      text(v, String(i), r.x + 6, cy, { size: 12, base: 'middle', color: v.th.muted });
      g.save();
      g.fillStyle = withAlpha(mainColor(v), 0.55);
      g.fillRect(r.x + 20, cy - rh / 2 + 2, Math.max(2, (n / max) * (r.w - 80)), rh - 4);
      g.restore();
      text(v, v.fmt.num(n), r.x + 26 + (n / max) * (r.w - 80), cy, { size: 12, weight: 600, base: 'middle' });
    });
    return;
  }
  const bw = r.w / 10;
  c.byMarks.forEach((n, i) => {
    const bh = (n / max) * (h - 56);
    const x = r.x + i * bw;
    g.save();
    roundRect(g, x + 2, y + h - 20 - bh, bw - 4, Math.max(2, bh), 3);
    g.fillStyle = withAlpha(mainColor(v), 0.55);
    g.fill();
    g.restore();
    text(v, String(i), x + bw / 2, y + h - 5, { size: 12, align: 'center', color: v.th.muted });
    if (bw >= 46) text(v, v.fmt.num(n), x + bw / 2, y + h - 25 - bh, { size: 12, weight: 600, align: 'center' });
  });
}

function drawGames(v: View, r: Rect, s: MenschState): void {
  const rowH = Math.min(112, (r.h - 24) / GAMES.length);
  let y = r.y;
  y += paragraph(v, v.tr('bigSpeed', { n: v.fmt.num(s.speed) }), r.x, y, r.w, { size: 12.5, color: v.th.muted }) + 6;
  GAMES.forEach((game, i) => {
    const box: Rect = { x: r.x, y: y + i * rowH, w: r.w, h: rowH - 6 };
    card(v, box, i === 3 ? badColor(v) : mainColor(v));
    const tileW = rowH > 80 ? (v.compact ? 70 : 120) : 0;
    if (tileW) drawTile(v, { x: box.x + box.w - tileW - 6, y: box.y + 6, w: tileW, h: box.h - 12 }, game.image);
    const w = box.w - tileW - 24;
    let ty = box.y + 6;
    ty += paragraph(v, v.tr(`game_${game.key}`), box.x + 12, ty, w, { size: 13.5, weight: 700 });
    const amount = s.hidden ? '?' : game.key === 'ttt' ? v.fmt.num(5478) : `${v.tr(game.key === 'schach' ? 'about' : 'ca')} ${game.factor === 1 ? '' : `${v.fmt.num(game.factor, 1)} · `}10${superscript(game.power)}`;
    ty += paragraph(v, v.tr('bigPositions', { n: amount }), box.x + 12, ty, w, { size: 12.5 });
    if (!s.hidden && box.y + box.h - ty > 14) paragraph(v, v.tr('bigTime', { t: duration(v, gameSeconds(i, s.speed)) }), box.x + 12, ty, w, { size: 12.5, color: i > 1 ? badColor(v) : okColor(v), weight: 600, maxLines: 2 });
  });
}

/** Aufbau des Turing-Tests: fragende Person, Trennwand, zwei Gesprächspartner. */
function drawTuring(v: View, r: Rect): void {
  const g = v.g;
  const bw = Math.min(190, r.w * 0.36);
  const h = Math.min(190, r.h * 0.5);
  const box = (x: number, y: number, w: number, hh: number, label: string, color: string) => {
    g.save();
    roundRect(g, x, y, w, hh, 8);
    g.fillStyle = withAlpha(color, 0.14);
    g.fill();
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.stroke();
    g.restore();
    paragraph(v, label, x + 8, y + 8, w - 16, { size: 13, weight: 700, maxLines: 4 });
  };
  const x0 = r.x;
  const xr = r.x + r.w - bw;
  const mid = r.x + r.w / 2;
  box(x0, r.y + h / 4, bw, h / 2, v.tr('turingAsk'), mainColor(v));
  box(xr, r.y, bw, h / 2 - 4, v.tr('turingA'), okColor(v));
  box(xr, r.y + h / 2 + 4, bw, h / 2 - 4, v.tr('turingB'), badColor(v));
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.45);
  g.fillRect(mid - 3, r.y, 6, h);
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 2;
  g.setLineDash([5, 4]);
  g.beginPath();
  g.moveTo(x0 + bw + 4, r.y + h / 2);
  g.lineTo(mid - 8, r.y + h / 2);
  g.moveTo(mid + 8, r.y + h / 4);
  g.lineTo(xr - 4, r.y + h / 4);
  g.moveTo(mid + 8, r.y + (3 * h) / 4);
  g.lineTo(xr - 4, r.y + (3 * h) / 4);
  g.stroke();
  g.restore();
  let y = r.y + h + 8;
  y += paragraph(v, v.tr('turingWall'), r.x, y, r.w, { size: 12.5, color: v.th.muted }) + 8;
  for (const key of ['turingWhat', 'turingNot', 'turingNim']) y += paragraph(v, v.tr(key), r.x, y, r.w, { size: v.compact ? 12.5 : 14 }) + 8;
  const room = r.y + r.h - y;
  if (room > 70) drawTile(v, { x: r.x, y, w: Math.min(r.w, 320), h: Math.min(180, room) }, 'schilder', v.tr('capPlates'));
}

export function drawMensch(v: View, r: Rect, s: MenschState): void {
  titleRow(v, v.tr('menschTitle'), r.w);
  const m = menschMessage(v, s);
  const bh = bannerHeight(v, r.w - 16, m);
  const cw = (r.w - 16 - 12) / 3;
  TOPICS.forEach((t, i) => {
    const box: Rect = { x: 8 + i * (cw + 6), y: 32, w: cw, h: 44 };
    chip(v, box, v.tr(`topic_${t}`), { active: t === s.topic, size: 13 });
    v.hit(`th-${t}`, box, v.tr(`topic_${t}`));
  });
  const area: Rect = { x: 8, y: 86, w: r.w - 16, h: r.h - 86 - bh - 16 };
  const wide = !v.compact;
  if (s.topic === 'zahlen') {
    const w = wide ? area.w * 0.62 : area.w;
    drawNumbers(v, { ...area, w }, s);
    if (wide) {
      drawTile(v, { x: area.x + w + 14, y: area.y, w: area.w - w - 14, h: Math.min(200, area.h / 2) }, 'xobrett', v.tr('capXo'));
      drawTile(v, { x: area.x + w + 14, y: area.y + Math.min(200, area.h / 2) + 8, w: area.w - w - 14, h: Math.min(200, area.h / 2 - 8) }, 'wuerfel', v.tr('capDie'));
    }
  } else if (s.topic === 'gross') drawGames(v, area, s);
  else drawTuring(v, area);
  banner(v, 8, r.h - bh - 8, r.w - 16, m);
}
