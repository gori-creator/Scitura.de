/** Ansicht „Zurück auf Anfang“: vier Faktoren machen aus einigen Hautzellen iPS-Zellen. */
import { groupThousands, mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { L, T, card, cardTitle, chipRow, fit, frame, label, loc, split, veil, zoomCircle, type PanelView } from '../../../sim-core/bio';
import { blob, cell, icon, palette, shadow, TAU } from './draw';
import { FACTORS, factorBits, ipsRange, ipsResult } from './model';
import { block, height } from './ui';

export interface IpsState {
  f: string;
  /** Fortschritt seit der Zugabe 0 bis 1 */
  run: number;
}

const COLORS = [0, 2, 3, 1] as const;

/** eine Hautzelle (Fibroblast), spindelförmig */
export function fibroblast(v: PanelView, x: number, y: number, len: number, a: number): void {
  const g = v.g;
  const p = palette(v);
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.beginPath();
  g.moveTo(-len / 2, 0);
  g.quadraticCurveTo(-len * 0.1, -len * 0.17, len / 2, 0);
  g.quadraticCurveTo(len * 0.1, len * 0.17, -len / 2, 0);
  g.fillStyle = mixColor(p.skin, '#000000', 0.06);
  g.fill();
  g.strokeStyle = mixColor(p.skin, '#000000', 0.35);
  g.lineWidth = 1;
  g.stroke();
  blob(v, 0, 0, len * 0.11, len * 0.06, p.nucleus);
  g.restore();
}

/** Kulturschale mit Hautzellen; bei `colony` > 0 wächst eine Kolonie runder Zellen */
export function culture(v: PanelView, cx: number, cy: number, R: number, colony: number): { x: number; y: number } {
  const g = v.g;
  const p = palette(v);
  const ry = R * 0.72;
  shadow(v, cx, cy + 10, R, ry);
  g.beginPath();
  g.ellipse(cx, cy + 5, R, ry, 0, 0, TAU);
  g.fillStyle = v.th.dark ? '#3a4558' : '#b9c4d6';
  g.fill();
  g.beginPath();
  g.ellipse(cx, cy, R, ry, 0, 0, TAU);
  g.fillStyle = mixColor(v.th.series[1]!, p.base, v.th.dark ? 0.78 : 0.86);
  g.fill();
  g.strokeStyle = v.th.dark ? '#8c99aa' : '#8f9db1';
  g.lineWidth = 2;
  g.stroke();
  const at = { x: cx + R * 0.28, y: cy + ry * 0.2 };
  const rnd = seededRandom(3);
  for (let i = 0; i < 46; i++) {
    const a = i * 2.399963;
    const d = Math.sqrt((i + 0.5) / 46) * 0.86;
    const x = cx + Math.cos(a) * d * R;
    const y = cy + Math.sin(a) * d * ry;
    const ang = rnd() * 3.14;
    if (colony > 0 && Math.hypot(x - at.x, y - at.y) < R * 0.24) continue;
    fibroblast(v, x, y, R * 0.24, ang);
  }
  if (colony > 0) {
    const n = Math.round(1 + colony * 18);
    for (let i = 0; i < n; i++) {
      const a = i * 2.399963;
      const d = Math.sqrt(i / 19) * R * 0.2;
      cell(v, at.x + Math.cos(a) * d, at.y + Math.sin(a) * d * 0.85, R * 0.055, p.inner);
    }
  }
  return at;
}

export function drawReprogramming(v: PanelView, r: Rect, s: IpsState): void {
  const f = frame(r);
  const [main, side] = split(r, f, 0.6, 0.57);
  const p = palette(v);
  const bits = factorBits(s.f);
  const result = ipsResult(bits);
  card(v, main, v.th.series[4]);
  const top = cardTitle(v, main, T(v, 'Zurück auf Anfang: iPS-Zellen', 'Back to the start: iPS cells'), v.th.series[4], T(v, 'iPS-Zellen', 'iPS cells'));
  const x = main.x + 12;
  const w = main.w - 24;
  label(v, T(v, 'Gib Faktoren zu den Hautzellen:', 'Add factors to the skin cells:'), x, top + 6, { size: 13, color: v.th.muted });
  const ch = chipRow(v, x, top + 18, w, FACTORS.map((name, i) => ({ id: `f-${i}`, name: L(name, name), on: bits[i] === '1', color: v.th.series[COLORS[i]!]! })), w < 380 ? 2 : 4);
  const areaTop = top + 18 + ch + 8;
  const areaBottom = main.y + main.h - 52;
  const R = Math.min(w / 2 - 6, (areaBottom - areaTop) / 2 / 0.74, 210);
  const cx = main.x + main.w / 2;
  const cy = areaTop + R * 0.74;
  const colony = !v.hide && result === 'alle' ? Math.max(0, (s.run - 0.35) / 0.65) : 0;
  const at = culture(v, cx, cy, R, colony);
  // Faktoren fallen als Kugeln in die Schale
  FACTORS.forEach((_, i) => {
    if (bits[i] !== '1') return;
    const rnd = seededRandom(20 + i);
    for (let k = 0; k < 7; k++) {
      const tx = cx + (rnd() - 0.5) * R * 1.5;
      const ty = cy + (rnd() - 0.5) * R * 0.9;
      const fall = Math.min(1, s.run * 2.2);
      blob(v, tx, areaTop + (ty - areaTop) * fall, 5, 5, v.th.series[COLORS[i]!]!);
    }
  });
  if (colony > 0.3) {
    const zr = R * 0.26;
    zoomCircle(v, cx - R * 0.5, cy - R * 0.2, zr, (box) => {
      const c = box.x + zr;
      const m = box.y + zr;
      for (let i = 0; i < 9; i++) {
        const a = i * 2.399963;
        const d = Math.sqrt(i / 9) * zr * 0.75;
        cell(v, c + Math.cos(a) * d, m + Math.sin(a) * d, zr * 0.24, p.inner);
      }
    }, at);
  }
  if (v.hide) veil(v, { x: cx - R * 0.6, y: cy - R * 0.3, w: R * 1.2, h: R * 0.6 }, T(v, 'Was passiert?', 'What happens?'));
  const text = v.hide
    ? ''
    : result === 'alle'
      ? s.run < 1
        ? T(v, 'Die Faktoren wirken über Wochen (hier gerafft) …', 'The factors act over weeks (shortened here) …')
        : T(v, 'Eine Kolonie vielseitiger Zellen ist entstanden: iPS-Zellen.', 'A colony of versatile cells has formed: iPS cells.')
      : result === 'ohneMyc'
        ? T(v, 'Ohne c-Myc gelingt es in Versuchen auch, aber noch viel seltener. Im Bild nicht gezeigt.', 'Without c-Myc it can also work in experiments, but far more rarely. Not shown here.')
        : bits === '0000'
          ? T(v, 'Nur Hautzellen. Sie bleiben, was sie sind.', 'Only skin cells. They stay what they are.')
          : T(v, 'Im Modell entstehen so keine iPS-Zellen.', 'In the model this gives no iPS cells.');
  block(v, text, x, areaBottom + 6, w, main.y + main.h - 6, { size: 13.5, weight: 650 });

  card(v, side);
  const sx = side.x + f.inner;
  const sw = side.w - 2 * f.inner;
  const end = side.y + side.h - 10;
  let y = side.y + 12;
  y = block(v, T(v, 'Takahashi und Yamanaka: 2006 bei der Maus, 2007 beim Menschen.', 'Takahashi and Yamanaka: 2006 in mice, 2007 in humans.'), sx, y, sw, end, { weight: 700, size: 14 });
  y = block(v, T(v, 'iPS heißt „induzierte pluripotente Stammzelle“. Nobelpreis 2012 für Yamanaka und Gurdon.', 'iPS means “induced pluripotent stem cell”. Nobel Prize 2012 for Yamanaka and Gurdon.'), sx, y, sw, end, { size: 13 });
  const [lo, hi] = ipsRange(1_000_000);
  const num = (n: number) => groupThousands(v.fmt.num(n, 0));
  y = block(
    v,
    v.hide ? T(v, 'Wie viele der Zellen werden zu iPS-Zellen?', 'How many of the cells become iPS cells?') : T(v, `Ausbeute: etwa 1 von 1000 bis 10 000 Zellen. Aus 1 Million Hautzellen also etwa ${num(lo)} bis ${num(hi)} iPS-Zellen.`, `Yield: about 1 in 1,000 to 10,000 cells. So from 1 million skin cells about ${num(lo)} to ${num(hi)} iPS cells.`),
    sx, y, sw, end, { size: 13 },
  );
  const warn = T(v, 'Vorsicht: c-Myc ist ein Onkogen, ein Gen, das Krebs fördern kann.', 'Caution: c-Myc is an oncogene, a gene that can promote cancer.');
  if (!v.hide && end - y > 40) {
    const hh = Math.min(end - y, height(v, warn, sw, 13) + 12);
    roundRect(v.g, side.x + 8, y - 2, side.w - 16, hh, 9);
    v.g.fillStyle = withAlpha(v.th.series[1]!, 0.12);
    v.g.fill();
    block(v, warn, sx, y + 4, sw, y + hh, { size: 13 });
    y += hh + 10;
  }
  if (!v.hide && end - y > 96) way(v, { x: sx, y: end - Math.min(150, end - y), w: sw, h: Math.min(150, end - y) });
}

/** Schema: Hautzelle, mit Faktoren zurück zur iPS-Zelle, daraus wieder verschiedene Zellen */
function way(v: PanelView, r: Rect): void {
  const g = v.g;
  const s = Math.min(19, r.w / 11, r.h / 5);
  const y = r.y + r.h / 2 - 8;
  const x0 = r.x + s + 2;
  const x1 = r.x + r.w / 2;
  const x2 = r.x + r.w - s - 2;
  const arrow = (a: number, ay: number, b: number, by: number) => {
    const an = Math.atan2(by - ay, b - a);
    g.strokeStyle = v.th.muted;
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(a, ay);
    g.lineTo(b, by);
    g.moveTo(b - Math.cos(an - 0.5) * 7, by - Math.sin(an - 0.5) * 7);
    g.lineTo(b, by);
    g.lineTo(b - Math.cos(an + 0.5) * 7, by - Math.sin(an + 0.5) * 7);
    g.stroke();
  };
  icon(v, 'haut', x0, y, s);
  icon(v, 'es', x1, y, s);
  const dy = Math.min(r.h / 2 - s, 2.4 * s);
  (['nerv', 'muskel', 'rot'] as const).forEach((k, i) => {
    icon(v, k, x2, y + (i - 1) * dy, s * 0.85);
    arrow(x1 + s + 4, y, x2 - s - 5, y + (i - 1) * dy);
  });
  arrow(x0 + s + 4, y, x1 - s - 4, y);
  label(v, T(v, '4 Faktoren', '4 factors'), (x0 + x1) / 2, y - 12, { size: 11.5, align: 'center', color: v.th.muted });
  label(v, T(v, 'Hautzelle', 'skin cell'), r.x, y + s + 12, { size: 12 });
  label(v, T(v, 'iPS-Zelle', 'iPS cell'), x1, y + s + 12, { size: 12, align: 'center' });
}
