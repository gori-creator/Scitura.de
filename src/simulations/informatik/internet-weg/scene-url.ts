/**
 * Ansicht „Adresse zerlegen“: Webadresse einfärben, Teile erklären und den
 * Namen von rechts lesen (Wem gehört die Adresse?).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { hostParts, splitUrl, type UrlPartId, type UrlParts } from '../../../sim-core/info';
import { measure, paragraph, text, type View } from './common';
import { banner, titleRow, type Tone } from './scene-parts';
import { drawTile } from './tiles';

export interface UrlState {
  url: string;
  part: UrlPartId | null;
  hidden: boolean;
}

export const PARTS: readonly UrlPartId[] = ['scheme', 'host', 'port', 'path', 'query', 'hash'];
/** Farbe je Teil (Nummer der Datenreihe). */
const COLOR: Record<UrlPartId, number> = { scheme: 4, host: 0, port: 3, path: 2, query: 1, hash: 5 };
const partColor = (v: View, id: UrlPartId) => v.th.series[COLOR[id] % v.th.series.length]!;

type T = Pick<View, 'tr' | 'lang'>;

/** Text eines Teils, wie er in der Adresse steht; `''`, wenn er fehlt. */
export const partText = (u: UrlParts, id: UrlPartId): string => u.segments.find((s) => s.id === id)?.text ?? '';

/** Satz zum gewählten Teil. */
export function partMessage(v: T, u: UrlParts, id: UrlPartId): string {
  const t = partText(u, id);
  if (id === 'scheme') return v.tr(u.scheme === 'https' ? 'uHttps' : 'uHttp');
  if (id === 'port') return u.portGiven ? v.tr('uPort', { p: u.port }) : v.tr('uPortNone', { p: u.port, s: u.scheme });
  if (id === 'host') {
    const h = hostParts(u.host);
    return h ? v.tr('uHost', { h: u.host, d: h.domain, t: h.tld }) : v.tr('uHostIp', { h: u.host });
  }
  if (id === 'path') return t && t !== '/' ? v.tr('uPath', { t }) : v.tr('uPathNone');
  if (id === 'query') return t ? v.tr('uQuery', { t }) : v.tr('uQueryNone');
  return t ? v.tr('uHash', { t }) : v.tr('uHashNone');
}

export function urlMessage(v: T, s: UrlState): { text: string; tone: Tone } {
  const u = splitUrl(s.url);
  if ('error' in u) return { text: v.tr(`uErr_${u.error}`), tone: 'no' };
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  if (s.part) return { text: partMessage(v, u, s.part), tone: 'info' };
  const h = hostParts(u.host);
  return { text: h ? v.tr('uOwner', { d: h.domain }) : v.tr('uHostIp', { h: u.host }), tone: 'info' };
}

/** Zeichen der Adresse mit Farbe in Zeilen aufteilen (Umbruch an beliebiger Stelle). */
export function charLines(u: UrlParts, perLine: number): { ch: string; id: UrlPartId | 'sep' }[][] {
  const all = u.segments.flatMap((s) => [...s.text].map((ch) => ({ ch, id: s.id })));
  const lines: { ch: string; id: UrlPartId | 'sep' }[][] = [];
  for (let i = 0; i < all.length; i += perLine) lines.push(all.slice(i, i + perLine));
  return lines;
}

