/** Ansicht „Vom Reiz zur Wahrnehmung“: Reizquelle, Sinnesorgan im Kopfschnitt, Nerv, Gehirn, Wahrnehmung. */
import { roundRect, softShadow, withAlpha, mixColor, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, frame, label, loc, paragraph, photo, split, T, wrap, zoomCircle, type PanelView } from '../../../sim-core/bio';
import { SENSES, STEPS, type Sense } from './model';
import { SENSE } from './names';
import { along, brain, ear, earPath, eye, glowPath, hand, head, HEAD_H, HEAD_W, nose, nosePath, smooth, tongue, type Pt } from './shapes';

const TAU = Math.PI * 2;

export const senseColor = (v: PanelView, s: Sense): string => v.th.series[SENSES.indexOf(s) % v.th.series.length]!;

/* Ziel im Gehirn und Nervenweg, im Koordinatenfeld des Kopfes */
const AREA: Record<Sense, Pt> = { sehen: [160, 66], hoeren: [110, 84], riechen: [55, 82], schmecken: [88, 78], tasten: [108, 28], temperatur: [108, 28] };
const NERVE: Record<Sense, Pt[]> = {
  sehen: [[56, 92], [84, 98], [120, 88], [160, 66]],
  hoeren: [[112, 127], [106, 108], [110, 84]],
  riechen: [[40, 104], [48, 90], [55, 82]],
  schmecken: [[54, 152], [84, 142], [96, 110], [88, 78]],
  tasten: [[-26, 226], [30, 232], [96, 244], [126, 200], [134, 120], [108, 28]],
  temperatur: [[-26, 226], [30, 232], [96, 244], [126, 200], [134, 120], [108, 28]],
};
const ORGAN_AT: Record<Sense, Pt> = { sehen: [48, 92], hoeren: [122, 128], riechen: [20, 115], schmecken: [46, 154], tasten: [-34, 222], temperatur: [-34, 222] };

/** Sinneszellen in der Lupe */
function cells(v: PanelView, s: Sense, b: Rect, on: number): void {
  const g = v.g;
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const k = b.w / 90;
  const col = senseColor(v, s);
  const cell = mixColor(col, v.th.dark ? '#10161f' : '#ffffff', 0.45);
  g.save();
  g.translate(cx, cy);
  g.scale(k, k);
  g.lineCap = 'round';
  g.strokeStyle = col;
  g.fillStyle = cell;
  g.lineWidth = 1.6;
  const fs = () => {
    g.fill();
    g.stroke();
  };
  if (s === 'sehen') {
    for (let i = -2; i <= 2; i++) {
      const x = i * 14;
      if (i % 2 === 0) {
        roundRect(g, x - 4, -30, 8, 36, 4);
        fs();
      } else {
        g.beginPath();
        g.moveTo(x, -26);
        g.lineTo(x + 7, 4);
        g.lineTo(x - 7, 4);
        g.closePath();
        fs();
      }
      g.beginPath();
      g.ellipse(x, 14, 6, 8, 0, 0, TAU);
      fs();
      g.beginPath();
      g.moveTo(x, 22);
      g.lineTo(x * 0.5, 38);
      g.stroke();
    }
  } else if (s === 'hoeren' || s === 'schmecken') {
    if (s === 'schmecken') {
      g.beginPath();
      g.ellipse(0, 6, 28, 28, 0, 0, TAU);
      g.stroke();
    }
    for (let i = -2; i <= 2; i++) {
      const x = i * (s === 'hoeren' ? 13 : 10);
      g.beginPath();
      g.ellipse(x, 10, s === 'hoeren' ? 5.5 : 4.5, s === 'hoeren' ? 15 : 24 - Math.abs(i) * 4, s === 'schmecken' ? i * -0.12 : 0, 0, TAU);
      fs();
      if (s === 'hoeren')
        for (let j = -1; j <= 1; j++) {
          g.beginPath();
          g.moveTo(x + j * 3, -5);
          g.lineTo(x + j * 4 + Math.sin(v.time * 9 + i) * on, -20 + Math.abs(j) * 4);
          g.stroke();
        }
    }
    g.beginPath();
    g.moveTo(-10, 32);
    g.lineTo(0, 42);
    g.lineTo(10, 32);
    g.stroke();
  } else if (s === 'riechen') {
    for (let i = -2; i <= 2; i++) {
      const x = i * 13;
      g.beginPath();
      g.ellipse(x, 2, 5, 14, 0, 0, TAU);
      fs();
      for (let j = -2; j <= 2; j++) {
        g.beginPath();
        g.moveTo(x, 15);
        g.quadraticCurveTo(x + j * 4, 24, x + j * 3.5 + Math.sin(v.time * 3 + j) * on, 30);
        g.stroke();
      }
      g.beginPath();
      g.moveTo(x, -12);
      g.quadraticCurveTo(x, -26, x * 0.4, -38);
      g.stroke();
    }
  } else if (s === 'tasten') {
    // Tastkörperchen: eingehüllte Nervenendigung mit Lamellen
    for (let i = 5; i >= 1; i--) {
      g.beginPath();
      g.ellipse(0, 0, i * 4.6 + 2, i * 6.6 + 2, 0, 0, TAU);
      g.fillStyle = i % 2 ? cell : mixColor(cell, col, 0.2);
      fs();
    }
    g.lineWidth = 2.6;
    smooth(g, [[0, 44], [0, 20], [-4, 10], [4, 0], [-3, -10], [2, -18]]);
    g.stroke();
  } else {
    // freie Nervenendigungen
    g.lineWidth = 2.6;
    smooth(g, [[0, 44], [0, 14]]);
    g.stroke();
    g.lineWidth = 2;
    for (const [x, y] of [[-30, -20], [-16, -32], [0, -36], [16, -30], [30, -16]] as const) {
      smooth(g, [[0, 14], [x * 0.35, y * 0.1 + 6], [x * 0.8, y * 0.5], [x, y]]);
      g.stroke();
      g.beginPath();
      g.arc(x, y, 3, 0, TAU);
      g.fillStyle = col;
      g.fill();
    }
  }
  g.restore();
}

