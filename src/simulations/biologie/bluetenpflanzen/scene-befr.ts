/** Ansicht „Befruchtung“: Pollenschlauch wächst durch den Griffel zur Samenanlage, mit Lupe. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, frame, label, paragraph, zoomCircle, type PanelView } from '../../../sim-core/bio';
import { colors, oval, pollenGrain, shade, stroke } from './art';
import { FERT_STEPS, fertStep, tubeAt } from './model';

export interface BefrState {
  z: number;
  double: boolean;
}

/** Entwurfsmaß des Fruchtblatts 200 × 300 */
const BOX = { w: 200, h: 300 };
/** Weg des Pollenschlauchs: Korn auf der Narbe bis zum Eingang der Samenanlage */
const PATH: readonly [number, number][] = [
  [86, 24], [94, 40], [99, 62], [101, 100], [99, 140], [102, 172], [112, 192], [110, 208], [103, 214], [100, 222],
];

export function pathPoint(t: number): [number, number] {
  const n = PATH.length - 1;
  const x = Math.max(0, Math.min(1, t)) * n;
  const i = Math.min(n - 1, Math.floor(x));
  const f = x - i;
  return [PATH[i]![0] + (PATH[i + 1]![0] - PATH[i]![0]) * f, PATH[i]![1] + (PATH[i + 1]![1] - PATH[i]![1]) * f];
}

function tubeLine(g: CanvasRenderingContext2D, t: number): void {
  g.moveTo(...PATH[0]!);
  const n = 60;
  for (let i = 1; i <= n; i++) g.lineTo(...pathPoint((t * i) / n));
}

/** Fruchtblatt mit Pollen, Schlauch und Samenanlage (im Entwurfsmaß) */
function pistil(v: PanelView, s: BefrState): void {
  const g = v.g;
  const c = colors(v);
  const z = s.z;
  // Fruchtknoten außen
  const ovary = () => {
    g.beginPath();
    g.moveTo(90, 160);
    g.bezierCurveTo(86, 176, 40, 188, 40, 232);
    g.bezierCurveTo(40, 276, 68, 296, 100, 296);
    g.bezierCurveTo(132, 296, 160, 276, 160, 232);
    g.bezierCurveTo(160, 188, 114, 176, 110, 160);
    g.closePath();
  };
  // Griffel
  g.beginPath();
  g.moveTo(84, 44);
  g.bezierCurveTo(90, 80, 92, 120, 90, 162);
  g.lineTo(110, 162);
  g.bezierCurveTo(108, 120, 110, 80, 116, 44);
  g.closePath();
  g.fillStyle = shade(g, 84, 0, 116, 0, c.style, mixShade(c.style));
  g.fill();
  g.strokeStyle = c.cupDark;
  g.lineWidth = 1.4;
  g.stroke();
  ovary();
  g.fillStyle = shade(g, 40, 180, 160, 290, c.flesh, c.ovary);
  g.fill();
  g.strokeStyle = c.cupDark;
  g.lineWidth = 1.8;
  g.stroke();
  // Narbe
  g.beginPath();
  g.moveTo(84, 46);
  g.bezierCurveTo(60, 44, 62, 20, 82, 24);
  g.bezierCurveTo(88, 12, 112, 12, 118, 24);
  g.bezierCurveTo(138, 20, 140, 44, 116, 46);
  g.closePath();
  g.fillStyle = shade(g, 0, 14, 0, 46, c.stigma, mixShade(c.stigma));
  g.fill();
  g.strokeStyle = c.antherEdge;
  g.lineWidth = 1.2;
  g.stroke();
  for (let i = 0; i < 12; i++) oval(g, 72 + i * 5.4, 24 + (i % 3) * 2.4 - (i > 3 && i < 9 ? 4 : 0), 1.6, 1.6, c.antherEdge);
  // Höhle mit Samenanlage
  oval(g, 100, 236, 40, 46, c.cupIn, c.cupDark, 1.4);
  stroke(g, () => {
    g.moveTo(64, 254);
    g.quadraticCurveTo(70, 264, 82, 262);
  }, c.cupDark, 7);
  oval(g, 100, 247, 27, 36, shade(g, 76, 214, 126, 282, '#fffaf0', c.ovule), c.ovuleEdge, 2);
  // Embryosack
  oval(g, 100, 247, 17, 27, v.th.dark ? '#d9cfae' : '#fdf0c9', c.ovuleEdge, 1);
  // Öffnung oben
  oval(g, 100, 212.5, 3.6, 3, c.cupIn);
  const done = z >= 0.93;
  // Eizelle und Polkerne
  oval(g, 100, 233, 7, 7.6, done ? v.th.series[2]! : v.th.series[4]!, c.ink, 0.6);
  if (s.double) {
    for (const x of done ? [100] : [94, 106]) oval(g, x, 254, done ? 7.4 : 4.8, done ? 7.4 : 4.8, done ? v.th.series[3]! : v.th.series[0]!, c.ink, 0.6);
  }
  // Pollenschlauch
  const t = tubeAt(z);
  if (z >= 0.1) {
    const grow = Math.max(t, 0.02);
    stroke(g, () => tubeLine(g, grow), c.antherEdge, 6.4);
    stroke(g, () => tubeLine(g, grow), v.th.dark ? '#ffe08a' : '#ffd766', 4);
    // zwei Spermazellen an der Spitze
    if (z < 0.86) {
      for (const d of [0.05, 0.11]) {
        if (grow - d > 0) oval(g, ...pathPoint(grow - d), 2.6, 3.4, v.th.series[1]!);
      }
    } else {
      const f = Math.min(1, (z - 0.86) / 0.08);
      const [sx, sy] = pathPoint(1);
      if (f < 1) oval(g, sx + (100 - sx) * f, sy + (233 - sy) * f, 3, 3.6, v.th.series[1]!);
      if (f < 1 && s.double) oval(g, sx + (100 - sx) * f + 3, sy + (254 - sy) * f, 3, 3.6, v.th.series[1]!);
    }
  }
  // Pollenkörner: eines keimt, zwei weitere liegen auf der Narbe
  const land = Math.min(1, z / 0.08);
  pollenGrain(v, 86, -8 + 30 * land, 9);
  pollenGrain(v, 120, -12 + 36 * land, 7.5);
  pollenGrain(v, 71, -12 + 40 * land, 6.5);
}

