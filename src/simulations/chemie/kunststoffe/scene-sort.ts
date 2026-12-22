/**
 * Ansicht „Versuch“: Ein Gemisch aus PP-, PE-HD-, PS- und PET-Schnipseln wird
 * in Trennflüssigkeiten nacheinander getrennt (Schwimm-Sink-Verfahren wie in
 * Sortieranlagen). Ohne Spülmittel haften Luftblasen an einzelnen Schnipseln
 * und verunreinigen die Fraktionen. Rechts Fraktionen mit Masse und Reinheit.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawBeaker } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, label, measure, paragraph, table, type View } from './common';
import { CHIP_MASS, CHIPS_PER, chipDepth, hash, MIX, PLASTIC, purity, SEQUENCES, separate, STANDARD, type Chip, type SequenceId } from './model';
import { drawChip } from './scene-identify';

/** Dauer eines Trennschritts (s) */
export const STAGE_TIME = 10;
/** Zeit, nach der die Teile abgeschöpft sind (s nach Beginn des Schritts) */
const SKIM = 7;

export interface SortView {
  seq: SequenceId;
  wetting: boolean;
  /** Zeit seit dem Start (s) */
  t: number;
  numbers: boolean;
  simple: boolean;
}

/** Gesamtdauer einer Trennfolge (s) */
export function sortDuration(seq: SequenceId): number {
  return SEQUENCES[seq].length * STAGE_TIME;
}

export function drawSort(v: View, r: Rect, s: SortView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.6);
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.round(r.h * 0.5) : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawLab(v, left, s));
  clipTo(v, right, () => drawFractions(v, right, s));
}

const chipRho = (c: Chip) => (c.bubble ? 0.6 : PLASTIC[c.id].rho);

function drawLab(v: View, r: Rect, s: SortView): void {
  const g = v.g;
  card(v, r, v.th.series[2]);
  const y0 = cardTitle(v, r, v.tr('sortTitle'), v.th.series[2]);
  const st = SEQUENCES[s.seq];
  const res = separate(s.seq, s.wetting);
  const inner: Rect = { x: r.x + 12, y: y0 + 2, w: r.w - 24, h: r.y + r.h - y0 - 26 };
  const slot = inner.w / Math.max(2, st.length);
  const bh = Math.min(inner.h * 0.56, (slot - 24) / 0.78, 220);
  if (bh <= 0) return;
  const floor = inner.y + bh + 8;
  st.forEach((stage, i) => {
    const cx = inner.x + slot * (i + 0.5);
    const rhoL = STANDARD[stage.liquid].rho;
    const tint = stage.liquid === 'salz' ? withAlpha(v.th.series[0]!, 0.22) : stage.liquid === 'ethanol' ? withAlpha(v.th.series[4]!, 0.16) : withAlpha(v.th.series[0]!, 0.12);
    drawBeaker(g, { x: cx, y: floor, h: bh, theme: v.th, level: 0.85, liquid: tint, marks: false });
    const surface = floor - bh * 0.8 * 0.85;
    const hw = bh * 0.39 - 8;
    const local = s.t - i * STAGE_TIME;
    const chips = res.stages[i]!.input;
    if (local >= 0) {
      chips.forEach((c, k) => {
        const d = chipDepth(chipRho(c), rhoL, local, 0.4);
        // nach dem Abschöpfen sind die Teile aus dem Becher
        if (local >= SKIM) return;
        const x = cx - hw + 6 + hash(k * 17 + i * 5) * (2 * hw - 12);
        const y = surface - 2 + (floor - 10 - surface + 2) * d + (d > 0 && d < 1 ? Math.sin(k) * 3 : 0);
        drawChip(v, x, y, 11, c.id, (hash(k * 3) - 0.5) * 1.2, false);
        if (c.bubble) {
          g.save();
          g.strokeStyle = withAlpha('#ffffff', 0.9);
          g.lineWidth = 1.2;
          g.beginPath();
          g.arc(x + 6, y - 4, 3, 0, Math.PI * 2);
          g.stroke();
          g.restore();
        }
      });
    }
    label(v, `${i + 1}. ${v.tr(`liq_${stage.liquid}`)}`, cx, floor + 12, { size: 11, align: 'center', weight: 600, color: v.th.muted });
    if (!s.simple) label(v, `ρ = ${v.fmt.fixed(rhoL, 2)} g/cm³`, cx, floor + 25, { size: 10.5, align: 'center', color: v.th.muted });
    // Schalen: oben schwimmend, unten gesunken
    const dishY = floor + 52;
    for (const fl of [true, false]) {
      const dw = Math.min(slot * 0.21, 52);
      const dx = cx + (fl ? -1 : 1) * (dw + 4);
      const next = st.findIndex((n) => n.from === i && n.fromFloat === fl);
      const shown = local >= SKIM;
      const part = fl ? res.stages[i]!.float : res.stages[i]!.sink;
      g.save();
      g.strokeStyle = withAlpha(v.th.axis, 0.7);
      g.lineWidth = 1.5;
      g.beginPath();
      g.ellipse(dx, dishY, dw, 10, 0, 0, Math.PI);
      g.stroke();
      g.restore();
      label(v, v.tr(fl ? 'dishFloat' : 'dishSink'), dx, dishY + 22, { size: 10, align: 'center', color: v.th.muted });
      if (shown && next < 0) {
        // Häufchen in der Schale: Reihen von unten nach oben
        const per = Math.max(3, Math.floor((dw * 2 - 10) / 9));
        part.forEach((c, k) => drawChip(v, dx - ((per - 1) * 9) / 2 + (k % per) * 9 + (Math.floor(k / per) % 2) * 3, dishY + 3 - Math.floor(k / per) * 6, 10, c.id, (hash(k) - 0.5) * 0.8, false));
      } else if (next >= 0 && shown && part.length) {
        label(v, dw < 44 ? `→ ${next + 1}` : v.tr('toStage', { n: next + 1 }), dx, dishY - 6, { size: 10.5, align: 'center', color: v.th.series[2], weight: 650 });
      }
    }
  });
  // Legende der Schnipsel
  const ly = r.y + r.h - 36;
  const lw = Math.min(110, (r.w - 28) / MIX.length);
  MIX.forEach((id, i) => {
    const lx = r.x + 14 + i * lw;
    drawChip(v, lx + 7, ly, 12, id, 0, false);
    label(v, PLASTIC[id].short, lx + 18, ly, { size: 11, color: v.th.text });
  });
  const end = st.length * STAGE_TIME;
  label(v, v.tr('sortClock', { t: v.fmt.num(Math.min(s.t, end), 0) }), r.x + 14, r.y + r.h - 12, { size: 11.5, color: v.th.muted });
  if (!s.wetting) label(v, v.tr('bubbleNote'), r.x + r.w - 14, r.y + r.h - 12, { size: 11, align: 'right', color: v.th.series[1] });
}

