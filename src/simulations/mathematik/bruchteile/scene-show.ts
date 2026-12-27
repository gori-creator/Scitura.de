/** „Bruch darstellen“: Pizza, Blechkuchen, Strecke, Messbecher, Schokolade, Menge. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { box, cakeFill, chocoPiece, cup, egg, marble, plate, sliceAngle, tray, wedge } from './food';
import { inset, tiles } from './layout';
import { gridFor, groupSize, mixed } from './model';
import { shadowOn, tag, write, type Block, type View } from './ui';
import { decimalLine, parts } from './words';

export const MAX_WHOLES = 3;
export type Shape = 'pizza' | 'kuchen' | 'strecke' | 'becher' | 'schoko' | 'menge';

export interface ShowState {
  shape: Shape;
  z: number;
  n: number;
  k: number;
  decimal: boolean;
  /** Fortschritt beim Schneiden (0…1) */
  cut: number;
  /** wie weit jedes Teil herausgezogen ist (0…1) */
  lift: number[];
  hover: number;
}

const wholesOf = (s: ShowState) => Math.max(1, Math.min(MAX_WHOLES, Math.ceil(s.z / s.n)));

function pieceLabel(v: View, i: number, n: number): string {
  return v.say(`Teil ${(i % n) + 1} von ${n}`, `Part ${(i % n) + 1} of ${n}`);
}

function pizzas(v: View, area: Rect, s: ShowState): void {
  const { n } = s;
  tiles(area, wholesOf(s), 1).forEach((t, w) => {
    const R = t.w / 2;
    const cx = t.x + R;
    const cy = t.y + R;
    plate(v, cx, cy, R);
    const rad = R * 0.8;
    for (let j = 0; j < n; j++) {
      const i = w * n + j;
      const taken = i < s.z;
      const up = s.lift[i] ?? 0;
      const mid = (sliceAngle(j, n) + sliceAngle(j + 1, n)) / 2;
      const off = n === 1 ? 0 : up * rad * 0.19;
      const ox = cx + Math.cos(mid) * off;
      const oy = cy + Math.sin(mid) * off - up * rad * 0.03;
      wedge(v, ox, oy, rad, j, n, { dim: !taken, up: taken ? up : 0, outline: s.hover === i ? v.th.series[0]! : undefined });
      // Erweitern: jedes Stück feiner schneiden
      const g = v.g;
      g.save();
      g.setLineDash([6, 4]);
      g.strokeStyle = '#ffffff';
      g.lineWidth = 2.5;
      for (let q = 1; q < s.k; q++) {
        const a = sliceAngle(j * s.k + q, n * s.k);
        const len = rad * Math.max(0, s.cut * 1.4 - 0.4);
        g.beginPath();
        g.moveTo(ox, oy);
        g.lineTo(ox + Math.cos(a) * len, oy + Math.sin(a) * len);
        g.stroke();
      }
      g.restore();
      const a0 = sliceAngle(j, n) + Math.PI / 2;
      v.hit({
        id: `p${i}`,
        label: pieceLabel(v, i, n),
        r: { x: cx + Math.cos(mid) * rad * 0.6 - 16, y: cy + Math.sin(mid) * rad * 0.6 - 16, w: 32, h: 32 },
        contains: (px, py) => {
          if (Math.hypot(px - cx, py - cy) > R) return false;
          let a = Math.atan2(py - cy, px - cx) + Math.PI / 2;
          if (a < 0) a += Math.PI * 2;
          return n === 1 || (a >= a0 && a < a0 + (Math.PI * 2) / n);
        },
      });
    }
  });
}

