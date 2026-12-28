/** Ansicht „Zwei Kreisläufe“: ein Blutkörperchen auf dem Weg durch Herz, Lunge und Körper. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, measure, paragraph, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { along, drawCell, drawHeart, FILL_L, FILL_R, OUT_L, palette } from './heart';
import { heartAt, SAT, saturation, stationAt, STATIONS, type StationId } from './model';

export interface TourState {
  /** Ort auf dem ganzen Weg, 0…1 */
  x: number;
  beats: number;
  setX: (x: number) => void;
}

type Pt = readonly [number, number];

/** Farbe des Blutes nach Sauerstoffsättigung (Modellfarben) */
export function bloodColor(v: PanelView, sat: number): string {
  const c = palette(v);
  return mixColor(c.poor, c.rich, Math.max(0, Math.min(1, (sat - SAT.arm) / (SAT.reich - SAT.arm))));
}

interface Map2 {
  cx: number;
  cy: number;
  s: number;
  /** Höhe von Lungen- und Körpernetz in Herz-Koordinaten */
  yL: number;
  yK: number;
  half: number;
}

function layout(r: Rect): Map2 {
  const s = Math.min(r.w / 330, (r.h - 16) / 560);
  const cy = r.y + r.h * 0.5 + 4 * s;
  return { cx: r.x + r.w / 2, cy, s, yL: (r.y + 58 - cy) / s, yK: (r.y + r.h - 58 - cy) / s, half: Math.min(150, r.w / 2 / s - 14) };
}

function paths(m: Map2): Record<StationId, readonly Pt[]> {
  const L = -118;
  const R = 128;
  return {
    rv: [[-74, 6], [-54, -40]],
    rk: FILL_R,
    la: [[-22, 44], [-16, 14], [-14, -10], [-2, -40], [14, -74], [-30, -84], [-100, -80], [L, -96], [L, m.yL]],
    lk: [[L, m.yL], [-60, m.yL - 12], [0, m.yL + 10], [60, m.yL - 12], [R, m.yL]],
    lv: [[R, m.yL], [R, -60], [118, -44], [84, -41], [60, -36]],
    lvh: [[60, -36], [54, -14]],
    lka: [...FILL_L.slice(1), [46, 48]],
    ao: [...OUT_L, [68, -40], [30, 20], [22, 118], [40, 132], [R - 12, 138], [R, 152], [R, m.yK]],
    kk: [[R, m.yK], [60, m.yK + 12], [0, m.yK - 10], [-60, m.yK + 12], [L, m.yK]],
    ve: [[L, m.yK], [L, 140], [-88, 118], [-86, 40], [-80, 10], [-74, 6]],
  };
}

export function pointAt(r: Rect, x: number): { x: number; y: number } {
  const m = layout(r);
  const st = stationAt(x);
  const p = along(paths(m)[st.id], (x - st.from) / (st.to - st.from));
  return { x: m.cx + p[0] * m.s, y: m.cy + p[1] * m.s };
}

