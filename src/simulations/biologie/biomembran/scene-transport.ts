/** Ansicht „Durchlässigkeit und Transport“. */
import { drawArrowHead, mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, drawChannel, frame, label, loc, paragraph, split, T, type PanelView } from '../../../sim-core/bio';
import { blob, chips, lipid, liquid, sphere } from './draw';
import { net, PASSIVE, PERMEABILITY, PUMP_STEPS, pumpState, route, STUFFS, type Stuff } from './model';
import { PUMP_TEXT, ROUTE_NAME, STUFF, STUFF_SHORT } from './names';

export interface TransportState {
  stuff: Stuff;
  outside: number;
  inside: number;
  proteins: boolean;
  /** Schritt der Pumpe */
  step: number;
}

const colorOf = (v: PanelView, s: Stuff): string =>
  ({ o2: v.th.series[1]!, co2: v.th.series[4]!, h2o: v.th.series[0]!, glc: v.th.series[2]!, na: v.th.series[3]!, k: v.th.series[4]!, pumpe: v.th.series[3]! })[s];

/** ein Teilchen: Moleküle als Kugelgruppen, Ionen als Kugel mit Ladung */
export function particle(v: PanelView, s: Stuff, x: number, y: number, r: number): void {
  const c = colorOf(v, s);
  if (s === 'o2') {
    sphere(v, x - r * 0.45, y, r * 0.72, c);
    sphere(v, x + r * 0.45, y, r * 0.72, c);
  } else if (s === 'co2') {
    sphere(v, x - r * 0.85, y, r * 0.58, '#d8574f');
    sphere(v, x + r * 0.85, y, r * 0.58, '#d8574f');
    sphere(v, x, y, r * 0.72, v.th.dark ? '#8c97a8' : '#5c6574');
  } else if (s === 'h2o') {
    sphere(v, x - r * 0.65, y + r * 0.4, r * 0.45, '#d5dbe6');
    sphere(v, x + r * 0.65, y + r * 0.4, r * 0.45, '#d5dbe6');
    sphere(v, x, y - r * 0.1, r * 0.75, c);
  } else if (s === 'glc') {
    const g = v.g;
    g.save();
    g.fillStyle = c;
    g.strokeStyle = mixColor(c, '#000000', 0.35);
    g.lineWidth = 1.2;
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const q = (Math.PI / 3) * i;
      const px = x + Math.cos(q) * r * 1.15;
      const py = y + Math.sin(q) * r * 1.15;
      if (i) g.lineTo(px, py);
      else g.moveTo(px, py);
    }
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
    sphere(v, x - r * 0.25, y - r * 0.25, r * 0.4, mixColor(c, '#ffffff', 0.35));
  } else {
    sphere(v, x, y, r, c);
    label(v, '+', x, y + 0.5, { size: r * 1.6, weight: 700, align: 'center', color: '#ffffff' });
  }
}

interface Band {
  top: number;
  bot: number;
  R: number;
  len: number;
}

function bilayer(v: PanelView, c: Rect, b: Band, gap: { x: number; w: number } | null): void {
  const step = b.R * 2.05;
  let i = 0;
  for (let x = c.x + b.R + 1; x < c.x + c.w - b.R * 0.5; x += step, i++) {
    if (gap && Math.abs(x - gap.x) < gap.w / 2 + b.R * 0.6) continue;
    const wob = v.still ? 0 : Math.sin(v.time * 2.4 + i * 1.9) * 0.15;
    lipid(v, x, b.top, Math.PI / 2, b.R, { len: b.len, wob, kink: i % 3 === 1 });
    lipid(v, x, b.bot, -Math.PI / 2, b.R, { len: b.len, wob: -wob, kink: i % 4 === 2 });
  }
}