function cakes(v: View, area: Rect, s: ShowState): void {
  const { n } = s;
  const count = wholesOf(s);
  tiles(inset(area, 6), count, 1.25, 30).forEach((t, w) => {
    const h = Math.min(t.h * 0.78, t.w * 0.7);
    const r: Rect = { x: t.x + 8, y: t.y + (t.h - h) / 2 + h * 0.06, w: t.w - 16, h };
    tray(v, r);
    const pw = r.w / n;
    const g = v.g;
    for (let j = 0; j < n; j++) {
      const i = w * n + j;
      const taken = i < s.z;
      const up = (s.lift[i] ?? 0) * Math.min(22, h * 0.13);
      const piece: Rect = { x: r.x + j * pw + 1, y: r.y - up, w: pw - 2, h: r.h };
      g.save();
      if (taken) shadowOn(v, 12, 4 + up * 0.7);
      g.fillStyle = '#c99a52';
      g.fillRect(piece.x, piece.y, piece.w, piece.h + Math.min(8, up));
      g.shadowColor = 'transparent';
      g.beginPath();
      g.rect(piece.x, piece.y, piece.w, piece.h);
      g.clip();
      cakeFill(v, { x: r.x, y: r.y - up, w: r.w, h: r.h });
      if (!taken) {
        g.fillStyle = v.th.dark ? 'rgba(20,24,32,0.55)' : 'rgba(255,255,255,0.58)';
        g.fillRect(piece.x, piece.y, piece.w, piece.h);
      }
      g.restore();
      g.save();
      g.strokeStyle = s.hover === i ? v.th.series[0]! : '#ffffff';
      g.lineWidth = s.hover === i ? 3 : 2;
      g.strokeRect(piece.x, piece.y, piece.w, piece.h);
      g.setLineDash([6, 4]);
      for (let q = 1; q < s.k; q++) {
        const y = piece.y + (q * r.h) / s.k;
        g.beginPath();
        g.moveTo(piece.x + 2, y);
        g.lineTo(piece.x + 2 + (piece.w - 4) * Math.max(0, s.cut * 1.4 - 0.4), y);
        g.stroke();
      }
      g.restore();
      v.hit({ id: `p${i}`, label: pieceLabel(v, i, n), r: { x: piece.x, y: piece.y, w: piece.w, h: piece.h } });
    }
  });
}

function line(v: View, area: Rect, s: ShowState): void {
  const { n } = s;
  const count = wholesOf(s);
  const g = v.g;
  const x0 = area.x + 14;
  const unit = (area.w - 28) / count;
  const y = area.y + area.h * 0.58;
  const bh = Math.min(64, area.h * 0.2);
  box(v, { x: area.x, y: y - bh - 46, w: area.w, h: bh + 100 }, v.th.bg);
  for (let i = 0; i < count * n; i++) {
    const taken = i < s.z;
    const up = (s.lift[i] ?? 0) * 12;
    const r: Rect = { x: x0 + (i * unit) / n + 1.5, y: y - bh - 8 - up, w: unit / n - 3, h: bh };
    g.save();
    if (taken) shadowOn(v, 6, 3 + up * 0.4);
    g.fillStyle = taken ? v.th.series[3]! : withAlpha(v.th.muted, 0.18);
    roundRect(g, r.x, r.y, r.w, r.h, Math.min(8, r.w / 3));
    g.fill();
    g.shadowColor = 'transparent';
    if (taken) {
      g.fillStyle = 'rgba(255,255,255,0.28)';
      g.fillRect(r.x + 2, r.y + 4, r.w - 4, bh * 0.18);
    }
    if (s.hover === i) {
      g.strokeStyle = v.th.series[0]!;
      g.lineWidth = 3;
      g.strokeRect(r.x, r.y, r.w, r.h);
    }
    g.restore();
    v.hit({ id: `p${i}`, label: pieceLabel(v, i, n), r });
  }
  g.strokeStyle = v.th.axis;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(x0 - 6, y);
  g.lineTo(x0 + count * unit + 8, y);
  g.stroke();
  const total = count * n * s.k;
  for (let j = 0; j <= total; j++) {
    const x = x0 + (j * unit) / (n * s.k);
    const whole = j % (n * s.k) === 0;
    const main = j % s.k === 0;
    const len = (whole ? 13 : main ? 9 : 5) * Math.min(1, s.cut * 1.5);
    g.lineWidth = whole ? 3 : 1.6;
    g.beginPath();
    g.moveTo(x, y - len);
    g.lineTo(x, y + len);
    g.stroke();
    if (whole) write(v, String(j / (n * s.k)), x, y + 30, { size: 19, weight: 800 });
    else if (main && unit / n > 30) write(v, `${j / s.k}/${n}`, x, y + 27, { size: 12, color: v.th.muted });
  }
}

