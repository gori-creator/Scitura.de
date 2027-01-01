/** Ansicht „Galle und Lipase“: Fett im Becherglas, vier Versuche im Vergleich, Oberfläche gegen Tropfenzahl. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, clipTo, curve, fit, frame, label, paragraph, veil, type PanelView } from '../../../sim-core/bio';
import { drawBeaker, drawSphere, mixColor } from '../../../sim-core/chem';
import { BILE_DROPS, fatSplit, surfaceFactor } from './model';

export interface FatState {
  bile: boolean;
  lipase: boolean;
  /** Zeit 0 … 100 */
  z: number;
}

const spots = (() => {
  const r = seededRandom(17);
  return Array.from({ length: 150 }, () => ({ x: r(), y: r(), s: r(), p: r() * Math.PI * 2 }));
})();

function oil(v: PanelView): string {
  return v.th.dark ? mixColor(v.th.series[3]!, '#ffe08a', 0.55) : mixColor(v.th.series[3]!, '#ffd21f', 0.7);
}

/** Lipase als kleines „C“, das an der Tropfenoberfläche sitzt */
function lipaseDot(v: PanelView, x: number, y: number, a: number, r: number): void {
  const g = v.g;
  g.beginPath();
  g.arc(x, y, r, a + 0.6, a - 0.6 + Math.PI * 2);
  g.lineWidth = r * 0.75;
  g.strokeStyle = v.th.series[4]!;
  g.stroke();
}

function fatty(v: PanelView, x: number, y: number, a: number, s: number): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.strokeStyle = mixColor(v.th.series[3]!, '#000000', v.th.dark ? 0 : 0.25);
  g.lineWidth = 1.8 * s;
  g.lineJoin = 'round';
  g.beginPath();
  for (let q = 0; q < 4; q++) g.lineTo(q * 4 * s, (q % 2 ? -2 : 2) * s);
  g.stroke();
  drawSphere(g, -1 * s, 2 * s, 2.6 * s, v.th.series[1]!, { dark: v.th.dark });
  g.restore();
}

/** Becherglas mit Wasser und Fett; `cx`/`floor` = Mitte unten, h = Glashöhe */
function glass(v: PanelView, cx: number, floor: number, h: number, bile: boolean, lipase: boolean, share: number): void {
  const g = v.g;
  const w = h * 0.78;
  const water = mixColor(v.th.series[0]!, v.th.dark ? '#0d1420' : '#ffffff', v.th.dark ? 0.6 : 0.78);
  const milky = v.th.dark ? mixColor(water, '#e8dfc0', 0.45) : mixColor(water, '#fff4cc', 0.75);
  drawBeaker(g, { x: cx, y: floor, h, theme: v.th, level: 0.85, liquid: bile ? milky : water, marks: false });
  const top = floor - h * 0.68;
  const bottom = floor - 8;
  const t = v.still ? 0 : v.time;
  const col = oil(v);
  const left = cx - w / 2 + 8;
  const span = w - 16;
  g.save();
  g.beginPath();
  g.rect(cx - w / 2, top - h * 0.12, w, bottom - top + h * 0.12 + 6);
  g.clip();
  const drop = (x: number, y: number, rx: number, ry: number) => {
    const gr = g.createRadialGradient(x - rx * 0.3, y - ry * 0.4, ry * 0.1, x, y, Math.max(rx, ry) * 1.1);
    gr.addColorStop(0, mixColor(col, '#ffffff', 0.6));
    gr.addColorStop(1, col);
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = mixColor(col, '#6a4a00', 0.5);
    g.lineWidth = Math.min(1.4, rx * 0.25);
    g.stroke();
  };
  const rest = Math.cbrt(Math.max(0, 1 - share));
  if (!bile) {
    // ein großer Tropfen, der oben schwimmt
    const rx = w * 0.3 * rest + 3;
    const ry = h * 0.16 * rest + 2;
    const y = top + ry * 0.72 + Math.sin(t * 1.2) * 1.5;
    drop(cx, y, rx, ry);
    if (lipase)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + t * 0.25;
        lipaseDot(v, cx + Math.cos(a) * (rx + 6), y + Math.sin(a) * (ry + 6), a + Math.PI, Math.max(4, h * 0.022));
      }
  } else {
    for (let i = 0; i < 90; i++) {
      const s = spots[i]!;
      const x = left + s.x * span + Math.sin(t * 0.9 + s.p) * 3;
      const y = top + 8 + s.y * (bottom - top - 14) + Math.cos(t * 0.7 + s.p) * 3;
      const rad = Math.max(0.8, h * 0.018 * (0.7 + s.s * 0.6) * rest);
      drop(x, y, rad, rad);
      if (lipase && i % 5 === 0) lipaseDot(v, x + rad + 4, y, Math.PI, Math.max(3, h * 0.016));
    }
  }
  if (lipase) {
    const n = Math.round(share * 46);
    for (let i = 0; i < n; i++) {
      const s = spots[100 + (i % 50)]!;
      const x = left + s.x * (span - 14) + Math.sin(t * 0.8 + s.p) * 4;
      const y = top + (bile ? 10 : h * 0.34) + s.y * (bottom - top - (bile ? 18 : h * 0.34 + 8)) + Math.cos(t + s.p) * 3;
      fatty(v, x, y, s.p + t * 0.3, Math.max(0.8, h / 190));
    }
  }
  g.restore();
}

