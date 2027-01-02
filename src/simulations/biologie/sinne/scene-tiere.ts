/** Ansicht „Sinne der Tiere“: dieselbe Szene, wie wir sie sehen und wie das Tier sie auswertet (Veranschaulichung). */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, frame, label, loc, paragraph, photo, split, T, veil, type PanelView } from '../../../sim-core/bio';
import { ANIMALS, type Animal } from './model';
import { ANIMAL } from './names';
import { smooth, type Pt } from './shapes';

const TAU = Math.PI * 2;

type Box = (x: number, y: number) => Pt;

function circle(g: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string): void {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
}

function gradBg(g: CanvasRenderingContext2D, r: Rect, top: string, bottom: string): void {
  const gr = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  gr.addColorStop(0, top);
  gr.addColorStop(1, bottom);
  g.fillStyle = gr;
  g.fillRect(r.x, r.y, r.w, r.h);
}

/** Maus von der Seite (Kopf links); `u` Größe */
function mouse(g: CanvasRenderingContext2D, x: number, y: number, u: number, body: string, dark: string): void {
  g.strokeStyle = dark;
  g.lineWidth = u * 0.07;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x + u * 0.5, y + u * 0.1);
  g.quadraticCurveTo(x + u * 1.15, y + u * 0.35, x + u * 1.25, y - u * 0.1);
  g.stroke();
  g.fillStyle = body;
  g.beginPath();
  g.moveTo(x - u * 0.75, y + u * 0.05);
  g.bezierCurveTo(x - u * 0.45, y - u * 0.3, x - u * 0.2, y - u * 0.45, x + u * 0.15, y - u * 0.4);
  g.bezierCurveTo(x + u * 0.65, y - u * 0.35, x + u * 0.7, y + u * 0.3, x + u * 0.2, y + u * 0.3);
  g.bezierCurveTo(x - u * 0.2, y + u * 0.3, x - u * 0.55, y + u * 0.2, x - u * 0.75, y + u * 0.05);
  g.fill();
  circle(g, x - u * 0.2, y - u * 0.4, u * 0.17, body);
  circle(g, x - u * 0.2, y - u * 0.4, u * 0.09, dark);
  circle(g, x - u * 0.45, y - u * 0.08, u * 0.055, '#0b0b0b');
  g.fillStyle = dark;
  g.fillRect(x - u * 0.3, y + u * 0.27, u * 0.12, u * 0.1);
  g.fillRect(x + u * 0.25, y + u * 0.26, u * 0.12, u * 0.1);
}

function moth(g: CanvasRenderingContext2D, x: number, y: number, u: number, col: string, flap: number): void {
  g.fillStyle = col;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.ellipse(x + s * u * 0.55, y - u * 0.18 * flap, u * 0.55, u * 0.34, s * -0.5 * flap, 0, TAU);
    g.ellipse(x + s * u * 0.35, y + u * 0.3, u * 0.32, u * 0.26, s * 0.4, 0, TAU);
    g.fill();
  }
  g.beginPath();
  g.ellipse(x, y, u * 0.13, u * 0.5, 0, 0, TAU);
  g.fill();
  g.strokeStyle = col;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(x, y - u * 0.4);
  g.lineTo(x - u * 0.3, y - u * 0.8);
  g.moveTo(x, y - u * 0.4);
  g.lineTo(x + u * 0.3, y - u * 0.8);
  g.stroke();
}

function bush(g: CanvasRenderingContext2D, x: number, y: number, u: number, col: string): void {
  for (const [dx, dy, rr] of [[-0.6, 0, 0.5], [0, -0.35, 0.62], [0.65, -0.02, 0.48], [0.1, 0.1, 0.55]] as const) circle(g, x + dx * u, y + dy * u, rr * u, col);
}

