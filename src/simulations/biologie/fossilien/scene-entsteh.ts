/** Ansicht „Ein Fossil entsteht“: Querschnitt mit Bedeckung, Versteinerung, Hebung und Freilegung. */
import { clamp, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, frame, label, loc, meter, paragraph, split, T, veil, wrap, type PanelView } from '../../../sim-core/bio';
import { pic, type Pic } from './art';
import { NEEDED, PLACES, preserved, STAGE_AT, stageOf, type Place } from './model';
import { NO_INCLUSION, NOTHING, PLACE, RESULT, STAGES } from './names';

type G = CanvasRenderingContext2D;
const FOUND: Record<Place, Pic> = { '1': 'saurierspur', '2': 'fischfossil', '3': 'ammonit', '4': 'bernstein-insekt' };
const ramp = (t: number, a: number, b: number): number => clamp((t - a) / (b - a), 0, 1);

const blob = (g: G, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient, rot = 0): void => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  g.fill();
};
const bone = (g: G, color: string, w: number, p: readonly number[]): void => {
  g.strokeStyle = color;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(p[0]!, p[1]!);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i]!, p[i + 1]!);
  g.stroke();
};
function shade(g: G, y0: number, y1: number, a: string, b: string): CanvasGradient {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, a);
  gr.addColorStop(1, b);
  return gr;
}

/** Saurier liegt auf der Seite (Länge 200, Boden bei y = 0) */
function reptile(g: G, soft: number, bones: string): void {
  if (soft > 0) {
    g.save();
    g.globalAlpha *= soft;
    const skin = shade(g, -52, 2, '#9bab5c', '#5f6f35');
    g.fillStyle = skin;
    g.beginPath();
    g.moveTo(-100, -2);
    g.quadraticCurveTo(-58, -14, -34, -34);
    g.quadraticCurveTo(0, -56, 36, -38);
    g.quadraticCurveTo(52, -36, 66, -42);
    g.quadraticCurveTo(92, -46, 102, -24);
    g.quadraticCurveTo(86, -14, 66, -18);
    g.quadraticCurveTo(48, -6, 30, -6);
    g.quadraticCurveTo(-4, 2, -34, -10);
    g.quadraticCurveTo(-66, -2, -100, -2);
    g.fill();
    for (const [x, d] of [[-22, -1], [28, 1]] as const) {
      blob(g, x, -14, 14, 11, '#66763a');
      bone(g, '#66763a', 9, [x, -12, x + d * 14, -2, x + d * 30, -1]);
    }
    blob(g, 84, -33, 3.4, 3.4, '#242c12');
    g.restore();
  }
  if (soft >= 1) return;
  g.save();
  g.globalAlpha *= 1 - soft;
  bone(g, bones, 4.5, [-98, -3, -70, -8, -42, -22, -14, -36, 12, -40, 40, -33, 64, -31]);
  for (let i = 0; i < 7; i++) bone(g, bones, 2.6, [-22 + i * 8, -36 - (i > 2 ? 3 : 0), -27 + i * 8, -20, -20 + i * 8, -10]);
  blob(g, 82, -29, 19, 10, bones, 0.12);
  blob(g, 84, -32, 4, 4, '#3a3023');
  bone(g, bones, 3, [72, -21, 98, -19]);
  bone(g, bones, 6, [-24, -22, -8, -4, -26, -2, -6, -1]);
  bone(g, bones, 5, [30, -30, 44, -6, 58, -2]);
  g.restore();
}

