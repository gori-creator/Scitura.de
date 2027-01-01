/** Ansicht „Regelkreis im Körper“: Organe, Blutbahn und wandernde Teilchen; Pfeile folgen dem Zustand. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chip, clipTo, fit, frame, label, paragraph, wrap, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { bloodGlucose, CUBE_GRAMS, mmol } from './model';
import { along, at, BODY, CENTER, drawOrgan, drawTorso, drawVessel, type OrganId, type Placed } from './organs';
import { drawParticle, nameLines, particleColor, particleLegend, type ParticleId } from './parts';

export type Zustand = 'hoch' | 'normal' | 'niedrig';
export const ZUSTAND: readonly Zustand[] = ['hoch', 'normal', 'niedrig'];
/** Beispielwerte der drei Zustände in mg/dL */
export const LEVEL: Record<Zustand, number> = { hoch: 160, normal: 90, niedrig: 60 };

type Path = readonly (readonly [number, number])[];
const trunk = 100;
/** Weg vom Stamm der Blutbahn in ein Organ */
const branch = (id: OrganId): Path => {
  const [x, y] = CENTER[id];
  if (id === 'gehirn') return [[trunk, 62], [x, y + 8]];
  if (id === 'pankreas') return [[trunk, y], [x, y]];
  return [[trunk, y], [x, y]];
};
const route = (from: OrganId | null, to: OrganId): Path => {
  const b = branch(to);
  const a: Path = from ? [...branch(from)].reverse() : [[trunk, 140]];
  return [...a, ...b];
};

interface Flow {
  what: ParticleId;
  from: OrganId | null;
  to: OrganId;
  n: number;
}
const FLOWS: Record<Zustand, readonly Flow[]> = {
  hoch: [
    { what: 'glucose', from: null, to: 'muskel', n: 4 },
    { what: 'glucose', from: null, to: 'fett', n: 4 },
    { what: 'glucose', from: null, to: 'leber', n: 3 },
    { what: 'glucose', from: null, to: 'gehirn', n: 2 },
    { what: 'insulin', from: 'pankreas', to: 'leber', n: 3 },
    { what: 'insulin', from: 'pankreas', to: 'muskel', n: 3 },
    { what: 'insulin', from: 'pankreas', to: 'fett', n: 3 },
  ],
  normal: [
    { what: 'glucose', from: 'leber', to: 'gehirn', n: 3 },
    { what: 'glucose', from: 'leber', to: 'muskel', n: 1 },
    { what: 'glucose', from: 'leber', to: 'fett', n: 1 },
    { what: 'insulin', from: 'pankreas', to: 'muskel', n: 1 },
    { what: 'glukagon', from: 'pankreas', to: 'leber', n: 1 },
  ],
  niedrig: [
    { what: 'glucose', from: 'leber', to: 'gehirn', n: 5 },
    { what: 'glucose', from: 'leber', to: 'muskel', n: 1 },
    { what: 'glukagon', from: 'pankreas', to: 'leber', n: 5 },
  ],
};
/** Glucose im Stamm der Blutbahn */
const IN_BLOOD: Record<Zustand, number> = { hoch: 14, normal: 8, niedrig: 4 };

/** Lage der Beschriftung: Organ, Seite (−1 links), Höhe im Entwurfsraum */
const LABELS: readonly { id: OrganId; side: -1 | 1; y: number }[] = [
  { id: 'gehirn', side: 1, y: 22 },
  { id: 'leber', side: -1, y: 160 },
  { id: 'pankreas', side: 1, y: 186 },
  { id: 'fett', side: -1, y: 270 },
  { id: 'muskel', side: 1, y: 270 },
];
const ORGANS: readonly OrganId[] = ['gehirn', 'leber', 'pankreas', 'muskel', 'fett'];

export interface KreisState {
  zustand: Zustand;
}

