/** Ansicht „Namen auflösen“: Fragen und Antworten zwischen Browser, DNS-Helfer und Namensservern. */
import { withAlpha, type Rect } from '../../../sim-core';
import type { DeviceKind } from '../../../sim-core/info';
import { paragraph, text, wrap, type View } from './common';
import { dnsSteps, siteOf, type DnsCache, type DnsPlace, type SiteId } from './model';
import { along, answerColor, arrowHead, askColor, badColor, banner, device, letter, tag, titleRow, type Pt, type Tone } from './scene-parts';
import { drawTile } from './tiles';

export interface DnsState {
  site: SiteId;
  cache: DnsCache;
  /** 0 = noch keine Nachricht (Antwort im Browser gespeichert). */
  step: number;
  move: number | null;
  hidden: boolean;
}

type T = Pick<View, 'tr' | 'lang'>;

const KIND: Record<DnsPlace, DeviceKind> = { browser: 'laptop', helfer: 'dns', wurzel: 'server', endung: 'server', zone: 'server' };
export const DNS_PLACES: readonly DnsPlace[] = ['browser', 'helfer', 'wurzel', 'endung', 'zone'];

export function dnsLayout(r: Rect, compact: boolean): { pos: Record<DnsPlace, Pt>; size: number } {
  const size = compact ? 42 : 52;
  const x = (f: number) => r.x + f * r.w;
  const y = (f: number) => r.y + size / 2 + 2 + f * (r.h - size - 34);
  const [a, b, c] = compact ? [0.13, 0.46, 0.85] : [0.1, 0.45, 0.8];
  return { size, pos: { browser: { x: x(a), y: y(0.5) }, helfer: { x: x(b), y: y(0.5) }, wurzel: { x: x(c), y: y(0) }, endung: { x: x(c), y: y(0.5) }, zone: { x: x(c), y: y(1) } } };
}

export function placeName(v: T, id: DnsPlace, site: SiteId): string {
  const s = siteOf(site);
  return v.tr(`dPlace_${id}`, { t: s.tld, d: s.domain[v.lang] });
}

export function dnsMessage(v: T, s: DnsState): { text: string; tone: Tone } {
  const steps = dnsSteps(s.site, s.cache);
  if (!steps.length) return { text: s.hidden ? v.tr('guess') : v.tr('dKnown', { h: siteOf(s.site).host[v.lang], ip: siteOf(s.site).ip }), tone: s.hidden ? 'info' : 'ok' };
  const c = steps[Math.max(1, Math.min(steps.length, s.step)) - 1]!;
  const last = s.step >= steps.length;
  return { text: c.text[v.lang], tone: c.fail ? 'no' : last ? 'ok' : 'info' };
}

export function drawDns(v: View, r: Rect, s: DnsState): void {
  const steps = dnsSteps(s.site, s.cache);
  const step = Math.max(0, Math.min(steps.length, s.step));
  const known = steps.length === 0;
  titleRow(v, v.tr(v.compact ? 'dTitleC' : 'dTitle', { h: siteOf(s.site).host[v.lang] }), r.w, known ? undefined : { i: step, n: s.hidden ? null : steps.length });
  const map: Rect = { x: 4, y: 36, w: r.w - 8, h: v.compact ? 292 : 270 };
  const L = dnsLayout(map, v.compact);
  const c = step ? steps[step - 1]! : null;
  const g = v.g;
  const links: [DnsPlace, DnsPlace][] = [
    ['browser', 'helfer'],
    ['helfer', 'wurzel'],
    ['helfer', 'endung'],
    ['helfer', 'zone'],
  ];
  for (const [a, b] of links) {
    const hot = c && ((c.from === a && c.to === b) || (c.from === b && c.to === a));
    const col = c?.fail ? badColor(v) : c?.ask ? askColor(v) : answerColor(v);
    g.save();
    g.strokeStyle = hot ? col : withAlpha(v.th.text, 0.22);
    g.lineWidth = hot ? 4 : 2;
    if (!hot) g.setLineDash([5, 5]);
    g.beginPath();
    g.moveTo(L.pos[a].x, L.pos[a].y);
    g.lineTo(L.pos[b].x, L.pos[b].y);
    g.stroke();
    g.restore();
  }
  // Nummern der schon gelaufenen Nachrichten neben den Leitungen
  const done = new Map<string, number[]>();
  steps.slice(0, step).forEach((q, i) => {
    const key = [q.from, q.to].sort().join('-');
    done.set(key, [...(done.get(key) ?? []), i + 1]);
  });
  for (const [a, b] of links) {
    const list = done.get([a, b].sort().join('-'));
    if (!list) continue;
    const m = along([L.pos[a], L.pos[b]], a === 'browser' ? 0.5 : v.compact ? 0.6 : 0.68);
    const hot = c && ((c.from === a && c.to === b) || (c.from === b && c.to === a));
    if (!hot) tag(v, list.join(' · '), m.x, m.y, v.th.muted, map.x, map.x + map.w, 11.5);
  }
  for (const id of DNS_PLACES) {
    const p = L.pos[id];
    const active = known ? id === 'browser' : c?.from === id || c?.to === id;
    device(v, KIND[id], p.x, p.y, L.size, { active, color: id === 'helfer' ? v.th.series[4] : askColor(v) });
    const lines = wrap(v, placeName(v, id, s.site), v.compact ? 104 : 190, 11.5, 600).slice(0, 2);
    lines.forEach((ln, k) => text(v, ln, p.x, p.y + L.size / 2 + 13 + k * 14, { size: 11.5, weight: 600, align: 'center' }));
  }
  if (c) {
    const a = L.pos[c.from];
    const b = L.pos[c.to];
    const col = c.fail ? badColor(v) : c.ask ? askColor(v) : answerColor(v);
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    arrowHead(v, a, along([a, b], 1 - (L.size / 2 + 5) / d), col, 13);
    const p = along([a, b], s.move ?? 0.5);
    letter(v, p.x, p.y, col);
    tag(v, c.label[v.lang], p.x, v.compact ? p.y - L.size / 2 - 14 : p.y - 26, col, map.x + 2, map.x + map.w - 2);
  }
  const msg = dnsMessage(v, s);
  let y = map.y + map.h + 8;
  const tw = v.compact ? 0 : 190;
  const w = r.w - 16 - (tw ? tw + 14 : 0);
  const top = y;
  y += banner(v, 8, y, w, msg.text, msg.tone, v.compact ? 0 : 54) + 8;
  const count = s.hidden ? v.tr('dCountQ') : v.tr('dCount', { n: steps.length });
  if (r.h - y > 20) y += paragraph(v, count, 8, y, w, { size: 13, weight: 600, maxLines: 2 }) + 4;
  if (r.h - y > 34) y += paragraph(v, v.tr('dNote'), 8, y, w, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 6;
  if (tw) drawTile(v, { x: r.w - 8 - tw, y: top, w: tw, h: r.h - top - 6 }, 'telefonbuch', v.tr('tileBook'));
  else if (r.h - y > 84) drawTile(v, { x: 8, y, w, h: r.h - y - 6 }, 'telefonbuch', v.tr('tileBook'));
}
