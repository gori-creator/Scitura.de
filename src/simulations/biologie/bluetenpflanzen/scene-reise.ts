/** Ansicht „Samen reisen“: Wind, Tiere, Wasser und Schleuder. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { colors, drawCherry, leafShape, oval, pill, shade, stroke } from './art';
import { TRAVEL_IDS, TRAVELS, type TravelId } from './model';

export interface ReiseState {
  kind: TravelId;
}

const clamp = (x: number) => Math.max(0, Math.min(1, x));
/** Phase 0 … 1 im Kreislauf; ohne Bewegung ein festes Bild */
const cycle = (v: PanelView, seconds: number, rest = 0.55): number => (v.still ? rest : (v.time / seconds) % 1);

function photo(v: PanelView, key: string, x: number, y: number, w: number): boolean {
  const img = v.image(key);
  if (!img) return false;
  const h = (w * img.height) / img.width;
  v.g.drawImage(img, x - w / 2, y - h / 2, w, h);
  return true;
}

/* ---------- Früchte ---------- */

function dandelionSeed(v: PanelView, x: number, y: number, s: number, tilt: number): void {
  const g = v.g;
  const hair = v.th.dark ? '#f2f4fa' : '#8b8f9c';
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + (i - 5) * 0.26;
    stroke(g, () => {
      g.moveTo(0, -s * 0.3);
      g.quadraticCurveTo(Math.cos(a) * s * 0.45, -s * 0.3 + Math.sin(a) * s * 0.6, Math.cos(a) * s * 0.85, -s * 0.3 + Math.sin(a) * s * 0.72);
    }, hair, Math.max(0.7, s * 0.045));
  }
  stroke(g, () => {
    g.moveTo(0, -s * 0.3);
    g.lineTo(0, s * 0.55);
  }, '#8a6c3c', Math.max(1, s * 0.07));
  oval(g, 0, s * 0.68, s * 0.11, s * 0.26, shade(g, -s * 0.1, 0, s * 0.1, 0, '#a98048', '#5d4020'), '#4a3218', 0.8);
  g.restore();
}

function maple(v: PanelView, x: number, y: number, s: number, rot: number): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.beginPath();
  g.moveTo(0, -s * 0.1);
  g.bezierCurveTo(s * 0.4, -s * 0.34, s * 1.05, -s * 0.34, s * 1.2, -s * 0.02);
  g.bezierCurveTo(s * 0.95, s * 0.3, s * 0.45, s * 0.24, 0, s * 0.12);
  g.fillStyle = shade(g, 0, -s * 0.3, s, s * 0.3, v.th.dark ? '#d9b166' : '#c89b4e', v.th.dark ? '#b08236' : '#8f6423');
  g.fill();
  g.strokeStyle = '#6d4a18';
  g.lineWidth = 0.9;
  g.stroke();
  for (let i = 0; i < 4; i++)
    stroke(g, () => {
      g.moveTo(s * 0.05, 0);
      g.quadraticCurveTo(s * 0.5, -s * 0.24 + i * s * 0.04, s * (0.65 + i * 0.14), -s * 0.2 + i * s * 0.11);
    }, 'rgba(90,60,15,0.55)', 0.8);
  oval(g, 0, 0, s * 0.22, s * 0.17, shade(g, 0, -s * 0.2, 0, s * 0.2, '#a2793a', '#5f421a'), '#4d3412', 1);
  g.restore();
}

function bur(v: PanelView, x: number, y: number, r: number): void {
  if (photo(v, 'bur', x, y, r * 2.8)) return;
  const g = v.g;
  const col = v.th.dark ? '#b08a5a' : '#7d5a2c';
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const ex = x + Math.cos(a) * r * 1.45;
    const ey = y + Math.sin(a) * r * 1.45;
    stroke(g, () => {
      g.moveTo(x, y);
      g.lineTo(ex, ey);
      g.quadraticCurveTo(ex + Math.cos(a + 1.2) * r * 0.3, ey + Math.sin(a + 1.2) * r * 0.3, ex + Math.cos(a + 2.4) * r * 0.3, ey + Math.sin(a + 2.4) * r * 0.3);
    }, col, Math.max(1, r * 0.11));
  }
  oval(g, x, y, r, r, shade(g, x - r, y - r, x + r, y + r, v.th.dark ? '#a98e57' : '#a08645', '#5b4720'), '#46340f', 1);
  const rnd = seededRandom(2);
  for (let i = 0; i < 12; i++) oval(g, x + (rnd() - 0.5) * r * 1.3, y + (rnd() - 0.5) * r * 1.3, r * 0.09, r * 0.09, '#d5bd79');
}

