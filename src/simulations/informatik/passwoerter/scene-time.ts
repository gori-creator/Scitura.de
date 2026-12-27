/**
 * Ansicht „Angriffsdauer“: sichtbare Annahme, mittlere Dauer, logarithmischer
 * Zeitstrahl mit Alltagsmarken und dasselbe Passwort unter allen Annahmen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, card, glue, paragraph, text, title, wrap, type View, type Words } from './common';
import { axisPos, bigWords, CHARSETS, durationText, MARKS, meanTries, possibilities, powerText, RATES, secondsFor, sizeOf, universeAges, type Rate, type SetId } from './model';
import { drawTiles } from './tiles';

export interface TimeState {
  set: SetId;
  len: number;
  rate: Rate;
  hidden: boolean;
}

export const meanSeconds = (s: TimeState, rate: Rate = s.rate): number => secondsFor(meanTries(possibilities(sizeOf(s.set), s.len)), rate);

export function timeMessage(v: Words, s: TimeState): { text: string } {
  if (s.hidden) return { text: v.tr('timeHidden') };
  const t = durationText(meanSeconds(s), v.lang);
  const u = universeAges(meanSeconds(s));
  return { text: v.tr('timeMsg', { t, rate: s.rate.note[v.lang] }) + (u ? ' ' + v.tr('timeUniverse', { u: bigWords(BigInt(Math.round(u)) || 1n, v.lang) }) : '') };
}

/** Alle Annahmen der Tabelle; die eigene kommt dazu, wenn sie gewählt ist. */
export const rateRows = (rate: Rate): Rate[] => [RATES.sperre, RATES.seite, RATES.langsam, RATES.schnell, ...(rate.id === 'eigen' ? [rate] : [])];

function timeline(v: View, r: Rect, s: TimeState): void {
  const g = v.g;
  const top = r.y + 26;
  const h = r.h - 36;
  const ax = r.x + 100;
  text(v, v.tr('axisTitle'), r.x, r.y + 13, { size: 12.5, weight: 700, color: v.th.muted, max: r.w });
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(ax, top);
  g.lineTo(ax, top + h);
  g.stroke();
  // Auf dem Handy liegen Stunde und Tag eng beieinander: Beschriftungen mit Mindestabstand
  let labelY = -Infinity;
  for (const m of MARKS) {
    const y = top + axisPos(m.s) * h;
    g.beginPath();
    g.moveTo(ax - 4, y);
    g.lineTo(ax + 8, y);
    g.stroke();
    labelY = Math.max(y + 1, labelY + 14);
    text(v, m.name[v.lang], ax + 14, labelY, { size: 12.5, base: 'middle', max: r.x + r.w - ax - 14 });
  }
  g.restore();
  if (s.hidden) {
    text(v, '?', r.x + 40, top + h / 2, { size: 24, weight: 700, align: 'center', base: 'middle' });
    return;
  }
  const sec = meanSeconds(s);
  const y = top + axisPos(sec) * h;
  const col = v.th.series[1]!;
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(ax - 6, y);
  g.lineTo(ax - 18, y - 8);
  g.lineTo(ax - 18, y + 8);
  g.closePath();
  g.fill();
  const off = Math.log10(Math.max(sec, 1)) > 20;
  text(v, off ? v.tr('axisOff') : v.tr('axisHere'), ax - 24, y + 1, { size: 12.5, weight: 700, color: col, align: 'right', base: 'middle', max: 76 });
}

function rateTable(v: View, r: Rect, s: TimeState): number {
  let y = r.y;
  y += title(v, v.tr('ratesTitle'), r.x, y, r.w) + 3;
  for (const rate of rateRows(s.rate)) {
    const active = rate.id === s.rate.id;
    const h = 36;
    box(v, { x: r.x, y, w: r.w, h: h - 3 }, active ? v.th.series[0]! : v.th.text, { alpha: active ? 0.15 : 0.04, width: active ? 2 : 1, radius: 6 });
    text(v, `${active ? '▶ ' : ''}${v.tr('rate_' + rate.id)}`, r.x + 8, y + 14, { size: 12.5, color: v.th.muted, max: r.w - 16 });
    text(v, s.hidden ? '?' : durationText(meanSeconds(s, rate), v.lang), r.x + 8, y + 29, { size: 13.5, weight: 700, max: r.w - 16 });
    y += h;
  }
  return y - r.y;
}

export function drawTime(v: View, r: Rect, s: TimeState): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  let y = r.y + pad;
  const wide = w >= 620 && !v.compact;
  const n = possibilities(sizeOf(s.set), s.len);
  const tx = x + 12;
  const tw = w - 24;
  const lines: [string, number, number, string?][] = [
    [v.tr('assume', { rate: s.rate.name[v.lang] }), 13.5, 700, v.th.series[0]!],
    [v.tr('timeKind', { set: CHARSETS[s.set].short[v.lang], len: s.len, f: powerText(sizeOf(s.set), s.len) }), 13, 400],
    [s.hidden ? v.tr('halfHidden') : v.tr('half', { n: bigWords(n, v.lang), h: bigWords(meanTries(n), v.lang) }), 13, 400],
    [s.hidden ? v.tr('meanHidden') : v.tr('mean', { t: durationText(meanSeconds(s), v.lang) }), 18, 700],
  ];
  // Ab dem Alter des Weltalls sagt der Vergleich mehr als die Höchstdauer
  const u = universeAges(meanSeconds(s));
  if (!s.hidden)
    lines.push(u ? [v.tr('timeUniverse', { u: bigWords(BigInt(Math.round(u)) || 1n, v.lang) }), 13, 700, v.th.series[2]!] : [v.tr('worst', { t: durationText(2 * meanSeconds(s), v.lang) }), 12.5, 400, v.th.muted]);
  const heights = lines.map(([t, size, weight]) => wrap(v, glue(t), tw, size, weight).length * Math.round(size * 1.4) + 3);
  const headH = heights.reduce((a, b) => a + b, 14);
  card(v, { x, y, w, h: headH }, v.th.series[0]!);
  let ly = y + 7;
  lines.forEach(([t, size, weight, color], i) => {
    paragraph(v, t, tx, ly, tw, { size, weight, color });
    ly += heights[i]!;
  });
  y += headH + 8;

  if (wide) {
    const h = r.y + r.h - y - pad;
    const lw = Math.round(w * 0.46);
    const used = rateTable(v, { x: x + lw + 14, y, w: w - lw - 14, h }, s);
    const lh = Math.min(h, 340);
    timeline(v, { x, y, w: lw, h: lh }, s);
    drawTiles(v, { x: x + lw + 14, y: y + used + 6, w: w - lw - 14, h: h - used - 8 }, ['uhr', 'server', 'laptop']);
  } else {
    const th = Math.max(200, Math.min(250, r.y + r.h - y - 270));
    timeline(v, { x, y, w, h: th }, s);
    y += th + 6;
    y += rateTable(v, { x, y, w, h: 0 }, s) + 4;
    drawTiles(v, { x, y, w, h: r.y + r.h - y - pad }, ['uhr', 'server', 'laptop']);
  }
}