function drawLoop(v: PanelView, r: Rect, s: TourState): void {
  const g = v.g;
  const m = layout(r);
  const c = palette(v);
  const P = paths(m);
  const now = stationAt(s.x);
  g.save();
  g.translate(m.cx, m.cy);
  g.scale(m.s, m.s);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  // Lungenflügel
  const pink = v.th.dark ? '#7a4a58' : '#f3c3c9';
  for (const side of [-1, 1]) {
    const p = new Path2D();
    const y = m.yL;
    p.moveTo(side * 12, y - 32);
    p.bezierCurveTo(side * 40, y - 58, side * 118, y - 40, side * 134, y + 14);
    p.bezierCurveTo(side * 142, y + 44, side * 96, y + 40, side * 66, y + 34);
    p.bezierCurveTo(side * 34, y + 30, side * 12, y + 30, side * 12, y - 32);
    g.fillStyle = withAlpha(pink, 0.85);
    g.fill(p);
    g.strokeStyle = mixColor(pink, '#7a2f3f', 0.45);
    g.lineWidth = 2;
    g.stroke(p);
  }
  // Körper: Muskelgewebe
  const flesh = v.th.dark ? '#5b3b36' : '#f0cdb4';
  roundRect(g, -136, m.yK - 32, 280, 66, 30);
  g.fillStyle = flesh;
  g.fill();
  g.strokeStyle = mixColor(flesh, '#7a3b22', 0.45);
  g.lineWidth = 2;
  g.stroke();
  g.strokeStyle = withAlpha(mixColor(flesh, '#8a3e2c', 0.6), 0.35);
  g.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    g.beginPath();
    g.moveTo(-118, m.yK + i * 8);
    g.bezierCurveTo(-40, m.yK + i * 8 - 7, 40, m.yK + i * 8 + 7, 126, m.yK + i * 8);
    g.stroke();
  }
  // Kapillarnetze mit Farbverlauf
  const net = (y: number, from: string, to: string) => {
    const gr = g.createLinearGradient(-118, 0, 128, 0);
    gr.addColorStop(0.1, from);
    gr.addColorStop(0.9, to);
    g.strokeStyle = gr;
    for (const [dy, w] of [[-20, 3], [-10, 3.5], [0, 6], [11, 3.5], [21, 3]] as const) {
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(-118, y);
      g.bezierCurveTo(-88, y + dy, -60, y + dy * 1.3 - 9, 0, y + dy + 6);
      g.bezierCurveTo(50, y + dy * 1.2 - 9, 96, y + dy, 128, y);
      g.stroke();
    }
  };
  net(m.yL, c.poor, c.rich);
  net(m.yK, c.poor, c.rich);
  const tube = (pts: readonly Pt[], w: number, color: string) => {
    const p = new Path2D();
    p.moveTo(pts[0]![0], pts[0]![1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i]!;
      const b = pts[i + 1]!;
      const end = i === pts.length - 2;
      p.quadraticCurveTo(a[0], a[1], end ? b[0] : (a[0] + b[0]) / 2, end ? b[1] : (a[1] + b[1]) / 2);
    }
    g.strokeStyle = mixColor(color, '#1b0d12', 0.42);
    g.lineWidth = w + 4;
    g.stroke(p);
    g.strokeStyle = mixColor(color, '#ffffff', 0.12);
    g.lineWidth = w;
    g.stroke(p);
  };
  tube([[-90, -80], [L0, -84], [L0, m.yL]], 13, c.poor);
  tube([[R0, m.yL], [R0, -36], [96, -36]], 13, c.rich);
  tube([[20, 100], [20, 138], [R0, 138], [R0, m.yK]], 13, c.rich);
  tube([[L0, m.yK], [L0, 136], [-86, 128], [-86, 104]], 13, c.poor);
  g.restore();
  const beat = heartAt(s.beats % 1);
  drawHeart(v, { x: m.cx, y: m.cy, s: m.s, state: beat, phase: 0.3, beats: s.beats, cells: false });
  // andere Blutkörperchen
  for (let i = 0; i < 26; i++) {
    const x = (i / 26 + (v.still ? 0 : s.beats * 0.012)) % 1;
    const st = stationAt(x);
    if (st.part === 'herz') continue;
    const q = along(P[st.id], (x - st.from) / (st.to - st.from));
    drawCell(v, m.cx + q[0] * m.s, m.cy + q[1] * m.s, 4.2 * m.s, bloodColor(v, saturation(x)), i, 0.95);
  }
  // Beschriftung der Kreisläufe
  const tag = (text: string, x: number, y: number, on: boolean) => {
    const size = fit(v, text, 13, r.w * 0.6, 650);
    const w = measure(v, text, size, 650) + 16;
    roundRect(g, x - w / 2, y - 11, w, 22, 8);
    g.fillStyle = withAlpha(v.th.dark ? '#121a26' : '#ffffff', 0.92);
    g.fill();
    g.strokeStyle = on ? v.th.series[3]! : withAlpha(v.th.text, 0.25);
    g.lineWidth = on ? 2 : 1;
    g.stroke();
    label(v, text, x, y + 0.5, { size, weight: 650, align: 'center' });
  };
  tag(v.tr('loopL'), m.cx, m.cy + (m.yL + 47) * m.s, now.part === 'lunge');
  tag(v.tr('loopK'), m.cx, m.cy + (m.yK - 46) * m.s, now.part === 'koerper');
  // das verfolgte Blutkörperchen
  const at = pointAt(r, s.x);
  const R = Math.max(11, 13 * m.s);
  g.save();
  g.strokeStyle = v.th.series[3]!;
  g.lineWidth = 3;
  g.shadowColor = withAlpha(v.th.series[3]!, 0.9);
  g.shadowBlur = 12;
  g.beginPath();
  g.arc(at.x, at.y, R + 5, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  drawCell(v, at.x, at.y, R, v.hide ? v.th.muted : bloodColor(v, saturation(s.x)), 0.3);
  v.grab('ort', r, (px, py) => {
    let best = s.x;
    let d = Infinity;
    for (let i = 0; i < 300; i++) {
      const q = pointAt(r, i / 300);
      // Nähe zum bisherigen Ort zählt mit, damit die Kugel an Kreuzungen nicht springt
      const jump = Math.min(Math.abs(i / 300 - s.x), 1 - Math.abs(i / 300 - s.x));
      const e = Math.hypot(q.x - px, q.y - py) + jump * 40;
      if (e < d) {
        d = e;
        best = i / 300;
      }
    }
    s.setX(best);
  });
}
const L0 = -118;
const R0 = 128;

