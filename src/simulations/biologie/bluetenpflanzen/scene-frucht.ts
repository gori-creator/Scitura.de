/** Ansicht „Von der Blüte zur Frucht“: Kirsche im Zeitraffer, daneben ein Schnitt. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { colors, drawCherry, leafShape, oval, petal, photoCard, sepal, shade, stamen, stroke } from './art';
import { FRUIT_STAGES, fruitSize, fruitStage, petalFall, span, weekOf, WEEKS } from './model';

export interface FruchtState {
  z: number;
}

/** Farbton der Kirsche: 0 grün, 1 reif */
export const toneAt = (z: number): number => span(z, 0.62, 0.92);

/** Zweig mit Blüte beziehungsweise Frucht; `R` ist das Maß der reifen Kirsche */
export function growingCherry(v: PanelView, x: number, y: number, R: number, z: number, o: { fallen?: boolean } = {}): void {
  const g = v.g;
  const c = colors(v);
  const size = fruitSize(z);
  const rad = (R * size) / 4.5;
  const fall = petalFall(z);
  const dry = span(z, 0.18, 0.45);
  // Stiel wird länger
  const stalk = R * (0.9 + 0.9 * span(z, 0.1, 0.7));
  // Frucht und Blüte pendeln leicht im Wind
  const cx = x + R * 0.12 + (v.still ? 0 : Math.sin(v.time * 1.8) * R * 0.07);
  const cy = y + stalk + rad * 0.6;
  stroke(g, () => {
    g.moveTo(x, y);
    g.quadraticCurveTo(x - R * 0.12, y + stalk * 0.5, cx, cy - rad * 0.8);
  }, c.stem, Math.max(3, R * 0.07));
  // Blüte nach unten hängend: Kronblätter, Kelch, Staubblätter
  const baseY = cy - rad * 0.55;
  const open = 1 - fall;
  const rnd = seededRandom(5);
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * 0.5 + (i - 2) * 0.72;
    const t = Math.max(0, Math.min(1, fall * 1.6 - i * 0.14));
    const px = cx + (t > 0 ? (i - 2) * R * 0.28 * t + Math.sin(t * 7 + i) * R * 0.12 : 0);
    const py = baseY + t * t * R * 3.2 * (0.8 + rnd() * 0.4);
    if (t >= 1 && !o.fallen) continue;
    petal(v, c, px, py, a + t * (i % 2 ? 3 : -3), R * 0.92, R * 0.62, { alpha: 1 - span(t, 0.75, 1) });
  }
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * 1.5 + (i - 2) * 0.62;
    const droop = a + (i - 2) * 0.3 * dry;
    const l = R * 0.42 * (1 - 0.35 * dry);
    sepal(v, c, cx, baseY, cx + Math.cos(droop) * l, baseY - Math.sin(droop) * l * 0.4 - R * 0.05, { width: R * 0.07 });
  }
  if (open > 0.02) {
    g.save();
    g.globalAlpha = open;
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * 0.5 + (i - 5) * 0.2;
      const l = R * (0.6 + ((i * 7) % 4) * 0.08) * (1 - 0.25 * fall);
      stamen(v, c, cx + (i - 5) * R * 0.035, baseY + R * 0.04, cx + Math.cos(a) * l, baseY + Math.sin(a) * l, { size: R * 0.011, bend: (i - 5) * R * 0.05 });
    }
    g.restore();
  }
  // Fruchtknoten bzw. junge Kirsche
  if (z < 0.2) {
    oval(g, cx, baseY + R * 0.13, R * 0.17, R * 0.23, shade(g, cx - R * 0.2, baseY, cx + R * 0.2, baseY + R * 0.3, c.flesh, c.ovary), c.cupDark, 1.2);
    stroke(g, () => {
      g.moveTo(cx, baseY + R * 0.34);
      g.lineTo(cx, baseY + R * 0.7);
    }, c.style, Math.max(2, R * 0.04));
    oval(g, cx, baseY + R * 0.72, R * 0.06, R * 0.045, c.stigma, c.antherEdge, 1);
  } else drawCherry(v, cx, cy + rad * 0.25, rad, toneAt(z));
}