export function drawUrl(v: View, r: Rect, s: UrlState): void {
  titleRow(v, v.tr('uTitle'), r.w);
  const x = 8;
  const w = r.w - 16;
  let y = 34;
  const u = splitUrl(s.url);
  const msg = urlMessage(v, s);
  if ('error' in u) {
    y += paragraph(v, s.url || '…', x, y, w, { size: 16, mono: true, weight: 700, maxLines: 3 }) + 12;
    y += banner(v, x, y, w, msg.text, msg.tone) + 12;
    drawTile(v, { x, y, w: Math.min(w, 300), h: Math.min(200, r.h - y - 6) }, 'strassenschild', v.tr('tileSign'));
    return;
  }
  // Adresse in Farbe, so groß wie möglich in höchstens drei Zeilen
  const len = u.segments.reduce((n, q) => n + q.text.length, 0);
  let size = v.compact ? 20 : 24;
  let cw = measure(v, 'M', size, 700, true);
  while (size > 13 && Math.ceil(len / Math.floor((w - 16) / cw)) > (v.compact ? 3 : 2)) {
    size -= 1;
    cw = measure(v, 'M', size, 700, true);
  }
  const lines = charLines(u, Math.floor((w - 16) / cw));
  const lh = size + 14;
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, lines.length * lh + 10, 8);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.07 : 0.035);
  g.fill();
  g.restore();
  lines.forEach((line, i) =>
    line.forEach((c, k) => {
      const cx = x + 8 + k * cw;
      const cy = y + 5 + i * lh;
      const col = c.id === 'sep' ? v.th.muted : partColor(v, c.id);
      text(v, c.ch, cx, cy + lh / 2 - 1, { size, weight: 700, mono: true, base: 'middle', color: c.id === 'sep' ? v.th.muted : v.th.text });
      if (c.id === 'sep') return;
      g.save();
      g.fillStyle = withAlpha(col, s.part === c.id ? 1 : 0.7);
      g.fillRect(cx, cy + lh - 7, cw + 0.5, s.part === c.id ? 5 : 3);
      if (s.part === c.id) {
        g.fillStyle = withAlpha(col, 0.16);
        g.fillRect(cx, cy + 2, cw + 0.5, lh - 9);
      }
      g.restore();
    }),
  );
  y += lines.length * lh + 18;

  // Liste der Teile
  const tw = v.compact ? 0 : 210;
  const lw = w - (tw ? tw + 14 : 0);
  const rowH = v.compact ? 46 : 54;
  const cols = v.compact ? 1 : 2;
  const cwid = (lw - (cols - 1) * 8) / cols;
  const listTop = y;
  PARTS.forEach((id, i) => {
    const row: Rect = { x: x + (i % cols) * (cwid + 8), y: y + Math.floor(i / cols) * (rowH + 5), w: cwid, h: rowH };
    const t = partText(u, id);
    const col = partColor(v, id);
    const on = s.part === id;
    g.save();
    roundRect(g, row.x, row.y, row.w, row.h, 8);
    g.fillStyle = on ? withAlpha(col, v.th.dark ? 0.28 : 0.14) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.025);
    g.fill();
    g.strokeStyle = on ? col : withAlpha(v.th.text, 0.2);
    g.lineWidth = on ? 2 : 1;
    if (!t) g.setLineDash([4, 3]);
    g.stroke();
    g.fillStyle = withAlpha(col, t ? 1 : 0.35);
    g.fillRect(row.x + 8, row.y + 9, 5, row.h - 18);
    g.restore();
    const name = v.tr(s.hidden ? 'uHidden' : `uName_${id}`);
    text(v, name, row.x + 21, row.y + (v.compact ? rowH / 2 : 18), { size: 12.5, weight: 700, base: 'middle' });
    const nameW = v.compact ? Math.max(112, measure(v, name, 12.5, 700) + 12) : 0;
    let shown = t || '–';
    const room = row.w - 26 - nameW;
    while (shown.length > 2 && measure(v, shown, 12.5, 400, true) > room) shown = `${shown.slice(0, -2)}…`;
    text(v, shown, row.x + 21 + nameW, row.y + (v.compact ? rowH / 2 : 38), { size: 12.5, mono: true, base: 'middle', color: t ? v.th.text : v.th.muted });
    v.hit(`part-${id}`, row, `${name}: ${t || v.tr('uMissing')}`);
  });
  y += Math.ceil(PARTS.length / cols) * (rowH + 5) + 6;
  y += banner(v, x, y, lw, msg.text, msg.tone) + 10;

  // Name von rechts gelesen
  const h = hostParts(u.host);
  if (h && !s.hidden && r.h - y > 62) y += drawStairs(v, x, y, lw, u.host, h.domain, h.tld) + 8;
  if (tw) drawTile(v, { x: r.w - 8 - tw, y: listTop, w: tw, h: Math.min(230, r.h - listTop - 8) }, 'strassenschild', v.tr('tileSign'));
  else if (r.h - y > 84) drawTile(v, { x, y, w, h: r.h - y - 6 }, 'strassenschild', v.tr('tileSign'));
}

/** Drei Klammern unter dem Namen: Endung, eingetragener Bereich, ganzer Name. */
function drawStairs(v: View, x: number, y: number, w: number, host: string, domain: string, tld: string): number {
  let size = v.compact ? 16 : 22;
  const room = w * (v.compact ? 0.98 : 0.6);
  while (size > 11 && measure(v, host, size, 700, true) > room) size -= 0.5;
  // Sehr lange Namen vorne kürzen: Entscheidend ist das Ende
  let shown = host;
  while (shown.length > domain.length + 1 && measure(v, shown, size, 700, true) > room) shown = `…${shown.replace(/^…/, '').slice(1)}`;
  const full = measure(v, shown, size, 700, true);
  const right = x + full;
  const g = v.g;
  text(v, shown, x, y + size, { size, weight: 700, mono: true });
  const col = v.th.series[0]!;
  const rows: [string, string][] = [
    [tld, v.tr('uTld')],
    [domain, v.tr('uDomain')],
  ];
  rows.forEach(([part, label], i) => {
    const pw = measure(v, part, size, 700, true);
    const ly = y + size + (v.compact ? 7 + i * 17 : 9 + i * 19);
    g.save();
    g.strokeStyle = withAlpha(col, i ? 1 : 0.6);
    g.lineWidth = i ? 3 : 2;
    g.beginPath();
    g.moveTo(right - pw, ly);
    g.lineTo(right, ly);
    g.stroke();
    g.restore();
    // Beschriftung rechts daneben, wenn Platz ist, sonst links neben dem Strich
    const lw = measure(v, label, 12, 600);
    if (right + 8 + lw <= x + w) text(v, label, right + 8, ly + 4, { size: v.compact ? 12 : 13, weight: 600, color: v.th.muted });
    else if (right - pw - 8 - lw >= x) text(v, label, right - pw - 8, ly + 4, { size: 12, weight: 600, align: 'right', color: v.th.muted });
    else text(v, label, right - pw, ly + 16, { size: 12, weight: 600, color: v.th.muted });
  });
  return size + 9 + rows.length * 19;
}
