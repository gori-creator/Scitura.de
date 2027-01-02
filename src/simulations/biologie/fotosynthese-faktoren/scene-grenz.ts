/**
 * Ansichten „Was begrenzt?“ und „Gewächshaus“: drei ziehbare Regler im Bild. Einmal
 * zeigt das Bild, welcher Faktor bremst, einmal Ertrag gegen Aufwand.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, measure, paragraph, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { blocked, C_AIR, effort, FACTORS, gains, limiting, net, surplus, WINTER, type Conditions, type Factor } from './model';
import { C_MAX, I_MAX, infoCard, leafScene, T_MAX, threeCards } from './scene-blatt';
import { drawHouse, factorColor, factorIcon } from './shapes';

export interface TripleState extends Conditions {
  easy: boolean;
  set: (key: Factor, value: number) => void;
}

const RANGE: Record<Factor, [number, number]> = { I: [0, I_MAX], C: [50, C_MAX], T: [0, T_MAX] };

export const valueText = (v: PanelView, f: Factor, x: number, easy: boolean): string => (f === 'T' ? `${v.fmt.num(x, 0)} °C` : easy ? v.tr(pickWord(f, x)) : f === 'I' ? `${v.fmt.num(x, 0)} µmol/(m²·s)` : `${v.fmt.num(x, 0)} ppm`);

function pickWord(f: Factor, x: number): string {
  const q = x / RANGE[f][1];
  if (f === 'I') return x === 0 ? 'wNone' : q < 0.33 ? 'wWeak' : q < 0.67 ? 'wMedium' : 'wStrong';
  return q < 0.33 ? 'wLow' : q < 0.67 ? 'wMid' : 'wHigh';
}

/** ein Regler im Bild: Zeichen, Name, Wert, Schiene; unter der Schiene bleibt Platz für `below` */
function track(v: PanelView, r: Rect, f: Factor, s: TripleState, hot: boolean, from?: number): void {
  const g = v.g;
  const c = factorColor(v, f);
  const [lo, hi] = RANGE[f];
  if (hot) {
    g.save();
    roundRect(g, r.x - 6, r.y - 2, r.w + 12, r.h, 10);
    g.fillStyle = withAlpha(c, v.th.dark ? 0.2 : 0.12);
    g.fill();
    g.strokeStyle = withAlpha(c, 0.8);
    g.lineWidth = 1.6;
    g.stroke();
    g.restore();
  }
  factorIcon(v, f, r.x + 13, r.y + 14, 11);
  const val = valueText(v, f, s[f], s.easy);
  const vw = label(v, val, r.x + r.w, r.y + 14, { size: 13.5, weight: 680, align: 'right' });
  const name = v.tr(`f_${f}`);
  label(v, name, r.x + 32, r.y + 14, { size: fit(v, name, 14, r.w - vw - 42, 650), weight: 650 });
  const y = r.y + 35;
  const x0 = r.x + 8;
  const x1 = r.x + r.w - 8;
  const X = (q: number) => x0 + ((q - lo) / (hi - lo)) * (x1 - x0);
  roundRect(g, x0, y - 3, x1 - x0, 6, 3);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.18 : 0.12);
  g.fill();
  const a = X(from ?? lo);
  if (X(s[f]) > a) {
    roundRect(g, a, y - 3, X(s[f]) - a, 6, 3);
    g.fillStyle = c;
    g.fill();
  }
  if (from !== undefined) {
    g.strokeStyle = v.th.muted;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(a, y - 7);
    g.lineTo(a, y + 7);
    g.stroke();
  }
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.3)';
  g.shadowBlur = 5;
  g.shadowOffsetY = 1.5;
  g.fillStyle = v.th.dark ? '#f2f5f9' : '#ffffff';
  g.beginPath();
  g.arc(X(s[f]), y, 9, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.strokeStyle = c;
  g.lineWidth = 3;
  g.beginPath();
  g.arc(X(s[f]), y, 8, 0, Math.PI * 2);
  g.stroke();
  v.grab(`regler_${f}`, { x: r.x - 4, y: y - 17, w: r.w + 8, h: 34 }, (px) => s.set(f, lo + ((px - x0) / (x1 - x0)) * (hi - lo)));
}