/** Hund im Profil, Blick nach rechts (Ersatz für das Foto) */
function dog(v: PanelView, x: number, y: number, w: number, step: number): void {
  if (photo(v, 'dog', x, y, w)) return;
  const g = v.g;
  const u = w / 200;
  const fur = v.th.dark ? '#c78c52' : '#b8763c';
  const dark = v.th.dark ? '#9a6634' : '#8a5426';
  g.save();
  g.translate(x, y);
  g.scale(u, u);
  const leg = (lx: number, a: number, col: string) =>
    stroke(g, () => {
      g.moveTo(lx, 14);
      g.quadraticCurveTo(lx + a * 6, 40, lx + a * 16, 68);
      g.lineTo(lx + a * 16 + 9, 69);
    }, col, 13);
  const sw = Math.sin(step);
  leg(-44, -sw, dark);
  leg(38, sw, dark);
  stroke(g, () => {
    g.moveTo(-62, -6);
    g.quadraticCurveTo(-94, -20, -84, -54);
  }, fur, 11);
  oval(g, -4, 4, 68, 30, shade(g, 0, -26, 0, 34, mixColor(fur, '#ffffff', 0.2), dark));
  leg(-34, sw, fur);
  leg(48, -sw, fur);
  g.beginPath();
  g.moveTo(34, -12);
  g.quadraticCurveTo(52, -48, 66, -46);
  g.lineTo(74, -12);
  g.quadraticCurveTo(62, 8, 40, 12);
  g.fillStyle = fur;
  g.fill();
  oval(g, 70, -44, 24, 21, shade(g, 70, -65, 70, -23, mixColor(fur, '#ffffff', 0.18), fur));
  oval(g, 92, -36, 17, 11, fur);
  oval(g, 106, -38, 5, 4.6, '#241a12');
  oval(g, 76, -50, 3.4, 3.4, '#241a12');
  oval(g, 58, -42, 9, 21, dark, undefined, 1, 0.3);
  g.restore();
}

/** Amsel im Profil, Blick nach links (dir = −1) oder rechts */
function blackbird(v: PanelView, x: number, y: number, s: number, o: { dir: number; wing: number; flying: boolean }): void {
  const g = v.g;
  const body = v.th.dark ? '#3a3d47' : '#22242b';
  const light = v.th.dark ? '#6a7082' : '#4b505e';
  g.save();
  g.translate(x, y);
  g.scale(o.dir * s, s);
  // Schwanz
  g.beginPath();
  g.moveTo(-22, -2);
  g.lineTo(-58, 6);
  g.lineTo(-55, 15);
  g.lineTo(-18, 10);
  g.fillStyle = body;
  g.fill();
  if (!o.flying)
    for (const lx of [-2, 9])
      stroke(g, () => {
        g.moveTo(lx, 14);
        g.lineTo(lx + 2, 28);
        g.lineTo(lx + 9, 29);
        g.moveTo(lx + 2, 28);
        g.lineTo(lx - 4, 29);
      }, '#8a6a30', 2.2);
  oval(g, 0, 2, 27, 17, shade(g, 0, -15, 0, 19, light, body), undefined, 1, -0.18);
  oval(g, 22, -11, 12.5, 11.5, shade(g, 14, -22, 30, 0, light, body));
  g.beginPath();
  g.moveTo(32, -15);
  g.lineTo(47, -10);
  g.lineTo(33, -7);
  g.fillStyle = '#f0a21c';
  g.fill();
  oval(g, 25, -14, 2.8, 2.8, '#f0a21c');
  oval(g, 25, -14, 1.7, 1.7, '#111111');
  g.save();
  g.translate(2, -3);
  g.rotate(o.flying ? -0.5 + o.wing : 0.12);
  g.beginPath();
  g.moveTo(8, 0);
  g.bezierCurveTo(-8, -10, -34, -4, -44, 8);
  g.bezierCurveTo(-24, 12, -4, 12, 8, 0);
  g.fillStyle = shade(g, 0, -8, -20, 12, light, body);
  g.fill();
  g.strokeStyle = withAlpha('#ffffff', 0.25);
  g.lineWidth = 0.8;
  g.stroke();
  g.restore();
  g.restore();
}

