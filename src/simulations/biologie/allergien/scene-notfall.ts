/** Ansicht „Notfall erkennen“: Geschichte in fünf Bildern und die Schritte ordnen. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, cardTitle, chip, fit, frame, label, paragraph, split, type PanelView } from '../../../sim-core/bio';
import { EMERGENCY as N, order, orderRight, SHUFFLED } from './model';
import { ball, framed, inside, palette, sketch, TAU } from './draw';
import { EMERGENCY } from './names';

export interface EmergencyState {
  s: number;
  sort: boolean;
  o: string;
}

/** Brustbild mit Kopf; `sick`: Quaddeln, geschwollene Lippen */
function bust(v: PanelView, cx: number, cy: number, s: number, shirt: string, sick = false): void {
  const g = v.g;
  const skin = palette(v).skin;
  const body = g.createLinearGradient(cx - s * 0.45, 0, cx + s * 0.45, 0);
  body.addColorStop(0, mixColor(shirt, '#000000', 0.25));
  body.addColorStop(0.4, mixColor(shirt, '#ffffff', 0.25));
  body.addColorStop(1, mixColor(shirt, '#000000', 0.3));
  g.fillStyle = body;
  g.beginPath();
  g.moveTo(cx - s * 0.46, cy + s * 0.5);
  g.bezierCurveTo(cx - s * 0.44, cy + s * 0.1, cx - s * 0.24, cy + s * 0.06, cx - s * 0.1, cy + s * 0.03);
  g.quadraticCurveTo(cx, cy + s * 0.14, cx + s * 0.1, cy + s * 0.03);
  g.bezierCurveTo(cx + s * 0.24, cy + s * 0.06, cx + s * 0.44, cy + s * 0.1, cx + s * 0.46, cy + s * 0.5);
  g.closePath();
  g.fill();
  g.fillStyle = mixColor(skin, '#000000', 0.08);
  g.fillRect(cx - s * 0.085, cy - s * 0.1, s * 0.17, s * 0.17);
  ball(v, cx - s * 0.22, cy - s * 0.23, s * 0.045, skin);
  ball(v, cx + s * 0.22, cy - s * 0.23, s * 0.045, skin);
  const face = g.createRadialGradient(cx - s * 0.08, cy - s * 0.32, s * 0.03, cx, cy - s * 0.24, s * 0.3);
  face.addColorStop(0, mixColor(skin, '#ffffff', 0.3));
  face.addColorStop(1, mixColor(skin, '#000000', 0.12));
  g.fillStyle = face;
  g.beginPath();
  g.ellipse(cx, cy - s * 0.23, s * 0.22, s * 0.255, 0, 0, TAU);
  g.fill();
  g.fillStyle = v.th.dark ? '#4a3527' : '#5a3d28';
  g.beginPath();
  g.ellipse(cx, cy - s * 0.38, s * 0.23, s * 0.14, 0, Math.PI, TAU);
  g.quadraticCurveTo(cx + s * 0.05, cy - s * 0.46, cx - s * 0.23, cy - s * 0.38);
  g.fill();
  for (const side of [-1, 1]) {
    ball(v, cx + side * s * 0.08, cy - s * 0.25, s * 0.024, '#33271e');
    g.strokeStyle = '#5a3d28';
    g.lineWidth = s * 0.014;
    g.beginPath();
    g.moveTo(cx + side * s * 0.045, cy - s * (sick ? 0.31 : 0.3));
    g.lineTo(cx + side * s * 0.125, cy - s * (sick ? 0.29 : 0.3));
    g.stroke();
  }
  // Lippen; beim allergischen Schock geschwollen
  for (const [dy, h] of sick ? ([[-0.105, 0.026], [-0.068, 0.032]] as const) : ([[-0.09, 0.017]] as const)) {
    g.fillStyle = sick ? '#c25a55' : '#a5635a';
    g.beginPath();
    g.ellipse(cx, cy + s * dy, s * (sick ? 0.085 : 0.07), s * h, 0, 0, TAU);
    g.fill();
  }
  if (sick)
    for (const [dx, dy, k] of [[-0.13, -0.15, 1], [0.13, -0.18, 0.8], [0.11, -0.11, 1.1], [-0.1, -0.34, 0.8], [-0.04, 0, 0.9], [0.05, -0.02, 0.7], [-0.22, 0.25, 1.2], [0.25, 0.3, 1], [-0.31, 0.38, 0.8]] as const) {
      ball(v, cx + dx * s, cy + dy * s, s * 0.03 * k, '#e06a62');
      ball(v, cx + dx * s - s * 0.006, cy + dy * s - s * 0.006, s * 0.015 * k, '#f6b7ab');
    }
}

