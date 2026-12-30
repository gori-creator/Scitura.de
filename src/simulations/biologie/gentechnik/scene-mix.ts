/** Ansicht „Was fehlt im Gefäß?“: Zutaten wählen und das Ergebnis im Gel sehen. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { baseColor, chip, fit, frame, label, paragraph, type DnaBase, type PanelView } from '../../../sim-core/bio';
import { panel, smooth, strandColors } from './common';
import { drawPipette, drawTube } from './devices';
import { drawGel, gelGeometry, type Lane } from './gel-draw';
import { markerLane } from './scene-gel';
import { bandVisible, mixResult, PCR_BP, runDistance, type Mix } from './model';

export interface MixState {
  mix: Mix;
  /** Fortschritt 0 … 1: Pipettieren, Zyklen, Gel */
  z: number;
}

type Item = 'vorl' | 'prim' | 'poly' | 'nukl' | 'puffer';
const ITEMS: readonly Item[] = ['vorl', 'prim', 'poly', 'nukl', 'puffer'];

const isOn = (m: Mix, id: Item): boolean => (id === 'vorl' ? m.template : id === 'prim' ? m.primers > 0 : id === 'poly' ? m.polymerase : id === 'nukl' ? m.nucleotides : true);

/** kleines Zeichen für eine Zutat um (x, y) */
function icon(v: PanelView, id: Item, x: number, y: number, m: Mix): void {
  const g = v.g;
  const col = strandColors(v);
  g.save();
  g.lineCap = 'round';
  if (id === 'vorl') {
    for (const [dy, c] of [
      [-3, col.old],
      [3, col.old],
    ] as const) {
      g.strokeStyle = c;
      g.lineWidth = 2.6;
      g.beginPath();
      for (let i = 0; i <= 12; i++) g.lineTo(x - 11 + i * 1.85, y + dy + Math.sin(i * 0.9) * 2.4 * (dy < 0 ? 1 : -1));
      g.stroke();
    }
  } else if (id === 'prim') {
    g.strokeStyle = col.primer;
    g.lineWidth = 3.4;
    for (let i = 0; i < Math.max(1, m.primers); i++) {
      g.beginPath();
      g.moveTo(x - 9 + i * 7, y - 4 + i * 8);
      g.lineTo(x + 1 + i * 7, y - 4 + i * 8);
      g.stroke();
    }
  } else if (id === 'poly') {
    const c = v.th.series[2]!;
    const gr = g.createRadialGradient(x - 3, y - 4, 1, x, y, 10);
    gr.addColorStop(0, withAlpha('#ffffff', 0.85));
    gr.addColorStop(1, c);
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(x, y, 10, 8, -0.4, 0, Math.PI * 2);
    g.fill();
  } else if (id === 'nukl') {
    'ATGC'.split('').forEach((b, i) => {
      g.fillStyle = baseColor(v.th, b as DnaBase);
      roundRect(g, x - 10 + (i % 2) * 11, y - 9 + Math.floor(i / 2) * 10, 8, 8, 2);
      g.fill();
    });
  } else {
    g.fillStyle = withAlpha(v.th.series[0]!, 0.55);
    g.beginPath();
    g.moveTo(x, y - 10);
    g.quadraticCurveTo(x + 10, y + 3, x + 6, y + 7);
    g.arc(x, y + 3, 7.2, 0.5, Math.PI - 0.5);
    g.quadraticCurveTo(x - 10, y + 3, x, y - 10);
    g.fill();
  }
  g.restore();
}