function cups(v: View, area: Rect, s: ShowState): void {
  const { n } = s;
  const count = wholesOf(s);
  tiles(area, count, 0.82, 8).forEach((t, w) => {
    const filled = Math.max(0, Math.min(n, s.z - w * n));
    const inner = cup(v, t, n, filled, { fine: s.k, labels: true, cut: s.cut });
    for (let j = 0; j < n; j++) {
      const i = w * n + j;
      const r: Rect = { x: inner.x, y: inner.y + inner.h - (inner.h * (j + 1)) / n, w: inner.w, h: inner.h / n };
      v.hit({ id: `p${i}`, label: pieceLabel(v, i, n), r });
      if (s.hover === i) {
        v.g.strokeStyle = v.th.series[0]!;
        v.g.lineWidth = 3;
        v.g.strokeRect(r.x, r.y, r.w, r.h);
      }
    }
  });
}

function chocolates(v: View, area: Rect, s: ShowState): void {
  const { n } = s;
  const { cols, rows } = gridFor(n);
  tiles(inset(area, 8), wholesOf(s), 1.45, 22).forEach((t, w) => {
    // Stücke nicht zu länglich zeichnen
    const cell = Math.min(t.w / cols, (t.h / rows) * 1.15);
    const ch = Math.min(t.h / rows, cell * 1.9);
    const bw = cell * cols;
    const bh = ch * rows;
    const x0 = t.x + (t.w - bw) / 2;
    const y0 = t.y + (t.h - bh) / 2;
    for (let j = 0; j < n; j++) {
      const i = w * n + j;
      const taken = i < s.z;
      const up = s.lift[i] ?? 0;
      const r: Rect = { x: x0 + (j % cols) * cell + up * 4, y: y0 + Math.floor(j / cols) * ch - up * 9, w: cell, h: ch };
      chocoPiece(v, r, { dim: !taken, up: taken ? up : 0 });
      const g = v.g;
      g.save();
      g.setLineDash([5, 4]);
      g.strokeStyle = '#ffffff';
      g.lineWidth = 2;
      for (let q = 1; q < s.k; q++) {
        const y = r.y + (q * r.h) / s.k;
        g.beginPath();
        g.moveTo(r.x + 4, y);
        g.lineTo(r.x + 4 + (r.w - 8) * Math.max(0, s.cut * 1.4 - 0.4), y);
        g.stroke();
      }
      if (s.hover === i) {
        g.setLineDash([]);
        g.strokeStyle = v.th.series[0]!;
        g.lineWidth = 3;
        g.strokeRect(r.x, r.y, r.w, r.h);
      }
      g.restore();
      v.hit({ id: `p${i}`, label: pieceLabel(v, i, n), r });
    }
  });
}

/** Eine Menge in n gleichen Gruppen; die ersten z Gruppen sind genommen. */
export function groups(v: View, area: Rect, n: number, z: number, size: number, o: { lift?: number[]; hover?: number; tap?: boolean; item?: 'egg' | 'marble' } = {}): void {
  const { cols, rows } = gridFor(size);
  const item = o.item ?? (n * size === 12 ? 'egg' : 'marble');
  tiles(area, n, Math.max(0.6, Math.min(1.8, cols / rows)), 10).forEach((t, i) => {
    const taken = i < z;
    const up = o.lift?.[i] ?? (taken ? 1 : 0);
    const r: Rect = { x: t.x, y: t.y - up * 8, w: t.w, h: t.h };
    box(v, r, taken ? (v.th.dark ? '#6d5a2e' : '#ffe7a8') : v.th.dark ? '#3a4150' : '#f1f3f6', 12);
    if (o.hover === i) {
      v.g.strokeStyle = v.th.series[0]!;
      v.g.lineWidth = 3;
      roundRect(v.g, r.x, r.y, r.w, r.h, 12);
      v.g.stroke();
    }
    const d = Math.min((r.w - 8) / cols, (r.h - 8) / rows);
    for (let j = 0; j < size; j++) {
      const cx = r.x + r.w / 2 + ((j % cols) - (cols - 1) / 2) * d;
      const cy = r.y + r.h / 2 + (Math.floor(j / cols) - (rows - 1) / 2) * d;
      if (item === 'egg') egg(v, cx, cy, d * 0.42, '#c98a52', taken);
      else marble(v, cx, cy, d * 0.38, v.th.series[taken ? 0 : 3]!, !taken);
    }
    if (o.tap) v.hit({ id: `p${i}`, label: v.say(`Gruppe ${i + 1} von ${n}`, `Group ${i + 1} of ${n}`), r });
  });
}