function phone(v: PanelView, cx: number, cy: number, s: number): void {
  const g = v.g;
  const w = s * 0.5;
  const h = s * 0.94;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.3)';
  g.shadowBlur = 14;
  g.shadowOffsetY = 6;
  roundRect(g, cx - w / 2, cy - h / 2, w, h, w * 0.16);
  g.fillStyle = '#1e2530';
  g.fill();
  g.restore();
  roundRect(g, cx - w * 0.44, cy - h * 0.44, w * 0.88, h * 0.88, w * 0.1);
  g.fillStyle = '#f4f7fc';
  g.fill();
  label(v, '112', cx, cy - h * 0.27, { size: s * 0.17, weight: 800, align: 'center', color: '#c01f2c' });
  for (let i = 0; i < 9; i++) ball(v, cx + ((i % 3) - 1) * w * 0.24, cy - h * 0.1 + Math.floor(i / 3) * h * 0.12, w * 0.075, '#c5cfdd');
  ball(v, cx, cy + h * 0.31, w * 0.13, '#1f9d55');
}

/** Oberschenkel mit Hose, Pen an der Außenseite */
function thigh(v: PanelView, cx: number, cy: number, s: number): void {
  const g = v.g;
  const jeans = '#3d5f94';
  const gr = g.createLinearGradient(0, cy - s * 0.04, 0, cy + s * 0.44);
  gr.addColorStop(0, mixColor(jeans, '#ffffff', 0.25));
  gr.addColorStop(1, mixColor(jeans, '#000000', 0.35));
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(cx - s * 0.62, cy - s * 0.04);
  g.bezierCurveTo(cx - s * 0.2, cy - s * 0.02, cx + s * 0.2, cy + s * 0.08, cx + s * 0.62, cy + s * 0.1);
  g.lineTo(cx + s * 0.62, cy + s * 0.34);
  g.bezierCurveTo(cx + s * 0.2, cy + s * 0.38, cx - s * 0.2, cy + s * 0.48, cx - s * 0.62, cy + s * 0.46);
  g.closePath();
  g.fill();
  g.strokeStyle = withAlpha('#ffffff', 0.35);
  g.setLineDash([5, 4]);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(cx - s * 0.6, cy + s * 0.38);
  g.quadraticCurveTo(cx, cy + s * 0.36, cx + s * 0.6, cy + s * 0.28);
  g.stroke();
  g.setLineDash([]);
  // Pen steht senkrecht auf der Außenseite
  framed2(v, { x: cx - s * 0.2, y: cy - s * 0.5, w: s * 0.4, h: s * 0.62 });
  // Pfeil: andrücken
  g.strokeStyle = v.th.text;
  g.lineWidth = 3;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(cx + s * 0.24, cy - s * 0.34);
  g.lineTo(cx + s * 0.24, cy - s * 0.04);
  g.moveTo(cx + s * 0.18, cy - s * 0.11);
  g.lineTo(cx + s * 0.24, cy - s * 0.04);
  g.lineTo(cx + s * 0.3, cy - s * 0.11);
  g.stroke();
}

/** Pen-Foto ohne Rahmen, sonst gezeichnet */
function framed2(v: PanelView, r: Rect): void {
  const img = v.image('pen');
  if (!img) {
    sketch.pen(v, r);
    return;
  }
  // das Foto hat breite freie Ränder: der Pen füllt 90 % der Höhe
  const k = r.h / (img.height * 0.92);
  v.g.drawImage(img, r.x + r.w / 2 - (img.width * k) / 2, r.y + r.h / 2 - (img.height * k) / 2, img.width * k, img.height * k);
}