/** Blüte mit fünf Blütenblättern */
function flower(g: CanvasRenderingContext2D, x: number, y: number, u: number, petal: string, centre: string, inner?: string): void {
  g.strokeStyle = '#3f7d3a';
  g.lineWidth = u * 0.14;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x - u * 0.2, y + u * 1.2, x + u * 0.1, y + u * 2.2);
  g.stroke();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU - Math.PI / 2;
    const px = x + Math.cos(a) * u * 0.62;
    const py = y + Math.sin(a) * u * 0.62;
    g.fillStyle = petal;
    g.beginPath();
    g.ellipse(px, py, u * 0.62, u * 0.42, a, 0, TAU);
    g.fill();
    g.strokeStyle = withAlpha('#3a2a00', 0.25);
    g.lineWidth = 1;
    g.stroke();
    if (inner) {
      g.fillStyle = inner;
      g.beginPath();
      g.ellipse(x + Math.cos(a) * u * 0.42, y + Math.sin(a) * u * 0.42, u * 0.38, u * 0.14, a, 0, TAU);
      g.fill();
    }
  }
  circle(g, x, y, u * 0.34, centre);
}

function moon(g: CanvasRenderingContext2D, x: number, y: number, r: number, col: string): void {
  circle(g, x, y, r, col);
}