export function drawShow(v: View, area: Rect, s: ShowState): void {
  const hintH = 26;
  const a = inset({ x: area.x, y: area.y, w: area.w, h: area.h - hintH }, 12);
  if (s.shape === 'pizza') pizzas(v, a, s);
  else if (s.shape === 'kuchen') cakes(v, a, s);
  else if (s.shape === 'strecke') line(v, a, s);
  else if (s.shape === 'becher') cups(v, a, s);
  else if (s.shape === 'schoko') chocolates(v, a, s);
  else groups(v, a, s.n, Math.min(s.z, s.n), groupSize(s.n), { lift: s.lift, hover: s.hover, tap: true });
  tag(v, v.say('Tippe auf ein Teil.', 'Tap a part.'), area.x + area.w / 2, area.y + area.h - 17, { size: 12.5, maxW: area.w - 12 });
}

export function showPanel(v: View, s: ShowState): Block[] {
  const { n, k } = s;
  const z = s.shape === 'menge' ? Math.min(s.z, n) : s.z;
  if (v.veiled)
    return [
      { t: 'eq', tokens: [{ z: '?', n: '?', color: v.th.series[3] }], size: 58 },
      { t: 'text', text: v.say('Welcher Bruch ist das?', 'Which fraction is this?'), size: 18, weight: 700 },
      { t: 'text', text: v.say('Zähle alle gleich großen Teile. Dann zähle die genommenen.', 'Count all equal parts. Then count the ones taken.'), size: 14 },
    ];
  const tokens: (string | { z: string; n: string; color?: string })[] = [{ z: String(z), n: String(n), color: v.th.series[3] }];
  if (k > 1) tokens.push('=', { z: String(z * k), n: String(n * k), color: v.th.series[0] });
  const m = mixed(z, n);
  if (z > n) {
    tokens.push('=', String(m.whole));
    if (m.rest) tokens.push({ z: String(m.rest), n: String(n) });
  }
  const blocks: Block[] = [{ t: 'eq', tokens, size: 56 }];
  const say = v.say;
  const wholes = m.whole === 1 ? say('1 Ganzes', '1 whole') : say(`${m.whole} Ganze`, `${m.whole} wholes`);
  let text = z > n ? (m.rest ? `${wholes} ${say('und', 'and')} ${m.rest}/${n}` : wholes) : say(`${z} von ${n} gleich großen Teilen`, `${z} of ${n} equal parts`);
  if (s.shape === 'menge') {
    const size = groupSize(n);
    const noun = n * size === 12 ? say('Eiern', 'eggs') : say('Murmeln', 'marbles');
    text = say(`${z} von ${n} gleichen Gruppen: ${z * size} von ${n * size} ${noun}`, `${z} of ${n} equal groups: ${z * size} of ${n * size} ${noun}`);
  }
  blocks.push({ t: 'text', text, size: 17, weight: 700 });
  if (s.shape === 'becher') blocks.push({ t: 'text', text: `${z}/${n} l ${1000 % n === 0 ? '=' : '≈'} ${v.fmt.num(Math.round((1000 * z) / n), 0)} ml`, size: 16 });
  else blocks.push({ t: 'text', text: parts(z, n, v.lang), size: 15, color: v.th.muted });
  if (s.decimal) blocks.push({ t: 'text', text: decimalLine(v, z, n), size: 15 });
  if (z > MAX_WHOLES * n) blocks.push({ t: 'text', text: say('(Mehr Ganze sind nicht gezeichnet.)', '(Further wholes are not drawn.)'), size: 12, color: v.th.muted });
  return blocks;
}