function ambulance(v: PanelView, cx: number, cy: number, s: number, t: number): void {
  const g = v.g;
  const x = cx - s * 0.58;
  const y = cy - s * 0.24;
  const body = g.createLinearGradient(0, y, 0, y + s * 0.5);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(1, '#c9d0da');
  g.fillStyle = body;
  g.beginPath();
  g.moveTo(x, y + s * 0.04);
  g.quadraticCurveTo(x, y, x + s * 0.04, y);
  g.lineTo(x + s * 0.76, y);
  g.lineTo(x + s * 0.88, y + s * 0.07);
  g.lineTo(x + s * 0.98, y + s * 0.22);
  g.quadraticCurveTo(x + s * 1.16, y + s * 0.25, x + s * 1.16, y + s * 0.32);
  g.lineTo(x + s * 1.16, y + s * 0.46);
  g.lineTo(x, y + s * 0.46);
  g.closePath();
  g.fill();
  g.strokeStyle = '#8a94a5';
  g.lineWidth = 1.4;
  g.stroke();
  g.fillStyle = '#d5232f';
  g.fillRect(x, y + s * 0.27, s * 1.16, s * 0.08);
  g.fillStyle = '#7fb2da';
  roundRect(g, x + s * 0.8, y + s * 0.08, s * 0.14, s * 0.14, 4);
  g.fill();
  label(v, '112', x + s * 0.36, y + s * 0.15, { size: s * 0.17, weight: 800, align: 'center', color: '#c01f2c' });
  const on = v.still || Math.floor(t * 3) % 2 === 0;
  ball(v, x + s * 0.62, y - s * 0.015, s * 0.045, on ? '#3f8cff' : '#1e4f9e');
  for (const wx of [0.22, 0.92]) {
    ball(v, x + s * wx, y + s * 0.47, s * 0.11, '#2a313c');
    ball(v, x + s * wx, y + s * 0.47, s * 0.045, '#c3ccd9');
  }
}

/** Bild zum Schritt `i` (ab 1) in die Fläche */
export function emergencyPicture(v: PanelView, i: number, r: Rect): void {
  const t = v.still ? 0 : v.time;
  const s = Math.min(r.h * 0.95, r.w * 0.72);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const shirt = v.th.series[5]!;
  if (i === 1) {
    bust(v, cx - s * 0.06, cy, s, shirt, true);
    const b = { x: cx + s * 0.3, y: cy - s * 0.4, w: s * 0.34, h: s * 0.34 };
    framed(v, 'wasp', b, (q) => sketch.wasp(v, q));
  } else if (i === 2) {
    bust(v, cx - s * 0.34, cy + s * 0.02, s * 0.82, v.th.series[3]!);
    phone(v, cx + s * 0.28, cy, s * 0.9);
  } else if (i === 3) thigh(v, cx, cy, s * 0.92);
  else if (i === 4) {
    bust(v, cx - s * 0.16, cy, s, shirt, true);
    bust(v, cx + s * 0.36, cy + s * 0.12, s * 0.74, v.th.series[4]!);
    // Hand auf der Schulter: Handfläche und vier Finger
    v.g.save();
    v.g.translate(cx + s * 0.1, cy + s * 0.25);
    v.g.rotate(-0.25);
    const skin = palette(v).skin;
    v.g.strokeStyle = withAlpha('#7a4a2e', 0.6);
    v.g.lineWidth = 1;
    v.g.fillStyle = skin;
    for (let i = 0; i < 4; i++) {
      roundRect(v.g, -s * 0.12, -s * 0.05 + i * s * 0.028, s * 0.11, s * 0.028, s * 0.014);
      v.g.fill();
      v.g.stroke();
    }
    roundRect(v.g, -s * 0.03, -s * 0.055, s * 0.1, s * 0.125, s * 0.04);
    v.g.fill();
    v.g.stroke();
    v.g.restore();
  } else ambulance(v, cx, cy, s * 0.92, t);
}