export function drawTour(v: PanelView, r: Rect, s: TourState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const loop: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round((H - gap) * 0.68) } : { x: pad, y: pad, w: Math.round((full - gap) * 0.5), h: H };
  const info: Rect = f.narrow ? { x: pad, y: loop.y + loop.h + gap, w: full, h: H - loop.h - gap } : { x: loop.x + loop.w + gap, y: pad, w: full - gap - loop.w, h: H };
  card(v, loop);
  const g = v.g;
  g.save();
  roundRect(g, loop.x + 1, loop.y + 1, loop.w - 2, loop.h - 2, 11);
  g.clip();
  drawLoop(v, loop, s);
  g.restore();
  const st = stationAt(s.x);
  const i = STATIONS.indexOf(st);
  const sat = saturation(s.x);
  const c = v.hide ? v.th.series[4]! : bloodColor(v, sat);
  card(v, info, c);
  clipTo(v, info, () => {
    const pic = f.narrow ? 0 : Math.min(130, info.w * 0.36);
    const w = info.w - 2 * inner - pic;
    let y = cardTitle(v, { ...info, w: info.w - pic }, v.hide ? v.tr('kHidden') : `${i + 1}. ${v.tr(`st_${st.id}`)}`, c);
    y += paragraph(v, v.hide ? v.tr('kAsk') : v.tr(`k_${st.id}`), info.x + inner, y, w, { size: 13.5, maxH: f.narrow ? 58 : 130 }) + 10;
    // Sauerstoff: vier Plätze am Hämoglobin, im Mittel besetzt
    label(v, v.tr('satTitle'), info.x + inner, y + 6, { size: fit(v, v.tr('satTitle'), 13, w - 48, 650), weight: 650 });
    const val = v.hide ? '?' : `${v.fmt.num(sat, 0)} %`;
    label(v, val, info.x + inner + w, y + 6, { size: 14, weight: 700, align: 'right', color: v.hide ? v.th.series[4] : undefined });
    y += 18;
    roundRect(g, info.x + inner, y, w, 12, 6);
    g.fillStyle = withAlpha(v.th.text, 0.12);
    g.fill();
    if (!v.hide) {
      roundRect(g, info.x + inner, y, (w * sat) / 100, 12, 6);
      g.fillStyle = c;
      g.fill();
    }
    y += 22;
    const left = info.y + info.h - y;
    if (left > 30) y += paragraph(v, v.tr(v.hide ? 'satAsk' : 'satNote'), info.x + inner, y, w, { size: 12.5, color: v.th.muted, maxH: left - 8 }) + 10;
    if (f.narrow) return;
    // Stationen als Liste zum Antippen
    if (!v.hide) {
      const rowH = Math.min(21, (info.y + info.h - 10 - y) / STATIONS.length);
      if (rowH >= 15)
        STATIONS.forEach((q, k) => {
          const ry = y + k * rowH;
          const on = q === st;
          if (on) {
            roundRect(g, info.x + inner - 6, ry, w + 12, rowH, 6);
            g.fillStyle = withAlpha(c, 0.2);
            g.fill();
          }
          drawCell(v, info.x + inner + 7, ry + rowH / 2, 6, bloodColor(v, saturation((q.from + q.to) / 2)));
          const t = `${k + 1}. ${v.tr(`st_${q.id}`)}`;
          label(v, t, info.x + inner + 20, ry + rowH / 2 + 0.5, { size: fit(v, t, 12.5, w - 22, on ? 650 : 400), weight: on ? 650 : 400 });
          v.hit(`ort_${k}`, { x: info.x + inner - 6, y: ry, w: w + 12, h: rowH }, v.tr('goStation', { s: v.tr(`st_${q.id}`) }));
        });
    }
    // Körper mit markierter Stelle
    const img = v.image('body');
    if (img) {
      const bh = Math.min(info.h - 24, pic * 2);
      const bw = bh / 2;
      const bx = info.x + info.w - bw - 8;
      const by = info.y + (info.h - bh) / 2;
      g.drawImage(img, bx, by, bw, bh);
      if (!v.hide) {
        const [fx, fy, fr] = st.part === 'lunge' ? [0.52, 0.265, 0.22] : st.part === 'herz' ? [0.52, 0.27, 0.11] : [0.52, 0.62, 0.34];
        g.save();
        g.strokeStyle = v.th.series[3]!;
        g.lineWidth = 3;
        g.beginPath();
        g.ellipse(bx + bw * fx, by + bh * fy, bw * fr, bw * fr * (st.part === 'koerper' ? 1.7 : 0.8), 0, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }
    }
  });
}
