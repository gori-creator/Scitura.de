/** Ranke: suchende Bewegung, Stab verschieben, Berührungsseite wächst langsamer. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, frame, label, photo, split, T, veil, type PanelView } from '../../../sim-core/bio';
import { REACH, touches } from './model';
import { colors, leaf, lines, spine, tube } from './draw';

export interface VineState {
  x: number;
  /** Winkel der suchenden Bewegung (Bogenmaß) */
  phase: number;
  /** Wickeln 0 bis 1 */
  wind: number;
}

const XMAX = 10;

function curve(v: PanelView, pts: readonly { x: number; y: number }[], color: string, width: number): void {
  const g = v.g;
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [c, w] of [
    [mixColor(color, '#000000', 0.3), width],
    [color, width * 0.6],
  ] as const) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
    g.stroke();
  }
  g.restore();
}

function scene(v: PanelView, r: Rect, s: VineState, set: (x: number) => void): void {
  const g = v.g;
  const c = colors(v);
  card(v, r);
  const yt = cardTitle(v, r, T(v, 'Suchende Ranke im Zeitraffer', 'Searching tendril, time-lapse'), undefined, T(v, 'Suchende Ranke', 'Searching tendril'));
  const bottom = r.y + r.h - 40;
  const x0 = r.x + Math.max(40, r.w * 0.14);
  const node = { x: x0, y: yt + (bottom - yt) * 0.42 };
  const unit = (r.x + r.w - 22 - x0) / XMAX;
  const sx = x0 + s.x * unit;
  // Spross mit Blättern
  const stem = spine(x0 - 4, bottom, 0, bottom - node.y + 20, 4, 0, 1);
  tube(v, stem, 11, 7, c.green);
  leaf(v, x0, bottom - (bottom - node.y) * 0.35, -62, (bottom - yt) * 0.17, (bottom - yt) * 0.12, c.leaf);
  leaf(v, x0 - 2, bottom - (bottom - node.y) * 0.65, 70, (bottom - yt) * 0.15, (bottom - yt) * 0.11, c.leaf);
  const touch = touches(s.x);
  const radX = REACH * unit;
  const radY = radX * 0.22;
  const post = () => {
    const pw = 14;
    const gr = g.createLinearGradient(sx - pw / 2, 0, sx + pw / 2, 0);
    gr.addColorStop(0, mixColor(c.wood, '#ffffff', 0.3));
    gr.addColorStop(1, mixColor(c.wood, '#000000', 0.3));
    roundRect(g, sx - pw / 2, yt + 22, pw, bottom - yt - 22, 5);
    g.fillStyle = gr;
    g.fill();
  };
  if (!touch) {
    g.save();
    g.strokeStyle = withAlpha(v.th.muted, 0.65);
    g.setLineDash([4, 6]);
    g.beginPath();
    g.ellipse(x0, node.y - 6, radX, radY, 0, -Math.PI / 2, Math.PI / 2);
    g.stroke();
    g.restore();
    post();
    const reach = 0.7 + 0.3 * Math.max(0, Math.cos(s.phase));
    const tip = { x: x0 + radX * Math.max(0.2, Math.abs(Math.cos(s.phase))) * reach, y: node.y - 6 + radY * Math.sin(s.phase) };
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      pts.push({ x: node.x + (tip.x - node.x) * t, y: node.y + (tip.y - node.y) * t - Math.sin(t * Math.PI) * 34 });
    }
    // eingerollte Spitze
    for (let i = 1; i <= 16; i++) {
      const a = (i / 16) * Math.PI * 1.7;
      const rr = 11 * (1 - i / 26);
      pts.push({ x: tip.x + Math.sin(a) * rr, y: tip.y + (1 - Math.cos(a)) * rr });
    }
    curve(v, pts, c.green, 7);
  } else {
    // Ranke erreicht den Stab und wickelt sich nach oben
    const turns = 4;
    const H = Math.min(34 * turns, (node.y - yt - 30) * 0.9);
    const front: { x: number; y: number }[][] = [];
    const back: { x: number; y: number }[][] = [];
    let cur: { x: number; y: number }[] = [];
    let isFront = true;
    const n = Math.round(160 * s.wind);
    for (let i = 0; i <= n; i++) {
      const t = i / 160;
      const a = t * turns * Math.PI * 2;
      const p = { x: sx - Math.cos(a) * 14, y: node.y - t * H + Math.sin(a) * 5 };
      const fr = Math.sin(a) >= 0;
      if (fr !== isFront) {
        cur.push(p);
        (isFront ? front : back).push(cur);
        cur = [];
        isFront = fr;
      }
      cur.push(p);
    }
    (isFront ? front : back).push(cur);
    for (const b of back) curve(v, b, mixColor(c.green, '#000000', 0.25), 6);
    post();
    const reach: { x: number; y: number }[] = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      reach.push({ x: node.x + (sx - 14 - node.x) * t, y: node.y - Math.sin(t * Math.PI) * 24 });
    }
    curve(v, reach, c.green, 7);
    for (const p of front) if (p.length > 1) curve(v, p, c.green, 7);
  }
  // Maßlinie Abstand
  const my = bottom + 12;
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(x0, my - 5);
  g.lineTo(x0, my + 5);
  g.moveTo(x0, my);
  g.lineTo(sx, my);
  g.moveTo(sx, my - 5);
  g.lineTo(sx, my + 5);
  g.stroke();
  label(v, T(v, `Abstand ${v.fmt.num(s.x, 1)} cm`, `Distance ${v.fmt.num(s.x, 1)} cm`), (x0 + sx) / 2, my + 15, { size: 13.5, weight: 700, align: 'center' });
  v.grab('stick', { x: r.x, y: yt, w: r.w, h: r.y + r.h - yt }, (px) => set(Math.round(Math.max(2, Math.min(XMAX, (px - x0) / unit)) * 2) / 2));
}

