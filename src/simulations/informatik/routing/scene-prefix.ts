/** Ansicht „Adresse und Tabelle“: längstes passendes Präfix, Bit für Bit. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { commonBits, inPrefix, ipv4Bits, parsePrefix } from '../../../sim-core/info';
import { heading, text, type View } from './common';
import { matchRow, PREFIX_TABLE } from './model';
import { badColor, banner, okColor, titleRow, wayColor, type Tone } from './scene-parts';
import { drawTile } from './tiles';

export interface PrefixState {
  ip: string;
  /** Gewählte Zeile (0-basiert). */
  row: number;
  hidden: boolean;
}

type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;

export function prefixMessage(v: Tv, s: PrefixState): { text: string; tone: Tone } {
  const bits = ipv4Bits(s.ip);
  if (!bits) return { text: v.tr('xBad'), tone: 'no' };
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const p = PREFIX_TABLE[s.row]!;
  const k = parsePrefix(p.net)!;
  const fit = inPrefix(s.ip, p.net);
  const same = commonBits(bits, k.bits);
  const best = matchRow(s.ip) === s.row;
  if (k.length === 0) return { text: v.tr(best ? 'xDefBest' : 'xDef', { n: p.next }), tone: best ? 'ok' : 'info' };
  if (!fit) return { text: v.tr('xNo', { i: same + 1, l: k.length }), tone: 'no' };
  return { text: v.tr(best ? 'xBest' : 'xFit', { l: k.length, n: p.next }), tone: best ? 'ok' : 'info' };
}

/** 32 Bit in Achtergruppen; die verglichenen Bits sind hinterlegt. */
function bitRow(v: View, x: number, y: number, w: number, bits: string, length: number, diff: number): void {
  const g = v.g;
  const gap = 6;
  const cw = (w - 3 * gap) / 32;
  for (let i = 0; i < 32; i++) {
    const cx = x + i * cw + Math.floor(i / 8) * gap;
    const inside = i < length;
    const bad = inside && i === diff;
    g.save();
    g.fillStyle = bad ? withAlpha(badColor(v), 0.45) : inside ? withAlpha(wayColor(v), v.th.dark ? 0.36 : 0.2) : withAlpha(v.th.text, 0.04);
    g.fillRect(cx, y, cw - 0.5, 22);
    g.restore();
    text(v, bits[i]!, cx + cw / 2, y + 11.5, { size: 12.5, mono: true, weight: bad ? 700 : 400, align: 'center', base: 'middle', color: inside ? v.th.text : v.th.muted });
  }
}

export function drawPrefix(v: View, r: Rect, s: PrefixState): void {
  titleRow(v, v.tr('xTitle'), r.w);
  const g = v.g;
  const pad = 8;
  const full = r.w - 2 * pad;
  const bits = ipv4Bits(s.ip);
  const best = bits && !s.hidden ? matchRow(s.ip) : -1;
  const w = v.compact ? full : 480;
  const rh = v.compact ? 46 : 38;
  let y = 32;
  text(v, `${v.tr('xGoal')}: ${s.ip}`, pad + 2, y + 16, { size: 15, weight: 700, color: bits ? v.th.text : badColor(v) });
  y += 26;
  const cols = [pad + 10, pad + w * 0.52, pad + w * 0.74];
  [v.tr('xNet'), v.tr('colVia'), v.tr('xFits')].forEach((c, i) => text(v, c, cols[i]!, y + 12, { size: 12.5, weight: 700, color: v.th.muted }));
  y += 18;
  PREFIX_TABLE.forEach((p, i) => {
    const rr: Rect = { x: pad, y, w, h: rh - 4 };
    const chosen = i === s.row;
    g.save();
    roundRect(g, rr.x, rr.y, rr.w, rr.h, 7);
    g.fillStyle = i === best ? withAlpha(okColor(v), v.th.dark ? 0.26 : 0.14) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
    g.fill();
    g.strokeStyle = chosen ? wayColor(v) : withAlpha(v.th.text, 0.2);
    g.lineWidth = chosen ? 2.2 : 1;
    g.stroke();
    g.restore();
    const cy = rr.y + rr.h / 2 + 0.5;
    text(v, p.net, cols[0]!, cy, { size: 13.5, mono: true, base: 'middle' });
    text(v, p.next, cols[1]!, cy, { size: 14, weight: 700, base: 'middle' });
    const fit = bits !== null && inPrefix(s.ip, p.net);
    if (bits) text(v, s.hidden ? '?' : i === best ? v.tr('xLongest') : fit ? '✓' : '✗', cols[2]!, cy, { size: 13, weight: 700, base: 'middle', color: s.hidden ? v.th.muted : fit ? okColor(v) : badColor(v) });
    v.hit(`row-${i}`, { x: rr.x, y: rr.y - 2, w: rr.w, h: rh }, v.tr('xPick', { n: p.net, r: p.next }));
    y += rh;
  });
  if (!v.compact) drawTile(v, { x: pad + w + 14, y: 34, w: r.w - 2 * pad - w - 14, h: y - 38 }, 'hausnummern', v.tr('xTile'));
  y += 8;
  const p = PREFIX_TABLE[s.row]!;
  const k = parsePrefix(p.net)!;
  heading(v, v.tr('xBits', { l: k.length }), pad + 2, y + 12);
  y += 20;
  const same = bits ? commonBits(bits, k.bits) : 32;
  const diff = s.hidden || same >= k.length ? -1 : same;
  const lw = v.compact ? 0 : 60;
  const line = (label: string, b: string) => {
    if (v.compact) {
      text(v, label, pad + 2, y + 11, { size: 11.5, color: v.th.muted });
      y += 15;
    } else text(v, label, pad + 2, y + 12, { size: 12.5, base: 'middle', color: v.th.muted });
    bitRow(v, pad + lw, y, full - lw, b, k.length, diff);
    y += 27;
  };
  if (bits) line(v.tr('xGoal'), bits);
  line(v.tr('xNetShort'), k.bits);
  y += 5;
  const m = prefixMessage(v, s);
  y += banner(v, pad, y, full, m.text, m.tone, 44) + 8;
  const room = r.h - y - 6;
  if (v.compact && room > 60) drawTile(v, { x: pad, y, w: full, h: Math.min(room, 130) }, 'hausnummern');
  else if (!v.compact && room > 16) text(v, v.tr('xNote'), pad + 2, y + 14, { size: 12.5, color: v.th.muted });
}
