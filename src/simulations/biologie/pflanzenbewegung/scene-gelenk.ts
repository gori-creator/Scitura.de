/** Mimose (Druck) und Tulpe (Wachstum). */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chipRow, frame, L, label, photo, split, T, veil, type PanelView } from '../../../sim-core/bio';
import { opening } from './model';
import { arrow, colors, leaf, lines, spine, tag, tube } from './draw';

export interface JointState {
  warm: boolean;
  /** Zusammenklappen der Mimose, 0 bis 1 */
  fold: number;
  temp: number;
}

const RAD = Math.PI / 180;

/** ein Fiederteil: Stiel von (x, y) in Richtung `a` mit Fiederblättchen */
function pinna(v: PanelView, x: number, y: number, a: number, len: number, fold: number): void {
  const c = colors(v);
  const pts = spine(x, y, a, len, fold * 8, 0, 1, 24);
  const n = 11;
  for (let i = 0; i < n; i++) {
    const p = pts[3 + Math.round((i * 20) / (n - 1))]!;
    // die Blättchen klappen nacheinander von der Spitze her zusammen
    const f = Math.max(0, Math.min(1, fold * 1.8 - (1 - i / (n - 1)) * 0.8));
    const out = 72 - 60 * f;
    const l = len * 0.2 * (1 - 0.35 * Math.abs(i / (n - 1) - 0.45));
    for (const s of [-1, 1]) leaf(v, p.x, p.y, p.a + s * out, l, len * (0.07 - 0.028 * f), f > 0.6 ? mixColor(c.leaf, '#000000', 0.2) : c.leaf);
  }
  tube(v, pts, 4, 2, c.pale);
}

function mimosa(v: PanelView, r: Rect, fold: number, top: number): void {
  const g = v.g;
  const c = colors(v);
  const h = r.y + r.h - top - 42;
  const s = Math.min(r.w * 0.5, h * 0.62);
  const x0 = r.x + r.w * 0.1;
  const y0 = top + h * 0.5;
  // Sprossachse
  tube(v, spine(x0, top + h + 4, 0, h * 0.92, 0), 11, 7, mixColor(c.pale, c.wood, 0.3));
  const a = 62 + 66 * fold;
  const stalk = spine(x0, y0, a, s * 0.72, fold * 10, 0, 1, 20);
  tube(v, stalk, 7, 5, mixColor(c.green, c.orange, 0.3));
  const e = stalk[stalk.length - 1]!;
  const len = s * 0.78;
  const spread = 1 - 0.65 * fold;
  for (const d of [-57, -19, 19, 57]) pinna(v, e.x, e.y, a + d * spread + fold * 14, len, fold);
  // Gelenk
  g.beginPath();
  g.ellipse(x0 + Math.sin(a * RAD) * 9, y0 - Math.cos(a * RAD) * 9, 11, 7.5, (a - 90) * RAD, 0, Math.PI * 2);
  g.fillStyle = mixColor(c.orange, c.green, 0.45);
  g.fill();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.2;
  g.stroke();
  const ly = r.y + r.h - 26;
  g.strokeStyle = withAlpha(v.th.muted, 0.8);
  g.setLineDash([3, 4]);
  g.beginPath();
  g.moveTo(x0 + 10, y0 + 6);
  g.lineTo(x0 + 34, ly - 12);
  g.stroke();
  g.setLineDash([]);
  tag(v, r, x0 + 50, ly, T(v, 'Gelenk', 'joint'), c.orange, 12.5);
  const q = { x: x0, y: top, w: r.x + r.w - x0 - 8, h };
  v.hit('touch', q, T(v, 'Blatt antippen', 'Touch the leaf'));
}

