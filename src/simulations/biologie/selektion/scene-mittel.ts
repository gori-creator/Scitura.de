/** Ansicht „Antibiotikum“: Bakterien in der Schale vor, während und nach der Behandlung. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fluidCard, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { drawCell } from './draw';
import { CELLS, dish, type Phase } from './model';

interface Cell {
  x: number;
  y: number;
  rot: number;
}
/** Plätze im Einheitskreis (Sonnenblumenmuster, leicht verschoben) */
const PLACES: readonly Cell[] = (() => {
  const rnd = seededRandom(12);
  return Array.from({ length: CELLS }, (_, i) => {
    const q = Math.sqrt((i + 0.6) / CELLS) * 0.94;
    const a = i * 2.39996;
    return { x: q * Math.cos(a) + (rnd() - 0.5) * 0.035, y: q * Math.sin(a) + (rnd() - 0.5) * 0.035, rot: rnd() * Math.PI };
  });
})();
/** Plätze der resistenten Zellen: fest, weit verteilt */
const RESISTANT: readonly number[] = [37, 96, 141, 62, 118, 15, 153, 80, 129, 49];

export interface DishState {
  res: number;
  drug: boolean;
  /** 0…3: Phase und Fortschritt darin */
  pos: number;
}

export function resistantPlaces(n: number): number[] {
  return RESISTANT.slice(0, n);
}

/** Reihenfolge, in der freie Plätze nach der Behandlung wieder besiedelt werden */
function regrowth(res: readonly number[]): number[] {
  return PLACES.map((c, i) => ({ i, d: Math.min(...res.map((k) => Math.hypot(PLACES[k]!.x - c.x, PLACES[k]!.y - c.y))) }))
    .sort((a, b) => a.d - b.d)
    .map((e) => e.i);
}