function story(v: PanelView, r: Rect, s: EmergencyState): void {
  const [a, b] = split(r, frame(r), 0.57, 0.47);
  const red = v.th.series[1]!;
  inside(v, a, () => {
    const y = cardTitle(v, a, `${s.s}. ${v.hide ? '?' : EMERGENCY[s.s - 1]!.title[v.lang]}`, red);
    const narrow = a.w < 520;
    const trig = narrow ? 40 : 60;
    emergencyPicture(v, s.s, { x: a.x + 8, y: y + 2, w: a.w - 16, h: a.y + a.h - trig - (narrow ? 48 : 34) - y });
    // mögliche Auslöser
    const ty = a.y + a.h - trig - (narrow ? 22 : 8);
    label(v, T(v, 'Mögliche Auslöser:', 'Possible triggers:'), a.x + 10, ty - 10, { size: 12, color: v.th.muted });
    (
      [
        ['wasp', narrow ? T(v, 'Stich', 'sting') : T(v, 'Insektenstich', 'insect sting'), sketch.wasp],
        ['peanut', T(v, 'Erdnuss', 'peanut'), (vv: PanelView, q: Rect) => sketch.nuts(vv, q, true)],
        ['nuts', T(v, 'Nüsse', 'nuts'), (vv: PanelView, q: Rect) => sketch.nuts(vv, q)],
      ] as const
    ).forEach(([key, name, draw], i) => {
      const w = (a.w - 20) / 3;
      const x = a.x + 10 + i * w;
      if (narrow) {
        framed(v, key, { x: x + (w - trig) / 2, y: ty, w: trig, h: trig }, (q) => draw(v, q));
        label(v, name, x + w / 2, ty + trig + 11, { size: 12, align: 'center' });
      } else {
        framed(v, key, { x, y: ty, w: trig, h: trig }, (q) => draw(v, q));
        label(v, name, x + trig + 5, ty + trig / 2, { size: fit(v, name, 12.5, w - trig - 8) });
      }
    });
  }, red);
  inside(v, b, () => {
    const g = v.g;
    let y = cardTitle(v, b, T(v, 'Im Notfall: 112', 'Emergency: call 112'), red);
    const x = b.x + 10;
    const w = b.w - 20;
    const rowH = b.h < 380 ? 30 : 36;
    EMERGENCY.forEach((e, i) => {
      const q = { x, y: y + i * rowH, w, h: rowH - 4 };
      const on = i + 1 === s.s;
      roundRect(g, q.x, q.y, q.w, q.h, 8);
      g.fillStyle = on ? withAlpha(red, v.th.dark ? 0.32 : 0.15) : withAlpha(v.th.text, 0.04);
      g.fill();
      if (on) {
        g.strokeStyle = red;
        g.lineWidth = 1.8;
        g.stroke();
      }
      ball(v, q.x + 15, q.y + q.h / 2, 10, on ? red : v.th.muted);
      label(v, String(i + 1), q.x + 15, q.y + q.h / 2 + 0.5, { size: 12, weight: 700, align: 'center', color: '#ffffff' });
      const name = v.hide ? '?' : e.title[v.lang];
      label(v, name, q.x + 31, q.y + q.h / 2 + 0.5, { size: fit(v, name, 14, q.w - 38, on ? 650 : 400), weight: on ? 650 : 400 });
      v.hit(`n-${i + 1}`, q, v.hide ? `${i + 1}` : name);
    });
    y += N * rowH + 4;
    const rest = b.y + b.h - y - 26;
    if (!v.hide) paragraph(v, EMERGENCY[s.s - 1]!.text[v.lang], x, y, w, { size: 14, maxH: rest });
    const plan = T(v, 'Der eigene Notfallplan geht vor.', 'Your own emergency plan comes first.');
    label(v, plan, x + w / 2, b.y + b.h - 13, { size: fit(v, plan, 12.5, w, 650), weight: 650, align: 'center' });
  }, red);
}