function coconut(v: PanelView, x: number, y: number, r: number, rot: number): void {
  if (photo(v, 'coconut', x, y, r * 2.5)) return;
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  oval(g, 0, 0, r * 1.15, r * 0.9, shade(g, -r, -r, r, r, v.th.dark ? '#b7955e' : '#a98650', '#5c4120'), '#432d12', 1.4);
  const rnd = seededRandom(9);
  for (let i = 0; i < 40; i++) {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd());
    const px = Math.cos(a) * r * 1.02 * d;
    const py = Math.sin(a) * r * 0.78 * d;
    stroke(g, () => {
      g.moveTo(px - r * 0.13, py);
      g.quadraticCurveTo(px, py - r * 0.05, px + r * 0.14, py + r * 0.02);
    }, i % 2 ? 'rgba(235,205,140,0.5)' : 'rgba(70,45,15,0.5)', 1);
  }
  g.restore();
}

/* ---------- Szenen ---------- */

function landscape(v: PanelView, r: Rect, ground: number): void {
  const g = v.g;
  const d = v.th.dark;
  g.fillStyle = shade(g, 0, r.y, 0, ground, d ? '#132a48' : '#bcdcf8', d ? '#1a2e35' : '#eef7ea');
  g.fillRect(r.x, r.y, r.w, ground - r.y);
  g.fillStyle = shade(g, 0, ground, 0, r.y + r.h, d ? '#274a26' : '#7fb457', d ? '#1a3319' : '#57883a');
  g.fillRect(r.x, ground, r.w, r.y + r.h - ground);
  const rnd = seededRandom(4);
  for (let i = 0; i < 70; i++) {
    const x = r.x + rnd() * r.w;
    const y = ground + rnd() * (r.y + r.h - ground);
    stroke(g, () => {
      g.moveTo(x - 3, y - 7);
      g.lineTo(x, y);
      g.lineTo(x + 3, y - 8);
    }, d ? '#3e6c33' : '#4d7f30', 1.3);
  }
}

function windArrows(v: PanelView, x: number, y: number, w: number): void {
  const g = v.g;
  for (let i = 0; i < 3; i++) {
    const yy = y + i * 22;
    const xx = x + (v.still ? 0 : ((v.time * 28 + i * 19) % 36) - 18);
    stroke(g, () => {
      g.moveTo(xx, yy);
      g.bezierCurveTo(xx + w * 0.35, yy - 7, xx + w * 0.65, yy + 7, xx + w, yy);
      g.moveTo(xx + w - 8, yy - 6);
      g.lineTo(xx + w, yy);
      g.lineTo(xx + w - 9, yy + 4);
    }, withAlpha(v.th.text, 0.4), 2);
  }
  label(v, v.tr('lblWindT'), x + w / 2, y - 14, { size: 13, weight: 600, align: 'center', halo: true });
}