function drawFractions(v: View, r: Rect, s: SortView): void {
  card(v, r, v.th.series[4]);
  let y = cardTitle(v, r, v.tr('fracTitle'), v.th.series[4]);
  const res = separate(s.seq, s.wetting);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const done = (stage: number) => s.t >= stage * STAGE_TIME + SKIM;
  const rows = res.fractions.map((f) => {
    const names = MIX.filter((id) => f.chips.some((c) => c.id === id)).map((id) => PLASTIC[id].short);
    const pu = purity(f.chips);
    const where = `${f.stage + 1}. ${v.tr(f.float ? 'dishFloat' : 'dishSink')}`;
    if (!done(f.stage)) return [where, '…', '', ''];
    return [where, names.join(', '), `${v.fmt.num(f.chips.length * CHIP_MASS, 1)} g`, names.length === 1 ? '100 %' : `${v.fmt.num(pu.share * 100, 0)} % ${PLASTIC[pu.id].short}`];
  });
  const head = s.simple ? [v.tr('colFrac'), v.tr('colContent')] : [v.tr('colFrac'), v.tr('colContent'), v.tr('colMass'), v.tr('colPure')];
  // Spaltenbreiten nach Inhalt (sonst „2. obenPP“ und „MasseReinheit“ ohne Abstand)
  const colW = (i: number) => Math.max(measure(v, head[i]!, 11.5, 650), ...rows.map((rw) => measure(v, rw[i]!, 11.5))) + 12;
  const c1 = Math.max(0.2, colW(0) / w);
  const cols = s.simple ? [0, Math.max(0.3, c1)] : [0, c1, Math.min(0.64, 1 - (colW(2) + colW(3)) / w), Math.min(0.8, 1 - colW(3) / w)];
  const body = s.simple ? rows.map((rw) => rw.slice(0, 2)) : rows;
  y += table(v, x0, y + 2, w, cols, head, body, { size: 11.5, rowH: 22, align: s.simple ? ['left', 'left'] : ['left', 'left', 'right', 'right'] }) + 12;
  const pureAll = res.fractions.every((f) => MIX.filter((id) => f.chips.some((c) => c.id === id)).length === 1);
  const finished = s.t >= sortDuration(s.seq);
  if (finished) {
    label(v, v.tr(pureAll ? 'sortPure' : 'sortMixed', { n: res.fractions.length }), x0, y + 4, { size: 12.5, weight: 650, color: pureAll ? v.th.series[2] : v.th.series[1] });
    y += 22;
  }
  if (s.numbers && !s.simple) {
    y += paragraph(v, v.tr('sortMass', { m: v.fmt.num(MIX.length * CHIPS_PER * CHIP_MASS, 0) }), x0, y, w, { size: 11.5, maxLines: 2 }) + 4;
  }
  const rule = !s.wetting ? 'sortBubbles' : s.seq === 'wasser' ? 'sortWaterOnly' : s.seq === 'ws' ? 'sortWs' : 'sortEws';
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.12 : 0.06);
  const ph = Math.min(r.y + r.h - y - 8, 90);
  if (ph > 30) {
    roundRect(g, x0 - 4, y - 2, w + 8, ph, 6);
    g.fill();
  }
  g.restore();
  paragraph(v, v.tr(rule), x0 + 2, y + 2, w - 4, { size: 11.5, color: v.th.muted, maxLines: Math.floor((r.y + r.h - y - 8) / 17), whole: true });
}