function tubeCard(v: PanelView, r: Rect, s: MixState, narrow: boolean): void {
  const a = panel(v, r, v.tr('xTube'), v.th.series[0]!);
  const listW = narrow ? Math.round(a.w * 0.56) : Math.round(a.w * 0.5);
  const rh = Math.min(50, (a.h - 4 * 6) / 5);
  const y0 = a.y + (a.h - 5 * rh - 4 * 6) / 2;
  ITEMS.forEach((id, i) => {
    const q: Rect = { x: a.x, y: y0 + i * (rh + 6), w: listW, h: rh };
    const on = isOn(s.mix, id);
    chip(v, q, '', on, v.th.series[2]!);
    icon(v, id, q.x + 20, q.y + q.h / 2, s.mix);
    const name = id === 'prim' ? v.tr(`x_prim${s.mix.primers}`) : v.tr(`x_${id}`);
    label(v, name, q.x + 38, q.y + q.h / 2, { size: fit(v, name, 13, q.w - 60, 650), weight: 650, color: on ? v.th.text : v.th.muted });
    label(v, on ? '✓' : '✗', q.x + q.w - 12, q.y + q.h / 2, { size: 15, weight: 750, align: 'center', color: on ? v.th.series[2]! : v.th.series[1]! });
    if (id !== 'puffer') v.hit(`mix_${id}`, q, `${name}: ${v.tr(on ? 'in' : 'out')}`);
  });
  // Gefäß mit Pipette
  const cx = a.x + listW + (a.w - listW) / 2;
  const th = Math.min(a.h * 0.66, (a.w - listW) * 1.75);
  const top = a.y + a.h - th - 8;
  const pip = Math.min(1, s.z * 3);
  const level = 0.25 + 0.33 * smooth(pip);
  const liquid = v.th.series[0]!;
  const t = drawTube(v, cx, top, th, level, liquid);
  // Inhalt als Teilchen
  const g = v.g;
  const rand = seededRandom(23);
  const w = th * 0.26;
  const ids = ITEMS.filter((id) => id !== 'puffer' && isOn(s.mix, id));
  for (let i = 0; i < 12; i++) {
    const id = ids[i % Math.max(1, ids.length)];
    const x = cx + (rand() - 0.5) * w * 0.8;
    const y = t.liquidTop + 14 + rand() * Math.max(0, t.bottom - t.liquidTop - 46);
    if (!id) continue;
    g.save();
    g.translate(x, y + (v.still ? 0 : Math.sin(v.time * 1.1 + i) * 2.5));
    g.scale(0.62, 0.62);
    icon(v, id, 0, 0, s.mix);
    g.restore();
  }
  if (pip < 1) drawPipette(v, cx, t.liquidTop - 2 - (1 - Math.sin(pip * Math.PI)) * th * 0.08, Math.min(a.h * 0.42, th * 0.75), 0.12, liquid);
  else drawPipette(v, cx - th * 0.08, top - 6, Math.max(56, Math.min(th * 0.5, top - a.y + 10)), -0.42);
}

function resultCard(v: PanelView, r: Rect, s: MixState, narrow: boolean): void {
  const a = panel(v, r, v.tr('xResult'), v.th.series[5]!, v.tr('xResultShort'));
  const res = mixResult(s.mix);
  const gw = narrow ? Math.round(a.w * 0.5) : a.w;
  const textH = narrow ? a.h : Math.min(150, a.h * 0.42);
  const gr: Rect = { x: a.x, y: a.y, w: gw, h: narrow ? a.h - 6 : a.h - textH - 10 };
  const show = v.hide ? false : s.z >= 1 || v.still;
  const run = v.hide ? 1 : Math.min(1, Math.max(0, (s.z - 0.45) / 0.55));
  const lanes: Lane[] = [
    markerLane(v, (bp) => runDistance(bp) * run),
    { name: v.tr('lProbe'), bands: show && bandVisible(s.mix) ? [{ mm: runDistance(PCR_BP), amount: 1 }] : [] },
  ];
  drawGel(v, gr, lanes, { light: true }, gelGeometry(gr, 2, { left: 46, right: 8 }));
  const tx = narrow ? a.x + gw + 10 : a.x;
  const tw = narrow ? a.w - gw - 10 : a.w;
  let y = narrow ? a.y : a.y + a.h - textH + 6;
  if (v.hide) {
    paragraph(v, v.tr('xHidden'), tx, y, tw, { size: 14, maxH: textH });
    return;
  }
  if (!show) {
    paragraph(v, v.tr('xRunning'), tx, y, tw, { size: 14, maxH: textH });
    return;
  }
  const head = v.tr(res === 'voll' ? 'xBand' : 'xNoBand');
  label(v, head, tx, y + 9, { size: fit(v, head, 15, tw, 750), weight: 750, color: res === 'voll' ? v.th.series[2]! : v.th.series[1]! });
  y += 24;
  paragraph(v, v.tr(`xw_${res}`), tx, y + 4, tw, { size: 13, maxH: a.y + a.h - y - 4 });
}

export function drawMix(v: PanelView, r: Rect, s: MixState): void {
  const { pad, gap, narrow } = frame(r);
  const W = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  if (narrow) {
    const th = Math.round(H * 0.52);
    tubeCard(v, { x: pad, y: pad, w: W, h: th }, s, true);
    resultCard(v, { x: pad, y: pad + th + gap, w: W, h: H - th - gap }, s, true);
  } else {
    const tw = Math.round(W * 0.6);
    tubeCard(v, { x: pad, y: pad, w: tw, h: H }, s, false);
    resultCard(v, { x: pad + tw + gap, y: pad, w: W - tw - gap, h: H }, s, false);
  }
}