/** Schnitt durch Fruchtknoten bzw. Frucht mit Beschriftung */
function section(v: PanelView, r: Rect, z: number): void {
  const g = v.g;
  const c = colors(v);
  const young = z < 0.32;
  const grow = span(z, 0.18, 0.92);
  const R = Math.min(r.w * 0.26, r.h * 0.42);
  const k = 0.55 + 0.45 * grow;
  const cx = r.x + r.w * 0.36;
  const cy = r.y + r.h * 0.5;
  const rx = R * k;
  const ry = R * k * (young ? 1.25 : 1);
  const tone = toneAt(z);
  const skin = tone < 0.5 ? c.cherryGreen : tone < 0.75 ? c.cherryYellow : c.cherry;
  const flesh = tone > 0.75 ? (v.th.dark ? '#d8455a' : '#e4546a') : c.flesh;
  oval(g, cx, cy, rx, ry, young ? c.ovary : skin, c.cupDark, 1.2);
  oval(g, cx, cy, rx * 0.9, ry * 0.9, shade(g, cx - rx, cy - ry, cx + rx, cy + ry, young ? c.flesh : flesh, young ? c.ovary : flesh));
  let seed: { rx: number; ry: number };
  if (young) {
    oval(g, cx, cy + ry * 0.05, rx * 0.5, ry * 0.58, c.cupIn, c.cupDark, 1);
    seed = { rx: rx * 0.26, ry: ry * 0.34 };
  } else {
    const hard = span(z, 0.32, 0.6);
    oval(g, cx, cy + ry * 0.05, rx * 0.48, ry * 0.56, shade(g, cx - rx * 0.5, cy - ry * 0.5, cx + rx * 0.5, cy + ry * 0.5, c.stone, c.stoneDark), c.stoneDark, 1 + hard * 2);
    oval(g, cx, cy + ry * 0.05, rx * 0.31, ry * 0.4, c.stoneDark);
    seed = { rx: rx * 0.25, ry: ry * 0.34 };
  }
  oval(g, cx, cy + ry * 0.07, seed.rx, seed.ry, shade(g, cx - seed.rx, cy - seed.ry, cx + seed.rx, cy + seed.ry, '#fffaf0', c.ovule), c.ovuleEdge, 1.3);
  // Stiel
  stroke(g, () => {
    g.moveTo(cx, cy - ry);
    g.lineTo(cx + 3, cy - ry - R * 0.3);
  }, c.stem, 4);
  // Beschriftungen rechts
  const items: { key: string; x: number; y: number }[] = young
    ? [
        { key: 'ly_wand', x: cx + rx * 0.72, y: cy - ry * 0.4 },
        { key: 'ly_anlage', x: cx + seed.rx * 0.6, y: cy + ry * 0.2 },
      ]
    : [
        { key: 'ly_haut', x: cx + rx * 0.72, y: cy - ry * 0.66 },
        { key: 'ly_fleisch', x: cx + rx * 0.72, y: cy - ry * 0.18 },
        { key: 'ly_stein', x: cx + rx * 0.43, y: cy + ry * 0.22 },
        { key: 'ly_samen', x: cx + seed.rx * 0.4, y: cy + ry * 0.38 },
      ];
  const lx = Math.min(r.x + r.w - 88, cx + R + 14);
  items.forEach((it, i) => {
    const y = cy - R * 0.85 + (items.length === 2 ? i * R * 1.3 + R * 0.2 : i * R * 0.56);
    g.save();
    g.strokeStyle = v.th.muted;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(it.x, it.y);
    g.lineTo(lx - 5, y);
    g.stroke();
    g.fillStyle = v.th.muted;
    g.beginPath();
    g.arc(it.x, it.y, 2.6, 0, Math.PI * 2);
    g.fill();
    g.restore();
    const lines = v.hide ? ['?'] : v.tr(it.key).split('|');
    lines.forEach((t, k2) => label(v, t, lx, y + (k2 - (lines.length - 1) / 2) * 15, { size: fit(v, t, 13, r.x + r.w - lx - 4, 650), weight: 650 }));
  });
}

