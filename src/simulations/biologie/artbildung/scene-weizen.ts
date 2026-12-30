/** Ansicht „Weizen“: Ähren und Chromosomensätze, Kreuzung und Verdopplung Schritt für Schritt. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chip, clipTo, fit, frame, label, measure, paragraph, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { drawEar, type Ear } from './art-small';
import { BASE_N, chromosomeCount, fertile, formula, PLANTS, WHEAT, WHEAT_STEPS, type Genome, type Plant } from './model';

export interface WheatState {
  step: number;
  /** Einblendung des Ergebnisses 0 … 1 */
  t: number;
}

const genomeColor = (v: PanelView, g: Genome): string => v.th.series[g === 'A' ? 0 : g === 'B' ? 3 : 4]!;
const EAR: Record<Plant['id'], Ear> = { einkorn: 'einkorn', wildgras: 'wildgras', ab: 'einkorn', emmer: 'emmer', ziegengras: 'ziegengras', abd: 'emmer', weizen: 'weizen' };
/** Längen der sieben Chromosomen (Modell) */
const LENGTHS = [1, 0.94, 0.89, 0.84, 0.78, 0.72, 0.66];

function chromosome(v: PanelView, x: number, y: number, len: number, w: number, color: string): void {
  const g = v.g;
  const top = y - len / 2;
  const waist = top + len * 0.42;
  const half = w / 2;
  g.beginPath();
  g.moveTo(x - half, top + half);
  g.arc(x, top + half, half, Math.PI, 0);
  g.bezierCurveTo(x + half, waist - w * 0.6, x + half * 0.45, waist - 1, x + half * 0.45, waist);
  g.bezierCurveTo(x + half * 0.45, waist + 1, x + half, waist + w * 0.6, x + half, top + len - half);
  g.arc(x, top + len - half, half, 0, Math.PI);
  g.bezierCurveTo(x - half, waist + w * 0.6, x - half * 0.45, waist + 1, x - half * 0.45, waist);
  g.bezierCurveTo(x - half * 0.45, waist - 1, x - half, waist - w * 0.6, x - half, top + half);
  g.closePath();
  const gr = g.createLinearGradient(x - half, 0, x + half, 0);
  gr.addColorStop(0, mixColor(color, '#ffffff', 0.45));
  gr.addColorStop(0.45, color);
  gr.addColorStop(1, mixColor(color, '#000000', 0.3));
  g.fillStyle = gr;
  g.fill();
}

/** Chromosomensätze als Reihen: je Genom sieben Plätze, einfach oder als Paar */
export function sets(v: PanelView, p: Plant, r: Rect, rings = true): void {
  const g = v.g;
  const rows = p.genomes.length;
  const labelW = 17;
  const cell = Math.min(34, (r.w - labelW) / BASE_N);
  const rowH = Math.min(58, r.h / rows);
  const x0 = r.x + (r.w - labelW - cell * BASE_N) / 2 + labelW;
  const y0 = r.y + (r.h - rowH * rows) / 2;
  const cw = Math.max(3.4, Math.min(7.5, cell * 0.28));
  p.genomes.forEach((set, row) => {
    const cy = y0 + rowH * (row + 0.5);
    const color = genomeColor(v, set.genome);
    roundRect(g, x0 - labelW, cy - rowH / 2 + 2, labelW + cell * BASE_N, rowH - 4, 8);
    g.fillStyle = withAlpha(color, v.th.dark ? 0.14 : 0.08);
    g.fill();
    label(v, set.genome, x0 - labelW + 9, cy, { size: 13, weight: 800, align: 'center', color: mixColor(color, v.th.text, 0.25) });
    for (let i = 0; i < BASE_N; i++) {
      const cx = x0 + cell * (i + 0.5);
      const len = (rowH - 10) * LENGTHS[i]!;
      if (set.copies === 2) {
        chromosome(v, cx - cw * 0.62, cy, len, cw, color);
        chromosome(v, cx + cw * 0.62, cy, len, cw, color);
      } else {
        chromosome(v, cx, cy, len, cw, color);
        if (!rings) continue;
        // ohne Partner: gestrichelter Platz daneben
        g.save();
        g.strokeStyle = withAlpha(v.th.series[1]!, 0.85);
        g.lineWidth = 1.2;
        g.setLineDash([2.5, 2.5]);
        roundRect(g, cx - Math.min(cell / 2 - 1, cw * 1.35), cy - len / 2 - 2.5, Math.min(cell - 2, cw * 2.7), len + 5, 4);
        g.stroke();
        g.restore();
      }
    }
  });
}