export function drawLimit(v: PanelView, r: Rect, s: TripleState): void {
  const L = threeCards(r, [0.29, 0.49]);
  leafScene(v, L.left, { ...s, leaf: 'sonne' }, false);
  const box = L.plot;
  const accent = v.th.series[4]!;
  card(v, box, accent);
  const y0 = cardTitle(v, box, v.tr('gTitle'), accent, v.tr('gShort'));
  const g = v.g;
  const list = gains(s);
  const lim = limiting(s);
  const stuck = blocked(s);
  const rowH = (box.y + box.h - y0 - 6) / 3;
  list.forEach((q, i) => {
    const row: Rect = { x: box.x + 16, y: y0 + i * rowH + 2, w: box.w - 32, h: rowH - 4 };
    track(v, row, q.factor, s, !v.hide && lim === q.factor);
    const by = Math.min(row.y + 60, row.y + row.h - 11);
    if (by < row.y + 50) return;
    const step = q.factor === 'T' ? `${v.fmt.num(q.value, 0)} °C` : s.easy ? v.tr('gMore') : valueText(v, q.factor, q.value, false);
    const t = v.tr('gTry', { x: step });
    const tz = 12.5;
    const tw = label(v, t, row.x + 8, by, { size: tz, color: v.th.muted });
    if (v.hide) {
      label(v, '?', row.x + tw + 18, by, { size: 14, weight: 750, color: v.th.series[4] });
      return;
    }
    const bx = row.x + tw + 16;
    const room = row.x + row.w - 46 - bx;
    const w = Math.max(2, Math.min(1, q.gain / 9) * room);
    if (room > 12) {
      roundRect(g, bx, by - 5, w, 10, 3);
      g.fillStyle = factorColor(v, q.factor);
      g.fill();
    }
    label(v, s.easy ? (q.gain < 0.05 ? '0' : '+') : `+${v.fmt.num(Math.max(0, q.gain), 1)}`, bx + (room > 12 ? w : 0) + 6, by, { size: 13, weight: 680 });
  });
  const x = net(s);
  const head = v.hide ? v.tr('gHeadHidden') : lim ? v.tr('gHead', { f: v.tr(`f_${lim}`) }) : v.tr(stuck ? 'gHeadBlocked' : 'gHeadNone');
  const body = v.hide ? v.tr('gHidden') : `${s.easy ? '' : `${v.tr('hNet', { n: v.fmt.num(x, 1) })}. `}${v.tr(lim ? `gText_${lim}` : stuck ? 'gTextBlocked' : 'gTextNone')}`;
  infoCard(v, L.info, L.f.inner, head, body);
}

export interface HouseView extends TripleState {
  best: number | null;
}