function dandelion(v: PanelView, r: Rect): void {
  const g = v.g;
  const c = colors(v);
  const ground = r.y + r.h * 0.84;
  landscape(v, r, ground);
  const R = Math.min(r.w * 0.17, r.h * 0.23);
  const hx = r.x + r.w * 0.22;
  const hy = r.y + r.h * 0.42;
  stroke(g, () => {
    g.moveTo(hx + 8, ground + 14);
    g.quadraticCurveTo(hx + 18, (ground + hy) / 2, hx, hy);
  }, c.stem, Math.max(4, R * 0.09));
  for (const [a, l] of [[-2.8, 1.5], [-0.35, 1.7], [-2.3, 1.1]] as const) leafShape(v, hx + 8, ground + 12, a, R * l, { width: 0.24 });
  if (!photo(v, 'dandelion', hx, hy, R * 2.3)) {
    oval(g, hx, hy, R * 0.2, R * 0.2, '#b7a06a', '#6f5c30', 1);
    for (let i = 0; i < 34; i++) {
      const a = i * 2.399;
      // auf der Windseite sind schon Früchte weg
      if (Math.cos(a) > 0.55 && Math.sin(a) < 0.3) continue;
      const d = R * (0.5 + 0.3 * Math.sqrt((i % 12) / 12));
      dandelionSeed(v, hx + Math.cos(a) * d, hy + Math.sin(a) * d, R * 0.3, a + Math.PI / 2);
    }
  }
  windArrows(v, r.x + r.w * 0.48, r.y + r.h * 0.14, r.w * 0.16);
  const base = cycle(v, 7, 0.45);
  for (let i = 0; i < 7; i++) {
    const t = (base + i / 7) % 1;
    const x = hx + R * 0.6 + t * (r.w * 0.78 - R * 0.6);
    const y = hy - R * 0.2 - Math.sin(t * Math.PI) * r.h * (0.16 + (i % 3) * 0.04) + t * t * (ground - hy + 4) + Math.sin(t * 14 + i) * 5;
    g.save();
    g.globalAlpha = 1 - clamp((t - 0.92) / 0.08);
    dandelionSeed(v, x, y, R * 0.34, 0.22 + Math.sin(t * 9 + i) * 0.18);
    g.restore();
  }
}

function mapleScene(v: PanelView, r: Rect): void {
  const g = v.g;
  const c = colors(v);
  const ground = r.y + r.h * 0.86;
  landscape(v, r, ground);
  const S = Math.min(r.w * 0.09, r.h * 0.13);
  stroke(g, () => {
    g.moveTo(r.x - 10, r.y + r.h * 0.08);
    g.quadraticCurveTo(r.x + r.w * 0.2, r.y + r.h * 0.2, r.x + r.w * 0.36, r.y + r.h * 0.16);
  }, c.wood, S * 0.34);
  for (const [x, a] of [[0.1, -1.9], [0.23, -1.2], [0.34, -0.4]] as const) leafShape(v, r.x + r.w * x, r.y + r.h * 0.15, a, S * 1.5, { width: 0.9 });
  // Fruchtpaar am Zweig
  const px = r.x + r.w * 0.24;
  const py = r.y + r.h * 0.19;
  stroke(g, () => {
    g.moveTo(px, py);
    g.lineTo(px, py + S * 0.7);
  }, c.stem, 2.4);
  maple(v, px - S * 0.14, py + S * 0.82, S * 0.75, Math.PI - 0.9);
  maple(v, px + S * 0.14, py + S * 0.82, S * 0.75, 0.9);
  windArrows(v, r.x + r.w * 0.6, r.y + r.h * 0.14, r.w * 0.16);
  const base = cycle(v, 8, 0.5);
  for (let i = 0; i < 3; i++) {
    const t = (base + i / 3) % 1;
    const x = r.x + r.w * (0.32 + 0.58 * t) + Math.sin(t * 8 + i) * r.w * 0.015;
    const y = py + S + t * (ground - py - S);
    const spin = v.still ? 0.6 + i : t * 52;
    g.save();
    g.translate(x, y);
    g.scale(Math.cos(spin) * 0.85 + (Math.cos(spin) >= 0 ? 0.15 : -0.15), 1);
    maple(v, 0, 0, S, -0.45);
    g.restore();
    stroke(g, () => g.ellipse(x, y + S * 0.5, S * 0.8, S * 0.2, 0, 0.2, 2.4), withAlpha(v.th.text, 0.3), 1.4);
  }
}