function body(v: PanelView, r: Rect, s: KreisState): void {
  const g = v.g;
  card(v, r);
  const scale = Math.min((r.w - 8) / (BODY.w + 180), (r.h - 14) / BODY.h);
  const k = Math.min(scale < 0.6 ? (r.h - 14) / BODY.h : scale, (r.h - 14) / BODY.h, (r.w - 150) / BODY.w);
  const p: Placed = { s: k, x: r.x + (r.w - BODY.w * k) / 2, y: r.y + r.h - BODY.h * k - 2 };
  clipTo(v, r, () => {
    drawTorso(v, p);
    drawVessel(v, p, [[trunk, 56], [trunk, 318]], 9);
    for (const id of ORGANS) drawVessel(v, p, branch(id), 6);
    for (const id of ORGANS) drawOrgan(v, p, id);
    const t = v.still ? 0.35 : v.time;
    // Glucose, die im Blut unterwegs ist
    const n = IN_BLOOD[s.zustand];
    for (let i = 0; i < n; i++) {
      const q = at(p, trunk + Math.sin(i * 2.7) * 3, 64 + (((i / n + t * 0.05) % 1) * 250));
      drawParticle(v, 'glucose', q.x, q.y, Math.max(3, 3.6 * k));
    }
    FLOWS[s.zustand].forEach((f, fi) => {
      const path = route(f.from, f.to);
      const c = particleColor(v, f.what);
      // Pfeilspitze kurz vor dem Ziel
      const a = along(path, 0.8);
      const b = along(path, 0.84);
      const tip = at(p, b.x, b.y);
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      const len = 9 * Math.max(0.8, k);
      g.beginPath();
      g.moveTo(tip.x + Math.cos(ang) * len * 0.6, tip.y + Math.sin(ang) * len * 0.6);
      g.lineTo(tip.x - Math.cos(ang - 0.55) * len, tip.y - Math.sin(ang - 0.55) * len);
      g.lineTo(tip.x - Math.cos(ang + 0.55) * len, tip.y - Math.sin(ang + 0.55) * len);
      g.closePath();
      g.fillStyle = mixColor(c, v.th.dark ? '#ffffff' : '#000000', 0.25);
      g.fill();
      for (let i = 0; i < f.n; i++) {
        const u = (i / f.n + t * 0.16 + fi * 0.13) % 1;
        const w = along(path, u);
        const q = at(p, w.x, w.y);
        drawParticle(v, f.what, q.x, q.y, Math.max(3.4, 4.4 * k));
      }
    });
  });
  const margin = (r.w - BODY.w * k) / 2;
  for (const l of LABELS) {
    const w = Math.max(74, margin + 14 * k - 6);
    const x = l.side < 0 ? r.x + 8 : r.x + r.w - 8;
    const align: CanvasTextAlign = l.side < 0 ? 'left' : 'right';
    const size = w < 100 ? 11.5 : 13;
    const name = v.tr(`o_${l.id}`);
    const lines0 = nameLines(v, name, w, size);
    let y = Math.max(r.y + 14, p.y + l.y * k - 6);
    for (const line of lines0) {
      label(v, line, x, y, { size, weight: 700, align, halo: true });
      y += size * 1.2;
    }
    const act = v.hide ? '?' : v.tr(`a_${l.id}_${s.zustand}`);
    const lines = wrap(v, act, w, size - 0.5);
    for (const line of lines) {
      label(v, line, x, y, { size: size - 0.5, align, halo: true, color: v.th.muted });
      y += size * 1.15;
    }
  }
}

/** Balken für den Blutzucker, linear von 40 bis 200 mg/dL, Nüchternbereich markiert */
export function gauge(v: PanelView, r: Rect, value: number | null): void {
  const g = v.g;
  const X = (q: number) => r.x + ((q - 40) / 160) * r.w;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, r.h / 2);
  g.fillStyle = withAlpha(v.th.text, 0.09);
  g.fill();
  g.fillStyle = withAlpha(v.th.series[2]!, 0.55);
  g.fillRect(X(70), r.y, X(99) - X(70), r.h);
  g.restore();
  for (const q of [70, 99, 140, 200]) {
    g.fillStyle = v.th.muted;
    g.fillRect(X(q) - 0.5, r.y + r.h, 1, 4);
    label(v, v.fmt.num(q), X(q) - (q === 200 ? 1 : 0), r.y + r.h + 12, { size: 11, align: q === 200 ? 'right' : 'center', color: v.th.muted });
  }
  if (value === null) return;
  const x = X(Math.max(40, Math.min(200, value)));
  g.beginPath();
  g.moveTo(x, r.y + r.h * 0.55);
  g.lineTo(x - 7, r.y - 6);
  g.lineTo(x + 7, r.y - 6);
  g.closePath();
  g.fillStyle = v.th.text;
  g.fill();
}

