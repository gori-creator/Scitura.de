/**
 * Ansicht „Waage“: beide Seiten für eine Zahl x auf einer Balkenwaage, darunter
 * ausprobierte Zahlen am Zahlenstrahl und eine Wertetabelle um x.
 */
import { drawCard, offscreenCanvas, roundRect, scaledSprite, text, withAlpha, type Rect } from '../../../sim-core';
import { cardRows, clamp, dot, endDot, fit, font, num, numberLine, sym, term, type View } from './common';
import { holds, inSolution, solve, type Rel } from './model';

/* Fotowaage (Bilder aus dem Waagemodell) */
const STAND = { w: 314, h: 332, colTop: 99 } as const;
const BOWL = { x: 0, y: 217, w: 199, h: 74, rim: 25 } as const;
const WEIGHT = { w: 284, h: 401, bodyTop: 140 } as const;

export interface Photos {
  dpr: number;
  veiled: Map<string, { base: HTMLCanvasElement; shade: string; canvas: HTMLCanvasElement }>;
}

/** Foto in w × h (optional Ausschnitt), im Dunkelmodus mit Schleier nur auf den Bildpunkten. */
function photo(v: View, cache: Photos, key: string, img: HTMLImageElement, w: number, h: number, crop?: Rect): HTMLCanvasElement {
  const base = scaledSprite(img, w, h, cache.dpr, { crop });
  if (!v.th.dark) return base;
  const shade = withAlpha(v.th.bg, 0.45);
  const hit = cache.veiled.get(key);
  if (hit && hit.base === base && hit.shade === shade) return hit.canvas;
  const { canvas, g } = offscreenCanvas(w, h, cache.dpr);
  g.drawImage(base, 0, 0, w, h);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = shade;
  g.fillRect(0, 0, w, h);
  cache.veiled.set(key, { base, shade, canvas });
  return canvas;
}

interface Side {
  label: string;
  value: number;
  col: string;
}