function fishBody(g: G, soft: number, bones: string): void {
  if (soft > 0) {
    g.save();
    g.globalAlpha *= soft;
    g.fillStyle = shade(g, -46, 0, '#7fa7c4', '#3f6181');
    g.beginPath();
    g.moveTo(-70, -22);
    g.lineTo(-100, -46);
    g.quadraticCurveTo(-90, -22, -100, 0);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(-78, -22);
    g.quadraticCurveTo(-20, -62, 60, -40);
    g.quadraticCurveTo(100, -24, 98, -18);
    g.quadraticCurveTo(50, 8, -20, -2);
    g.quadraticCurveTo(-60, -10, -78, -22);
    g.fill();
    blob(g, -6, -45, 22, 9, '#4d728f', -0.15);
    blob(g, 72, -27, 5, 5, '#14222f');
    g.restore();
  }
  if (soft >= 1) return;
  g.save();
  g.globalAlpha *= 1 - soft;
  bone(g, bones, 4, [-76, -22, 56, -23]);
  for (let i = 0; i < 12; i++) {
    const x = -62 + i * 9.5;
    const k = 8 + 13 * Math.sin(((i + 1) / 13) * Math.PI);
    bone(g, bones, 2.2, [x + 6, -23 - k, x, -23, x + 6, -23 + k * 0.85]);
  }
  blob(g, 72, -24, 22, 15, bones);
  blob(g, 76, -27, 5, 5, '#3a3023');
  for (const y of [-44, -33, -11, -2]) bone(g, bones, 2.6, [-76, -22, -98, y]);
  g.restore();
}

/** Harz am Stamm: Insekt (Mitte 0/0), Harztropfen darüber */
function insect(g: G, alpha: number): void {
  g.save();
  g.globalAlpha *= alpha;
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) bone(g, '#3a2410', 2, [-6 + i * 7, 0, -14 + i * 12, s * 13, -10 + i * 14, s * 22]);
  blob(g, 6, 0, 20, 8, '#4a2f14');
  blob(g, -20, -1, 9, 8, '#3a2410');
  blob(g, -24, -4, 3, 3, '#b8863c');
  for (const s of [-1, 1]) blob(g, 12, s * 9, 22, 6, 'rgba(235,240,255,0.6)', s * 0.35);
  g.restore();
}

