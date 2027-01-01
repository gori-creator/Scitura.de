/** Ansicht „Bestäubung“: Honigbiene von Blüte zu Blüte, oder Haselpollen im Wind; dazu der Vergleich. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { colors, drawBee, drawBlossom, leafShape, oval, photoCard, pill, shade, stroke } from './art';
import { TRAITS, type PollinationKind } from './model';

export interface BestState {
  kind: PollinationKind;
  /** Fortschritt 0 … 1 */
  z: number;
}

/** Abschnitt 0 (Sammeln / Pollen abgeben), 1 (unterwegs), 2 (Bestäubung) */
export const bestPhase = (z: number): 0 | 1 | 2 => (z < 0.34 ? 0 : z < 0.68 ? 1 : 2);

const ease = (t: number) => t * t * (3 - 2 * t);
const clamp = (x: number) => Math.max(0, Math.min(1, x));

/** Schild, das in der Szene bleibt */
function tag(v: PanelView, text: string, x: number, y: number, r: Rect, size = 12.5): void {
  const g = v.g;
  g.font = `600 ${size}px ${v.th.font}`;
  const w = Math.min(r.w - 8, g.measureText(text).width + 16);
  const bx = Math.max(r.x + 4, Math.min(r.x + r.w - w - 4, x - w / 2));
  const by = Math.max(r.y + 4, Math.min(r.y + r.h - 24, y - 10));
  pill(v, { x: bx, y: by, w, h: 21 }, withAlpha(v.th.dark ? '#0f1620' : '#ffffff', 0.86), withAlpha(v.th.muted, 0.35));
  label(v, text, bx + w / 2, by + 11, { size: fit(v, text, size, w - 8, 600), weight: 600, align: 'center' });
}

function sky(v: PanelView, r: Rect, winter: boolean): void {
  const g = v.g;
  const d = v.th.dark;
  g.fillStyle = winter ? shade(g, 0, r.y, 0, r.y + r.h, d ? '#1b2a3c' : '#c3d5e6', d ? '#202a30' : '#eef1ee') : shade(g, 0, r.y, 0, r.y + r.h, d ? '#132a48' : '#b7daf8', d ? '#14241f' : '#e8f5e4');
  g.fillRect(r.x, r.y, r.w, r.h);
  // ferne Hügel
  g.beginPath();
  g.moveTo(r.x, r.y + r.h);
  g.lineTo(r.x, r.y + r.h * 0.86);
  g.bezierCurveTo(r.x + r.w * 0.3, r.y + r.h * 0.74, r.x + r.w * 0.55, r.y + r.h * 0.96, r.x + r.w, r.y + r.h * 0.8);
  g.lineTo(r.x + r.w, r.y + r.h);
  g.fillStyle = winter ? (d ? '#26312a' : '#c9cdb4') : d ? '#1d3524' : '#a9cf8c';
  g.fill();
}

function branch(v: PanelView, pts: readonly [number, number][], width: number): void {
  const g = v.g;
  const c = colors(v);
  const path = () => {
    g.moveTo(...pts[0]!);
    for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i]![0], pts[i]![1], (pts[i]![0] + pts[i + 1]![0]) / 2, (pts[i]![1] + pts[i + 1]![1]) / 2);
    g.lineTo(...pts[pts.length - 1]!);
  };
  stroke(g, path, c.woodDark, width);
  stroke(g, path, c.wood, width * 0.66);
}

/* ---------- Insekten ---------- */