/** Blüte im Schnitt: Öffnung 0 bis 1 */
function tulip(v: PanelView, r: Rect, k: number, top: number): void {
  const g = v.g;
  const c = colors(v);
  const h = r.y + r.h - top - 12;
  const cx = r.x + r.w * (r.w > 380 ? 0.3 : 0.28);
  const H = Math.min(h * 0.5, r.w * 0.36);
  const base = top + h * 0.6;
  tube(v, spine(cx, top + h, 0, top + h - base, 0), 10, 9, c.green);
  leaf(v, cx - 2, top + h, -24, h * 0.42, H * 0.36, c.leaf);
  leaf(v, cx + 2, top + h, 28, h * 0.34, H * 0.32, c.leaf);
  const petal = (a: number, w: number, color: string) => {
    g.save();
    g.translate(cx, base);
    g.rotate(a * RAD);
    const gr = g.createLinearGradient(-w, 0, w, 0);
    gr.addColorStop(0, mixColor(color, '#ffffff', 0.22));
    gr.addColorStop(1, mixColor(color, '#000000', 0.25));
    g.beginPath();
    g.moveTo(0, 4);
    g.bezierCurveTo(-w * 1.25, -H * 0.2, -w * 0.9, -H * 0.85, 0, -H);
    g.bezierCurveTo(w * 0.9, -H * 0.85, w * 1.25, -H * 0.2, 0, 4);
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = withAlpha('#000000', 0.25);
    g.stroke();
    g.restore();
  };
  const back = mixColor(c.red, '#000000', 0.2);
  petal(-20 * k, H * 0.24, back);
  petal(20 * k, H * 0.24, back);
  // Staubblätter, sichtbar nur bei offener Blüte
  for (const d of [-16, 0, 16]) {
    g.strokeStyle = c.pale;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(cx, base);
    g.lineTo(cx + d, base - H * 0.5);
    g.stroke();
    g.beginPath();
    g.ellipse(cx + d, base - H * 0.54, 3.5, 7, 0, 0, Math.PI * 2);
    g.fillStyle = v.th.dark ? '#b7a3d8' : '#33204a';
    g.fill();
  }
  petal(-4 - 44 * k, H * (0.3 - 0.06 * k), c.red);
  petal(4 + 44 * k, H * (0.3 - 0.06 * k), c.red);
  petal(0, H * 0.28 * (1 - 0.75 * k), c.red);
  // zwei Fotos zum Vergleich
  const pw = Math.min(100, r.w * 0.26);
  const ph = Math.min(h * 0.46, pw * 1.35);
  const px = r.x + r.w - pw - 12;
  const items = [
    ['tulipShut', T(v, 'kühl: zu', 'cool: shut'), k < 0.5],
    ['tulipOpen', T(v, 'warm: offen', 'warm: open'), k >= 0.5],
  ] as const;
  items.forEach(([key, name, on], i) => {
    const y = top + 4 + i * (ph + 30);
    const q = { x: px, y, w: pw, h: ph };
    if (!v.image(key)) return;
    g.save();
    roundRect(g, q.x - 3, q.y - 2, q.w + 6, q.h + 4, 10);
    g.strokeStyle = on ? v.th.series[0]! : withAlpha(v.th.text, 0.12);
    g.lineWidth = on ? 2.5 : 1;
    g.stroke();
    g.restore();
    photo(v, key, { x: q.x + 2, y: q.y + 2, w: q.w - 4, h: q.h - 4 });
    label(v, name, q.x + q.w / 2, q.y + q.h + 13, { size: 12.5, align: 'center', weight: on ? 700 : 400 });
  });
}

/** Schnitt durch das Gelenk: unten verlieren die Zellen Wasser */
function pulvinus(v: PanelView, r: Rect, fold: number): void {
  const g = v.g;
  const c = colors(v);
  card(v, r, c.water);
  const yt = cardTitle(v, r, T(v, 'Lupe: Zellen im Gelenk', 'Magnifier: cells in the joint'), c.water, T(v, 'Im Gelenk', 'In the joint'));
  const inner = { x: r.x + 10, y: yt, w: r.w - 20, h: r.y + r.h - yt - 8 };
  if (v.hide) {
    veil(v, inner, T(v, 'Was geschieht mit den Zellen?', 'What happens to the cells?'));
    return;
  }
  const dh = Math.min(inner.h * 0.55, 190);
  const cols = 5;
  const cw = Math.min(54, (inner.w - 60) / cols);
  const x0 = inner.x + (inner.w - cols * cw) / 2;
  const up = dh * 0.4;
  const low = dh * 0.4 * (1 - 0.45 * fold);
  const mid = yt + 6 + up + (dh - 2 * up) / 2;
  const cellRow = (y: number, h: number, full: number) => {
    for (let i = 0; i < cols; i++) {
      const w = cw * (0.74 + 0.22 * full);
      roundRect(g, x0 + i * cw + (cw - w) / 2, y, w, h, Math.min(w, h) * (0.22 + 0.24 * full));
      g.fillStyle = withAlpha(c.water, 0.18 + 0.3 * full);
      g.fill();
      g.strokeStyle = c.leaf;
      g.lineWidth = 2.5 - full;
      g.stroke();
    }
  };
  cellRow(mid - up - 6, up, 1);
  g.fillStyle = c.pale;
  roundRect(g, x0, mid - 3, cols * cw, 6, 3);
  g.fill();
  cellRow(mid + 6, low, 1 - fold);
  if (fold > 0.05)
    for (let i = 0; i < cols; i += 2) {
      const x = x0 + (i + 0.5) * cw;
      arrow(v, x, mid + 10 + low, x, mid + 10 + low + 22 * fold + 4, c.water, 3);
    }
  const ty = mid + 6 + up + 26;
  lines(
    v,
    fold > 0.5
      ? [{ s: T(v, 'Unten: Zellen verlieren Wasser, der Druck fällt. Der Blattstiel sinkt.', 'Below: cells lose water, pressure drops. The stalk sinks.'), strong: true }, T(v, 'Das geht in wenigen Sekunden. Das Aufrichten dauert deutlich länger. Eine Druckbewegung.', 'This takes a few seconds. Rising again takes much longer. A pressure movement.')]
      : [{ s: T(v, 'Alle Zellen sind prall voll Wasser.', 'All cells are firm and full of water.'), strong: true }, T(v, 'Tippe das Blatt an.', 'Touch the leaf.')],
    inner.x + 4,
    ty,
    inner.w - 8,
    r.y + r.h - 8,
  );
}