function klette(v: PanelView, r: Rect): void {
  const g = v.g;
  const c = colors(v);
  const ground = r.y + r.h * 0.8;
  landscape(v, r, ground);
  const w = Math.min(r.w * 0.42, r.h * 0.62);
  // Klettenpflanze
  const px = r.x + r.w * 0.16;
  stroke(g, () => {
    g.moveTo(px, ground + 6);
    g.lineTo(px + 6, ground - w * 0.52);
    g.moveTo(px + 2, ground - w * 0.2);
    g.lineTo(px + w * 0.18, ground - w * 0.36);
  }, c.stem, 5);
  leafShape(v, px, ground - 4, -2.6, w * 0.42, { width: 0.7 });
  leafShape(v, px + 2, ground - 6, -0.3, w * 0.36, { width: 0.7 });
  bur(v, px + 6, ground - w * 0.54, w * 0.055);
  bur(v, px + w * 0.19, ground - w * 0.38, w * 0.05);
  const t = cycle(v, 9, 0.5);
  const x = r.x + w * 0.2 + t * (r.w - w * 0.4);
  const bob = v.still ? 0 : Math.abs(Math.sin(v.time * 6)) * 3;
  const y = ground - w * 0.33 - bob;
  dog(v, x, y, w, v.still ? 0.5 : v.time * 6);
  const dropAt = 0.78;
  const caught = x > px - w * 0.1;
  if (t < dropAt) {
    if (caught) bur(v, x - w * 0.14, y + w * 0.02, w * 0.045);
  } else {
    const k = clamp((t - dropAt) / 0.08);
    const xd = r.x + w * 0.2 + dropAt * (r.w - w * 0.4) - w * 0.14;
    bur(v, xd, y + w * 0.02 + k * (ground + 14 - y), w * 0.045);
    pill(v, { x: xd - 52, y: ground + 24, w: 104, h: 22 }, withAlpha(v.th.dark ? '#0f1620' : '#ffffff', 0.9));
    label(v, v.tr('lblSoil'), xd, ground + 35.5, { size: 12.5, weight: 600, align: 'center' });
  }
}

function cherryBird(v: PanelView, r: Rect): void {
  const g = v.g;
  const c = colors(v);
  const ground = r.y + r.h * 0.82;
  landscape(v, r, ground);
  const R = Math.min(r.w * 0.05, r.h * 0.07);
  stroke(g, () => {
    g.moveTo(r.x - 10, r.y + r.h * 0.34);
    g.quadraticCurveTo(r.x + r.w * 0.18, r.y + r.h * 0.4, r.x + r.w * 0.36, r.y + r.h * 0.36);
  }, c.wood, R * 0.6);
  for (const [x, a] of [[0.05, -2.1], [0.13, -1.1], [0.31, -0.6], [0.34, 0.5]] as const) leafShape(v, r.x + r.w * x, r.y + r.h * 0.37, a, R * 2.8);
  const t = cycle(v, 9, 0.55);
  const eaten = t > 0.22;
  const cherries: [number, number][] = [[0.09, 0.47], [0.18, 0.49]];
  cherries.forEach(([x, y], i) => {
    const cx = r.x + r.w * x;
    const cy = r.y + r.h * y;
    stroke(g, () => {
      g.moveTo(cx + 3, r.y + r.h * 0.385);
      g.quadraticCurveTo(cx + 6, cy - R * 1.6, cx, cy - R * 0.8);
    }, c.stem, 2);
    drawCherry(v, cx, cy, R, 1 - i * 0.05);
  });
  const perch = { x: r.x + r.w * 0.3, y: r.y + r.h * 0.37 - R * 1.7 };
  const land = { x: r.x + r.w * 0.74, y: ground - R * 1.6 };
  const fly = clamp((t - 0.3) / 0.35);
  const bx = perch.x + (land.x - perch.x) * fly;
  const by = perch.y + (land.y - perch.y) * fly - Math.sin(fly * Math.PI) * r.h * 0.2;
  const flying = fly > 0 && fly < 1;
  const s = (R * 3.2) / 60;
  blackbird(v, bx, by, s, { dir: fly === 0 ? -1 : 1, wing: flying && !v.still ? Math.sin(v.time * 18) * 0.8 : 0.3, flying });
  // Kirsche vor dem Schnabel
  if (!eaten) drawCherry(v, perch.x - 47 * s - R * 0.5, perch.y - 8 * s + Math.sin(t * 40) * 2, R * 0.75, 1);
  // Stein fällt aus und keimt später
  const sx = r.x + r.w * 0.82;
  if (t > 0.72) {
    const k = clamp((t - 0.72) / 0.07);
    const sy = land.y + R + (ground + 8 - land.y - R) * k;
    oval(g, sx - 6, sy, R * 0.36, R * 0.3, shade(g, sx - 10, sy - 5, sx, sy + 5, c.stone, c.stoneDark), c.stoneDark, 1);
    const sprout = clamp((t - 0.84) / 0.12) * R * 2.2;
    if (sprout > 1) {
      stroke(g, () => {
        g.moveTo(sx - 6, sy);
        g.lineTo(sx - 6, sy - sprout);
      }, v.th.dark ? '#b4e07a' : '#356b1a', 3);
      for (const k2 of [-1, 1]) leafShape(v, sx - 6, sy - sprout, -Math.PI / 2 + k2 * 1.1, sprout * 0.55);
    }
    pill(v, { x: sx - 58, y: ground + 20, w: 104, h: 22 }, withAlpha(v.th.dark ? '#0f1620' : '#ffffff', 0.9));
    label(v, v.tr('lblSoil'), sx - 6, ground + 31.5, { size: 12.5, weight: 600, align: 'center' });
  }
}