function plantCard(v: PanelView, r: Rect, p: Plant, big: boolean): void {
  const g = v.g;
  const sterile = !fertile(p);
  const col = sterile ? v.th.series[1]! : v.th.series[2]!;
  card(v, r, v.hide ? v.th.series[0]! : col);
  clipTo(v, r, () => {
    const name = v.tr(`w_${p.id}`);
    label(v, name, r.x + r.w / 2, r.y + 17, { size: fit(v, name, big ? 16 : 14.5, r.w - 14, 750), weight: 750, align: 'center' });
    const count = v.hide ? '2n = ?' : `2n = ${chromosomeCount(p)}`;
    const code = `${formula(p)} · ${count}`;
    label(v, code, r.x + r.w / 2, r.y + 36, { size: fit(v, code, 13.5, r.w - 12, 600), weight: 600, align: 'center' });
    const badge = v.hide ? '' : v.tr(sterile ? 'sterile' : 'fertile');
    const footH = badge ? 26 : 6;
    const body: Rect = { x: r.x + 6, y: r.y + 46, w: r.w - 12, h: r.h - 46 - footH - 2 };
    // Ähre neben oder über den Chromosomen
    const beside = body.w > body.h * 1.35;
    const earR: Rect = beside ? { x: body.x, y: body.y, w: Math.min(78, body.w * 0.2), h: body.h } : { x: body.x, y: body.y, w: body.w, h: Math.min(body.h * 0.46, 170) };
    const chrR: Rect = beside ? { x: earR.x + earR.w + 2, y: body.y, w: body.w - earR.w - 2, h: body.h } : { x: body.x, y: earR.y + earR.h + 4, w: body.w, h: body.h - earR.h - 4 };
    const kind = EAR[p.id];
    const img = p.id === 'emmer' ? v.image('emmer') : p.id === 'weizen' ? v.image('weizen') : null;
    if (img) {
      const k = Math.min(earR.w / img.width, earR.h / img.height);
      g.drawImage(img, earR.x + (earR.w - img.width * k) / 2, earR.y + (earR.h - img.height * k) / 2, img.width * k, img.height * k);
    } else {
      const k = Math.min(earR.h / 112, earR.w / 36);
      g.save();
      g.translate(earR.x + earR.w / 2 - 20 * k, earR.y + earR.h - 100 * k);
      g.scale(k, k);
      drawEar(g, kind);
      g.restore();
    }
    sets(v, p, chrR);
    if (badge) {
      const t = sterile ? `✗ ${badge} · ${v.tr('nopartner')}` : `✓ ${badge}`;
      const fs = fit(v, t, 13, r.w - 20, 700);
      const w = Math.min(r.w - 8, measure(v, t, fs, 700) + 18);
      roundRect(g, r.x + (r.w - w) / 2, r.y + r.h - 27, w, 21, 10.5);
      g.fillStyle = withAlpha(col, v.th.dark ? 0.28 : 0.14);
      g.fill();
      label(v, t, r.x + r.w / 2, r.y + r.h - 16, { size: fs, weight: 700, align: 'center' });
    }
  });
}

function operator(v: PanelView, x: number, y: number, text: string): void {
  const g = v.g;
  g.beginPath();
  g.arc(x, y, 13, 0, Math.PI * 2);
  g.fillStyle = v.th.dark ? '#263246' : '#ffffff';
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.lineWidth = 1.5;
  g.stroke();
  label(v, text, x, y + 0.5, { size: 17, weight: 800, align: 'center' });
}

