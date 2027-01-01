/** Ansicht „Keimung der Bohne“: Schnitt durch die Erde, 14 Tage, dazu der aufgeklappte Samen. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { beanSeed, colors, drop, oval, photoCard, pill, shade, stroke } from './art';
import { beanShape, beanStage, MAX_DAY } from './model';

export interface BohneState {
  /** Tag, stetig */
  day: number;
}

/** Entwurfsmaß: Erdoberfläche bei y = 190 */
const W = 300;
const H = 310;
const GROUND = 190;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Herzförmiges Laubblatt der Bohne vom Ansatz aus */
function heartLeaf(v: PanelView, x: number, y: number, angle: number, len: number): void {
  const g = v.g;
  const c = colors(v);
  if (len < 1) return;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  stroke(g, () => {
    g.moveTo(0, 0);
    g.lineTo(len * 0.3, 0);
  }, c.stem, Math.max(1.4, len * 0.05));
  g.translate(len * 0.26, 0);
  const L = len;
  g.beginPath();
  g.moveTo(L * 0.08, 0);
  g.bezierCurveTo(-L * 0.12, -L * 0.3, L * 0.22, -L * 0.52, L * 0.55, -L * 0.34);
  g.quadraticCurveTo(L * 0.82, -L * 0.18, L, 0);
  g.quadraticCurveTo(L * 0.82, L * 0.18, L * 0.55, L * 0.34);
  g.bezierCurveTo(L * 0.22, L * 0.52, -L * 0.12, L * 0.3, L * 0.08, 0);
  g.fillStyle = shade(g, 0, -L * 0.4, 0, L * 0.4, v.th.dark ? '#86c455' : '#6fb13c', c.leafDark);
  g.fill();
  g.strokeStyle = c.leafDark;
  g.lineWidth = 0.8;
  g.stroke();
  stroke(g, () => {
    g.moveTo(L * 0.08, 0);
    g.lineTo(L * 0.92, 0);
    for (const k of [0.25, 0.45, 0.62]) {
      g.moveTo(L * k, 0);
      g.quadraticCurveTo(L * (k + 0.1), -L * 0.08, L * (k + 0.14), -L * 0.2);
      g.moveTo(L * k, 0);
      g.quadraticCurveTo(L * (k + 0.1), L * 0.08, L * (k + 0.14), L * 0.2);
    }
  }, 'rgba(230,250,190,0.6)', 0.9);
  g.restore();
}

/** Ein Keimblatt (halbe Bohne), das am Knoten hängt */
function cotyledon(v: PanelView, x: number, y: number, angle: number, size: number, green: number, wrinkle: number): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  const h = size * 0.5 * (1 - 0.45 * wrinkle);
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(size * 0.15, -h, size * 0.95, -h, size, -h * 0.1);
  g.bezierCurveTo(size * 0.95, h * 0.6, size * 0.2, h * 0.5, 0, 0);
  const base = mixColor('#efe3b4', '#9cbf55', green);
  g.fillStyle = shade(g, 0, -h, 0, h, mixColor(base, '#ffffff', 0.25), mixColor(base, '#8a6a30', 0.15 + 0.45 * wrinkle));
  g.fill();
  g.strokeStyle = mixColor(base, '#3a3010', 0.45);
  g.lineWidth = 1;
  g.stroke();
  if (wrinkle > 0.2)
    for (const k of [0.35, 0.55, 0.75])
      stroke(g, () => {
        g.moveTo(size * k, -h * 0.55);
        g.quadraticCurveTo(size * (k - 0.08), 0, size * k, h * 0.2);
      }, 'rgba(90,70,20,0.45)', 0.8);
  g.restore();
}

export interface BeanPoints {
  root: [number, number];
  apex: [number, number];
  node: [number, number];
}
/** Lage von Wurzelspitze, Haken und Keimblattknoten am Tag `day` */
export function beanPoints(day: number): BeanPoints {
  const s = beanShape(day);
  const node: [number, number] = [lerp(136, 150, s.lift), lerp(236, 112, s.lift)];
  const apex: [number, number] = [lerp(lerp(154, 172, s.hook), 151, s.lift), lerp(lerp(236, GROUND - 6, s.hook), 176, s.lift)];
  return { root: [150, 248 + 56 * s.root], apex, node };
}

