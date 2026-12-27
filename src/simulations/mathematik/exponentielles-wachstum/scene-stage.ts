/** Die großen Szenen neben dem Graphen: Teich, Münzen, Kerne, Säulen, Messwerte. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { displayDecimals, exponential, growthFactor, linearComparison, type DataSetId, DATASETS, fitError } from './model';
import { box3d, card, label, photo, tone, type View } from './ui';

export interface StageState {
  a: number;
  p: number;
  t: number;
  span: number;
  linear: boolean;
  motion: boolean;
}

const POND = 1024;
const PADS = 520;
const ATOMS = 400;

const pads: [number, number][] = (() => {
  const rnd = seededRandom(7);
  const pts: [number, number][] = [];
  let tries = 0;
  while (pts.length < PADS && tries++ < 40000) {
    const x = rnd() * 2 - 1;
    const y = rnd() * 2 - 1;
    if (x * x + y * y > 0.92) continue;
    if (pts.some(([qx, qy]) => (qx - x) ** 2 + (qy - y) ** 2 < 0.0042)) continue;
    pts.push([x, y]);
  }
  return pts.sort((a, b) => Math.hypot(a[0] + 0.45, a[1] - 0.3) - Math.hypot(b[0] + 0.45, b[1] - 0.3));
})();
// Zerfallszeitpunkte der Kerne (gleichverteilte Zufallszahlen U → τ = ln U / ln b)
const uniforms: number[] = (() => {
  const rnd = seededRandom(11);
  return Array.from({ length: ATOMS }, () => Math.max(1e-9, rnd()));
})();

const big = (v: View, x: number) => v.fmt.num(x, displayDecimals(x));
const timeText = (v: View, t: number) => v.fmt.num(t, 1);

/** Zeile oben rechts: aktueller Zeitpunkt. */
function clockTag(v: View, r: Rect, value: string): void {
  label(v, value, r.x + r.w - 12, r.y + 22, r.w * 0.45, { size: v.compact ? 14 : 15, weight: 700, color: v.th.series[3]!, align: 'right' });
}