function main(v: PanelView, r: Rect, s: FatState, inner: number): void {
  const g = v.g;
  card(v, r, oil(v));
  clipTo(v, r, () => {
    const y = cardTitle(v, r, v.tr('fTitle'), oil(v));
    const bile = s.bile;
    const share = v.hide ? 0 : fatSplit(s.z, s.bile, s.lipase);
    const side = r.w >= 380 && r.h < r.w * 0.8;
    const textH = side ? 62 : 96;
    const gh = Math.min(r.y + r.h - y - textH - 16, side ? r.w * 0.55 : r.w * 0.78);
    const cx = side ? r.x + inner + (gh * 0.78) / 2 + 10 : r.x + r.w / 2;
    const floor = y + gh + 6;
    glass(v, cx, floor, gh, bile, s.lipase, share);
    const tx = side ? cx + (gh * 0.78) / 2 + 18 : r.x + inner;
    const tw = r.x + r.w - inner - tx;
    const rows: string[] = [
      bile ? v.tr('fDrops', { n: v.fmt.num(BILE_DROPS, 0) }) : v.tr('fDrop1'),
      v.tr('fSurface', { x: v.fmt.num(surfaceFactor(bile ? BILE_DROPS : 1), 0) }),
      ...(v.hide ? [] : [v.tr('fSplit', { p: v.fmt.num(share * 100, 0) })]),
    ];
    let used = 0;
    if (side) {
      let yy = y + 14;
      rows.forEach((t, i) => (yy += paragraph(v, t, tx, yy, tw, { size: i ? 15 : 13.5, weight: i ? 700 : 500 }) + 8));
      // Legende
      yy += 8;
      drawSphere(g, tx + 7, yy + 8, 6, oil(v), { dark: v.th.dark });
      label(v, v.tr('n_fett'), tx + 20, yy + 9, { size: 12.5 });
      if (s.lipase) {
        yy += 22;
        lipaseDot(v, tx + 7, yy + 8, 0, 5);
        label(v, v.tr('fLipase'), tx + 20, yy + 9, { size: 12.5 });
        yy += 22;
        fatty(v, tx + 3, yy + 7, 0, 1);
        label(v, v.tr('fAcids'), tx + 20, yy + 9, { size: 12.5 });
      }
    } else {
      used = paragraph(v, rows.join(' · '), r.x + inner, floor + 6, r.w - 2 * inner, { size: 14, weight: 700 });
    }
    const ty = side ? floor + 14 : floor + 14 + used;
    paragraph(v, v.hide ? v.tr('fHidden') : v.tr(`fExplain_${s.bile ? 1 : 0}${s.lipase ? 1 : 0}`), r.x + inner, ty, r.w - 2 * inner, { size: 13.5, maxH: r.y + r.h - ty - 6 });
  });
}