/** Kopf mit Organ, Gehirn und Nerv in eine Fläche einpassen */
function body(v: PanelView, r: Rect, s: Sense, st: number): void {
  const g = v.g;
  const skinSense = s === 'tasten' || s === 'temperatur';
  const col = senseColor(v, s);
  const x0 = -100; // Platz für die Reizquelle
  const wU = HEAD_W - x0 + 6;
  const hU = HEAD_H + 22;
  const k = Math.min(r.w / wU, r.h / hU);
  const ox = r.x + (r.w - wU * k) / 2 - x0 * k;
  const oy = r.y + (r.h - hU * k) / 2 + 4 * k;
  const P = ([x, y]: Pt): [number, number] => [ox + x * k, oy + y * k];
  g.save();
  g.translate(ox, oy);
  g.scale(k, k);
  head(v);
  brain(v);
  // Mund und Zunge
  g.strokeStyle = '#8c3b40';
  g.lineWidth = 2;
  smooth(g, [[27, 143], [44, 146], [58, 143]]);
  g.stroke();
  if (s === 'schmecken') {
    g.fillStyle = v.th.dark ? '#b9656d' : '#e4838b';
    smooth(g, [[34, 150], [52, 146], [72, 152], [70, 160], [50, 160], [36, 156]], true);
    g.fill();
  }
  eye(v, 48, 92, 9);
  ear(v, 122, 128, 0.95);
  nose(v);
  if (skinSense) {
    hand(v, -52, 162, 36, true);
  }
  // Organ hervorheben, in der Form des Organs
  if (st >= 2) {
    if (s === 'sehen')
      glowPath(v, () => { g.beginPath(); g.arc(48, 92, 12, 0, TAU); }, col);
    else if (s === 'hoeren') glowPath(v, () => earPath(g, 122, 128, 1.05), col);
    else if (s === 'riechen') glowPath(v, () => nosePath(g), col);
    else if (s === 'schmecken') glowPath(v, () => smooth(g, [[34, 150], [52, 146], [72, 152], [70, 160], [50, 160], [36, 156]], true), col);
    else glowPath(v, () => { g.beginPath(); g.ellipse(-44, 231, 19, 22, 0.1, 0, TAU); }, col);
  }
  // Nervenbahn
  const path = NERVE[s];
  g.strokeStyle = st >= 3 ? col : withAlpha(col, 0.3);
  g.lineWidth = st >= 3 ? 4 : 2.5;
  g.lineCap = 'round';
  g.setLineDash(st >= 3 ? [] : [4, 5]);
  smooth(g, path);
  g.stroke();
  g.setLineDash([]);
  // Gehirnbereich
  if (st >= 4) {
    const [ax, ay] = AREA[s];
    const glow = g.createRadialGradient(ax, ay, 2, ax, ay, 24);
    glow.addColorStop(0, withAlpha(col, 0.95));
    glow.addColorStop(1, withAlpha(col, 0));
    g.fillStyle = glow;
    g.beginPath();
    g.arc(ax, ay, 24 + (v.still ? 0 : Math.sin(v.time * 4) * 2), 0, TAU);
    g.fill();
  }
  g.restore();

  // Reizquelle links
  const organ = P(ORGAN_AT[s]);
  const box: Rect = skinSense ? { x: P([x0, 0])[0], y: P([0, 190])[1], w: 58 * k, h: 60 * k } : { x: P([x0, 0])[0], y: organ[1] - 38 * k, w: 70 * k, h: 66 * k };
  if (!photo(v, SENSE[s].pic, box)) {
    g.beginPath();
    g.arc(box.x + box.w / 2, box.y + box.h / 2, box.w * 0.3, 0, TAU);
    g.fillStyle = withAlpha(col, 0.8);
    g.fill();
  }
  // Reiz läuft zum Organ
  if (!skinSense) {
    const from: Pt = [box.x + box.w + 4, box.y + box.h / 2];
    const to: Pt = [organ[0] - 16 * k, organ[1]];
    for (let i = 0; i < 5; i++) {
      const q = v.still ? (i + 0.5) / 5 : (v.time * 0.5 + i / 5) % 1;
      const [x, y] = [from[0] + (to[0] - from[0]) * q, from[1] + (to[1] - from[1]) * q];
      g.fillStyle = withAlpha(col, st === 1 ? 0.95 : 0.55);
      g.strokeStyle = withAlpha(col, st === 1 ? 0.95 : 0.55);
      g.lineWidth = 2.5 * Math.min(1, k * 1.2);
      g.beginPath();
      if (s === 'hoeren') {
        g.arc(x - 8 * k, y, 10 * k, -0.9, 0.9);
        g.stroke();
      } else if (s === 'sehen') {
        g.moveTo(x - 5 * k, y);
        g.lineTo(x + 5 * k, y);
        g.stroke();
      } else {
        g.arc(x, y + Math.sin(i * 2.4 + v.time * 3) * 6 * k, 3 * k, 0, TAU);
        g.fill();
      }
    }
  } else if (st >= 1) {
    for (let i = 0; i < 3; i++) {
      const q = v.still ? (i + 0.5) / 3 : (v.time * 0.6 + i / 3) % 1;
      const [x, y] = P([-66 + q * 14, 222 + i * 6]);
      g.fillStyle = withAlpha(col, 0.85);
      g.beginPath();
      g.arc(x, y, 3 * k, 0, TAU);
      g.fill();
    }
  }
  // Signal auf dem Nerv
  if (st >= 3) {
    for (let i = 0; i < 3; i++) {
      const q = v.still ? (i + 0.5) / 3 : (v.time * 0.45 + i / 3) % 1;
      const [x, y] = P(along(path, q));
      g.save();
      g.shadowColor = '#ffd34d';
      g.shadowBlur = 10;
      g.fillStyle = '#ffe27a';
      g.beginPath();
      g.arc(x, y, Math.max(3, 4 * k), 0, TAU);
      g.fill();
      g.restore();
    }
  }
  // Wahrnehmung als Gedankenblase über dem Kopf
  if (st >= 5 && !v.hide) {
    const text = loc(v, SENSE[s].result);
    const size = fit(v, text, 14, r.w - 40, 650);
    const w = Math.min(r.w - 12, wrapWidth(v, text, size) + 24);
    const q: Rect = { x: r.x + 4, y: r.y + 2, w, h: 30 };
    g.save();
    softShadow(g, v.th.dark, 10, 3);
    roundRect(g, q.x, q.y, q.w, q.h, 15);
    g.fillStyle = v.th.dark ? '#222d3d' : '#ffffff';
    g.fill();
    g.restore();
    roundRect(g, q.x, q.y, q.w, q.h, 15);
    g.strokeStyle = col;
    g.lineWidth = 2;
    g.stroke();
    const end = P([44, 20]);
    for (let i = 1; i <= 2; i++) {
      g.beginPath();
      g.arc(q.x + q.w * 0.6 + (end[0] - q.x - q.w * 0.6) * (i / 3), q.y + q.h + (end[1] - q.y - q.h) * (i / 3) + 3, 5 - i, 0, TAU);
      g.fillStyle = col;
      g.fill();
    }
    label(v, text, q.x + q.w / 2, q.y + 16, { size, weight: 650, align: 'center' });
  }
}

