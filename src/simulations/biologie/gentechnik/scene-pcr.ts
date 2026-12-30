/** Ansicht „Ein PCR-Zyklus“: Thermocycler mit Temperaturkurve, daneben der DNA-Abschnitt. */
import { drawArrowHead, mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { baseColor, chip, complementDna, drawNucleotide, fit, frame, label, measure, paragraph, type DnaBase, type PanelView } from '../../../sim-core/bio';
import { panel, smooth, strandColors, tag } from './common';
import { drawCycler, heatColor } from './devices';
import {
  annealAt, CURVE, extensionAt, grown, PHASES, PHASE_START, phaseAt, PRIMER_F, PRIMER_R, SECONDS, separationAt, TARGET_LENGTH, TEMPERATURE, temperatureAt, TEMPLATE,
  type Phase,
} from './model';

export interface PcrState {
  /** Stelle im Zyklus 0 … 100 */
  t: number;
}

function curveChart(v: PanelView, r: Rect, t: number): void {
  const g = v.g;
  const left = r.x + 38;
  const right = r.x + r.w - 8;
  const top = r.y + 10;
  const bottom = r.y + r.h - 18;
  const X = (x: number) => left + (x / 100) * (right - left);
  const Y = (c: number) => bottom - ((c - 45) / 57) * (bottom - top);
  for (const phase of PHASES) {
    const c = TEMPERATURE[phase];
    g.strokeStyle = v.th.grid;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(left, Y(c));
    g.lineTo(right, Y(c));
    g.stroke();
    label(v, v.hide ? '? °C' : `${c} °C`, left - 5, Y(c), { size: 11, align: 'right', color: v.th.muted });
  }
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(left, top - 4);
  g.lineTo(left, bottom);
  g.lineTo(right, bottom);
  g.stroke();
  const line = (to: number, color: string, width: number): void => {
    g.beginPath();
    g.moveTo(X(0), Y(CURVE[0]![1]));
    for (const [x, c] of CURVE) {
      if (x > to) break;
      g.lineTo(X(x), Y(c));
    }
    g.lineTo(X(to), Y(temperatureAt(to)));
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineJoin = 'round';
    g.stroke();
  };
  line(100, withAlpha(v.th.muted, 0.45), 2);
  line(t, heatColor(v, temperatureAt(t)), 3.2);
  g.beginPath();
  g.arc(X(t), Y(temperatureAt(t)), 6, 0, Math.PI * 2);
  g.fillStyle = heatColor(v, temperatureAt(t));
  g.fill();
  g.strokeStyle = v.th.bg;
  g.lineWidth = 2;
  g.stroke();
  label(v, v.tr('cTime'), right, bottom + 11, { size: 11, align: 'right', color: v.th.muted });
}

/** Schritt als wählbare Taste */
function steps(v: PanelView, r: Rect, t: number): void {
  const gap = 6;
  const w = (r.w - 2 * gap) / 3;
  PHASES.forEach((phase, i) => {
    const q: Rect = { x: r.x + i * (w + gap), y: r.y, w, h: r.h };
    const on = phaseAt(t) === phase;
    const color = heatColor(v, TEMPERATURE[phase]);
    chip(v, q, '', on, color);
    const name = v.tr(`ph_${phase}`);
    label(v, `${i + 1}. ${name}`, q.x + q.w / 2, q.y + q.h * 0.33, { size: fit(v, `${i + 1}. ${name}`, 13.5, q.w - 6, 700), weight: 700, align: 'center' });
    const sub = `${v.hide ? '?' : TEMPERATURE[phase]} °C · ${SECONDS[phase]} s`;
    label(v, sub, q.x + q.w / 2, q.y + q.h * 0.72, { size: fit(v, sub, 12, q.w - 6), align: 'center', color: v.th.muted });
    v.hit(`ph_${phase}`, q, v.hide ? name : `${name}, ${TEMPERATURE[phase]} °C`);
  });
}

function strands(v: PanelView, r: Rect, t: number): void {
  const g = v.g;
  const col = strandColors(v);
  const n = TEMPLATE.length;
  const margin = 24;
  const pitch = Math.min(27, (r.w - 2 * margin) / n);
  const h = Math.max(10, Math.min(pitch * 1.75, (r.h - 62) / 5.7));
  const x0 = r.x + (r.w - n * pitch) / 2;
  const X = (i: number) => x0 + (i + 0.5) * pitch;
  const cy = r.y + r.h / 2 - 8;
  const sep = smooth(separationAt(t));
  const gap = 1.7 * h;
  const yTop = cy - h - sep * (gap / 2 + h);
  const yBot = cy + h + sep * (gap / 2 + h);
  const a = smooth(annealAt(t));
  const e = extensionAt(t);
  const partner = complementDna(TEMPLATE);

  const nt = (base: string, i: number, y: number, dir: 1 | -1, backbone: string, dx = 0, dy = 0, alpha = 1) =>
    drawNucleotide(g, v.th, base as DnaBase, X(i) + dx, y + dy, { pitch, height: h, dir, backbone, alpha });

  // Wärme: rötlicher Schein beim Trennen
  if (temperatureAt(t) > 80) {
    const gr = g.createRadialGradient(r.x + r.w / 2, cy, 10, r.x + r.w / 2, cy, r.w * 0.55);
    gr.addColorStop(0, withAlpha(heatColor(v, 95), 0.13));
    gr.addColorStop(1, withAlpha(heatColor(v, 95), 0));
    g.fillStyle = gr;
    g.fillRect(r.x, r.y, r.w, r.h);
  }

  // freie Nukleotide beim Verlängern
  if (e > 0 && e < 1) {
    const rand = seededRandom(5);
    for (let i = 0; i < 12; i++) {
      const x = r.x + 14 + rand() * (r.w - 28);
      const y = cy + (rand() - 0.5) * gap * 0.35 + (v.still ? 0 : Math.sin(v.time * 1.4 + i) * 3);
      const b = 'ATGC'[i % 4]!;
      g.save();
      g.globalAlpha = 0.55;
      roundRect(g, x - 7, y - 8, 14, 16, 4);
      g.fillStyle = baseColor(v.th, b as DnaBase);
      g.fill();
      g.restore();
      label(v, b, x, y + 0.5, { size: 10.5, weight: 700, align: 'center' });
    }
  }

  const kU = grown('unterNeu', e);
  const kO = grown('obenNeu', e);
  const yUnder = yTop + 2 * h;
  const yOver = yBot - 2 * h;
  // Polymerase sitzt am wachsenden 3′-Ende (hinter den Strängen, damit die Basen lesbar bleiben)
  if (e > 0 && e < 1) {
    const enzyme = v.th.series[2]!;
    for (const [x, y] of [
      [x0 + (PRIMER_R[0] - kU) * pitch, yUnder - h * 0.45],
      [x0 + (PRIMER_F[1] + kO) * pitch, yOver + h * 0.45],
    ] as const) {
      const gr = g.createRadialGradient(x - 8, y - 10, 2, x, y, h * 1.6);
      gr.addColorStop(0, mixColor(enzyme, v.th.bg, 0.45));
      gr.addColorStop(1, mixColor(enzyme, v.th.bg, 0.2));
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(x, y, pitch * 1.6, h * 1.45, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = enzyme;
      g.lineWidth = 2;
      g.stroke();
    }
  }

  // Vorlagen
  for (let i = 0; i < n; i++) {
    nt(TEMPLATE[i]!, i, yTop, 1, col.old);
    nt(partner[i]!, i, yBot, -1, col.old);
  }

  // Primer: erst schwimmen sie frei, dann binden sie
  const free = t >= PHASE_START.anlagern;
  if (free) {
    const dx = (1 - a) * pitch * 2.4;
    const dyR = (1 - a) * (cy - yUnder);
    const dyF = (1 - a) * (cy - yOver);
    for (let i = PRIMER_R[0]; i < PRIMER_R[1]; i++) nt(partner[i]!, i, yUnder, -1, col.primer, -dx, dyR);
    for (let i = PRIMER_F[0]; i < PRIMER_F[1]; i++) nt(TEMPLATE[i]!, i, yOver, 1, col.primer, dx, dyF);
  }

  // Verlängern am 3′-Ende
  if (e > 0) {
    for (let k = 0; k < kU; k++) {
      const i = PRIMER_R[0] - 1 - k;
      nt(partner[i]!, i, yUnder, -1, col.fresh);
    }
    for (let k = 0; k < kO; k++) {
      const i = PRIMER_F[1] + k;
      nt(TEMPLATE[i]!, i, yOver, 1, col.fresh);
    }
  }

  // 5′ und 3′ an allen Enden
  const end = (text: string, x: number, y: number) => label(v, text, x, y, { size: 12.5, weight: 750, align: 'center', halo: true });
  const left = x0 - 11;
  const right = x0 + n * pitch + 11;
  end('5′', left, yTop);
  end('3′', right, yTop);
  end('3′', left, yBot);
  end('5′', right, yBot);
  if (a >= 1) {
    end('5′', x0 + PRIMER_R[1] * pitch + 10, yUnder);
    end('3′', x0 + (PRIMER_R[0] - kU) * pitch - 10, yUnder);
    end('5′', x0 + PRIMER_F[0] * pitch - 10, yOver);
    end('3′', x0 + (PRIMER_F[1] + kO) * pitch + 10, yOver);
  }

  // Namen
  if (a >= 1 && e === 0) {
    tag(v, 'Primer', x0 + ((PRIMER_R[0] + PRIMER_R[1]) / 2) * pitch, yUnder + h * 1.05, col.primer, r.x, r.x + r.w);
    tag(v, 'Primer', x0 + ((PRIMER_F[0] + PRIMER_F[1]) / 2) * pitch, yOver - h * 1.05, col.primer, r.x, r.x + r.w);
  }
  if (e > 0.1 && e < 1) tag(v, 'Polymerase', x0 + (PRIMER_R[0] - kU) * pitch, cy, v.th.series[2]!, r.x, r.x + r.w);

  // Klammer: der Abschnitt zwischen den Primern
  const bx0 = x0 + PRIMER_F[0] * pitch;
  const bx1 = x0 + PRIMER_R[1] * pitch;
  const by = Math.min(r.y + r.h - 20, yBot + h * 0.75);
  g.strokeStyle = v.th.muted;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(bx0, by - 5);
  g.lineTo(bx0, by);
  g.lineTo(bx1, by);
  g.lineTo(bx1, by - 5);
  g.stroke();
  const t2 = v.tr('pTarget', { n: TARGET_LENGTH });
  label(v, t2, (bx0 + bx1) / 2, by + 11, { size: fit(v, t2, 12.5, r.w - 8), align: 'center', color: v.th.muted });
  // Leserichtung der neuen Stränge
  if (e >= 1) {
    for (const [x, y, d] of [
      [x0 + 1.4 * pitch, yUnder, -1],
      [x0 + (n - 1.4) * pitch, yOver, 1],
    ] as const) {
      g.strokeStyle = col.fresh;
      g.fillStyle = col.fresh;
      g.lineWidth = 2;
      drawArrowHead(g, x, y, d > 0 ? 0 : Math.PI, 0);
    }
  }
}

export function drawPcr(v: PanelView, r: Rect, s: PcrState): void {
  const { pad, gap, narrow } = frame(r);
  const temp = temperatureAt(s.t);
  const phase: Phase = phaseAt(s.t);
  const stepText = v.tr(`ph_${phase}`);
  const dna: Rect = narrow
    ? { x: pad, y: pad + 176 + gap, w: r.w - 2 * pad, h: r.h - 2 * pad - 176 - gap }
    : { x: pad + 254 + gap, y: pad, w: r.w - 2 * pad - 254 - gap, h: r.h - 2 * pad };
  const dev: Rect = narrow ? { x: pad, y: pad, w: r.w - 2 * pad, h: 176 } : { x: pad, y: pad, w: 254, h: r.h - 2 * pad };

  const a = panel(v, dev, 'Thermocycler', heatColor(v, temp));
  if (narrow) {
    const w = a.w * 0.47;
    drawCycler(v, { x: a.x, y: a.y, w, h: a.h }, temp, stepText);
    curveChart(v, { x: a.x + w + 6, y: a.y, w: a.w - w - 6, h: a.h }, s.t);
  } else {
    const h = a.h * 0.5;
    drawCycler(v, { x: a.x, y: a.y, w: a.w, h }, temp, stepText);
    curveChart(v, { x: a.x, y: a.y + h + 14, w: a.w, h: a.h - h - 18 }, s.t);
  }

  const d = panel(v, dna, v.tr('pDna'), v.th.series[4]!);
  steps(v, { x: d.x, y: d.y, w: d.w, h: 44 }, s.t);
  const text = v.tr(`px_${phase}`);
  const textH = narrow ? 66 : 48;
  strands(v, { x: d.x, y: d.y + 50, w: d.w, h: d.h - 50 - textH }, s.t);
  const tw = Math.min(d.w, measure(v, text, 13.5) + 2);
  paragraph(v, text, d.x + (d.w - tw) / 2, d.y + d.h - textH + 6, tw, { size: 13.5, maxH: textH - 4 });
}