const mixShade = (c: string) => (c.startsWith('#') ? shadeHex(c, 0.82) : c);
function shadeHex(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = (shift: number) => Math.round(((n >> shift) & 255) * k);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
}

export function drawBefr(v: PanelView, r: Rect, s: BefrState): void {
  const g = v.g;
  const c = colors(v);
  const f = frame(r);
  const { pad, gap, inner, narrow } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const scene: Rect = narrow ? { x: pad, y: pad, w: full, h: Math.round(H * 0.56) } : { x: pad, y: pad, w: Math.round(full * 0.62), h: H };
  const info: Rect = narrow ? { x: pad, y: scene.y + scene.h + gap, w: full, h: H - scene.h - gap } : { x: scene.x + scene.w + gap, y: pad, w: full - scene.w - gap, h: H };
  card(v, scene);
  g.save();
  roundRect(g, scene.x + 1, scene.y + 1, scene.w - 2, scene.h - 2, 11);
  g.clip();
  g.fillStyle = shade(g, 0, scene.y, 0, scene.y + scene.h, v.th.dark ? '#15273f' : '#d9eafc', v.th.dark ? '#111a26' : '#f6faff');
  g.fillRect(scene.x, scene.y, scene.w, scene.h);
  const pw = scene.w * 0.52;
  const sc = Math.min(pw / BOX.w, (scene.h - 34) / BOX.h);
  const ox = scene.x + Math.max(4, (pw - BOX.w * sc) / 2) + (narrow ? 4 : scene.w * 0.04);
  const oy = scene.y + (scene.h - BOX.h * sc) / 2 + 4;
  g.save();
  g.translate(ox, oy);
  g.scale(sc, sc);
  pistil(v, s);
  g.restore();
  const at = (x: number, y: number) => ({ x: ox + x * sc, y: oy + y * sc });
  // Lupe folgt dem Geschehen
  const step = fertStep(s.z);
  const focus = step === 'bestaeubt' || step === 'keimt' ? [96, 34] : step === 'schlauch' ? pathPoint(tubeAt(s.z) - 0.04) : [100, 236];
  const zoom = step === 'bestaeubt' || step === 'keimt' ? 2.4 : step === 'schlauch' ? 3 : 2.6;
  const rad = Math.min(scene.w * 0.22, scene.h * 0.3, 130);
  const cx = scene.x + scene.w - rad - 14;
  const cy = scene.y + Math.max(rad + 14, Math.min(scene.h - rad - 30, scene.h * 0.42));
  zoomCircle(
    v,
    cx,
    cy,
    rad,
    (box) => {
      g.save();
      g.translate(box.x + box.w / 2, box.y + box.h / 2);
      g.scale((rad / 62) * (zoom / 2.4), (rad / 62) * (zoom / 2.4));
      g.translate(-focus[0]!, -focus[1]!);
      pistil(v, s);
      g.restore();
    },
    at(focus[0]!, focus[1]!),
    v.tr('lupe'),
  );
  // Beschriftung am Fruchtblatt
  const name = (key: string, x: number, y: number, ax: number, ay: number) => {
    const q = at(ax, ay);
    const text = v.hide ? '?' : v.tr(key);
    g.save();
    g.strokeStyle = v.th.muted;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(q.x, q.y);
    g.stroke();
    g.restore();
    g.font = `600 12.5px ${v.th.font}`;
    const w = g.measureText(text).width;
    label(v, text, Math.max(scene.x + 6, Math.min(scene.x + scene.w - w - 6, x - w / 2)), y, { size: 12.5, weight: 600, halo: true });
  };
  const lx = Math.max(scene.x + 40, ox - 6);
  name('pn_narbe', lx, at(0, 62).y, 78, 36);
  name('pn_griffel', lx, at(0, 122).y, 92, 118);
  name('pn_anlage', lx, at(0, 188).y, 80, 232);
  if (s.z >= 0.2) name('lblTube', cx, Math.max(scene.y + 16, cy - rad - 14), pathPoint(Math.min(tubeAt(s.z), 0.55))[0], pathPoint(Math.min(tubeAt(s.z), 0.55))[1]);
  // Erklärung zur Lupe
  const under = Math.min(scene.y + scene.h - 14, cy + rad + 30);
  const keys: { key: string; color: string }[] =
    step === 'bestaeubt' || step === 'keimt'
      ? [{ key: 'lblPollen', color: c.pollen }]
      : step === 'schlauch'
        ? [{ key: 'lblSperm', color: v.th.series[1]! }]
        : step === 'ankunft'
          ? [{ key: 'lblSperm', color: v.th.series[1]! }, { key: 'lblEgg', color: v.th.series[4]! }, ...(s.double ? [{ key: 'lblPolar', color: v.th.series[0]! }] : [])]
          : s.double
            ? [{ key: 'lblZygote', color: v.th.series[2]! }, { key: 'lblEndo', color: v.th.series[3]! }]
            : [{ key: 'lblFert', color: v.th.series[2]! }];
  keys.forEach((k, i) => {
    const y = under + i * 18 - Math.max(0, under + (keys.length - 1) * 18 - (scene.y + scene.h - 12));
    const text = v.hide ? '?' : v.tr(k.key);
    const size = fit(v, text, 13, rad * 2, 600);
    g.font = `600 ${size}px ${v.th.font}`;
    const w = g.measureText(text).width;
    const x = Math.min(scene.x + scene.w - w - 8, cx - (w + 16) / 2 + 16);
    oval(g, x - 10, y, 5.5, 5.5, k.color);
    label(v, text, x, y, { size, weight: 600, halo: true });
  });
  g.restore();
  label(v, v.tr('befrNote'), scene.x + 10, scene.y + scene.h - 11, { size: 11.5, color: v.th.muted, halo: true });

  card(v, info, v.th.series[0]!);
  clipTo(v, info, () => {
    const y0 = cardTitle(v, info, v.hide ? '?' : v.tr(`fs_${step}`), v.th.series[0]!);
    const w = info.w - 2 * inner;
    const chipH = 30;
    const bottom = info.y + info.h - chipH - 14;
    let y = y0;
    const n = FERT_STEPS.indexOf(step);
    FERT_STEPS.forEach((_, i) => {
      const q = info.x + inner + i * (w / 5);
      roundRect(g, q + 1, y, w / 5 - 4, 6, 3);
      g.fillStyle = i <= n ? v.th.series[0]! : withAlpha(v.th.text, 0.12);
      g.fill();
    });
    y += 14;
    if (!v.hide) {
      const text = step === 'befruchtet' && s.double ? v.tr('fd_doppelt') : v.tr(`fd_${step}`);
      y += paragraph(v, text, info.x + inner, y, w, { size: narrow ? 13.5 : 15, maxH: bottom - y }) + 10;
      if (!narrow) {
        // Liste der Schritte
        FERT_STEPS.forEach((k, i) => {
          if (y + 22 > bottom) return;
          const on = i === n;
          label(v, `${i + 1}. ${v.tr(`fs_${k}`)}`, info.x + inner, y + 10, { size: fit(v, `${i + 1}. ${v.tr(`fs_${k}`)}`, 13, w, on ? 700 : 400), weight: on ? 700 : 400, color: on ? v.th.series[0] : v.th.muted });
          y += 22;
        });
      }
    }
    const cw = Math.min(230, w);
    const q: Rect = { x: info.x + (info.w - cw) / 2, y: info.y + info.h - chipH - 8, w: cw, h: chipH };
    chip(v, q, v.tr('dopp_button'), s.double, v.th.series[0]!);
    v.hit('dopp', q, v.tr('dopp_button'));
  });
}
