/**
 * Ansicht „Anfrage und Antwort“: Ablauf als Leiter zwischen Browser und Server
 * mit dem Text der gewählten Nachricht, dazu die Ladezeit als Balkenplan.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, paragraph, text, wrap, type View } from './common';
import { HTTP, loadParts, loadSum, SITES, SIZE, type LoadPart, type PageCase } from './model';
import { answerColor, arrowHead, askColor, badColor, banner, device, letter, titleRow, type Tone } from './scene-parts';
import { drawTile } from './tiles';

export interface HttpState {
  page: PageCase;
  step: number;
  move: number | null;
  hidden: boolean;
}

type T = Pick<View, 'tr' | 'lang'>;

/** 2xx grün, 3xx blau-violett, 4xx pink; Anfragen blau. */
export function statusColor(v: Pick<View, 'th'>, status?: number): string {
  if (!status) return askColor(v);
  return status >= 400 ? badColor(v) : status >= 300 ? v.th.series[4]! : answerColor(v);
}

export function httpMessage(v: T, s: HttpState): { text: string; tone: Tone } {
  const c = HTTP[s.page][s.step - 1]!;
  if (s.hidden && c.status) return { text: v.tr('guess'), tone: 'info' };
  return { text: c.text[v.lang], tone: c.status && c.status >= 400 ? 'no' : s.step === HTTP[s.page].length ? 'ok' : 'info' };
}

export function drawHttp(v: View, r: Rect, s: HttpState): void {
  const list = HTTP[s.page];
  titleRow(v, v.tr('hTitle', { h: SITES.schule.host[v.lang] }), r.w, { i: s.step, n: list.length });
  const lw = v.compact ? r.w - 16 : 400;
  const size = v.compact ? 38 : 48;
  const ax = 8 + size / 2 + (v.compact ? 22 : 20);
  const bx = 8 + lw - size / 2 - (v.compact ? 22 : 20);
  const top = 34 + size / 2;
  const g = v.g;
  const rowH = v.compact ? 46 : 50;
  const y0 = top + size / 2 + 32;
  const yEnd = y0 + (list.length - 1) * rowH + 18;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.lineWidth = 2;
  g.setLineDash([3, 4]);
  for (const x of [ax, bx]) {
    g.beginPath();
    g.moveTo(x, top + size / 2 + 16);
    g.lineTo(x, yEnd);
    g.stroke();
  }
  g.restore();
  device(v, 'laptop', ax, top, size, { active: list[s.step - 1]!.dir === 'hin' });
  device(v, 'server', bx, top, size, { active: list[s.step - 1]!.dir === 'her', color: answerColor(v) });
  text(v, v.tr('hBrowser'), ax, top + size / 2 + 13, { size: 11.5, weight: 600, align: 'center' });
  text(v, v.tr('hServer'), bx, top + size / 2 + 13, { size: 11.5, weight: 600, align: 'center' });
  text(v, v.tr('hTime'), (ax + bx) / 2, top + size / 2 + 13, { size: 11.5, align: 'center', color: v.th.muted });

  list.forEach((m, i) => {
    const y = y0 + i * rowH;
    const shown = i < s.step;
    const now = i === s.step - 1;
    const secret = s.hidden && m.status !== undefined;
    const col = shown ? (secret ? v.th.muted : statusColor(v, m.status)) : withAlpha(v.th.text, 0.25);
    const [a, b] = m.dir === 'hin' ? [ax, bx] : [bx, ax];
    if (now) {
      g.save();
      roundRect(g, ax - 4, y - rowH / 2 + 2, bx - ax + 8, rowH - 4, 6);
      g.fillStyle = withAlpha(statusColor(v, secret ? undefined : m.status), v.th.dark ? 0.16 : 0.08);
      g.fill();
      g.restore();
    }
    g.save();
    g.strokeStyle = col;
    g.lineWidth = now ? 3 : 2;
    if (!shown) g.setLineDash([3, 5]);
    g.beginPath();
    g.moveTo(a, y + 9);
    g.lineTo(b, y + 9);
    g.stroke();
    g.restore();
    if (shown) {
      arrowHead(v, { x: a, y: y + 9 }, { x: b, y: y + 9 }, col, 11);
      text(v, secret ? '???' : m.label[v.lang], (ax + bx) / 2, y + 2, { size: 12.5, weight: 700, mono: true, align: 'center', color: secret ? v.th.muted : v.th.text });
      v.hit(`msg-${i + 1}`, { x: ax - 4, y: y - rowH / 2 + 2, w: bx - ax + 8, h: rowH }, secret ? v.tr('hSecret', { i: i + 1 }) : `${i + 1}: ${m.label[v.lang]}`);
      if (now && s.move !== null) letter(v, a + (b - a) * s.move, y + 9, col, 22);
    }
  });

  const c = list[s.step - 1]!;
  const msg = httpMessage(v, s);
  const px = v.compact ? 8 : 8 + lw + 16;
  const pw = v.compact ? r.w - 16 : r.w - px - 8;
  let y = v.compact ? yEnd + 10 : 38;
  y += drawRaw(v, px, y, pw, c.raw[v.lang], c.dir, s.hidden && c.status !== undefined) + 10;
  y += banner(v, px, y, pw, msg.text, msg.tone) + 10;
  const moved = s.page === 'umzug' && !s.hidden;
  if (r.h - y > 84) drawTile(v, { x: px, y, w: pw, h: r.h - y - 6 }, moved ? 'strassenschild' : 'umschlag', v.tr(moved ? 'tileMoved' : 'tileLetter'));
}

