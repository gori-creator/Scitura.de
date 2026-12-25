/** Ansicht „Gewitter“: Wolke, Haus, Baum, Blitzableiter, Feld an den Spitzen und Verhalten. */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { axes } from './chart';
import { box, foot, layout, line, mark, paragraph, segment, tag, text, title, type Message, type Tv, type View } from './common';
import { BREAKDOWN, groundField, strike, stormDistance, TIP_FACTOR, type Tip } from './model';
import { sketchIn } from './rod';

export interface StormState {
  /** Ladung der Wolke in C. */
  q: number;
  /** Höhe in km. */
  h: number;
  rodOn: boolean;
  /** Sekunden zwischen Blitz und Donner. */
  delay: number;
  t: number;
  hidden: boolean;
}

const NAME: Record<Tip, string> = { dach: 'gRoof', baum: 'gTree', stab: 'gRod' };

export function stormMessage(t: Tv, s: StormState): Message {
  const st = strike(s.q, s.h * 1000, s.rodOn);
  const head = s.hidden ? '' : `${st.target ? t.tr('gStrike', { t: t.tr(NAME[st.target]) }) : t.tr('gNone')}. `;
  return { text: `${head}${t.tr('gInfo')}`, tone: st.target && !s.hidden ? 'no' : 'info' };
}

export function stormSummary(t: Tv, s: StormState): { ground: string; tip: string } {
  const st = strike(s.q, s.h * 1000, s.rodOn);
  const ground = t.tr('gGround', { e: s.hidden ? '?' : t.fmt.num(groundField(s.q, s.h * 1000) / 1000, 0) });
  const best = s.rodOn ? 'stab' : 'baum';
  return { ground, tip: t.tr('gTip', { t: t.tr(NAME[best]), e: s.hidden ? '?' : t.fmt.num(st.field / 1000, 0) }) };
}

export function drawStorm(v: View, r: Rect, s: StormState): void {
  title(v, v.tr('gTitle'), r.w);
  const L = layout(v, r, 0, { a: v.compact ? 0.33 : 0.46, b: 0.23, t: 140 });
  drawScene(v, L.a, s);
  drawBars(v, L.b, s);
  drawRules(v, L.t, s);
  foot(v, L.foot, stormMessage(v, s), ['auto', 'kirchturm', 'flugzeug', 'blitz']);
}