/** Zuckerwürfel als Vergleich; n darf gebrochen sein */
function cubes(v: PanelView, x: number, y: number, n: number, size: number): number {
  const img = v.image('zucker');
  const g = v.g;
  const count = Math.ceil(n - 0.001);
  for (let i = 0; i < count; i++) {
    const part = Math.min(1, n - i);
    const cx = x + i * (size + 3);
    g.save();
    g.beginPath();
    g.rect(cx, y, size * part, size);
    g.clip();
    if (img) g.drawImage(img, cx, y, size, size);
    else {
      roundRect(g, cx + 1, y + 1, size - 2, size - 2, 4);
      g.fillStyle = v.th.dark ? '#cfd6e0' : '#ffffff';
      g.fill();
      g.strokeStyle = withAlpha('#000000', 0.35);
      g.lineWidth = 1;
      g.stroke();
    }
    g.restore();
  }
  return count * (size + 3);
}

/** Regelkreis als vier Stationen im Uhrzeigersinn */
function loop(v: PanelView, r: Rect, z: Zustand): void {
  const g = v.g;
  const gx = 26;
  const gy = 22;
  const w = (r.w - gx) / 2;
  const h = (r.h - gy) / 2;
  const boxes: readonly [number, number, string][] = [
    [0, 0, 'mess'],
    [1, 0, 'steuer'],
    [1, 1, 'stell'],
    [0, 1, 'wirk'],
  ];
  const color = v.th.series[3]!;
  for (const [ix, iy, key] of boxes) {
    const x = r.x + ix * (w + gx);
    const y = r.y + iy * (h + gy);
    g.save();
    roundRect(g, x, y, w, h, 10);
    g.fillStyle = withAlpha(color, v.th.dark ? 0.16 : 0.08);
    g.fill();
    g.strokeStyle = withAlpha(color, 0.55);
    g.lineWidth = 1.4;
    g.stroke();
    g.restore();
    const head = v.tr(`lp_${key}`);
    label(v, head, x + w / 2, y + h * 0.3, { size: fit(v, head, 12.5, w - 10, 700), weight: 700, align: 'center' });
    const sub = v.hide ? '?' : v.tr(`lp_${key}_${z}`);
    label(v, sub, x + w / 2, y + h * 0.7, { size: fit(v, sub, 12, w - 8), align: 'center', color: v.th.muted });
  }
  const arrow = (x: number, y: number, a: number) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(-8, 0);
    g.lineTo(8, 0);
    g.moveTo(3, -5);
    g.lineTo(8, 0);
    g.lineTo(3, 5);
    g.stroke();
    g.restore();
  };
  arrow(r.x + w + gx / 2, r.y + h / 2, 0);
  arrow(r.x + r.w - w / 2, r.y + h + gy / 2, Math.PI / 2);
  arrow(r.x + w + gx / 2, r.y + r.h - h / 2, Math.PI);
  arrow(r.x + w / 2, r.y + h + gy / 2, -Math.PI / 2);
}

/** gezeichnetes Messgerät (Ersatz für das Foto), Anzeige mit Wert */
function meter(v: PanelView, r: Rect, value: string): void {
  const g = v.g;
  const img = v.image('messgeraet');
  if (img) {
    // Foto 384 × 384: Gerät im Ausschnitt 206 × 353, der Wert steht im dunklen Anzeigefeld
    const u = img.width / 384;
    const h = r.h + 12;
    const s = h / 353;
    const x = r.x + (r.w - 206 * s) / 2;
    const y = r.y - 4;
    g.drawImage(img, 89 * u, 16 * u, 206 * u, 353 * u, x, y, 206 * s, h);
    const cx = x + (192 - 89) * s;
    label(v, value, cx, y + (128 - 16) * s, { size: fit(v, value, 15, 122 * s, 750), weight: 750, align: 'center', color: '#ffffff' });
    return;
  }
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  const gr = g.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
  gr.addColorStop(0, v.th.dark ? '#4a5466' : '#c9d2df');
  gr.addColorStop(1, v.th.dark ? '#2b3340' : '#8d9ab0');
  g.fillStyle = gr;
  g.fill();
  roundRect(g, r.x + 6, r.y + 7, r.w - 12, r.h * 0.52, 5);
  g.fillStyle = v.th.dark ? '#b8cdb2' : '#dcebd5';
  g.fill();
  g.beginPath();
  g.arc(r.x + r.w / 2, r.y + r.h * 0.8, Math.min(7, r.h * 0.11), 0, Math.PI * 2);
  g.fillStyle = v.th.dark ? '#1a2230' : '#3c4658';
  g.fill();
  g.fillRect(r.x + r.w / 2 - 5, r.y + r.h - 1, 10, 6);
  g.restore();
  label(v, value, r.x + r.w / 2, r.y + 7 + r.h * 0.26, { size: fit(v, value, 18, r.w - 16, 750), weight: 750, align: 'center', color: '#152015' });
}

