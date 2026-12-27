/**
 * Ansicht „Verfolgen“: sechs Besuche, ein eingebetteter Werbedienst, die
 * Garderobenmarke (Cookie) und was die Einstellungen daran ändern.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, fitted, grid, paragraph, text, title, type Cell, type View } from './common';
import { AD_DOMAIN, SITES } from './data';
import { IP, summary, track, type TrackSettings, type Visit } from './model';
import { drawTile, photos } from './tiles';

export interface TrackState {
  settings: TrackSettings;
  step: number;
  hidden: boolean;
}

export const TRACK_STEPS = SITES.length;

type Tr = Pick<View, 'tr' | 'lang'>;

const visitsUpTo = (s: TrackState): Visit[] => track(s.settings).slice(0, s.step);

/** Was der Dienst beim Besuch sieht, als Text. */
export function seenText(v: Tr, visit: Visit, hidden: boolean): string {
  if (hidden) return '?';
  if (!visit.adRequest) return v.tr('vNothing');
  return visit.id ? v.tr('vMark', { id: visit.id }) : v.tr('vNoId');
}

export function trackSummary(v: Tr, s: TrackState): string {
  const sum = summary(visitsUpTo(s));
  const q = (x: number) => (s.hidden ? '?' : x);
  return v.tr('vSum', { dom: AD_DOMAIN, s: q(sum.seen), k: q(sum.ids.length) });
}

export function trackMessage(v: Tr, s: TrackState): string {
  const visit = visitsUpTo(s)[s.step - 1]!;
  const page = v.tr('vVisit', { i: s.step, dom: visit.site.domain });
  const ad = !visit.site.ad ? v.tr('vAdNo') : s.settings.blocker ? v.tr('vAdBlocked') : v.tr('vAdIn', { dom: AD_DOMAIN });
  return `${page}. ${ad} ${trackSummary(v, s)}`;
}