function insectScene(v: PanelView, r: Rect, z: number): void {
  const g = v.g;
  sky(v, r, false);
  const R = Math.min(r.w * 0.17, r.h * 0.27);
  const A = { x: r.x + r.w * 0.22, y: r.y + r.h * 0.62 };
  const B = { x: r.x + r.w * 0.77, y: r.y + r.h * 0.57 };
  branch(v, [[r.x - 10, r.y + r.h * 0.95], [r.x + r.w * 0.12, r.y + r.h * 0.86], [A.x, A.y + R * 0.2]], R * 0.2);
  branch(v, [[r.x + r.w + 10, r.y + r.h * 0.9], [r.x + r.w * 0.9, r.y + r.h * 0.83], [B.x, B.y + R * 0.2]], R * 0.2);
  leafShape(v, r.x + r.w * 0.1, r.y + r.h * 0.87, -2.5, R * 1.1);
  leafShape(v, r.x + r.w * 0.14, r.y + r.h * 0.87, 0.4, R * 1.2);
  leafShape(v, r.x + r.w * 0.89, r.y + r.h * 0.83, -0.5, R);
  leafShape(v, r.x + r.w * 0.86, r.y + r.h * 0.85, 2.6, R * 1.15);
  const arrived = ease(clamp((z - 0.68) / 0.12));
  drawBlossom(v, A.x, A.y, R, { rot: 0.2 });
  drawBlossom(v, B.x, B.y, R, { rot: -0.3, pollen: Math.round(arrived * 7) });
  // Flugbahn
  const seatA = { x: A.x + R * 0.1, y: A.y - R * 0.62 };
  const seatB = { x: B.x - R * 0.18, y: B.y - R * 0.6 };
  const fly = ease(clamp((z - 0.34) / 0.34));
  const mid = { x: (seatA.x + seatB.x) / 2, y: Math.min(seatA.y, seatB.y) - r.h * 0.3 };
  const q = (t: number) => ({
    x: (1 - t) * (1 - t) * seatA.x + 2 * t * (1 - t) * mid.x + t * t * seatB.x,
    y: (1 - t) * (1 - t) * seatA.y + 2 * t * (1 - t) * mid.y + t * t * seatB.y,
  });
  g.save();
  g.setLineDash([3, 6]);
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(seatA.x, seatA.y);
  g.quadraticCurveTo(mid.x, mid.y, seatB.x, seatB.y);
  g.stroke();
  g.restore();
  const pos = q(fly);
  const flying = fly > 0 && fly < 1;
  // im Sitzen zittern die Flügel nur leicht
  const flap = v.still ? 0.1 : flying ? Math.abs(Math.sin(v.time * 26)) : 0.12 + 0.1 * Math.sin(v.time * 7);
  const dust = z < 0.34 ? Math.round(12 * clamp(z / 0.3)) : Math.round(12 - 6 * arrived);
  const s = Math.max(0.55, Math.min(1.5, (R * 1.55) / 100));
  drawBee(v, pos.x, pos.y + (v.still ? 0 : Math.sin(v.time * (flying ? 9 : 3)) * (flying ? 2 : 3)), s, { flap, pollen: dust });
  tag(v, v.tr('lblFlowerA'), A.x, A.y + R * 0.98, r);
  tag(v, v.tr('lblFlowerB'), B.x, B.y + R * 0.98, r);
}

/* ---------- Wind ---------- */

function catkin(v: PanelView, x: number, y: number, len: number, sway: number): void {
  const g = v.g;
  const c = colors(v);
  const n = 16;
  stroke(g, () => {
    g.moveTo(x, y);
    g.quadraticCurveTo(x + sway * 0.3, y + len * 0.5, x + sway, y + len);
  }, c.woodDark, 2);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const px = x + sway * t * t + (i % 2 ? 1 : -1) * len * 0.028;
    const py = y + len * t;
    const rr = len * 0.062 * (1 - 0.3 * Math.abs(t - 0.45));
    oval(g, px, py, rr * 1.05, rr * 0.8, shade(g, px - rr, py - rr, px + rr, py + rr, v.th.dark ? '#e8d16a' : '#f4dd68', '#b38a1c'), '#8a6a14', 0.6, i % 2 ? 0.5 : -0.5);
  }
}

function femaleBud(v: PanelView, x: number, y: number, s: number, pollen: number): void {
  const g = v.g;
  const c = colors(v);
  // Knospe mit Schuppen
  oval(g, x, y, s * 0.62, s, shade(g, x - s, y - s, x + s, y + s, v.th.dark ? '#a3895c' : '#a98f5e', '#5b4526'), c.woodDark, 1);
  for (let i = 0; i < 4; i++) {
    stroke(g, () => {
      g.moveTo(x - s * 0.55, y + s * (0.5 - i * 0.28));
      g.quadraticCurveTo(x, y + s * (0.15 - i * 0.28), x + s * 0.55, y + s * (0.5 - i * 0.28));
    }, c.woodDark, 1.1);
  }
  // rote, federige Narben
  const red = v.th.dark ? '#ff5578' : '#d51f4b';
  const ends: [number, number][] = [];
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.27;
    const l = s * (1.15 + ((i * 5) % 3) * 0.14);
    const ex = x + Math.cos(a) * l * 0.95;
    const ey = y - s * 0.8 + Math.sin(a) * l;
    ends.push([ex, ey]);
    stroke(g, () => {
      g.moveTo(x, y - s * 0.8);
      g.quadraticCurveTo(x + Math.cos(a) * l * 0.3, y - s * 0.8 + Math.sin(a) * l * 0.9, ex, ey);
    }, red, Math.max(1.6, s * 0.11));
  }
  for (let i = 0; i < pollen; i++) oval(g, ends[(i * 4 + 1) % 9]![0], ends[(i * 4 + 1) % 9]![1], s * 0.09, s * 0.09, c.pollen, c.antherEdge, 0.6);
}