function growthCard(v: PanelView, r: Rect, temp: number): void {
  const g = v.g;
  const c = colors(v);
  const k = opening(temp);
  card(v, r, c.red);
  const yt = cardTitle(v, r, T(v, `Bei ${temp} °C: Wachstum öffnet und schließt`, `At ${temp} °C: growth opens and closes`), c.red, T(v, `Bei ${temp} °C`, `At ${temp} °C`));
  const inner = { x: r.x + 10, y: yt, w: r.w - 20, h: r.y + r.h - yt - 8 };
  if (v.hide) {
    veil(v, inner, T(v, 'Wie öffnet sich die Blüte?', 'How does the flower open?'));
    return;
  }
  const h = Math.min(110, inner.h * 0.38);
  const cx = inner.x + inner.w / 2;
  // Ausschnitt eines Blütenblatts: Innen- und Außenseite
  for (const [name, f, dx] of [
    [T(v, 'Innenseite', 'inner side'), 0.6 + 0.4 * k, -1],
    [T(v, 'Außenseite', 'outer side'), 1 - 0.4 * k, 1],
  ] as const) {
    const x = cx + dx * Math.min(60, inner.w * 0.2);
    const hh = h * f;
    for (let i = 0; i < 4; i++) {
      roundRect(g, x - 16, yt + 4 + h - ((i + 1) * hh) / 4 + 1, 32, hh / 4 - 2, 5);
      g.fillStyle = withAlpha(c.red, 0.3);
      g.fill();
      g.strokeStyle = c.red;
      g.lineWidth = 1.4;
      g.stroke();
    }
    label(v, name, x, yt + h + 18, { size: 12.5, align: 'center', weight: 650 });
  }
  lines(
    v,
    [
      { s: temp >= 14 ? T(v, 'Wärmer: Die Innenseite streckt sich stärker, die Blüte geht auf.', 'Warmer: the inner side stretches more, the flower opens.') : T(v, 'Kühler: Die Außenseite streckt sich stärker, die Blüte geht zu.', 'Cooler: the outer side stretches more, the flower closes.'), strong: true },
      T(v, 'Die Tulpe reagiert schon ab etwa 1 °C Unterschied. Eine Wachstumsbewegung. Zahlen im Bild sind Modellwerte.', 'A tulip responds to differences of about 1 °C. A growth movement. The numbers in the picture are model values.'),
    ],
    inner.x + 4,
    yt + h + 36,
    inner.w - 8,
    r.y + r.h - 8,
  );
}

export function drawJoint(v: PanelView, r: Rect, s: JointState): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.58, 0.58);
  card(v, a);
  const yt = cardTitle(v, a, s.warm ? T(v, 'Tulpe und Wärme', 'Tulip and warmth') : T(v, 'Mimose und Berührung', 'Mimosa and touch'));
  const ch = chipRow(
    v,
    a.x + 12,
    yt,
    a.w - 24,
    [
      { id: 'reiz-beruehr', name: L('Mimose: Berührung', 'Mimosa: touch'), on: !s.warm, color: v.th.series[2]! },
      { id: 'reiz-waerme', name: L('Tulpe: Wärme', 'Tulip: warmth'), on: s.warm, color: v.th.series[1]! },
    ],
    2,
  );
  if (s.warm) {
    tulip(v, a, opening(s.temp), yt + ch + 6);
    growthCard(v, b, s.temp);
  } else {
    mimosa(v, a, s.fold, yt + ch + 6);
    pulvinus(v, b, s.fold);
  }
}