/** Waage aus Fotos, ohne Fotos gezeichnet. */
function balance(v: View, cache: Photos, r: Rect, ang: number, sides: Side[]): void {
  const { g, th } = v;
  const cx = r.x + r.w / 2;
  const u = clamp(Math.min(r.w / 36, r.h / 14), 9, 22);
  const panW = Math.min(u * 9, r.w * 0.32);
  const arm = Math.min(r.w / 2 - panW / 2 - 6, u * 18);
  const drop = u * 4.2;
  const pivotY = r.y + Math.max(u * 1.2, arm * Math.sin(Math.abs(ang)) + 8);
  const baseY = r.y + r.h - u * 0.6;
  const stand = v.image('stand');
  const pan = v.image('pan');
  const weight = v.image('weight');
  const ends: [number, number][] = [
    [cx - arm * Math.cos(ang), pivotY - arm * Math.sin(ang)],
    [cx + arm * Math.cos(ang), pivotY + arm * Math.sin(ang)],
  ];
  if (stand) {
    const ss = Math.min((baseY - pivotY - u) / (STAND.h - STAND.colTop), Math.max(0.2, (2 * arm - panW - 16) / STAND.w));
    const sw = STAND.w * ss;
    const sh = (STAND.h - STAND.colTop) * ss;
    g.fillStyle = th.dark ? '#7d6430' : '#b8923e';
    g.fillRect(cx - 2.5, pivotY, 5, baseY - sh - pivotY + 4);
    g.drawImage(photo(v, cache, 'stand', stand, sw, sh, { x: 0, y: STAND.colTop, w: STAND.w, h: STAND.h - STAND.colTop }), cx - sw / 2, baseY - sh, sw, sh);
  } else {
    g.fillStyle = withAlpha(th.text, 0.18);
    roundRect(g, cx - u * 4, baseY - u * 0.7, u * 8, u * 0.9, u * 0.3);
    g.fill();
    g.fillRect(cx - 3, pivotY, 6, baseY - pivotY - u * 0.5);
  }
  const bs = panW / BOWL.w;
  const bh = BOWL.h * bs;
  const wh = u * 3.2;
  const ww = (wh * WEIGHT.w) / WEIGHT.h;
  sides.forEach((sd, i) => {
    const [ex, ey] = ends[i]!;
    const rimY = ey + drop;
    g.save();
    g.strokeStyle = th.dark ? 'rgba(200,210,222,0.6)' : 'rgba(120,96,40,0.85)';
    g.lineWidth = 1.2;
    g.beginPath();
    for (const dx of [-panW / 2 + 4, 0, panW / 2 - 4]) {
      g.moveTo(ex, ey + 3);
      g.lineTo(ex + dx, rimY);
    }
    g.stroke();
    g.restore();
    const bottom = rimY + (BOWL.h - BOWL.rim) * bs * 0.3;
    if (pan) g.drawImage(photo(v, cache, 'bowl', pan, panW, bh, { x: BOWL.x, y: BOWL.y, w: BOWL.w, h: BOWL.h }), ex - panW / 2, rimY - BOWL.rim * bs, panW, bh);
    else {
      g.fillStyle = withAlpha(sd.col, 0.3);
      g.beginPath();
      g.ellipse(ex, rimY, panW / 2, u * 1.1, 0, 0, Math.PI);
      g.fill();
    }
    let bodyMid = bottom - wh * 0.35;
    if (weight) {
      g.drawImage(photo(v, cache, 'weight', weight, ww, wh), ex - ww / 2, bottom - wh, ww, wh);
      bodyMid = (bottom - wh + (WEIGHT.bodyTop / WEIGHT.h) * wh + bottom) / 2 - u * 0.15;
    } else {
      roundRect(g, ex - ww / 2, bottom - wh * 0.7, ww, wh * 0.7, 4);
      g.fillStyle = '#4b5563';
      g.fill();
    }
    let vfs = Math.round(u * 1.15);
    g.font = font(v, 800, vfs);
    while (vfs > 12 && g.measureText(num(v, sd.value)).width > ww * 0.9) g.font = font(v, 800, --vfs);
    text(g, num(v, sd.value), ex, bodyMid, { font: font(v, 800, vfs), color: '#ffffff' });
    fit(v, sd.label, ex, rimY - BOWL.rim * bs + bh + u * 0.85, panW + 20, 700, Math.max(12.5, u * 0.95), sd.col);
  });
  g.save();
  g.translate(cx, pivotY);
  g.rotate(ang);
  const beamH = Math.max(7, u * 0.6);
  g.fillStyle = th.dark ? '#a8842f' : '#c99a35';
  g.beginPath();
  g.moveTo(-arm - 5, -beamH * 0.35);
  g.lineTo(0, -beamH * 0.75);
  g.lineTo(arm + 5, -beamH * 0.35);
  g.lineTo(arm + 5, beamH * 0.35);
  g.lineTo(0, beamH * 0.75);
  g.lineTo(-arm - 5, beamH * 0.35);
  g.closePath();
  g.fill();
  g.restore();
  dot(v, cx, pivotY, Math.max(4, u * 0.4), th.dark ? '#d8dee6' : '#3c4552');
}