/** Garderobenmarke als runde Marke mit Nummer. */
function token(v: View, cx: number, cy: number, r: number, id: string | null, hidden: boolean): void {
  const g = v.g;
  const col = v.th.series[3]!;
  g.save();
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fillStyle = withAlpha(col, id && !hidden ? (v.th.dark ? 0.45 : 0.3) : 0.08);
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = col;
  if (!id && !hidden) g.setLineDash([4, 3]);
  g.stroke();
  g.beginPath();
  g.arc(cx, cy - r * 0.62, r * 0.1, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  fitted(v, hidden ? '?' : (id ?? '–'), cx, cy + r * 0.18, r * 1.7, { size: 13, weight: 700, align: 'center', base: 'middle', mono: true });
}

function siteCard(v: View, x: number, y: number, w: number, s: TrackState): number {
  const visit = visitsUpTo(s)[s.step - 1]!;
  const h = 92;
  box(v, { x, y, w, h });
  const tw = w - 116;
  fitted(v, visit.site.domain, x + 10, y + 20, tw, { size: 15, weight: 700 });
  fitted(v, `${visit.site.page[v.lang]} · ${visit.site.time}`, x + 10, y + 38, tw, { size: 12.5, color: v.th.muted });
  const ad = !visit.site.ad ? v.tr('vAdNo') : s.settings.blocker ? v.tr('vAdBlocked') : v.tr('vAdIn', { dom: AD_DOMAIN });
  paragraph(v, ad, x + 10, y + 44, tw, { size: 12.5 });
  token(v, x + w - 54, y + 38, 30, visit.id, s.hidden);
  const note = !visit.id ? v.tr('vNoMark') : visit.newId ? v.tr('vNewMark') : v.tr('vSame');
  fitted(v, s.hidden ? '?' : note, x + w - 54, y + 84, 104, { size: 12, color: v.th.muted, align: 'center' });
  return h;
}

/** Vier Einstellungen zum Antippen. */
function toggles(v: View, x: number, y: number, w: number, s: TrackState): number {
  const set = s.settings;
  const list: [string, string, string, boolean][] = [
    ['tcookies', v.tr('vCookies'), v.tr(set.cookies ? 'vAllowed' : 'vBlocked'), set.cookies],
    ['tprivate', v.tr('vPrivate'), set.privateWindow ? v.tr('vFrom4') : v.tr('vOff'), set.privateWindow],
    ['tclear', v.tr('vClear'), set.clear ? v.tr('vAfter3') : v.tr('vOff'), set.clear],
    ['tblock', v.tr('vBlock'), v.tr(set.blocker ? 'vOn' : 'vOff'), set.blocker],
  ];
  const cw = (w - 6) / 2;
  list.forEach(([id, label, value, on], i) => {
    const r: Rect = { x: x + (i % 2) * (cw + 6), y: y + Math.floor(i / 2) * 50, w: cw, h: 44 };
    const col = v.th.series[0]!;
    box(v, r, on ? { fill: withAlpha(col, v.th.dark ? 0.24 : 0.13), stroke: col, width: 2 } : {});
    fitted(v, label, r.x + cw / 2, r.y + 17, cw - 8, { size: 12.5, weight: 700, align: 'center' });
    fitted(v, value, r.x + cw / 2, r.y + 35, cw - 8, { size: 12, color: v.th.muted, align: 'center' });
    v.hit(id, r, `${label}: ${value}`);
  });
  return 94;
}

function visitTable(v: View, x: number, y: number, w: number, s: TrackState, rowH: number): number {
  const visits = track(s.settings);
  const rows: Cell[][] = visits.slice(0, s.step).map((visit) => [{ text: visit.site.time }, { text: visit.private ? `${visit.site.domain} (${v.lang === 'de' ? 'privat' : 'private'})` : visit.site.domain }, { text: seenText(v, visit, s.hidden) }]);
  return grid(v, x, y, w, [v.tr('vColTime'), v.tr('vColSite'), v.tr('vColSeen')], [0.8, 2.4, 1.5], rows, {
    rowH,
    size: 12,
    mark: (i) => (i === s.step - 1 ? v.th.series[0]! : null),
    hit: (i, r) => v.hit(`v${i + 1}`, r, v.tr('vVisit', { i: i + 1, dom: visits[i]!.site.domain })),
  });
}

function whoTable(v: View, x: number, y: number, w: number, s: TrackState): number {
  const sum = summary(track(s.settings));
  const q = (n: number) => (s.hidden ? '?' : String(n));
  const login = SITES.filter((p) => p.login).length;
  text(v, v.tr('vWho'), x, y + 13, { size: 13, weight: 700 });
  return 18 + grid(v, x, y + 18, w, [v.tr('vColWho'), v.tr('vColSees')], [1, 2.1], [
    [{ text: v.tr('vWhoAd'), weight: 700 }, { text: v.tr('vWhoAdText', { s: q(sum.seen), k: q(sum.ids.length) }) }],
    [{ text: v.tr('vWhoSites'), weight: 700 }, { text: v.tr('vWhoSitesText', { login }) }],
    [{ text: v.tr('vWhoNet'), weight: 700 }, { text: v.tr('vWhoNetText') }],
  ], { rowH: 22, size: 12 });
}

export function drawTrack(v: View, r: Rect, s: TrackState): void {
  const x = 8;
  const w = r.w - 16;
  const wide = !v.compact && w >= 640;
  let y = title(v, v.tr('vTitle'), x, w, v.tr('stepOf', { i: s.step, n: TRACK_STEPS }));
  const lw = wide ? Math.round(w * 0.46) : w;
  y += toggles(v, x, y, lw, s) + 6;
  y += siteCard(v, x, y, lw, s) + 8;
  const sum = summary(visitsUpTo(s));
  const guess = s.hidden ? v.tr('think') : sum.seen === 0 ? v.tr('vGuessNone') : v.tr('vGuess', { ip: IP });

  if (wide) {
    y += banner(v, x, y, lw, trackSummary(v, s), s.hidden || sum.seen > 0 ? 'info' : 'ok') + 6;
    y += paragraph(v, v.tr('vCloak'), x, y, lw, { size: 12.5, color: v.th.muted }) + 8;
    const h = r.h - y - 6;
    if (h > 80) drawTile(v, { x, y, w: lw, h }, 'marke', v.tr('pCloak'));
    const rx = x + lw + 14;
    const rw = w - lw - 14;
    let ry = 34;
    ry += visitTable(v, rx, ry, rw, s, 24) + 10;
    ry += paragraph(v, guess, rx, ry, rw, { size: 13 }) + 10;
    ry += whoTable(v, rx, ry, rw, s) + 8;
    photos(v, rx, ry, rw, r.h - 4, [
      { key: 'router', caption: 'pRouter' },
      { key: 'laptop', caption: 'pLaptop' },
    ]);
    return;
  }
  y += visitTable(v, x, y, w, s, 20) + 8;
  y += banner(v, x, y, w, trackSummary(v, s), s.hidden || sum.seen > 0 ? 'info' : 'ok') + 6;
  y += paragraph(v, guess, x, y, w, { size: 12.5, color: v.th.muted }) + 8;
  if (r.h - y > 100) y += whoTable(v, x, y, w, s) + 8;
  photos(v, x, y, w, r.h - 4, [{ key: 'marke', caption: 'pCloak' }]);
}