/** Text der Nachricht als Karte mit fester Schrift. */
function drawRaw(v: View, x: number, y: number, w: number, raw: readonly string[], dir: 'hin' | 'her', secret: boolean): number {
  const g = v.g;
  const size = 12.5;
  const lines = secret ? ['???'] : raw.flatMap((l) => wrap(v, l || ' ', w - 24, size, 400, true));
  const h = 26 + lines.length * 17 + 8;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.08 : 0.04);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.stroke();
  g.restore();
  text(v, v.tr(dir === 'hin' ? 'hAsk' : 'hAnswer'), x + 12, y + 18, { size: 12, weight: 700, color: v.th.muted });
  lines.forEach((l, i) => text(v, l, x + 12, y + 38 + i * 17, { size, mono: true, weight: i === 0 ? 700 : 400 }));
  return h;
}

/* ------------------------------------------------------------------ */
/* Ladezeit                                                            */
/* ------------------------------------------------------------------ */

export interface LoadState {
  ping: number;
  rate: number;
  images: number;
  hidden: boolean;
}

const partName = (v: T, p: LoadPart): string => v.tr(`lPart_${p.kind}`, { i: p.nr, k: p.kind === 'aufbau' ? 0 : SIZE[p.kind] });

/** Zeit in ms oder ab 10 s in s, gerundet. */
export function timeText(v: Pick<View, 'fmt'>, ms: number): string {
  return ms >= 10000 ? `${v.fmt.num(ms / 1000, 1)} s` : `${v.fmt.num(Math.round(ms), 0)} ms`;
}

export function loadMessage(v: Pick<View, 'tr' | 'fmt'>, s: LoadState): string {
  if (s.hidden) return v.tr('guess');
  const t = loadSum(s.ping, s.rate, s.images);
  const share = Math.round((t.wait / t.total) * 100);
  return v.tr(share >= 60 ? 'lWait' : share <= 40 ? 'lSend' : 'lBoth', { t: timeText(v, t.total), p: share });
}

export function drawLoad(v: View, r: Rect, s: LoadState): void {
  titleRow(v, v.tr('lTitle'), r.w);
  const parts = loadParts(s.ping, s.rate, s.images);
  const sum = loadSum(s.ping, s.rate, s.images);
  const x = 8;
  const w = r.w - 16;
  const nameW = v.compact ? 112 : 190;
  const room = v.compact ? 300 : 262;
  const rowH = Math.min(30, room / parts.length);
  const bw = w - nameW - 6;
  const g = v.g;
  let y = 36;
  // Legende
  const wait = v.th.series[3]!;
  const send = answerColor(v);
  let lx = x;
  for (const [col, key] of [
    [wait, 'lKeyWait'],
    [send, 'lKeySend'],
  ] as const) {
    g.fillStyle = withAlpha(col, 0.85);
    g.fillRect(lx, y + 2, 12, 12);
    const label = v.tr(key);
    text(v, label, lx + 17, y + 12, { size: 12, color: v.th.muted });
    lx += measure(v, label, 12) + 34;
  }
  y += 24;
  parts.forEach((p, i) => {
    const ry = y + i * rowH;
    const fs = Math.min(12.5, Math.max(11, rowH * 0.55));
    text(v, partName(v, p), x, ry + rowH / 2, { size: fs, base: 'middle' });
    const px = (t: number) => x + nameW + (t / sum.total) * bw;
    g.fillStyle = withAlpha(v.th.text, 0.05);
    g.fillRect(x + nameW, ry + 3, bw, rowH - 6);
    if (s.hidden) return;
    g.fillStyle = withAlpha(wait, 0.85);
    g.fillRect(px(p.start), ry + 4, Math.max(1, px(p.start + p.wait) - px(p.start)), rowH - 8);
    if (p.send) {
      g.fillStyle = withAlpha(send, 0.85);
      g.fillRect(px(p.start + p.wait), ry + 4, Math.max(1, px(p.start + p.wait + p.send) - px(p.start + p.wait)), rowH - 8);
    }
  });
  y += parts.length * rowH + 4;
  text(v, '0', x + nameW, y + 11, { size: 11.5, color: v.th.muted });
  text(v, s.hidden ? '?' : timeText(v, sum.total), x + w, y + 11, { size: 12.5, weight: 700, align: 'right' });
  y += 22;
  const tw = v.compact ? 0 : 190;
  const cw = w - (tw ? tw + 14 : 0);
  const top = y;
  y += banner(v, x, y, cw, loadMessage(v, s), 'info') + 8;
  const q = s.hidden ? '?' : null;
  const n = s.images + 2;
  const kB = SIZE.html + SIZE.css + s.images * SIZE.bild;
  y += paragraph(v, v.tr('lCalcWait', { n: q ?? n + 2, p: s.ping, t: q ?? timeText(v, sum.wait) }), x, y, cw, { size: 13, maxLines: 2 }) + 2;
  y += paragraph(v, v.tr('lCalcSend', { k: q ?? v.fmt.num(kB, 0), r: s.rate, t: q ?? timeText(v, sum.send) }), x, y, cw, { size: 13, maxLines: 2 }) + 4;
  if (r.h - y > 34) y += paragraph(v, v.tr('lNote'), x, y, cw, { size: 12, color: v.th.muted, maxLines: 3 }) + 6;
  if (tw) drawTile(v, { x: r.w - 8 - tw, y: top, w: tw, h: r.h - top - 6 }, 'stoppuhr', v.tr('tileWatch'));
  else if (r.h - y > 84) drawTile(v, { x, y, w, h: r.h - y - 6 }, 'stoppuhr', v.tr('tileWatch'));
}