/** Keimpflanze im Entwurfsmaß */
function plant(v: PanelView, day: number): void {
  const g = v.g;
  const c = colors(v);
  const s = beanShape(day);
  const { root, apex, node } = beanPoints(day);
  const rootColor = v.th.dark ? '#f0ead6' : '#eee4c2';
  const B: [number, number] = [150, 248];
  if (s.root > 0) {
    // Seitenwurzeln, dann Hauptwurzel
    for (let i = 0; i < 6; i++) {
      const t = 0.16 + i * 0.13;
      const y = lerp(B[1], root[1], t);
      const side = i % 2 ? 1 : -1;
      const l = 34 * Math.max(0, s.side - i * 0.08);
      if (l > 1)
        stroke(g, () => {
          g.moveTo(150, y);
          g.quadraticCurveTo(150 + side * l * 0.5, y + 2, 150 + side * l, y + l * 0.55);
        }, rootColor, 1.6);
    }
    const path = () => {
      g.moveTo(...B);
      g.bezierCurveTo(153, lerp(B[1], root[1], 0.35), 145, lerp(B[1], root[1], 0.7), root[0], root[1]);
    };
    stroke(g, path, '#8d8058', 6.4);
    stroke(g, path, rootColor, 4.6);
  }
  // Keimstängel als Haken
  const d = 15 * (1 - s.lift) + 1;
  const hyp = () => {
    g.moveTo(...B);
    g.quadraticCurveTo(apex[0] + d, apex[1] + d * 0.4, apex[0], apex[1]);
    g.quadraticCurveTo(apex[0] - d, apex[1] - d * 0.4, node[0], node[1]);
  };
  if (day >= 3) {
    const green = s.lift;
    stroke(g, hyp, mixColor('#b9ab72', '#3f6a22', green), 9);
    stroke(g, hyp, mixColor('#efe5b9', v.th.dark ? '#8fbf55' : '#7aa93c', green), 6.4);
  }
  // Epikotyl und Laubblätter
  if (s.leaves > 0) {
    const top: [number, number] = [node[0] + 2, node[1] - 34 * s.leaves];
    stroke(g, () => {
      g.moveTo(...node);
      g.quadraticCurveTo(node[0] - 2, node[1] - 18 * s.leaves, ...top);
    }, c.stem, 5);
    const open = Math.min(1, s.leaves * 1.4);
    heartLeaf(v, top[0], top[1], -Math.PI / 2 - 0.2 - 1.05 * open, 46 * s.leaves);
    heartLeaf(v, top[0], top[1], -Math.PI / 2 + 0.2 + 1.05 * open, 46 * s.leaves);
    if (s.leaves > 0.7) for (const k of [-1, 1]) heartLeaf(v, top[0], top[1], -Math.PI / 2 + k * 0.25, 14 * s.leaves);
  }
  // Keimblätter am Knoten
  if (s.open > 0) {
    const size = 36 * (1 - 0.4 * s.shrink);
    cotyledon(v, node[0], node[1], -Math.PI / 2 - s.open * 1.75, size, s.open, s.shrink);
    cotyledon(v, node[0], node[1], -Math.PI / 2 + s.open * 1.75, size, s.open, s.shrink);
  }
  // Samen mit Schale
  if (s.coat > 0 && s.open < 1) {
    const sw = 1 + 0.3 * s.swell;
    const x = node[0] + (day < 7 ? 3 : 0);
    const y = node[1] + 2;
    beanSeed(v, x, y, 34 * sw, 22 * sw, -0.25 + 0.9 * s.lift, { alpha: s.coat * (1 - s.open * 0.6) });
    if (day > 2)
      stroke(g, () => {
        g.moveTo(x - 6, y - 10);
        g.lineTo(x - 1, y - 4);
        g.lineTo(x - 4, y + 2);
        g.lineTo(x + 3, y + 9);
      }, 'rgba(245,230,190,0.9)', 1.3 * s.coat);
  }
}