function windScene(v: PanelView, r: Rect, z: number): void {
  const g = v.g;
  sky(v, r, true);
  const k = Math.min(r.w, r.h * 1.5);
  const y0 = r.y + r.h * 0.2;
  // Zweige (kahl, die Hasel blüht vor den Blättern)
  branch(v, [[r.x - 10, y0 - r.h * 0.1], [r.x + r.w * 0.16, y0 + r.h * 0.02], [r.x + r.w * 0.36, y0 - r.h * 0.02], [r.x + r.w * 0.42, y0 - r.h * 0.07]], k * 0.028);
  branch(v, [[r.x + r.w + 10, r.y + r.h * 0.86], [r.x + r.w * 0.86, r.y + r.h * 0.72], [r.x + r.w * 0.76, r.y + r.h * 0.66]], k * 0.028);
  const len = Math.min(r.h * 0.42, r.w * 0.34);
  const sway = (i: number) => (v.still ? 6 : 6 + Math.sin(v.time * 2.2 + i * 1.7) * 7);
  const cats: [number, number, number][] = [
    [r.x + r.w * 0.11, y0 + r.h * 0.0, len],
    [r.x + r.w * 0.21, y0 + r.h * 0.02, len * 1.1],
    [r.x + r.w * 0.33, y0 - r.h * 0.02, len * 0.85],
  ];
  cats.forEach(([x, y, l], i) => catkin(v, x, y, l, sway(i) * (l / 130)));
  const bud = { x: r.x + r.w * 0.76, y: r.y + r.h * 0.63 };
  const s = Math.max(14, k * 0.05);
  const arrive = clamp((z - 0.55) / 0.35);
  femaleBud(v, bud.x, bud.y, s, Math.round(arrive * 6));
  // Pollenwolke: die meisten Körner fliegen vorbei, wenige treffen die Narben
  const rnd = seededRandom(7);
  const count = 120;
  for (let i = 0; i < count; i++) {
    const [cx, cy, cl] = cats[i % 3]!;
    const start = { x: cx + (rnd() - 0.5) * 10, y: cy + cl * (0.3 + rnd() * 0.7) };
    const delay = rnd() * 0.45;
    const t = clamp((z - delay) / (0.55 + rnd() * 0.2));
    const hit = i % 17 === 0;
    const end = hit ? { x: bud.x + (rnd() - 0.5) * s * 1.6, y: bud.y - s * 1.9 + (rnd() - 0.5) * s } : { x: r.x + r.w * (0.6 + rnd() * 0.55), y: r.y + r.h * (0.08 + rnd() * 0.95) };
    if (t <= 0 || (hit && t >= 1)) continue;
    const x = start.x + (end.x - start.x) * t;
    const y = start.y + (end.y - start.y) * t + Math.sin(t * 9 + i) * r.h * 0.025;
    oval(g, x, y, 2.1, 2.1, v.th.dark ? '#ffd44d' : '#d99a00', withAlpha('#7a5600', 0.7), 0.5);
  }
  // Windpfeile
  for (let i = 0; i < 3; i++) {
    const y = r.y + r.h * (0.36 + i * 0.1);
    const x = r.x + r.w * 0.46 + (v.still ? 0 : ((v.time * 26 + i * 23) % 40) - 20);
    const l = r.w * 0.14;
    stroke(g, () => {
      g.moveTo(x, y);
      g.bezierCurveTo(x + l * 0.35, y - 7, x + l * 0.65, y + 7, x + l, y);
      g.moveTo(x + l - 8, y - 6);
      g.lineTo(x + l, y);
      g.lineTo(x + l - 9, y + 4);
    }, withAlpha(v.th.text, 0.45), 2);
  }
  tag(v, v.tr('lblWind'), r.x + r.w * 0.52, r.y + r.h * 0.28, r);
  tag(v, v.tr('lblMale'), r.x + r.w * 0.24, y0 + len * 1.15 + 16, r);
  tag(v, v.tr('lblFemale'), bud.x, bud.y + s + 18, r);
}

/* ---------- Vergleich ---------- */

function compare(v: PanelView, r: Rect, s: BestState, inner: number): void {
  const g = v.g;
  card(v, r, v.th.series[2]!);
  clipTo(v, r, () => {
    const y = cardTitle(v, r, v.tr('cmpTitle'), v.th.series[2]!) - 4;
    const w = r.w - 2 * inner;
    const nameW = Math.max(54, w * 0.22);
    const cw = (w - nameW) / 2;
    const rows = TRAITS.length + 1;
    const rh = Math.min(30, (r.y + r.h - y - 8) / rows);
    const x0 = r.x + inner;
    const col = s.kind === 'insekt' ? 0 : 1;
    roundRect(g, x0 + nameW + col * cw, y, cw, rh * rows, 9);
    g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.2 : 0.11);
    g.fill();
    (['cmpInsekt', 'cmpWind'] as const).forEach((k, i) => label(v, v.tr(k), x0 + nameW + cw * (i + 0.5), y + rh / 2, { size: fit(v, v.tr(k), 13.5, cw - 6, 700), weight: 700, align: 'center' }));
    TRAITS.forEach((t, j) => {
      const yy = y + rh * (j + 1);
      g.strokeStyle = v.th.grid;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x0, yy);
      g.lineTo(x0 + w, yy);
      g.stroke();
      label(v, v.tr(`tr_${t}`), x0 + 2, yy + rh / 2, { size: fit(v, v.tr(`tr_${t}`), 13, nameW - 4, 650), weight: 650 });
      (['insekt', 'wind'] as const).forEach((kind, i) => {
        const text = v.hide ? '?' : v.tr(`cv_${t}_${kind}`);
        label(v, text, x0 + nameW + cw * (i + 0.5), yy + rh / 2, { size: fit(v, text, 13, cw - 6), align: 'center' });
      });
    });
  });
}