function scene(v: PanelView, r: Rect, place: Place, tempo: number, t: number): void {
  const g = v.g;
  const W = r.w;
  const H = r.h;
  const ok = preserved(place, tempo);
  const cover = ramp(t, STAGE_AT[1], STAGE_AT[2] + 20);
  const up = ramp(t, STAGE_AT[3], STAGE_AT[4]);
  const open = ramp(t, STAGE_AT[4], 98);
  const water = place === '2' || place === '3';
  // Himmel
  g.fillStyle = shade(g, r.y, r.y + H, v.th.dark ? '#14243a' : '#cfe6fb', v.th.dark ? '#22344a' : '#eef6fd');
  g.fillRect(r.x, r.y, W, H);
  const ground = r.y + H * 0.68 - up * H * 0.08;
  if (water) {
    const level = r.y + H * 0.17 + up * H * 0.85;
    g.fillStyle = shade(g, level, level + H * 0.6, withAlpha(place === '3' ? '#2f7fb8' : '#4a93a6', 0.55), withAlpha(place === '3' ? '#123f66' : '#275566', 0.75));
    g.fillRect(r.x, level, W, H);
    if (up < 0.8) {
      g.strokeStyle = 'rgba(255,255,255,0.65)';
      g.lineWidth = 2;
      g.beginPath();
      for (let x = 0; x <= W; x += 6) g.lineTo(r.x + x, level + Math.sin(x / 22 + v.time * (place === '2' ? 3 : 1.4)) * 3);
      g.stroke();
    }
    // sinkende Schwebstoffe
    if (cover > 0 && cover < 1 && up === 0) {
      for (let i = 0; i < 46; i++) {
        const y = level + ((i * 53 + v.time * (20 + tempo * 0.5)) % Math.max(20, ground - level));
        blob(g, r.x + ((i * 97) % W) + (place === '2' ? ((v.time * 30) % 40) : 0), y, 2, 2, 'rgba(190,160,110,0.85)');
      }
    }
  } else if (cover > 0 && cover < 1 && place === '1') {
    for (let i = 0; i < 40; i++) blob(g, r.x + ((i * 89 + v.time * (30 + tempo)) % W), ground - 10 - ((i * 37) % (H * 0.32)), 2.2, 1.6, 'rgba(176,140,90,0.75)');
  }
  // Untergrund
  const under = ['#a78a63', '#8f7553', '#77624a'];
  under.forEach((c, i) => {
    g.fillStyle = c;
    g.beginPath();
    // oberste Schicht etwas höher, damit die Wellen keine Lücke zur Deckschicht lassen
    const y = ground + i * H * 0.11 - (i ? 0 : 3);
    g.moveTo(r.x, y);
    for (let x = 0; x <= W + 20; x += 20) g.lineTo(r.x + x, y + Math.sin(x / 47 + i) * 2.5);
    g.lineTo(r.x + W, r.y + H);
    g.lineTo(r.x, r.y + H);
    g.fill();
  });
  const lh = H * 0.082;
  const colors = ['#c3a67b', '#a98f78', '#cbb894', '#b09366'];
  const cx = r.x + W * (place === '4' ? 0.6 : place === '1' ? 0.57 : 0.52);
  const k = Math.min(W / 270, H / 190);
  // Abtragung: Kerbe im Gestein über dem Fund
  const notch = (x: number): number => open * clamp((W * 0.42 - Math.abs(x - cx)) / (W * 0.12), 0, 1);
  const top = (i: number, x: number): number => {
    const full = ground - cover * 4 * lh;
    const y = ground - Math.min(cover * 4, i + 1) * lh + Math.sin(x / 61 + i * 2) * 2.5;
    return Math.max(y, full + notch(x) * (ground - 30 * k - full));
  };
  for (let i = 3; i >= 0; i--) {
    if (cover * 4 <= i) continue;
    g.fillStyle = withAlpha(colors[i]!, 0.93);
    g.beginPath();
    g.moveTo(r.x, ground);
    for (let x = 0; x <= W; x += 8) g.lineTo(r.x + x, top(i, r.x + x));
    g.lineTo(r.x + W, ground);
    g.fill();
  }

  const decay = ramp(t, STAGE_AT[1], STAGE_AT[2] - 4);
  const stoneT = ramp(t, STAGE_AT[2], STAGE_AT[3]);
  const bones = stoneT > 0.5 ? '#6d4a2a' : '#f4ecd8';
  const gone = ok ? 1 : 1 - decay;

  if (place === '4') {
    // Stamm mit Harz, später im Boden
    const buried = ramp(t, STAGE_AT[2], STAGE_AT[3]);
    if (buried < 1) {
      g.save();
      g.globalAlpha = 1 - buried;
      const tw = W * 0.2;
      g.fillStyle = shade(g, r.y, ground, '#7d5b3b', '#5b402a');
      g.fillRect(r.x + W * 0.1, r.y, tw, ground - r.y);
      for (let i = 0; i < 7; i++) bone(g, '#46301e', 2.4, [r.x + W * 0.1 + 8 + i * (tw / 7.5), r.y + 6, r.x + W * 0.1 + 4 + i * (tw / 7.5), ground - 8]);
      g.restore();
    }
    const y = r.y + H * 0.42 + buried * (ground - 16 * k - r.y - H * 0.42);
    const x = r.x + W * 0.3 + buried * (cx - r.x - W * 0.3);
    const flow = ramp(t, 0, STAGE_AT[2]);
    if (ok) insect2(g, x, y, k, 1);
    else if (decay < 1) insect2(g, x + decay * W * 0.5, y - decay * H * 0.35, k, 1 - decay);
    const amber = stoneT;
    const gr = g.createRadialGradient(x - 14 * k, y - 16 * k, 3, x, y, 60 * k);
    gr.addColorStop(0, `rgba(255,${225 - amber * 35},120,0.55)`);
    gr.addColorStop(1, `rgba(${205 - amber * 30},${125 - amber * 40},10,0.8)`);
    g.fillStyle = gr;
    const s = k * (ok ? 0.35 + 0.65 * flow : 0.3 + 0.35 * flow);
    const dx = ok ? 0 : -(1 - buried) * 20 * k;
    g.beginPath();
    g.moveTo(x + dx, y - 44 * s);
    g.bezierCurveTo(x + dx + 30 * s, y - 40 * s, x + dx + 56 * s, y + 10 * s, x + dx + 34 * s, y + 30 * s);
    g.bezierCurveTo(x + dx + 10 * s, y + 48 * s, x + dx - 46 * s, y + 38 * s, x + dx - 48 * s, y + 6 * s);
    g.bezierCurveTo(x + dx - 50 * s, y - 24 * s, x + dx - 16 * s, y - 26 * s, x + dx, y - 44 * s);
    g.fill();
    blob(g, x + dx - 22 * s, y - 14 * s, 10 * s, 5 * s, 'rgba(255,255,255,0.55)', -0.7);
  } else {
    g.save();
    g.translate(cx, ground);
    g.scale(k, k);
    g.globalAlpha = gone;
    if (place === '1') reptile(g, 1 - decay, bones);
    else if (place === '2') fishBody(g, 1 - decay, bones);
    else {
      // Ammonit: Schale füllt sich mit Schlamm (Steinkern)
      pic(v, 'ammonit', { x: -46, y: -62, w: 92, h: 66 });
      if (stoneT > 0) {
        g.globalAlpha = gone * stoneT * 0.35;
        blob(g, 0, -29, 34, 31, '#7b6a52');
      }
    }
    g.restore();
    if (place === '1') {
      // dreizehige Fußspuren als Vertiefungen neben dem Tier (schräg von oben gesehen)
      for (let i = 0; i < 3; i++) {
        const x = cx - (118 + i * 24) * k;
        if (x < r.x + 12) continue;
        g.save();
        g.globalAlpha = ok ? 1 : 1 - decay;
        g.translate(x, ground + (i % 2 ? 13 : 5) * k);
        g.scale(k, k);
        g.fillStyle = '#4f3d28';
        g.beginPath();
        g.ellipse(-3, 0, 6, 3.6, 0, 0, Math.PI * 2);
        g.fill();
        for (const dy of [-5, 0, 5]) bone(g, '#4f3d28', 3, [-2, dy * 0.2, 10, dy]);
        g.restore();
      }
    }
    if (!ok && decay > 0 && decay < 1) for (let i = 0; i < 24; i++) blob(g, cx + Math.sin(i * 7 + v.time) * 75 * k, ground - 20 * k + Math.cos(i * 5 + v.time * 1.3) * 22 * k, 2.6, 2.6, '#4d5d2a');
  }
  if (open > 0.4) {
    // Hammer an der Fundstelle
    g.save();
    g.translate(Math.min(r.x + W - 30, cx + 110 * k), ground - (place === '1' ? 74 : 44) * k);
    g.rotate(0.5);
    g.fillStyle = '#9a6a3c';
    roundRect(g, -4, -6, 8, 50, 4);
    g.fill();
    g.fillStyle = shade(g, -16, 0, '#c3cad3', '#6b7480');
    roundRect(g, -20, -16, 40, 13, 3);
    g.fill();
    g.restore();
  }
}
function insect2(g: G, x: number, y: number, k: number, alpha: number): void {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  insect(g, alpha);
  g.restore();
}