function sea(v: PanelView, r: Rect): void {
  const g = v.g;
  const d = v.th.dark;
  const level = r.y + r.h * 0.58;
  g.fillStyle = shade(g, 0, r.y, 0, level, d ? '#132a48' : '#b7daf8', d ? '#1d3350' : '#eef7fd');
  g.fillRect(r.x, r.y, r.w, level - r.y);
  oval(g, r.x + 40, r.y + 38, 16, 16, d ? '#d9b44a' : '#ffcf3d');
  const t = cycle(v, 10, 0.45);
  const x = r.x + r.w * (0.14 + 0.66 * clamp(t / 0.85));
  const rad = Math.min(r.w * 0.085, r.h * 0.12);
  const wave = (px: number, amp: number, shift: number) => Math.sin(px * 0.045 + (v.still ? 0 : v.time * 2) + shift) * amp;
  const landed = clamp((t - 0.8) / 0.08);
  coconut(v, x, level + wave(x, 4, 0) * (1 - landed) + rad * 0.12 - landed * rad * 0.55, rad, wave(x, 0.12, 1) * (1 - landed));
  g.beginPath();
  g.moveTo(r.x, r.y + r.h);
  for (let px = r.x; px <= r.x + r.w; px += 8) g.lineTo(px, level + wave(px, 4, 0) + rad * 0.35);
  g.lineTo(r.x + r.w, r.y + r.h);
  g.fillStyle = withAlpha(d ? '#1f5d9c' : '#3f93d8', 0.82);
  g.fill();
  for (let i = 1; i < 4; i++)
    stroke(g, () => {
      for (let px = r.x; px <= r.x + r.w; px += 8) {
        const y = level + i * r.h * 0.1 + wave(px, 3, i * 1.7);
        if (px === r.x) g.moveTo(px, y);
        else g.lineTo(px, y);
      }
    }, 'rgba(255,255,255,0.35)', 1.6);
  // Strand mit Palme
  g.beginPath();
  g.moveTo(r.x + r.w, level - r.h * 0.04);
  g.quadraticCurveTo(r.x + r.w * 0.84, level - r.h * 0.02, r.x + r.w * 0.72, r.y + r.h);
  g.lineTo(r.x + r.w, r.y + r.h);
  g.fillStyle = shade(g, 0, level, 0, r.y + r.h, d ? '#8c7a52' : '#f1dca5', d ? '#6c5c3c' : '#d9bd7c');
  g.fill();
  const px = r.x + r.w * 0.93;
  stroke(g, () => {
    g.moveTo(px, level + r.h * 0.03);
    g.quadraticCurveTo(px + 6, r.y + r.h * 0.36, px - 14, r.y + r.h * 0.22);
  }, colors(v).wood, 8);
  for (const a of [-3.0, -2.3, -1.4, -0.4, 0.3]) leafShape(v, px - 14, r.y + r.h * 0.22, a, r.w * 0.11, { width: 0.26 });
  label(v, v.tr('lblSea'), r.x + r.w * 0.3, r.y + r.h - 34, { size: 14, weight: 700, color: '#ffffff', align: 'center' });
}