export function drawWheat(v: PanelView, r: Rect, s: WheatState): void {
  const f = frame(r);
  const { pad, gap, inner, narrow } = f;
  const full = r.w - 2 * pad;
  // Schrittleiste
  const cols = narrow ? 3 : 5;
  const cw = (full - (cols - 1) * 5) / cols;
  for (let i = 0; i < WHEAT_STEPS; i++) {
    const q: Rect = { x: pad + (i % cols) * (cw + 5), y: pad + Math.floor(i / cols) * 34, w: cw, h: 29 };
    const t = `${i + 1} ${v.tr(`st_${i}`)}`;
    chip(v, q, t, i === s.step, v.th.series[2]!, 13);
    v.hit(`schritt_${i}`, q, t);
  }
  const top = pad + Math.ceil(WHEAT_STEPS / cols) * 34 - 5 + gap;
  const textH = narrow ? 92 : 62;
  const h = r.h - top - pad - textH - gap;
  const step = WHEAT[s.step]!;
  const froms = step.from.map((id) => PLANTS[id]);
  const res = PLANTS[step.result];
  const k = v.still ? 1 : s.t;
  const fade = (draw: () => void) => {
    v.g.save();
    v.g.globalAlpha = 0.15 + 0.85 * k;
    v.g.translate(0, (1 - k) * 8);
    draw();
    v.g.restore();
  };
  if (s.step === 0) {
    const w = (full - gap) / 2;
    const ch = narrow ? Math.min(h, 340) : h;
    froms.forEach((p, i) => plantCard(v, { x: pad + i * (w + gap), y: top + (h - ch) / 2, w, h: ch }, p, true));
  } else if (froms.length === 2) {
    const op = step.kind === 'kreuzung' ? '×' : '+';
    if (narrow) {
      const w = (full - gap) / 2;
      const ph = Math.round(h * 0.44);
      froms.forEach((p, i) => plantCard(v, { x: pad + i * (w + gap), y: top, w, h: ph }, p, false));
      fade(() => plantCard(v, { x: pad + full * 0.08, y: top + ph + 26, w: full * 0.84, h: h - ph - 26 }, res, true));
      operator(v, pad + w + gap / 2, top + ph / 2, op);
      operator(v, pad + full / 2, top + ph + 13, '↓');
    } else {
      const arrow = 34;
      const pw = (full - arrow - gap) * 0.29;
      plantCard(v, { x: pad, y: top, w: pw, h }, froms[0]!, false);
      plantCard(v, { x: pad + pw + gap, y: top, w: pw, h }, froms[1]!, false);
      const x = pad + 2 * pw + gap + arrow;
      fade(() => plantCard(v, { x, y: top, w: pad + full - x, h }, res, true));
      operator(v, pad + pw + gap / 2, top + h / 2, op);
      operator(v, x - arrow / 2, top + h / 2, '→');
    }
  } else {
    if (narrow) {
      const ph = Math.round((h - 34) * 0.46);
      plantCard(v, { x: pad + full * 0.08, y: top, w: full * 0.84, h: ph }, froms[0]!, true);
      operator(v, pad + full / 2, top + ph + 17, '↓');
      const t = '× 2';
      label(v, t, pad + full / 2 + 24, top + ph + 17, { size: 15, weight: 800 });
      fade(() => plantCard(v, { x: pad + full * 0.08, y: top + ph + 34, w: full * 0.84, h: h - ph - 34 }, res, true));
    } else {
      const arrow = 76;
      const pw = (full - arrow) / 2;
      plantCard(v, { x: pad, y: top, w: pw, h }, froms[0]!, true);
      fade(() => plantCard(v, { x: pad + pw + arrow, y: top, w: pw, h }, res, true));
      operator(v, pad + pw + arrow / 2, top + h / 2, '→');
      label(v, '× 2', pad + pw + arrow / 2, top + h / 2 + 28, { size: 16, weight: 800, align: 'center' });
    }
  }
  const box: Rect = { x: pad, y: r.h - pad - textH, w: full, h: textH };
  card(v, box, v.th.series[2]!);
  clipTo(v, box, () => {
    const text = v.hide ? v.tr('wz_hidden') : v.tr(`wz_${s.step}`);
    const w = full - 2 * inner;
    const th = paragraph(v, text, 0, 0, w, { size: 14.5, weight: 600, maxH: textH - 10, draw: false });
    paragraph(v, text, pad + inner, box.y + Math.max(5, (textH - th) / 2), w, { size: 14.5, weight: 600, maxH: textH - 8 });
  });
}