const wrapWidth = (v: PanelView, s: string, size: number): number => {
  v.g.font = `650 ${size}px ${v.th.font}`;
  return v.g.measureText(s).width;
};

export const STEP_NAME = [
  { de: 'Reiz', en: 'stimulus' },
  { de: 'Sinneszelle', en: 'sensory cell' },
  { de: 'Nerv', en: 'nerve' },
  { de: 'Gehirn', en: 'brain' },
  { de: 'Wahrnehmung', en: 'perception' },
] as const;

export function stepText(v: PanelView, s: Sense, st: number): string {
  const d = SENSE[s];
  const l = v.lang;
  const t = [
    T(v, `Der Reiz: ${d.stim.de}. Dafür gibt es ein passendes Sinnesorgan: ${d.organ.de}.`, `The stimulus: ${d.stim.en}. There is a matching sense organ: ${d.organ.en}.`),
    T(v, `${d.cells.de} nehmen den Reiz auf und machen daraus elektrische Signale.`, `${d.cells.en.charAt(0).toUpperCase()}${d.cells.en.slice(1)} take up the stimulus and turn it into electrical signals.`),
    T(v, 'Nerven leiten die Signale zum Gehirn. Im Nerv laufen nur elektrische Signale, kein Licht und kein Schall.', 'Nerves carry the signals to the brain. In the nerve there are only electrical signals, no light and no sound.'),
    T(v, 'Das Gehirn verarbeitet die Signale und vergleicht sie mit Erfahrungen.', 'The brain processes the signals and compares them with experience.'),
    T(v, `Erst jetzt entsteht die Wahrnehmung: „${d.result[l]}“`, `Only now the perception arises: “${d.result[l]}”`),
  ];
  return t[st - 1]!;
}