function side(v: PanelView, r: Rect, s: VineState): void {
  const g = v.g;
  const c = colors(v);
  card(v, r, c.green);
  const yt = cardTitle(v, r, T(v, 'Lupe: Wo wächst die Ranke?', 'Magnifier: where does the tendril grow?'), c.green, T(v, 'Lupe', 'Magnifier'));
  const inner = { x: r.x + 10, y: yt, w: r.w - 20, h: r.y + r.h - yt - 8 };
  if (v.hide) {
    veil(v, inner, T(v, 'Welche Seite wächst langsamer?', 'Which side grows more slowly?'));
    return;
  }
  const touch = touches(s.x);
  const hh = Math.min(130, inner.h * 0.38);
  const cx = inner.x + inner.w * 0.42;
  const cy = yt + hh / 2 + 4;
  // Längsschnitt: Ranke als Bogen, Stab an der Innenseite
  const bend = touch ? s.wind : 0;
  const n = 6;
  const R = hh * 1.1;
  const theta = 0.2 + 1.5 * bend;
  const t = hh * 0.17;
  for (const k of [0, 1] as const) {
    // k = 0: Seite am Stab (links, konkav); k = 1: Außenseite
    for (let i = 0; i < n; i++) {
      const a0 = -theta / 2 + (theta * i) / n;
      const a1 = -theta / 2 + (theta * (i + 1)) / n;
      const r0 = R - t + k * t;
      const pt = (a: number, rr: number) => [cx - R + rr * Math.cos(a), cy + rr * Math.sin(a)] as const;
      g.beginPath();
      g.moveTo(...pt(a0 + 0.008, r0));
      g.lineTo(...pt(a1 - 0.008, r0));
      g.lineTo(...pt(a1 - 0.008, r0 + t));
      g.lineTo(...pt(a0 + 0.008, r0 + t));
      g.closePath();
      g.fillStyle = withAlpha(c.green, k ? 0.5 : 0.25);
      g.fill();
      g.strokeStyle = c.leaf;
      g.lineWidth = 1.5;
      g.stroke();
    }
  }
  if (touch) {
    const px = cx - t - 13;
    const gr = g.createLinearGradient(px - 12, 0, px + 12, 0);
    gr.addColorStop(0, mixColor(c.wood, '#ffffff', 0.3));
    gr.addColorStop(1, mixColor(c.wood, '#000000', 0.3));
    roundRect(g, px - 11, yt, 22, hh + 8, 6);
    g.fillStyle = gr;
    g.fill();
  }
  const lx = cx + t + 12;
  label(v, T(v, 'außen: länger', 'outer: longer'), lx, cy - 9, { size: 12.5, color: touch ? v.th.text : v.th.muted });
  label(v, T(v, 'am Stab: kürzer', 'at the stick: shorter'), lx, cy + 11, { size: 12.5, color: touch ? v.th.text : v.th.muted });
  const ty = yt + hh + 20;
  const end = r.y + r.h - 8;
  const pw = Math.min(120, inner.w * 0.34, end - ty);
  const has = pw > 70 && photo(v, 'pea', { x: r.x + r.w - pw - 8, y: end - pw, w: pw, h: pw });
  lines(
    v,
    touch
      ? [{ s: T(v, 'Berührung: Die Seite am Stab wächst langsamer als die Gegenseite.', 'Touch: the side at the stick grows more slowly than the opposite side.'), strong: true }, T(v, 'Dazu wirkt Druck in den Zellen (Turgor). Die Ranke krümmt sich um den Stab.', 'Water pressure in the cells (turgor) helps too. The tendril curls around the stick.')]
      : [{ s: T(v, 'Noch keine Berührung: Die Spitze kreist und sucht.', 'No contact yet: the tip circles and searches.'), strong: true }, T(v, `Rücke den Stab in den Kreis (höchstens ${REACH} cm, Modellwert).`, `Move the stick into the circle (at most ${REACH} cm, model value).`), T(v, 'In Wirklichkeit dauert eine Runde Stunden.', 'In reality one circle takes hours.')],
    inner.x + 4,
    ty,
    has ? inner.w - pw - 10 : inner.w - 8,
    end,
  );
}

export function drawVine(v: PanelView, r: Rect, s: VineState, set: (x: number) => void): void {
  const [a, b] = split(r, frame(r), 0.58, 0.55);
  scene(v, a, s, set);
  side(v, b, s);
}
