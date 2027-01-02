/** Ansicht „Von selbst geordnet“: Lipide in Wasser oder Öl. */
import { ease, seededRandom, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, cover, frame, label, loc, paragraph, split as cards, T, type PanelView } from '../../../sim-core/bio';
import { lipid, liquid, sphere } from './draw';
import { PER_BALL, SPACING, split, structure, vesicle, type Form, type Medium } from './model';
import { STRUCTURE, STRUCTURE_TEXT } from './names';

interface Pose {
  x: number;
  y: number;
  /** Richtung vom Kopf zu den Schwänzen */
  a: number;
}

interface Layout {
  r: number;
  len: number;
  lipids: Pose[];
  /** Wasser im Inneren (umgekehrte Mizellen) */
  drops: { x: number; y: number; r: number }[];
}

/** Zielanordnung in der Fläche `b`, mit Kopfradius r */
function target(n: number, form: Form, medium: Medium, b: Rect): Layout {
  const s = structure(n, form, medium);
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const lipids: Pose[] = [];
  const drops: Layout['drops'] = [];
  const ring = (x: number, y: number, count: number, rad: number, inward: boolean, shift = 0) => {
    for (let i = 0; i < count; i++) {
      const q = ((i + shift) / count) * Math.PI * 2 - Math.PI / 2;
      lipids.push({ x: x + Math.cos(q) * rad, y: y + Math.sin(q) * rad, a: inward ? q + Math.PI : q });
    }
  };
  if (s === 'doppel') {
    const per = Math.ceil(n / 2);
    const r = Math.min(13, b.w / (per * SPACING + 1), b.h / 9);
    const w = per * SPACING * r;
    for (let i = 0; i < n; i++) {
      const top = i < per;
      const k = top ? i : i - per;
      const count = top ? per : n - per;
      lipids.push({ x: cx - w / 2 + ((k + 0.5) * w) / count, y: cy + (top ? -1 : 1) * 3.3 * r, a: top ? Math.PI / 2 : -Math.PI / 2 });
    }
    return { r, len: 2.3 * r, lipids, drops };
  }
  if (s === 'blaeschen') {
    const q = vesicle(n);
    const r = Math.min(13, Math.min(b.w, b.h) / (2 * q.ro + 2));
    ring(cx, cy, q.outer, q.ro * r, true);
    ring(cx, cy, q.inner, q.ri * r, false, 0.5);
    return { r, len: 1.75 * r, lipids, drops };
  }
  const groups = split(n, s === 'mizelle' ? PER_BALL.mizelle : PER_BALL.invers);
  const k = groups.length;
  // Kugeln in einem Raster mit höchstens zwei oder drei Spalten
  const cols = k === 1 ? 1 : b.w > b.h * 1.15 ? Math.min(3, k) : 2;
  const rows = Math.ceil(k / cols);
  const cw = b.w / cols;
  const ch = b.h / rows;
  const radius = (count: number) => Math.max(s === 'mizelle' ? 4 : 1.6, (count * SPACING) / (2 * Math.PI));
  const outer = (count: number) => (s === 'mizelle' ? radius(count) + 1 : radius(count) + 4.4);
  const r = Math.min(13, Math.min(cw, ch) / (2 * Math.max(...groups.map(outer)) + 0.8));
  groups.forEach((count, i) => {
    const row = Math.floor(i / cols);
    const inRow = row === rows - 1 ? k - row * cols : cols;
    const x = cx + ((i % cols) - (inRow - 1) / 2) * cw;
    const y = b.y + (row + 0.5) * ch;
    const rad = radius(count) * r;
    ring(x, y, count, rad, s === 'mizelle');
    if (s === 'invers') drops.push({ x, y, r: Math.max(3, rad - r * 1.25) });
  });
  const len = s === 'mizelle' ? Math.min(radius(groups[0]!) - 1.2, 3.4) * r : 3 * r;
  return { r, len, lipids, drops };
}

export interface SelbstState {
  n: number;
  form: Form;
  medium: Medium;
  /** 0 = durcheinander, 1 = geordnet */
  progress: number;
}