function soilScene(v: PanelView, r: Rect, s: BohneState): void {
  const g = v.g;
  const c = colors(v);
  const d = v.th.dark;
  card(v, r);
  g.save();
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11);
  g.clip();
  const barH = 44;
  const scale = Math.min(r.w / W, (r.h - barH) / H);
  const ox = r.x + (r.w - W * scale) / 2;
  const oy = r.y + (r.h - barH - H * scale) / 2;
  const gy = oy + GROUND * scale;
  g.fillStyle = shade(g, 0, r.y, 0, gy, d ? '#132a48' : '#bcdcf8', d ? '#1c2f36' : '#eef7ea');
  g.fillRect(r.x, r.y, r.w, gy - r.y);
  // Sonne
  oval(g, r.x + 34, r.y + 34, 15, 15, d ? '#d9b44a' : '#ffcf3d');
  g.fillStyle = shade(g, 0, gy, 0, r.y + r.h, c.soil, c.soilDark);
  g.fillRect(r.x, gy, r.w, r.y + r.h - gy);
  const rnd = seededRandom(3);
  for (let i = 0; i < 150; i++) oval(g, r.x + rnd() * r.w, gy + 4 + rnd() * (r.y + r.h - gy), 1 + rnd() * 2.6, 1 + rnd() * 1.8, i % 3 ? withAlpha('#000000', 0.18) : withAlpha('#f4d9b0', 0.22));
  stroke(g, () => {
    g.moveTo(r.x, gy);
    for (let x = 0; x <= r.w; x += 16) g.quadraticCurveTo(r.x + x + 8, gy + (x % 32 ? 3 : -3), r.x + x + 16, gy);
  }, c.soilDark, 5);
  g.save();
  g.translate(ox, oy);
  g.scale(scale, scale);
  const shape = beanShape(s.day);
  // Riss in der Erde beim Durchbrechen
  if (s.day > 6.2 && s.day < 8.6) {
    for (const k of [-1, 1])
      stroke(g, () => {
        g.moveTo(170 + k * 3, GROUND - 2);
        g.lineTo(170 + k * 14, GROUND - 8);
        g.moveTo(170 + k * 10, GROUND);
        g.lineTo(170 + k * 24, GROUND - 3);
      }, c.soil, 4);
  }
  plant(v, s.day);
  // Wasser beim Quellen
  if (s.day > 0.7 && s.day < 3.2) {
    for (let i = 0; i < 5; i++) {
      const a = -2.9 + i * 1.45;
      const phase = v.still ? 0.4 : (v.time * 0.6 + i * 0.23) % 1;
      const rad = 46 - 20 * phase;
      drop(g, 137 + Math.cos(a) * rad, 238 + Math.sin(a) * rad * 0.7, 3.2, d ? '#7dbcff' : '#8fd0ff');
    }
  }
  g.restore();
  // Beschriftungen am Keimling
  const { root, apex, node } = beanPoints(s.day);
  const tag = (key: string, ax: number, ay: number, tx: number, ty: number) => {
    const text = v.hide ? '?' : v.tr(key);
    const qx = ox + ax * scale;
    const qy = oy + ay * scale;
    g.font = `600 12.5px ${v.th.font}`;
    const tw = g.measureText(text).width + 16;
    const x = Math.max(r.x + 6, Math.min(r.x + r.w - tw - 6, ox + tx * scale - tw / 2));
    const y = Math.max(r.y + 6, Math.min(r.y + r.h - barH - 24, oy + ty * scale - 11));
    stroke(g, () => {
      g.moveTo(qx, qy);
      g.lineTo(x + tw / 2, y + 11);
    }, d ? '#e8edf5' : '#1c2535', 1);
    pill(v, { x, y, w: tw, h: 22 }, d ? '#111a27' : '#ffffff', withAlpha(v.th.muted, 0.5));
    label(v, text, x + tw / 2, y + 11.5, { size: 12.5, weight: 600, align: 'center' });
  };
  if (s.day < 5) tag('lb_samen', node[0] - 16, node[1], 60, 222);
  if (s.day >= 3) tag('lb_wurzel', 149, (248 + root[1]) / 2, 228, 282);
  if (s.day >= 5 && s.day < 9) tag('lb_haken', apex[0] + 2, apex[1] + 2, 232, 206);
  if (shape.open > 0.7) tag('lb_keimblatt', node[0] - 24, node[1], 62, node[1] + 34);
  if (shape.leaves > 0.5) tag('lb_laub', node[0] + 30, node[1] - 36, 236, node[1] - 62);
  label(v, v.tr('lb_boden'), r.x + 10, gy + 16, { size: 13, weight: 700, color: '#fdf3e0' });
  g.restore();
  // Foto der Samen oben rechts, solange der Keimling noch in der Erde steckt
  if (!v.hide && s.day < 3) {
    const w = Math.min(150, r.w * 0.38);
    photoCard(v, 'beanSeeds', { x: r.x + r.w - w - 8, y: r.y + 8, w, h: Math.min(w * 0.9, gy - r.y - 16) }, v.tr('phBeans'), [0.04, 0.12, 0.96, 0.89]);
  }
  // Zeitleiste
  const tx = r.x + 18;
  const tw = r.w - 36;
  const ty = r.y + r.h - 30;
  pill(v, { x: r.x + 8, y: r.y + r.h - barH, w: r.w - 16, h: barH - 6 }, withAlpha(d ? '#0f1620' : '#ffffff', 0.92));
  roundRect(g, tx, ty - 3, tw, 6, 3);
  g.fillStyle = withAlpha(v.th.text, 0.18);
  g.fill();
  for (let i = 0; i <= MAX_DAY; i++) oval(g, tx + (tw * i) / MAX_DAY, ty, 2, 2, v.th.muted);
  oval(g, tx + (tw * Math.min(MAX_DAY, s.day)) / MAX_DAY, ty, 7, 7, v.th.series[2]!, d ? '#0f1620' : '#ffffff', 2);
  label(v, v.tr('day', { d: Math.floor(s.day) }), r.x + r.w / 2, ty + 14, { size: 13, weight: 700, align: 'center' });
  for (let i = 0; i <= MAX_DAY; i += 2) v.hit(`day_${i}`, { x: tx + (tw * i) / MAX_DAY - tw / MAX_DAY, y: ty - 10, w: (2 * tw) / MAX_DAY, h: 22 });
}

