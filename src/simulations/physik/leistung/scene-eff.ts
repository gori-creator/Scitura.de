/** Ansicht „Wirkungsgrad“: Energieflussbild eines Geräts oder einer Kette, Vergleich und Bilanz. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, box, foot, footRect, layout, measure, nf, paragraph, table, tag, text, type Params, type View } from './common';
import { chain, chainEta, EFFICIENCY, efficiencySplit, roundedSplit, type ChainEnd, type ChainStage, type EffId } from './physics';
import { drawTile, type ImageKey } from './tiles';

const PHOTO: Record<EffId, ImageKey> = { gluehlampe: 'bulb', led: 'ledlamp', motor: 'motor', auto: 'car', kohle: 'coalplant', solar: 'solarpanel', mensch: 'ergometer' };
const NETZ_PHOTO: ImageKey = 'pylon';

const useName = (v: View, id: EffId): string => (v.lang === 'de' ? EFFICIENCY[id].useDe : EFFICIENCY[id].useEn);
const num1 = (v: View, x: number): string => (v.veiled ? '?' : nf(v, x, 1));

/** Ein Gerät: breites Band herein, Nutzen geradeaus, Wärme nach unten. */
function sankey(v: View, r: Rect, p: Params, ride: number): void {
  const g = v.g;
  const th = v.th;
  const id = p.eff as EffId;
  const e = EFFICIENCY[id];
  const sp = roundedSplit(p.pin, efficiencySplit(id, p.pin).use, 1);
  box(v, r);
  const pw = Math.round(Math.min(r.w * 0.2, r.h * 0.55));
  drawTile(v, { x: r.x + 6, y: r.y + (r.h - pw * 1.2) / 2, w: pw, h: pw * 1.2 }, PHOTO[id]);
  const x0 = r.x + pw + 16;
  const x1 = r.x + r.w - 14;
  const xm = x0 + (x1 - x0) * 0.28;
  const full = Math.min(r.h * (v.compact ? 0.4 : 0.46), 150);
  const top = r.y + (v.compact ? 46 : 34);
  const wu = full * e.eta;
  const wl = full - wu;
  g.fillStyle = withAlpha(th.series[0]!, 0.45 + 0.12 * Math.sin(ride * 2));
  g.fillRect(x0, top, xm - x0, full);
  g.fillStyle = withAlpha(th.series[2]!, 0.75);
  g.beginPath();
  g.moveTo(xm, top);
  g.lineTo(x1 - 16, top);
  g.lineTo(x1, top + wu / 2);
  g.lineTo(x1 - 16, top + wu);
  g.lineTo(xm, top + wu);
  g.closePath();
  g.fill();
  const bottom = r.y + r.h - 26;
  const xd = xm + (x1 - xm) * 0.4;
  g.fillStyle = withAlpha(th.series[3]!, 0.7);
  g.beginPath();
  g.moveTo(xm, top + wu);
  g.quadraticCurveTo(xd + wl, top + wu, xd + wl, bottom);
  g.lineTo(xd, bottom);
  g.quadraticCurveTo(xd, top + full, xm, top + full);
  g.closePath();
  g.fill();
  text(v, v.tr('wIn', { P: nf(v, p.pin) }), x0, r.y + 22, { size: 13, weight: 700 });
  text(v, v.tr('wUse', { kind: useName(v, id), u: v.veiled ? '?' : nf(v, sp.use, 1) }), x1, r.y + (v.compact ? 38 : 22), { size: 13, weight: 700, color: th.series[2]!, align: 'right' });
  text(v, v.tr('wLoss', { l: num1(v, sp.loss) }), Math.min(x1, xd + wl + 8), r.y + r.h - 8, { size: 13, weight: 700, color: th.series[3]!, align: xd + wl + 160 > x1 ? 'right' : 'left' });
  if (!v.compact) tag(v, `η = ${v.veiled ? '?' : nf(v, e.eta * 100)}\u00a0%`, x0 + (xm - x0) / 2, top + full / 2, th.text, r);
  else text(v, `η = ${v.veiled ? '?' : nf(v, e.eta * 100)}\u00a0%`, x0 + 4, top + full + 18, { size: 13, weight: 700 });
}

export const stageName = (v: View, id: ChainStage['id']): string => v.tr(`stage_${id}`);

