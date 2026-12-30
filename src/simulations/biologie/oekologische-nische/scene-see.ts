/** Ansicht „Nischen am See“: Querschnitt mit Tiefenskala, fünf Wasservögel, Suchtiefen im Vergleich. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { drawGrebe, drawHeron, drawMallard, drawSwan, drawTuftedDuck, WATER_Y } from './art-birds';
import { badge, chipRow, figure, photoOr, scene, tone, vGrad, type Draw } from './common';
import { BIRD_IDS, BIRDS, depthPos, LAKE_DEPTH, type BirdId } from './model';

export interface LakeState {
  bird: BirdId;
}

const SERIES: Record<BirdId, number> = { graureiher: 4, stockente: 2, schwan: 5, reiherente: 0, haubentaucher: 1 };
const colorOf = (v: PanelView, id: BirdId): string => v.th.series[SERIES[id]]!;

const PORTRAIT: Record<BirdId, Draw> = {
  graureiher: (g) => drawHeron(g),
  stockente: (g) => drawMallard(g),
  schwan: (g) => drawSwan(g),
  reiherente: (g) => drawTuftedDuck(g),
  haubentaucher: (g) => drawGrebe(g),
};

/** Seeboden: Lage (0 links … 1 rechts) und Tiefe in m */
const PROFILE: readonly (readonly [number, number])[] = [
  [0, 0],
  [0.035, 0],
  [0.12, 0.42],
  [0.28, 0.75],
  [0.43, 1.15],
  [0.54, 2.8],
  [0.65, 4.7],
  [0.78, 5.9],
  [1, 6],
];
const bottomAt = (x: number): number => {
  for (let i = 1; i < PROFILE.length; i++) {
    const [x1, d1] = PROFILE[i]!;
    const [x0, d0] = PROFILE[i - 1]!;
    if (x <= x1) return d0 + ((d1 - d0) * (x - x0)) / Math.max(1e-6, x1 - x0);
  }
  return LAKE_DEPTH;
};

const ease = (s: number): number => s * s * (3 - 2 * s);
/** Tauchgang: 0 oben, 1 in der Tiefe */
function dive(p: number): number {
  if (p < 0.2) return 0;
  if (p < 0.4) return ease((p - 0.2) / 0.2);
  if (p < 0.75) return 1;
  if (p < 0.95) return 1 - ease((p - 0.75) / 0.2);
  return 0;
}