export function drawFrucht(v: PanelView, r: Rect, s: FruchtState): void {
  const g = v.g;
  const c = colors(v);
  const f = frame(r);
  const { pad, gap, inner, narrow } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const scene: Rect = narrow ? { x: pad, y: pad, w: full, h: Math.round(H * 0.44) } : { x: pad, y: pad, w: Math.round(full * 0.52), h: H };
  const side: Rect = narrow ? { x: pad, y: scene.y + scene.h + gap, w: full, h: H - scene.h - gap } : { x: scene.x + scene.w + gap, y: pad, w: full - scene.w - gap, h: H };
  const stage = fruitStage(s.z);
  card(v, scene);
  g.save();
  roundRect(g, scene.x + 1, scene.y + 1, scene.w - 2, scene.h - 2, 11);
  g.clip();
  g.fillStyle = shade(g, 0, scene.y, 0, scene.y + scene.h, v.th.dark ? '#132a48' : '#c2dff8', v.th.dark ? '#14241f' : '#eef7e8');
  g.fillRect(scene.x, scene.y, scene.w, scene.h);
  const barH = 46;
  const area = scene.h - barH;
  const R = Math.min(scene.w * 0.17, area * 0.2);
  const bx = scene.x + scene.w * 0.5;
  const by = scene.y + area * 0.17;
  // Zweig mit Blättern
  const limb = () => {
    g.moveTo(scene.x - 10, by - R * 0.7);
    g.quadraticCurveTo(scene.x + scene.w * 0.45, by + R * 0.15, scene.x + scene.w + 10, by - R * 0.5);
  };
  stroke(g, limb, c.woodDark, R * 0.26);
  stroke(g, limb, c.wood, R * 0.17);
  leafShape(v, bx - R * 0.6, by - R * 0.2, -2.7, R * 1.7);
  leafShape(v, bx + R * 0.7, by - R * 0.22, -0.55, R * 1.55);
  leafShape(v, scene.x + scene.w * 0.22, by - R * 0.15, 2.3, R * 1.5);
  leafShape(v, scene.x + scene.w * 0.8, by - R * 0.25, 0.75, R * 1.5);
  growingCherry(v, bx, by - R * 0.1, R, s.z);
  g.restore();
  // Zeitleiste mit Wochen
  const tx = scene.x + 16;
  const tw = scene.w - 32;
  const ty = scene.y + scene.h - 34;
  // Foto links unten, wo neben Blüte und reifer Frucht Himmel frei ist
  if (!v.hide && (stage === 'bluete' || stage === 'reif')) {
    const bottom = ty - 12;
    if (stage === 'bluete') {
      // die offene Blüte hängt weit oben, darunter ist viel Platz
      const w = Math.min(190, scene.w * 0.48);
      const h = Math.min(w * 0.8, area * 0.42);
      photoCard(v, 'blossomTwig', { x: scene.x + 8, y: bottom - h, w, h }, v.tr('phTwig'), [0.04, 0.07, 0.96, 0.94]);
    } else {
      // neben der großen Kirsche bleibt nur der linke Rand
      const w = Math.min(150, bx - R * 1.05 - scene.x - 8);
      const h = Math.min(w * 1.05, area * 0.42);
      photoCard(v, 'cherries', { x: scene.x + 8, y: bottom - h, w, h }, v.tr('phCherries'), [0.06, 0.04, 0.94, 0.96]);
    }
  }
  roundRect(g, tx, ty, tw, 8, 4);
  g.fillStyle = withAlpha(v.th.text, 0.16);
  g.fill();
  roundRect(g, tx, ty, Math.max(8, tw * s.z), 8, 4);
  g.fillStyle = v.th.series[2]!;
  g.fill();
  oval(g, tx + tw * s.z, ty + 4, 7, 7, v.th.series[2]!, v.th.dark ? '#0f1620' : '#ffffff', 2);
  label(v, v.tr('week', { w: weekOf(s.z), n: WEEKS }), scene.x + scene.w / 2, ty + 21, { size: 13, weight: 700, align: 'center', halo: true });
  for (let i = 0; i <= WEEKS; i++) oval(g, tx + (tw * i) / WEEKS, ty - 5, 1.5, 1.5, v.th.muted);

  const textH = Math.round(side.h * (narrow ? 0.4 : 0.38));
  const info: Rect = { x: side.x, y: side.y, w: side.w, h: textH };
  card(v, info, v.th.series[0]!);
  clipTo(v, info, () => {
    const y = cardTitle(v, info, v.hide ? '?' : v.tr(`fr_${stage}`), v.th.series[0]!);
    const w = info.w - 2 * inner;
    if (v.hide) paragraph(v, v.tr('frHidden'), info.x + inner, y, w, { size: 14, maxH: info.y + info.h - y - 6 });
    else {
      const h = paragraph(v, v.tr(`fx_${stage}`), info.x + inner, y, w, { size: narrow ? 13.5 : 14.5, maxH: info.y + info.h - y - (narrow ? 6 : 40) });
      if (!narrow) paragraph(v, v.tr('frDur'), info.x + inner, y + h + 8, w, { size: 12.5, color: v.th.muted, maxH: info.y + info.h - y - h - 12 });
    }
  });
  const sec: Rect = { x: side.x, y: info.y + info.h + gap, w: side.w, h: side.h - info.h - gap };
  card(v, sec, v.th.series[2]!);
  clipTo(v, sec, () => {
    const y = cardTitle(v, sec, v.tr(s.z < 0.32 ? 'secTitle0' : 'secTitle'), v.th.series[2]!);
    const chipH = 30;
    section(v, { x: sec.x + 4, y, w: sec.w - 8, h: sec.y + sec.h - y - chipH - 12 }, s.z);
    const marks = FRUIT_STAGES.length;
    const gp = 4;
    const cw = Math.min(34, (sec.w - 2 * inner - (marks - 1) * gp) / marks);
    const x0 = sec.x + (sec.w - marks * cw - (marks - 1) * gp) / 2;
    const at = [0, 0.13, 0.25, 0.5, 0.8, 1];
    FRUIT_STAGES.forEach((k, i) => {
      const q: Rect = { x: x0 + i * (cw + gp), y: sec.y + sec.h - chipH - 7, w: cw, h: chipH };
      chip(v, q, String(i + 1), k === stage, v.th.series[2]!, 14);
      v.hit(`t_${Math.round(at[i]! * 100)}`, q, v.hide ? String(i + 1) : v.tr(`fr_${k}`));
    });
  });
}