/** Kette aus drei Stufen: was kommt an, was wird an jeder Stufe zu Wärme? */
function chainScene(v: View, r: Rect, p: Params, ride: number): void {
  const th = v.th;
  const stages = chain(p.ke as ChainEnd, p.pin);
  box(v, r);
  const n = stages.length;
  const gap = 8;
  const bw = (r.w - 16 - (n - 1) * gap) / n;
  const photoH = Math.min(r.h * 0.4, 110);
  const flowTop = r.y + 6 + photoH + 40;
  const maxH = Math.max(14, r.y + r.h - flowTop - 42);
  stages.forEach((s, i) => {
    const x = r.x + 8 + i * (bw + gap);
    const key: ImageKey = s.id === 'netz' ? NETZ_PHOTO : PHOTO[s.id];
    drawTile(v, { x, y: r.y + 6, w: bw, h: photoH }, key);
    const name = `${stageName(v, s.id)}: ${v.veiled ? '?' : nf(v, s.eta * 100)}\u00a0%`;
    paragraph(v, name, x, r.y + 8 + photoH, bw, { size: 12, weight: 700, align: 'center' });
    const h = Math.max(3, (maxH * s.output) / p.pin);
    const loss = Math.max(0, (maxH * (s.input - s.output)) / p.pin);
    const base = flowTop + maxH;
    if (v.veiled) {
      // im Aufgabenmodus verraten die Höhen nichts
      box(v, { x: x + bw * 0.2, y: base - maxH * 0.6, w: bw * 0.6, h: maxH * 0.6 }, { dash: [4, 4] });
      text(v, '?', x + bw / 2, base - maxH * 0.3, { size: 16, weight: 700, color: th.muted, align: 'center', base: 'middle' });
    }
    // unten: was ankommt (grün), darüber der Verlust dieser Stufe (Wärme)
    v.g.fillStyle = withAlpha(th.series[2]!, 0.8);
    if (!v.veiled) v.g.fillRect(x + bw * 0.2, base - h, bw * 0.6, h);
    v.g.fillStyle = withAlpha(th.series[3]!, 0.65 + 0.1 * Math.sin(ride * 3 + i));
    if (!v.veiled) v.g.fillRect(x + bw * 0.2, base - h - loss, bw * 0.6, loss);
    text(v, `${num1(v, s.output)}\u00a0W`, x + bw / 2, base + 17, { size: 13, weight: 700, align: 'center' });
    if (i < n - 1) arrow(v, x + bw * 0.82, base - 8, x + bw + gap + bw * 0.18, base - 8, th.muted, 2);
  });
  const note = v.tr('chainIn', { P: nf(v, p.pin) });
  text(v, note, r.x + 8, r.y + r.h - 4, { size: 12, color: th.muted });
}

/** Wirkungsgrade aller Geräte als Balken. */
function comparison(v: View, r: Rect, p: Params): void {
  box(v, r);
  const ids = Object.keys(EFFICIENCY) as EffId[];
  const step = (r.h - 8) / ids.length;
  const size = 12;
  const labW = Math.max(...ids.map((id) => measure(v, v.tr(`eff_${id}`), size, 700))) + 8;
  const room = r.w - labW - 16 - measure(v, '90\u00a0%', size, 700) - 8;
  const active = p.wk === 'kette' ? (p.ke as EffId) : (p.eff as EffId);
  ids.forEach((id, i) => {
    const y = r.y + 4 + i * step + step / 2;
    const on = id === active || (p.wk === 'kette' && id === 'kohle');
    text(v, v.tr(`eff_${id}`), r.x + 8, y, { size, weight: on ? 700 : 500, color: on ? v.th.series[2]! : v.th.text, base: 'middle' });
    const w = Math.max(2, room * EFFICIENCY[id].eta);
    v.g.fillStyle = on ? v.th.series[2]! : withAlpha(v.th.muted, 0.45);
    v.g.fillRect(r.x + 8 + labW, y - Math.min(6, step / 2 - 2), w, Math.min(12, step - 4));
    text(v, `${nf(v, EFFICIENCY[id].eta * 100)}\u00a0%`, r.x + 12 + labW + w, y, { size, weight: on ? 700 : 500, base: 'middle' });
  });
}

export function drawWirkung(v: View, r: Rect, p: Params, ride: number): void {
  const isChain = p.wk === 'kette';
  const lay = layout(v, r, v.compact ? { a: 0.3, b: 0.23 } : { a: 0.45 });
  if (isChain) chainScene(v, lay.a, p, ride);
  else sankey(v, lay.a, p, ride);
  comparison(v, lay.b, p);
  if (isChain) {
    const stages = chain(p.ke as ChainEnd, p.pin);
    const lastOut = Math.round(stages[stages.length - 1]!.output * 10) / 10;
    let prev = p.pin;
    const rows = stages.map((s) => {
      // gerundete Werte so, dass Eingang = Ausgang + Verlust in jeder Zeile aufgeht
      const sp = roundedSplit(prev, s.output, 1);
      prev = sp.use;
      return { cells: [stageName(v, s.id), num1(v, sp.input), num1(v, sp.use), num1(v, sp.loss)] };
    });
    rows.push({ cells: [v.tr('total'), num1(v, p.pin), num1(v, lastOut), num1(v, p.pin - lastOut)], active: true } as (typeof rows)[number]);
    const used = table(v, lay.t, { head: [v.tr('col_stage'), v.tr('col_in'), v.tr('col_out'), v.tr('col_heat')], rows });
    const total = chainEta(stages);
    foot(
      v,
      footRect(v, lay, used),
      v.veiled ? v.tr('msg_chain_hidden') : v.tr('msg_chain', { list: stages.map((s) => nf(v, s.eta, 2)).join(' · '), e: nf(v, total * 100, 1) }),
      ['coalplant', NETZ_PHOTO, PHOTO[p.ke as ChainEnd]],
    );
  } else {
    const id = p.eff as EffId;
    const sp = roundedSplit(p.pin, efficiencySplit(id, p.pin).use, 1);
    const pct = (x: number) => (v.veiled ? '?' : nf(v, (x / sp.input) * 100, 0));
    const used = table(v, lay.t, {
      head: [v.tr('col_part'), 'W', '%'],
      rows: [
        { cells: [v.tr('row_in'), nf(v, sp.input, 1), '100'] },
        { cells: [`${v.tr('row_use')} (${useName(v, id)})`, num1(v, sp.use), pct(sp.use)], active: true },
        { cells: [v.tr('row_heat'), num1(v, sp.loss), pct(sp.loss)] },
      ],
    });
    foot(v, footRect(v, lay, used), v.tr('msg_eff'), [PHOTO[id], 'meter']);
  }
}
