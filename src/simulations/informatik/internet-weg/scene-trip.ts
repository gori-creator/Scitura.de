/** Ansicht „Die ganze Reise“: zehn Schritte vom Eintippen bis zur fertigen Seite. */
import type { Rect } from '../../../sim-core';
import type { View } from './common';
import { routeTo, SITES, TRIP } from './model';
import { drawMap, drawTravel } from './scene-map';
import { answerColor, askColor, banner, browserWindow, titleRow, type Tone } from './scene-parts';
import { drawTile, type ImageKey } from './tiles';

export interface TripState {
  step: number;
  move: number | null;
}

/** Kachel je Schritt. */
const TILE: readonly [ImageKey, string][] = [
  ['laptop', 'tileLaptop'],
  ['telefonbuch', 'tileBook'],
  ['telefonbuch', 'tileBook'],
  ['heimrouter', 'tileHome'],
  ['umschlag', 'tileLetter'],
  ['server', 'tileServer'],
  ['netzrouter', 'tileRouter'],
  ['umschlag', 'tileLetter'],
  ['seekabel', 'tileSea'],
  ['laptop', 'tileDone'],
];

export function tripMessage(v: Pick<View, 'lang'>, s: TripState): { text: string; tone: Tone } {
  const c = TRIP[s.step - 1]!;
  return { text: c.text[v.lang], tone: s.step === TRIP.length ? 'ok' : 'info' };
}

export function drawTrip(v: View, r: Rect, s: TripState): void {
  const c = TRIP[s.step - 1]!;
  titleRow(v, v.tr('rTitle'), r.w, { i: s.step, n: TRIP.length });
  const map: Rect = { x: 4, y: 32, w: r.w - 8, h: v.compact ? 300 : 236 };
  const route = c.with ? routeTo(c.with)! : null;
  const path = route ? (c.dir === 'her' ? [...route.path].reverse() : route.path) : null;
  const color = c.dir === 'her' ? answerColor(v) : askColor(v);
  const L = drawMap(v, map, { off: new Set(), path, active: path ? null : c.at, times: false, tap: false, color });
  if (path) drawTravel(v, map, L, path, c.label[v.lang], color, s.move);
  const msg = tripMessage(v, s);
  const host = SITES.schule.host[v.lang];
  let y = map.y + map.h + (v.compact ? 30 : 6);
  if (v.compact) {
    y += banner(v, 8, y, r.w - 16, msg.text, msg.tone) + 8;
    if (r.h - y > 70) browserWindow(v, { x: 8, y, w: r.w - 16, h: r.h - y - 6 }, c.screen, host);
    return;
  }
  const bw = 232;
  browserWindow(v, { x: 8, y, w: bw, h: r.h - y - 6 }, c.screen, host);
  const tw = 176;
  const mw = r.w - bw - tw - 44;
  banner(v, 8 + bw + 14, y, mw, msg.text, msg.tone, 90);
  const [key, cap] = TILE[s.step - 1]!;
  drawTile(v, { x: r.w - 8 - tw, y, w: tw, h: r.h - y - 6 }, key, v.tr(cap));
}