export function drawBest(v: PanelView, r: Rect, s: BestState): void {
  const g = v.g;
  const f = frame(r);
  const { pad, gap, inner, narrow } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const scene: Rect = narrow ? { x: pad, y: pad, w: full, h: Math.round(H * 0.4) } : { x: pad, y: pad, w: Math.round(full * 0.62), h: H };
  const side: Rect = narrow ? { x: pad, y: scene.y + scene.h + gap, w: full, h: H - scene.h - gap } : { x: scene.x + scene.w + gap, y: pad, w: full - scene.w - gap, h: H };
  card(v, scene);
  g.save();
  roundRect(g, scene.x + 1, scene.y + 1, scene.w - 2, scene.h - 2, 11);
  g.clip();
  const headH = 30;
  const body: Rect = { x: scene.x, y: scene.y, w: scene.w, h: scene.h };
  if (s.kind === 'insekt') insectScene(v, body, s.z);
  else windScene(v, body, s.z);
  g.restore();
  // Foto eines Haselzweigs oben rechts, dort fliegt nur Pollen
  if (s.kind === 'wind' && !v.hide) {
    const w = Math.min(132, scene.w * 0.27);
    const h = Math.min(w * 1.05, scene.h * (narrow ? 0.29 : 0.34));
    photoCard(v, 'hazel', { x: scene.x + scene.w - w - 8, y: scene.y + (narrow ? 36 : 8), w, h }, v.tr('phHazel'), [0.04, 0.2, 0.96, 0.8]);
  }
  const head = v.tr(`bHead_${s.kind}`);
  g.font = `700 14px ${v.th.font}`;
  const hw = Math.min(scene.w - 16, g.measureText(head).width + 22);
  pill(v, { x: scene.x + 8, y: scene.y + 8, w: hw, h: headH - 4 }, withAlpha(v.th.dark ? '#0f1620' : '#ffffff', 0.88));
  label(v, head, scene.x + 19, scene.y + 8 + (headH - 4) / 2, { size: fit(v, head, 14, hw - 18, 700), weight: 700 });
  label(v, v.tr('bNote'), scene.x + scene.w / 2, scene.y + scene.h - 10, { size: fit(v, v.tr('bNote'), 11.5, scene.w - 16), align: 'center', color: v.th.muted, halo: true });

  const textH = Math.round(side.h * (narrow ? 0.44 : 0.46));
  const story: Rect = { x: side.x, y: side.y, w: side.w, h: textH };
  card(v, story, v.th.series[0]!);
  clipTo(v, story, () => {
    const w = story.w - 2 * inner;
    let y = story.y + 12;
    const phase = bestPhase(s.z);
    if (v.hide) {
      paragraph(v, v.tr('qPoll'), story.x + inner, y, w, { size: 15, weight: 700 });
      return;
    }
    // drei Schritte als Punkte
    for (let i = 0; i < 3; i++) {
      const cx = story.x + inner + 11 + i * 30;
      oval(g, cx, y + 9, 11, 11, i === phase ? v.th.series[0]! : withAlpha(v.th.text, 0.1));
      label(v, String(i + 1), cx, y + 9.5, { size: 12.5, weight: 700, align: 'center', color: i === phase ? (v.th.dark ? '#0d131c' : '#ffffff') : v.th.muted });
    }
    y += 28;
    y += paragraph(v, v.tr(`b_${s.kind}_${phase}`), story.x + inner, y, w, { size: narrow ? 13.5 : 15, weight: 600, maxH: (story.y + story.h - y) * (narrow ? 0.62 : 0.56) }) + 8;
    paragraph(v, v.tr(`bSide_${s.kind}`), story.x + inner, y, w, { size: narrow ? 12.5 : 13.5, color: v.th.muted, maxH: story.y + story.h - y - 6 });
  });
  compare(v, { x: side.x, y: story.y + story.h + gap, w: side.w, h: side.h - story.h - gap }, s, inner);
}