export function drawWaage(v: View, cache: Photos, x: number, stamps: ReadonlySet<number>): void {
  const { g, th, p, W, H, fs } = v;
  const rel = p.rel as Rel;
  const lv = p.a * x + p.b;
  const rv = p.c * x + p.d;
  const ok = holds(lv, rv, rel);
  const okCol = th.series[2]!;
  const badCol = th.series[3]!;
  const cmp = Math.abs(lv - rv) < 1e-9 ? '=' : lv < rv ? '<' : '>';
  fit(v, `x = ${num(v, x)}:  ${num(v, lv)} ${cmp} ${num(v, rv)}`, W / 2, fs * 1.3, W - 20, 800, fs * 1.35, th.text);
  fit(v, `${term(v, p.a, p.b)} ${sym(rel)} ${term(v, p.c, p.d)}  →  ${v.tr(ok ? 'wOk' : 'wNot')} ${ok ? '✓' : '✗'}`, W / 2, fs * 3, W - 20, 700, fs * 1.1, ok ? okCol : badCol);

  const ang = clamp(Math.atan((rv - lv) / 10) * 0.5, -0.24, 0.24);
  const balH = H * (v.narrow ? 0.36 : 0.45);
  balance(v, cache, { x: 0, y: fs * 4, w: W, h: balH }, ang, [
    { label: p.a === 0 ? v.tr('wLeft') : term(v, p.a, p.b), value: lv, col: th.series[0]! },
    { label: p.c === 0 ? v.tr('wRight') : term(v, p.c, p.d), value: rv, col: th.series[1]! },
  ]);

  const x0 = v.narrow ? 24 : 48;
  const x1 = W - x0;
  const y = fs * 4 + balH + fs * 3.2;
  const axis = numberLine(v, x0, x1, y, -10, 10);
  const sol = solve(p.a, p.b, p.c, p.d, rel);
  for (const k of stamps) {
    const value = k / 2;
    dot(v, axis.X(value), y - fs * 0.9, fs * 0.27, v.veiled ? th.muted : inSolution(sol, value) ? okCol : badCol);
  }
  // Grenze erst zeigen, wenn genug ausprobiert wurde
  if (!v.veiled && stamps.size >= 20 && sol.kind === 'bound' && Math.abs(sol.x) <= 10) endDot(v, axis.X(sol.x), y, sol.rel === 'le' || sol.rel === 'ge', okCol);
  g.fillStyle = th.series[0]!;
  g.beginPath();
  g.moveTo(axis.X(x), y - fs * 1.35);
  g.lineTo(axis.X(x) - fs * 0.45, y - fs * 2.1);
  g.lineTo(axis.X(x) + fs * 0.45, y - fs * 2.1);
  g.closePath();
  g.fill();

  // Wertetabelle um x: Spalten x, links, rechts, stimmt
  const top = y + fs * 2.2;
  const r: Rect = { x: 8, y: top, w: W - 16, h: H - top - 8 };
  if (r.h < 60) return;
  if (v.veiled) return cardRows(v, r, [{ text: v.tr('veil'), color: th.muted }], th.series[0]);
  drawCard(g, r, th, th.series[0]);
  const offs = v.narrow ? [-1, -0.5, 0, 0.5, 1] : [-3, -2, -1, 0, 1, 2, 3];
  const values = offs.map((o) => clamp(x, -10 - offs[0]!, 10 - offs[offs.length - 1]!) + o);
  const labelW = Math.max(56, fs * 4.6);
  const cw = (r.w - 12 - labelW) / values.length;
  const rows = [
    { name: 'x', get: (z: number) => num(v, z), color: th.text },
    { name: v.tr('left'), get: (z: number) => num(v, p.a * z + p.b), color: th.series[0]! },
    { name: v.tr('right'), get: (z: number) => num(v, p.c * z + p.d), color: th.series[1]! },
    { name: v.tr('holds'), get: (z: number) => (inSolution(sol, z) ? '✓' : '✗'), color: th.text },
  ];
  const lh = Math.min(fs * 2.4, (r.h - 12) / rows.length);
  const y0 = r.y + (r.h - lh * rows.length) / 2;
  values.forEach((z, i) => {
    if (Math.abs(z - x) > 1e-9) return;
    roundRect(g, r.x + 6 + labelW + i * cw + 1, y0, cw - 2, lh * rows.length, 7);
    g.fillStyle = withAlpha(th.series[0]!, 0.16);
    g.fill();
  });
  rows.forEach((row, j) => {
    const cy = y0 + lh * (j + 0.5);
    fit(v, row.name, r.x + 12, cy, labelW - 10, 700, fs * 0.95, th.muted, 'left');
    values.forEach((z, i) => {
      const t = row.get(z);
      const col = t === '✓' ? okCol : t === '✗' ? badCol : row.color;
      fit(v, t, r.x + 6 + labelW + i * cw + cw / 2, cy, cw - 4, j === 0 || t === '✓' || t === '✗' ? 800 : 500, fs, col);
    });
  });
}