export function drawPond(v: View, r: Rect, s: StageState): void {
  const inner = card(v, r, v.say('Seerosenteich', 'Lily pond'), v.th.series[2]);
  clockTag(v, r, v.say(`Tag ${timeText(v, s.t)}`, `Day ${timeText(v, s.t)}`));
  const g = v.g;
  const foot = 58;
  const size = Math.max(40, Math.min(inner.w, inner.h - foot));
  const cx = inner.x + inner.w / 2;
  const cy = inner.y + (inner.h - foot) / 2;
  const water = { rx: size * 0.42, ry: size * 0.38 };
  const pond = v.image('pond');
  g.save();
  roundRect(g, cx - size / 2, cy - size / 2, size, size, 16);
  g.clip();
  if (pond) g.drawImage(pond, cx - size / 2, cy - size / 2, size, size);
  else {
    g.fillStyle = tone(v.th.series[2]!, 0.1);
    g.fillRect(cx - size / 2, cy - size / 2, size, size);
    g.fillStyle = withAlpha(v.th.series[3]!, 0.5);
    g.beginPath();
    g.ellipse(cx, cy, water.rx + 9, water.ry + 9, 0, 0, Math.PI * 2);
    g.fill();
    const grad = g.createRadialGradient(cx - size * 0.1, cy - size * 0.1, size * 0.05, cx, cy, size * 0.45);
    grad.addColorStop(0, tone(v.th.series[5]!, 0.25));
    grad.addColorStop(1, tone(v.th.series[0]!, -0.35));
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(cx, cy, water.rx + 5, water.ry + 5, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  const covered = Math.min(exponential(s.a, s.p, s.t), POND);
  const count = covered <= 0 ? 0 : Math.max(1, Math.round((PADS * covered) / POND));
  const lily = v.image('lily');
  const padR = Math.sqrt((water.rx * water.ry) / PADS) * 1.18;
  for (let i = 0; i < Math.min(count, pads.length); i++) {
    const [u, w] = pads[i]!;
    const x = cx + u * water.rx;
    const y = cy + w * water.ry;
    const rot = (i * 2.4) % (Math.PI * 2);
    if (lily) {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.drawImage(lily, -padR, -padR, padR * 2, padR * 2);
      g.restore();
    } else {
      g.fillStyle = tone(v.th.series[2]!, i % 5 === 0 ? 0.3 : 0.15);
      g.beginPath();
      g.moveTo(x, y);
      g.arc(x, y, padR, rot + 0.3, rot + Math.PI * 2 - 0.3);
      g.closePath();
      g.fill();
    }
  }
  // Balken „bedeckt“ mit Marke bei der Hälfte
  const by = inner.y + inner.h - 40;
  const bw = Math.min(inner.w - 12, size);
  const bx = cx - bw / 2;
  if (v.veiled) {
    label(v, v.say('Bedeckte Fläche: ?', 'Covered area: ?'), cx, by + 14, inner.w, { size: 14, weight: 700, align: 'center' });
    return;
  }
  g.save();
  roundRect(g, bx, by, bw, 10, 5);
  g.fillStyle = withAlpha(v.th.text, 0.12);
  g.fill();
  g.clip();
  g.fillStyle = v.th.series[2]!;
  g.fillRect(bx, by, (bw * covered) / POND, 10);
  g.restore();
  g.fillStyle = v.th.text;
  g.fillRect(bx + bw / 2 - 1, by - 3, 2, 16);
  label(v, v.say('halb', 'half'), bx + bw / 2, by - 6, 60, { size: 11.5, color: v.th.muted, align: 'center' });
  const value = v.say(
    `${big(v, covered)} m² von ${v.fmt.num(POND, 0)} m² (${v.fmt.num((covered / POND) * 100, 1)} %)`,
    `${big(v, covered)} m² of ${v.fmt.num(POND, 0)} m² (${v.fmt.num((covered / POND) * 100, 1)} %)`,
  );
  label(v, value, cx, by + 30, inner.w, { size: 14, weight: 700, align: 'center' });
}

/** Runde Münzeinheit (1, 2, 5 · 10ᵏ), mindestens `min`. */
function coinValue(min: number): number {
  const pow = 10 ** Math.floor(Math.log10(Math.max(1, min)));
  for (const k of [1, 2, 5, 10]) if (k * pow >= min) return Math.max(1, k * pow);
  return 10 * pow;
}

export function drawCoins(v: View, r: Rect, s: StageState): void {
  const th = v.th;
  const g = v.g;
  const inner = card(v, r, v.say('Sparkonto', 'Savings account'), th.series[3]);
  clockTag(v, r, v.say(`Jahr ${timeText(v, s.t)}`, `Year ${timeText(v, s.t)}`));
  const amount = Math.max(0, exponential(s.a, s.p, s.t));
  const gold = th.series[3]!;
  const simple = s.p > 0 ? (s.a * s.p * s.t) / 100 : 0;
  const end = exponential(s.a, s.p, s.span);
  const endSimple = s.p > 0 ? (s.a * s.p * s.span) / 100 : 0;
  // Stapel: bei Wachstum die drei Bestandteile, sonst was bleibt und was fehlt
  const stacks: { name: string; euro: number; color: string; ghost?: boolean }[] =
    s.p > 0
      ? [
          { name: v.say('Startkapital', 'initial sum'), euro: s.a, color: tone(gold, 0.2) },
          { name: v.say('einfache Zinsen', 'simple interest'), euro: simple, color: th.series[2]! },
          { name: v.say('Zinseszinsen', 'interest on interest'), euro: Math.max(0, amount - s.a - simple), color: th.series[4]! },
        ]
      : [
          { name: v.say('noch da', 'left'), euro: amount, color: tone(gold, 0.2) },
          { name: v.say('weg', 'gone'), euro: Math.max(0, s.a - amount), color: th.muted, ghost: true },
        ];
  // Der Maßstab bleibt über die ganze Zeit gleich, damit man das Wachsen sieht
  const top = s.p > 0 ? Math.max(s.a, endSimple, end - s.a - endSimple) : s.a;
  const value = coinValue(top / 45);
  const most = Math.max(1, Math.ceil(top / value));
  const colW = (inner.w - 12) / stacks.length;
  const coinW = Math.min(84, colW * 0.66);
  const coinH = coinW * 0.3;
  const baseY = inner.y + inner.h - coinH - 70;
  const step = Math.min(coinH * 0.5, (baseY - inner.y - 30) / most);
  box3d(v, inner.x + 4, baseY + coinH * 0.6, inner.w - 18, 8, 10, tone(gold, -0.45));
  stacks.forEach((st, i) => {
    const x = inner.x + 6 + (i + 0.5) * colW;
    const count = st.euro <= 0 ? 0 : Math.max(1, Math.round(st.euro / value));
    for (let k = 0; k < count; k++) {
      const y = baseY - k * step;
      g.save();
      if (st.ghost) g.globalAlpha = 0.25;
      g.fillStyle = tone(st.color, -0.35);
      g.beginPath();
      g.ellipse(x, y + Math.min(step, coinH) * 0.45, coinW / 2, coinH / 2, 0, 0, Math.PI * 2);
      g.fill();
      const grad = g.createLinearGradient(x - coinW / 2, 0, x + coinW / 2, 0);
      grad.addColorStop(0, tone(st.color, 0.25));
      grad.addColorStop(0.45, tone(st.color, 0.6));
      grad.addColorStop(1, st.color);
      g.fillStyle = grad;
      g.beginPath();
      g.ellipse(x, y, coinW / 2, coinH / 2, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    label(v, st.name, x, baseY + coinH + 22, colW - 4, { size: 12.5, weight: 700, color: th.muted, align: 'center' });
    label(v, v.veiled ? '?' : `${v.fmt.num(st.euro, 0)} €`, x, baseY + coinH + 40, colW - 4, { size: 14, weight: 700, align: 'center' });
  });
  const mid = inner.x + inner.w / 2;
  label(v, v.say(`1 Münze = ${v.fmt.num(value, 0)} €`, `1 coin = ${v.fmt.num(value, 0)} €`), mid, inner.y + 12, inner.w, { size: 12, color: th.muted, align: 'center' });
  label(v, v.veiled ? v.say('Kontostand: ?', 'Balance: ?') : v.say(`Kontostand: ${v.fmt.fixed(amount, 2)} €`, `Balance: ${v.fmt.fixed(amount, 2)} €`), mid, inner.y + inner.h - 2, inner.w, { size: 16, weight: 700, align: 'center' });
}

export function drawAtoms(v: View, r: Rect, s: StageState): void {
  const th = v.th;
  const g = v.g;
  const inner = card(v, r, v.say('Atomkerne', 'Atomic nuclei'), th.series[3]);
  clockTag(v, r, v.say(`Tag ${timeText(v, s.t)}`, `Day ${timeText(v, s.t)}`));
  const b = growthFactor(s.p);
  const cols = 20;
  const rows = ATOMS / cols;
  const cell = Math.max(2, Math.min((inner.w - 12) / cols, (inner.h - 62) / rows));
  const x0 = inner.x + (inner.w - cell * cols) / 2;
  const y0 = inner.y + 6 + (inner.h - 62 - cell * rows) / 2;
  // Schale
  g.save();
  roundRect(g, x0 - 7, y0 - 7, cell * cols + 14, cell * rows + 14, 14);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.14 : 0.08);
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.3);
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  let alive = 0;
  const hot = th.series[3]!;
  for (let i = 0; i < ATOMS; i++) {
    const tau = b < 1 ? Math.log(uniforms[i]!) / Math.log(b) : Infinity;
    const intact = s.t < tau;
    if (intact) alive++;
    const x = x0 + (i % cols) * cell + cell / 2;
    const y = y0 + Math.floor(i / cols) * cell + cell / 2;
    if (intact) {
      const grad = g.createRadialGradient(x - cell * 0.14, y - cell * 0.14, 0.5, x, y, cell * 0.44);
      grad.addColorStop(0, tone(hot, 0.8));
      grad.addColorStop(0.5, tone(hot, 0.2));
      grad.addColorStop(1, tone(hot, -0.3));
      g.fillStyle = grad;
      g.beginPath();
      g.arc(x, y, cell * 0.41, 0, Math.PI * 2);
      g.fill();
    } else {
      g.fillStyle = withAlpha(th.muted, 0.4);
      g.beginPath();
      g.arc(x, y, cell * 0.2, 0, Math.PI * 2);
      g.fill();
      if (s.motion && s.t - tau < 0.6) {
        g.strokeStyle = withAlpha(th.series[1]!, Math.max(0, 1 - (s.t - tau) / 0.6));
        g.lineWidth = 2;
        g.beginPath();
        g.arc(x, y, cell * (0.3 + (s.t - tau)), 0, Math.PI * 2);
        g.stroke();
      }
    }
  }
  const mid = inner.x + inner.w / 2;
  const by = inner.y + inner.h - 26;
  const value =
    b >= 1
      ? v.say('p ≥ 0: kein Zerfall', 'p ≥ 0: no decay')
      : v.veiled
        ? v.say('Noch da: ? Kerne', 'Left: ? nuclei')
        : v.say(`noch ${v.fmt.num((alive / ATOMS) * s.a, 0)} von ${v.fmt.num(s.a, 0)} Kernen`, `${v.fmt.num((alive / ATOMS) * s.a, 0)} of ${v.fmt.num(s.a, 0)} nuclei left`);
  label(v, value, mid, by + 8, inner.w, { size: 15, weight: 700, align: 'center' });
  label(v, v.say('Jeder Punkt zerfällt zufällig.', 'Each dot decays at random.'), mid, by + 26, inner.w, { size: 12, color: th.muted, align: 'center' });
}

/** „Frei“: Säulen für f(0), f(1), …, darunter die Werte und die Faktoren. */
export function drawTowers(v: View, r: Rect, s: StageState): void {
  const th = v.th;
  const g = v.g;
  const inner = card(v, r, v.say('Bausteine: Schritt für Schritt', 'Blocks: step by step'));
  clockTag(v, r, `t = ${timeText(v, s.t)}`);
  const every = Math.max(1, Math.ceil(s.span / 8));
  const n = Math.floor(s.span / every);
  const ks = Array.from({ length: n + 1 }, (_, i) => i * every);
  const lin = (k: number) => Math.max(0, linearComparison(s.a, s.p, k));
  const max = Math.max(1e-9, ...ks.map((k) => Math.max(exponential(s.a, s.p, k), s.linear ? lin(k) : 0)));
  const colW = (inner.w - 16) / ks.length;
  const tableH = s.linear ? 76 : 58;
  const baseY = inner.y + inner.h - tableH;
  const H = Math.max(20, baseY - inner.y - 22);
  const d = Math.min(9, colW * 0.22);
  box3d(v, inner.x + 4, baseY, inner.w - 18, 7, 10, tone(th.muted, 0.2));
  const now = Math.floor(s.t / every + 1e-9);
  ks.forEach((k, i) => {
    const x = inner.x + 8 + i * colW;
    const value = exponential(s.a, s.p, k);
    const h = Math.max(1.5, (value / max) * H);
    const w = colW * (s.linear ? 0.42 : 0.62);
    const shown = k <= s.t + 1e-9;
    g.save();
    if (!shown) g.globalAlpha = 0.28;
    box3d(v, x, baseY - h, w, h, d, i === now ? th.series[3]! : th.series[0]!);
    if (s.linear) box3d(v, x + w + 1, baseY - Math.max(1.5, (lin(k) / max) * H), w, Math.max(1.5, (lin(k) / max) * H), d * 0.7, th.series[1]!);
    g.restore();
  });
  // Zahlenzeilen: t, f(t), ggf. g(t); Faktor darüber
  const cell = (x: number) => (v.veiled ? '?' : v.fmt.num(x, x < 100 ? 2 : 0));
  const size = Math.max(10.5, Math.min(12.5, colW / 4));
  ks.forEach((k, i) => {
    const x = inner.x + 8 + i * colW + colW * 0.4;
    const current = i === now;
    label(v, `t=${k}`, x, baseY + 22, colW - 2, { size, align: 'center', color: th.muted });
    label(v, cell(exponential(s.a, s.p, k)), x, baseY + 39, colW - 2, { size, align: 'center', weight: current ? 700 : 500, color: th.series[0]! });
    if (s.linear) label(v, cell(lin(k)), x, baseY + 56, colW - 2, { size, align: 'center', color: th.series[1]! });
  });
  const factor = growthFactor(s.p) ** every;
  const text = v.say(
    `Von Säule zu Säule: · ${v.fmt.num(factor, 2)}${every > 1 ? ` (${every} Schritte)` : ''}${s.linear ? `, linear: + ${v.fmt.num((s.a * s.p * every) / 100, 2)}` : ''}`,
    `From bar to bar: × ${v.fmt.num(factor, 2)}${every > 1 ? ` (${every} steps)` : ''}${s.linear ? `, linear: + ${v.fmt.num((s.a * s.p * every) / 100, 2)}` : ''}`,
  );
  label(v, text, inner.x + inner.w / 2, inner.y + inner.h - 2, inner.w, { size: 13, weight: 700, align: 'center' });
}

export interface DataState {
  ds: DataSetId;
  a: number;
  p: number;
  measured: string;
}

export function drawData(v: View, r: Rect, s: DataState): void {
  const th = v.th;
  const titles: Record<DataSetId, [string, string]> = {
    bakterien: ['Bakterien (in Tausend)', 'Bacteria (in thousands)'],
    tee: ['Tee: °C über Zimmertemperatur', 'Tea: °C above room temperature'],
    medikament: ['Wirkstoff im Blut (mg)', 'Substance in the blood (mg)'],
  };
  const inner = card(v, r, v.say(...titles[s.ds]));
  const pts = DATASETS[s.ds].points;
  const e = fitError(pts, s.a, s.p);
  const fit = v.say(`Mittlere Abweichung: ${v.fmt.num(e * 100, 1)} %`, `Mean deviation: ${v.fmt.num(e * 100, 1)} %`);
  const judge = e < 0.03 ? v.say('passt gut', 'fits well') : e < 0.12 ? v.say('passt ungefähr', 'fits roughly') : v.say('passt noch nicht', 'does not fit yet');
  const footH = 46;
  const imgH = v.compact ? 0 : Math.min(130, inner.h * 0.28);
  const rowH = Math.min(30, (inner.h - footH - imgH - 24) / (pts.length + 1));
  const colW = Math.min(110, inner.w / 3);
  const x0 = inner.x + (inner.w - 3 * colW) / 2;
  const y0 = inner.y + 16;
  const size = Math.max(11, Math.min(14, rowH - 4));
  const mid = (i: number) => x0 + colW * (i + 0.5);
  label(v, 't', mid(0), y0, colW, { size, weight: 700, align: 'center' });
  label(v, s.measured, mid(1), y0, colW, { size, weight: 700, align: 'center', color: th.series[1]! });
  label(v, 'f(t)', mid(2), y0, colW, { size, weight: 700, align: 'center', color: th.series[0]! });
  pts.forEach(([pt, value], i) => {
    const y = y0 + (i + 1) * rowH;
    label(v, v.fmt.num(pt, 0), mid(0), y, colW, { size, align: 'center' });
    label(v, v.fmt.num(value, 1), mid(1), y, colW, { size, align: 'center', color: th.series[1]! });
    label(v, v.fmt.num(exponential(s.a, s.p, pt), 1), mid(2), y, colW, { size, align: 'center', color: th.series[0]! });
  });
  if (imgH > 40) {
    const top = y0 + pts.length * rowH + 10;
    photo(v, s.ds === 'tee' ? 'tea' : s.ds === 'medikament' ? 'pills' : 'dish', { x: inner.x, y: top, w: inner.w, h: Math.min(imgH, inner.y + inner.h - footH - top) });
  }
  const mx = inner.x + inner.w / 2;
  label(v, fit, mx, inner.y + inner.h - 24, inner.w, { size: 13, align: 'center' });
  const color = e < 0.03 ? th.series[2]! : e < 0.12 ? th.series[3]! : th.series[1]!;
  label(v, judge, mx, inner.y + inner.h - 6, inner.w, { size: 14, weight: 700, color, align: 'center' });
}