export function drawSelbst(v: PanelView, r: Rect, s: SelbstState): void {
  const f = frame(r);
  const [main, side] = cards(r, f, 0.64, 0.55);
  const kind = structure(s.n, s.form, s.medium);
  const oil = s.medium === 'oel';
  liquid(v, main, oil, () => {
    const head = 40;
    label(v, oil ? T(v, `${s.n} Lipide in Öl`, `${s.n} lipids in oil`) : T(v, `${s.n} Lipide in Wasser`, `${s.n} lipids in water`), main.x + 14, main.y + 20, { size: 15, weight: 650 });
    const foot = 30;
    const box: Rect = { x: main.x + 14, y: main.y + head, w: main.w - 28, h: main.h - head - foot };
    const t = target(s.n, s.form, s.medium, box);
    const p = v.hide ? 0 : ease.inOutCubic(Math.max(0, Math.min(1, s.progress)));
    // Anfang: gleichmäßig verteilt, damit sich nichts überdeckt
    const rand = seededRandom(s.n * 31 + (s.form === '1' ? 1 : 2));
    const cols = Math.ceil(Math.sqrt((s.n * box.w) / box.h));
    const rows = Math.ceil(s.n / cols);
    const order = Array.from({ length: cols * rows }, (_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
    // Wasser-Teilchen als blasse Punkte im Hintergrund
    for (let i = 0; i < 70; i++) {
      const x = main.x + rand() * main.w;
      const y = main.y + head + rand() * (main.h - head);
      if (!oil) sphere(v, x, y, 2.2, v.th.series[0]!, 0.28);
    }
    for (const d of t.drops) sphere(v, d.x, d.y, d.r, v.th.series[0]!, 0.75 * p);
    t.lipids.forEach((q, i) => {
      const c = order[i]!;
      const sx = box.x + ((c % cols) + 0.5 + (rand() - 0.5) * 0.3) * (box.w / cols);
      const sy = box.y + (Math.floor(c / cols) + 0.5 + (rand() - 0.5) * 0.3) * (box.h / rows);
      const sa = rand() * Math.PI * 2;
      let da = q.a - sa;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      const drift = v.still ? 0 : Math.sin(v.time * 1.6 + i) * t.r * 0.12 * (1 - p * 0.5);
      const startLen = Math.min(t.len, Math.min(box.w / cols, box.h / rows) * 0.5);
      lipid(v, sx + (q.x - sx) * p + drift, sy + (q.y - sy) * p, sa + da * p, t.r, { tails: s.form === '1' ? 1 : 2, len: startLen + (t.len - startLen) * p, wob: v.still ? 0 : Math.sin(v.time * 3 + i * 1.7) * 0.12 });
    });
    const foot1 = v.hide
      ? T(v, 'Welche Anordnung entsteht?', 'Which arrangement forms?')
      : p < 0.98
        ? T(v, 'Die Teilchen bewegen und ordnen sich …', 'The particles move and arrange …')
        : T(v, `Ergebnis: ${loc(v, STRUCTURE[kind])}`, `Result: ${loc(v, STRUCTURE[kind])}`);
    label(v, foot1, main.x + main.w / 2, main.y + main.h - 16, { size: 13.5, weight: 650, align: 'center', halo: false });
  });

  card(v, side, bioColors(v.th).membrane);
  let y = cardTitle(v, side, s.form === '1' ? T(v, 'Ein Lipid mit einem Schwanz', 'A lipid with one tail') : T(v, 'Ein Phospholipid', 'A phospholipid'), bioColors(v.th).membrane, T(v, 'Ein Lipid', 'One lipid'));
  const lr = f.narrow ? 14 : 18;
  const lx = side.x + 40;
  lipid(v, lx, y + lr + 4, Math.PI / 2, lr, { tails: s.form === '1' ? 1 : 2, len: 3.6 * lr });
  const tx = lx + lr + 20;
  const tw = side.x + side.w - tx - 10;
  paragraph(v, T(v, 'Kopf: wasserliebend (hydrophil)', 'Head: water-loving (hydrophilic)'), tx, y, tw, { size: 13, weight: 650, maxH: 40 });
  paragraph(v, s.form === '1' ? T(v, 'Schwanz: wassermeidend (hydrophob)', 'Tail: water-avoiding (hydrophobic)') : T(v, 'Schwänze: wassermeidend (hydrophob)', 'Tails: water-avoiding (hydrophobic)'), tx, y + lr * 3, tw, { size: 13, weight: 650, maxH: 40 });
  y += lr * 5.4 + 6;

  // Vergleichsfoto: Öl oder Seifenblase
  const note = oil
    ? T(v, 'Öl mischt sich nicht mit Wasser. Seine Teilchen sind wie die Schwänze unpolar.', 'Oil does not mix with water. Its particles are non-polar like the tails.')
    : T(v, 'Vergleich Seifenblase: Auch zwei Lagen, aber dort liegt Wasser innen und die Schwänze zeigen zur Luft.', 'Compare a soap bubble: also two layers, but there water is in the middle and the tails face the air.');
  const text = v.hide ? T(v, 'Überlege: Wohin zeigen Köpfe und Schwänze?', 'Think: where do heads and tails point?') : loc(v, STRUCTURE_TEXT[kind]);
  const th = paragraph(v, text, side.x + 14, y, side.w - 28, { size: 13.5, maxH: Math.max(40, side.y + side.h - y - 10) });
  y += th + 14;
  const room = side.y + side.h - y - 8;
  if (room >= 58) {
    const h = Math.min(room, f.narrow ? 90 : 120);
    const pw = Math.min(h, side.w * 0.34);
    cover(v, oil ? 'oel' : 'seife', { x: side.x + 12, y, w: pw, h: pw }, 8);
    paragraph(v, note, side.x + 22 + pw, y + 2, side.w - pw - 34, { size: 12, color: v.th.muted, maxH: h });
  }
}