function compare(v: PanelView, r: Rect, s: FatState, inner: number): void {
  const g = v.g;
  card(v, r);
  const y = cardTitle(v, r, v.tr('fCompare'));
  const combos: readonly [boolean, boolean, string][] = [
    [false, false, 'fNone'],
    [true, false, 'fBile'],
    [false, true, 'fLip'],
    [true, true, 'fBoth'],
  ];
  const w = (r.w - 2 * inner - 8) / 2;
  const h = (r.y + r.h - y - 8 - 8) / 2;
  combos.forEach(([bile, lipase, key], i) => {
    const q: Rect = { x: r.x + inner + (i % 2) * (w + 8), y: y + Math.floor(i / 2) * (h + 8), w, h };
    const on = bile === s.bile && lipase === s.lipase;
    const c = v.th.series[0]!;
    roundRect(g, q.x, q.y, q.w, q.h, 10);
    g.fillStyle = on ? withAlpha(c, v.th.dark ? 0.24 : 0.1) : withAlpha(v.th.text, 0.035);
    g.fill();
    g.strokeStyle = on ? c : withAlpha(v.th.text, 0.12);
    g.lineWidth = on ? 2 : 1;
    g.stroke();
    v.hit(`combo_${bile ? 1 : 0}${lipase ? 1 : 0}`, q, v.tr(key));
    const share = fatSplit(s.z, bile, lipase);
    // Symbol: großer Tropfen oder viele kleine
    const ix = q.x + 22;
    const iy = q.y + (q.h - 14) / 2;
    const col = oil(v);
    // Foto des Glases: ohne Galle schwimmt das Öl oben, mit Galle ist es fein verteilt
    const photo = v.image(bile ? 'emulsion' : 'oilWater');
    if (photo) {
      const ph = Math.min(44, q.h - 20);
      const pw = (ph * 353) / 465;
      const u = photo.width / 384;
      g.drawImage(photo, 16 * u, 24 * u, 353 * u, 465 * u, ix - pw / 2, iy - ph / 2, pw, ph);
    } else if (bile) for (let k = 0; k < 9; k++) drawSphere(g, ix - 9 + (k % 3) * 9, iy - 9 + Math.floor(k / 3) * 9, 3.4, col, { dark: v.th.dark });
    else drawSphere(g, ix, iy, Math.min(13, q.h / 2 - 12), col, { dark: v.th.dark });
    if (lipase) lipaseDot(v, ix + 13, iy + 11, -2.4, 5);
    label(v, v.tr(key), q.x + 42, iy, { size: fit(v, v.tr(key), 13, q.w - 46, 650), weight: 650 });
    // Balken: gespaltener Anteil
    const bx = q.x + 10;
    const bw = q.w - 56;
    const by = q.y + q.h - 14;
    roundRect(g, bx, by, bw, 6, 3);
    g.fillStyle = withAlpha(v.th.text, 0.1);
    g.fill();
    if (!v.hide && share > 0) {
      roundRect(g, bx, by, Math.max(6, bw * share), 6, 3);
      g.fillStyle = v.th.series[1]!;
      g.fill();
    }
    label(v, v.hide ? '?' : v.tr('fRes', { p: v.fmt.num(share * 100, 0) }), q.x + q.w - 8, by + 3, { size: 12.5, weight: 700, align: 'right' });
  });
}

function surfaceChart(v: PanelView, r: Rect, s: FatState): void {
  const c = v.th.series[3]!;
  const a = chart(v, r, { title: v.tr('fChart'), accent: c, x1: 1000, y1: 11, xTicks: [0, 250, 500, 750, 1000], yTicks: [0, 2, 4, 6, 8, 10], xLabel: v.tr('fAxisN'), yLabel: v.tr('fAxisF') });
  if (v.hide) {
    veil(v, { x: a.left + 6, y: a.top, w: a.right - a.left - 12, h: a.bottom - a.top - 12 }, '∛n');
    return;
  }
  curve(v, a, 1000, (n) => surfaceFactor(Math.max(1, n)), c, { x0: 1, fill: true });
  const g = v.g;
  for (const n of [1, 8, 1000]) {
    g.beginPath();
    g.arc(a.X(n), a.Y(surfaceFactor(n)), n === (s.bile ? BILE_DROPS : 1) ? 7 : 4, 0, Math.PI * 2);
    g.fillStyle = n === (s.bile ? BILE_DROPS : 1) ? v.th.series[1]! : c;
    g.fill();
  }
  const low = a.bottom - a.top < 90;
  if (low) label(v, '1 → × 1,  8 → × 2', a.X(40) + 8, a.Y(1.4), { size: 12, halo: true });
  else {
    label(v, '1 → × 1', a.X(1) + 10, a.Y(1) + 2, { size: 12, halo: true });
    label(v, '8 → × 2', a.X(8) + 12, a.Y(2) - 8, { size: 12, halo: true });
  }
  label(v, '1000 → × 10', a.X(1000) - 4, a.Y(10) + 17, { size: 12, align: 'right', halo: true });
}

export function drawFat(v: PanelView, r: Rect, s: FatState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  if (f.narrow) {
    const a: Rect = { x: pad, y: pad, w: full, h: Math.round(H * 0.45) };
    const b: Rect = { x: pad, y: a.y + a.h + gap, w: full, h: Math.round(H * 0.22) };
    main(v, a, s, inner);
    compare(v, b, s, inner);
    surfaceChart(v, { x: pad, y: b.y + b.h + gap, w: full, h: r.h - pad - b.y - b.h - gap }, s);
  } else {
    const a: Rect = { x: pad, y: pad, w: Math.round(full * 0.56), h: H };
    const rx = a.x + a.w + gap;
    const b: Rect = { x: rx, y: pad, w: full - a.w - gap, h: Math.round(H * 0.45) };
    main(v, a, s, inner);
    compare(v, b, s, inner);
    surfaceChart(v, { x: rx, y: b.y + b.h + gap, w: b.w, h: H - b.h - gap }, s);
  }
}