export function drawGreenhouse(v: PanelView, r: Rect, s: HouseView): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const g = v.g;
  const house: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round((H - 2 * gap) * 0.33) } : { x: pad, y: pad, w: Math.round((full - gap) * 0.56), h: Math.round((H - gap) * 0.66) };
  const ctl: Rect = f.narrow ? { x: pad, y: house.y + house.h + gap, w: full, h: Math.round((H - 2 * gap) * 0.33) } : { x: house.x + house.w + gap, y: pad, w: full - gap - house.w, h: house.h };
  const bal: Rect = { x: pad, y: ctl.y + ctl.h + gap, w: full, h: r.h - pad - ctl.y - ctl.h - gap };
  const yieldNow = net(s);
  const e = effort(s);
  card(v, house);
  g.save();
  roundRect(g, house.x + 1, house.y + 1, house.w - 2, house.h - 2, 11);
  g.clip();
  drawHouse(v, house, { lamp: Math.max(0, Math.min(1, (s.I - WINTER.I) / 900)), heat: Math.max(0, Math.min(1, (s.T - WINTER.T) / 30)), gas: s.C / C_MAX, growth: v.hide ? 0.5 : Math.max(0, Math.min(1, yieldNow / 22)), hide: v.hide });
  g.restore();
  // Regler
  const accent = v.th.series[3]!;
  card(v, ctl, accent);
  const y0 = cardTitle(v, ctl, v.tr('wTitle'), accent, v.tr('wShort'));
  const start: Record<Factor, number> = { I: WINTER.I, C: C_AIR, T: WINTER.T };
  const rowH = (ctl.y + ctl.h - y0 - 4) / 3;
  FACTORS.forEach((k, i) => track(v, { x: ctl.x + 16, y: y0 + i * rowH + (rowH - 48) / 2, w: ctl.w - 32, h: 48 }, k, s, false, start[k]));
  // Bilanz
  card(v, bal, v.th.series[2]!);
  clipTo(v, bal, () => {
    const sur = surplus(s);
    const head = v.hide ? v.tr('bHeadHidden') : v.tr('bHead', { n: v.fmt.num(sur, 1) });
    const y = cardTitle(v, bal, head, v.th.series[2]!);
    const lw = Math.max(measure(v, v.tr('bYield'), 13, 650), measure(v, v.tr('bEffort'), 13, 650)) + 10;
    const barsW = f.narrow ? bal.w - 2 * inner : (bal.w - 2 * inner) * 0.56;
    const x0 = bal.x + inner + lw;
    const room = barsW - lw - 44;
    const scale = room / 30;
    const row = (i: number, name: string, parts: { q: number; c: string }[], sum: number) => {
      const by = y + 12 + i * 27;
      label(v, name, bal.x + inner, by, { size: 13, weight: 650 });
      if (v.hide) {
        label(v, '?', x0, by, { size: 15, weight: 750, color: v.th.series[4] });
        return;
      }
      let x = x0;
      for (const q of parts) {
        const w = Math.max(0, q.q) * scale;
        if (w < 0.5) continue;
        g.fillStyle = q.c;
        g.fillRect(x, by - 8, Math.min(w, x0 + room - x), 16);
        x = Math.min(x0 + room, x + w);
      }
      label(v, v.fmt.num(sum, 1), x + 6, by, { size: 13, weight: 680 });
    };
    row(0, v.tr('bYield'), [{ q: yieldNow, c: v.th.series[2]! }], yieldNow);
    row(1, v.tr('bEffort'), [
      { q: e.I, c: factorColor(v, 'I') },
      { q: e.C, c: factorColor(v, 'C') },
      { q: e.T, c: factorColor(v, 'T') },
    ], e.sum);
    let ly = y + 12 + 2 * 27 - 2;
    if (ly < bal.y + bal.h - 10) {
      let lx = bal.x + inner;
      for (const k of FACTORS) {
        g.fillStyle = factorColor(v, k);
        roundRect(g, lx, ly - 5, 10, 10, 2);
        g.fill();
        lx += 15 + label(v, v.tr(`e_${k}`), lx + 15, ly, { size: 12.5, color: v.th.muted }) + 14;
      }
      ly += 14;
    }
    const tx = f.narrow ? bal.x + inner : bal.x + inner + barsW + 14;
    const ty = f.narrow ? ly : y;
    const text = v.hide ? v.tr('bHidden') : `${v.tr(sur < 0 ? 'bLoss' : s.best !== null && sur >= s.best - 0.05 ? 'bTop' : 'bText')} ${s.best !== null && s.best > sur + 0.05 ? v.tr('bBest', { n: v.fmt.num(s.best, 1) }) : ''}`.trim();
    if (!f.narrow) {
      g.strokeStyle = mixColor(v.th.grid, v.th.bg, 0.2);
      g.beginPath();
      g.moveTo(tx - 10, bal.y + 14);
      g.lineTo(tx - 10, bal.y + bal.h - 14);
      g.stroke();
    }
    paragraph(v, text, tx, f.narrow ? ty : bal.y + 16, bal.x + bal.w - inner - tx, { size: 13.5, maxH: bal.y + bal.h - (f.narrow ? ty : bal.y + 16) - 6 });
  });
}
