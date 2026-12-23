/** Ansicht „Heizen im Vergleich“: Gaskessel, Elektroheizung und Wärmepumpe bei gleicher Nutzwärme. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, bannerHeight, box, card, coldColor, heading, line, paragraph, text, unit, warnColor, workColor, type Message, type Tv, type View, measure } from './common';
import { breakEvenJaz, HEATERS, heating, type Heater, type Heating, type HeatingInput, roundTo } from './model';
import { drawTile, type ImageKey } from './tiles';

export interface HomeInput extends HeatingInput {
  hidden: boolean;
}

const ICONS: Record<Heater, ImageKey> = { gas: 'heizkessel', strom: 'heizluefter', pumpe: 'aussengeraet' };

/** Werte für die Anzeige in ganzen kWh: Endenergie + Umweltwärme = Nutzwärme + Verlust. */
export function heatingShown(i: HomeInput): Record<Heater, Heating> {
  const h = heating(i);
  const fix = (d: Heating): Heating => {
    const useful = roundTo(d.useful, 0);
    const end = roundTo(d.end, 0);
    const env = d.env > 0 ? useful - end : 0;
    return { ...d, useful, end, env, loss: Math.max(0, end + env - useful), primary: roundTo(d.primary, 0) };
  };
  return { gas: fix(h.gas), strom: fix(h.strom), pumpe: fix(h.pumpe) };
}

export function homeMessage(t: Tv, i: HomeInput): Message {
  const h = heatingShown(i);
  const be = t.fmt.num(breakEvenJaz(i), 2);
  if (i.hidden) return { tone: 'info', text: t.tr('hHidden') };
  const kwh = (x: number) => unit(t, x, 'kWh', 0);
  const less = h.pumpe.primary < h.gas.primary;
  return { tone: less ? 'ok' : 'info', text: t.tr(less ? 'hMsgLess' : 'hMsgMore', { p: kwh(h.pumpe.primary), g: kwh(h.gas.primary), j: be }) };
}

function rowsFor(v: View, x: number, y: number, w: number, rh: number, i: HomeInput, h: Record<Heater, Heating>, max: number): void {
  HEATERS.forEach((k, idx) => {
    const d = h[k];
    const ry = y + idx * (rh + 6);
    const r: Rect = { x, y: ry, w, h: rh };
    card(v, r, k === 'pumpe' ? workColor(v) : undefined);
    const iw = v.compact ? 56 : 84;
    drawTile(v, { x: x + 6, y: ry + 6, w: iw, h: rh - 12 }, ICONS[k]);
    const tx = x + iw + 14;
    const tw = w - iw - 22;
    line(v, v.tr(`h_${k}`), tx, ry + 18, tw, { size: 13.5, weight: 700 });
    const q = (n: number) => (i.hidden ? '?' : unit(v, n, 'kWh', 0));
    // Balken: Endenergie, Umweltwärme
    const thick = rh >= 126 ? 20 : 12;
    const by = ry + 26 + Math.max(0, (rh - 104) / 2 - 8);
    const sc = tw / max;
    const bar = (bx: number, len: number, color: string, yy: number, hh: number) => {
      if (len > 0.5) box(v, { x: bx, y: yy, w: len, h: hh }, { fill: color, stroke: color, radius: 3 });
    };
    if (!i.hidden) {
      const fuel = k === 'gas' ? warnColor(v) : v.th.series[4]!;
      bar(tx, d.end * sc, fuel, by, thick);
      bar(tx + d.end * sc, d.env * sc, coldColor(v), by, thick);
      bar(tx, d.primary * sc, withAlpha(v.th.text, 0.45), by + thick + 5, 8);
    } else box(v, { x: tx, y: by, w: tw, h: thick });
    const end = `${v.tr(k === 'gas' ? 'hGas' : 'hPower')} ${q(d.end)}`;
    const env = d.env > 0 ? ` + ${v.tr('hEnv')} ${q(d.env)}` : '';
    // Wird es zu eng, entfällt die erste Einheit („4286 + Umwelt 10 714 kWh“)
    const both = measure(v, `${end}${env}`, 12) > tw && env ? `${end.replace(/\skWh$/, '')}${env}` : `${end}${env}`;
    line(v, both, tx, ry + rh - 24, tw, { size: 12 });
    line(v, `${v.tr('hPrimary')} ${q(d.primary)}${d.loss > 0 ? ` · ${v.tr('hLoss')} ${q(d.loss)}` : ''}`, tx, ry + rh - 8, tw, { size: 12, color: v.th.muted });
  });
}

export function drawHome(v: View, r: Rect, i: HomeInput): void {
  const h = heatingShown(i);
  const x = r.x + 8;
  const W = r.w - 16;
  let y = r.y + heading(v, v.tr('hTitle', { d: unit(v, i.demand, 'kWh', 0) }), r.w);
  const bottom = r.y + r.h - 6;
  const msg = homeMessage(v, i);
  const max = Math.max(h.gas.end, h.strom.primary, h.gas.primary, h.strom.end, h.pumpe.end + h.pumpe.env);
  const note = v.tr('hAssume', { p: v.fmt.num(i.pfPower, 1), g: v.fmt.num(i.pfGas, 2) });
  const legendText = v.tr('hLegend');
  if (!v.compact) {
    const bh = bannerHeight(v, msg, W);
    const hh = bottom - y - bh - 8;
    const lw = Math.round(W * 0.66);
    const rh = Math.min(150, (hh - 12) / 3);
    rowsFor(v, x, y, lw, rh, i, h, max);
    const rx = x + lw + 14;
    const rw = W - lw - 14;
    let ry = y + 4;
    ry += paragraph(v, legendText, rx, ry, rw, { size: 12.5 }) + 10;
    ry += paragraph(v, note, rx, ry, rw, { size: 12, color: v.th.muted }) + 10;
    text(v, v.tr('hMore'), rx, ry + 14, { size: 12.5, weight: 700 });
    const keys: ImageKey[] = ['fussboden', 'heizkoerper', 'oeltank', 'fernwaerme'];
    const tw = (rw - 8) / 2;
    const th = Math.min(96, (y + hh - ry - 30) / 2);
    if (th >= 48) keys.forEach((k, n) => drawTile(v, { x: rx + (n % 2) * (tw + 8), y: ry + 22 + Math.floor(n / 2) * (th + 8), w: tw, h: th }, k));
    banner(v, x, bottom - bh, W, msg);
  } else {
    const rh = 104;
    rowsFor(v, x, y, W, rh, i, h, max);
    y += 3 * (rh + 6) + 2;
    y += paragraph(v, legendText, x, y, W, { size: 12 }) + 6;
    y += banner(v, x, y, W, msg) + 8;
    y += paragraph(v, note, x, y, W, { size: 12, color: v.th.muted }) + 6;
    if (bottom - y >= 56) {
      const keys: ImageKey[] = ['fussboden', 'heizkoerper', 'fernwaerme'];
      const tw = (W - 16) / 3;
      keys.forEach((k, n) => drawTile(v, { x: x + n * (tw + 8), y, w: tw, h: Math.min(90, bottom - y) }, k));
    }
  }
}