export function drawKreis(v: PanelView, r: Rect, s: KreisState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const bw = f.narrow ? full : Math.round((full - gap) * 0.6);
  const bh = f.narrow ? Math.round((H - gap) * 0.56) : H;
  body(v, { x: pad, y: pad, w: bw, h: bh }, s);
  const info: Rect = f.narrow ? { x: pad, y: pad + bh + gap, w: full, h: H - bh - gap } : { x: pad + bw + gap, y: pad, w: full - bw - gap, h: H };
  card(v, info);
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    let y = info.y + 8;
    const cw = (w - 12) / 3;
    ZUSTAND.forEach((z, i) => {
      const b = { x: x + i * (cw + 6), y, w: cw, h: 30 };
      chip(v, b, v.tr(`z_${z}`), s.zustand === z, v.th.series[3]!, 13);
      v.hit(`z_${z}`, b, v.tr(`z_${z}`));
    });
    y += 38;
    const value = LEVEL[s.zustand];
    const tall = info.h > 330;
    const mw = tall ? 92 : 68;
    const mh = tall ? 66 : 46;
    meter(v, { x, y, w: mw, h: mh }, v.hide ? '?' : v.fmt.num(value));
    const tx = x + mw + 10;
    label(v, v.tr('bz'), tx, y + mh * 0.18, { size: 12, color: v.th.muted });
    const big = v.hide ? '?' : `${v.fmt.num(value)} mg/dL`;
    label(v, big, tx, y + mh * 0.52, { size: fit(v, big, tall ? 24 : 20, x + w - tx, 750), weight: 750 });
    label(v, v.hide ? '? mmol/L' : `${v.fmt.num(mmol(value), 1)} mmol/L`, tx, y + mh * 0.87, { size: 12.5, color: v.th.muted });
    y += mh + 14;
    gauge(v, { x: x + 4, y, w: w - 8, h: 10 }, v.hide ? null : value);
    y += 30;
    const grams = bloodGlucose(value);
    if (info.h > 250) {
      const size = tall ? 24 : 18;
      const used = v.hide ? 0 : cubes(v, x, y, grams / CUBE_GRAMS, size);
      const text = v.hide ? v.tr('cubesAsk') : v.tr('cubes', { g: v.fmt.num(grams, 1) });
      const lines = wrap(v, text, w - used - 6, 12);
      lines.slice(0, 3).forEach((line, i) => label(v, line, x + used + (used ? 6 : 0), y + size / 2 + (i - (Math.min(3, lines.length) - 1) / 2) * 13, { size: 12 }));
      y += size + 8;
    }
    const legendH = particleLegend(v, ['glucose', 'insulin', 'glukagon'], x, info.y + info.h - 8, w, false);
    const room = info.y + info.h - 8 - legendH - y - 4;
    if (room > 24) {
      const key = v.hide ? 'kreisAsk' : `kreis_${s.zustand}`;
      y += paragraph(v, v.tr(key), x, y, w, { size: 13.5, maxH: room }) + 14;
      const left = info.y + info.h - 8 - legendH - y - 8;
      if (left >= 100) loop(v, { x, y: y + Math.max(0, (left - 140) / 2), w, h: Math.min(140, left) }, s.zustand);
    }
    particleLegend(v, ['glucose', 'insulin', 'glukagon'], x, info.y + info.h - 6 - legendH, w);
  });
}