function smallFish(v: PanelView, x: number, y: number, s: number, flip: boolean): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.scale(flip ? -s : s, s);
  g.fillStyle = tone(v, '#5a7488', '#9db8cc');
  g.beginPath();
  g.ellipse(0, 0, 8, 3, 0, 0, Math.PI * 2);
  g.moveTo(-7, 0);
  g.lineTo(-13, -4);
  g.lineTo(-13, 4);
  g.fill();
  g.fillStyle = tone(v, '#1c2a36', '#10181f');
  g.beginPath();
  g.arc(4.5, -0.6, 0.9, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function frog(v: PanelView, x: number, y: number, s: number): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = '#5b9a35';
  g.beginPath();
  g.ellipse(0, -3, 7, 4.5, -0.25, 0, Math.PI * 2);
  g.ellipse(5.5, -6, 3.5, 2.8, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#46782a';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-3, -2);
  g.lineTo(-9, 0);
  g.lineTo(-3, 1);
  g.moveTo(4, -1);
  g.lineTo(6, 1);
  g.stroke();
  g.fillStyle = '#15200c';
  g.beginPath();
  g.arc(6.5, -7.5, 1, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function lake(v: PanelView, r: Rect, s: LakeState): void {
  const g = v.g;
  const small = r.w < 500;
  const sky = Math.max(small ? 82 : 96, r.h * 0.36);
  const ys = r.y + sky;
  const axisW = 40;
  const w = r.w - axisW;
  const H = r.h - sky - 14;
  const X = (f: number) => r.x + f * w;
  const Y = (m: number) => ys + depthPos(m) * H;
  scene(v, r, () => {
    g.fillStyle = vGrad(v, r.y, ys, v.th.dark ? ['#14223a', '#2a3b52'] : ['#bfe0f8', '#eaf6fc']);
    g.fillRect(r.x, r.y, r.w, sky);
    // fernes Ufer
    g.fillStyle = tone(v, '#8fb58a', '#27402f');
    g.beginPath();
    g.moveTo(r.x, ys);
    for (let i = 0; i <= 24; i++) g.lineTo(r.x + (r.w * i) / 24, ys - 12 - 9 * Math.abs(Math.sin(i * 1.9)) - (i < 4 ? 10 : 0));
    g.lineTo(r.x + r.w, ys);
    g.fill();
    g.fillStyle = vGrad(v, ys, r.y + r.h, v.th.dark ? ['#1d4560', '#112c44', '#0a1a2c'] : ['#a9dbf0', '#5ea6cf', '#2f6890']);
    g.fillRect(r.x, ys, r.w, r.y + r.h - ys);
    // Boden
    g.beginPath();
    g.moveTo(r.x, ys - 7);
    g.lineTo(X(0.035), ys);
    for (const [f, d] of PROFILE.slice(2)) g.lineTo(X(f), Y(d));
    g.lineTo(r.x + r.w, Y(LAKE_DEPTH));
    g.lineTo(r.x + r.w, r.y + r.h);
    g.lineTo(r.x, r.y + r.h);
    g.closePath();
    g.fillStyle = vGrad(v, ys, r.y + r.h, v.th.dark ? ['#54432f', '#2b2318'] : ['#b59a6c', '#77603f']);
    g.fill();
    // Wasserpflanzen im flachen Bereich
    const rnd = seededRandom(5);
    for (let i = 0; i < 26; i++) {
      const f = 0.2 + rnd() * 0.3;
      const by = Y(bottomAt(f)) + 2;
      const high = (by - ys) * (0.25 + rnd() * 0.45);
      const sway = v.still ? 0 : Math.sin(v.time * 1.2 + i) * 4;
      g.strokeStyle = tone(v, i % 2 ? '#3f7d34' : '#5c9a3e', i % 2 ? '#2c5428' : '#3d6b30');
      g.lineWidth = 2.4;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(X(f), by);
      g.quadraticCurveTo(X(f) - 6, by - high * 0.5, X(f) + sway, by - high);
      g.stroke();
    }
    // Muscheln am Boden
    for (let i = 0; i < 12; i++) {
      const f = 0.57 + rnd() * 0.14;
      const x = X(f);
      const y = Y(bottomAt(f)) - 1;
      g.fillStyle = tone(v, '#4a3b52', '#8b7896');
      g.beginPath();
      g.ellipse(x, y, 5.5, 3.2, rnd() - 0.5, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = tone(v, '#c8b9d0', '#d5c8de');
      g.lineWidth = 0.8;
      g.beginPath();
      g.arc(x, y + 1, 3, Math.PI * 1.15, Math.PI * 1.85);
      g.stroke();
    }
    // Schilf am Ufer
    for (let i = 0; i < 14; i++) {
      const x = r.x + 4 + rnd() * w * 0.075;
      const h = sky * (0.35 + rnd() * 0.4);
      g.strokeStyle = tone(v, '#7f9a3c', '#4d6030');
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, ys + 3);
      g.quadraticCurveTo(x - 2, ys - h * 0.5, x + (v.still ? 3 : Math.sin(v.time + i) * 4), ys - h);
      g.stroke();
      if (i % 3 === 0) {
        g.fillStyle = tone(v, '#7a4a24', '#5f3b20');
        roundRect(g, x - 1.5, ys - h - 2, 4.5, 12, 2);
        g.fill();
      }
    }
    // Suchtiefe des gewählten Vogels
    if (!v.hide) {
      const b = BIRDS[s.bird];
      g.fillStyle = withAlpha(colorOf(v, s.bird), 0.24);
      g.fillRect(r.x, Y(b.from), w, Y(b.to) - Y(b.from));
      g.strokeStyle = colorOf(v, s.bird);
      g.lineWidth = 1.5;
      g.setLineDash([6, 4]);
      for (const m of [b.from, b.to]) {
        g.beginPath();
        g.moveTo(r.x, Y(m));
        g.lineTo(r.x + w, Y(m));
        g.stroke();
      }
      g.setLineDash([]);
    }
    // Beute
    frog(v, X(0.052), ys + 2, small ? 1 : 1.4);
    const t = v.still ? 0 : v.time;
    smallFish(v, X(0.165) + Math.sin(t * 0.9) * 6, Y(0.25), small ? 0.6 : 0.8, Math.cos(t * 0.9) < 0);
    for (let i = 0; i < 5; i++) smallFish(v, X(0.86 + (i % 3) * 0.035) + Math.sin(t * 0.6 + i) * 9, Y(3.6 + i * 0.42) + Math.cos(t + i) * 3, small ? 0.75 : 1, Math.cos(t * 0.6 + i) < 0);

    /* Vögel */
    const size = Math.min(w * (small ? 0.19 : 0.14), sky * 1.05);
    const clock = v.still ? 0 : v.time;
    const bob = (i: number) => (v.still ? 0 : Math.sin(v.time * 2 + i * 1.7) * 1.5);
    const boxes: Partial<Record<BirdId, Rect>> = {};
    /** Schwimmvogel: Bezugspunkt (46, Wasserlinie) der Zeichnung */
    const swimmer = (cx: number, cy: number, sz: number, angle: number, draw: Draw) => {
      g.save();
      g.translate(cx, cy);
      g.rotate(angle);
      g.scale(sz / 100, sz / 100);
      g.translate(-46, -WATER_Y + 4);
      draw(g);
      g.restore();
    };
    // Graureiher steht im flachen Wasser
    {
      const foot = Y(bottomAt(0.12));
      const sz = Math.min(size * 1.5, (foot - r.y - (small ? 42 : 34)) / 0.9);
      const q: Rect = { x: X(0.115) - sz * 0.55, y: foot - sz * 0.93, w: sz, h: sz };
      const p = (clock / 6) % 1;
      const strike = v.still ? 0 : p > 0.7 && p < 0.95 ? Math.sin(((p - 0.7) / 0.25) * Math.PI) : 0;
      figure(v, q, (c) => drawHeron(c, strike), { flip: false, w: 100, h: 100 });
      boxes.graureiher = q;
    }
    // Stockente gründelt
    {
      const p = v.hide ? 0 : v.still ? 0.55 : (clock / 7 + 0.45) % 1;
      const d = dive(p);
      swimmer(X(0.275), ys + bob(1) + d * size * 0.02, size * 0.95, d * 1.3, (c) => drawMallard(c, v.still ? 0 : Math.sin(v.time * 5)));
      boxes.stockente = { x: X(0.275) - size * 0.45, y: ys - size * 0.45, w: size * 0.9, h: size * 0.8 };
    }
    // Höckerschwan taucht Kopf und Hals ein
    {
      const p = v.hide ? 0 : v.still ? 0.55 : (clock / 8 + 0.15) % 1;
      const d = dive(p);
      const sz = size * 1.3;
      swimmer(X(0.415), ys + bob(2), sz, d * 0.42, (c) => drawSwan(c, d, v.still ? 0 : Math.sin(v.time * 4)));
      boxes.schwan = { x: X(0.415) - sz * 0.42, y: ys - sz * 0.55, w: sz * 0.9, h: sz * 0.8 };
    }
    // Taucher
    const diver = (id: BirdId, f: number, depth: number, sz: number, offset: number, draw: (c: CanvasRenderingContext2D, paddle: number) => void) => {
      const p = v.hide ? 0 : v.still ? 0.55 : (clock / 9 + offset) % 1;
      const d = dive(p);
      const going = p > 0.2 && p < 0.4 ? 0.9 : p > 0.75 && p < 0.95 ? -0.8 : 0;
      const cy = ys + (Y(depth) - ys) * d + (d < 0.02 ? bob(offset * 9) : 0);
      const sway = d > 0.98 ? Math.sin(v.time * 1.4) * w * 0.012 : 0;
      swimmer(X(f) + sway, cy, sz, going, (c) => draw(c, v.still ? 0 : Math.sin(v.time * 9)));
      boxes[id] = { x: X(f) - sz * 0.45, y: cy - sz * 0.45, w: sz * 0.9, h: sz * 0.7 };
      // Luftblasen
      if (d > 0.05) {
        g.strokeStyle = 'rgba(255,255,255,0.7)';
        g.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
          const rise = ((v.time * 0.6 + i * 0.21) % 1) * (cy - ys - 10);
          g.beginPath();
          g.arc(X(f) - sz * 0.3 + Math.sin(i * 3 + v.time) * 4, cy - 8 - rise, 1.6 + (i % 3), 0, Math.PI * 2);
          g.stroke();
        }
      }
    };
    diver('reiherente', 0.625, 3.6, size * 0.9, 0.35, (c, p) => drawTuftedDuck(c, p));
    diver('haubentaucher', 0.8, 4.4, size * 1.05, 0.65, (c, p) => drawGrebe(c, p));
    // Wasser vor den Teilen unter der Oberfläche
    g.fillStyle = withAlpha(tone(v, '#4d97c4', '#17344c'), 0.16);
    g.fillRect(r.x, ys, w, H * 0.45);
    g.strokeStyle = tone(v, 'rgba(255,255,255,0.9)', 'rgba(180,215,240,0.7)');
    g.lineWidth = 2;
    g.beginPath();
    for (let x = X(0.035); x <= r.x + r.w; x += 5) g.lineTo(x, ys + Math.sin(x / 13 + (v.still ? 0 : v.time * 2)) * 1.3);
    g.stroke();

    // Tiefenskala
    g.fillStyle = withAlpha(tone(v, '#ffffff', '#101826'), 0.85);
    g.fillRect(r.x + w, ys - 16, axisW, r.y + r.h - ys + 16);
    for (const m of [0, 0.5, 1, 2, 4, 6]) {
      g.strokeStyle = v.th.axis;
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(r.x + w, Y(m));
      g.lineTo(r.x + w + 6, Y(m));
      g.stroke();
      label(v, `${v.fmt.num(m, 1)}`, r.x + w + 9, Y(m), { size: 11.5 });
    }
    label(v, 'm', r.x + w + axisW / 2, ys - 8, { size: 12, weight: 700, align: 'center' });
    label(v, v.tr('sLake'), r.x + 14, r.y + 18, { size: 15, weight: 650, halo: true });
    badge(v, v.tr(`sp_${s.bird}`), r.x + r.w - 80, r.y + 18, r, { size: 13.5, color: colorOf(v, s.bird) });
    for (const id of BIRD_IDS) {
      const q = boxes[id]!;
      v.hit(`vogel_${id}`, q, v.tr(`sp_${id}`));
    }
  });
}

function bars(v: PanelView, r: Rect, s: LakeState, inner: number): void {
  const g = v.g;
  card(v, r, v.th.series[0]!);
  clipTo(v, r, () => {
    const y0 = cardTitle(v, r, v.tr('sDepths'), v.th.series[0]!, v.tr('sDepthsShort'));
    const nameW = Math.min(112, r.w * 0.34);
    const x0 = r.x + inner + nameW;
    const x1 = r.x + r.w - inner - 6;
    const X = (m: number) => x0 + depthPos(m) * (x1 - x0);
    const axisY = r.y + r.h - 38;
    const row = (axisY - y0) / BIRD_IDS.length;
    const sel = BIRDS[s.bird];
    for (const m of [0, 0.5, 1, 2, 4, 6]) {
      g.strokeStyle = v.th.grid;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(X(m), y0);
      g.lineTo(X(m), axisY);
      g.stroke();
      label(v, v.fmt.num(m, 1), X(m), axisY + 10, { size: 11.5, align: 'center', color: v.th.muted });
    }
    label(v, `${v.tr('sDepth')} · ${v.tr('sNote')}`, r.x + inner, r.y + r.h - 11, { size: fit(v, `${v.tr('sDepth')} · ${v.tr('sNote')}`, 11.5, r.w - 2 * inner), color: v.th.muted });
    BIRD_IDS.forEach((id, i) => {
      const y = y0 + i * row;
      const on = id === s.bird;
      if (on) {
        roundRect(g, r.x + 6, y + 1, r.w - 12, row - 2, 7);
        g.fillStyle = withAlpha(colorOf(v, id), 0.14);
        g.fill();
      }
      const name = v.tr(`sp_${id}`);
      label(v, name, r.x + inner, y + row / 2, { size: fit(v, name, 12.5, nameW - 4, on ? 700 : 500), weight: on ? 700 : 500 });
      if (v.hide) {
        label(v, '?', (x0 + x1) / 2, y + row / 2, { size: 13, align: 'center', color: v.th.muted });
      } else {
        const b = BIRDS[id];
        const h = Math.min(13, row - 6);
        roundRect(g, X(b.from), y + (row - h) / 2, Math.max(4, X(b.to) - X(b.from)), h, h / 2);
        g.fillStyle = withAlpha(colorOf(v, id), on ? 1 : 0.6);
        g.fill();
        // gemeinsame Tiefe mit dem gewählten Vogel
        const lo = Math.max(b.from, sel.from);
        const hi = Math.min(b.to, sel.to);
        if (!on && hi > lo) {
          g.strokeStyle = v.th.text;
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(X(lo), y + (row + h) / 2 + 2);
          g.lineTo(X(hi), y + (row + h) / 2 + 2);
          g.stroke();
        }
      }
      v.hit(`vogel_${id}`, { x: r.x + 6, y, w: r.w - 12, h: row }, name);
    });
  });
}

function info(v: PanelView, r: Rect, s: LakeState, inner: number): void {
  const col = colorOf(v, s.bird);
  card(v, r, col);
  clipTo(v, r, () => {
    const y0 = cardTitle(v, r, v.tr(`sp_${s.bird}`), col);
    const imgW = Math.min(92, r.w * 0.27);
    photoOr(v, s.bird, { x: r.x + r.w - imgW - 8, y: r.y + 8, w: imgW, h: imgW }, PORTRAIT[s.bird]);
    let y = y0 + 2;
    if (v.hide) {
      paragraph(v, v.tr('sHidden'), r.x + inner, y, r.w - 2 * inner - imgW, { size: 13.5, maxH: r.y + r.h - y - 6 });
      return;
    }
    const rows = [
      [v.tr('sFood'), v.tr(`f_${s.bird}`)],
      [v.tr('sRange'), v.tr(`r_${s.bird}`)],
      [v.tr('sWay'), v.tr(`w_${BIRDS[s.bird].method}`)],
    ] as const;
    const tall = r.h > 150;
    for (const [k, val] of rows) {
      const w = r.w - 2 * inner - (y < r.y + imgW ? imgW : 0);
      if (tall) {
        label(v, k, r.x + inner, y + 6, { size: 11.5, color: v.th.muted });
        label(v, val, r.x + inner, y + 22, { size: fit(v, val, 14, w, 650), weight: 650 });
        y += 34;
      } else {
        const text = `${k}: ${val}`;
        label(v, text, r.x + inner, y + 8, { size: fit(v, text, 13, w), weight: 600 });
        y += 19;
      }
    }
    if (r.y + r.h - y > 34) paragraph(v, v.tr('sNiche'), r.x + inner, y + 2, r.w - 2 * inner, { size: 12.5, color: v.th.muted, maxH: r.y + r.h - y - 6 });
  });
}

export function drawSee(v: PanelView, r: Rect, s: LakeState): void {
  const { pad, gap, inner, narrow } = frame(r);
  const full = r.w - 2 * pad;
  if (narrow) {
    const chips: Rect = { x: pad, y: pad, w: full, h: 52 };
    chipRow(v, chips, BIRD_IDS.map((id) => ({ id: `vogel_${id}`, text: '', on: id === s.bird, draw: (q: Rect) => photoOr(v, id, { x: q.x, y: q.y, w: q.w, h: q.h + 18 }, PORTRAIT[id]) })), colorOf(v, s.bird), 4);
    const top = chips.y + chips.h + gap;
    const h = r.h - top - pad - 2 * gap;
    const lakeH = Math.round(h * 0.39);
    const barsH = Math.round(h * 0.33);
    lake(v, { x: pad, y: top, w: full, h: lakeH }, s);
    bars(v, { x: pad, y: top + lakeH + gap, w: full, h: barsH }, s, inner);
    info(v, { x: pad, y: top + lakeH + barsH + 2 * gap, w: full, h: h - lakeH - barsH }, s, inner);
  } else {
    const h = r.h - 2 * pad - gap;
    const lakeH = Math.round(h * 0.57);
    lake(v, { x: pad, y: pad, w: full, h: lakeH }, s);
    const lw = Math.round(full * 0.56);
    bars(v, { x: pad, y: pad + lakeH + gap, w: lw, h: h - lakeH }, s, inner);
    info(v, { x: pad + lw + gap, y: pad + lakeH + gap, w: full - lw - gap, h: h - lakeH }, s, inner);
  }
}