/** Plätze für `n` Teilchen in einer Fläche (höchstens 14), ohne Überdeckung */
function places(n: number, c: Rect, seed: number): { x: number; y: number }[] {
  const cols = 7;
  const rows = 2;
  const r = seededRandom(seed);
  const order = Array.from({ length: cols * rows }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return order.slice(0, n).map((k) => ({
    x: c.x + ((k % cols) + 0.5 + (r() - 0.5) * 0.34) * (c.w / cols),
    y: c.y + (Math.floor(k / cols) + 0.5 + (r() - 0.5) * 0.3) * (c.h / rows),
  }));
}

export function drawTransport(v: PanelView, r: Rect, s: TransportState): void {
  const f = frame(r);
  const [main, side] = split(r, f, 0.64, 0.47);
  liquid(v, main, false, () => (s.stuff === 'pumpe' ? pump(v, main, s.step, f.narrow) : passive(v, main, s, f.narrow)));
  panel(v, side, s, f.narrow);
}

function compartments(v: PanelView, c: Rect, narrow: boolean): { band: Band; above: Rect; below: Rect; mid: number } {
  const R = narrow ? 6.5 : 9;
  const len = narrow ? 24 : 36;
  const half = R * 0.6 + len + R + 1;
  const mid = c.y + c.h * 0.5;
  const band: Band = { top: mid - half + R, bot: mid + half - R, R, len };
  const head = 30;
  const above: Rect = { x: c.x + 10, y: c.y + head, w: c.w - 20, h: mid - half - c.y - head - 8 };
  const below: Rect = { x: c.x + 10, y: mid + half + 8, w: c.w - 20, h: c.y + c.h - mid - half - head - 10 };
  return { band, above, below, mid };
}

function passive(v: PanelView, c: Rect, s: TransportState, narrow: boolean): void {
  const g = v.g;
  const { band, above, below, mid } = compartments(v, c, narrow);
  const way = route(s.stuff, s.proteins);
  const cx = c.x + c.w / 2;
  const wp = narrow ? 52 : 76;
  const protein = way === 'wasserkanal' || way === 'carrier' || way === 'kanal';
  bilayer(v, c, band, protein ? { x: cx, w: wp } : null);
  const H = band.bot - band.top + 2 * band.R;
  if (way === 'kanal' || way === 'wasserkanal') drawChannel(g, v.th, cx, mid, { width: wp, height: H * 1.14, open: 1 });
  // bei verdeckter Lösung zeigt nichts eine Richtung
  const dir = v.hide ? 0 : net(s.stuff, s.outside, s.inside, s.proteins);
  const phase = v.still ? 0.5 : (v.time / 3.2) % 1;
  const size = narrow ? 7 : 9;
  if (way === 'carrier') {
    // Carrier: zwei Hälften, die sich nacheinander nach außen und innen öffnen
    const color = bioColors(v.th).protein;
    const outward = dir >= 0 ? phase < 0.5 : phase >= 0.5;
    const tilt = outward ? 1 : -1;
    for (const side of [-1, 1]) {
      g.save();
      g.translate(cx + side * wp * 0.26, mid);
      g.rotate(side * tilt * 0.16);
      blob(v, 0, 0, wp * 0.46, H * 1.12, color);
      g.restore();
    }
  }
  const mover = dir !== 0;
  // ohne Weg prallt eines der gezählten Teilchen ab
  const bounce = way === 'keiner' && !v.hide && s.outside + s.inside > 0 ? (s.outside >= s.inside ? -1 : 1) : 0;
  const a = places(s.outside - ((mover && dir > 0) || bounce < 0 ? 1 : 0), above, 17);
  const b = places(s.inside - ((mover && dir < 0) || bounce > 0 ? 1 : 0), below, 71);
  const jig = (i: number) => (v.still ? 0 : Math.sin(v.time * 2 + i * 2.1) * 2.4);
  a.forEach((p, i) => particle(v, s.stuff, p.x + jig(i), p.y + jig(i + 3), size));
  b.forEach((p, i) => particle(v, s.stuff, p.x + jig(i + 5), p.y + jig(i + 1), size));
  // ein Teilchen aus der Seite mit mehr Teilchen geht gerade hindurch (es zählt dort mit)
  const throughX = protein ? cx : cx + c.w * 0.18;
  if (mover) {
    const from = dir > 0 ? above.y + above.h * 0.86 : below.y + below.h * 0.14;
    const to = dir > 0 ? below.y + below.h * 0.14 : above.y + above.h * 0.86;
    const p = v.still ? 0.5 : phase;
    particle(v, s.stuff, throughX, from + (to - from) * p, size);
    const ax = throughX + (protein ? wp * 0.75 : 34);
    const y0 = mid - dir * 34;
    const y1 = mid + dir * 34;
    g.save();
    roundRect(g, ax - 11, mid - 44, 22, 88, 11);
    g.fillStyle = withAlpha(v.th.dark ? '#10161f' : '#ffffff', 0.9);
    g.fill();
    g.strokeStyle = v.th.text;
    g.fillStyle = v.th.text;
    g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(ax, y0);
    g.lineTo(ax, y1 - dir * 7);
    g.stroke();
    drawArrowHead(g, ax, y1, dir * (Math.PI / 2), 11, v.th.text);
    g.restore();
  } else if (bounce !== 0) {
    // prallt ab
    const from = bounce;
    const edge = from < 0 ? band.top - band.R - size - 1 : band.bot + band.R + size + 1;
    const p = v.still ? 0.5 : Math.abs(phase * 2 - 1);
    particle(v, s.stuff, throughX, edge + from * p * 22, size);
    label(v, '✕', throughX + 24, edge + from * 6, { size: 20, weight: 700, align: 'center', color: v.th.series[1] });
  }
  label(v, T(v, `außen: ${s.outside}`, `outside: ${s.outside}`), c.x + 12, c.y + 18, { size: 14, weight: 650 });
  label(v, T(v, `innen: ${s.inside}`, `inside: ${s.inside}`), c.x + 12, c.y + c.h - 16, { size: 14, weight: 650 });
  label(v, loc(v, STUFF_SHORT[s.stuff]), c.x + c.w - 12, c.y + 18, { size: 14, weight: 650, align: 'right' });
  const result = v.hide
    ? T(v, 'Netto: ?', 'Net: ?')
    : dir > 0
      ? T(v, 'Netto: nach innen', 'Net: into the cell')
      : dir < 0
        ? T(v, 'Netto: nach außen', 'Net: out of the cell')
        : way === 'keiner'
          ? T(v, 'kommt nicht durch', 'cannot pass')
          : T(v, 'kein Netto-Transport', 'no net transport');
  label(v, result, c.x + c.w - 12, c.y + c.h - 16, { size: 13.5, weight: 700, align: 'right' });
}

function pump(v: PanelView, c: Rect, step: number, narrow: boolean): void {
  const g = v.g;
  const { band, above, below, mid } = compartments(v, c, narrow);
  const st = pumpState(step);
  const cx = c.x + c.w / 2;
  const wp = narrow ? 112 : 150;
  const size = narrow ? 8 : 10;
  bilayer(v, c, band, { x: cx, w: wp });
  const H = band.bot - band.top + 2 * band.R;
  const color = bioColors(v.th).protein;
  const tilt = st.open === 'innen' ? -1 : 1;
  for (const side of [-1, 1]) {
    g.save();
    g.translate(cx + side * wp * 0.31, mid);
    g.rotate(side * tilt * 0.17);
    blob(v, 0, 0, wp * 0.38, H * 1.16, color);
    g.restore();
  }
  // Tasche zwischen den Hälften
  g.save();
  g.fillStyle = withAlpha(color, 0.35);
  roundRect(g, cx - wp * 0.14, mid - H * 0.3, wp * 0.28, H * 0.6, 12);
  g.fill();
  g.restore();

  // Hintergrund: viel Na⁺ außen und wenig innen, viel K⁺ innen und wenig außen
  const side = (box: Rect, nNa: number, nK: number, seed: number) => {
    const p = places(nNa + nK, box, seed);
    p.forEach((q, i) => particle(v, i < nNa ? 'na' : 'k', q.x, q.y, size * 0.85));
  };
  const gapTop: Rect = { ...above, h: above.h * 0.62 };
  const gapBot: Rect = { ...below, y: below.y + below.h * 0.38, h: below.h * 0.62 };
  side(gapTop, 9, 2, 23);
  side(gapBot, 2, 9, 91);

  const inPump = (n: number, i: number) => ({ x: cx + (i % 2 ? size * 0.9 : -size * 0.9) * (n === 2 ? 1 : i === 2 ? 0 : 1), y: mid + (i - (n - 1) / 2) * size * 2.1 });
  const row = (n: number, i: number, y: number) => ({ x: cx + (i - (n - 1) / 2) * size * 2.6, y });
  const nearTop = above.y + above.h * 0.84;
  const nearBot = below.y + below.h * 0.16;
  for (let i = 0; i < (v.hide ? 0 : 3); i++) {
    const p = st.na === 'pumpe' ? inPump(3, i) : row(3, i, nearTop);
    particle(v, 'na', p.x, p.y, size);
  }
  for (let i = 0; i < (v.hide ? 0 : 2); i++) {
    const p = st.k === 'pumpe' ? inPump(2, i) : st.k === 'innen' ? row(2, i, nearBot) : row(2, i, nearTop);
    // solange Na⁺ außen noch nicht abgegeben ist, liegt K⁺ oben allein
    const dx = st.k === 'aussen' && st.na === 'aussen' ? (i ? 5 : -5) * size : 0;
    particle(v, 'k', p.x + dx, p.y, size);
  }
  // Energie: ATP, gebundenes Phosphat, ADP
  const ax = cx + wp * 0.62;
  const ay = band.bot + band.R + size * 2.2;
  const chipAt = (text: string, x: number, y: number) => {
    const w = text.length * 8 + 16;
    g.save();
    roundRect(g, x - w / 2, y - 11, w, 22, 11);
    g.fillStyle = v.th.series[2]!;
    g.fill();
    g.restore();
    label(v, text, x, y + 0.5, { size: 12.5, weight: 700, align: 'center', color: v.th.dark ? '#0d131c' : '#ffffff' });
  };
  if (st.atp === 'atp') chipAt('ATP', ax, ay);
  else if (st.atp === 'p') {
    chipAt('ADP', ax, ay);
    chipAt('P', cx + wp * 0.46, mid + H * 0.4);
  } else {
    chipAt('ADP', ax, ay);
    chipAt('P', ax, ay + 26);
  }
  label(v, T(v, 'außen: viel Na⁺, wenig K⁺', 'outside: much Na⁺, little K⁺'), c.x + 12, c.y + 18, { size: narrow ? 13 : 14, weight: 650 });
  label(v, T(v, 'innen: viel K⁺, wenig Na⁺', 'inside: much K⁺, little Na⁺'), c.x + 12, c.y + c.h - 16, { size: narrow ? 13 : 14, weight: 650 });
}

function panel(v: PanelView, c: Rect, s: TransportState, narrow: boolean): void {
  const accent = colorOf(v, s.stuff);
  card(v, c, accent);
  let y = cardTitle(v, c, loc(v, STUFF[s.stuff]), accent, loc(v, STUFF_SHORT[s.stuff]));
  const items = STUFFS.map((p) => ({ id: `stoff-${p}`, name: STUFF_SHORT[p], on: p === s.stuff, color: v.th.series[0]! }));
  const ch = narrow ? 25 : 33;
  y += chips(v, c.x + 10, y, c.w - 20, items.slice(0, 6), 3, ch) + 6;
  y += chips(v, c.x + 10, y, c.w - 20, items.slice(6), 1, ch) + (narrow ? 8 : 12);
  const way = route(s.stuff, s.proteins);
  if (s.stuff === 'pumpe') {
    const head = T(v, `Schritt ${s.step + 1} von ${PUMP_STEPS}`, `Step ${s.step + 1} of ${PUMP_STEPS}`);
    label(v, head, c.x + 14, y + 8, { size: 13.5, weight: 700 });
    y += 22;
    y += paragraph(v, v.hide ? T(v, 'Was geschieht in diesem Schritt?', 'What happens in this step?') : loc(v, PUMP_TEXT[s.step]!), c.x + 14, y, c.w - 28, { size: 13.5, maxH: c.y + c.h - y - 8 }) + 10;
    const sum = v.hide
      ? T(v, 'Je ATP: ? Na⁺ und ? K⁺', 'Per ATP: ? Na⁺ and ? K⁺')
      : T(v, 'Je ATP: 3 Na⁺ hinaus, 2 K⁺ hinein. Beides gegen das Konzentrationsgefälle.', 'Per ATP: 3 Na⁺ out, 2 K⁺ in. Both against the concentration gradient.');
    if (c.y + c.h - y > 30) paragraph(v, sum, c.x + 14, y, c.w - 28, { size: 13.5, weight: 650, maxH: c.y + c.h - y - 8 });
    return;
  }
  const text = v.hide ? T(v, 'Weg: ?', 'Route: ?') : `${T(v, 'Weg', 'Route')}: ${loc(v, ROUTE_NAME[way])}`;
  y += paragraph(v, text, c.x + 14, y, c.w - 28, { size: narrow ? 12.5 : 13.5, weight: 650, maxH: 60 }) + (narrow ? 4 : 10);
  // Rangfolge: Durchtritt durch die reine Lipidschicht
  const rest = c.y + c.h - y - 8;
  if (rest < 86) return;
  label(v, T(v, 'Durch reine Lipidschicht', 'Through lipids alone'), c.x + 14, y + 7, { size: 12.5, color: v.th.muted });
  y += 20;
  const rh = Math.min(24, (c.y + c.h - y - 6) / PASSIVE.length);
  const x0 = c.x + 74;
  const bw = c.w - 88;
  PASSIVE.forEach((p, i) => {
    const yy = y + i * rh + rh / 2;
    label(v, loc(v, STUFF_SHORT[p]), c.x + 14, yy, { size: 12, weight: p === s.stuff ? 700 : 400 });
    const g = v.g;
    roundRect(g, x0, yy - 4, bw, 8, 4);
    g.fillStyle = withAlpha(v.th.text, 0.09);
    g.fill();
    if (v.hide) return;
    roundRect(g, x0, yy - 4, Math.max(5, (bw * PERMEABILITY[p]) / 4), 8, 4);
    g.fillStyle = p === s.stuff ? accent : withAlpha(v.th.muted, 0.7);
    g.fill();
  });
}