function sorting(v: PanelView, r: Rect, s: EmergencyState): void {
  const g = v.g;
  const f = frame(r);
  const red = v.th.series[1]!;
  const a: Rect = { x: r.x + f.pad, y: r.y + f.pad, w: r.w - 2 * f.pad, h: r.h - 2 * f.pad };
  const chosen = order(s.o);
  const done = chosen.length === N;
  const right = orderRight(chosen.join(''));
  inside(v, a, () => {
    let y = cardTitle(v, a, T(v, 'Was kommt zuerst? Tippe der Reihe nach.', 'What comes first? Tap in order.'), red, T(v, 'Schritte ordnen', 'Order the steps'));
    const narrow = f.narrow;
    const cols = narrow ? 2 : 3;
    const rows = Math.ceil(N / cols);
    const footH = narrow ? 108 : 84;
    const gap = 8;
    const w = (a.w - 20 - (cols - 1) * gap) / cols;
    const h = Math.min(narrow ? 190 : 200, (a.y + a.h - footH - y - (rows - 1) * gap) / rows);
    y += Math.max(0, (a.y + a.h - footH - y - rows * h - (rows - 1) * gap) / 2);
    SHUFFLED.forEach((step, i) => {
      const inRow = Math.floor(i / cols) === rows - 1 ? N - (rows - 1) * cols : cols;
      const off = ((cols - inRow) * (w + gap)) / 2;
      const q = { x: a.x + 10 + off + (i % cols) * (w + gap), y: y + Math.floor(i / cols) * (h + gap), w, h };
      const at = chosen.indexOf(step);
      roundRect(g, q.x, q.y, q.w, q.h, 10);
      g.fillStyle = at >= 0 ? withAlpha(red, v.th.dark ? 0.24 : 0.11) : withAlpha(v.th.text, 0.04);
      g.fill();
      g.strokeStyle = at >= 0 ? red : withAlpha(v.th.text, 0.18);
      g.lineWidth = at >= 0 ? 2 : 1;
      g.stroke();
      const name = EMERGENCY[step - 1]!.title[v.lang];
      g.save();
      roundRect(g, q.x, q.y, q.w, q.h - 30, 10);
      g.clip();
      emergencyPicture(v, step, { x: q.x + 4, y: q.y + 6, w: q.w - 8, h: q.h - 38 });
      g.restore();
      label(v, name, q.x + q.w / 2, q.y + q.h - 16, { size: fit(v, name, 13.5, q.w - 8, 650), weight: 650, align: 'center' });
      if (at >= 0) {
        ball(v, q.x + 17, q.y + 17, 12, red);
        label(v, String(at + 1), q.x + 17, q.y + 17.5, { size: 13, weight: 750, align: 'center', color: '#ffffff' });
      }
      v.hit(`o-${step}`, q, name);
    });
    const fy = a.y + a.h - footH + 12;
    const reset = { x: a.x + a.w / 2 - 70, y: a.y + a.h - 40, w: 140, h: 30 };
    const text = !done
      ? T(v, `${chosen.length} von ${N} geordnet.`, `${chosen.length} of ${N} ordered.`)
      : v.hide
        ? T(v, 'Begründe deine Reihenfolge.', 'Give reasons for your order.')
        : right
          ? T(v, 'Richtig. Anruf und Pen gehören eng zusammen, am besten gleichzeitig.', 'Correct. Call and pen belong together, best at the same time.')
          : T(v, 'Noch nicht. Was muss zuerst bemerkt werden, und was hilft am schnellsten?', 'Not yet. What must be noticed first, and what helps fastest?');
    paragraph(v, text, a.x + 16, fy, a.w - 32, { size: 14, weight: 650, maxH: footH - 56, color: done && !v.hide && right ? v.th.series[2] : undefined });
    chip(v, reset, T(v, 'Neu ordnen', 'Start again'), false, red);
    v.hit('o-neu', reset, T(v, 'Neu ordnen', 'Start again'));
  }, red);
}

export function drawEmergency(v: PanelView, r: Rect, s: EmergencyState): void {
  if (s.sort) sorting(v, r, s);
  else story(v, r, s);
}
