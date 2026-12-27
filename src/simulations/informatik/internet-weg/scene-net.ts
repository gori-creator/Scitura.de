/** Ansicht „Netz und Umwege“: Geräte ausfallen lassen und den Weg neu suchen. */
import type { Rect } from '../../../sim-core';
import { paragraph, text, type View } from './common';
import { nodeOf, routeText, routeTo, type NodeId } from './model';
import { drawMap } from './scene-map';
import { banner, titleRow, type Tone } from './scene-parts';
import { drawTile } from './tiles';

export interface NetState {
  target: 'a' | 'b';
  off: ReadonlySet<NodeId>;
  /** Zuletzt angetipptes Gerät. */
  picked: NodeId | null;
  hidden: boolean;
}

type T = Pick<View, 'tr' | 'lang'>;

export function netMessage(v: T, s: NetState): { text: string; tone: Tone } {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const base = routeTo(s.target)!;
  const now = routeTo(s.target, s.off);
  const n = nodeOf(s.target).name[v.lang];
  if (!now) return { text: v.tr('nNone', { n }), tone: 'no' };
  const same = now.path.join() === base.path.join();
  if (!s.off.size) return { text: v.tr('nAll', { n, t: now.ms }), tone: 'info' };
  if (same) return { text: v.tr('nSame', { t: now.ms }), tone: 'ok' };
  return { text: v.tr('nOther', { t: now.ms, d: now.ms - base.ms }), tone: 'ok' };
}

/** Namen auflösen klappt nur mit DNS-Server: eigener Hinweis. */
export const dnsLost = (s: NetState): boolean => routeTo('dns', s.off) === null && routeTo(s.target, s.off) !== null;

export function drawNet(v: View, r: Rect, s: NetState): void {
  titleRow(v, v.tr('nTitle', { n: nodeOf(s.target).name[v.lang] }), r.w);
  const map: Rect = { x: 4, y: 32, w: r.w - 8, h: v.compact ? 306 : 250 };
  const route = s.hidden ? null : routeTo(s.target, s.off);
  drawMap(v, map, { off: s.off, path: route?.path ?? null, active: s.picked, times: true, tap: true });
  const msg = netMessage(v, s);
  let y = map.y + map.h + 6;
  const tw = v.compact ? 0 : 200;
  const w = r.w - 16 - (tw ? tw + 14 : 0);
  const top = y;
  y += banner(v, 8, y, w, msg.text, msg.tone) + 6;
  if (!s.hidden && dnsLost(s)) y += paragraph(v, v.tr('nDns'), 8, y, w, { size: 12.5, maxLines: 3 }) + 4;
  if (s.picked) {
    const n = nodeOf(s.picked);
    text(v, `${n.name[v.lang]}${s.off.has(n.id) ? ` · ${v.tr('nOut')}` : ''}`, 8, y + 13, { size: 13, weight: 700 });
    y += 18;
    if (!s.hidden) y += paragraph(v, n.job[v.lang], 8, y, w, { size: 13, maxLines: 3 }) + 4;
  }
  if (route && r.h - y > 36) y += paragraph(v, `${v.tr('nRoute')} ${routeText(route, v.lang)}`, 8, y, w, { size: 12.5, color: v.th.muted, maxLines: v.compact ? 3 : 2 }) + 4;
  if (!s.picked && r.h - y > 20) y += paragraph(v, v.tr('nTap'), 8, y, w, { size: 12.5, color: v.th.muted, maxLines: 2 });
  if (tw) drawTile(v, { x: r.w - 8 - tw, y: top, w: tw, h: r.h - top - 6 }, 'umleitung', v.tr('tileDetour'));
  else if (r.h - y > 84) drawTile(v, { x: 8, y: y + 4, w, h: r.h - y - 8 }, 'umleitung', v.tr('tileDetour'));
}