export function drawOrigin(v: PanelView, r: Rect, place: Place, tempo: number, t: number): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.62, 0.56);
  const stage = stageOf(t);
  const names = STAGES[place === '4' ? 'resin' : 'body'];
  card(v, a);
  const inner: Rect = { x: a.x + 6, y: a.y + 40, w: a.w - 12, h: a.h - 46 - 34 };
  cardTitle(v, a, `${T(v, 'Ein Fossil entsteht', 'A fossil forms')} ${loc(v, PLACE[place])}`, v.th.series[3], loc(v, PLACE[place]));
  g.save();
  roundRect(g, inner.x, inner.y, inner.w, inner.h, 9);
  g.clip();
  scene(v, inner, place, tempo, t);
  g.restore();
  // im Aufgabenmodus zeigt auch der Querschnitt nicht, was übrig bleibt
  if (v.hide && stage > 0) veil(v, { x: inner.x + inner.w * 0.15, y: inner.y + inner.h * 0.35, w: inner.w * 0.7, h: inner.h * 0.55 }, T(v, 'Was geschieht hier?', 'What happens here?'));
  // Schritte auf der Zeitachse
  const sw = inner.w / names.length;
  names.forEach((n, i) => {
    const q: Rect = { x: inner.x + i * sw + 2, y: a.y + a.h - 32, w: sw - 4, h: 26 };
    const text = f.narrow ? String(i + 1) : loc(v, n);
    chip(v, q, text, stage === i, v.th.series[0]!, 12.5);
    v.hit(`st-${i}`, q, loc(v, n));
  });

  card(v, b);
  const x = b.x + f.inner;
  const w = b.w - 2 * f.inner;
  let y = b.y + 10;
  const bw = (w - 7) / 2;
  PLACES.forEach((p, i) => {
    const q: Rect = { x: x + (i % 2) * (bw + 7), y: y + Math.floor(i / 2) * 34, w: bw, h: 29 };
    const name = loc(v, PLACE[p]);
    chip(v, q, name, p === place, v.th.series[3]!, 13.5);
    v.hit(`ort-${p}`, q, name);
  });
  y += 70;
  if (!f.narrow) y += 6;
  const need = NEEDED[place];
  meter(v, x, y, w, T(v, 'Tempo der Bedeckung', 'Speed of burial'), `${tempo} %`, tempo / 100, v.th.series[0]!);
  if (!v.hide) {
    g.fillStyle = v.th.text;
    g.fillRect(x + (w * need) / 100 - 1, y + 13, 2.5, 17);
  }
  y += 36;
  const head = stage === 4 ? T(v, 'Das wird gefunden', 'What is found') : `${stage + 1}. ${loc(v, names[stage]!)}`;
  label(v, head, x, y + 8, { size: fit(v, head, 14.5, w, 700), weight: 700 });
  y += 22;
  const left = b.y + b.h - y - 8;
  if (stage < 4) {
    const ok = preserved(place, tempo);
    const during = [
      place === '4' ? T(v, 'Ein Insekt sitzt am Stamm. Harz tritt aus.', 'An insect sits on the trunk. Resin oozes out.') : T(v, 'Das Tier ist tot und liegt am Grund oder Boden.', 'The animal is dead and lies on the ground.'),
      place === '4' ? T(v, 'Das Harz fließt. Ist es schnell genug, schließt es das Insekt ein.', 'The resin flows. If fast enough, it encloses the insect.') : T(v, 'Sand oder Schlamm decken zu. Gleichzeitig zersetzen Lebewesen den Körper.', 'Sand or mud cover it. At the same time organisms decompose the body.'),
      T(v, 'Neue Schichten drücken von oben. Über sehr lange Zeit werden Lockerstoffe zu Gestein.', 'New layers press from above. Over very long times loose material becomes rock.'),
      T(v, 'Bewegungen der Erdkruste heben das Gestein an.', 'Movements of the Earth’s crust lift the rock.'),
    ][stage]!;
    const need2 = v.hide ? '' : ` ${T(v, `Hier braucht es im Modell mindestens ${need} % (Strich).`, `Here the model needs at least ${need} % (mark).`)}${!ok && stage > 1 ? ` ${T(v, 'Zu langsam!', 'Too slow!')}` : ''}`;
    paragraph(v, `${during}${need2}`, x, y, w, { size: 13.5, maxH: left });
    return;
  }
  if (v.hide) {
    veil(v, { x, y, w, h: left }, T(v, 'Was bleibt übrig?', 'What remains?'));
    return;
  }
  if (!preserved(place, tempo)) {
    paragraph(v, loc(v, place === '4' ? NO_INCLUSION : NOTHING), x, y, w, { size: 14, maxH: left });
    return;
  }
  const res = RESULT[place];
  const side = f.narrow;
  const ph = side ? Math.min(left, 104) : Math.max(0, Math.min(left * 0.45, 150));
  const pw = side ? Math.min(110, w * 0.34) : w;
  if (ph > 40) pic(v, FOUND[place], { x, y, w: pw, h: ph });
  const tx = side ? x + pw + 10 : x;
  const tw = side ? w - pw - 10 : w;
  let ty = side ? y : y + (ph > 40 ? ph + 8 : 0);
  for (const ln of wrap(v, loc(v, res.name), tw, 13.5, 700)) {
    label(v, ln, tx, ty + 8, { size: 13.5, weight: 700 });
    ty += 17;
  }
  paragraph(v, loc(v, res.text), tx, ty + 3, tw, { size: 13, maxH: b.y + b.h - ty - 9 });
}