function scene(v: PanelView, r: Rect, a: Animal, tier: boolean): void {
  const g = v.g;
  const P: Box = (x, y) => [r.x + x * r.w, r.y + y * r.h];
  const u = Math.min(r.w, r.h);
  const t = v.still ? 1 : v.time;
  const ground = (top: number, col: string) => {
    g.fillStyle = col;
    smooth(g, [P(0, top), P(0.25, top - 0.03), P(0.55, top + 0.02), P(0.8, top - 0.02), P(1, top), P(1, 1.1), P(0, 1.1)], true);
    g.fill();
  };
  if (a === 'biene') {
    if (tier) {
      gradBg(g, r, '#25265c', '#3b3d72');
      ground(0.86, '#25384a');
    } else {
      gradBg(g, r, '#8fc4ee', '#d7ecfb');
      ground(0.86, '#6aa84f');
    }
    const s = u * 0.15;
    // gelbe Blüte mit Saftmal, das nur im UV sichtbar wird; rote Blüte erscheint der Biene dunkel
    flower(g, ...P(0.3, 0.42), s, tier ? '#c7b8ff' : '#f7cf2a', tier ? '#1d0f3d' : '#d99b12', tier ? '#3b1f7a' : undefined);
    flower(g, ...P(0.73, 0.5), s * 0.9, tier ? '#1d1833' : '#d8342a', tier ? '#0f0c1d' : '#5a1812');
    return;
  }
  if (a === 'hai') {
    if (tier) gradBg(g, r, '#041424', '#072033');
    else gradBg(g, r, '#1d6a96', '#0b3450');
    ground(0.72, tier ? '#1b2c3a' : '#a99263');
    for (let i = 0; i < 24; i++) circle(g, ...P((i * 0.137) % 1, 0.76 + ((i * 0.071) % 0.22)), 1.5 + (i % 3), tier ? '#2a3d4c' : '#8d774c');
    // Plattfisch, im Sand versteckt
    const [fx, fy] = P(0.64, 0.82);
    const fw = u * 0.19;
    g.fillStyle = tier ? '#1f3341' : '#a28a5c';
    g.beginPath();
    g.ellipse(fx, fy, fw, fw * 0.36, 0, 0, TAU);
    g.fill();
    smooth(g, [[fx + fw * 0.9, fy], [fx + fw * 1.35, fy - fw * 0.25], [fx + fw * 1.28, fy + fw * 0.25]], true);
    g.fill();
    circle(g, fx - fw * 0.55, fy - fw * 0.12, 2.5, '#0c0c0c');
    circle(g, fx - fw * 0.35, fy - fw * 0.2, 2.5, '#0c0c0c');
    const img = v.image('hai');
    if (img) {
      const iw = r.w * 0.5;
      const ih = (iw * img.height) / img.width;
      const [hx, hy] = P(0.06, 0.16);
      g.globalAlpha = tier ? 0.35 : 1;
      g.drawImage(img, hx, hy + Math.sin(t) * 3, iw, ih);
      g.globalAlpha = 1;
    }
    if (tier) {
      g.strokeStyle = '#57e1ff';
      g.lineWidth = 2;
      for (let i = 1; i <= 4; i++) {
        const q = ((v.still ? 0.4 : t * 0.35) + i / 4) % 1;
        g.globalAlpha = 1 - q * 0.8;
        g.beginPath();
        g.ellipse(fx, fy, fw * (0.5 + q * 1.9), fw * (0.25 + q * 1.5), 0, 0, TAU);
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    return;
  }
  // Nacht bei den anderen
  if (a === 'hund') {
    gradBg(g, r, '#1b2444', '#2e3a5a');
    ground(0.5, '#2b4030');
    g.strokeStyle = '#4e4a38';
    g.lineWidth = u * 0.12;
    g.lineCap = 'round';
    smooth(g, [P(0.02, 0.98), P(0.35, 0.86), P(0.4, 0.68), P(0.7, 0.64), P(0.82, 0.58)]);
    g.stroke();
    moon(g, ...P(0.84, 0.14), u * 0.055, '#f3edd0');
    // Ball hinter dem Busch
    const [bx, by] = P(0.84, 0.55);
    circle(g, bx, by, u * 0.05, '#c03a2b');
    bush(g, ...P(0.86, 0.6), u * 0.09, '#1f3326');
    if (tier) {
      const path: Pt[] = [P(0.04, 0.96), P(0.18, 0.93), P(0.34, 0.85), P(0.39, 0.72), P(0.52, 0.67), P(0.68, 0.65), P(0.78, 0.6), P(0.85, 0.55)];
      path.forEach((p, i) => {
        const q = i / (path.length - 1);
        for (let j = 0; j < 4; j++) {
          const wob = v.still ? 0 : Math.sin(t * 1.5 + i + j) * 5;
          const rad = u * (0.03 + j * 0.008);
          const gr = g.createRadialGradient(p[0] + wob, p[1] - j * u * 0.045, 1, p[0] + wob, p[1] - j * u * 0.045, rad);
          // jünger = kräftiger
          gr.addColorStop(0, withAlpha('#ffb13b', (0.25 + 0.6 * q) * (1 - j * 0.2)));
          gr.addColorStop(1, withAlpha('#ffb13b', 0));
          circle(g, p[0] + wob, p[1] - j * u * 0.045, rad, gr as unknown as string);
        }
      });
    }
    const img = v.image('hund');
    if (img) {
      const ih = r.h * 0.3;
      const iw = (ih * img.width) / img.height;
      const [hx, hy] = P(0.02, 0.62);
      g.drawImage(img, hx, hy, iw, ih);
    }
    return;
  }
  const bright = a === 'eule' && tier;
  gradBg(g, r, bright ? '#54627c' : '#0a1024', bright ? '#7c889c' : '#1a2440');
  for (let i = 0; i < (a === 'eule' && !tier ? 10 : 18); i++) circle(g, ...P((i * 0.217 + 0.05) % 1, (i * 0.133 + 0.04) % 0.45), 1.2, withAlpha('#ffffff', 0.7));
  moon(g, ...P(0.86, 0.14), u * 0.055, '#f3edd0');
  ground(0.76, bright ? '#5c7252' : '#14261c');
  bush(g, ...P(0.84, 0.77), u * 0.1, bright ? '#47603f' : '#0f1f16');
  g.fillStyle = bright ? '#7a7b80' : '#262b35';
  smooth(g, [P(0.08, 0.94), P(0.12, 0.85), P(0.24, 0.83), P(0.33, 0.9), P(0.3, 0.96)], true);
  g.fill();
  if (a === 'fledermaus') {
    const [mx, my] = P(0.68 + (v.still ? 0 : Math.sin(t * 1.3) * 0.03), 0.38 + (v.still ? 0 : Math.cos(t * 1.7) * 0.03));
    const flap = v.still ? 1 : 0.7 + 0.3 * Math.sin(t * 14);
    const [bx, by] = P(0.22, 0.28);
    const img = v.image('fledermaus');
    if (img) g.drawImage(img, bx - u * 0.17, by - u * 0.17, u * 0.34, u * 0.34);
    else {
      g.fillStyle = '#8a6a55';
      smooth(g, [[bx - u * 0.16, by - u * 0.05], [bx - u * 0.04, by], [bx, by - u * 0.06], [bx + u * 0.04, by], [bx + u * 0.16, by - u * 0.05], [bx + u * 0.05, by + u * 0.05], [bx - u * 0.05, by + u * 0.05]], true);
      g.fill();
    }
    if (tier) {
      const dist = Math.hypot(mx - bx, my - by);
      const ang = Math.atan2(my - by, mx - bx);
      const q = v.still ? 0.95 : (t * 0.55) % 1.4;
      g.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const rad = (q - i * 0.14) * dist;
        if (rad <= 6 || q > 1.15) continue;
        g.strokeStyle = withAlpha('#6fd3ff', 0.85 - i * 0.22);
        g.beginPath();
        g.arc(bx, by, rad, ang - 0.6, ang + 0.6);
        g.stroke();
      }
      // Echo zurück
      if (q > 0.9) {
        const back = (q - 0.9) * 2;
        g.strokeStyle = withAlpha('#ffb13b', 0.9);
        g.beginPath();
        g.arc(mx, my, back * dist, ang + Math.PI - 0.45, ang + Math.PI + 0.45);
        g.stroke();
      }
      g.save();
      g.shadowColor = '#6fd3ff';
      g.shadowBlur = 12;
      moth(g, mx, my, u * 0.075, '#bfeaff', flap);
      g.restore();
    } else moth(g, mx, my, u * 0.075, '#3a4461', flap);
    return;
  }
  const [mx, my] = P(0.6, 0.84);
  const mu = u * 0.09;
  if (a === 'eule') {
    const img = v.image('waldkauz');
    if (img) g.drawImage(img, ...P(0.01, 0.1), u * 0.4, u * 0.4);
    mouse(g, mx, my, mu, tier ? '#d9c3a3' : '#2e3640', tier ? '#8d735a' : '#232a33');
    if (tier) {
      g.lineWidth = 2.5;
      const [ex, ey] = [r.x + u * 0.22, r.y + r.h * 0.1 + u * 0.1];
      for (let i = 0; i < 4; i++) {
        const q = ((v.still ? 0.3 : t * 0.5) + i / 4) % 1;
        g.strokeStyle = withAlpha('#ffe27a', 0.95 * (1 - q));
        g.beginPath();
        g.arc(mx, my, q * u * 0.45, Math.atan2(ey - my, ex - mx) - 0.6, Math.atan2(ey - my, ex - mx) + 0.6);
        g.stroke();
      }
    }
    return;
  }
  // Wärmebild der Klapperschlange
  if (tier) {
    gradBg(g, r, '#151b52', '#231c63');
    ground(0.76, '#2d2c75');
    g.fillStyle = '#3d3a80';
    smooth(g, [P(0.08, 0.94), P(0.12, 0.85), P(0.24, 0.83), P(0.33, 0.9), P(0.3, 0.96)], true);
    g.fill();
    bush(g, ...P(0.84, 0.77), u * 0.1, '#2a2870');
    const gr = g.createRadialGradient(mx, my, 2, mx, my, mu * 2.4);
    gr.addColorStop(0, withAlpha('#ff7a1a', 0.75));
    gr.addColorStop(1, withAlpha('#ff7a1a', 0));
    circle(g, mx, my, mu * 2.4 * (1 + (v.still ? 0 : Math.sin(t * 3) * 0.05)), gr as unknown as string);
    mouse(g, mx, my, mu, '#ffd23b', '#ff7a1a');
  } else mouse(g, mx, my, mu, '#232c36', '#1b222a');
  const img = v.image('klapperschlange');
  if (img) {
    const iw = u * 0.42;
    g.globalAlpha = tier ? 0.25 : 0.85;
    g.drawImage(img, ...P(0.02, 0.52), iw, (iw * img.height) / img.width);
    g.globalAlpha = 1;
  }
}

export function drawTiere(v: PanelView, r: Rect, a: Animal, tier: boolean): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.58, 0.48);
  const acc = v.th.series[2]!;
  const d = ANIMAL[a];
  card(v, p, acc);
  const y = cardTitle(v, p, T(v, 'Sinne der Tiere', 'Animal senses'), acc);
  const bw = (p.w - 31) / 2;
  const views: [string, boolean, string][] = [
    ['wie-0', false, T(v, 'Wie wir es sehen', 'How we see it')],
    ['wie-1', true, T(v, `Was ${a === 'eule' || a === 'hai' || a === 'hund' ? 'er' : 'sie'} auswertet`, 'What it uses')],
  ];
  views.forEach(([id, on, text], i) => {
    const rr: Rect = { x: p.x + 12 + i * (bw + 7), y: y + 2, w: bw, h: 31 };
    chip(v, rr, text, on === tier, acc, 13);
    v.hit(id, rr, text);
  });
  const box: Rect = { x: p.x + 10, y: y + 40, w: p.w - 20, h: p.y + p.h - y - 68 };
  g.save();
  roundRect(g, box.x, box.y, box.w, box.h, 10);
  g.clip();
  scene(v, box, a, tier);
  g.restore();
  if (v.hide && tier) veil(v, box, T(v, 'erst vermuten', 'guess first'));
  const note = T(v, 'Veranschaulichung · nicht maßstäblich', 'Illustration · not to scale');
  label(v, note, box.x + box.w / 2, box.y + box.h + 13, { size: fit(v, note, 12, box.w), align: 'center', color: v.th.muted });

  card(v, q);
  const x = q.x + 10;
  const w = q.w - 20;
  let cy = q.y + 10;
  // bei schmalen Karten zwei Spalten, damit lange Namen passen
  const cols = w < 300 ? 2 : 3;
  ANIMALS.forEach((an, i) => {
    const cw = (w - (cols - 1) * 6) / cols;
    const rr: Rect = { x: x + (i % cols) * (cw + 6), y: cy + Math.floor(i / cols) * 34, w: cw, h: 29 };
    chip(v, rr, loc(v, ANIMAL[an].name), an === a, acc, 12);
    v.hit(`tier-${an}`, rr, loc(v, ANIMAL[an].name));
  });
  cy += Math.ceil(ANIMALS.length / cols) * 34 + 4;
  const ph = Math.min(f.narrow ? 74 : 150, (q.y + q.h - cy) * 0.4);
  const second = v.hide ? null : a === 'hund' ? 'hundenase' : a === 'biene' ? 'facettenauge' : null;
  const pw = second ? (w - 10) / 2 : w;
  const main: Rect = { x, y: cy, w: pw, h: ph };
  if (!photo(v, d.pic, main)) circle(g, main.x + main.w / 2, main.y + main.h / 2, ph * 0.3, withAlpha(acc, 0.5));
  if (second) photo(v, second, { x: x + pw + 10, y: cy, w: pw, h: ph });
  cy += ph + 4;
  if (a === 'biene') {
    const cap = T(v, 'rechts: Facettenauge (einer Fliege)', 'right: compound eye (of a fly)');
    label(v, cap, x + w, cy + 5, { size: fit(v, cap, 11, w), align: 'right', color: v.th.muted });
    cy += 13;
  }
  const head_ = `${loc(v, d.name)}: ${v.hide ? '?' : loc(v, d.sense)}`;
  cy += paragraph(v, head_, x, cy, w, { size: 14.5, weight: 700, maxH: 40 }) + 3;
  paragraph(v, v.hide ? T(v, 'Welchen Sinn nutzt dieses Tier besonders? Vermute und decke dann auf.', 'Which sense does this animal rely on? Guess, then reveal.') : loc(v, d.how), x, cy, w, { size: 13.5, maxH: q.y + q.h - cy - 8 });
}