/** aufgeklappter Samen mit Keimling */
function openSeed(v: PanelView, r: Rect): void {
  const g = v.g;
  const s = Math.min(r.w / 260, r.h / 160);
  if (s < 0.3) return;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const d = v.th.dark;
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  oval(g, 0, 52, 66, 8, 'rgba(0,0,0,0.12)');
  const body = (w: number, h: number) => {
    g.beginPath();
    g.moveTo(-w, 0);
    g.bezierCurveTo(-w, -h * 1.25, w, -h * 1.25, w, 0);
    g.bezierCurveTo(w, h * 1.2, w * 0.3, h * 0.72, 0, h * 0.72);
    g.bezierCurveTo(-w * 0.3, h * 0.72, -w, h * 1.2, -w, 0);
    g.closePath();
  };
  body(72, 50);
  g.fillStyle = shade(g, 0, -50, 0, 50, '#b9683c', '#6e2f16');
  g.fill();
  body(63, 42);
  g.fillStyle = shade(g, -40, -40, 40, 40, '#fbf3d2', '#e3d39a');
  g.fill();
  g.strokeStyle = '#b9a25e';
  g.lineWidth = 1.2;
  g.stroke();
  // Keimling: Laubblätter, Keimstängel, Keimwurzel
  const green = d ? '#9ccb5e' : '#86b443';
  for (const k of [-1, 1]) {
    g.save();
    g.translate(-4, -2);
    g.rotate(-0.25 + k * 0.32);
    oval(g, 16, 0, 16, 6.5, green, '#4d7021', 1);
    stroke(g, () => {
      g.moveTo(1, 0);
      g.lineTo(28, 0);
    }, '#4d7021', 0.8);
    g.restore();
  }
  const stem = () => {
    g.moveTo(-4, -2);
    g.quadraticCurveTo(-22, 4, -34, 14);
  };
  stroke(g, stem, '#a89548', 11);
  stroke(g, stem, '#f3e8ae', 8);
  const rad = () => {
    g.moveTo(-34, 14);
    g.quadraticCurveTo(-46, 22, -52, 34);
  };
  stroke(g, rad, '#a89548', 8);
  stroke(g, rad, '#fffbe0', 5);
  g.restore();
  const tag = (key: string, ax: number, ay: number, tx: number, ty: number) => {
    const text = v.hide ? '?' : v.tr(key);
    g.font = `600 12px ${v.th.font}`;
    const tw = g.measureText(text).width;
    const x = Math.max(r.x + 2, Math.min(r.x + r.w - tw - 2, cx + tx * s - tw / 2));
    const y = Math.max(r.y + 8, Math.min(r.y + r.h - 8, cy + ty * s));
    stroke(g, () => {
      g.moveTo(cx + ax * s, cy + ay * s);
      g.lineTo(x + tw / 2, y);
    }, v.th.muted, 1);
    label(v, text, x, y, { size: 12, weight: 600, halo: true });
  };
  tag('lb_schale', 56, -30, 110, -42);
  tag('lb_blaetter', 40, 16, 98, 52);
  tag('lb_primaer', 8, -14, -52, -68);
  tag('lb_stengel', -22, 4, -112, -14);
  tag('lb_wurzel', -50, 30, -100, 64);
}