function touchMeNot(v: PanelView, r: Rect): void {
  const g = v.g;
  const c = colors(v);
  const d = v.th.dark;
  const ground = r.y + r.h * 0.84;
  landscape(v, r, ground);
  const S = Math.min(r.w * 0.09, r.h * 0.13);
  const cx = r.x + r.w * 0.42;
  const cy = r.y + r.h * 0.4;
  const stem = () => {
    g.moveTo(cx - S * 0.5, ground + 8);
    g.quadraticCurveTo(cx - S * 1.4, cy, cx - S * 0.9, cy - S * 1.2);
    g.quadraticCurveTo(cx - S * 0.2, cy - S * 1.5, cx, cy - S * 0.8);
  };
  stroke(g, stem, c.stem, 5);
  for (const [dx, dy, a] of [[-1.1, 0.2, -2.8], [-1.15, 1.2, -0.3], [-1.0, -0.6, -3.5]] as const) leafShape(v, cx + dx * S, cy + dy * S, a, S * 1.8);
  const t = cycle(v, 6, 0.55);
  const burst = clamp((t - 0.3) / 0.06);
  const green = d ? '#9ac95a' : '#7fb23c';
  if (burst <= 0) {
    const swell = 1 + 0.06 * Math.sin(t * 40);
    g.beginPath();
    g.moveTo(cx, cy - S * 0.8);
    g.bezierCurveTo(cx + S * 0.55 * swell, cy - S * 0.3, cx + S * 0.48 * swell, cy + S * 0.55, cx, cy + S * 0.95);
    g.bezierCurveTo(cx - S * 0.48 * swell, cy + S * 0.55, cx - S * 0.55 * swell, cy - S * 0.3, cx, cy - S * 0.8);
    g.fillStyle = shade(g, cx - S, 0, cx + S, 0, mixColor(green, '#ffffff', 0.3), mixColor(green, '#000000', 0.2));
    g.fill();
    g.strokeStyle = c.leafDark;
    g.lineWidth = 1.2;
    g.stroke();
    for (const k of [-0.5, 0, 0.5])
      stroke(g, () => {
        g.moveTo(cx, cy - S * 0.75);
        g.quadraticCurveTo(cx + k * S * 0.9, cy, cx, cy + S * 0.9);
      }, withAlpha(c.leafDark, 0.6), 1);
  } else {
    // die Klappen rollen sich ein
    for (const k of [-1, -0.35, 0.35, 1]) {
      stroke(g, () => {
        g.moveTo(cx, cy - S * 0.8);
        g.quadraticCurveTo(cx + k * S * 0.9, cy - S * 0.6, cx + k * S * 0.95, cy - S * 0.1);
        g.arc(cx + k * S * 0.75, cy - S * 0.1, S * 0.2, k > 0 ? 0 : Math.PI, k > 0 ? Math.PI * 1.6 : -Math.PI * 0.6, k < 0);
      }, green, S * 0.13);
    }
  }
  const fly = clamp((t - 0.3) / 0.45);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.36;
    let x = cx + (i - 4) * S * 0.04;
    let y = cy + ((i % 3) - 1) * S * 0.3;
    if (burst > 0) {
      const reach = r.w * (0.1 + 0.08 * (i % 3)) * (i < 4 ? -0.8 : 1.15) * (i === 4 ? 0.25 : 1);
      const top = r.h * (0.18 + 0.1 * Math.abs(Math.sin(a * 3 + i)));
      x = cx + reach * fly;
      y = y + (ground + 6 + (i % 2) * 7 - y) * fly - Math.sin(fly * Math.PI) * top;
      if (fly < 1)
        stroke(g, () => {
          g.moveTo(x, y);
          g.lineTo(x - reach * 0.05, y + (fly < 0.5 ? 1 : -1) * top * 0.1);
        }, withAlpha(v.th.text, 0.35), 1.4);
      oval(g, x, y, S * 0.1, S * 0.13, '#5a3d1c', '#2f1f0c', 0.8, a);
    }
  }
}

const SCENES: Record<TravelId, (v: PanelView, r: Rect) => void> = { loewenzahn: dandelion, ahorn: mapleScene, klette, kirsche: cherryBird, kokos: sea, spring: touchMeNot };