export function drawDishView(v: PanelView, r: Rect, s: DishState): void {
  const { narrow, pad, gap, inner } = frame(r);
  const g = v.g;
  const W = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const w1 = narrow ? W : Math.round((W - gap) * 0.56);
  const h1 = narrow ? Math.round((H - gap) * 0.5) : H;
  const box: Rect = { x: pad, y: pad, w: w1, h: h1 };
  const phase = Math.min(3, Math.floor(s.pos) + 1) as Phase;
  const u = Math.min(1, s.pos - (phase - 1));
  const cS = v.th.series[0]!;
  const cR = v.th.series[1]!;
  const res = resistantPlaces(s.res);
  const setR = new Set(res);
  fluidCard(v, box, () => {
    const R = Math.min(box.w * (narrow ? 0.36 : 0.41), box.h * 0.46);
    const cx = box.x + box.w - R - (narrow ? 14 : 16);
    const cy = box.y + box.h * 0.5;
    // Schale mit Lupe
    const img = v.image('dish');
    const pw = narrow ? box.w * 0.27 : box.w * 0.27;
    const px = box.x + 10;
    const py = box.y + box.h - pw * 0.85 - 12;
    if (img) g.drawImage(img, px, py, pw, (pw * img.height) / img.width);
    else {
      g.fillStyle = '#c9b57c';
      g.strokeStyle = v.th.axis;
      g.beginPath();
      g.ellipse(px + pw / 2, py + pw * 0.4, pw / 2, pw * 0.38, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    const [mx, my] = [px + pw * 0.62, py + pw * 0.34];
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.45);
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(mx, my, 8, 0, Math.PI * 2);
    g.moveTo(mx, my - 8);
    g.lineTo(cx - R * 0.72, cy - R * 0.7);
    g.moveTo(mx + 5, my + 7);
    g.lineTo(cx - R * 0.62, cy + R * 0.79);
    g.stroke();
    // Nährboden
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.fillStyle = v.th.dark ? '#4b4128' : '#f1e6c4';
    g.fill();
    if (s.drug && phase === 2) {
      g.fillStyle = withAlpha(v.th.series[5]!, 0.2 * Math.min(1, u * 3));
      g.fill();
    }
    g.lineWidth = 5;
    g.strokeStyle = v.th.dark ? '#6f7d90' : '#b7c4d3';
    g.stroke();
    g.restore();
    const rad = R * 0.062;
    const cell = (i: number, color: string, ring: boolean, dead = 0, k = 1) => {
      const c = PLACES[i]!;
      const wob = v.still ? 0 : Math.sin(v.time * 1.7 + i) * 0.05 * (1 - dead);
      drawCell(g, cx + c.x * R * 0.96, cy + c.y * R * 0.96, rad * k, c.rot + wob, color, ring, dead);
    };
    if (!s.drug || phase === 1) PLACES.forEach((_, i) => cell(i, setR.has(i) ? cR : cS, setR.has(i)));
    else if (phase === 2) PLACES.forEach((_, i) => (setR.has(i) ? cell(i, cR, true) : cell(i, cS, false, Math.max(0, Math.min(1, u * 1.7 - 0.25 - ((i * 37) % 40) / 100)))));
    else if (s.res > 0) {
      const order = regrowth(res);
      const n = s.res + (CELLS - s.res) * Math.min(1, u * 1.15);
      order.forEach((i, k) => {
        if (k < n) cell(i, cR, true, 0, Math.min(1, 0.4 + (n - k) * 0.2));
      });
    }
    // Legende oben links
    const ly = box.y + 17;
    drawCell(g, box.x + 20, ly, 7, 0, cS, false);
    label(v, v.tr('sens'), box.x + 33, ly, { size: 12.5, weight: 600, halo: true });
    drawCell(g, box.x + 20, ly + 21, 7, 0, cR, true);
    label(v, v.tr('resis'), box.x + 33, ly + 21, { size: 12.5, weight: 600, halo: true });
  });
  const info: Rect = narrow ? { x: pad, y: pad + h1 + gap, w: W, h: H - h1 - gap } : { x: pad + w1 + gap, y: pad, w: W - w1 - gap, h: H };
  const accent = v.th.series[1]!;
  card(v, info, accent);
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    let y = cardTitle(v, info, v.tr(`ph_${phase}`), accent);
    const cw = (w - 12) / 3;
    for (let k = 1; k <= 3; k++) {
      const b: Rect = { x: x + (k - 1) * (cw + 6), y, w: cw, h: 28 };
      chip(v, b, v.tr(`phS_${k}`), k === phase, accent, 13);
      v.hit(`p_${k}`, b, v.tr(`ph_${k}`));
    }
    y += 38;
    const hw = (w - 6) / 2;
    ([true, false] as const).forEach((on, k) => {
      const b: Rect = { x: x + k * (hw + 6), y, w: hw, h: 26 };
      chip(v, b, v.tr(on ? 'drugOn' : 'drugOff'), on === s.drug, v.th.series[5]!, 12.5);
      v.hit(on ? 'd_ja' : 'd_nein', b, v.tr(on ? 'drugOn' : 'drugOff'));
    });
    y += 38;
    const key = v.hide ? 'dishAsk' : !s.drug && phase > 1 ? `dn_${phase}` : phase === 1 ? (s.res ? 'dt_1' : 'dt_1x') : s.res ? `dt_${phase}` : `dt_${phase}x`;
    y += paragraph(v, v.tr(key, { n: s.res }), x, y, w, { size: 13.5, maxH: info.y + info.h - y - (narrow ? 62 : 158) }) + 10;
    // Anteil resistenter Zellen vor und nach der Behandlung
    const rows = narrow ? ([1, 3] as const) : ([1, 2, 3] as const);
    const bh = narrow ? 17 : 22;
    let by = info.y + info.h - rows.length * (bh + (narrow ? 8 : 24)) - 8;
    for (const ph of rows) {
      const d = dish(s.res, s.drug, ph);
      const all = d.res + d.sens;
      const share = all ? d.res / all : 0;
      const name = v.tr(ph === 1 ? 'before' : ph === 2 ? 'during' : 'after');
      const known = !v.hide && phase >= ph;
      const val = !known ? '?' : all === 0 ? v.tr('noneLeft') : `${v.fmt.num(share * 100, share > 0 && share < 0.1 ? 1 : 0)} %`;
      const lx = narrow ? x + 112 : x;
      if (narrow) label(v, name, x, by + bh / 2, { size: 12.5 });
      else label(v, name, x, by - 9, { size: 12.5, color: v.th.muted });
      const bw = narrow ? w - 112 - 58 : w - 66;
      roundRect(g, lx, by, bw, bh, 6);
      g.save();
      g.clip();
      g.fillStyle = withAlpha(v.th.text, 0.08);
      g.fillRect(lx, by, bw, bh);
      // Balken so lang, wie Zellen leben
      const alive = known ? (bw * all) / CELLS : 0;
      g.fillStyle = withAlpha(cS, 0.55);
      g.fillRect(lx, by, alive, bh);
      if (known && share > 0) {
        g.fillStyle = cR;
        g.fillRect(lx, by, Math.max(3, alive * share), bh);
      }
      g.restore();
      label(v, val, x + w, by + bh / 2, { size: 13.5, weight: 700, align: 'right' });
      by += bh + (narrow ? 8 : 24);
    }
  });
}