export function drawWeg(v: PanelView, r: Rect, s: Sense, st: number): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.58, 0.56);
  const col = senseColor(v, s);
  card(v, p, col);
  const y = cardTitle(v, p, T(v, 'Vom Reiz zur Wahrnehmung', 'From stimulus to perception'), col, T(v, 'Reizweg', 'Signal path'));
  body(v, { x: p.x + 8, y: y + 2, w: p.w - 16, h: p.y + p.h - y - 10 }, s, st);
  // Lupe auf die Sinneszellen
  if (st >= 2 && !v.hide) {
    const rad = Math.min(46, p.w * 0.12);
    zoomCircle(v, p.x + p.w - rad - 10, p.y + p.h - rad - 22, rad, (b) => cells(v, s, b, st === 2 && !v.still ? 2 : 0), undefined, T(v, 'Lupe', 'close-up'));
  }

  card(v, q);
  const x = q.x + 10;
  const w = q.w - 20;
  const cols = f.narrow ? 3 : 2;
  const chipH = 30;
  let cy = q.y + 10;
  SENSES.forEach((k, i) => {
    const bw = (w - (cols - 1) * 6) / cols;
    const rr: Rect = { x: x + (i % cols) * (bw + 6), y: cy + Math.floor(i / cols) * (chipH + 6), w: bw, h: chipH };
    chip(v, rr, loc(v, SENSE[k].name), k === s, senseColor(v, k));
    v.hit(`s-${k}`, rr, loc(v, SENSE[k].name));
  });
  cy += Math.ceil(SENSES.length / cols) * (chipH + 6) + 4;
  // Kette der fünf Schritte
  const n = STEPS;
  const gap = 4;
  const sw = (w - (n - 1) * gap) / n;
  for (let i = 1; i <= n; i++) {
    const cxx = x + (i - 1) * (sw + gap) + sw / 2;
    const rr: Rect = { x: x + (i - 1) * (sw + gap), y: cy, w: sw, h: 30 };
    chip(v, rr, String(i), i === st, col);
    v.hit(`st-${i}`, rr, `${T(v, 'Schritt', 'Step')} ${i}${v.hide ? '' : `: ${loc(v, STEP_NAME[i - 1]!)}`}`);
    if (i < n) label(v, '›', cxx + sw / 2 + gap / 2, cy + 15, { size: 11, align: 'center', color: v.th.muted });
  }
  cy += 40;
  label(v, `${st}. ${v.hide ? '?' : loc(v, STEP_NAME[st - 1]!)}`, x, cy + 6, { size: 15, weight: 700, color: col });
  cy += 18;
  const room = q.y + q.h - cy - 8;
  const text = v.hide ? T(v, 'Was geschieht bei diesem Schritt? Erkläre zuerst selbst und decke dann auf.', 'What happens in this step? Explain it yourself first, then reveal.') : stepText(v, s, st);
  paragraph(v, text, x, cy, w, { size: 13.5, maxH: room });
  g.save();
  const used = Math.min(room, wrap(v, text, w, 13.5).length * 19);
  if (room - used > 52 && !v.hide) {
    const yy = cy + used + 14;
    label(v, T(v, 'Sinneszellen:', 'Sensory cells:'), x, yy, { size: 12.5, color: v.th.muted });
    paragraph(v, loc(v, SENSE[s].cells), x, yy + 8, w, { size: 13, maxH: q.y + q.h - yy - 14, weight: 650 });
  }
  g.restore();
}