function drawScene(v: View, r: Rect, s: StormState): void {
  const g = v.g;
  box(v, r);
  const ground = r.y + r.h - 24;
  const sky = v.image('storm');
  if (sky && sky.naturalWidth > 0) {
    g.save();
    roundRect(g, r.x + 1, r.y + 1, r.w - 2, ground - r.y, 8);
    g.clip();
    drawImageFit(g, sky, { x: r.x, y: r.y, w: r.w, h: ground - r.y }, 'cover');
    if (v.th.dark) {
      g.fillStyle = withAlpha(v.th.bg, 0.45);
      g.fillRect(r.x, r.y, r.w, ground - r.y);
    }
    g.restore();
  }
  g.save();
  g.fillStyle = withAlpha(v.th.series[2]!, 0.28);
  g.fillRect(r.x + 1, ground, r.w - 2, r.y + r.h - ground - 1);
  g.restore();
  const k = Math.min(1.4, r.h / 230);
  // Wolke mit Ladung; Höhe nach Regler
  const cx = r.x + r.w / 2;
  const cloudY = r.y + 8 + ((4 - s.h) / 3) * r.h * 0.12;
  if (!sky) {
    g.save();
    g.fillStyle = withAlpha(v.th.muted, 0.5);
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.ellipse(cx - r.w * 0.27 + i * r.w * 0.108, cloudY + 16 + Math.sin(i * 2) * 4, r.w * 0.08, 18, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  const n = Math.round(s.q / 4);
  const label = `h = ${v.fmt.num(s.h, 1)} km`;
  tag(v, label, cx, cloudY + 14, v.th.text);
  for (let i = 0; i < n; i++) mark(v, cx + (i - (n - 1) / 2) * 15, cloudY + 36, -1, 6);
  for (let i = 0; i < 9; i++) mark(v, r.x + ((i + 0.5) * r.w) / 9, ground + 12, 1, 6);

  // Haus
  const hx = r.x + r.w * 0.66;
  const hw = Math.min(150 * k, r.w * 0.3);
  const hs = hw / 687;
  const hy = ground - 517 * hs;
  const hp = (ix: number, iy: number): [number, number] => [hx - (383 - 40) * hs + (ix - 40) * hs, hy + (iy - 97) * hs];
  const house = v.image('house');
  if (house && house.naturalWidth > 0) g.drawImage(house, 40, 97, 687, 517, hp(40, 97)[0], hy, hw, 517 * hs);
  else sketchIn(v, { x: hx - hw / 2, y: hy, w: hw, h: 517 * hs }, 'house');
  const roof = hp(383, 100);
  const rodTop: [number, number] = [roof[0], roof[1] - 26 * k];
  if (s.rodOn) {
    const [ex, ey] = hp(650, 318);
    segment(v, rodTop[0], rodTop[1], roof[0], roof[1], v.th.series[3]!, 3);
    segment(v, roof[0], roof[1], ex, ey, v.th.series[3]!, 3);
    segment(v, ex, ey, ex, ground, v.th.series[3]!, 3);
  }
  // Baum
  const tx = r.x + r.w * 0.2;
  const th = Math.min(110 * k, r.h * 0.5);
  const tree = v.image('tree');
  const tw = (268 * th) / 707;
  if (tree && tree.naturalWidth > 0) g.drawImage(tree, 58, 30, 268, 707, tx - (tw * 134) / 268, ground - th, tw, th);
  else sketchIn(v, { x: tx - th * 0.66, y: ground - th, w: th * 1.33, h: th }, 'tree');
  const treeTop: [number, number] = [tx, ground - th + 4];
  // Blitz blinkt
  const st = strike(s.q, s.h * 1000, s.rodOn);
  if (st.target && !s.hidden && s.t % 2.2 < 0.6) {
    const target = st.target === 'stab' ? rodTop : st.target === 'baum' ? treeTop : roof;
    g.save();
    g.strokeStyle = v.th.dark ? '#ffe680' : '#ffd21a';
    g.shadowColor = '#ffffff';
    g.shadowBlur = 8;
    g.lineWidth = 3.5;
    g.lineJoin = 'round';
    g.beginPath();
    let x = target[0] + (cx - target[0]) * 0.5;
    const y0 = cloudY + 44;
    g.moveTo(x, y0);
    for (let i = 1; i <= 6; i++) {
      x = x + (target[0] - x) / (7 - i) + (i < 6 ? Math.sin(i * 3.1) * 14 : 0);
      g.lineTo(x, y0 + ((target[1] - y0) * i) / 6);
    }
    g.stroke();
    g.restore();
  }
}

/** Balken: Feld an Dach, Baum und (mit Blitzableiter) Stab, Linie beim Durchschlag. */
function drawBars(v: View, r: Rect, s: StormState): void {
  const E = groundField(s.q, s.h * 1000);
  const tips: Tip[] = s.rodOn ? ['dach', 'baum', 'stab'] : ['dach', 'baum'];
  const max = 9000;
  const a = axes(
    v,
    r,
    { min: 0, max: tips.length, label: '', ticks: [] },
    { min: 0, max, label: v.tr('gFields'), ticks: [0, 3000, 6000, 9000], format: (y) => v.fmt.num(y, 0) },
  );
  const g = v.g;
  tips.forEach((t, i) => {
    const e = (E * TIP_FACTOR[t]) / 1000;
    const x = a.X(i + 0.2);
    const w = a.X(i + 0.8) - x;
    const y = a.Y(Math.min(max, e));
    if (!s.hidden) {
      g.save();
      g.fillStyle = e * 1000 >= BREAKDOWN ? v.th.series[3]! : v.th.series[0]!;
      g.fillRect(x, y, w, a.plot.y + a.plot.h - y);
      g.restore();
      // Zahl über dem Balken; nahe an der Durchschlaglinie über die Linie setzen
      const ty = Math.abs(y - a.Y(BREAKDOWN / 1000)) < 18 ? a.Y(BREAKDOWN / 1000) - 5 : y - 4;
      text(v, `${v.fmt.num(e, 0)}${e > max ? ' ↑' : ''}`, x + w / 2, Math.max(a.plot.y + 12, ty), { size: 12, weight: 700, align: 'center' });
    }
    text(v, v.tr(NAME[t]), x + w / 2, a.plot.y + a.plot.h + 16, { size: 12, align: 'center' });
  });
  const ly = a.Y(BREAKDOWN / 1000);
  segment(v, a.plot.x, ly, a.plot.x + a.plot.w, ly, v.th.text, 1.5, [6, 4]);
  const lab = v.tr('gLimit');
  text(v, lab, a.plot.x + 3, ly - 4, { size: 12, color: v.th.muted });
}

function drawRules(v: View, r: Rect, s: StormState): void {
  box(v, r);
  const x = r.x + 9;
  const w = r.w - 18;
  let y = r.y + 4;
  const size = 12;
  for (const [key, col] of [
    ['gSafe', v.th.series[2]!],
    ['gBad', v.th.series[1]!],
    ['gOpen', v.th.series[3]!],
  ] as const) {
    const g = v.g;
    g.save();
    g.fillStyle = col;
    g.fillRect(x - 4, y + 5, 3, 12);
    g.restore();
    y += paragraph(v, v.tr(key), x + 4, y, w - 4, { size }) + 1;
  }
  const km = v.fmt.num(stormDistance(s.delay), 1);
  line(v, v.tr('gDist', { s: s.delay, km }), x, Math.min(r.y + r.h - 6, y + 16), w, { size: 12.5, weight: 700 });
}