export function drawBohne(v: PanelView, r: Rect, s: BohneState): void {
  const f = frame(r);
  const { pad, gap, inner, narrow } = f;
  const full = r.w - 2 * pad;
  const Hh = r.h - 2 * pad;
  const scene: Rect = narrow ? { x: pad, y: pad, w: full, h: Math.round(Hh * 0.52) } : { x: pad, y: pad, w: Math.round(full * 0.58), h: Hh };
  const side: Rect = narrow ? { x: pad, y: scene.y + scene.h + gap, w: full, h: Hh - scene.h - gap } : { x: scene.x + scene.w + gap, y: pad, w: full - scene.w - gap, h: Hh };
  soilScene(v, scene, s);
  const stage = beanStage(s.day);
  const textH = Math.round(side.h * (narrow ? 0.42 : 0.44));
  const info: Rect = { x: side.x, y: side.y, w: side.w, h: textH };
  card(v, info, v.th.series[2]!);
  clipTo(v, info, () => {
    const y = cardTitle(v, info, v.hide ? '?' : v.tr(`bs_${stage}`), v.th.series[2]!);
    const w = info.w - 2 * inner;
    const h = paragraph(v, v.hide ? v.tr('bHiddenBean') : v.tr(`bx_${stage}`), info.x + inner, y, w, { size: narrow ? 13.5 : 15, maxH: info.y + info.h - y - 22 });
    if (info.y + info.h - y - h > 18) label(v, v.tr('bNoteBean'), info.x + inner, info.y + info.h - 12, { size: fit(v, v.tr('bNoteBean'), 11.5, w), color: v.th.muted });
  });
  const seed: Rect = { x: side.x, y: info.y + info.h + gap, w: side.w, h: side.h - info.h - gap };
  card(v, seed, v.th.series[3]!);
  clipTo(v, seed, () => {
    const y = cardTitle(v, seed, v.tr('openSeed'), v.th.series[3]!);
    openSeed(v, { x: seed.x + 6, y, w: seed.w - 12, h: seed.y + seed.h - y - 6 });
  });
}