/** kleines Zeichen für die Auswahl; auch für die Aufgaben */
export function travelIcon(v: PanelView, id: TravelId, x: number, y: number, s: number): void {
  const g = v.g;
  if (id === 'loewenzahn') dandelionSeed(v, x, y + s * 0.08, s * 0.5, 0.15);
  else if (id === 'ahorn') maple(v, x - s * 0.34, y + s * 0.1, s * 0.58, -0.45);
  else if (id === 'klette') bur(v, x, y, s * 0.28);
  else if (id === 'kirsche') {
    stroke(g, () => {
      g.moveTo(x + s * 0.2, y - s * 0.55);
      g.lineTo(x, y - s * 0.2);
    }, colors(v).stem, 2);
    drawCherry(v, x, y + s * 0.08, s * 0.38, 1);
  } else if (id === 'kokos') coconut(v, x, y, s * 0.42, 0.2);
  else {
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.7;
      stroke(g, () => {
        g.moveTo(x, y + s * 0.3);
        g.quadraticCurveTo(x + Math.cos(a) * s * 0.3, y + s * 0.3 + Math.sin(a) * s * 0.55, x + Math.cos(a) * s * 0.55, y + s * 0.3 + Math.sin(a) * s * 0.5);
      }, withAlpha(v.th.muted, 0.6), 1.2);
      oval(g, x + Math.cos(a) * s * 0.55, y + s * 0.3 + Math.sin(a) * s * 0.5, s * 0.08, s * 0.1, '#6d4a20');
    }
  }
}

export function drawTravel(v: PanelView, r: Rect, id: TravelId): void {
  SCENES[id](v, r);
}

export function drawReise(v: PanelView, r: Rect, s: ReiseState): void {
  const g = v.g;
  const f = frame(r);
  const { pad, gap, inner, narrow } = f;
  const full = r.w - 2 * pad;
  const cols = narrow ? 3 : 6;
  const gp = 6;
  const cw = (full - (cols - 1) * gp) / cols;
  const ch = narrow ? 66 : 84;
  TRAVEL_IDS.forEach((id, i) => {
    const q: Rect = { x: pad + (i % cols) * (cw + gp), y: pad + Math.floor(i / cols) * (ch + gp), w: cw, h: ch };
    chip(v, q, '', id === s.kind, v.th.series[0]!);
    travelIcon(v, id, q.x + q.w / 2, q.y + (q.h - 20) / 2 + 2, Math.min(q.h - 24, 46));
    const t = v.tr(`tn_${id}`);
    label(v, t, q.x + q.w / 2, q.y + q.h - 11, { size: fit(v, t, 13, q.w - 6, 650), weight: 650, align: 'center' });
    v.hit(`trav_${id}`, q, t);
  });
  const top = pad + Math.ceil(6 / cols) * (ch + gp) - gp + gap;
  const rest = r.h - top - pad;
  const scene: Rect = narrow ? { x: pad, y: top, w: full, h: Math.round(rest * 0.56) } : { x: pad, y: top, w: Math.round(full * 0.66), h: rest };
  const info: Rect = narrow ? { x: pad, y: top + scene.h + gap, w: full, h: rest - scene.h - gap } : { x: scene.x + scene.w + gap, y: top, w: full - scene.w - gap, h: rest };
  card(v, scene);
  g.save();
  roundRect(g, scene.x + 1, scene.y + 1, scene.w - 2, scene.h - 2, 11);
  g.clip();
  drawTravel(v, scene, s.kind);
  g.restore();
  label(v, v.tr('tvNote'), scene.x + scene.w - 10, scene.y + scene.h - 11, { size: 11.5, align: 'right', color: v.th.dark ? '#e8edf5' : '#10192a', halo: false });
  card(v, info, v.th.series[2]!);
  clipTo(v, info, () => {
    const y0 = cardTitle(v, info, v.tr(`tn_${s.kind}`), v.th.series[2]!);
    const w = info.w - 2 * inner;
    let y = y0;
    if (v.hide) {
      paragraph(v, v.tr('tvHidden'), info.x + inner, y, w, { size: 14 });
      return;
    }
    y += paragraph(v, v.tr(`wy_${TRAVELS[s.kind]}`), info.x + inner, y, w, { size: 15, weight: 700, color: v.th.series[0] }) + 6;
    y += paragraph(v, v.tr(`tx_${s.kind}`), info.x + inner, y, w, { size: narrow ? 13.5 : 15, maxH: (info.y + info.h - y) * (narrow ? 0.66 : 0.55) }) + 10;
    paragraph(v, v.tr('tvAdapt'), info.x + inner, y, w, { size: narrow ? 12.5 : 13.5, color: v.th.muted, maxH: info.y + info.h - y - 6 });
  });
}
